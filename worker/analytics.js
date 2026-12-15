// Block page analytics: one GA4 Measurement Protocol event per view, sent
// from the Worker (the page itself cannot run scripts inside NetFree).
// Privacy: no IP, no page text, no settings payload is sent. The client id
// is a hash of the settings, so GA "users" ≈ distinct block pages in use.

const MP_ENDPOINT = 'https://www.google-analytics.com/mp/collect';

export function isAnalyticsEnabled(env) {
  return Boolean(env && env.GA_MEASUREMENT_ID && env.GA_API_SECRET);
}

async function clientIdFor(payload) {
  const bytes = new TextEncoder().encode(payload || 'default');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = [...digest.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `bp.${hex}`;
}

// source: 'netfree' | 'notice'
// settings: sanitize() output, or null for notice views
export async function buildViewEvent({ source, settings, payload, country, origin }) {
  const params = {
    source,
    page_location: `${origin}/b`,
    engagement_time_msec: 1
  };
  if (country) params.country = String(country).slice(0, 2);
  if (settings) {
    params.style = settings.style;
    params.dir = settings.dir;
    params.has_logo = settings.logo ? 'yes' : 'no';
    params.has_contact = settings.contact ? 'yes' : 'no';
    params.has_css = settings.css ? 'yes' : 'no';
  }
  return {
    client_id: await clientIdFor(source === 'notice' ? 'notice' : payload),
    events: [{ name: 'blockpage_view', params }]
  };
}

// Never throws; analytics must not affect the page.
export async function sendEvent(env, body, fetchImpl = fetch) {
  if (!isAnalyticsEnabled(env)) return;
  const url =
    `${MP_ENDPOINT}?measurement_id=${encodeURIComponent(env.GA_MEASUREMENT_ID)}` +
    `&api_secret=${encodeURIComponent(env.GA_API_SECRET)}`;
  try {
    await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    });
  } catch {
    // ignore network errors
  }
}
