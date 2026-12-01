/* Extra calculators for the /tools/ pages. Appended to assets/js/static.js by _build/build_static.py. */

function toolShow(id) { var r = document.getElementById(id); if (r) { r.classList.add('cr-show'); } }
function toolNum(id) { var el = document.getElementById(id); return el ? (parseFloat(el.value) || 0) : 0; }

/* GST on property (rates checked Dec 2026):
   under-construction residential: 1% affordable (carpet <= 60 sq m metro / 90 sq m non-metro AND value <= Rs 45 lakh), else 5%, no ITC;
   commercial unit in a residential project: 5%, no ITC; commercial project: 18% with ITC (since GST 2.0, 22 Sep 2025);
   ready-to-move with OC / resale: no GST. */
function calcGST() {
  var val = toolNum('gst-value'), carpet = toolNum('gst-carpet');
  var status = document.getElementById('gst-status').value;
  var type = document.getElementById('gst-type').value;
  var metro = document.getElementById('gst-city').value === 'metro';
  if (!val) { alert('Please enter the agreement value.'); return; }
  var rate = 0, cat = '', itc = 'Not applicable', note = '';
  if (status !== 'uc') {
    rate = 0; cat = status === 'resale' ? 'Resale' : 'Ready (OC)';
    note = 'No GST applies once the occupancy certificate is issued, or when you buy from an existing owner. You still pay stamp duty and registration.';
  } else if (type === 'res') {
    var limitSqft = metro ? 60 * 10.7639 : 90 * 10.7639;
    if (!carpet) { alert('Please enter the carpet area to check the affordable housing limit.'); return; }
    var affordable = carpet <= limitSqft && val <= 4500000;
    rate = affordable ? 0.01 : 0.05; cat = affordable ? 'Affordable' : 'Standard';
    itc = 'Not available';
    note = affordable ? 'This home meets both affordable-housing limits (carpet area and ₹45 lakh value), so 1% GST applies.'
                      : 'This home is above the affordable-housing limits (' + Math.round(limitSqft) + ' sq ft carpet and ₹45 lakh), so 5% GST applies.';
  } else if (type === 'com-res') {
    rate = 0.05; cat = 'Commercial (res. project)'; itc = 'Not available';
    note = 'Shops and offices inside a residential project are taxed at 5% without input tax credit.';
  } else {
    rate = 0.18; cat = 'Commercial'; itc = 'Available';
    note = 'Since GST 2.0 (22 Sep 2025), under-construction commercial projects are generally taxed at 18% with input tax credit (earlier 12%). Confirm the rate on your developer’s demand letter.';
  }
  var gst = val * rate;
  toolShow('gst-result');
  document.getElementById('gst-amount').textContent = rate ? inr(gst) : '₹0 (No GST)';
  document.getElementById('gst-rate').textContent = (rate * 100) + '%';
  document.getElementById('gst-cat').textContent = cat;
  document.getElementById('gst-total').textContent = inr(val + gst);
  document.getElementById('gst-itc').textContent = itc;
  document.getElementById('gst-note').textContent = note + ' GST is paid with each instalment before the OC.';
}

/* Home loan eligibility: lower of (income-based loan via FOIR) and (RBI loan-to-value cap). */
function loanFromEmi(emi, annualRate, years) {
  var r = annualRate / 1200, n = years * 12;
  if (r === 0) return emi * n;
  return emi * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
}
function calcElig() {
  var income = toolNum('el-income'), existing = toolNum('el-emi'), rate = toolNum('el-rate'), years = toolNum('el-tenure');
  var foir = parseFloat(document.getElementById('el-foir').value) || 0.5, value = toolNum('el-value');
  if (!income || !rate || !years) { alert('Please enter your income, interest rate and tenure.'); return; }
  var maxEmi = Math.max(0, income * foir - existing);
  var byIncome = loanFromEmi(maxEmi, rate, years);
  var ltv = value ? (value <= 3000000 ? 0.9 : value <= 7500000 ? 0.8 : 0.75) : 0;
  var byValue = value ? value * ltv : 0;
  var loan = value ? Math.min(byIncome, byValue) : byIncome;
  toolShow('el-result');
  document.getElementById('el-loan').textContent = inr(loan);
  document.getElementById('el-maxemi').textContent = inr(maxEmi) + '/mo';
  document.getElementById('el-income-loan').textContent = inr(byIncome);
  document.getElementById('el-ltv').textContent = value ? inr(byValue) + ' (' + Math.round(ltv * 100) + '%)' : 'Enter property value';
  document.getElementById('el-down').textContent = value ? inr(Math.max(0, value - loan)) + ' + costs' : '—';
  var note = maxEmi <= 0 ? 'Your existing EMIs already use up the allowed share of income. Closing a loan or adding a co-applicant would help.'
           : value && byValue < byIncome ? 'Your income supports more, but banks cap the loan at ' + Math.round(ltv * 100) + '% of the property value.'
           : value && byIncome < byValue ? 'Your income is the limit here. A longer tenure or an earning co-applicant could raise the loan.'
           : 'Based on income alone. Add the property value to apply the bank’s loan-to-value limit.';
  document.getElementById('el-note').textContent = note + ' Stamp duty and registration are paid from your own funds.';
}

/* Carpet / built-up / super built-up converter. built = carpet x (1 + wall%), super = built x (1 + loading%). */
function calcCarpet() {
  var area = toolNum('ca-area'), wall = toolNum('ca-wall') / 100, load = toolNum('ca-load') / 100, rate = toolNum('ca-rate');
  var unit = document.getElementById('ca-unit').value, type = document.getElementById('ca-type').value;
  if (!area) { alert('Please enter an area.'); return; }
  var sqft = unit === 'sqm' ? area * 10.7639 : area;
  var carpet = type === 'carpet' ? sqft : type === 'built' ? sqft / (1 + wall) : sqft / ((1 + wall) * (1 + load));
  var built = carpet * (1 + wall), sup = built * (1 + load);
  function fmt(v) { return Math.round(v).toLocaleString('en-IN') + ' sq ft (' + (v / 10.7639).toFixed(1) + ' sq m)'; }
  toolShow('ca-result');
  document.getElementById('ca-carpet').textContent = fmt(carpet);
  document.getElementById('ca-built').textContent = fmt(built);
  document.getElementById('ca-super').textContent = fmt(sup);
  document.getElementById('ca-eff').textContent = Math.round(carpet / sup * 100) + '%';
  document.getElementById('ca-crate').textContent = rate ? inr(rate * sqft / carpet) : 'Enter a price';
}

/* Old /tools/#emi style links forward to the calculator's own page. */
(function () {
  var map = { emi: 'emi-calculator', stamp: 'stamp-duty-calculator-maharashtra', rvb: 'rent-vs-buy-calculator', budget: 'home-budget-calculator',
              totalcost: 'property-cost-calculator', gst: 'gst-on-property-calculator', elig: 'home-loan-eligibility-calculator', carpet: 'carpet-area-calculator' };
  if (/^\/tools\/?$/.test(location.pathname)) { var h = (location.hash || '').slice(1); if (map[h]) location.replace('/tools/' + map[h] + '/'); }
})();
