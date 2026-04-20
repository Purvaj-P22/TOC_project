/* ============================================================
   utils.js — DOM rendering helpers for the Pumping Lemma Tool
   ============================================================ */


/* -----------------------------------------------------------
   Show a card with a fade-in animation
-----------------------------------------------------------  */
function showCard(id) {
  const el = document.getElementById(id);
  el.classList.remove('hidden');
  el.classList.add('fade-in');
}

/* -----------------------------------------------------------
   Hide a card
-----------------------------------------------------------  */
function hideCard(id) {
  const el = document.getElementById(id);
  el.classList.add('hidden');
  el.classList.remove('fade-in');
}


/* -----------------------------------------------------------
   Render a string as colored character blocks
-----------------------------------------------------------  */
function renderStringBlocks(container, str, charColors) {
  container.innerHTML = '';
  for (let i = 0; i < str.length; i++) {
    const unit = document.createElement('div');
    unit.className = 'char-unit';

    const block = document.createElement('div');
    block.className = 'char-block char-' + (charColors ? charColors[i] : 'default');
    block.textContent = str[i];

    const idx = document.createElement('div');
    idx.className = 'char-index';
    idx.textContent = i;

    unit.appendChild(block);
    unit.appendChild(idx);
    container.appendChild(unit);
  }
}


/* -----------------------------------------------------------
   Build a color map: character index → CSS class suffix
   Given the split parts in order
-----------------------------------------------------------  */
function buildCharColorMap(partsInOrder, colorLabels) {
  const map = [];
  for (let p = 0; p < partsInOrder.length; p++) {
    const label = colorLabels[p];
    const val = partsInOrder[p];
    for (let c = 0; c < val.length; c++) {
      map.push(label);
    }
  }
  return map;
}


/* -----------------------------------------------------------
   COLOR DEFINITIONS
   Regular lemma: x=blue, y=red, z=green
   CFL lemma:     u=purple, v=orange, x(mid)=cyan, y=pink, z=green
-----------------------------------------------------------  */
const COLOR_HEX = {
  // Regular
  x:    '#2563eb',   // blue
  y:    '#dc2626',   // red
  z:    '#16a34a',   // green
  // CFL
  u:    '#7c3aed',   // purple
  v:    '#ea580c',   // orange
  xmid: '#0891b2',   // cyan  (CFL middle x-segment)
  ycfl: '#db2777',   // pink  (CFL y segment)
  zcfl: '#16a34a',   // green (same as z)
  // Legacy aliases
  xy:   '#0891b2',
  w:    '#0891b2',
};

// Map from label key → CSS class suffix for char-blocks and part-labels
const LABEL_COLOR_CLASS = {
  x:    'x',
  y:    'y',
  z:    'z',
  u:    'u',
  v:    'v',
  xmid: 'xmid',
  ycfl: 'ycfl',
  zcfl: 'zcfl',
  xy:   'xy',
  w:    'w',
};

/* -----------------------------------------------------------
   Render the split bar (proportional colored blocks)
   colorLabels: array like ['x','y','z'] or ['u','v','xmid','ycfl','zcfl']
-----------------------------------------------------------  */
function renderSplitBar(container, partsArray, colorLabels) {
  container.innerHTML = '';
  const total = partsArray.reduce((s, v) => s + v.length, 0);
  if (total === 0) return;

  for (let i = 0; i < partsArray.length; i++) {
    const seg = document.createElement('div');
    const colorKey = colorLabels[i];
    seg.className = 'split-segment part-' + colorKey;
    const pct = ((partsArray[i].length / total) * 100).toFixed(1);
    seg.style.width = pct + '%';

    const chars = document.createElement('span');
    chars.className = 'seg-chars';
    chars.textContent = partsArray[i] || '∅';

    const lbl = document.createElement('span');
    lbl.className = 'seg-label';
    lbl.textContent = colorKey;

    seg.appendChild(chars);
    seg.appendChild(lbl);
    container.appendChild(seg);
  }
}


/* -----------------------------------------------------------
   Render the legend for the split
   labelNames: human-readable label names (e.g. ['x','y','z'] or ['u','v','x','y','z'])
   colorLabels: CSS class keys (e.g. ['x','y','z'] or ['u','v','xmid','ycfl','zcfl'])
-----------------------------------------------------------  */
function renderLegend(container, colorLabels, labelNames) {
  container.innerHTML = '';
  const seen = new Set();
  for (let i = 0; i < colorLabels.length; i++) {
    const key  = colorLabels[i];
    const name = labelNames[i];
    if (seen.has(key)) continue;
    seen.add(key);

    const item = document.createElement('div');
    item.className = 'legend-item';

    const swatch = document.createElement('div');
    swatch.className = 'legend-swatch';
    swatch.style.background = COLOR_HEX[key] || '#888';

    const text = document.createElement('span');
    text.textContent = name;

    item.appendChild(swatch);
    item.appendChild(text);
    container.appendChild(item);
  }
}


/* -----------------------------------------------------------
   Render parts table rows
-----------------------------------------------------------  */
function renderPartsTable(thead, tbody, labelNames, colorLabels, values, descriptions) {
  thead.innerHTML = '<tr>' +
    '<th>Part</th><th>Value</th><th>Length</th><th>Description</th>' +
  '</tr>';

  tbody.innerHTML = '';
  for (let i = 0; i < labelNames.length; i++) {
    const tr = document.createElement('tr');
    const colorKey = colorLabels[i];
    tr.innerHTML = `
      <td><span class="part-label part-${colorKey}">${labelNames[i]}</span></td>
      <td class="mono">${values[i] === '' ? '∅ (empty)' : escHtml(values[i])}</td>
      <td>${values[i].length}</td>
      <td style="color:#5a7080;font-size:0.83rem">${descriptions[i]}</td>
    `;
    tbody.appendChild(tr);
  }
}


/* -----------------------------------------------------------
   Render one pump result card
-----------------------------------------------------------  */
function renderPumpCard(container, i, pumpedStr, inLanguage, explanation, charColors) {
  container.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'pump-card';

  // Header
  const hdr = document.createElement('div');
  hdr.className = 'pump-card-header';
  hdr.innerHTML = `
    <span class="i-badge">i = ${i}</span>
    <span style="font-size:0.9rem">
      ${i === 0 ? 'Deflate: remove the pumped part(s)' :
        i === 1 ? 'Original string (baseline)' :
        i === 2 ? 'Inflate: double the pumped part(s)' :
                  'Triple: pump 3 times'}
    </span>
  `;

  // Body
  const body = document.createElement('div');
  body.className = 'pump-card-body';

  // String display
  const strDiv = document.createElement('div');
  strDiv.className = 'pumped-string';
  renderStringBlocks(strDiv, pumpedStr, charColors);

  // Length info
  const lenInfo = document.createElement('p');
  lenInfo.style.cssText = 'font-size:0.82rem;color:#5a7080;margin-bottom:8px';
  lenInfo.textContent = `Length: ${pumpedStr.length} characters`;

  // Verdict
  const verdict = document.createElement('span');
  verdict.className = 'verdict ' + (inLanguage ? 'in-lang' : 'out-lang');
  verdict.innerHTML = inLanguage
    ? '&#10003; In the language L'
    : '&#10007; NOT in the language L';

  // Explanation
  const exp = document.createElement('p');
  exp.className = 'pump-explanation';
  exp.textContent = explanation;

  body.appendChild(strDiv);
  body.appendChild(lenInfo);
  body.appendChild(verdict);
  body.appendChild(exp);

  card.appendChild(hdr);
  card.appendChild(body);
  container.appendChild(card);
}


/* -----------------------------------------------------------
   Render conclusion section — full logical proof steps
-----------------------------------------------------------  */
function renderConclusion(container, langName, lemmaType, proofNote,
    isNotRegular, chosenString, split, lemmaTypeKey, p,
    contradictionFound, contradictI, contradictStr) {

  const badgeClass = isNotRegular ? 'not-regular-badge' : 'not-cfl-badge';
  const badgeText  = isNotRegular ? '&#10007; Not Regular' : '&#10007; Not Context-Free';
  const langClass  = isNotRegular ? 'regular' : 'context-free';
  const splitDesc  = lemmaTypeKey === 'regular' ? 'xyz' : 'uvxyz';
  const pumpedDesc = lemmaTypeKey === 'regular'
    ? 'xy<sup>i</sup>z for all i ≥ 0'
    : 'uv<sup>i</sup>xy<sup>i</sup>z for all i ≥ 0';
  const condDesc = lemmaTypeKey === 'regular'
    ? '<strong>|y| ≥ 1</strong> and <strong>|xy| ≤ p</strong>'
    : '<strong>|vy| ≥ 1</strong> and <strong>|vxy| ≤ p</strong>';
  const pumpedPart = lemmaTypeKey === 'regular'
    ? `y = "${escHtml(split.parts.y || 'ε')}"`
    : `v = "${escHtml(split.parts.v || 'ε')}", y = "${escHtml(split.parts.y || 'ε')}"`;

  // Decomposition description
  let decompDesc = '';
  if (lemmaTypeKey === 'regular') {
    const { x, y, z } = split.parts;
    decompDesc = `s = x·y·z where x="${escHtml(x)||'∅'}", y="${escHtml(y)||'∅'}", z="${escHtml(z)||'∅'}". ` +
      `|y| = ${y.length} ≥ 1 ✓, |xy| = ${x.length + y.length} ≤ ${p} ✓.`;
  } else {
    const { u, v, x, y, z } = split.parts;
    decompDesc = `s = u·v·x·y·z where u="${escHtml(u)||'∅'}", v="${escHtml(v)||'∅'}", ` +
      `x="${escHtml(x)||'∅'}", y="${escHtml(y)||'∅'}", z="${escHtml(z)||'∅'}". ` +
      `|vy| = ${v.length + y.length} ≥ 1 ✓, |vxy| = ${v.length + x.length + y.length} ≤ ${p} ✓.`;
  }

  const contradictNote = contradictionFound
    ? `When i = ${contradictI}, pumping gives "${escHtml(contradictStr)}" which does <strong>NOT</strong> belong to L — direct contradiction!`
    : `The pumping simulation demonstrates that the lemma conditions cannot be satisfied for all i — contradiction!`;

  container.innerHTML = `
    <div class="conclusion-header">
      <span class="${badgeClass}">${badgeText}</span>
      <span style="font-size:0.9rem;color:#5a7080;font-style:italic">${escHtml(langName)}</span>
    </div>

    <div class="proof-steps">
      <ol>
        <li>
          <strong>Assumption (for contradiction):</strong>
          Suppose that the language L = ${escHtml(langName)} is ${langClass}.
        </li>
        <li>
          <strong>Pumping Lemma:</strong>
          By the ${lemmaType} Pumping Lemma, there exists a pumping length p ≥ 1 such that
          every string s ∈ L with |s| ≥ p can be decomposed as s = ${splitDesc},
          satisfying ${condDesc}, and such that ${pumpedDesc} is also in L.
        </li>
        <li>
          <strong>Choice of string:</strong>
          We choose s = <code>${escHtml(chosenString)}</code> (length ${chosenString.length}).
          This string belongs to L, and |s| = ${chosenString.length} ≥ p = ${p} ✓.
        </li>
        <li>
          <strong>Decomposition:</strong>
          ${decompDesc}
          The adversary (us) chose this split; the conditions force the pumped part(s) into a
          restricted zone: ${proofNote}
        </li>
        <li>
          <strong>Pumping produces a contradiction:</strong>
          ${contradictNote}
        </li>
        <li>
          <strong>Conclusion:</strong>
          The Pumping Lemma guarantees all pumped strings should remain in L, but we found one
          that does not. This contradicts our assumption.
          Therefore, L is <strong>${isNotRegular ? 'not a regular language' : 'not a context-free language'}</strong>. &#9632;
        </li>
      </ol>
    </div>

    <div class="qed-block">
      <strong>Q.E.D.</strong> &mdash; "${escHtml(langName)}" is
      <strong>${isNotRegular ? 'not a regular language' : 'not a context-free language'}</strong>.
      It requires ${isNotRegular
        ? 'at least a pushdown automaton (PDA) to recognize'
        : 'at least a linear-bounded automaton (LBA) to recognize'}.
    </div>
  `;
}


/* -----------------------------------------------------------
   Escape HTML special chars for safe insertion
-----------------------------------------------------------  */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


/* -----------------------------------------------------------
   Build char-color array for a pumped string
   given the original split and pump value i.

   For Regular: partsInOrder = ['x','y','z']
   For CFL:     partsInOrder = ['u','v','x','y','z']
   colorLabels: parallel array of CSS class keys
-----------------------------------------------------------  */
function buildPumpedColorMap(parts, partsInOrder, colorLabels, i) {
  const result = [];

  // Map part name → color key
  const colorForPart = {};
  for (let k = 0; k < partsInOrder.length; k++) {
    colorForPart[partsInOrder[k]] = colorLabels[k];
  }

  for (const partName of partsInOrder) {
    const val = parts[partName] || '';
    // Pumped parts: 'y' for Regular; 'v' and 'y' for CFL
    const isPumped = (partName === 'y' || partName === 'v');
    const count    = isPumped ? i : 1;
    const repeated = val.repeat(Math.max(0, count));

    let charColor;
    if (count === 0) {
      charColor = 'default'; // removed — no chars to color
    } else if (count > 1 && isPumped) {
      charColor = 'pumped';  // extra copies highlighted distinctly
    } else {
      charColor = colorForPart[partName] || 'default';
    }

    for (let c = 0; c < repeated.length; c++) {
      result.push(charColor);
    }
  }

  return result;
}


/* -----------------------------------------------------------
   Map from language key + lemma type → color labels array
   Used to produce the correct 5-color scheme for CFL
-----------------------------------------------------------  */
function getCFLColorLabels() {
  // u=purple, v=orange, x=cyan(xmid), y=pink(ycfl), z=green(zcfl)
  return ['u', 'v', 'xmid', 'ycfl', 'zcfl'];
}

function getRegularColorLabels() {
  return ['x', 'y', 'z'];
}
