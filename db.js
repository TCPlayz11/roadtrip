// Text lives in localStorage, pictures in IndexedDB. Everything stays on this device.
const KEY = 'rt.v2';
const DB = new Promise((ok, no) => {
  const r = indexedDB.open('roadtrip', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('images');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function idb(mode, fn) {
  const db = await DB;
  return new Promise((ok, no) => {
    const tx = db.transaction('images', mode), req = fn(tx.objectStore('images'));
    tx.oncomplete = () => ok(req.result);
    tx.onerror = tx.onabort = () => no(tx.error);
  });
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const urls = new Map();
async function imageURL(id) {
  if (!urls.has(id)) {
    const blob = await idb('readonly', s => s.get(id));
    if (!blob) return '';
    if (!urls.has(id)) urls.set(id, URL.createObjectURL(blob));
  }
  return urls.get(id);
}
// Shrink before saving so a summer of photos fits on a phone.
async function saveImage(file, max = 1600) {
  const src = URL.createObjectURL(file), img = new Image();
  try {
    img.src = src;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));
    const id = uid();
    await idb('readwrite', s => s.put(blob, id));
    return id;
  } finally { URL.revokeObjectURL(src); }
}
async function deleteImage(id) {
  if (!id) return;
  await idb('readwrite', s => s.delete(id));
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
}

const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const state = Object.assign({ name: '', pfp: '', events: [], photos: [], costs: {} }, read(KEY));
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { toast("Couldn't save. Storage is full or turned off."); return false; }
}
// Bring v1 to-dos and budget edits forward.
if (!read(KEY)) {
  for (const [stop, list] of Object.entries(read('rt.todos') || {}))
    for (const t of list) state.events.push({ id: uid(), stop, title: t.text, desc: '', done: !!t.done, cover: '' });
  state.costs = read('rt.costs') || {};
  if (state.events.length) save();
}
