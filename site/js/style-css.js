// Block page CSS as data, shared by the Worker (renders it) and the builder
// (shows it, and pre-fills the CSS element picker with the chosen style's rules).
//
// Rules are [selector, [declarations]]. Style rules use the element selector
// only; cssFor() scopes them to the style (".style-dark .title",
// "body.style-dark"). NetFree overlays its logo on the top-left corner
// (about 200x55px), so layouts keep their content clear of the top edge.

const BASE_RULES = [
  ['*, *::before, *::after', ['box-sizing: border-box']],
  ['html, body', ['height: 100%', 'margin: 0']],
  ['body', ["font-family: 'Assistant', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif", 'background: var(--bg)', 'color: var(--fg)']],
  ['.page', ['min-height: 100%', 'display: flex', 'flex-direction: column']],
  ['.bar', ['display: none']],
  ['.content', ['flex: 1', 'display: flex', 'flex-direction: column', 'align-items: center', 'justify-content: center', 'gap: 1rem', 'padding: 72px 1.5rem 2rem', 'text-align: center']],
  ['.logo', ['max-height: 96px', 'max-width: min(320px, 80%)', 'object-fit: contain']],
  ['.title', ['margin: 0', 'font-size: clamp(1.8rem, 5vw, 3.2rem)', 'font-weight: 700', 'line-height: 1.15']],
  ['.msg', ['margin: 0', 'max-width: 40em', 'font-size: clamp(1rem, 2.4vw, 1.35rem)', 'line-height: 1.6', 'opacity: 0.85', 'white-space: pre-line']],
  ['.contact', ['margin: 0.5rem 0 0', 'padding: 0.6em 1.3em', 'border-radius: 999px', 'border: 2px solid var(--accent)', 'font-weight: 600', 'user-select: all']]
];

const STYLE_RULES = {
  clean: [
    ['.title::after', ["content: ''", 'display: block', 'width: 3rem', 'height: 4px', 'margin: 1rem auto 0', 'border-radius: 2px', 'background: var(--accent)']]
  ],
  dark: [
    ['body', ['background: radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 60%), var(--bg)']],
    ['.title', ['text-shadow: 0 0 28px color-mix(in srgb, var(--accent) 55%, transparent)']]
  ],
  card: [
    ['.page', ['justify-content: center', 'padding: 72px 1.5rem 1.5rem']],
    ['.content', ['flex: 0 0 auto', 'width: min(560px, 100%)', 'margin: 0 auto', 'padding: 2.5rem 2rem', 'border-top: 6px solid var(--accent)', 'border-radius: 20px', 'background: color-mix(in srgb, var(--bg) 20%, #fff)', 'box-shadow: 0 20px 50px rgba(15, 23, 42, 0.15)']]
  ],
  gradient: [
    ['body', ['background: linear-gradient(135deg, var(--bg), var(--accent))']],
    ['.title', ['font-size: clamp(2.2rem, 6vw, 4rem)']],
    ['.contact', ['border-color: var(--fg)']]
  ],
  office: [
    ['.bar', ['display: block', 'height: 64px', 'background: var(--accent)']],
    ['.content', ['width: 100%', 'max-width: 760px', 'margin: 0 auto', 'padding-top: 2.5rem', 'align-items: flex-start', 'text-align: start']],
    ['.logo', ['max-height: 120px']],
    ['.title', ['font-size: clamp(1.6rem, 4vw, 2.4rem)']],
    ['.contact', ['border-radius: 6px']]
  ]
};

export const NOTICE_CSS = [
  ['.notice', ['min-height: 100%', 'display: flex', 'flex-direction: column', 'align-items: center', 'justify-content: center', 'gap: 0.5rem', 'padding: 2rem', 'text-align: center', 'font-size: 1.05rem', 'color: #334155', 'background: #f8fafc']],
  ['.notice p', ['margin: 0']],
  ['.notice a', ['margin-top: 1rem', 'color: #2563eb']]
];

function scope(style, selector) {
  return selector === 'body' ? `body.style-${style}` : `.style-${style} ${selector}`;
}

export function formatRules(rules) {
  return rules.map(([sel, decls]) => `${sel} {\n${decls.map((d) => `  ${d};`).join('\n')}\n}`).join('\n\n');
}

function styleRules(style) {
  return STYLE_RULES[style] || [];
}

// Full CSS for a page in the given style (base + that style only), readable.
export function cssFor(style) {
  const scoped = styleRules(style).map(([sel, decls]) => [scope(style, sel), decls]);
  return formatRules([...BASE_RULES, ...scoped]);
}

// The declarations that apply to `selector` in `style` (base, then the
// style's overrides), merged by property so each property appears once.
export function declarationsFor(style, selector) {
  const merged = new Map();
  for (const [sel, decls] of [...BASE_RULES, ...styleRules(style)]) {
    if (sel !== selector) continue;
    for (const decl of decls) merged.set(decl.slice(0, decl.indexOf(':')).trim(), decl);
  }
  return [...merged.values()];
}
