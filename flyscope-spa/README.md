# FlyScope - Single Page Application

A travel booking SPA built with HTML, CSS and vanilla JavaScript (no frameworks).

## Run it
Open `index.html` in any modern browser (double-click works). For a local server: `python3 -m http.server` and open http://localhost:8000.

## Routes
`#/` home, `#/results/hotel`, `#/results/flight`, `#/place/:id`, `#/search?q=`, `#/bookings`, `#/favorites`, `#/rewards`, `#/payment`, `#/help`, `#/settings`. Anything else shows a 404 page.

## Structure
`index.html` shell | `css/styles.css` | `js/data.js` data + fake API | `js/store.js` state | `js/router.js` History API router | `js/views.js` pages | `js/app.js` start-up | `docs/technical-report.md`

Hotel and flight results are generated demo data, not real prices.
