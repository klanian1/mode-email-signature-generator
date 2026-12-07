# Mode.Inc email signature generator

Internal tool for generating on-brand Mode.Inc email signatures. Fill in your
details, copy, and follow the step-by-step Gmail install guide on the page.

Implemented from the Claude Design prototype
([Mode Email Signature Generator](https://claude.ai/design/p/ff240943-096b-4714-b815-27d56559bac7))
using the Mode.Inc design system (May 2026): black canvas, white text,
`#00FF9D` mint accent, Manrope + JetBrains Mono (self-hosted variable TTFs).

## Run

Any static server works; ES modules require HTTP:

```
python3 -m http.server 8907 --directory .
```

Then open http://localhost:8907.

## Design

The team standardized on **concept 05 (Mission + Deloitte), logo on top,
clear theme**. That's the only design the page offers; it's set in the
`DESIGN` constant at the top of `app.js`.

The generator in `signature.js` still supports every concept, position and
theme below, so switching or re-offering a choice is a change to `app.js` and
`index.html` only.

| Concept | Contents |
|---|---|
| 01 · Minimal | Wordmark, name, title, email, mode.inc (no optional links) |
| 02 · Mission | One-line name · title, links row, mission line |
| 03 · Values | Name, title, links row, values row (mint accent rail on dark) |
| 04 · Values + Deloitte | One-line name · title, links, values row, accolade line |
| 05 · Mission + Deloitte | One-line name · title, links, mission line, accolade line |
| 06 · Mission + Deloitte NA | Same as 05, accolade reworded: "#1 Fastest-Growing Software Company in North America, 2023 Deloitte Technology Fast 500™" |

Every concept also has a **logo position** toggle: the wordmark either opens
the signature (top, default) or closes it (bottom).

Each concept ships in **Clear** (light, `#111111` near-black accent, which
dark-mode mail apps invert to light; mint never goes on white, and the bright
violet is reserved for Mode Mobile branding) and **Dark** (black card, mint
accent) themes. This follows Kevin's "Option 1" recommendation (Dec 2026).

## Structure

- `signature.js` — pure generator: `(data, concept, theme, config) -> email-safe HTML`.
  Table-based layout, inline styles only, web-safe fonts, no scripts — the hard
  constraints for email clients. Also exports `validate()` (required fields,
  `@mode.inc` or `@modemobile.com` address, no company name in job titles,
  URL checks).
- `app.js` — UI wiring: state, validation display, clipboard (async Clipboard
  API with `execCommand` fallback), live preview.
- `index.html` / `styles.css` — the generator page and Gmail install guide on
  the Mode.Inc dark canvas.
- `assets/` — wordmarks embedded in signatures. `logo-2026-email.png`
  (475×130, shown at 95×26) is the 2026 Mode.Inc email logo: black wordmark on
  a mint badge, so it reads in light and dark mode. `logo-2026-email.svg` is
  its source. The older 500×122 rasters (`logo-clear.png`, `logo-dark.png`)
  stay because signatures already pasted into Gmail still load them.
- `assets/install/` — Gmail screenshots for the install guide, cropped from the
  "Mode.inc Email Signature Instructions" deck.
- `fonts/` — Manrope and JetBrains Mono variable TTFs (Google OFL).

## Logo hosting

The signature `<img>` wordmark points at `CONFIG.LOGO_URL_*` in `signature.js`,
resolved against the page the signature is copied from, which is always
https://emailsig.mode.inc (see Deploy), so it loads from
`https://emailsig.mode.inc/assets/…`. Never delete or overwrite a logo file that has
shipped: signatures already in people's Gmail keep pointing at it. Add a new
file and point `CONFIG` at it instead.

For testing, pass `?logoClear=…&logoDark=…` URL params; `none` forces the
text-wordmark fallback. Overrides render at the theme's `LOGO_SIZE_*`
(95×26), so use an image with the same aspect ratio.

## Deploy

Hosted on Vercel at https://emailsig.mode.inc. Every push to `main` deploys
automatically. `vercel.json` redirects the old
`mode-email-signature-generator.vercel.app` address to emailsig.mode.inc, so
there's one link and every copied signature points its logo at
emailsig.mode.inc. Branch preview deployments use other hostnames and aren't
redirected.
