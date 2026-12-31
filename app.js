const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const todos = load("rt.todos", {});
let current = 0;
const itemsFor = id => Array.isArray(todos[id]) ? todos[id] : (todos[id] = []);
const countText = s => { const n = itemsFor(s.id).length; return n ? ` · ${n} to do` : ""; };
const dayText = s => `${s.days} day${s.days > 1 ? "s" : ""}`;

// Map
const map = L.map("map", { zoomSnap: 0.25 });
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
const route = [HOME.ll, ...STOPS.map(s => s.ll), HOME.ll];
L.polyline(route, { color: "#2563eb", weight: 3 }).addTo(map);
const bounds = L.latLngBounds(route);
const fit = () => map.fitBounds(bounds, { padding: [18, 18] });
fit();
const icon = (label, cls = "") => L.divIcon({ className: "", html: `<span class="dot ${cls}">${label}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] });
L.marker(HOME.ll, { icon: icon("★", "home"), title: HOME.name }).addTo(map).bindPopup("Start and finish");
STOPS.forEach((s, i) => L.marker(s.ll, { icon: icon(i + 1), title: s.name }).addTo(map).on("click", () => openStop(i)));

// Stop list
function renderList() {
  $("#list").replaceChildren(...STOPS.map((s, i) => el("li", {},
    el("button", { onclick: () => openStop(i) },
      el("span", { className: "dot", textContent: i + 1 }),
      el("span", {}, el("b", { textContent: s.name }), el("small", { textContent: dayText(s) + countText(s) }))))));
}

// Stop sheet
function openStop(i) { current = i; $("#sheet").hidden = false; $("#new").value = ""; renderSheet(); }
function closeSheet() { $("#sheet").hidden = true; }
function addTodo(id, text) { itemsFor(id).push({ text, done: false }); commit(); }
function commit() { save("rt.todos", todos); renderSheet(); renderList(); }

function renderSheet() {
  const s = STOPS[current], list = itemsFor(s.id);
  $("#s-name").textContent = `${current + 1}. ${s.name}`;
  $("#s-days").textContent = dayText(s);
  $("#todos").replaceChildren(...(list.length ? list.map((t, j) => el("li", { className: t.done ? "done" : "" },
    el("label", {},
      el("input", { type: "checkbox", checked: t.done, onchange: e => { t.done = e.target.checked; commit(); } }),
      el("span", { textContent: t.text })),
    el("button", { textContent: "✕", ariaLabel: `Delete ${t.text}`, onclick: () => { list.splice(j, 1); commit(); } })
  )) : [el("li", { className: "empty", textContent: "Nothing yet. Add your own or tap an idea." })]));
  const left = s.ideas.filter(x => !list.some(t => t.text === x));
  $("#ideas").replaceChildren(...left.map(x => el("button", { textContent: "+ " + x, onclick: () => addTodo(s.id, x) })));
  $("#prev").disabled = current === 0;
  $("#next").disabled = current === STOPS.length - 1;
}
$("#add").onsubmit = e => {
  e.preventDefault();
  const text = $("#new").value.trim();
  if (!text) return;
  $("#new").value = "";
  addTodo(STOPS[current].id, text);
};
$("#close").onclick = closeSheet;
$("#sheet").onclick = e => { if (e.target.id === "sheet") closeSheet(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
$("#prev").onclick = () => openStop(current - 1);
$("#next").onclick = () => openStop(current + 1);

// Budget
const COSTS = [
  ["food", "Food", 1500], ["fun", "Fun and attractions", 700], ["gas", "Gas (both cars)", 375],
  ["camp", "Campsites", 300], ["tolls", "Tolls and parking", 150], ["other", "Showers, gear, repairs", 250]
];
const GOAL = 2500;
const costs = load("rt.costs", {});
const value = ([id, , d]) => Number.isFinite(costs[id]) ? costs[id] : d;
function renderTotal() {
  const t = COSTS.reduce((sum, c) => sum + value(c), 0), diff = t - GOAL;
  $("#total").textContent = "$" + t.toLocaleString();
  $("#verdict").textContent = diff > 0 ? `$${diff.toLocaleString()} over the $2,500 goal` : `$${(-diff).toLocaleString()} under the $2,500 goal`;
  $("#verdict").className = diff > 0 ? "over" : "under";
}
$("#costs").append(...COSTS.map(c => el("label", { className: "row" },
  el("span", { textContent: c[1] }),
  el("input", { type: "number", min: 0, step: 25, inputMode: "numeric", value: value(c),
    oninput: e => { costs[c[0]] = Math.max(0, Number(e.target.value) || 0); save("rt.costs", costs); renderTotal(); } }))));

// Tabs
document.querySelectorAll("nav button").forEach(b => b.onclick = () => {
  document.querySelectorAll("nav button").forEach(x => x.classList.toggle("on", x === b));
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x.id === "tab-" + b.dataset.tab));
  if (b.dataset.tab === "map") { map.invalidateSize(); fit(); }
});

renderList();
renderTotal();
