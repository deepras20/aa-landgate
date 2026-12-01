"""Content for the individual calculator pages at /tools/<slug>/ (used by build_static.py).
Rates checked December 2026. Update here when rules change, then rebuild."""

T = lambda s: s  # plain marker for readability

TOOLS = [
    # ------------------------------------------------------------------ EMI
    {
        'key': 'emi', 'slug': 'emi-calculator', 'icon': '🏦', 'name': 'Home Loan EMI Calculator',
        'title': 'Home Loan EMI Calculator – EMI, Interest & Total Cost',
        'desc': 'Free home loan EMI calculator: see your monthly EMI, total interest and total repayment for any loan amount, interest rate and tenure.',
        'h1': 'Home Loan EMI Calculator',
        'lead': 'Enter your loan amount, interest rate and tenure to see your monthly EMI, the total interest you will pay and the full cost of the loan.',
        'card': 'Monthly EMI, total interest and total repayment for any home loan.',
        'sections': [
            ('How EMI Is Calculated', '''
<p>Banks use a standard formula for an equated monthly instalment (EMI):</p>
<p style="font-family:monospace;background:var(--cream);padding:0.75rem 1rem;">EMI = P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)</p>
<p>Here <strong>P</strong> is the loan amount, <strong>r</strong> is the monthly interest rate (annual rate ÷ 12 ÷ 100) and <strong>n</strong> is the number of monthly instalments.</p>'''),
            ('Worked Example', '''
<table class="pd-table"><thead><tr><th>Loan</th><th>Rate</th><th>Tenure</th><th>Monthly EMI</th><th>Total Interest</th></tr></thead><tbody>
<tr><td>₹50 lakh</td><td>8.5%</td><td>20 years</td><td>₹43,391</td><td>₹54.1 lakh</td></tr>
<tr><td>₹50 lakh</td><td>8.75%</td><td>20 years</td><td>₹44,186</td><td>₹56.0 lakh</td></tr>
<tr><td>₹50 lakh</td><td>8.5%</td><td>30 years</td><td>₹38,446</td><td>₹88.4 lakh</td></tr>
</tbody></table>
<p>A 0.25% higher rate adds about ₹800 a month, or roughly ₹1.9 lakh over 20 years. Stretching the tenure to 30 years lowers the EMI by about ₹5,000 but adds over ₹34 lakh of interest.</p>'''),
            ('Tips to Reduce Your EMI Burden', '''
<ul><li>Make a bigger down payment to borrow less.</li>
<li>Compare lenders: even 0.25% matters over 20 years.</li>
<li>Prepay when you can; it cuts the principal and the interest that follows.</li>
<li>Keep total EMIs within about half of your take-home pay.</li></ul>'''),
        ],
        'faqs': [
            ('What is a home loan EMI?', 'EMI (equated monthly instalment) is the fixed amount you pay your lender every month. Each EMI covers part interest and part principal; early EMIs are mostly interest.'),
            ('Does a longer tenure save money?', 'No. A longer tenure lowers the monthly EMI but increases the total interest. On a ₹50 lakh loan at 8.5%, 30 years costs about ₹34 lakh more interest than 20 years.'),
            ('Is the EMI fixed for the whole loan?', 'Most home loans in India are floating-rate and linked to the RBI repo rate, so the EMI or tenure can change when rates move. The RBI raised the repo rate to 5.50% in October 2026.'),
            ('How much EMI can I afford?', 'Banks usually allow total EMIs of 40–60% of your take-home income. Use our home loan eligibility calculator to check the loan amount that fits.'),
        ],
        'related': ['elig', 'budget', 'stamp'],
        'articles': [('Mumbai Property Prices 2026: Market Update', '/blog/mumbai-property-prices-2026/'), ('10 Things to Check Before Buying a Flat in Mumbai', '/blog/buying-flat-mumbai-checklist/')],
    },
    # ------------------------------------------------------------------ STAMP DUTY
    {
        'key': 'stamp', 'slug': 'stamp-duty-calculator-maharashtra', 'icon': '📋', 'name': 'Stamp Duty Calculator (Maharashtra)',
        'title': 'Stamp Duty Calculator Maharashtra 2026 – Mumbai, Thane',
        'desc': 'Calculate stamp duty and registration charges for Mumbai, Thane, Mira Road, Navi Mumbai and Pune. Includes metro cess and the 1% concession for women.',
        'h1': 'Stamp Duty &amp; Registration Calculator – Maharashtra',
        'lead': 'Work out the stamp duty, metro cess and registration fee you will pay when buying a flat or shop in Mumbai, Thane, Mira Road, Navi Mumbai, Pune or elsewhere in Maharashtra.',
        'card': 'Stamp duty, metro cess and registration fee for any Maharashtra property.',
        'sections': [
            ('Maharashtra Stamp Duty Rates (2026)', '''
<table class="pd-table"><thead><tr><th>Area</th><th>Men / joint</th><th>Women (sole or all-women)</th><th>Registration</th></tr></thead><tbody>
<tr><td>Mumbai (BMC limits)</td><td>6% (5% + 1% metro cess)</td><td>5%</td><td>1%, max ₹30,000</td></tr>
<tr><td>Thane, Navi Mumbai, Pune, Pimpri-Chinchwad, Nagpur</td><td>7% (5% + 1% metro cess + 1% LBT)</td><td>6%</td><td>1%, max ₹30,000</td></tr>
<tr><td>Other municipal corporations</td><td>6% (5% + 1% LBT)</td><td>5%</td><td>1%, max ₹30,000</td></tr>
<tr><td>Gram panchayat (rural) areas</td><td>4%</td><td>3%</td><td>1%, max ₹30,000</td></tr>
</tbody></table>
<p>For Mira-Bhayandar, the calculator uses the 7% rate to be safe, as published rate tables differ. Confirm the exact rate when you generate the challan.</p>'''),
            ('How Stamp Duty Is Calculated', '''
<p>Stamp duty is charged on the <strong>higher</strong> of the agreement value and the government ready reckoner (ASR) value of the flat. Registration is 1% of the value, capped at ₹30,000 for properties above ₹30 lakh.</p>
<p><strong>Example:</strong> a man buying a ₹1 crore flat in Mumbai pays ₹6,00,000 stamp duty plus ₹30,000 registration, a total of ₹6,30,000. If the flat is bought in his wife's sole name, stamp duty drops to ₹5,00,000.</p>
<p>From 2026, Maharashtra also charges a penalty of up to ₹1 lakh for paying less stamp duty than due, on top of the shortfall, so always pay on the correct value.</p>'''),
            ('Other Costs to Budget For', '''
<ul><li>GST of 1% or 5% on under-construction flats (see our <a href="/tools/gst-on-property-calculator/">GST calculator</a>).</li>
<li>Legal fees, society transfer charges and loan processing fees.</li>
<li>Stamp duty and registration are not covered by most home loans, so plan to pay them from savings.</li></ul>'''),
        ],
        'faqs': [
            ('What is the stamp duty in Mumbai in 2026?', '6% for men and joint buyers (5% stamp duty plus 1% metro cess) and 5% for women buying in their sole name, plus 1% registration capped at ₹30,000.'),
            ('Do women pay less stamp duty in Maharashtra?', 'Yes. Women buying a residential property in their sole name, or where all buyers are women, get a 1% concession on stamp duty.'),
            ('Is stamp duty calculated on the agreement value or the ready reckoner rate?', 'On whichever is higher. If you buy below the ready reckoner value, stamp duty is still charged on the ready reckoner value.'),
            ('Is GST charged on stamp duty?', 'No. GST and stamp duty are separate. GST applies only to under-construction flats bought from a developer; stamp duty applies to every purchase.'),
            ('Can stamp duty be included in my home loan?', 'Usually not. Banks lend against the property value, so stamp duty and registration are normally paid from your own funds.'),
        ],
        'related': ['gst', 'totalcost', 'emi'],
        'articles': [('Maharashtra Stamp Duty &amp; Registration Charges Guide', '/blog/stamp-duty-registration-maharashtra/'), ('7 Property Documents to Verify in Maharashtra', '/blog/property-documents-checklist-maharashtra/')],
    },
    # ------------------------------------------------------------------ GST
    {
        'key': 'gst', 'slug': 'gst-on-property-calculator', 'icon': '🧾', 'name': 'GST on Property Calculator',
        'title': 'GST on Property Calculator 2026 – Flats &amp; Shops',
        'desc': 'Calculate GST on an under-construction flat, shop or office: 1% for affordable homes, 5% for other flats, nil on ready-to-move and resale homes.',
        'h1': 'GST on Property Calculator',
        'lead': 'Find out whether GST applies to the flat or shop you are buying, which rate applies, and how much you will pay on top of the agreement value.',
        'card': 'GST on under-construction flats, shops and offices: 1%, 5% or nil.',
        'sections': [
            ('GST Rates on Property (2026)', '''
<table class="pd-table"><thead><tr><th>What you are buying</th><th>GST</th><th>Input tax credit</th></tr></thead><tbody>
<tr><td>Under-construction affordable home</td><td>1%</td><td>Not available</td></tr>
<tr><td>Other under-construction flats</td><td>5%</td><td>Not available</td></tr>
<tr><td>Shop / office in a residential project</td><td>5%</td><td>Not available</td></tr>
<tr><td>Shop / office in a commercial project</td><td>18% (12% before GST 2.0)</td><td>Available</td></tr>
<tr><td>Ready-to-move flat with OC</td><td>Nil</td><td>—</td></tr>
<tr><td>Resale flat from an owner</td><td>Nil</td><td>—</td></tr>
</tbody></table>
<p>The 1% and 5% rates for homes have applied since 1 April 2019 and are unchanged in 2026. GST 2.0 (22 September 2025) removed the 12% slab, which affects commercial projects.</p>'''),
            ('What Counts as Affordable Housing?', '''
<p>A home qualifies for 1% GST only if it meets <strong>both</strong> limits:</p>
<ul><li><strong>Carpet area:</strong> up to 60 sq m (about 646 sq ft) in metro cities, which include the whole Mumbai Metropolitan Region (Mumbai, Thane, Mira-Bhayandar, Navi Mumbai and more), or up to 90 sq m (about 969 sq ft) elsewhere.</li>
<li><strong>Value:</strong> up to ₹45 lakh.</li></ul>
<p>Most 1 BHKs and many 2 BHKs in Mira Road fall within the area limit, but the ₹45 lakh value cap often decides the rate. The real estate industry has asked the government to remove the value cap, so check for changes before you book.</p>'''),
            ('Worked Example', '''
<p>A ₹80 lakh under-construction 2 BHK in Mira Road attracts 5% GST: <strong>₹4,00,000</strong>. A ₹42 lakh 1 BHK with 580 sq ft carpet area qualifies as affordable: GST of <strong>₹42,000</strong>. The same ₹80 lakh flat bought after the OC is issued carries <strong>no GST</strong>.</p>
<p>GST is collected with each construction-linked instalment you pay before the OC, not as one lump sum.</p>'''),
        ],
        'faqs': [
            ('Is GST applicable on ready-to-move flats?', 'No. GST does not apply to flats sold after the occupancy certificate (OC) or completion certificate is issued, or to resale flats bought from an owner.'),
            ('What is the GST rate on an under-construction flat?', '5% without input tax credit, or 1% if the flat qualifies as affordable housing (carpet area up to 60 sq m in metros or 90 sq m elsewhere, and value up to ₹45 lakh).'),
            ('Is Mira Road a metro city for GST?', 'Yes. For the affordable-housing definition, the whole Mumbai Metropolitan Region counts as a metro, so the 60 sq m carpet-area limit applies in Mira Road, Thane and Navi Mumbai.'),
            ('Is GST charged on stamp duty and registration?', 'No. GST is charged on the agreement value only. Stamp duty and registration are separate government charges.'),
            ('What is the GST on buying a shop?', 'A shop or office inside a residential project attracts 5% GST without input tax credit. In a commercial project it is generally 18% with input tax credit since GST 2.0; confirm with the developer.'),
        ],
        'related': ['stamp', 'totalcost', 'carpet'],
        'articles': [('Carpet vs Built-Up vs Super Built-Up Area Explained', '/blog/carpet-area-built-up-super-built-up-area/'), ('Mumbai Property Prices 2026: Market Update', '/blog/mumbai-property-prices-2026/')],
    },
    # ------------------------------------------------------------------ ELIGIBILITY
    {
        'key': 'elig', 'slug': 'home-loan-eligibility-calculator', 'icon': '✅', 'name': 'Home Loan Eligibility Calculator',
        'title': 'Home Loan Eligibility Calculator – How Much Can I Borrow?',
        'desc': 'Check how much home loan you can get from your salary, existing EMIs, interest rate and tenure, including the bank’s loan-to-value limit.',
        'h1': 'Home Loan Eligibility Calculator',
        'lead': 'See how much home loan your income can support, and how much the bank will lend against the property, before you start house-hunting.',
        'card': 'How much home loan your salary and existing EMIs allow.',
        'sections': [
            ('How Banks Decide Your Loan Amount', '''
<p>Lenders apply two tests and give you the <strong>lower</strong> result:</p>
<ol><li><strong>Income (FOIR):</strong> all your EMIs, including the new home loan, are usually kept within 40–60% of your take-home pay. The exact limit is set by each bank, not the RBI.</li>
<li><strong>Property value (LTV):</strong> RBI rules cap the loan at 90% of the value for homes up to ₹30 lakh, 80% from ₹30 lakh to ₹75 lakh, and 75% above ₹75 lakh.</li></ol>
<p>Your credit score, age, job stability and the property's legal papers also matter. A score of 750 or above usually gets the best rates.</p>'''),
            ('Eligibility by Salary (8.5%, 20 years, 50% FOIR, no other EMIs)', '''
<table class="pd-table"><thead><tr><th>Take-home pay</th><th>Max EMI</th><th>Approx. loan</th></tr></thead><tbody>
<tr><td>₹50,000 / month</td><td>₹25,000</td><td>₹28.8 lakh</td></tr>
<tr><td>₹75,000 / month</td><td>₹37,500</td><td>₹43.2 lakh</td></tr>
<tr><td>₹1,00,000 / month (with ₹10,000 existing EMI)</td><td>₹40,000</td><td>₹46.1 lakh</td></tr>
</tbody></table>'''),
            ('How to Improve Your Eligibility', '''
<ul><li>Add an earning co-applicant such as your spouse.</li>
<li>Close small loans or credit card dues before applying.</li>
<li>Choose a longer tenure (if your age allows) to lower the EMI.</li>
<li>Show other regular income such as rent.</li></ul>'''),
        ],
        'faqs': [
            ('What is FOIR in a home loan?', 'FOIR (fixed obligation to income ratio) is the share of your monthly income that goes to EMIs. Most banks keep it between 40% and 60%, including the new home loan EMI.'),
            ('How much home loan can I get on a ₹50,000 salary?', 'At 8.5% for 20 years with a 50% FOIR and no other EMIs, about ₹28–29 lakh. Higher rates, other EMIs or a shorter tenure reduce it.'),
            ('How much of the property value will the bank finance?', 'Up to 90% for homes up to ₹30 lakh, 80% for ₹30–75 lakh and 75% above ₹75 lakh, under RBI rules. The rest, plus stamp duty and registration, comes from your own funds.'),
            ('Does a co-applicant increase eligibility?', 'Yes. Banks add an earning co-applicant’s income, which raises the EMI you can carry and so the loan amount.'),
        ],
        'related': ['emi', 'budget', 'stamp'],
        'articles': [('NRI Guide to Buying Property in India', '/blog/nri-guide-buying-property-india/'), ('10 Things to Check Before Buying a Flat in Mumbai', '/blog/buying-flat-mumbai-checklist/')],
    },
    # ------------------------------------------------------------------ CARPET
    {
        'key': 'carpet', 'slug': 'carpet-area-calculator', 'icon': '📐', 'name': 'Carpet Area Calculator',
        'title': 'Carpet Area Calculator – Built-Up &amp; Super Built-Up to Carpet',
        'desc': 'Convert super built-up or built-up area to RERA carpet area (and back), in sq ft and sq m, and find the real price per carpet sq ft.',
        'h1': 'Carpet Area Calculator',
        'lead': 'Convert between super built-up, built-up and RERA carpet area, in square feet or square metres, and see what you really pay per square foot of usable space.',
        'card': 'Convert super built-up and built-up area to RERA carpet area.',
        'sections': [
            ('Carpet, Built-Up and Super Built-Up Area', '''
<ul><li><strong>Carpet area</strong> is the usable floor area inside your walls. Under RERA it also includes internal partition walls, but not external walls, balconies or common areas.</li>
<li><strong>Built-up area</strong> is carpet area plus the walls and balcony, usually 10–20% more.</li>
<li><strong>Super built-up area</strong> adds a share of common areas such as the lobby, lifts, staircases and clubhouse (the "loading").</li></ul>'''),
            ('Worked Example', '''
<p>A flat with <strong>700 sq ft</strong> of carpet area, 15% for walls and balcony and 25% loading, has a built-up area of about <strong>805 sq ft</strong> and a super built-up area of about <strong>1,006 sq ft</strong>. If it is priced at ₹12,000 per super built-up sq ft, the real price per carpet sq ft is about ₹17,250.</p>
<p>1 square metre = 10.764 square feet.</p>'''),
            ('Why It Matters', '''
<p>Since RERA, developers must sell on carpet area and print it in the agreement. When comparing projects or resale flats quoted on super built-up area, convert everything to carpet area and compare the price per carpet sq ft.</p>'''),
        ],
        'faqs': [
            ('How do I convert super built-up area to carpet area?', 'Divide by (1 + loading) and then by (1 + wall and balcony share). With 25% loading and 15% walls, 1,000 sq ft super built-up is about 696 sq ft carpet area.'),
            ('What is a normal loading factor in Mumbai?', 'Common-area loading in Mumbai and Thane projects is often 25–40%, so carpet area is typically 60–75% of the super built-up area.'),
            ('Is a balcony included in RERA carpet area?', 'No. RERA carpet area excludes balconies, verandahs and open terraces, which are listed separately in the agreement.'),
            ('How many sq ft is 60 sq m?', 'About 646 sq ft. This is the carpet-area limit for 1% GST on affordable homes in the Mumbai region.'),
        ],
        'related': ['gst', 'totalcost', 'stamp'],
        'articles': [('Carpet vs Built-Up vs Super Built-Up Area Explained', '/blog/carpet-area-built-up-super-built-up-area/')],
    },
    # ------------------------------------------------------------------ RENT VS BUY
    {
        'key': 'rvb', 'slug': 'rent-vs-buy-calculator', 'icon': '⚖️', 'name': 'Rent vs Buy Calculator',
        'title': 'Rent vs Buy Calculator Mumbai – Should You Buy a Home?',
        'desc': 'Compare the cost of renting versus buying a home in Mumbai over time, including EMI, rent increases and the break-even point.',
        'h1': 'Rent vs Buy Calculator',
        'lead': 'Compare what you would spend renting versus buying the same home over the years, and see when buying starts to make financial sense.',
        'card': 'Compare renting and buying over time and find your break-even point.',
        'sections': [
            ('What the Calculator Compares', '''
<p>It adds up the rent you would pay (rising every year) and compares it with the cost of owning: your down payment, EMIs and interest. Owning also builds equity in a home that usually grows in value, which renting does not.</p>'''),
            ('When Renting Can Make Sense', '''
<ul><li>You may move city or job within 3–5 years.</li>
<li>Rent is far below the EMI for a similar home.</li>
<li>You would need to empty your emergency savings for the down payment.</li></ul>'''),
            ('When Buying Usually Wins', '''
<ul><li>You plan to stay 7–10 years or more.</li>
<li>The EMI is close to the rent you already pay.</li>
<li>You value stability and want to stop paying rising rents.</li></ul>'''),
        ],
        'faqs': [
            ('Is it better to rent or buy in Mumbai?', 'It depends on how long you will stay and the gap between rent and EMI. Over 7–10 years, buying usually comes out ahead because rents rise and you build equity.'),
            ('What is the break-even point?', 'The year in which the total cost of renting overtakes the cost of buying, after considering your down payment and loan interest.'),
            ('What costs should I add when buying?', 'Stamp duty, registration, GST on under-construction homes, maintenance and interiors. Use our property cost calculator for the full figure.'),
        ],
        'related': ['emi', 'budget', 'totalcost'],
        'articles': [('Should You Invest in Mumbai Property in 2026?', '/blog/invest-mumbai-property-2025/'), ('Mumbai Property Prices 2026: Market Update', '/blog/mumbai-property-prices-2026/')],
    },
    # ------------------------------------------------------------------ BUDGET
    {
        'key': 'budget', 'slug': 'home-budget-calculator', 'icon': '🏡', 'name': 'Home Budget Calculator',
        'title': 'Home Budget Calculator – How Much House Can I Afford?',
        'desc': 'Find the right home budget from your income, existing EMIs and savings, and see which flat size fits your budget in Mumbai and Thane.',
        'h1': 'Home Budget Calculator',
        'lead': 'Enter your household income, current EMIs and savings to find a comfortable home budget and the size of flat it can buy in your preferred area.',
        'card': 'Your comfortable home budget and the right BHK for it.',
        'sections': [
            ('How Your Budget Is Worked Out', '''
<p>The calculator estimates the loan your income can carry, adds the down payment you have saved, and keeps money aside for stamp duty and registration. It then suggests the flat size that budget buys in your chosen area.</p>'''),
            ('Rules of Thumb', '''
<ul><li>Keep total EMIs within about 40–50% of take-home pay.</li>
<li>Save at least 20–25% of the price for the down payment, plus 7–8% for stamp duty and registration in the Mumbai region.</li>
<li>Keep 6 months of expenses as an emergency fund after buying.</li></ul>'''),
        ],
        'faqs': [
            ('How much house can I afford on my salary?', 'Roughly, a home costing 5–6 times your annual household income is comfortable, depending on interest rates and your savings for the down payment.'),
            ('How much down payment do I need?', 'Banks finance 75–90% of the property value depending on its price, so you need 10–25% plus stamp duty, registration and other costs from your own funds.'),
            ('Should I include my spouse’s income?', 'Yes, if they will be a co-applicant on the loan. It raises the loan amount banks will offer.'),
        ],
        'related': ['elig', 'emi', 'totalcost'],
        'articles': [('10 Things to Check Before Buying a Flat in Mumbai', '/blog/buying-flat-mumbai-checklist/')],
    },
    # ------------------------------------------------------------------ TOTAL COST
    {
        'key': 'totalcost', 'slug': 'property-cost-calculator', 'icon': '🧮', 'name': 'Property Cost Calculator',
        'title': 'Property Cost Calculator – Total Cost of Buying a Flat',
        'desc': 'Calculate the full cost of buying a flat: price, stamp duty, registration, parking, legal fees, society charges, loan fees and interiors.',
        'h1': 'Total Property Cost Calculator',
        'lead': 'Add up every cost of buying a flat, not just the price: stamp duty, registration, parking, legal fees, society charges, loan fees and interiors.',
        'card': 'The full, final cost of a flat including all charges.',
        'sections': [
            ('Costs Buyers Often Forget', '''
<ul><li><strong>Stamp duty and registration:</strong> 6–8% of the value in the Mumbai region.</li>
<li><strong>GST:</strong> 1% or 5% on under-construction flats.</li>
<li><strong>Parking, club and development charges</strong> quoted separately by some developers.</li>
<li><strong>Society corpus and maintenance deposits</strong>, often 1–2 years in advance.</li>
<li><strong>Loan processing and legal fees</strong>, and interiors.</li></ul>'''),
            ('Example', '''
<p>A 650 sq ft carpet flat at ₹15,000 per sq ft costs ₹97.5 lakh. With 7% stamp duty (₹6.8 lakh), ₹30,000 registration, ₹3 lakh parking and about ₹3 lakh of legal, society and loan costs, the total is about <strong>₹1.1 crore</strong> before interiors.</p>'''),
        ],
        'faqs': [
            ('What is the total cost of buying a flat in Mumbai?', 'Expect roughly 8–12% above the agreement value once you add stamp duty, registration, GST (if under construction), parking, society charges and loan and legal fees.'),
            ('Is parking included in the flat price?', 'Not always. Some developers charge separately for parking, so ask for an all-inclusive cost sheet.'),
            ('Do I pay brokerage on new projects?', 'With A&amp;A Landgate, buyers pay 0% brokerage on new projects.'),
        ],
        'related': ['stamp', 'gst', 'carpet'],
        'articles': [('Society Maintenance, Corpus &amp; Sinking Fund Explained', '/blog/society-maintenance-corpus-sinking-fund-mumbai/'), ('Maharashtra Stamp Duty &amp; Registration Charges Guide', '/blog/stamp-duty-registration-maharashtra/')],
    },
]

HUB = {
    'title': 'Free Property Calculators – EMI, GST, Stamp Duty | A&A Landgate',
    'desc': 'Free calculators for home buyers: EMI, home loan eligibility, GST on property, Maharashtra stamp duty, carpet area, rent vs buy, budget and total cost.',
    'h1': 'Free Property Calculators',
    'lead': 'Eight free calculators for home buyers in Mumbai, Thane, Mira Road and across India. No sign-up needed.',
    'faqs': [
        ('Are these property calculators free?', 'Yes. All calculators are free, need no login and work on mobile.'),
        ('Are the results exact?', 'They are estimates based on current rules and the figures you enter. Banks, developers and the registration office give the final figures.'),
        ('Which calculator should I start with?', 'Start with the home loan eligibility or budget calculator to find your price range, then use the stamp duty, GST and total cost calculators for a specific flat.'),
    ],
}
