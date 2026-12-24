// Runs docs/archive/level.js against a small stand-in for the page: does a card that is taller
// than the screen get read before the walk moves on?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../docs/archive/level.js', import.meta.url), 'utf8');

function element(extra = {}) {
  const on = {};
  const classes = new Set();
  return {
    dataset: {},
    style: { setProperty() {}, removeProperty() {} },
    classList: {
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      toggle: (name, want) => (want ? classes.add(name) : classes.delete(name)),
    },
    setAttribute() {}, removeAttribute() {}, focus() {},
    addEventListener: (type, listener) => { on[type] = listener; },
    fire: (type, event = {}) => on[type]({ preventDefault() {}, ...event }),
    ...extra,
  };
}

function walk() {
  const heading = element({ textContent: 'Name' });
  const stations = Array.from({ length: 9 }, () => element({
    scrollTop: 0,
    clientHeight: 100,
    scrollHeight: 100,
    querySelector: () => heading,
    scrollBy({ top }) { this.scrollTop = Math.max(0, Math.min(this.scrollHeight - this.clientHeight, this.scrollTop + top)); },
  }));
  stations[0].scrollHeight = 250;
  const parts = {
    '.where': element(), '.nav.prev': element(), '.nav.next': element(), '.flat-toggle': element(), '.skip': element(),
  };
  const world = element({ querySelectorAll: () => stations });
  const document = element({
    body: element(), getElementById: () => world, querySelector: (name) => parts[name], querySelectorAll: () => [],
  });
  vm.runInNewContext(source, {
    document,
    window: element(),
    location: { hash: '', pathname: '/' },
    history: {},
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: false }),
    innerWidth: 1280,
    setTimeout: (callback) => callback(),
    clearTimeout() {},
  });
  return { document, parts, stations, at: () => stations.findIndex((station) => station.dataset.dist === 0) };
}

const ways = {
  ArrowDown: ({ document }) => document.fire('keydown', { key: 'ArrowDown' }),
  PageDown: ({ document }) => document.fire('keydown', { key: 'PageDown' }),
  Space: ({ document }) => document.fire('keydown', { key: ' ' }),
  'Next button': ({ parts }) => parts['.nav.next'].fire('click'),
};

for (const [name, forward] of Object.entries(ways)) {
  test(`${name} reads a tall card to its end, then moves on`, () => {
    const page = walk();
    forward(page);
    assert.deepEqual([page.at(), page.stations[0].scrollTop], [0, 80]);
    forward(page);
    assert.deepEqual([page.at(), page.stations[0].scrollTop], [0, 150]);
    forward(page);
    assert.equal(page.at(), 1);
  });
}

test('going back scrolls a tall card up before leaving it', () => {
  const page = walk();
  page.document.fire('keydown', { key: 'ArrowDown' });
  page.document.fire('keydown', { key: 'ArrowUp' });
  assert.deepEqual([page.at(), page.stations[0].scrollTop], [0, 0]);
});
