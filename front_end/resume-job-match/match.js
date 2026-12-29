// Resume vs job description match page.
const MIN_CHARS = 40;
const resumeEl = document.getElementById("resumeInput");
const jobEl = document.getElementById("jobInput");
const fileEl = document.getElementById("resumeFile");
const buttonEl = document.getElementById("matchBtn");
const exampleEl = document.getElementById("exampleBtn");
const statusEl = document.getElementById("matchStatus");
const resultsEl = document.getElementById("results");

const EXAMPLE_RESUME = `Jordan Lee
jordan.lee@example.com | +1 415 555 0100

Experience
Backend Developer, Northwind (Mar 2021 - Present)
- Built Python and FastAPI services handling 2 million requests a day
- Cut database costs by 30% by tuning Postgres queries
- Set up Docker builds and GitHub Actions pipelines

Education
BSc Computer Science (2017 - 2021)

Skills
Python, FastAPI, PostgreSQL, Docker, Git, REST APIs`;

const EXAMPLE_JOB = `Senior Backend Engineer

Requirements:
- 5+ years of experience building backend services
- Python, PostgreSQL and REST APIs
- Docker and Kubernetes in production
- AWS and strong communication

Nice to have:
- Terraform
- Kafka`;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function track(name, params) {
  // Never send any resume or job text to analytics.
  if (typeof gtag === "function") gtag("event", name, params);
}

async function readError(response) {
  const body = await response.json().catch(() => null);
  return body && typeof body.detail === "string" ? body.detail : "Something went wrong. Please try again.";
}

function block(title, explanation, ...children) {
  const section = el("div", "report-row");
  const content = el("div");
  if (explanation) content.append(el("p", "", explanation));
  content.append(...children);
  section.append(el("h3", "", title), content);
  return section;
}

function chips(labels, className) {
  const wrap = el("div", "report-tags");
  labels.forEach((label) => wrap.append(el("span", `lp-chip ${className}`, label)));
  return wrap;
}

function verdict(score) {
  if (score >= 75) return "Strong overlap. Check the gaps below, then tailor your top bullets to this job.";
  if (score >= 50) return "Partial overlap. Add the missing skills you really have, with an example of each.";
  return "Low overlap. This resume does not yet show much of what the job asks for.";
}

function experienceText({ required_years: asked, resume_years: shown, met }) {
  if (asked === null) return "The job does not state a minimum number of years.";
  if (shown === null) return `The job asks for ${asked}+ years. No date ranges were found in your resume, such as "Mar 2021 - Present".`;
  const verdictText = met ? "That meets it." : "That is short of it.";
  return `The job asks for ${asked}+ years. Your dates add up to about ${shown}. ${verdictText}`;
}

function render(report, isExample) {
  const score = el("div", "report-head");
  const headline = report.score === null ? "Match score unavailable" : `${report.score} / 100 match score`;
  score.append(el("h2", "", headline));
  if (isExample) score.append(el("p", "report-context", "Example - Jordan Lee for Senior Backend Engineer"));
  score.append(el("p", "match-verdict", report.score === null ? report.note : verdict(report.score)));
  const detail = el("div", "report-detail");

  const required = report.missing.filter((s) => s.required).map((s) => s.name);
  const optional = report.missing.filter((s) => !s.required).map((s) => s.name);
  if (required.length) {
    detail.append(block("Missing required skills", "Only add the ones you really have.", chips(required, "")));
  }
  if (optional.length) {
    detail.append(block("Missing nice-to-haves", "", chips(optional, "match-chip-optional")));
  }
  if (report.matched.length) {
    detail.append(block("Found in your resume", "", chips(report.matched.map((s) => s.name), "lp-chip-ok")));
  }
  if (report.missing_keywords.length) {
    detail.append(block(
      "Words the job repeats that your resume never uses",
      "Not all of these matter. Use the ones that describe your work.",
      chips(report.missing_keywords, "match-chip-optional"),
    ));
  }
  detail.append(block("Years of experience", experienceText(report.experience)));

  const list = el("ul", "match-checks");
  report.checks.forEach((check) => {
    const item = el("li", check.ok ? "is-ok" : "is-fix");
    item.append(el("b", "", check.ok ? "Pass" : "Review"), el("span", "", check.message));
    list.append(item);
  });
  detail.append(block("Resume basics", "", list));
  resultsEl.replaceChildren(score, detail);
  resultsEl.hidden = false;
  resultsEl.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.input === "keyboard" ? "instant" : "smooth", block: "start" });
}

let activeRunId = 0;
let activeQueue = null;

function sectionNode(event) {
  if (event.kind === "missing_required") {
    return block("Missing required skills", "Only add the ones you really have.", chips(event.items, ""));
  }
  if (event.kind === "missing_optional") {
    return block("Missing nice-to-haves", "", chips(event.items, "match-chip-optional"));
  }
  if (event.kind === "matched") {
    return block("Found in your resume", "", chips(event.items, "lp-chip-ok"));
  }
  if (event.kind === "missing_keywords") {
    return block(
      "Words the job repeats that your resume never uses",
      "Not all of these matter. Use the ones that describe your work.",
      chips(event.items, "match-chip-optional"),
    );
  }
  if (event.kind === "experience") {
    return block("Years of experience", experienceText(event.data));
  }
  if (event.kind === "checks") {
    const list = el("ul", "match-checks");
    event.items.forEach((check) => {
      const item = el("li", check.ok ? "is-ok" : "is-fix");
      item.append(el("b", "", check.ok ? "Pass" : "Review"), el("span", "", check.message));
      list.append(item);
    });
    return block("Resume basics", "", list);
  }
  return null;
}

async function runMatch(isExample = false) {
  if (buttonEl.disabled) return;
  const resume = resumeEl.value.trim();
  const job = jobEl.value.trim();
  if (resume.length < MIN_CHARS || job.length < MIN_CHARS) {
    statusEl.textContent = resume.length < MIN_CHARS && job.length < MIN_CHARS
      ? "Add both your resume and the job description first."
      : `Add at least ${MIN_CHARS} characters of ${resume.length < MIN_CHARS ? "your resume" : "the job description"}.`;
    globalThis.needField?.(resume.length < MIN_CHARS ? resumeEl : jobEl, statusEl);
    return;
  }
  statusEl.textContent = "";
  resultsEl.hidden = true;
  buttonEl.disabled = true;
  exampleEl.disabled = true;
  buttonEl.textContent = "Comparing...";
  activeRunId += 1;
  const runId = activeRunId;
  activeQueue?.cancel();
  let detailEl = null;
  activeQueue = window.createStreamQueue((node) => {
    if (runId !== activeRunId || !detailEl || !node) return;
    detailEl.append(node);
  });
  try {
    const response = await fetch("/match/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resume, job_text: job }),
    });
    if (!response.ok) {
      statusEl.textContent = await readError(response);
      return;
    }
    await window.readSSE(response, (event) => {
      if (runId !== activeRunId) return;
      if (event.event === "head") {
        const score = el("div", "report-head");
        const headline = event.score === null ? "Match score unavailable" : `${event.score} / 100 match score`;
        score.append(el("h2", "", headline));
        if (isExample) score.append(el("p", "report-context", "Example - Jordan Lee for Senior Backend Engineer"));
        score.append(el("p", "match-verdict", event.score === null ? event.note : verdict(event.score)));
        detailEl = el("div", "report-detail");
        resultsEl.replaceChildren(score, detailEl);
        resultsEl.hidden = false;
        resultsEl.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.input === "keyboard" ? "instant" : "smooth", block: "start" });
      } else if (event.event === "section") {
        const node = sectionNode(event);
        if (node) activeQueue.push(node);
      } else if (event.event === "done") {
        track("resume_match", { score: event.score });
      }
    });
  } catch {
    if (runId === activeRunId) {
      statusEl.textContent = "Could not reach the server. Check your connection and try again.";
    }
  } finally {
    if (runId === activeRunId) {
      buttonEl.disabled = false;
      exampleEl.disabled = false;
      buttonEl.textContent = "Compare";
    }
  }
}

async function uploadResume() {
  const file = fileEl.files[0];
  if (!file) return;
  statusEl.textContent = "";
  const form = new FormData();
  form.append("file", file);
  try {
    const response = await fetch("/match/extract-cv", { method: "POST", body: form });
    if (!response.ok) {
      statusEl.textContent = await readError(response);
      return;
    }
    resumeEl.value = (await response.json()).text;
    resultsEl.hidden = true;
    track("resume_upload", {});
  } catch {
    statusEl.textContent = "Could not upload the file. Try again or paste the text.";
  } finally {
    fileEl.value = "";
  }
}

// The resume builder hands its text over through sessionStorage.
try {
  const handedOver = sessionStorage.getItem("resumeForMatch");
  if (handedOver) {
    resumeEl.value = handedOver;
    sessionStorage.removeItem("resumeForMatch");
    jobEl.focus();
  }
} catch {
  // Storage is blocked; the user can paste instead.
}

buttonEl.addEventListener("click", () => runMatch());
fileEl.addEventListener("change", uploadResume);
exampleEl.addEventListener("click", () => {
  resumeEl.value = EXAMPLE_RESUME;
  jobEl.value = EXAMPLE_JOB;
  runMatch(true);
});
