const test = require("node:test");
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const { summaryView, paretoFront } = require("../../front_end/home-eval.js");

const m = (model_id, q, s) => ({ model_id, overall_quality_score: q, mean_latency_seconds: s });

test("front keeps only the best quality at each speed", () => {
  const list = [m("slowbest", 4.4, 16), m("fast", 3.7, 2), m("worse", 3.5, 5), m("mid", 4.1, 4)];
  assert.deepEqual(paretoFront(list).map((x) => x.model_id), ["fast", "mid", "slowbest"]);
});

test("unusable summaries are refused", () => {
  for (const bad of [null, 5, {}, { models: [] }, { models: "x" }, { chosen_model: "z", models: [m("a", 4, 1)] }, { chosen_model: "a", models: [{ model_id: "a" }] }, { chosen_model: "a", models: [null] }]) {
    assert.equal(summaryView(bad), null, JSON.stringify(bad));
  }
});

test("a summary must identify the chosen model", () => {
  for (const chosen_model of [undefined, null, "", " "]) {
    assert.equal(summaryView({ chosen_model, models: [{ overall_quality_score: 4, mean_latency_seconds: 2 }] }), null);
  }
  const view = summaryView({ chosen_model: "a", models: [m("a", 4, 2), m(undefined, 5, 1)] });
  assert.deepEqual(view.models.map(model => model.model_id), ["a"]);
});

test("a usable summary is sorted and cleaned", () => {
  const v = summaryView({ chosen_model: "a", runs: 3, scenarios: 4, models: [m("a", 3, 1), { model_id: "broken" }, null, m("b", 4, 2)] });
  assert.deepEqual(v.models.map((x) => x.model_id), ["b", "a"]);
  assert.equal(v.chosen.model_id, "a");
  assert.equal(v.runs, 3);
  assert.equal(v.scenarios, 4);
});

test("the page ships no result numbers of its own", () => {
  const html = read("front_end/index.html");
  const section = html.slice(html.indexOf('id="eval"'), html.indexOf('id="tools"'));
  assert.ok(!/\d+ models - |\d+ runs\b|gemini|mistral|llama/i.test(section.replace(/<figure class="explainer"[\s\S]*?<\/figure>/, "")));
});

test("a link to a section jumps there at once, smooth scrolling starts after load", () => {
  const css = read("front_end/site.css") + read("front_end/home.css");
  assert.ok(!/(^|\})\s*html\{[^}]*scroll-behavior:smooth/m.test(css));
  assert.ok(read("front_end/site.js").includes('classList.add("smooth")'));
});
