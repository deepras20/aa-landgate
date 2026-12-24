"""
Builds the crawlable static pages of www.aalandgate.com from index.html.

  python3 _build/build_static.py        (run from the repo root, after editing listings in index.html)

It loads index.html in headless Chrome (Playwright), renders every listing with the site's own
renderProjectPage() template and writes:
  /projects/<slug>/index.html   one page per Luxury / New Project / Resale listing
  /listings/ /about/ /services/ /faq/ /blog/   static copies of the main sections
  /areas/<slug>/index.html      locality landing pages
  /assets/css/site.css  /assets/js/static.js   shared CSS / JS for the static pages
Listings/About/Services/FAQ/Blog/Tools/Sell/Contact content is edited in _build/sections.html.
  /sitemap.xml
Commit the generated files; the GitHub Action deploys them to Hostinger.
"""
import hashlib, html, json, os, re, socket, subprocess, sys, threading, time, datetime
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tools_content import TOOLS, HUB

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SITE = 'https://www.aalandgate.com'
TODAY = datetime.date.today().isoformat()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

def esc(t): return html.escape(str(t), quote=True)
def w(path, text):
    full = os.path.join(ROOT, path.lstrip('/'))
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(text)
    return full

# --------------------------------------------------------------------------- page-specific SEO copy
TITLES = {
    'AAL-LX-001': 'House of Hiranandani Borivali West | Gorai New Launch, 2 & 3 BHK',
    'AAL-LX-002': 'Hiranandani Krisala Township Hinjewadi | Everlyn, Icon, Colosseum',
    'AAL-NP-002': 'Sunteck SkyPark Mira Road East | 2 & 3 BHK, Floor Plans & RERA',
    'AAL-NP-003': 'Empire Greens Dahisar East | 1, 2 & 3 BHK on S.V. Road',
    'AAL-NP-004': 'Sunteck Belvedere Park Mira Road | 2 & 3 BHK Deck Residences',
    'AAL-NP-005': 'Sonam Mira Crest Mira Road | Ready to Move 2 BHK, OC Received',
    'AAL-NP-006': 'Sethia Marine View Borivali West | Sea-Facing 1 BHK & Jodi Flats',
    'AAL-NP-007': 'Akash Angarika Bhayandar East | 1, 2 & 3 BHK & Offices',
    'AAL-NP-008': 'JP North Endgame Mira Road East | Codename Endgame 2, 3, 4 BHK',
    'AAL-RS-001': 'Sea-View 2,400 sq ft Furnished Flat for Sale in Versova',
    'AAL-RS-002': '2 BHK Flat for Sale in Beverly Park, Mira Road East | 1,024 sq ft',
    'AAL-RS-003': 'Godrej Woodsville Hinjewadi 2 BHK Resale | 750 sq ft, 2 Decks',
    'AAL-RS-004': 'Hiranandani Cloverdale Thane West 2 BHK Resale | 555 sq ft',
    'AAL-RS-005': 'Hiranandani Cloverdale 1+1 BHK Jodi Flat, Thane West | 910 sq ft',
}
LOCALITY = {  # schema addressLocality
    'AAL-LX-001': 'Borivali West', 'AAL-LX-002': 'Hinjewadi, Pune', 'AAL-NP-002': 'Mira Road East', 'AAL-NP-003': 'Dahisar East',
    'AAL-NP-004': 'Mira Road East', 'AAL-NP-005': 'Mira Road East', 'AAL-NP-006': 'Borivali West',
    'AAL-NP-007': 'Bhayandar East', 'AAL-NP-008': 'Mira Road East', 'AAL-RS-001': 'Versova, Andheri West', 'AAL-RS-002': 'Mira Road East', 'AAL-RS-003': 'Hinjewadi, Pune', 'AAL-RS-004': 'Thane West', 'AAL-RS-005': 'Thane West',
}
CAT_NAME = {'luxury': 'Luxury Collection', 'new': 'New Projects', 'resale': 'Resale'}

SECTION_PAGES = {
    'listings': ('/listings/', 'Property Listings in Mira Road, Borivali & Mumbai | A&A Landgate',
                 'Browse MahaRERA-registered luxury homes, new projects and resale flats in Mira Road, Bhayandar, Borivali, Mumbai and Pune. 0% brokerage on new projects.'),
    'about': ('/about/', 'About A&A Landgate | Real Estate Consultants in Mira Road, Mumbai',
              'A&A Landgate is a RERA-registered real estate consultancy in Mira Road East serving buyers, sellers and investors across Mumbai, Thane and Navi Mumbai.'),
    'services': ('/services/', 'Real Estate Services in Mumbai & Mira Road | A&A Landgate',
                 'Residential and commercial buying, selling, NRI and investment advisory, home-loan and legal support across Mumbai, Thane and Mira-Bhayandar.'),
    'faq': ('/faq/', 'Real Estate FAQs – Buying & Selling Property in Mumbai | A&A Landgate',
            'Answers to common questions on buying, selling, brokerage, RERA, home loans and documentation for property in Mumbai, Thane and Mira-Bhayandar.'),
    'blog': ('/blog/', 'Real Estate Blog – Mumbai Property Guides & Market Insights | A&A Landgate',
             'Guides on stamp duty, carpet area, documents, NRI buying, Mumbai Metro and property prices from A&A Landgate.'),
    'sell': ('/sell/', 'Sell Your Property in Mira Road & Mumbai | A&A Landgate',
             'Sell your flat or commercial property in Mira Road, Mumbai or Thane with A&A Landgate: free valuation, verified buyers and full paperwork support.'),
    'contact': ('/contact/', 'Contact A&A Landgate | Real Estate Consultants, Mira Road East',
                'Call or WhatsApp +91 96532 36410, or send an enquiry. A&A Landgate, Poonam Sagar Complex, Mira Road East. We reply within 24 hours.'),
}

AREAS = [
    {
        'slug': 'hinjewadi-pune',
        'title': 'Flats & New Projects in Hinjewadi, Pune | A&A Landgate',
        'h1': 'Flats & New Projects in Hinjewadi, Pune',
        'desc': 'Hiranandani × Krisala Township (Everlyn, Arcadia, Icon, Colosseum) in North Hinjewadi and resale flats at Godrej Woodsville, Hinjewadi Phase 1, Pune.',
        'codes': ['AAL-LX-002', 'AAL-RS-003'],
        'intro': [
            'Hinjewadi is Pune’s largest IT hub, home to the Rajiv Gandhi Infotech Park and thousands of technology jobs. That employment base has made Hinjewadi and the growth corridor to its north one of the most active home-buying and rental markets in western Pune.',
            'North Hinjewadi, around Darumbre and the Kasarsai belt, is where the next wave of planned development is happening. The biggest name here is the 105-acre Hiranandani × Krisala Township, being released in four sectors – Everlyn, Arcadia, Icon and Colosseum – with homes from 2 BHK to 4 BHK and duplexes, and its own racecourse for polo and equestrian sport.',
            'Below are the Hinjewadi homes we currently represent, from new-launch sectors with sector-wise price lists to a high-floor resale flat at Godrej Woodsville. Can’t travel to Pune? We offer a Virtual Connect – a live online presentation of the project with our team.'
        ],
        'points': [
            ('IT hub', 'Rajiv Gandhi Infotech Park (Phases 1–3) and Blue Ridge SEZ make Hinjewadi one of India’s largest technology employment centres.'),
            ('Metro', 'Pune Metro Line 3 (Hinjewadi – Shivajinagar) is the upcoming metro link for the area, with Hinjawadi Phase 1 station about 5–11 km from the Hiranandani × Krisala Township.'),
            ('Road access', 'The Mumbai–Pune Expressway and Mumbai–Bengaluru Highway are close by, putting Mumbai within easy reach.'),
            ('Everyday life', 'Xion Mall, D Mart, Ruby Hall Clinic, Lifepoint Hospital, schools such as VIBGYOR and Mahindra International, and Balewadi High Street nearby.'),
        ],
        'faqs': [
            ('Which new projects are available in Hinjewadi?', 'We represent the Hiranandani × Krisala Township in North Hinjewadi, with four sectors: Everlyn, Arcadia, Icon and Colosseum. Tentative prices start from ₹75.99 Lacs for a 2 BHK in Sector Arcadia.'),
            ('What is the price of Hiranandani Krisala Township, Hinjewadi?', 'Tentative starting prices: Arcadia 2 BHK from ₹75.99 Lacs, Colosseum 2 BHK from ₹93.99 Lacs, Everlyn 3 BHK from ₹1.01 Cr and Icon 3 BHK Ultra from ₹1.37 Cr. Floor rise, view premium, taxes and other charges are extra.'),
            ('Are there resale flats in Hinjewadi?', 'Yes. We have a 750 sq ft 2 BHK with two decks on the 25th floor of Godrej Woodsville, Hinjewadi Phase 1, with a hill view.'),
            ('Can I see a Hinjewadi project without travelling to Pune?', 'Yes. Book a Virtual Connect – a live online presentation with A&A Landgate covering walkthroughs, floor plans, prices and offers.'),
        ],
    },
    {
        'slug': 'mira-road-bhayandar',
        'title': 'New Projects & Flats in Mira Road & Bhayandar | A&A Landgate',
        'h1': 'New Projects & Flats in Mira Road East & Bhayandar East',
        'desc': 'MahaRERA-registered new projects, ready-to-move and resale flats in Mira Road East & Bhayandar East: Sunteck, Sonam, Akash. 0% brokerage on new projects.',
        'codes': ['AAL-NP-002', 'AAL-NP-004', 'AAL-NP-005', 'AAL-NP-007', 'AAL-NP-008', 'AAL-RS-002'],
        'intro': [
            'Mira Road East and Bhayandar East, together known as Mira-Bhayandar, have become one of the most active home-buying markets on Mumbai’s western edge. The area sits just north of Dahisar on the Western Express Highway, with Mira Road and Bhayandar stations on the Western Railway line and the new Metro Line 9 corridor running through it.',
            'Buyers here get far more space for their budget than in the western suburbs further south, along with established neighbourhoods such as Beverly Park, Kashigaon and Indralok, good schools, hospitals and markets. New launches range from compact 1 BHKs to large higher-floor homes in some of the tallest towers in the locality.',
            'Below are the Mira Road and Bhayandar projects and homes we currently represent. Every new project is MahaRERA registered, and A&A Landgate charges 0% brokerage to buyers on new projects. Tap any project for photos, floor plans, amenities, location and its MahaRERA number.',
        ],
        'points': [
            ('Metro Line 9', 'The Dahisar East–Kashigaon section of Metro Line 9 opened in April 2026, with the extension into Mira-Bhayandar via Sai Baba Nagar and Medtiya Nagar planned next.'),
            ('Road access', 'The Western Express Highway connects the area to Borivali, Andheri and the airport, while Ghodbunder Road leads to Thane.'),
            ('Rail', 'Mira Road and Bhayandar stations on the Western Railway line give direct local-train access to Borivali, Andheri and Churchgate.'),
            ('Everyday life', 'Established neighbourhoods with schools, hospitals, malls such as Thakur Mall nearby, markets and parks like Ramdev Park and Shivar Garden.'),
        ],
        'faqs': [
            ('Which new projects are available in Mira Road East?', 'We currently represent Sunteck SkyPark (Beverly Park Road), Sunteck Belvedere Park (on the Western Express Highway) and Sonam Mira Crest (Kashigaon, ready to move), plus Akash Angarika in Bhayandar East. Each project page lists its MahaRERA number, configurations and amenities.'),
            ('Are there ready-to-move flats in Mira Road?', 'Yes. Sonam Mira Crest has received its OC and offers higher-floor 2 BHK homes with immediate possession. We also have resale homes, such as a 1,024 sq ft 2 BHK in Beverly Park.'),
            ('Do you charge brokerage on new projects in Mira Road?', 'No. A&A Landgate charges 0% brokerage to buyers on new projects.'),
            ('How do I visit a project?', 'Use the Enquire Now button on any project page or WhatsApp us on +91 96532 36410, and we will arrange a site visit at your convenience.'),
        ],
    },
    {
        'slug': 'borivali-west-dahisar',
        'title': 'New Projects in Borivali West & Dahisar East | A&A Landgate',
        'h1': 'New Projects in Borivali West & Dahisar East',
        'desc': 'New launches and near-possession homes in Gorai, Borivali West and S.V. Road, Dahisar East: House of Hiranandani, Sethia Marine View, Empire Greens.',
        'codes': ['AAL-LX-001', 'AAL-NP-006', 'AAL-NP-003'],
        'intro': [
            'Borivali West and neighbouring Dahisar East combine the convenience of Mumbai’s western suburbs with rare open views of the Gorai Creek and mangroves. Gorai in Borivali West is seeing a new wave of high-rise residential launches, while S.V. Road in Dahisar East offers homes within walking distance of the railway station and Metro.',
            'This is a mature, well-served part of the city, with established schools, hospitals, malls and markets, and quick access to the Western Express Highway and Link Road. Upcoming infrastructure, including the proposed Coastal Road extension towards Gorai, is adding to buyer interest.',
            'Here are the Borivali and Dahisar projects we currently represent – from a luxury pre-launch to homes nearing possession. Every project is MahaRERA registered, and A&A Landgate charges 0% brokerage to buyers on new projects.',
        ],
        'points': [
            ('Creek & mangrove views', 'Projects in Gorai look over the Gorai Creek and mangroves – a rare, open outlook within Mumbai.'),
            ('Rail & Metro', 'Borivali and Dahisar stations on the Western Railway, with Metro Lines 2A and 7 and the new Line 9 nearby.'),
            ('Road access', 'Link Road, S.V. Road and the Western Express Highway connect the area to the rest of the western suburbs.'),
            ('Everyday life', 'Schools, hospitals, Maxus Mall and other malls, markets and Sanjay Gandhi National Park close by.'),
        ],
        'faqs': [
            ('Which new projects are available in Borivali West?', 'We currently represent House of Hiranandani in Gorai, Borivali West (luxury pre-launch, 2 & 3 BHK deck apartments) and Sethia Marine View near Maxus Mall, Gorai-2 (nearing possession, sea-facing 1 BHK and Jodi homes).'),
            ('Is there a project on S.V. Road, Dahisar East?', 'Yes – Empire Greens on S.V. Road, Dahisar East offers 1, 2 & 3 BHK homes in two 14-storey wings, with Dahisar railway station and Metro within walking distance.'),
            ('Do you charge brokerage on new projects in Borivali?', 'No. A&A Landgate charges 0% brokerage to buyers on new projects.'),
            ('How do I get the latest availability and offers?', 'Use the Enquire Now button on the project page or WhatsApp us on +91 96532 36410.'),
        ],
    },
]

# --------------------------------------------------------------------------- helpers
def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

def serve(port):
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    handler.log_message = lambda *a, **k: None
    httpd = ThreadingHTTPServer(('127.0.0.1', port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def extract_function(src, name):
    m = re.search(r'\nfunction ' + re.escape(name) + r'\s*\(', src)
    if not m: raise SystemExit('function not found: ' + name)
    i = src.index('{', m.end()); depth = 0
    for j in range(i, len(src)):
        c = src[j]
        if c == '{': depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: return src[m.start() + 1:j + 1]
    raise SystemExit('unbalanced: ' + name)

def abs_assets(h):
    return re.sub(r'(src|href|poster)="assets/', r'\1="/assets/', h)

def fix_links(h, code_slug):
    h = abs_assets(h)
    # in-page SPA hooks -> real pages (static.js also maps any remaining onclick)
    h = re.sub(r'href="#project/([A-Z0-9-]+)"', lambda m: 'href="/projects/%s/"' % code_slug.get(m.group(1), ''), h)
    return h

# --------------------------------------------------------------------------- collect from the live template
def collect():
    from playwright.sync_api import sync_playwright
    port = free_port(); httpd = serve(port)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
            pg = b.new_page(viewport={'width': 1366, 'height': 900})
            pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded')
            pg.wait_for_function('typeof renderProjectPage === "function" && document.getElementById("fp-grid") && document.getElementById("fp-grid").children.length > 0', timeout=30000)
            # Listings/About/Services/FAQ/Blog live in _build/sections.html (not on the home page); inject them to render
            sections = open(os.path.join(ROOT, '_build', 'sections.html'), encoding='utf-8').read()
            pg.evaluate('(h) => { document.querySelector("footer").insertAdjacentHTML("beforebegin", h); renderProjectTiles(); }', sections)
            data = pg.evaluate('JSON.parse(JSON.stringify(LUXURY_LISTINGS.concat(NEW_PROJECTS, RESALE_LISTINGS)))')
            rendered = {}
            for p_ in data:
                rendered[p_['code']] = pg.evaluate('(c) => { renderProjectPage(findProject(c)); return document.getElementById("project-root").innerHTML; }', p_['code'])
            sectors = []
            for p_ in data:
                for x in p_.get('sectors') or []:
                    if not x.get('prices'): continue
                    q = pg.evaluate('([c, id]) => { const q = sectorView(findProject(c), id); renderProjectPage(q); return JSON.parse(JSON.stringify(Object.assign(q, {_html: document.getElementById("project-root").innerHTML}))); }', [p_['code'], x['id']])
                    sectors.append(q)
            parts = pg.evaluate('''() => {
                const o = id => { const e = document.getElementById(id); return e ? e.outerHTML : ''; };
                const q = sel => { const e = document.querySelector(sel); return e ? e.outerHTML : ''; };
                return { nav: q('nav'), footer: q('footer'), banner: q('.broadcast-banner'), modal: o('np-modal'), wa: q('.wa-float'),
                         listings: o('listings-page'), about: o('about-page'), services: o('services-page'), faq: o('faq-page'), blog: o('blog-page'),
                         tools: o('tools-page'), sell: o('sell-page'), contact: o('contact-page'),
                         css: [...document.querySelectorAll('style')].map(s => s.textContent).join('\\n'),
                         icon: [...document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]')].map(l => l.outerHTML).join(' ') };
            }''')
            b.close()
    finally:
        httpd.shutdown()
    return data, rendered, parts, sectors

# --------------------------------------------------------------------------- shared assets
def build_assets(parts, src, code_slug, data):
    css = open(os.path.join(ROOT, 'assets', 'css', 'home.css'), encoding='utf-8').read() + '\n' + parts['css']
    # static pages never use the SPA's hidden-page system for their own content
    css += '\n/* static pages */\n.page.active{display:block;}\n.static-faq dt{font-weight:600;color:var(--navy);margin:1rem 0 0.35rem;font-size:15px;}\n.static-faq dd{font-size:14.5px;line-height:1.7;color:var(--text);}\n.static-related{max-width:1200px;margin:0 auto;padding:0 3rem 4rem;}\n.static-related h2{font-family:Cinzel,serif;color:var(--navy);font-size:1.3rem;margin-bottom:1.25rem;}\n.area-points{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}\n.area-points div{background:var(--cream);border:1px solid rgba(201,168,76,0.18);padding:1rem 1.1rem;font-size:14px;line-height:1.6;color:var(--text);}\n.tool-content{background:var(--white,#fff);}\n.tool-content .pd-card a{color:var(--navy);font-weight:600;}\n.tool-related{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;}\n.tool-related a{display:block;border:1px solid rgba(201,168,76,0.3);padding:1rem 1.1rem;text-decoration:none;color:var(--navy);font-size:14px;line-height:1.5;}\n.tool-related a b{display:block;font-family:Cinzel,serif;font-size:13px;margin-bottom:4px;}\n.tool-related a:hover{border-color:var(--gold);}\na.tool-ov-card{display:block;text-decoration:none;}\n.area-points b{display:block;font-family:Cinzel,serif;color:var(--navy);font-size:13px;letter-spacing:1px;margin-bottom:4px;}\n@media(max-width:768px){.static-related{padding:0 1rem 3rem;}.area-points{grid-template-columns:1fr;}}\n'
    css_v = hashlib.md5(css.encode()).hexdigest()[:8]
    w('/assets/css/site.css', css)

    fns = ['toggleMenu', 'closeMobileMenu', 'toggleFaq', 'val', 'showErr', 'npEsc', 'showListingCat',
           'initReel', 'sxShow', 'openEnquiry', 'closeEnquiry', 'submitListingEnquiry',
           'submitLead', 'waLink', 'switchTool', 'inr', 'pct', 'calcEMI', 'calcStampDuty', 'calcRvB', 'calcBudget',
           'tcAutoCalc', 'tcBaseOverride', 'tcUpdateLive', 'calcTotalCost']
    consts = re.search(r"var LEAD_ENDPOINT = [^\n]*\nvar WHATSAPP_FALLBACK = [^\n]*", src).group(0)
    info = {p['code']: {'slug': p['slug'], 'name': p['name'], 'tag': p.get('tag', 'New Launch'), 'location': p['location']} for p in data}
    js = ['/* Generated by tools/build_static.py from index.html – do not edit by hand. */', consts,
          "var PAGE_URL = {home:'/', listings:'/listings/', about:'/about/', services:'/services/', faq:'/faq/', blog:'/blog/', sell:'/sell/', contact:'/contact/', tools:'/tools/', project:'/listings/'};",
          'var PROJECTS = ' + json.dumps(info, ensure_ascii=False) + ';',
          "function showPage(n) { location.href = PAGE_URL[n] || '/'; }",
          "function openProject(c) { if (PROJECTS[c]) location.href = '/projects/' + PROJECTS[c].slug + '/'; }",
          "function backToCat(c) { location.href = '/listings/#' + c; }",
          "function backToNewProjects() { backToCat('new'); }",
          "function openSearch() { location.href = '/'; }",
          "function playVisibleReels() { document.querySelectorAll('[data-reel]').forEach(function(r) { if (r._go) r._go(r._i || 0); }); }",
          "function shareProject(code) { var p = PROJECTS[code]; if (!p) return; var url = 'https://www.aalandgate.com/projects/' + p.slug + '/'; var text = p.name + ' – ' + p.tag + ', ' + p.location + ' (' + code + ')'; if (navigator.share) { navigator.share({ title: text, text: text, url: url }).catch(function(){}); } else { window.open('https://wa.me/?text=' + encodeURIComponent(text + '\\n' + url), '_blank', 'noopener'); } }"]
    for f in fns: js.append(extract_function(src, f))
    js.append("""document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeEnquiry(); });
document.addEventListener('DOMContentLoaded', function() {
  ['np-name', 'np-phone', 'np-email'].forEach(function(id) { var el = document.getElementById(id); if (el) el.addEventListener('input', function() { el.classList.remove('invalid'); var er = document.getElementById('np-err'); if (er) er.style.display = 'none'; }); });
  document.querySelectorAll('[data-reel]').forEach(initReel);
  var sxh = (location.hash || '').match(/^#sector-([a-z0-9-]+)$/); if (sxh) { var sxb = document.querySelector('.sx-tab[data-sx="' + sxh[1] + '"]'); if (sxb) { sxShow(sxb); document.getElementById('sectors').scrollIntoView(); } }
  if (document.getElementById('panel-emi')) { var t = (location.hash || '').slice(1); if (['emi','stamp','rvb','budget','totalcost'].indexOf(t) > -1) switchTool(t); }
  if (document.getElementById('cat-luxury')) { var h = (location.hash || '').slice(1); if (['luxury','new','resale'].indexOf(h) > -1) showListingCat(h); }
});""")
    js.append(open(os.path.join(ROOT, '_build', 'tools_extra.js'), encoding='utf-8').read())
    js = '\n'.join(js) + '\n'
    js_v = hashlib.md5(js.encode()).hexdigest()[:8]
    w('/assets/js/static.js', js)
    return css_v, js_v

# --------------------------------------------------------------------------- page shell
def shell(parts, css_v, js_v, *, path, title, desc, body, og_image='/og-image.jpg', ld=None, og_type='website'):
    url = SITE + path
    ld_html = ''.join('<script type="application/ld+json">%s</script>\n' % json.dumps(x, ensure_ascii=False) for x in (ld or []))
    img = og_image if og_image.startswith('http') else SITE + og_image
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Google Analytics 4 -->
<script>window.addEventListener('load',function(){{setTimeout(function(){{var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-95P11Z55SS';document.head.appendChild(s);}},1200);}});</script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-95P11Z55SS');
function aaTrack(n,p){{try{{gtag('event',n,p||{{}});}}catch(e){{}}}}
document.addEventListener('click',function(e){{var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(/^https:\\/\\/(wa\\.me|api\\.whatsapp\\.com)/.test(h))aaTrack('whatsapp_click',{{link_url:h.split('?')[0]}});else if(/^tel:/.test(h))aaTrack('phone_click',{{link_url:h}});}},true);</script>
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="A&amp;A Landgate">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{img}">
<meta name="geo.region" content="IN-MH">
<meta name="geo.placename" content="Mira Road East, Mumbai, Maharashtra">
<meta name="theme-color" content="#0B1F3A">
{parts['icon']}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500&display=swap"></noscript>
<link rel="stylesheet" href="/assets/css/site.css?v={css_v}">
{ld_html}</head>
<body>
{parts['banner']}
{parts['nav']}
{body}
{parts['footer']}
{parts['modal']}
{parts['wa']}
<script src="/assets/js/static.js?v={js_v}" defer></script>
</body>
</html>
'''

ORG = {'@type': 'RealEstateAgent', '@id': SITE + '/#organization', 'name': 'A&A Landgate', 'url': SITE + '/',
       'sameAs': ['https://www.facebook.com/profile.php?id=61595366174215', 'https://www.instagram.com/aa_landgate/'],
       'telephone': '+91-9653236410', 'address': {'@type': 'PostalAddress', 'streetAddress': 'Shop No 2, D Wing, Happy Home Estate IV, Poonam Sagar Complex',
       'addressLocality': 'Mira Road East', 'addressRegion': 'Maharashtra', 'postalCode': '401107', 'addressCountry': 'IN'}}

def breadcrumb(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList',
            'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}

def faq_ld(qas):
    return {'@context': 'https://schema.org', '@type': 'FAQPage',
            'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qas]}

def fact(p, label):
    for k, v in p.get('facts', []):
        if k.lower() == label.lower(): return v
    return None

def project_faqs(p):
    cat = p.get('cat', 'new'); n = p['name']; qas = []
    qas.append((f'Where is {n} located?', f"{n} is located at {p['location']}." + (' ' + p['mapNote'] if p.get('mapNote') and 'approximate' not in p['mapNote'].lower() else '')))
    cfg = p['config']; carpet = fact(p, 'Carpet Area') or fact(p, 'RERA Carpet Area') or fact(p, 'Area')
    qas.append((f'What configurations are available at {n}?', f'{n} offers {cfg}.' + (f' Carpet area: {carpet}.' if carpet else '')))
    if p.get('rera'):
        qas.append((f'What is the MahaRERA registration number of {n}?', f"{n} is registered with MahaRERA under no. {p['rera']}. You can verify it on maharera.maharashtra.gov.in."))
    pos = fact(p, 'Possession') or fact(p, 'Project Status') or fact(p, 'Status')
    if pos and cat != 'resale':
        qas.append((f'What is the possession status of {n}?', f'{pos}.'))
    if cat == 'resale':
        qas.append((f'What is the asking price of this {n} home?', 'The asking price is shared on inquiry. Contact A&A Landgate for the price, documents and a site visit.'))
    else:
        qas.append((f'What is the price of {n}?', p.get('priceAnswer') or 'Prices are shared on enquiry, as they depend on the floor, view and current offers. Contact A&A Landgate for the latest price sheet and payment plans.'))
        qas.append((f'Does A&A Landgate charge brokerage for {n}?', 'No. A&A Landgate charges 0% brokerage to buyers on new projects.'))
    custom = p.get('faqs') or []
    custom_q = ' '.join(q.lower() for q, a in custom)
    dev = p.get('developer') or ''
    if cat != 'resale' and dev and 'owner' not in dev.lower() and dev.lower() not in n.lower() and 'developer' not in custom_q:
        qas.append((f'Who is the developer of {n}?', f'{n} is developed by {dev}.'))
    aka = p.get('aka') or []
    if aka and 'same as' not in custom_q:
        names = ', '.join(aka[:-1]) + (' and ' if len(aka) > 1 else '') + aka[-1]
        qas.append((f'Is {aka[0]} the same as {n}?', f"Yes. {names} {'are other names' if len(aka) > 1 else 'is another name'} people use when searching for {n} at {p['location']}."))
    qas.extend((q, a) for q, a in custom)
    qas.append((f'How can I book a site visit to {n}?', 'Tap Enquire Now on this page or WhatsApp A&A Landgate on +91 96532 36410, and we will arrange a site visit.'))
    return qas

def video_ld(p, sectors, published='2026-12-22'):
    """VideoObject markup for the walkthrough/launch films on a project page."""
    out, seen, d = [], set(), '/' + p['media']['dir'].lstrip('/')
    for x in sectors or []:
        for v in x.get('videos') or []:
            if v[0] in seen: continue
            seen.add(v[0])
            out.append({'@context': 'https://schema.org', '@type': 'VideoObject', 'name': f"{v[2]} – {p['name']}",
                        'description': f"{v[2]} for {p['name']}, {p['location']}. Presented by A&A Landgate.",
                        'thumbnailUrl': SITE + d + v[1], 'contentUrl': SITE + d + v[0], 'uploadDate': published})
    return out

SECTOR_TITLES = {
    'everlyn': 'Krisala Hiranandani Everlyn Hinjewadi | 3 BHK Price & Floor Plans',
    'arcadia': 'Krisala Hiranandani Arcadia Hinjewadi | 2 & 3 BHK Price List',
    'icon': 'Krisala Hiranandani Icon Hinjewadi | 3 & 4 BHK Ultra & Duplex Price',
    'colosseum': 'Krisala Hiranandani Colosseum Hinjewadi | 2, 3 & 4 BHK Price',
}

def sector_faqs(q):
    x = q['sectors'][0]; n = f"Sector {x['name']} at Hiranandani × Krisala"; tw = q['parentName']
    rows = '; '.join(f'{r[0]} ({r[1]}) – {r[2]}' for r in x['prices'])
    qas = [(f"What is the price of {x['name']} at Hiranandani × Krisala, Hinjewadi?", f"Tentative starting prices for Sector {x['name']} are: {rows}. Floor rise, view premium, taxes and other charges are extra."),
           (f'What configurations are available in {n}?', f"Sector {x['name']} offers {', '.join(r[0] for r in x['prices'])}, with carpet areas from {x['prices'][0][1]} to {x['prices'][-1][1]}."),
           (f'Where is {n} located?', f"{x['name']} is a sector of {tw}, a 105-acre township at {q['location']}."),
           (f'What is the MahaRERA number of {n}?', f"{n} is registered with MahaRERA under {q['rera']}; verify it on maharera.maharashtra.gov.in." if q.get('rera') else f"The MahaRERA registration details for {n} are shared on enquiry."),
           (f"Is Krisala Hiranandani {x['name']} the same as Hiranandani {x['name']}?", f"Yes. Krisala Hiranandani {x['name']}, Hiranandani Krisala {x['name']} and Hiranandani {x['name']} Hinjewadi all refer to Sector {x['name']} of the Hiranandani × Krisala Township in North Hinjewadi, Pune."),
           (f"Can I see {x['name']} without visiting Pune?", 'Yes. Book a Virtual Connect – a live online presentation of the township and this sector with A&A Landgate, covering walkthroughs, floor plans, prices and offers.'),
           (f'Does A&A Landgate charge brokerage for {n}?', 'No. A&A Landgate charges 0% brokerage to buyers on new projects.'),
           (f'How can I book a site visit to {n}?', 'Tap Enquire Now on this page or WhatsApp A&A Landgate on +91 96532 36410, and we will arrange a site visit or a Virtual Connect.')]
    return qas

def auto_desc(p):
    """Search-snippet text for listings without a hand-written metaDesc: leads with the name and its
    aliases, then developer, location, configuration, MahaRERA and the 0% brokerage offer."""
    if p.get('cat') == 'resale':
        return p.get('summary') or p['intro']
    n, dev, aka = p['name'], p.get('developer') or '', p.get('aka') or []
    head = n + (f' ({aka[0]})' if aka else '') + (f' by {dev}' if dev and dev.lower() not in n.lower() else '') + f", {p['area']}"
    parts = [head + '.', f"{p['config']}.", f"MahaRERA {p['rera'].split('|')[0].strip()}." if p.get('rera') else '', '0% brokerage – enquire now.']
    out = ''
    for part in parts:
        if part and len(out) + len(part) + 1 <= 158: out = (out + ' ' + part).strip()
    if len(out) < 90:
        extra = p.get('summary') or ''
        if extra and len(out) + len(extra) + 1 <= 158: out += ' ' + extra
    return out

def card(p):
    lux = p.get('cat') == 'luxury'
    label = 'LUXURY COLLECTION' if lux else esc(p.get('badge') or 'NEW PROJECT')
    return (f'<a class="fp-card" href="/projects/{p["slug"]}/">'
            f'<span class="fp-img"><img src="{p["media"]["dir"] if p["media"]["dir"].startswith("/") else "/" + p["media"]["dir"]}{p["media"]["tile"]}" alt="{esc(p["name"] + " " + p["area"])}" loading="lazy" width="640" height="800">'
            f'<span class="fp-cat{" lux" if lux else ""}">{label}</span></span>'
            f'<span class="fp-body"><span class="np-code"><small>CODE</small>{p["code"]}</span><span class="fp-name">{esc(p["name"])}</span>'
            f'<span class="fp-loc">📍 {esc(p["location"])}</span><span class="fp-cfg">{esc(p["config"])}</span>'
            f'<span class="fp-desc">{esc(p.get("summary", ""))}</span><span class="fp-go">View Details →</span></span></a>')

def cards_row(items):
    return '<div class="fp-grid" style="flex-wrap:wrap;overflow:visible;justify-content:flex-start;">' + ''.join(card(x) for x in items) + '</div>'

# --------------------------------------------------------------------------- build

# ---------------------------------------------------------------- legal pages
# Privacy Policy, Terms of Use and Disclaimer (text in _build/legal/*.md, approved by the owner
# on 24 Dec 2026). They go live on LEGAL_GO_LIVE: before that date the build publishes nothing
# and adds no links. From that date (India time) every build writes /privacy-policy/, /terms/,
# /disclaimer/, adds them to the sitemap, links them in the footer of every page and adds a
# Privacy Policy line under each enquiry form. Preview early with AA_LEGAL_PREVIEW=1 (never commit that build).
LEGAL_GO_LIVE = datetime.date(2027, 8, 1)
LEGAL_PAGES = [('privacy-policy', 'Privacy Policy'), ('terms', 'Terms of Use'), ('disclaimer', 'Disclaimer')]

def legal_live():
    ist_today = (datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30)).date()
    return ist_today >= LEGAL_GO_LIVE or os.environ.get('AA_LEGAL_PREVIEW') == '1'

def md_inline(t):
    t = esc(t)
    t = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', lambda m: '<a href="%s">%s</a>' % (m.group(2), m.group(1)), t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', t)
    return t

def md_to_html(md):
    out, para, lst = [], [], None
    def flush():
        nonlocal para, lst
        if para: out.append('<p>%s</p>' % md_inline(' '.join(para))); para = []
        if lst: out.append('<%s>%s</%s>' % (lst[0], ''.join('<li>%s</li>' % md_inline(i) for i in lst[1]), lst[0])); lst = None
    for line in md.split('\n'):
        l = line.strip()
        if not l: flush(); continue
        m = re.match(r'^(#{2,4})\s+(.*)', l)
        if m: flush(); out.append('<h%d>%s</h%d>' % (len(m.group(1)), md_inline(m.group(2)), len(m.group(1)))); continue
        m = re.match(r'^(-|\d+\.)\s+(.*)', l)
        if m:
            if para: out.append('<p>%s</p>' % md_inline(' '.join(para))); para = []
            kind = 'ul' if m.group(1) == '-' else 'ol'
            if not lst or lst[0] != kind:
                if lst: flush()
                lst = (kind, [])
            lst[1].append(m.group(2)); continue
        if lst: flush()
        para.append(l)
    flush()
    return '\n'.join(out)

def read_legal(slug):
    raw = open(os.path.join(ROOT, '_build', 'legal', slug + '.md'), encoding='utf-8').read()
    m = re.match(r'^---\n(.*?)\n---\n(.*)$', raw, re.S)
    meta = dict(re.findall(r'^(\w+):\s*(.*)$', m.group(1), re.M))
    return meta, m.group(2)

def apply_legal_links():
    """From the go-live date, add the legal links to the page sources (idempotent)."""
    if not legal_live():
        return
    ip = os.path.join(ROOT, 'index.html'); sp = os.path.join(ROOT, '_build', 'sections.html')
    h = open(ip, encoding='utf-8').read()
    if 'class="legal-link"' not in h:
        links = ''.join('\n        <a class="legal-link" href="/%s/">%s</a>' % (sl, nm) for sl, nm in LEGAL_PAGES)
        h = h.replace('        <a href="/contact/">Contact</a>\n      </div>', '        <a href="/contact/">Contact</a>' + links + '\n      </div>', 1)
        assert 'class="legal-link"' in h, 'footer links row not found in index.html'
    note = '<p class="form-consent">By submitting, you agree to our <a href="/privacy-policy/">Privacy Policy</a>.</p>\n'
    if 'class="form-consent"' not in h:
        i = h.index('<button class="submit-btn" type="submit">')
        ls = h.rfind('\n', 0, i) + 1
        h = h[:ls] + h[ls:i] + note + h[ls:]
    open(ip, 'w', encoding='utf-8').write(h)
    s2 = open(sp, encoding='utf-8').read()
    if 'class="form-consent"' not in s2:
        for bid in ('sell-submit', 'contact-submit'):
            i = s2.index('<button type="submit" class="submit-btn" id="%s">' % bid)
            ls = s2.rfind('\n', 0, i) + 1
            s2 = s2[:ls] + s2[ls:i] + note + s2[ls:]
        open(sp, 'w', encoding='utf-8').write(s2)

def write_legal_pages(parts, css_v, js_v, urls):
    if not legal_live():
        return
    for slug, name in LEGAL_PAGES:
        meta, md = read_legal(slug)
        path = '/%s/' % slug
        others = ' &nbsp;·&nbsp; '.join('<a href="/%s/">%s</a>' % (s2, n2) for s2, n2 in LEGAL_PAGES if s2 != slug)
        body = f"""<div class="page active">
<div class="page-header" style="padding-top:8rem;">
  <div class="pd-crumb"><a href="/">Home</a> &nbsp;›&nbsp; {esc(meta['h1'])}</div>
  <span class="section-tag-light">A&amp;A Landgate · MahaRERA Reg. No. A011332604622</span>
  <h1>{esc(meta['h1'])}</h1>
</div>
<div class="pd-wrap"><article class="pd-card legal-body">
{md_to_html(md)}
<p class="legal-more">Also read: {others}</p>
</article></div></div>"""
        ld = [breadcrumb([('Home', '/'), (meta['h1'], path)]),
              {'@context': 'https://schema.org', '@type': 'WebPage', 'name': meta['h1'], 'url': SITE + path,
               'datePublished': LEGAL_GO_LIVE.isoformat(), 'publisher': {'@id': SITE + '/#organization'}}]
        w(path + 'index.html', shell(parts, css_v, js_v, path=path, title=meta['title'], desc=meta['desc'], body=body, ld=ld))
        urls.append((path, 0.3))

def stamp_home_assets():
    """The home page's CSS and JS live in assets/css/home.css and assets/js/home.js (kept out of
    index.html so the page stays light). Stamp their ?v= with a content hash so browsers pick up edits."""
    ip = os.path.join(ROOT, 'index.html')
    h = open(ip, encoding='utf-8').read()
    for rel in ('assets/css/home.css', 'assets/js/home.js'):
        v = hashlib.md5(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:8]
        h = re.sub(r'/' + re.escape(rel) + r'\?v=[0-9a-z]+', '/' + rel + '?v=' + v, h)
    open(ip, 'w', encoding='utf-8').write(h)

def main():
    apply_legal_links()
    stamp_home_assets()
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read() + '\n' + open(os.path.join(ROOT, 'assets', 'js', 'home.js'), encoding='utf-8').read()
    data, rendered, parts, sector_views = collect()
    code_slug = {p['code']: p['slug'] for p in data}
    for p in data:
        for oc in p.get('oldCodes', []): code_slug[oc] = p['slug']
    for k in ('nav', 'footer', 'modal', 'listings', 'about', 'services', 'faq', 'blog', 'tools', 'sell', 'contact'):
        parts[k] = fix_links(parts[k], code_slug)
    # nav: no search overlay on static pages; nothing marked active by default
    parts['nav'] = re.sub(r'\s*<button class="nav-search-btn".*?</button>', '', parts['nav'], flags=re.S).replace(' class="active"', '')
    css_v, js_v = build_assets(parts, src, code_slug, data)
    urls = []

    # ---- project pages
    by_cat = {}
    for p in data: by_cat.setdefault(p.get('cat', 'new'), []).append(p)
    for p in data:
        code, cat = p['code'], p.get('cat', 'new')
        body_html = fix_links(rendered[code], code_slug)
        qas = project_faqs(p)
        faq_html = '<section class="pd-card"><h3>Frequently Asked Questions</h3><dl class="static-faq">' + ''.join(f'<dt>{esc(q)}</dt><dd>{esc(a)}</dd>' for q, a in qas) + '</dl></section>'
        body_html = body_html.replace('<section class="pd-cta">', faq_html + '<section class="pd-cta">', 1)
        others = [x for x in data if x['code'] != code and x.get('cat', 'new') != 'resale'] if cat != 'resale' else [x for x in data if x['code'] != code]
        same = [x for x in others if LOCALITY.get(x['code'], '').split(',')[0] == LOCALITY.get(code, '').split(',')[0]]
        related = (same + [x for x in others if x not in same])[:4]
        rel_html = f'<section class="static-related"><h2>More {"Properties" if cat == "resale" else "Projects"} You May Like</h2>{cards_row(related)}</section>'
        body = f'<div id="project-page" class="page active"><div id="project-root">{body_html}</div>{rel_html}</div>'
        path = f'/projects/{p["slug"]}/'
        title = TITLES.get(code, f'{p["name"]}, {p["area"]}')
        if len(title) <= 50: title += ' | A&A Landgate'  # Google shows the site name separately; keep titles ~65 chars
        desc = p.get('metaDesc') or auto_desc(p)
        if len(desc) > 158: desc = desc[:155].rsplit(' ', 1)[0] + '…'
        imgs = [SITE + '/' + p['media']['dir'].lstrip('/') + ph[0] for ph in p['media']['photos'][:6]]
        place = {'@context': 'https://schema.org', '@type': 'Apartment' if cat == 'resale' else 'ApartmentComplex',
                 'name': p['name'], 'description': p.get('summary') or p['intro'], 'url': SITE + path, 'image': imgs,
                 'address': {'@type': 'PostalAddress', 'streetAddress': p['location'], 'addressLocality': LOCALITY.get(code, p['area']),
                             'addressRegion': 'Maharashtra', 'addressCountry': 'IN'},
                 'amenityFeature': [{'@type': 'LocationFeatureSpecification', 'name': a, 'value': True} for a in (p.get('amenities') or [])[:12]],
                 'provider': ORG}
        if p.get('aka'): place['alternateName'] = p['aka']
        if not place['amenityFeature']: del place['amenityFeature']
        ld = [breadcrumb([('Home', '/'), ('Listings', '/listings/'), (CAT_NAME[cat], '/listings/#' + cat), (p['name'], path)]), place, faq_ld(qas)]
        if p.get('sectors'): ld += video_ld(p, p['sectors'])
        tile = '/' + p['media']['dir'].lstrip('/') + p['media']['tile']
        w(path + 'index.html', shell(parts, css_v, js_v, path=path, title=title, desc=desc, body=body, og_image=tile, ld=ld))
        urls.append((path, 0.9 if cat != 'resale' else 0.8))

    # ---- sector pages of multi-sector listings (e.g. /projects/<township>/everlyn/)
    for q in sector_views:
        x = q['sectors'][0]; parent = q['parentSlug']; path = f"/projects/{parent}/{x['id']}/"
        body_html = fix_links(q['_html'], code_slug)
        qas = sector_faqs(q)
        faq_html = '<section class="pd-card"><h3>Frequently Asked Questions</h3><dl class="static-faq">' + ''.join(f'<dt>{esc(a)}</dt><dd>{esc(b_)}</dd>' for a, b_ in qas) + '</dl></section>'
        body_html = body_html.replace('<section class="pd-cta">', faq_html + '<section class="pd-cta">', 1)
        sibs = [y for y in sector_views if y['parentSlug'] == parent and y['sectors'][0]['id'] != x['id']]
        sib_html = ''.join(f'<a href="/projects/{parent}/{y["sectors"][0]["id"]}/"><b>Sector {esc(y["sectors"][0]["name"])}</b>{esc(", ".join(r[0] for r in y["sectors"][0]["prices"]))} · from {esc(y["sectors"][0]["prices"][0][2])}</a>' for y in sibs)
        rel_html = (f'<section class="static-related"><h2>Other Sectors of {esc(q["parentName"])}</h2><div class="tool-related">{sib_html}'
                    f'<a href="/projects/{parent}/"><b>All four sectors</b>Township overview, location & videos</a></div></section>')
        body = f'<div id="project-page" class="page active"><div id="project-root">{body_html}</div>{rel_html}</div>'
        title = SECTOR_TITLES.get(x['id'], f"{q['name']}, {q['area']}")
        rows = ', '.join(f"{r[0]} {r[2].replace(' onwards', '')}" for r in x['prices'][:2])
        desc = f"Krisala Hiranandani {x['name']}, North Hinjewadi, Pune: {rows} onwards. Floor plans, photos & videos. Book a Virtual Connect."
        if len(desc) > 158: desc = f"Krisala Hiranandani {x['name']}, North Hinjewadi, Pune: {rows} onwards. Floor plans, photos & videos."
        if len(desc) > 158: desc = desc[:155].rsplit(' ', 1)[0] + '…'
        d = '/' + q['media']['dir'].lstrip('/')
        imgs = [SITE + d + ph[0] for ph in (x.get('photos') or [])[:6]] or [SITE + d + ph[0] for ph in q['media']['photos'][:6]]
        place = {'@context': 'https://schema.org', '@type': 'ApartmentComplex', 'name': f"Sector {x['name']}, {q['parentName']}", 'alternateName': q['aka'],
                 'description': x['text'], 'url': SITE + path, 'image': imgs,
                 'address': {'@type': 'PostalAddress', 'streetAddress': q['location'], 'addressLocality': LOCALITY.get(q['code'], q['area']), 'addressRegion': 'Maharashtra', 'addressCountry': 'IN'},
                 'containedInPlace': {'@type': 'Place', 'name': q['parentName'], 'url': SITE + f'/projects/{parent}/'},
                 'amenityFeature': [{'@type': 'LocationFeatureSpecification', 'name': a, 'value': True} for a in (x.get('highlights') or [])[:12]], 'provider': ORG}
        ld = [breadcrumb([('Home', '/'), ('Listings', '/listings/'), (CAT_NAME[q.get('cat', 'new')], '/listings/#' + q.get('cat', 'new')), (q['parentName'], f'/projects/{parent}/'), (f"Sector {x['name']}", path)]),
              place, faq_ld(qas)] + video_ld(q, [x])
        og = d + (x['photos'][0][0] if x.get('photos') else q['media']['tile'])
        w(path + 'index.html', shell(parts, css_v, js_v, path=path, title=title, desc=desc, body=body, og_image=og, ld=ld))
        urls.append((path, 0.9))

    # ---- section pages
    for key, (path, title, desc) in SECTION_PAGES.items():
        sec = parts[key].replace('class="page"', 'class="page active"', 1)
        ld = [breadcrumb([('Home', '/'), (title.split(' | ')[0].split(' – ')[0], path)])]
        if key in ('faq', 'sell'):
            qs = re.findall(r'<div class="faq-q\b[^"]*"[^>]*>(.*?)</div>\s*<div class="faq-a\b[^"]*"[^>]*>(.*?)</div>', sec, re.S)
            qs = [(re.sub('<[^>]+>', '', q).strip(), re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', a)).strip()) for q, a in qs]
            qs = [(html.unescape(re.sub(r'[+−]\s*$', '', q).strip()), html.unescape(a)) for q, a in qs if q and a]
            if qs: ld.append(faq_ld(qs))
        if key == 'contact':
            ld.append(dict({'@context': 'https://schema.org'}, **ORG, image=SITE + '/og-image.jpg', areaServed=['Mira Road', 'Bhayandar', 'Borivali', 'Dahisar', 'Mumbai', 'Thane']))
        if key == 'tools':
            ld.append({'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Free property calculators',
                       'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'url': SITE + '/tools/#' + a}
                                           for i, (a, n) in enumerate([('emi', 'Home Loan EMI Calculator'), ('stamp', 'Maharashtra Stamp Duty Calculator'), ('rvb', 'Rent vs Buy Calculator'), ('budget', 'Home Budget Planner'), ('totalcost', 'Total Cost of Buying Calculator')])]})
        if key == 'listings':
            ld.append({'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'A&A Landgate property listings',
                       'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': SITE + '/projects/' + p['slug'] + '/', 'name': p['name']} for i, p in enumerate(data)]})
        w(path + 'index.html', shell(parts, css_v, js_v, path=path, title=title, desc=desc, body=sec, ld=ld))
        urls.append((path, 0.9 if key == 'listings' else 0.8 if key == 'tools' else 0.7))

    # ---- calculator pages (/tools/ hub + one page per calculator)
    panel_src = open(os.path.join(ROOT, '_build', 'sections.html'), encoding='utf-8').read() + open(os.path.join(ROOT, '_build', 'tools_extra.html'), encoding='utf-8').read()
    def panel(key):
        m = re.search(r'<div class="tools-wrap" id="panel-%s"[^>]*>' % key, panel_src); i = m.start(); depth = 0
        for t in re.finditer(r'<div\b|</div>', panel_src[i:]):
            depth += 1 if t.group(0) == '<div' else -1
            if depth == 0:
                h = panel_src[i:i + t.end()]
                return fix_links(re.sub(r'(id="panel-%s" style="[^"]*?);?display:none;?' % key, r'\1', h, count=1), code_slug)
    by_key = {t['key']: t for t in TOOLS}
    def tool_card(t):
        return (f'<a class="tool-ov-card" href="/tools/{t["slug"]}/"><div class="tool-ov-icon">{t["icon"]}</div>'
                f'<h4>{t["name"]}</h4><p>{t["card"]}</p><div class="tool-ov-link">Use Calculator →</div></a>')
    def faq_html(qas):
        return '<dl class="static-faq">' + ''.join(f'<dt>{esc(q)}</dt><dd>{esc(a)}</dd>' for q, a in qas) + '</dl>'
    def webapp(t, path):
        return {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': html.unescape(t['name']), 'url': SITE + path,
                'description': html.unescape(t['desc']), 'applicationCategory': 'FinanceApplication', 'operatingSystem': 'Any',
                'browserRequirements': 'Requires JavaScript', 'inLanguage': 'en-IN', 'isAccessibleForFree': True,
                'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR'}, 'provider': ORG}
    for t in TOOLS:
        path = f'/tools/{t["slug"]}/'
        qas = [(html.unescape(q), html.unescape(a)) for q, a in t['faqs']]
        wrap = lambda h: re.sub(r'(<table class="pd-table">.*?</table>)', r'<div class="pd-table-wrap">\1</div>', h, flags=re.S)
        secs = ''.join(f'<section class="pd-card"><h2 style="font-family:Cinzel,serif;color:var(--navy);font-size:1.15rem;margin-bottom:1rem;">{h}</h2>{wrap(b)}</section>' for h, b in t['sections'])
        rel = ''.join(f'<a href="/tools/{by_key[k]["slug"]}/"><b>{by_key[k]["icon"]} {by_key[k]["name"]}</b>{by_key[k]["card"]}</a>' for k in t['related'])
        arts = ''.join(f'<li><a href="{u}">{n}</a></li>' for n, u in t['articles'])
        body = f'''<div class="page active" style="background:var(--navy);">
<div class="page-header" style="padding-top:8.5rem;">
  <div class="pd-crumb" style="color:rgba(255,255,255,0.6);margin-bottom:0.75rem;"><a href="/" style="color:inherit;">Home</a> &nbsp;›&nbsp; <a href="/tools/" style="color:inherit;">Calculators</a> &nbsp;›&nbsp; {t["name"]}</div>
  <span class="section-tag-light">Free · No Sign-Up · Updated {datetime.date.today().strftime("%b %Y")}</span>
  <h1>{t["h1"]}</h1>
  <p>{t["lead"]}</p>
</div>
{panel(t["key"])}
</div>
<div class="tool-content pd-wrap"><div style="max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:1.5rem;">
{secs}
<section class="pd-card"><h2 style="font-family:Cinzel,serif;color:var(--navy);font-size:1.15rem;margin-bottom:1rem;">Frequently Asked Questions</h2>{faq_html(qas)}</section>
<section class="pd-card"><h2 style="font-family:Cinzel,serif;color:var(--navy);font-size:1.15rem;margin-bottom:1rem;">More Free Calculators</h2><div class="tool-related">{rel}</div>
  <p style="margin-top:1.25rem;font-size:14px;">Further reading:</p><ul style="font-size:14px;line-height:1.9;">{arts}</ul>
  <p style="margin-top:0.75rem;font-size:14px;"><a href="/tools/">See all property calculators →</a></p></section>
<section class="pd-cta"><p>Looking for a home in Mira Road, Bhayandar, Borivali or Dahisar? MahaRERA-registered projects, 0% brokerage on new projects.</p>
  <div class="pd-cta-btns"><a class="pd-btn-line" href="/listings/" style="text-decoration:none;display:inline-block;">Browse Listings</a>
  <a class="pd-btn-line" href="/contact/" style="text-decoration:none;display:inline-block;">Talk to an Advisor</a></div></section>
<p style="font-size:12px;color:var(--muted);">Results are estimates for guidance only, based on rules checked in {datetime.date.today().strftime("%B %Y")}. They are not financial, tax or legal advice.</p>
</div></div>'''
        ld = [breadcrumb([('Home', '/'), ('Calculators', '/tools/'), (html.unescape(t['name']), path)]), webapp(t, path), faq_ld(qas)]
        ttl = html.unescape(t['title']); ttl = ttl + ' | A&A Landgate' if len(ttl) <= 50 else ttl
        w(path + 'index.html', shell(parts, css_v, js_v, path=path, title=ttl, desc=html.unescape(t['desc']), body=body, ld=ld))
        urls.append((path, 0.8))
    # hub
    hub_q = HUB['faqs']
    body = f'''<div class="page active" style="background:var(--navy);min-height:60vh;">
<div class="page-header" style="padding-top:8.5rem;">
  <div class="pd-crumb" style="color:rgba(255,255,255,0.6);margin-bottom:0.75rem;"><a href="/" style="color:inherit;">Home</a> &nbsp;›&nbsp; Calculators</div>
  <span class="section-tag-light">Completely Free · No Login Required</span>
  <h1>{HUB["h1"]}</h1>
  <p>{HUB["lead"]}</p>
</div>
<div class="tools-wrap" style="padding-top:2rem;"><div class="tools-overview">{"".join(tool_card(t) for t in TOOLS)}</div></div>
</div>
<div class="tool-content pd-wrap"><div style="max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:1.5rem;">
<section class="pd-card"><h2 style="font-family:Cinzel,serif;color:var(--navy);font-size:1.15rem;margin-bottom:1rem;">Frequently Asked Questions</h2>{faq_html(hub_q)}</section>
</div></div>'''
    ld = [breadcrumb([('Home', '/'), ('Calculators', '/tools/')]), faq_ld(hub_q),
          {'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Free property calculators',
           'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': html.unescape(t['name']), 'url': SITE + '/tools/' + t['slug'] + '/'} for i, t in enumerate(TOOLS)]}]
    w('/tools/index.html', shell(parts, css_v, js_v, path='/tools/', title=HUB['title'], desc=HUB['desc'], body=body, ld=ld))
    urls.append(('/tools/', 0.8))

    # ---- area pages
    for a in AREAS:
        path = f'/areas/{a["slug"]}/'
        items = [p for c in a['codes'] for p in data if p['code'] == c]
        rows = ''.join(f'<tr><td><a href="/projects/{p["slug"]}/" style="color:var(--navy);font-weight:700;">{esc(p["name"])}</a></td><td>{esc(p["location"])}</td><td>{esc(p["config"])}</td><td>{esc(p.get("status", ""))}</td><td>{esc(p.get("rera") or "Resale")}</td></tr>' for p in items)
        body = f'''<div class="page active">
<div class="page-header" style="padding-top:8rem;">
  <div class="pd-crumb"><a href="/">Home</a> &nbsp;›&nbsp; <a href="/listings/">Listings</a> &nbsp;›&nbsp; {esc(a["h1"])}</div>
  <span class="section-tag-light">Area Guide · MahaRERA Registered Projects</span>
  <h1>{esc(a["h1"])}</h1>
  <p>{esc(a["desc"])}</p>
</div>
<div class="pd-wrap"><div style="max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:1.5rem;">
  <section class="pd-card"><h3>About the Area</h3>{''.join(f'<p class="pd-lead" style="margin-bottom:0.9rem;">{esc(x)}</p>' for x in a["intro"])}</section>
  <section class="pd-card"><h3>Why Buy Here</h3><div class="area-points">{''.join(f'<div><b>{esc(t)}</b>{esc(d)}</div>' for t, d in a["points"])}</div></section>
  <section class="pd-card"><h3>Projects &amp; Homes We Represent</h3>{cards_row(items)}</section>
  <section class="pd-card"><h3>At a Glance</h3><div class="pd-table-wrap"><table class="pd-table"><thead><tr><th>Project</th><th>Location</th><th>Configuration</th><th>Status</th><th>MahaRERA</th></tr></thead><tbody>{rows}</tbody></table></div></section>
  <section class="pd-card"><h3>Frequently Asked Questions</h3><dl class="static-faq">{''.join(f'<dt>{esc(q)}</dt><dd>{esc(x)}</dd>' for q, x in a["faqs"])}</dl></section>
  <section class="pd-cta"><p>Looking for a home here? Tell us your budget and we will shortlist the right options.</p>
    <div class="pd-cta-btns"><button class="np-enquire" type="button" onclick="openEnquiry('AREA-{a["slug"].upper()}','{esc(a["h1"])}')">&#128242; Enquire Now</button>
    <a class="pd-btn-line" href="/listings/" style="text-decoration:none;display:inline-block;">All Listings</a></div></section>
</div></div></div>'''
        ld = [breadcrumb([('Home', '/'), ('Listings', '/listings/'), (a['h1'], path)]), faq_ld(a['faqs']),
              {'@context': 'https://schema.org', '@type': 'ItemList', 'name': a['h1'],
               'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': SITE + '/projects/' + p['slug'] + '/', 'name': p['name']} for i, p in enumerate(items)]}]
        w(path + 'index.html', shell(parts, css_v, js_v, path=path, title=a['title'], desc=a['desc'], body=body, ld=ld))
        urls.append((path, 0.8))

    write_legal_pages(parts, css_v, js_v, urls)

    # ---- sitemap
    blog = sorted(d for d in os.listdir(os.path.join(ROOT, 'blog')) if os.path.isfile(os.path.join(ROOT, 'blog', d, 'index.html')))
    entries = [('/', 1.0)] + urls + [(f'/blog/{d}/', 0.7) for d in blog]
    def lastmod(path):
        f = os.path.join(ROOT, path.lstrip('/'), 'index.html') if path != '/' else os.path.join(ROOT, 'index.html')
        try:
            out = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', f], cwd=ROOT, capture_output=True, text=True).stdout.strip()
            return out or TODAY
        except Exception:
            return TODAY
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for path, pr in entries:
        lm = TODAY if not path.startswith('/blog/') else lastmod(path)
        xml.append(f'  <url><loc>{SITE}{path}</loc><lastmod>{lm}</lastmod><priority>{pr:.1f}</priority></url>')
    xml.append('</urlset>')
    w('/sitemap.xml', '\n'.join(xml) + '\n')
    print(f'Built {len(urls)} pages + sitemap ({len(entries)} URLs)')

if __name__ == '__main__':
    main()
