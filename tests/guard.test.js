import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideDisplay, isNetFreeOrigin } from '../worker/guard.js';

const BUILDER = 'https://user.github.io';
const run = (o) => decideDisplay({ dest: 'iframe', referer: '', previewOrigins: [BUILDER], ...o });

test('NetFree iframe (real headers) -> content', () => {
  assert.equal(run({ referer: 'https://netfree.link/' }), 'content');
  assert.equal(run({ referer: 'https://www.netfree.link/block/external-url?url=x' }), 'content');
});

test('builder preview iframe -> content', () => {
  assert.equal(run({ referer: BUILDER + '/' }), 'content');
  assert.equal(run({ referer: BUILDER + '/NetFreeBlockpage/' }), 'content');
});

test('opened directly (not an iframe) -> notice', () => {
  assert.equal(run({ dest: 'document', referer: 'https://netfree.link/' }), 'notice');
});

test('missing or unusable referer -> notice', () => {
  assert.equal(run({}), 'notice');
  assert.equal(run({ referer: 'garbage' }), 'notice');
});

test('other sites and look-alikes -> notice', () => {
  assert.equal(run({ referer: 'https://example.com/' }), 'notice');
  assert.equal(run({ referer: 'https://evilnetfree.link/' }), 'notice');
  assert.equal(run({ referer: 'https://netfree.link.evil.com/' }), 'notice');
  assert.equal(run({ referer: 'https://other.github.io/' }), 'notice');
});

test('old browsers without Sec-Fetch-Dest rely on the referer', () => {
  assert.equal(run({ dest: null, referer: 'https://netfree.link/' }), 'content');
  assert.equal(run({ dest: null, referer: 'https://example.com/' }), 'notice');
});

test('isNetFreeOrigin', () => {
  assert.equal(isNetFreeOrigin('https://netfree.link'), true);
  assert.equal(isNetFreeOrigin('https://NETFREE.LINK'), true);
  assert.equal(isNetFreeOrigin('ftp://netfree.link'), false);
  assert.equal(isNetFreeOrigin('garbage'), false);
});
