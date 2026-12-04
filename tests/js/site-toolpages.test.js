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
