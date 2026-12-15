// Where the block page Worker lives. Must match the Worker deployed with
// `npm run deploy:worker` (name in wrangler.jsonc + your workers.dev subdomain).
const PRODUCTION_WORKER = 'https://netfree-blockpage.toolsandapps05.workers.dev';
const LOCAL_WORKER = 'http://localhost:8787';

const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);

// Google Analytics 4 measurement ID (G-XXXXXXXXXX). Empty = analytics off.
// Never sent from localhost. The block page Worker uses the same ID
// (GA_MEASUREMENT_ID in wrangler.jsonc + GA_API_SECRET as a Worker secret).
const GA_ID = '';
export const GA_MEASUREMENT_ID = isLocal ? '' : GA_ID;

export const BLOCKPAGE_ORIGIN = isLocal ? LOCAL_WORKER : PRODUCTION_WORKER;
export const BLOCKPAGE_URL = `${BLOCKPAGE_ORIGIN}/b`;
export const BLOCKPAGE_HOST = new URL(BLOCKPAGE_ORIGIN).host;
