const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../../front_end/resume-builder/cv-core.js");

function cv(extra) {
  return core.normalizeCv({ name: "Jane Doe", ...extra });
}

test("bulletLines strips typed bullet marks and blank lines", () => {
  assert.deepEqual(core.bulletLines("- one\n\n• two\n* three\n  four  "), ["one", "two", "three", "four"]);
});

test("bulletLines keeps a leading negative number", () => {
  assert.deepEqual(core.bulletLines("-30% cost"), ["-30% cost"]);
});

test("dateRange joins what is filled in", () => {
  assert.equal(core.dateRange("Mar 2021", "Present"), "Mar 2021 - Present");
  assert.equal(core.dateRange("", "2020"), "2020");
  assert.equal(core.dateRange("2019", ""), "2019");
  assert.equal(core.dateRange("", ""), "");
});

test("normalizeCv survives broken saved data", () => {
  for (const raw of [null, 5, "x", [], { experience: "no", name: 7, layout: "wild" }]) {
    const result = core.normalizeCv(raw);
    assert.equal(result.name, "");
    assert.deepEqual(result.experience, []);
    assert.equal(result.layout, "classic");
  }
});

test("normalizeCv keeps valid entries and drops unknown keys", () => {
  const result = core.normalizeCv({ experience: [{ role: "Dev", evil: 1 }, null], layout: "compact" });
  assert.deepEqual(result.experience, [{ role: "Dev", company: "", location: "", start: "", end: "", bullets: "" }]);
  assert.equal(result.layout, "compact");
});

test("empty sections and empty entries are left out", () => {
  const model = core.buildDocument(cv({ experience: [{}], skills: " \n " }));
  assert.deepEqual(model.sections, []);
});

test("sections come in reading order", () => {
  const model = core.buildDocument(core.exampleCv());
  assert.deepEqual(model.sections.map((s) => s.title), ["Summary", "Experience", "Projects", "Education", "Skills"]);
});

test("contact line holds only filled fields", () => {
  const model = core.buildDocument(cv({ email: "a@b.co", location: " Hanoi " }));
  assert.deepEqual(model.contact, ["a@b.co", "Hanoi"]);
});

test("skills accept commas and new lines", () => {
  const model = core.buildDocument(cv({ skills: "Python, SQL\nDocker,," }));
  assert.deepEqual(model.sections[0].lines, ["Python, SQL, Docker"]);
});

test("plain text has headings, dates and bullets", () => {
  const text = core.toPlainText(cv({
    experience: [{ role: "Dev", company: "Acme", start: "2020", end: "Present", bullets: "Shipped 3 apps" }],
  }));
  assert.equal(text, "Jane Doe\n\nExperience\nDev, Acme (2020 - Present)\n- Shipped 3 apps");
});

test("fileName is safe for the file system", () => {
  assert.equal(core.fileName("  Jane / O'Neil  "), "Jane_O_Neil_Resume");
  assert.equal(core.fileName("Nguyễn An"), "Nguyễn_An_Resume");
  assert.equal(core.fileName(""), "Resume");
});

test("hasContent is false for a blank form", () => {
  assert.equal(core.hasContent(core.emptyCv()), false);
  assert.equal(core.hasContent(cv({})), true);
});
