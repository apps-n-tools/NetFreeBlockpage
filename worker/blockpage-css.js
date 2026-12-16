// CSS inlined into every block page so a view costs a single request.
// Built-in styles go in a cascade layer: unlayered custom CSS always wins
// over them, regardless of selector specificity.
import { cssFor, formatRules, NOTICE_CSS } from '../site/js/style-css.js';

export function blockpageCss(style) {
  return `@layer base {\n${cssFor(style)}\n}`;
}

export const NOTICE_PAGE_CSS = `@layer base {\n${cssFor('clean')}\n\n${formatRules(NOTICE_CSS)}\n}`;
