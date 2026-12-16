import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { renderBlockPage, escapeHtml } from '../site/js/render.js';
import { sanitize, encodeSettings } from '../site/js/settings.js';

const ENV = { BUILDER_URL: 'https://user.github.io/NetFreeBlockpage/' };
const NETFREE = { 'sec-fetch-dest': 'iframe', referer: 'https://netfree.link/' };

async function get(path, headers = {}, env = ENV, base = 'https://bp.example.workers.dev') {
  const res = await worker.fetch(new Request(base + path, { headers }), env);
  return { res, body: await res.text() };
}

test('renders custom content for NetFree with no scripts', async () => {
  const d = await encodeSettings(sanitize({ s: 'dark', t: 'Custom title', k: 'it@example.com' }));
  const { res, body } = await get(`/b?d=${d}`, NETFREE);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.doesNotMatch(res.headers.get('content-security-policy'), /script-src/);
  assert.match(body, /<body class="style-dark">/);
  assert.match(body, /Custom title/);
  assert.match(body, /it@example.com/);
  assert.doesNotMatch(body, /<script/i);
});

test('builder preview gets content', async () => {
  const { body } = await get('/b', { 'sec-fetch-dest': 'iframe', referer: 'https://user.github.io/' });
  assert.match(body, /class="title"/);
});

test('direct open gets the notice with a link to the builder', async () => {
  const { body } = await get('/b?d=x', { 'sec-fetch-dest': 'document' });
  assert.match(body, /class="notice"/);
  assert.match(body, /href="https:\/\/user.github.io\/NetFreeBlockpage\/"/);
  assert.doesNotMatch(body, /class="title"/);
});

test('local dev allows the locally served builder only on localhost', async () => {
  const local = { 'sec-fetch-dest': 'iframe', referer: 'http://localhost:8080/' };
  assert.match((await get('/b', local, ENV, 'http://localhost:8787')).body, /class="title"/);
  assert.match((await get('/b', local)).body, /class="notice"/);
});

test('root redirects to the builder; unknown paths 404', async () => {
  const { res } = await get('/');
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), ENV.BUILDER_URL);
  assert.equal((await get('/nope')).res.status, 404);
});

test('user text is escaped', () => {
  const body = renderBlockPage(sanitize({ t: '<img src=x onerror=alert(1)>', m: '"quoted" & more' }));
  assert.match(body, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(body, /&quot;quoted&quot; &amp; more/);
});

test('custom CSS cannot close the style element', () => {
  const body = renderBlockPage(sanitize({ x: 'h1{color:red}</style><script>alert(1)</script>' }));
  assert.doesNotMatch(body, /<\/style><script>/);
  assert.equal(body.match(/<\/style>/g).length, 1);
});

test('escapeHtml', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});
