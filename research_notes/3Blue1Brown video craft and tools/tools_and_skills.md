# Free tools, libraries and AI-agent skills for 3Blue1Brown-style videos

Verification method: all GitHub stars / license / last-push dates below were pulled live from the GitHub REST API (`gh api repos/<owner>/<repo>`) on 2026-12-16, unless marked otherwise. "Last push" = most recent push to any branch. Star counts change daily; treat them as approximate.

## Q1. Which tools are genuinely free/open-source and actively maintained in 2025-2026?

### Takeaway
The core stack is healthy and free: ManimGL (3b1b), Manim Community Edition, manim-slides, manim-physics, manim-voiceover and Manim Sideview were all pushed to in 2026 and are MIT. Motion Canvas is effectively dormant (last real code commit Feb 2025); its community fork Canvas Commons is active. Remotion is "source-available", not open source - free only for individuals and orgs of up to 3 people.

### Cited Findings

**Animation engines**
| Tool | URL | Stars | License | Last push | Status / notes |
|---|---|---|---|---|---|
| ManimGL (Grant Sanderson's own engine) | https://github.com/3b1b/manim | ~97.8k | MIT | 2026-09-09 | Active. "Animation engine for explanatory math videos". `pip install manimgl`, import `manimlib` - [adithya-s-k/manim_skill README](https://github.com/adithya-s-k/manim_skill) |
| Manim Community Edition (ManimCE) | https://github.com/ManimCommunity/manim | ~44.3k | MIT | 2026-12-16 | Very active. Docs: https://docs.manim.community/ . Forked from 3b1b/manim, community-maintained - [ManimCommunity/manim](https://github.com/ManimCommunity/manim) |
| 3b1b/videos (source code of real 3b1b scenes) | https://github.com/3b1b/videos | ~11.6k | NOASSERTION (no standard license; view/learn, check terms before reuse) | 2026-12-16 | Active; updated with each new video. Older videos may not run on newest ManimGL - [3b1b lesson page](https://www.3blue1brown.com/lessons/manim-demo/) |
| 3Blue1Brown.com site source | https://github.com/3b1b/3Blue1Brown.com | ~0.8k | NOASSERTION | 2026-12-16 | Lesson text/site, useful for seeing how lessons are written |
| Motion Canvas (TypeScript, generator timeline, live editor) | https://github.com/motion-canvas/motion-canvas | ~21.2k | MIT | 2026-07-02 | **Dormant**: last code commits 2025-02-16; only July 2026 commit is "refactor(docs): update domain" (GitHub commits API). HN commenter: website not resolving, repo stale - [HN thread](https://hn.svelte.dev/item/47155375) |
| Canvas Commons (community fork of Motion Canvas) | https://github.com/canvas-commons/canvas-commons | ~0.3k | MIT | 2026-12-13 | Active fork, described on HN as "an active fork of the original repo" - [HN thread](https://hn.svelte.dev/item/47155375) |
| Remotion (React -> video) | https://github.com/remotion-dev/remotion | ~79.9k | Remotion License (source-available) | 2026-12-17 | Free License for individuals and orgs/teams of up to 3 people, commercial use allowed; larger orgs need Company License; some orgs (gov, educational institutions) need written permission; license will "slightly change" in Remotion 5.0 - [Remotion License FAQ](https://www.remotion.dev/docs/license/faq), [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) |
| Revideo (Motion Canvas fork for programmatic rendering) | https://github.com/midrender/revideo (repo moved from redotvideo/revideo) | ~4.3k | MIT | 2026-07-15 | Moderately active |
| HyperFrames (HeyGen, HTML/CSS/JS -> MP4, agent-first) | https://github.com/heygen-com/hyperframes | ~108.7k | Apache-2.0 | 2026-12-17 | Very active; launched April 2026; "inspired by Remotion"; ships agent skills (`npx skills add heygen-com/hyperframes`); optional paid Pro ($25/mo) for hosted AI models - [DEV write-up](https://dev.to/_46ea277e677b888e0cd13/heygen-hyperframes-an-open-source-video-framework-built-for-ai-agents-not-humans-mj8), [HeyGen help](https://help.heygen.com/en/articles/15001510-hyperframes-x-heygen) |
| manim-web (Manim ported to TypeScript, runs in browser) | https://github.com/maloyan/manim-web | ~0.5k | MIT | 2026-11-22 | Active; Show HN post - [HN](https://hn.svelte.dev/item/47155375) |
| ranim (Rust, inspired by manim and JAnim) | https://github.com/AzurIce/ranim | ~0.7k | MIT | 2026-12-15 | Active, niche |
| JAnim (Python, manim-like, real-time preview) | https://github.com/jkjkil4/JAnim | ~0.3k | MIT | 2026-12-15 | Active, niche (mostly Chinese-speaking community) |
| Reanimate (Haskell, SVG) | https://github.com/reanimate/reanimate | ~1.5k | Unlicense | 2025-02-06 | Low activity |
| Javis.jl (Julia) | https://github.com/JuliaAnimators/Javis.jl | ~0.8k | MIT | 2024-04-16 | Stale since 2024 |
| MathAnimation (C++/OpenGL GUI editor inspired by 3b1b) | https://github.com/ambrosiogabe/MathAnimation | ~1.0k | none listed | 2024-09-08 | Stale; no license file = not clearly free to reuse |
| MathBox (WebGL math graphing, by Steven Wittens) | https://github.com/unconed/mathbox | ~1.5k | MIT | 2023-05-05 | Stale but classic for interactive web math |
| Excalidraw (hand-drawn diagrams) | https://github.com/excalidraw/excalidraw | ~137.6k | MIT | 2026-12-16 | Active |
| excalidraw-animate (animate Excalidraw drawings into stroke-by-stroke video/SVG) | https://github.com/dai-shi/excalidraw-animate | ~2.1k | MIT | 2026-10-22 | Active |
| Typst (modern LaTeX alternative) | https://github.com/typst/typst | ~57.9k | Apache-2.0 | 2026-12-14 | Active; not itself an animator (no verified Manim-Typst bridge found - see Gaps) |

**Manim ecosystem add-ons**
| Tool | URL | Stars | License | Last push | Notes |
|---|---|---|---|---|---|
| manim-slides (present Manim scenes as live slides) | https://github.com/jeertmans/manim-slides | ~1.0k | MIT | 2026-12-14 | Very active; works with ManimCE and ManimGL |
| manim-voiceover (sync animation to TTS or recorded voice) | https://github.com/ManimCommunity/manim-voiceover | ~0.3k | MIT | 2026-06-15 | Official community plugin |
| manim-physics | https://github.com/Matheart/manim-physics | ~0.4k | MIT | 2026-10-15 | Active |
| ManimML (neural-network animations) | https://github.com/helblazer811/ManimML | ~3.5k | MIT | 2024-06-22 | Stale since mid-2024; may break on newer ManimCE |
| chanim (chemistry) | https://github.com/kilacoda/chanim | ~0.2k | MIT | 2026-01-12 | **Archived** (read-only) |
| Manim Sideview (VS Code live preview for ManimCE) | https://github.com/Rickaym/manim-sideview | ~0.2k | MIT | 2026-09-09 | Active |
| Manim Notebook (VS Code, ManimGL interactive previewing, Grant-style cell workflow) | https://github.com/Manim-Notebook/manim-notebook | ~50 | MIT | 2026-08-05 | Active; closest VS Code match to 3b1b's own interactive workflow |
| Manim Studio (GUI) | https://github.com/MathItYT/manim-studio | ~94 | none listed | 2024-03-23 | Stale |
| awesome-manim (database of Manim creators/content) | https://github.com/ManimCommunity/awesome-manim | ~0.6k | none listed | 2026-11-23 | Active; it is a list of creators/channels, not a plugin index |
| manim_sandbox (manim-kindergarten shared code) | https://github.com/manim-kindergarten/manim_sandbox | ~0.5k | MIT | 2022-08-02 | Stale, old ManimGL API |

- 3b1b's own workflow: Grant Sanderson's 2024 recorded demo "How I animate 3Blue1Brown | A Manim demo with Ben Sparks" (~53 min) shows the interactive ManimGL workflow - [3b1b lesson](https://www.3blue1brown.com/lessons/manim-demo/), [Substack](https://3blue1brown.substack.com/p/how-i-animate-3blue1brown)

### Inferences
- For a free, maintained, 3b1b-faithful stack: ManimGL or ManimCE + manim-voiceover + Manim Sideview / Manim Notebook + manim-slides (optional).
- Avoid starting new work on Motion Canvas proper; use Canvas Commons or Revideo if you want the TS/generator model.
- Remotion is free for a solo user or tiny team, but is not OSS; HyperFrames is the Apache-2.0 alternative in the same "web page -> video" family.

### Gaps
- Stelath/manim-mcp (listed on search) returned 404 on GitHub - may be deleted/renamed.
- No verified, maintained "Blender for math" bridge found (kolibril13/blender_manim 404). Math-To-Manim (below) does render some films in Blender EEVEE.
- No verified Typst-in-Manim plugin found; Manim still uses LaTeX for MathTex.
- reactive-manim repo path not verified (404 on guessed owner).

## Q2. Which are the closest analogue to awwwards/impeccable skills (quality-raising agent guidance) for video?

### Takeaway
Yes, they exist. The strongest "taste + craft" skills are (1) NousResearch Hermes `manim-video` (explicit creative standard: opacity layering, breathing room, cohesive palette, "geometry before algebra"), (2) adithya-s-k/manim_skill (`manim-composer` planning + `manimce-best-practices` / `manimgl-best-practices` rule packs - already installed in this environment), and (3) Remotion's official skills and HyperFrames' skills for the web-video family. Many others are thinner wrappers.

### Cited Findings

**Agent skills (Claude Code / Codex / Cursor etc.)**
| Skill | URL | Stars | License | Last push | What it gives |
|---|---|---|---|---|---|
| adithya-s-k/manim_skill: `manim-composer`, `manimce-best-practices`, `manimgl-best-practices` | https://github.com/adithya-s-k/manim_skill | ~1.45k | MIT | 2026-01-23 | Composer: researches topic, finds "aha moment", asks audience/length questions, writes scene-by-scene `scenes.md` with narration notes, transitions and a color palette, "use this BEFORE writing any Manim code". Best-practices: ~25 rule files (animations, transforms, timing, text, latex, colors, camera, 3d, updaters) plus templates. Install `npx skills add adithya-s-k/manim_skill` - [repo README + file tree](https://github.com/adithya-s-k/manim_skill) |
| NousResearch/hermes-agent `manim-video` skill (author SHL0MS + Hermes Agent, MIT) | https://github.com/NousResearch/hermes-agent/tree/main/skills/creative/manim-video | repo ~273k | skill MIT (repo NOASSERTION) | 2026-12-17 | "Creative Standard": "Every frame teaches", "Geometry before algebra", "First-render excellence is non-negotiable", "Opacity layering: primary 1.0, context 0.4, structural (axes, grids) 0.15", "Every animation needs self.wait()... 2-second pause after a key reveal", "cohesive visual language". References: animation-design-thinking, visual-design, production-quality, scene-planning, equations, paper-explainer, camera-and-3d, etc. Tested on ManimCE v0.20.1. Install `npx skills add NousResearch/hermes-agent --skill manim-video` - [SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/creative/manim-video/SKILL.md), [Hermes docs](https://hermes-agent.nousresearch.com/docs/user-guide/skills/bundled/creative/creative-manim-video) |
| browser-use/video-use (mirrors same `manim-video` skill; also video-editing skills) | https://github.com/browser-use/video-use | ~32.4k | MIT | 2026-10-08 | `npx skills add https://github.com/browser-use/video-use --skill manim-video` - [mcpservers.org listing](https://mcpservers.org/agent-skills/browser-use/manim-video) |
| Yusuke710/manim-skill | https://github.com/Yusuke710/manim-skill | ~246 | MIT | 2026-10-07 | End-to-end: narration.txt -> local Kokoro TTS (no API key) -> Manim code timed to narration -> render -> mux; plus a browser review viewer where you capture timestamps and write fix notes for the agent - [README](https://github.com/Yusuke710/manim-skill) |
| vumichien/manim-skill (Claude Code plugin) | https://github.com/vumichien/manim-skill | ~13 | Apache-2.0 | 2026-12-07 | 4-role agent pipeline (storyboard.yaml -> per-scene code -> narration -> summary); `/manim-skill:manim-video`; Windows/PowerShell-first install - [README](https://github.com/vumichien/manim-skill) |
| awesome-skills/manim-skill | https://github.com/awesome-skills/manim-skill | ~31 | MIT | 2026-10-30 | Manim playbook for technical-blog animations |
| davila7/claude-code-templates (`manim` and `remotion` skills inside a big registry) | https://github.com/davila7/claude-code-templates | ~35k (whole registry) | MIT | 2026-12-16 | `npx skills add davila7/claude-code-templates --skill manim` - [skills.sh](https://skills.sh/davila7/claude-code-templates/manim) |
| 3brown1blue (PyPI, v1.2.1, MIT) | https://pypi.org/project/3brown1blue/ | n/a | MIT | n/a | Generates 3b1b-style Manim explainers from topics or slide decks; can install a Manim skill into an AI coding tool. Repo not verified |
| manim-claude (PyPI, v0.1.0, MIT) | https://pypi.org/project/manim-claude/ | n/a | MIT | n/a | `uvx manim-claude install`; homepage github.com/atsubhas/manim-claude returned 404 - **unverified** |
| Remotion official Agent Skills | https://github.com/remotion-dev/skills (plugin: https://github.com/remotion-dev/claude-code-plugin) | ~9.6k / ~140 | no license file | 2026-12-14 / 2026-12-16 | 14 skills: remotion-best-practices, -create, -captions, -elements, -render, -studio, -multimedia, -license, etc. Install `claude plugin marketplace add remotion-dev/claude-code-plugin` then `claude plugin install remotion@remotion`, or `npx skills add remotion-dev/skills` - [Remotion docs](https://www.remotion.dev/docs/ai/skills) |
| HyperFrames skills | https://github.com/heygen-com/hyperframes/tree/main/skills | (repo ~108.7k) | Apache-2.0 | 2026-12-17 | hyperframes, hyperframes-cli, style-sampling, reverse-any-video, slideshow, remotion-to-hyperframes, figma, media-use; listed as a Claude plugin - [claude.com/plugins/hyperframes](https://claude.com/plugins/hyperframes) |

**MCP servers**
| Server | URL | Stars | License | Last push | Notes |
|---|---|---|---|---|---|
| abhiemj/manim-mcp-server | https://github.com/abhiemj/manim-mcp-server | ~672 | MIT | 2025-05-19 (search index shows 2026-12-16 update date) | Executes Manim scripts, returns video; set `MANIM_EXECUTABLE` - [mcp.so](https://mcp.so/servers/manim-mcp-server) |
| manimgl-mcp (PyPI v0.2.0) | https://github.com/pranavgundu/manimgl-mcp | small | not stated | - | ManimGL wrapper, ~25 tools - [PyPI](https://pypi.org/project/manimgl-mcp/) |
| paulnegz/manim-mcp, wstcpyt/manim-mcp, Avik-creator/manim-mcp | github.com/<name> | 16-22 each | - | 2026 | Small, unreviewed |

MCP servers mostly just run code; they add no design taste. Skills add the taste.

**Research / generator projects (topic -> full video)**
| Project | URL | Stars | License | Last push | Notes |
|---|---|---|---|---|---|
| Math-To-Manim | https://github.com/HarleyCoops/Math-To-Manim | ~3.3k | MIT | 2026-12-13 | Papers / Lean 4 statements -> verified 3D Manim and Blender EEVEE films; large showcase gallery |
| Code2Video (NUS Show Lab, ICML 2026) | https://github.com/showlab/Code2Video | ~2.6k | MIT | 2026-11-17 | Code-centric educational video generation via Manim; compares favourably to Veo3/Wan2.2 on its own benchmark - [paper](https://arxiv.org/abs/2510.01174) |
| TheoremExplainAgent (TIGER-AI-Lab) | https://github.com/TIGER-AI-Lab/TheoremExplainAgent | ~1.5k | MIT | 2025-07-27 | Research code, low recent activity |
| Generative Manim | https://github.com/marcelo-earth/generative-manim | ~1.0k | Apache-2.0 | 2026-09-17 | "GPT for video generation" web app/API |

**Awesome lists to browse**
- ComposioHQ/awesome-claude-skills (~81.8k, last push 2026-09-18): https://github.com/ComposioHQ/awesome-claude-skills
- VoltAgent/claude-code-skills (~38.2k, MIT, 2026-12-15; repo renamed from awesome-claude-skills): https://github.com/VoltAgent/claude-code-skills
- travisvn/awesome-claude-skills (~16.1k, 2026-04-28): https://github.com/travisvn/awesome-claude-skills
- Skill directories: https://skills.sh , https://skillsmp.com , https://tessl.io/registry ; MCP: https://mcp.so , https://glama.ai/mcp/servers

### Inferences
- Closest analogue to "impeccable" (a taste/critique layer): Hermes `manim-video` - it states aesthetic rules, not just API usage. Closest to "awwwards" (end-to-end ambitious build with a quality bar): `manim-composer` + `manimce-best-practices` pair, or Yusuke710's narration-first pipeline with its review viewer.
- Best combo for this user: composer (plan) -> Hermes visual-design rules (taste) -> manimce/manimgl best-practices (correct code) -> manim-voiceover for sync.
- No skill found that does automated visual QA of rendered frames (overlap/clutter scoring) the way impeccable audits a page; Yusuke710's viewer is human-in-the-loop.

### Gaps
- Could not read skills.sh install-count rankings directly.
- Quality of output from each skill not independently benchmarked; claims are from their own READMEs.

## Q3. Pros/cons of ManimGL vs ManimCE vs Motion Canvas vs Remotion for 3b1b style

### Takeaway
For true 3b1b look (equation morphs, TransformMatchingTex, 3D surfaces, camera moves): Manim. ManimCE = better docs, stable, plugins, best for agents (most skills target it). ManimGL = Grant's exact tool, OpenGL real-time interactive workflow, but thinner docs and breaking changes. Motion Canvas / Remotion / HyperFrames = better for UI-like motion graphics, web fonts, and web-dev workflows; weaker for math.

### Cited Findings
- ManimCE vs ManimGL are "separate, incompatible frameworks"; CE "community-maintained, stable, well-documented, best for production"; GL "OpenGL rendering, best for interactive development, 3D scenes, rapid prototyping" - [adithya-s-k/manim_skill README](https://github.com/adithya-s-k/manim_skill)
- Theorem of Beethoven's written tutorial recommends ManimCE for beginners because of better documentation - [ManimCE tutorial by TheoremOfBeethoven](https://zavden.github.io/manimce-tutorial/docs/html/index.html)
- Manim described as unmatched for equation morphing, graph animation and 3D math, limited for non-math content; Motion Canvas gives precise sequencing via generator timeline but steeper learning curve - [beginnersinai comparison (blog, low authority)](https://beginnersinai.org/remotion-vs-motion-canvas-vs-manim/)
- Remotion renders a DOM tree, Motion Canvas a single canvas; Motion Canvas has built-in LaTeX and code-block animation components - [Remotion's own compare page (vendor)](https://www.remotion.dev/docs/compare/motion-canvas)
- Remotion suits animating web UI/components; Motion Canvas suits standalone motion graphics - [buildwithmatija](https://www.buildwithmatija.com/blog/remotion-vs-motion-canvas-code-driven-video)
- Motion Canvas maintenance concern (site offline, stale) - [HN](https://hn.svelte.dev/item/47155375); confirmed by GitHub: no code commits since 2025-02-16
- Remotion licence limits (free up to 3 people) - [Remotion FAQ](https://www.remotion.dev/docs/license/faq)
- Smashing Magazine shows Manim also usable for UI animations - [Smashing](https://smashingmagazine.com/2025/04/using-manim-making-ui-animations/)

| | ManimGL | ManimCE | Motion Canvas (/Canvas Commons) | Remotion | HyperFrames |
|---|---|---|---|---|---|
| Language | Python | Python | TypeScript | React/TS | HTML/CSS/JS |
| 3b1b fidelity | Highest (Grant's tool) | Very high | Medium | Low-medium | Low-medium |
| Equation morphs (LaTeX) | Yes | Yes (TransformMatchingTex etc.) | Built-in LaTeX component | Via libs (KaTeX/MathJax) | Via web libs |
| Live preview | Interactive OpenGL window, embed shell | Sideview (VS Code), re-render | Live editor w/ timeline | Studio | Studio/preview |
| Docs | Thin | Best | Good (dormant) | Excellent | Good |
| Agent skills | manimgl-best-practices | Most skills target CE | None notable | Official skills | Official skills |
| License | MIT | MIT | MIT | Source-available, free <=3 people | Apache-2.0 |

### Inferences
- An agent-driven workflow should default to ManimCE (most skills, docs, plugins like manim-voiceover). Use ManimGL only if copying 3b1b/videos code directly.
- Voice sync is easiest in ManimCE via manim-voiceover.

### Gaps
- No rigorous head-to-head benchmark found; comparisons are blogs/vendor pages.

## Q4. Learning resources

### Takeaway
Best path: official ManimCE docs + example gallery, Grant's "How I animate" demo, read 3b1b/videos source, Theorem of Beethoven tutorials.

### Cited Findings
- Official ManimCE docs/tutorials and example gallery: https://docs.manim.community/ (gallery at https://docs.manim.community/en/stable/examples.html) - [ManimCommunity/manim](https://github.com/ManimCommunity/manim)
- Grant Sanderson + Ben Sparks demo (Oct 2024, ~53 min) - [3b1b lesson](https://www.3blue1brown.com/lessons/manim-demo/), [Substack](https://3blue1brown.substack.com/p/how-i-animate-3blue1brown)
- 3b1b FAQ (on tools) - https://www.3blue1brown.com/faq/
- Theorem of Beethoven (YouTube channel, years of free Manim tutorials) - [devtaoism course page referencing channel](https://devtaoism.teachable.com/courses/1708619); written ManimCE tutorial https://zavden.github.io/manimce-tutorial/docs/html/index.html (targets old ManimCE 0.5.0); crash course repo https://github.com/Elteoremadebeethoven/manim-ce-gl-crash-course (2023)
- Brian Amedee "Manim Tutorials 2021" code: https://github.com/brianamedee/Manim-Tutorials-2021 (stale, 2021). Note: one search summary conflated Brian Amedee with Theorem of Beethoven; they are separate GitHub accounts (brianamedee vs Elteoremadebeethoven).
- jeertmans/manim-tutorial (UCLouvain PhD course, MIT, 2023): https://github.com/jeertmans/manim-tutorial
- NSHipster Manim article: https://nshipster.com/manim/
- Manim for STEM education paper: https://arxiv.org/html/2510.01187v1
- Community: Manim Discord linked from ManimCE repo; r/manim

### Inferences
- Older tutorials (2020-2021) use deprecated APIs; pair them with current docs or the agent best-practices skills.

### Gaps
- Did not verify r/manim threads or Manim Discord contents directly.
