import { storage } from './storage.js';
import { store } from './store.js';
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KINDS = { ideas: 'Idea', hooks: 'Hook', scripts: 'Script' };
const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };

const card = (k, i) => `<div class="card item" data-kind="${k}" data-id="${i.id}" data-text="${esc((i.title + ' ' + (i.body || '')).toLowerCase())}">
  <div><span class="badge" style="margin:0">${KINDS[k]}</span></div><b>${esc(i.title)}</b><p>${esc(i.body || '')}</p>
  <div class="row"><button class="btn ghost" data-a="copy">Copy</button><button class="btn ghost" data-a="edit">Edit</button><button class="btn ghost" data-a="del">Delete</button></div></div>`;

export const libraryView = () => {
  const all = Object.keys(KINDS).flatMap(k => store.list(k).map(i => ({ k, i })))
    .sort((a, b) => (b.i.created || '').localeCompare(a.i.created || ''));
  return `<h1>Content Library</h1><p class="sub">Everything you have saved, in one place.</p>
  <div class="row"><input type="text" id="q" placeholder="Search" aria-label="Search">
  <select id="kind" aria-label="Filter by type"><option value="">All types</option>${Object.entries(KINDS).map(([k, l]) => `<option value="${k}">${l}s</option>`).join('')}</select></div>
  <div id="list">${all.length ? all.map(x => card(x.k, x.i)).join('') : '<div class="empty">Nothing saved yet. Save ideas, hooks or scripts and they will appear here.</div>'}</div>
  <div class="empty" id="none" hidden>No matches.</div>`;
};

export function libraryBind(render) {
  const apply = () => {
    const q = $('#q').value.trim().toLowerCase(), kind = $('#kind').value;
    let shown = 0;
    document.querySelectorAll('#list .card').forEach(c => {
      const ok = (!kind || c.dataset.kind === kind) && c.dataset.text.includes(q);
      c.hidden = !ok; if (ok) shown++;
    });
    $('#none').hidden = shown > 0 || !document.querySelector('#list .card');
  };
  $('#q').oninput = apply; $('#kind').onchange = apply;
  document.querySelectorAll('#list .card').forEach(el => {
    const kind = el.dataset.kind, id = el.dataset.id;
    const rec = () => store.list(kind).find(x => x.id === id);
    el.querySelector('[data-a=copy]').onclick = async e => {
      const r = rec();
      e.target.textContent = (await copy(r.title + (r.body ? '\n\n' + r.body : ''))) ? 'Copied' : 'Copy failed';
    };
    el.querySelector('[data-a=del]').onclick = () => {
      if (confirm('Delete this item?')) { store.remove(kind, id); render(); }
    };
    el.querySelector('[data-a=edit]').onclick = () => {
      const r = rec();
      el.innerHTML = `<div class="field"><label>Title</label><input type="text" class="e-title" maxlength="140" value="${esc(r.title)}"></div>
      <div class="field"><label>Text</label><textarea class="e-body" rows="6">${esc(r.body || '')}</textarea></div>
      <div class="row"><button class="btn" data-a="save">Save changes</button><button class="btn ghost" data-a="cancel">Cancel</button></div>
      <div class="sub e-msg" role="status"></div>`;
      el.querySelector('[data-a=cancel]').onclick = render;
      el.querySelector('[data-a=save]').onclick = () => {
        const title = el.querySelector('.e-title').value.trim();
        if (!title) { el.querySelector('.e-msg').textContent = 'The title cannot be empty.'; return; }
        const body = el.querySelector('.e-body').value.trim();
        storage.set(kind, storage.get(kind, []).map(x => x.id === id ? { ...x, title, body } : x));
        store.log('Edited ' + kind.slice(0, -1), title); render();
      };
    };
  });
}
