---
title: "FlyScope: A Single Page Application (SPA) Simulation"
subtitle: "Week 5 Task - Technical Report"
author: "Arpit Shah"
---

# 1. Introduction

FlyScope is a small travel booking application built as a Single Page Application using only HTML, CSS and vanilla JavaScript. The browser loads one HTML file once. After that, every page change (home, search results, place details, bookings, favorites, rewards, payment, help, settings) happens by JavaScript replacing the content of one container, without a full page reload. The goal was to show client-side routing, browser history control, DOM manipulation, state management, smooth transitions and error handling.

# 2. Project Plan

1. **Design the structure:** a sidebar navigation, a top bar with search, and one main container (`#view`) where all pages are drawn.
2. **Build the static shell** in `index.html` with the navigation, header, booking dialog and a `<template>` for the home page.
3. **Style everything** in `css/styles.css` with CSS variables, a responsive layout, light and dark themes, and an entry animation for pages.
4. **Write the JavaScript in small modules:** `data.js` (data and a simulated API), `store.js` (state), `router.js` (routing), `views.js` (pages) and `app.js` (start-up and events).
5. **Test and debug** the routes, back/forward buttons, forms, booking flow and error pages.
6. **Document** the architecture, decisions and problems.

# 3. Architecture and Folder Structure

```
flyscope-spa/
  index.html          main container, navigation, dialog, home template
  css/styles.css      layout, components, themes, transitions
  js/data.js          SVG scenes, places, simulated async API
  js/store.js         state (favorites, bookings, theme) + localStorage
  js/router.js        History API router
  js/views.js         one object per page: render() and mount()
  js/app.js           start-up, transitions, events, booking dialog
  docs/               this report
```

Each view has a `render(ctx)` function that returns HTML (it may be asynchronous) and an optional `mount()` function that attaches event listeners after the HTML is inserted. This keeps data, routing, state and presentation separate and easy to test.

# 4. Routing and Browser History

The router in `router.js` keeps a list of route patterns such as `/results/:type` and `/place/:id`. Patterns are compiled into regular expressions, so dynamic parts of the URL become parameters. Query strings (for example `?a=Bangkok&sort=p`) are read with `URLSearchParams`.

- Clicking a link or button calls `history.pushState`, so the address bar changes and a history entry is added, with no reload.
- The `popstate` event handles the browser back and forward buttons, so the correct view is shown again.
- Changing sort order uses `history.replaceState`, so the URL reflects the state without filling the history.
- Unknown URLs, and unknown ids such as `/place/xyz`, show a friendly 404 view.

URLs use the form `index.html#/bookings`. I chose hash-style URLs on purpose. Clean paths such as `/bookings` need a server that returns `index.html` for every path, and they fail when the project is opened directly from a folder or hosted on simple static hosting. Hash URLs still use the History API and work everywhere, including GitHub Pages.

# 5. State Management

`store.js` holds the application state (favorites, bookings, theme) in one object. `Store.set()` merges changes, saves them to `localStorage` inside `try/catch`, and notifies subscribers, for example the navigation badges that show booking and favorite counts. Because state lives in the store and not in the DOM, pages can be re-rendered at any time and still show the correct data. State also survives a page refresh.

# 6. Transitions and User Experience

When a route changes, a loading skeleton appears if content takes longer than 150 ms, then the new page fades and slides in with a CSS animation. A `token` counter cancels outdated renders, which prevents a slow page from overwriting a newer one when the user clicks quickly or presses back. Focus moves to the main container and the page scrolls to the top, which helps keyboard and screen-reader users. Animations are disabled when the user prefers reduced motion. On screens below 1000 px the sidebar becomes a bottom tab bar.

# 7. Error Handling

- Unknown routes and unknown place ids render the 404 page.
- Form problems (empty destination, check-out before check-in, same From and To city) throw a `UserError` that is shown as a clear message with a link back to edit the search.
- Any unexpected error inside a view is caught in one place and shown as a "Something went wrong" page, so the app never stays blank.
- `localStorage` failures (private mode) are caught and the app continues in memory.

# 8. Challenges and Solutions

| Challenge | Solution |
|---|---|
| Clean URLs fail without server support | Used hash-based URLs together with the History API |
| Two navigations racing each other | A render token ignores stale results |
| A crash when an error page had no sort dropdown | Found by automated testing; `mount()` now checks that the element exists |
| Remote images cannot be loaded everywhere | Drew each destination as an inline SVG scene |
| Many buttons recreated on every render | One delegated click handler on `document` using `data-` attributes |
| Back button returned to the wrong state | Every user action creates a history entry; sort uses `replaceState` |

# 9. Testing

I tested the following flows: loading the home page; hotel and flight search; sorting and the URL update; opening the booking dialog and confirming a booking; cancelling a booking; back button behaviour; 404 pages for unknown routes and places; header search; form validation errors; favorites and rewards pages. All of them behaved as expected.

# 10. Conclusion

The project shows how a multi-page experience can be delivered by one HTML page: routing through the History API, dynamic content loading from a simulated asynchronous API, state kept in a store, smooth transitions and careful error handling. Future improvements could include a real backend, real hotel and flight data, user login and automated tests.
