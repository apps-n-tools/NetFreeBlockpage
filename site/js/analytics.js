// Google Analytics for the builder. Loads nothing unless GA_MEASUREMENT_ID is set.
import { GA_MEASUREMENT_ID } from './config.js';

const enabled = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID);

export function initAnalytics() {
  if (!enabled) return;
  window.dataLayer = window.dataLayer || [];
  // gtag must push the arguments object itself, not an array.
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.append(script);
}

// Event names/params follow GA4 rules: lowercase, underscores, short values.
export function track(name, params = {}) {
  if (enabled) window.gtag('event', name, params);
}
