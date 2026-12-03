// Resume builder page: form, live preview, saving and downloads.
// The resume stays in this browser. Never send its text to analytics.
(function () {
  const core = window.CVCore;
  const STORAGE_KEY = "resumeBuilder.v1";
  const HANDOFF_KEY = "resumeForMatch";

  const ENTRY_LABELS = {
    experience: {
      one: "job",
      fields: {
        role: ["Job title", "Backend Developer"], company: ["Company", "Northwind"],
        location: ["Location", "Remote"], start: ["Start", "Mar 2021"], end: ["End", "Present"],
        bullets: ["What you did, one line per point", "Cut page load time by 40%"],
      },
    },
    projects: {
      one: "project",
      fields: {
        name: ["Project name", "Uptime board"], link: ["Link", "github.com/you/project"],
        bullets: ["What it does, one line per point", "Used by 300 people a week"],
      },
    },
    education: {
      one: "school",
      fields: {
        degree: ["Degree", "BSc Computer Science"], school: ["School", "State University"],
        start: ["Start", "2017"], end: ["End", "2021"],
        bullets: ["Notes (optional), one line per point", "Graduated with distinction"],
      },
    },
  };

  const $ = (id) => document.getElementById(id);
  const formEl = $("cvForm");
  const previewEl = $("cvPreview");
  const statusEl = $("cvStatus");
  let cv = load();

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
      return core.normalizeCv(JSON.parse(localStorage.getItem(STORAGE_KEY)));
    } catch {
      return core.emptyCv();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
      statusEl.textContent = "";
    } catch {
      statusEl.textContent = "Your browser blocked saving. Download your resume before closing this tab.";
    }
  }

  function changed() {
    save();
    renderPreview();
  }

  function renderPreview() {
    const doc = core.buildDocument(cv);
    previewEl.className = `cv-paper cv-${cv.layout}`;
    previewEl.replaceChildren();
    if (!core.hasContent(cv)) {
      previewEl.append(el("p", "cv-empty", "Your resume appears here as you type."));
      return;
    }
    if (doc.name) previewEl.append(el("h2", "cv-name", doc.name));
    if (doc.headline) previewEl.append(el("p", "cv-headline", doc.headline));
    if (doc.contact.length) previewEl.append(el("p", "cv-contact", doc.contact.join("  |  ")));
    for (const section of doc.sections) {
      previewEl.append(el("h3", "", section.title));
      section.lines.forEach((line) => previewEl.append(el("p", "cv-text", line)));
      for (const item of section.entries) {
        const box = el("div", "cv-entry");
        const head = el("div", "cv-entry-head");
        head.append(el("strong", "", item.title), el("span", "", item.dates));
        box.append(head);
        if (item.meta) box.append(el("p", "cv-meta", item.meta));
        if (item.bullets.length) {
          const list = el("ul");
          item.bullets.forEach((b) => list.append(el("li", "", b)));
          box.append(list);
        }
        previewEl.append(box);
      }
    }
  }

  function renderEntries(kind) {
    const wrap = formEl.querySelector(`[data-entries="${kind}"]`);
    const { one, fields } = ENTRY_LABELS[kind];
    wrap.replaceChildren();
    cv[kind].forEach((item, index) => {
      const box = el("div", "cv-form-entry");
      for (const field of core.ENTRY_FIELDS[kind]) {
        const [labelText, example] = fields[field];
        const label = el("label", field === "bullets" ? "cv-input cv-input-wide" : "cv-input");
        const input = el(field === "bullets" ? "textarea" : "input");
        input.value = item[field];
        input.placeholder = example;
        input.addEventListener("input", () => {
          item[field] = input.value;
          changed();
        });
        label.append(el("span", "", labelText), input);
        box.append(label);
      }
      const actions = el("div", "cv-entry-actions");
      const button = (text, disabled, onClick) => {
        const node = el("button", "cv-link-button", text);
        node.type = "button";
        node.disabled = disabled;
        node.addEventListener("click", () => {
          onClick();
          renderEntries(kind);
          changed();
        });
        actions.append(node);
      };
      button("Move up", index === 0, () => {
        [cv[kind][index - 1], cv[kind][index]] = [cv[kind][index], cv[kind][index - 1]];
      });
      button(`Remove ${one}`, false, () => cv[kind].splice(index, 1));
      box.append(actions);
      wrap.append(box);
    });
  }

  function fillForm() {
    formEl.querySelectorAll("[data-field]").forEach((input) => {
      input.value = cv[input.dataset.field];
    });
    Object.keys(ENTRY_LABELS).forEach(renderEntries);
    renderPreview();
  }

  function requireContent() {
    if (core.hasContent(cv)) return true;
    statusEl.textContent = "Add your name or some experience first.";
    return false;
  }

  function downloadPdf() {
    if (!requireContent()) return;
    const title = document.title;
    // Browsers suggest the page title as the PDF file name.
    document.title = core.fileName(cv.name);
    window.addEventListener("afterprint", () => { document.title = title; }, { once: true });
    track("resume_pdf");
    window.print();
  }

  function wordDocument() {
    const { Document, Paragraph, TextRun, TabStopType } = window.docx;
    const compact = cv.layout === "compact";
    const font = compact ? "Calibri" : "Georgia";
    const size = compact ? 19 : 21; // half-points
    const text = (value, options = {}) => new TextRun({ text: value, font, size, ...options });
    const line = (runs, options = {}) => new Paragraph({ children: runs, spacing: { after: 40 }, ...options });
    const model = core.buildDocument(cv);
    const body = [];
    if (model.name) body.push(line([text(model.name, { bold: true, size: 36 })]));
    if (model.headline) body.push(line([text(model.headline)]));
    if (model.contact.length) body.push(line([text(model.contact.join("  |  "), { size: size - 2 })]));
    for (const section of model.sections) {
      body.push(line([text(section.title.toUpperCase(), { bold: true })], {
        spacing: { before: compact ? 160 : 240, after: 80 },
        border: { bottom: { style: "single", size: 6, color: "0E1D36", space: 2 } },
      }));
      section.lines.forEach((value) => body.push(line([text(value)])));
      for (const item of section.entries) {
        const head = [text(item.title, { bold: true })];
        if (item.dates) head.push(text(`\t${item.dates}`));
        body.push(line(head, { tabStops: [{ type: TabStopType.RIGHT, position: 10466 }] }));
        if (item.meta) body.push(line([text(item.meta, { italics: true })]));
        item.bullets.forEach((b) => body.push(line([text(b)], { bullet: { level: 0 } })));
      }
    }
    // A4 with 0.5 inch margins; 10466 twips is the usable width.
    const page = { size: { width: 11906, height: 16838 }, margin: { top: 720, bottom: 720, left: 720, right: 720 } };
    return new Document({ sections: [{ properties: { page }, children: body }] });
  }

  async function downloadWord() {
    if (!requireContent()) return;
    if (!window.docx) {
      statusEl.textContent = "The Word library did not load. Check your connection, or download a PDF.";
      return;
    }
    const blob = await window.docx.Packer.toBlob(wordDocument());
    const link = el("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${core.fileName(cv.name)}.docx`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    track("resume_word");
  }

  function checkAgainstJob() {
    if (!requireContent()) return;
    try {
      sessionStorage.setItem(HANDOFF_KEY, core.toPlainText(cv));
    } catch {
      statusEl.textContent = "Your browser blocked the hand-off. Download the resume and upload it in the match checker.";
      return;
    }
    track("resume_to_match");
    window.location.href = "/resume-job-match/";
  }

  // Buttons that wipe the form need a second click, without a browser dialog.
  function confirmTwice(button, action) {
    const label = button.textContent;
    let timer = null;
    button.addEventListener("click", () => {
      if (timer === null && core.hasContent(cv)) {
        button.textContent = "Click again to replace";
        timer = setTimeout(() => { button.textContent = label; timer = null; }, 4000);
        return;
      }
      clearTimeout(timer);
      timer = null;
      button.textContent = label;
      action();
      fillForm();
      save();
    });
  }

  formEl.addEventListener("submit", (event) => event.preventDefault());
  formEl.querySelectorAll("[data-field]").forEach((input) => {
    input.addEventListener("input", () => {
      cv[input.dataset.field] = input.value;
      changed();
    });
  });
  formEl.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.dataset.add;
      cv[kind].push(core.emptyEntry(kind));
      renderEntries(kind);
      changed();
      formEl.querySelector(`[data-entries="${kind}"] .cv-form-entry:last-child input`).focus();
    });
  });
  $("layoutSelect").addEventListener("change", (event) => {
    cv.layout = event.target.value;
    changed();
  });
  $("pdfBtn").addEventListener("click", downloadPdf);
  $("wordBtn").addEventListener("click", downloadWord);
  $("matchBtn").addEventListener("click", checkAgainstJob);
  confirmTwice($("exampleBtn"), () => { cv = core.exampleCv(); $("layoutSelect").value = cv.layout; });
  confirmTwice($("clearBtn"), () => { cv = core.emptyCv(); $("layoutSelect").value = cv.layout; });

  $("layoutSelect").value = cv.layout;
  fillForm();
})();
