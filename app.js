const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2800); }
const img = (id, alt = '') => { const n = el('img', { alt }); imageURL(id).then(u => n.src = u); return n; };
const stopOf = id => STOPS.find(s => s.id === id);
const eventsAt = id => state.events.filter(e => e.stop === id);
const photosOf = id => state.photos.filter(p => p.tags.includes(id));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function miles(a, b) {
  const r = x => x * Math.PI / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return Math.round(7918 * Math.asin(Math.sqrt(h)));
}

/* ---------- map ---------- */
const map = L.map('map', { zoomSnap: 0.25, zoomControl: false });
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
map.attributionControl.setPosition('topright');
const route = [HOME.ll, ...STOPS.map(s => s.ll), HOME.ll];
L.polyline(route, { color: '#15132b', weight: 9 }).addTo(map);
L.polyline(route, { color: '#ffd429', weight: 4, dashArray: '10 8', className: 'march' }).addTo(map);
const bounds = L.latLngBounds(route);
const fit = () => map.fitBounds(bounds, { paddingTopLeft: [24, 70], paddingBottomRight: [24, 130] });
const COLORS = ['#ff6b6b', '#ffae2e', '#39c96b', '#2fb8e8', '#9b6bff'];
L.marker(HOME.ll, { icon: L.divIcon({ className: '', html: '<span class="pin home">★</span>', iconSize: [34, 34] }), title: HOME.name }).addTo(map).bindPopup('Start and finish');
const markers = STOPS.map((s, i) => L.marker(s.ll, { title: s.name, icon: L.divIcon({ className: '', iconSize: [34, 34] }) }).addTo(map).on('click', () => { focusStop(i); openSheet({ type: 'stop', i }); }));

async function drawPins() {
  for (const [i, s] of STOPS.entries()) {
    const list = eventsAt(s.id), cover = list.find(e => e.cover);
    const pin = el('span', { className: 'pin', textContent: i + 1 });
    pin.style.background = COLORS[i % COLORS.length];
    if (cover) { pin.classList.add('pic'); pin.style.backgroundImage = `url(${await imageURL(cover.cover)})`; pin.textContent = ''; pin.append(el('i', { textContent: i + 1 })); }
    if (list.length) pin.append(el('b', { textContent: list.length }));
    markers[i].setIcon(L.divIcon({ className: '', html: pin, iconSize: [34, 34] }));
  }
}
function focusStop(i, scroll = true) {
  map.flyTo(STOPS[i].ll, Math.max(map.getZoom(), 6), { duration: 0.6 });
  [...$('#rail').children].forEach((c, j) => c.classList.toggle('on', i === j));
  if (scroll) $('#rail').children[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}
function renderStops() {
  $('#rail').replaceChildren(...STOPS.map((s, i) => el('button', { className: 'card', onclick: () => { focusStop(i); openSheet({ type: 'stop', i }); } },
    el('b', { textContent: `${i + 1}. ${s.name}` }),
    el('small', { textContent: `${plural(s.days, 'day')} · ${plural(eventsAt(s.id).length, 'event')}` }))));
  $('#list').replaceChildren(...STOPS.map((s, i) => el('li', {}, el('button', { className: 'row', onclick: () => openSheet({ type: 'stop', i }) },
    el('span', { className: 'num', textContent: i + 1 }),
    el('span', {}, el('b', { textContent: s.name }), el('small', { textContent: `${plural(s.days, 'day')} · ${plural(eventsAt(s.id).length, 'event')}` }))))));
}
$('#fit').onclick = fit;
let me;
$('#locate').onclick = () => {
  if (!navigator.geolocation) return toast('Location is not available here.');
  navigator.geolocation.getCurrentPosition(p => {
    const ll = [p.coords.latitude, p.coords.longitude];
    me ? me.setLatLng(ll) : me = L.circleMarker(ll, { radius: 9, color: '#fff', weight: 4, fillColor: '#2563eb', fillOpacity: 1 }).addTo(map);
    map.flyTo(ll, 9);
  }, () => toast("Couldn't get your location."));
};
document.querySelectorAll('#seg button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#seg button').forEach(x => x.classList.toggle('on', x === b));
  $('#view-stops').hidden = b.dataset.view !== 'stops';
  $('#view-budget').hidden = b.dataset.view !== 'budget';
});

/* ---------- tabs ---------- */
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach(x => x.hidden = x.id !== 'tab-' + b.dataset.tab);
  if (b.dataset.tab === 'map') map.invalidateSize();
});

/* ---------- profile ---------- */
function renderProfile() {
  const a = $('#avatar'), input = $('#pfp');
  a.replaceChildren(state.pfp ? img(state.pfp, 'Your profile picture') : el('span', { textContent: '🙂' }), input);
  $('#nav-pfp').replaceChildren(state.pfp ? img(state.pfp) : '🙂');
  $('#name').value = state.name;
}
$('#name').oninput = e => { state.name = e.target.value; save(); };
async function pick(input, max) {
  const files = [...input.files];
  input.value = '';
  const ids = [];
  for (const f of files) {
    try { ids.push(await saveImage(f, max)); }
    catch { toast("Couldn't add one of those pictures."); }
  }
  if (ids.length) navigator.storage?.persist?.();
  return ids;
}
$('#pfp').onchange = async e => {
  const [id] = await pick(e.target, 500);
  if (!id) return;
  const old = state.pfp;
  state.pfp = id;
  if (save()) deleteImage(old);
  renderProfile();
};

/* ---------- photos ---------- */
function addPhotos(ids, tag) {
  for (const id of ids) state.photos.unshift({ id, tags: tag ? [tag] : [] });
  save();
}
const thumbs = list => list.map(p => el('button', { className: 'thumb', ariaLabel: 'Open photo', onclick: () => openSheet({ type: 'photo', id: p.id }) }, img(p.id, 'Trip photo')));
function renderPhotos() {
  const f = $('#filter'), was = f.value;
  f.replaceChildren(el('option', { value: '', textContent: 'All photos' }), el('option', { value: 'none', textContent: 'Not tagged' }),
    ...state.events.map(e => el('option', { value: e.id, textContent: `${e.title} (${stopOf(e.stop)?.name})` })));
  f.value = [...f.options].some(o => o.value === was) ? was : '';
  const list = f.value === '' ? state.photos : f.value === 'none' ? state.photos.filter(p => !p.tags.length) : photosOf(f.value);
  $('#grid').replaceChildren(...(list.length ? thumbs(list) : [el('p', { className: 'hint', textContent: 'No photos here yet.' })]));
}
$('#filter').onchange = renderPhotos;
$('#upload').onchange = async e => {
  const tag = state.events.some(x => x.id === $('#filter').value) ? $('#filter').value : '';
  const ids = await pick(e.target);
  addPhotos(ids, tag);
  refresh();
  if (ids.length) toast(`Added ${plural(ids.length, 'photo')}`);
};

/* ---------- sheet: stop, event, editor, photo ---------- */
let stack = [];
const openSheet = view => { stack.push(view); renderSheet(); };
function goBack() { dropDraft(stack.pop()); renderSheet(); }
function closeSheet() { stack.forEach(dropDraft); stack = []; renderSheet(); }
// A cover picked in the editor but never saved gets thrown away.
function dropDraft(v) { if (v?.type === 'edit' && v.draft && v.draft.cover !== v.original) deleteImage(v.draft.cover); }
$('#back').onclick = goBack;
$('#close').onclick = closeSheet;
$('#sheet').onclick = e => { if (e.target.id === 'sheet' && stack.at(-1).type !== 'edit') closeSheet(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) goBack(); });

function renderSheet() {
  const v = stack.at(-1);
  $('#sheet').hidden = !v;
  if (!v) return;
  $('#back').style.visibility = stack.length > 1 ? '' : 'hidden';
  const [title, ...nodes] = VIEWS[v.type](v);
  $('#title').textContent = title;
  $('#body').replaceChildren(...nodes.filter(Boolean));
}
const VIEWS = {
  stop({ i }) {
    const s = STOPS[i], prev = i ? STOPS[i - 1] : HOME, list = eventsAt(s.id);
    const ideas = s.ideas.filter(x => !list.some(e => e.title === x));
    return [`${i + 1}. ${s.name}`,
      el('p', { className: 'fine', textContent: `${plural(s.days, 'day')} · about ${miles(prev.ll, s.ll)} mi from ${prev.name} in a straight line` }),
      el('a', { className: 'btn small', href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.name)}`, target: '_blank', rel: 'noopener', textContent: 'Directions' }),
      ...list.map(e => el('button', { className: 'event' + (e.done ? ' done' : ''), onclick: () => openSheet({ type: 'event', id: e.id }) },
        e.cover ? img(e.cover) : null,
        el('b', { textContent: (e.done ? '✓ ' : '') + e.title }),
        e.desc ? el('p', { textContent: e.desc }) : null,
        el('small', { textContent: plural(photosOf(e.id).length, 'photo') }))),
      el('button', { className: 'btn green', textContent: '+ Add event', onclick: () => openSheet({ type: 'edit', stop: s.id }) }),
      el('div', { className: 'chips' }, ...ideas.map(x => el('button', { textContent: '+ ' + x, onclick: () => openSheet({ type: 'edit', stop: s.id, idea: x }) })))];
  },
  event({ id }) {
    const e = state.events.find(x => x.id === id);
    const input = el('input', { type: 'file', accept: 'image/*', multiple: true, onchange: async ev => { addPhotos(await pick(ev.target), id); refresh(); } });
    return [e.title,
      e.cover ? Object.assign(img(e.cover), { className: 'hero' }) : null,
      el('p', { className: 'fine', textContent: stopOf(e.stop).name }),
      e.desc ? el('p', { className: 'desc', textContent: e.desc }) : null,
      el('div', { className: 'pair' },
        el('button', { className: 'btn small', textContent: e.done ? '✓ Done' : 'Mark done', onclick: () => { e.done = !e.done; save(); refresh(); } }),
        el('button', { className: 'btn small', textContent: 'Edit', onclick: () => openSheet({ type: 'edit', stop: e.stop, id }) })),
      el('label', { className: 'btn green upload' }, '+ Add photos', input),
      el('div', { className: 'grid' }, ...thumbs(photosOf(id)))];
  },
  edit(v) {
    const e = state.events.find(x => x.id === v.id);
    if (!v.draft) { v.draft = { title: e?.title ?? v.idea ?? '', desc: e?.desc ?? '', cover: e?.cover ?? '' }; v.original = e?.cover ?? ''; }
    const d = v.draft;
    const file = el('input', { type: 'file', accept: 'image/*', ariaLabel: 'Choose cover image', onchange: async ev => {
      const [id] = await pick(ev.target, 1200);
      if (!id) return;
      if (!stack.includes(v)) return deleteImage(id);
      if (d.cover !== v.original) deleteImage(d.cover);
      d.cover = id; renderSheet();
    } });
    const form = el('form', { onsubmit: ev => {
      ev.preventDefault();
      const title = d.title.trim();
      if (!title) return toast('Give it a title first.');
      const data = { title, desc: d.desc.trim(), cover: d.cover };
      if (e) Object.assign(e, data); else state.events.push({ id: uid(), stop: v.stop, done: false, ...data });
      if (!save()) return;
      if (v.original && v.original !== d.cover) deleteImage(v.original);
      stack.pop(); refresh();
    } },
      el('label', { className: 'cover' }, d.cover ? img(d.cover, 'Cover') : el('span', { textContent: '🖼️ Add cover image' }), file),
      el('input', { className: 'field', maxLength: 80, placeholder: 'Title', ariaLabel: 'Title', value: d.title, oninput: ev => d.title = ev.target.value }),
      el('textarea', { className: 'field', maxLength: 600, rows: 4, placeholder: 'Description', ariaLabel: 'Description', value: d.desc, oninput: ev => d.desc = ev.target.value }),
      el('button', { className: 'btn green', textContent: 'Save' }),
      e ? el('button', { type: 'button', className: 'btn red', textContent: 'Delete event', onclick: () => {
        if (!confirm(`Delete "${e.title}"? Its photos stay in Photos.`)) return;
        state.events = state.events.filter(x => x !== e);
        state.photos.forEach(p => p.tags = p.tags.filter(t => t !== e.id));
        if (!save()) return;
        deleteImage(e.cover); if (d.cover !== e.cover) deleteImage(d.cover);
        stack = stack.filter(x => x.id !== e.id); refresh();
      } }) : null);
    return [e ? 'Edit event' : 'New event', form];
  },
  photo({ id }) {
    const p = state.photos.find(x => x.id === id);
    return ['Photo',
      Object.assign(img(id, 'Trip photo'), { className: 'full' }),
      el('h3', { textContent: 'Tag events' }),
      state.events.length ? el('div', { className: 'chips' }, ...state.events.map(e => el('button', {
        className: p.tags.includes(e.id) ? 'on' : '', textContent: `${e.title} · ${stopOf(e.stop).name}`,
        onclick: () => { p.tags = p.tags.includes(e.id) ? p.tags.filter(t => t !== e.id) : [...p.tags, e.id]; save(); refresh(); } })))
        : el('p', { className: 'fine', textContent: 'Add an event to a stop first, then tag it here.' }),
      el('button', { className: 'btn red', textContent: 'Delete photo', onclick: () => {
        if (!confirm('Delete this photo from the app?')) return;
        state.photos = state.photos.filter(x => x !== p);
        if (!save()) return;
        stack.pop(); refresh(); deleteImage(id);
      } })];
  }
};

/* ---------- budget ---------- */
const COSTS = [['food', 'Food', 1500], ['fun', 'Fun and attractions', 700], ['gas', 'Gas (both cars)', 375], ['camp', 'Campsites', 300], ['tolls', 'Tolls and parking', 150], ['other', 'Showers, gear, repairs', 250]];
const cost = ([id, , d]) => Number.isFinite(state.costs[id]) ? state.costs[id] : d;
function renderTotal() {
  const t = COSTS.reduce((n, c) => n + cost(c), 0), diff = t - 2500;
  $('#total').textContent = '$' + t.toLocaleString();
  $('#verdict').textContent = diff > 0 ? `$${diff.toLocaleString()} over the $2,500 goal` : `$${(-diff).toLocaleString()} under the $2,500 goal`;
}
$('#costs').append(...COSTS.map(c => el('label', { className: 'line' }, el('span', { textContent: c[1] }),
  el('input', { className: 'field', type: 'number', min: 0, step: 25, inputMode: 'numeric', value: cost(c), oninput: e => { state.costs[c[0]] = Math.max(0, Number(e.target.value) || 0); save(); renderTotal(); } }))));

function refresh() { drawPins(); renderStops(); renderPhotos(); renderSheet(); }
fit();
renderProfile();
renderTotal();
refresh();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
