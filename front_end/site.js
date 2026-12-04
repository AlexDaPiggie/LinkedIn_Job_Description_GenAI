// Behaviour shared by the pages in the new look: header, menu, role boxes, reveal on scroll.
(() => {
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setRing(ring, value) {
    const arc = ring.querySelector(".v");
    if (arc) arc.style.strokeDashoffset = 264 - (264 * value) / 100;
  }

  function count(element, to, decimals = 0, from = 0) {
    const job = (element.job = (element.job || 0) + 1);
    if (calm) {
      element.textContent = to.toFixed(decimals);
      return;
    }
    const start = performance.now();
    (function frame(now) {
      if (element.job !== job) return;
      const k = Math.min(1, Math.max(0, (now - start) / 1100));
      element.textContent = (from + (to - from) * (1 - Math.pow(1 - k, 3))).toFixed(decimals);
      if (k < 1) requestAnimationFrame(frame);
    })(start);
  }

  function seen(block) {
    block.classList.add("seen");
    setTimeout(() => {
      $$(".ring[data-v]", block).forEach((ring) => {
        setRing(ring, +ring.dataset.v);
        count(ring.querySelector("b"), +ring.dataset.v);
      });
    }, 250);
  }

  // Blocks marked .rv appear as they scroll into view. Threshold 0 so that a block
  // taller than the screen still appears on a phone.
  const watcher = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      watcher.unobserve(entry.target);
      seen(entry.target);
    }), { threshold: 0, rootMargin: "0px 0px -8% 0px" })
    : null;
  const reveal = (block) => (watcher ? watcher.observe(block) : seen(block));

  const header = document.querySelector("header.top");
  if (header) {
    const stuck = () => header.classList.toggle("stuck", window.scrollY > 8);
    window.addEventListener("scroll", stuck, { passive: true });
    stuck();

    const button = header.querySelector(".menu");
    const setOpen = (open) => {
      header.classList.toggle("open", open);
      button?.setAttribute("aria-expanded", String(open));
    };
    button?.addEventListener("click", () => setOpen(!header.classList.contains("open")));
    header.addEventListener("click", (event) => { if (event.target.closest("nav a")) setOpen(false); });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !header.classList.contains("open")) return;
      setOpen(false);
      button?.focus();
    });
    document.documentElement.classList.add("menu-ready");
  }

  // Role boxes: an example role fills the box, an empty box opens the generator as it is.
  $$("form[data-role-form]").forEach((form) => {
    const input = form.querySelector('input[name="role"]');
    $$(".chips button, .cchips button", form).forEach((chip) => {
      chip.addEventListener("click", () => {
        input.value = chip.textContent;
        $$(".chips button", form).forEach((other) => other.classList.toggle("on", other === chip));
        input.focus();
      });
    });
    form.addEventListener("submit", (event) => {
      if (input.value.trim()) return;
      event.preventDefault();
      window.location.href = form.getAttribute("action");
    });
  });

  // Smooth scrolling only once the page has settled, so a link to a section lands on it.
  window.addEventListener("load", () => setTimeout(() => document.documentElement.classList.add("smooth"), 600));

  window.site = { calm, setRing, count, reveal };
  $$(".rv").forEach(reveal);
})();
