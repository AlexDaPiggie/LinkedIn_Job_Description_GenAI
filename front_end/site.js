// Behaviour shared by the pages in the new look: header, menu, role boxes, reveal on scroll.
(() => {
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Keyboard actions stay immediate, including programmatically focused controls.
  document.addEventListener('keydown', () => { document.documentElement.dataset.input = 'keyboard'; }, true);
  document.addEventListener('pointerdown', () => { document.documentElement.dataset.input = 'pointer'; }, true);

  // A form stopped on this field: mark it, tie it to the message, and put the cursor there.
  window.needField = (field, message) => {
    // The page's status line can be off screen on a phone, so the reason is shown right under the field.
    const note = document.createElement("p");
    note.className = "field-error";
    note.id = field.id + "Error";
    note.setAttribute("role", "alert");
    document.getElementById(note.id)?.remove();
    field.after(note);
    note.textContent = message.textContent;
    message.textContent = "";
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", note.id);
    field.focus();
    // Typing clears the mark. So does the next click, since the example and upload buttons fill the field by script.
    const clear = () => {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
      note.remove();
      field.removeEventListener("input", clear);
      document.removeEventListener("click", clear, true);
    };
    field.addEventListener("input", clear);
    document.addEventListener("click", clear, true);
  };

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
    button?.addEventListener("click", (event) => {
      const open = !header.classList.contains("open");
      setOpen(open);
      // The menu comes before its button in the page, so keyboard users are taken to its first item.
      if (open && event.detail === 0) header.querySelector("#mainNav :is(a, button)")?.focus();
    });
    header.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
    });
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

// Open each template like a document; bring each tool's workspace into focus.
// No persistent hidden styles: unsupported browsers and failed scripts keep the page usable.
(() => {
  const path = location.pathname.replace(/\/index\.html$/, '/');
  const template = /^\/templates\//.test(path);
  const tool = /^\/(tools|write|job-description-writer|free-job-description-generator|job-description-bias-checker|pay-transparency-checker|interview-kit|linkedin-post-writer|resume-builder|resume-job-match|headline-about-writer)\//.test(path);
  if (!template && !tool) return;
  const heading = document.querySelector('h1');
  if (!heading?.animate || location.hash || window.scrollY > 40) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const motions = [];
  const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const enter = (element, frames, duration, delay = 0) => {
    if (!element || element.getBoundingClientRect().top >= innerHeight) return;
    motions.push(element.animate(frames, { duration, delay, easing: ease, fill: 'backwards' }));
  };
  const finish = () => motions.forEach(motion => motion.cancel());
  if (preference.matches) return;
  // An editorial unmask, followed by the working paper settling onto the page.
  enter(heading, [
    { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(14px)', opacity: .5 },
    { clipPath: 'inset(-15% -3% -20% -3%)', transform: 'none', opacity: 1 }
  ], 640);
  const intro = heading.closest('.pgtop, .hubtop, .topbar') || heading.parentElement;
  enter(intro.querySelector('.sub, .hero-subtitle'), [
    { opacity: .25, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }
  ], 420, 100);
  enter(intro.querySelector('.hero-actions, .hero-cta-group, .finder'), [
    { opacity: .4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }
  ], 400, 160);
  const surface = document.querySelector(template
    ? '.tpl-grid'
    : '.toolcard, .workspace-grid');
  enter(surface, [
    { opacity: .35, transform: template ? 'translateY(22px) rotate(.35deg)' : 'translateY(16px) scale(.99)' },
    { opacity: 1, transform: 'none' }
  ], 600, 140);
  // Focusing, typing, scrolling, or leaving always takes priority over the entrance.
  ['pointerdown', 'keydown', 'focusin', 'wheel', 'touchstart', 'pagehide'].forEach(type =>
    window.addEventListener(type, finish, { once: true, passive: true }));
  preference.addEventListener('change', finish, { once: true });
})();

// Set the document on the page once; its supporting boxes follow quietly.
(() => {
  if (!document.body.classList.contains('template-page') || !('IntersectionObserver' in window)) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !Element.prototype.animate) return;
  const running = new Set();
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.forEach((entry, index) => {
      observer.unobserve(entry.target);
      if (preference.matches || document.documentElement.dataset.input === 'keyboard') return;
      const paper = entry.target.classList.contains('sheetdoc');
      const motion = entry.target.animate([
        { opacity: .65, transform: paper ? 'translateY(8px)' : 'translateY(6px)' },
        { opacity: 1, transform: 'none' }
      ], {
        duration: paper ? 360 : 280,
        delay: Math.min(index, 3) * 30,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'backwards'
      });
      running.add(motion);
      motion.onfinish = () => running.delete(motion);
    });
  }, { threshold: 0, rootMargin: '0px 0px -2% 0px' });
  document.querySelectorAll('.sheetdoc, main .cols2 > aside > *').forEach(element => observer.observe(element));
  const finish = () => {
    observer.disconnect();
    running.forEach(motion => motion.cancel());
    running.clear();
  };
  // Reading and controls always take priority over the short entrance.
  document.addEventListener('keydown', finish, { once: true });
  document.addEventListener('focusin', finish, { once: true });
  document.addEventListener('pointerdown', finish, { once: true });
  preference.addEventListener('change', finish, { once: true });
  window.addEventListener('pagehide', finish, { once: true });
  window.addEventListener('beforeprint', finish, { once: true });
})();

// Enhance the Tools link into a disclosure; the original link works without scripts.
(() => {
 const nav=document.querySelector('header.top nav');
 const link=nav?.querySelector('a[href="/tools/"]');
 if(!link)return;
 const groups=[['For hiring teams',[
 ['/write/','Job description generator'],['/job-description-bias-checker/','Bias checker'],['/pay-transparency-checker/','Pay transparency checker'],['/interview-kit/','Interview questions'],['/linkedin-post-writer/','LinkedIn post writer']]],
 ['For job seekers',[
 ['/resume-builder/','Resume builder'],['/resume-job-match/','Resume match'],['/headline-about-writer/','LinkedIn profile writer'],['/linkedin-post-writer/','LinkedIn post writer']]]];
 const wrapper=document.createElement('div');wrapper.className='tools-disclosure';
 const button=document.createElement('button');button.type='button';button.className='tools-toggle';
 button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','toolsPanel');
 button.innerHTML='Tools <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
 if(link.hasAttribute('aria-current'))button.setAttribute('aria-current','page');
 const panel=document.createElement('div');panel.id='toolsPanel';panel.className='tools-panel';panel.hidden=true;
 const descriptions={
 '/write/':'Turn role notes into a job post',
 '/job-description-bias-checker/':'Spot wording that excludes applicants',
 '/pay-transparency-checker/':'Review salary and pay information',
 '/interview-kit/':'Prepare questions and a scoring sheet',
 '/linkedin-post-writer/':'Shape your notes into a LinkedIn post',
 '/resume-builder/':'Build, preview, and export your resume',
 '/resume-job-match/':'Find matching and missing skills',
 '/headline-about-writer/':'Write your headline and About section'
 };
 const groupIcons=['<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18M10 12v3h4v-3"/>','<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'];
 const arrow='<svg class="tools-link-arrow" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>';
 panel.innerHTML='<div class="tools-menu-groups">'+groups.map(([title,items],index)=>'<section class="tools-menu-group" aria-labelledby="tools-group-'+index+'"><div class="tools-group-header"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+groupIcons[index]+'</svg><h2 class="tools-menu-heading" id="tools-group-'+index+'">'+title+'</h2><span class="tools-count">'+items.length+'</span></div><div class="tools-group-links">'+items.map(([url,name])=>'<a href="'+url+'"><span><strong>'+name+'</strong><small>'+descriptions[url]+'</small></span>'+arrow+'</a>').join('')+'</div></section>').join('')+'</div><a class="tools-all" href="/tools/"><span>Browse all tools</span>'+arrow+'</a>';
 let panelMotion;
 const setOpen=(open,animate=true)=>{
  panelMotion?.cancel();
  button.setAttribute('aria-expanded',String(open));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!animate||reduce||!panel.animate){panel.hidden=!open;panel.inert=!open;return;}
  const current=panel.hidden?{opacity:'0',transform:'translateY(-6px) scale(.98)'}:{opacity:getComputedStyle(panel).opacity,transform:getComputedStyle(panel).transform};
  panel.hidden=false;panel.inert=!open;
  panelMotion=panel.animate([current,{opacity:open?'1':'0',transform:open?'translateY(0) scale(1)':'translateY(-6px) scale(.98)'}],{duration:open?180:125,easing:'cubic-bezier(0.23, 1, 0.32, 1)',fill:'both'});
  panelMotion.onfinish=()=>{panel.hidden=!open;panelMotion.cancel();};
 };
 button.addEventListener('click',e=>setOpen(button.getAttribute('aria-expanded')!=='true',e.detail!==0));
 document.addEventListener('click',e=>{if(!wrapper.contains(e.target))setOpen(false);});
 wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();setOpen(false,false);button.focus();}});
 wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))setOpen(false);});
 document.querySelector('header.top .menu')?.addEventListener('click',()=>setOpen(false));
 wrapper.append(button,panel);link.replaceWith(wrapper);
})();
const siteSignIn = document.querySelector("header.top a.signin");
const siteAuthTokenKey = "linkedinJobGeneratorAccessToken";
const siteAccount = document.createElement("div");
siteAccount.className = "signin site-account";
const siteAccountName = document.createElement("span");
const siteSignOut = document.createElement("button");
siteSignOut.type = "button";
siteSignOut.textContent = "Sign out";
siteAccount.append(siteAccountName, siteSignOut);

function renderSiteAccount(user) {
  if (!siteSignIn) return;
  if (user) {
    siteAccountName.textContent = user.username || user.email?.split("@")[0] || "Account";
    siteSignIn.replaceWith(siteAccount);
  } else {
    siteAccount.replaceWith(siteSignIn);
  }
}

async function loadSiteAccount() {
  if (!siteSignIn) return;
  const token = localStorage.getItem(siteAuthTokenKey);
  if (!token) {
    renderSiteAccount(null);
    return;
  }
  try {
    const apiBase = typeof API_BASE_URL === "string" ? API_BASE_URL : "";
    const response = await fetch(`${apiBase}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const session = response.ok ? await response.json() : null;
    if (localStorage.getItem(siteAuthTokenKey) !== token) return;
    renderSiteAccount(session?.user);
  } catch {
    // Keep the current header if the server is temporarily unreachable.
  }
}

siteSignOut.addEventListener("click", () => {
  localStorage.removeItem(siteAuthTokenKey);
  renderSiteAccount(null);
  siteSignIn.focus();
});
window.addEventListener("storage", (event) => {
  if (event.key === siteAuthTokenKey || event.key === null) loadSiteAccount();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) loadSiteAccount();
});
loadSiteAccount();

// Keep the current page visible while the writer handles account access.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="/write/?signin=1"]');
  if (!link || siteAccount.isConnected || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      typeof window.HTMLDialogElement?.prototype.showModal !== "function") return;

  event.preventDefault();
  const dialog = document.createElement("dialog");
  dialog.className = "site-auth-dialog";
  dialog.setAttribute("aria-label", "Sign in");

  const frame = document.createElement("iframe");
  frame.title = "Account form";
  frame.src = "/write/?signin=1&dialog=1";

  let observer;
  function receiveResult(event) {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data === "account-dialog:close") dialog.close();
    if (event.data === "account-dialog:success") {
      dialog.close();
      loadSiteAccount().then(() => {
        if (link === siteSignIn && siteAccount.isConnected) siteSignOut.focus();
      });
    }
  }
  frame.addEventListener("load", () => {
    observer?.disconnect();
    const form = frame.contentDocument?.querySelector("#authModal .modal-content");
    if (!form) return;
    observer = new ResizeObserver(() => {
      frame.style.height = `${Math.ceil(form.getBoundingClientRect().height)}px`;
    });
    observer.observe(form);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    observer?.disconnect();
    window.removeEventListener("message", receiveResult);
    dialog.remove();
    link.focus();
  }, { once: true });

  window.addEventListener("message", receiveResult);
  dialog.append(frame);
  document.body.append(dialog);
  dialog.showModal();
});

// Box perches use the existing space. Wrapped copy can occupy it at some widths.
(() => {
  const bear = document.querySelector(".bear-seat > .perched-bear");
  if (!bear) return;

  const range = document.createRange();
  let frame;
  function checkClearance() {
    const bounds = bear.getBoundingClientRect();
    const overlaps = rect => rect.left < bounds.right - 3 &&
      rect.right > bounds.left + 3 && rect.top < bounds.bottom - 2 &&
      rect.bottom > bounds.top + 2;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let hasRoom = bounds.width > 0 && bounds.height > 0;
    while (hasRoom && walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.textContent.trim() ||
          parent.closest("script, style, .sr, [aria-hidden=true]") ||
          !overlaps(parent.getBoundingClientRect())) continue;
      range.selectNodeContents(node);
      hasRoom = !Array.from(range.getClientRects()).some(overlaps);
    }
    bear.toggleAttribute("data-clearance", hasRoom);
  }

  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(checkClearance);
  };
  document.fonts.ready.then(schedule);
  window.addEventListener("resize", schedule);
})();

// Shared SSE reader, partial-JSON parser, and progressive DOM queue for all tools.
window.readSSE = async function readSSE(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const dispatchBlock = (block) => {
    const trimmed = block.trim();
    if (!trimmed) return;
    const dataLines = [];
    for (const line of trimmed.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (!dataLines.length) return;
    let payload;
    try {
      payload = JSON.parse(dataLines.join("\n"));
    } catch {
      return;
    }
    onEvent(payload);
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = blocks.pop();
    for (const block of blocks) dispatchBlock(block);
  }
  buffer += decoder.decode();
  if (buffer.trim()) dispatchBlock(buffer);
};

window.parsePartialJson = function parsePartialJson(raw) {
  if (typeof raw !== "string") return null;
  let text = raw.trimStart();
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\s*/i, "");
  }
  const start = text.indexOf("{");
  if (start === -1) return null;
  text = text.slice(start);

  const tryParse = (candidate) => {
    try {
      return JSON.parse(candidate);
    } catch {
      return null;
    }
  };

  const direct = tryParse(text);
  if (direct !== null) return direct;

  // Walk characters to track string state and open containers.
  const stack = [];
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
    } else if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      stack.push("}");
    } else if (ch === "[") {
      stack.push("]");
    } else if ((ch === "}" || ch === "]") && stack.length && stack[stack.length - 1] === ch) {
      stack.pop();
    }
  }

  let repaired = text;
  if (inString) {
    if (escaped) repaired = repaired.slice(0, -1);
    repaired += '"';
  }

  // Strip trailing incomplete object key/colon or trailing comma so closing brackets parse.
  repaired = repaired.trimEnd();
  if (stack[stack.length - 1] === "}") {
    repaired = repaired.replace(/,\s*"[^"]*"\s*:\s*$/, "");
    repaired = repaired.replace(/\{\s*"[^"]*"\s*:\s*$/, "{");
    repaired = repaired.replace(/,\s*"[^"]*"\s*$/, "");
    repaired = repaired.replace(/\{\s*"[^"]*"\s*$/, "{");
    repaired = repaired.replace(/:\s*$/, ": null");
  }
  repaired = repaired.replace(/,\s*$/, "");

  const closing = stack.slice().reverse().join("");
  const parsed = tryParse(repaired + closing);
  if (parsed !== null) return parsed;

  // Fallback: if a dangling key without colon was inside an object, drop it and retry.
  const fallback = repaired.replace(/,\s*[^,:{}\[\]]+$/, "") + closing;
  return tryParse(fallback);
};

window.createStreamQueue = function createStreamQueue(onItem, delayMs = 75) {
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = [];
  let timer = null;
  let cancelled = false;

  const drainNext = () => {
    timer = null;
    if (cancelled || !items.length) return;
    onItem(items.shift());
    if (items.length && !cancelled) {
      timer = setTimeout(drainNext, delayMs);
    }
  };

  return {
    push(item) {
      if (cancelled) return;
      if (reduced || delayMs <= 0) {
        onItem(item);
        return;
      }
      items.push(item);
      if (timer === null) {
        drainNext();
      }
    },
    flush() {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      while (!cancelled && items.length) {
        onItem(items.shift());
      }
    },
    cancel() {
      cancelled = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      items.length = 0;
    },
  };
};
