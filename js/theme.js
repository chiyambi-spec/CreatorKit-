import { storage } from './storage.js';
export const ACCENTS = [['Periwinkle','#7c9cff'],['Mint','#3ddc97'],['Coral','#ff6b6b'],['Amber','#ffb020'],['Sky','#38bdf8'],['Rose','#f472b6']];
const DEFAULTS = { theme: 'dark', accent: '#7c9cff', name: '' };
export const settings = { ...DEFAULTS, ...storage.get('settings', {}) };

// Pick dark or light text so buttons stay readable on any accent colour.
function onAccent(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0b0d12' : '#ffffff';
}
export function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  root.style.setProperty('--accent', settings.accent);
  root.style.setProperty('--on-accent', onAccent(settings.accent));
  document.querySelector('meta[name=theme-color]').content = settings.theme === 'dark' ? '#0f1115' : '#f5f6f9';
}
export function update(patch) {
  Object.assign(settings, patch);
  storage.set('settings', settings);
  applyTheme();
}
