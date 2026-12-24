# Unique — Avtomobil İcarəsi

Nyu-Yorkda avtomobil icarəsi üçün müasir, sürətli, əlçatan və tam responsiv tək səhifəli sayt.
Sayt **Cloudflare Pages** üzərində yerləşdirilib; rezervasiya və abunəlik sorğuları **Cloudflare Pages Functions + KV** ilə real olaraq emal olunur.

Sayt **3 dildə** (AZ / EN / RU) və **2 temada** (işıqlı / tünd) işləyir. Dil və tema idarəetmələri footer-də yerləşir və seçim `localStorage`-də saxlanılır.

[![Canlı demo](https://img.shields.io/badge/Canlı%20demo-unique--ah5--z83.pages.dev-0b0b0c?style=for-the-badge&logo=cloudflare&logoColor=white)](https://unique-ah5-z83.pages.dev/)

**🔗 Demo:** <https://unique-ah5-z83.pages.dev/>

![Unique ana səhifə — desktop](docs/screenshots/desktop-hero.png)

---

## 📱 Demo görüntüləri

| Açıq tema | Tünd tema |
| --- | --- |
| ![Desktop açıq tema](docs/screenshots/desktop-hero.png) | ![Desktop tünd tema](docs/screenshots/desktop-hero-dark.png) |
| ![Mobil açıq tema](docs/screenshots/mobile-hero.png) | ![Mobil tünd tema](docs/screenshots/mobile-hero-dark.png) |

| Rezervasiya bölməsi | Tətbiq dialoqu |
| --- | --- |
| ![Rezervasiya formu](docs/screenshots/desktop-booking.png) | ![Tətbiq dialoqu](docs/screenshots/desktop-dialog.png) |

| Mobil menyu | Mobil rezervasiya |
| --- | --- |
| ![Mobil menyu](docs/screenshots/mobile-menu.png) | ![Mobil rezervasiya](docs/screenshots/mobile-booking.png) |

| Footer — dil və tema (desktop) | Mobil footer (tünd) |
| --- | --- |
| ![Footer idarəetməsi](docs/screenshots/desktop-footer-dark.png) | ![Mobil footer tünd](docs/screenshots/mobile-footer-dark.png) |

![Mobil footer idarəetmələri](docs/screenshots/mobile-footer-controls.png)

---

## ✨ Xüsusiyyətlər

- **Çoxdillilik (AZ / EN / RU)** — footer-dəki qlobus ikonlu dil seçicisi bütün mətni, `<title>`/meta/OG kartlarını, `alt`/`placeholder`/`aria-label` atributlarını, karusel etiketlərini, form xətalarını və API cavablarını dəyişir. Seçim `localStorage` (`unique-lang`) və `?lang=` parametri ilə dəstəklənir; `<html lang>` sinxron yenilənir.
- **İşıqlı / tünd tema** — footer-dəki günəş/ay ikonlu düymə açıq və tünd temaları dəyişir. Sistem seçimi (`prefers-color-scheme`), `localStorage` (`unique-theme`), `?theme=` parametri və ilk boyamadan əvvəl işləyən `theme-init.js` (parıltısız keçid) dəstəklənir.
- **Footer idarəetmələri** — dil və tema kontrolları footer-də, 44px toxunma sahəsi, inline SVG ikonlar, 320px ekrandan 1440px+ ekrana qədər səliqəli yerləşir.
- **Tam işlək rezervasiya formu** — müştəri tərəfdə və server tərəfdə validasiya, tarix məntiqi (qaytarma tarixi götürmə tarixindən sonra), nəticədə unikal referans nömrəsi (`UNQ-XXXX-XXXXXX`).
- **Abunəlik formaları** — footer-də və tətbiq dialoqunda e-poçt abunəliyi; təkrar abunəlik də düzgün idarə olunur.
- **Tətbiq dialoqu** — native `<dialog>` elementi, klaviatura ilə idarə (Escape), fokusun geri qaytarılması, mobil ekranlarda tam responsiv.
- **Sonsuz avtomobil karuseli** — iki sətir, əks istiqamətlərdə, kənarlarda yumşaq keçid; **pause/play** düyməsi və `prefers-reduced-motion` dəstəyi.
- **Scroll reveal animasiyaları** — xarici kitabxana olmadan `IntersectionObserver` ilə; zəif hərəkət rejimində avtomatik söndürülür.
- **Aktiv naviqasiya linki** — səhifə sürüşdükcə `aria-current="location"` avtomatik yenilənir.
- **Xüsusi 404 səhifəsi**, `robots.txt`, `sitemap.xml`, `site.webmanifest`, Open Graph/Twitter kartları, favicon dəsti və 1200×630 OG şəkli.
- **Xarici CDN yoxdur** — ikonlar inline SVG sprite, şriftlər öz-özünə host edilir (Poppins, `woff2`), skriptlər self-host-dur və CSP-yə uyğundur (inline script/style yoxdur).
- **Təhlükəsizlik başlıqları** — CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` və ağıllı keşləmə (`_headers`).

---

## 🔧 Nə düzəldildi?

| Sahə | Problem | Həll |
| --- | --- | --- |
| **UI / ikonlar / footer** | Dil və tema kontrolları başlıqda idi, ikonlar uyğunsuz görünürdü, footer-də idarəetmə yox idi | Dil seçici (qlobus ikonu) və işıqlı/tünd tema düyməsi (günəş/ay ikonu) footer-ə köçürüldü; ikonlar vahid inline SVG sprite-dədir, tema ilə rəng dəyişir, toxunma sahəsi 44px-dir |
| **Çoxdillilik** | Sayt yalnız azərbaycanca idi | AZ / EN / RU (`assets/js/i18n.js`): 153 açar, bütün səhifə mətnləri, meta/OG, `alt`/`placeholder`/`aria-label`, karusel etiketləri, form xətaları və API mesajları; `?lang=` və `localStorage` dəstəyi |
| **Tema** | Yalnız işıqlı dizayn var idi | Tam işıqlı/tünd rəng sistemi (`html[data-theme="dark"]` tokenləri və komponent overrideləri), sistem temasına avtomatik uyğunlaşma, `theme-init.js` ilə FOUC-suz ilkin tema, `?theme=` və `localStorage` dəstəyi |
| **Broken asset / 404** | `styles.css` mövcud olmayan `images/header-bg.jpg` faylına istinad edirdi (`GET /images/header-bg.jpg 404`) | İstinad silindi, hero vizualı tam CSS gradient ilə işləyir; bütün asset-lər 200 qaytarır, səhifədə 404 sorğusu yoxdur |
| **UI / UX** | Düymələr heç nə etmirdi, boş bölmələr, zəif iyerarxiya | Hero CTA-ları, 3 addımlı izah, avtomobil adları/etiketləri, tətbiq dialoqu, işlək formalar, aktiv naviqasiya, 404 səhifəsi |
| **Əlçatanlıq** | Fokus stilləri yox, menyu yalnız `transform` ilə gizlədilirdi, başlıq səviyyələri pozulmuşdu, formalarda label yox idi | WCAG 2.2 AA hədəfi: skip link, `:focus-visible` (açıq/tünd üçün ayrı kontrast), `aria-expanded`/`aria-controls`, Escape ilə bağlanan menyu, düzgün `h1→h2→h3`, hər input üçün label + `aria-invalid` + xəta mətnləri, `aria-live` statuslar, `role="dialog"` fokus idarəsi, dil/tema düymələrində uyğun accessible name |
| **Responsivlik** | 3rem sabit başlıqlar, 4rem hero mətni kiçik ekranlarda daşır; desktop hero grid 1200px-dən kiçik ekranlarda sıxılırdı; marquee boşluğu desktop-da uyğunsuz idi | `clamp()` tiploqrafiya, mobil-first layout, 900px naviqasiya breakpoint-i, `--fleet-gap` dəyişəni ilə dəqiq döngə, 320px–1440px arası üfüqi daşma yoxdur |
| **Animasiyalar** | CDN-dən gələn ScrollReveal asılılığı, marquee-də tikiş/atlama, dayandırma imkanı yox idi | `IntersectionObserver`, `translate3d` + dəqiq `calc(-50% - gap/2)`, hover/focus zamanı avtomatik pause, pause düyməsi, `prefers-reduced-motion` |
| **Oxunaqlılıq** | `#767268` kontrastı sərhəddə, uzun sətirlər, kiçik mətnlər | Tündləşdirilmiş `#55524e` (WCAG AA), `max-width: 62ch`, 1.65–1.75 sətir aralığı, balanslaşdırılmış başlıqlar (`text-wrap: balance`), tünd temada ayrıca yoxlanılmış kontrast |
| **Performans** | 2 MB+ PNG/JPG, Remixicon + ScrollReveal + Google Fonts CDN-ləri | WebP + fallback, öz-host Poppins, inline SVG, CDN-lər silindi, `preload`, `fetchpriority="high"`, `loading="lazy"` (lazımsız yerlər istisna), `_headers` keşləmə |
| **Funksionallıq** | Bütün düymələr və formalar boş idi | Booking + subscribe API-ləri (Pages Functions + KV), honeypot, server validasiyası, `locale` üzrə lokalizə edilmiş cavablar, offline zamanı WhatsApp fallback-i |
| **Deploy / CI** | Deploy konfiqurasiyası yox idi, GitHub Actions secret-ləri yox idi | `wrangler.toml`, `robots.txt`, `sitemap.xml`, `_headers`, `404.html`, `scripts/build.sh`, hər branch push-unda işləyən GitHub Actions workflow (`deploy.yml`); `CLOUDFLARE_API_TOKEN` və `CLOUDFLARE_ACCOUNT_ID` secret-ləri təyin edilib |
| **GitHub repo** | Təsvir boş, homepage linki səhv (`unique-ah5.pages.dev`) idi | Təsvir, homepage (`https://unique-ah5-z83.pages.dev/`) və topic-lər yeniləndi |

---

## ⚡ Lighthouse nəticələri (canlı sayt)

| Kateqoriya | Bal |
| --- | :---: |
| Performance | **97** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |

- **FCP:** 1.2 s · **LCP:** 2.6 s · **TBT:** 0 ms · **CLS:** 0
- **axe-core:** 0 avtomatik əlçatanlıq pozuntusu (WCAG 2.0/2.1/2.2 A, AA + best-practice), 3 dil × 2 tema × 5 ekran ölçüsü yoxlanılıb

### Şəkillərin optimallaşdırılması

| Fayl | Əvvəl | Sonra (WebP) | Qənaət |
| --- | ---: | ---: | ---: |
| `header` | 577 KB (PNG) | 64 KB | ~89% |
| `about` | 430 KB (PNG) | 69 KB | ~84% |
| `fleet-1…12` | 923 KB (JPG) | 391 KB | ~58% |
| **Cəmi** | **~1.93 MB** | **~524 KB** | **~73%** |

---

## 🧱 Texnologiyalar

- **Frontend:** HTML5, CSS3 (custom properties, grid/flex, `clamp()`, `html[data-theme]` rəng sistemi), Vanilla JavaScript (ES2020+, modul yoxdur, IIFE)
- **I18n / tema:** `assets/js/i18n.js` (AZ/EN/RU lüğəti), `assets/js/theme-init.js` (ilk boyamadan əvvəl tema tətbiqi)
- **Backend:** Cloudflare Pages Functions (`functions/api/*.js`) + Cloudflare KV (`UNIQUE_DATA` binding)
- **Deploy:** Cloudflare Pages (`wrangler pages deploy`) + GitHub Actions (`cloudflare/wrangler-action@v3`)
- **Şriftlər:** Poppins 400/500/600/700 (`woff2`, latin + latin-ext, `font-display: swap`)
- **Alətlər:** Playwright (UI/E2E yoxlaması), axe-core (əlçatanlıq auditi), Lighthouse

---

## 📂 Layihə strukturu

```text
.
├── index.html                  # Tək səhifəli sayt (semantik HTML + inline SVG sprite)
├── 404.html                    # Xüsusi 404 səhifəsi (tema dəstəyi ilə)
├── favicon.ico
├── site.webmanifest            # PWA manifest
├── robots.txt
├── sitemap.xml
├── _headers                    # CSP, təhlükəsizlik və keşləmə başlıqları
├── wrangler.toml               # Cloudflare Pages + KV binding konfiqurasiyası
├── package.json                # build / preview / deploy skriptləri
├── scripts/
│   └── build.sh                # Statik saytı dist/ qovluğuna yığır
├── functions/
│   └── api/
│       ├── booking.js          # POST /api/booking — rezervasiya sorğusu
│       └── subscribe.js        # POST /api/subscribe — e-poçt abunəliyi
├── assets/
│   ├── css/styles.css          # Dizayn sistemi, işıqlı/tünd tema, responsivlik, animasiyalar
│   ├── js/
│   │   ├── i18n.js             # AZ / EN / RU mətn lüğəti
│   │   ├── theme-init.js       # İlk boyamadan əvvəl tema seçimi
│   │   └── script.js           # Dil/tema, menyu, reveal, karusel, dialoq, formalar
│   ├── fonts/                  # Öz-host Poppins .woff2 faylları
│   └── images/                 # WebP + orijinal fallback, favicon-lar, OG şəkli
├── docs/screenshots/           # README üçün ekran görüntüləri
├── .github/workflows/deploy.yml
└── .gitignore
```

---

## 🌐 Dil və tema

- **Dil seçimi:** footer-dəki `#language-select` (AZ / EN / RU). Seçim `localStorage.unique-lang`-də saxlanılır; URL-də `?lang=en` ilə də açmaq olar. Bütün mətnlər, meta/OG teqləri, `alt`/`placeholder`/`aria-label`, form xətaları və server mesajları seçilmiş dilə uyğunlaşır.
- **Tema seçimi:** footer-dəki `#theme-toggle` (işıqlı/tünd). Seçim `localStorage.unique-theme`-də saxlanılır; `?theme=dark` parametri də dəstəklənir. İlk yükləmədə `theme-init.js` tema-nı CSS-dən əvvəl tətbiq edir ki, parıltı (FOUC) olmasın. Sistem teması dəyişəndə istifadəçi əl ilə seçim etməyibsə, sayt avtomatik uyğunlaşır.
- **CSP:** hər iki skript self-host-dur və inline script/style istifadə edilmir.

---

## 🚀 Lokal işə salma

Tələblər: **Node.js 20+** (Cloudflare Functions üçün `wrangler` istifadə olunur).

### 1) Sadə statik baxış (API-siz)

```bash
npm run build
python3 -m http.server 8090 --directory dist
# Brauzerdə: http://localhost:8090
```

### 2) Cloudflare Pages dev (Functions + KV ilə)

```bash
npm run build
npx wrangler pages dev dist --port 8788
# Brauzerdə: http://127.0.0.1:8788
```

> Wrangler ilk dəfə `wrangler login` tələb edə bilər. `UNIQUE_DATA` KV binding-i `wrangler.toml`-dan oxunur və lokal rejimdə `.wrangler/state` altında saxlanılır.

---

## ☁️ Cloudflare Pages deploy

Layihə: **`unique-ah5`** → <https://unique-ah5-z83.pages.dev/>

### Manual deploy

```bash
npm run deploy
# = bash scripts/build.sh && npx wrangler pages deploy dist --project-name unique-ah5 --branch main
```

### GitHub Actions ilə avtomatik deploy

`.github/workflows/deploy.yml` **hər branch-a hər push-da** (və əl ilə `workflow_dispatch` ilə) işləyir:

1. `bash scripts/build.sh` ilə `dist/` yığılır.
2. Cloudflare Pages-ə deploy olunur: `main` budağı production deployment, digər budaqlar preview deployment yaradır.
3. Repo secret-ləri təyin edilib: `CLOUDFLARE_API_TOKEN` və `CLOUDFLARE_ACCOUNT_ID` (token dəyəri repoda saxlanılmır).

Secret-ləri yenidən təyin etmək lazım olarsa:

```bash
gh secret set CLOUDFLARE_API_TOKEN -R bahruzmammaddev/Unique-Car-Rental-Page
gh secret set CLOUDFLARE_ACCOUNT_ID -R bahruzmammaddev/Unique-Car-Rental-Page
```

### KV namespace

`wrangler.toml` daxilində `UNIQUE_DATA` adlı KV namespace `functions/api/booking.js` və `functions/api/subscribe.js` tərəfindən istifadə olunur:

```toml
name = "unique-ah5"
compatibility_date = "2026-12-24"
pages_build_output_dir = "dist"

[[kv_namespaces]]
binding = "UNIQUE_DATA"
id = "ff882667874342e39bcd201b383a3ab0"
```

---

## 🔌 API endpoint-ləri

Bütün cavablar JSON-dur (`Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`). Yanlış HTTP metodu → `405`.

Hər iki endpoint `locale` sahəsini qəbul edir: `"az"` (default), `"en"`, `"ru"`. Cavab mesajları seçilmiş dilə uyğun qaytarılır.

### `POST /api/booking`

```json
{
  "name": "Test User",
  "phone": "+994 50 123 45 67",
  "email": "test@example.com",
  "car": "BMW Z4",
  "pickup": "2027-01-10",
  "returnDate": "2027-01-12",
  "message": "Uşaq oturacağı lazımdır",
  "company": "",
  "locale": "az"
}
```

Uğurlu cavab (`201 Created`):

```json
{
  "ok": true,
  "reference": "UNQ-ABXE-3BD082",
  "message": "Rezervasiya sorğunuz qəbul edildi."
}
```

- Server validasiyası: ad (2–80), telefon (7–15 rəqəm), e-poçt (opsional), avtomobil, tarixlər (`YYYY-MM-DD`, qaytarma > götürmə, keçmiş tarix yox), qeyd (≤500).
- `company` honeypot sahəsi: dolu olarsa sorğu rədd edilir.
- Sorğu KV-də `booking:<REFERENCE>` açarı ilə 90 gün saxlanılır.

### `POST /api/subscribe`

```json
{ "email": "test@example.com", "source": "footer", "locale": "en" }
```

```json
{ "ok": true, "message": "You have been subscribed. Thank you!" }
```

- Eyni e-poçt ilə təkrar müraciət idempotentdir (`200`): `"You are already subscribed. Thank you!"` (dilə uyğun).
- KV açarı: `subscriber:<email>`.

---

## ♿ Əlçatanlıq

- **Klaviatura:** bütün interaktiv elementlər Tab/Shift+Tab ilə əlçatandır; `:focus-visible` üçün aydın kontur (açıq və tünd fonlarda ayrı rəng).
- **Menyu:** `aria-expanded`, `aria-controls`, Escape ilə bağlanır, fokus düyməyə qayıdır, açıq olduqda arxa fon scroll kilidlənir, bağlı olduqda linklər fokus sırasından çıxır (`visibility: hidden`).
- **Dil və tema:** dil dəyişəndə `<html lang>` yenilənir, `aria-label`/`alt`/`placeholder` tərcümə olunur; tema düyməsi `aria-pressed` və görünən mətnlə uyğun accessible name daşıyır.
- **Formalar:** hər sahənin `<label>`-i var, xətalar `aria-describedby` + `aria-invalid` ilə bağlanır, status mesajları `role="status"` / `aria-live="polite"`.
- **Dialoq:** native `<dialog>` (`showModal()`), Escape, backdrop klik, fokusun trigger-ə qaytarılması.
- **Hərəkət:** `prefers-reduced-motion` — karusel dayanır (ürək skrollu qalır), reveal animasiyaları söndürülür, smooth scroll ləğv olunur.
- **Marquee:** WCAG 2.2.2 tələbinə uyğun dayandırma düyməsi + hover/focus pause.
- **Semantika:** skip link, `nav`/`main`/`footer` landmark-ları, `aria-labelledby` ilə bölmə başlıqları, dekorativ ikonlarda `aria-hidden`, mənalı `alt` mətnləri.

---

## 📝 Qeydlər

- Əlaqə məlumatları (`+994 50 123 45 67`, `info@unique.az`) və ünvan demo məqsədlidir — real biznes üçün dəyişdirin.
- Rezervasiya və abunəlik məlumatları Cloudflare KV-də saxlanılır; production istifadəsi üçün real CRM/e-poçt inteqrasiyası, rate limiting və məxfilik siyasəti əlavə edilməlidir.
- `opencode.json` lokal alətlər konfiqurasiyasıdır və `.gitignore` səbəbi ilə repoya daxil edilmir.
