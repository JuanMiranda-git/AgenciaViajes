# Design notes

The current design is **Quiet Luxury with a travel-magazine touch**. It was restyled on 2026-12-06 from the client's review ("the page feels empty; keep the palette and the organisation") and the brief in `frontend_prompt.md`. The work used the Hallmark skill (v2.0.0) as a full redesign of the style layer only: every link, form, field, id, `data-*` attribute, script and API call is unchanged. Both builds are logged in `.hallmark/log.json`.

## Principles

| Rule | How the CSS applies it |
|---|---|
| Dominant negative space | Section gaps of 112, 144 and 192px (`--section-gap-*`), 80px gutters on desktop, measures of 46 to 62ch. Space is structured by rules and folios, so it reads as intended, not empty |
| Editorial 12-column grid | `.o-cabeza`, `.o-dividido`, `.m-paquete`, `.o-detalle-paquete`, `.o-clima--barra` and the footer all sit on `repeat(12, minmax(0, 1fr))`. Splits are asymmetric: 7/5 with an empty column, 5/7, and an offset narrative column (`.o-dividido--desfase`) |
| Contained width | `--container: 1320px` plus the gutters. At 1920px the gutters grow and the grid does not |
| Hierarchy without boxes | Sections part with 1px rules: an ink hairline under page mastheads, a folio rule above each home section, ruled rows in every list. The record detail, PQR form and console no longer use filled boxes |
| Solid, matte surfaces | No transparency and no `backdrop-filter`. The modal backdrop is solid deep midnight. `--color-shadow` is a solid hairline tone |
| Firm geometry | `--radius-frame` and `--radius-card` are 0 (photos, containers, modals). `--radius-control` is 2px (buttons, inputs, the search bar) |
| Hairlines, near-zero elevation | `--rule-ink` and `--rule-hair` are both 1px. The only shadow left on a component is `--shadow-raised`: one crisp solid 1px line under the dropdown. The weather drawing keeps its decorative cloud shading |
| Gallery-framed photography | `.o-foto--retrato` 4:5, `.o-foto--panoramica` and `--paisaje` 16:9, `.o-foto--ancha` 21:9. Captions sit under a hairline, never on the photo. The sign-in photo is framed on the midnight field with its line underneath |
| Spec sheets | `.o-ficha`, `.m-paquete__ficha`, the purchase sheet (`.o-compra dl`) and the weather figures are label and value rows divided by 1px lines, with no pills or coloured icons |
| Structural numbering | `.a-folio` ("01 / 05", coordinates, IATA codes) on a `.o-folio` rule. CSS counters number the package index (01, 02…), the services, the itinerary stages and the four steps ("01 / 04") |
| Alternating rhythm | Home: hero (image), weather (data), package index (text), Cartagena feature (image), four steps (text), account close (image) |
| Search bar | `.m-barra`: sharp cells divided by 1px vertical rules, with the label inside each cell and the action filling the last one. Used by the home weather search (Destino, Desde, Hasta, Consultar) and the catalogue filters. Under 60rem the cells wrap into ruled rows |
| Buttons | 48px tall, 28px horizontal padding, 2px radius. One filled primary per surface. Secondary is a ghost with a 1px border that turns gold on hover. Tertiary is a text link with a thin offset underline (`text-underline-offset: 0.42em`) |
| Motion | `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, 250 to 350ms. Only colour, border colour, surface tone and a 4px nudge (`--nudge`) move; nothing scales or bounces. Everything is frozen under `prefers-reduced-motion` |
| Icons | 1.5 stroke (`--icon-stroke`), square caps, 16 to 20px, used only where they add clarity |

## Tokens (`CSS/01_atoms/a01-root.css`)

The brand colours are unchanged: midnight `#000338`, indigo signal `#2000B8`, indigo `#312378`, gold `#B8A200` (only on midnight), olive `#635A00` and the creams. The brief adds four supporting tones that complement them and never replace them:

| Token | OKLCH | Used for |
|---|---|---|
| `--color-midnight` | `oklch(17.5% 0.095 270)` | `--color-field-2`: the active sidebar item, field hovers |
| `--color-midnight-deep` | `oklch(13.2% 0.062 270)` | `--color-field-deep` (footer) and `--color-overlay` (solid modal backdrop) |
| `--color-gold-dark` | `oklch(46.5% 0.098 96)` | `--color-line-hover`: the 1px hover rule on inputs, ghost buttons and links on paper; the warning stripe |
| `--color-gold-deep` | `oklch(39.0% 0.082 94)` | Gold-toned text on paper (state badges, weather advisory, ghost button on field hover) |

Other changes:

- `--color-gold` was empty (`oklch( )`), so the gold seal did not render. It is restored to `#B8A200`, `oklch(71.6% 0.147 101)`.
- New tokens: `--color-rule-strong`, `--weight-medium` (500), `--weight-display` (500, a lighter display than the old 600), `--radius-frame`, `--control-pad-inline`, `--icon-stroke`, `--nudge` and `--header-h` (80px; it replaces six hard-coded 72px values).
- Changed tokens: `--rule-ink` from 2px to 1px, `--radius-control` from 0 to 2px, `--container` from 1440 to 1320px, `--gutter` from 64 to 80px, the motion curve and durations, and `--shadow-raised` (now a solid 1px line).

## Structure

- CSS still has three layers only (plan R5): `01_atoms` (10 files), `02_molecules` (15) and `03_organisms` (13). That is 38 files, linked in the same order on every page. No file was added. New classes live in the file of their layer:

| Class | File |
|---|---|
| `.a-folio` | `a02-typography.css` |
| `.a-btn--fantasma-campo` | `a03-buttons.css` |
| `.m-barra` | `m06-search-filters.css` |
| `.o-folio`, `.o-ficha`, `.o-relato`, `.o-rejilla--revista`, `.o-dividido--desfase`, `--centro`, `.o-foto--panoramica`, `.o-seccion--sin-fondo-superior` | `o04-card-grid.css` |
| `.o-clima--barra` | `o07-weather-section.css` |
| `.o-resultados` | `o08-featured-packages.css` |

- Brand variables stay in the atom `a01-root.css`. The plan forbids a token layer, so this is the one deliberate exception to "atoms are components".
- **Dashboard shell.** From 60rem the shell is one screen tall: the sidebar and the top bar stay in place and only the work area (`.o-panel__contenido`) scrolls. This removed two `position: sticky; top: 0` elements, which Hallmark Floor gate 56 does not allow. Under 60rem the page flows as before.
- Interactive UI is still CSS-only: `<details>` dropdowns, checkbox menus, radio tabs, `:target` modals.
- JavaScript only writes text, `data-state`, `data-weather`, `aria-*` and rows cloned from `<template>`. It never picks a class or sets a style.

### HTML changes

The HTML changes are presentational only. Three files changed. No `id`, `name`, `data-*`, `href`, form, field or script was removed or renamed, as checked by an attribute diff against the snapshot taken before the work.

| File | Change |
|---|---|
| `index.html` | `o-clima--barra` on the weather section and `m-barra` on its form. Folio rows (01 to 05). The Cartagena photo is recomposed as a 7/5 feature (16:9 photo, narrative column with a spec sheet: region, airport CTG, forecast link, catalogue link). The closing split is wrapped so a folio can sit above it |
| `HTML/Main/catalogo.html` | `m-barra` on the filter form; `o-resultados` on the result count |
| `HTML/Main/nosotros.html` | Folio rows (01 to 03). The three photos become a magazine spread (`o-rejilla--revista`). The contact block uses the 12-column split |

Content added by the brief: folio numbers, the Cartagena coordinates (10,39° N, 75,48° W), the region and the airport (Rafael Núñez, CTG). All are real facts. No figure, quote or price was invented.

## Hallmark sweep (2026-12-06)

`sloplint` was run on copies with relative CSS links (it cannot resolve root-relative `/CSS/...` paths), on all 43 pages:

- Public pages (editorial): **0 FAIL, 0 WARN**, 3 answered, 4 notes.
- App screens (`--scope app`): **0 FAIL, 0 WARN**, 2 answered.

The 4 notes are gate 58: page leads longer than 12 words. Those are the owner's copy and were kept.

Answered and waived (also in the stamp at the top of `a01-root.css`):

| Finding | Answer |
|---|---|
| Gate 1 (waived): Playfair Display | It is the brand's display face |
| F4: two filled-button recipes | `.a-btn--sobre-campo` appears only on the midnight field and `.a-btn` only on paper, so each surface has one primary |
| F7: round radius on non-controls | The sun, cloud, fog, rain and snow shapes of the decorative weather drawing |
| F15: varied column gaps | The editorial grid keeps one gutter (32px). The wider gaps belong to the 5/7 PQR, console and dashboard pairs |
| Folios and gate 9 | `.a-folio` sits at the right end of a section rule, opposite the heading, never above it as a label. The brief asks for structural numbering. Gate 9 did not fire |

Screens were reviewed with Playwright's cached Chromium at 320, 390, 768, 1024 and 1440px. Before and after screenshots are not kept in the repo.
