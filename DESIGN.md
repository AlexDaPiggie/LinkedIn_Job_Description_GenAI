# LinkedInGenAI design language

Approved direction: neutral editorial surfaces, deep blue actions, restrained depth.

## Source of truth
- `front_end/theme.css` loads last on all shared-site pages, except for one finish file after it: `front_end/home-polish.css` on the landing page, `front_end/inner-polish.css` on every other page. The finish tokens (`--sand`, `--ice`, `--rail`, `--edge`, `--lift`) live in `theme.css`.
- `site.css` owns shared header/footer and base tokens; page styles own layout.
- Theme changes preserve text, routes, IDs, DOM behavior, and product claims.

## Palette and roles
| Role | Value | Use |
|---|---|---|
| Canvas | #fafaf8 | Neutral off-white background |
| Paper | #ffffff | Forms, cards, previews |
| Secondary paper | #f4f5f2 | Quiet grouped controls |
| Heading | #0b1a2e | Strong hierarchy |
| Body | #505b65 | Readable neutral secondary text |
| Border | #dedfdb | Surface separation |
| Input border | #8b969e | Clear control boundaries |
| Brand/action | #1f4a78 | Primary actions, selection, links |
| Deep blue | #1d446f | Existing strong brand panels |
| Success | #087852 | Positive checks and results |
| Warning | #8a5a0a | Issues requiring attention |

Blue is concentrated in actions and meaningful emphasis. Avoid tinting every surface blue. Preserve dark sections and white text on colored panels.

## Typography and composition
Geist for UI and headings; Instrument Serif italic for editorial emphasis; locally hosted Manrope Bold for the glass signature. Preserve established spacing, responsive grids, content, and page purpose. Marketing persuades; tools prioritize task completion; guides prioritize reading.

## Glass headline signature
User-authorized exception to the general gradient/glass restriction. Use locally hosted Manrope Bold (`front_end/fonts/manrope-bold.ttf`, served as the Latin subset `manrope-bold-latin.woff2`, SIL OFL license beside it) for the first word of main titles on light page surfaces. Keep Geist for the remaining heading and UI; keep Instrument Serif italic emphasis. A fuller Manrope letterform supports the glass material better than the thin isolated Geist J or curvy serif.

Keep the approved pale blue face, white bevel, ice-blue reflections, soft blue lower edge, and faint downward shadow. Use `.glass-word` with `data-glass` matching its visible text, so both highlight layers trace the actual word. Do not apply to dark sections, colored calls to action, body text, form labels, or every section heading. Preserve the wording and forced-colors fallback. Full words must fit phone widths without breaking meaning. See `output/signature-type/` for current evidence.

## Logo
The website logo places the pale blue J from the browser tab icon on a rounded pale blue tile with a glossy, translucent white rim. Pair it with the dark Geist wordmark. Use the original site icon in the browser tab.

## Surface and state rules
Use thin neutral borders and soft offset shadows. Inputs are white with clear borders; inactive choices are neutral; active controls use blue and existing shape/text cues. Preserve visible focus, hover, disabled, error, loading, and reduced-motion behavior. Semantic colors retain meaning.

## Landing page finish
`front_end/home-polish.css` holds borders, texture and tone for `/` only.
- **Tones carry meaning.** Sand (`--sand`) is the visitor or anything from outside, ice (`--ice`) is the AI and the tool, pale green is plain code and passed checks.
- **Texture:** a 56px drafting grid with small crosses on open sections, a fine dot lattice on tinted stages. Keep both away from running text.
- **Rails:** hairlines on the grid module run down the page and meet section borders at a small cross (1296px and wider).
- **Trays:** the hero form, live example, players and tool panel get a pale rim plus one hairline. Reserve it for the main object in a section.
- **Corners:** 8px small, 11px buttons and fields, 16px cards, 18-24px large panels. No pill shapes.
- **Pace:** the live example and both players run at 1.25x by default.

## Inner page finish
`front_end/inner-polish.css` gives tools, templates, guides and `/write/` the same borders, texture and tone as the landing page. It is linked with `media="screen"`, so printed resumes and interview kits keep their own styles.
- **Page head:** ice wash with the drafting grid, faded out behind the text.
- **Trays:** the tool form, the template sheet, the example draft and the two `/write/` panels.
- **Tone:** sand for pasted notes, placeholders and pay input, ice for results and tips.
- **Placeholders:** text a visitor must replace, such as `[Company Name]`, sits in `<mark class="fill">`.
- **Category tones:** templates carry one muted tone per category (`[data-category]` sets `--cat`, `--cat-line`, `--cat-ink`): Engineering ice, Product sand, Data teal, Sales clay, Operations olive. Use them on card heads, badges, filters and the template sheet head only.
- **Tools directory:** hiring tools are ice, job seeker tools are sand.
- **Stage:** the tool area cools toward its lower edge with user-authorized beveled pale-blue glass diagonal ribbons across the stage (matching `.glass-word`, disabled on phones and forced-colors), then the white reading area starts.
- **Side card and arrows:** the card beside a page is quiet ice, never dark, so the sheet stays the main object. Inner pages use one drawn arrow. A missing field is explained right under that field.
- **Panels:** questions and related links sit in one bordered panel with row rules. Tool run buttons sit on an ice band that runs edge to edge across the sheet, and it is the foot of the sheet until there is a result. The preview in the post writer and resume builder is the ice half of the sheet, not a card on top of it.
- **Verdicts:** results use bordered tags, red for a fix, amber for a look, green for a pass.
- **Phones:** texture stays off tinted panels with text, form fields use 16px text, and wide tables scroll with row names held in place.

## Verification
Inspect desktop and phone screenshots for each page family. Check overflow, form controls, tabs, menus, filters, contrast, and readable colored panels. Run relevant JavaScript tests. Do not infer broken sections from full-page captures before triggering scroll reveals. External font requests can stall in this environment; disclose fallback captures.

## Evidence
`output/landing-audit/` contains landing-page comparisons. `output/theme-rollout/` contains page-family before/after captures and browser verification results.
