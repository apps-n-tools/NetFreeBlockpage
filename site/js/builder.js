import { PRESETS, STYLE_IDS, DEFAULT_STYLE, DEFAULT_TEXT } from './presets.js';
import {
  sanitize,
  encodeSettings,
  netfreeSettingValue,
  isImgbbPageLink,
  extractImageUrl,
  extractPayload,
  tryDecodeSettings,
  LIMITS
} from './settings.js';
import { LANGS, pickLang, t, applyStrings } from './i18n.js';
import { BLOCKPAGE_URL, BLOCKPAGE_ORIGIN, NETFREE_SETTINGS_URL, NETFREE_OPEN_URL } from './config.js';
import { initAnalytics, track } from './analytics.js';
import { CSS_TARGETS, findRule, appendRule } from './css-helper.js';
import { cssFor, declarationsFor } from './style-css.js';
import { renderBlockPage } from './render.js';

const $ = (id) => document.getElementById(id);
const form = $('form');

function readSavedLang() {
  try {
    return localStorage.getItem('lang');
  } catch {
    return null;
  }
}

const state = {
  lang: pickLang(readSavedLang(), navigator.language),
  style: DEFAULT_STYLE,
  colorsTouched: false,
  updateSeq: 0,
  updateTimer: 0,
  previewHtml: ''
};

function renderStyleCards() {
  const box = $('styles');
  box.textContent = '';
  for (const id of STYLE_IDS) {
    const card = document.createElement('label');
    card.className = `style-card style-card--${id}`;

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'style';
    input.value = id;
    input.checked = id === state.style;

    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    const { bg, fg, ac } = PRESETS[id].colors;
    thumb.style.setProperty('--bg', bg);
    thumb.style.setProperty('--fg', fg);
    thumb.style.setProperty('--ac', ac);
    for (const part of ['thumb-bar', 'thumb-title', 'thumb-line']) {
      const el = document.createElement('span');
      el.className = part;
      thumb.append(el);
    }

    const name = document.createElement('span');
    name.dataset.i18n = `style.${id}`;

    card.append(input, thumb, name);
    box.append(card);
  }
}

function setColorInputs(colors) {
  $('color-bg').value = colors.bg;
  $('color-fg').value = colors.fg;
  $('color-ac').value = colors.ac;
}

function updatePlaceholders() {
  const dir = form.elements.dir.value;
  for (const id of ['title', 'msg', 'contact']) $(id).dir = dir;
  $('title').placeholder = DEFAULT_TEXT[dir].title;
  $('msg').placeholder = DEFAULT_TEXT[dir].msg;
}

// Collects the form into the wire format (short keys) for sanitize().
function readForm() {
  return {
    s: state.style,
    d: form.elements.dir.value,
    t: $('title').value.trim() || undefined,
    m: $('msg').value.trim() || undefined,
    l: extractImageUrl($('logo').value),
    c: { bg: $('color-bg').value, fg: $('color-fg').value, ac: $('color-ac').value },
    k: $('contact').value.trim(),
    x: $('css').value
  };
}

function setError(id, key) {
  const el = $(`${id}-error`);
  el.textContent = key ? t(state.lang, key) : '';
  el.hidden = !key;
}

function showErrors(raw, settings) {
  setError('title', raw.t && raw.t.length > LIMITS.title ? 'errTitle' : null);
  setError('msg', raw.m && raw.m.length > LIMITS.msg ? 'errMsg' : null);
  setError('contact', raw.k.length > LIMITS.contact ? 'errContact' : null);
  setError('logo', raw.l && !settings.logo ? 'errLogo' : isImgbbPageLink(raw.l) ? 'errLogoPage' : null);
  setError('css', raw.x.length > LIMITS.css ? 'errCss' : null);
}

// The preview is rendered right here with the Worker's own renderer, so
// edits show instantly and don't call the Worker on every change.
function renderPreview(settings) {
  const html = renderBlockPage(settings);
  if (html === state.previewHtml) return;
  state.previewHtml = html;
  $('preview').srcdoc = html;
}

async function update() {
  const seq = ++state.updateSeq;
  const raw = readForm();
  const settings = sanitize(raw);
  showErrors(raw, settings);
  renderPreview(settings);

  const payload = await encodeSettings(settings);
  if (seq !== state.updateSeq) return; // a newer update already ran

  const url = `${BLOCKPAGE_URL}?d=${payload}`;
  const value = netfreeSettingValue(url);
  $('value').value = value;
  $('value-length').textContent = t(state.lang, 'linkLength', { n: value.length });
}

function scheduleUpdate(delay = 150) {
  clearTimeout(state.updateTimer);
  state.updateTimer = setTimeout(update, delay);
}

function setLang(lang) {
  state.lang = lang;
  try {
    localStorage.setItem('lang', lang);
  } catch {
    // storage unavailable; the choice just won't be remembered
  }
  document.documentElement.lang = lang;
  document.documentElement.dir = LANGS[lang].dir;
  $('lang').value = lang;
  applyStrings(document, lang);
  scheduleUpdate(0);
}

async function copyFrom(button) {
  const input = $(button.dataset.target);
  try {
    await navigator.clipboard.writeText(input.value);
  } catch {
    input.select();
    document.execCommand('copy');
  }
  const label = button.querySelector('span');
  label.dataset.i18n = 'copied';
  label.textContent = t(state.lang, 'copied');
  clearTimeout(button.copiedTimer);
  button.copiedTimer = setTimeout(() => {
    label.dataset.i18n = 'copy';
    label.textContent = t(state.lang, 'copy');
  }, 2000);
}

// Fills the form from existing settings (output of sanitize()).
function loadSettings(s) {
  state.style = s.style;
  showStyleCss();
  for (const input of form.elements.style) input.checked = input.value === s.style;
  form.elements.dir.value = s.dir;
  updatePlaceholders();

  // Empty fields mean "use the default text", so defaults load as empty.
  $('title').value = s.title === DEFAULT_TEXT[s.dir].title ? '' : s.title;
  $('msg').value = s.msg === DEFAULT_TEXT[s.dir].msg ? '' : s.msg;
  $('contact').value = s.contact;
  $('logo').value = s.logo;
  $('css').value = s.css;
  markExistingTargets();
  if (s.css) $('css').closest('details').open = true;

  setColorInputs(s.colors);
  const preset = PRESETS[s.style].colors;
  state.colorsTouched = ['bg', 'fg', 'ac'].some((k) => s.colors[k] !== preset[k]);
  scheduleUpdate(0);
}

function setImportStatus(key, isError) {
  const el = $('import-status');
  el.dataset.i18n = key;
  el.textContent = t(state.lang, key);
  el.className = isError ? 'error' : 'help';
  el.hidden = false;
}

async function importFromBox() {
  const text = $('import-text').value;
  if (!text.trim()) return;
  const settings = await tryDecodeSettings(extractPayload(text));
  track('load_existing', { result: settings ? 'ok' : 'error' });
  if (!settings) {
    setImportStatus('importError', true);
    return;
  }
  loadSettings(settings);
  setImportStatus('importOk', false);
}

function renderCssTargets() {
  const box = $('css-targets');
  for (const { selector } of CSS_TARGETS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'css-target';
    button.dataset.selector = selector;
    const code = document.createElement('code');
    code.textContent = selector;
    const label = document.createElement('span');
    label.dataset.i18n = `cssTarget.${selector}`;
    button.append(code, label);
    box.append(button);
  }
}

// Marks the elements that already have a rule in the CSS box.
function markExistingTargets() {
  const css = $('css').value;
  for (const button of $('css-targets').children) {
    button.classList.toggle('exists', findRule(css, button.dataset.selector) !== null);
  }
}

function showStyleCss() {
  $('style-css').textContent = cssFor(state.style);
}

function selectInTextarea(textarea, start, end) {
  textarea.focus();
  textarea.setSelectionRange(start, end);
  // Scroll so the selection is visible (browsers don't always do it).
  const line = textarea.value.slice(0, start).split('\n').length - 1;
  const lineHeight = parseFloat(getComputedStyle(textarea).lineHeight) || 18;
  textarea.scrollTop = Math.max(0, line * lineHeight - textarea.clientHeight / 3);
}

function onCssTarget(selector) {
  const textarea = $('css');
  const existing = findRule(textarea.value, selector);
  if (existing) {
    selectInTextarea(textarea, existing.start, existing.end);
    return;
  }
  const target = CSS_TARGETS.find((item) => item.selector === selector);
  const declarations = declarationsFor(state.style, selector);
  const next = appendRule(textarea.value, selector, declarations.length ? declarations : [target.example]);
  textarea.value = next.css;
  selectInTextarea(textarea, next.start, next.end);
  markExistingTargets();
  scheduleUpdate(0);
  track('css_add_rule', { selector });
}

function fitPreview() {
  const frame = $('preview-frame');
  const scale = () => frame.style.setProperty('--preview-scale', String(frame.clientWidth / 1280));
  new ResizeObserver(scale).observe(frame);
  scale();
}

function init() {
  initAnalytics();
  renderStyleCards();
  renderCssTargets();
  showStyleCss();
  fitPreview();
  form.elements.dir.value = LANGS[state.lang].dir;
  setColorInputs(PRESETS[state.style].colors);
  updatePlaceholders();
  $('host').value = BLOCKPAGE_ORIGIN;
  $('settings-link').href = NETFREE_SETTINGS_URL;
  $('settings-url-link').href = NETFREE_OPEN_URL;

  $('styles').addEventListener('change', (e) => {
    state.style = e.target.value;
    showStyleCss();
    track('select_style', { style: state.style });
    if (!state.colorsTouched) setColorInputs(PRESETS[state.style].colors);
    scheduleUpdate(0);
  });
  for (const id of ['color-bg', 'color-fg', 'color-ac']) {
    $(id).addEventListener('input', () => (state.colorsTouched = true));
  }
  $('colors-reset').addEventListener('click', () => {
    state.colorsTouched = false;
    setColorInputs(PRESETS[state.style].colors);
    scheduleUpdate(0);
  });
  form.addEventListener('input', () => scheduleUpdate());
  form.addEventListener('change', (e) => {
    if (e.target.name === 'dir') updatePlaceholders();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  $('lang').addEventListener('change', (e) => {
    setLang(e.target.value);
    track('change_language', { language: e.target.value });
  });
  for (const button of document.querySelectorAll('.copy')) {
    button.addEventListener('click', () => {
      copyFrom(button);
      track('copy', { item: button.dataset.target === 'value' ? 'netfree_value' : 'domain' });
    });
  }
  for (const id of ['value', 'host']) $(id).addEventListener('focus', (e) => e.target.select());

  $('import-button').addEventListener('click', importFromBox);
  $('css-targets').addEventListener('click', (e) => {
    const button = e.target.closest('.css-target');
    if (button) onCssTarget(button.dataset.selector);
  });
  $('css').addEventListener('input', markExistingTargets);
  // An embed code pasted into the logo field is replaced by its image link.
  $('logo').addEventListener('input', (e) => {
    if (!/[[<]/.test(e.target.value)) return;
    const url = extractImageUrl(e.target.value);
    if (url !== e.target.value.trim()) e.target.value = url;
  });
  $('import-text').addEventListener('paste', () => setTimeout(importFromBox, 0));
  $('import-text').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      importFromBox();
    }
  });

  setLang(state.lang);
}

init();
