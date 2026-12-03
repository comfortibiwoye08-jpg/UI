import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  addTask,
  clearDone,
  countTasks,
  createInitialState,
  createStore,
  removeTask,
  setFilter,
  toggleTask,
  visibleTasks,
} from '../src/store.js';

function stateWith(...titles) {
  return titles.reduce(addTask, createInitialState());
}

test('addTask appends a trimmed task with a fresh id', () => {
  const state = stateWith('  Write docs  ', 'Ship it');
  assert.deepEqual(state.tasks, [
    { id: 1, title: 'Write docs', done: false },
    { id: 2, title: 'Ship it', done: false },
  ]);
  assert.equal(state.nextId, 3);
});

test('addTask ignores blank titles', () => {
  const state = createInitialState();
  assert.equal(addTask(state, '   '), state);
  assert.equal(addTask(state, undefined), state);
});

test('toggleTask flips only the matching task', () => {
  const state = toggleTask(stateWith('One', 'Two'), 2);
  assert.deepEqual(state.tasks.map((task) => task.done), [false, true]);
  assert.equal(toggleTask(state, 2).tasks[1].done, false);
});

test('removeTask and clearDone drop the right tasks', () => {
  const state = toggleTask(stateWith('One', 'Two', 'Three'), 1);
  assert.deepEqual(removeTask(state, 2).tasks.map((task) => task.title), ['One', 'Three']);
  assert.deepEqual(clearDone(state).tasks.map((task) => task.title), ['Two', 'Three']);
});

test('ids are not reused after a task is removed', () => {
  const state = addTask(removeTask(stateWith('One', 'Two'), 2), 'Three');
  assert.deepEqual(state.tasks.map((task) => task.id), [1, 3]);
});

test('setFilter accepts known filters and rejects others', () => {
  const state = createInitialState();
  assert.equal(setFilter(state, 'done').filter, 'done');
  assert.equal(setFilter(state, 'nonsense'), state);
});

test('visibleTasks follows the current filter', () => {
  const state = toggleTask(stateWith('One', 'Two'), 1);
  assert.equal(visibleTasks(state).length, 2);
  assert.deepEqual(visibleTasks(setFilter(state, 'active')).map((task) => task.title), ['Two']);
  assert.deepEqual(visibleTasks(setFilter(state, 'done')).map((task) => task.title), ['One']);
});

test('countTasks reports totals', () => {
  const state = toggleTask(stateWith('One', 'Two', 'Three'), 3);
  assert.deepEqual(countTasks(state), { total: 3, done: 1, active: 2 });
});

test('createStore notifies subscribers only when state changes', () => {
  const store = createStore();
  const seen = [];
  const unsubscribe = store.subscribe((state) => seen.push(state.tasks.length));

  store.update(addTask, 'One');
  store.update(addTask, '   ');
  store.update(addTask, 'Two');
  unsubscribe();
  store.update(addTask, 'Three');

  assert.deepEqual(seen, [1, 2]);
  assert.equal(store.getState().tasks.length, 3);
});
