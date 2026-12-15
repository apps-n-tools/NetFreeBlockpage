// Decides whether the block page may show its custom content.
//
// NetFree shows custom block pages through
//   https://netfree.link/block/external-url?url=<our link>
// which loads our page in a sandboxed iframe. Verified request headers:
//   Sec-Fetch-Dest: iframe
//   Referer: https://netfree.link/
// The builder preview is an iframe on the builder's own origin.

export function isNetFreeOrigin(origin) {
  let url;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  const host = url.hostname.toLowerCase();
  return host === 'netfree.link' || host.endsWith('.netfree.link');
}

function originOf(urlString) {
  try {
    const origin = new URL(urlString).origin;
    return origin === 'null' ? null : origin;
  } catch {
    return null;
  }
}

// dest: Sec-Fetch-Dest header (may be missing in old browsers)
// referer: Referer header
// previewOrigins: origins whose iframes may show content (the builder)
export function decideDisplay({ dest, referer, previewOrigins = [] }) {
  if (dest && dest !== 'iframe') return 'notice';
  const parent = referer ? originOf(referer) : null;
  if (!parent) return 'notice';
  if (isNetFreeOrigin(parent)) return 'content';
  return previewOrigins.includes(parent) ? 'content' : 'notice';
}
