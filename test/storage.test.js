import { test } from 'node:test';
import assert from 'node:assert/strict';

import { addTask, createInitialState, setFilter, toggleTask } from '../src/store.js';
import { loadState, parseState, saveState } from '../src/storage.js';
import { nextTheme, preferredTheme } from '../src/theme.js';
import { summaryText } from '../src/render.js';

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

const brokenStorage = {
  getItem() {
    throw new Error('blocked');
  },
  setItem() {
    throw new Error('blocked');
  },
};

test('state survives a save and load round trip', () => {
  const storage = fakeStorage();
  let state = addTask(addTask(createInitialState(), 'One'), 'Two');
  state = setFilter(toggleTask(state, 1), 'active');

  assert.equal(saveState(state, storage), true);
  assert.deepEqual(loadState(storage), state);
});

test('parseState falls back to an empty state on bad input', () => {
  const empty = createInitialState();
  assert.deepEqual(parseState(null), empty);
  assert.deepEqual(parseState('not json'), empty);
  assert.deepEqual(parseState('{"tasks":"nope"}'), empty);
});

test('parseState drops malformed tasks and unknown filters', () => {
  const raw = JSON.stringify({
    tasks: [{ id: 4, title: 'Keep', done: 1 }, { id: 5 }, null],
    filter: 'sideways',
  });
  assert.deepEqual(parseState(raw), {
    tasks: [{ id: 4, title: 'Keep', done: true }],
    filter: 'all',
    nextId: 5,
  });
});

test('storage failures do not throw', () => {
  assert.deepEqual(loadState(brokenStorage), createInitialState());
  assert.equal(saveState(createInitialState(), brokenStorage), false);
});

test('theme helpers pick and flip themes', () => {
  assert.equal(nextTheme('light'), 'dark');
  assert.equal(nextTheme('dark'), 'light');

  const prefersDark = () => ({ matches: true });
  const prefersLight = () => ({ matches: false });
  assert.equal(preferredTheme(fakeStorage({ 'ui-starter:theme': 'light' }), prefersDark), 'light');
  assert.equal(preferredTheme(fakeStorage(), prefersDark), 'dark');
  assert.equal(preferredTheme(brokenStorage, prefersLight), 'light');
});

test('summaryText describes the list', () => {
  assert.match(summaryText({ total: 0, active: 0, done: 0 }), /Nothing here yet/);
  assert.equal(summaryText({ total: 3, active: 1, done: 2 }), '1 task left, 2 done');
  assert.equal(summaryText({ total: 2, active: 2, done: 0 }), '2 tasks left, 0 done');
});
