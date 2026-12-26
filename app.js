'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-mei-das.language';
const stateKey = 'br-mei-das.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  activity: 'services',
  openingMonth: 0,
  ytdRevenue: 52000,
  taxYear: '2026'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatBrl(amount, decimals = 0) {
  const locale = currentLang() === 'pt' ? 'pt-BR' : 'en-US';
  return 'R$ ' + Number(amount).toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'br-mei-das', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderGauge(result) {
  const svg = el('limitSvg');
  if (!svg) return;
  const W = 640;
  const H = 86;
  const padL = 20;
  const padR = 20;
  const barW = W - padL - padR;
  const barY = 34;
  const barH = 18;

  // Scale runs from 0 to 130% of proportionalCap so both 100% cap and 120% trigger are visible.
  const maxVal = result.proportionalCap * 1.3;
  const xOf = val => padL + Math.min(1, Math.max(0, val / maxVal)) * barW;

  const xCap = xOf(result.proportionalCap);
  const xTrigger = xOf(result.retroactiveTrigger);
  const xYtd = xOf(result.config.ytdRevenue);

  const nodes = [];

  // Background track
  nodes.push(svgEl('rect', {
    x: padL, y: barY, width: barW, height: barH, rx: 6,
    fill: '#ebe8dd'
  }));

  // 100%..120% tolerance band
  nodes.push(svgEl('rect', {
    x: xCap, y: barY, width: Math.max(1, xTrigger - xCap), height: barH,
    fill: '#9a5b13', 'fill-opacity': 0.16
  }));

  // >120% retroactive zone
  nodes.push(svgEl('rect', {
    x: xTrigger, y: barY, width: Math.max(1, padL + barW - xTrigger), height: barH, rx: 4,
    fill: '#a63429', 'fill-opacity': 0.18
  }));

  // Active YTD fill bar
  const fillColor = result.status === 'retroactive' ? '#a63429'
    : (result.status === 'excess20' || result.status === 'near') ? '#9a5b13'
    : '#2f5746';
  nodes.push(svgEl('rect', {
    x: padL, y: barY, width: Math.max(4, xYtd - padL), height: barH, rx: 6,
    fill: fillColor
  }));

  // 100% Cap marker line & label
  nodes.push(svgEl('line', {
    x1: xCap, y1: barY - 8, x2: xCap, y2: barY + barH + 8,
    stroke: '#252f28', 'stroke-width': 2
  }));
  nodes.push(svgEl('text', {
    x: xCap, y: 19, 'text-anchor': 'middle', fill: '#252f28', 'font-size': 11, 'font-weight': 700
  }, '100% (' + formatBrl(result.proportionalCap, 0) + ')'));

  // 120% Trigger marker line & label
  nodes.push(svgEl('line', {
    x1: xTrigger, y1: barY - 4, x2: xTrigger, y2: barY + barH + 14,
    stroke: '#a63429', 'stroke-width': 2, 'stroke-dasharray': '3 2'
  }));
  nodes.push(svgEl('text', {
    x: Math.min(W - padR, xTrigger), y: 74, 'text-anchor': 'end', fill: '#a63429', 'font-size': 11, 'font-weight': 700
  }, '+20% (' + formatBrl(result.retroactiveTrigger, 0) + ')'));

  // Bottom left 0 label
  nodes.push(svgEl('text', {
    x: padL, y: 74, 'text-anchor': 'start', fill: '#5b665e', 'font-size': 11
  }, 'R$ 0'));

  // YTD marker dot
  nodes.push(svgEl('circle', {
    cx: xYtd, cy: barY + barH / 2, r: 6,
    fill: '#fffef9', stroke: fillColor, 'stroke-width': 2.5
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = computeMeiStatus(state);
  state = result.config;

  const pill = el('statusPill');
  const statusLabels = {
    safe: t.statusSafe,
    near: t.statusNear,
    excess20: t.statusExcess20,
    retroactive: t.statusRetroactive
  };
  pill.dataset.status = result.status;
  pill.textContent = statusLabels[result.status];

  const heroLabel = el('heroLabel');
  const headroomEl = el('headroomValue');
  const subEl = el('limitSub');
  if (result.headroom >= 0) {
    heroLabel.textContent = t.heroLabelSafe;
    headroomEl.textContent = formatBrl(result.headroom, 0);
  } else {
    heroLabel.textContent = t.heroLabelOver;
    headroomEl.textContent = '+' + formatBrl(result.excessAmount, 0);
  }

  if (result.status === 'retroactive') {
    subEl.textContent = t.subRetroactive.replace('{pct}', result.excessPct.toFixed(1));
  } else if (result.status === 'excess20') {
    subEl.textContent = t.subExcess20
      .replace('{pct}', result.excessPct.toFixed(1))
      .replace('{buffer}', formatBrl(Math.max(0, result.bufferTo20), 0));
  } else {
    subEl.textContent = t.subSafe
      .replace('{trigger}', formatBrl(result.retroactiveTrigger, 0))
      .replace('{buffer}', formatBrl(Math.max(0, result.bufferTo20), 0));
  }

  el('capFootLabel').textContent = t.capFootLabel.replace('{m}', String(result.activeMonths));
  el('capVal').textContent = formatBrl(result.proportionalCap, 0);
  el('triggerVal').textContent = formatBrl(result.retroactiveTrigger, 0);
  el('dasFootLabel').textContent = t.dasFootLabel.replace('{y}', result.das.year);
  el('dasVal').textContent = formatBrl(result.das.total, 2);

  // Segmented active states
  for (const btn of document.querySelectorAll('[data-activity]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.activity === state.activity));
  }
  for (const btn of document.querySelectorAll('[data-tax-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxYear === state.taxYear));
  }

  el('openingMonth').value = String(state.openingMonth);
  const ytdInput = el('ytd');
  if (document.activeElement !== ytdInput) ytdInput.value = String(Math.round(state.ytdRevenue));
  el('ytdRange').value = String(Math.min(120000, Math.round(state.ytdRevenue)));
  el('ytdPct').textContent = t.ytdPctText.replace('{pct}', result.utilizationPct.toFixed(1));

  // Breakdown
  el('bdDas').textContent = formatBrl(result.das.total, 2);
  el('bdCap').textContent = formatBrl(result.proportionalCap, 0);
  el('bdTrigger').textContent = formatBrl(result.retroactiveTrigger, 0);
  const actionMap = {
    safe: t.actionOk,
    near: t.actionWarn,
    excess20: t.actionNextYear,
    retroactive: t.actionRetro
  };
  el('bdAction').textContent = actionMap[result.status];

  renderGauge(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-activity]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, activity: btn.dataset.activity });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tax-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxYear: btn.dataset.taxYear });
    saveState();
    render();
  };
}

el('openingMonth').onchange = () => {
  state = normalizeConfig({ ...state, openingMonth: Number(el('openingMonth').value) });
  saveState();
  render();
};

function updateYtd(val) {
  state = normalizeConfig({ ...state, ytdRevenue: val });
  saveState();
  render();
}

el('ytdDown').onclick = () => updateYtd(Math.max(0, state.ytdRevenue - 1000));
el('ytdUp').onclick = () => updateYtd(Math.min(300000, state.ytdRevenue + 1000));
el('ytd').oninput = () => {
  const v = Number(el('ytd').value);
  if (Number.isFinite(v) && v >= 0) updateYtd(v);
};
el('ytd').onblur = () => { el('ytd').value = String(Math.round(state.ytdRevenue)); };
el('ytdRange').oninput = () => updateYtd(Number(el('ytdRange').value));

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeMeiStatus(state);
  const actLabel = state.activity === 'commerce' ? t.actCommerce
    : state.activity === 'both' ? t.actBoth : t.actServices;
  const statusLabels = {
    safe: t.statusSafe,
    near: t.statusNear,
    excess20: t.statusExcess20,
    retroactive: t.statusRetroactive
  };
  const text = t.summaryTemplate
    .replace('{year}', res.das.year)
    .replace('{activity}', actLabel)
    .replace('{das}', formatBrl(res.das.total, 2))
    .replace('{months}', String(res.activeMonths))
    .replace('{cap}', formatBrl(res.proportionalCap, 0))
    .replace('{trigger}', formatBrl(res.retroactiveTrigger, 0))
    .replace('{ytd}', formatBrl(state.ytdRevenue, 0))
    .replace('{pct}', res.utilizationPct.toFixed(1))
    .replace('{status}', statusLabels[res.status]);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
