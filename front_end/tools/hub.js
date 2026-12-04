// Tools hub: search and group filters. Without scripts every card stays on the page.
(() => {
  function cardMatches(query, group, card) {
    return (group === "all" || card.group === group) && card.text.toLowerCase().includes(query.trim().toLowerCase());
  }

  if (typeof module !== "undefined") module.exports = { cardMatches };
  if (typeof document === "undefined") return;

  const box = document.getElementById("q");
  const buttons = [...document.querySelectorAll(".filters button")];
  const cards = [...document.querySelectorAll(".tcard")];
  let group = "all";

  function apply() {
    let shown = 0;
    cards.forEach((card) => {
      const on = cardMatches(box.value, group, { text: card.textContent, group: card.dataset.g });
      card.hidden = !on;
      if (on) shown += 1;
    });
    document.querySelectorAll(".tgroup").forEach((section) => {
      section.hidden = !section.querySelector(".tcard:not([hidden])");
    });
    document.getElementById("none").hidden = shown > 0;
    const narrowed = box.value.trim() || group !== "all";
    document.getElementById("count").textContent = `${shown} ${shown === 1 ? "tool" : "tools"}${narrowed ? " shown" : ", all free to start"}`;
  }

  box.addEventListener("input", apply);
  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("on")));
    button.addEventListener("click", () => {
      group = button.dataset.f;
      buttons.forEach((other) => {
        other.classList.toggle("on", other === button);
        other.setAttribute("aria-pressed", String(other === button));
      });
      apply();
    });
  });
  apply();
})();
