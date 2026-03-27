// parser.js — Extracts insurance requirements from contract text

const PATTERNS = {
  glPerOccurrence: /\$?([\d,]+(?:\.\d{2})?)\s*(?:per\s*occurrence|each\s*occurrence)/i,
  glAggregate: /\$?([\d,]+(?:\.\d{2})?)\s*(?:general\s*)?aggregate/i,
  umbrella: /\$?([\d,]+(?:\.\d{2})?)\s*(?:umbrella|excess\s*liability)/i,
  professionalLiability: /\$?([\d,]+(?:\.\d{2})?)\s*(?:professional\s*liability|e&o|errors\s*(?:and|&)\s*omissions)/i,
  autoLiability: /\$?([\d,]+(?:\.\d{2})?)\s*(?:auto(?:mobile)?\s*liability|combined\s*single\s*limit|CSL)/i,
  workersComp: /workers?\s*comp(?:ensation)?/i,
  additionalInsured: /additional\s*insured/i,
  primaryNonContrib: /primary\s*(?:and|&)\s*non[- ]?contributory/i,
  waiverSubrogation: /waiver\s*of\s*subrogation/i,
  cancellationNotice: /(\d+)\s*days?\s*(?:prior\s*)?(?:written\s*)?(?:advance\s*)?notice\s*(?:of\s*)?(?:cancellation|material\s*change)/i
};

function parseRequirements(text) {
  const reqs = {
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
    },
    raw: text
  };

  for (const [key, pattern] of Object.entries(PATTERNS)) {
    const match = text.match(pattern);
    if (match) {
      const val = match[1]
        ? parseFloat(match[1].replace(/,/g, ''))
        : true;

      switch (key) {
        case 'glPerOccurrence':
          reqs.gl.perOccurrence = val; break;
        case 'glAggregate':
          reqs.gl.aggregate = val; break;
        case 'umbrella':
          reqs.umbrella = val; break;
        case 'professionalLiability':
          reqs.professional = val; break;
        case 'autoLiability':
          reqs.auto = val; break;
        case 'workersComp':
          reqs.workersComp = true; break;
        case 'additionalInsured':
          reqs.endorsements.additionalInsured = true; break;
        case 'primaryNonContrib':
          reqs.endorsements.primaryNonContrib = true; break;
        case 'waiverSubrogation':
          reqs.endorsements.waiverSubrogation = true; break;
        case 'cancellationNotice':
          reqs.endorsements.cancellationNotice = val; break;
      }
    }
  }

  // Try to extract additional insured name
  const aiNameMatch = text.match(/additional\s*insured[:\s]*([A-Z][A-Za-z\s&.,]+?)(?:\n|$|\.)/i);
  if (aiNameMatch) {
    reqs.additionalInsuredName = aiNameMatch[1].trim();
  }

  return reqs;
}

function formatCurrency(val) {
  if (val == null) return '—';
  if (val >= 1000000) return '$' + (val / 1000000).toFixed(val % 1000000 === 0 ? 0 : 1) + 'M';
  if (val >= 1000) return '$' + (val / 1000).toFixed(0) + 'K';
  return '$' + val.toFixed(0);
}

function renderRequirements(reqs) {
  const items = [];

  if (reqs.gl.perOccurrence) {
    items.push({ label: 'GL Per Occurrence', value: formatCurrency(reqs.gl.perOccurrence) });
  }
  if (reqs.gl.aggregate) {
    items.push({ label: 'GL Aggregate', value: formatCurrency(reqs.gl.aggregate) });
  }
  if (reqs.umbrella) {
    items.push({ label: 'Umbrella / Excess', value: formatCurrency(reqs.umbrella) });
  }
  if (reqs.professional) {
    items.push({ label: 'Professional Liability', value: formatCurrency(reqs.professional) });
  }
  if (reqs.auto) {
    items.push({ label: 'Auto Liability', value: formatCurrency(reqs.auto) });
  }

  items.push({ label: 'Workers Comp', value: reqs.workersComp, bool: true });
  items.push({ label: 'Additional Insured', value: reqs.endorsements.additionalInsured, bool: true });
  items.push({ label: 'Primary & Non-Contributory', value: reqs.endorsements.primaryNonContrib, bool: true });
  items.push({ label: 'Waiver of Subrogation', value: reqs.endorsements.waiverSubrogation, bool: true });

  if (reqs.endorsements.cancellationNotice) {
    items.push({ label: 'Cancellation Notice', value: reqs.endorsements.cancellationNotice + ' days' });
  }

  if (reqs.additionalInsuredName) {
    items.push({ label: 'Named Additional Insured', value: reqs.additionalInsuredName });
  }

  let html = '<div class="req-grid">';
  for (const item of items) {
    const valClass = item.bool
      ? (item.value ? 'req-value yes' : 'req-value no')
      : 'req-value';
    const valText = item.bool
      ? (item.value ? 'Required' : 'Not specified')
      : item.value;
    html += `<div class="req-item">
      <span class="req-label">${item.label}</span>
      <span class="${valClass}">${valText}</span>
    </div>`;
  }
  html += '</div>';

  return html;
}
