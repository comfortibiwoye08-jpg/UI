// Draws the task list from state. Text is always set with textContent,
// so task titles can never be interpreted as HTML.

import { countTasks, visibleTasks } from './store.js';

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  children.forEach((child) => node.append(child));
  return node;
}

export function summaryText({ total, active, done }) {
  if (total === 0) return 'Nothing here yet. Add your first task above.';
  const noun = active === 1 ? 'task' : 'tasks';
  return `${active} ${noun} left, ${done} done`;
}

function renderTask(task, actions) {
  const checkbox = el('input', { type: 'checkbox', checked: task.done });
  checkbox.addEventListener('change', () => actions.toggle(task.id));

  const title = el('span', { className: 'task-title', textContent: task.title });
  const label = el('label', { className: 'task-label' }, [checkbox, title]);

  const remove = el('button', {
    type: 'button',
    className: 'task-remove',
    textContent: 'Remove',
  });
  remove.setAttribute('aria-label', `Remove ${task.title}`);
  remove.addEventListener('click', () => actions.remove(task.id));

  const item = el('li', { className: task.done ? 'task is-done' : 'task' }, [label, remove]);
  return item;
}

export function render(view, state, actions) {
  const tasks = visibleTasks(state);
  view.list.replaceChildren(...tasks.map((task) => renderTask(task, actions)));

  const counts = countTasks(state);
  view.summary.textContent = summaryText(counts);
  view.clearDone.hidden = counts.done === 0;

  view.filters.forEach((button) => {
    const selected = button.dataset.filter === state.filter;
    button.setAttribute('aria-pressed', String(selected));
  });
}
