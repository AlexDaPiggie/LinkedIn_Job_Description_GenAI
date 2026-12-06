# LinkedInGenAI design language

Approved direction: neutral editorial surfaces, deep blue actions, restrained depth.

## Source of truth
- `front_end/theme.css` loads last on all 24 shared-site pages.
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
User-authorized exception to the general gradient/glass restriction. Use locally hosted Manrope Bold (`front_end/fonts/manrope-bold.ttf`, SIL OFL license beside it) for the first word of main titles on light page surfaces. Keep Geist for the remaining heading and UI; keep Instrument Serif italic emphasis. A fuller Manrope letterform supports the glass material better than the thin isolated Geist J or curvy serif.

Keep the approved pale blue face, white bevel, ice-blue reflections, soft blue lower edge, and faint downward shadow. Use `.glass-word` with `data-glass` matching its visible text, so both highlight layers trace the actual word. Do not apply to dark sections, colored calls to action, body text, form labels, or every section heading. Preserve the wording and forced-colors fallback. Full words must fit phone widths without breaking meaning. See `output/signature-type/` for current evidence.

## Logo
The website logo places the pale blue J from the browser tab icon on a rounded pale blue tile with a glossy, translucent white rim. Pair it with the dark Geist wordmark. Use the original site icon in the browser tab.

## Surface and state rules
Use thin neutral borders and soft offset shadows. Inputs are white with clear borders; inactive choices are neutral; active controls use blue and existing shape/text cues. Preserve visible focus, hover, disabled, error, loading, and reduced-motion behavior. Semantic colors retain meaning.

## Verification
Inspect desktop and phone screenshots for each page family. Check overflow, form controls, tabs, menus, filters, contrast, and readable colored panels. Run relevant JavaScript tests. Do not infer broken sections from full-page captures before triggering scroll reveals. External font requests can stall in this environment; disclose fallback captures.

## Evidence
`output/landing-audit/` contains landing-page comparisons. `output/theme-rollout/` contains page-family before/after captures and browser verification results.
