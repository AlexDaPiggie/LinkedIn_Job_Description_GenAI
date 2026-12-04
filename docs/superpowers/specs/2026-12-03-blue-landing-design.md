# Blue redesign: landing and inner pages - design document

Date: 2026-12-03
Status: waiting for approval
Mock-ups in `2026-12-03-blue-landing/`: `landing.html` (now holds How it works and Evaluation, with `show.css` and `show.js`) and `p-tools`, `p-tool`, `p-templates`, `p-template`. Run `build_pages.py` first; it copies the player files and test numbers into `_src/`. Sample draft text and scores are made up; the test numbers are real. Tenth version.

## 1. Intent

- Go back to the launched blue design (the look on linkedingenai.com today). Xavier is dropped.
- Add a landing page that uses the design language of linkedinrank.com: calm background with a grid, large tight headlines, pill buttons, small product pictures and diagrams.
- Why: the owner likes how that site does background, buttons, type, images and diagrams.
- Keep the trademarks: blue theme, the original glass "J", and the scrolling number panel on the generator.
- Bring the other pages up to the same level, referencing linkedinrank.com/tools and its tool, pricing and guide pages.
- How it works and Evaluation move onto the landing page. Show, don't tell: pictures and diagrams instead of text blocks. Keep both animated players, the five-step line, the stat cards and the speed chart.

## 2. Goals, non-goals, anti-goals

Goals
- New landing page at `/`. Generator moves to `/write/` and works as it does today.
- Name stays LinkedInGenAI.
- Every other page gets the new look (section 8). Tools keep working as they do today.
- Both animated players stay on the landing page, with the same story, chapters and length.
- The three tools never launched (pay transparency checker, headline and About writer, interview kit) ship too.

Non-goals
- Rewriting tool logic or the player story. Copy changes only on the parts moved to the landing page.
- New features, server changes, framework, build step, dark mode.

Anti-goals
- A copy of linkedinrank (its green, lime, mascot, text or images).
- A page that loses the J, or a number panel anywhere but the generator.
- Invented customers, logos, quotes or numbers.

## 3. Constraints

- Plain HTML, CSS, JS served by FastAPI. Global Python and Node. No new packages.
- Saved answers, drafts and sign-in keep working (same domain, same storage keys).
- Google tag, canonical link, home page search text and structured data stay on `/`.
- Short dash `-` only. No Claude attribution in commits.
- The owner's global rules ban blue gradients, glow and glass. This request overrides that for the glass J and the faint wash behind the hero. Buttons, panels and bands are solid colour.

## 4. Approaches

| Approach | Trade-off |
|---|---|
| **A. Branch from the last commit before Xavier (`6b73e02`), add the landing, move the generator (chosen)** | Old look comes back exactly. Includes the 3 tools. Some page-move work is copied over from Xavier. |
| B. Keep Xavier code and recolor it blue | Less moving work, but the old look would only be imitated and the old number panel is gone. |
| C. Revert the Xavier commits on `main` | Same result as A with a noisier history. |

Page placement: the owner picked "new landing at `/`, generator at `/write/`" over keeping the generator on `/`.

## 5. Look (shared by all pages)

| Token | Value |
|---|---|
| Background | `#f8fafc`, alternating with white sections |
| Ink / body | `#0b1a2e` / `#4b5d75` |
| Line | `#e1e8f2` |
| Blue (buttons, accents, logo tile) / closing box / hover | `#1f4a78` / `#1d446f` / `#183b61` |
| Number circles and logo J | white on blue |
| Night band | `#0b1524`, accent `#a9d0ff` |
| Hero wash | soft `rgba(116,166,222,.24)`, one even fade from the top, behind the header too |

- Fonts: **Geist** (everything), **Instrument Serif italic** (accent phrase in headlines, as on the reference), **Fraunces** only for the glass J and the logo.
- Headlines: 60px hero, 42px sections, 600 weight, tight letter spacing.
- Grid: 56px squares, very faint neutral lines, fading out from the top centre.
- Glass J: the exact rules of the launched `styles.css` (`.gradient-letter`), copied unchanged; only size is tuned to sit beside Geist.
- Buttons: pills. Primary is solid blue with a thin raised edge, like the reference.
- Pictures are small mock-ups of the product built in HTML and CSS: score ring, before and after line, check chips, quality report bars. No stock images, no mascot.
- Logo: a flat rounded-stroke white J on a solid deep blue rounded square, no dot, beside the name set in Geist, in the header and footer. The glass J stays in headlines.

References checked: linkedinrank.com (main), tealhq.com resume builder (product pictures beside text), ashbyhq.com (centred headline, single input).

### Depth

- Shadows have two layers: a tight 1px one and a long soft one tinted navy. Three strengths: resting, raised, floating.
- Cards lift on hover. Primary buttons darken and lift on hover.

### Diagram detail

Window bar with address and status, "Example" tags, score rings with rounded ends, status dots, struck-out "before" line, tick and plus chips, bars with values such as "17 / 30", tip boxes, pictures under the test numbers that each show their own figure.

### Motion

| Where | What moves |
|---|---|
| How it works | line fills step by step, each picture appears as its number lights |
| Limits and evaluation | pay line draws and a marker travels around the AI, price lines appear one by one, rings draw, stat graphics grow, chart dots pop in |
| Hero | staged entrance, role name types itself, two small cards float beside the form (wide screens) |
| Live example | loops Brief, Draft, Check, Fix, Publish: a pointer types the brief, the draft writes in, a scan line flags words, fix pop-ups are applied, the score climbs 48 to 96 with bars and a small burst, then a Word file and a "copied" note; step buttons jump; pauses off screen; narrow screens show the draft and score only |
| What you get | rings draw, "before" line is struck out, chips pop in |
| How it works | line fills, numbers light up in order, draft lines stream |
| Test numbers | count up, bars grow |
| Tools | picking a tool redraws the example panel |
| Templates | role cards scroll sideways, pause on hover or focus |
| Elsewhere | sections fade up once, question boxes open, pricing pack switch, start-mode switch |

With reduced motion on, everything shows its final state and nothing moves. Without scripts, content is visible.

## 6. Landing page

1. Header: wordmark, Tools, Templates, Pricing, How it works (`#how`), Evaluation (`#eval`), Authors (`#authors`), Sign in, "Write a job post"
2. Hero: headline "**J**ob posts for *[role]* hires." with hidden "LinkedIn job description generator" text in the `h1` and the same words visible in the line below; role box with example roles; switch between "Answer questions" and "Upload old one"
3. What you get: three cards with pictures
4. Live example: a draft in a browser window gets checked and fixed. Its timeline is a quiet row of pills, so the numbered line belongs to How it works
5. How it works: five-step line (answers, AI draft, complete check, wording check, edit and export) with a picture of each step, then the "How the generator works" player
6. Night band, "Three things it will not do", each drawn as a product picture: a wide tile where the pay range goes around the AI into the post; a rule-check tile with the same score on three runs; a price list with one paid line
7. Evaluation: headline and run count; model in use with four stat cards, each with a small graphic; the "How we picked the AI model" player; quality against speed chart (hover or focus a dot for numbers, dashed line for the best quality at each speed, shaded fast-and-good corner); test method as four pictures; full table behind a toggle; one line on limits
8. Free tools with an example panel per tool
9. Pricing: no account, free account (20 credits), paid ($5 = 20, $10 = 40, $20 = 80)
10. Comparison with a general chatbot
11. Questions and answers
12. Guide: the current home page search text, sliding template cards and guide links
13. Authors (`/#authors`): photo, role, skills, links, donation code and caption for each
14. Closing box with a role field and example roles, then a footer with logo and four link columns

No number panel on this page.

Dropped from the old How it works page: the five-step text list, technical steps, design choices, money and safety, stack. The player covers the system and credits. The old three-step band and four test numbers on the landing mock are replaced by 5 to 7.

Behaviour
- Role boxes (hero and closing) and example roles lead to `/write/?role=...`. Empty box opens `/write/`.
- "Upload old one" leads to `/write/`, where the upload button is.
- Examples are labelled "Example".
- Every claim is checked against the code before release; a false one is changed or removed. Verified text from the Xavier landing page is the source where possible.
- All headings, search text and FAQ data now on `/` stay on `/`. FAQ wording is the current full wording.
- The authors cards, including photos and donation codes, load from `data/authors.json`.
- Test numbers, chart and table load from `/api/eval-summary`, as the Evaluation page does today. If it fails, the section says so; the players still work.
- Two players on one page: each player script takes its own element, not a shared id.

## 7. Generator page `/write/`

- Today's home page: title with glass J, questions, draft, quality panel, number panel (only here), pop-ups. Layout and behaviour unchanged; it takes the new header, footer, colours and buttons so it matches the rest. (My call.)
- Pricing, "how it works" text, FAQ, templates and the Authors view leave it for the landing page.
- Menu: "Home" goes to `/`, "Authors" to `/#authors`.
- Title and canonical for the page are its own; `/write/` is added to the sitemap.

## 8. Other pages

Same header, footer, background, buttons, type and shadows as the landing page. Page content, headings, search text and structured data are kept. One shared stylesheet; no build step (`build_pages.py` is for the mock-ups only).

From the reference: breadcrumb, headline with italic accent, search and category chips, grouped tool list, tool in a large raised card at the top, reading text below with a side column, round question toggles. Ours instead of theirs: a small picture of each tool's own output on its card, blue theme, no mascot.

| Page type | Pages | Layout | Mock-up |
|---|---|---|---|
| Tools hub | `/tools/` | search, filter chips, three groups with counts, picture cards, five-step "blank page to interview" strip | `p-tools` |
| Tool | bias checker, pay checker, headline writer, interview kit, resume match, post writer | pills (free, where it runs, account), working form in a raised card, privacy line, "free here / in the generator" box, reading column with side column, questions | `p-tool` (bias checker) |
| Resume builder | `/resume-builder/` | same head, then today's two panes (form, live preview) in the new cards. No mock-up | - |
| Templates hub | `/templates/` | search, category chips, role cards with a pay-range bar | `p-templates` |
| Template | nine role pages | document card with copy button, side column with facts, skills and "customise" | `p-template` |
| Reading | guide, comparison, writer and free-generator pages | the tool page's lower part: breadcrumb, head, reading column, side column. No mock-up | - |

- Glass J: stays on headlines that start with J.
- Players: same engine and story; recoloured, with a title bar and a chapter strip.
- Pay-range bars are drawn from the pay text already on each template.

## 9. Old links

| Old link | Result |
|---|---|
| `/eval.html` | forwards to `/#eval` |
| `/architecture.html` | forwards to `/#how` |
| `/?role=X` | forwards to `/write/?role=X` |
| `/?session_id=X` | forwards to `/write/?session_id=X` |
| `/?signin=1`, `/#generator` | forwards to `/write/`, sign-in opens for the first |
| `/#features`, `/#faq`, `/#authors` | matching landing section |

Links inside the site that mean "generate" point to `/write/`. New payments return to `/write/` with no server change.

## 10. Quality and testing

- Text contrast 4.5:1 or better, text 12px or larger, tap targets 44px, visible keyboard focus, motion off for reduced motion, no sideways scroll at 375px.
- Existing tests pass: `node --test tests/js/*.test.js`, `python -m pytest -q`.
- New tests: old links forward, local links resolve, `/write/` has every element the scripts ask for, home headings and structured data still on `/`.
- `eval.html` and `architecture.html` leave the sitemap.
- By hand: generate, refine, copy, Word export, upload, sign in, test payment, each free tool once, both players start and jump between chapters.
- Screenshots at 375, 768 and 1280px.

## 11. Branch and release

- Work on `feat/blue-landing`, from `6b73e02`.
- Xavier commits stay on local `main`, unpushed. At release, with the owner's OK: save them as branch `archive/xavier`, set local `main` back to `origin/main`, merge `feat/blue-landing`.
- Nothing is pushed or deployed without the owner saying so.

## 12. Risks

- Search ranking may dip for some weeks because the generator leaves `/`, and two pages fold into it.
- The landing page gets long and heavier; players and test numbers load only when near the screen.
- Restyling about 25 pages at once: old and new style names can clash (it happened in the mock-ups). Pages are checked one by one.
- The players keep their own fonts and layout; only their colours change. On phones their drawing is small, as today; full screen is the way to read it.

## 13. Left to the builder

On narrow screens the header links fold into a menu button, so Authors and the rest stay reachable (the mock-up only hides them). 
File names and CSS structure, exact spacing, small-screen layout, final wording of card text.
