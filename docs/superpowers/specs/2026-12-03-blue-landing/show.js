/* Evaluation numbers, chart and method pictures for the landing mock-up */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs = {}, text) => {
    const n = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const f = (v, d = 2) => (typeof v === "number" ? v.toFixed(d) : "-");
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const short = (id) => id.split("/").pop();
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (calm) document.querySelectorAll("#limits svg animateMotion").forEach((a) => a.closest("circle").remove());

  function stats(chosen, models) {
    const byQ = [...models].sort((a, b) => b.overall_quality_score - a.overall_quality_score);
    const byS = [...models].sort((a, b) => a.mean_latency_seconds - b.mean_latency_seconds);
    const best = byQ[0];
    const dear = Math.max(...models.map((m) => m.mean_cost_usd));
    const ranks = byQ.map((m, i) => `<i class="${m === chosen ? "me" : ""}" style="--n:${i};height:${(18 + ((m.overall_quality_score - 3) / 1.5) * 82).toFixed(0)}%"></i>`).join("");
    const pair = (a, av, b, bv, max) =>
      `<div class="vs"><i class="me" style="--w:${(av / max) * 100}%"></i><b></b><span>${a}</span><i style="--w:${(bv / max) * 100}%"></i><b></b><span>${b}</span></div>`;
    const passed = Math.round((chosen.schema_pass_rate || 0) * chosen.runs);
    const squares = Array.from({ length: chosen.runs }, (_, i) => `<i style="--n:${i};${i < passed ? "" : "background:#d3e0f0"}"></i>`).join("");
    const card = (label, big, unit, viz, cap, blue, i) =>
      `<div class="stat up1${blue ? " is-blue" : ""}" style="--d:${i * 0.08}s"><dt>${label}</dt><dd class="big">${big}<small>${unit}</small></dd><dd class="viz" aria-hidden="true">${viz}</dd><dd class="cap">${cap}</dd></div>`;
    document.getElementById("stats").innerHTML =
      card("Quality", f(chosen.overall_quality_score), "/ 5", `<div class="ranks">${ranks}</div>`, `Rank ${byQ.indexOf(chosen) + 1} of ${models.length}. Best: ${f(best.overall_quality_score)}.`, true, 0) +
      card("Speed", f(chosen.mean_latency_seconds, 1), "s per call", pair(`In use, ${f(chosen.mean_latency_seconds, 1)} s`, chosen.mean_latency_seconds, `Top scorer, ${f(best.mean_latency_seconds, 1)} s`, best.mean_latency_seconds, best.mean_latency_seconds), `Rank ${byS.indexOf(chosen) + 1} of ${models.length} for speed.`, true, 1) +
      card("Valid structure", Math.round((chosen.schema_pass_rate || 0) * 100), "% of runs", `<div class="runsq">${squares}</div>`, `${passed} of ${chosen.runs} runs matched the format.`, false, 2) +
      card("Cost", "$" + f(chosen.mean_cost_usd, 4), "per call", pair(`In use, $${f(chosen.mean_cost_usd * 1000)} per 1,000`, chosen.mean_cost_usd, `Priciest, $${f(dear * 1000)} per 1,000`, dear, dear), "Estimated from real token counts.", false, 3);
  }

  function chart(models, chosenId) {
    const host = document.getElementById("chartHost");
    const tip = document.getElementById("tipbox");
    const small = host.clientWidth < 560;
    const W = small ? 380 : 960, H = small ? 400 : 430, p = { l: small ? 40 : 52, r: small ? 10 : 20, t: 34, b: 50 };
    const pts = models.filter((m) => typeof m.mean_latency_seconds === "number" && typeof m.overall_quality_score === "number");
    const xs = pts.map((m) => m.mean_latency_seconds), ys = pts.map((m) => m.overall_quality_score);
    const x0 = Math.min(1.6, Math.min(...xs) * 0.8), x1 = Math.max(70, Math.max(...xs) * 1.2);
    const y0 = Math.floor((Math.min(...ys) - 0.05) * 4) / 4, y1 = Math.min(5, Math.ceil((Math.max(...ys) + 0.05) * 4) / 4);
    const x = (s) => p.l + (Math.log(s / x0) / Math.log(x1 / x0)) * (W - p.l - p.r);
    const y = (q) => H - p.b - ((q - y0) / (y1 - y0)) * (H - p.t - p.b);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Quality against speed for each model" });
    const chosen = pts.find((m) => m.model_id === chosenId);

    // faster-is-left, better-is-up corner
    svg.append(el("rect", { class: "zone", x: p.l, y: p.t, width: x(5) - p.l, height: y(3.75) - p.t, rx: 10 }));
    svg.append(el("text", { class: "zonet", x: p.l + 12, y: p.t + 22 }, "Fast and good"));
    [2, 5, 10, 20, 50, 100].filter((s) => s >= x0 && s <= x1).forEach((s) => {
      svg.append(el("line", { class: "grid", x1: x(s), x2: x(s), y1: p.t, y2: H - p.b }));
      svg.append(el("text", { x: x(s), y: H - p.b + 20, "text-anchor": "middle" }, `${s}s`));
    });
    for (let v = y0; v <= y1 + 1e-9; v += 0.25) {
      svg.append(el("line", { class: "grid", x1: p.l, x2: W - p.r, y1: y(v), y2: y(v) }));
      svg.append(el("text", { x: p.l - 10, y: y(v) + 4, "text-anchor": "end" }, v.toFixed(2)));
    }
    svg.append(el("text", { class: "axis-title", x: (p.l + W - p.r) / 2, y: H - 6, "text-anchor": "middle" }, "Time per call (log scale)"));
    svg.append(el("text", { class: "axis-title", x: small ? 0 : p.l - 40, y: 16 }, "Quality score (1-5)"));

    // models no other model beats on both speed and quality
    let top = -1;
    const front = [...pts].sort((a, b) => a.mean_latency_seconds - b.mean_latency_seconds)
      .filter((m) => (m.overall_quality_score > top ? ((top = m.overall_quality_score), true) : false));
    svg.append(el("path", { class: "front", d: front.map((m, i) => `${i ? "L" : "M"}${x(m.mean_latency_seconds)},${y(m.overall_quality_score)}`).join("") }));

    const v = el("line", { class: "cross", y2: H - p.b, visibility: "hidden" });
    const h = el("line", { class: "cross", x1: p.l, visibility: "hidden" });
    svg.append(v, h);
    if (chosen) svg.append(el("circle", { class: "halo", cx: x(chosen.mean_latency_seconds), cy: y(chosen.overall_quality_score), r: 17 }));

    [...pts].sort((a, b) => a.mean_latency_seconds - b.mean_latency_seconds).forEach((m, i) => {
      const me = m === chosen, cx = x(m.mean_latency_seconds), cy = y(m.overall_quality_score);
      const dot = el("circle", { class: `dot${me ? " me" : ""}`, cx, cy, r: (me ? 10 : 7) - (small ? 2 : 0), tabindex: 0, role: "img", style: `--n:${i}`,
        "aria-label": `${m.model_id}: quality ${f(m.overall_quality_score)}, ${f(m.mean_latency_seconds, 1)} seconds, $${f(m.mean_cost_usd, 4)} per call` });
      const on = () => {
        dot.classList.add("hot");
        v.setAttribute("x1", cx); v.setAttribute("x2", cx); v.setAttribute("y1", cy);
        h.setAttribute("x2", cx); h.setAttribute("y1", cy); h.setAttribute("y2", cy);
        v.setAttribute("visibility", "visible"); h.setAttribute("visibility", "visible");
        tip.innerHTML = `<b>${esc(short(m.model_id))}${me ? " (in use)" : ""}</b><p>Quality<span>${f(m.overall_quality_score)} / 5</span></p><p>Time<span>${f(m.mean_latency_seconds, 1)} s</span></p><p>Cost per call<span>$${f(m.mean_cost_usd, 4)}</span></p>`;
        tip.hidden = false;
        const box = host.getBoundingClientRect(), d = dot.getBoundingClientRect(), wrap = host.parentElement.getBoundingClientRect();
        let left = d.left - wrap.left + d.width + 10;
        if (left + 200 > box.width) left = d.left - wrap.left - 206;
        tip.style.left = `${Math.max(0, left)}px`;
        tip.style.top = `${Math.max(0, d.top - wrap.top - 34)}px`;
      };
      const off = () => { dot.classList.remove("hot"); tip.hidden = true; v.setAttribute("visibility", "hidden"); h.setAttribute("visibility", "hidden"); };
      dot.addEventListener("pointerenter", on); dot.addEventListener("pointerleave", off);
      dot.addEventListener("focus", on); dot.addEventListener("blur", off);
      svg.append(dot);
    });

    if (chosen) svg.append(el("text", { class: "label b", x: x(chosen.mean_latency_seconds) - 4, y: y(chosen.overall_quality_score) + 32 }, "In use"));
    const best = [...pts].sort((a, b) => b.overall_quality_score - a.overall_quality_score)[0];
    if (best !== chosen) svg.append(el("text", { class: "label", x: x(best.mean_latency_seconds) - 14, y: y(best.overall_quality_score) - 10, "text-anchor": "end" }, small ? "Highest" : `Highest: ${short(best.model_id).replace(/-\d+b.*$/, "")}`));
    host.replaceChildren(svg);
  }

  function method(m) {
    const row = (n, v) => `<div class="r"><span>${n}</span><i style="--w:${(v / 5) * 100}%"></i><b>${f(v, 1)}</b></div>`;
    document.getElementById("judge").innerHTML =
      row("Specific", m.specificity_score) + row("Tone", m.tone_score) + row("Faithful", m.faithfullness_score) + row("LinkedIn fit", m.linkedin_readiness_score) +
      `<p class="total">Overall, model in use<b>${f(m.overall_quality_score)}</b></p>`;
    document.getElementById("meas").innerHTML =
      `<div>Time<b>${f(m.mean_latency_seconds, 1)} s</b></div><div>Cost per call<b>$${f(m.mean_cost_usd, 5)}</b></div><div>Runs, all models<b id="allRuns"></b></div>`;
  }

  fetch("_src/eval-summary.json")
    .then((r) => r.json())
    .then((data) => {
      const chosen = data.models.find((m) => m.model_id === data.chosen_model);
      document.getElementById("metaLine").textContent = `${data.models.length} models - ${data.scenarios} scenarios - ${data.runs} runs`;
      document.getElementById("modelName").textContent = chosen.model_id;
      stats(chosen, data.models);
      method(chosen);
      document.getElementById("allRuns").textContent = data.runs;
      chart(data.models, data.chosen_model);
      document.getElementById("modelRows").innerHTML = data.models.map((m) =>
        `<tr${m === chosen ? ' class="in-use"' : ""}><td>${esc(m.model_id)}${m === chosen ? " (in use)" : ""}</td><td class="num">${f(m.overall_quality_score)}</td><td class="num">${f(m.faithfullness_score)}</td><td class="num">${Math.round((m.schema_pass_rate || 0) * 100)}%</td><td class="num">${f(m.mean_latency_seconds, 1)}s</td><td class="num">$${f(m.mean_cost_usd, 4)}</td><td class="num">${m.runs}</td></tr>`).join("");
    })
    .catch((e) => {
      console.error("Eval summary failed:", e);
      document.getElementById("metaLine").textContent = "Results could not be loaded right now.";
    });
})();
