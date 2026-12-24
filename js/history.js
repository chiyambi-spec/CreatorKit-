import { storage } from './storage.js';
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
const when = iso => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

export const historyView = () => {
  const h = storage.get('history', []);
  const rows = h.map(e => `<div class="card item"><b>${esc(e.title || '(untitled)')}</b>
    <p>${esc(e.action)} · ${when(e.time)}</p>
    <div class="row"><button class="btn ghost" data-copy="${e.id}">Copy</button><button class="btn ghost" data-del="${e.id}">Delete</button></div></div>`).join('');
  return `<h1>History</h1><p class="sub">Your recent activity on this device. To reopen or edit saved work, use the Content Library.</p>
  ${h.length ? `<div class="row"><button class="btn ghost" id="clear">Clear all history</button></div>${rows}` : '<div class="empty">No activity yet. Build a prompt or save something and it will show up here.</div>'}`;
};

export function historyBind(render) {
  const c = $('#clear');
  if (c) c.onclick = () => {
    if (confirm('Clear all history? Your saved items are not affected.')) { storage.set('history', []); render(); }
  };
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    const e = storage.get('history', []).find(x => x.id === b.dataset.copy);
    b.textContent = (await copy(e.title || '')) ? 'Copied' : 'Copy failed';
  });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    storage.set('history', storage.get('history', []).filter(x => x.id !== b.dataset.del));
    render();
  });
}
