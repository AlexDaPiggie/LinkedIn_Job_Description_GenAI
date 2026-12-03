// Resume data model for the builder. No DOM access, so Node can test it.
(function () {
  const TEXT_FIELDS = ["name", "headline", "email", "phone", "location", "links", "summary", "skills"];
  const ENTRY_FIELDS = {
    experience: ["role", "company", "location", "start", "end", "bullets"],
    projects: ["name", "link", "bullets"],
    education: ["degree", "school", "start", "end", "bullets"],
  };
  const LAYOUTS = ["classic", "compact"];

  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const asText = (value) => (typeof value === "string" ? value : "");
  const filled = (values) => values.map((v) => v.trim()).filter(Boolean);

  function emptyEntry(kind) {
    return Object.fromEntries(ENTRY_FIELDS[kind].map((field) => [field, ""]));
  }

  // Turns anything (such as old or damaged saved data) into a valid resume.
  function normalizeCv(raw) {
    const source = isObject(raw) ? raw : {};
    const cv = Object.fromEntries(TEXT_FIELDS.map((field) => [field, asText(source[field])]));
    for (const [kind, fields] of Object.entries(ENTRY_FIELDS)) {
      const list = Array.isArray(source[kind]) ? source[kind] : [];
      cv[kind] = list
        .filter(isObject)
        .map((entry) => Object.fromEntries(fields.map((field) => [field, asText(entry[field])])));
    }
    cv.layout = LAYOUTS.includes(source.layout) ? source.layout : LAYOUTS[0];
    return cv;
  }

  const emptyCv = () => normalizeCv({});

  function bulletLines(text) {
    return filled(text.split("\n").map((line) => line.replace(/^\s*(?:[•*]\s*|-\s+)/, "")));
  }

  const dateRange = (start, end) => filled([start, end]).join(" - ");

  function entry(titleParts, metaParts, dates, bullets) {
    return {
      title: filled(titleParts).join(", "),
      meta: filled(metaParts).join(", "),
      dates,
      bullets: bulletLines(bullets),
    };
  }

  const hasEntryText = (item) => Boolean(item.title || item.meta || item.dates || item.bullets.length);

  // The one description of the page that preview, text and Word all draw from.
  function buildDocument(cv) {
    const sections = [];
    const addLines = (title, lines) => lines.length && sections.push({ title, lines, entries: [] });
    const addEntries = (title, entries) => {
      const kept = entries.filter(hasEntryText);
      if (kept.length) sections.push({ title, lines: [], entries: kept });
    };

    addLines("Summary", filled([cv.summary]));
    addEntries("Experience", cv.experience.map((e) =>
      entry([e.role, e.company], [e.location], dateRange(e.start, e.end), e.bullets)));
    addEntries("Projects", cv.projects.map((p) => entry([p.name], [p.link], "", p.bullets)));
    addEntries("Education", cv.education.map((e) =>
      entry([e.degree, e.school], [], dateRange(e.start, e.end), e.bullets)));
    const skills = filled(cv.skills.split(/[,\n]/)).join(", ");
    addLines("Skills", skills ? [skills] : []);

    return {
      name: cv.name.trim(),
      headline: cv.headline.trim(),
      contact: filled([cv.email, cv.phone, cv.location, cv.links]),
      sections,
    };
  }

  const entryHeading = (item) => (item.dates ? `${item.title} (${item.dates})`.trim() : item.title);

  function toPlainText(cv) {
    const doc = buildDocument(cv);
    const blocks = [filled([doc.name, doc.headline, doc.contact.join(" | ")]).join("\n")];
    for (const section of doc.sections) {
      const lines = [section.title, ...section.lines];
      for (const item of section.entries) {
        lines.push(...filled([entryHeading(item), item.meta]), ...item.bullets.map((b) => `- ${b}`));
      }
      blocks.push(lines.join("\n"));
    }
    return filled(blocks).join("\n\n");
  }

  function fileName(name) {
    const safe = name.replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "");
    return safe ? `${safe}_Resume` : "Resume";
  }

  function hasContent(cv) {
    const doc = buildDocument(cv);
    return Boolean(doc.name || doc.headline || doc.contact.length || doc.sections.length);
  }

  function exampleCv() {
    return normalizeCv({
      name: "Jordan Lee",
      headline: "Backend Developer",
      email: "jordan.lee@example.com",
      phone: "+1 415 555 0100",
      location: "San Francisco, CA",
      links: "github.com/example",
      summary: "Backend developer who builds reliable APIs and keeps running costs low.",
      experience: [
        {
          role: "Backend Developer", company: "Northwind", location: "Remote", start: "Mar 2021", end: "Present",
          bullets: "Built Python and FastAPI services handling 2 million requests a day\nCut database costs by 30% by tuning PostgreSQL queries",
        },
        {
          role: "Junior Developer", company: "Contoso", location: "Oakland, CA", start: "Jun 2019", end: "Feb 2021",
          bullets: "Moved 12 services to Docker\nAdded tests that halved release rollbacks",
        },
      ],
      projects: [{ name: "Uptime board", link: "github.com/example/uptime", bullets: "Status page used by 3 student clubs" }],
      education: [{ degree: "BSc Computer Science", school: "State University", start: "2015", end: "2019", bullets: "" }],
      skills: "Python, FastAPI, PostgreSQL, Docker, Git, REST APIs",
    });
  }

  const api = {
    ENTRY_FIELDS, normalizeCv, emptyCv, emptyEntry, exampleCv, bulletLines, dateRange,
    buildDocument, entryHeading, toPlainText, fileName, hasContent,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.CVCore = api;
})();
