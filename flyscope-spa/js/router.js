/* router.js - client-side router built on the History API (pushState + popstate).
   URLs look like  index.html#/results/hotel?a=Bangkok  so it also works from file:// and GitHub Pages. */
const Router = (() => {
  const routes = []; let fallback = null, onRender = () => {};
  const parse = () => {
    const [path, qs] = (location.hash.slice(1) || "/").split("?");
    return { path: path || "/", query: Object.fromEntries(new URLSearchParams(qs || "")) };
  };
  const compile = pattern => {            // "/place/:id" -> regex + param names
    const keys = [];
    const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "/?$");
    return { re, keys };
  };
  function resolve() {
    const { path, query } = parse();
    for (const r of routes) {
      const m = r.re.exec(path);
      if (m) { const params = {}; r.keys.forEach((k, i) => params[k] = decodeURIComponent(m[i + 1])); return { view: r.view, ctx: { path, query, params } }; }
    }
    return { view: fallback, ctx: { path, query, params: {} } };   // unknown URL -> 404 view
  }
  const render = () => { const r = resolve(); return onRender(r.view, r.ctx); };
  return {
    add(pattern, view) { routes.push({ ...compile(pattern), view }); return this; },
    notFound(view) { fallback = view; return this; },
    go(url, replace) {
      if ("#" + url === location.hash) return render();
      try { history[replace ? "replaceState" : "pushState"]({}, "", "#" + url); } catch (e) { location.hash = url; return; }
      render();
    },
    start(cb) { onRender = cb; addEventListener("popstate", render); render(); }   // back/forward buttons
  };
})();
