const { info } = require("./pageinfo.js");
const out = process.argv.slice(2).map((dir) => {
  const i = info(`front_end/${dir}/index.html`);
  return { dir, ids: i.ids, title: i.title, canonical: i.canonical, jsonld: i.jsonld, headings: i.headings, scripts: i.scripts, styled: i.styled };
});
console.log(JSON.stringify(out, null, 1).replace(/\n\s{3,}/g, " "));
