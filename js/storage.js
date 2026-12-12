// All saving goes through this file. In Phase 4 we swap the inside for Supabase;
// the rest of the app keeps calling get/set/remove unchanged.
const PREFIX = 'creatorkit:';
export const storage = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(PREFIX + key); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch { return false; }
  },
  remove(key) { try { localStorage.removeItem(PREFIX + key); } catch {} }
};
