/* views.js - every "page" of the SPA. render(ctx) returns HTML, mount(el, ctx) attaches behaviour. */
const isFav = id => Store.get().fav.includes(id);
const card = s => `<article class="spot" data-go="/place/${s.id}" tabindex="0" role="link" aria-label="${esc(s.n)}">${sv(s.s)}<button class="heart ${isFav(s.id) ? "on" : ""}" data-fav="${s.id}" aria-label="Toggle favorite"><svg viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/></svg></button><h3>${esc(s.n)}</h3><div class="meta"><span>📍 ${esc(s.l)}</span><span class="st">${s.r}</span></div></article>`;
const page = (t, h) => `<section class="card" style="margin-top:0"><h2>${t}</h2><div style="margin-top:20px">${h}</div></section>`;
const empty = m => `<div class="empty">${m}</div>`;
const homeLink = `<p style="text-align:center"><a class="go sm" data-link href="#/">Back to home</a></p>`;
const resCard = (x, btn) => `<article class="res"><div class="th">${thumb(x.s)}</div><div class="in"><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p><p>${esc(x.x || "")}</p></div><div class="pr"><div><b>${inr(x.p)}</b><small>${esc(x.per || "")}</small><small>${esc(x.sub || "")}</small></div>${btn}</div></article>`;

const Views = {
  home: {
    title: "Home",
    render: () => document.getElementById("tpl-home").innerHTML,
    mount() {
      let mode = "hotel", cat = "popular";
      const opt = a => a.map(x => `<option>${x}</option>`).join("");
      const form = () => {
        const h = mode == "hotel";
        const fields = h ? [["Destination", "a", "Bangkok"], ["Check In", "b", iso(0), 1], ["Check Out", "c", iso(1), 1]] : [["From", "a", "New Delhi"], ["To", "b", "Bangkok"], ["Depart", "c", iso(0), 1]];
        $("#form").innerHTML = fields.map(([l, i, v, d]) => `<label class="f"><span>${l}</span><input id="${i}" value="${v}" ${d && i != "a" && (h || i == "c") ? `type="date" min="${iso(-7)}"` : `list="cities" autocomplete="off"`}></label>`).join("") +
          `<label class="f"><span>${h ? "Rooms and Guests" : "Travellers"}</span><select id="d">${opt(h ? ["1 room, 1 adult", "1 room, 2 adults", "2 rooms, 4 adults"] : ["1 adult", "2 adults", "3 adults"])}</select></label><button class="go" id="go">Search</button><datalist id="cities">${CITIES.map(c => `<option value="${c}">`).join("")}</datalist>`;
        $("#d").selectedIndex = 1;
        $("#go").onclick = () => Router.go(`/results/${mode}?` + new URLSearchParams({ a: $("#a").value, b: $("#b").value, c: $("#c").value, d: $("#d").value }));
      };
      const tabs = m => { mode = m; $("#tHotel").classList.toggle("on", m == "hotel"); $("#tFlight").classList.toggle("on", m == "flight"); form(); };
      const spots = () => $("#spots").innerHTML = D[cat].map(card).join("");
      $("#tHotel").onclick = () => tabs("hotel"); $("#tFlight").onclick = () => tabs("flight");
      $("#form").onkeydown = e => { if (e.key == "Enter") $("#go").click(); };
      $("#chips").onclick = e => { const c = e.target.closest(".chip"); if (!c) return; cat = c.dataset.k; $$(".chip").forEach(x => x.classList.toggle("on", x == c)); spots(); };
      $("#seeall").onclick = () => { $("#spots").classList.toggle("grid"); $("#seeall").textContent = $("#spots").classList.contains("grid") ? "Show less" : "See All"; };
      $("#seeo").onclick = () => { $$(".chip")[2].click(); $("#spots").scrollIntoView({ behavior: "smooth" }); };
      $("#nx").onclick = () => $("#spots").scrollBy({ left: 260, behavior: "smooth" }); $("#pv").onclick = () => $("#spots").scrollBy({ left: -260, behavior: "smooth" });
      $("#mini").innerHTML = ["sea", "fort", "city"].map(k => `<div>${thumb(k)}</div>`).join(""); $("#oi").innerHTML = thumb("island");
      form(); spots();
    }
  },
  results: {
    title: "Search results",
    async render({ params, query }) {
      const type = params.type; if (!["hotel", "flight"].includes(type)) throw new NotFound();
      let list;
      try { list = await API.results(type, query); }
      catch (e) { if (e instanceof UserError) return page("Check your search", empty(esc(e.message)) + `<p style="text-align:center"><a class="go sm" data-link href="#/">Edit search</a></p>`); throw e; }
      const s = query.sort || "r";
      list = [...list].sort((a, b) => s == "p" ? a.p - b.p : s == "h" ? b.p - a.p : a.o - b.o);
      Views._last = list;
      const sel = [["r", "Recommended"], ["p", "Price: low to high"], ["h", "Price: high to low"]].map(([v, l]) => `<option value="${v}"${v == s ? " selected" : ""}>${l}</option>`).join("");
      document.title = (type == "hotel" ? "Hotels" : "Flights") + " · FlyScope";
      return page(type == "hotel" ? `Hotels in ${esc(query.a)}` : `Flights ${esc(query.a)} to ${esc(query.b)}`,
        `<div class="bar"><span>${list.length} options found</span><label>Sort by <select id="srt">${sel}</select></label></div>` + list.map((x, i) => resCard(x, `<button class="go sm" data-book="${i}">Book</button>`)).join(""));
    },
    mount(el, { query, path }) { const sel = $("#srt"); if (!sel) return; sel.onchange = e => { const q = new URLSearchParams(query); q.set("sort", e.target.value); Router.go(`${path}?${q}`, true); }; }
  },
  place: {
    title: "Place",
    async render({ params }) {
      const s = await API.place(params.id); document.title = s.n + " · FlyScope";
      return `<section class="card" style="margin-top:0;padding:0;overflow:hidden"><div class="spot" style="height:300px;border-radius:0;cursor:default">${sv(s.s)}<h3>${esc(s.n)}</h3><div class="meta"><span>📍 ${esc(s.l)}</span><span class="st">${s.r}</span></div></div>
      <div style="padding:26px 32px"><p>${DESC[s.s]}</p><div class="chips"><span class="chip">Free cancellation</span><span class="chip">Best time: Oct to Mar</span><span class="chip">Family friendly</span></div>
      <div class="acts" style="max-width:440px"><button class="go sm" data-find="${esc(s.l.split(",")[0])}">Find hotels</button><button class="go sm out" data-fav="${s.id}">${isFav(s.id) ? "Remove favorite" : "Add to favorites"}</button></div>
      <p class="mu"><a data-link href="#/">Back to home</a></p></div></section>`;
    }
  },
  search: {
    title: "Search",
    async render({ query }) {
      const q = (query.q || "").trim(); if (!q) return page("Search", empty("Type a place name in the search bar, for example Bali or Goa."));
      const r = await API.search(q);
      return page(`Results for "${esc(q)}"`, r.length ? `<div class="spots grid">${r.map(card).join("")}</div>` : empty(`No places match "${esc(q)}". Try Bali, Rome or Goa.`));
    }
  },
  bookings: {
    title: "My Booking",
    render() {
      const b = Store.get().bookings;
      return page("My Booking", b.length ? b.map(x => resCard({ t: x.t, d: x.d, s: x.s, p: x.p, sub: "Confirmed", x: `Booking ${x.id} for ${x.by}, paid by ${x.pay}` }, `<button class="go sm out" data-cancel="${x.id}">Cancel</button>`)).join("") : empty("No bookings yet. Search a hotel or flight and tap Book."));
    }
  },
  favorites: {
    title: "Favorite",
    render() { const f = ALL.filter(s => isFav(s.id)); return page("Favorite", f.length ? `<div class="spots grid">${f.map(card).join("")}</div>` : empty("No favorites yet. Tap the heart on any place.")); }
  },
  rewards: {
    title: "Rewards",
    render() {
      const b = Store.get().bookings, p = Math.floor(b.reduce((a, x) => a + x.p, 0) / 100);
      return page("Rewards", `<div class="stats"><div><b>${p}</b><small>reward points</small></div><div><b>${b.length}</b><small>bookings</small></div><div><b>${p >= 500 ? "Gold" : p >= 200 ? "Silver" : "Blue"}</b><small>member level</small></div></div><p class="mu">You earn 1 point for every ₹100 you spend. Silver starts at 200 points and Gold at 500.</p>`);
    }
  },
  payment: {
    title: "Payment",
    render() {
      const b = Store.get().bookings, t = b.reduce((a, x) => a + x.p, 0);
      return page("Payment", `<div class="stats"><div><b>${inr(t)}</b><small>total paid</small></div><div><b>${b.length}</b><small>payments</small></div></div>` + (b.map(x => `<div class="pl"><span>${esc(x.t)}</span><span>${esc(x.pay)}</span><b>${inr(x.p)}</b></div>`).join("") || empty("No payments yet. Book a hotel or flight first.")));
    }
  },
  help: {
    title: "Help",
    render: () => page("Help", [["How do I book a hotel?", "Open the Hotel tab on Home, enter a city and dates, press Search, then tap Book on a result."], ["Can I cancel a booking?", "Yes. Open My Booking and press Cancel next to the booking."], ["How do reward points work?", "You get 1 point for every ₹100 spent. See the Rewards page."]].map(([q, a]) => `<div class="faq"><b>${q}</b><span>${a}</span></div>`).join(""))
  },
  settings: {
    title: "Setting",
    render: () => page("Setting", `<p>Appearance</p><button class="go sm" data-theme-toggle>Switch light / dark mode</button><p class="mu">Your theme, favorites and bookings are saved in this browser.</p><button class="go sm out" data-reset>Reset demo data</button>`)
  },
  notFound: {
    title: "Page not found",
    render: () => page("Page not found", empty("The page you are looking for doesn't exist or has moved.") + homeLink)
  }
};
