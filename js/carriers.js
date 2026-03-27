// carriers.js — Carrier database and rate estimation data

const CARRIERS = [
  {
    name: 'Next Insurance',
    url: 'https://www.nextinsurance.com',
    description: 'Instant online quotes. REST API available.',
    covers: 'GL, Umbrella, Professional Liability, Workers Comp',
    online: true,
    amBest: 'A-'
  },
  {
    name: 'Insureon',
    url: 'https://www.insureon.com',
    description: 'Multi-carrier comparison marketplace.',
    covers: 'GL, Professional Liability, Workers Comp, Commercial Auto',
    online: true,
    amBest: 'Varies'
  },
  {
    name: 'CoverWallet',
    url: 'https://www.coverwallet.com',
    description: 'Small business focused. API for embedded insurance.',
    covers: 'GL, Professional Liability, Workers Comp, BOP',
    online: true,
    amBest: 'Varies'
  },
  {
    name: 'Simply Business',
    url: 'https://www.simplybusiness.com',
    description: 'Instant online quotes for small business.',
    covers: 'GL, Professional Liability, BOP',
    online: true,
    amBest: 'Varies'
  },
  {
    name: 'Embroker',
    url: 'https://www.embroker.com',
    description: 'Tech and startup focused. API available.',
    covers: 'GL, Professional Liability, D&O, Cyber',
    online: true,
    amBest: 'Varies'
  },
  {
    name: 'The Hartford',
    url: 'https://www.thehartford.com/business-insurance',
    description: 'Major carrier. Strong AM Best rating.',
    covers: 'GL, Umbrella, Workers Comp, Commercial Auto, BOP',
    online: true,
    amBest: 'A+'
  },
  {
    name: 'Hiscox',
    url: 'https://www.hiscox.com/small-business-insurance',
    description: 'Small business specialist. Quick online quotes.',
    covers: 'GL, Professional Liability, BOP',
    online: true,
    amBest: 'A'
  },
  {
    name: 'biBERK (Berkshire Hathaway)',
    url: 'https://www.biberk.com',
    description: 'Direct from Berkshire Hathaway. Competitive rates.',
    covers: 'GL, Workers Comp, Umbrella, BOP, Commercial Auto',
    online: true,
    amBest: 'A++'
  }
];

// Base rates per $1000 of revenue, by trade
// These are estimates based on public rate filing data
const BASE_RATES = {
  'general-contractor':   { base: 4.50, riskTier: 'high' },
  'electrical':           { base: 3.80, riskTier: 'high' },
  'plumbing':             { base: 3.50, riskTier: 'medium' },
  'roofing':              { base: 8.00, riskTier: 'very-high' },
  'painting':             { base: 3.00, riskTier: 'medium' },
  'landscaping':          { base: 3.20, riskTier: 'medium' },
  'cleaning':             { base: 2.50, riskTier: 'low' },
  'it-consulting':        { base: 1.20, riskTier: 'low' },
  'engineering':          { base: 2.00, riskTier: 'low' },
  'construction-mgmt':    { base: 2.80, riskTier: 'medium' },
  'handyman':             { base: 4.00, riskTier: 'medium' },
  'concrete':             { base: 5.50, riskTier: 'high' },
  'flooring':             { base: 3.20, riskTier: 'medium' },
  'welding':              { base: 6.00, riskTier: 'high' },
  'excavation':           { base: 5.00, riskTier: 'high' }
};

// State multipliers (relative to national average = 1.0)
const STATE_MULTIPLIERS = {
  'AL': 0.90, 'AK': 1.25, 'AZ': 1.00, 'AR': 0.85, 'CA': 1.35,
  'CO': 1.05, 'CT': 1.20, 'DE': 1.05, 'FL': 1.25, 'GA': 0.95,
  'HI': 1.15, 'ID': 0.85, 'IL': 1.15, 'IN': 0.90, 'IA': 0.85,
  'KS': 0.85, 'KY': 0.90, 'LA': 1.10, 'ME': 0.95, 'MD': 1.10,
  'MA': 1.20, 'MI': 1.05, 'MN': 0.95, 'MS': 0.90, 'MO': 0.90,
  'MT': 0.90, 'NE': 0.85, 'NV': 1.05, 'NH': 0.95, 'NJ': 1.25,
  'NM': 0.95, 'NY': 1.40, 'NC': 0.90, 'ND': 0.80, 'OH': 0.95,
  'OK': 0.90, 'OR': 1.05, 'PA': 1.10, 'RI': 1.15, 'SC': 0.90,
  'SD': 0.80, 'TN': 0.90, 'TX': 1.05, 'UT': 0.90, 'VT': 0.95,
  'VA': 0.95, 'WA': 1.10, 'WV': 0.95, 'WI': 0.90, 'WY': 0.85, 'DC': 1.20
};

const STATE_NAMES = {
  'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
  'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
  'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
  'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
  'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
  'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
  'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
  'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
  'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
  'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
  'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
  'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
  'WI': 'Wisconsin', 'WY': 'Wyoming', 'DC': 'District of Columbia'
};

const COVERAGE_MULTIPLIERS = {
  'basic': 0.70,     // $500K/$1M
  'standard': 1.00,  // $1M/$2M
  'enhanced': 1.80   // $1M/$2M + $5M umbrella
};

function estimatePremium(trade, stateCode, revenue, employees, coverage) {
  const tradeData = BASE_RATES[trade];
  if (!tradeData) return null;

  const stateMult = STATE_MULTIPLIERS[stateCode] || 1.0;
  const coverageMult = COVERAGE_MULTIPLIERS[coverage] || 1.0;

  // Employee size factor
  let employeeFactor = 1.0;
  if (employees > 20) employeeFactor = 1.15;
  else if (employees > 10) employeeFactor = 1.08;
  else if (employees > 5) employeeFactor = 1.03;

  // Base calculation: rate per $1000 of revenue
  const revenueUnits = revenue / 1000;
  const basePremium = revenueUnits * tradeData.base;

  const estimated = basePremium * stateMult * coverageMult * employeeFactor;

  // Add minimum premium floor
  const minimum = coverage === 'basic' ? 400 : coverage === 'standard' ? 500 : 900;
  const annual = Math.max(minimum, Math.round(estimated));

  // Range: -20% to +30%
  const low = Math.round(annual * 0.80);
  const high = Math.round(annual * 1.30);

  return {
    low,
    high,
    midpoint: annual,
    monthly: { low: Math.round(low / 12), high: Math.round(high / 12) },
    factors: {
      trade: trade,
      riskTier: tradeData.riskTier,
      baseRate: tradeData.base,
      stateMultiplier: stateMult,
      coverageMultiplier: coverageMult,
      employeeFactor: employeeFactor
    }
  };
}

function renderCarrierLinks() {
  let html = '';
  for (const c of CARRIERS) {
    html += `<div class="carrier-card">
      <h3>${escapeHtml(c.name)}</h3>
      <div class="carrier-desc">${escapeHtml(c.description)}</div>
      <div class="carrier-covers">${escapeHtml(c.covers)}</div>
      <div>AM Best: <strong>${escapeHtml(c.amBest)}</strong></div>
      <a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">Get Quote &rarr;</a>
    </div>`;
  }
  return html;
}

function renderEstimate(estimate, trade, stateCode, coverage) {
  const tradeLabel = document.querySelector('#est-trade option[value="' + trade + '"]')?.textContent || trade;
  const stateLabel = STATE_NAMES[stateCode] || stateCode;
  const coverageLabel = document.querySelector('#est-coverage option[value="' + coverage + '"]')?.textContent || coverage;

  let html = `<div class="estimate-range">
    <div class="range-value">${formatCurrency(estimate.low)} &ndash; ${formatCurrency(estimate.high)} / year</div>
    <div class="range-label">${formatCurrency(estimate.monthly.low)} &ndash; ${formatCurrency(estimate.monthly.high)} per month</div>
  </div>
  <div class="estimate-factors">
    <h3>Estimate Factors</h3>
    <ul class="factor-list">
      <li>Trade: <span>${escapeHtml(tradeLabel)} (${estimate.factors.riskTier} risk)</span></li>
      <li>State: <span>${escapeHtml(stateLabel)} (${estimate.factors.stateMultiplier}x multiplier)</span></li>
      <li>Coverage: <span>${escapeHtml(coverageLabel)}</span></li>
      <li>Base rate: <span>$${estimate.factors.baseRate.toFixed(2)} per $1,000 revenue</span></li>
      <li>Employee factor: <span>${estimate.factors.employeeFactor}x</span></li>
    </ul>
    <p class="hint" style="margin-top: 1rem;">These are estimates based on industry averages and public rate filings. Get quotes from actual carriers for accurate pricing.</p>
  </div>`;

  return html;
}
