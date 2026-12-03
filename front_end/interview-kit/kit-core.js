// Interview kit logic. No DOM access, so Node can test it.
(function () {
  const SCALE = 4;

  function score(ratings, count) {
    const given = [];
    for (let i = 0; i < count; i += 1) {
      const value = ratings[i];
      if (Number.isInteger(value) && value >= 1 && value <= SCALE) given.push(value);
    }
    const total = given.reduce((sum, value) => sum + value, 0);
    const average = given.length ? Math.round((total / given.length) * 10) / 10 : 0;
    return { rated: given.length, count, total, average };
  }

  function toText(kit, sheet = {}) {
    const { candidate = "", ratings = {}, notes = {} } = sheet;
    const lines = [`Interview kit: ${kit.role}`, `Candidate: ${candidate}`];
    kit.questions.forEach((q, i) => {
      lines.push("", `${i + 1}. ${q.skill}`, q.question);
      if (q.follow_up) lines.push(`Follow up: ${q.follow_up}`);
      lines.push(`Strong: ${q.strong}`, `Weak: ${q.weak}`, `Score: ${ratings[i] || "-"} / ${SCALE}`, `Notes: ${notes[i] || ""}`);
    });
    return lines.join("\n");
  }

  // Guards against damaged or outdated data in browser storage.
  function isKit(value) {
    return Boolean(value && typeof value.role === "string" && Array.isArray(value.questions) && value.questions.length
      && value.questions.every((q) => q && ["skill", "question", "strong", "weak"].every((key) => typeof q[key] === "string")));
  }

  const api = { SCALE, score, toText, isKit };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.KitCore = api;
})();
