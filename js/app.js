// app.js — Main controller for INSUR

(function () {
  'use strict';

  // State
  let currentRequirements = null;
  let quoteCount = 1;

  // --- Tab Navigation ---
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabs = document.querySelectorAll('.tab-content');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      navBtns.forEach(b => b.classList.remove('active'));
      tabs.forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + target).classList.add('active');
    });
  });

  // --- Populate State Dropdown ---
  const stateSelect = document.getElementById('est-state');
  const sortedStates = Object.entries(STATE_NAMES).sort((a, b) => a[1].localeCompare(b[1]));
  for (const [code, name] of sortedStates) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = name;
    stateSelect.appendChild(opt);
  }

  // --- Feature 1: Requirements Parser ---
  const parseBtn = document.getElementById('parse-btn');
  const contractInput = document.getElementById('contract-input');
  const parseResults = document.getElementById('parse-results');
  const reqSummary = document.getElementById('requirements-summary');

  parseBtn.addEventListener('click', () => {
    const text = contractInput.value.trim();
    if (!text) {
      contractInput.focus();
      return;
    }

    currentRequirements = parseRequirements(text);
    reqSummary.innerHTML = renderRequirements(currentRequirements);
    parseResults.classList.remove('hidden');
    parseResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // "Find Matching Carriers" button
  document.getElementById('find-quotes-btn').addEventListener('click', () => {
    // Switch to compare tab
    navBtns.forEach(b => b.classList.remove('active'));
    tabs.forEach(t => t.classList.remove('active'));
    document.querySelector('[data-tab="compare"]').classList.add('active');
    document.getElementById('tab-compare').classList.add('active');
    updateRequirementsWarning();
  });

  // --- Feature 2: Quote Comparison ---
  const addQuoteBtn = document.getElementById('add-quote-btn');
  const compareBtn = document.getElementById('compare-btn');
  const quotesContainer = document.getElementById('quotes-container');
  const compareResults = document.getElementById('compare-results');
  const comparisonTable = document.getElementById('comparison-table');

  addQuoteBtn.addEventListener('click', () => {
    quoteCount++;
    const entry = document.createElement('div');
    entry.className = 'quote-entry';
    entry.dataset.index = quoteCount - 1;
    entry.innerHTML = `
      <h3>Quote #${quoteCount}</h3>
      <div class="form-grid">
        <label>Carrier Name
          <input type="text" class="q-carrier" placeholder="e.g. Hartford">
        </label>
        <label>Annual Premium ($)
          <input type="number" class="q-annual" placeholder="2400">
        </label>
        <label>GL Per Occurrence ($)
          <input type="number" class="q-gl-occ" placeholder="1000000">
        </label>
        <label>GL Aggregate ($)
          <input type="number" class="q-gl-agg" placeholder="2000000">
        </label>
        <label>Umbrella ($)
          <input type="number" class="q-umbrella" placeholder="5000000">
        </label>
        <label>AM Best Rating
          <select class="q-ambest">
            <option value="">Unknown</option>
            <option value="A++">A++</option>
            <option value="A+">A+</option>
            <option value="A">A</option>
            <option value="A-">A-</option>
            <option value="B++">B++</option>
            <option value="B+">B+</option>
          </select>
        </label>
        <label class="checkbox-label">
          <input type="checkbox" class="q-ai"> Additional Insured Available
        </label>
        <label class="checkbox-label">
          <input type="checkbox" class="q-pnc"> Primary &amp; Non-Contributory
        </label>
        <label class="checkbox-label">
          <input type="checkbox" class="q-waiver"> Waiver of Subrogation
        </label>
        <label class="checkbox-label">
          <input type="checkbox" class="q-sameday"> Same-Day Certificate
        </label>
        <label class="checkbox-label">
          <input type="checkbox" class="q-online"> Online Quote Available
        </label>
      </div>`;
    quotesContainer.appendChild(entry);
    entry.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  compareBtn.addEventListener('click', () => {
    const entries = quotesContainer.querySelectorAll('.quote-entry');
    const defaultReqs = currentRequirements || {
      gl: { perOccurrence: null, aggregate: null },
      umbrella: null,
      professional: null,
      auto: null,
      workersComp: false,
      endorsements: {
        additionalInsured: false,
        primaryNonContrib: false,
        waiverSubrogation: false,
        cancellationNotice: null
      }
    };

    const results = [];
    entries.forEach(entry => {
      const quote = readQuoteFromForm(entry);
      if (quote.carrier || quote.annual > 0) {
        results.push(scoreQuote(quote, defaultReqs));
      }
    });

    if (results.length === 0) {
      return;
    }

    comparisonTable.innerHTML = renderComparison(results);
    compareResults.classList.remove('hidden');
    compareResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function updateRequirementsWarning() {
    const warning = document.getElementById('no-requirements-warning');
    if (currentRequirements) {
      warning.classList.add('hidden');
    } else {
      warning.classList.remove('hidden');
    }
  }

  // "Go to parser" link in warning
  document.getElementById('go-to-parser').addEventListener('click', (e) => {
    e.preventDefault();
    navBtns.forEach(b => b.classList.remove('active'));
    tabs.forEach(t => t.classList.remove('active'));
    document.querySelector('[data-tab="parser"]').classList.add('active');
    document.getElementById('tab-parser').classList.add('active');
  });

  // Render carrier links
  document.getElementById('carrier-links').innerHTML = renderCarrierLinks();

  // --- Feature 6: Rate Estimator ---
  const estimateBtn = document.getElementById('estimate-btn');
  const estimateResults = document.getElementById('estimate-results');
  const estimateSummary = document.getElementById('estimate-summary');

  estimateBtn.addEventListener('click', () => {
    const trade = document.getElementById('est-trade').value;
    const state = document.getElementById('est-state').value;
    const revenue = parseFloat(document.getElementById('est-revenue').value) || 0;
    const employees = parseInt(document.getElementById('est-employees').value) || 1;
    const coverage = document.getElementById('est-coverage').value;

    if (!trade || !state || revenue <= 0) {
      return;
    }

    const estimate = estimatePremium(trade, state, revenue, employees, coverage);
    if (!estimate) return;

    estimateSummary.innerHTML = renderEstimate(estimate, trade, state, coverage);
    estimateResults.classList.remove('hidden');
    estimateResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Initialize: check for requirements warning on compare tab
  updateRequirementsWarning();
})();
