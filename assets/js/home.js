/* Home page script – moved out of index.html (edit listings etc. here). */
var navMap = {home:0, listings:1, project:1, about:2, sell:3, services:4, blog:5, tools:6, faq:7, contact:8};
var blogPages = ['b1','b2','b3','b4','b5','b6'];

function toggleMenu(btn) {
  var links = document.querySelector('.nav-links');
  if (links) links.classList.toggle('open');
  if (btn) btn.classList.toggle('open');
}
function closeMobileMenu() {
  var links = document.querySelector('.nav-links');
  if (links) links.classList.remove('open');
  var btn = document.querySelector('.nav-toggle');
  if (btn) btn.classList.remove('open');
}

// Sections that have their own crawlable page: always open the real URL (never a # link)
var REAL_URL = { listings: '/listings/', about: '/about/', services: '/services/', faq: '/faq/', blog: '/blog/', sell: '/sell/', contact: '/contact/', tools: '/tools/' };
function projectUrl(p) { return p && p.slug ? '/projects/' + p.slug + '/' : null; }
function showPage(name) {
  closeMobileMenu();
  if (REAL_URL[name]) { location.href = REAL_URL[name]; return; }
  if (name !== 'project' && location.hash.indexOf('#project/') === 0 && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  var titles = {
    home: 'Best Real Estate Agent in Mira Road & Mumbai | A&A Landgate',
    listings: 'Property Listings in Mumbai, Thane & Navi Mumbai | A&A Landgate',
    about: 'About A&A Landgate | Trusted Real Estate Consultants in Maharashtra',
    sell: 'Sell Your Property in Mumbai or Thane | A&A Landgate',
    blog: 'Real Estate Insights & Property Tips | A&A Landgate Blog',
    faq: 'Frequently Asked Questions | A&A Landgate Real Estate',
    contact: 'Contact A&A Landgate | Real Estate Consultants Maharashtra',
    services: 'Real Estate Services by A&A Landgate | Residential, Commercial, NRI, Investment & Advisory Services in Mumbai and Maharashtra',
    tools: 'Free Real Estate Tools — EMI Calculator, Stamp Duty, Rent vs Buy & More | A&A Landgate'
  };
  var descs = {
    home: 'Mira Road\'s best RERA-registered real estate agent. Buy, sell or invest in Mumbai, Thane & Navi Mumbai. 0% brokerage on new projects.',
    listings: 'Browse verified residential and commercial property listings across Mumbai, Thane, Navi Mumbai and Mira-Bhayandar. 1 BHK to 4 BHK flats, plots and commercial spaces.',
    about: 'Learn about A&A Landgate — our story, mission and the team guiding families through real estate decisions in Maharashtra since our founding.',
    sell: 'Sell your residential or commercial property in Mumbai, Thane or Navi Mumbai through A&A Landgate. Expert valuation, wide buyer network, full RERA compliance.',
    blog: 'Read expert insights on Mumbai real estate, property investment tips, market trends across Maharashtra and home-buying guides on the A&A Landgate blog.',
    faq: 'Got questions about buying or selling property in Maharashtra? Find clear answers from A&A Landgate\'s real estate experts.',
    contact: 'Get in touch with A&A Landgate. Call, WhatsApp or fill in the form — our consultants across Mumbai, Thane and Navi Mumbai respond within 24 hours.',
    services: 'Explore A&A Landgate\'s full range of real estate services — residential buying, property selling, commercial spaces, home loans, NRI assistance, investment advisory and RERA-verified deals.',
    tools: 'Free calculators for home buyers in Mumbai, Thane, Navi Mumbai & Mira-Bhayandar. Calculate EMI, Maharashtra stamp duty, compare rent vs buy, plan your property budget and get a valuation estimate.'
  };
  if (titles[name]) { document.title = titles[name]; }
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && descs[name]) { metaDesc.setAttribute('content', descs[name]); }
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  var el = document.getElementById(name + '-page');
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(function(a){ a.classList.remove('active'); });
  var idx = navMap[name];
  if (idx !== undefined) {
    var links = document.querySelectorAll('.nav-links a');
    if (links[idx]) links[idx].classList.add('active');
  }
  window.scrollTo({top: 0, behavior: 'smooth'});
  if (name === 'home') { setTimeout(initChart, 100); }
}

function showBlog(id) {
  closeMobileMenu();
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  var el = document.getElementById(id + '-page');
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(function(a){ a.classList.remove('active'); });
  var links = document.querySelectorAll('.nav-links a');
  if (links[5]) links[5].classList.add('active');
  window.scrollTo({top: 0, behavior: 'smooth'});
}

function toggleFaq(el) {
  var ans = el.nextElementSibling;
  var icon = el.querySelector('.faq-icon');
  var isOpen = ans.classList.contains('open');
  document.querySelectorAll('.faq-a').forEach(function(a){ a.classList.remove('open'); });
  document.querySelectorAll('.faq-icon').forEach(function(s){ s.textContent = '+'; });
  if (!isOpen) {
    ans.classList.add('open');
    icon.textContent = '\u2212';
  }
}

/* ==================== LEAD FORMS → Google Sheet + WhatsApp ====================
   Paste your Google Apps Script Web App URL below (see the setup guide).
   Both forms post here; the script saves the lead to Google Sheets and
   sends a WhatsApp alert through the WhatsApp Business (Cloud) API. */
var LEAD_ENDPOINT = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
var WHATSAPP_FALLBACK = '919653236410';

function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

function submitLead(evt, p) {
  if (evt) evt.preventDefault();
  var form = document.getElementById(p + '-form');
  var btn = document.getElementById(p + '-submit');
  var ok = document.getElementById(p + '-success');
  var err = document.getElementById(p + '-error');
  ok.style.display = 'none'; err.style.display = 'none';

  // Spam trap: real visitors never fill the hidden field
  if (val(p + '-website')) return false;

  var required = ['name', 'phone'];
  var missing = false;
  required.forEach(function(f) {
    var el = document.getElementById(p + '-' + f);
    var bad = !el.value.trim();
    el.classList.toggle('invalid', bad);
    if (bad) missing = true;
  });
  var phoneDigits = val(p + '-phone').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  var emailVal = val(p + '-email');
  var emailOk = !emailVal || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);   // optional, but must be valid if entered
  document.getElementById(p + '-email').classList.remove('invalid');
  if (missing) return showErr(err, 'Please fill in all required fields marked with *.');
  if (!/^[6-9]\d{9}$/.test(phoneDigits)) { document.getElementById(p + '-phone').classList.add('invalid'); return showErr(err, 'Please enter a valid 10-digit mobile number.'); }
  if (!emailOk) { document.getElementById(p + '-email').classList.add('invalid'); return showErr(err, 'Please enter a valid email address, or leave it blank.'); }

  var types = [];
  document.querySelectorAll('input[name="' + p + '-prop"]:checked').forEach(function(ch) { types.push(ch.value); });
  var isSell = (p === 'sell');
  var lead = {
    leadType: isSell ? 'Sell' : 'Buy / Enquiry',
    fullName: val(p + '-name'),
    phone: phoneDigits,
    email: val(p + '-email'),
    location: val(p + '-location'),
    propertyType: types.join(', '),
    rangeLabel: isSell ? 'Expected Price / Value Range' : 'Budget Range',
    range: val(p + '-range'),
    message: val(p + '-message'),
    page: isSell ? 'Sell Property' : 'Contact Us',
    submittedAt: new Date().toISOString()
  };

  // Open WhatsApp with full details
  if (window.aaTrack) aaTrack('generate_lead', { form: isSell ? 'sell' : 'contact' });
  window.open(waLink(lead), '_blank', 'noopener');
  ok.style.display = 'block';
  btn.textContent = isSell ? 'Sent via WhatsApp ✓' : 'Sent via WhatsApp ✓';
  btn.style.background = '#25D366';
  form.reset();
  setTimeout(function() {
    btn.textContent = isSell ? 'Submit Property →' : 'Send Enquiry →';
    btn.style.background = '';
  }, 4000);
  return false;
}

function showErr(el, html) { el.innerHTML = html; el.style.display = 'block'; return false; }

function waLink(lead) {
  var name = lead.fullName;
  var lines = [
    '*New Enquiry — A&A Landgate Website*',
    '─────────────────────',
    '*Type:* ' + (lead.leadType || '—'),
    '*Name:* ' + (name || '—'),
    '*Phone:* +91 ' + (lead.phone || '—'),
    '*Email:* ' + (lead.email || 'Not provided'),
  ];
  if (lead.location) lines.push('*Location:* ' + lead.location);
  if (lead.propertyType) lines.push('*Property Type:* ' + lead.propertyType);
  if (lead.range) lines.push('*' + (lead.rangeLabel || 'Budget') + ':* ' + lead.range);
  if (lead.message) lines.push('*Message:* ' + lead.message);
  lines.push('─────────────────────');
  lines.push('_Submitted via www.aalandgate.com_');
  return 'https://wa.me/' + WHATSAPP_FALLBACK + '?text=' + encodeURIComponent(lines.join('\n'));
}


// LISTINGS: filter by type
function filterListings(type, btn) {
  document.querySelectorAll('.filter-btn').forEach(function(b){ b.classList.remove('active'); });
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.listing-card').forEach(function(card){
    if (type === 'all' || card.getAttribute('data-type') === type) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

// LISTINGS: open WhatsApp directly with property reference
function enquireListing(propertyRef) {
  var text = '*Property Enquiry — A&A Landgate*\n─────────────────────\n*Property:* ' + propertyRef + '\n\nHello, I am interested in this property. Please get in touch with me.\n─────────────────────\n_Via www.aalandgate.com_';
  window.open('https://wa.me/' + WHATSAPP_FALLBACK + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
}

// ==================== NEW PROJECTS DATA ====================
// One entry per new project. The tile on the Listings page and the full
// detail page (www.aalandgate.com/#project/<code>) are both built from this.
var NEW_PROJECTS = [
  {
    code: 'AAL-NP-002',
    aka: ['Sunteck Sky Park', 'Sunteck SkyPark Mira Road', 'Sky Park Mira Road'],
    keys: 'sunteck skypark higher league beverly park mira bhayandar 2 3 bhk',
    slug: 'sunteck-skypark-mira-road-east',
    summary: 'Higher-floor 2 & 3 Bed SkyDeck residences at the tallest towers of Mira-Bhayandar, with an infinity pool about 50 ft up and a European-style retail avenue.',
    developer: 'Sunteck Realty',
    name: 'Sunteck SkyPark',
    area: 'Mira Road (E)',
    location: 'Beverly Park Road, Mira Road (E)',
    config: 'Higher-Floor 2 & 3 Bed SkyDeck Residences',
    badge: 'NEW PROJECT',
    tag: 'New Project',
    status: 'The Higher League',
    headline: 'NEW PROJECT by SUNTECK REALTY in MIRA ROAD EAST 🚨',
    intro: 'Introducing THE HIGHER LEAGUE – Higher Floor Residences at the Tallest Towers of Sunteck SkyPark! 🌆✨',
    openLine: 'Higher Floor Residences at the tallest towers of Mira-Bhayandar!!',
    facts: [['Property Code', 'AAL-NP-002'], ['Developer', 'Sunteck Realty'],
            ['Project Type', 'New Project · Residential'], ['Configuration', 'Higher-floor 2 & 3 Bed SkyDeck Residences'],
            ['Location', 'Beverly Park Road, Mira Road (E)'], ['Project Status', 'Under construction · higher floor residences'],
            ['Towers', 'Tallest towers in Mira-Bhayandar*'], ['Layout', '4 towers (3 registered with MahaRERA)'],
            ['Lifestyle', 'Infinity pool ~50 ft up · G+2 retail avenue'], ['Carpet Area', 'Approx. 646 – 1,051 sq ft (varies by tower)'],
            ['Storeys & Open Space', '48 storeys* · 4.5 acres of open & green spaces'], ['Possession', 'Dec 2029 (SkyPark 1 & 2) · Dec 2030 (SkyPark 3) – MahaRERA'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'P51700050167 | P51700050166 | P51700055703']],
    highlights: [
      ['🏙️', 'Tallest Towers', 'in the Mira-Bhayandar locality*'],
      ['🏡', 'Higher-Floor 2 & 3 Bed SkyDeck Residences', 'with expansive interiors and signature SkyDecks'],
      ['🌊', 'Uninterrupted Vistas', 'of the Arabian Sea, Sanjay Gandhi National Park and the Vipassana Pagoda'],
      ['🏊', 'Infinity Pool', 'approx. 50 ft above ground level'],
      ['🛍️', 'G+2 European-inspired Retail Avenue', '– fashion, lifestyle, gourmet dining and boutique cafés at your doorstep'],
      ['🚇', 'Upcoming Infrastructure', '– Metro Line 7A, Dahisar–Bhayandar Link Road and Coastal Road']
    ],
    residences: 'A rare collection of higher-floor 2 & 3 Bed SkyDeck Residences with uninterrupted views of the Arabian Sea, Sanjay Gandhi National Park and the Vipassana Pagoda. Expansive interiors open onto signature SkyDecks, bringing together sculpted design and breezy outdoor living.',
    band: { title: 'Life for the Rare', big: '2 & 3 Bed', bigLabel: 'Higher-Floor SkyDeck Residences',
      points: [['🌆', '<strong>Expansive city views</strong> that stretch as far as your aspirations'],
               ['☀️', '<strong>Light-filled living</strong> – sunlit spaces through the day'],
               ['🍃', '<strong>Enhanced ventilation</strong> – fresh air that flows naturally'],
               ['🔒', '<strong>Valuable privacy</strong> – exclusivity in every quiet moment'],
               ['🏢', '<strong>Skyline arrival</strong> – come home to stature, every day'],
               ['🌿', '<strong>Open deck spaces</strong> for everyday celebrations']],
      chips: ['Tallest Towers', 'Higher Floors', 'SkyDeck Residences', 'Infinity Pool', 'Retail Avenue', 'Grand Clubhouse'] },
    amenities: ['Infinity Pool & Pool Deck', 'Kids’ Pool', 'Grand Clubhouse', 'Gymnasium', 'Spa & Wellness Rooms', 'Mini Theatre',
                'Multi-Purpose Hall', 'Indoor Games & Sports Lounge', 'CrossFit Training Deck', 'Multi-Sports Court',
                'Yoga / Meditation Area', 'Party Lawn & Deck', 'Amphitheatre', 'Kids’ Play Area & Sand Pit', 'Power Walk Path',
                'Flower Garden', 'Therapeutic Garden', 'Senior Citizens’ Area', 'Barbeque Area', 'Cabana & Shaded Seating',
                'Jain / Hindu Temple', 'G+2 Retail Avenue'],
    layout: { img: 'layout.jpg', caption: 'Master layout plan – Towers 1, 2 & 3 with podium amenities and future development. Indicative only; subject to approvals.' },
    locationPoints: [['📍', '<strong>Site Address:</strong> Sunteck SkyPark, Beverly Park Road, Mira Road (E) – 401 107'],
                     ['🚇', '<strong>Metro Line 7A</strong> to link Mira Road with the airport (CSMIA), connecting Metro Lines 3, 8 &amp; 9'],
                     ['🛣️', '<strong>Dahisar–Bhayandar Link Road</strong> to the Western Express Highway, and the <strong>Coastal Road</strong> from Dahisar to Mira-Bhayandar'],
                     ['🚇', '<strong>Borivali–Thane Tunnel</strong> (11.84 km) and the planned signal-free <strong>MMR Ring Road</strong>']],
    nearby: [['D-Mart', '3 mins'], ['Western Express Highway', '5 mins'], ['Mira Road Railway Station', '5 mins'],
             ['Kanakia RBK School', '5 mins'], ['Bhaktivedanta Hospital', '7 mins'], ['Seven Eleven Club', '7 mins'],
             ['Bhayandar East-West Flyover', '10 mins'], ['Thakur Mall', '15 mins'], ['Ghodbunder – Thane Road', '20 mins']],
    mapQuery: 'Sunteck SkyPark, Beverly Park Road, Mira Road East',
    mapNote: 'Drive times are approximate and depend on traffic.',
    about: { name: 'Sunteck Realty', text: 'One of India’s leading luxury real-estate developers, in business since 2000, with 55+ million sq ft of total development across 30+ landmark projects and zero net debt – including Signature Island at BKC and SunteckCity at ODC Goregaon (W).' },
    opportunity: 'This is your opportunity to own a higher-floor SkyDeck residence at the tallest towers of Mira-Bhayandar!!',
    ctaChips: ['Higher Floors', 'SkyDeck Residences', 'Tallest Towers'],
    rera: 'P51700050167 | P51700050166 | P51700055703',
    reraNote: 'Sunteck SkyPark 1, 2 and 3 are being developed by Sunteck Lifespace Private Limited (promoter) in a phase-wise manner and are registered with MahaRERA vide P51700050167 | P51700050166 | P51700055703. *Tallest towers within the Mira-Bhayandar locality based on a market survey by Propequity. Sunteck SkyPark is a layout of 4 towers, of which 3 are currently registered with MahaRERA. Layout, amenities and specifications are indicative and subject to approvals.',
    media: { dir: 'assets/listings/AAL-NP-002/', tile: 'tile.jpg',
             photos: [['photo-1.jpg', 'The Tallest Towers', 'RENDERED IMAGE'], ['photo-2.jpg', 'Infinity Pool & Clubhouse', 'RENDERED IMAGE'],
                      ['photo-3.jpg', 'SkyDeck Residences', 'RENDERED IMAGE'], ['photo-4.jpg', 'Retail Avenue', 'RENDERED IMAGE'],
                      ['photo-5.jpg', 'Higher-floor living', 'REFERENCE IMAGE']] }
  },
  {
    code: 'AAL-NP-003',
    aka: ['Empire Greens Dahisar', 'Empire Realty Dahisar East'],
    keys: 'empire greens sv road dahisar east 1 2 3 bhk',
    slug: 'empire-greens-dahisar-east',
    summary: '1, 2 & 3 BHK homes across two 14-storey wings on S.V. Road, with a rooftop café, cineplex lounge and Dahisar rail and metro within walking distance.',
    developer: 'Empire Realty',
    name: 'Empire Greens',
    area: 'Dahisar (E)',
    location: 'S.V. Road, Dahisar (E)',
    config: '1, 2 & 3 BHK Residences',
    badge: 'NEW PROJECT',
    tag: 'New Project',
    status: 'Where Nature Meets Connectivity',
    headline: 'NEW PROJECT by EMPIRE REALTY in DAHISAR EAST 🚨',
    intro: 'Introducing EMPIRE GREENS – where nature meets connectivity on S.V. Road, Dahisar East! 🌆✨',
    openLine: 'Thoughtfully planned 1, 2 & 3 BHK homes across two wings and 14 storeys!!',
    facts: [['Property Code', 'AAL-NP-003'], ['Developer', 'Empire Realty'],
            ['Project Type', 'New Project · Residential'], ['Configuration', '1, 2 & 3 BHK'],
            ['RERA Carpet Area', '420 – 1,028 sq ft'], ['Location', 'S.V. Road, Dahisar (E)'],
            ['Building', '2 wings (A & B) · 14 storeys'], ['Lifestyle', 'Rooftop café · Cineplex lounge'],
            ['Sustainability', 'Solar panels · STP · EV charging'], ['Site Address', 'Om Arun CHSL, near DCB Bank'],
            ['Possession', 'Mar 2030 (as per MahaRERA registration)'], ['Nearest Stations', 'Dahisar Rly ~500 m · Metro ~600 m'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'PR1180002501615']],
    highlights: [
      ['🏙️', 'Two Wings, 14 Storeys', '– architecturally striking residences'],
      ['🏡', '1, 2 & 3 BHK Homes', '– 420 to 1,028 sq ft RERA carpet area'],
      ['🛋️', 'Grand Entrance Lobby', 'with handpicked finishes, ambient lighting and bespoke interiors'],
      ['☕', 'Rooftop Open-Air Café', 'with panoramic skyline views'],
      ['🎬', 'Private Cineplex Movie Lounge', 'with plush seating and modern acoustics'],
      ['🌱', 'Green Living', '– solar panels, STP system and EV charging points'],
      ['📍', 'Prime S.V. Road Address', '– Dahisar railway station ~500 m and Dahisar East Metro ~600 m away']
    ],
    residences: 'Two architecturally striking wings rise 14 storeys, blending sophisticated urban living with landscaped greens. Homes range from compact 1 BHKs to spacious 3 BHKs, and every arrival begins in a grand entrance lobby with handpicked finishes, ambient lighting and bespoke interiors.',
    band: { title: 'Smart & Sustainable', big: '14', bigLabel: 'Storeys · Wings A & B',
      points: [['☀️', '<strong>Solar panels</strong>'],
               ['💧', '<strong>STP system</strong> for sewage treatment'],
               ['🔌', '<strong>EV charging points</strong>'],
               ['⚡', '<strong>Adani substation</strong>']],
      chips: ['1, 2 & 3 BHK', '14 Storeys', 'Grand Lobby', 'Rooftop Café', 'Cineplex Lounge', 'EV Charging'] },
    amenities: ['Grand Entrance Lobby', 'Rooftop Open-Air Café', 'Cineplex Movie Lounge', 'Amphitheatre Sit-outs',
                'Kids’ Play Area', 'Toddler Zone with Sit-outs', 'Nature Sit-out Zone', 'Family Swing Court',
                'Swing Deck', 'Party Zone', 'Solar Panels', 'STP System', 'EV Charging Points', 'Adani Substation'],
    layout: { title: 'Typical Floor Plan', img: 'floor-plan.jpg', caption: 'Typical floor plan (10th to 14th floors), Wings A & B. Artist’s impression; subject to approval.' },
    units: { note: 'RERA carpet areas (including balcony where applicable) as per the typical floor plans for the 10th to 14th floors. Some units on the 6th and 7th floors differ (for example, 578 sq ft units on the 6th floor) – details on enquiry.',
      list: [['Wing A', '01', '2 BHK', '740', 'plan-A-01.jpg'], ['Wing A', '02', '3 BHK', '778', 'plan-A-02.jpg'],
             ['Wing A', '03', '3 BHK', '1,028', 'plan-A-03.jpg'], ['Wing A', '04', '2 BHK', '740', 'plan-A-04.jpg'],
             ['Wing B', '01', '2 BHK', '740', 'plan-B-01.jpg'], ['Wing B', '02', '2 BHK', '642', 'plan-B-02.jpg'],
             ['Wing B', '03', '2 BHK', '646', 'plan-B-03.jpg'], ['Wing B', '04', '1 BHK', '420', 'plan-B-04.jpg'],
             ['Wing B', '05', '2 BHK', '679', 'plan-B-05.jpg']] },
    locationPoints: [['📍', '<strong>Site Address:</strong> Empire Greens, Om Arun CHSL, S.V. Road, near DCB Bank, Dahisar (East), Mumbai – 400 068'],
                     ['🚉', '<strong>Rail &amp; Metro at your doorstep</strong> – Dahisar railway station and Dahisar East Metro station within walking distance'],
                     ['🛣️', '<strong>Prime, well-connected neighbourhood</strong> – Western Express Highway about 0.5 km away'],
                     ['🏫', '<strong>Everyday conveniences</strong> – top schools, shopping centres and healthcare facilities nearby']],
    nearby: [['S.V. Road', '0.1 km'], ['Dahisar Railway Station', '500 m'], ['Western Express Highway', '0.5 km'],
             ['Dahisar East Metro Station', '600 m'], ['Sanjeevani World School', '1.1 km'], ['St. Francis School', '1.2 km'],
             ['Thakur Mall', '2.3 km']],
    mapQuery: 'Maratha Colony, S.V. Road, Dahisar East, Mumbai 400068',
    mapNote: 'Distances are approximate, as listed on property portals; the map pin is approximate.',
    about: { name: 'Empire Realty', text: 'Registered office at Tanishka Commercial Premises, Akurli Road, Kandivali (East), Mumbai. Project associates: K. Arch Architects (designing architect), Key Arch (liaisoning architect), M/s. AVP Structural Consultants (RCC), Eco MEP Consultants (MEP) and M/s. ASD Associates (legal).' },
    opportunity: 'This is your opportunity to own a thoughtfully designed home at Empire Greens, S.V. Road, Dahisar East!!',
    ctaChips: ['1, 2 & 3 BHK', 'Rooftop Café', 'Cineplex Lounge'],
    rera: 'PR1180002501615',
    reraNote: 'Empire Greens is registered with MahaRERA under registration no. PR1180002501615. Plans, areas, amenities and facilities are tentative and subject to approval of the concerned authorities; 3D renders, stock images and plans are artist’s impressions.',
    media: { dir: 'assets/listings/AAL-NP-003/', tile: 'tile.jpg',
             photos: [['photo-1.jpg', 'Elevation', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'Entrance Lobby', 'ARTIST’S IMPRESSION'],
                      ['photo-3.jpg', 'Rooftop Open-Air Café', 'ARTIST’S IMPRESSION'], ['photo-4.jpg', 'Cineplex Movie Lounge', 'ARTIST’S IMPRESSION'],
                      ['photo-5.jpg', 'Family Swing Court', 'ARTIST’S IMPRESSION'], ['photo-6.jpg', 'Kids’ Play Area', 'ARTIST’S IMPRESSION']] }
  },
  {
    code: 'AAL-NP-004',
    aka: ['Sunteck Belvedere', 'Belvedere Park Mira Road', 'Sunteck Belvedere Park Mira Bhayandar'],
    keys: 'sunteck belvedere park western express highway mira road deck',
    slug: 'sunteck-belvedere-park-mira-road-east',
    summary: '2 & 3 Bed deck residences in a 50-storey tower on the Western Express Highway, beside one of Mumbai’s largest green landscapes.',
    developer: 'Sunteck Realty',
    name: 'Sunteck Belvedere Park',
    area: 'Mira Road (E)',
    location: 'Western Express Highway, Mira Road (E)',
    config: '2 & 3 Bed Deck Residences',
    badge: 'NEW PROJECT',
    tag: 'New Project',
    status: 'Coming Soon in Mira Road',
    headline: 'NEW PROJECT by SUNTECK REALTY in MIRA ROAD EAST 🚨',
    intro: 'Introducing SUNTECK BELVEDERE PARK – where endless greenery meets expansive living, right on the Western Express Highway! 🌳✨',
    openLine: 'Coming soon in Mira Road – register your interest early!!',
    facts: [['Property Code', 'AAL-NP-004'], ['Developer', 'Sunteck Realty'],
            ['Project Type', 'New Project · Residential'], ['Configuration', '2 & 3 Bed Deck Residences'],
            ['Location', 'On Western Express Highway, Mira Road (E)'], ['Project Status', 'Coming soon'],
            ['Towers', '2 towers · 50 storeys'], ['Land Parcel', '3+ acres'],
            ['Lifestyle Spaces', '50,000+ sq ft'], ['Homes', 'Expansive homes with private decks'],
            ['Nearest Metro', 'Miragaon Metro – about 4 mins'], ['Possession', 'On enquiry'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'PR1331012602464']],
    highlights: [
      ['🏙️', 'The Tallest Tower of Mira Road', '– 2 towers rising 50 storeys'],
      ['🌳', 'Beside one of Mumbai’s largest green landscapes', '– wake up to greenery and birdsong'],
      ['🏡', '2 & 3 Bed Deck Residences', '– expansive homes with private decks'],
      ['🎾', '50,000+ sq ft of Lifestyle Spaces', 'for wellness, recreation and celebration'],
      ['🏊', 'Infinity Pool', 'overlooking the skyline'],
      ['🚇', 'On the Western Express Highway', '– Miragaon Metro station about 4 mins away']
    ],
    residences: 'Expansive 2 & 3 Bed Deck Residences, each with a private deck, set beside one of Mumbai’s largest green landscapes – where endless greenery meets expansive living and every day feels a little more open.',
    band: { title: 'Connected to the City. Committed to the View.', big: '50', bigLabel: 'Storeys · 2 Towers',
      points: [['🌳', '<strong>3+ acres</strong> land parcel'],
               ['🎾', '<strong>50,000+ sq ft</strong> of lifestyle spaces'],
               ['🏡', '<strong>Private decks</strong> in expansive homes'],
               ['🛣️', '<strong>On the Western Express Highway</strong> – 0 mins away']],
      chips: ['Tallest Tower of Mira Road', 'Deck Residences', 'Infinity Pool', 'Football Turf', 'Tennis Court', 'Palatial Banquet'] },
    amenities: ['Infinity Pool overlooking the Skyline', 'Cabana Lounge with Pergola', 'Football Turf', 'Tennis Court',
                'Multipurpose Court', 'Fully Equipped Gymnasium', 'Indoor Games Lounge', 'Palatial Banquet'],
    locationPoints: [['📍', '<strong>Site:</strong> On the Western Express Highway, near Miragaon Metro Station, Mira Road (East)'],
                     ['🚇', '<strong>Miragaon Metro</strong> about 4 mins and <strong>Mira Road railway station</strong> about 9 mins away'],
                     ['🌳', '<strong>Sanjay Gandhi National Park</strong> about 10 mins away']],
    nearby: [['Western Express Highway', '0 mins'], ['Thakur Mall', '3 mins'], ['Decathlon', '3 mins'], ['Miragaon Metro Station', '4 mins'],
             ['Singapore International School', '5 mins'], ['Podar International School', '7 mins'], ['Bhaktivedanta Hospital', '7 mins'],
             ['Orbit Superspeciality Hospital', '7 mins'], ['DMart', '7 mins'], ['Mira Road Railway Station', '9 mins'],
             ['St Xavier’s High School', '10 mins'], ['Sanjay Gandhi National Park', '10 mins']],
    mapQuery: 'Miragaon Metro Station, Western Express Highway, Mira Road East',
    mapNote: 'Map shows the Miragaon Metro area on the Western Express Highway. Travel times are approximate, as published by the developer.',
    about: { name: 'Sunteck Realty', text: 'One of India’s leading luxury real-estate developers, in business since 2000, with 55+ million sq ft of total development across 30+ landmark projects and zero net debt – including Signature Island at BKC and SunteckCity at ODC Goregaon (W).' },
    opportunity: 'Be among the first to explore Sunteck Belvedere Park – the tallest tower of Mira Road, coming soon!!',
    ctaChips: ['Coming Soon', 'Deck Residences', 'Tallest Tower'],
    rera: 'PR1331012602464',
    reraNote: 'Sunteck Belvedere Park is registered with MahaRERA under registration no. PR1331012602464. Photos are representative frames from the developer’s promotional film; amenities and specifications are indicative and subject to approvals.',
    media: { dir: 'assets/listings/AAL-NP-004/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg',
             photos: [['photo-1.jpg', 'Expansive living spaces', 'REPRESENTATIVE IMAGE'], ['photo-2.jpg', 'Open your curtains to greenery', 'REPRESENTATIVE IMAGE'],
                      ['photo-3.jpg', 'Wake up to birds', 'REPRESENTATIVE IMAGE'], ['photo-4.jpg', 'Greenery all around', 'REPRESENTATIVE IMAGE'],
                      ['photo-5.jpg', 'Private deck living', 'REPRESENTATIVE IMAGE'], ['photo-6.jpg', 'Home feels different', 'REPRESENTATIVE IMAGE']] }
  },
  {
    code: 'AAL-NP-005',
    aka: ['Sonam Miracrest', 'Mira Crest Mira Road', 'Sonam Mira Crest Kashigaon'],
    keys: 'sonam miracrest kashigaon ready to move oc received 2 bhk jodi',
    slug: 'sonam-mira-crest-mira-road-east',
    summary: 'OC received – ready-to-move 2 BHK homes on the 25th to 30th floors of Mira-Bhayandar’s first twin tower, with a sky bridge and sky gym.',
    developer: 'Sonam Group',
    name: 'Sonam Mira Crest',
    area: 'Mira Road (E)',
    location: 'Kashigaon, off Western Express Highway, Mira Road (E)',
    config: '2 BHK · 759–764 sq ft · Jodi options',
    badge: 'READY TO MOVE',
    tag: 'New Project',
    status: 'Ready to Move · OC Received',
    headline: 'MIRA CREST by SONAM GROUP | OC RECEIVED | READY TO MOVE 🚨',
    intro: 'Mira-Bhayandar’s first twin tower – luxe-spacious 2 BHK residences with higher-floor units, immediate possession and fresh-air living, just off the Western Express Highway! 🌆✨',
    openLine: 'Immediate Possession | Limited Inventory',
    facts: [['Property Code', 'AAL-NP-005'], ['Developer', 'Sonam Group'],
            ['Project Type', 'New Project · Residential'], ['Project Status', 'Ready to move · OC received'],
            ['Configuration', '2 BHK · 2+2 Jodi flats available'], ['Carpet Area', '759 – 764 sq ft'],
            ['Available Floors', 'Higher floors (25th – 30th)'], ['Towers', 'Twin towers · 30 storeys'],
            ['Land Parcel', '2.18 acres'], ['Location', 'Kashigaon, off WEH, Mira Road (E)'],
            ['Nearest Metro', 'Within 600 m – about 5 mins’ walk'], ['Possession', 'Immediate'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'P51700019830']],
    highlights: [
      ['🏙️', 'Mira-Bhayandar’s First Twin Tower', '– magnificent 30-storey twin towers'],
      ['🏡', '2 BHK – 759/762 sq.ft.', '| Higher Floor Units (25th to 30th floor)'],
      ['🔑', 'OC Received | Ready to Move', '– Immediate Possession | Limited Inventory'],
      ['🤝', '2+2 Jodi Flats Available', '– Jodi flat option also available'],
      ['🍃', 'Zero Noise | Fresh Air Living', ''],
      ['🚇', 'Metro just 5 mins walking', '– Prime Connectivity'],
      ['🌆', 'Cosmopolitan Project', '']
    ],
    residences: 'Luxe-spacious 2 BHK homes of about 760 sq ft carpet area – optimally planned, with top-notch fixtures and fittings and uninterrupted nature and city views from the higher floors. Families who need more room can combine two homes into a 2+2 Jodi flat.',
    band: { title: 'Closer to the Clouds', big: '100 m', bigLabel: 'Twin towers above ground',
      points: [['🌉', '<strong>Mira Road’s 1st viewing deck</strong> – a landscaped sky bridge about 50 m above ground'],
               ['🏋️', '<strong>10,000+ sq ft Sky Club</strong> &amp; leisure pad, with an exclusive Sky Gym on the 16th floor'],
               ['🛡️', '<strong>4-tier security</strong> systems'],
               ['🌱', '<strong>Eco-friendly</strong> – rainwater harvesting and solar power']],
      chips: ['OC Received', 'Ready to Move', 'Twin Towers', 'Sky Club', 'Jodi Flats', 'Higher Floors'] },
    amenitiesTitle: 'Lifestyle Amenities',
    amenities: ['Exclusive Sky Gym (16th floor)', 'Swimming Pool with Kids’ Section', 'Kids’ Play Area', 'Indoor Games Room', 'Library',
                'Podium Garden', 'Terrace Garden', 'Jogging Track', 'Yoga Area', 'Tai Chi Park', 'Pet Park', 'Life-size Chess',
                'Movie Theatre', 'Banquet', 'Net Cricket', 'Grand Entrance Lobby', 'High-street Retail on Ground Level', 'G+2 Levels of Car Parking'],
    layout: { title: 'Typical Floor Plan', img: 'floor-plan.jpg', caption: 'Typical floor plan – Wings A & B, six 2 BHK homes per floor (759 – 764 sq ft carpet). Artist’s impression; subject to approvals.' },
    units: { note: 'Carpet areas as per the developer’s brochure. 2+2 Jodi combinations are available on select floors – details on enquiry.',
      list: [['2 BHK – Type 1', '', '2 BHK', '759.29', 'plan-type-1.jpg'], ['2 BHK – Type 2', '', '2 BHK', '762.95', 'plan-type-2.jpg']] },
    locationPoints: [['📍', '<strong>Site:</strong> Mira Crest, Kashigaon, off Western Express Highway, Mira Road (E), Mumbai – 401 107'],
                     ['🛣️', '<strong>Western Express Highway</strong> just 500 m away'],
                     ['🚇', '<strong>Metro station within 600 m</strong> – about 5 mins’ walk (Metro Line 9)'],
                     ['🚆', '<strong>Mira Road railway station</strong> within 4 km']],
    nearby: [['Metro Station (Line 9)', '3 mins'], ['Western Express Highway', '3 mins'], ['Mira Road Railway Station', '7 mins'],
             ['Dahisar Metro Station', '8 mins'], ['Domestic Airport', '27 mins'], ['St. Xavier’s High School', '3 mins'],
             ['Singapore International School', '7 mins'], ['N.L. Dalmia Institute', '7 mins'], ['Kanakia RBK International School', '9 mins'],
             ['Saikrupa Hospital', '3 mins'], ['SR Hospital', '5 mins'], ['Bhaktivedanta Hospital', '8 mins'],
             ['The Oaks', '7 mins'], ['Centro Mall, Dahisar', '10 mins'], ['Maxus Mall', '15 mins']],
    mapQuery: 'Kashigaon, Mira Road East, Mumbai',
    mapNote: 'Travel times as per the developer’s brochure (Google Maps); they may vary with traffic.',
    about: { name: 'Sonam Group', text: 'Building in Mira-Bhayandar since 1967 – founded by Shri Mithalal Jain and led with Shri Bharat Jain, the Group is known for quality, customer service and on-time deliveries, and has created several landmarks across Mira-Bhayandar. Mira Crest is designed by Ar. Vivek Bhole.' },
    opportunity: 'Move into Mira-Bhayandar’s first twin tower – immediate possession, limited higher-floor inventory!!',
    ctaChips: ['OC Received', 'Immediate Possession', 'Limited Inventory'],
    rera: 'P51700019830',
    reraNote: 'Mira Crest is the marketing name for Sonam Indradhanush, registered as “Indradhanush” under MahaRERA registration no. P51700019830.',
    media: { dir: 'assets/listings/AAL-NP-005/', tile: 'tile.jpg', youtube: 'YkgZvAofXWc',
             photos: [['photo-1.jpg', 'The Twin Towers', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'Luxurious interiors', 'REPRESENTATIVE IMAGE'],
                      ['photo-3.jpg', 'Terrace garden walking area', 'ARTIST’S IMPRESSION'], ['photo-4.jpg', 'Gymnasium', 'ARTIST’S IMPRESSION'],
                      ['photo-5.jpg', 'Pool with kids’ section', 'ARTIST’S IMPRESSION'], ['photo-6.jpg', 'Life-size chess', 'ARTIST’S IMPRESSION'],
                      ['photo-7.jpg', 'Kids’ play zone', 'ARTIST’S IMPRESSION']] }
  },
  {
    code: 'AAL-NP-006',
    aka: ['Sethia Marineview', 'Sethia Marine View Gorai', 'Sethia Gorai Borivali'],
    keys: 'sethia marine view gorai creek sea facing borivali west 1 bhk jodi',
    slug: 'sethia-marine-view-borivali-west',
    summary: 'Sea-facing 1 BHK & Jodi deck apartments beside Gorai Creek, nearing possession in 2026 – only a few homes left.',
    developer: 'Sethia Infrastructure',
    name: 'Sethia Marine View',
    area: 'Borivali (W)',
    location: 'Gorai Road, Gorai-2, Borivali (W)',
    config: '1, 2 & Jodi BHK Sea-Facing Deck Apartments',
    badge: 'NEARING POSSESSION',
    tag: 'New Project',
    status: 'Nearing Possession 2026',
    headline: 'SETHIA MARINE VIEW | NEARING POSSESSION 2026 💥',
    intro: 'A new residential development in Gorai, Borivali (West) – 1, 2 & Jodi BHK sea-facing deck apartments with unobstructed creek, waterfront and city views! ✨',
    openLine: 'Only a few apartments left!!',
    facts: [['Property Code', 'AAL-NP-006'], ['Developer', 'Sethia Infrastructure'],
            ['Project Type', 'New Project · Residential'], ['Project Status', 'Nearing possession (2026)'],
            ['Configuration', '1 & 2 BHK · Jodi options'], ['Carpet Area', '385 – 672 sq ft (with balcony)'],
            ['Tower', 'Ground + 23 storeys'], ['Homes', 'Sea-facing deck apartments'],
            ['Views', 'Creek, waterfront & city views'], ['Availability', 'Only a few apartments left'],
            ['Location', 'Gorai Road, Gorai-2, Borivali (W)'], ['Landmark', 'Next to Maxus Mall'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'P51800047794']],
    highlights: [
      ['💥', 'Nearing Possession 2026', '– only a few apartments left'],
      ['🏡', '1, 2 & Jodi BHK', 'sea-facing deck apartments'],
      ['🌊', 'Unobstructed Views', '– serene creek view, lifetime waterfront view and premium city view'],
      ['🏢', 'Ground + 23 Storey Tower', 'with a striking elevation'],
      ['🏊', '15+ Lifestyle Amenities', '– infinity pool, creek-facing gym, rooftop garden and more'],
      ['📍', 'Next to Maxus Mall, Gorai-2', '– entertainment just 2 mins away']
    ],
    residences: 'Spacious 1 & 2 Bed homes with private decks, designed to feel open, comfortable and easy to live in – with natural light, thoughtful layouts and open water and city views from every home. Set beside the Gorai Creek in a peaceful neighbourhood with cleaner air, Sethia Marine View is a rare creekside residential address in Mumbai, and with possession near you can see the homes and the views for yourself.',
    band: { title: 'Location Highlights', big: '5 mins', bigLabel: 'to a functional Metro station',
      points: [['🚉', '<strong>Borivali Railway Station</strong> – 15 mins'],
               ['🚇', '<strong>Functional Metro Station</strong> – 5 mins'],
               ['🎬', '<strong>Entertainment</strong> – 2 mins'],
               ['🏫', '<strong>Best Schools &amp; Hospitals</strong> – 10 mins'],
               ['🛍️', '<strong>Close proximity</strong> to shopping, markets and social infrastructure']],
      chips: ['Nearing Possession', 'Sea-Facing Decks', 'Creek View', 'Jodi Options', 'Few Homes Left'] },
    amenities: ['Club House', 'Rooftop Infinity Pool with Cabana Seating', 'Kids’ Lagoon Pool', 'Creek-facing Gymnasium', 'Spa & Steam Room',
                'Banquet Hall with Outdoor Dining Deck', 'Yoga & Meditation Deck', 'Rooftop Terrace Garden', 'Skydeck & Lounge', 'Gazebo',
                'Jogging Track & Reflexology Path', 'Kids’ Play Area', 'Indoor Games Room', 'Modern Gaming Room', 'Guest Room for Visitors',
                'Grand Entrance Lobby', 'Retail at Ground Level', 'Solar Panels'],
    layouts: [{ title: 'Typical Floor Plan', img: 'floor-plan.jpg', caption: 'Typical floor plan, Wings A & B, with RERA carpet, open balcony and total areas per flat. Tap to enlarge.' },
              { title: 'Terrace Plan', img: 'terrace-plan.jpg', caption: 'Rooftop amenities – swimming pool, kids’ lagoon pool, cabana, skydeck, lounge, yoga deck, gazebo, jogging track and terrace garden. Artist’s impression.' }],
    areaTable: { title: 'Configurations & Availability', head: ['Configuration', 'Carpet Area (with balcony)', 'Availability'],
      rows: [['1 BHK', '385 sq ft & 422 sq ft', 'Few homes left'], ['1+1 Jodi', '844 sq ft', 'Jodi possible – on enquiry'],
             ['2 BHK', '596 – 672 sq ft', 'Sold out'], ['1+2 Jodi', '1,027 sq ft', 'Sold out']],
      note: 'Pricing on enquiry. Availability changes quickly – connect with us for the latest inventory.' },
    locationPoints: [['📍', '<strong>Site Address:</strong> Sethia Marine View, Gorai Road, next to Neelam Pride Hotel, Borivali (West), Mumbai – 400 092 (next to Maxus Mall, Gorai-2)'],
                     ['🌊', '<strong>Beside the Gorai Creek</strong> – open water views in a peaceful neighbourhood'],
                     ['🚇', '<strong>Functional Metro station</strong> about 5 mins away, and <strong>Borivali station</strong> about 15 mins'],
                     ['🛣️', '<strong>Proposed Coastal Road exit</strong> nearby, as shown on the developer’s location map']],
    nearby: [['Maxus Cinema', '350 m'], ['HDFC Bank', '400 m'], ['Gorai Bus Depot', '500 m'], ['Dr. Pillai Global School', '600 m'],
             ['Trinity Hospital', '700 m'], ['VIBGYOR Roots & Rise', '700 m'], ['Swami Vivekanand Int. School', '1.2 km'],
             ['Mangal Murti Hospital', '1.2 km'], ['Don Bosco High School', '1.5 km'],
             ['Borivali Station', '3 km'], ['S.V. Road', '3 km'], ['Essel World', '3.5 km'], ['Global Vipassana Pagoda', '4.1 km'],
             ['Raghuleela Mega Mall', '4.7 km']],
    mapQuery: 'Neelam Pride Hotel, Gorai Road, Borivali West, Mumbai',
    mapNote: 'Distances as per the developer’s brochure; the map pin is approximate.',
    about: { name: 'Sethia Infrastructure', text: 'Shaping real estate from Bandra to Borivali for over two decades, with a strong focus on thoughtful design and timely delivery – 25+ years of legacy, 5,000+ happy families and 15+ projects delivered.' },
    opportunity: 'Final opportunity – limited homes remaining at Sethia Marine View!!',
    ctaChips: ['Nearing Possession', 'Few Homes Left', 'Creek View'],
    rera: 'P51800047794',
    reraNote: 'Sethia Marine View is registered with MahaRERA under registration no. P51800047794. Specifications, plans and amenities are indicative and subject to revisions as per approvals.',
    media: { dir: 'assets/listings/AAL-NP-006/', tile: 'tile.jpg',
             photos: [['photo-1.jpg', 'Sethia Marine View tower', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'Striking elevation', 'ARTIST’S IMPRESSION'],
                      ['photo-3.jpg', 'Serene creek & Pagoda view', 'PHOTO'], ['photo-4.jpg', 'Open city views', 'REPRESENTATIVE IMAGE'],
                      ['photo-5.jpg', 'Infinity pool', 'ARTIST’S IMPRESSION'], ['photo-6.jpg', 'Creek-facing gymnasium', 'REPRESENTATIVE IMAGE'],
                      ['photo-7.jpg', 'Landscaped terrace garden', 'REPRESENTATIVE IMAGE'], ['photo-8.jpg', 'Kids’ play area', 'REPRESENTATIVE IMAGE']] }
  },
  {
    code: 'AAL-NP-007',
    aka: ['Shubh Angarika', 'Akash Angarika Bhayandar', 'K.D Empire Bhayandar'],
    keys: 'akash angarika shubh angarika kd empire indralok ramdev park bhayandar east',
    slug: 'akash-angarika-bhayandar-east',
    summary: '1, 2 & 3 BHK apartments and offices in a G + 22 landmark tower opposite Ramdev Park Garden, with exclusive terrace amenities.',
    developer: 'K.D Empire',
    name: 'Akash Angarika',
    area: 'Bhayandar (E)',
    location: 'Indralok, opp. Ramdev Park Garden, Bhayandar (E)',
    config: '1, 2 & 3 BHK Apartments & Offices',
    badge: 'NEW LAUNCH',
    tag: 'New Launch',
    status: 'K.D Empire, Mira Bhayandar',
    headline: 'AKASH ANGARIKA – K.D EMPIRE, MIRA BHAYANDAR 🔥',
    intro: 'A premium landmark tower designed for complete lifestyle living, not just apartments – in the heart of Bhayandar (East). 🏙️✨',
    openLine: 'Maximum ground space reserved for living, not vehicles!!',
    facts: [['Property Code', 'AAL-NP-007'], ['Developer', 'K.D Empire'],
            ['Project Type', 'New Launch · Residential & Commercial'], ['Configuration', '1, 2 & 3 BHK Apartments & Offices'],
            ['Tower', 'G + 22 storeys'], ['Apartments', '92 (as per MahaRERA)'],
            ['Land Area', 'About 3,060 sq m'], ['Location', 'Indralok, Bhayandar (E)'],
            ['Landmark', 'Opp. Ramdev Park Garden'], ['Possession', 'June 2029 (as per MahaRERA)'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'PM1330002600409']],
    highlights: [
      ['🏙️', 'G + 22 Storey Tower', '– a premium landmark in Bhayandar (East)'],
      ['🏡', 'Spacious 1, 2 & 3 BHK Apartments & Offices', ''],
      ['🌇', 'Exclusive Terrace Amenities', ''],
      ['🛡️', 'CCTV & Intercom Facilities', 'and a lot more'],
      ['📍', 'Located in the Heart of Bhayandar (East)', '– opposite Ramdev Park Garden'],
      ['👉', 'Maximum ground space reserved for living,', 'not vehicles']
    ],
    residencesTitle: 'The Residences',
    residences: '1 BHK, 2 BHK and 3 BHK premium configurations with smart layouts designed for real living, plus select upgraded units. Office spaces are also available in the same landmark tower – ideal for those who want to live and work close to home in the heart of Bhayandar (East).',
    band: { title: 'Location Advantage', big: '10 m', bigLabel: 'to Ramdev Park Garden',
      points: [['🏫', '<strong>Top schools</strong> within 1 km'],
               ['🏥', '<strong>Hospitals</strong> within 0.5 – 1 km'],
               ['🛍️', '<strong>Market</strong> at walking distance'],
               ['🚇', '<strong>Upcoming Metro</strong> – 1.2 km'],
               ['🚉', '<strong>Railway station</strong> – 2.4 km']],
      chips: ['New Launch', 'G + 22 Tower', '1, 2 & 3 BHK', 'Offices', 'Terrace Amenities', 'Opp. Ramdev Park'] },
    amenitiesTitle: 'Amenities for Everyday Living',
    amenities: ['Grand Entrance Lobby', 'Rooftop Children’s Play Area', 'Fully Equipped Gymnasium', 'Rooftop Terrace Garden',
                'Recreational Area', '24 x 7 CCTV Surveillance', 'Intercom Facility', 'Poker Table', 'Library / Reading Space'],
    locationPoints: [['📍', '<strong>Address:</strong> Shubh Angarika, Indralok, opposite Ramdev Park Garden, near Sweta Heights, near MBMC Gymnastics, Mira-Bhayandar (East) – 401 105'],
                     ['🌳', '<strong>Ramdev Park Garden</strong> just 10 metres away'],
                     ['🚇', '<strong>Upcoming Metro</strong> about 1.2 km away'],
                     ['🚉', '<strong>Railway station</strong> about 2.4 km away']],
    nearby: [['Ramdev Park Garden', '10 m'], ['Market', 'Walking distance'], ['Hospitals', '0.5 – 1 km'],
             ['Top Schools', 'Within 1 km'], ['Upcoming Metro', '1.2 km'], ['Railway Station', '2.4 km']],
    mapQuery: 'Ramdev Park Garden, Indralok, Bhayandar East',
    mapNote: 'Map shows the Ramdev Park area, Indralok. Distances are approximate.',
    opportunity: 'Own a home in a premium landmark tower in the heart of Bhayandar (East)!!',
    ctaChips: ['New Launch', '1, 2 & 3 BHK', 'Opp. Ramdev Park'],
    rera: 'PM1330002600409',
    reraNote: 'Akash Angarika is registered with MahaRERA under registration no. PM1330002600409 (promoter: Angarika Buildcon), with proposed completion in June 2029.',
    media: { dir: 'assets/listings/AAL-NP-007/', tile: 'tile.jpg',
             photos: [['photo-1.jpg', 'Akash Angarika tower', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'G + 22 storey tower', 'ARTIST’S IMPRESSION'],
                      ['photo-3.jpg', 'Retail & office podium', 'ARTIST’S IMPRESSION'], ['photo-4.jpg', 'Landmark at dusk', 'ARTIST’S IMPRESSION']] }
  },
  {
    code: 'AAL-NP-008',
    keys: 'jp north end game endgame codename jp infra kashimira',
    slug: 'jp-north-codename-endgame-mira-road-east',
    aka: ['JP North Endgame', 'JP North End Game', 'JP Codename Endgame', 'JP Infra Endgame'],
    metaDesc: 'JP North Endgame (JP Codename Endgame) by JP Infra, Mira Road East – 2, 3 & 4 BHK in twin 38-storey towers. MahaRERA PM1330002600945. 0% brokerage.',
    faqs: [['Is JP North Endgame the same as JP Codename Endgame?', 'Yes. JP North Endgame, JP North End Game and JP Codename Endgame are names used for the same new launch by JP Infra inside the JP North township at Kashimira, Mira Road (East). Tower 1 is registered with MahaRERA as “Codename Endgame – Tower 1” (PM1330002600945).'],
           ['Who is the developer of JP North Endgame?', 'JP North Endgame is developed by JP Infra. The MahaRERA promoter for Tower 1 is JP Infra Realty Pvt. Ltd.'],
           ['How many towers and floors does JP North Endgame have?', 'The project is planned as two towers of ground + 7 podium levels + 38 residential floors, offering 2, 3 and 4 BHK apartments.'],
           ['How far is JP North Endgame from the Western Express Highway?', 'The project is about 800 m from the Western Express Highway at Kashimira, with GCC Club about 1.7 km away.']],
    summary: 'Premium 2, 3 & 4 BHK residences in twin G + 7P + 38 storey towers at JP North, Kashimira – the newest launch by JP Infra.',
    developer: 'JP Infra',
    name: 'JP North Codename Endgame',
    area: 'Mira Road (E)',
    location: 'JP North, Vinay Nagar Road, Kashimira, Mira Road (E)',
    config: '2, 3 & 4 BHK Premium Residences',
    badge: 'NEW LAUNCH',
    tag: 'New Launch',
    status: 'JP Infra, Mira Road (E)',
    headline: 'JP NORTH CODENAME ENDGAME – JP INFRA, MIRA ROAD (E) 🔥',
    intro: 'The newest twin-tower launch inside the JP North township at Kashimira – large-format 2, 3 & 4 BHK homes rising G + 7 podium + 38 storeys, minutes from the Western Express Highway. 🏙️✨',
    openLine: 'Bigger homes. Taller towers. The next chapter of JP North!!',
    facts: [['Property Code', 'AAL-NP-008'], ['Developer', 'JP Infra'],
            ['Project Type', 'New Launch · Residential'], ['Configuration', '2, 3 & 4 BHK Apartments'],
            ['Towers', '2 towers · G + 7P + 38 storeys'], ['Carpet Area', 'Approx. 900 – 1,600 sq ft (indicative)'],
            ['Township', 'JP North, Kashimira'], ['Location', 'Vinay Nagar Road, Mira Road (E)'],
            ['Highway', 'About 800 m to Western Express Hwy'], ['Possession', 'Target December 2034'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'PM1330002600945']],
    highlights: [
      ['🏙️', 'Twin Towers · G + 7P + 38 Storeys', '– a new skyline landmark at JP North'],
      ['🏡', 'Spacious 2, 3 & 4 BHK Premium Residences', '– approx. 900 to 1,600 sq ft carpet'],
      ['🏊', 'Swimming Pool, Clubhouse & Gymnasium', ''],
      ['🎱', 'Indoor Games Lounge with Billiards', ''],
      ['🌳', 'Part of the Established JP North Township', '– Kashimira, Mira Road (E)'],
      ['🛣️', 'About 800 m from the Western Express Highway', '']
    ],
    residencesTitle: 'The Residences',
    residences: 'Large-format 2 BHK, 3 BHK and 4 BHK homes – among the most spacious configurations offered at JP North – designed for families who want room to grow. Indicative carpet areas start at about 900 sq ft for a 2 BHK and go up to about 1,600 sq ft for a 4 BHK. Exact unit plans, floor-wise availability and pricing are shared on enquiry.',
    band: { title: 'Location Advantage', big: '800 m', bigLabel: 'to Western Express Highway',
      points: [['🛣️', '<strong>Western Express Highway</strong> – about 800 m'],
               ['🚇', '<strong>Upcoming Metro</strong> – about 2.6 km'],
               ['🏫', '<strong>Schools</strong> – Kanakia International School nearby'],
               ['🏥', '<strong>Hospitals</strong> – Wockhardt & Bhaktivedanta nearby'],
               ['🏊', '<strong>GCC Club</strong> – about 1.7 km']],
      chips: ['New Launch', 'Twin Towers', 'G + 7P + 38', '2, 3 & 4 BHK', 'JP North Township', 'Near WEH'] },
    amenitiesTitle: 'Amenities for Everyday Living',
    amenities: ['Grand Entrance Lobby', 'Swimming Pool', 'Clubhouse', 'Fully Equipped Gymnasium', 'Indoor Games & Billiards Lounge',
                'Kids’ & Toddlers’ Play Areas', 'Senior Citizens’ Area', 'Basketball & Badminton Courts', 'Multi-purpose Court',
                'Amphitheatre', 'Yoga & Meditation Zone', 'Party Lawn'],
    locationPoints: [['📍', '<strong>Address:</strong> JP North, Vinay Nagar Road, Kashimira, Mira Road (East), Mira-Bhayandar – 401 107'],
                     ['🛣️', '<strong>Western Express Highway</strong> about 800 m away'],
                     ['🚇', '<strong>Upcoming Metro station</strong> about 2.6 km away'],
                     ['🏊', '<strong>GCC Club</strong> about 1.7 km away']],
    nearby: [['Western Express Highway', '800 m'], ['GCC Club', '1.7 km'], ['Reliance Digital', '2 km'],
             ['Kanakia International School', 'Nearby'], ['Wockhardt & Bhaktivedanta Hospitals', 'Nearby'], ['Upcoming Metro', '2.6 km']],
    mapQuery: 'JP North, Vinay Nagar Road, Kashimira, Mira Road East',
    mapNote: 'Map shows the JP North township, Kashimira. Distances are approximate.',
    opportunity: 'Get early-launch access to the newest towers at JP North!!',
    ctaChips: ['New Launch', '2, 3 & 4 BHK', 'JP North, Kashimira'],
    rera: 'PM1330002600945',
    reraNote: 'Tower 1 of this project is registered with MahaRERA as “Codename Endgame – Tower 1” under registration no. PM1330002600945 (promoter: JP Infra Realty Pvt. Ltd.). Property portals also list PM1330002600898 for the second tower. Carpet areas and possession timelines are indicative – please verify the latest details on the MahaRERA portal or with us at enquiry.',
    media: { dir: 'assets/listings/AAL-NP-008/', tile: 'tile.jpg',
             photos: [['photo-1.jpg', 'Codename Endgame twin towers', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'Towers lit up at night', 'ARTIST’S IMPRESSION'],
                      ['photo-3.jpg', 'Aerial view, JP North', 'ARTIST’S IMPRESSION'], ['photo-4.jpg', 'Grand entrance lobby', 'ARTIST’S IMPRESSION'],
                      ['photo-5.jpg', 'Fully equipped gymnasium', 'ARTIST’S IMPRESSION'], ['photo-6.jpg', 'Billiards & games lounge', 'ARTIST’S IMPRESSION'],
                      ['photo-7.jpg', 'Master bedroom', 'ARTIST’S IMPRESSION']] }
  }
];

// ==================== LUXURY COLLECTION DATA ====================
// Same structure as NEW_PROJECTS (cat: 'luxury'); tile in the Luxury Collection tab + detail page at #project/<code>.
var LUXURY_LISTINGS = [
  {
    code: 'AAL-LX-001',
    aka: ['Hiranandani Gorai', 'House of Hiranandani Gorai', 'Hiranandani Borivali West'],
    keys: 'hiranandani gorai creek mangroves borivali west luxury deck pre-launch',
    slug: 'house-of-hiranandani-borivali-west',
    summary: 'Luxury 2 & 3 BHK deck apartments in the tallest towers of the vicinity, with lifetime views of the mangroves and Gorai Creek – pre-launch booking now open.',
    cat: 'luxury',
    oldCodes: ['AAL-NP-001'],
    developer: 'House of Hiranandani',
    name: 'House of Hiranandani',
    area: 'Borivali West',
    location: 'Gorai, Borivali West',
    config: 'Luxury 2 & 3 BHK Deck Apartments',
    status: 'Pre-Launch',
    headline: 'NEW LAUNCH by HOUSE OF HIRANANDANI in BORIVALI WEST 🚨',
    intro: 'We’re coming up with an exciting new project in Borivali West! 🌆✨',
    openLine: 'Exclusive Pre Launch Booking window is now open!!',
    facts: [['Property Code', 'AAL-LX-001'], ['Developer', 'House of Hiranandani'],
            ['Project Type', 'New Launch · Residential'], ['Configuration', 'Luxury 2 & 3 BHK Deck Apartments'],
            ['Location', 'Gorai, Borivali West'], ['Project Status', 'Pre-Launch – booking window open'],
            ['Towers', 'Tallest towers in the vicinity'], ['Payment Plan', '20×16[5] – Pay 20% now, nothing in 2027'],
            ['Carpet Area', 'Approx. 730 – 1,097 sq ft'], ['Land & Buildings', '2.78 acres · 6 buildings · 661 homes'],
            ['Possession', '2033 (as per MahaRERA registration)'], ['MahaRERA Project Name', 'Hiranandani Bluecrest'],
            ['Pricing', 'On enquiry'], ['MahaRERA No.', 'PR1180002602042']],
    highlights: [
      ['🏙️', 'Tallest Towers', 'in the vicinity'],
      ['🌊', 'Upcoming Coastal Road Infrastructure', '– strategically located in close proximity'],
      ['🏡', 'Luxury 2 & 3 BHK Deck Apartments', ''],
      ['✨', 'Unobstructed Lifetime View', 'of Mangroves and Gorai Creek'],
      ['🔑', 'Pre Launch Offers', '– Priority Unit Selection with Exclusive 20×16[5] payment plan. Pay 20% now and nothing in 2027 for limited inventory!!!']
    ],
    band: { title: 'Pre-Launch Offer', big: '20×16[5]', bigLabel: 'Exclusive Payment Plan',
      points: [['🔑', '<strong>Priority Unit Selection</strong> for pre-launch bookings'],
               ['💰', '<strong>Pay 20% now</strong> and nothing in 2027'],
               ['⏳', '<strong>Limited inventory</strong> on the pre-launch offer']],
      chips: ['Limited inventory', 'Priority allocation', 'Premium residences', 'Pre-Launch Prices', 'Pre-Launch Payment Plan'] },
    locationPoints: [['📍', '<strong>Site Location:</strong> Gorai 3, Borivali West, Mumbai – opposite Gorai Bus Depot'],
                     ['🌊', '<strong>Upcoming Coastal Road</strong> infrastructure – strategically located in close proximity'],
                     ['🌿', '<strong>Unobstructed lifetime view</strong> of Mangroves and Gorai Creek']],
    nearby: [['Borivali West Metro Station', '1.4 km'], ['Grove Mall', '2.0 km'], ['S.V. Road', '3.1 km']],
    mapQuery: 'Gorai Bus Depot, Borivali West, Mumbai',
    mapNote: 'Map shows the Gorai Bus Depot area, Borivali West. Distances are approximate, as listed on property portals; exact site details are shared on enquiry.',
    opportunity: 'This is your opportunity to get early access to one of the upcoming landmark developments in Borivali West!!',
    ctaChips: ['Limited inventory', 'Priority allocation', 'Pre-Launch Prices'],
    rera: 'PR1180002602042',
    reraNote: 'The project is registered as “Shoden Developers Private Limited of HOH” under MahaRERA registration no. PR1180002602042.',
    media: { dir: 'assets/listings/AAL-NP-001/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg',
             photos: [['photo-1.jpg', 'Welcome Coastal Road', 'PHOTO'], ['photo-2.jpg', 'Hello Mangroves', 'PHOTO']] }
  },
  {
    code: 'AAL-LX-002',
    aka: ['Hiranandani Krisala Township', 'Krisala Hiranandani Township', 'Hiranandani Hinjewadi', 'Hiranandani Pune Township', 'Krisala Hiranandani Hinjewadi', 'Hiranandani Krishala'],
    keys: 'hiranandani krisala krishala township north hinjewadi hinjawadi darumbre pune everlyn arcadia icon colosseum polo racecourse 2 3 4 bhk duplex luxury new launch virtual connect',
    slug: 'hiranandani-krisala-township-north-hinjewadi-pune',
    summary: 'Hiranandani × Krisala – a 105-acre resort-style township in North Hinjewadi, Pune, with four sectors: Everlyn, Arcadia, Icon and Colosseum. 2, 3 & 4 BHK from ₹75.99 Lacs.',
    metaDesc: 'Hiranandani × Krisala Township, North Hinjewadi, Pune – Sectors Everlyn, Arcadia, Icon & Colosseum. 2, 3 & 4 BHK and duplexes from ₹75.99 Lacs onwards.',
    priceAnswer: 'Tentative starting prices: Sector Arcadia 2 BHK from ₹75.99 Lacs, Sector Colosseum 2 BHK from ₹93.99 Lacs, Sector Everlyn 3 BHK from ₹1.01 Cr, Sector Icon 3 BHK Ultra from ₹1.37 Cr, and 4 BHK from ₹1.63 Cr (Icon) or ₹1.85 Cr (Colosseum). Floor rise, view premium, taxes and other charges are extra.',
    faqs: [['What are the sectors in Hiranandani × Krisala Township?', 'The township is being released in sectors: Everlyn (2 & 3 BHK premium, the wellness-led heart of the township), Arcadia (premium 2 & 3 BHK), Icon (ultra-premium 3 & 4 BHK and 3 BHK duplexes) and Colosseum (premium 2, 3 & 4 BHK in an intergenerational community).'],
           ['How big is Hiranandani × Krisala Township in Hinjewadi?', 'It is a 105-acre integrated township in North Hinjewadi, Pune, planned with TERI with over 40% open spaces, and includes a racecourse for polo and equestrian sport, a school, healthcare, community markets, a transit hub and a helipad.'],
           ['Which sector of Hiranandani × Krisala should I choose?', 'Arcadia has the lowest entry price (2 BHK from ₹75.99 Lacs); Colosseum offers 2, 3 and 4 BHK with the widest choice; Everlyn is the tranquil, wellness-focused sector; and Icon has the largest ultra-premium homes and duplexes. A&A Landgate can compare them for your budget in a Virtual Connect.'],
           ['Can I see Hiranandani × Krisala Township without visiting Pune?', 'Yes. Book a Virtual Connect – a live online presentation of the township and all four sectors with A&A Landgate, covering walkthroughs, floor plans, prices and current offers.']],
    cat: 'luxury',
    developer: 'Hiranandani Communities × Krisala Developers',
    name: 'Hiranandani × Krisala Township',
    area: 'North Hinjewadi, Pune',
    location: 'Darumbre, North Hinjewadi, Pune 410506',
    config: '2, 3 & 4 BHK Residences & Duplexes · 4 Sectors',
    badge: 'NEW LAUNCH',
    tag: 'New Launch',
    status: 'Luxury Township · 105 Acres',
    headline: 'HIRANANDANI × KRISALA TOWNSHIP – NORTH HINJEWADI, PUNE ✨',
    intro: 'Experience elevated township living at Hiranandani × Krisala – a 105-acre, nature-inspired, resort-style township in North Hinjewadi, Pune, with its own racecourse for polo and equestrian sport. Choose from four distinct sectors – Everlyn, Arcadia, Icon and Colosseum – each with its own character, configurations and price point. 🏡🌿',
    openLine: 'Four sectors. One iconic township. Find the home that fits you!!',
    virtualConnect: 'Can’t visit Pune right now? Book a Virtual Connect – a live online presentation of the township and all four sectors with our team, including walkthroughs, floor plans, pricing and current offers. We’ll schedule it at a time that suits you.',
    facts: [['Property Code', 'AAL-LX-002'], ['Developers', 'Hiranandani Communities × Krisala Developers'],
            ['Project Type', 'Integrated Township · New Launch'], ['Township Size', '105 acres'],
            ['Sectors', 'Everlyn · Arcadia · Icon · Colosseum'], ['Configurations', '2, 3 & 4 BHK, 3 BHK Duplex'],
            ['Carpet Area', '750 – 1,600 sq ft (sector-wise)'], ['Starting Price', '₹75.99 Lacs onwards'],
            ['Location', 'Darumbre, North Hinjewadi, Pune 410506'], ['Signature Feature', 'Racecourse for polo & equestrian'],
            ['Sustainability', 'TERI-guided planning · aiming for IGBC certification'], ['Presentation', 'Virtual Connect available']],
    highlights: [
      ['🌿', '105-Acre Resort-Style Township', '– set among hills, forests and lakes in North Hinjewadi'],
      ['🏇', 'Racecourse for Polo & Equestrian', '– a rare sporting address within the township'],
      ['🏙️', 'Four Sectors, Four Lifestyles', '– Everlyn, Arcadia, Icon and Colosseum'],
      ['🌳', 'Over 40% Open Spaces', '– TERI-guided planning, aiming for IGBC certification'],
      ['🏫', 'Township Infrastructure', '– school, healthcare, community markets, transit hub and helipad'],
      ['💎', 'Prices From:', '₹75.99 Lacs onwards (tentative)']
    ],
    residencesTitle: 'The Township',
    residences: 'Hiranandani Communities, building landmark townships since 1989, has partnered with Pune’s Krisala Developers on a 105-acre integrated township in North Hinjewadi. Planned with TERI under scientific sustainability frameworks, it keeps over 40% of the land as open space, with landscaped parks, wide internal roads and resort-style amenities. The township is being released in sectors: Everlyn, the tranquil, wellness-led heart of the township; Arcadia, premium 2 and 3 BHK homes; Icon, ultra-premium 3 and 4 BHK residences and duplexes; and Colosseum, an intergenerational community of premium 2, 3 and 4 bed homes. Explore each sector in the tabs below.',
    band: { title: 'Sector-wise Starting Prices', big: '₹75.99 L', bigLabel: 'onwards · tentative',
      points: [['🌿', '<strong>Everlyn</strong> – 3 BHK from ₹1.01 Cr'],
               ['🏙️', '<strong>Arcadia</strong> – 2 BHK from ₹75.99 Lacs'],
               ['👑', '<strong>Icon</strong> – 3 BHK Ultra from ₹1.37 Cr'],
               ['🏛️', '<strong>Colosseum</strong> – 2 BHK from ₹93.99 Lacs'],
               ['📌', 'Floor rise, view premium, taxes and other charges extra']],
      chips: ['105 Acres', '4 Sectors', '2, 3 & 4 BHK', 'Duplexes', 'Polo & Equestrian', 'North Hinjewadi'] },
    amenitiesTitle: 'Township Amenities',
    amenities: ['Racecourse for Polo & Equestrian', 'Helipad', 'School', 'Healthcare', 'Community Markets', 'Entrance Plaza with F&B Outlets',
                'Bus Station & Integrated Transit Hub', 'EV Charging for Bikes & Cars', 'Evening Party Lawn', 'Community Hall', 'Community Garden',
                'Temple', 'Leisure Park', 'Picnic Zone', 'Food Truck Zone', 'Jogging Track', 'Outdoor Gym', 'Play Courts', 'Pet Park',
                'Senior Citizen Plaza', 'Air Purification Towers', 'Outdoor Air Quality Monitoring', 'CCTV Surveillance & Security', 'Fire Station'],
    locationPoints: [['📍', '<strong>Address:</strong> Krisala × Hiranandani Township, Darumbre, North Hinjewadi, Pune, Maharashtra – 410 506'],
                     ['🚇', '<strong>Hinjawadi Phase 1 Metro Station</strong> (Pune Metro Line 3, upcoming) about 5–11 km'],
                     ['💻', '<strong>Rajiv Gandhi Infotech Park</strong> (Phases 1–3) and Symbiosis Centre for IT about 11–15 km'],
                     ['🛣️', '<strong>Mumbai–Pune Expressway</strong> about 20 minutes · Pune Railway Station about 35 minutes · Pune Airport about 50 minutes'],
                     ['🏙️', '<strong>Navi Mumbai Airport</strong> about 70 minutes · South Mumbai about 100 minutes']],
    nearby: [['Vasundhara Hospital', '1.2 km'], ['Kasarsai Dam', '3 km'], ['Xion Mall', '5–11 km'], ['D Mart Hinjawadi', '5–11 km'],
             ['Courtyard by Marriott', '5–11 km'], ['Lifepoint Hospital', '11–15 km'], ['Ruby Hall Clinic Hinjawadi', '11–15 km'],
             ['VIBGYOR High School', '16–19 km'], ['Balewadi High Street', '16–19 km'], ['Baner & Aundh', '16–19 km'], ['PCMC', '16–19 km']],
    mapQuery: 'Krisala Hiranandani Township, Darumbre, Pune 410506',
    mapNote: 'Distances and travel times are approximate, as given in the developer’s brochure, and depend on traffic.',
    opportunity: 'Book a Virtual Connect or a site visit to explore all four sectors of Hiranandani × Krisala.',
    presentedBy: 'Presented by A&A Landgate – Your Trusted Business Partner and Consultant.',
    ctaChips: ['Everlyn', 'Arcadia', 'Icon', 'Colosseum', 'Virtual Connect'],
    pricePill: 'From ₹75.99 Lacs onwards',
    rera: 'PR1260002502438 · PR1260002600818 · PR1260002602967',
    reraNote: 'Sector Everlyn is registered with MahaRERA under PR1260002502438, Sector Icon under PR1260002600818 and Sector Colosseum under PR1260002602967 (as printed in the developer’s brochures and on its website). MahaRERA details for Sector Arcadia are shared on enquiry. Prices and carpet areas are tentative and as shared by the developer’s team; floor rise, view premium, applicable taxes and other charges are extra. Offers and availability are subject to change.',
    sectorsKicker: 'Hiranandani × Krisala Township',
    sectorsTitle: 'Explore the Four Sectors',
    sectors: [
      { id: 'everlyn', name: 'Everlyn', kicker: '🌿 Sector', title: 'Sector Everlyn', tagline: 'An Oasis Built for Everyday Peace',
        text: 'Everlyn is the soul of the township – a tranquil retreat for those who seek balance, beauty and inner calm. Surrounded by lotus ponds, butterfly gardens and wellness zones, it pairs neo-classical towers with a vehicle-free podium, a pedestrian bridge linking podium and ground amenities, and a grand double-height entrance lobby.',
        facts: [['Towers', '5 towers'], ['Homes', '2 & 3 BHK premium'], ['Carpet Area', '756 – 1,103 sq ft'], ['MahaRERA', 'PR1260002502438']],
        prices: [['3 BHK Small', '1,045 sq ft', '₹1.01 Cr onwards']],
        priceNote: 'Currently available configuration as shared by the developer’s team. Prices and carpet areas are tentative; floor rise, view premium, taxes and other charges extra.',
        highlights: ['Grand double-height entrance lobby', 'Vehicle-free podium', 'Organic-shaped swimming pool & kids’ pool', 'Clubhouse with grand staircase',
                     'Pedestrian bridge to ground amenities', 'Padel, pickleball & multi-courts', 'Cricket pitch & event lawn', 'Amphitheatre & bonfire for BBQ',
                     'Yoga lawn, Zen garden & meditation pods', 'Aroma-therapy, butterfly & tropical gardens', 'Star-gazing point & viewing deck', 'Hammock pavilion & pet park'],
        photos: [['g/ev-21.jpg', 'Everlyn clubhouse'], ['g/ev-22.jpg', 'Grand entrance'], ['g/ev-2627.jpg', 'Everlyn towers'], ['g/ev-51.jpg', 'Neo-classical towers'],
                 ['g/ev-28.jpg', 'Grand entrance lobby'], ['g/ev-29.jpg', 'Building drop-off with double-height lobby'], ['g/ev-30.jpg', 'Entrance lobby interiors'],
                 ['g/ev-54.jpg', 'Grand staircase for the club'], ['g/ev-52.jpg', 'Clubhouse'], ['g/ev-53.jpg', 'Organic-shaped swimming pool'],
                 ['g/ev-40.jpg', 'Vehicle-free podium'], ['g/ev-41.jpg', 'Podium landscape'], ['g/ev-42.jpg', 'Ground amenities'], ['g/ev-43.jpg', 'Pedestrian bridge'],
                 ['g/ev-55.jpg', 'Gazebo seating'], ['g/ev-38.jpg', 'Everlyn master layout']],
        plans: [['g/fp-ev-3bhk-1045.jpg', '3 BHK Premium Type B', '1,045'], ['g/fp-ev-3bhk-1103.jpg', '3 BHK Premium Type A', '1,103'],
                ['g/fp-ev-2bhk-819.jpg', '2 BHK Premium Type A', '819'], ['g/fp-ev-2bhk-756.jpg', '2 BHK Premium Type B', '756']],
        videos: [['v-everlyn.mp4', 'v-everlyn.jpg', 'Everlyn – walkthrough film']],
        rera: 'PR1260002502438 (Sector Everlyn)' },
      { id: 'arcadia', name: 'Arcadia', kicker: '🏙️ Sector', title: 'Sector Arcadia', tagline: 'Premium 2 & 3 BHK Residences',
        text: 'Arcadia brings premium 2 and 3 BHK homes to the township – smart, efficient layouts in Small and Large formats, with full access to the township’s resort-style amenities, open greens and the polo and equestrian racecourse. It is the most accessible way to own a home at Hiranandani × Krisala.',
        facts: [['Homes', '2 & 3 BHK premium'], ['Carpet Area', '750 – 1,165 sq ft'], ['Starting Price', '₹75.99 Lacs onwards'], ['MahaRERA', 'Shared on enquiry']],
        prices: [['2 BHK Small', '750 sq ft', '₹75.99 Lacs onwards'], ['2 BHK Large', '825 sq ft', '₹85.99 Lacs onwards'],
                 ['3 BHK Small', '1,075 sq ft', '₹1.12 Cr onwards'], ['3 BHK Large', '1,165 sq ft', '₹1.24 Cr onwards']],
        priceNote: 'Prices and carpet areas are tentative; floor rise, view premium, taxes and other charges extra.',
        highlights: ['Premium 2 & 3 BHK homes', 'Small and Large layouts to suit every budget', 'Access to township clubhouse and amenities',
                     'Over 40% open spaces in the township', 'Racecourse for polo & equestrian', 'Township school, healthcare and markets'],
        photos: [['g/tw-027.jpg', 'Township entrance'], ['g/tw-048.jpg', 'Landscaped arrival'], ['g/tw-059.jpg', 'Township high street'],
                 ['g/tw-070.jpg', 'Clubhouse & greens'], ['g/tw-080.jpg', 'Residential tower'], ['g/tw-091.jpg', 'Township in the hills']],
        photoNote: 'Township artist’s impressions from the developer’s film. Arcadia-specific visuals and floor plans are shared in the Virtual Connect presentation.' },
      { id: 'icon', name: 'Icon', kicker: '👑 Sector', title: 'Sector Icon', tagline: 'Ultra-Premium Residences & Duplexes',
        text: 'Icon is the township’s ultra-premium address – larger 3 and 4 BHK Ultra homes and 3 BHK duplexes in landmark towers, with arched neo-classical façades, resort-style pool decks and generous lounges. Built for those who want the most space and the finest views at Hiranandani × Krisala.',
        facts: [['Homes', '3 & 4 BHK Ultra, 3 BHK Duplex'], ['Carpet Area', '1,285 – 1,540 sq ft'], ['Starting Price', '₹1.37 Cr onwards'], ['MahaRERA', 'PR1260002600818']],
        prices: [['3 BHK Ultra', '1,285 sq ft', '₹1.37 Cr onwards'], ['4 BHK Ultra', '1,540 sq ft', '₹1.63 Cr onwards'], ['3 BHK Duplex', '1,490 sq ft', '₹1.73 Cr onwards']],
        priceNote: 'Prices and carpet areas are tentative; floor rise, view premium, taxes and other charges extra.',
        highlights: ['Ultra-premium 3 & 4 BHK homes', '3 BHK duplex residences', 'Landmark neo-classical towers', 'Resort-style pool deck & lounges',
                     'Lake-facing township views', 'Access to all township amenities'],
        photos: [['g/ic-210.jpg', 'Icon towers'], ['g/ic-370.jpg', 'Icon tower façade'], ['g/ic-150.jpg', 'Arched neo-classical detailing'],
                 ['g/ic-110.jpg', 'Façade at golden hour'], ['g/ic-275.jpg', 'Landscaped podium'], ['g/ic-310.jpg', 'Pool lounge'],
                 ['g/ic-240.jpg', 'Residence living room'], ['g/ic-340.jpg', 'Lounge with a view'], ['g/ic-440.jpg', 'Towers by the lake'], ['g/ic-470.jpg', 'Township at sunrise']],
        photoNote: 'Artist’s impressions from the developer’s Icon film. Tap a picture to enlarge.',
        videos: [['video.mp4', 'poster.jpg', 'Icon – launch film', 'v']],
        rera: 'PR1260002600818 (Sector Icon)' },
      { id: 'colosseum', name: 'Colosseum', kicker: '🏛️ Sector', title: 'Sector Colosseum', tagline: 'Closer by Choice. Independent by Design.',
        text: 'Colosseum is an intergenerational community of premium 2, 3 and 4 bed residences, where connection and individuality have equal room. Expect a grand drop-off, double-height entrance lobbies, 360° panoramic views from expansive residential decks, over 500 trees, and a clubhouse with podium and ground-level amenities for every age.',
        facts: [['Towers', '5 towers'], ['Homes', 'Premium 2, 3 & 4 BHK'], ['Carpet Area', '819 – 1,600 sq ft'], ['MahaRERA', 'PR1260002602967']],
        prices: [['2 BHK Large', '819 sq ft', '₹93.99 Lacs onwards'], ['3 BHK Small', '1,025 sq ft', '₹1.12 Cr onwards'], ['3 BHK Large', '1,150 sq ft', '₹1.30 Cr onwards'],
                 ['Premium 3 BHK Ultra', '1,330 sq ft', '₹1.55 Cr onwards'], ['Premium 4 BHK Ultra', '1,600 sq ft', '₹1.85 Cr onwards']],
        priceNote: 'Prices and carpet areas are tentative; floor rise, view premium, taxes and other charges extra.',
        highlights: ['Grand drop-off & double-height lobbies', '360° panoramic views', 'Expansive residential decks', '500+ trees',
                     'Lap pool, kids’ pool & jacuzzi', 'Mini golf, skating rink & pickleball', 'Badminton, squash & gymnasium', 'Mini theatre & library lounge',
                     'Spa & salon, guest suites', 'Business centre & crèche', 'Musical garden, maze garden & art grove', 'Senior citizen court & sunset deck'],
        photos: [['g/co-25.jpg', 'Colosseum towers'], ['g/co-15.jpg', 'Aerial view of the towers'], ['g/co-34.jpg', 'Towers at dusk'], ['g/co-31.jpg', 'The architecture of elegance'],
                 ['g/co-20.jpg', 'Grand drop-off'], ['g/co-21.jpg', 'Entrance lobby'], ['g/co-12.jpg', 'Arched arrival'], ['g/co-08.jpg', 'Residence interiors'],
                 ['g/co-24.jpg', 'Podium & pool amenities'], ['g/co-22.jpg', 'Colosseum master layout']],
        plans: [['g/fp-co-2bhk-819.jpg', '2 BHK Large', '819'], ['g/fp-co-3bhk-1028.jpg', '3 BHK Small', '1,028'], ['g/fp-co-3bhk-1150.jpg', '3 BHK Large', '1,150'],
                ['g/fp-co-3bhk-1331.jpg', '3 BHK Large T3', '1,331'], ['g/fp-co-4bhk-1603.jpg', '4 BHK', '1,603']],
        videos: [['v-colosseum.mp4', 'v-colosseum.jpg', 'Introducing Colosseum', 'v']],
        rera: 'PR1260002602967 (Sector Colosseum)' },
      { id: 'township', name: 'Township & Videos', kicker: '🎬 Explore', title: 'The Township, Location & Videos',
        text: 'Watch the township film, the drive from Mumbai, a sample flat and the Della show residence, and see the racecourse, clubhouse and green spaces shared by all four sectors.',
        photos: [['g/ev-07.jpg', 'Township entrance at night'], ['g/co-13.jpg', 'Township aerial with racecourse'], ['g/co-19.jpg', 'A global opportunity in North Hinjewadi'],
                 ['g/co-32.jpg', 'Polo & equestrian'], ['g/tw-123.jpg', 'Racecourse'], ['g/tw-112.jpg', 'Polo grounds'], ['g/tw-102.jpg', 'Township avenue'],
                 ['g/tw-134.jpg', 'Township by night'], ['g/tw-144.jpg', 'Pavilion & greens'], ['g/tw-155.jpg', 'Township hospitality block'], ['g/tw-166.jpg', 'Lake & fountains']],
        videos: [['v-township.mp4', 'v-township.jpg', 'Township film'], ['v-location.mp4', 'v-location.jpg', 'Route from Mumbai to the township'],
                 ['v-della.mp4', 'v-della.jpg', 'Della Resort at Krisala – show residence'], ['v-sample.mp4', 'v-sample.jpg', 'Sample flat walkthrough', 'v']] }
    ],
    media: { dir: 'assets/listings/AAL-LX-002/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg',
             photos: [['photo-1.jpg', 'Colosseum towers', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'Everlyn grand entrance', 'ARTIST’S IMPRESSION'],
                      ['photo-3.jpg', 'Icon tower', 'ARTIST’S IMPRESSION'], ['photo-4.jpg', 'Colosseum entrance lobby', 'ARTIST’S IMPRESSION'],
                      ['photo-5.jpg', 'Everlyn swimming pool', 'ARTIST’S IMPRESSION'], ['photo-6.jpg', 'Icon pool lounge', 'ARTIST’S IMPRESSION'],
                      ['photo-7.jpg', 'Everlyn towers', 'ARTIST’S IMPRESSION'], ['photo-8.jpg', 'Township racecourse', 'ARTIST’S IMPRESSION'],
                      ['photo-9.jpg', 'Residence interiors', 'ARTIST’S IMPRESSION']] }
  }
];

// ==================== RESALE LISTINGS DATA ====================
// Same structure as NEW_PROJECTS (cat: 'resale'); tile in the Resale tab + detail page at #project/<code>.
var RESALE_LISTINGS = [
  {
    code: 'AAL-RS-001',
    keys: 'versova sea view flat for sale furnished resale andheri west 2400 sq ft celebrity',
    summary: 'Fully furnished 2,400 sq ft sea-view residence in Versova with marble-finish floors, a hand-painted ceiling and a wide sea-facing balcony. Asking price on inquiry.',
    slug: 'versova-sea-view-luxury-residence',
    cat: 'resale',
    developer: 'Owner (resale)',
    name: 'Celebrity Versova Luxury Residence',
    area: 'Versova',
    location: 'Versova, Mumbai',
    config: '2,400 sq ft · Fully Furnished · Sea View',
    badge: 'RESALE',
    tag: 'Resale',
    status: 'Sea-View Luxury Residence',
    headline: 'CELEBRITY VERSOVA LUXURY RESIDENCE ✨',
    intro: 'Where luxury meets the endless beauty of the Arabian Sea. Experience an exceptional lifestyle in this exclusive, fully furnished residence featuring 2,400 sq. ft. of expansive carpet area, breathtaking sea views and elegant interiors.',
    openLine: 'An exclusive, fully furnished sea-view residence in Versova!!',
    facts: [['Property Code', 'AAL-RS-001'], ['Property Type', 'Resale · Residential'],
            ['Location', 'Versova, Mumbai'], ['Carpet Area', '2,400 sq ft'],
            ['View', 'Stunning sea view (Arabian Sea)'], ['Furnishing', 'Fully furnished'],
            ['Flooring', 'Marble-finish flooring'], ['Outdoor Space', 'Sea-facing balcony'],
            ['Asking Price', 'On Inquiry'], ['Site Visits', 'By appointment']],
    highlights: [
      ['📍', 'Location:', 'Versova, Mumbai'],
      ['🏡', 'Carpet Area:', '2,400 sq. ft.'],
      ['🌊', 'Highlight:', 'Stunning Sea View'],
      ['🛋️', 'Fully Furnished', ''],
      ['💎', 'Asking Price:', 'On Inquiry']
    ],
    residences: 'Step into a sun-filled living room where floor-to-ceiling glass frames the Arabian Sea and the Versova skyline. A hand-painted floral ceiling, polished marble-finish floors and a wide sea-facing balcony set the tone for elegant living – from slow mornings with a view to sunset evenings with family and friends. A striking designer entrance, an elegant dining area, a well-appointed modular kitchen, serene bedrooms and designer bathrooms complete a home crafted for those who appreciate the finer things.',
    residencesTitle: 'The Residence',
    band: { title: 'Life by the Sea', big: '2,400', bigLabel: 'sq ft carpet area',
      points: [['🌊', '<strong>Sweeping sea views</strong> from the living room and balcony'],
               ['🛋️', '<strong>Fully furnished</strong> with elegant, curated interiors'],
               ['✨', '<strong>Marble-finish floors</strong> and a hand-painted floral ceiling'],
               ['🌅', '<strong>Sunset evenings</strong> on a wide sea-facing balcony']],
      chips: ['Sea View', '2,400 sq ft', 'Fully Furnished', 'Versova', 'Luxury Residence'] },
    amenitiesTitle: 'Inside the Home',
    amenities: ['Sea-facing living room', 'Floor-to-ceiling sliding glass doors', 'Wide sea-view balcony', 'Hand-painted floral ceiling',
                'Marble-finish flooring throughout', 'Elegant dining area with display units', 'Modular kitchen with fluted-glass cabinets',
                'Utility balcony with laundry space', 'Serene bedrooms with feature walls', 'Designer bathrooms with wall-hung fittings',
                'Split air-conditioning', 'Designer entrance door & lift lobby'],
    locationPoints: [['📍', '<strong>Versova, Andheri (West), Mumbai</strong> – exact address shared with genuine buyers on enquiry'],
                     ['🌊', '<strong>Sea-facing neighbourhood</strong> along the Arabian Sea coastline'],
                     ['🚇', '<strong>Versova Metro station</strong> (Line 1) connects to Andheri and Ghatkopar'],
                     ['🍽️', 'Close to Versova’s <strong>cafés, restaurants and lifestyle hubs</strong> of Andheri West']],
    mapQuery: 'Versova, Andheri West, Mumbai',
    mapNote: 'Map shows the Versova area. The exact address is shared with genuine buyers on enquiry.',
    opportunity: 'Own an address that reflects your aspirations.',
    presentedBy: 'Presented by A&A Landgate – Your Trusted Business Partner and Consultant.',
    ctaChips: ['Sea View', '2,400 sq ft', 'Fully Furnished'],
    pricePill: 'Asking Price: On Inquiry',
    reraNote: 'Resale property. Photos and the walkthrough video are of the actual residence; furniture, fittings and inclusions are as per the final agreement with the owner. All details are subject to verification, and buyers are advised to verify all documents independently.',
    media: { dir: 'assets/listings/AAL-RS-001/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg', audio: false,
             photos: [['photo-1.jpg', 'Sea-view living room'], ['photo-2.jpg', 'Sea-facing balcony'], ['photo-3.jpg', 'Sunset over the sea'],
                      ['photo-4.jpg', 'City & green views'], ['photo-5.jpg', 'Living room'], ['photo-6.jpg', 'Dining area'],
                      ['photo-7.jpg', 'Modular kitchen'], ['photo-8.jpg', 'Master bedroom'], ['photo-9.jpg', 'Designer entrance'],
                      ['photo-10.jpg', 'Bathroom'], ['photo-11.jpg', 'Powder room']] }
  },
  {
    code: 'AAL-RS-002',
    keys: 'beverly park 2 bhk resale flat for sale mira road east seven eleven club 1024 sq ft',
    summary: 'Spacious 2 BHK of 1,024 sq ft in Beverly Park, near Seven Eleven Club, with CCTV security and 24-hour water supply. Asking price on inquiry.',
    slug: '2-bhk-beverly-park-mira-road-east',
    cat: 'resale',
    developer: 'Owner (resale)',
    name: 'Spacious 2 BHK – Beverly Park',
    area: 'Mira Road (E)',
    location: 'Beverly Park, Mira Road (E)',
    config: '2 BHK · 1,024 sq ft',
    badge: 'RESALE',
    tag: 'Resale',
    status: 'Beverly Park · Near Seven Eleven Club',
    headline: 'SPACIOUS 2 BHK RESIDENCE IN BEVERLY PARK, MIRA ROAD EAST ✨',
    intro: 'Live at one of Mira Road’s most sought-after addresses – Beverly Park, close to the iconic Seven Eleven Club. This beautifully maintained 2 BHK offers 1,024 sq. ft. of thoughtfully planned space, elegant interiors and leafy green views.',
    openLine: 'A well-kept family home in posh Beverly Park – close to everything you need!!',
    facts: [['Property Code', 'AAL-RS-002'], ['Property Type', 'Resale · Residential'],
            ['Configuration', '2 BHK'], ['Area', '1,024 sq ft'],
            ['Location', 'Beverly Park, Mira Road (E)'], ['Landmark', 'Near Seven Eleven Club'],
            ['Bathrooms', '2'], ['Interiors', 'False ceilings · modular kitchen · built-in wardrobes'],
            ['Security', 'Top-notch security with CCTV cameras'], ['Water Supply', '24-hour water supply'],
            ['Asking Price', 'On Inquiry'], ['Site Visits', 'By appointment']],
    highlights: [
      ['📍', 'Prime Address:', 'Beverly Park, Mira Road East – near Seven Eleven Club'],
      ['🏡', 'Spacious 2 BHK', '– 1,024 sq. ft. of well-planned living space'],
      ['✨', 'Elegant Interiors', '– false ceilings with mood lighting, modular kitchen and built-in wardrobes'],
      ['🌳', 'Green Views', 'from the bedroom and kitchen windows'],
      ['🛡️', 'Top-Notch Security', 'with CCTV cameras installed'],
      ['💧', '24-Hour Water Supply', ''],
      ['💎', 'Asking Price:', 'On Inquiry']
    ],
    residencesTitle: 'The Home',
    residences: 'Step into a bright living and dining area finished with designer false ceilings, warm ambient lighting and glossy tiled floors. A long, well-planned modular kitchen with generous storage is filled with natural light, while both bedrooms feature built-in wardrobes, soft mood lighting and large windows framing leafy green views. Two bathrooms with modern fittings complete a home where a family can settle in comfortably – in a neighbourhood known for its calm streets, quality housing and everyday convenience.',
    band: { title: 'Life at Beverly Park', big: '1,024', bigLabel: 'sq ft · 2 BHK',
      points: [['🛡️', '<strong>Top-notch security</strong> with CCTV cameras'],
               ['💧', '<strong>24-hour water supply</strong>'],
               ['🌳', '<strong>Green, peaceful views</strong> from the windows'],
               ['🏙️', '<strong>Posh neighbourhood</strong> close to Seven Eleven Club']],
      chips: ['2 BHK', '1,024 sq ft', 'Beverly Park', 'CCTV Security', '24-hr Water'] },
    amenitiesTitle: 'Inside the Home & Society',
    amenities: ['Spacious living & dining area', 'Designer false ceilings with mood lighting', 'Modular kitchen with ample storage',
                'Two bedrooms with built-in wardrobes', 'Two bathrooms with modern fittings', 'Green views from the windows',
                'CCTV security cameras', '24-hour water supply', 'Landscaped garden', 'Kids’ play area', 'Jogging track', 'Power backup'],
    locationPoints: [['📍', '<strong>Beverly Park, Mira Road (East)</strong> – one of Mira Road’s most sought-after neighbourhoods, close to Seven Eleven Club'],
                     ['🚇', '<strong>Metro Line 9</strong> – the Dahisar East–Kashigaon section is open (since April 2026); the extension into Mira-Bhayandar via Sai Baba Nagar and Medtiya Nagar is expected around December 2026'],
                     ['🚆', '<strong>Mira Road railway station</strong> about 1.7 km away'],
                     ['🛣️', '<strong>Western Express Highway</strong> within easy reach for Borivali, Andheri and Thane']],
    nearby: [['Galaxy Hospital', '2 mins'], ['Seven Eleven Club', '3 mins'], ['Market Point', 'Nearby'],
             ['Santhome Public School', '5 mins'], ['Shivar Garden', '5 mins'], ['Medtiya Nagar Metro (upcoming)', '5 mins'],
             ['Mira Road Railway Station', '7 mins'], ['Kashigaon Metro (Line 9)', '10 mins'], ['Western Express Highway', '10 mins']],
    mapQuery: 'Beverly Park, Mira Road East',
    mapNote: 'Travel times are approximate and depend on traffic. The exact address is shared with genuine buyers on enquiry.',
    opportunity: 'Own a spacious, well-kept home in the heart of Beverly Park.',
    presentedBy: 'Presented by A&A Landgate – Your Trusted Business Partner and Consultant.',
    ctaChips: ['2 BHK', '1,024 sq ft', 'Beverly Park'],
    pricePill: 'Asking Price: On Inquiry',
    reraNote: 'Resale property. Photos and the walkthrough video are of the actual home; furniture and inclusions are as per the final agreement with the owner. Area as shared by the owner. All details are subject to verification, and buyers are advised to verify all documents independently.',
    media: { dir: 'assets/listings/AAL-RS-002/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg', audio: false,
             photos: [['photo-1.jpg', 'Living room'], ['photo-2.jpg', 'Living & dining'], ['photo-3.jpg', 'Living room with TV unit'],
                      ['photo-4.jpg', 'Modular kitchen'], ['photo-5.jpg', 'Kitchen storage'], ['photo-6.jpg', 'Bedroom 1'],
                      ['photo-7.jpg', 'Built-in wardrobes'], ['photo-8.jpg', 'Bedroom 2 with mood lighting'], ['photo-9.jpg', 'Bedroom 2'],
                      ['photo-10.jpg', 'Green views'], ['photo-11.jpg', 'Bathroom'], ['photo-12.jpg', 'Bathroom 2']] }
  },
  {
    code: 'AAL-RS-003',
    keys: 'godrej woodsville hinjewadi hinjawadi phase 1 pune 2 bhk resale flat for sale 750 sq ft 2 decks deck balcony tower 2 25th floor hill view road facing pool facing clubhouse maan road godrej properties',
    summary: 'Godrej Woodsville resale 2 BHK, 750 sq ft with 2 decks, on the 25th floor at Hinjewadi Phase 1, Pune – clubhouse, pool & road facing with a hill view.',
    slug: 'godrej-woodsville-hinjewadi-2-bhk-resale',
    cat: 'resale',
    developer: 'Godrej Properties',
    name: 'Godrej Woodsville – 2 BHK with 2 Decks, 25th Floor',
    area: 'Hinjewadi, Pune',
    location: 'Godrej Woodsville, Maan Road, Hinjewadi Phase 1, Pune',
    config: '2 BHK · 750 sq ft · 2 Decks · 25th Floor',
    badge: 'RESALE',
    tag: 'Resale',
    status: 'Hinjewadi Phase 1 · Godrej Properties',
    headline: 'GODREJ WOODSVILLE – 2 BHK WITH 2 DECKS ON THE 25TH FLOOR, HINJEWADI PUNE 🌄',
    intro: 'A high-floor 750 sq ft 2 BHK with 2 decks in Tower 2 of Godrej Woodsville, Hinjewadi Phase 1 – facing the clubhouse, swimming pool and road, with a magnificent hill view from the 25th floor. Minutes from Rajiv Gandhi Infotech Park, Pune’s biggest IT hub. 🏙️✨',
    openLine: 'Wake up to the hills – a Godrej home high above Hinjewadi!!',
    facts: [['Property Code', 'AAL-RS-003'], ['Property Type', 'Resale · Residential'],
            ['Project', 'Godrej Woodsville'], ['Developer', 'Godrej Properties'],
            ['Configuration', '2 BHK Apartment'], ['Area', '750 sq ft'],
            ['Decks', '2 decks'], ['Tower & Floor', 'Tower 2 · 25th floor'],
            ['View', 'Magnificent hill view'], ['Facing', 'Clubhouse, swimming pool & road'],
            ['Project Status', 'Under construction'], ['Location', 'Maan Road, Hinjewadi Phase 1, Pune 411057'],
            ['MahaRERA No.', 'P52100046729'], ['Asking Price', 'On Inquiry']],
    highlights: [
      ['🌄', 'Magnificent Hill View', '– from a high 25th-floor home'],
      ['🏊', 'Clubhouse & Pool Facing', '– plus road facing for an open outlook'],
      ['🏡', '750 sq ft 2 BHK with 2 Decks', '– by Godrej Properties at Godrej Woodsville'],
      ['💻', 'About 5 mins to Rajiv Gandhi Infotech Park', '– Pune’s largest IT hub'],
      ['🌳', 'Green Living', '– 400+ trees, an 800 m jogging track and a sky lounge'],
      ['💎', 'Asking Price:', 'On Inquiry']
    ],
    residencesTitle: 'The Home',
    residences: 'This 750 sq ft 2 BHK with two decks sits on the 25th floor of Tower 2 at Godrej Woodsville, high enough to look out over the hills around Hinjewadi. The home faces the clubhouse, swimming pool and road, so the outlook stays open and green. Inside are a living and dining area, a separate kitchen, two bedrooms and two private decks to take in the hills. The images here are the developer’s artist’s impressions of the project and its sample home; the exact floor plan of this flat is shared on enquiry.',
    band: { title: 'Life at Godrej Woodsville', big: '25th', bigLabel: 'floor · hill view',
      points: [['🌄', '<strong>Hill view</strong> from a high floor'],
               ['🌿', '<strong>2 private decks</strong> to enjoy the view'],
               ['🏊', '<strong>Faces the clubhouse & pool</strong>'],
               ['💻', '<strong>Rajiv Gandhi Infotech Park</strong> – about 5 mins'],
               ['🏫', '<strong>Mahindra International School</strong> – about 5 mins'],
               ['🛍️', '<strong>Xion Mall</strong> – about 15 mins']],
      chips: ['2 BHK', '750 sq ft', '2 Decks', '25th Floor', 'Hill View', 'Pool Facing', 'Godrej Properties', 'Hinjewadi Phase 1'] },
    amenitiesTitle: 'Amenities at Godrej Woodsville',
    amenities: ['Clubhouse', 'Swimming Pool', 'Kids’ Pool', 'Gymnasium', 'Sky Lounge & Viewing Deck', '800 m Jogging Track',
                'Open-Air Theatre', 'Mini Theatre', 'Spa & Salon', 'Guest Suite', '24/7 Kitchenette', 'Pharmacy',
                'Creche', 'Kids’ Play Area', 'Cricket Pitch', 'Skating Rink', 'Badminton Court', 'Table Tennis',
                'Yoga Area', 'Party Hall', 'Library / Reading Room', 'Senior Citizens’ Area', 'EV Charging Provision',
                '24x7 Security & CCTV', 'Power Backup', 'Rainwater Harvesting', '400+ Trees & Landscaped Greens'],
    locationPoints: [['📍', '<strong>Address:</strong> Godrej Woodsville, Maan Road, Hinjewadi Phase 1, near Rajiv Gandhi Infotech Park, Pune – 411 057'],
                     ['💻', '<strong>Rajiv Gandhi Infotech Park</strong> and Blue Ridge SEZ close by – a short commute to major IT offices'],
                     ['🚇', '<strong>Pune Metro Line 3</strong> (Hinjewadi – Shivajinagar) corridor serves the area; Balewadi metro about 20 mins'],
                     ['🛣️', '<strong>Mumbai–Bengaluru Highway (NH-48)</strong> and Hinjewadi Road for quick city access'],
                     ['✈️', '<strong>Pune International Airport</strong> about 45 mins']],
    nearby: [['Rajiv Gandhi Infotech Park', '5 mins'], ['Mahindra International School', '5 mins'], ['Blue Ridge SEZ', '0.9 km'],
             ['Nexus Care Hospital', '1.5 km'], ['Hinjewadi Road', '1.5 km'], ['Lifetree Hospital', '1.9 km'],
             ['Xion Mall', '15 mins'], ['Balewadi Metro', '20 mins'], ['Pune Airport', '45 mins']],
    mapQuery: 'Godrej Woodsville, Maan Road, Hinjewadi Phase 1, Pune',
    mapNote: 'Travel times are approximate and depend on traffic. The exact flat details are shared with genuine buyers on enquiry.',
    opportunity: 'Own a high-floor Godrej home with a hill view in Pune’s IT hub.',
    presentedBy: 'Presented by A&A Landgate – Your Trusted Business Partner and Consultant.',
    ctaChips: ['2 BHK', '750 sq ft', '2 Decks', 'Hill View'],
    pricePill: 'Asking Price: On Inquiry',
    rera: 'P52100046729',
    reraNote: 'Resale of a flat in an under-construction project registered with MahaRERA under P52100046729 (Godrej Woodsville, Godrej Properties). Images are the developer’s artist’s impressions, not photographs of this flat. Transfer is subject to the developer’s approval and transfer charges as per the agreement. Area, decks, tower, floor, facing and view as shared by the owner. All details are subject to verification, and buyers are advised to verify all documents independently.',
    media: { dir: 'assets/listings/AAL-RS-003/', tile: 'tile.jpg',
             photos: [['photo-1.jpg', 'Godrej Woodsville towers at dusk', 'ARTIST’S IMPRESSION'], ['photo-2.jpg', 'Aerial view – clubhouse & podium', 'ARTIST’S IMPRESSION'],
                      ['photo-3.jpg', 'Living room opening to the balcony', 'ARTIST’S IMPRESSION'], ['photo-4.jpg', 'Kitchen', 'ARTIST’S IMPRESSION']] }
  },
  {
    code: 'AAL-RS-004',
    keys: 'hiranandani cloverdale cloverland one hiranandani park ghodbunder ghodbandar road thane west 2 bhk resale flat for sale 555 sq ft 6th floor garden view ready to move kasarvadavali brahmand',
    summary: 'Hiranandani Cloverdale resale 2 BHK, 555 sq ft carpet, 6th floor, One Hiranandani Park, Ghodbunder Road, Thane West – garden views, ready to move.',
    slug: 'hiranandani-cloverdale-thane-west-2-bhk-resale',
    cat: 'resale',
    developer: 'House of Hiranandani',
    name: 'Hiranandani Cloverdale – 2 BHK on the 6th Floor',
    area: 'Thane West',
    location: 'Cloverdale, One Hiranandani Park, Ghodbunder Road, Thane West',
    config: '2 BHK · 555 sq ft carpet · 6th Floor',
    badge: 'RESALE',
    tag: 'Resale',
    status: 'One Hiranandani Park · Ghodbunder Road',
    headline: 'HIRANANDANI CLOVERDALE – 2 BHK ON THE 6TH FLOOR, THANE WEST 🌳',
    intro: 'A ready-to-move 2 BHK of 555 sq ft carpet on the 6th floor of Cloverdale, One Hiranandani Park – with wide windows looking straight over the landscaped gardens and towers of the township, on Ghodbunder Road, Thane West. 🏙️✨',
    openLine: 'Garden views, Hiranandani quality and a ready home – move in now!!',
    facts: [['Property Code', 'AAL-RS-004'], ['Property Type', 'Resale · Residential'],
            ['Project', 'Cloverdale, One Hiranandani Park'], ['Developer', 'House of Hiranandani'],
            ['Configuration', '2 BHK Apartment'], ['Carpet Area', '555 sq ft'],
            ['Floor', '6th floor'], ['View', 'Landscaped gardens & township towers'],
            ['Project Status', 'Ready to move (completed project)'], ['Location', 'Ghodbunder Road, Thane West 400607'],
            ['MahaRERA No.', 'P51700000153'], ['Asking Price', 'On Inquiry']],
    highlights: [
      ['🌳', 'Garden-Facing Windows', '– views over One Hiranandani Park’s landscaped greens'],
      ['🏡', '2 BHK · 555 sq ft Carpet', '– on the 6th floor of Cloverdale'],
      ['🍳', 'Modular Kitchen', '– with chimney, hob and a separate utility area'],
      ['✅', 'Ready to Move', '– completed Hiranandani tower'],
      ['🚇', 'Metro Line 4 Coming Up', '– Tikuji-Ni-Wadi station is the nearest stop'],
      ['💎', 'Asking Price:', 'On Inquiry']
    ],
    residencesTitle: 'The Home',
    residences: 'This 2 BHK on the 6th floor of Cloverdale offers 555 sq ft of carpet area in a ready, move-in condition. The living room and both bedrooms have large windows that look out over the township’s landscaped gardens and towers. The modular kitchen has sleek cabinets, a chimney and a gas hob, with a separate utility area for the washing machine. A passage leads to the two bedrooms, and the bathrooms come with glass shower areas and modern fittings. The walkthrough video and photos are of the actual flat.',
    band: { title: 'Life at One Hiranandani Park', big: '555', bigLabel: 'sq ft carpet · 6th floor',
      points: [['🌳', '<strong>Garden views</strong> from the living room and bedrooms'],
               ['🏊', '<strong>Grand clubhouse</strong>, pool and sports courts in the township'],
               ['🏥', '<strong>Hiranandani Hospital</strong> – about 5 mins'],
               ['🛍️', '<strong>R Mall</strong> – about 3 mins · <strong>The Walk</strong> – about 6 mins'],
               ['🎢', '<strong>Suraj Water Park</strong> – about 2 mins · <strong>Tikuji-Ni-Wadi</strong> – about 5 mins']],
      chips: ['2 BHK', '555 sq ft', '6th Floor', 'Garden View', 'Ready to Move', 'Hiranandani'] },
    amenitiesTitle: 'Amenities at One Hiranandani Park',
    amenities: ['Grand Clubhouse', 'Swimming Pool', 'Gymnasium', 'Multi-purpose Hall', 'Badminton Courts', 'Squash Court',
                'Tennis Court', 'Football Practice Zone', 'Basketball Practice Court', 'Volleyball Court', 'Jogging Track',
                'Children’s Play Area', 'Landscaped Gardens', 'Water Bodies', 'Air-conditioned Homes', 'Modular Kitchen',
                'Lifts', 'Power Backup', '24x7 Security'],
    locationPoints: [['📍', '<strong>Address:</strong> Cloverdale, One Hiranandani Park, Ghodbunder Road, Thane West – 400 607'],
                     ['🚇', '<strong>Metro Line 4 (Wadala – Kasarvadavali – Gaimukh):</strong> Tikuji-Ni-Wadi station is the nearest; Kapurbawdi (Line 4 / Line 5 interchange) about 3 km. The first Thane stretch, Gaimukh – Cadbury Junction, is due to open around the turn of 2026–27'],
                     ['🛣️', '<strong>Eastern Express Highway</strong> about 10 mins · <strong>Western Express Highway</strong> about 30 mins'],
                     ['🚇', '<strong>Thane–Borivali twin tunnel</strong> (under construction) starts at Tikuji-Ni-Wadi, about 2.4 km away'],
                     ['🌲', '<strong>Sanjay Gandhi National Park</strong> and Yeoor Hills nearby for weekend nature trails']],
    nearby: [['Suraj Water Park', '2 mins'], ['R Mall', '3 mins'], ['Hiranandani Hospital', '5 mins'],
             ['Hiranandani Foundation School', '5 mins'], ['Tikuji-Ni-Wadi', '5 mins'], ['Hypercity', '6 mins'],
             ['The Walk, Hiranandani Estate', '6 mins'], ['Eastern Express Highway', '10 mins'],
             ['Jupiter Hospital', '15 mins'], ['Viviana Mall', '15 mins'], ['Kapurbawdi Metro', '3 km']],
    mapQuery: 'Cloverdale, One Hiranandani Park, Ghodbunder Road, Thane West',
    mapNote: 'Travel times are approximate and depend on traffic. Metro opening dates are as announced by the government and may change.',
    opportunity: 'Own a ready Hiranandani home with garden views on Ghodbunder Road.',
    presentedBy: 'Presented by A&A Landgate – Your Trusted Business Partner and Consultant.',
    ctaChips: ['2 BHK', '555 sq ft', '6th Floor', 'Ready to Move'],
    pricePill: 'Asking Price: On Inquiry',
    rera: 'P51700000153',
    reraNote: 'Resale flat in Cloverdale, One Hiranandani Park, registered with MahaRERA under P51700000153 (completed project; promoter Roma Builders Pvt. Ltd., House of Hiranandani). Carpet area and floor as shared by the owner. All details are subject to verification, and buyers are advised to verify all documents independently.',
    media: { dir: 'assets/listings/AAL-RS-004/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg',
             photos: [['photo-1.jpg', 'Cloverdale tower'], ['photo-2.jpg', 'Living room with garden-view window'],
                      ['photo-3.jpg', 'View over the landscaped gardens'], ['photo-4.jpg', 'Modular kitchen'],
                      ['photo-5.jpg', 'Utility area'], ['photo-6.jpg', 'Passage to the bedrooms'],
                      ['photo-7.jpg', 'Bedroom 1'], ['photo-8.jpg', 'Bedroom 2 with garden view'],
                      ['photo-9.jpg', 'Bathroom'], ['photo-10.jpg', 'Township gardens & towers'],
                      ['photo-11.jpg', 'One Hiranandani Park towers']] }
  },
  {
    code: 'AAL-RS-005',
    keys: 'hiranandani cloverdale cloverland one hiranandani park ghodbunder ghodbandar road thane west 1+1 bhk jodi flat 1 1 bhk combined connected 2 bhk resale for sale 910 sq ft 5th floor hill view vaastu compliant ready to move',
    summary: 'Hiranandani Cloverdale 1+1 BHK Jodi flat, 910 sq ft carpet, 5th floor, Ghodbunder Road, Thane West – spacious hall, hill view, Vaastu compliant.',
    slug: 'hiranandani-cloverdale-thane-west-1-1-bhk-jodi-resale',
    cat: 'resale',
    developer: 'House of Hiranandani',
    name: 'Hiranandani Cloverdale – 1+1 BHK Jodi on the 5th Floor',
    area: 'Thane West',
    location: 'Cloverdale, One Hiranandani Park, Ghodbunder Road, Thane West',
    config: '1+1 BHK Jodi · 910 sq ft carpet · 5th Floor',
    badge: 'RESALE',
    tag: 'Resale',
    status: 'One Hiranandani Park · Ghodbunder Road',
    headline: 'HIRANANDANI CLOVERDALE – 1+1 BHK JODI FLAT ON THE 5TH FLOOR, THANE WEST 🌄',
    intro: 'Two connected 1 BHK homes joined into one large Jodi flat – 910 sq ft carpet on the 5th floor of Cloverdale, One Hiranandani Park. A spacious hall, natural sunlight and excellent ventilation in the bedrooms and hall, hill views and a Vaastu-compliant layout, on Ghodbunder Road, Thane West. 🏙️✨',
    openLine: 'Space of two homes, comfort of one – with hill views!!',
    facts: [['Property Code', 'AAL-RS-005'], ['Property Type', 'Resale · Residential'],
            ['Project', 'Cloverdale, One Hiranandani Park'], ['Developer', 'House of Hiranandani'],
            ['Configuration', '1+1 BHK Jodi (connected)'], ['Total Carpet Area', '910 sq ft'],
            ['Floor', '5th floor'], ['View', 'Hill view & township greens'],
            ['Light & Air', 'Natural sunlight, excellent ventilation'], ['Vaastu', 'Vaastu compliant'],
            ['Project Status', 'Ready to move (completed project)'], ['Location', 'Ghodbunder Road, Thane West 400607'],
            ['MahaRERA No.', 'P51700000153'], ['Asking Price', 'On Inquiry']],
    highlights: [
      ['🏡', '1+1 BHK Jodi · 910 sq ft Carpet', '– two connected 1 BHK homes joined into one'],
      ['🛋️', 'Spacious Hall', '– room for living, dining and a work corner'],
      ['☀️', 'Natural Sunlight & Excellent Ventilation', '– in the bedrooms and hall'],
      ['🌄', 'Hill View', '– from the 5th floor of Cloverdale'],
      ['🧭', 'Vaastu Compliant', ''],
      ['💎', 'Asking Price:', 'On Inquiry']
    ],
    residencesTitle: 'The Home',
    residences: 'This Jodi flat combines two connected 1 BHK homes on the 5th floor of Cloverdale into one home of 910 sq ft total carpet area. The result is a spacious hall with room for living, dining and a work corner, plus two bedrooms with built-in wardrobes. The bedrooms and hall get plenty of natural sunlight and excellent ventilation, the windows look out to the hills and the township greens, and the layout is Vaastu compliant. The interiors seen in the video include false ceilings with lighting, wooden panelling, a display wall and a modular kitchen; what is included in the sale is shared on enquiry. The walkthrough video and photos are of the actual flat.',
    band: { title: 'Life at One Hiranandani Park', big: '910', bigLabel: 'sq ft carpet · Jodi flat',
      points: [['🌄', '<strong>Hill views</strong>, sunlight and cross-ventilation'],
               ['🏊', '<strong>Grand clubhouse</strong>, pool and sports courts in the township'],
               ['🏥', '<strong>Hiranandani Hospital</strong> – about 5 mins'],
               ['🛍️', '<strong>R Mall</strong> – about 3 mins · <strong>The Walk</strong> – about 6 mins'],
               ['🎢', '<strong>Suraj Water Park</strong> – about 2 mins · <strong>Tikuji-Ni-Wadi</strong> – about 5 mins']],
      chips: ['1+1 BHK Jodi', '910 sq ft', '5th Floor', 'Hill View', 'Vaastu Compliant', 'Hiranandani'] },
    amenitiesTitle: 'Amenities at One Hiranandani Park',
    amenities: ['Grand Clubhouse', 'Swimming Pool', 'Gymnasium', 'Multi-purpose Hall', 'Badminton Courts', 'Squash Court',
                'Tennis Court', 'Football Practice Zone', 'Basketball Practice Court', 'Volleyball Court', 'Jogging Track',
                'Children’s Play Area', 'Landscaped Gardens', 'Water Bodies', 'Air-conditioned Homes', 'Modular Kitchen', 'False Ceiling with Lighting', 'Built-in Wardrobes',
                'Lifts', 'Power Backup', '24x7 Security'],
    locationPoints: [['📍', '<strong>Address:</strong> Cloverdale, One Hiranandani Park, Ghodbunder Road, Thane West – 400 607'],
                     ['🚇', '<strong>Metro Line 4 (Wadala – Kasarvadavali – Gaimukh):</strong> Tikuji-Ni-Wadi station is the nearest; Kapurbawdi (Line 4 / Line 5 interchange) about 3 km. The first Thane stretch, Gaimukh – Cadbury Junction, is due to open around the turn of 2026–27'],
                     ['🛣️', '<strong>Eastern Express Highway</strong> about 10 mins · <strong>Western Express Highway</strong> about 30 mins'],
                     ['🚇', '<strong>Thane–Borivali twin tunnel</strong> (under construction) starts at Tikuji-Ni-Wadi, about 2.4 km away'],
                     ['🌲', '<strong>Sanjay Gandhi National Park</strong> and Yeoor Hills nearby for weekend nature trails']],
    nearby: [['Suraj Water Park', '2 mins'], ['R Mall', '3 mins'], ['Hiranandani Hospital', '5 mins'],
             ['Hiranandani Foundation School', '5 mins'], ['Tikuji-Ni-Wadi', '5 mins'], ['Hypercity', '6 mins'],
             ['The Walk, Hiranandani Estate', '6 mins'], ['Eastern Express Highway', '10 mins'],
             ['Jupiter Hospital', '15 mins'], ['Viviana Mall', '15 mins'], ['Kapurbawdi Metro', '3 km']],
    mapQuery: 'Cloverdale, One Hiranandani Park, Ghodbunder Road, Thane West',
    mapNote: 'Travel times are approximate and depend on traffic. Metro opening dates are as announced by the government and may change.',
    opportunity: 'Own a rare 910 sq ft Jodi home at One Hiranandani Park.',
    presentedBy: 'Presented by A&A Landgate – Your Trusted Business Partner and Consultant.',
    ctaChips: ['1+1 BHK Jodi', '910 sq ft', '5th Floor', 'Vaastu Compliant'],
    pricePill: 'Asking Price: On Inquiry',
    rera: 'P51700000153',
    reraNote: 'Resale flat in Cloverdale, One Hiranandani Park, registered with MahaRERA under P51700000153 (completed project; promoter Roma Builders Pvt. Ltd., House of Hiranandani). Jodi (combined) layout, total carpet area, floor and Vaastu details as shared by the owner; buyers should check the society and municipal records for the combined flats. All details are subject to verification, and buyers are advised to verify all documents independently.',
    media: { dir: 'assets/listings/AAL-RS-005/', tile: 'tile.jpg', video: 'video.mp4', poster: 'poster.jpg', audio: false,
             photos: [['photo-1.jpg', 'Spacious hall with hill view'], ['photo-2.jpg', 'Hall seating by the window'],
                      ['photo-3.jpg', 'Dining area feature wall'], ['photo-4.jpg', 'Modular kitchen'],
                      ['photo-5.jpg', 'Bathroom'], ['photo-6.jpg', 'Bedroom 1 wardrobes'],
                      ['photo-7.jpg', 'Bedroom 1'], ['photo-8.jpg', 'Hall with TV unit'],
                      ['photo-9.jpg', 'Hall window with hill view'], ['photo-10.jpg', 'TV unit & wooden panelling'],
                      ['photo-11.jpg', 'Display shelves'], ['photo-12.jpg', 'Bedroom 2']] }
  }
];

function findProject(code) {
  var all = LUXURY_LISTINGS.concat(NEW_PROJECTS, RESALE_LISTINGS);
  for (var i = 0; i < all.length; i++) if (all[i].code === code || (all[i].oldCodes || []).indexOf(code) > -1) return all[i];
  return null;
}
var CAT_LABEL = { luxury: 'Luxury Collection', 'new': 'New Projects', resale: 'Resale' };
var CAT_BACK = { luxury: 'All Luxury Collection', 'new': 'All New Projects', resale: 'All Resale Properties' };
function npEsc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// LISTINGS: New Projects tiles ("icons")
function renderProjectTiles() {
  renderFeatured();
  setTimeout(fpArrows, 0);
  renderTileGrid(LUXURY_LISTINGS, 'lx-tiles', 'lx-count');
  renderTileGrid(NEW_PROJECTS, 'np-tiles', 'np-count');
  renderTileGrid(RESALE_LISTINGS, 'rs-tiles', 'rs-count');
}
// HOME: Featured Premium Projects (Luxury Collection + New Projects)
function renderFeatured() {
  var box = document.getElementById('fp-grid');
  if (!box) return;
  box.innerHTML = LUXURY_LISTINGS.concat(NEW_PROJECTS).map(function(p) {
    var lux = p.cat === 'luxury';
    return '<a class="fp-card" href="/projects/' + p.slug + '/" onclick="openProject(\'' + p.code + '\');return false;" aria-label="' + npEsc(p.name + ', ' + p.location + ' – view details') + '">' +
      '<span class="fp-img"><img src="' + p.media.dir + p.media.tile + '" alt="' + npEsc(p.name + ' ' + p.area) + '" loading="lazy">' +
      '<span class="fp-cat' + (lux ? ' lux' : '') + '">' + (lux ? 'LUXURY COLLECTION' : npEsc(p.badge || 'NEW PROJECT')) + '</span></span>' +
      '<span class="fp-body"><span class="np-code"><small>CODE</small>' + p.code + '</span>' +
      '<span class="fp-name">' + npEsc(p.name) + '</span>' +
      '<span class="fp-loc">📍 ' + npEsc(p.location) + '</span>' +
      '<span class="fp-cfg">' + npEsc(p.config) + '</span>' +
      '<span class="fp-desc">' + npEsc(p.summary || '') + '</span>' +
      '<span class="fp-go">View Details →</span></span></a>';
  }).join('');
}
function fpScroll(dir) {
  var g = document.getElementById('fp-grid'); if (!g) return;
  var card = g.querySelector('.fp-card'); var step = card ? card.getBoundingClientRect().width + 24 : g.clientWidth;
  g.scrollBy({ left: dir * step, behavior: 'smooth' });
}
function fpArrows() {
  var g = document.getElementById('fp-grid'); if (!g) return;
  var p = document.querySelector('.fp-arrow.prev'), n = document.querySelector('.fp-arrow.next');
  if (p) p.disabled = g.scrollLeft < 8;
  if (n) n.disabled = g.scrollLeft + g.clientWidth >= g.scrollWidth - 8;
}
window.addEventListener('resize', function() { fpArrows(); });
function renderTileGrid(list, boxId, countId) {
  var box = document.getElementById(boxId);
  if (!box) return;
  box.innerHTML = list.map(function(p) {
    var m = p.media, n = (m.video ? 1 : 0), ph = m.photos.length;
    return '<a class="np-tile" href="/projects/' + p.slug + '/" onclick="openProject(\'' + p.code + '\');return false;" aria-label="' + npEsc(p.name + ', ' + p.location + ' – view project') + '">' +
      '<span class="np-tile-img"><img src="' + m.dir + m.tile + '" alt="' + npEsc(p.name + ' ' + p.area) + '" loading="lazy">' +
      '</span>' +
      '<span class="np-tile-info"><span class="np-tile-tags"><span class="np-tile-badge">' + npEsc(p.badge || 'NEW LAUNCH') + '</span><span class="np-code"><small>CODE</small>' + p.code + '</span></span>' +
      '<span class="np-tile-name">' + npEsc(p.name) + '</span>' +
      '<span class="np-tile-loc">📍 ' + npEsc(p.location) + '</span>' +
      '<span class="np-tile-cfg">' + npEsc(p.config) + '</span>' +
      '<span class="np-tile-mediacount">' + (n ? '▶ ' + n + ' Video · ' : '') + ph + ' Photos</span>' +
      '<span class="np-tile-go">' + (p.cat === 'resale' ? 'View Property' : 'View Project') + ' →</span></span></a>';
  }).join('');
  var c = document.getElementById(countId);
  if (c) c.textContent = list.length;
}

// NEW PROJECT: full detail page — identical layout for every project.
// Section order: Announcement · Key Details · Highlights · Residences* · Feature band ·
// Amenities* · Floor/Master Layout* · Unit Plans* · Location & Connectivity · Developer* · CTA · RERA   (*only if provided)
function sectorView(p, id) {
  // A single-sector version of a multi-sector listing, used for its own crawlable page.
  var x = p.sectors.filter(function(s) { return s.id === id; })[0];
  var others = p.sectors.filter(function(s) { return s.id === 'township'; });
  var q = Object.assign({}, p), reraNo = '';
  (x.facts || []).forEach(function(f) { if (/rera/i.test(f[0]) && /^P/.test(f[1])) reraNo = f[1]; });
  var cfg = x.prices.map(function(r) { return r[0]; });
  q._sector = id; q.parentSlug = p.slug; q.parentName = p.name;
  q.name = x.name + ' – Hiranandani × Krisala';
  q.config = cfg.join(', ') + ' · Sector ' + x.name;
  q.status = 'Sector ' + x.name + ' · North Hinjewadi';
  q.headline = ('Sector ' + x.name + ' – Hiranandani × Krisala Township, North Hinjewadi ✨').toUpperCase().replace('✨', '✨');
  q.intro = x.text;
  q.openLine = x.tagline || p.openLine;
  q.facts = [['Property Code', p.code + ' · ' + x.name], ['Sector', x.title], ['Developers', p.developer]]
    .concat((x.facts || []).filter(function(f) { return !/rera/i.test(f[0]); }))
    .concat([['Starting Price', x.prices[0][2]], ['Township', '105 acres · Hiranandani × Krisala'], ['Location', p.location],
             ['MahaRERA No.', reraNo || 'Shared on enquiry'], ['Presentation', 'Virtual Connect available']]);
  q.highlights = (x.highlights || []).slice(0, 5).map(function(h) { return ['✨', h, '']; })
    .concat([['💎', 'Price From:', x.prices[0][2] + ' (tentative)']]);
  q.band = { title: 'Sector ' + x.name + ' – Configurations & Prices', big: x.prices[0][2].replace(' onwards', '').replace(' Lacs', ' L'), bigLabel: 'onwards · tentative',
    points: x.prices.map(function(r) { return ['🏡', '<strong>' + npEsc(r[0]) + '</strong> – ' + npEsc(r[1]) + ' · ' + npEsc(r[2])]; }),
    chips: ['Sector ' + x.name].concat(cfg).concat(['North Hinjewadi']) };
  q.residencesTitle = 'About Hiranandani × Krisala Township';
  q.sectors = [Object.assign({}, x, { noLink: true })].concat(others);
  q.sectorsKicker = 'Hiranandani × Krisala Township';
  q.sectorsTitle = 'Sector ' + x.name + ' – Prices, Photos & Videos';
  q.rera = reraNo;
  q.aka = ['Krisala Hiranandani ' + x.name, 'Hiranandani Krisala ' + x.name, 'Hiranandani ' + x.name + ' Hinjewadi', 'Krisala ' + x.name + ' Pune'];
  q.virtualConnect = 'See Sector ' + x.name + ' without travelling – book a Virtual Connect, a live online presentation with our team covering the township, ' + x.name + ' floor plans, prices and current offers, at a time that suits you.';
  q.opportunity = 'Book a Virtual Connect or a site visit for Sector ' + x.name + ' at Hiranandani × Krisala.';
  q.ctaChips = cfg.concat(['Virtual Connect']);
  q.pricePill = 'From ' + x.prices[0][2];
  return q;
}

function renderSectors(p, enquire) {
  var m = p.media, e = npEsc;
  var tabs = p.sectors.map(function(x, i) {
    return '<button class="sx-tab' + (i ? '' : ' on') + '" type="button" role="tab" aria-selected="' + (i ? 'false' : 'true') + '" data-sx="' + x.id + '" onclick="sxShow(this)"><small>' + e(x.kicker || 'Sector') + '</small>' + e(x.name) + '</button>';
  }).join('');
  var panels = p.sectors.map(function(x, i) {
    var vc = 'openEnquiry(\'' + p.code + '\',\'' + e(p.name + ' – ' + x.name + ' – Virtual Connect').replace(/'/g, "\\'") + '\')';
    return '<div class="sx-panel' + (i ? '' : ' on') + '" role="tabpanel" id="sector-' + x.id + '" data-sx-panel="' + x.id + '">' +
      '<div class="sx-intro"><span class="sx-kicker">' + e(x.kicker || 'Sector') + '</span><h3>' + e(x.title || x.name) + '</h3>' +
        (x.tagline ? '<p class="sx-tagline">' + e(x.tagline) + '</p>' : '') + '<p>' + e(x.text) + '</p>' +
        (x.facts ? '<div class="sx-facts">' + x.facts.map(function(f) { return '<div><small>' + e(f[0]) + '</small><b>' + e(f[1]) + '</b></div>'; }).join('') + '</div>' : '') + '</div>' +
      (x.prices ? '<h4>Configurations &amp; Pricing</h4><div class="pd-table-wrap"><table class="pd-table sx-price"><thead><tr><th>Configuration</th><th>Carpet Area</th><th>Price</th></tr></thead><tbody>' +
        x.prices.map(function(r) { return '<tr><td>' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td><b>' + e(r[2]) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' +
        (x.priceNote ? '<p class="pd-map-note">' + e(x.priceNote) + '</p>' : '') : '') +
      (x.highlights ? '<h4>Highlights</h4><ul class="pd-amen sx-hl">' + x.highlights.map(function(h) { return '<li>' + e(h) + '</li>'; }).join('') + '</ul>' : '') +
      (x.photos ? '<h4>Photos</h4><div class="sx-gal">' + x.photos.map(function(ph) {
          return '<a href="' + m.dir + ph[0] + '" target="_blank" rel="noopener"><img src="' + m.dir + ph[0] + '" alt="' + e(p.name + ' ' + x.name + ' – ' + ph[1]) + '" loading="lazy"><span>' + e(ph[1]) + '</span></a>'; }).join('') + '</div>' +
        '<p class="pd-map-note">' + e(x.photoNote || 'Artist’s impressions from the developer. Tap a picture to enlarge.') + '</p>' : '') +
      (x.plans ? '<h4>Floor Plans</h4><div class="pd-units">' + x.plans.map(function(u) {
          return '<a class="pd-unit" href="' + m.dir + u[0] + '" target="_blank" rel="noopener"><span class="pd-unit-img"><img src="' + m.dir + u[0] + '" alt="' + e(p.name + ' ' + x.name + ' ' + u[1] + ' floor plan') + '" loading="lazy"></span>' +
            '<span class="pd-unit-cfg">' + e(u[1]) + '</span><span class="pd-unit-area">' + e(u[2]) + ' sq ft <small>RERA carpet</small></span></a>'; }).join('') + '</div>' +
        '<p class="pd-map-note">Typical unit plans from the developer’s floor plan booklet; tap a plan to enlarge.</p>' : '') +
      (x.videos ? '<h4>Videos</h4><div class="sx-vids">' + x.videos.map(function(v) {
          return '<figure class="' + (v[3] === 'v' ? 'sx-vert' : '') + '"><video controls playsinline preload="none" poster="' + m.dir + v[1] + '" src="' + m.dir + v[0] + '"></video><figcaption>' + e(v[2]) + '</figcaption></figure>'; }).join('') + '</div>' : '') +
      (x.prices && !x.noLink && !p._sector ? '<p class="sx-more"><a href="/projects/' + p.slug + '/' + x.id + '/">View the full Sector ' + e(x.name) + ' page – prices, floor plans &amp; FAQs →</a></p>' : '') +
      (x.rera ? '<p class="sx-rera">MahaRERA: ' + e(x.rera) + '</p>' : '') +
      '<div class="sx-cta"><span>&#128421; See ' + e(x.name) + ' live with our team in a Virtual Connect presentation.</span>' +
        '<button class="np-enquire" type="button" onclick="' + vc + '">Arrange a Virtual Connect</button></div>' +
    '</div>';
  }).join('');
  var back = p._sector ? '<p class="sx-more" style="text-align:center;margin:-0.6rem 0 1.4rem;"><a href="/projects/' + p.parentSlug + '/">← Explore all four sectors of ' + e(p.parentName) + '</a></p>' : '';
  return '<section class="pd-sectors" id="sectors"><div class="sx-head"><span class="section-tag">' + e(p.sectorsKicker || 'Explore the Township') + '</span><h2>' + e(p.sectorsTitle || 'Choose Your Sector') + '</h2></div>' +
    back + '<div class="sx-tabs" role="tablist">' + tabs + '</div>' + panels + '</section>';
}

function sxShow(btn) {
  var root = btn.closest('.pd-sectors'), id = btn.getAttribute('data-sx');
  root.querySelectorAll('.sx-tab').forEach(function(t) { var on = t === btn; t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
  root.querySelectorAll('.sx-panel').forEach(function(pn) {
    var on = pn.getAttribute('data-sx-panel') === id; pn.classList.toggle('on', on);
    if (!on) pn.querySelectorAll('video').forEach(function(v) { v.pause(); });
  });
  if (history.replaceState) history.replaceState(null, '', '#sector-' + id);
}

function renderProjectPage(p) {
  var m = p.media;
  var slides = [], thumbs = [];
  if (m.video) {
    slides.push('<div class="np-slide"><span class="np-kind">VIDEO</span><video src="' + m.dir + m.video + '" poster="' + m.dir + m.poster + '" muted loop playsinline preload="metadata"></video>' +
                (m.audio === false ? '' : '<button class="np-sound" type="button">&#128263; Tap for sound</button>') + '</div>');
    thumbs.push('<button class="pd-thumb" type="button" aria-label="Show video"><img src="' + m.dir + m.poster + '" alt=""><span class="pd-play">▶</span></button>');
  }
  m.photos.forEach(function(ph, i) {
    slides.push('<div class="np-slide"><span class="np-kind">' + npEsc(ph[2] || 'PHOTO') + '</span><img src="' + m.dir + ph[0] + '" alt="' + npEsc(p.name + ' ' + p.area + ' – ' + ph[1]) + '" loading="lazy">' +
                '<span class="np-cap">' + npEsc(ph[1]) + '</span></div>');
    thumbs.push('<button class="pd-thumb" type="button" aria-label="Show ' + npEsc(ph[1]) + '"><img src="' + m.dir + ph[0] + '" alt="" loading="lazy"></button>');
  });
  var mapSrc = 'https://maps.google.com/maps?q=' + encodeURIComponent(p.mapQuery) + '&z=14&output=embed';
  var enquire = 'openEnquiry(\'' + p.code + '\',\'' + npEsc(p.name + ' – ' + (p.tag || 'New Launch') + ', ' + p.area).replace(/'/g, "\\'") + '\')';
  var chips = function(list) { return list.map(function(c) { return '<span>' + npEsc(c) + '</span>'; }).join(''); };
  var sec = function(title, body, cls) { return '<section class="pd-card' + (cls ? ' ' + cls : '') + '"><h3>' + title + '</h3>' + body + '</section>'; };
  var b = p.band;
  var cat = p.cat || 'new';

  var html =
    '<div class="page-header" style="padding-top:8rem;">' +
      '<div class="pd-crumb"><a href="/listings/" onclick="showPage(\'listings\');return false;">Listings</a> &nbsp;›&nbsp; <a href="/listings/#' + cat + '" onclick="backToCat(\'' + cat + '\');return false;">' + CAT_LABEL[cat] + '</a> &nbsp;›&nbsp; ' + p.code + '</div>' +
      '<span class="section-tag-light">' + npEsc(p.tag || 'New Launch') + ' · ' + npEsc(p.status) + '</span>' +
      '<h1>' + npEsc(p.name) + '</h1>' +
      '<p>' + npEsc(p.config) + ' · ' + npEsc(p.location) + '</p>' +
      (p.aka && p.aka.length ? '<p class="pd-aka">Also known as ' + p.aka.map(npEsc).join(' · ') + '</p>' : '') +
      '<div class="pd-hero-meta"><span class="np-code"><small>PROPERTY CODE</small>' + p.code + '</span><span class="pd-pill">' + (p.rera ? 'MahaRERA ' + p.rera : npEsc(p.pricePill || '')) + '</span></div>' +
      '<div class="pd-hero-cta"><button class="np-enquire" type="button" onclick="' + enquire + '">&#128242; Enquire Now</button>' +
      '<button class="pd-btn-ghost" type="button" onclick="shareProject(\'' + p.code + '\')">Share Project</button></div>' +
    '</div>' +
    '<div class="pd-wrap"><div class="pd-grid">' +
      '<aside class="pd-media"><div class="np-reel" data-reel><div class="np-track">' + slides.join('') + '</div>' +
        '<button class="np-arrow prev" type="button" aria-label="Previous">&#8249;</button><button class="np-arrow next" type="button" aria-label="Next">&#8250;</button></div>' +
        '<div class="np-dots"></div><div class="pd-thumbs">' + thumbs.join('') + '</div>' +
        '<div class="pd-media-note">Swipe or tap to view ' + (m.video ? 'video &amp; photos' : 'photos') + '</div>' +
        (m.youtube ? '<a class="pd-yt" href="https://youtu.be/' + m.youtube + '" target="_blank" rel="noopener">&#9654; Watch Walkthrough Video</a>' : '') + '</aside>' +
      '<div class="pd-main">' +
        '<section class="pd-card"><h2>' + npEsc(p.headline) + '</h2><p class="pd-lead">' + npEsc(p.intro) + '</p><div class="np-open">' + npEsc(p.openLine) + '</div></section>' +
        (p.virtualConnect ? '<section class="pd-card pd-vc"><div class="pd-vc-ic">&#128421;</div><div><h3>Virtual Connect</h3><p>' + npEsc(p.virtualConnect) + '</p>' +
          '<button class="np-enquire" type="button" onclick="openEnquiry(\'' + p.code + '\',\'' + npEsc(p.name + ' – Virtual Connect presentation').replace(/'/g, "\\'") + '\')">&#128197; Arrange a Virtual Connect</button></div></section>' : '') +
        sec('Key Details', '<dl class="pd-facts">' + p.facts.map(function(f) { return '<div class="pd-fact"><dt>' + npEsc(f[0]) + '</dt><dd>' + npEsc(f[1]) + '</dd></div>'; }).join('') + '</dl>') +
        sec(cat === 'resale' ? '✨ Property Highlights' : '✨ Project Highlights', '<ul class="np-hl">' + p.highlights.map(function(h) { return '<li><span class="ic">' + h[0] + '</span><span><strong>' + npEsc(h[1]) + '</strong> ' + npEsc(h[2]) + '</span></li>'; }).join('') + '</ul>') +
        (p.residences ? sec(npEsc(p.residencesTitle || 'The Residences'), '<p class="pd-lead">' + npEsc(p.residences) + '</p>') : '') +
        (b ? sec(npEsc(b.title), '<div class="pd-offer-row"><div class="pd-offer-big"><b>' + npEsc(b.big) + '</b><span>' + npEsc(b.bigLabel) + '</span></div>' +
              '<div class="pd-offer-steps">' + b.points.map(function(o) { return '<div><span>' + o[0] + '</span><span>' + o[1] + '</span></div>'; }).join('') + '</div></div>' +
              '<div class="np-chips">' + chips(b.chips) + '</div>', 'pd-offer') : '') +
        (p.amenities ? sec(npEsc(p.amenitiesTitle || 'Amenities'), '<ul class="pd-amen">' + p.amenities.map(function(a) { return '<li>' + npEsc(a) + '</li>'; }).join('') + '</ul>') : '') +
        (p.layouts || (p.layout ? [p.layout] : [])).map(function(l) {
          return sec(npEsc(l.title || 'Master Layout'), '<div class="pd-layout"><a href="' + m.dir + l.img + '" target="_blank" rel="noopener"><img src="' + m.dir + l.img + '" alt="' + npEsc(p.name + ' – ' + (l.title || 'master layout plan')) + '" loading="lazy"></a></div><p class="pd-map-note">' + npEsc(l.caption) + '</p>');
        }).join('') +
        (p.areaTable ? sec(npEsc(p.areaTable.title || 'Configurations & Availability'), '<div class="pd-table-wrap"><table class="pd-table"><thead><tr>' +
          p.areaTable.head.map(function(h) { return '<th>' + npEsc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          p.areaTable.rows.map(function(r) { return '<tr>' + r.map(function(c, i) {
            var sold = i === r.length - 1 && /sold out/i.test(c);
            return '<td' + (sold ? ' class="pd-sold"' : '') + '>' + npEsc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>' + (p.areaTable.note ? '<p class="pd-map-note">' + npEsc(p.areaTable.note) + '</p>' : '')) : '') +
        (p.units ? sec('Unit Plans &amp; Carpet Areas', '<div class="pd-units">' + p.units.list.map(function(u) {
            return '<a class="pd-unit" href="' + m.dir + u[4] + '" target="_blank" rel="noopener"><span class="pd-unit-img"><img src="' + m.dir + u[4] + '" alt="' + npEsc(p.name + ' ' + u[0] + ' flat ' + u[1] + ' ' + u[2] + ' plan') + '" loading="lazy"></span>' +
              '<span class="pd-unit-cfg">' + npEsc(u[2]) + '</span><span class="pd-unit-meta">' + npEsc(u[0]) + (u[1] ? ' · Flat ' + npEsc(u[1]) : '') + '</span><span class="pd-unit-area">' + npEsc(u[3]) + ' sq ft <small>RERA carpet</small></span></a>';
          }).join('') + '</div><p class="pd-map-note">' + npEsc(p.units.note) + ' Tap a plan to enlarge.</p>') : '') +
        sec('Location &amp; Connectivity', '<ul class="pd-loc-list">' + p.locationPoints.map(function(l) { return '<li><span>' + l[0] + '</span><span>' + l[1] + '</span></li>'; }).join('') + '</ul>' +
          (p.nearby ? '<div class="pd-near">' + p.nearby.map(function(n) { return '<div><span>' + npEsc(n[0]) + '</span><b>' + npEsc(n[1]) + '</b></div>'; }).join('') + '</div>' : '') +
          '<div class="pd-map"><iframe src="' + mapSrc + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map – ' + npEsc(p.location) + '"></iframe></div>' +
          '<p class="pd-map-note">' + npEsc(p.mapNote) + '</p>') +
        (p.about ? sec('About the Developer', '<p class="pd-lead"><strong style="color:var(--navy);">' + npEsc(p.about.name) + '</strong> – ' + npEsc(p.about.text) + '</p>') : '') +
        '<section class="pd-cta"><p>' + npEsc(p.opportunity) + '</p>' +
          '<div class="np-chips" style="justify-content:center;">' + chips(p.ctaChips) + '</div>' +
          '<p style="font-family:Inter,sans-serif;font-style:normal;font-size:14px;color:var(--muted);margin-bottom:1.1rem;">📲 Connect with us to know more &amp; ' + (cat === 'resale' ? 'schedule a private viewing.' : 'secure your preferred unit.') + '</p>' +
          (p.presentedBy ? '<p style="font-size:1.05rem;margin:-0.4rem 0 1.1rem;">' + npEsc(p.presentedBy) + '</p>' : '') +
          '<div class="pd-cta-btns"><button class="np-enquire" type="button" onclick="' + enquire + '">&#128242; Enquire Now</button>' +
          '<button class="pd-btn-line" type="button" onclick="shareProject(\'' + p.code + '\')">Share Project</button></div></section>' +
        (p.rera ? '<div class="np-rera"><strong>MAHA RERA NO: ' + p.rera + '</strong><br>' + npEsc(p.reraNote) +
          ' Details at <a href="https://maharera.maharashtra.gov.in" target="_blank" rel="noopener">maharera.maharashtra.gov.in</a>. ' +
          'Images are rendered / reference images for illustration. Project particulars are subject to the developer’s terms; buyers are advised to verify all details independently. All trademarks and logos belong to their respective owners.</div>'
          : '<div class="np-rera"><strong>PLEASE NOTE</strong><br>' + npEsc(p.reraNote) + '</div>') +
      '</div>' +
    '</div>' +
    (p.sectors ? renderSectors(p, enquire) : '') +
    '<div class="pd-back"><button class="pd-btn-line" type="button" onclick="backToCat(\'' + cat + '\')">← ' + CAT_BACK[cat] + '</button></div></div>';

  document.getElementById('project-root').innerHTML = html;
  initReel(document.querySelector('#project-root [data-reel]'));
}

function openProject(code) {
  var p = findProject(code);
  if (!p) { location.href = '/listings/'; return; }
  if (projectUrl(p)) { location.href = projectUrl(p); return; }
  renderProjectPage(p);
  showPage('project');
  document.title = p.name + ' ' + (p.tag || 'New Launch') + ', ' + p.area + ' (' + p.code + ') | A&A Landgate';
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', p.name + (p.cat === 'resale' ? '' : ' by ' + p.developer) + ' – ' + p.config + ' at ' + p.location + '. ' + (p.tag || 'New Launch') + '.' + (p.rera ? ' MahaRERA ' + p.rera + '.' : '') + ' Enquire with A&A Landgate.');
  if (history.replaceState) history.replaceState(null, '', '#project/' + p.code);
}
function backToNewProjects() { backToCat('new'); }
function backToCat(cat) { location.href = '/listings/#' + (CAT_LABEL[cat] ? cat : 'new'); }

function shareProject(code) {
  var p = findProject(code); if (!p) return;
  var url = 'https://www.aalandgate.com/projects/' + p.slug + '/';
  var text = p.name + ' – ' + (p.tag || 'New Launch') + ', ' + p.location + ' (' + code + ')';
  if (navigator.share) { navigator.share({ title: text, text: text, url: url }).catch(function(){}); }
  else { window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener'); }
}

// LISTINGS: Luxury Collection / New Projects / Resale categories
function showListingCat(cat) {
  ['luxury', 'new', 'resale'].forEach(function(c) {
    var on = (c === cat);
    var tab = document.getElementById('cat-tab-' + c);
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', on);
    document.getElementById('cat-' + c).hidden = !on;
  });
}

// 9:16 reel carousel (video + photos in an identical frame)
function playVisibleReels() {
  document.querySelectorAll('[data-reel]').forEach(function(r) { if (r._go) r._go(r._i || 0); });
}
function initReel(reel) {
  if (!reel) return;
  var track = reel.querySelector('.np-track'), slides = track.children, n = slides.length;
  var dots = reel.parentNode.querySelector('.np-dots');
  dots.innerHTML = '';  // static pages are saved with dots already drawn
  var thumbs = reel.parentNode.querySelectorAll('.pd-thumb');
  for (var k = 0; k < n; k++) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'np-dot'; d.setAttribute('aria-label', 'Show slide ' + (k + 1));
    d.onclick = (function(k) { return function() { go(k); }; })(k);
    dots.appendChild(d);
  }
  Array.prototype.forEach.call(thumbs, function(t, k) { t.onclick = function() { go(k); }; });
  function go(j) {
    var i = reel._i = (j + n) % n;
    track.style.transform = 'translateX(' + (-100 * i) + '%)';
    Array.prototype.forEach.call(dots.children, function(d, k) { d.classList.toggle('on', k === i); });
    Array.prototype.forEach.call(thumbs, function(t, k) { t.classList.toggle('on', k === i); });
    var visible = reel.offsetParent !== null;
    Array.prototype.forEach.call(slides, function(s, k) {
      var v = s.querySelector('video');
      if (!v) return;
      if (k === i && visible) { var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); } else { v.pause(); }
    });
  }
  reel._go = go;
  reel.querySelector('.np-arrow.prev').onclick = function() { go(reel._i - 1); };
  reel.querySelector('.np-arrow.next').onclick = function() { go(reel._i + 1); };
  var x0 = null;
  reel.addEventListener('touchstart', function(e) { x0 = e.touches[0].clientX; }, { passive: true });
  reel.addEventListener('touchend', function(e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(reel._i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  var snd = reel.querySelector('.np-sound');
  if (snd) snd.onclick = function() {
    var v = reel.querySelector('video');
    v.muted = !v.muted;
    if (!v.muted) v.play();
    snd.innerHTML = v.muted ? '&#128263; Tap for sound' : '&#128266; Sound on';
  };
  go(0);
}
(function initNewProjects() {
  renderProjectTiles();
  // start/stop reel video when its page is opened or left
  var pp = document.getElementById('project-page');
  if (pp && window.MutationObserver) new MutationObserver(playVisibleReels).observe(pp, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('hashchange', function() {
    var h = location.hash;
    if (h.indexOf('#project/') === 0) { var p = findProject(decodeURIComponent(h.substring(9))); location.replace(projectUrl(p) || '/listings/'); }
    else if (REAL_URL[h.substring(1)]) location.replace(REAL_URL[h.substring(1)]);
  });
})();

// LISTINGS: enquiry form (code + name + contact + email) → WhatsApp
function openEnquiry(code, propertyName) {
  var form = document.getElementById('np-form');
  form.reset();
  form.style.display = '';
  document.getElementById('np-done').style.display = 'none';
  document.getElementById('np-err').style.display = 'none';
  form.querySelectorAll('input').forEach(function(el) { el.classList.remove('invalid'); });
  document.getElementById('np-code').value = code;
  document.getElementById('np-prop').textContent = propertyName || '';
  var m = document.getElementById('np-modal');
  m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
  setTimeout(function() { document.getElementById('np-name').focus(); }, 60);
}
function closeEnquiry() {
  var m = document.getElementById('np-modal');
  m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
}
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeEnquiry(); });
['np-name', 'np-phone', 'np-email'].forEach(function(id) {
  var el = document.getElementById(id);
  if (el) el.addEventListener('input', function() { el.classList.remove('invalid'); document.getElementById('np-err').style.display = 'none'; });
});

function submitListingEnquiry(evt) {
  if (evt) evt.preventDefault();
  if (val('np-website')) return false;   // spam trap
  var err = document.getElementById('np-err');
  err.style.display = 'none';
  var code = val('np-code'), prop = document.getElementById('np-prop').textContent;
  var name = val('np-name'), phone = val('np-phone').replace(/\D/g, ''), email = val('np-email');
  var checks = [['np-name', name.length >= 2, 'Please enter your full name.'],
                ['np-phone', /^[6-9]\d{9}$/.test(phone), 'Please enter a valid 10-digit mobile number.'],
                ['np-email', !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), 'Please enter a valid email address, or leave it blank.']];
  var firstBad = null;
  checks.forEach(function(c) {
    document.getElementById(c[0]).classList.toggle('invalid', !c[1]);
    if (!c[1] && !firstBad) firstBad = c;
  });
  if (firstBad) { document.getElementById(firstBad[0]).focus(); return showErr(err, firstBad[2]); }

  var lines = [
    '*New Listing Enquiry — A&A Landgate Website*',
    '─────────────────────',
    '*Property Code:* ' + code,
    prop ? '*Property:* ' + prop : null,
    '*Name:* ' + name,
    '*Contact:* +91 ' + phone,
    '*Email:* ' + (email || 'Not provided'),
    '─────────────────────',
    '_Submitted via www.aalandgate.com_'
  ].filter(Boolean);
  var wa = 'https://wa.me/' + WHATSAPP_FALLBACK + '?text=' + encodeURIComponent(lines.join('\n'));

  // Also log to Google Sheet once the Apps Script URL is set (see Leads Setup Guide)
  if (LEAD_ENDPOINT && LEAD_ENDPOINT.indexOf('http') === 0) {
    try {
      fetch(LEAD_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ leadType: 'Listing Enquiry', propertyCode: code, property: prop, fullName: name,
          phone: phone, email: email, page: 'Listings', submittedAt: new Date().toISOString() }) });
    } catch (e) {}
  }

  document.getElementById('np-done-code').textContent = code;
  document.getElementById('np-done-wa').href = wa;
  document.getElementById('np-form').style.display = 'none';
  document.getElementById('np-done').style.display = 'block';
  if (window.aaTrack) aaTrack('generate_lead', { form: 'property_enquiry', property_code: code });
  window.open(wa, '_blank', 'noopener');
  return false;
}

/* ============================================================ FREE TOOLS CALCULATORS ============================================================ */
function switchTool(name) {
  ['emi','stamp','rvb','budget','totalcost'].forEach(function(t){
    var panel = document.getElementById('panel-' + t);
    var tab = document.getElementById('tab-' + t);
    if (panel) panel.style.display = (t === name) ? 'block' : 'none';
    if (tab) tab.classList.toggle('t-active', t === name);
  });
  var target = document.querySelector('.tools-tabs-nav');
  if (target) target.scrollIntoView({behavior:'smooth', block:'start'});
}

function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function pct(n) { return n.toFixed(2) + '%'; }

function calcEMI() {
  var P = parseFloat(document.getElementById('emi-loan').value) || 0;
  var annualRate = parseFloat(document.getElementById('emi-rate').value) || 0;
  var years = parseInt(document.getElementById('emi-tenure').value) || 0;
  if (!P || !annualRate || !years) { alert('Please fill in all fields.'); return; }
  var r = annualRate / 12 / 100;
  var n = years * 12;
  var emi = P * r * Math.pow(1+r,n) / (Math.pow(1+r,n) - 1);
  var total = emi * n;
  var interest = total - P;
  var res = document.getElementById('emi-result');
  res.classList.add('cr-show');
  document.getElementById('emi-monthly').textContent = inr(emi);
  document.getElementById('emi-principal').textContent = inr(P);
  document.getElementById('emi-interest').textContent = inr(interest);
  document.getElementById('emi-total').textContent = inr(total);
  document.getElementById('emi-int-pct').textContent = pct(interest/P*100);
}

function calcStampDuty() {
  var val = parseFloat(document.getElementById('sd-value').value) || 0;
  var loc = document.getElementById('sd-location').value;
  var gender = document.getElementById('sd-gender').value;
  var type = document.getElementById('sd-type').value;
  if (!val) { alert('Please enter property value.'); return; }
  var sdPct, metro, regAmt;
  /* Maharashtra Stamp Duty Rates (verified Dec 2026) */
  /* Women's 1% concession applies only to residential property owned solely by women */
  var womanRate = (gender === 'female' && type === 'residential');
  if (loc === 'mumbai') {
    sdPct = womanRate ? 0.04 : 0.05;
    metro = 0.01; /* 1% metro cess on market value */
    regAmt = Math.min(val * 0.01, 30000);
  } else if (loc === 'mmr') {
    sdPct = womanRate ? 0.05 : 0.06;
    metro = 0.01; /* 1% local body cess */
    regAmt = Math.min(val * 0.01, 30000);
  } else if (loc === 'pune') {
    sdPct = womanRate ? 0.05 : 0.06;
    metro = 0.01;
    regAmt = Math.min(val * 0.01, 30000);
  } else if (loc === 'rural') {
    sdPct = womanRate ? 0.03 : 0.04; /* gram panchayat areas */
    metro = 0;
    regAmt = Math.min(val * 0.01, 30000);
  } else {
    sdPct = womanRate ? 0.05 : 0.06; /* other municipal corporations: 5% + 1% LBT */
    metro = 0;
    regAmt = Math.min(val * 0.01, 30000);
  }
  var stamp = val * sdPct;
  var metroAmt = val * metro;
  var total = stamp + metroAmt + regAmt;
  var effPct = total / val * 100;
  var res = document.getElementById('sd-result');
  res.classList.add('cr-show');
  document.getElementById('sd-total').textContent = inr(total);
  document.getElementById('sd-stamp').textContent = inr(stamp) + ' (' + (sdPct*100).toFixed(0) + '%)';
  document.getElementById('sd-reg').textContent = inr(regAmt);
  document.getElementById('sd-metro').textContent = metro > 0 ? inr(metroAmt) + ' (' + (metro*100).toFixed(0) + '%)' : 'N/A';
  document.getElementById('sd-pct').textContent = pct(effPct);
}

function calcRvB() {
  var price = parseFloat(document.getElementById('rvb-price').value) || 0;
  var downPct = parseFloat(document.getElementById('rvb-down').value) || 0;
  var rate = parseFloat(document.getElementById('rvb-rate').value) || 0;
  var monthlyRent = parseFloat(document.getElementById('rvb-rent').value) || 0;
  var rentInc = parseFloat(document.getElementById('rvb-rentinc').value) || 0;
  var years = parseInt(document.getElementById('rvb-years').value) || 0;
  if (!price || !downPct || !rate || !monthlyRent || !years) { alert('Please fill in all fields.'); return; }
  var loan = price * (1 - downPct/100);
  var r = rate/12/100;
  var n = 30 * 12; /* 30 year standard */
  var emi = loan * r * Math.pow(1+r,n) / (Math.pow(1+r,n) - 1);
  /* Stamp duty approx 7% */
  var buyCostUpfront = price * downPct/100 + price * 0.065;
  var totalBuyCost = buyCostUpfront + emi * years * 12;
  /* Rent total */
  var totalRentCost = 0;
  var r2 = monthlyRent;
  for (var i = 0; i < years; i++) {
    totalRentCost += r2 * 12;
    r2 = r2 * (1 + rentInc/100);
  }
  /* Break-even: year when cumulative buy < cumulative rent */
  var cumBuy = buyCostUpfront;
  var cumRent = 0;
  var r3 = monthlyRent;
  var breakYear = 'Beyond ' + years + ' yrs';
  for (var y = 1; y <= Math.min(years, 30); y++) {
    cumBuy += emi * 12;
    cumRent += r3 * 12;
    r3 = r3 * (1 + rentInc/100);
    if (cumBuy <= cumRent && breakYear === 'Beyond ' + years + ' yrs') { breakYear = 'Year ' + y; }
  }
  var verdict = totalBuyCost < totalRentCost ? 'Buying is cheaper' : 'Renting is cheaper (pure cash flow)';
  var res = document.getElementById('rvb-result');
  res.classList.add('cr-show');
  document.getElementById('rvb-verdict').textContent = verdict;
  document.getElementById('rvb-buy-cost').textContent = inr(totalBuyCost);
  document.getElementById('rvb-rent-cost').textContent = inr(totalRentCost);
  document.getElementById('rvb-emi').textContent = inr(emi);
  document.getElementById('rvb-break').textContent = breakYear;
}

function calcBudget() {
  var income = parseFloat(document.getElementById('bp-income').value) || 0;
  var existingEmi = parseFloat(document.getElementById('bp-emi').value) || 0;
  var dp = parseFloat(document.getElementById('bp-dp').value) || 0;
  var rate = parseFloat(document.getElementById('bp-rate').value) || 0;
  var area = document.getElementById('bp-area').value;
  if (!income || !dp || !rate) { alert('Please fill in all fields.'); return; }
  var maxEmi = income * 0.40 - existingEmi;
  if (maxEmi <= 0) { document.getElementById('bp-result').classList.add('cr-show'); document.getElementById('bp-max-budget').textContent = 'EMIs exceed limit'; document.getElementById('bp-max-loan').textContent = '—'; document.getElementById('bp-emi-out').textContent = inr(income * 0.4); document.getElementById('bp-bhk-text').textContent = 'Your existing EMIs are close to or above the 40% income threshold lenders typically allow. Consider reducing obligations before applying for a home loan.'; return; }
  var r = rate/12/100;
  var n = 240; /* 20 year standard */
  var maxLoan = maxEmi * (Math.pow(1+r,n) - 1) / (r * Math.pow(1+r,n));
  var maxBudget = maxLoan + dp;
  /* BHK guidance by area */
  var areaRates = {
    mira: {lo:7000,hi:13000,name:'Mira Road / Mira-Bhayandar'},
    bhayander: {lo:6500,hi:11000,name:'Bhayander'},
    thane_w: {lo:11000,hi:19000,name:'Thane West'},
    thane_e: {lo:8000,hi:13000,name:'Thane East'},
    kharghar: {lo:8500,hi:15000,name:'Navi Mumbai (Kharghar / Belapur)'},
    panvel: {lo:6500,hi:11000,name:'Panvel / Ulwe'},
    andheri: {lo:18000,hi:28000,name:'Andheri'},
    goregaon: {lo:14000,hi:22000,name:'Goregaon / Malad'},
    powai: {lo:17000,hi:26000,name:'Powai / Mulund'},
    bandra: {lo:35000,hi:60000,name:'Bandra / Khar'},
    juhu: {lo:28000,hi:45000,name:'Juhu / Vile Parle'}
  };
  var ar = areaRates[area] || areaRates['mira'];
  var midRate = (ar.lo + ar.hi) / 2;
  var carpet = maxBudget / midRate;
  var bhkText = '';
  if (carpet >= 1200) bhkText = '4 BHK or above is feasible in ' + ar.name + ' at your budget.';
  else if (carpet >= 850) bhkText = '3 BHK is well within reach in ' + ar.name + ' at your budget.';
  else if (carpet >= 550) bhkText = '2 BHK is a strong fit in ' + ar.name + '. Some premium projects at the higher end of pricing may also be possible.';
  else if (carpet >= 350) bhkText = '1 BHK or a compact 2 BHK is realistic in ' + ar.name + '. Consider nearby areas for more space at this budget.';
  else bhkText = '1 RK or 1 BHK is feasible at the more affordable end of ' + ar.name + '. Nearby micro-markets like Bhayander or Mira Road may offer better options at your budget.';
  var res = document.getElementById('bp-result');
  res.classList.add('cr-show');
  document.getElementById('bp-max-budget').textContent = inr(maxBudget);
  document.getElementById('bp-max-loan').textContent = inr(maxLoan);
  document.getElementById('bp-emi-out').textContent = inr(maxEmi);
  document.getElementById('bp-bhk-text').textContent = bhkText + ' (Rate range: ₹' + ar.lo.toLocaleString('en-IN') + '–' + ar.hi.toLocaleString('en-IN') + '/sq ft, estimated carpet ≈ ' + Math.round(carpet) + ' sq ft)';
}

/* Auto-fill Agreement Value from carpet area × rate */
function tcAutoCalc() {
  var area = parseFloat(document.getElementById('tc-area').value) || 0;
  var rate = parseFloat(document.getElementById('tc-rate').value) || 0;
  if (area > 0 && rate > 0) {
    document.getElementById('tc-base').value = Math.round(area * rate);
  }
  tcUpdateLive();
}
function tcBaseOverride() { /* user typed base directly — leave area/rate as-is */ }

/* Live preview: show ₹ amount for each government charge as user types */
function tcUpdateLive() {
  var base    = parseFloat(document.getElementById('tc-base').value) || 0;
  var stampPct = (parseFloat(document.getElementById('tc-stamp').value) || 0) / 100;
  var regPct   = (parseFloat(document.getElementById('tc-reg').value)   || 0) / 100;
  var cessPct  = (parseFloat(document.getElementById('tc-cess').value)  || 0) / 100;
  var gstPct   = (parseFloat(document.getElementById('tc-gst').value)   || 0) / 100;

  function setLive(id, val) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = (base > 0 && val > 0) ? '= ' + inr(Math.round(val)) : '';
  }

  /* Use same cap logic as calcTotalCost: reg ≤1% is capped at ₹30,000 */
  var stamp = base * stampPct;
  var reg   = (regPct > 0 && regPct <= 0.01) ? Math.min(base * regPct, 30000) : base * regPct;
  var cess  = base * cessPct;
  var gst   = base * gstPct;

  setLive('tc-stamp-amt', stamp);
  setLive('tc-reg-amt',   reg);
  setLive('tc-cess-amt',  cess);
  setLive('tc-gst-amt',   gst);
}

function calcTotalCost() {
  var area    = parseFloat(document.getElementById('tc-area').value) || 0;
  var base    = parseFloat(document.getElementById('tc-base').value) || 0;
  if (!base) { alert('Please enter the Agreement / Base Value (or fill Carpet Area + Rate).'); return; }

  var stampPct  = (parseFloat(document.getElementById('tc-stamp').value) || 0) / 100;
  var regPct    = (parseFloat(document.getElementById('tc-reg').value)   || 0) / 100;
  var cessPct   = (parseFloat(document.getElementById('tc-cess').value)  || 0) / 100;
  var gstPct    = (parseFloat(document.getElementById('tc-gst').value)   || 0) / 100;

  var brok      = parseFloat(document.getElementById('tc-brok').value)     || 0;
  var proc      = parseFloat(document.getElementById('tc-proc').value)     || 0;
  var park      = parseFloat(document.getElementById('tc-park').value)     || 0;
  var legal     = parseFloat(document.getElementById('tc-legal').value)    || 0;
  var corpus    = parseFloat(document.getElementById('tc-corpus').value)   || 0;
  var interior  = parseFloat(document.getElementById('tc-interior').value) || 0;
  var other     = parseFloat(document.getElementById('tc-other').value)    || 0;

  /* Computed charges */
  var stamp   = base * stampPct;
  var reg     = (regPct > 0 && regPct <= 0.01) ? Math.min(base * regPct, 30000) : base * regPct; /* Maharashtra reg cap ₹30k at ≤1% */
  var cess    = base * cessPct;
  var gst     = base * gstPct;
  var govtTotal = stamp + reg + cess + gst;

  var otherTotal = brok + proc + park + legal + corpus + interior + other;
  var grand = base + govtTotal + otherTotal;

  /* Build breakdown lines */
  var lines = [
    {label:'Agreement / Base Value',    amt: base,    bold: false},
    {label:'Stamp Duty (' + (stampPct*100).toFixed(1) + '%)',    amt: stamp,   bold: false},
    {label:'Registration Charges',      amt: reg,     bold: false},
  ];
  if (cess > 0)      lines.push({label:'Metro / Local Body Cess (' + (cessPct*100).toFixed(1) + '%)', amt: cess,     bold: false});
  if (gst > 0)       lines.push({label:'GST (' + (gstPct*100).toFixed(1) + '%)',                      amt: gst,      bold: false});
  if (brok > 0)      lines.push({label:'Brokerage / Agent Fee',                                        amt: brok,     bold: false});
  if (proc > 0)      lines.push({label:'Home Loan Processing Fee',                                     amt: proc,     bold: false});
  if (park > 0)      lines.push({label:'Parking Charges',                                              amt: park,     bold: false});
  if (legal > 0)     lines.push({label:'Legal / Documentation',                                        amt: legal,    bold: false});
  if (corpus > 0)    lines.push({label:'Society / Corpus Fund',                                        amt: corpus,   bold: false});
  if (interior > 0)  lines.push({label:'Interior / Modular Kitchen',                                   amt: interior, bold: false});
  if (other > 0)     lines.push({label:'Other Charges',                                                amt: other,    bold: false});
  lines.push({label:'TOTAL & FINAL COST', amt: grand, bold: true});

  var html = lines.map(function(l){
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0.9rem;border-bottom:1px solid rgba(255,255,255,0.06);' + (l.bold ? 'background:rgba(201,168,76,0.1);border-bottom:none;' : '') + '">'
      + '<span style="font-size:12px;color:' + (l.bold ? '#C9A84C' : 'rgba(255,255,255,0.7)') + ';font-family:' + (l.bold ? "'Cinzel',serif" : "'Inter',sans-serif") + ';font-weight:' + (l.bold ? '700' : '400') + ';letter-spacing:' + (l.bold ? '1px' : '0') + ';text-transform:' + (l.bold ? 'uppercase' : 'none') + ';">' + l.label + '</span>'
      + '<span style="font-size:' + (l.bold ? '1rem' : '13px') + ';color:' + (l.bold ? '#fff' : 'rgba(255,255,255,0.9)') + ';font-family:' + (l.bold ? "'Cinzel',serif" : "'Inter',sans-serif") + ';font-weight:' + (l.bold ? '700' : '500') + ';">' + inr(l.amt) + '</span>'
      + '</div>';
  }).join('');

  document.getElementById('tc-lines').innerHTML = html;
  document.getElementById('tc-grand-total').textContent = inr(grand);
  document.getElementById('tc-govt-total').textContent = inr(govtTotal);
  document.getElementById('tc-allincost').textContent = area > 0 ? '₹' + Math.round(grand/area).toLocaleString('en-IN') + '/sq ft' : '—';
  document.getElementById('tc-result').classList.add('cr-show');
}

/* ============================================================ SEARCH ============================================================ */
var SEARCH_INDEX = [
  { tag: 'Page', title: 'Home', sub: 'Overview, services, featured listings', page: 'home' },
  { tag: 'Page', title: 'Property Listings', sub: 'Browse 1BHK, 2BHK, 3BHK, plots, commercial', page: 'listings' },
  { tag: 'Page', title: 'About Us', sub: 'Our team, mission, MahaRERA registration', page: 'about' },
  { tag: 'Page', title: 'Sell Property', sub: 'List your flat, plot, shop for sale', page: 'sell' },
  { tag: 'Page', title: 'Services', sub: 'Residential, commercial, NRI, home loan, valuation, investment advisory', page: 'services' },
  { tag: 'Page', title: 'Blog & Insights', sub: 'Mumbai market trends, stamp duty, NRI guide', page: 'blog' },
  { tag: 'Page', title: 'FAQ', sub: 'Brokerage, process, NRI, documents, timelines', page: 'faq' },
  { tag: 'Page', title: 'Contact Us', sub: 'Call, WhatsApp, or fill enquiry form', page: 'contact' },
  { tag: 'Blog', title: 'Mumbai Real Estate Prices: Q1 2025 Report', sub: 'Market trends & analysis', page: 'blog' },
  { tag: 'Blog', title: '10 Things to Check Before Buying a Flat in Mumbai', sub: 'Buyer guide', page: 'blog' },
  { tag: 'Blog', title: 'Is Now a Good Time to Invest in Mumbai Property? (2026 Update)', sub: 'Investment insights', page: 'blog' },
  { tag: 'Blog', title: 'Understanding Stamp Duty and Registration Charges', sub: 'Maharashtra property taxes', page: 'blog' },
  { tag: 'Blog', title: 'Complete NRI Guide to Buying Property in India', sub: 'FEMA, NRE/NRO, process', page: 'blog' },
  { tag: 'Blog', title: 'How AI Is Transforming Real Estate Valuation in India', sub: 'PropTech insights', page: 'blog' },
  { tag: 'Blog', title: 'What Is Carpet Area, Built-Up Area & Super Built-Up Area? Explained Simply', sub: 'RERA carpet area rules, super built-up area explained for Mumbai buyers', page: 'blog' },
  { tag: 'Blog', title: 'Mumbai Metro Expansion and Its Impact on Property Prices in 2026', sub: 'Metro connectivity and real estate investment opportunities', page: 'blog' },
  { tag: 'Blog', title: 'Society Maintenance Charges, Corpus Fund &amp; Sinking Fund — What Buyers Should Know', sub: 'Monthly maintenance, corpus fund and sinking fund obligations explained for Mumbai buyers', page: 'blog' },
  { tag: 'Blog', title: 'Top 7 Documents to Check Before Signing a Property Agreement in Maharashtra', sub: 'Property documents checklist — title deed, RERA, encumbrance certificate, OC, NOCs and sale agreement', page: 'blog' },
  { tag: 'Blog', title: 'Women Buyers in Maharashtra Get 1% Extra Stamp Duty Benefit \u2014 Here\u2019s How', sub: 'Lower stamp duty for women buyers: savings on Mira Road, Thane and Navi Mumbai flats, eligibility and documents', page: 'blog' },
  { tag: 'Blog', title: 'Rental Yield in Mumbai 2026: Is Buying to Rent Worth It?', sub: 'Gross yield comparison across Mira Road, Thane and Navi Mumbai — EMI offset, tax tips and buy-to-let analysis', page: 'blog' },
  { tag: 'Blog', title: 'Why Mira Road East Is Mumbai\u2019s Best Value Real Estate in 2026', sub: 'Mira Road East prices, connectivity, rental demand and buying checks for 2026', page: 'blog' },
  { tag: 'Blog', title: 'Under-Construction vs Ready-to-Move Flat: Which Is Right for You?', sub: 'GST, RERA protection, EMI, tax benefits and possession risk compared for Mira Road, Thane and Navi Mumbai buyers', page: 'blog' },
  { tag: 'Service', title: 'Residential Buying', sub: '1RK, 1BHK, 2BHK, 3BHK apartments across MMR', page: 'services' },
  { tag: 'Service', title: 'Property Selling', sub: 'Valuation, marketing, legal paperwork', page: 'services' },
  { tag: 'Service', title: 'Commercial Spaces', sub: 'Shops, offices, showrooms, warehouses', page: 'services' },
  { tag: 'Service', title: 'Project Advisory & Consultancy', sub: 'Price guidance, documentation, registration', page: 'services' },
  { tag: 'Service', title: 'Investment Advisory', sub: 'ROI analysis, market insights, portfolio strategy', page: 'services' },
  { tag: 'Service', title: 'Home Loan Assistance', sub: 'Pre-approval, rate comparison, bank tie-ups', page: 'services' },
  { tag: 'Service', title: 'NRI Property Services', sub: 'POA, virtual tours, repatriation, legal compliance', page: 'services' },
  { tag: 'Service', title: 'Property Valuation', sub: 'Market rate analysis, comparable sales, expert report', page: 'services' },
  { tag: 'Service', title: 'RERA-Verified Deals', sub: 'MahaRERA check, legal compliance, buyer protection', page: 'services' },
  { tag: 'Service', title: 'Buy a Property', sub: 'Residential & commercial buying assistance', page: 'services' },
  { tag: 'Service', title: 'Sell Your Property', sub: 'List and sell flats, plots, shops', page: 'sell' },
  { tag: 'Location', title: 'Mira Road & Mira-Bhayandar', sub: 'Listings and market data', page: 'listings' },
  { tag: 'Location', title: 'Thane & Thane West', sub: 'Listings and market data', page: 'listings' },
  { tag: 'Location', title: 'Navi Mumbai & Kharghar', sub: 'Listings and market data', page: 'listings' },
  { tag: 'Location', title: 'Mumbai — Andheri, Powai, Bandra', sub: 'Listings and market data', page: 'listings' },
  { tag: 'Location', title: 'Alibaug & Coastal Maharashtra', sub: 'Plots and investment', page: 'listings' },
  { tag: 'Tool', title: 'Free Real Estate Tools', sub: 'EMI, stamp duty, rent vs buy, valuation, budget planner', page: 'tools' },
  { tag: 'Tool', title: 'EMI / Home Loan Calculator', sub: 'Monthly instalment, total interest, loan planning', page: 'tools' },
  { tag: 'Tool', title: 'Maharashtra Stamp Duty Calculator', sub: 'Stamp duty & registration charges for Mumbai, Thane, MMR', page: 'tools' },
  { tag: 'Tool', title: 'Rent vs Buy Analyzer', sub: 'Compare renting and buying over time, break-even point', page: 'tools' },
  { tag: 'Tool', title: 'Property Budget Planner', sub: 'Find the right BHK for your budget and income', page: 'tools' },
  { tag: 'Tool', title: 'Total Acquisition Cost Calculator', sub: 'Full and final property cost — carpet area, rate, stamp duty, GST, registration, brokerage', page: 'tools' },
];
// Listing entries are generated from the listing data, so every current and future listing is searchable by
// its name, developer, location, configuration, code and any aliases (aka) / extra search words (keys).
(function() {
  var CAT_TAG = { luxury: 'Luxury Collection', resale: 'Resale' };
  LUXURY_LISTINGS.concat(NEW_PROJECTS, RESALE_LISTINGS).forEach(function(p) {
    var cat = p.cat || 'new';
    var dev = p.developer && !/owner/i.test(p.developer) && p.name.toLowerCase().indexOf(p.developer.toLowerCase()) === -1 ? ' – ' + p.developer : '';
    var status = '';
    (p.facts || []).forEach(function(f) { if (!status && /^(project status|status)$/i.test(f[0])) status = f[1]; });
    SEARCH_INDEX.unshift({
      tag: CAT_TAG[cat] || 'New Project',
      title: p.name + dev + ' (' + p.code + ')',
      sub: [p.location, p.config, status || p.tag].filter(Boolean).join(' · '),
      page: 'project/' + p.code,
      keys: [(p.aka || []).join(' '), p.keys || '', p.developer || '', p.area || '', p.slug || ''].join(' ')
    });
  });
})();

function openSearch() {
  var overlay = document.getElementById('search-overlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(function(){ document.getElementById('search-input').focus(); }, 80);
  renderSearchHint();
}
function closeSearch() {
  document.getElementById('search-overlay').classList.remove('open');
  document.body.style.overflow = '';
  document.getElementById('search-input').value = '';
  document.getElementById('search-results').innerHTML = '';
}
function closeSearchOverlay(e) { if (e.target === document.getElementById('search-overlay')) closeSearch(); }
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeSearch(); });

function renderSearchHint() {
  document.getElementById('search-results').innerHTML = '<p class="search-hint">TYPE TO SEARCH LISTINGS · PAGES · BLOG · LOCATIONS</p>';
}

function runSearch(q) {
  var box = document.getElementById('search-results');
  q = q.trim().toLowerCase();
  if (!q) { renderSearchHint(); return; }
  // Word-based match: every word typed must appear (spaces/punctuation ignored, so "end game" = "endgame").
  var squash = function(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, ''); };
  var words = q.split(/[^a-z0-9]+/).filter(Boolean);
  var qs = squash(q);
  var hits = SEARCH_INDEX.map(function(item) {
    var title = squash(item.title), hay = squash(item.title + ' ' + item.sub + ' ' + item.tag + ' ' + item.page + ' ' + (item.keys || ''));
    if (hay.indexOf(qs) === -1 && !words.every(function(w) { return hay.indexOf(w) !== -1; })) return null;
    var score = (title.indexOf(qs) !== -1 ? 100 : 0) + (squash(item.keys || '').indexOf(qs) !== -1 ? 60 : 0) +
                words.filter(function(w) { return title.indexOf(w) !== -1; }).length * 10 +
                (/project|luxury|resale/i.test(item.tag) ? 5 : 0);
    return { item: item, score: score };
  }).filter(Boolean).sort(function(a, b) { return b.score - a.score; }).map(function(h) { return h.item; });
  if (!hits.length) {
    box.innerHTML = '<p class="search-no-result">No results for "<em>' + q.replace(/</g,'&lt;') + '</em>" — try another keyword</p>';
    return;
  }
  box.innerHTML = hits.slice(0, 10).map(function(item) {
    return '<div class="search-result-item" onclick="searchGo(\'' + item.page + '\')">' +
      '<span class="search-result-tag">' + item.tag + '</span>' +
      '<div><div class="search-result-title">' + item.title + '</div>' +
      '<div class="search-result-sub">' + item.sub + '</div></div>' +
      '</div>';
  }).join('');
}
function searchGo(page) {
  closeSearch();
  if (page.indexOf('project/') === 0) { openProject(page.substring(8)); return; }
  showPage(page);
}

var chartInited = false;
var chartLibLoading = false;
function initChart() {
  if (chartInited) return;
  var canvas = document.getElementById('priceChart');
  if (!canvas) return;
  if (typeof Chart === 'undefined') {   // load Chart.js only when the chart is needed
    if (!chartLibLoading) { chartLibLoading = true; var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js'; sc.onload = initChart; document.head.appendChild(sc); }
    return;
  }
  chartInited = true;
  var labels = ['2020','2021','2022','2023','2024','2025'];
  var ctx = canvas.getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Bandra West',
          data: [38000, 39500, 42000, 46000, 50000, 56000],
          borderColor: '#C9A84C', backgroundColor: 'rgba(201,168,76,0.08)',
          borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#C9A84C',
          tension: 0.4, fill: false
        },
        {
          label: 'Thane',
          data: [10500, 11000, 12200, 13500, 14800, 17200],
          borderColor: '#5a9fc8', backgroundColor: 'rgba(90,159,200,0.05)',
          borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#5a9fc8',
          tension: 0.4, fill: false
        },
        {
          label: 'Alibaug / Coastal',
          data: [9000, 10500, 13000, 16000, 19500, 22400],
          borderColor: '#7ed6a0', backgroundColor: 'rgba(126,214,160,0.05)',
          borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#7ed6a0',
          tension: 0.4, fill: false
        },
        {
          label: 'Bhayandar / MMR',
          data: [7200, 7800, 8500, 9400, 10200, 11500],
          borderColor: '#e08060', backgroundColor: 'rgba(224,128,96,0.05)',
          borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#e08060',
          tension: 0.4, fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0B1F3A',
          borderColor: 'rgba(201,168,76,0.4)',
          borderWidth: 1,
          titleColor: '#C9A84C',
          bodyColor: 'rgba(255,255,255,0.7)',
          callbacks: {
            label: function(ctx) {
              return ' \u20B9' + ctx.parsed.y.toLocaleString('en-IN') + ' / sqft';
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: 'rgba(255,255,255,0.45)', font: { size: 11 } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: {
            color: 'rgba(255,255,255,0.45)',
            font: { size: 11 },
            callback: function(v) { return '\u20B9' + (v/1000).toFixed(0) + 'K'; }
          }
        }
      }
    }
  });
}

// Init chart on first load (home page is active by default)
window.addEventListener('load', function() {
  var cv = document.getElementById('priceChart');
  if (cv && 'IntersectionObserver' in window) {
    var chartIo = new IntersectionObserver(function(en) { if (en[0].isIntersecting) { chartIo.disconnect(); initChart(); } }, { rootMargin: '400px 0px' });
    chartIo.observe(cv);
  } else { setTimeout(initChart, 200); }
});

// Hash-based routing — allows direct links like /#blog, /#contact etc.
// Used by standalone blog pages so "Back to Blog" shows the blog section
(function() {
  var hash = window.location.hash;
  if (hash && hash.length > 1) {
    var page = hash.substring(1); // strip the #
    // old shared links like /#project/AAL-LX-001 or /#listings forward to the real page
    if (page.indexOf('project/') === 0) { var pr = findProject(decodeURIComponent(page.substring(8))); location.replace(projectUrl(pr) || '/listings/'); return; }
    if (REAL_URL[page]) { location.replace(REAL_URL[page]); return; }
    var validPages = ['home','listings','about','sell','blog','faq','contact','services','tools'];
    if (validPages.indexOf(page) !== -1) {
      showPage(page);
    }
  }
})();

/* ---- scroll-reveal motion ---- */
(function(){
  var root = document.documentElement;
  if (!root.classList.contains('aa-anim')) return;

  // Things that should rise into view as you scroll
  var BLOCKS = 'h2, .section-eyebrow, .section-tag-light, .why-us-header, .services-header, .sell-faq-header, ' +
               '.faq-item, .pull-quote, .btn-row, .trust-top, .testimonial, .vm-card, .calc-card, ' +
               '.footer-col, .footer-links-row, .article-body > *';
  // Containers whose children should cascade in one after another
  var CASCADE = '.pillars, .trust-badges, .footer-nav, .tools-tabs, .filter-bar';
  // Never touch these (handled by CSS, interactive, or updated by scripts)
  var SKIP = '.hero, .page-header, nav, #search-overlay, .video-modal, form, .calc-result-panel, ' +
             '.form-row, .form-row3, .form-group, .checkbox-grid, .search-box, .broadcast-banner, .wa-float, ' +
             '#services-page > div:first-child, .np-modal';

  function skipped(el){ return !!(el.closest && el.closest(SKIP)); }

  function collect(scope){
    var out = [], seen = new Set();
    function add(el, i){
      if (seen.has(el) || skipped(el) || el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return;
      for (var p = el.parentElement; p && p !== scope; p = p.parentElement) { if (seen.has(p)) return; }
      seen.add(el); out.push({el: el, i: i || 0});
    }
    // 1) grids: every child cascades in
    scope.querySelectorAll('div, section, ul').forEach(function(c){
      if (skipped(c)) return;
      var d = getComputedStyle(c).display;
      if ((d === 'grid' || d === 'inline-grid') && c.children.length > 1) {
        var vis = Array.prototype.filter.call(c.children, function(ch){ return ch.offsetParent !== null; });
        // stagger only across items sharing a row, so single-column phone layouts don't wait
        vis.forEach(function(ch, k){ var col = 0; for (var j = 0; j < k; j++) { if (Math.abs(vis[j].offsetTop - ch.offsetTop) < 4) col++; } add(ch, col); });
      }
    });
    scope.querySelectorAll(CASCADE).forEach(function(c){
      var kids = c.children;
      Array.prototype.forEach.call(kids, function(ch, k){ var col = 0; for (var j = 0; j < k; j++) { if (Math.abs(kids[j].offsetTop - ch.offsetTop) < 4) col++; } add(ch, col); });
    });
    // 2) headings and standalone blocks
    scope.querySelectorAll(BLOCKS).forEach(function(el){ add(el, 0); });
    // drop anything that sits inside another animated block (avoids double animation)
    return out.filter(function(t){
      for (var p = t.el.parentElement; p && p !== scope; p = p.parentElement) { if (seen.has(p)) return false; }
      return true;
    });
  }

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el);
      el.classList.add('aa-in');
      var done = function(){ el.classList.remove('aa-rv', 'aa-rv-fade', 'aa-in'); el.style.removeProperty('--aa-d'); };
      var delay = parseFloat(el.style.getPropertyValue('--aa-d')) || 0;
      setTimeout(done, 950 + delay * 1000);   // hand hover effects back to the element afterwards
    });
  }, {rootMargin: '0px 0px -6% 0px', threshold: 0.01});

  var armed = new WeakSet();
  function arm(scope, onlyNew){
    collect(scope).forEach(function(t){
      var el = t.el;
      if (onlyNew && armed.has(el)) return;
      armed.add(el);
      el.classList.remove('aa-in');
      el.classList.add('aa-rv');
      if (el.matches('h2, .section-eyebrow, .section-tag-light')) el.classList.add('aa-rv-fade');
      el.style.setProperty('--aa-d', (Math.min(t.i, 5) * 0.09).toFixed(2) + 's');
      io.observe(el);
    });
  }

  function activePage(){ return document.querySelector('.page.active'); }

  function armAll(){
    var p = activePage();
    if (p) arm(p); else arm(document.body);
    var f = document.querySelector('body > footer');
    if (f && p) arm(f);
  }

  // Replay reveals each time a page is opened from the menu
  if (typeof window.showPage === 'function') {
    var original = window.showPage;
    window.showPage = function(){
      var r = original.apply(this, arguments);
      armed = new WeakSet();
      requestAnimationFrame(armAll);
      return r;
    };
  }

  // Elements revealed inside tabs/filters that become visible later (e.g. Free Tools tabs)
  document.addEventListener('click', function(e){
    if (e.target.closest && e.target.closest('.tools-tab-btn, .tool-ov-card, .tools-mini-card')) {
      setTimeout(function(){ var p = activePage(); if (p) arm(p, true); }, 30);
    }
  }, true);

  // Nav depth on scroll + make sure nothing at the very bottom of the page stays hidden
  var nav = document.querySelector('nav');
  var onScroll = function(){
    if (nav) nav.classList.toggle('aa-scrolled', window.scrollY > 40);
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      document.querySelectorAll('.aa-rv:not(.aa-in)').forEach(function(el){
        if (el.getBoundingClientRect().top < window.innerHeight) { io.unobserve(el); el.classList.add('aa-in');
          setTimeout(function(){ el.classList.remove('aa-rv','aa-rv-fade','aa-in'); el.style.removeProperty('--aa-d'); }, 1300); }
      });
    }
  };
  window.addEventListener('scroll', onScroll, {passive: true}); onScroll();

  armAll();
})();
