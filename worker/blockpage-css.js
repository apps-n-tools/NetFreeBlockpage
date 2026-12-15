// Block page CSS, inlined into every page so a view costs a single request.
// NetFree overlays its logo on the top-left corner (about 200x55px), so
// layouts keep their content clear of the top edge.
export const BLOCKPAGE_CSS = `
*,*::before,*::after{box-sizing:border-box}
html,body{height:100%;margin:0}
body{font-family:'Assistant',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;background:var(--bg);color:var(--fg)}
.page{min-height:100%;display:flex;flex-direction:column}
.bar{display:none}
.content{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:72px 1.5rem 2rem;text-align:center}
.logo{max-height:96px;max-width:min(320px,80%);object-fit:contain}
.title{margin:0;font-size:clamp(1.8rem,5vw,3.2rem);font-weight:700;line-height:1.15}
.msg{margin:0;max-width:40em;font-size:clamp(1rem,2.4vw,1.35rem);line-height:1.6;opacity:.85;white-space:pre-line}
.contact{margin:.5rem 0 0;padding:.6em 1.3em;border-radius:999px;border:2px solid var(--accent);font-weight:600;user-select:all}

.style-clean .title::after{content:'';display:block;width:3rem;height:4px;margin:1rem auto 0;border-radius:2px;background:var(--accent)}

body.style-dark{background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 60%),var(--bg)}
.style-dark .title{text-shadow:0 0 28px color-mix(in srgb,var(--accent) 55%,transparent)}

.style-card .page{justify-content:center;padding:72px 1.5rem 1.5rem}
.style-card .content{flex:0 0 auto;width:min(560px,100%);margin:0 auto;padding:2.5rem 2rem;border-top:6px solid var(--accent);border-radius:20px;background:color-mix(in srgb,var(--bg) 20%,#fff);box-shadow:0 20px 50px rgba(15,23,42,.15)}

body.style-gradient{background:linear-gradient(135deg,var(--bg),var(--accent))}
.style-gradient .title{font-size:clamp(2.2rem,6vw,4rem)}
.style-gradient .contact{border-color:var(--fg)}

.style-office .bar{display:block;height:64px;background:var(--accent)}
.style-office .content{width:100%;max-width:760px;margin:0 auto;padding-top:2.5rem;align-items:flex-start;text-align:start}
.style-office .logo{max-height:120px}
.style-office .title{font-size:clamp(1.6rem,4vw,2.4rem)}
.style-office .contact{border-radius:6px}

.notice{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;padding:2rem;text-align:center;font-size:1.05rem;color:#334155;background:#f8fafc}
.notice p{margin:0}
.notice a{margin-top:1rem;color:#2563eb}
`;
