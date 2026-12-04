# Blue landing page - design document

Date: 2026-12-03
Status: waiting for approval
Mock-up: `2026-12-03-blue-landing/landing.html` (look and layout; sample text is shortened)

## 1. Intent

- Go back to the launched blue design (the look on linkedingenai.com today). Xavier is dropped.
- Add a landing page that uses the design language of linkedinrank.com: calm background with a grid, large tight headlines, pill buttons, small product pictures and diagrams.
- Why: the owner likes how that site does background, buttons, type, images and diagrams.
- Keep the trademarks: blue theme, gradient, glass "J", scrolling number panel.

## 2. Goals, non-goals, anti-goals

Goals
- New landing page at `/`. Generator moves to `/write/` and looks and works as it does today.
- Name stays LinkedInGenAI.
- The three tools never launched (pay transparency checker, headline and About writer, interview kit) ship too.

Non-goals
- Restyling other pages. Tools, templates, info and tour pages keep the current blue look.
- New features, server changes, framework, build step, dark mode.

Anti-goals
- A copy of linkedinrank (its green, lime, mascot, text or images).
- A page that loses the J or the number panel.
- Invented customers, logos, quotes or numbers.

## 3. Constraints

- Plain HTML, CSS, JS served by FastAPI. Global Python and Node. No new packages.
- Saved answers, drafts and sign-in keep working (same domain, same storage keys).
- Google tag, canonical link, home page search text and structured data stay on `/`.
- Short dash `-` only. No Claude attribution in commits.
- The owner's global rules ban blue gradients, glow and glass. This request overrides that for the J, primary buttons, the active panel number and the faint wash behind the hero. Nowhere else.

## 4. Approaches

| Approach | Trade-off |
|---|---|
| **A. Branch from the last commit before Xavier (`6b73e02`), add the landing, move the generator (chosen)** | Old look comes back exactly. Includes the 3 tools. Some page-move work is copied over from Xavier. |
| B. Keep Xavier code and recolor it blue | Less moving work, but the old look would only be imitated and the old number panel is gone. |
| C. Revert the Xavier commits on `main` | Same result as A with a noisier history. |

Page placement: the owner picked "new landing at `/`, generator at `/write/`" over keeping the generator on `/`.

## 5. Look (landing page only)

| Token | Value |
|---|---|
| Background | `#f7f9fc`, alternating with white sections |
| Ink / body | `#0b1a2e` / `#4b5d75` |
| Line | `#e0e7f0` |
| Blue / deep / cyan | `#0a66c2` / `#073f7a` / `#13bfd5` |
| Night band | `#0a1a31`, accent `#5fe0f0` |

- Fonts: **Geist** (everything), **Instrument Serif italic** (accent phrase in headlines, as on the reference), **Fraunces** only for the glass J and the logo.
- Headlines: 60px hero, 42px sections, 600 weight, tight letter spacing.
- Grid: 56px squares in faint blue, fading out from the top centre. Hero and test numbers section.
- Buttons: pills. Primary has the blue gradient and a slight raised edge.
- Pictures are small mock-ups of the product built in HTML and CSS: score ring, before and after line, check chips, quality report bars. No stock images, no mascot.
- The glass J reuses the current site's effect.

References checked: linkedinrank.com (main), tealhq.com resume builder (product pictures beside text), ashbyhq.com (centred headline, single input).

## 6. Landing page

1. Header: logo, Product, Tools, Templates, Pricing, How it works, Evaluation, Sign in, "Write a job post"
2. Hero: small line "LinkedIn job description generator", headline "**J**ob posts, written *in minutes.*" (all inside the `h1`), role box with example roles, upload link
3. What you get: three cards with pictures
4. Night band: how it works in three steps, then three promises
5. Test numbers
6. Free tools with example quality report
7. Pricing: no account, free account (20 credits), paid ($5 = 20, $10 = 40, $20 = 80)
8. Comparison with a general chatbot
9. Questions and answers
10. Guide: the current home page search text, then template and guide link lists
11. Authors (`/#authors`)
12. Closing box and footer

Scrolling panel: the number panel on the left edge, one number per main section, current one filled blue, section name shown on hover or keyboard focus. Click scrolls there. Hidden under 1180px.

Behaviour
- Role box and example roles open `/write/?role=...`. Empty box opens `/write/`.
- Upload link opens `/write/`, where the upload button is.
- Examples are labelled "Example".
- Every claim is checked against the code before release; a false one is changed or removed. Verified text from the Xavier landing page is the source where possible.
- All headings, search text and FAQ data now on `/` stay on `/`. FAQ wording is the current full wording.
- The authors cards, including photos and donation codes, load from `data/authors.json`.

## 7. Generator page `/write/`

- Today's home page, same look: title with glass J, questions, draft, quality panel, number panel, pop-ups.
- Pricing, "how it works" text, FAQ, templates and the Authors view leave it for the landing page.
- Menu: "Home" goes to `/`, "Authors" to `/#authors`.
- Title and canonical for the page are its own; `/write/` is added to the sitemap.

## 8. Old links

| Old link | Result |
|---|---|
| `/?role=X` | forwards to `/write/?role=X` |
| `/?session_id=X` | forwards to `/write/?session_id=X` |
| `/?signin=1`, `/#generator` | forwards to `/write/`, sign-in opens for the first |
| `/#features`, `/#faq`, `/#authors` | matching landing section |

Links inside the site that mean "generate" point to `/write/`. New payments return to `/write/` with no server change.

## 9. Quality and testing

- Text contrast 4.5:1 or better, text 12px or larger, tap targets 44px, visible keyboard focus, motion off for reduced motion, no sideways scroll at 375px.
- Existing tests pass: `node --test tests/js/*.test.js`, `python -m pytest -q`.
- New tests: old links forward, local links resolve, `/write/` has every element the scripts ask for, home headings and structured data still on `/`.
- By hand: generate, refine, copy, Word export, upload, sign in, test payment.
- Screenshots at 375, 768 and 1280px.

## 10. Branch and release

- Work on `feat/blue-landing`, from `6b73e02`.
- Xavier commits stay on local `main`, unpushed. At release, with the owner's OK: save them as branch `archive/xavier`, set local `main` back to `origin/main`, merge `feat/blue-landing`.
- Nothing is pushed or deployed without the owner saying so.

## 11. Risks

- Search ranking may dip for some weeks because the generator leaves `/`.
- The landing page and other pages use different body fonts until others are restyled.

## 12. Left to the builder

File names and CSS structure, exact spacing, small-screen layout, final wording of card text.
