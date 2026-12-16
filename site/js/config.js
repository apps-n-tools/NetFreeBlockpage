// Where the block page Worker lives. Must match the Worker deployed with
// `npm run deploy:worker` (name in wrangler.jsonc + your workers.dev subdomain).
const PRODUCTION_WORKER = 'https://netfree-blockpage.toolsandapps05.workers.dev';
const LOCAL_WORKER = 'http://localhost:8787';

const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);

// Google Tag Manager container for the builder. Empty = analytics off.
// Never loaded from localhost. The container's GA4 tag (G-NJDDW06HRX) is
// also used by the block page Worker (GA_MEASUREMENT_ID in wrangler.jsonc
// + GA_API_SECRET as a Worker secret).
const GTM_CONTAINER = 'GTM-PQ8XQXQS';
export const GTM_ID = isLocal ? '' : GTM_CONTAINER;

export const BLOCKPAGE_ORIGIN = isLocal ? LOCAL_WORKER : PRODUCTION_WORKER;
export const BLOCKPAGE_URL = `${BLOCKPAGE_ORIGIN}/b`;

// NetFree's personal filter settings page. `?url=` pre-fills the address to
// open, which must be the full https:// origin.
export const NETFREE_SETTINGS_URL = 'https://netfree.link/app/#/user/filter-settings';
export const NETFREE_OPEN_URL = `${NETFREE_SETTINGS_URL}?url=${BLOCKPAGE_ORIGIN}`;
