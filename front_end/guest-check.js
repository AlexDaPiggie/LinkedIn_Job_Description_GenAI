// Bot check for guests on the free AI tools, only when the server turns it on.
// Returns the request headers to send. `box` is where the widget appears.
async function guestCheckHeaders(box) {
  const config = await fetch("/config").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const siteKey = config && config.turnstile_site_key;
  if (!siteKey) return {};
  if (!window.turnstile) {
    await new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = script.onerror = resolve;
      document.head.append(script);
    });
  }
  if (!window.turnstile) return {};
  box.replaceChildren();
  const token = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 20000);
    const done = (value) => { clearTimeout(timer); resolve(value); };
    window.turnstile.render(box, {
      sitekey: siteKey, appearance: "interaction-only",
      callback: done, "error-callback": () => done(null),
    });
  });
  return token ? { "X-Turnstile-Token": token } : {};
}
