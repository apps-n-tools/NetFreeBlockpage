import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CSS_TARGETS, findRule, appendRule } from '../site/js/css-helper.js';

test('findRule finds an exact top-level rule', () => {
  const css = 'body{margin:0}\n.title {\n  color: red;\n}\n.msg{x:1}';
  const r = findRule(css, '.title');
  assert.equal(css.slice(r.start, r.end), '.title {\n  color: red;\n}');
  assert.equal(css.slice(findRule(css, 'body').start, findRule(css, 'body').end), 'body{margin:0}');
});

test('findRule ignores look-alike selectors', () => {
  for (const css of ['.title::after{}', '.style-dark .title{}', '.titles{}', '.subtitle{}', '.title:hover{}']) {
    assert.equal(findRule(css, '.title'), null, css);
  }
});

test('findRule sees rules after comments', () => {
  const css = '/* big */ .title{font-size:4rem}';
  assert.equal(css.slice(findRule(css, '.title').start).startsWith('.title{'), true);
});

test('appendRule adds a rule and returns the declarations range', () => {
  const first = appendRule('', '.title', ['font-size: 3rem']);
  assert.equal(first.css, '.title {\n  font-size: 3rem;\n}\n');
  assert.equal(first.css.slice(first.start, first.end), 'font-size: 3rem;');

  const second = appendRule('body{margin:0}  \n', '.msg', ['color: red', 'margin: 0']);
  assert.equal(second.css, 'body{margin:0}\n\n.msg {\n  color: red;\n  margin: 0;\n}\n');
  assert.equal(second.css.slice(second.start, second.end), 'color: red;\n  margin: 0;');
});

test('every target selector exists in the block page markup', () => {
  const render = readFileSync(new URL('../site/js/render.js', import.meta.url), 'utf8');
  for (const { selector } of CSS_TARGETS) {
    if (selector === 'body') continue;
    assert.ok(render.includes(`class="${selector.slice(1)}"`), selector);
  }
});
