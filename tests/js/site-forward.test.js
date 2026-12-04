const test = require("node:test");
const assert = require("node:assert/strict");
const { forwardTarget } = require("../../front_end/forward.js");

test("generator links go to /write/ with their query", () => {
  assert.equal(forwardTarget("?role=Data+Analyst", "#generator"), "/write/?role=Data+Analyst");
  assert.equal(forwardTarget("?session_id=cs_test_123", ""), "/write/?session_id=cs_test_123");
  assert.equal(forwardTarget("?signin=1", ""), "/write/?signin=1");
  assert.equal(forwardTarget("", "#generator"), "/write/");
});

test("other query keys travel with a forwarding one", () => {
  assert.equal(forwardTarget("?session_id=cs_1&utm_source=x", ""), "/write/?session_id=cs_1&utm_source=x");
});

test("landing links stay", () => {
  for (const [s, h] of [["", ""], ["", "#features"], ["", "#faq"], ["", "#authors"], ["", "#how"], ["", "#eval"], ["?utm_source=x", ""], ["?roles=1", ""]]) {
    assert.equal(forwardTarget(s, h), null, s + h);
  }
});
