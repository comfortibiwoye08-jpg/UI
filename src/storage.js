// Saves and restores state in the browser's localStorage.
// Storage can be unavailable (private mode, blocked cookies), so every call is guarded.

import { createInitialState, FILTERS } from './store.js';

const STORAGE_KEY = 'ui-starter:state';

export function parseState(raw) {
  if (!raw) return createInitialState();
  try {
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.tasks)) return createInitialState();
    const tasks = data.tasks
      .filter((task) => task && typeof task.title === 'string')
      .map((task, index) => ({
        id: Number.isInteger(task.id) ? task.id : index + 1,
        title: task.title,
        done: Boolean(task.done),
      }));
    const highestId = tasks.reduce((max, task) => Math.max(max, task.id), 0);
    return createInitialState({
      tasks,
      filter: FILTERS.includes(data.filter) ? data.filter : 'all',
      nextId: highestId + 1,
    });
  } catch {
    return createInitialState();
  }
}

export function loadState(storage = globalThis.localStorage) {
  try {
    return parseState(storage.getItem(STORAGE_KEY));
  } catch {
    return createInitialState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ tasks: state.tasks, filter: state.filter })
    );
    return true;
  } catch {
    return false;
  }
}
