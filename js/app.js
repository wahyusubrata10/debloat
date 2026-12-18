// Kalender Bali PWA — shell aplikasi, router & tema.
import { settings, setSettings, onChange } from './store.js';
import { resetCache } from './cal.js';
import { closeAllSheets, isIOS, isStandalone, esc, GEAR, morphChildren, layoutSegmented } from './ui.js';
import { mountFestivals } from './festival.js';
import { icon } from './icons.js';
import * as today from './views/today.js';
import * as calendar from './views/calendar.js';
import * as rahinan from './views/rahinan.js';
import * as dewasa from './views/dewasa.js';
import * as agenda from './views/agenda.js';
import * as pengaturan from './views/settings.js';
import * as petemon from './views/petemon.js';
import { data } from './store.js';

const ROUTES = {
  'hari-ini': { view: today, title: 'Hari Ini', tab: 'hari-ini' },
  kalender: { view: calendar, title: 'Kalender', tab: 'kalender' },
  rahinan: { view: rahinan, title: 'Rahinan', tab: 'rahinan' },
  dewasa: { view: dewasa, title: 'Dewasa Ayu', tab: 'dewasa' },
  agenda: { view: agenda, title: 'Agenda', tab: 'agenda' },
  petemon: { view: petemon, title: 'Petemon', tab: 'dewasa' },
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
  setTitle(t, sub = '') { if ($title.textContent !== t) $title.textContent = t; if ($sub.textContent !== sub) $sub.textContent = sub; },
  // Tombol Cari selalu ada di kanan atas (kecuali Pengaturan).
  setActions(html, onClick) {
    const full = (parseHash().name === 'pengaturan' ? '' : SEARCH_BTN) + html;
    if ($actions.innerHTML !== full) $actions.innerHTML = full;
    $actions.onclick = (e) => {
      if (e.target.closest('[data-top=search]')) { import('./search.js').then((m) => m.openSearch()); return; }
      onClick?.(e);
    };
  },
  // Render ulang tampilan aktif tanpa kedip: DOM lama di-"morph" agar transisi CSS tetap jalan.
  rerender() { render('update'); },
};

const SEARCH_BTN = `<button class="icon-btn" data-top="search" aria-label="Cari">${icon('cari')}</button>`;
const ORDER = ['hari-ini', 'kalender', 'rahinan', 'dewasa', 'petemon', 'agenda', 'pengaturan'];
const HANDLERS = ['onclick', 'onchange', 'oninput', 'ontouchstart', 'ontouchmove', 'ontouchend', 'ontouchcancel', 'onkeydown'];
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastName = null;

function paint(r, name, params, update) {
  document.querySelectorAll('.tabbar a').forEach((a) => {
    const on = a.dataset.tab === r.tab;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (!update) shell.setTitle(r.title);
  shell.setActions(name === 'pengaturan' ? '' : `<a class="icon-btn" href="#/pengaturan" aria-label="Pengaturan">${GEAR}</a>`);
  const target = update ? document.createElement('div') : $view;
  if (!update) { $view.innerHTML = ''; for (const h of HANDLERS) $view[h] = null; }
  try {
    r.view.render(target, params, shell);
  } catch (e) {
    console.error(e);
    target.innerHTML = `<div class="card pad"><b>Terjadi kesalahan.</b><p class="small muted">${esc(e.message)}</p></div>`;
  }
  if (update) {
    for (const h of HANDLERS) $view[h] = target[h] || null;
    morphChildren($view, target);
  }
  mountFestivals($view);
  layoutSegmented($view);
  if (r.view.afterRender) r.view.afterRender($view);
}

function render(mode = 'nav') {
  const { name, params } = parseHash();
  const r = ROUTES[name];
  const update = mode === 'update' && current === r;
  const y = window.scrollY;
  if (!update && current?.view?.unmount) current.view.unmount();
  const prev = lastName;
  current = r; lastName = name;
  if (update) { paint(r, name, params, true); return; }
  const animate = mode === 'nav' && prev && prev !== name && !reduceMotion();
  const back = ORDER.indexOf(name) < ORDER.indexOf(prev);
  document.documentElement.classList.toggle('back', back);
  const doPaint = () => { paint(r, name, params, false); window.scrollTo(0, mode === 'keep' ? y : 0); };
  if (animate && document.startViewTransition) {
    document.startViewTransition(doPaint);
  } else {
    doPaint();
    $view.classList.remove('enter'); void $view.offsetWidth;
    if (mode !== 'keep' && !reduceMotion()) {
      $view.classList.add('enter');
      clearTimeout(render._t); render._t = setTimeout(() => $view.classList.remove('enter'), 900);
    }
  }
}

function applyTheme() {
  const t = settings().theme;
  const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => m.setAttribute('content', dark ? '#0e0d0c' : '#f6f3ec'));
}

window.addEventListener('hashchange', () => { closeAllSheets(); render(); });
window.addEventListener('resize', () => layoutSegmented(document));
// Segmented di dalam sheet / perubahan kelas .on → geser jempol.
let segRaf = 0;
new MutationObserver(() => { cancelAnimationFrame(segRaf); segRaf = requestAnimationFrame(() => layoutSegmented(document)); })
  .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
window.addEventListener('scroll', () => document.getElementById('topbar').classList.toggle('scrolled', window.scrollY > 4), { passive: true });
let lastSettings = JSON.stringify(settings());
onChange(() => {
  const s = JSON.stringify(settings());
  if (s !== lastSettings) { lastSettings = s; resetCache(); applyTheme(); }
  requestAnimationFrame(() => layoutSegmented(document));
});
// Saat aplikasi kembali aktif (mis. lewat tengah malam / matahari terbit), segarkan tampilan Hari Ini.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (Date.now() - hiddenAt > 5 * 60 * 1000 && parseHash().name === 'hari-ini') render('update');
});

applyTheme();
document.documentElement.classList.toggle('ios', isIOS());
document.documentElement.classList.toggle('standalone', isStandalone());
if (!location.hash) history.replaceState(null, '', '#/hari-ini');
render();
// Sambutan pertama kali (pengguna lama yang sudah punya data tidak diganggu).
if (!settings().onboarded) {
  const d = data();
  if (d.otonan.length || d.piodalan.length || d.personalEvents.length) setSettings({ onboarded: true });
  else import('./welcome.js').then((m) => m.openWelcome(() => { resetCache(); render('update'); }));
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Versi baru aktif → muat ulang sekali agar langsung memakai tampilan terbaru.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true; location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw?.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            import('./ui.js').then(({ toast }) => toast('Memperbarui ke versi terbaru…', 2500));
          }
        });
      });
    }).catch((e) => console.warn('SW gagal', e));
  });
}
