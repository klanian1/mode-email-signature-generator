// Mode.Inc email signature generator — UI wiring.
// State + rendering for the form, live preview, and clipboard actions. All signature HTML comes from signature.js (pure).

import { CONFIG, validate, generateSignature } from './signature.js';

// The team standardized on one design: concept 05 (mission + Deloitte
// accolade), logo on top, clear theme. The generator still supports the
// other concepts; only this one is exposed.
const DESIGN = { concept: '05', theme: 'clear', logoPos: 'top' };

const state = {
  name: '', title: '', email: '', linkedin: '', calendar: '',
  touched: {}, attempted: false,
  copied: '',
};

// No example domain for the email: most people are still on @modemobile.com,
// and an @mode.inc example made it look like a new address was required.
const PREVIEW_DEFAULTS = { name: 'First Last', title: 'Job Title', email: 'Work Email' };

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// Hosted wordmark overrides (?logoClear=…&logoDark=…); blank falls back to
// the bundled PNGs, and an explicit "none" forces the text wordmark.
function config() {
  const params = new URLSearchParams(location.search);
  const pick = (key, fallback) => {
    const v = params.get(key);
    if (v === null) return fallback;
    return v === 'none' ? '' : v;
  };
  return Object.assign({}, CONFIG, {
    LOGO_URL_CLEAR: pick('logoClear', CONFIG.LOGO_URL_CLEAR),
    LOGO_URL_DARK: pick('logoDark', CONFIG.LOGO_URL_DARK),
    LOGO_POSITION: DESIGN.logoPos,
  });
}

function data() {
  return {
    name: state.name, title: state.title, email: state.email,
    linkedin: state.linkedin, calendar: state.calendar,
  };
}

function previewData() {
  const d = data();
  return {
    name: d.name.trim() || PREVIEW_DEFAULTS.name,
    title: d.title.trim() || PREVIEW_DEFAULTS.title,
    email: d.email.trim() || PREVIEW_DEFAULTS.email,
    linkedin: d.linkedin,
    calendar: d.calendar,
  };
}

function signatureHtml() {
  return generateSignature(data(), DESIGN.concept, DESIGN.theme, config());
}

function isValid() {
  return Object.keys(validate(data(), DESIGN.concept)).length === 0;
}

// ── Clipboard ─────────────────────────────────────────────

function execCopyRich(html) {
  const div = document.createElement('div');
  div.contentEditable = 'true';
  div.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  div.innerHTML = html;
  document.body.appendChild(div);
  const range = document.createRange();
  range.selectNodeContents(div);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  sel.removeAllRanges();
  div.remove();
  return ok;
}

function execCopyText(text) {
  const ta = document.createElement('textarea');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

function guard() {
  if (isValid()) return true;
  state.attempted = true;
  render();
  return false;
}

let flashTimer;
function flash(kind) {
  state.copied = kind;
  state.attempted = false;
  render();
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { state.copied = ''; render(); }, 2400);
}

async function copyRich() {
  if (!guard()) return;
  const html = signatureHtml();
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  let ok = false;
  try {
    await navigator.clipboard.write([new ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([plain], { type: 'text/plain' }),
    })]);
    ok = true;
  } catch (e) {
    ok = execCopyRich(html);
  }
  if (ok) flash('rich');
}

async function copyHtml() {
  if (!guard()) return;
  const html = signatureHtml();
  let ok = false;
  try {
    await navigator.clipboard.writeText(html);
    ok = true;
  } catch (e) {
    ok = execCopyText(html);
  }
  if (ok) flash('html');
}

// ── Rendering ─────────────────────────────────────────────

function render() {
  const errors = validate(data(), DESIGN.concept);
  const show = (k) => Boolean((state.touched[k] || state.attempted) && errors[k]);
  const valid = Object.keys(errors).length === 0;

  for (const k of ['name', 'title', 'email', 'linkedin', 'calendar']) {
    const el = $('#err-' + k);
    el.textContent = errors[k] || '';
    el.hidden = !show(k);
  }

  $('#copy-row').classList.toggle('invalid', !valid);
  $('#copy-blocked').hidden = !(state.attempted && !valid);
  $('#copy-rich span').textContent = state.copied === 'rich' ? 'Copied' : 'Copy signature';
  $('#copy-html span').textContent = state.copied === 'html' ? 'Copied' : 'Copy HTML';

  $('#signature-preview').innerHTML = generateSignature(previewData(), DESIGN.concept, DESIGN.theme, config());
}

// ── Events ────────────────────────────────────────────────

for (const input of $$('input[data-field]')) {
  const k = input.dataset.field;
  input.addEventListener('input', () => {
    state[k] = input.value;
    state.copied = '';
    render();
  });
  input.addEventListener('blur', () => {
    state.touched[k] = true;
    render();
  });
}

$('#copy-rich').addEventListener('click', copyRich);
$('#copy-html').addEventListener('click', copyHtml);

render();
