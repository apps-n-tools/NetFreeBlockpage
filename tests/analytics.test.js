import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { buildViewEvent, sendEvent, isAnalyticsEnabled } from '../worker/analytics.js';
import { sanitize, encodeSettings } from '../site/js/settings.js';

const GA = { GA_MEASUREMENT_ID: 'G-TEST123', GA_API_SECRET: 's3cret', BUILDER_URL: 'https://user.github.io/x/' };
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function captureFetch() {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response(null, { status: 204 });
  };
  return calls;
}

test('analytics is off unless both id and secret are set', () => {
  assert.equal(isAnalyticsEnabled({}), false);
  assert.equal(isAnalyticsEnabled({ GA_MEASUREMENT_ID: 'G-X' }), false);
  assert.equal(isAnalyticsEnabled(GA), true);
});

test('view event carries only coarse settings info, never text', async () => {
  const settings = sanitize({ s: 'dark', t: 'Secret title', k: 'boss@example.com', l: 'https://i.ibb.co/x/a.png' });
  const payload = await encodeSettings(settings);
  const body = await buildViewEvent({ source: 'netfree', settings, payload, country: 'IL', origin: 'https://w.dev' });
  const json = JSON.stringify(body);
  assert.equal(body.events[0].name, 'blockpage_view');
  assert.deepEqual(body.events[0].params, {
    source: 'netfree',
    page_location: 'https://w.dev/b',
    engagement_time_msec: 1,
    country: 'IL',
    style: 'dark',
    dir: 'rtl',
    has_logo: 'yes',
    has_contact: 'yes',
    has_css: 'no'
  });
  for (const leak of ['Secret title', 'boss@example.com', 'ibb.co', payload]) assert.ok(!json.includes(leak), leak);
});

test('client id is stable per block page and differs between pages', async () => {
  const a1 = await buildViewEvent({ source: 'netfree', settings: sanitize({}), payload: 'aaa', origin: 'o' });
  const a2 = await buildViewEvent({ source: 'netfree', settings: sanitize({}), payload: 'aaa', origin: 'o' });
  const b = await buildViewEvent({ source: 'netfree', settings: sanitize({}), payload: 'bbb', origin: 'o' });
  assert.equal(a1.client_id, a2.client_id);
  assert.notEqual(a1.client_id, b.client_id);
});

test('sendEvent posts to the Measurement Protocol and swallows errors', async () => {
  const calls = captureFetch();
  await sendEvent(GA, { client_id: 'x', events: [] });
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /^https:\/\/www\.google-analytics\.com\/mp\/collect\?measurement_id=G-TEST123&api_secret=s3cret$/);
  globalThis.fetch = async () => {
    throw new Error('offline');
  };
  await sendEvent(GA, { client_id: 'x', events: [] }); // must not throw
});

test('worker tracks NetFree views and notices, but not builder previews', async () => {
  const calls = captureFetch();
  const d = await encodeSettings(sanitize({ s: 'card' }));
  const get = (headers) => worker.fetch(new Request(`https://w.dev/b?d=${d}`, { headers }), GA);

  await get({ 'sec-fetch-dest': 'iframe', referer: 'https://netfree.link/' });
  await get({ 'sec-fetch-dest': 'iframe', referer: 'https://user.github.io/x/' });
  await get({ 'sec-fetch-dest': 'document' });

  assert.deepEqual(
    calls.map((c) => c.body.events[0].params.source),
    ['netfree', 'notice']
  );
  assert.equal(calls[0].body.events[0].params.style, 'card');
});

test('worker sends nothing when analytics is not configured', async () => {
  const calls = captureFetch();
  await worker.fetch(
    new Request('https://w.dev/b', { headers: { 'sec-fetch-dest': 'iframe', referer: 'https://netfree.link/' } }),
    {}
  );
  assert.equal(calls.length, 0);
});

test('analytics runs after the response when a ctx is given', async () => {
  captureFetch();
  const waited = [];
  const res = await worker.fetch(
    new Request('https://w.dev/b', { headers: { 'sec-fetch-dest': 'iframe', referer: 'https://netfree.link/' } }),
    GA,
    { waitUntil: (p) => waited.push(p) }
  );
  assert.equal(res.status, 200);
  assert.equal(waited.length, 1);
  await waited[0];
});
