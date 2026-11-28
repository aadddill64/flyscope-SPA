/* app.js - bootstraps the SPA: routes, page transitions, global events, booking dialog, theme */
const SKELETON = '<section class="card" style="margin-top:0"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div></section>';
const SECTIONS = ["/bookings", "/favorites", "/rewards", "/payment", "/help", "/settings"];
let token = 0, toastTimer;

function toast(m) { const e = $("#toast"); e.textContent = m; e.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove("show"), 2600); }

/* Render a view: loading skeleton -> content -> enter animation. `token` drops stale renders (fast clicking / back button). */
async function show(view, ctx) {
  const el = $("#view"), mine = ++token;
  document.title = view.title + " · FlyScope";
  const timer = setTimeout(() => { if (mine == token) el.innerHTML = SKELETON; }, 150);
  let html;
  try { html = await view.render(ctx); }
  catch (err) {
    if (err instanceof NotFound) { view = Views.notFound; html = view.render(); }
    else { console.error(err); view = {}; html = page("Something went wrong", empty("We couldn't load this page. Please try again.") + homeLink); }
  }
  clearTimeout(timer); if (mine != token) return;
  el.innerHTML = html;
  el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter");
  if (view.mount) view.mount(el, ctx);
  const base = "/" + (ctx.path.split("/")[1] || ""), active = SECTIONS.includes(base) ? base : "/";
  $$(".nav[href]").forEach(a => { const on = a.getAttribute("href") === "#" + active; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  if (!ctx.path.startsWith("/search")) $("#q").value = "";
  window.scrollTo({ top: 0 }); el.focus({ preventScroll: true });
}

function toggleFav(id) {
  const f = Store.get().fav, next = f.includes(id) ? f.filter(x => x != id) : [...f, id], on = next.includes(id);
  Store.set({ fav: next });
  $$(`[data-fav="${id}"]`).forEach(b => b.classList.contains("heart") ? b.classList.toggle("on", on) : b.textContent = on ? "Remove favorite" : "Add to favorites");
  toast(ALL.find(s => s.id == id).n + (on ? " added to favorites" : " removed from favorites"));
  if (location.hash == "#/favorites") Router.go("/favorites", true);
}

/* booking dialog (plain div overlay: works everywhere) */
let pending = null;
function openBook(x) { pending = x; $("#bs").innerHTML = `<b>${esc(x.t)}</b><p>${esc(x.d)}</p><p class="tot">Total ${inr(x.tot)}</p>`; $("#dlg").hidden = false; $("#pn").focus(); }
$("#cx").onclick = () => { $("#dlg").hidden = true; };
$("#dlg").addEventListener("click", e => { if (e.target.id == "dlg") e.target.hidden = true; });
document.addEventListener("keydown", e => {
  if (e.key == "Escape") $("#dlg").hidden = true;
  const g = e.target.closest && e.target.closest("[data-go]"); if (e.key == "Enter" && g && e.target == g) Router.go(g.dataset.go);
});
$("#bf").onsubmit = e => {
  e.preventDefault();
  const id = "FS" + Math.floor(1e5 + Math.random() * 9e5);
  Store.set({ bookings: [...Store.get().bookings, { id, t: pending.t, d: pending.d, p: pending.tot, s: pending.s, by: $("#pn").value.trim(), pay: $("#pm").value }] });
  $("#dlg").hidden = true; toast("Booking " + id + " confirmed"); Router.go("/bookings");
};

/* theme */
const applyTheme = t => { if (t) document.documentElement.dataset.theme = t; };
function toggleTheme() { const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"); const n = cur == "dark" ? "light" : "dark"; applyTheme(n); Store.set({ theme: n }); }

/* one delegated click handler for the whole app */
document.addEventListener("click", e => {
  const t = e.target; let n;
  if (n = t.closest("a[data-link]")) { e.preventDefault(); return Router.go(n.getAttribute("href").slice(1)); }
  if (n = t.closest("[data-fav]")) return toggleFav(n.dataset.fav);
  if (n = t.closest("[data-book]")) return openBook(Views._last[n.dataset.book]);
  if (n = t.closest("[data-cancel]")) { Store.set({ bookings: Store.get().bookings.filter(x => x.id != n.dataset.cancel) }); toast("Booking cancelled"); return Router.go("/bookings", true); }
  if (n = t.closest("[data-find]")) return Router.go("/results/hotel?" + new URLSearchParams({ a: n.dataset.find, b: iso(0), c: iso(1), d: "1 room, 2 adults" }));
  if (t.closest("[data-theme-toggle]")) return toggleTheme();
  if (t.closest("[data-reset]")) { Store.set({ bookings: [], fav: ["water-vila"] }); toast("Demo data reset"); return Router.go("/settings", true); }
  if (t.closest("#lo")) return toast("You've been logged out (demo)");
  if (n = t.closest("[data-go]")) Router.go(n.dataset.go);
});

/* header search -> /search?q=... */
let st; const q = $("#q");
q.addEventListener("input", () => { clearTimeout(st); st = setTimeout(() => { const v = q.value.trim(); if (v) Router.go("/search?q=" + encodeURIComponent(v), location.hash.startsWith("#/search")); else if (location.hash.startsWith("#/search")) Router.go("/"); }, 300); });
q.addEventListener("keydown", e => { if (e.key == "Enter" && q.value.trim()) { clearTimeout(st); Router.go("/search?q=" + encodeURIComponent(q.value.trim())); } });

/* nav badges */
const badges = s => { $$("[data-count]").forEach(b => { const n = b.dataset.count == "bookings" ? s.bookings.length : s.fav.length; b.textContent = n || ""; }); };
Store.subscribe(badges); badges(Store.get()); applyTheme(Store.get().theme);

Router.add("/", Views.home).add("/results/:type", Views.results).add("/place/:id", Views.place).add("/search", Views.search)
  .add("/bookings", Views.bookings).add("/favorites", Views.favorites).add("/rewards", Views.rewards).add("/payment", Views.payment)
  .add("/help", Views.help).add("/settings", Views.settings).notFound(Views.notFound).start(show);
