// Headline and About writer page. Never send resume or profile text to analytics.
(function () {
  const STORAGE_KEY = "profileWriter.v1";
  const MIN_SOURCE = 100;
  const MAX_HEADLINE = 220;
  const MAX_ABOUT = 2600;
  const $ = (id) => document.getElementById(id);
  const emptyState = () => ({ source: "", role: "", tone: "plain", headlines: [], about: "" });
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
    if (!Array.isArray(state.headlines)) state.headlines = [];
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Saving is a convenience; the page works without it.
    }
  }

  function showCount(node, length, limit) {
    node.textContent = `${length} / ${limit}`;
    node.classList.toggle("is-over", length > limit);
  }

  async function copy(text, field) {
    const status = $("copyStatus");
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Copied. Paste it into your profile.";
      track("profile_copy");
    } catch {
      field.select();
      status.textContent = "Your browser blocked copying. The text is selected: press Ctrl+C or Cmd+C.";
    }
  }

  function headlineRow(value, index) {
    const row = el("li", "profile-headline");
    const label = el("label", "cv-input");
    const input = el("textarea");
    input.rows = 2;
    input.value = value;
    label.append(el("span", "post-hidden-label", `Headline option ${index + 1}`), input);
    const count = el("span", "post-count");
    showCount(count, value.length, MAX_HEADLINE);
    input.addEventListener("input", () => {
      state.headlines[index] = input.value;
      showCount(count, input.value.length, MAX_HEADLINE);
      save();
    });
    const button = el("button", "", "Copy");
    button.type = "button";
    button.addEventListener("click", () => copy(input.value, input));
    const foot = el("div", "profile-foot");
    foot.append(count, button);
    row.append(label, foot);
    return row;
  }

  function render() {
    $("sourceInput").value = state.source;
    $("roleInput").value = state.role;
    $("toneSelect").value = state.tone;
    $("undoBtn").hidden = previous === null;
    $("profileResult").hidden = !state.about;
    if (!state.about) return;
    $("headlineList").replaceChildren(...state.headlines.map(headlineRow));
    $("aboutInput").value = state.about;
    showCount($("aboutCount"), state.about.length, MAX_ABOUT);
  }

  async function errorMessage(response) {
    if (response.status === 429) return "You have used today's free AI requests. Come back tomorrow.";
    const body = await response.json().catch(() => null);
    return body && typeof body.detail === "string" ? body.detail : "Something went wrong. Please try again.";
  }

  async function write() {
    const status = $("writeStatus");
    const button = $("writeBtn");
    const source = state.source.trim();
    if (source.length < MIN_SOURCE) {
      status.textContent = `Add at least ${MIN_SOURCE} characters about your work first.`;
      globalThis.needField?.($("sourceInput"), status);
      return;
    }
    status.textContent = "";
    button.disabled = true;
    button.textContent = "Writing...";
    try {
      const response = await fetch("/profile/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await guestCheckHeaders($("turnstileBox"))) },
        body: JSON.stringify({ source_text: source, target_role: state.role.trim(), tone: state.tone }),
      });
      if (!response.ok) { status.textContent = await errorMessage(response); return; }
      const profile = await response.json();
      // Keep the text being replaced, including edits made while waiting.
      if (state.about) previous = { headlines: state.headlines, about: state.about };
      state = { ...state, headlines: profile.headlines, about: profile.about };
      save();
      render();
      $("profileResult").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.input === "keyboard" ? "instant" : "smooth" });
      track("profile_write");
    } catch {
      status.textContent = "Could not reach the server. Check your connection and try again.";
    } finally {
      button.disabled = false;
      button.textContent = "Write headline and About";
    }
  }

  async function upload(file) {
    const status = $("writeStatus");
    status.textContent = "Reading the file...";
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/match/extract-cv", { method: "POST", body: form });
      if (!response.ok) { status.textContent = await errorMessage(response); return; }
      const { text } = await response.json();
      state.source = text.slice(0, $("sourceInput").maxLength);
      save();
      render();
      status.textContent = text.length > state.source.length ? "Long file: only the first part was kept." : "";
    } catch {
      status.textContent = "Could not read the file. Paste the text instead.";
    }
  }

  $("sourceInput").addEventListener("input", (e) => { state.source = e.target.value; save(); });
  $("roleInput").addEventListener("input", (e) => { state.role = e.target.value; save(); });
  $("toneSelect").addEventListener("change", (e) => { state.tone = e.target.value; save(); });
  $("fileInput").addEventListener("change", (e) => {
    if (e.target.files[0]) upload(e.target.files[0]);
    e.target.value = "";
  });
  $("aboutInput").addEventListener("input", (e) => {
    state.about = e.target.value;
    showCount($("aboutCount"), state.about.length, MAX_ABOUT);
    save();
  });
  $("writeBtn").addEventListener("click", write);
  $("copyAboutBtn").addEventListener("click", () => copy($("aboutInput").value, $("aboutInput")));
  $("undoBtn").addEventListener("click", () => {
    state = { ...state, ...previous };
    previous = null;
    save();
    render();
  });

  load();
  render();
})();
