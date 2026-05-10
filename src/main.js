import {
  parseSysEx, buildSysEx,
  LFO_WAVES, CURVE_NAMES, OSC_MODES,
  transposeToSemitones, semitonesToTranspose,
} from './dx7.js';
import { renderAlgorithmSVG, ALGORITHMS } from './algorithms.js';

const state = {
  patches: null,
  selectedPatch: -1,
  selectedOp: 0,
  activeTab: 'operators',
  fileName: 'DX7_Cartridge',
};

// ── Bootstrap ─────────────────────────────────────────────────────────────

globalThis.addEventListener('DOMContentLoaded', () => {
  wireFileInputs();
  wireExportBtn();
  wireTabNav();
});

function wireFileInputs() {
  for (const id of ['fileInput', 'fileInputMain']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', handleFileLoad);
  }
}

async function handleFileLoad(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const buf = await file.arrayBuffer();
    state.patches = parseSysEx(buf);
    state.fileName = file.name.replace(/\.syx$/i, '');
    state.selectedPatch = -1;
    state.selectedOp = 0;
    renderPatchList();
    document.getElementById('exportBtn').disabled = false;
    showEmptyEditor('Select a patch from the list');
  } catch (err) {
    alert(err.message);
  }
  e.target.value = '';
}

function wireExportBtn() {
  document.getElementById('exportBtn').addEventListener('click', () => {
    if (!state.patches) return;
    const bytes = buildSysEx(state.patches);
    const blob = new Blob([bytes], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: `${state.fileName}.syx` });
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 100);
  });
}

function wireTabNav() {
  document.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

// ── Patch list ────────────────────────────────────────────────────────────

function renderPatchList() {
  const list = document.getElementById('patchList');
  const count = document.getElementById('patchCount');
  count.textContent = '32';

  list.innerHTML = state.patches.map((p, i) => {
    return `<li class="patch-item${i === state.selectedPatch ? ' active' : ''}" data-patch="${i}">
      <span class="patch-num">${String(i + 1).padStart(2, '0')}</span>
      <span class="patch-name">${escHtml(p.name || '(init)')}</span>
      <span class="patch-meta">A${p.algorithm + 1}</span>
    </li>`;
  }).join('');

  list.addEventListener('click', e => {
    const li = e.target.closest('.patch-item');
    if (!li) return;
    selectPatch(+li.dataset.patch);
  });
}

function updatePatchListItem(idx) {
  const p = state.patches[idx];
  const li = document.querySelector(`.patch-item[data-patch="${idx}"]`);
  if (!li) return;
  li.querySelector('.patch-name').textContent = p.name || '(init)';
  li.querySelector('.patch-meta').textContent = `A${p.algorithm + 1}`;
}

function selectPatch(idx) {
  document.querySelectorAll('.patch-item').forEach(el => el.classList.remove('active'));
  document.querySelector(`.patch-item[data-patch="${idx}"]`)?.classList.add('active');
  state.selectedPatch = idx;
  state.selectedOp = 0;
  renderEditor();
}

// ── Editor shell ──────────────────────────────────────────────────────────

function showEmptyEditor(msg) {
  const editor = document.getElementById('patchEditor');
  editor.innerHTML = `<div class="empty-state">
    <div class="empty-state-icon">◈</div>
    <div class="empty-state-title">${msg}</div>
  </div>`;
}

function renderEditor() {
  const patch = state.patches[state.selectedPatch];
  const editor = document.getElementById('patchEditor');

  editor.innerHTML = `
    <div class="editor-content">
      <div class="patch-global" id="patchGlobal"></div>
      <div class="tab-nav">
        <button class="tab-btn${state.activeTab === 'operators' ? ' active' : ''}" data-tab="operators">Operators</button>
        <button class="tab-btn${state.activeTab === 'pitch-eg' ? ' active' : ''}" data-tab="pitch-eg">Pitch EG</button>
        <button class="tab-btn${state.activeTab === 'lfo' ? ' active' : ''}" data-tab="lfo">LFO / Global</button>
      </div>
      <div class="tab-content" id="tabContent"></div>
    </div>`;

  renderGlobalSection(patch);
  renderTabContent();

  editor.querySelector('.tab-nav').addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn[data-tab]');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  editor.addEventListener('input', handleEditorInput);
  editor.addEventListener('change', handleEditorChange);
}

function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll('.tab-btn[data-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  renderTabContent();
}

function renderTabContent() {
  const container = document.getElementById('tabContent');
  if (!container) return;
  const patch = state.patches[state.selectedPatch];
  if (state.activeTab === 'operators') renderOperatorsTab(container, patch);
  else if (state.activeTab === 'pitch-eg') renderPitchEgTab(container, patch);
  else if (state.activeTab === 'lfo') renderLfoTab(container, patch);
}

// ── Global section ────────────────────────────────────────────────────────

function renderGlobalSection(patch) {
  const el = document.getElementById('patchGlobal');
  const semitones = transposeToSemitones(patch.transpose);
  el.innerHTML = `
    <div class="global-name-row">
      <input class="patch-name-input" type="text" id="gName" maxlength="10"
             value="${escHtml(patch.name)}" data-field="name">
    </div>
    <div class="global-params">
      <div class="param-group algo-param-group">
        <div class="param-label">Algorithm</div>
        <div class="algo-control">
          <div class="algo-stepper">
            <button class="algo-btn" id="algoPrev">◀</button>
            <span class="algo-num" id="algoNum">${patch.algorithm + 1}</span>
            <button class="algo-btn" id="algoNext">▶</button>
          </div>
          <div id="algoSvgWrapper" class="algo-svg-wrapper">
            ${renderAlgorithmSVG(patch.algorithm)}
          </div>
        </div>
        <input type="hidden" id="algoHidden" value="${patch.algorithm + 1}" data-field="algorithm" data-offset="1">
      </div>
      <div class="param-group">
        <div class="param-label">Feedback</div>
        <input type="number" min="0" max="7" value="${patch.feedback}" data-field="feedback">
      </div>
      <div class="param-group">
        <div class="param-label">Transpose</div>
        <input type="number" min="-24" max="24" value="${semitones}" data-field="transpose" data-transpose="1" style="width:62px">
      </div>
      <div class="param-group">
        <div class="param-label">Osc Key Sync</div>
        <label class="toggle">
          <input type="checkbox" ${patch.oscKeySync ? 'checked' : ''} data-field="oscKeySync" data-bool="1">
          <div class="toggle-track"></div>
        </label>
      </div>
    </div>`;

  // Wire stepper buttons
  const prevBtn = document.getElementById('algoPrev');
  const nextBtn = document.getElementById('algoNext');
  const numEl   = document.getElementById('algoNum');
  const hiddenEl = document.getElementById('algoHidden');

  function setAlgo(alg1) {
    const alg = Math.max(1, Math.min(32, alg1));
    numEl.textContent = alg;
    hiddenEl.value = alg;
    document.getElementById('algoSvgWrapper').innerHTML = renderAlgorithmSVG(alg - 1);
    // Dispatch a change event so the main handler updates state
    hiddenEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  prevBtn.addEventListener('click', () => {
    const cur = Number.parseInt(numEl.textContent, 10);
    setAlgo(cur - 1);
  });
  nextBtn.addEventListener('click', () => {
    const cur = Number.parseInt(numEl.textContent, 10);
    setAlgo(cur + 1);
  });
}

// ── Operators tab ─────────────────────────────────────────────────────────

function renderOperatorsTab(container, patch) {
  const carriers = ALGORITHMS[patch.algorithm]?.carriers ?? [];
  container.innerHTML = `<div class="op-grid">
    ${patch.operators.map((op, i) => renderOpCard(op, i, carriers.includes(i + 1))).join('')}
  </div>`;
}

function renderOpCard(op, o, isCarrier) {
  return `<div class="op-card">
    <div class="op-card-header">
      <span class="op-card-title">OP${o + 1}</span>
      ${isCarrier ? '<span class="op-carrier-badge">CARRIER</span>' : '<span class="op-mod-badge">MOD</span>'}
    </div>
    <div class="op-card-body">
      <div class="envelope-svg-wrapper">
        ${renderEnvelopeSVG(op.egRates, op.egLevels, `opEnv-${o}`)}
      </div>
      <div class="eg-compact-grid">
        <span class="eg-row-label">Rate</span>
        ${op.egRates.map((v,i) => `<input type="number" min="0" max="99" value="${v}" data-field="egRates" data-op="${o}" data-index="${i}">`).join('')}
        <span class="eg-row-label">Level</span>
        ${op.egLevels.map((v,i) => `<input type="number" min="0" max="99" value="${v}" data-field="egLevels" data-op="${o}" data-index="${i}">`).join('')}
      </div>
      <div class="op-level-row">
        <span class="param-label">Out Level</span>
        <div class="level-row">
          <input type="range" min="0" max="99" value="${op.outputLevel}" data-field="outputLevel" data-op="${o}">
          <span class="level-value" id="opVal-${o}">${op.outputLevel}</span>
        </div>
      </div>
      <div class="op-params-grid">
        <div class="field-row">
          <span class="param-label">Mode</span>
          <select data-field="oscMode" data-op="${o}">
            ${OSC_MODES.map((m,i) => `<option value="${i}"${op.oscMode===i?' selected':''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="field-row">
          <span class="param-label">Coarse</span>
          <input type="number" min="0" max="31" value="${op.freqCoarse}" data-field="freqCoarse" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">Fine</span>
          <input type="number" min="0" max="99" value="${op.freqFine}" data-field="freqFine" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">Detune</span>
          <input type="number" min="0" max="14" value="${op.detune}" data-field="detune" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">Break Pt</span>
          <input type="number" min="0" max="99" value="${op.kbdBreakPoint}" data-field="kbdBreakPoint" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">Rate Scl</span>
          <input type="number" min="0" max="7" value="${op.rateScaling}" data-field="rateScaling" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">L Depth</span>
          <input type="number" min="0" max="99" value="${op.kbdLeftDepth}" data-field="kbdLeftDepth" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">R Depth</span>
          <input type="number" min="0" max="99" value="${op.kbdRightDepth}" data-field="kbdRightDepth" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">L Curve</span>
          <select data-field="leftCurve" data-op="${o}">
            ${CURVE_NAMES.map((c,i) => `<option value="${i}"${op.leftCurve===i?' selected':''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="field-row">
          <span class="param-label">R Curve</span>
          <select data-field="rightCurve" data-op="${o}">
            ${CURVE_NAMES.map((c,i) => `<option value="${i}"${op.rightCurve===i?' selected':''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="field-row">
          <span class="param-label">AMS</span>
          <input type="number" min="0" max="3" value="${op.ampModSens}" data-field="ampModSens" data-op="${o}">
        </div>
        <div class="field-row">
          <span class="param-label">KVS</span>
          <input type="number" min="0" max="7" value="${op.keyVelSens}" data-field="keyVelSens" data-op="${o}">
        </div>
      </div>
    </div>
  </div>`;
}

// ── Pitch EG tab ──────────────────────────────────────────────────────────

function renderPitchEgTab(container, patch) {
  container.innerHTML = `<div class="pitch-eg-content">
    ${section('Pitch Envelope Generator', `
      <div class="envelope-container">
        <div class="envelope-svg-wrapper">
          ${renderEnvelopeSVG(patch.pitchEgRates, patch.pitchEgLevels, 'pitchEnv')}
        </div>
        <div class="eg-grid">
          <span></span>
          <span class="eg-stage-label">S1</span>
          <span class="eg-stage-label">S2</span>
          <span class="eg-stage-label">S3</span>
          <span class="eg-stage-label">S4</span>
          <span class="eg-row-label">Rate</span>
          ${patch.pitchEgRates.map((v,i) => `<input type="number" min="0" max="99" value="${v}" data-field="pitchEgRates" data-index="${i}">`).join('')}
          <span class="eg-row-label">Level</span>
          ${patch.pitchEgLevels.map((v,i) => `<input type="number" min="0" max="99" value="${v}" data-field="pitchEgLevels" data-index="${i}">`).join('')}
        </div>
      </div>
    `)}
  </div>`;
}

// ── LFO tab ───────────────────────────────────────────────────────────────

function renderLfoTab(container, patch) {
  const sliders = [
    { label: 'Speed', field: 'lfoSpeed', max: 99, val: patch.lfoSpeed },
    { label: 'Delay', field: 'lfoDelay', max: 99, val: patch.lfoDelay },
    { label: 'Pitch Mod Depth', field: 'lfoPMD', max: 99, val: patch.lfoPMD },
    { label: 'Amp Mod Depth', field: 'lfoAMD', max: 99, val: patch.lfoAMD },
  ];

  container.innerHTML = `<div class="pitch-eg-content">
    ${section('LFO', `
      <div class="lfo-grid">
        ${sliders.map(s => `
          <span class="lfo-label">${s.label}</span>
          <input type="range" min="0" max="${s.max}" value="${s.val}" data-field="${s.field}" id="lfo-${s.field}">
          <span class="level-value" id="lfo-${s.field}-val">${s.val}</span>
        `).join('')}

        <span class="lfo-label">Wave</span>
        <select data-field="lfoWave" style="grid-column:span 2">
          ${LFO_WAVES.map((w,i) => `<option value="${i}"${patch.lfoWave===i?' selected':''}>${w}</option>`).join('')}
        </select>

        <span class="lfo-label">Pitch Mod Sens</span>
        <input type="number" min="0" max="7" value="${patch.pitchModSens}" data-field="pitchModSens" style="width:56px">
        <span></span>

        <span class="lfo-label">LFO Key Sync</span>
        <label class="toggle" style="margin:auto 0">
          <input type="checkbox" ${patch.lfoKeySync ? 'checked' : ''} data-field="lfoKeySync" data-bool="1">
          <div class="toggle-track"></div>
        </label>
        <span></span>
      </div>
    `)}
  </div>`;
}

// ── Event handling ────────────────────────────────────────────────────────

function handleEditorInput(e) {
  const el = e.target;
  if (el.type !== 'range') return;
  const field = el.dataset.field;
  if (!field) return;

  const valEl = el.dataset.op === undefined
    ? document.getElementById(`lfo-${field}-val`)
    : document.getElementById(`opVal-${el.dataset.op}`);
  if (valEl) valEl.textContent = el.value;
}

function handleEditorChange(e) {
  const el = e.target;
  const field = el.dataset.field;
  if (!field || state.selectedPatch < 0) return;

  const patch = state.patches[state.selectedPatch];
  const opIdx = el.dataset.op === undefined ? null : +el.dataset.op;
  const arrIdx = el.dataset.index === undefined ? null : +el.dataset.index;
  const isBool = el.dataset.bool === '1';
  const offset = el.dataset.offset ? +el.dataset.offset : 0;
  const isTranspose = el.dataset.transpose === '1';

  let value;
  if (isBool) {
    value = el.checked ? 1 : 0;
  } else if (el.tagName === 'SELECT') {
    value = +el.value;
  } else {
    value = Number.parseInt(el.value, 10);
    if (Number.isNaN(value)) return;
    value -= offset;
    if (isTranspose) value = semitonesToTranspose(value);
  }

  if (opIdx === null) {
    if (arrIdx === null) {patch[field] = value;}
    else {patch[field][arrIdx] = value;}
  } else {
    const op = patch.operators[opIdx];
    if (arrIdx === null) {op[field] = value;}
    else {op[field][arrIdx] = value;}
  }

  // Refresh envelope if EG values changed
  if (field === 'egRates' || field === 'egLevels') {
    const op = patch.operators[opIdx];
    refreshEnvelopeSVG(`opEnv-${opIdx}`, op.egRates, op.egLevels);
  }
  if (field === 'pitchEgRates' || field === 'pitchEgLevels') {
    refreshEnvelopeSVG('pitchEnv', patch.pitchEgRates, patch.pitchEgLevels);
  }

  if (field === 'name' || field === 'algorithm') {
    updatePatchListItem(state.selectedPatch);
  }
  if (field === 'algorithm') {
    refreshCarrierBadges(patch.algorithm);
  }
}

// ── Envelope SVG ──────────────────────────────────────────────────────────

function renderEnvelopeSVG(rates, levels, id) {
  const points = buildEnvelopePoints(rates, levels, 400, 72);
  const [, , , sus] = points;
  const relStart = sus[0] + 24;

  const pathAttack = `M${points[0][0]},${points[0][1]} L${points[1][0]},${points[1][1]}`;
  const pathDecay = `L${points[2][0]},${points[2][1]} L${points[3][0]},${points[3][1]}`;
  const pathRelease = `M${relStart},${points[3][1]} L${points[4][0]},${points[4][1]}`;
  const dots = points.slice(1).map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--accent)"/>`).join('');

  return `<svg id="${id}" viewBox="0 0 400 72" width="400" height="72" class="envelope-svg" preserveAspectRatio="none">
    <line x1="${relStart - 1}" y1="4" x2="${relStart - 1}" y2="68" stroke="var(--border)" stroke-width="1" stroke-dasharray="3,3"/>
    <path d="${pathAttack} ${pathDecay}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>
    <path d="${pathRelease}" fill="none" stroke="var(--accent-mid)" stroke-width="2" stroke-dasharray="5,3"/>
    ${dots}
  </svg>`;
}

function refreshEnvelopeSVG(id, rates, levels) {
  const el = document.getElementById(id);
  if (!el) return;
  const points = buildEnvelopePoints(rates, levels, 400, 72);
  const [, , , sus] = points;
  const relStart = sus[0] + 24;

  el.querySelector('line').setAttribute('x1', relStart - 1);
  el.querySelector('line').setAttribute('x2', relStart - 1);

  const paths = el.querySelectorAll('path');
  const pathAttack = `M${points[0][0]},${points[0][1]} L${points[1][0]},${points[1][1]}`;
  const pathDecay = `L${points[2][0]},${points[2][1]} L${points[3][0]},${points[3][1]}`;
  const pathRelease = `M${relStart},${points[3][1]} L${points[4][0]},${points[4][1]}`;
  paths[0].setAttribute('d', `${pathAttack} ${pathDecay}`);
  paths[1].setAttribute('d', pathRelease);

  const circles = el.querySelectorAll('circle');
  points.slice(1).forEach(([x,y], i) => {
    circles[i].setAttribute('cx', x);
    circles[i].setAttribute('cy', y);
  });
}

function buildEnvelopePoints(rates, levels, w, h) {
  const pad = 8;
  const ew = w - pad * 2;
  const eh = h - pad * 2;
  const ly = l => pad + (1 - l / 99) * eh;

  // Time widths: rate 99=very fast (narrow), rate 0=slow (wide)
  const t = rates.map(r => 0.04 + (1 - r / 99) * 0.96);
  // Three held stages + sustain gap + release
  const heldTotal = t[0] + t[1] + t[2];
  const relTotal = t[3];
  const gapRatio = 0.12;
  const held = (1 - gapRatio) * 0.7;
  const rel = (1 - gapRatio) * 0.3;
  const scaleH = ew * held / heldTotal;
  const scaleR = ew * rel / relTotal;

  const x0 = pad, y0 = ly(0);
  const x1 = x0 + t[0] * scaleH, y1 = ly(levels[0]);
  const x2 = x1 + t[1] * scaleH, y2 = ly(levels[1]);
  const x3 = x2 + t[2] * scaleH, y3 = ly(levels[2]);
  const x4 = x3 + gapRatio * ew + t[3] * scaleR, y4 = ly(levels[3]);

  return [[x0,y0],[x1,y1],[x2,y2],[x3,y3],[x4,y4]];
}

function refreshCarrierBadges(algIdx) {
  const carriers = ALGORITHMS[algIdx]?.carriers ?? [];
  document.querySelectorAll('.op-card').forEach((card, i) => {
    const opNum = i + 1;
    const isCarrier = carriers.includes(opNum);
    const badge = card.querySelector('.op-carrier-badge, .op-mod-badge');
    if (badge) {
      badge.className = isCarrier ? 'op-carrier-badge' : 'op-mod-badge';
      badge.textContent = isCarrier ? 'CARRIER' : 'MOD';
    }
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────

function section(title, body) {
  return `<div class="section">
    <div class="section-title">${title}</div>
    <div class="section-body">${body}</div>
  </div>`;
}

function escHtml(s) {
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
