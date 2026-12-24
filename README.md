# A&A Landgate Website

Premium real estate consultancy website for A&A Landgate, Maharashtra.

## Tech Stack
- Pure HTML5 / CSS3 / vanilla JavaScript (single-file SPA)
- Chart.js 4.4.1 (property price trends)
- Google Fonts: Cinzel, Cormorant Garamond, Inter

## Pages
- **Home** — Hero, Why Us, Services, Tech (price chart), Testimonials
- **Listings** — Property listing cards with filter by type (1BHK–4BHK, Commercial, Plot)
- **About Us** — Mission, Vision, Team
- **Sell Property** — Sellers' landing page with enquiry form
- **Blog** — 6 SEO-optimised articles with weekly additions
- **FAQ** — Accordion FAQ
- **Contact Us** — Lead capture form

## Deployment
Hosted on Hostinger. GitHub Actions auto-deploys `index.html` to `public_html/` on push to `main`.

## Where the home page code lives
To keep the home page light (SEO audit: text-to-HTML ratio, page weight, inline JS), its styles and script are **not** inside `index.html`:
- `assets/css/home.css`: all home page CSS (incl. the scroll-reveal motion styles)
- `assets/js/home.js`: all home page JavaScript, **including the listing arrays** `LUXURY_LISTINGS`, `NEW_PROJECTS`, `RESALE_LISTINGS`, `SEARCH_INDEX`, `renderProjectPage` etc.

So "edit `index.html`" below means `assets/js/home.js` for listing data and functions, and `index.html` only for page markup. `python3 _build/build_static.py` reads both files and re-stamps the `?v=` cache-busting hash on `home.css`/`home.js` in `index.html` automatically. Run it after every change, or browsers keep the old cached file for up to a year.

Also at the site root: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `llms.txt` (AI summary of the site; update when major listings change) and `.htaccess` (www redirect, security headers incl. HSTS, compression, caching).

Social profiles (footer on every page + `sameAs` in schema): Facebook https://www.facebook.com/profile.php?id=61595366174215 · Instagram https://www.instagram.com/aa_landgate/

## Privacy Policy, Terms of Use, Disclaimer (go live 1 Aug 2027)
Owner-approved text (24 Dec 2026) is in `_build/legal/privacy-policy.md`, `terms.md`, `disclaimer.md` (`_build/` is never uploaded). `LEGAL_GO_LIVE = datetime.date(2027, 8, 1)` in `_build/build_static.py`: from that date (India time) every build writes `/privacy-policy/`, `/terms/`, `/disclaimer/`, adds them to the sitemap, adds Privacy Policy · Terms of Use · Disclaimer to the footer links row of every page, and adds "By submitting, you agree to our Privacy Policy" under the enquiry, contact and sell forms (inserted into `index.html` / `_build/sections.html` once). Before that date the build does none of this. Preview with `AA_LEGAL_PREVIEW=1` in a scratch copy only; never commit a preview build. A scheduled task publishes them on 1 Aug 2027.

## Adding Property Listings
To add or update a property listing, edit `index.html` — look for the `<!-- LISTINGS PAGE -->` section. Each listing card uses `data-type="1bhk|2bhk|3bhk|4bhk|commercial|plot"` for the filter to work.

**To replace placeholder images:** swap the SVG in `.listing-media-placeholder` with an `<img>` tag pointing to your image URL.

**Categories & property codes:** the Listings page has two tabs — **New Projects** (`#cat-new`, codes `AAL-NP-###`; each project is one entry in the `NEW_PROJECTS` array in `index.html`, which builds its tile on the Listings page and its full detail page at `/#project/<CODE>`) and **Resale** (`#cat-resale`, codes `AAL-RS-###`; each property is one entry in the `RESALE_LISTINGS` array with `cat: 'resale'`, using the same tile + detail page template). Update the tab counts when adding a listing. Media for each listing lives in `assets/listings/<CODE>/` and is shown in a 9:16 reel frame (photos 1080×1920, videos vertical 9:16). Every **Enquire Now** button calls `openEnquiry('<CODE>','<Property name>')`, which opens the form (code, name, contact number, email) and sends it to WhatsApp 9653236410 (and to the Google Sheet once `LEAD_ENDPOINT` is set).

## Weekly Blog
Blog articles are added every Sunday automatically via a Claude scheduled task.

## SEO
- Full meta tags (og, twitter, schema.org RealEstateAgent JSON-LD)
- Dynamic title + description per page (SPA routing)
- Primary keywords: real estate Mumbai, property Thane, flats Navi Mumbai, RERA registered broker Maharashtra

## SEO static pages (run after every listing change)

Google can't index `/#...` URLs, so each listing and section also exists as a real page.
After adding or editing a listing in `index.html` (give it a unique `slug`), run:

    pip install playwright && python3 _build/build_static.py

This regenerates `/projects/<slug>/`, `/listings/`, `/about/`, `/services/`, `/faq/`, `/blog/`,
`/areas/*/`, `assets/css/site.css`, `assets/js/static.js` and `sitemap.xml`. Commit them all.
New area pages and page titles are configured at the top of `_build/build_static.py`.
The Listings, About, Services, FAQ, Blog, Tools, Sell and Contact page content is edited in `_build/sections.html`
(it is no longer part of the home page).

## Search fields for every listing

Every listing (luxury, new project, resale) should carry these so people find it under any name,
both on Google and in the site's own search box:

- `aka` – other names buyers type, e.g. `['JP North Endgame', 'JP North End Game']` (new and luxury
  projects). Shown on the page as "Also known as", added to the schema as `alternateName`, used by
  site search, and used to write an automatic "Is X the same as Y?" FAQ.
- `keys` – extra hidden search words (locality, landmarks, short names), used by site search only.
  Resale listings use `keys` instead of `aka`.
- `metaDesc` – optional hand-written Google snippet. If it's missing, the build writes one from
  the name, first alias, developer, area, configuration, MahaRERA number and 0% brokerage.
- `faqs` – optional `[[question, answer], …]` added to the page's FAQ and FAQ schema.
- A title in `TITLES` in `_build/build_static.py` that starts with the name people search most.

Site search entries for listings are generated automatically from the listing data, so a new
listing never needs a hand-written search entry.

## Multi-sector townships (sector tabs)

A listing can carry a `sectors` array (see AAL-LX-002, Hiranandani × Krisala). Each sector becomes a
tab in a full-width "Explore the Sectors" block below the main grid:
`{ id, name, kicker, title, tagline, text, facts:[[label,value]], prices:[[config, carpet, price]],
priceNote, highlights:[...], photos:[[file, caption]], photoNote, plans:[[file, label, sqft]],
videos:[[file, poster, caption, 'v' for vertical]], rera }` – every part is optional.
All tab content is in the static HTML (Google can read it); `/projects/<slug>/#sector-<id>` opens a tab.
`virtualConnect: '...'` adds a "Virtual Connect" card with an enquiry button near the top of the page.
