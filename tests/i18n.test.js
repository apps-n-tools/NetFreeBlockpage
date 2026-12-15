import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, pickLang, t } from '../site/js/i18n.js';

test('every key exists in both languages', () => {
  assert.deepEqual(Object.keys(STRINGS.he).sort(), Object.keys(STRINGS.en).sort());
});

test('pickLang prefers saved choice, then browser language', () => {
  assert.equal(pickLang('en', 'he-IL'), 'en');
  assert.equal(pickLang(null, 'he-IL'), 'he');
  assert.equal(pickLang(null, 'iw'), 'he');
  assert.equal(pickLang(null, 'en-US'), 'en');
  assert.equal(pickLang('xx', 'fr-FR'), 'en');
  assert.equal(pickLang(null, undefined), 'en');
});

test('t looks up, falls back, and fills variables', () => {
  assert.equal(t('he', 'copy'), STRINGS.he.copy);
  assert.equal(t('xx', 'copy'), STRINGS.en.copy);
  assert.equal(t('en', 'noSuchKey'), 'noSuchKey');
  assert.match(t('en', 'linkLength', { n: 42 }), /42/);
});
