// Old links to the generator pointed at the home page. Send them on to /write/.
// Loaded first on "/", before anything is drawn.
function forwardTarget(search, hash) {
  const params = new URLSearchParams(search);
  const forwards = ["role", "session_id", "signin"].some((key) => params.has(key));
  if (forwards) return `/write/${search}`;
  return hash === "#generator" ? "/write/" : null;
}

if (typeof window !== "undefined") {
  const target = forwardTarget(window.location.search, window.location.hash);
  if (target) window.location.replace(target);
} else if (typeof module !== "undefined") {
  module.exports = { forwardTarget };
}
