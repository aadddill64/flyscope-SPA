/* store.js - tiny state container with localStorage persistence and subscribers */
const Store = (() => {
  const load = (k, d) => { try { const v = localStorage.getItem("fs2_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  let state = { fav: load("fav", ["water-vila"]), bookings: load("bookings", []), theme: load("theme", null) };
  const subs = [];
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      try { for (const k in patch) localStorage.setItem("fs2_" + k, JSON.stringify(patch[k])); } catch (e) { /* storage blocked: keep in memory */ }
      subs.forEach(fn => fn(state));
    },
    subscribe: fn => subs.push(fn)
  };
})();
