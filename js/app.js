import { storage } from './storage.js';
import { settings, update, applyTheme, ACCENTS } from './theme.js';
import { toolViews, toolBind } from './tools.js';
import { pageViews, pageBind } from './pages.js';
// phase = when the tool gets built. Unbuilt tools show an honest "not built yet" screen.
const ROUTES = [
  { id: 'dashboard', label: 'Dashboard', ico: 'D' },
  { id: 'ideas', label: 'AI Idea Generator', short: 'Ideas', ico: 'I', phase: 2 },
  { id: 'hooks', label: 'Hook Generator', short: 'Hooks', ico: 'H', phase: 2 },
  { id: 'scripts', label: 'Script Builder', short: 'Scripts', ico: 'S', phase: 2 },
  { id: 'planner', label: 'Content Planner', short: 'Planner', ico: 'P', phase: 2 },
  { id: 'assistant', label: 'AI Assistant', short: 'Assistant', ico: 'A', phase: 3 },
  { id: 'editor', label: 'Video Editor', ico: 'E', phase: 3 },
  { id: 'creator', label: 'Video Creator', ico: 'V', phase: 3 },
  { id: 'publishing', label: 'Publishing Centre', ico: 'U', phase: 3 },
  { id: 'library', label: 'Content Library', short: 'Library', ico: 'L', phase: 2 },
  { id: 'history', label: 'History', ico: 'R', phase: 2 },
  { id: 'settings', label: 'Settings', ico: 'G' },
  { id: 'profile', label: 'Profile', ico: 'F' }
];
const TABS = ['dashboard', 'ideas', 'planner', 'assistant'];const GROUPS = [['Create', ['ideas', 'hooks', 'scripts', 'planner']], ['Produce', ['assistant', 'editor', 'creator', 'publishing']], ['Manage', ['library', 'history']], ['Account', ['settings', 'profile']]];
const grouped = (skip, item) => GROUPS.map(([name, ids]) => {
  const rows = ids.filter(id => !skip.includes(id)).map(id => item(route(id))).join('');
  return rows ? `<div class="group">${name}</div>${rows}` : '';
}).join('');
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const route = id => ROUTES.find(r => r.id === id);
const current = () => (route(location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard');
const count = key => (storage.get(key, []) || []).length;

function nav() {
  const cur = current();
    const sideItem = r => `<a href="#${r.id}" class="${r.id === cur ? 'active' : ''}"><span class="ico">${r.ico}</span>${r.label}</a>`;
  $('#sidebar').innerHTML = '<div class="logo">CreatorKit</div>' + sideItem(route('dashboard')) + grouped([], sideItem);
  const tabs = TABS.map(id => { const r = route(id);
    return `<a href="#${id}" class="${id === cur ? 'active' : ''}"><span class="ico">${r.ico}</span>${r.short || r.label}</a>`; }).join('');
  const inMore = !TABS.includes(cur);
  $('#tabbar').innerHTML = tabs + `<button id="more" class="${inMore ? 'active' : ''}"><span class="ico">+</span>More</button>`;
  $('#more').onclick = () => {
    $('#sheet').innerHTML = '<div class="panel">' + ROUTES.filter(r => !TABS.includes(r.id)).map(r =>
      `<a class="tool" href="#${r.id}"><span class="ico">${r.ico}</span>${r.label}</a>`).join('') + '</div>';
    $('#sheet').hidden = false;
  };
}
$('#sheet').onclick = () => { $('#sheet').hidden = true; };

const views = {
  dashboard() {
    const name = settings.name ? `, ${esc(settings.name)}` : '';
    const stats = [['Saved ideas', count('ideas')], ['Saved hooks', count('hooks')], ['Scripts', count('scripts')], ['Planned posts', count('planner')]];
    return `<h1>Welcome${name}</h1><p class="sub">Your creative workspace. Pick a tool to start.</p>
    <div class="grid">${stats.map(([l, n]) => `<div class="card stat"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    <h2>Quick create</h2>
    <div class="grid">${['ideas', 'hooks', 'scripts', 'planner'].map(id => { const r = route(id);
      return `<a class="tool" href="#${id}"><span class="ico">${r.ico}</span>${r.label}<span class="badge">Phase ${r.phase}</span></a>`; }).join('')}</div>
    <h2>Recent activity</h2><div class="empty">Nothing yet. Generated content and projects will appear here once the creative tools are built (Phase 2).</div>
    <h2>Upcoming posts</h2><div class="empty">No scheduled posts. The Content Planner arrives in Phase 2.</div>`;
  },
  settings() {
    return `<h1>Settings</h1><p class="sub">Changes apply instantly and are saved on this device.</p>
    <h2>Theme</h2><div class="row">${['dark', 'light'].map(t =>
      `<button class="btn ${settings.theme === t ? '' : 'ghost'}" data-theme-pick="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <h2>Accent colour</h2><div class="swatches">${ACCENTS.map(([n, c]) =>
      `<button class="sw" style="--c:${c}" aria-label="${n}" aria-pressed="${settings.accent === c}" data-accent="${c}"></button>`).join('')}
      <label class="row" style="margin:0">Custom <input type="color" id="custom" value="${settings.accent}"></label></div>
    <h2>Not built yet</h2><div class="empty">Notifications, language, privacy and subscription settings arrive with the backend (Phases 4 and 5). They are left out until they work.</div>
    <div class="row" style="margin-top:20px"><button class="btn ghost" id="reset">Reset appearance</button></div>`;
  },
  profile() {
    return `<h1>Profile</h1><p class="sub">Stored on this device until accounts are added in Phase 4.</p>
    <div class="card"><label for="name">Display name</label><div class="row" style="margin-top:8px">
    <input type="text" id="name" maxlength="40" value="${esc(settings.name)}"><button class="btn" id="save-name">Save name</button></div><div id="msg" class="sub" role="status"></div></div>`;
  }
};

function soon(r) {
  return `<h1>${r.label}</h1><p class="sub">Not built yet.</p>
  <div class="empty">This tool is scheduled for Phase ${r.phase}. Nothing here is saved or generated yet.</div>
  <div class="row" style="margin-top:16px"><a class="btn" href="#dashboard" style="text-decoration:none">Back to dashboard</a></div>`;
}

function bind() {
  document.querySelectorAll('[data-theme-pick]').forEach(b => b.onclick = () => { update({ theme: b.dataset.themePick }); render(); });
  document.querySelectorAll('[data-accent]').forEach(b => b.onclick = () => { update({ accent: b.dataset.accent }); render(); });
  const c = $('#custom'); if (c) c.onchange = () => { update({ accent: c.value }); render(); };
  const rs = $('#reset'); if (rs) rs.onclick = () => { update({ theme: 'dark', accent: '#7c9cff' }); render(); };
  const sn = $('#save-name'); if (sn) sn.onclick = () => {
    const v = $('#name').value.trim(); update({ name: v });
    $('#msg').textContent = v ? 'Saved.' : 'Name cleared.'; };
}

function render() {
  const id = current(), r = route(id);
  $('#sheet').hidden = true;
      const v = views[id] || toolViews[id] || pageViews[id];
  $('#view').innerHTML = v ? v() : soon(r);
      nav(); bind(); toolBind(id, render); pageBind(id, render);
  document.title = `${r.label} · CreatorKit`;
}
window.addEventListener('hashchange', () => { render(); $('#view').scrollTop = 0; });const toggle = $('#collapse');
$('#menubtn').onclick = () => document.body.classList.toggle('drawer-open');
$('#scrim').onclick = () => document.body.classList.remove('drawer-open');
window.addEventListener('hashchange', () => document.body.classList.remove('drawer-open'));
const setCollapsed = on => {
  document.body.classList.toggle('nav-collapsed', on);
    toggle.textContent = on ? '+' : '+';
  toggle.setAttribute('aria-label', on ? 'Expand menu' : 'Collapse menu');
  storage.set('navCollapsed', on);
};
toggle.onclick = () => setCollapsed(!document.body.classList.contains('nav-collapsed'));
setCollapsed(!!storage.get('navCollapsed', false));
applyTheme(); render();
