// Settings schema shared by the builder (browser) and the block page Worker.
// Pure: no DOM, only web-standard APIs available in browsers, Node and Workers.
import { PRESETS, DEFAULT_STYLE, DEFAULT_TEXT, COLOR_KEYS } from './presets.js';

export const FORMAT_VERSION = 1;

export const LIMITS = {
  title: 80,
  msg: 300,
  logo: 500,
  contact: 120,
  css: 3000
};

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function cleanText(value, max) {
  if (typeof value !== 'string') return '';
  const s = value.trim();
  return s.length > max ? '' : s;
}

// Returns the normalized URL if it parses and uses an allowed protocol, else ''.
export function safeUrl(value, protocols, max) {
  if (typeof value !== 'string') return '';
  const s = value.trim();
  if (!s || s.length > max) return '';
  let url;
  try {
    url = new URL(s);
  } catch {
    return '';
  }
  return protocols.includes(url.protocol) ? url.href : '';
}

function cleanCss(value) {
  if (typeof value !== 'string' || value.length > LIMITS.css) return '';
  return value.replace(/@import[^;]*;?/gi, '').trim();
}

// Turns any untrusted input (wire format, short keys) into a complete,
// safe settings object. Never throws.
export function sanitize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};

  const style = Object.hasOwn(PRESETS, r.s) ? r.s : DEFAULT_STYLE;
  const dir = r.d === 'ltr' ? 'ltr' : 'rtl';
  const defaults = DEFAULT_TEXT[dir];

  const rawColors = r.c && typeof r.c === 'object' ? r.c : {};
  const colors = {};
  for (const key of COLOR_KEYS) {
    const v = rawColors[key];
    colors[key] = typeof v === 'string' && HEX_COLOR.test(v) ? v.toLowerCase() : PRESETS[style].colors[key];
  }

  return {
    style,
    dir,
    title: cleanText(r.t, LIMITS.title) || defaults.title,
    msg: typeof r.m === 'string' ? cleanText(r.m, LIMITS.msg) : defaults.msg,
    logo: safeUrl(r.l, ['https:'], LIMITS.logo),
    colors,
    contact: cleanText(r.k, LIMITS.contact),
    css: cleanCss(r.x)
  };
}

// Minimal wire object: only values that differ from the style/direction defaults.
export function toWire(settings) {
  const defaults = DEFAULT_TEXT[settings.dir];
  const presetColors = PRESETS[settings.style].colors;
  const wire = { v: FORMAT_VERSION };

  if (settings.style !== DEFAULT_STYLE) wire.s = settings.style;
  if (settings.dir !== 'rtl') wire.d = settings.dir;
  if (settings.title !== defaults.title) wire.t = settings.title;
  if (settings.msg !== defaults.msg) wire.m = settings.msg;
  if (settings.logo) wire.l = settings.logo;

  const colors = {};
  for (const key of COLOR_KEYS) {
    if (settings.colors[key] !== presetColors[key]) colors[key] = settings.colors[key];
  }
  if (Object.keys(colors).length) wire.c = colors;

  if (settings.contact) wire.k = settings.contact;
  if (settings.css) wire.x = settings.css;
  return wire;
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) throw new Error('invalid base64url');
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  return Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
}

async function transform(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function encodeWire(wire) {
  const json = new TextEncoder().encode(JSON.stringify(wire));
  return bytesToBase64Url(await transform(json, new CompressionStream('deflate-raw')));
}

export function encodeSettings(settings) {
  return encodeWire(toWire(settings));
}

// Returns the settings, or null if the payload is not a valid current-format link.
export async function tryDecodeSettings(payload) {
  if (typeof payload !== 'string' || !payload) return null;
  try {
    const bytes = await transform(base64UrlToBytes(payload), new DecompressionStream('deflate-raw'));
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    return raw && raw.v === FORMAT_VERSION ? sanitize(raw) : null;
  } catch {
    return null;
  }
}

// Never throws: any problem yields the default settings.
export async function decodeSettings(payload) {
  return (await tryDecodeSettings(payload)) ?? sanitize({});
}

// The value users paste into NetFree's custom block page setting.
export function netfreeSettingValue(blockPageUrl) {
  return `external-url?url=${encodeURIComponent(blockPageUrl)}`;
}

// Finds the d= payload in anything a user might paste: the NetFree value
// (external-url?url=...), NetFree's full wrapper address, or the block page link.
export function extractPayload(input) {
  if (typeof input !== 'string') return null;
  let text = input.trim();
  const wrapped = text.match(/external-url\?url=([^#\s]+)/);
  if (wrapped) {
    try {
      text = decodeURIComponent(wrapped[1]);
    } catch {
      return null;
    }
  }
  let url;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  const d = url.searchParams.get('d');
  return d && /^[A-Za-z0-9_-]+$/.test(d) ? d : null;
}

// Pulls the image address out of an embed code, so users can paste what
// imgbb (and similar hosts) offer instead of hunting for the direct link:
// BBCode `[url=…][img]https://…[/img][/url]` or HTML `<img src="https://…">`.
// Anything else is returned trimmed, unchanged.
export function extractImageUrl(value) {
  const text = String(value ?? '').trim();
  const bbcode = text.match(/\[img(?:=[^\]]*)?\]\s*([^[\s]+)\s*\[\/img\]/i);
  if (bbcode) return bbcode[1];
  const html = text.match(/<img\b[^>]*?\bsrc\s*=\s*(["']?)([^"'\s>]+)\1/i);
  if (html) return html[2];
  return text;
}

// imgbb shows an image page at ibb.co/<id>; the image itself is on i.ibb.co.
export function isImgbbPageLink(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return host === 'ibb.co' || host === 'imgbb.com' || host.endsWith('.imgbb.com');
  } catch {
    return false;
  }
}
