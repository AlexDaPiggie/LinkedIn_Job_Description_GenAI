const {read} = require('./helpers.js');
const {info} = require('./pageinfo.js');
function visibleCopy(html) {
  return html.replace(/<script\b[\s\S]*?<\/script>/g,'').replace(/<style\b[\s\S]*?<\/style>/g,'')
    .replace(/<span class="(?:J|gradient-letter)">J<\/span>/g,'J')
    .replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&rarr;|→/g,'').replace(/&(?:nbsp|rsaquo);/g,' ')
    .replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
    .replace(/\s+/g,' ').trim();
}
function content(html) {
  const start=html.includes('class="pgtop') ? html.search(/<header class="pgtop/) : html.indexOf('<div class="template-page"');
  let part=html.slice(start).split('<footer')[0].replace(/<aside\b[\s\S]*?<\/aside>/g,'');
  part=part.replace(/<(?:div|nav)[^>]*class="(?:breadcrumbs|crumbs)"[^>]*>[\s\S]*?<\/(?:div|nav)>/,'');
  return visibleCopy(part);
}
function snapshot(page){const h=read(page),i=info(page);return {page,title:i.title,canonical:i.canonical,jsonld:[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1])),text:content(h)};}
module.exports={snapshot,content};
