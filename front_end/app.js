// API_BASE_URL is defined in config.js, which loads before this file.
const RAIL_PIN_STORAGE_KEY = "linkedinJobGeneratorRailPinned";
const AUTH_TOKEN_STORAGE_KEY = "linkedinJobGeneratorAccessToken";
const embeddedAuth = document.documentElement.classList.contains("embedded-auth");

function notifyAccountDialog(result) {
  window.parent.postMessage(`account-dialog:${result}`, window.location.origin);
}
const ANSWERS_STORAGE_KEY = "linkedinJobGeneratorAnswers";
const DRAFT_STORAGE_KEY = "linkedinJobGeneratorDraft";
const MARKDOWN_STORAGE_KEY = "linkedinJobGeneratorMarkdown";
const SETTINGS_STORAGE_KEY = "linkedinJobGeneratorSettings";
const PAY_STORAGE_KEY = "linkedinJobGeneratorPay";

// Draft tools live in features.js and register themselves here. Calling one before it
// loads (or if it fails) must never break generate and refine.
function feature(name, ...args) {
  try {
    const fn = window.__features && window.__features[name];
    return fn ? fn(...args) : undefined;
  } catch (err) {
    console.warn(`Feature ${name} failed:`, err);
    return undefined;
  }
}

// Built-in copy of the intake questions (mirrors src/agent/questions.py).
// The form is drawn from this immediately so it never waits for the backend.
const fallbackQuestions = [
  { question_name: "company_name", question_text: "What is your company name?", required: true, answer_type: "text" },
  { question_name: "role_title", question_text: "What role are you hiring for?", required: true, answer_type: "text" },
  { question_name: "role_summary", question_text: "Why is the company hiring this role, and what should this person help accomplish?", required: true, answer_type: "text" },
  { question_name: "responsibilities", question_text: "What are the primary responsibilities for this role?", required: true, answer_type: "list" },
  { question_name: "requirements", question_text: "What skills, experience, or qualifications are required?", required: true, answer_type: "list" },
  { question_name: "nice_to_haves", question_text: "What skills or experience would be nice to have, but not required?", required: false, answer_type: "list" },
  { question_name: "company_description", question_text: "How would you describe the company in a few sentences?", required: false, answer_type: "text" },
  { question_name: "why_join_us", question_text: "Why should candidates be excited to join this company or team?\n(mission, culture, growth, impact, or interesting work.)", required: false, answer_type: "text" },
  { question_name: "benefits", question_text: "Are there any benefit, perk, or compensation details you would like to include?", required: false, answer_type: "list" },
];

const sampleAnswers = {
  company_name: "Alex AI",
  role_title: "AI Engineer Intern",
  role_summary: "Help build, monitor, and evaluate AI systems that generate high-quality LinkedIn job descriptions.",
  responsibilities: "Monitor machine learning pipelines\nEvaluate model output quality\n Prepare and clean training data\n Support prompt testing and model comparison",
  requirements: "Python\n SQL\n Basic machine learning knowledge\n Experience working with data pipelines",
  company_description: "Alex AI is a startup building tools that help companies create better hiring content using AI.",
  nice_to_haves:  "System design\nFigma\n Frontend development\nSignal processing",
  benefits:"Health insurance\nLunch\nbreakfast\nand covered \nHands-on AI engineering experience",
  why_join_us: "Join a fast-moving startup where interns can work on real AI systems, learn quickly, and have visible impact.",
  equal_opportunity: "yes",
  tone: "enthusiastic, startup-like, and professional",
  target_length: "long",
};

const sampleDraft = {
  title: "Product Manager",
  about_company: "Northstar Labs builds practical hiring tools for small recruiting teams that need clearer workflows, better candidate communication, and faster role planning.",
  about_role: "The Product Manager will lead planning and delivery for a growing hiring platform. This person will work closely with design, engineering, and customer-facing teams to turn recruiter feedback into focused product improvements.",
  responsibilities: [
    "Define product requirements, priorities, and success metrics for new hiring workflow features.",
    "Coordinate design and engineering work from discovery through launch.",
    "Review product analytics, customer feedback, and user research to identify practical improvements.",
    "Partner with stakeholders to keep releases focused, useful, and aligned with business goals.",
  ],
  requirements: [
    "Experience managing software products from planning through delivery.",
    "Strong written communication and comfort turning ambiguity into clear product direction.",
    "Ability to work with cross-functional teams across design, engineering, and go-to-market.",
    "Comfort using product metrics and qualitative feedback to make decisions.",
  ],
  nice_to_haves: [
    "Experience with recruiting, HR technology, or workflow automation products.",
    "Familiarity with B2B SaaS product development.",
  ],
  benefits: [
    "Flexible remote-friendly work culture.",
    "Health, dental, and vision coverage.",
    "Learning budget for courses, books, and conferences.",
  ],
  why_join_us: "This is a chance to shape a product that helps lean recruiting teams write better roles, move faster, and create a more thoughtful candidate experience.",
  equal_opportunity: "Northstar Labs is an equal opportunity employer and welcomes applicants from all backgrounds.",
};

const sampleMarkdown = `# Product Manager

## About Northstar Labs
Northstar Labs builds practical hiring tools for small recruiting teams that need clearer workflows, better candidate communication, and faster role planning.

## About the Role
The Product Manager will lead planning and delivery for a growing hiring platform. This person will work closely with design, engineering, and customer-facing teams to turn recruiter feedback into focused product improvements.

## Responsibilities
- Define product requirements, priorities, and success metrics for new hiring workflow features.
- Coordinate design and engineering work from discovery through launch.
- Review product analytics, customer feedback, and user research to identify practical improvements.
- Partner with stakeholders to keep releases focused, useful, and aligned with business goals.

## Requirements
- Experience managing software products from planning through delivery.
- Strong written communication and comfort turning ambiguity into clear product direction.
- Ability to work with cross-functional teams across design, engineering, and go-to-market.
- Comfort using product metrics and qualitative feedback to make decisions.

## Nice to Have
- Experience with recruiting, HR technology, or workflow automation products.
- Familiarity with B2B SaaS product development.

## Benefits
- Flexible remote-friendly work culture.
- Health, dental, and vision coverage.
- Learning budget for courses, books, and conferences.

## Why Join Us
This is a chance to shape a product that helps lean recruiting teams write better roles, move faster, and create a more thoughtful candidate experience.

## Equal Opportunity
Northstar Labs is an equal opportunity employer and welcomes applicants from all backgrounds.`;

const fieldsAcceptedByApi = new Set([
  "company_name",
  "role_title",
  "role_summary",
  "responsibilities",
  "requirements",
  "company_description",
  "nice_to_haves",
  "benefits",
  "why_join_us",
  "team_context",
  "equal_opportunity",
  "tone",
  "target_length",
]);

const state = {
  questions: [],
  answers: {},
  openQuestion: null,
  missingRequired: new Set(),
  currentDraft: null,
  currentMarkdown: "",
  draftOutdated: false,
  railPinned: localStorage.getItem(RAIL_PIN_STORAGE_KEY) === "true",
  authMode: "login",
  accessToken: localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || "",
  user: null,
  credits: null,
  pay: { min: "", max: "", currency: "USD", period: "year" },
  config: null,
  settings: {
    tone: "Professional & Authoritative",
    target_length: "medium",
    equal_opportunity: "yes",
  },
};

const elements = {
  authModal: document.querySelector("#authModal"),
  signInBtn: document.querySelector("#signInBtn"),
  userProfile: document.querySelector("#userProfile"),
  creditsContainer: document.querySelector("#creditsContainer"),
  workspaceCredits: document.querySelector("#workspaceCredits"),
  buyCreditsBtn: document.querySelector("#buyCreditsBtn"),
  userUsername: document.querySelector("#userUsername"),
  signOutBtn: document.querySelector("#signOutBtn"),
  closeModalBtn: document.querySelector("#closeModalBtn"),
  
  billingModal: document.querySelector("#billingModal"),
  closeBillingModalBtn: document.querySelector("#closeBillingModalBtn"),
  billingMessageBox: document.querySelector("#billingMessageBox"),
  
  authView: document.querySelector("#authView"),
  otpView: document.querySelector("#otpView"),
  modalTitle: document.querySelector("#modalTitle"),
  modalSubtitle: document.querySelector("#modalSubtitle"),
  modalAuthForm: document.querySelector("#modalAuthForm"),
  modalUsername: document.querySelector("#modalUsername"),
  modalEmail: document.querySelector("#modalEmail"),
  modalPassword: document.querySelector("#modalPassword"),
  modalSubmitBtn: document.querySelector("#modalSubmitBtn"),
  modalToggleModeBtn: document.querySelector("#modalToggleModeBtn"),
  
  modalOtpForm: document.querySelector("#modalOtpForm"),
  modalOtp: document.querySelector("#modalOtp"),
  modalOtpSubmitBtn: document.querySelector("#modalOtpSubmitBtn"),
  modalResendOtpBtn: document.querySelector("#modalResendOtpBtn"),
  modalCancelOtpBtn: document.querySelector("#modalCancelOtpBtn"),
  modalMessageBox: document.querySelector("#modalMessageBox"),
  modalForgotPasswordBtn: document.querySelector("#modalForgotPasswordBtn"),
  resetPasswordView: document.querySelector("#resetPasswordView"),
  modalResetPasswordForm: document.querySelector("#modalResetPasswordForm"),
  resetOtp: document.querySelector("#resetOtp"),
  resetNewPassword: document.querySelector("#resetNewPassword"),
  modalCancelResetBtn: document.querySelector("#modalCancelResetBtn"),
  modalResetPasswordSubmitBtn: document.querySelector("#modalResetPasswordSubmitBtn"),
  usernameModal: document.querySelector("#usernameModal"),
  closeUsernameModalBtn: document.querySelector("#closeUsernameModalBtn"),
  modalUsernameForm: document.querySelector("#modalUsernameForm"),
  newUsernameInput: document.querySelector("#newUsernameInput"),
  usernameMessageBox: document.querySelector("#usernameMessageBox"),

  // Core workspace elements
  railNav: document.querySelector(".question-rail"),
  questionRail: document.querySelector("#questionRail"),
  railToggle: document.querySelector("#railToggle"),
  questionList: document.querySelector("#questionList"),
  // sampleButton: document.querySelector("#sampleButton"),
  // sampleOutputButton: document.querySelector("#sampleOutputButton"),
  clearButton: document.querySelector("#clearButton"),
  generateButton: document.querySelector("#generateButton"),
  draftWarning: document.querySelector("#draftWarning"),
  messageBox: document.querySelector("#messageBox"),
  markdownPreview: document.querySelector("#markdownPreview"),
  copyButton: document.querySelector("#copyButton"),
  exportDocxButton: document.querySelector("#exportDocxButton"),
  refineInput: document.querySelector("#refineInput"),
  refineButton: document.querySelector("#refineButton"),

  // Model settings elements
  settingTone: document.querySelector("#settingTone"),
  lengthControl: document.querySelector("#lengthControl"),
  eeoControl: document.querySelector("#eeoControl"),

  // Document upload elements
  docUploadBox: document.querySelector("#docUploadBox"),
  docFileInput: document.querySelector("#docFileInput"),
  docUploadContent: document.querySelector("#docUploadContent"),
  docUploadStatus: document.querySelector("#docUploadStatus"),
  docUploadStatusText: document.querySelector("#docUploadStatusText"),
  triggerUploadBtn: document.querySelector("#triggerUploadBtn"),
};

// Public settings (credit packs, free credits, Turnstile key) from the server.
let configPromise = null;
function loadConfig() {
  configPromise = fetch(apiUrl("/config"))
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null)
    .then((config) => {
      if (config) state.config = config;
      return config;
    });
  return configPromise;
}

// Optional bot check (Cloudflare Turnstile) for guests, used only when the server enables it.
let turnstileScript = null;
let turnstileWidgetId = null;
async function turnstileToken() {
  await configPromise;
  const siteKey = state.config && state.config.turnstile_site_key;
  if (!siteKey) return null;
  if (!turnstileScript) {
    turnstileScript = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.append(script);
    });
  }
  if (!(await turnstileScript) || !window.turnstile) return null;
  return new Promise((resolve) => {
    const box = document.getElementById("turnstileBox");
    if (!box) return resolve(null);
    if (turnstileWidgetId !== null) window.turnstile.remove(turnstileWidgetId);
    const timer = setTimeout(() => resolve(null), 20000);
    turnstileWidgetId = window.turnstile.render(box, {
      sitekey: siteKey,
      appearance: "interaction-only",
      callback: (token) => { clearTimeout(timer); resolve(token); },
      "error-callback": () => { clearTimeout(timer); resolve(null); },
    });
  });
}

async function guestHeaders() {
  if (state.accessToken) return {};
  const token = await turnstileToken();
  return token ? { "X-Turnstile-Token": token } : {};
}

function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

function parseList(value) {
  return value.split(/\n|,/).map((item) => item.trim()).filter(Boolean);
}

function formatFieldName(name) {
  if (name == "nice_to_haves") return "Nice To Have";
  return name.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function setMessage(text = "", type = "error") {
  elements.messageBox.textContent = text;
  elements.messageBox.classList.toggle("hidden", !text);
  elements.messageBox.classList.toggle("info", type === "info");
}

function setAuthState(data) {
  state.user = data?.user || null;
  state.credits = data?.credits || null;
  if (data?.access_token) {
    state.accessToken = data.access_token;
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.access_token);
  }
  renderAuth();
  renderDraft();
  if (embeddedAuth && state.user) notifyAccountDialog("success");
}

function clearAuthState() {
  state.user = null;
  state.credits = null;
  state.accessToken = "";
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  renderAuth();
  renderDraft();
}

function renderAuth() {
  const loggedIn = Boolean(state.user);

  elements.signInBtn.classList.toggle("hidden", loggedIn);
  elements.userProfile.classList.toggle("hidden", !loggedIn);
  elements.creditsContainer.classList.toggle("hidden", !loggedIn);

  if (loggedIn && state.user) {
    const displayName = state.user.username || state.user.email.split("@")[0];
    elements.userUsername.textContent = `Hi, ${displayName}`;
    elements.workspaceCredits.textContent = `${state.credits ?? 0} refine credits`;
  }
}

function creditValue(primaryKey, responseKey, fallback = 0) {
  if (!state.credits) return fallback;
  const value = state.credits[primaryKey] ?? state.credits[responseKey];
  return typeof value === "number" ? value : fallback;
}

function creditWord(value) {
  return value === 0 || value === 1 ? "Credit" : "Credits";
}

function updateAnswer(field, value) {
  state.answers[field] = value;
  if (value.trim()) state.missingRequired.delete(field);
  if (state.currentDraft) state.draftOutdated = true;
  try {
    localStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(state.answers));
  } catch (err) {
    console.warn("Could not save answers to localStorage:", err);
  }
  renderProgress();
  renderDraft();
  renderQuestionStatus(field);
}

function getSkippedFields() {
  const skipped = state.questions
    .filter((question) => !question.required && !state.answers[question.question_name]?.trim())
    .map((question) => question.question_name);
  if (state.settings.equal_opportunity === "no") {
    skipped.push("equal_opportunity");
  }
  return skipped;
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state.settings));
  } catch (err) {
    console.warn("Could not save settings to localStorage:", err);
  }
}

function renderSettings() {
  if (!elements.settingTone) return;

  elements.settingTone.value = state.settings.tone;

  if (elements.lengthControl) {
    elements.lengthControl.querySelectorAll(".segment-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === state.settings.target_length);
    });
  }

  if (elements.eeoControl) {
    elements.eeoControl.querySelectorAll(".segment-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === state.settings.equal_opportunity);
    });
  }
}

// Optional pay range. Sent as numbers; the server prints it exactly as typed.
function payNumbers() {
  const min = parseFloat(state.pay.min);
  const max = parseFloat(state.pay.max);
  return {
    min: Number.isFinite(min) && min > 0 ? min : null,
    max: Number.isFinite(max) && max > 0 ? max : null,
  };
}

function payJobInfo() {
  const { min, max } = payNumbers();
  const valid = min !== null && max !== null && min <= max;
  return {
    pay_min: valid ? min : null,
    pay_max: valid ? max : null,
    pay_currency: state.pay.currency,
    pay_period: state.pay.period,
  };
}

function renderPay() {
  const fields = { payMin: state.pay.min, payMax: state.pay.max, payCurrency: state.pay.currency, payPeriod: state.pay.period };
  for (const [id, value] of Object.entries(fields)) {
    const node = document.getElementById(id);
    if (node) node.value = value;
  }
  const notice = document.getElementById("payNotice");
  if (!notice) return;
  const { min, max } = payNumbers();
  const bad = min !== null && max !== null && min > max;
  const partial = (min === null) !== (max === null);
  notice.classList.toggle("pay-error", bad);
  if (bad) notice.textContent = "Minimum is higher than maximum. The pay range will be left out until you fix it.";
  else if (partial) notice.textContent = "Add both a minimum and a maximum to include a pay range.";
  else notice.textContent = "Leave it empty to skip. If you add it, it appears exactly as you type it. The AI never writes pay numbers.";
}

function loadPay() {
  try {
    const saved = localStorage.getItem(PAY_STORAGE_KEY);
    if (saved) state.pay = { ...state.pay, ...JSON.parse(saved) };
  } catch (err) {
    console.warn("Could not load pay range:", err);
  }
}

function onPayChanged() {
  state.pay = {
    min: document.getElementById("payMin").value,
    max: document.getElementById("payMax").value,
    currency: document.getElementById("payCurrency").value,
    period: document.getElementById("payPeriod").value,
  };
  try {
    localStorage.setItem(PAY_STORAGE_KEY, JSON.stringify(state.pay));
  } catch (err) {
    console.warn("Could not save pay range:", err);
  }
  renderPay();
  if (state.currentDraft) state.draftOutdated = true;
  renderDraft();
}

function buildJobInfo() {
  const jobInfo = {
    company_name: "",
    role_title: "",
    role_summary: "",
    responsibilities: [],
    requirements: [],
    company_description: null,
    nice_to_haves: [],
    benefits: [],
    why_join_us: "",
    equal_opportunity: "",
    tone: "Professional & Authoritative",
    target_length: "medium",
  };

  for (const question of state.questions) {
    const field = question.question_name;
    const rawValue = state.answers[field]?.trim();
    if (!fieldsAcceptedByApi.has(field) || !rawValue) continue;
    jobInfo[field] = question.answer_type === "list" ? parseList(rawValue) : rawValue;
  }

  jobInfo.tone = state.settings.tone;
  jobInfo.target_length = state.settings.target_length;
  jobInfo.equal_opportunity = state.settings.equal_opportunity;
  Object.assign(jobInfo, payJobInfo());

  return jobInfo;
}

function renderQuestions() {
  elements.questionList.innerHTML = "";
  elements.questionRail.innerHTML = "";

  for (const [index, question] of state.questions.entries()) {
    const isOpen = state.openQuestion === question.question_name;
    const value = state.answers[question.question_name] || "";
    const isMissing = state.missingRequired.has(question.question_name);
    const isAnswered = Boolean(value.trim());

    const railButton = document.createElement("button");
    railButton.className = `rail-button${isOpen ? " active" : ""}${isMissing ? " missing" : ""}${isAnswered ? " answered" : ""}`;
    railButton.type = "button";
    railButton.textContent = String(index + 1).padStart(2, "0");
    railButton.setAttribute("aria-label", `Go to question ${index + 1}: ${formatFieldName(question.question_name)}`);
    railButton.addEventListener("click", () => {
      state.openQuestion = question.question_name;
      renderQuestions();
      const target = document.querySelector(`[data-field="${question.question_name}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      const nextInput = document.querySelector(`[data-field="${question.question_name}"] textarea`);
      if (nextInput) setTimeout(() => nextInput.focus(), 260);
    });
    elements.questionRail.append(railButton);

    const card = document.createElement("section");
    card.className = `question-card${isOpen ? " open" : ""}${isMissing ? " missing" : ""}${isAnswered ? " answered" : ""}`;
    card.dataset.field = question.question_name;

    const summary = document.createElement("button");
    summary.className = "question-summary";
    summary.type = "button";
    summary.setAttribute("aria-expanded", String(isOpen));
    summary.addEventListener("click", () => {
      state.openQuestion = isOpen ? null : question.question_name;
      renderQuestions();
      const nextInput = document.querySelector(`[data-field="${question.question_name}"] textarea`);
      if (!isOpen && nextInput) setTimeout(() => nextInput.focus(), 210);
    });

    const number = document.createElement("span");
    number.className = "question-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const title = document.createElement("span");
    title.className = "question-title";
    const titleStrong = document.createElement("strong");
    titleStrong.textContent = formatFieldName(question.question_name);
    const titleMeta = document.createElement("span");
    titleMeta.className = "question-meta";
    titleMeta.textContent = questionMetaText(question, value, isMissing);
    title.append(titleStrong, titleMeta);

    const actions = document.createElement("div");
    actions.className = "question-actions";

    if (isOpen) {
      const clearBtn = document.createElement("span");
      clearBtn.className = `clear-question-btn${value.trim() ? "" : " hidden"}`;
      clearBtn.textContent = "Clear";
      clearBtn.setAttribute("role", "button");
      clearBtn.setAttribute("tabindex", "0");
      clearBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        updateAnswer(question.question_name, "");
        const textarea = card.querySelector("textarea");
        if (textarea) {
          textarea.value = "";
          textarea.focus();
        }
      });
      actions.append(clearBtn);
    }

    const expand = document.createElement("span");
    expand.className = "expand-label";
    expand.textContent = isOpen ? "Close" : "Expand";
    actions.append(expand);

    summary.append(number, title, actions);

    const body = document.createElement("div");
    body.className = "question-body";
    const bodyInner = document.createElement("div");
    bodyInner.className = "question-body-inner";
    const prompt = document.createElement("p");
    prompt.textContent = question.question_text;
    const input = document.createElement("textarea");
    input.setAttribute("aria-label", question.question_text);
    input.value = value;
    input.rows = question.answer_type === "list" ? 5 : 4;
    input.placeholder = question.answer_type === "list" ? "Add one item per line." : "Type your answer.";
    input.addEventListener("input", (event) => updateAnswer(question.question_name, event.target.value));

    const hint = document.createElement("div");
    hint.className = "hint-row";
    const leftHint = document.createElement("span");
    leftHint.textContent = question.answer_type === "list" ? "Use separate lines for multiple items." : "Answer before generating.";
    const rightHint = document.createElement("span");
    rightHint.textContent = question.required ? "Required" : "Optional";
    hint.append(leftHint, rightHint);

    bodyInner.append(prompt, input, hint);
    body.append(bodyInner);
    card.append(summary, body);
    elements.questionList.append(card);
  }
}

function adjustRailPosition() {
  const rail = elements.railNav;
  if (!rail) return;
  // Fixed in the vertical middle of the screen. CSS centres it with translateY(-50%).
  rail.style.top = "50%";
}

function renderRailPin() {
  document.body.classList.toggle("rail-pinned", state.railPinned);
  if (elements.railToggle) {
    elements.railToggle.setAttribute("aria-pressed", String(state.railPinned));
    elements.railToggle.title = state.railPinned ? "Unpin / Auto-hide" : "Pin open";
  }
  adjustRailPosition();
}

function questionMetaText(question, value, isMissing) {
  if (isMissing) return "Required answer missing";
  if (value.trim()) return "Answered";
  return question.required ? "Required" : "Optional";
}

function renderQuestionStatus(field) {
  const question = state.questions.find((item) => item.question_name === field);
  const card = document.querySelector(`[data-field="${field}"]`);
  if (!question || !card) return;
  const value = state.answers[field] || "";
  const isMissing = state.missingRequired.has(field);
  card.classList.toggle("missing", isMissing);
  card.classList.toggle("answered", Boolean(value.trim()));
  const meta = card.querySelector(".question-meta");
  if (meta) meta.textContent = questionMetaText(question, value, isMissing);
  const clearBtn = card.querySelector(".clear-question-btn");
  if (clearBtn) clearBtn.classList.toggle("hidden", !value.trim());
  const questionIndex = state.questions.findIndex((item) => item.question_name === field);
  const railButton = elements.questionRail.children[questionIndex];
  if (railButton) {
    railButton.classList.toggle("missing", isMissing);
    railButton.classList.toggle("answered", Boolean(value.trim()));
  }
}

function renderProgress() {
  const answeredCount = state.questions.filter((question) => state.answers[question.question_name]?.trim()).length;
  if (elements.progressText) elements.progressText.textContent = `${answeredCount} answered`;
}

function renderDraft() {
  elements.draftWarning.classList.toggle("hidden", !state.draftOutdated);
  elements.refineButton.disabled = !state.currentDraft || state.draftOutdated;
  elements.copyButton.disabled = !state.currentMarkdown;
  elements.exportDocxButton.disabled = !state.currentMarkdown;

  if (!state.currentMarkdown) {
    elements.markdownPreview.classList.add("empty");
    elements.markdownPreview.textContent = "Generate a draft to preview the job description.";
  } else {
    elements.markdownPreview.classList.remove("empty");
    elements.markdownPreview.innerHTML = markdownToHtml(state.currentMarkdown);
  }
  feature("afterRenderDraft");
}

function renderAll() {
  renderQuestions();
  renderProgress();
  renderSettings();
  renderDraft();
}

function missingRequiredFields() {
  return state.questions
    .filter((question) => question.required && !state.answers[question.question_name]?.trim())
    .map((question) => question.question_name);
}

function setLoading(button, loadingText) {
  const originalText = button.textContent;
  button.textContent = loadingText;
  button.disabled = true;
  return () => {
    button.textContent = originalText;
    button.disabled = false;
    renderDraft();
  };
}

function showButtonSuccess(button, successText) {
  const originalText = button.dataset.originalText || button.textContent;
  button.dataset.originalText = originalText;
  button.textContent = successText;
  button.classList.add("button-success");
  window.clearTimeout(button._successTimer);
  button._successTimer = window.setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove("button-success");
  }, 1800);
}

function formatErrorDetail(detail) {
  if (!detail) return "Request failed";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map(err => {
      const field = err.loc ? err.loc.join(".") : "field";
      return `${field}: ${err.msg}`;
    }).join("; ");
  }
  if (typeof detail === "object") return JSON.stringify(detail);
  return String(detail);
}

const WAKE_HINT_DELAY_MS = 3000;
const WAKE_HINT_TEXT = "Waking up the server, this can take up to 15 seconds...";

// Shows a hint if a request is slow (likely a sleeping host).
// Returns a function that clears the timer and restores the previous message.
function startWakeHint() {
  const previousText = elements.messageBox.textContent;
  const previousType = elements.messageBox.classList.contains("info") ? "info" : "error";
  const modalOpen = elements.modalMessageBox && !elements.modalMessageBox.closest(".hidden");
  let shown = false;
  const timer = setTimeout(() => {
    shown = true;
    setMessage(WAKE_HINT_TEXT, "info");
    if (modalOpen) setModalMessage(WAKE_HINT_TEXT, "info");
  }, WAKE_HINT_DELAY_MS);
  return () => {
    clearTimeout(timer);
    if (shown) {
      setMessage(previousText, previousType);
      if (modalOpen) setModalMessage("");
    }
  };
}

async function callApi(path, body = null, extraHeaders = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  if (state.accessToken) {
    headers["Authorization"] = `Bearer ${state.accessToken}`;
  }
  const options = {
    method: body ? "POST" : "GET",
    headers,
  };
  if (body) {
    options.body = JSON.stringify(body);
  }
  const stopWakeHint = startWakeHint();
  let response;
  try {
    response = await fetch(apiUrl(path), options);
  } finally {
    stopWakeHint();
  }
  const data = await response.json();
  if (!response.ok) {
    throw new Error(formatErrorDetail(data.detail || data));
  }
  return data;
}

async function streamApi(path, body, onChunk, onDone, extraHeaders = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  if (state.accessToken) {
    headers["Authorization"] = `Bearer ${state.accessToken}`;
  }
  const stopWakeHint = startWakeHint();
  let response;
  try {
    response = await fetch(apiUrl(path), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  } finally {
    stopWakeHint();
  }

  if (!response.ok) {
    if (response.status === 401 && state.accessToken) {
      clearAuthState();
      openModal();
      throw new Error("Your session expired. Please sign in again.");
    }
    let errData;
    try {
      errData = await response.json();
    } catch {
      errData = { detail: response.statusText };
    }
    throw new Error(formatErrorDetail(errData.detail || errData));
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n\n");
    buffer = lines.pop(); // Retain incomplete line

    for (const block of lines) {
      const line = block.trim();
      if (!line.startsWith("data:")) continue;
      const jsonStr = line.replace(/^data:\s*/, "");
      try {
        const payload = JSON.parse(jsonStr);
        if (payload.event === "chunk") {
          onChunk(payload.data);
        } else if (payload.event === "done") {
          onDone(payload);
        } else if (payload.event === "refunded") {
          if (typeof payload.credits_remaining === "number") {
            state.credits = payload.credits_remaining;
            renderAuth();
          }
        } else if (payload.event === "error") {
          throw new Error(payload.detail || "Streaming error occurred");
        }
      } catch (err) {
        if (err.message && !err.message.includes("Unexpected token")) {
          throw err;
        }
      }
    }
  }
}

async function getApi(path) {
  const headers = {};
  if (state.accessToken) headers.Authorization = `Bearer ${state.accessToken}`;
  const response = await fetch(apiUrl(path), { headers });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(formatErrorDetail(data.detail || data));
  }
  return data;
}

function openModal() {
  elements.authModal.classList.remove("hidden");
  setModalMessage("");
  showAuthView();
}

function closeModal() {
  elements.authModal.classList.add("hidden");
  if (embeddedAuth) notifyAccountDialog("close");
}

const FALLBACK_PACKS = [
  { pack_id: "starter", price_cents: 500, credits: 20 },
  { pack_id: "standard", price_cents: 1000, credits: 40 },
  { pack_id: "pro", price_cents: 2000, credits: 80 },
];

const PACK_LABELS = { starter: "Starter", standard: "Most popular", pro: "Pro" };

function renderPacks() {
  const list = document.getElementById("packList");
  if (!list) return;
  const packs = (state.config && state.config.packs) || FALLBACK_PACKS;
  list.innerHTML = "";
  for (const pack of packs) {
    const dollars = pack.price_cents / 100;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `pack-card${pack.pack_id === "standard" ? " pack-popular" : ""}`;
    button.dataset.pack = pack.pack_id;
    const label = PACK_LABELS[pack.pack_id] || "";
    button.innerHTML = `<span class="pack-main"><span class="pack-credits">${pack.credits}</span><span class="pack-unit">refines</span></span>
      <span class="pack-price">$${dollars}</span>
      <span class="pack-name">${label}</span>
      <span class="pack-each">$${(dollars / pack.credits).toFixed(2)} each</span>`;
    button.addEventListener("click", () => payCredits(pack.pack_id, button));
    list.append(button);
  }
}

function openBillingModal() {
  setBillingMessage("");
  renderPacks();
  elements.billingModal.classList.remove("hidden");
}

function closeBillingModal() {
  elements.billingModal.classList.add("hidden");
}

function setBillingMessage(text = "", type = "error") {
  elements.billingMessageBox.textContent = text;
  elements.billingMessageBox.classList.toggle("hidden", !text);
  elements.billingMessageBox.classList.toggle("info", type === "info");
}

function showAuthView() {
  elements.authView.classList.remove("hidden");
  elements.otpView.classList.add("hidden");
  elements.resetPasswordView.classList.add("hidden");
  setModalMessage("");
}

function showOtpView() {
  elements.authView.classList.add("hidden");
  elements.otpView.classList.remove("hidden");
  elements.resetPasswordView.classList.add("hidden");
  if (elements.modalOtp) {
    elements.modalOtp.value = "";
    elements.modalOtp.focus();
  }
}

function showResetView() {
  elements.authView.classList.add("hidden");
  elements.otpView.classList.add("hidden");
  elements.resetPasswordView.classList.remove("hidden");
}

function setModalMessage(text = "", type = "error") {
  elements.modalMessageBox.textContent = text;
  elements.modalMessageBox.classList.toggle("hidden", !text);
  elements.modalMessageBox.classList.toggle("info", type === "info");
}

function toggleAuthMode() {
  if (state.authMode === "login") {
    state.authMode = "signup";
    elements.modalTitle.textContent = "Create Account";
    elements.modalSubtitle.textContent = "Each new account receives 30 credits.";
    elements.modalUsername.classList.remove("hidden");
    elements.modalForgotPasswordBtn.classList.add("hidden");
    elements.modalSubmitBtn.textContent = "Register";
    elements.modalToggleModeBtn.textContent = "Already have an account? Sign In";
  } else {
    state.authMode = "login";
    elements.modalTitle.textContent = "Sign In";
    elements.modalSubtitle.textContent = "Access your credits and history.";
    elements.modalUsername.classList.add("hidden");
    elements.modalForgotPasswordBtn.classList.remove("hidden");
    elements.modalSubmitBtn.textContent = "Sign In";
    elements.modalToggleModeBtn.textContent = "Create account";
  }
  setModalMessage("");
}

async function submitAuth(event) {
  event.preventDefault();
  const email = elements.modalEmail.value.trim();
  const password = elements.modalPassword.value;
  const username = elements.modalUsername.value.trim();

  if (state.authMode === "signup" && !username) {
    setModalMessage("Username is required.");
    return;
  }

  const restore = setLoading(elements.modalSubmitBtn, state.authMode === "signup" ? "Registering..." : "Signing in...");
  setModalMessage("");

  try {
    if (state.authMode === "signup") {
      const signupHeaders = await guestHeaders();
      await callApi("/auth/signup", { username, email, password }, signupHeaders);
      showOtpView();
    } else {
      const data = await callApi("/auth/login", { email, password });
      setAuthState(data);
      closeModal();
    }
  } catch (err) {
    setModalMessage(err.message || "Authentication failed.");
  } finally {
    restore();
  }
}

async function submitOtp(event) {
  event.preventDefault();
  const email = elements.modalEmail.value.trim();
  const token = elements.modalOtp.value.trim();

  const restore = setLoading(elements.modalOtpSubmitBtn, "Verifying...");
  setModalMessage("");

  try {
    const data = await callApi("/auth/verify-otp", { email, token });
    if (otpResendCooldownTimer) {
      clearInterval(otpResendCooldownTimer);
      otpResendCooldownTimer = null;
    }
    setAuthState(data);
    closeModal();
    setMessage(`Account verified. ${data.credits ?? 0} free refine credits added.`, "info");
  } catch (err) {
    setModalMessage(err.message || "Invalid verification code.");
  } finally {
    restore();
  }
}

let otpResendCooldownTimer = null;

function startOtpResendCooldown(seconds = 60) {
  if (!elements.modalResendOtpBtn) return;
  clearInterval(otpResendCooldownTimer);
  elements.modalResendOtpBtn.disabled = true;
  let remaining = seconds;
  elements.modalResendOtpBtn.textContent = `Resend in ${remaining}s`;

  otpResendCooldownTimer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(otpResendCooldownTimer);
      otpResendCooldownTimer = null;
      elements.modalResendOtpBtn.disabled = false;
      elements.modalResendOtpBtn.textContent = "Resend code";
    } else {
      elements.modalResendOtpBtn.textContent = `Resend in ${remaining}s`;
    }
  }, 1000);
}

async function resendOtp() {
  const email = elements.modalEmail.value.trim();
  if (!email) {
    setModalMessage("Email is required to resend verification code.");
    return;
  }

  const originalText = elements.modalResendOtpBtn.textContent;
  elements.modalResendOtpBtn.disabled = true;
  elements.modalResendOtpBtn.textContent = "Sending...";
  setModalMessage("");

  try {
    const data = await callApi("/auth/resend-otp", { email });
    setModalMessage(data.message || "A new verification code has been sent to your email.", "info");
    startOtpResendCooldown(60);
  } catch (err) {
    setModalMessage(err.message || "Failed to resend code.");
    elements.modalResendOtpBtn.disabled = false;
    elements.modalResendOtpBtn.textContent = originalText;
  }
}

async function loadSession() {
  if (!state.accessToken) {
    renderAuth();
    return;
  }
  try {
    const data = await getApi("/auth/me");
    setAuthState(data);
  } catch {
    clearAuthState();
  }
}

function openSignInFromLink() {
  if (embeddedAuth) {
    if (!state.user) {
      openModal();
      elements.modalEmail.focus();
    }
    return;
  }
  const params = new URLSearchParams(window.location.search);
  if (!params.has("signin")) return;
  params.delete("signin");
  const query = params.toString();
  window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : "") + window.location.hash);
  if (!state.accessToken) openModal();
}

async function generateDraft() {
  const missing = missingRequiredFields();
  if (missing.length) {
    state.missingRequired = new Set(missing);
    state.openQuestion = missing[0];
    renderAll();
    setMessage(`Please answer the required questions before generating: ${missing.map(formatFieldName).join(", ")}`);
    const firstMissing = document.querySelector(`[data-field="${missing[0]}"]`);
    firstMissing?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  state.missingRequired.clear();
  renderQuestions();
  const restore = setLoading(elements.generateButton, "Generating...");
  setMessage("Generating your draft in real-time...", "info");

  elements.markdownPreview.classList.remove("empty");
  elements.markdownPreview.innerHTML = "<div class='streaming-indicator' style='color: var(--ink-soft); font-style: italic;'>Starting draft generation...</div>";

  let streamedRaw = "";

  try {
    const extraHeaders = await guestHeaders();
    await streamApi(
      "/generate",
      {
        job_info: buildJobInfo(),
        skipped_fields: getSkippedFields(),
      },
      (chunk) => {
        streamedRaw += chunk;
        renderStreamingDraftPreview(streamedRaw);
      },
      (data) => {
        state.currentDraft = data.draft;
        state.currentMarkdown = data.markdown;
        state.quality = data.quality || null;
        feature("onDraftReady", "Generated draft");
        try {
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data.draft));
          localStorage.setItem(MARKDOWN_STORAGE_KEY, data.markdown);
        } catch (err) {
          console.warn("Could not save draft to localStorage:", err);
        }
        if (typeof data.credits_remaining === "number") {
          state.credits = data.credits_remaining;
          renderAuth();
        }
        state.draftOutdated = false;
        renderDraft();
        feature("showUploadDiff");
        setMessage("");
      },
      extraHeaders
    );
  } catch (error) {
    setMessage(error.message);
    renderDraft();
  } finally {
    restore();
  }
}

// Refining with your own words costs 1 credit. Everything else is free.
async function refineDraft() {
  if (!state.accessToken) {
    setMessage("Sign in free to refine. Each refine costs 1 credit, and new accounts get free credits.", "info");
    openModal();
    return;
  }

  const request = elements.refineInput.value.trim();
  if (!state.currentDraft) {
    setMessage("Generate a draft before refining.");
    return;
  }
  if (state.draftOutdated) {
    setMessage("Regenerate before refining because the answers have changed.");
    return;
  }
  if (!request) {
    setMessage("Add a refinement request first.");
    return;
  }
  if ((state.credits ?? 0) < 1) {
    setMessage("You are out of refine credits. Your draft is safe. Pick a pack to continue.", "info");
    openBillingModal();
    return;
  }

  const restore = setLoading(elements.refineButton, "Refining...");
  setMessage("Refining your draft in real-time...", "info");

  let streamedRaw = "";

  try {
    await streamApi(
      "/refine",
      {
        company_name: state.answers.company_name || "",
        current_draft: state.currentDraft,
        user_request: request,
        skipped_fields: getSkippedFields(),
        job_info: buildJobInfo(),
      },
      (chunk) => {
        streamedRaw += chunk;
        renderStreamingDraftPreview(streamedRaw);
      },
      (data) => {
        state.currentDraft = data.draft;
        state.currentMarkdown = data.markdown;
        state.quality = data.quality || null;
        feature("onDraftReady", "Refined: " + request.slice(0, 40));
        try {
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data.draft));
          localStorage.setItem(MARKDOWN_STORAGE_KEY, data.markdown);
        } catch (err) {
          console.warn("Could not save draft to localStorage:", err);
        }
        if (typeof data.credits_remaining === "number") {
          state.credits = data.credits_remaining;
          renderAuth();
        }
        elements.refineInput.value = "";
        renderDraft();
        setMessage("");
      }
    );
  } catch (error) {
    setMessage(error.message);
    renderDraft();
  } finally {
    restore();
  }
}

function partialDraftToMarkdown(partial, companyName, skippedFields = []) {
  if (!partial || typeof partial !== "object") return "";
  const skip = new Set(skippedFields);
  const lines = [];
  if (typeof partial.title === "string" && partial.title.trim()) {
    lines.push(`# ${partial.title.trim()}`);
  }
  const addText = (heading, value) => {
    if (typeof value === "string" && value.trim()) {
      lines.push(`\n## ${heading}\n${value.trim()}`);
    }
  };
  const addList = (heading, items) => {
    if (!Array.isArray(items)) return;
    const valid = items.filter((item) => typeof item === "string" && item.trim());
    if (valid.length) {
      lines.push(`\n## ${heading}\n${valid.map((item) => `- ${item.trim()}`).join("\n")}`);
    }
  };
  if (!skip.has("company_description")) {
    const companyHeading = companyName && companyName.trim() ? `About ${companyName.trim()}` : "About the Company";
    addText(companyHeading, partial.about_company);
  }
  addText("About the Role", partial.about_role);
  addList("Responsibilities", partial.responsibilities);
  addList("Requirements", partial.requirements);
  if (!skip.has("nice_to_haves")) addList("Nice to Have", partial.nice_to_haves);
  if (!skip.has("benefits")) addList("Benefits", partial.benefits);
  if (!skip.has("why_join_us")) addText("Why Join Us", partial.why_join_us);
  if (!skip.has("equal_opportunity")) addText("Equal Opportunity", partial.equal_opportunity);
  return lines.join("\n").trim();
}

function renderStreamingDraftPreview(streamedRaw) {
  const parsed = window.parsePartialJson?.(streamedRaw);
  const md = partialDraftToMarkdown(parsed, state.answers.company_name || "", getSkippedFields());
  elements.markdownPreview.classList.remove("empty");
  if (md) {
    elements.markdownPreview.innerHTML = markdownToHtml(md);
    return;
  }
  elements.markdownPreview.textContent = streamedRaw.replace(/^```(?:json)?\s*/i, "");
}

function markdownToHtml(markdown) {
  const lines = markdown.split("\n");
  const html = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      continue;
    }
    if (line === "---" || line === "***") {
      if (inList) html.push("</ul>");
      inList = false;
      html.push("<hr />");
    } else if (line.startsWith("### ")) {
      if (inList) html.push("</ul>");
      inList = false;
      const headingText = line.slice(4).trim();
      if (headingText.includes("🔒")) {
        let cleanHeading = headingText.replace(/🔒\s*/, "").trim();
        if (state.accessToken && cleanHeading.toLowerCase().includes("sign in")) {
          cleanHeading = "Full Output Ready to Generate";
        }
        html.push(`<h3><svg class="preview-lock-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2b3b4c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 6px; display: inline-block;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>${escapeHtml(cleanHeading)}</h3>`);
      } else {
        html.push(`<h3>${escapeHtml(headingText)}</h3>`);
      }
    } else if (line.startsWith("## ")) {
      if (inList) html.push("</ul>");
      inList = false;
      html.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith("# ")) {
      if (inList) html.push("</ul>");
      inList = false;
      html.push(`<h1>${escapeHtml(line.slice(2))}</h1>`);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${escapeHtml(line.slice(2))}</li>`);
    } else {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      let paraText = line;
      if (state.accessToken && paraText.includes("Sign in or create a free account to unlock")) {
        paraText = "Click 'Generate Full Output' below to unlock all responsibilities, requirements, and benefits:";
      }
      html.push(`<p>${escapeHtml(paraText)}</p>`);
    }
  }

  if (inList) html.push("</ul>");
  return html.join("");
}

function stripInlineMarkdown(value) {
  return value
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .trim();
}

function formatMarkdownForCopy(markdown) {
  const lines = [];

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      if (lines.length && lines[lines.length - 1] !== "") lines.push("");
      continue;
    }

    if (line.startsWith("# ")) {
      if (lines.length && lines[lines.length - 1] !== "") lines.push("");
      lines.push(stripInlineMarkdown(line.slice(2)));
      lines.push("");
      continue;
    }

    if (line.startsWith("## ")) {
      if (lines.length && lines[lines.length - 1] !== "") lines.push("");
      lines.push(stripInlineMarkdown(line.slice(3)));
      continue;
    }

    if (line.startsWith("### ")) {
      if (lines.length && lines[lines.length - 1] !== "") lines.push("");
      lines.push(stripInlineMarkdown(line.slice(4)));
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      lines.push(`- ${stripInlineMarkdown(line.slice(2))}`);
      continue;
    }

    lines.push(stripInlineMarkdown(line));
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function markdownToClipboardHtml(markdown) {
  const blocks = [];
  let listItems = [];

  const closeList = () => {
    if (!listItems.length) return;
    blocks.push(`<ul style="margin: 0 0 12px 22px; padding: 0;">${listItems.join("")}</ul>`);
    listItems = [];
  };

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }

    if (line.startsWith("# ")) {
      closeList();
      blocks.push(`<p style="margin: 0 0 14px; color: #102033; font-size: 22px; font-weight: 700; line-height: 1.25;">${escapeHtml(stripInlineMarkdown(line.slice(2)))}</p>`);
      continue;
    }

    if (line.startsWith("## ")) {
      closeList();
      blocks.push(`<p style="margin: 18px 0 8px; color: #102033; font-size: 18px; font-weight: 700; line-height: 1.3;">${escapeHtml(stripInlineMarkdown(line.slice(3)))}</p>`);
      continue;
    }

    if (line.startsWith("### ")) {
      closeList();
      blocks.push(`<p style="margin: 14px 0 6px; color: #102033; font-size: 16px; font-weight: 700; line-height: 1.35;">${escapeHtml(stripInlineMarkdown(line.slice(4)))}</p>`);
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      listItems.push(`<li style="margin: 0 0 5px;">${escapeHtml(stripInlineMarkdown(line.slice(2)))}</li>`);
      continue;
    }

    closeList();
    blocks.push(`<p style="margin: 0 0 10px; color: #102033; font-size: 14px; line-height: 1.55;">${escapeHtml(stripInlineMarkdown(line))}</p>`);
  }

  closeList();
  return `<div style="color: #102033; font-family: Arial, sans-serif;">${blocks.join("")}</div>`;
}

async function copyDraft() {
  const textToCopy = formatMarkdownForCopy(state.currentMarkdown);
  if (!state.currentMarkdown || !textToCopy) return;

  if (window.ClipboardItem) {
    const htmlToCopy = markdownToClipboardHtml(state.currentMarkdown);
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([htmlToCopy], { type: "text/html" }),
        "text/plain": new Blob([textToCopy], { type: "text/plain" }),
      }),
    ]);
  } else {
    await navigator.clipboard.writeText(textToCopy);
  }

  showButtonSuccess(elements.copyButton, "Copied");
  setMessage("Job description copied.", "info");
}

function fileSafeName(value) {
  return value
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80) || "Generated_Job_Description";
}

function docxParagraphsFromMarkdown(markdown) {
  const { Paragraph, TextRun } = window.docx;
  const paragraphs = [];

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      paragraphs.push(new Paragraph({ text: "", spacing: { after: 120 } }));
      continue;
    }

    if (line.startsWith("# ")) {
      paragraphs.push(new Paragraph({
        children: [new TextRun({
          text: stripInlineMarkdown(line.slice(2)),
          bold: true,
          color: "102033",
          size: 34,
        })],
        spacing: { after: 220 },
      }));
      continue;
    }

    if (line.startsWith("## ")) {
      paragraphs.push(new Paragraph({
        children: [new TextRun({
          text: stripInlineMarkdown(line.slice(3)),
          bold: true,
          color: "102033",
          size: 28,
        })],
        spacing: { before: 220, after: 120 },
      }));
      continue;
    }

    if (line.startsWith("### ")) {
      paragraphs.push(new Paragraph({
        children: [new TextRun({
          text: stripInlineMarkdown(line.slice(4)),
          bold: true,
          color: "102033",
          size: 24,
        })],
        spacing: { before: 160, after: 80 },
      }));
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      paragraphs.push(new Paragraph({
        children: [new TextRun({
          text: stripInlineMarkdown(line.slice(2)),
          color: "102033",
          size: 22,
        })],
        bullet: { level: 0 },
        spacing: { after: 80 },
      }));
      continue;
    }

    paragraphs.push(new Paragraph({
      children: [new TextRun({
        text: stripInlineMarkdown(line),
        color: "102033",
        size: 22,
      })],
      spacing: { after: 120 },
    }));
  }

  return paragraphs;
}

async function exportDocx() {
  if (!state.currentMarkdown) return;
  if (!window.docx) {
    setMessage("Word export library did not load. Check your internet connection and try again.");
    return;
  }

  const { Document, Packer } = window.docx;
  const roleTitle = state.answers.role_title?.trim() || "Generated";
  const fileName = `${fileSafeName(roleTitle)}_Job_Description.docx`;
  const doc = new Document({
    creator: "LinkedIn Job Description Generator",
    title: `${roleTitle} Job Description`,
    sections: [{
      properties: {},
      children: docxParagraphsFromMarkdown(state.currentMarkdown),
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showButtonSuccess(elements.exportDocxButton, "Exported");
  setMessage("Word file downloaded.", "info");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function checkApi() {
  if (!elements.apiStatus) return;
  try {
    const health = await fetch(apiUrl("/health")).then((response) => response.json());
    elements.apiStatus.textContent = health.status === "ok" ? "Service online" : "Service check failed";
    elements.apiStatus.classList.toggle("ok", health.status === "ok");
    elements.apiStatus.classList.toggle("fail", health.status !== "ok");
  } catch {
    elements.apiStatus.textContent = "Service offline";
    elements.apiStatus.classList.add("fail");
  }
}

// Draws the form immediately from the built-in questions, then checks the
// backend in the background and redraws only if its list differs.
async function loadQuestions() {
  state.questions = fallbackQuestions;
  initialiseWorkspace();

  try {
    const response = await fetch(apiUrl("/questions"));
    if (!response.ok) return;
    const serverQuestions = await response.json();
    if (JSON.stringify(serverQuestions) !== JSON.stringify(state.questions)) {
      state.questions = serverQuestions;
      renderAll();
    }
  } catch {
    // Keep the built-in questions if the backend is unreachable.
  }
}

function initialiseWorkspace() {
  // Restore saved answers from localStorage
  try {
    const savedAnswers = localStorage.getItem(ANSWERS_STORAGE_KEY);
    if (savedAnswers) {
      state.answers = JSON.parse(savedAnswers);
    }
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    const savedMarkdown = localStorage.getItem(MARKDOWN_STORAGE_KEY);
    if (savedDraft && savedMarkdown) {
      if (!savedMarkdown.includes("Sign in to see the full output")) {
        state.currentDraft = JSON.parse(savedDraft);
        state.currentMarkdown = savedMarkdown;
      }
    }
    loadPay();
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (savedSettings) {
      state.settings = { ...state.settings, ...JSON.parse(savedSettings) };
    }
  } catch (err) {
    console.warn("Could not load from localStorage:", err);
  }

  // Handle URL query parameters (e.g. ?role=Software+Engineer)
  try {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get("role");
    if (roleParam) {
      state.answers["role_title"] = roleParam.trim();
      state.openQuestion = "company_name";
    }
  } catch (err) {
    console.warn("Could not parse URL query parameters:", err);
  }

  state.openQuestion = state.openQuestion || state.questions[0]?.question_name || null;
  renderAll();
  renderPay();
}

function clearAnswers() {
  feature("onWorkspaceCleared");
  state.pay = { min: "", max: "", currency: state.pay.currency, period: state.pay.period };
  try {
    localStorage.removeItem(PAY_STORAGE_KEY);
  } catch (err) {
    console.warn("Could not clear pay range:", err);
  }
  renderPay();
  state.answers = {};
  state.missingRequired.clear();
  state.currentDraft = null;
  state.currentMarkdown = "";
  state.draftOutdated = false;
  try {
    localStorage.removeItem(ANSWERS_STORAGE_KEY);
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    localStorage.removeItem(MARKDOWN_STORAGE_KEY);
  } catch (err) {
    console.warn("Could not clear workspace from localStorage:", err);
  }
  renderAll();
  setMessage("Answers and draft cleared.", "info");
}

/*
function loadSample() {
  state.answers = { ...sampleAnswers };
  state.missingRequired.clear();
  state.openQuestion = null;
  if (state.currentDraft) state.draftOutdated = true;
  renderAll();
}

function loadSampleOutput() {
  state.currentDraft = { ...sampleDraft };
  state.currentMarkdown = sampleMarkdown;
  state.draftOutdated = false;
  renderDraft();
  setMessage("Sample draft loaded.", "info");
}
*/

async function buyCredits(event) {
  event.preventDefault();
  if (!state.accessToken || !state.user) {
    openModal();
    return;
  }
  openBillingModal();
}

// Starts Stripe Checkout for a pack. The server decides the price and the credits.
async function payCredits(packId, button) {
  if (!state.accessToken) {
    openModal();
    return;
  }
  const originalHtml = button.innerHTML;
  button.disabled = true;
  button.classList.add("is-loading");
  button.querySelector(".pack-name").textContent = "Opening checkout...";
  const restore = () => {
    button.innerHTML = originalHtml;
    button.classList.remove("is-loading");
    button.disabled = false;
  };
  setBillingMessage("");
  try {
    const session = await callApi("/create-checkout-session", {
      pack_id: packId,
      redirect_url: window.location.origin + window.location.pathname,
    });
    if (session && session.checkout_url) {
      window.location.href = session.checkout_url;
    }
  } catch (err) {
    setBillingMessage(err.message || "Failed to create checkout session.");
  } finally {
    restore();
  }
}

// After Stripe sends the user back, credit the purchase right away (safe to repeat).
async function handleCheckoutReturn() {
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get("session_id");
  if (!sessionId) return;
  params.delete("session_id");
  const query = params.toString();
  window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : "") + window.location.hash);
  if (!state.accessToken) return;
  try {
    const result = await callApi(`/confirm-checkout?session_id=${encodeURIComponent(sessionId)}`, {});
    state.credits = result.credits;
    renderAuth();
    closeBillingModal();
    setMessage(`Payment received. You now have ${result.credits} refine credits.`, "info");
  } catch {
    setMessage("Payment is still processing. Your credits will appear in a moment. Refresh to check.", "info");
  }
}

// elements.sampleButton?.addEventListener("click", loadSample);
// elements.sampleOutputButton?.addEventListener("click", loadSampleOutput);
elements.clearButton?.addEventListener("click", clearAnswers);
elements.signInBtn.addEventListener("click", openModal);
elements.closeModalBtn.addEventListener("click", closeModal);
elements.modalToggleModeBtn.addEventListener("click", toggleAuthMode);
elements.modalAuthForm.addEventListener("submit", submitAuth);
elements.modalOtpForm.addEventListener("submit", submitOtp);
elements.modalResendOtpBtn?.addEventListener("click", resendOtp);
elements.modalCancelOtpBtn?.addEventListener("click", showAuthView);
elements.buyCreditsBtn.addEventListener("click", buyCredits);
elements.closeBillingModalBtn.addEventListener("click", closeBillingModal);
elements.signOutBtn.addEventListener("click", () => {
  clearAuthState();
  setMessage("Signed out.", "info");
});
async function forgotPassword() {
  const email = elements.modalEmail.value.trim();
  if (!email) {
    setModalMessage("Please enter your email first.");
    return;
  }
  
  const restore = setLoading(elements.modalForgotPasswordBtn, "Sending...");
  setModalMessage("");
  try {
    await callApi("/auth/forgot-password", { email });
    setModalMessage("Reset code sent! Check your inbox.", "info");
    showResetView();
  } catch (err) {
    setModalMessage(err.message || "Failed to request password reset.");
  } finally {
    restore();
  }
}

async function submitResetPassword(event) {
  event.preventDefault();
  const email = elements.modalEmail.value.trim();
  const token = elements.resetOtp.value.trim();
  const new_password = elements.resetNewPassword.value;
  
  if (!email) {
    setModalMessage("Email is required.");
    return;
  }
  
  if (new_password.length < 6) {
    setModalMessage("Password must be at least 6 characters.");
    return;
  }
  
  const restore = setLoading(elements.modalResetPasswordSubmitBtn, "Resetting...");
  setModalMessage("");
  try {
    await callApi("/auth/reset-password", { email, token, new_password });
    setModalMessage("Password reset successful! Please Sign In.", "info");
    showAuthView();
    elements.resetOtp.value = "";
    elements.resetNewPassword.value = "";
  } catch (err) {
    setModalMessage(err.message || "Failed to reset password.");
  } finally {
    restore();
  }
}

function openUsernameModal() {
  if (!state.user) return;
  elements.usernameModal.classList.remove("hidden");
  elements.newUsernameInput.value = state.user.username || "";
  setUsernameMessage("");
}

function closeUsernameModal() {
  elements.usernameModal.classList.add("hidden");
}

function setUsernameMessage(text = "", type = "error") {
  elements.usernameMessageBox.textContent = text;
  elements.usernameMessageBox.classList.toggle("hidden", !text);
  elements.usernameMessageBox.classList.toggle("info", type === "info");
}

async function submitUsernameChange(event) {
  event.preventDefault();
  const newUsername = elements.newUsernameInput.value.trim();
  if (!newUsername) {
    setUsernameMessage("Username cannot be empty.");
    return;
  }
  
  const restore = setLoading(elements.usernameModal.querySelector(".primary-button"), "Saving...");
  setUsernameMessage("");
  try {
    const data = await callApi("/auth/change-username", { new_username: newUsername });
    setAuthState(data);
    closeUsernameModal();
    setMessage("Username updated successfully.", "info");
  } catch (err) {
    setUsernameMessage(err.message || "Failed to update username.");
  } finally {
    restore();
  }
}

elements.railToggle.addEventListener("click", (event) => {
  state.railPinned = !state.railPinned;
  localStorage.setItem(RAIL_PIN_STORAGE_KEY, String(state.railPinned));
  renderRailPin();
  // Release pointer focus so the unpinned rail can collapse on mouse leave.
  if (!state.railPinned && event.detail > 0) {
    event.currentTarget.blur();
  }
});
elements.clearButton?.addEventListener("click", clearAnswers);
elements.generateButton.addEventListener("click", generateDraft);
elements.refineButton.addEventListener("click", refineDraft);
elements.copyButton.addEventListener("click", copyDraft);
elements.exportDocxButton.addEventListener("click", exportDocx);

// Generation Preferences / Model settings listeners
elements.settingTone?.addEventListener("change", (e) => {
  state.settings.tone = e.target.value;
  saveSettings();
  renderSettings();
  if (state.currentDraft) state.draftOutdated = true;
  renderDraft();
});

elements.lengthControl?.addEventListener("click", (e) => {
  const btn = e.target.closest(".segment-btn");
  if (!btn || !btn.dataset.value) return;
  state.settings.target_length = btn.dataset.value;
  saveSettings();
  renderSettings();
  if (state.currentDraft) state.draftOutdated = true;
  renderDraft();
});

elements.eeoControl?.addEventListener("click", (e) => {
  const btn = e.target.closest(".segment-btn");
  if (!btn || !btn.dataset.value) return;
  state.settings.equal_opportunity = btn.dataset.value;
  saveSettings();
  renderSettings();
  if (state.currentDraft) state.draftOutdated = true;
  renderDraft();
});

// EEO info badge click toggle
const eeoWrapper = document.querySelector(".eeo-tooltip-wrapper");
const eeoInfoBtn = document.querySelector("#eeoInfoBtn");
const eeoTooltip = document.querySelector("#eeoTooltip");
if (eeoWrapper && eeoInfoBtn && eeoTooltip) {
  const positionEeoTooltip = () => {
    const viewportWidth = document.documentElement.clientWidth;
    const anchor = eeoWrapper.getBoundingClientRect();
    const naturalRight = anchor.right + 8;
    const left = naturalRight - eeoTooltip.offsetWidth;
    const clampedLeft = Math.max(12, Math.min(left, viewportWidth - 12 - eeoTooltip.offsetWidth));
    eeoTooltip.style.setProperty("--eeo-tooltip-shift", `${clampedLeft - left}px`);
    const requiredSpace = eeoTooltip.offsetHeight + 8;
    const spaceBelow = document.documentElement.clientHeight - anchor.bottom;
    eeoTooltip.classList.toggle("above", spaceBelow < requiredSpace && anchor.top >= requiredSpace);
  };
  eeoWrapper.addEventListener("pointerenter", positionEeoTooltip);
  eeoInfoBtn.addEventListener("focus", positionEeoTooltip);
  window.addEventListener("resize", positionEeoTooltip);
}
eeoInfoBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  eeoWrapper?.classList.toggle("open");
});

document.addEventListener("click", (e) => {
  if (!eeoWrapper?.contains(e.target)) {
    eeoWrapper?.classList.remove("open");
  }
});
elements.modalForgotPasswordBtn.addEventListener("click", forgotPassword);
elements.modalResetPasswordForm.addEventListener("submit", submitResetPassword);
elements.modalCancelResetBtn.addEventListener("click", showAuthView);
elements.userUsername.addEventListener("click", openUsernameModal);
elements.closeUsernameModalBtn.addEventListener("click", closeUsernameModal);
elements.modalUsernameForm.addEventListener("submit", submitUsernameChange);

// Toggle password visibility
document.querySelectorAll(".toggle-password-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = btn.previousElementSibling;
    if (input) {
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      const slashLine = btn.querySelector(".eye-slash");
      slashLine?.classList.toggle("hidden", !isPassword);
    }
  });
});

// Scroll event for glassmorphism nav bar
window.addEventListener("scroll", () => {
  const navBar = document.querySelector(".nav-bar");
  if (navBar) {
    navBar.classList.toggle("scrolled", window.scrollY > 15);
  }
});

// --- Document Upload & Auto-fill Handling (free, no account needed) ---
async function handleDocUpload(file) {
  if (!file) return;

  elements.docUploadContent.classList.add("hidden");
  elements.docUploadStatus.classList.remove("hidden");
  elements.docUploadStatusText.textContent = `Analyzing ${file.name}...`;
  setMessage("");

  try {
    const formData = new FormData();
    formData.append("file", file);

    const headers = { ...(await guestHeaders()) };
    if (state.accessToken) {
      headers["Authorization"] = `Bearer ${state.accessToken}`;
    }

    const response = await fetch(apiUrl("/api/extract-doc"), {
      method: "POST",
      headers,
      body: formData,
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(formatErrorDetail(result.detail) || "Failed to extract info from document.");
    }

    const extracted = result.data || {};
    let filledCount = 0;

    for (const [key, val] of Object.entries(extracted)) {
      if (!val) continue;
      if (key === "pay_min" || key === "pay_max") {
        const number = Number(val);
        if (Number.isFinite(number) && number > 0) {
          state.pay[key === "pay_min" ? "min" : "max"] = String(number);
          filledCount++;
        }
        continue;
      }

      if (key === "equal_opportunity") {
        const lower = String(val).trim().toLowerCase();
        state.settings.equal_opportunity = lower === "no" ? "no" : "yes";
        saveSettings();
        renderSettings();
        continue;
      }

      const textValue = Array.isArray(val) ? val.join("\n") : String(val).trim();
      if (textValue) {
        state.answers[key] = textValue;
        state.missingRequired.delete(key);
        filledCount++;
      }
    }

    try {
      localStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(state.answers));
    } catch (err) {
      console.warn("Could not save answers to localStorage:", err);
    }

    feature("setOriginalDoc", result.original_text || "", file.name);
    try {
      localStorage.setItem(PAY_STORAGE_KEY, JSON.stringify(state.pay));
    } catch (err) {
      console.warn("Could not save pay range:", err);
    }
    renderPay();
    if (state.currentDraft) state.draftOutdated = true;
    renderAll();
    setMessage(`Successfully auto-filled ${filledCount} field(s) from "${file.name}"!`, "info");
  } catch (err) {
    console.error("Document extraction error:", err);
    setMessage(err.message || "Failed to parse document.");
  } finally {
    elements.docUploadContent.classList.remove("hidden");
    elements.docUploadStatus.classList.add("hidden");
    if (elements.docFileInput) elements.docFileInput.value = "";
  }
}

if (elements.docUploadBox && elements.docFileInput) {
  elements.docUploadBox.addEventListener("click", () => {
    elements.docFileInput.click();
  });

  elements.docFileInput.addEventListener("click", (e) => e.stopPropagation());

  elements.docFileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleDocUpload(file);
  });

  elements.docUploadBox.addEventListener("dragover", (e) => {
    e.preventDefault();
    elements.docUploadBox.classList.add("dragover");
  });

  elements.docUploadBox.addEventListener("dragleave", () => {
    elements.docUploadBox.classList.remove("dragover");
  });

  elements.docUploadBox.addEventListener("drop", (e) => {
    e.preventDefault();
    elements.docUploadBox.classList.remove("dragover");
    const file = e.dataTransfer?.files?.[0];
    if (file) handleDocUpload(file);
  });
}


loadConfig();
const startupSession = loadSession();
startupSession.then(openSignInFromLink);
if (embeddedAuth) {
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
} else {
  checkApi();
  renderRailPin();
  startupSession.then(() => configPromise).then(handleCheckoutReturn);
  loadQuestions();
}

window.addEventListener("resize", adjustRailPosition);
window.addEventListener("scroll", adjustRailPosition, { passive: true });
window.addEventListener("orientationchange", adjustRailPosition);
elements.railNav?.addEventListener("mouseenter", adjustRailPosition);
elements.railNav?.addEventListener("mouseleave", adjustRailPosition);
adjustRailPosition();

["payMin", "payMax"].forEach((id) => document.getElementById(id)?.addEventListener("input", onPayChanged));
["payCurrency", "payPeriod"].forEach((id) => document.getElementById(id)?.addEventListener("change", onPayChanged));


// The number rail only means something next to the intake form.
(function () {
  const builder = document.querySelector(".builder");
  if (!builder || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(
    (entries) => document.body.classList.toggle("rail-away", !entries[0].isIntersecting),
    { threshold: 0.05 }
  ).observe(builder);
})();
