import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitize,
  LIMITS,
  toWire,
  encodeWire,
  encodeSettings,
  decodeSettings,
  netfreeSettingValue,
  isImgbbPageLink,
  extractImageUrl,
  extractPayload,
  tryDecodeSettings
} from '../site/js/settings.js';
import { PRESETS, DEFAULT_TEXT } from '../site/js/presets.js';

test('sanitize({}) returns full defaults', () => {
  assert.deepEqual(sanitize({}), {
    style: 'clean',
    dir: 'rtl',
    title: DEFAULT_TEXT.rtl.title,
    msg: DEFAULT_TEXT.rtl.msg,
    logo: '',
    colors: { ...PRESETS.clean.colors },
    contact: '',
    css: ''
  });
});

test('sanitize tolerates non-object input', () => {
  for (const v of [null, undefined, 42, 'x', []]) {
    assert.equal(sanitize(v).style, 'clean');
  }
});

test('style must be a known preset', () => {
  assert.equal(sanitize({ s: 'dark' }).style, 'dark');
  assert.equal(sanitize({ s: 'nope' }).style, 'clean');
  assert.equal(sanitize({ s: 'toString' }).style, 'clean');
});

test('direction defaults to rtl and picks matching default text', () => {
  const ltr = sanitize({ d: 'ltr' });
  assert.equal(ltr.dir, 'ltr');
  assert.equal(ltr.title, DEFAULT_TEXT.ltr.title);
  assert.equal(sanitize({ d: 'sideways' }).dir, 'rtl');
});

test('title and message are trimmed; over-limit falls back', () => {
  assert.equal(sanitize({ t: '  חסום  ' }).title, 'חסום');
  assert.equal(sanitize({ t: 'a'.repeat(LIMITS.title + 1) }).title, DEFAULT_TEXT.rtl.title);
  assert.equal(sanitize({ m: '' }).msg, '');
  assert.equal(sanitize({ m: 'a'.repeat(LIMITS.msg + 1) }).msg, '');
});

test('logo must be an https URL within the length limit', () => {
  assert.equal(sanitize({ l: 'https://example.com/a.png' }).logo, 'https://example.com/a.png');
  for (const bad of [
    'http://example.com/a.png',
    'javascript:alert(1)',
    'data:image/png;base64,AAAA',
    'not a url',
    'https://example.com/' + 'a'.repeat(LIMITS.logo)
  ]) {
    assert.equal(sanitize({ l: bad }).logo, '', bad);
  }
});

test('colors are validated per key and lowercased', () => {
  const s = sanitize({ s: 'dark', c: { bg: '#ABCDEF', fg: 'red', ac: '#12345' } });
  assert.deepEqual(s.colors, { bg: '#abcdef', fg: PRESETS.dark.colors.fg, ac: PRESETS.dark.colors.ac });
});

test('contact is plain text within the limit', () => {
  assert.equal(sanitize({ k: '  לעזרה: 03-1234567 ' }).contact, 'לעזרה: 03-1234567');
  assert.equal(sanitize({ k: 'a'.repeat(LIMITS.contact + 1) }).contact, '');
  assert.equal(sanitize({ k: { label: 'x' } }).contact, '');
});

test('css: @import removed, trimmed, over-limit dropped', () => {
  assert.equal(sanitize({ x: '@import url(https://evil.example/x.css);\nh1{color:red}' }).css, 'h1{color:red}');
  assert.equal(sanitize({ x: '@IMPORT "x.css"; p{}' }).css, 'p{}');
  assert.equal(sanitize({ x: 'a'.repeat(LIMITS.css + 1) }).css, '');
});

test('toWire omits everything that equals a default', () => {
  assert.deepEqual(toWire(sanitize({})), { v: 1 });
});

test('toWire keeps only changed values', () => {
  const s = sanitize({ s: 'dark', t: 'חסום', c: { bg: PRESETS.dark.colors.bg, ac: '#ff0000' } });
  assert.deepEqual(toWire(s), { v: 1, s: 'dark', t: 'חסום', c: { ac: '#ff0000' } });
});

test('encode -> decode round-trips a full settings object', async () => {
  const s = sanitize({
    s: 'office',
    d: 'ltr',
    t: 'Blocked',
    m: 'Ask IT',
    l: 'https://example.com/logo.png',
    c: { bg: '#000000' },
    k: 'it@example.com',
    x: 'h1{letter-spacing:1px}'
  });
  const payload = await encodeSettings(s);
  assert.match(payload, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodeSettings(payload), s);
});

test('decode of garbage returns defaults', async () => {
  for (const bad of [null, undefined, '', '!!!', 'abc', 'AAAA']) {
    assert.deepEqual(await decodeSettings(bad), sanitize({}), String(bad));
  }
});

test('decode of a different format version returns defaults', async () => {
  const payload = await encodeWire({ v: 2, t: 'future' });
  assert.deepEqual(await decodeSettings(payload), sanitize({}));
});

test('decoded input is sanitized', async () => {
  const payload = await encodeWire({ v: 1, l: 'javascript:alert(1)', t: 'ok' });
  const s = await decodeSettings(payload);
  assert.equal(s.logo, '');
  assert.equal(s.title, 'ok');
});

test('netfreeSettingValue builds the external-url value NetFree expects', () => {
  const url = 'https://w.example.workers.dev/b?d=ab_-';
  const value = netfreeSettingValue(url);
  assert.equal(value, 'external-url?url=https%3A%2F%2Fw.example.workers.dev%2Fb%3Fd%3Dab_-');
  // NetFree's wrapper reads it back with URLSearchParams.get('url').
  assert.equal(new URLSearchParams(value.split('?')[1]).get('url'), url);
});

test('isImgbbPageLink spots imgbb page links but not direct image links', () => {
  assert.equal(isImgbbPageLink('https://ibb.co/abc123'), true);
  assert.equal(isImgbbPageLink('https://imgbb.com/'), true);
  assert.equal(isImgbbPageLink('https://i.ibb.co/abc123/logo.png'), false);
  assert.equal(isImgbbPageLink('https://example.com/logo.png'), false);
  assert.equal(isImgbbPageLink('not a url'), false);
});

test('extractPayload finds d= in everything a user might paste', () => {
  const link = 'https://w.example.workers.dev/b?d=Ab_-9';
  const value = netfreeSettingValue(link);
  for (const input of [
    link,
    value,
    `  ${value}\n`,
    `https://netfree.link/block/${value}`,
    `https://netfree.link/block/${value}#%7B%22block%22:%22deny%22%7D`,
    'external-url?url=https://w.example.workers.dev/b?d=Ab_-9' // not encoded
  ]) {
    assert.equal(extractPayload(input), 'Ab_-9', input);
  }
});

test('extractPayload rejects text without a payload', () => {
  for (const input of ['', 'hello', 'https://example.com/', 'https://x.dev/b?d=bad!chars', 'external-url?url=%E0%A4%A', null]) {
    assert.equal(extractPayload(input), null, String(input));
  }
});

test('tryDecodeSettings returns null for bad payloads and settings for good ones', async () => {
  assert.equal(await tryDecodeSettings('AAAA'), null);
  assert.equal(await tryDecodeSettings(await encodeWire({ v: 2 })), null);
  const s = sanitize({ s: 'card', t: 'x' });
  assert.deepEqual(await tryDecodeSettings(await encodeSettings(s)), s);
});

test('extractImageUrl pulls the image out of imgbb embed codes', () => {
  const img = 'https://i.ibb.co/XrkWPTkd/2026-02-11-174347.jpg';
  assert.equal(extractImageUrl(`[url=https://imgbb.com/][img]${img}[/img][/url]`), img);
  assert.equal(extractImageUrl(`[url=https://ibb.co/abc][img]${img}[/img][/url]\n`), img);
  assert.equal(extractImageUrl(`[img]${img}[/img]`), img);
  assert.equal(extractImageUrl(`<a href="https://ibb.co/abc"><img src="${img}" alt="x" border="0"></a>`), img);
  assert.equal(extractImageUrl(`  ${img}  `), img);
  assert.equal(extractImageUrl('https://ibb.co/abc'), 'https://ibb.co/abc');
  assert.equal(extractImageUrl(''), '');
});
