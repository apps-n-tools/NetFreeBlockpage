# NetFree Custom Block Page

A free, stateless builder for [NetFree custom block pages](https://netfree.link/wiki/Custom_blocking_page).
Pick a style, customize it, and paste the generated value into NetFree.
Every setting lives inside the link; there is no database.

## How it works

NetFree shows a custom block page by loading
`https://netfree.link/block/external-url?url=<your page>`, which puts your page in a
**sandboxed iframe with no scripts**. So the block page has to be complete HTML
when it arrives:

| Part | Where | What it does |
|------|-------|--------------|
| `site/` | GitHub Pages | The builder: form, styles, live preview (rendered in the page, same sandbox as NetFree), copyable value |
| `worker/` | Cloudflare Worker (free plan) | Serves `/b?d=<settings>` as plain HTML + CSS |
| `site/js/settings.js` | shared | Validates settings and packs them into the compressed `d=` parameter |
| `site/js/render.js` | shared | Builds the block page HTML: the Worker serves it, the builder previews it |

The Worker only shows the custom content when the request is an iframe embedded
by `netfree.link` or by a page on the builder's origin. Opened anywhere else, it
shows a short notice instead.

Users must also open the Worker's address in their NetFree personal filter
settings, in full with https:// (NetFree only displays pages that are open).
The builder explains this and links to the settings page with the address
already filled in.

## Develop

```bash
npm install          # installs wrangler (dev only)
npm test             # unit tests (Node 22+)
npm run dev:worker   # block page Worker on http://localhost:8787
npm run serve        # builder on http://localhost:8080 (uses the local Worker)
```

## Deploy

**Worker** (block pages):

```bash
npx wrangler login
npm run deploy:worker
```

If the Worker's address differs from the one in `site/js/config.js`
(`PRODUCTION_WORKER`), update it there. Set `BUILDER_URL` in `wrangler.jsonc`
to the GitHub Pages address.

**Builder** (GitHub Pages): in the repository's **Settings → Pages**, set
**Source** to **GitHub Actions**. Every push to `main` runs the tests and
publishes `site/`.

## Analytics (Google Analytics 4, optional)

Both parts report to one GA4 property. Nothing is sent until it is configured.

- **Builder:** Google Tag Manager (`GTM_CONTAINER` in `site/js/config.js`); events are pushed to the dataLayer: `select_style`, `copy`
  (`item`: `netfree_value` / `domain`), `load_existing` (`result`), `change_language`,
  `css_add_rule` (`selector`). Add GTM triggers + GA4 event tags for the ones you want in GA.
- **Block pages:** the page cannot run scripts, so the Worker sends a
  `blockpage_view` event through the Measurement Protocol after responding.
  Params: `source` (`netfree` / `notice`), `style`, `dir`, `has_logo`,
  `has_contact`, `has_css`, `country`. Builder previews are not counted. No IP
  and no page text are sent; the client id is a hash of the settings, so GA
  "users" ≈ distinct block pages in use.

Setup:

1. In GA4, create a property with a **Web** data stream and copy its
   measurement ID (`G-…`).
2. In that data stream, open **Measurement Protocol API secrets** and create a secret.
3. Put the GTM container in `site/js/config.js` (`GTM_CONTAINER`) and the GA4 measurement ID in
   `wrangler.jsonc` (`GA_MEASUREMENT_ID`).
4. `npx wrangler secret put GA_API_SECRET` (paste the secret when asked), then
   `npm run deploy:worker` and push to `main`.
5. To see the params in reports, register them as event-scoped
   **custom dimensions** (Admin → Custom definitions).

## Diagnostics

`tools/netfree-probe/worker.js` is a throwaway Worker that reports what a page
can do inside NetFree (scripts, CSS, images) and which headers NetFree sends.

Not affiliated with NetFree.
