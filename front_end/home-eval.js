// Landing page: the heavy parts load only when they are close to the screen.
(() => {
  // Calls back once, when the element is within 600px of the screen.
  function whenNear(element, callback) {
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      callback();
      return;
    }
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watcher.disconnect();
      callback();
    }, { rootMargin: "600px" });
    watcher.observe(element);
  }

  const loading = new Map();
  function script(src) {
    if (!loading.has(src)) {
      loading.set(src, new Promise((resolve, reject) => {
        const node = document.createElement("script");
        node.src = src;
        node.onload = resolve;
        node.onerror = () => reject(new Error(`could not load ${src}`));
        document.body.append(node);
      }));
    }
    return loading.get(src);
  }

  // Both animated players: the shared engine first, then the scenes of that player.
  [["exSvgHow", "/explainer.js?v=blue-1"], ["exSvgEval", "/eval-explainer.js?v=blue-1"]].forEach(([id, scenes]) => {
    const figure = document.getElementById(id)?.closest(".explainer");
    whenNear(figure, () => {
      script("/explainer-engine.js?v=blue-1")
        .then(() => script(scenes))
        .catch((error) => {
          console.warn("Player failed to load:", error);
          figure.querySelector(".ex-caption").textContent = "The animation could not be loaded. Reload the page to try again.";
        });
    });
  });
})();
