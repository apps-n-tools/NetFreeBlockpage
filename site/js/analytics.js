// Analytics for the builder, through Google Tag Manager.
// Loads nothing unless GTM_ID is set (and never on localhost; see config.js).
// Events are pushed to the dataLayer as { event, ...params }; GTM triggers
// on these event names forward them to GA4.
import { GTM_ID } from './config.js';

const enabled = /^GTM-[A-Z0-9]+$/.test(GTM_ID);

export function initAnalytics() {
  if (!enabled) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(script);
}

// Event names/params follow GA4 rules: lowercase, underscores, short values.
export function track(name, params = {}) {
  if (enabled) window.dataLayer.push({ event: name, ...params });
}
