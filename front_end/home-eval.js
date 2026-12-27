// Landing page: the animated players and the model test results. Both load only
// when they are close to the screen.
(() => {
  const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

  // The parts of /api/eval-summary the section needs, or null if it cannot be shown.
  function summaryView(data) {
    if (!data || !Array.isArray(data.models) || typeof data.chosen_model !== "string" || !data.chosen_model.trim()) return null;
    const models = data.models
      .filter((m) => m && typeof m.model_id === "string" && m.model_id.trim() && isNumber(m.overall_quality_score) && isNumber(m.mean_latency_seconds))
      .sort((a, b) => b.overall_quality_score - a.overall_quality_score);
    const chosen = models.find((m) => m.model_id === data.chosen_model);
    return chosen ? { chosen, models, runs: data.runs, scenarios: data.scenarios } : null;
  }

  // Models that no faster model equals or beats on quality, fastest first.
  function paretoFront(models) {
    let best = -Infinity;
    return [...models]
      .sort((a, b) => a.mean_latency_seconds - b.mean_latency_seconds || b.overall_quality_score - a.overall_quality_score)
      .filter((m) => {
        if (m.overall_quality_score <= best) return false;
        best = m.overall_quality_score;
        return true;
      });
  }

  if (typeof module !== "undefined") module.exports = { summaryView, paretoFront };
  if (typeof document === "undefined") return;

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

  /* ---------- players ---------- */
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

  // The shared engine first, then the scenes of that player.
  [["exSvgHow", "/explainer.js?v=blue-1"], ["exSvgEval", "/eval-explainer.js?v=blue-1"]].forEach(([id, scenes]) => {
    const figure = document.getElementById(id)?.closest(".explainer");
    whenNear(figure, () => {
      script("/explainer-engine.js?v=space")
        .then(() => script(scenes))
        .catch((error) => {
          console.warn("Player failed to load:", error);
          figure.querySelector(".ex-caption").textContent = "The animation could not be loaded. Reload the page to try again.";
        });
    });
  });

  /* ---------- test results ---------- */
  const byId = (id) => document.getElementById(id);
  const fixed = (value, digits = 2) => (isNumber(value) ? value.toFixed(digits) : "-");
  const money = (value, digits = 4) => {
    if (!isNumber(value)) return "-";
    const least = 10 ** -digits;
    return value > 0 && value < least / 2 ? `<$${least.toFixed(digits)}` : `$${value.toFixed(digits)}`;
  };
  const percent = (value) => (isNumber(value) ? `${Math.round(value * 100)}%` : "-");
  const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const short = (id) => String(id).split("/").pop();

  function statCards({ chosen, models }) {
    const bySpeed = [...models].sort((a, b) => a.mean_latency_seconds - b.mean_latency_seconds);
    const best = models[0];
    const costs = models.map((m) => m.mean_cost_usd).filter(isNumber);
    const dearest = costs.length ? Math.max(...costs) : 0;
    const ranks = models.map((m, i) => `<i class="${m === chosen ? "me" : ""}" style="--n:${i};height:${Math.max(8, Math.min(100, 18 + ((m.overall_quality_score - 3) / 1.5) * 82)).toFixed(0)}%"></i>`).join("");
    const pair = (a, av, b, bv, max) =>
      `<div class="vs"><i class="me" style="--w:${(av / max) * 100}%"></i><b></b><span>${a}</span><i style="--w:${(bv / max) * 100}%"></i><b></b><span>${b}</span></div>`;
    const runs = isNumber(chosen.runs) ? chosen.runs : 0;
    const passed = Math.round((chosen.schema_pass_rate || 0) * runs);
    const squares = Array.from({ length: Math.min(runs, 64) }, (_, i) => `<i style="--n:${i};${i < passed ? "" : "background:#d3e0f0"}"></i>`).join("");
    const hasCost = isNumber(chosen.mean_cost_usd) && dearest > 0;
    const card = (label, big, unit, picture, caption, blue, i) =>
      `<div class="stat up1${blue ? " is-blue" : ""}" style="--d:${i * 0.08}s"><dt>${label}</dt><dd class="big">${big}<small>${unit}</small></dd><dd class="viz" aria-hidden="true">${picture}</dd><dd class="cap">${caption}</dd></div>`;
    byId("stats").innerHTML =
      card("Quality", fixed(chosen.overall_quality_score), "/ 5", `<div class="ranks">${ranks}</div>`, `Rank ${models.indexOf(chosen) + 1} of ${models.length}. Best: ${fixed(best.overall_quality_score)}.`, true, 0) +
      card("Speed", fixed(chosen.mean_latency_seconds, 1), "s per call", pair(`In use, ${fixed(chosen.mean_latency_seconds, 1)} s`, chosen.mean_latency_seconds, `Top scorer, ${fixed(best.mean_latency_seconds, 1)} s`, best.mean_latency_seconds, Math.max(chosen.mean_latency_seconds, best.mean_latency_seconds)), `Rank ${bySpeed.indexOf(chosen) + 1} of ${models.length} for speed.`, true, 1) +
      card("Valid structure", percent(chosen.schema_pass_rate), "of runs", `<div class="runsq">${squares}</div>`, runs && isNumber(chosen.schema_pass_rate) ? `${passed} of ${runs} runs matched the format.` : "-", false, 2) +
      card("Cost", money(chosen.mean_cost_usd), "per call", hasCost ? pair(`In use, ${money(chosen.mean_cost_usd * 1000, 2)} per 1,000`, chosen.mean_cost_usd, `Priciest, ${money(dearest * 1000, 2)} per 1,000`, dearest, dearest) : "", "Estimated from real token counts.", false, 3);
  }

  function methodNumbers({ chosen, runs }) {
    const row = (name, value) => `<div class="r"><span>${name}</span><i style="--w:${((value || 0) / 5) * 100}%"></i><b>${fixed(value, 1)}</b></div>`;
    byId("judge").innerHTML =
      row("Specific", chosen.specificity_score) + row("Tone", chosen.tone_score) + row("Faithful", chosen.faithfullness_score) + row("LinkedIn fit", chosen.linkedin_readiness_score) +
      `<p class="total">Overall, model in use<b>${fixed(chosen.overall_quality_score)}</b></p>`;
    byId("meas").innerHTML =
      `<div>Time<b>${fixed(chosen.mean_latency_seconds, 1)} s</b></div><div>Cost per call<b>${money(chosen.mean_cost_usd, 5)}</b></div><div>Runs, all models<b>${esc(runs ?? "-")}</b></div>`;
  }

  const NS = "http://www.w3.org/2000/svg";
  function node(name, attributes = {}, text) {
    const element = document.createElementNS(NS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  const isSmall = () => byId("chartHost").clientWidth < 560;

  function chart({ chosen, models }) {
    const host = byId("chartHost");
    const tip = byId("tipbox");
    const small = isSmall();
    const W = small ? 380 : 960;
    const H = small ? 400 : 430;
    const pad = { l: small ? 54 : 52, r: small ? 10 : 20, t: 34, b: 50 };
    host.style.setProperty("--chart-font-size", `${Math.max(12, (12 * W) / host.clientWidth)}px`);
    const times = models.map((m) => m.mean_latency_seconds);
    const scores = models.map((m) => m.overall_quality_score);
    const x0 = Math.max(0.05, Math.min(1.6, Math.min(...times) * 0.8));
    const x1 = Math.max(70, Math.max(...times) * 1.2);
    const y0 = Math.floor((Math.min(...scores) - 0.05) * 4) / 4;
    const y1 = Math.min(5, Math.ceil((Math.max(...scores) + 0.05) * 4) / 4);
    const x = (s) => pad.l + (Math.log(Math.max(s, x0) / x0) / Math.log(x1 / x0)) * (W - pad.l - pad.r);
    const y = (q) => H - pad.b - ((q - y0) / (y1 - y0 || 1)) * (H - pad.t - pad.b);
    const svg = node("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Quality against speed for each model" });

    // faster is left, better is up
    if (x(5) > pad.l && y(3.75) > pad.t) {
      svg.append(node("rect", { class: "zone", x: pad.l, y: pad.t, width: x(5) - pad.l, height: Math.min(y(3.75), H - pad.b) - pad.t, rx: 10 }));
    }
    [0.5, 1, 2, 5, 10, 20, 50, 100].filter((s) => s >= x0 && s <= x1).forEach((s) => {
      svg.append(node("line", { class: "grid", x1: x(s), x2: x(s), y1: pad.t, y2: H - pad.b }));
      svg.append(node("text", { x: x(s), y: H - pad.b + 20, "text-anchor": "middle" }, `${s}s`));
    });
    for (let v = y0; v <= y1 + 1e-9; v += 0.25) {
      svg.append(node("line", { class: "grid", x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v) }));
      svg.append(node("text", { x: pad.l - 8, y: y(v) + 4, "text-anchor": "end" }, v.toFixed(2)));
    }
    // after the gridlines, so its white outline clears them
    if (svg.querySelector(".zone")) {
      svg.append(node("text", { class: "zonet", x: pad.l + 12, y: pad.t + 22 }, small ? "Fast, good" : "Fast and good"));
    }
    svg.append(node("text", { class: "axis-title", x: (pad.l + W - pad.r) / 2, y: H - 6, "text-anchor": "middle" }, "Time per call (log scale)"));
    svg.append(node("text", { class: "axis-title", x: small ? 0 : pad.l - 40, y: 16 }, "Quality score (1-5)"));
    svg.append(node("path", { class: "front", d: paretoFront(models).map((m, i) => `${i ? "L" : "M"}${x(m.mean_latency_seconds)},${y(m.overall_quality_score)}`).join("") }));

    const vertical = node("line", { class: "cross", y2: H - pad.b, visibility: "hidden" });
    const across = node("line", { class: "cross", x1: pad.l, visibility: "hidden" });
    svg.append(vertical, across);
    svg.append(node("circle", { class: "halo", cx: x(chosen.mean_latency_seconds), cy: y(chosen.overall_quality_score), r: 17 }));

    // larger invisible targets, kept under every dot so close neighbours stay reachable
    const hits = node("g", { "aria-hidden": "true" });
    svg.append(hits);
    [...models].sort((a, b) => a.mean_latency_seconds - b.mean_latency_seconds).forEach((m, i) => {
      const me = m === chosen;
      const cx = x(m.mean_latency_seconds);
      const cy = y(m.overall_quality_score);
      const dot = node("circle", {
        class: `dot${me ? " me" : ""}`, cx, cy, r: (me ? 10 : 7) - (small ? 1 : 0), tabindex: 0, role: "img", style: `--n:${i}`,
        "aria-label": `${m.model_id}: quality ${fixed(m.overall_quality_score)}, ${fixed(m.mean_latency_seconds, 1)} seconds, ${money(m.mean_cost_usd)} per call`,
      });
      const on = () => {
        dot.classList.add("hot");
        vertical.setAttribute("x1", cx); vertical.setAttribute("x2", cx); vertical.setAttribute("y1", cy);
        across.setAttribute("x2", cx); across.setAttribute("y1", cy); across.setAttribute("y2", cy);
        vertical.setAttribute("visibility", "visible"); across.setAttribute("visibility", "visible");
        tip.innerHTML = `<b>${esc(short(m.model_id))}${me ? " (in use)" : ""}</b><p>Quality<span>${fixed(m.overall_quality_score)} / 5</span></p><p>Time<span>${fixed(m.mean_latency_seconds, 1)} s</span></p><p>Cost per call<span>${money(m.mean_cost_usd)}</span></p>`;
        tip.hidden = false;
        const box = host.getBoundingClientRect();
        const at = dot.getBoundingClientRect();
        const frame = host.parentElement.getBoundingClientRect();
        let left = at.left - frame.left + at.width + 10;
        if (left + 200 > box.width) left = at.left - frame.left - 206;
        let top = at.top - frame.top - 34;
        if (small) {
          // no room beside the dot: sit above it, or below when near the top edge
          left = Math.min(at.left - frame.left - 95, frame.width - tip.offsetWidth - 4);
          top = at.top - frame.top - tip.offsetHeight - 10;
          if (top < 0) top = at.bottom - frame.top + 10;
        }
        tip.style.left = `${Math.max(0, left)}px`;
        tip.style.top = `${Math.max(0, top)}px`;
      };
      const off = () => {
        dot.classList.remove("hot");
        tip.hidden = true;
        vertical.setAttribute("visibility", "hidden");
        across.setAttribute("visibility", "hidden");
      };
      const target = node("circle", { class: "hit", cx, cy, r: 15 });
      hits.append(target);
      [dot, target].forEach((mark) => {
        mark.addEventListener("pointerenter", on);
        mark.addEventListener("pointerleave", off);
      });
      dot.addEventListener("focus", on);
      dot.addEventListener("blur", off);
      svg.append(dot);
    });

    svg.append(node("text", { class: "label b", x: x(chosen.mean_latency_seconds) - 4, y: y(chosen.overall_quality_score) + 32 }, "In use"));
    const best = models[0];
    if (best !== chosen) {
      svg.append(node("text", { class: "label", x: x(best.mean_latency_seconds) - 14, y: y(best.overall_quality_score) - 10, "text-anchor": "end" },
        small ? "Highest" : `Highest: ${short(best.model_id).replace(/-\d+b.*$/, "")}`));
    }
    host.replaceChildren(svg);
  }

  function table({ chosen, models }) {
    byId("modelRows").innerHTML = models.map((m) =>
      `<tr${m === chosen ? ' class="in-use"' : ""}><td>${esc(m.model_id)}${m === chosen ? " (in use)" : ""}</td><td class="num">${fixed(m.overall_quality_score)}</td><td class="num">${fixed(m.faithfullness_score)}</td><td class="num">${percent(m.schema_pass_rate)}</td><td class="num">${fixed(m.mean_latency_seconds, 1)}s</td><td class="num">${money(m.mean_cost_usd)}</td><td class="num">${esc(m.runs ?? "-")}</td></tr>`).join("");
  }

  function show(view) {
    byId("metaLine").textContent = `${view.models.length} models - ${view.scenarios ?? "-"} scenarios - ${view.runs ?? "-"} runs`;
    byId("modelName").textContent = view.chosen.model_id;
    statCards(view);
    methodNumbers(view);
    table(view);
    chart(view);

    window.addEventListener("resize", () => chart(view));
  }

  // The numbers change the height of the page; keep a visitor who followed a
  // link to a section below them on that section.
  let moved = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) => window.addEventListener(type, () => { moved = true; }, { once: true, passive: true }));
  const backToLink = () => {
    if (!moved && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  };

  const section = byId("eval");
  whenNear(section, () => {
    // The free host can sleep, so allow a slow first answer.
    const options = typeof AbortSignal.timeout === "function" ? { signal: AbortSignal.timeout(45000) } : {};
    fetch(`${API_BASE_URL}/api/eval-summary`, options)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const view = summaryView(data);
        if (!view) throw new Error("the summary has no usable results");
        show(view);
        backToLink();
      })
      .catch((error) => {
        console.warn("Test results failed to load:", error);
        section.classList.add("no-results");
        byId("metaLine").textContent = "Results could not be loaded right now. Please try again later.";
      });
  });
})();
