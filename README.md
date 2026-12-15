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
| `site/` | GitHub Pages | The builder: form, styles, live preview (same sandbox as NetFree), copyable value |
| `worker/` | Cloudflare Worker (free plan) | Renders `/b?d=<settings>` to plain HTML + CSS |
| `site/js/settings.js` | shared | Validates settings and packs them into the compressed `d=` parameter |

The Worker only shows the custom content when the request is an iframe embedded
by `netfree.link` or by the builder's preview. Opened anywhere else, it shows a
short notice instead.

Users must also open the Worker's domain in their NetFree personal filter
settings (NetFree only displays pages that are open). The builder explains this.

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

## Diagnostics

`tools/netfree-probe/worker.js` is a throwaway Worker that reports what a page
can do inside NetFree (scripts, CSS, images) and which headers NetFree sends.

Not affiliated with NetFree.
