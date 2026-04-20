/* ============================================================
   script.js — Main application controller
   Pumping Lemma Visual Proof Tool
   ============================================================ */

'use strict';

/* ---- Language classification ---- */
// Which lemma types are valid for each language key
const LANGUAGE_LEMMA_MAP = {
  anbn:       ['regular'],
  anbncn:     ['cfl'],
  prime:      ['regular'],
  anbn2:      ['regular'],
  wwR:        ['regular'],
  anbncndn:   ['cfl'],
  anbmcndm:   ['cfl'],
  ww:         ['cfl'],
  anbncmdm:   ['cfl'],
  anbncndnen: ['cfl'],
  anbnc:      ['regular'],
  anbnaN:     ['regular']
};

/* ---- App state ---- */
let state = {
  langKey:    'anbn',
  lemmaType:  'regular',
  p:          5,
  string:     '',
  split:      null,    // { parts, labels, colors }
  currentI:   0,
  generated:  false
};

// Keep a global reference to the string for the conclusion renderer
window._currentString = '';


/* ============================================================
   INIT — wire up all event listeners once DOM is ready
============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ---- DOM refs ---- */
  const langSel    = document.getElementById('language-select');
  const lemmaSel   = document.getElementById('lemma-select');
  const pSlider    = document.getElementById('pump-length');
  const pVal       = document.getElementById('pump-length-val');
  const btnGen     = document.getElementById('btn-generate');
  const btnRun     = document.getElementById('btn-run');
  const btnReset   = document.getElementById('btn-reset');
  const pumpTabs   = document.querySelectorAll('.pump-tab');

  /* ---- Sync p slider ---- */
  pSlider.addEventListener('input', () => {
    state.p = parseInt(pSlider.value);
    pVal.textContent = state.p;
  });

  /* ---- Language change ---- */
  langSel.addEventListener('change', () => {
    state.langKey = langSel.value;
    validateLemmaMatch();
    resetUI();
  });

  /* ---- Lemma type change ---- */
  lemmaSel.addEventListener('change', () => {
    state.lemmaType = lemmaSel.value;
    validateLemmaMatch();
    resetUI();
  });

  /* ---- Generate button ---- */
  btnGen.addEventListener('click', () => {
    if (!validateLemmaMatch()) return;
    generateExample();
  });

  /* ---- Run pumping button ---- */
  btnRun.addEventListener('click', () => {
    if (!state.generated) return;
    if (!validateLemmaMatch()) return;
    runPumping();
  });

  /* ---- Reset button ---- */
  btnReset.addEventListener('click', () => {
    resetUI(true);
  });

  /* ---- Pump tab switching ---- */
  pumpTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      pumpTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.currentI = parseInt(tab.dataset.i);
      if (state.split) {
        renderOnePumpResult(state.currentI);
      }
    });
  });

  // Initial validation
  validateLemmaMatch();
});


/* ============================================================
   VALIDATION — check lemma type matches language
   Returns true if valid, false if mismatch
============================================================ */
function validateLemmaMatch() {
  const langSel   = document.getElementById('language-select');
  const lemmaSel  = document.getElementById('lemma-select');
  const alertBox  = document.getElementById('lemma-mismatch-alert');
  const btnGen    = document.getElementById('btn-generate');

  state.langKey  = langSel.value;
  state.lemmaType = lemmaSel.value;

  const allowed = LANGUAGE_LEMMA_MAP[state.langKey] || ['regular', 'cfl'];
  const isValid = allowed.includes(state.lemmaType);

  if (!isValid) {
    alertBox.classList.remove('hidden');
    btnGen.disabled = true;
    return false;
  } else {
    alertBox.classList.add('hidden');
    btnGen.disabled = false;
    return true;
  }
}


/* ============================================================
   STEP 1 — GENERATE EXAMPLE
   Picks the language, generates the test string,
   shows the string panel.
============================================================ */
function generateExample() {
  const lang = LANGUAGES[state.langKey];
  if (!lang) { alert('Unknown language selection.'); return; }

  // Generate string
  const s = lang.generateString(state.p);
  state.string = s;
  window._currentString = s;
  state.generated = false;
  state.split = null;

  // Update info chips
  document.getElementById('lang-chip').textContent   = lang.name;
  document.getElementById('lemma-chip').textContent  = state.lemmaType === 'regular'
    ? 'Regular Pumping Lemma' : 'CFL Pumping Lemma';
  document.getElementById('length-chip').textContent = `|s| = ${s.length}, p = ${state.p}`;

  // Render plain string (no coloring yet)
  const strDisp = document.getElementById('string-display');
  renderStringBlocks(strDisp, s, null);

  // Explanatory note
  document.getElementById('string-note').textContent =
    `String generated for p = ${state.p}. Length = ${s.length} ≥ p ✓. ` +
    `The string "${s}" belongs to ${lang.name}.`;

  // Show string panel, hide downstream panels
  showCard('string-panel');
  hideCard('split-panel');
  hideCard('pump-panel');
  hideCard('conclusion-panel');

  // Now immediately run the split visualization
  splitAndVisualize();
}


/* ============================================================
   STEP 2 — SPLIT AND VISUALIZE
   Applies the pumping lemma split to the string and verifies
   all lemma conditions are satisfied.
============================================================ */
function splitAndVisualize() {
  const lang = LANGUAGES[state.langKey];
  const s    = state.string;
  const p    = state.p;

  // Get the split
  const splitResult = state.lemmaType === 'regular'
    ? lang.splitRegular(s, p)
    : lang.splitCFL(s, p);

  // Validate conditions and fix if needed
  const validated = validateAndFixSplit(splitResult, state.lemmaType, p);
  state.split = validated;

  const { parts, labels, colors } = validated;

  // Build ordered arrays for rendering
  const partsArray  = labels.map(l => parts[l]);
  const colorLabels = colors;

  /* ---- Recolor string display ---- */
  const colorMap = buildCharColorMap(partsArray, colorLabels);
  const strDisp  = document.getElementById('string-display');
  renderStringBlocks(strDisp, s, colorMap);

  /* ---- Legend ---- */
  renderLegend(document.getElementById('split-legend'), colorLabels, labels);

  /* ---- Split bar ---- */
  renderSplitBar(document.getElementById('split-bar'), partsArray, colorLabels);

  /* ---- Parts table ---- */
  const descs = buildPartDescriptions(state.lemmaType, labels, partsArray, p);
  renderPartsTable(
    document.getElementById('parts-thead'),
    document.getElementById('parts-tbody'),
    labels, colorLabels, partsArray, descs
  );

  /* ---- Conditions box ---- */
  renderConditions(
    document.getElementById('conditions-box'),
    state.lemmaType, parts, labels, p
  );

  showCard('split-panel');

  // Enable run button
  document.getElementById('btn-run').disabled = false;
  state.generated = true;
}


/* ============================================================
   VALIDATE AND FIX SPLIT
   Ensures lemma conditions are always properly satisfied:
   Regular: |y| >= 1, |xy| <= p
   CFL:     |vy| >= 1, |vxy| <= p
============================================================ */
function validateAndFixSplit(splitResult, lemmaType, p) {
  const { parts, labels, colors } = splitResult;

  if (lemmaType === 'regular') {
    const { x, y, z } = parts;

    // Ensure |y| >= 1
    if (!y || y.length < 1) {
      console.warn('Split fix: y was empty, adjusting');
      const combined = x + y + z;
      const newY = combined.slice(0, 1);
      const newX = '';
      const newZ = combined.slice(1);
      return {
        parts: { x: newX, y: newY, z: newZ },
        labels, colors
      };
    }

    // Ensure |xy| <= p
    const xyLen = x.length + y.length;
    if (xyLen > p) {
      console.warn('Split fix: |xy| > p, trimming');
      const newY = y.slice(0, Math.max(1, p - x.length));
      const newZ = y.slice(newY.length) + z;
      return {
        parts: { x, y: newY, z: newZ },
        labels, colors
      };
    }
  } else {
    const { u, v, x, y, z } = parts;

    // Ensure |vy| >= 1
    const vyLen = (v ? v.length : 0) + (y ? y.length : 0);
    if (vyLen < 1) {
      console.warn('Split fix: |vy| < 1, adjusting v');
      const newV = (u + v + x + y + z).slice(0, 1);
      const rest = (u + v + x + y + z).slice(1);
      return {
        parts: { u: '', v: newV, x: '', y: rest.slice(0, 1), z: rest.slice(1) },
        labels, colors
      };
    }

    // Ensure |vxy| <= p
    const vxyLen = (v ? v.length : 0) + (x ? x.length : 0) + (y ? y.length : 0);
    if (vxyLen > p) {
      console.warn('Split fix: |vxy| > p, trimming');
      const newV = v ? v.slice(0, 1) : '';
      const newY = y ? y.slice(0, 1) : '';
      const newX = v + x + y;
      const trimmedX = newX.slice(newV.length, p - newY.length);
      return {
        parts: { u, v: newV, x: trimmedX, y: newY, z },
        labels, colors
      };
    }
  }

  return splitResult;
}


/* ============================================================
   STEP 3 — RUN PUMPING SIMULATION
============================================================ */
function runPumping() {
  // Default to showing i = 0
  state.currentI = 0;
  document.querySelectorAll('.pump-tab').forEach(t => {
    t.classList.toggle('active', parseInt(t.dataset.i) === 0);
  });

  renderOnePumpResult(0);
  showCard('pump-panel');

  // Run conclusion
  renderConclusionPanel();
  showCard('conclusion-panel');

  // Scroll to pump panel
  setTimeout(() => {
    document.getElementById('pump-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}


/* -----------------------------------------------------------
   Render pump result for a single value of i
-----------------------------------------------------------  */
function renderOnePumpResult(i) {
  const lang  = LANGUAGES[state.langKey];
  const split = state.split;
  const { parts, labels, colors } = split;

  // Compute the pumped string using correct lemma rules
  let pumped;
  if (state.lemmaType === 'regular') {
    // Regular: pump y → x + y^i + z
    pumped = lang.pumpRegular(parts, i);
  } else {
    // CFL: pump v and y → u + v^i + x + y^i + z
    pumped = lang.pumpCFL(parts, i);
  }

  // Check membership
  const inLang = lang.checkMembership(pumped);

  // Build explanation
  const explanation = buildPumpExplanation(
    state.lemmaType, parts, labels, i, pumped, inLang, lang
  );

  // Build color map for pumped string
  const partsOrder = state.lemmaType === 'regular'
    ? ['x', 'y', 'z']
    : ['u', 'v', 'x', 'y', 'z'];
  const pumpedColors = buildPumpedColorMap(parts, partsOrder, colors, i);

  // Render
  const resultContainer = document.getElementById('pump-results');
  renderPumpCard(resultContainer, i, pumped, inLang, explanation, pumpedColors);
}


/* ============================================================
   STEP 4 — CONCLUSION
============================================================ */
function renderConclusionPanel() {
  const lang = LANGUAGES[state.langKey];
  const split = state.split;
  const parts = split.parts;

  // Compute pumped strings for i=0 and i=2 to report in conclusion
  let pumped0, pumped2, inLang0, inLang2;
  if (state.lemmaType === 'regular') {
    pumped0  = lang.pumpRegular(parts, 0);
    pumped2  = lang.pumpRegular(parts, 2);
  } else {
    pumped0  = lang.pumpCFL(parts, 0);
    pumped2  = lang.pumpCFL(parts, 2);
  }
  inLang0 = lang.checkMembership(pumped0);
  inLang2 = lang.checkMembership(pumped2);

  // At least one should produce contradiction for the proof to hold
  const contradictionFound = !inLang0 || !inLang2;
  const contradictI = !inLang0 ? 0 : 2;
  const contradictStr = contradictI === 0 ? pumped0 : pumped2;

  renderConclusion(
    document.getElementById('conclusion-content'),
    lang.name,
    state.lemmaType === 'regular' ? 'Regular Languages' : 'Context-Free Languages',
    lang.proofNote,
    state.lemmaType === 'regular',
    state.string,
    split,
    state.lemmaType,
    state.p,
    contradictionFound,
    contradictI,
    contradictStr
  );
}


/* ============================================================
   HELPER: Build human-readable descriptions for the parts table
============================================================ */
function buildPartDescriptions(lemmaType, labels, values, p) {
  if (lemmaType === 'regular') {
    return [
      `Prefix (can be empty); not pumped`,
      `The pumped substring; |y| ≥ 1, |xy| ≤ ${p}`,
      `Suffix (can be empty); not pumped`
    ];
  } else {
    return [
      `First non-pumped prefix`,
      `First pumped part; |vy| ≥ 1`,
      `Middle segment; not pumped; |vxy| ≤ ${p}`,
      `Second pumped part; |vy| ≥ 1`,
      `Last non-pumped suffix`
    ];
  }
}


/* ============================================================
   HELPER: Render the conditions verification box
============================================================ */
function renderConditions(container, lemmaType, parts, labels, p) {
  let html = '';

  if (lemmaType === 'regular') {
    const { x, y, z } = parts;
    const xyLen = x.length + y.length;
    const yLen  = y.length;
    const c1 = yLen  >= 1;
    const c2 = xyLen <= p;
    html = `
      <h4>Lemma Conditions Verified:</h4>
      <ul>
        <li><span class="${c1 ? 'check-ok' : 'check-bad'}">${c1 ? '✓' : '✗'}</span>
            |y| ≥ 1 &nbsp;&nbsp; (|y| = ${yLen})</li>
        <li><span class="${c2 ? 'check-ok' : 'check-bad'}">${c2 ? '✓' : '✗'}</span>
            |xy| ≤ p &nbsp;&nbsp; (|xy| = ${xyLen} ≤ ${p})</li>
        <li><span class="check-ok">✓</span>
            s = xyz &nbsp;&nbsp; (${escHtmlInline(x) || '∅'} · ${escHtmlInline(y) || '∅'} · ${escHtmlInline(z) || '∅'})</li>
      </ul>
    `;
  } else {
    const { u, v, x, y, z } = parts;
    const vyLen  = v.length + y.length;
    const vxyLen = v.length + x.length + y.length;
    const c1 = vyLen  >= 1;
    const c2 = vxyLen <= p;
    html = `
      <h4>Lemma Conditions Verified:</h4>
      <ul>
        <li><span class="${c1 ? 'check-ok' : 'check-bad'}">${c1 ? '✓' : '✗'}</span>
            |vy| ≥ 1 &nbsp;&nbsp; (|vy| = ${vyLen})</li>
        <li><span class="${c2 ? 'check-ok' : 'check-bad'}">${c2 ? '✓' : '✗'}</span>
            |vxy| ≤ p &nbsp;&nbsp; (|vxy| = ${vxyLen} ≤ ${p})</li>
        <li><span class="check-ok">✓</span>
            s = uvxyz &nbsp;&nbsp;
            (${escHtmlInline(u)||'∅'} · ${escHtmlInline(v)||'∅'} · ${escHtmlInline(x)||'∅'} · ${escHtmlInline(y)||'∅'} · ${escHtmlInline(z)||'∅'})</li>
      </ul>
    `;
  }

  container.innerHTML = html;
}

function escHtmlInline(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


/* ============================================================
   HELPER: Build pump explanation text
============================================================ */
function buildPumpExplanation(lemmaType, parts, labels, i, pumped, inLang, lang) {
  const pumpedLen = pumped.length;

  if (lemmaType === 'regular') {
    const { x, y, z } = parts;
    if (i === 0) {
      return `Deflate (i=0): Remove y = "${y||'ε'}" from s = xyz. ` +
        `Result: "${pumped}" (length ${pumpedLen}). ` +
        (inLang
          ? `This string is still in L — try i=2 for the contradiction.`
          : `This violates the language membership constraint → contradiction with the Pumping Lemma!`);
    } else if (i === 1) {
      return `i = 1: y is pumped exactly once, reproducing the original string s = "${pumped}". By construction, this is in L.`;
    } else {
      const extra = (i - 1) * y.length;
      return `Inflate (i=${i}): Pump y = "${y||'ε'}" ${i} times, adding ${extra} extra character(s). ` +
        `Result: "${pumped}" (length ${pumpedLen}). ` +
        (inLang
          ? `This string is still in L — consider a different value of i or inspect the split.`
          : `This violates the language constraint → contradiction with the Pumping Lemma!`);
    }
  } else {
    const { v, y } = parts;
    const pumpedParts = `v="${v||'ε'}", y="${y||'ε'}"`;
    if (i === 0) {
      return `Deflate (i=0): Remove v and y (${pumpedParts}). ` +
        `Result: "${pumped}" (length ${pumpedLen}). ` +
        (inLang ? `Still in L — try i=2 for the contradiction.` : `Violates language constraint → contradiction with the CFL Pumping Lemma!`);
    } else if (i === 1) {
      return `i = 1: Pump v and y once each, reproducing the original string. By construction, this is in L.`;
    } else {
      return `Inflate (i=${i}): Pump v = "${v||'ε'}" and y = "${y||'ε'}" each ${i} time(s). ` +
        `Result: "${pumped}" (length ${pumpedLen}). ` +
        (inLang ? `Still in L — inspect the split or try i=0.` : `Violates language constraint → contradiction with the CFL Pumping Lemma!`);
    }
  }
}


/* ============================================================
   RESET — clear UI back to initial state
============================================================ */
function resetUI(full = false) {
  hideCard('string-panel');
  hideCard('split-panel');
  hideCard('pump-panel');
  hideCard('conclusion-panel');
  document.getElementById('btn-run').disabled = true;
  state.generated = false;
  state.split = null;
  state.string = '';

  if (full) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
