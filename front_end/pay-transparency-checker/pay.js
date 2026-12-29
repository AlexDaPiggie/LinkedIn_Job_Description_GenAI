// Pay transparency checker page. Never send ad text to analytics.
(function () {
  const STORAGE_KEY = "payCheck.v1";
  const VERDICTS = {
    missing: "Pay is missing",
    issues: "Needs changes",
    no_problems_found: "No problems found by these checks",
    not_required: "Below the size threshold",
    depends: "Depends on national law",
  };
  const MARKS = { fix: "fix", check: "check", info: "note", pass: "ok" };
  const $ = (id) => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function track(name) {
    if (typeof gtag === "function") gtag("event", name);
  }

  const chosen = () => [...document.querySelectorAll("#placeList input:checked")].map((input) => input.value);

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ad: $("adInput").value, employees: $("employeesInput").value, places: chosen() }));
    } catch {
      // Saving is a convenience; the page works without it.
    }
  }

  function placeOption(place, checked) {
    const label = el("label", "pay-place");
    const input = el("input");
    input.type = "checkbox";
    input.value = place.code;
    input.checked = checked;
    input.addEventListener("change", save);
    label.append(input, el("span", "", place.label));
    return label;
  }

  async function loadPlaces(saved) {
    const status = $("payStatus");
    try {
      const response = await fetch("/config");
      if (!response.ok) throw new Error("config");
      const { jurisdictions } = await response.json();
      const places = jurisdictions.filter((place) => place.rule !== "none");
      const picked = new Set(Array.isArray(saved) ? saved : []);
      $("placeList").replaceChildren(...places.map((place) => placeOption(place, picked.has(place.code))));
    } catch {
      status.textContent = "Could not load the list of places. Reload the page.";
    }
  }

  function placeResult(result) {
    const section = el("section", `pay-result is-${result.verdict}`);
    const head = el("div", "pay-result-head");
    head.append(el("h3", "", result.label), el("strong", "", VERDICTS[result.verdict]));
    const list = el("ul", "pay-items");
    for (const item of result.items) {
      const row = el("li", `is-${item.status}`);
      row.append(el("b", "", MARKS[item.status]), el("span", "", item.message));
      list.append(row);
    }
    section.append(head, el("p", "pay-note", result.note), list);
    return section;
  }

  async function errorMessage(response) {
    if (response.status === 429) return "Daily limit reached. Please come back tomorrow.";
    return "Something went wrong. Please try again.";
  }

  let activeRunId = 0;
  let activeQueue = null;

  async function check() {
    const status = $("payStatus");
    const button = $("checkBtn");
    const ad = $("adInput").value.trim();
    const locations = chosen();
    const employees = Number.parseInt($("employeesInput").value, 10);
    if (ad.length < 40) { status.textContent = "Paste the job ad first."; globalThis.needField?.($("adInput"), status); return; }
    if (!locations.length) { status.textContent = "Pick at least one place."; $("placeList").querySelector("input")?.focus(); return; }
    status.textContent = "";
    button.disabled = true;
    activeRunId += 1;
    const runId = activeRunId;
    activeQueue?.cancel();
    activeQueue = window.createStreamQueue((node) => {
      if (runId !== activeRunId) return;
      $("payList").append(node);
    });
    try {
      const response = await fetch("/pay-check/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ad_text: ad, locations, employees: employees > 0 ? employees : null }),
      });
      if (!response.ok) { status.textContent = await errorMessage(response); return; }
      await window.readSSE(response, (event) => {
        if (runId !== activeRunId) return;
        if (event.event === "meta") {
          $("paySummary").textContent = event.pay_found ? `Pay found in the ad: ${event.pay_found}.` : "No pay figure found in the ad.";
          $("payReviewed").textContent = `Rules last reviewed ${event.reviewed}. Not legal advice.`;
          $("payList").replaceChildren();
          $("payResults").hidden = false;
          $("payResults").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.input === "keyboard" ? "instant" : "smooth" });
        } else if (event.event === "result") {
          activeQueue.push(placeResult(event.data));
        } else if (event.event === "done") {
          track("pay_check");
        }
      });
    } catch {
      if (runId === activeRunId) {
        status.textContent = "Could not reach the server. Check your connection and try again.";
      }
    } finally {
      if (runId === activeRunId) button.disabled = false;
    }
  }

  const saved = load();
  $("adInput").value = saved.ad || "";
  $("employeesInput").value = saved.employees || "";
  $("adInput").addEventListener("input", save);
  $("employeesInput").addEventListener("input", save);
  $("checkBtn").addEventListener("click", check);
  loadPlaces(saved.places);
})();
