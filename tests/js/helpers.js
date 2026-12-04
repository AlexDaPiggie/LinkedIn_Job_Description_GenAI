const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..");

// A file under the repo root, with Unix line ends.
const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), "utf8").replace(/\r\n/g, "\n");

const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

// Outer HTML of the first <tag> carrying the class, nested tags of the same name included.
function block(html, tag, className) {
  const open = new RegExp(`<${tag}\\b[^>]*class="(?:[^"]* )?${className}(?: [^"]*)?"[^>]*>`).exec(html);
  if (!open) throw new Error(`no <${tag} class="${className}">`);
  const tags = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  tags.lastIndex = open.index;
  let depth = 0;
  for (let m = tags.exec(html); m; m = tags.exec(html)) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return html.slice(open.index, tags.lastIndex);
  }
  throw new Error(`<${tag} class="${className}"> is not closed`);
}

module.exports = { ROOT, read, ids, block };
