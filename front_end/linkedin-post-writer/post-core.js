// Post logic for the writer page. No DOM access, so Node can test it.
(function () {
  const MAX_CHARS = 3000;
  const MAX_HASHTAGS = 5;
  const MAX_PARAGRAPH = 300;
  const MAX_HOOK = 140;
  // Approximate: the feed's real cut-off varies with device and font.
  const FOLD = { desktop: { chars: 210, lines: 3 }, mobile: { chars: 140, lines: 3 } };

  // First code points of the Unicode "mathematical sans-serif" alphabets.
  const STYLES = {
    bold: { A: 0x1d5d4, a: 0x1d5ee, 0: 0x1d7ec },
    italic: { A: 0x1d608, a: 0x1d622 },
  };
  const SIZES = { A: 26, a: 26, 0: 10 };

  function fold(text, device) {
    const { chars, lines } = FOLD[device];
    let visible = text.split("\n").slice(0, lines).join("\n");
    if (visible.length > chars) {
      const slice = visible.slice(0, chars + 1);
      const space = Math.max(slice.lastIndexOf(" "), slice.lastIndexOf("\n"));
      visible = visible.slice(0, space > chars / 2 ? space : chars).replace(/[\ud800-\udbff]$/, "");
    }
    visible = visible.trimEnd();
    return { visible, cut: visible.length < text.trimEnd().length };
  }

  function plainChar(char) {
    const code = char.codePointAt(0);
    for (const [style, ranges] of Object.entries(STYLES)) {
      for (const [first, start] of Object.entries(ranges)) {
        if (code >= start && code < start + SIZES[first]) {
          return { style, char: String.fromCharCode(first.charCodeAt(0) + code - start) };
        }
      }
    }
    return { style: null, char };
  }

  function styledChar(char, style) {
    for (const [first, start] of Object.entries(STYLES[style])) {
      const offset = char.charCodeAt(0) - first.charCodeAt(0);
      if (char.length === 1 && offset >= 0 && offset < SIZES[first]) return String.fromCodePoint(start + offset);
    }
    return char;
  }

  // Styles the text, or returns it to plain letters if it already has the style.
  function toggleStyle(text, style) {
    const parts = Array.from(text, plainChar);
    const alreadyStyled = parts.some((p) => p.style === style);
    return parts.map((p) => (alreadyStyled ? p.char : styledChar(p.char, style))).join("");
  }

  const hashtags = (text) => Array.from(text.matchAll(/(?<=^|\s)#[\p{L}\p{N}_]+/gu), (m) => m[0]);

  function checks(text) {
    const found = [];
    const add = (code, message) => found.push({ code, message });
    const firstLine = text.trim().split("\n")[0];
    if (text.length > MAX_CHARS) add("too_long", `Over the ${MAX_CHARS} character limit by ${text.length - MAX_CHARS}.`);
    if (firstLine.length > MAX_HOOK) add("long_hook", "The first line is long and will be cut in the feed. Lead with a shorter sentence.");
    if (text.split(/\n\s*\n/).some((p) => p.length > MAX_PARAGRAPH)) add("long_paragraph", "A paragraph is a wall of text on a phone. Break it up.");
    if (hashtags(text).length > MAX_HASHTAGS) add("hashtags", `More than ${MAX_HASHTAGS} hashtags. A few specific ones read better.`);
    if (Array.from(text).some((c) => plainChar(c).style)) add("styled_text", "Bold and italic letters are special symbols. Screen readers may skip or spell them out, and search may not find them.");
    return found;
  }

  const api = { MAX_CHARS, fold, toggleStyle, hashtags, checks };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.PostCore = api;
})();
