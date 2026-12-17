// Kalender Bali PWA — shell aplikasi, router & tema.
import { settings, onChange } from './store.js';
import { resetCache } from './cal.js';
import { closeAllSheets, isIOS, isStandalone, esc, GEAR } from './ui.js';
import * as today from './views/today.js';
import * as calendar from './views/calendar.js';
import * as rahinan from './views/rahinan.js';
import * as dewasa from './views/dewasa.js';
import * as agenda from './views/agenda.js';
import * as pengaturan from './views/settings.js';

const ROUTES = {
  'hari-ini': { view: today, title: 'Hari Ini', tab: 'hari-ini' },
  kalender: { view: calendar, title: 'Kalender', tab: 'kalender' },
  rahinan: { view: rahinan, title: 'Rahinan', tab: 'rahinan' },
  dewasa: { view: dewasa, title: 'Dewasa Ayu', tab: 'dewasa' },
  agenda: { view: agenda, title: 'Agenda', tab: 'agenda' },
  pengaturan: { view: pengaturan, title: 'Pengaturan', tab: null },
};

const $view = document.getElementById('view');
const $title = document.getElementById('page-title');
const $sub = document.getElementById('page-sub');
const $actions = document.getElementById('top-actions');
let current = null;


function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = h.split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  return { name: ROUTES[path] ? path : 'hari-ini', params };
}

// API untuk view mengatur header.
export const shell = {
  setTitle(t, sub = '') { $title.textContent = t; $sub.textContent = sub; },
  setActions(html, onClick) {
    $actions.innerHTML = html;
    $actions.onclick = onClick || null;
  },
  rerender() { render(true); },
};

function render(keepScroll = false) {
  const { name, params } = parseHash();
  const r = ROUTES[name];
  const y = window.scrollY;
  if (current?.view?.unmount) current.view.unmount();
  current = r;
  document.querySelectorAll('.tabbar a').forEach((a) => {
    const on = a.dataset.tab === r.tab;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  shell.setTitle(r.title);
  shell.setActions(name === 'pengaturan' ? '' : `<a class="icon-btn" href="#/pengaturan" aria-label="Pengaturan">${GEAR}</a>`);
  $view.innerHTML = '';
  $view.className = 'fade-in';
  try {
    r.view.render($view, params, shell);
  } catch (e) {
    console.error(e);
    $view.innerHTML = `<div class="card pad"><b>Terjadi kesalahan.</b><p class="small muted">${esc(e.message)}</p></div>`;
  }
  window.scrollTo(0, keepScroll ? y : 0);
}

function applyTheme() {
  const t = settings().theme;
  const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => m.setAttribute('content', dark ? '#141110' : '#f7f3ec'));
}

window.addEventListener('hashchange', () => { closeAllSheets(); render(); });
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
window.addEventListener('scroll', () => document.getElementById('topbar').classList.toggle('scrolled', window.scrollY > 4), { passive: true });
let lastSettings = JSON.stringify(settings());
onChange(() => {
  const s = JSON.stringify(settings());
  if (s !== lastSettings) { lastSettings = s; resetCache(); applyTheme(); }
});
// Saat aplikasi kembali aktif (mis. lewat tengah malam / matahari terbit), segarkan tampilan Hari Ini.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (Date.now() - hiddenAt > 5 * 60 * 1000 && parseHash().name === 'hari-ini') render(true);
});

applyTheme();
document.documentElement.classList.toggle('ios', isIOS());
document.documentElement.classList.toggle('standalone', isStandalone());
if (!location.hash) history.replaceState(null, '', '#/hari-ini');
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw?.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            import('./ui.js').then(({ toast }) => toast('Versi baru tersedia — tutup & buka ulang aplikasi untuk memperbarui.', 5000));
          }
        });
      });
    }).catch((e) => console.warn('SW gagal', e));
  });
}
