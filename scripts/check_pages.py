"""Check sitemap pages on the local server. Uses global Python Playwright.

Run: python scripts/check_pages.py [--base http://127.0.0.1:8000]
Reports are JSON; screenshots are saved under output/screens.
"""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
AUDIT = r"""() => {
  const findings = [];
  const seen = new Set();
  const label = el => (el.id ? '#'+el.id : el.tagName.toLowerCase()+'.'+[...el.classList].join('.'));
  function report(kind, el, detail) {
    const key = kind+label(el)+detail;
    if (!seen.has(key)) { seen.add(key); findings.push({kind,element:label(el),text:el.textContent.trim().slice(0,80),detail}); }
  }
  function visible(el) {
    if (!(el instanceof HTMLElement) || el.closest('[hidden], [aria-hidden="true"], .sr, .sr-only, .post-hidden-label, script, style, template, option')) return false;
    if (!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) return false;
    const r=el.getBoundingClientRect();
    return r.width>1 && r.height>1;
  }
  const rgb = str => (str.match(/[\d.]+/g)||[]).map(Number);
  const over = (fg,bg) => { const a=fg[3]??1;return [0,1,2].map(i=>fg[i]*a+bg[i]*(1-a)); };
  function background(el) {
    const layers=[];
    for(let node=el;node;node=node.parentElement) layers.push(rgb(getComputedStyle(node).backgroundColor));
    return layers.reverse().reduce((bg,fg)=>over(fg,bg),[255,255,255]);
  }
  const lum = color => color.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  if(document.documentElement.scrollWidth>innerWidth+1) report('overflow',document.documentElement,`${document.documentElement.scrollWidth}px at ${innerWidth}px`);
  for(const el of document.querySelectorAll('body *')) {
    if(!visible(el)) continue;
    const css=getComputedStyle(el);
    const direct=[...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
    if(direct) {
      const size=parseFloat(css.fontSize);
      if(size<12) report('small-text',el,`${size}px`);
      const color=rgb(css.color);
      // Transparent ink uses a text-clipped gradient (the glass J).
      if((color[3]??1)>0 && !el.matches(':disabled')) {
        const bg=background(el), fg=over(color,bg), a=lum(fg), b=lum(bg);
        const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
        if(ratio<4.5-.01) report('contrast',el,`${ratio.toFixed(2)}:1 (${css.color})`);
      }
    }
    if(el.matches('a,button,summary,[role="button"]') && !el.matches(':disabled')) {
      // Inline links in running prose use the line itself as their target.
      const inline=el.matches('a') && el.closest('p,li,td,dd') && !el.closest('nav,.filters,.cchips');
      const r=el.getBoundingClientRect();
      if(!inline && r.height<43.9) report('small-target',el,`${r.height.toFixed(1)}px`);
    }
  }
  for(const el of document.querySelectorAll('.rv,.up1')) {
    if(el.closest('[hidden]')) continue;
    if(el.getClientRects().length && getComputedStyle(el).opacity==='0') report('hidden',el,'opacity 0 after scrolling');
  }
  // Benchmark labels are normal reading content. Player drawings keep their
  // approved typography and are deliberately outside this separate SVG check.
  for(const el of document.querySelectorAll('#chartHost svg text')) {
    if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) || !el.getClientRects().length) continue;
    const css=getComputedStyle(el), matrix=el.getScreenCTM();
    const size=parseFloat(css.fontSize)*Math.hypot(matrix.a,matrix.b);
    if(size<11.99) report('small-text',el,`${size.toFixed(2)}px rendered`);
    const bg=background(el),fg=over(rgb(css.fill),bg),a=lum(fg),b=lum(bg);
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if(ratio<4.5-.01) report('contrast',el,`${ratio.toFixed(2)}:1 (${css.fill})`);
  }
  return findings;
}"""


def paths():
    tree = ET.parse(ROOT / 'front_end/sitemap.xml')
    return [urlsplit(node.text).path for node in tree.findall('.//{*}loc')]


def check(base, widths, only=None):
    out = ROOT / 'output/screens'
    out.mkdir(parents=True, exist_ok=True)
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width in widths:
            context = browser.new_context(viewport={'width':width,'height':900}, reduced_motion='reduce')
            for path in only or paths():
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.on('console', lambda message: errors.append(message.text) if message.type=='error' else None)
                response = page.goto(base.rstrip('/') + path, wait_until='networkidle', timeout=60000)
                if response.status >= 400:
                    errors.append(f'HTTP {response.status}')
                # Scroll with overlap so tall sections and lazy-loaded players are reached.
                y = 0
                while y < page.evaluate('document.documentElement.scrollHeight'):
                    page.evaluate('(y)=>scrollTo(0,y)', y)
                    page.wait_for_timeout(60)
                    y += 700
                page.wait_for_timeout(300)
                findings = page.evaluate(AUDIT)
                findings.extend({'kind':'console','detail':error} for error in sorted(set(errors)))
                page.evaluate('scrollTo(0,0)')
                name = (path.strip('/').replace('/','-') or 'home') + f'-{width}'
                page.screenshot(path=str(out / (name+'.png')), full_page=True)
                results.append({'path':path,'width':width,'findings':findings})
                print(f'{width} {path}: {len(findings)} findings', flush=True)
                page.close()
            context.close()
        browser.close()
    (out/'report.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
    return results


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base',default='http://127.0.0.1:8000')
    parser.add_argument('--widths',type=int,nargs='+',default=[375,768,1280])
    parser.add_argument('--paths',nargs='+',help='Limit a follow-up check to these local paths')
    args=parser.parse_args()
    result=check(args.base,args.widths,args.paths)
    count=sum(len(row['findings']) for row in result)
    print(f'{len(result)} page/width checks, {count} findings. See output/screens/report.json.')
    raise SystemExit(1 if count else 0)
