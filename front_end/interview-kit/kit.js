// Interview kit page: build a kit, score answers, print or copy the sheet.
// Never send job text, candidate names or notes to analytics.
(function () {
  const core = window.KitCore;
  const STORAGE_KEY = "interviewKit.v1";
  const MIN_JOB = 100;
  const $ = (id) => document.getElementById(id);
  const emptyState = () => ({ job: "", length: "short", kit: null, candidate: "", ratings: {}, notes: {} });
  let state = emptyState();
  let previous = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function track(name) {
    if (typeof gtag === "function") gtag("event", name);
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) state = { ...emptyState(), ...saved };
    } catch {
      // Damaged or blocked storage: start empty.
    }
    if (!core.isKit(state.kit)) state.kit = null;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Saving is a convenience; the page works without it.
    }
  }

  function renderScore() {
    const result = core.score(state.ratings, state.kit.questions.length);
    $("kitScore").textContent = result.rated
      ? `${result.rated} of ${result.count} scored, average ${result.average} / ${core.SCALE}`
      : `0 of ${result.count} scored`;
  }

  function signal(label, text, className) {
    const box = el("div", className);
    box.append(el("b", "", label), el("p", "", text));
    return box;
  }

  function questionItem(q, index) {
    const item = el("li", "kit-item");
    item.append(el("span", "kit-skill", q.skill), el("h3", "", q.question));
    if (q.follow_up) item.append(el("p", "kit-follow", `Follow up: ${q.follow_up}`));
    const signals = el("div", "kit-signals");
    signals.append(signal("Strong answer", q.strong, "kit-strong"), signal("Weak answer", q.weak, "kit-weak"));

    const rating = el("fieldset", "kit-rating");
    rating.append(el("legend", "", "Score"));
    for (let value = 1; value <= core.SCALE; value += 1) {
      const label = el("label");
      const input = el("input");
      input.type = "radio";
      input.name = `rating${index}`;
      input.checked = state.ratings[index] === value;
      input.addEventListener("change", () => { state.ratings[index] = value; save(); renderScore(); });
      label.append(input, el("span", "", String(value)));
      rating.append(label);
    }

    const noteLabel = el("label", "cv-input kit-note");
    const note = el("textarea");
    note.value = state.notes[index] || "";
    note.maxLength = 1000;
    // A textarea clips long text on paper, so print shows this copy instead.
    const printed = el("div", "kit-note-print", note.value);
    note.addEventListener("input", () => { state.notes[index] = note.value; printed.textContent = note.value; save(); });
    noteLabel.append(el("span", "", "Notes"), note, printed);
    item.append(signals, rating, noteLabel);
    return item;
  }

  function render() {
    $("jobInput").value = state.job;
    $("lengthSelect").value = state.length;
    $("candidateInput").value = state.candidate;
    $("undoBtn").hidden = previous === null;
    $("kitResult").hidden = !state.kit;
    if (!state.kit) return;
    $("kitRole").textContent = state.kit.role;
    $("kitList").replaceChildren(...state.kit.questions.map(questionItem));
    renderScore();
  }

  // Keeps the sheet being replaced so one click can bring it back.
  function replaceSheet(changes) {
    const hasWork = state.kit && (state.candidate || Object.keys(state.ratings).length || Object.values(state.notes).some(Boolean));
    previous = hasWork ? { kit: state.kit, candidate: state.candidate, ratings: state.ratings, notes: state.notes } : previous;
    state = { ...state, candidate: "", ratings: {}, notes: {}, ...changes };
    save();
    render();
  }

  async function errorMessage(response) {
    if (response.status === 429) return "You have used today's free AI requests. Come back tomorrow.";
    const body = await response.json().catch(() => null);
    return body && typeof body.detail === "string" ? body.detail : "Something went wrong. Please try again.";
  }

  function renderStreamingQuestions(questions) {
    const list = $("kitList");
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!q || typeof q !== "object") continue;
      let item = list.children[i];
      if (!item) {
        item = el("li", "kit-item");
        item.append(el("span", "kit-skill", ""), el("h3", "", ""));
        const follow = el("p", "kit-follow", "");
        follow.hidden = true;
        const signals = el("div", "kit-signals");
        signals.append(signal("Strong answer", "", "kit-strong"), signal("Weak answer", "", "kit-weak"));
        item.append(follow, signals);
        list.append(item);
      }
      const skillEl = item.querySelector(".kit-skill");
      const qEl = item.querySelector("h3");
      const followEl = item.querySelector(".kit-follow");
      const strongEl = item.querySelector(".kit-strong p");
      const weakEl = item.querySelector(".kit-weak p");
      if (skillEl) skillEl.textContent = typeof q.skill === "string" ? q.skill : "";
      if (qEl) qEl.textContent = typeof q.question === "string" ? q.question : "";
      if (followEl) {
        const hasFollow = typeof q.follow_up === "string" && q.follow_up.trim();
        followEl.hidden = !hasFollow;
        followEl.textContent = hasFollow ? `Follow up: ${q.follow_up}` : "";
      }
      if (strongEl) strongEl.textContent = typeof q.strong === "string" ? q.strong : "";
      if (weakEl) weakEl.textContent = typeof q.weak === "string" ? q.weak : "";
    }
  }

  async function build() {
    const status = $("buildStatus");
    const button = $("buildBtn");
    const job = state.job.trim();
    if (job.length < MIN_JOB) {
      status.textContent = `Paste at least ${MIN_JOB} characters of the job description first.`;
      globalThis.needField?.($("jobInput"), status);
      return;
    }
    status.textContent = "";
    button.disabled = true;
    button.textContent = "Building...";
    let raw = "";
    let revealed = false;
    let receivedDone = false;
    let streamError = null;
    try {
      const response = await fetch("/interview/kit/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await guestCheckHeaders($("turnstileBox"))) },
        body: JSON.stringify({ job_text: job, length: state.length }),
      });
      if (!response.ok) {
        status.textContent = await errorMessage(response);
        return;
      }
      await window.readSSE(response, (event) => {
        if (event.event === "chunk") {
          raw += event.data || "";
          if (!revealed) {
            revealed = true;
            $("kitRole").textContent = "Writing questions...";
            $("kitList").replaceChildren();
            $("kitScore").textContent = "";
            $("kitResult").hidden = false;
            $("kitResult").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.input === "keyboard" ? "instant" : "smooth" });
          }
          const parsed = window.parsePartialJson?.(raw);
          if (!parsed || typeof parsed !== "object") return;
          if (typeof parsed.role === "string" && parsed.role.trim()) {
            $("kitRole").textContent = parsed.role;
          }
          if (Array.isArray(parsed.questions)) {
            renderStreamingQuestions(parsed.questions);
          }
        } else if (event.event === "done") {
          receivedDone = true;
          replaceSheet({ kit: event.kit });
          if (!revealed) {
            $("kitResult").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.input === "keyboard" ? "instant" : "smooth" });
          }
          track("interview_kit_build");
        } else if (event.event === "error") {
          streamError = event.detail || "Something went wrong. Please try again.";
        }
      });
      if (streamError) {
        status.textContent = streamError;
        if (!receivedDone) render();
      }
    } catch {
      status.textContent = "Could not reach the server. Check your connection and try again.";
      if (!receivedDone) render();
    } finally {
      button.disabled = false;
      button.textContent = "Build interview kit";
    }
  }

  async function copy() {
    const status = $("kitStatus");
    try {
      await navigator.clipboard.writeText(core.toText(state.kit, state));
      status.textContent = "Copied.";
      track("interview_kit_copy");
    } catch {
      status.textContent = "Your browser blocked copying. Use Print or save PDF instead.";
    }
  }

  $("jobInput").addEventListener("input", (e) => { state.job = e.target.value; save(); });
  $("lengthSelect").addEventListener("change", (e) => { state.length = e.target.value; save(); });
  $("candidateInput").addEventListener("input", (e) => { state.candidate = e.target.value; save(); });
  $("buildBtn").addEventListener("click", build);
  $("copyBtn").addEventListener("click", copy);
  $("printBtn").addEventListener("click", () => { track("interview_kit_print"); window.print(); });
  $("clearBtn").addEventListener("click", () => { $("kitStatus").textContent = ""; replaceSheet({}); });
  $("undoBtn").addEventListener("click", () => {
    state = { ...state, ...previous };
    previous = null;
    save();
    render();
  });

  load();
  render();
})();
