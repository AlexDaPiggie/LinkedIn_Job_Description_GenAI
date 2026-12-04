const test = require("node:test");
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const { info, hasRule } = require("./pageinfo.js");

// Recorded from each page before it moved to the new look.
const TOOLS = [
 {
  "dir": "job-description-bias-checker",
  "ids": [ "checkBtn", "checkerLabel", "exampleBtn", "jdInput", "results"
  ],
  "title": "Job Description Bias Checker - Free Gender-Neutral Wording Check | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/job-description-bias-checker/",
  "jsonld": 2378,
  "headings": [ "h1 Job Description Bias Checker", "h2 Common swaps", "h2 Frequently asked questions", "h2 Related", "h2 What the checker looks for", "h2 Why wording matters", "h3 AI Job Description Writer", "h3 Does this replace a legal review?", "h3 How to Write a Job Description", "h3 Is a gender-coded word always wrong?", "h3 Is my job description stored or sent anywhere?", "h3 Job Description Templates", "h3 Want a draft that passes from the start?", "h3 What is age-coded language?", "h3 What is gender-coded language in a job description?"
  ],
  "scripts": [],
  "styled": [ "lp-checker-privacy", "lp-chip", "lp-chip-ok", "lp-finding", "lp-summary"
  ]
 },
 {
  "dir": "resume-job-match",
  "ids": [ "exampleBtn", "jobInput", "matchBtn", "matchStatus", "results", "resumeFile", "resumeInput"
  ],
  "title": "Resume Job Description Match Checker - Free CV Keyword Scan | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/resume-job-match/",
  "jsonld": 2124,
  "headings": [ "h1 Resume and Job Description Match Checker", "h2 Frequently asked questions", "h2 How to close a gap honestly", "h2 What gets compared", "h3 How is the match score calculated?", "h3 Is my resume stored or sent to an AI?", "h3 Is this the score an applicant tracking system gives me?", "h3 Which files can I upload?", "h3 Why was a skill of mine not detected?"
  ],
  "scripts": [ "/resume-job-match/match.js"
  ],
  "styled": [ "match-block", "match-checks", "match-score", "match-score-num"
  ]
 },
 {
  "dir": "pay-transparency-checker",
  "ids": [ "adInput", "checkBtn", "employeesInput", "payList", "payResults", "payReviewed", "payStatus", "paySummary", "placeList"
  ],
  "title": "Pay Transparency Checker for Job Ads - Salary Range Rules | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/pay-transparency-checker/",
  "jsonld": 1579,
  "headings": [ "h1 Pay Transparency Checker for Job Ads", "h2 ", "h2 1. Paste the job ad", "h2 2. Where could the job be done?", "h2 Frequently asked questions", "h2 Writing the pay line", "h3 How current are the rules?", "h3 Is my job ad stored?", "h3 Is this legal advice?", "h3 Why does it miss my pay line?"
  ],
  "scripts": [ "/pay-transparency-checker/pay.js"
  ],
  "styled": [ "pay-items", "pay-note", "pay-place", "pay-result-head"
  ]
 }
,

 {
  "dir": "headline-about-writer",
  "ids": [
   "aboutCount",
   "aboutInput",
   "copyAboutBtn",
   "copyStatus",
   "fileInput",
   "headlineList",
   "profileResult",
   "roleInput",
   "sourceInput",
   "toneSelect",
   "turnstileBox",
   "undoBtn",
   "writeBtn",
   "writeStatus"
  ],
  "title": "LinkedIn Headline and About Section Writer from Your Resume | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/headline-about-writer/",
  "jsonld": 1567,
  "headings": [
   "h1 LinkedIn Headline and About Writer",
   "h2 1. Tell it about your work",
   "h2 2. Edit and copy",
   "h2 Before you paste it in",
   "h2 Frequently asked questions",
   "h3 About",
   "h3 Does it change my profile?",
   "h3 Headline options",
   "h3 Is it free?",
   "h3 What happens to my resume?",
   "h3 Will it invent achievements?"
  ],
  "scripts": [
   "/guest-check.js",
   "/headline-about-writer/profile.js"
  ],
  "styled": [
   "cv-input",
   "is-over",
   "post-count",
   "post-hidden-label",
   "profile-foot",
   "profile-headline"
  ]
 },
 {
  "dir": "interview-kit",
  "ids": [
   "buildBtn",
   "buildStatus",
   "candidateInput",
   "clearBtn",
   "copyBtn",
   "jobInput",
   "kitList",
   "kitResult",
   "kitRole",
   "kitScore",
   "kitStatus",
   "lengthSelect",
   "printBtn",
   "turnstileBox",
   "undoBtn"
  ],
  "title": "Interview Question Generator and Scorecard from a Job Description | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/interview-kit/",
  "jsonld": 1737,
  "headings": [
   "h1 Interview Questions and Scorecard from a Job Description",
   "h2 ",
   "h2 1. Paste the job description",
   "h2 Frequently asked questions",
   "h2 Run a fairer interview",
   "h3 Are the questions safe to ask?",
   "h3 How should I score answers?",
   "h3 Is the interview kit free?",
   "h3 What happens to the job description and my notes?"
  ],
  "scripts": [
   "/guest-check.js",
   "/interview-kit/kit-core.js",
   "/interview-kit/kit.js"
  ],
  "styled": [
   "cv-input",
   "kit-follow",
   "kit-item",
   "kit-note",
   "kit-note-print",
   "kit-rating",
   "kit-signals",
   "kit-skill"
  ]
 },
 {
  "dir": "linkedin-post-writer",
  "ids": [
   "boldBtn",
   "charCount",
   "copyBtn",
   "draftBtn",
   "draftStatus",
   "feedAvatar",
   "feedBody",
   "feedHeadline",
   "feedName",
   "headlineInput",
   "italicBtn",
   "kindSelect",
   "lengthSelect",
   "nameInput",
   "notesInput",
   "postChecks",
   "postFeed",
   "postInput",
   "postStatus",
   "toneSelect",
   "turnstileBox",
   "undoBtn"
  ],
  "title": "LinkedIn Post Writer and Preview Tool - Free, No Account | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/linkedin-post-writer/",
  "jsonld": 1917,
  "headings": [
   "h1 LinkedIn Post Writer and Preview",
   "h2 1. Draft with AI optional",
   "h2 2. Edit your post",
   "h2 3. Preview",
   "h2 Frequently asked questions",
   "h2 What makes a post readable",
   "h3 Does this post to my account?",
   "h3 How does bold text work on LinkedIn?",
   "h3 Is the post writer free?",
   "h3 Is the see more preview exact?",
   "h3 What happens to my notes and posts?"
  ],
  "scripts": [
   "/linkedin-post-writer/post-core.js",
   "/guest-check.js",
   "/linkedin-post-writer/writer.js"
  ],
  "styled": [
   "is-mobile",
   "is-over",
   "post-empty",
   "post-more"
  ]
 },
 {
  "dir": "resume-builder",
  "ids": [
   "clearBtn",
   "cvForm",
   "cvPreview",
   "cvStatus",
   "exampleBtn",
   "layoutSelect",
   "matchBtn",
   "pdfBtn",
   "wordBtn"
  ],
  "title": "Free Resume Builder (CV Maker) - PDF and Word, No Account | LinkedInGenAI",
  "canonical": "https://www.linkedingenai.com/resume-builder/",
  "jsonld": 1860,
  "headings": [
   "h1 Free Resume Builder",
   "h2 Frequently asked questions",
   "h2 Writing tips",
   "h3 Can I import my old resume?",
   "h3 How do I save it as a PDF?",
   "h3 Is the resume builder free?",
   "h3 Where is my resume saved?",
   "h3 Will applicant tracking systems read it?"
  ],
  "scripts": [
   "https://unpkg.com/docx@8.5.0/build/index.umd.js",
   "/resume-builder/cv-core.js",
   "/resume-builder/builder.js"
  ],
  "styled": [
   "cv-contact",
   "cv-empty",
   "cv-entry",
   "cv-entry-actions",
   "cv-entry-head",
   "cv-form-entry",
   "cv-link-button",
   "cv-meta",
   "cv-name"
  ]
 }
];

for (const before of TOOLS) {
  const page = `front_end/${before.dir}/index.html`;

  test(`${before.dir} keeps its parts and search engine details`, () => {
    const now = info(page);
    for (const id of before.ids) assert.ok(now.ids.includes(id), `id ${id}`);
    assert.equal(now.title, before.title);
    assert.equal(now.canonical, before.canonical);
    assert.equal(now.jsonld, before.jsonld);
    for (const heading of before.headings) assert.ok(now.headings.includes(heading), heading);
    assert.deepEqual(now.scripts, before.scripts);
  });

  test(`${before.dir} wears the new look, results included`, () => {
    const now = info(page);
    assert.ok(now.sheets.includes("front_end/site.css"));
    assert.ok(now.sheets.includes("front_end/pages.css"));
    for (const old of ["styles.css", "templates/templates.css", "landing.css"]) assert.ok(!now.sheets.includes("front_end/" + old), old);
    for (const name of before.styled) assert.ok(hasRule(now.css, name), `no style for .${name}`);
    const html = read(page);
    for (const part of ['class="crumbs"', 'class="pills"', "toolcard", 'class="upsell"', "reading", 'class="qa"']) assert.ok(html.includes(part), part);
  });
}

module.exports = { TOOLS };
