// Entry point: connects the store, storage, theme and renderer to the page.

import {
  addTask,
  clearDone,
  createStore,
  removeTask,
  setFilter,
  toggleTask,
} from './store.js';
import { loadState, saveState } from './storage.js';
import { applyTheme, nextTheme, preferredTheme } from './theme.js';
import { render } from './render.js';

const view = {
  form: document.querySelector('#task-form'),
  input: document.querySelector('#task-input'),
  list: document.querySelector('#task-list'),
  summary: document.querySelector('#task-summary'),
  clearDone: document.querySelector('#clear-done'),
  filters: [...document.querySelectorAll('[data-filter]')],
  themeToggle: document.querySelector('#theme-toggle'),
};

const store = createStore(loadState());

const actions = {
  toggle: (id) => store.update(toggleTask, id),
  remove: (id) => store.update(removeTask, id),
};

store.subscribe((state) => {
  saveState(state);
  render(view, state, actions);
});

view.form.addEventListener('submit', (event) => {
  event.preventDefault();
  store.update(addTask, view.input.value);
  view.input.value = '';
  view.input.focus();
});

view.filters.forEach((button) => {
  button.addEventListener('click', () => store.update(setFilter, button.dataset.filter));
});

view.clearDone.addEventListener('click', () => store.update(clearDone));

let theme = applyTheme(preferredTheme());
view.themeToggle.addEventListener('click', () => {
  theme = applyTheme(nextTheme(theme));
});

render(view, store.getState(), actions);
