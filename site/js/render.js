// Builds the block page HTML. Shared: the Worker serves it to NetFree, and
// the builder renders the preview with it (iframe srcdoc), so both match.
// NetFree shows the page in a sandboxed iframe without scripts, so the
// output contains no JavaScript.
import { cssFor, formatRules, NOTICE_CSS } from './style-css.js';

// CSS is inlined so a view costs a single request. Built-in styles go in a
// cascade layer: unlayered custom CSS always wins over them, regardless of
// selector specificity.
export function blockpageCss(style) {
  return `@layer base {\n${cssFor(style)}\n}`;
}

const NOTICE_PAGE_CSS = `@layer base {\n${cssFor('clean')}\n\n${formatRules(NOTICE_CSS)}\n}`;

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700&display=swap';

export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

// Custom CSS goes inside <style>; "<" is never needed in CSS outside strings,
// so escaping it makes "</style>" impossible.
function escapeCss(css) {
  return css.replace(/</g, '\\3c ');
}

function shell({ lang, dir, title, bodyClass, baseCss, style, body }) {
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${FONT_URL}">
<style>${baseCss}
${style}</style>
</head>
<body class="${bodyClass}">
${body}
</body>
</html>`;
}

// settings: output of sanitize() — already validated.
export function renderBlockPage(s) {
  const vars = `:root{--bg:${s.colors.bg};--fg:${s.colors.fg};--accent:${s.colors.ac}}`;
  const parts = [];
  if (s.logo) parts.push(`<img class="logo" src="${escapeHtml(s.logo)}" alt="">`);
  parts.push(`<h1 class="title">${escapeHtml(s.title)}</h1>`);
  if (s.msg) parts.push(`<p class="msg">${escapeHtml(s.msg)}</p>`);
  if (s.contact) parts.push(`<p class="contact">${escapeHtml(s.contact)}</p>`);

  return shell({
    lang: s.dir === 'rtl' ? 'he' : 'en',
    dir: s.dir,
    title: s.title,
    bodyClass: `style-${s.style}`,
    baseCss: blockpageCss(s.style),
    style: vars + (s.css ? '\n' + escapeCss(s.css) : ''),
    body: `<main class="page"><div class="bar"></div><div class="content">\n${parts.join('\n')}\n</div></main>`
  });
}

export function renderNotice(builderUrl) {
  const link = builderUrl
    ? `<a href="${escapeHtml(builderUrl)}" target="_top">יצירת דף חסימה משלכם · Create your own block page</a>`
    : '';
  return shell({
    lang: 'he',
    dir: 'rtl',
    title: 'דף חסימה · Block page',
    bodyClass: '',
    baseCss: NOTICE_PAGE_CSS,
    style: '',
    body: `<section class="notice">
<p lang="he">זהו דף חסימה מותאם אישית של נטפרי, והוא מוצג רק בתוך נטפרי.</p>
<p lang="en" dir="ltr">This is a NetFree custom block page. It is only displayed inside NetFree.</p>
${link}
</section>`
  });
}
