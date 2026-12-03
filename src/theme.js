// Light and dark theme handling. The chosen theme is written to
// <html data-theme="..."> and styles.css does the rest.

const THEME_KEY = 'ui-starter:theme';
export const THEMES = ['light', 'dark'];

export function nextTheme(current) {
  return current === 'dark' ? 'light' : 'dark';
}

export function preferredTheme(storage = globalThis.localStorage, media = globalThis.matchMedia) {
  try {
    const saved = storage.getItem(THEME_KEY);
    if (THEMES.includes(saved)) return saved;
  } catch {
    // Fall through to the system preference.
  }
  try {
    return media('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme, root = document.documentElement, storage = globalThis.localStorage) {
  root.dataset.theme = theme;
  try {
    storage.setItem(THEME_KEY, theme);
  } catch {
    // The theme still applies for this visit.
  }
  return theme;
}
