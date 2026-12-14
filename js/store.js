import { storage } from './storage.js';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const store = {
  list: key => storage.get(key, []),
  add(key, item) {
    const all = storage.get(key, []);
    const rec = { id: uid(), created: new Date().toISOString(), ...item };
    all.unshift(rec);
    storage.set(key, all);
    store.log('Saved to ' + key, rec.title);
    return rec;
  },
  remove(key, id) { storage.set(key, storage.get(key, []).filter(i => i.id !== id)); },
  log(action, title) {
    const h = storage.get('history', []);
    h.unshift({ id: uid(), time: new Date().toISOString(), action, title });
    storage.set('history', h.slice(0, 200));
  }
};
