// LinkedIn post writer page: AI draft, editor, feed preview and checks.
// Never send post or note text to analytics.
(function () {
  const core = window.PostCore;
  const STORAGE_KEY = "postWriter.v1";
  const MIN_NOTES = 20;
  const $ = (id) => document.getElementById(id);
  const fields = {
    notes: $("notesInput"), kind: $("kindSelect"), tone: $("toneSelect"), length: $("lengthSelect"),
    post: $("postInput"), name: $("nameInput"), headline: $("headlineInput"),
  };
  let device = "desktop";
  let expanded = false;
  let previousPost = null;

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
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      for (const [key, input] of Object.entries(fields)) {
        if (typeof saved[key] === "string" && saved[key]) input.value = saved[key];
      }
    } catch {
      // Damaged or blocked storage: start empty.
    }
  }

  function save() {
    try {
      const values = Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, input.value]));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Saving is a convenience; the page works without it.
    }
  }

  function render() {
    const text = fields.post.value;
    const name = fields.name.value.trim() || "Your name";
    $("feedName").textContent = name;
    $("feedAvatar").textContent = name.charAt(0).toUpperCase();
    $("feedHeadline").textContent = fields.headline.value.trim() || "Your headline";

    const body = $("feedBody");
    if (!text.trim()) {
      body.replaceChildren(el("span", "post-empty", "Your post appears here as you type."));
    } else {
      const folded = core.fold(text, device);
      body.replaceChildren(document.createTextNode(expanded || !folded.cut ? text : folded.visible));
      if (folded.cut) {
        const more = el("button", "post-more", expanded ? " show less" : " ...see more");
        more.type = "button";
        more.addEventListener("click", () => { expanded = !expanded; render(); });
        body.append(more);
      }
    }
    $("postFeed").classList.toggle("is-mobile", device === "mobile");

    const count = $("charCount");
    count.textContent = `${text.length} / ${core.MAX_CHARS}`;
    count.classList.toggle("is-over", text.length > core.MAX_CHARS);
    $("postChecks").replaceChildren(...(text.trim() ? core.checks(text) : []).map((c) => el("li", "", c.message)));
    $("undoBtn").hidden = previousPost === null;
  }

  function setPost(value) {
    fields.post.value = value;
    expanded = false;
    save();
    render();
  }

  function style(kind) {
    const input = fields.post;
    const { selectionStart: start, selectionEnd: end, value } = input;
    if (start === end) {
      $("postStatus").textContent = "Select some text in your post first.";
      return;
    }
    $("postStatus").textContent = "";
    const styled = core.toggleStyle(value.slice(start, end), kind);
    setPost(value.slice(0, start) + styled + value.slice(end));
    input.focus();
    input.setSelectionRange(start, start + styled.length);
  }

  async function errorMessage(response) {
    if (response.status === 429) return "You have used today's free AI drafts. You can keep writing and previewing, or come back tomorrow.";
    const body = await response.json().catch(() => null);
    return body && typeof body.detail === "string" ? body.detail : "Something went wrong. Please try again.";
  }

  function previewPostChunk(raw) {
    const trimmed = raw.trimStart();
    if (trimmed.startsWith("{") || trimmed.startsWith("```")) {
      const parsed = window.parsePartialJson?.(trimmed);
      if (parsed && typeof parsed.post === "string") return parsed.post;
      return "";
    }
    return trimmed;
  }

  async function draft() {
    const status = $("draftStatus");
    const button = $("draftBtn");
    const notes = fields.notes.value.trim();
    if (notes.length < MIN_NOTES) {
      status.textContent = `Write at least ${MIN_NOTES} characters of notes first.`;
      globalThis.needField?.(fields.notes, status);
      return;
    }
    status.textContent = "";
    button.disabled = true;
    button.textContent = "Writing...";
    const before = fields.post.value;
    let raw = "";
    let receivedDone = false;
    let streamError = null;
    try {
      const response = await fetch("/post/draft/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await guestCheckHeaders($("turnstileBox"))) },
        body: JSON.stringify({ notes, kind: fields.kind.value, tone: fields.tone.value, length: fields.length.value }),
      });
      if (!response.ok) {
        status.textContent = await errorMessage(response);
        return;
      }
      previousPost = before.trim() ? before : null;
      await window.readSSE(response, (event) => {
        if (event.event === "chunk") {
          raw += event.data || "";
          const partial = previewPostChunk(raw);
          if (partial) {
            fields.post.value = partial;
            expanded = false;
            render();
          }
        } else if (event.event === "done") {
          receivedDone = true;
          setPost(event.post);
          track("post_draft");
        } else if (event.event === "error") {
          streamError = event.detail || "Something went wrong. Please try again.";
        }
      });
      if (streamError) {
        status.textContent = streamError;
        if (!receivedDone && before !== fields.post.value) setPost(before);
      }
    } catch {
      status.textContent = "Could not reach the server. Check your connection and try again.";
      if (!receivedDone && before !== fields.post.value) setPost(before);
    } finally {
      button.disabled = false;
      button.textContent = "Draft with AI";
    }
  }

  async function copy() {
    const status = $("postStatus");
    if (!fields.post.value.trim()) {
      status.textContent = "There is nothing to copy yet.";
      return;
    }
    try {
      await navigator.clipboard.writeText(fields.post.value);
      status.textContent = "Copied. Paste it into LinkedIn.";
      track("post_copy");
    } catch {
      fields.post.select();
      status.textContent = "Your browser blocked copying. The text is selected: press Ctrl+C or Cmd+C.";
    }
  }

  Object.values(fields).forEach((input) => {
    input.addEventListener("input", () => {
      if (input === fields.post) $("postStatus").textContent = "";
      save();
      render();
    });
  });
  $("draftBtn").addEventListener("click", draft);
  $("copyBtn").addEventListener("click", copy);
  $("boldBtn").addEventListener("click", () => style("bold"));
  $("italicBtn").addEventListener("click", () => style("italic"));
  $("undoBtn").addEventListener("click", () => {
    const restored = previousPost;
    previousPost = null;
    setPost(restored);
  });
  document.querySelectorAll("[data-device]").forEach((button) => {
    button.addEventListener("click", () => {
      device = button.dataset.device;
      expanded = false;
      document.querySelectorAll("[data-device]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      render();
    });
  });

  load();
  render();
})();
