// Task state and the pure functions that change it.
// Nothing in this file touches the DOM, so it runs the same in a browser and in Node tests.

export const FILTERS = ['all', 'active', 'done'];

export function createInitialState(overrides = {}) {
  return { tasks: [], filter: 'all', nextId: 1, ...overrides };
}

export function addTask(state, title) {
  const trimmed = String(title ?? '').trim();
  if (!trimmed) return state;
  const task = { id: state.nextId, title: trimmed, done: false };
  return { ...state, tasks: [...state.tasks, task], nextId: state.nextId + 1 };
}

export function toggleTask(state, id) {
  return {
    ...state,
    tasks: state.tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    ),
  };
}

export function removeTask(state, id) {
  return { ...state, tasks: state.tasks.filter((task) => task.id !== id) };
}

export function clearDone(state) {
  return { ...state, tasks: state.tasks.filter((task) => !task.done) };
}

export function setFilter(state, filter) {
  if (!FILTERS.includes(filter)) return state;
  return { ...state, filter };
}

export function visibleTasks(state) {
  if (state.filter === 'active') return state.tasks.filter((task) => !task.done);
  if (state.filter === 'done') return state.tasks.filter((task) => task.done);
  return state.tasks;
}

export function countTasks(state) {
  const done = state.tasks.filter((task) => task.done).length;
  return { total: state.tasks.length, done, active: state.tasks.length - done };
}

// A small observable container: update() applies one of the functions above
// and notifies every subscriber with the new state.
export function createStore(initialState = createInitialState()) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState: () => state,
    update(change, ...args) {
      const next = change(state, ...args);
      if (next === state) return state;
      state = next;
      listeners.forEach((listener) => listener(state));
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
