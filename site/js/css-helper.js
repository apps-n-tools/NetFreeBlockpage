// Custom CSS helper: the block page elements users can style, and the logic
// for adding a rule or finding an existing one in the CSS text.

// Selectors match the markup in worker/render.js. `example` is used when the
// chosen style has no declarations for the element.
export const CSS_TARGETS = [
  { selector: 'body', example: 'background: #ffffff' },
  { selector: '.content', example: 'gap: 1.5rem' },
  { selector: '.logo', example: 'max-height: 140px' },
  { selector: '.title', example: 'font-size: 3.5rem' },
  { selector: '.msg', example: 'font-size: 1.25rem' },
  { selector: '.contact', example: 'border-radius: 8px' },
  { selector: '.bar', example: 'height: 80px' }
];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Finds a top-level rule whose selector is exactly `selector`
// (".title {" but not ".title::after {" or ".style-dark .title {").
// Returns { start, end } covering "selector { ... }", or null.
export function findRule(css, selector) {
  const pattern = new RegExp(`(^|\\}|\\*/)(\\s*)(${escapeRegExp(selector)})\\s*\\{`, 'g');
  for (const match of css.matchAll(pattern)) {
    const start = match.index + match[1].length + match[2].length;
    const close = css.indexOf('}', match.index + match[0].length);
    return { start, end: close === -1 ? css.length : close + 1 };
  }
  return null;
}

// Appends "selector {\n  decl;\n  decl;\n}" and returns the new text plus the
// range of the declarations, so they can be selected for editing.
export function appendRule(css, selector, declarations) {
  const prefix = css.trim() ? css.replace(/\s*$/, '') + '\n\n' : '';
  const head = `${selector} {\n  `;
  const body = declarations.map((d) => `${d};`).join('\n  ');
  const text = `${prefix}${head}${body}\n}\n`;
  const start = prefix.length + head.length;
  return { css: text, start, end: start + body.length };
}
