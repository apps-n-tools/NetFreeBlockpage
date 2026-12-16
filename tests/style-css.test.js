import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cssFor, declarationsFor } from '../site/js/style-css.js';
import { STYLE_IDS } from '../site/js/presets.js';
import { renderBlockPage, renderNotice } from '../site/js/render.js';
import { sanitize } from '../site/js/settings.js';

test('cssFor includes base rules and only the chosen style', () => {
  const card = cssFor('card');
  assert.match(card, /^\.content \{\n  flex: 1;/m);
  assert.match(card, /^\.style-card \.content \{/m);
  assert.doesNotMatch(card, /style-dark|style-office/);
  assert.match(cssFor('dark'), /^body\.style-dark \{/m);
});

test('declarationsFor merges base and style, style values win', () => {
  const decls = declarationsFor('card', '.content');
  assert.ok(decls.includes('display: flex'));
  assert.ok(decls.includes('border-radius: 20px'));
  assert.ok(decls.includes('padding: 2.5rem 2rem'));
  assert.ok(!decls.includes('padding: 72px 1.5rem 2rem'));
  assert.equal(decls.filter((d) => d.startsWith('flex:')).length, 1);
  assert.deepEqual(declarationsFor('clean', '.nothing'), []);
});

test('every style renders with braces balanced', () => {
  for (const style of STYLE_IDS) {
    const css = cssFor(style);
    assert.equal(css.split('{').length, css.split('}').length, style);
  }
});

test('built-in CSS is layered and custom CSS comes after it, unlayered', () => {
  const html = renderBlockPage(sanitize({ s: 'card', x: '.content{border-radius:0}' }));
  const layer = html.indexOf('@layer base {');
  const custom = html.indexOf('.content{border-radius:0}');
  assert.ok(layer > -1 && custom > layer);
  assert.ok(html.indexOf('}\n', html.lastIndexOf('box-shadow')) < custom);
  assert.match(renderNotice('https://b.example/'), /@layer base \{[\s\S]*\.notice \{/);
});
