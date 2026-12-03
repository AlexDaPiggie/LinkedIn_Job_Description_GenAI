const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../../front_end/linkedin-post-writer/post-core.js");

test("short post is not cut", () => {
  assert.deepEqual(core.fold("Hello", "desktop"), { visible: "Hello", cut: false });
});

test("long line is cut at a word boundary", () => {
  const result = core.fold("word ".repeat(100), "mobile");
  assert.equal(result.cut, true);
  assert.ok(result.visible.length <= 140);
  assert.ok(result.visible.endsWith("word"));
});

test("fourth line is hidden", () => {
  assert.deepEqual(core.fold("a\n\nb\nc", "desktop"), { visible: "a\n\nb", cut: true });
});

test("mobile shows less than desktop", () => {
  const text = "x ".repeat(90);
  assert.equal(core.fold(text, "desktop").cut, false);
  assert.equal(core.fold(text, "mobile").cut, true);
});

test("cut never splits a styled letter", () => {
  const result = core.fold("a" + core.toggleStyle("b".repeat(200), "bold"), "mobile");
  assert.doesNotMatch(result.visible, /[\ud800-\udbff]$/);
});

test("bold turns letters and digits into styled characters and back", () => {
  const bold = core.toggleStyle("Ab 1!", "bold");
  assert.equal(bold, "\u{1D5D4}\u{1D5EF} \u{1D7ED}!");
  assert.equal(core.toggleStyle(bold, "bold"), "Ab 1!");
});

test("italic leaves digits alone", () => {
  assert.equal(core.toggleStyle("a1", "italic"), "\u{1D622}1");
});

test("switching from bold to italic restyles", () => {
  assert.equal(core.toggleStyle(core.toggleStyle("a", "bold"), "italic"), "\u{1D622}");
});

test("hashtags are found, other # signs are not", () => {
  assert.deepEqual(core.hashtags("C# is fine #DevOps, #nói http://x.com/#frag"), ["#DevOps", "#nói"]);
});

test("checks flag length, hashtags, long blocks and styled text", () => {
  const codes = (text) => core.checks(text).map((c) => c.code);
  assert.deepEqual(codes("Short and clear."), []);
  assert.ok(codes("a".repeat(3001)).includes("too_long"));
  assert.ok(codes("#a #b #c #d #e #f").includes("hashtags"));
  assert.ok(codes("word ".repeat(80)).includes("long_paragraph"));
  assert.ok(codes("word ".repeat(40)).includes("long_hook"));
  assert.ok(codes(core.toggleStyle("hi", "bold")).includes("styled_text"));
});
