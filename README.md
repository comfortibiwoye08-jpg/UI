# UI

A small web UI starter with no dependencies and no build step: a task list with
filters, state saved in the browser, and a light/dark theme.

## Run it

The page uses JavaScript modules, which browsers only load from a web server,
so opening `index.html` directly from disk will not work. Start a local server
from this folder instead:

```
npm start
```

Then open http://localhost:8000. (`npm start` runs `python3 -m http.server 8000`;
any static file server works.)

## Test it

```
npm test
```

Tests use Node's built-in test runner (Node 20 or newer) and cover the state
logic, saving and loading, and the theme helpers.

## How it is organized

| File | What it does |
| --- | --- |
| `index.html` | The page markup |
| `styles.css` | Styles, including the light and dark themes |
| `src/store.js` | Task state and the pure functions that change it |
| `src/storage.js` | Saves and restores state in `localStorage` |
| `src/theme.js` | Picks, applies and remembers the theme |
| `src/render.js` | Draws the task list from state |
| `src/main.js` | Wires everything to the page |
| `test/` | Tests for the modules above |

State changes flow one way: an event calls `store.update(...)`, the store
notifies its subscribers, and the subscriber saves the state and redraws the
list.
