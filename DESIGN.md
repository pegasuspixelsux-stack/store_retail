# DESIGN.md — store_retail

Single source of truth for visual design. Format follows VoltAgent/awesome-design-md.
Fill in / revise before building components; every component must use these tokens.

## 1. Visual Theme & Atmosphere
- TBD: pick one direction (e.g. editorial-minimal, warm boutique, bold streetwear) and state it in 2–3 sentences.
- Anti-generic rules: no default purple/blue gradients, no stock card-grid-with-shadow look, no emoji icons, no lorem ipsum.

## 2. Color Palette & Roles
| Token | Value | Role |
|---|---|---|
| --bg | TBD | page background |
| --surface | TBD | cards, sheets |
| --ink | TBD | primary text |
| --ink-muted | TBD | secondary text |
| --accent | TBD | primary action |
| --danger / --success | TBD | status |

Verify contrast ≥ 4.5:1 for text; define light and dark if both are supported.

## 3. Typography
- Display font: TBD · Body font: TBD (load via `next/font`)
- Scale: 12 / 14 / 16 / 20 / 28 / 40 / 56; tight tracking on display, 1.5 line-height on body.

## 4. Spacing & Layout
- 4px base unit; spacing scale 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Max content width TBD; mobile-first breakpoints 640 / 768 / 1024 / 1280.

## 5. Components
- Buttons, product card, price, cart drawer, nav, forms, badges: define states (default, hover, focus-visible, active, disabled, loading).
- Min touch target 44×44px.

## 6. Motion
- Durations 120–250ms for UI feedback, ease-out for enter, springs for drag/sheets.
- Animate only `transform` / `opacity`; honor `prefers-reduced-motion`.

## 7. Do / Don't
- Do reuse tokens; don't hardcode hex values or px outside the scale.


## Palette (blue scales)

Source scales (50-950) live in `app/globals.css` as `--color-twilight-*`, `--color-steel-*`, `--color-baltic-*`, `--color-denim-*`, `--color-wisteria-*` (Tailwind: `bg-twilight-800`, `text-wisteria-600`, ...).

| Token | Value | From |
|---|---|---|
| `--accent` | `#3275cd` | steel-azure 500 |
| `--accent-hover` | `#285ea4` | steel-azure 600 |
| `--ink` | `#080f1b` | twilight-indigo 950 |
| `--ink-muted` | `#476385` | wisteria-blue 600 |
| `--surface` | `#eef2f6` | wisteria-blue 50 |
| `--hairline` | `rgba(23,42,79,.12)` | twilight-indigo 800 @ 12% |
| Dashboard sidebar | `#172a4f` | twilight-indigo 800 |

Danger / success / warn stay semantic (red / green / amber).

**Contrast (WCAG AA, 4.5:1 for text):** use `text-accent-ink` (#285ea4) for accent-coloured text; `bg-accent` is for fills with white text (4.6:1). Hero uses `bg-accent-hover` with white text. `--success` is #1b6e31.
