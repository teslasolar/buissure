// quotes.js — Quote comparison and scoring engine

function scoreQuote(quote, requirements) {
  let score = 100;
  const flags = [];

  // Coverage meets requirements?
  if (requirements.gl.perOccurrence && quote.gl.perOccurrence < requirements.gl.perOccurrence) {
    score -= 50;
    flags.push('GL per-occurrence below requirement (' + formatCurrency(quote.gl.perOccurrence) + ' vs ' + formatCurrency(requirements.gl.perOccurrence) + ')');
  }
  if (requirements.gl.aggregate && quote.gl.aggregate < requirements.gl.aggregate) {
    score -= 50;
    flags.push('GL aggregate below requirement (' + formatCurrency(quote.gl.aggregate) + ' vs ' + formatCurrency(requirements.gl.aggregate) + ')');
  }
  if (requirements.umbrella && (!quote.umbrella || quote.umbrella < requirements.umbrella)) {
    score -= 40;
    flags.push('Umbrella insufficient (' + formatCurrency(quote.umbrella) + ' vs ' + formatCurrency(requirements.umbrella) + ')');
  }

  // Endorsements
  if (requirements.endorsements.additionalInsured && !quote.endorsements.additionalInsured) {
    score -= 30;
    flags.push('No additional insured endorsement available');
  }
  if (requirements.endorsements.primaryNonContrib && !quote.endorsements.primaryNonContrib) {
    score -= 30;
    flags.push('No primary & non-contributory endorsement');
  }
  if (requirements.endorsements.waiverSubrogation && !quote.endorsements.waiverSubrogation) {
    score -= 20;
    flags.push('No waiver of subrogation available');
  }

  // Price scoring
  const monthly = quote.annual / 12;
  if (monthly < 100) score += 10;
  else if (monthly < 200) score += 5;
  else if (monthly > 500) score -= 10;
  else if (monthly > 400) score -= 5;

  // Carrier quality
  if (quote.amBestRating === 'A++') score += 12;
  else if (quote.amBestRating === 'A+') score += 10;
  else if (quote.amBestRating === 'A') score += 5;
  else if (quote.amBestRating === 'A-') score += 3;

  // Convenience
  if (quote.sameDayCert) score += 5;
  if (quote.onlineQuote) score += 3;

  score = Math.max(0, Math.min(100, score));

  return {
    carrier: quote.carrier,
    score,
    monthly: monthly.toFixed(0),
    annual: quote.annual,
    flags,
    meetsRequirements: score >= 50,
    endorsements: quote.endorsements
  };
}

function scoreClass(score) {
  if (score >= 80) return 'score-great';
  if (score >= 60) return 'score-good';
  if (score >= 40) return 'score-ok';
  return 'score-bad';
}

function renderComparison(results) {
  // Sort by score descending
  results.sort((a, b) => b.score - a.score);

  let html = '<div class="comparison-row header">';
  html += '<div>Carrier</div><div>Score</div><div>Monthly</div><div>Meets Req?</div>';
  html += '</div>';

  for (const r of results) {
    html += `<div class="comparison-row">
      <div>
        <strong>${escapeHtml(r.carrier || 'Unnamed')}</strong>
        ${r.flags.length > 0 ? '<ul class="flag-list">' + r.flags.map(f => '<li>' + escapeHtml(f) + '</li>').join('') + '</ul>' : ''}
      </div>
      <div><span class="score-badge ${scoreClass(r.score)}">${r.score}</span></div>
      <div>$${r.monthly}/mo</div>
      <div class="${r.meetsRequirements ? 'meets-yes' : 'meets-no'}">${r.meetsRequirements ? 'YES' : 'NO'}</div>
    </div>`;
  }

  return html;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function readQuoteFromForm(entry) {
  return {
    carrier: entry.querySelector('.q-carrier').value,
    annual: parseFloat(entry.querySelector('.q-annual').value) || 0,
    gl: {
      perOccurrence: parseFloat(entry.querySelector('.q-gl-occ').value) || 0,
      aggregate: parseFloat(entry.querySelector('.q-gl-agg').value) || 0
    },
    umbrella: parseFloat(entry.querySelector('.q-umbrella').value) || 0,
    amBestRating: entry.querySelector('.q-ambest').value,
    endorsements: {
      additionalInsured: entry.querySelector('.q-ai').checked,
      primaryNonContrib: entry.querySelector('.q-pnc').checked,
      waiverSubrogation: entry.querySelector('.q-waiver').checked
    },
    sameDayCert: entry.querySelector('.q-sameday').checked,
    onlineQuote: entry.querySelector('.q-online').checked
  };
}
