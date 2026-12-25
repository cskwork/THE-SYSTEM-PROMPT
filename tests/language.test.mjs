// Which language opens, and which part of the page the language link leads to.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { placeAt } from '../docs/js/language-link.mjs';

const source = readFileSync(new URL('../docs/js/lang.js', import.meta.url), 'utf8');
const site = 'https://example.org/';

function open({ page = 'en', saved, browser = 'ko-KR', referrer = '', visit = 'navigate', blocked = false } = {}) {
  let went = null;
  const store = { lang: saved };
  vm.runInNewContext(source, {
    document: { documentElement: { lang: page }, referrer, querySelector: () => ({ href: `${site}ko.html` }) },
    location: { origin: 'https://example.org', search: '?a=1', hash: '#install', replace: (url) => { went = url; } },
    localStorage: {
      getItem: (key) => { if (blocked) throw new Error('denied'); return store[key] ?? null; },
      setItem: (key, value) => { store[key] = value; },
    },
    navigator: { language: browser },
    performance: { getEntriesByType: () => [{ type: visit }] },
  });
  return { went, saved: store.lang };
}

test('a remembered choice opens again, with the part that was asked for', () => {
  assert.equal(open({ saved: 'ko', browser: 'en-US' }).went, 'ko.html?a=1#install');
  assert.equal(open({ saved: 'en' }).went, null);
});

test('before any choice the browser language decides', () => {
  assert.equal(open().went, 'ko.html?a=1#install');
  assert.equal(open({ browser: 'en-GB' }).went, null);
  assert.equal(open({ browser: 'kok-IN' }).went, null);
});

test('English pressed on a Korean page stays English, also in a new tab', () => {
  assert.deepEqual(open({ saved: 'ko', referrer: `${site}evidence-ko.html` }), { went: null, saved: 'en' });
  assert.equal(open({ saved: 'ko', referrer: 'https://elsewhere.org/ko.html' }).went, 'ko.html?a=1#install');
});

test('Back, a Korean page and blocked storage never bounce the reader', () => {
  assert.equal(open({ saved: 'ko', visit: 'back_forward' }).went, null);
  assert.equal(open({ page: 'ko', saved: 'en' }).went, null);
  assert.equal(open({ blocked: true }).went, null);
});

test('the language link leads to the last part above the line, or to the top', () => {
  const places = [{ id: 'habits', top: -900 }, { id: 'verification-1', top: 80 }, { id: 'verification-2', top: 500 }];
  assert.equal(placeAt(places, 240), 'verification-1');
  assert.equal(placeAt([{ id: 'habits', top: 800 }], 240), '');
});
