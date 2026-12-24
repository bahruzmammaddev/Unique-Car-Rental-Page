# Unique — Car Rental

A modern, fast, accessible and fully responsive single-page car rental website for New York.
The site is hosted on **Cloudflare Pages**; booking and subscription requests are processed for real by **Cloudflare Pages Functions + KV**.

The site supports **3 languages** (AZ / EN / RU) and **2 themes** (light / dark). Language and theme controls live in the footer, and the user's choice is persisted in `localStorage`.

[![Live demo](https://img.shields.io/badge/Live%20demo-unique--ah5--z83.pages.dev-0b0b0c?style=for-the-badge&logo=cloudflare&logoColor=white)](https://unique-ah5-z83.pages.dev/)

**Demo:** <https://unique-ah5-z83.pages.dev/>

![Unique homepage — desktop](docs/screenshots/desktop-hero.png)

---

## Demo screenshots

| Light theme | Dark theme |
| --- | --- |
| ![Desktop light theme](docs/screenshots/desktop-hero.png) | ![Desktop dark theme](docs/screenshots/desktop-hero-dark.png) |
| ![Mobile light theme](docs/screenshots/mobile-hero.png) | ![Mobile dark theme](docs/screenshots/mobile-hero-dark.png) |

| Booking section | App dialog |
| --- | --- |
| ![Booking form](docs/screenshots/desktop-booking.png) | ![App dialog](docs/screenshots/desktop-dialog.png) |

| Mobile menu | Mobile booking |
| --- | --- |
| ![Mobile menu](docs/screenshots/mobile-menu.png) | ![Mobile booking](docs/screenshots/mobile-booking.png) |

| Footer — language and theme controls (desktop) | Mobile footer (dark) |
| --- | --- |
| ![Footer controls](docs/screenshots/desktop-footer-dark.png) | ![Mobile footer dark](docs/screenshots/mobile-footer-dark.png) |

![Mobile footer controls](docs/screenshots/mobile-footer-controls.png)

---

## Features

- **Multilingual (AZ / EN / RU)** — the footer language selector with a globe icon updates all page copy, `<title>`/meta/OG tags, `alt`/`placeholder`/`aria-label` attributes, carousel labels, form errors and API responses. The selection is stored in `localStorage` (`unique-lang`) and also supports the `?lang=` query parameter; `<html lang>` stays in sync.
- **Light / dark theme** — the footer sun/moon toggle switches between light and dark themes. System preference (`prefers-color-scheme`), `localStorage` (`unique-theme`), the `?theme=` query parameter and an early `theme-init.js` (flash-free paint) are supported.
- **Footer controls** — language and theme controls live in the footer with 44px touch targets and inline SVG icons, and fit cleanly from 320px up to 1440px and beyond.
- **Fully working booking form** — client-side and server-side validation, date logic (return date must be after pickup), and a unique reference number (`UNQ-XXXX-XXXXXX`).
- **Subscription forms** — email subscription in the footer and inside the app dialog; duplicate subscriptions are handled gracefully.
- **App dialog** — native `<dialog>` element, keyboard control (Escape), focus restoration, fully responsive on mobile.
- **Infinite car carousel** — two rows moving in opposite directions, soft edge fades, a **pause/play** button and `prefers-reduced-motion` support.
- **Scroll reveal animations** — powered by `IntersectionObserver` without external libraries; automatically disabled under reduced motion.
- **Active navigation link** — `aria-current="location"` updates automatically while scrolling.
- **Custom 404 page**, `robots.txt`, `sitemap.xml`, `site.webmanifest`, Open Graph/Twitter cards, favicon set and a 1200x630 OG image.
- **No external CDNs** — inline SVG icon sprite, self-hosted Poppins fonts (`woff2`), self-hosted scripts compatible with the strict CSP (no inline scripts or styles).
- **Security headers** — CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and smart caching (`_headers`).

---

## What was fixed

| Area | Problem | Solution |
| --- | --- | --- |
| **UI / icons / footer** | Language and theme controls were in the header, icons looked inconsistent, and the footer had no controls | Moved the language selector (globe icon) and light/dark toggle (sun/moon icon) to the footer; icons use a single inline SVG sprite, adapt to the theme, and have 44px touch targets |
| **Multilingual support** | The site was Azerbaijani-only | AZ / EN / RU via `assets/js/i18n.js` (153 keys): all page copy, meta/OG tags, `alt`/`placeholder`/`aria-label`, carousel tags, form errors and API messages; `?lang=` and `localStorage` support |
| **Theming** | Only a light design existed | Complete light/dark color system (`html[data-theme="dark"]` tokens and component overrides), automatic system preference, flash-free initial theme via `theme-init.js`, `?theme=` and `localStorage` support |
| **Broken asset / 404** | `styles.css` referenced a missing `images/header-bg.jpg` (`GET /images/header-bg.jpg 404`) | Removed the reference; the hero visual now uses pure CSS gradients. All assets return 200 and the page makes no 404 requests |
| **UI / UX** | Buttons did nothing, empty sections, weak hierarchy | Working hero CTAs, 3-step explanation, car names/tags, app dialog, working forms, active navigation, 404 page |
| **Accessibility** | No focus styles, menu hidden only with `transform`, broken heading levels, no form labels | WCAG 2.2 AA target: skip link, `:focus-visible` (separate contrast for light/dark), `aria-expanded`/`aria-controls`, Escape-closable menu, proper `h1 -> h2 -> h3`, label + `aria-invalid` + error text for every input, `aria-live` statuses, dialog focus management, accessible names matching visible text on language/theme buttons |
| **Responsiveness** | Fixed 3rem headings and 4rem hero text overflowed small screens; desktop hero grid was cramped below 1200px; marquee spacing was inconsistent on desktop | `clamp()` typography, mobile-first layout, 900px navigation breakpoint, exact loop math with the `--fleet-gap` variable, no horizontal overflow from 320px to 1440px |
| **Animations** | CDN-dependent ScrollReveal, marquee seams/jumps, no way to pause | `IntersectionObserver`, `translate3d` with exact `calc(-50% - gap/2)`, automatic pause on hover/focus, pause button, `prefers-reduced-motion` |
| **Readability** | `#767268` contrast was borderline, lines were too long, text was too small | Darkened `#55524e` (WCAG AA), `max-width: 62ch`, 1.65-1.75 line height, balanced headings (`text-wrap: balance`), separately verified contrast in dark theme |
| **Performance** | 2 MB+ PNG/JPG files, Remixicon + ScrollReveal + Google Fonts CDNs | WebP + fallbacks, self-hosted Poppins, inline SVG, removed CDNs, `preload`, `fetchpriority="high"`, `loading="lazy"` where appropriate, `_headers` caching |
| **Functionality** | All buttons and forms were empty | Booking + subscribe APIs (Pages Functions + KV), honeypot, server-side validation, locale-aware responses, WhatsApp fallback when offline |
| **Deploy / CI** | No deployment configuration or GitHub Actions secrets | `wrangler.toml`, `robots.txt`, `sitemap.xml`, `_headers`, `404.html`, `scripts/build.sh`, GitHub Actions workflow (`deploy.yml`) triggered on every branch push; `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets configured |
| **GitHub repo** | Empty description and wrong homepage link (`unique-ah5.pages.dev`) | Updated description, homepage (`https://unique-ah5-z83.pages.dev/`) and topics |

---

## Lighthouse results (live site)

| Category | Score |
| --- | :---: |
| Performance | **97** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |

- **FCP:** 1.2 s, **LCP:** 2.6 s, **TBT:** 0 ms, **CLS:** 0
- **axe-core:** 0 automated accessibility violations (WCAG 2.0/2.1/2.2 A, AA + best-practice), verified across 3 languages x 2 themes x 5 viewport sizes

### Image optimization

| File | Before | After (WebP) | Savings |
| --- | ---: | ---: | ---: |
| `header` | 577 KB (PNG) | 64 KB | ~89% |
| `about` | 430 KB (PNG) | 69 KB | ~84% |
| `fleet-1...12` | 923 KB (JPG) | 391 KB | ~58% |
| **Total** | **~1.93 MB** | **~524 KB** | **~73%** |

---

## Tech stack

- **Frontend:** HTML5, CSS3 (custom properties, grid/flex, `clamp()`, `html[data-theme]` color system), Vanilla JavaScript (ES2020+, no modules, IIFE)
- **I18n / theme:** `assets/js/i18n.js` (AZ/EN/RU dictionary), `assets/js/theme-init.js` (theme applied before first paint)
- **Backend:** Cloudflare Pages Functions (`functions/api/*.js`) + Cloudflare KV (`UNIQUE_DATA` binding)
- **Deploy:** Cloudflare Pages (`wrangler pages deploy`) + GitHub Actions (`cloudflare/wrangler-action@v3`)
- **Fonts:** Poppins 400/500/600/700 (`woff2`, latin + latin-ext, `font-display: swap`)
- **Tools:** Playwright (UI/E2E checks), axe-core (accessibility audit), Lighthouse

---

## Project structure

```text
.
├── index.html                  # Single-page site (semantic HTML + inline SVG sprite)
├── 404.html                    # Custom 404 page (theme-aware)
├── favicon.ico
├── site.webmanifest            # PWA manifest
├── robots.txt
├── sitemap.xml
├── _headers                    # CSP, security and caching headers
├── wrangler.toml               # Cloudflare Pages + KV binding configuration
├── package.json                # build / preview / deploy scripts
├── scripts/
│   └── build.sh                # Builds the static site into dist/
├── functions/
│   └── api/
│       ├── booking.js          # POST /api/booking — booking request
│       └── subscribe.js        # POST /api/subscribe — email subscription
├── assets/
│   ├── css/styles.css          # Design system, light/dark themes, responsiveness, animations
│   ├── js/
│   │   ├── i18n.js             # AZ / EN / RU dictionary
│   │   ├── theme-init.js       # Early theme selection before first paint
│   │   └── script.js           # Language/theme, menu, reveal, carousel, dialog, forms
│   ├── fonts/                  # Self-hosted Poppins .woff2 files
│   └── images/                 # WebP + original fallbacks, favicons, OG image
├── docs/screenshots/           # Screenshots used by the README
├── .github/workflows/deploy.yml
└── .gitignore
```

---

## Language and theme

- **Language selection:** `#language-select` in the footer (AZ / EN / RU). The choice is stored in `localStorage.unique-lang` and can also be set via `?lang=en`. All text, meta/OG tags, `alt`/`placeholder`/`aria-label`, form errors and server messages follow the selected language.
- **Theme selection:** `#theme-toggle` in the footer (light/dark). The choice is stored in `localStorage.unique-theme`; the `?theme=dark` parameter is also supported. On initial load, `theme-init.js` applies the theme before CSS so there is no flash (FOUC). If the user has not chosen manually, the site follows system theme changes automatically.
- **CSP:** both scripts are self-hosted and no inline scripts or styles are used.

---

## Local development

Requirements: **Node.js 20+** (`wrangler` is used for Cloudflare Functions).

### 1) Plain static preview (without APIs)

```bash
npm run build
python3 -m http.server 8090 --directory dist
# Open in browser: http://localhost:8090
```

### 2) Cloudflare Pages dev (with Functions + KV)

```bash
npm run build
npx wrangler pages dev dist --port 8788
# Open in browser: http://127.0.0.1:8788
```

> Wrangler may ask you to run `wrangler login` the first time. The `UNIQUE_DATA` KV binding is read from `wrangler.toml` and stored locally under `.wrangler/state`.

---

## Cloudflare Pages deployment

Project: **`unique-ah5`** -> <https://unique-ah5-z83.pages.dev/>

### Manual deploy

```bash
npm run deploy
# = bash scripts/build.sh && npx wrangler pages deploy dist --project-name unique-ah5 --branch main
```

### Automatic deploy with GitHub Actions

`.github/workflows/deploy.yml` runs on **every push to any branch** (and manually via `workflow_dispatch`):

1. Builds `dist/` with `bash scripts/build.sh`.
2. Deploys to Cloudflare Pages: the `main` branch creates a production deployment, other branches create preview deployments.
3. Repository secrets are configured: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (token values are never stored in the repository).

To set the secrets again:

```bash
gh secret set CLOUDFLARE_API_TOKEN -R bahruzmammaddev/Unique-Car-Rental-Page
gh secret set CLOUDFLARE_ACCOUNT_ID -R bahruzmammaddev/Unique-Car-Rental-Page
```

### KV namespace

The `UNIQUE_DATA` KV namespace in `wrangler.toml` is used by `functions/api/booking.js` and `functions/api/subscribe.js`:

```toml
name = "unique-ah5"
compatibility_date = "2026-12-24"
pages_build_output_dir = "dist"

[[kv_namespaces]]
binding = "UNIQUE_DATA"
id = "ff882667874342e39bcd201b383a3ab0"
```

---

## API endpoints

All responses are JSON (`Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`). Wrong HTTP methods return `405`.

Both endpoints accept a `locale` field: `"az"` (default), `"en"` or `"ru"`. Response messages are returned in the selected language.

### `POST /api/booking`

```json
{
  "name": "Test User",
  "phone": "+994 50 123 45 67",
  "email": "test@example.com",
  "car": "BMW Z4",
  "pickup": "2027-01-10",
  "returnDate": "2027-01-12",
  "message": "Child seat needed",
  "company": "",
  "locale": "en"
}
```

Successful response (`201 Created`):

```json
{
  "ok": true,
  "reference": "UNQ-ABXE-3BD082",
  "message": "Your booking request has been received."
}
```

- Server validation: name (2-80), phone (7-15 digits), optional email, car, dates (`YYYY-MM-DD`, return > pickup, no past dates), note (<=500).
- `company` is a honeypot field: if filled, the request is rejected.
- The request is stored in KV under the `booking:<REFERENCE>` key for 90 days.

### `POST /api/subscribe`

```json
{ "email": "test@example.com", "source": "footer", "locale": "en" }
```

```json
{ "ok": true, "message": "You have been subscribed. Thank you!" }
```

- Re-subscribing with the same email is idempotent (`200`): `"You are already subscribed. Thank you!"` (localized).
- KV key: `subscriber:<email>`.

---

## Accessibility

- **Keyboard:** all interactive elements are reachable via Tab/Shift+Tab; `:focus-visible` has a clear outline (separate colors for light and dark backgrounds).
- **Menu:** `aria-expanded`, `aria-controls`, closes with Escape, focus returns to the button, background scroll is locked while open, links are removed from the focus order when closed (`visibility: hidden`).
- **Language and theme:** changing language updates `<html lang>` and translates `aria-label`/`alt`/`placeholder`; the theme button has `aria-pressed` and an accessible name matching its visible text.
- **Forms:** every field has a `<label>`, errors are linked via `aria-describedby` + `aria-invalid`, and status messages use `role="status"` / `aria-live="polite"`.
- **Dialog:** native `<dialog>` (`showModal()`), Escape, backdrop click, focus returned to the trigger.
- **Motion:** `prefers-reduced-motion` stops the carousel (manual scrolling still works), disables reveal animations and removes smooth scrolling.
- **Marquee:** pause button + hover/focus pause per WCAG 2.2.2.
- **Semantics:** skip link, `nav`/`main`/`footer` landmarks, section headings via `aria-labelledby`, `aria-hidden` on decorative icons, meaningful `alt` text.

---

## Notes

- Contact details (`+994 50 123 45 67`, `info@unique.az`) and the address are demo placeholders — replace them for a real business.
- Booking and subscription data is stored in Cloudflare KV; for production use, add real CRM/email integration, rate limiting and a privacy policy.
- `opencode.json` is local tooling configuration and is excluded from the repository via `.gitignore`.
