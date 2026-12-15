// NetFree probe: a throwaway Cloudflare Worker that reports what a custom
// block page is allowed to do inside NetFree, and what NetFree sends.
// Deploy: Cloudflare dashboard > Workers & Pages > Create > "Hello World"
// > Edit code > replace everything with this file > Deploy.
// Then set https://<name>.<account>.workers.dev/?probe=1 as the NetFree
// custom block page and open any blocked site.

const OK = 'WORKS';
const NO = 'BLOCKED';

// Headers that identify the visitor or are just noise; never displayed.
const HIDDEN = /^(cf-|x-forwarded|x-real-ip|true-client-ip|cookie)/i;

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const PROBE_JS = `
(function () {
  function set(id, text, ok) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = ok ? 'ok' : 'no';
  }
  function attempt(fn) { try { return String(fn()); } catch (e) { return 'error: ' + e.name; } }
  set('js-ext', '${OK}', true);
  set('ancestors', attempt(function () {
    return location.ancestorOrigins ? JSON.stringify(Array.prototype.slice.call(location.ancestorOrigins)) : 'not supported';
  }), true);
  set('referrer', attempt(function () { return document.referrer || '(empty)'; }), true);
  set('origin', attempt(function () { return location.origin; }), true);
  set('framed', attempt(function () { return window.self !== window.top; }), true);
  set('storage', attempt(function () { localStorage.setItem('p', '1'); return 'ok'; }), true);
  set('cookie', attempt(function () { return 'readable (' + document.cookie.length + ' chars)'; }), true);
})();
`;

const PROBE_CSS = `#css-ext .no { display: none; } #css-ext .ok { display: inline; }`;

const PROBE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="22"><rect width="80" height="22" rx="4" fill="#15803d"/><text x="40" y="15" font-family="Arial" font-size="12" fill="#fff" text-anchor="middle">${OK}</text></svg>`;

function page(request) {
  const url = new URL(request.url);
  const headerRows = [...request.headers]
    .filter(([name]) => !HIDDEN.test(name))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => `<tr><th>${esc(name)}</th><td>${esc(value)}</td></tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NetFree probe</title>
<link rel="stylesheet" href="/probe.css">
<style>
  body { font: 14px/1.4 Arial, sans-serif; margin: 12px; color: #111; background: #fff; }
  h1 { font-size: 18px; margin: 0 0 8px; }
  h2 { font-size: 15px; margin: 14px 0 4px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #ccc; padding: 3px 6px; text-align: left; vertical-align: top; word-break: break-all; }
  th { width: 34%; background: #f3f3f3; font-weight: 600; }
  .ok { color: #15803d; font-weight: 700; }
  .no { color: #b91c1c; font-weight: 700; }
  #css-inline .no { display: none; }
  #css-ext .ok { display: none; }
</style>
</head>
<body>
<h1>NetFree block page probe</h1>
<p>Take a screenshot of this whole page (scroll if needed) and share it.</p>

<h2>What the page can do</h2>
<table>
  <tr><th>Inline script</th><td><span id="js-inline" class="no">${NO}</span></td></tr>
  <tr><th>External script</th><td><span id="js-ext" class="no">${NO}</span></td></tr>
  <tr><th>Inline CSS</th><td id="css-inline"><span class="no">${NO}</span><span class="ok">${OK}</span></td></tr>
  <tr><th>External CSS</th><td id="css-ext"><span class="no">${NO}</span><span class="ok">${OK}</span></td></tr>
  <tr><th>Image</th><td><img src="/probe.svg" alt="${NO}" width="80" height="22"></td></tr>
  <tr><th>Link (new tab)</th><td><a href="https://example.com/" target="_blank" rel="noopener">click: does it open?</a></td></tr>
</table>

<h2>Seen by the browser (needs scripts)</h2>
<table>
  <tr><th>ancestorOrigins</th><td id="ancestors">-</td></tr>
  <tr><th>document.referrer</th><td id="referrer">-</td></tr>
  <tr><th>location.origin</th><td id="origin">-</td></tr>
  <tr><th>in a frame</th><td id="framed">-</td></tr>
  <tr><th>localStorage</th><td id="storage">-</td></tr>
  <tr><th>document.cookie</th><td id="cookie">-</td></tr>
</table>

<h2>Seen by the server</h2>
<table>
  <tr><th>full URL</th><td>${esc(url.href)}</td></tr>
  ${headerRows}
</table>

<script>
  document.getElementById('js-inline').textContent = '${OK}';
  document.getElementById('js-inline').className = 'ok';
</script>
<script src="/probe.js"></script>
</body>
</html>`;
}

function respond(body, type) {
  return new Response(body, {
    headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }
  });
}

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === '/probe.js') return respond(PROBE_JS, 'text/javascript');
    if (pathname === '/probe.css') return respond(PROBE_CSS, 'text/css');
    if (pathname === '/probe.svg') return respond(PROBE_SVG, 'image/svg+xml');
    return respond(page(request), 'text/html');
  }
};
