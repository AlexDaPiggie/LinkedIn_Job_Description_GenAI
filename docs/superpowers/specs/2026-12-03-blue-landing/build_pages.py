"""Builds the inner-page mock-ups from the real pages in front_end/.

Mock-up only. Run from anywhere: python build_pages.py
Needs landing.html beside it (header, footer and base styles are taken from it).
"""
import re
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
FRONT = HERE.parents[3] / "front_end"
SRC = HERE / "_src"
SRC.mkdir(exist_ok=True)
(HERE / ".gitignore").write_text("_src/\n", encoding="utf-8")


def read(path):
    return Path(path).read_text(encoding="utf-8").replace("\r\n", "\n")


def write(path, text):
    Path(path).write_text(text, encoding="utf-8", newline="\n")


landing = read(HERE / "landing.html")
BASE_CSS = landing[landing.index("<style>") + 7 : landing.index("</style>")]
SPRITE = landing[landing.index("<svg width=\"0\"") : landing.index("</svg>", landing.index("<svg width=\"0\"")) + 6]
HEADER = landing[landing.index('<header class="top"') : landing.index("</header>", landing.index('<header class="top"')) + 9]
FOOTER = landing[landing.index("<footer>") : landing.index("</footer>") + 9]
LOGO = HEADER[HEADER.index('<a class="logo"') : HEADER.index("</a>", HEADER.index('<a class="logo"')) + 4]

ROUTES = {
    "/": "landing.html",
    "/#generator": "landing.html",
    "/#authors": "landing.html#authors",
    "/tools/": "p-tools.html",
    "/job-description-bias-checker/": "p-tool.html",
    "/eval.html": "p-eval.html",
    "/architecture.html": "p-how.html",
    "/templates/": "p-templates.html",
    "/templates/data-analyst/": "p-template.html",
}
BY_LABEL = {
    "Generator": "landing.html", "All tools": "p-tools.html", "Tools": "p-tools.html", "Bias checker": "p-tool.html",
    "Templates": "p-templates.html", "All templates": "p-templates.html", "Data Analyst": "p-template.html",
    "Model evaluation": "p-eval.html", "How it works": "p-how.html", "Pricing": "landing.html#price",
    "Questions": "landing.html#faq", "Authors": "landing.html#authors", "ChatGPT comparison": "landing.html#proof",
}


def route(html):
    return re.sub(r'href="(/[^"]*)"', lambda m: f'href="{ROUTES.get(m.group(1), "#")}"', html)


def footer():
    f = re.sub(r'<a href="#">([^<]+)</a>', lambda m: f'<a href="{BY_LABEL.get(m.group(1), "#")}">{m.group(1)}</a>', FOOTER)
    return f.replace('href="#authors"', 'href="landing.html#authors"').replace('href="#top"', 'href="#hd"')


def header(active):
    items = [("p-tools.html", "Tools"), ("p-templates.html", "Templates"), ("landing.html#price", "Pricing"),
             ("p-how.html", "How it works"), ("p-eval.html", "Evaluation")]
    nav = "".join(f'<a href="{u}"{" class=\"on\" aria-current=\"page\"" if t == active else ""}>{t}</a>' for u, t in items)
    logo = LOGO.replace('href="#top"', 'href="landing.html"')
    return (f'<header class="top" id="hd"><div class="wrap">{logo}<nav aria-label="Main">{nav}</nav>'
            '<a class="signin" href="#">Sign in</a><a class="btn btn-main" href="landing.html">Write a job post <span class="arr">→</span></a></div></header>')


def ck(size=12):
    return f'<svg width="{size}" height="{size}"><use href="#ck"/></svg>'


def crumbs(*parts):
    out = ['<a href="landing.html">Home</a>']
    out += [f'<a href="{u}">{t}</a>' if u else f"<span>{t}</span>" for t, u in parts]
    return '<nav class="crumbs" aria-label="Breadcrumb">' + "<i>/</i>".join(out) + "</nav>"


def ring(value, colour="var(--green)", size=86):
    off = 264 - 264 * value / 100
    return (f'<div class="ring" style="--s:{size}px;--c:{colour}"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="42"/>'
            f'<circle class="v" cx="50" cy="50" r="42" style="stroke-dashoffset:{off:.1f}"/></svg><b>{value}</b></div>')


def page(name, title, active, body, script="", head_extra="", cls=""):
    html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mock-up - {title}</title>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Instrument+Serif:ital@1&family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Manrope:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
<script>document.documentElement.classList.add('js')</script>
<style>{BASE_CSS}</style>{head_extra}<link rel="stylesheet" href="inner.css">
</head><body class="inner {cls}">
{SPRITE}
{header(active)}
{body}
{footer()}
<script>
const hd=document.getElementById('hd');const stick=()=>hd.classList.toggle('stuck',scrollY>8);addEventListener('scroll',stick,{{passive:true}});stick();
const io=new IntersectionObserver(es=>es.forEach(e=>{{if(e.isIntersecting){{e.target.classList.add('seen');io.unobserve(e.target)}}}}),{{threshold:.08}});
document.querySelectorAll('.rv').forEach(n=>io.observe(n));
document.querySelectorAll('.cchips button').forEach(b=>b.onclick=()=>{{const i=document.getElementById('ctaRole');i.value=b.textContent;i.focus()}});
</script>
{script}
</body></html>
"""
    write(HERE / name, html)


def main_of(source):
    s = read(FRONT / source)
    return s[s.index("<main") : s.index("</main>")]


def scripts_of(source):
    return [s for s in re.findall(r"<script>(.*?)</script>", read(FRONT / source)[read(FRONT / source).index("<body") :], re.S)]


def between(html, start, end):
    i = html.index(start)
    return html[i : html.index(end, i)]


# ---------- player files, recoloured to the new blue ----------
RECOLOUR = {"#0a66c2": "#1f4a78", "#0A66C2": "#1f4a78", "#073f7a": "#183b61", "#eaf3ff": "#e9f0f8"}
for name in ("explainer.css", "explainer-engine.js", "explainer.js", "eval-explainer.js"):
    text = read(FRONT / name)
    for old, new in RECOLOUR.items():
        text = text.replace(old, new)
    write(SRC / name, text)
summary = SRC / "eval-summary.json"
if not summary.exists():
    with urllib.request.urlopen(urllib.request.Request("https://www.linkedingenai.com/api/eval-summary", headers={"User-Agent": "mockup"}), timeout=30) as r:
        summary.write_bytes(r.read())
PLAYER_HEAD = '<link rel="stylesheet" href="_src/explainer.css">'

# ---------- 1. tools hub ----------
def card(group, href, name, text, badge, art, size=""):
    return (f'<a class="tcard{" " + size if size else ""} up1" data-g="{group}" href="{href}"><div class="art" aria-hidden="true">{art}</div>'
            f'<h3>{name}</h3><p>{text}</p><div class="tfoot"><span class="link">Open <span class="arr">→</span></span><span class="badge">{badge}</span></div></a>')


lines = lambda *w: "".join(f'<i class="skel" style="width:{x}%"></i>' for x in w)
chip = lambda t, c="": f'<span class="chipo {c}">{ck(11) if c == "have" else ""}{t}</span>'

hiring = [
    card("hire", "landing.html", "Job description generator", "Turn short role notes into a full, checked job description.", "AI, free to write",
         f'<div class="paper">{lines(46, 92, 84, 70)}<i class="skel hi" style="width:58%"></i>{lines(88, 63)}</div><div class="score">{ring(96, size=84)}<span class="tag g">Ready to post</span></div>', "big"),
    card("hire", "p-tool.html", "Bias checker", "Find gender-coded, age-coded and exclusionary wording.", "No AI",
         '<div class="swap"><s>rockstar</s><b>skilled</b></div><div class="swap"><s>digital native</s><b>comfortable with SQL</b></div>'),
    card("hire", "#", "Pay transparency checker", "Check a job ad against salary range rules where you hire.", "No AI",
         f'<div class="range"><span>$110k</span><i><b></b></i><span>$130k</span></div><div class="kw">{chip("Range found", "have")}{chip("Currency", "have")}</div>'),
    card("hire", "#", "Interview kit", "Turn a job description into questions and a printable scoring sheet.", "AI",
         '<div class="sheet">' + "".join(f'<p><i class="skel" style="width:{w}%"></i><span>{"<b></b>" * n}{"<u></u>" * (4 - n)}</span></p>' for w, n in ((52, 3), (44, 4), (58, 2))) + "</div>"),
    card("hire", "p-templates.html", "Templates", "Copy-ready job descriptions for nine common roles.", "Free",
         '<div class="stack"><span>Product Manager</span><span>Data Scientist</span><span>Data Analyst</span></div>'),
    card("hire", "#", "How to write a job description", "A step-by-step guide with a checklist and a full example.", "Guide",
         "".join(f'<p class="todo">{ck(12)}<i class="skel" style="width:{w}%"></i></p>' for w in (70, 54, 62)), "full"),
]
seekers = [
    card("seek", "#", "Resume builder", "Write your resume with a live preview and download PDF or Word.", "No AI",
         f'<div class="paper tall"><b>Jordan Lee</b>{lines(40, 90, 76, 84)}</div><div class="files"><span class="tag">PDF</span><span class="tag">Word</span></div>'),
    card("seek", "#", "Headline and About writer", "Three headlines and an About section from your resume.", "AI",
         '<p class="head on">Data Analyst | SQL, Tableau</p><p class="head">Analyst who turns sales data into decisions</p><p class="head">Reporting and dashboards</p>'),
    card("seek", "#", "Resume job match", "Compare your resume with a job ad and see what is missing.", "No AI",
         f'<div class="verdict">{ring(69, "var(--abar)", 70)}<div class="kw">{chip("SQL", "have")}{chip("Excel", "have")}{chip("Power BI", "miss")}</div></div>'),
]
posting = [
    card("post", "#", "LinkedIn post writer", "Draft from rough notes, preview the feed cut-off and copy.", "AI optional",
         f'<div class="paper">{lines(88, 94, 72)}<em class="cut">...see more</em>{lines(80, 46)}</div>', "full"),
]


def group(key, title, count, note, cards):
    return (f'<section class="tgroup rv" data-g="{key}"><div class="ghead up1"><h2>{title} <em>{count}</em></h2><p>{note}</p></div>'
            f'<div class="tgrid">{"".join(cards)}</div></section>')


STEPS = [("Describe the role", "Answer a few questions or upload an old post.", "landing.html", "Write a draft"),
         ("Fix the wording", "Swap hype and coded words before anyone reads them.", "p-tool.html", "Bias checker"),
         ("Check the pay line", "See what the rules ask for where you hire.", "#", "Pay checker"),
         ("Publish", "Copy it into LinkedIn or download Word.", "p-templates.html", "Templates"),
         ("Interview", "Questions and a scoring sheet from the same post.", "#", "Interview kit")]
path = "".join(f'<li class="up1" style="--d:{.1 + i * .08:.2f}s"><i>{i + 1}</i><h3>{t}</h3><p>{d}</p><a class="link" href="{u}">{a} <span class="arr">→</span></a></li>'
               for i, (t, d, u, a) in enumerate(STEPS))

tools_body = f"""<div class="pgtop gridbg wide"><div class="wrap">{crumbs(("Tools", None))}
<h1>Free hiring tools, <em>one job each.</em></h1>
<p class="sub">Every tool here works without an account. For hiring teams, job seekers and anyone posting.</p>
<div class="finder"><label class="search"><span class="sr">Search tools</span><input id="q" type="search" placeholder="Search tools: resume, bias, pay"></label>
<div class="filters" role="group" aria-label="Filter"><button class="on" data-f="all">All</button><button data-f="hire">Hiring teams</button><button data-f="seek">Job seekers</button><button data-f="post">Posting</button></div></div>
<p class="count" id="count" aria-live="polite">10 tools, all free to start</p></div></div>
<main class="wrap hubmain">
{group("hire", "For hiring teams", 6, "Write the post, check it, then run the interview.", hiring)}
{group("seek", "For job seekers", 3, "Build the resume and aim it at one job.", seekers)}
{group("post", "For anyone posting", 1, "Say it well before the feed cuts it off.", posting)}
<p class="none" id="none" hidden>No tool matches that. Try "resume" or "pay".</p>
<section class="route rv"><h2 class="up1">From a blank page to an interview</h2><p class="sub up1">The tools cover one job each. In this order they cover the whole hire.</p><ol>{path}</ol></section>
</main>"""
tools_js = """<script>
const q=document.getElementById('q'),bs=[...document.querySelectorAll('.filters button')];let f='all';
function apply(){const t=q.value.trim().toLowerCase();let n=0;document.querySelectorAll('.tcard').forEach(c=>{const on=(f==='all'||c.dataset.g===f)&&c.textContent.toLowerCase().includes(t);c.hidden=!on;n+=on});
document.querySelectorAll('.tgroup').forEach(g=>{g.hidden=!g.querySelector('.tcard:not([hidden])')});document.getElementById('none').hidden=n>0;document.getElementById('count').textContent=n+(n===1?' tool':' tools')+(t||f!=='all'?' shown':', all free to start')}
q.oninput=apply;bs.forEach(b=>b.onclick=()=>{f=b.dataset.f;bs.forEach(x=>x.classList.toggle('on',x===b));apply()});
</script>"""
page("p-tools.html", "Tools", "Tools", tools_body, tools_js)

# ---------- 2. a tool page: the working bias checker ----------
bias = read(FRONT / "job-description-bias-checker/index.html")
checker = between(bias, '<section class="lp-checker"', "<section class=\"lp-section\">")
checks = re.findall(r"<li><strong>(.*?)\.</strong>\s*(.*?)</li>", between(bias, '<ul class="lp-checks">', "</ul>"), re.S)
prose = between(bias, '<div class="lp-prose">', "</div>") + "</div>"
table = between(bias, '<div class="lp-table-wrap">', "</section>")
faqs = re.findall(r'<h3 class="faq-question">(.*?)</h3>\s*<p class="faq-answer">(.*?)</p>', bias, re.S)
looks = "".join(f'<li><h3>{t}</h3><p>{" ".join(d.split())}</p></li>' for t, d in checks)
qa = "".join(f'<details{" open" if i == 0 else ""}><summary>{q}<i></i></summary><p>{a}</p></details>' for i, (q, a) in enumerate(faqs))
side = lambda items: "".join(f'<a href="{u}">{t}<span class="arr">→</span></a>' for t, u in items)
tool_body = f"""<div class="pgtop gridbg"><div class="wrap slim">{crumbs(("Tools", "p-tools.html"), ("Bias checker", None))}
<div class="headrow"><div><div class="pills"><span class="ico"><svg width="19" height="19"><use href="#fl"/></svg></span><span class="pill solid">Free</span><span class="pill">Runs in your browser</span><span class="pill">No account</span></div>
<h1>Job description <em>bias checker</em></h1>
<p class="sub">Paste a job description to find gender-coded, age-coded and exclusionary wording, hype phrases and missing pay.</p></div>
<div class="peek" aria-hidden="true"><span class="tag w"><i class="dot"></i>Gender-coded</span><p><s>dominate</s></p><p><b>lead</b></p></div></div></div></div>
<div class="toolzone"><div class="wrap slim">{checker.replace('class="btn-primary-lg"', 'class="btn btn-main"').replace('class="btn-secondary-lg"', 'class="btn"')}
<p class="fineprint">Nothing is stored or sent to an AI. It is a screening aid, not legal advice.</p>
<div class="upsell"><div><b>Free, here</b><p>A wording check on the text you paste.</p></div><div><b>In the generator</b><ul><li>{ck()}A full draft from a few questions</li><li>{ck()}This same check on every draft</li><li>{ck()}A pay range printed from your numbers</li></ul><a class="btn btn-white" href="landing.html">Write a job post <span class="arr">→</span></a></div></div></div></div>
<div class="reading"><div class="wrap cols2"><article>
<h2>What the checker looks for</h2><ul class="looks">{looks}</ul>
<h2>Why wording matters</h2>{prose}
<h2>Common swaps</h2>{table}
<h2>Questions, <em>answered.</em></h2><div class="qa">{qa}</div>
</article><aside>
<div class="promo"><h3>Want a draft that passes from the start?</h3><p>The free generator writes the post and runs this check on it.</p><a class="btn btn-white" href="landing.html">Generate free <span class="arr">→</span></a></div>
<div class="box"><b>Related tools</b>{side([("Job description generator", "landing.html"), ("Pay transparency checker", "#"), ("Interview kit", "#")])}</div>
<div class="box"><b>Guides</b>{side([("How to write a job description", "#"), ("Job description templates", "p-templates.html")])}</div>
</aside></div></div>"""
tool_js = "".join(f"<script>{s}</script>" for s in scripts_of("job-description-bias-checker/index.html"))
page("p-tool.html", "Bias checker", "Tools", tool_body, tool_js)

# ---------- 3. evaluation: same content and player ----------
ev = main_of("eval.html")
ev_sections = ev[ev.index('<section aria-labelledby="inUseHeading">') :]
ev_sections = ev_sections.replace('<p class="kicker">In use today</p>', '<p class="eyebrow">In use today</p>')
ev_body = f"""<div class="pgtop gridbg center"><div class="wrap slim">{crumbs(("Evaluation", None))}
<h1>How we <em>test the AI</em></h1>
<p class="sub">Every model is run on the same four hiring scenarios. We check that the output is valid, then score how specific and faithful the writing is, and measure speed and cost on every call.</p>
<p class="meta" id="metaLine">Loading results...</p></div></div>
<main class="wrap idoc eval">{ev_sections}
<div class="endcta"><h3>Try the model we picked</h3><p>Write a job post free, no account needed.</p><a class="btn btn-main" href="landing.html">Write a job post <span class="arr">→</span></a></div></main>"""
ev_js = scripts_of("eval.html")[-1].replace("`${base}/api/eval-summary`", "'_src/eval-summary.json'")
page("p-eval.html", "Model evaluation", "Evaluation", ev_body,
     f'<script>{ev_js}</script><script src="_src/explainer-engine.js"></script><script src="_src/eval-explainer.js"></script>', PLAYER_HEAD, "player")

# ---------- 4. how it works: same content and player ----------
how = main_of("architecture.html")
how_sections = how[how.index('<section aria-labelledby="promiseHeading">') :]
how_body = f"""<div class="pgtop gridbg center"><div class="wrap slim">{crumbs(("How it works", None))}
<h1>How it <em>works</em></h1>
<p class="sub">You answer a few questions. The AI writes a draft. Plain rules check it. You edit it and take it.</p>
<p class="meta">1 AI call per draft, 0 extra AI calls for the quality check</p></div></div>
<main class="wrap idoc how">{route(how_sections)}
<div class="endcta"><h3>See it on your own role</h3><p>The first draft is free, no account needed.</p><a class="btn btn-main" href="landing.html">Write a job post <span class="arr">→</span></a></div></main>"""
page("p-how.html", "How it works", "How it works", how_body,
     '<script src="_src/explainer-engine.js"></script><script src="_src/explainer.js"></script>', PLAYER_HEAD, "player")

# ---------- 5. templates hub ----------
hub = read(FRONT / "templates/index.html")
found = re.findall(r'<span class="hub-category">(.*?)</span>\s*<h2 class="hub-title">(.*?)</h2>\s*<p class="hub-desc">(.*?)</p>\s*<div class="hub-meta">(.*?)</div>\s*<div class="hub-actions">\s*<a href="(.*?)"', hub, re.S)
cats = list(dict.fromkeys(c for c, *_ in found))
cards = []
for i, (cat, title, desc, meta, url) in enumerate(found):
    years, pay = [" ".join(re.sub(r"<svg.*?</svg>", "", m, flags=re.S).split()) for m in re.findall(r"<span>(.*?)</span>", meta, re.S)]
    nums = [int(x.replace(",", "")) for x in re.findall(r"\$([\d,]+)", pay)]
    low, high = nums[0], max(nums)
    left, width = (low - 40000) / 180000 * 100, (high - low) / 180000 * 100
    cards.append(f'<article class="tpl2 up1" data-g="{cat}" style="--d:{(i % 3) * .07:.2f}s"><div class="top2"><span class="pill">{cat}</span><span class="years">{years}</span></div>'
                 f'<h2>{title}</h2><p>{desc}</p><div class="pay"><i><b style="left:{left:.0f}%;width:{width:.0f}%"></b></i><span>{pay}</span></div>'
                 f'<div class="acts2"><a class="btn" href="{ROUTES.get(url, "#")}">View template</a><a class="btn btn-main" href="landing.html">Customise <span class="arr">→</span></a></div></article>')
filters = '<button class="on" data-f="all">All</button>' + "".join(f'<button data-f="{c}">{c}</button>' for c in cats)
hub_body = f"""<div class="pgtop gridbg wide"><div class="wrap">{crumbs(("Templates", None))}
<h1><span class="J">J</span>ob description <em>templates</em></h1>
<p class="sub">Nine copy-ready job descriptions with typical pay. Edit before you post.</p>
<div class="finder"><label class="search"><span class="sr">Search templates</span><input id="q" type="search" placeholder="Search roles: analyst, engineer"></label><div class="filters" role="group" aria-label="Filter">{filters}</div></div></div></div>
<main class="wrap hubmain"><section class="tgroup rv"><div class="tgrid">{"".join(cards)}</div></section><p class="none" id="none" hidden>No template matches that role.</p></main>"""
hub_js = """<script>
const q=document.getElementById('q'),bs=[...document.querySelectorAll('.filters button')];let f='all';
function apply(){const t=q.value.trim().toLowerCase();let n=0;document.querySelectorAll('.tpl2').forEach(c=>{const on=(f==='all'||c.dataset.g===f)&&c.querySelector('h2').textContent.toLowerCase().includes(t);c.hidden=!on;n+=on});document.getElementById('none').hidden=n>0}
q.oninput=apply;bs.forEach(b=>b.onclick=()=>{f=b.dataset.f;bs.forEach(x=>x.classList.toggle('on',x===b));apply()});
</script>"""
page("p-templates.html", "Templates", "Templates", hub_body, hub_js)

# ---------- 6. one template ----------
one = read(FRONT / "templates/data-analyst/index.html")
doc = between(one, '<div class="jd-content" id="jdContentText">', "</article>")
tags = [" ".join(re.sub(r"<svg.*?</svg>", "", t, flags=re.S).split()) for t in re.findall(r'<span class="template-pill">(.*?)</span>', one, re.S)]
facts = "".join(f"<li><span>{t.split(':', 1)[0]}</span><b>{t.split(':', 1)[1].strip()}</b></li>" for t in tags if ":" in t)
skills = "".join(f'<span class="chipo">{t}</span>' for t in tags if ":" not in t)
one_body = f"""<div class="pgtop gridbg"><div class="wrap">{crumbs(("Templates", "p-templates.html"), ("Data Analyst", None))}
<div class="pills"><span class="ico"><svg width="19" height="19"><use href="#fl"/></svg></span><span class="pill solid">Free</span><span class="pill">Data and AI</span></div>
<h1>Data Analyst <em>job description</em></h1>
<p class="sub">Edit the bracketed fields, then copy it into LinkedIn.</p></div></div>
<div class="reading tight"><div class="wrap cols2"><article class="sheetdoc"><div class="dochead2"><span>Standard template</span><button type="button" class="btn" id="copy">Copy template</button></div>{doc}</article>
<aside><div class="promo"><h3>Make it yours</h3><p>Answer a few questions and get a draft for your company.</p><a class="btn btn-white" href="landing.html">Customise with AI <span class="arr">→</span></a></div>
<div class="box"><b>At a glance</b><ul class="facts">{facts}</ul></div><div class="box"><b>Key skills</b><div class="kw">{skills}</div></div>
<div class="box"><b>More templates</b>{side([("Data Scientist", "#"), ("Product Manager", "#"), ("All templates", "p-templates.html")])}</div></aside></div></div>"""
one_js = """<script>document.getElementById('copy').onclick=async e=>{await navigator.clipboard.writeText(document.getElementById('jdContentText').innerText);e.target.textContent='Copied'}</script>"""
page("p-template.html", "Data Analyst template", "Templates", one_body, one_js)

# ---------- point the landing mock-up at these pages ----------
linked = landing.replace('<a href="#tools">Tools</a><a href="#templates">Templates</a>', '<a href="p-tools.html">Tools</a><a href="p-templates.html">Templates</a>')
linked = linked.replace('<a href="#how">How it works</a><a href="#proof">Evaluation</a></nav>', '<a href="p-how.html">How it works</a><a href="p-eval.html">Evaluation</a></nav>')
if linked != landing:
    write(HERE / "landing.html", linked)
print("built", sorted(p.name for p in HERE.glob("p-*.html")), "cards", len(found), "faqs", len(faqs), "checks", len(checks))
