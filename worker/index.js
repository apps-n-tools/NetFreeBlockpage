// Cloudflare Worker: renders NetFree custom block pages from the settings
// stored in the link (?d=...). Stateless; no storage bindings.
import { decodeSettings } from '../site/js/settings.js';
import { decideDisplay, isNetFreeOrigin } from './guard.js';
import { renderBlockPage, renderNotice } from '../site/js/render.js';
import { buildViewEvent, isAnalyticsEnabled, sendEvent } from './analytics.js';

const CSP = [
  // 'self' rather than 'none': NetFree appends its own hosts to default-src,
  // and 'none' combined with other sources is invalid.
  "default-src 'self'",
  "style-src 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  'img-src https: data:',
  "base-uri 'none'",
  "form-action 'none'"
].join('; ');

function isLocal(url) {
  return url.hostname === 'localhost' || url.hostname === '127.0.0.1';
}

function previewOriginsFor(env, url) {
  const origins = [];
  if (env.BUILDER_URL) {
    try {
      origins.push(new URL(env.BUILDER_URL).origin);
    } catch {
      // misconfigured BUILDER_URL: preview simply won't show content
    }
  }
  // While running `wrangler dev`, allow the locally served builder.
  if (isLocal(url)) origins.push('http://localhost:8080', 'http://127.0.0.1:8080');
  return origins;
}

function html(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': CSP,
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex',
      // The answer depends on who embeds the page, so caches must key on it.
      'cache-control': 'private, max-age=3600',
      vary: 'Referer, Sec-Fetch-Dest'
    }
  });
}

// Runs analytics after the response is sent. Without a ctx (tests) the
// returned promise is awaited instead.
function track(ctx, env, eventPromise) {
  const job = eventPromise.then((body) => sendEvent(env, body)).catch(() => {});
  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(job);
    return undefined;
  }
  return job;
}

export default {
  async fetch(request, env = {}, ctx) {
    const url = new URL(request.url);

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    }

    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } });
    }

    if (url.pathname === '/' && env.BUILDER_URL) {
      return Response.redirect(env.BUILDER_URL, 302);
    }

    if (url.pathname !== '/b') {
      return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    }

    const referer = request.headers.get('referer');
    const mode = decideDisplay({
      dest: request.headers.get('sec-fetch-dest'),
      referer,
      previewOrigins: previewOriginsFor(env, url)
    });
    const analytics = isAnalyticsEnabled(env) && request.method === 'GET';
    const common = { country: request.cf?.country, origin: url.origin };

    if (mode !== 'content') {
      if (analytics) await track(ctx, env, buildViewEvent({ source: 'notice', settings: null, ...common }));
      return html(renderNotice(env.BUILDER_URL));
    }

    const payload = url.searchParams.get('d');
    const settings = await decodeSettings(payload);
    // Builder previews reload on every edit, so only NetFree views are counted.
    if (analytics && isNetFreeOrigin(referer)) {
      await track(ctx, env, buildViewEvent({ source: 'netfree', settings, payload, ...common }));
    }
    return html(renderBlockPage(settings));
  }
};
