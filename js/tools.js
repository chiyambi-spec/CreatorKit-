import { store } from './store.js';
import { TOOLS } from './toolconfig.js';
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const field = (id, [name, label, type]) => {
  const fid = `f-${id}-${name}`;
  const input = Array.isArray(type)
    ? `<select id="${fid}">${type.map(o => `<option>${o}</option>`).join('')}</select>`
    : `<input type="text" id="${fid}" maxlength="120">`;
  return `<div class="field"><label for="${fid}">${label}</label>${input}</div>`;
};

const item = i => `<div class="card item"><b>${esc(i.title)}</b><p>${esc(i.body || '')}</p>
  <div class="row"><button class="btn ghost" data-copy="${i.id}">Copy</button><button class="btn ghost" data-del="${i.id}">Delete</button></div></div>`;

const toolView = id => () => {
  const t = TOOLS[id], items = store.list(id);
  return `<h1>${t.title}</h1><p class="sub">${t.sub}</p>
  <div class="empty">Automatic generation is not connected yet (Phase 4). Build a prompt, paste it into any AI chat, then save the best results here.</div>
  <h2>1. Build a prompt</h2><div class="card">${t.fields.map(f => field(id, f)).join('')}
  <div class="row"><button class="btn" data-act="prompt">Copy prompt</button></div>
  <div class="sub" id="pmsg" role="status"></div><textarea id="out" rows="5" readonly hidden></textarea></div>
  <h2>2. Save a result</h2><div class="card">
  <div class="field"><label for="s-title">${t.titleLabel}</label><input type="text" id="s-title" maxlength="140"></div>
  <div class="field"><label for="s-body">${t.bodyLabel}</label><textarea id="s-body" rows="${t.rows}"></textarea></div>
  <button class="btn" data-act="save">Save ${t.noun}</button><div class="sub" id="smsg" role="status"></div></div>
  <h2>Saved (${items.length})</h2>${items.length ? items.map(item).join('') : `<div class="empty">No saved ${t.plural} yet.</div>`}`;
};

export const toolViews = { ideas: toolView('ideas'), hooks: toolView('hooks'), scripts: toolView('scripts') };

const copy = async text => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };

export function toolBind(id, render) {
  const t = TOOLS[id]; if (!t) return;
  $('[data-act=prompt]').onclick = async () => {
    const v = {}; let missing = '';
    t.fields.forEach(([n, l]) => { v[n] = $(`#f-${id}-${n}`).value.trim(); if (!v[n] && !missing) missing = l; });
    if (missing) { $('#pmsg').textContent = `Fill in: ${missing}`; return; }
    const text = t.prompt(v);
    $('#out').value = text; $('#out').hidden = false;
    $('#pmsg').textContent = (await copy(text)) ? 'Prompt copied. Paste it into your AI chat.' : 'Copy was blocked. Select the text below and copy it yourself.';
    store.log('Built ' + t.noun + ' prompt', v[t.fields[0][0]]);
  };
  $('[data-act=save]').onclick = () => {
    const title = $('#s-title').value.trim(), body = $('#s-body').value.trim();
    if (!title) { $('#smsg').textContent = `Add a ${t.titleLabel.toLowerCase()} first.`; return; }
    store.add(id, { title, body }); render();
  };
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    const i = store.list(id).find(x => x.id === b.dataset.copy);
    b.textContent = (await copy(i.title + (i.body ? '\n\n' + i.body : ''))) ? 'Copied' : 'Copy failed';
  });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    if (confirm('Delete this ' + t.noun + '?')) { store.remove(id, b.dataset.del); render(); }
  });
  }
