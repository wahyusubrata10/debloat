// Penyimpanan lokal (localStorage) — semua data tetap di perangkat.
const KEY = 'kalenderbali.v1';
const DEFAULTS = {
  region: 'DENPASAR_BALI',
  endagSurya: true,
  pengalantaka: 'AUTO_2000',
  pakem: 'STANDAR',
  showCuti: true,
  showDispensasi: true,
  theme: 'system',
  calendarStyle: 'STANDAR',
  weekStart: 0,
  triSandya: { enabled: true, times: ['06:00', '12:00', '18:00'] },
  rahinanReminder: { days: [1, 0], hour: 6, categories: ['MAJOR_HOLIDAY', 'PURNAMA_TILEM', 'TUMPEK', 'GALUNGAN_SERIES', 'NYEPI_SERIES', 'PAWUKON_ROUTINE'] },
  dewasaApplicants: [],
};
let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      settings: { ...DEFAULTS, ...(raw.settings || {}) },
      otonan: raw.otonan || [], piodalan: raw.piodalan || [], personalEvents: raw.personalEvents || [], checklists: raw.checklists || [],
    };
  } catch { return { settings: { ...DEFAULTS }, otonan: [], piodalan: [], personalEvents: [], checklists: [] }; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Gagal menyimpan', e); }
  for (const f of listeners) f(state);
}
export const onChange = (f) => listeners.add(f);
export const settings = () => state.settings;
export const data = () => state;
export function setSettings(patch) { state.settings = { ...state.settings, ...patch }; persist(); }
export const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));

export function upsert(kind, item) {
  const list = state[kind];
  item.updatedAtEpochMs = Date.now();
  const i = list.findIndex((x) => x.uuid === item.uuid);
  if (i >= 0) list[i] = item; else list.push(item);
  persist();
  return item;
}
export function remove(kind, id) {
  state[kind] = state[kind].filter((x) => x.uuid !== id);
  state.checklists = state.checklists.filter((c) => c.parentUuid !== id);
  persist();
}
export function setChecklist(items) { state.checklists = items; persist(); }

// Backup JSON v3 (kompatibel struktur dengan aplikasi Android)
export function exportBackup() {
  return { schemaVersion: 3, app: 'Kalender Bali PWA', exportedAtEpochMs: Date.now(), settings: state.settings,
    otonan: state.otonan, piodalan: state.piodalan, personalEvents: state.personalEvents, checklists: state.checklists };
}
export function importBackup(json, { replace = false } = {}) {
  const v = json.schemaVersion ?? 1;
  if (v > 3) throw new Error('Versi backup tidak didukung: ' + v);
  const norm = {
    otonan: (json.otonan || []).map((o, i) => {
      if (!o.name || !String(o.name).trim()) throw new Error(`Nama profil otonan ke-${i + 1} kosong`);
      return { uuid: o.uuid || uuid(), name: o.name, inputMode: o.inputMode === 'WETON' ? 'WETON' : 'GREGORIAN', birthYear: o.birthYear ?? 2000, birthMonth: o.birthMonth ?? 1, birthDay: o.birthDay ?? 1,
        wukuIndex: o.wukuIndex ?? null, saptawaraIndex: o.saptawaraIndex ?? null, bornBeforeSunrise: !!o.bornBeforeSunrise, notes: o.notes || '',
        reminderEnabled: o.reminderEnabled !== false, reminderDaysCsv: o.reminderDaysCsv || '7,1,0', bantenTier: o.bantenTier || '', updatedAtEpochMs: o.updatedAtEpochMs || 0 };
    }),
    piodalan: (json.piodalan || []).map((p, i) => {
      if (!p.templeName || !String(p.templeName).trim()) throw new Error(`Nama pura piodalan ke-${i + 1} kosong`);
      const ph = p.lunarPhase ? (String(p.lunarPhase).toUpperCase().startsWith('PANG') ? 'Pangelong' : 'Penanggal') : null;
      return { uuid: p.uuid || uuid(), templeName: p.templeName, location: p.location || '', notes: p.notes || '', ruleType: p.ruleType || 'PAWUKON',
        wukuIndex: p.wukuIndex ?? null, saptawaraIndex: p.saptawaraIndex ?? null, sasihNumber: p.sasihNumber ?? null, lunarPhase: ph, lunarDayNumber: p.lunarDayNumber ?? null,
        includeMalaSasih: !!p.includeMalaSasih, reminderEnabled: p.reminderEnabled !== false, reminderDaysCsv: p.reminderDaysCsv || '7,1,0', bantenTier: p.bantenTier || '', directorySlug: p.directorySlug ?? null, updatedAtEpochMs: p.updatedAtEpochMs || 0 };
    }),
    personalEvents: (json.personalEvents || []).map((e, i) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.dateIso || '')) throw new Error(`Tanggal acara pribadi ke-${i + 1} tidak valid: ${e.dateIso}`);
      return { uuid: e.uuid || uuid(), title: e.title || 'Acara', category: e.category || 'LAINNYA', dateIso: e.dateIso, isAllDay: e.isAllDay !== false,
        startMinuteOfDay: e.startMinuteOfDay ?? null, endMinuteOfDay: e.endMinuteOfDay ?? null, notes: e.notes || '', isRecurringYearly: !!e.isRecurringYearly,
        reminderDaysCsv: e.reminderDaysCsv || '1,0', bantenEnabled: !!e.bantenEnabled, bantenTier: e.bantenTier || 'NISTA', updatedAtEpochMs: e.updatedAtEpochMs || 0 };
    }),
    checklists: (json.checklists || []).map((c) => ({ uuid: c.uuid || uuid(), parentUuid: c.parentUuid, parentType: c.parentType || 'OTONAN', tier: c.tier || 'NISTA',
      leadDay: c.leadDay ?? 0, label: c.label || '', isChecked: !!c.isChecked, occurrenceIso: c.occurrenceIso || null })),
  };
  const merge = (cur, inc) => { const m = new Map(cur.map((x) => [x.uuid, x])); for (const x of inc) m.set(x.uuid, x); return [...m.values()]; };
  for (const k of ['otonan', 'piodalan', 'personalEvents', 'checklists']) state[k] = replace ? norm[k] : merge(state[k], norm[k]);
  if (json.settings && replace) state.settings = { ...DEFAULTS, ...json.settings };
  persist();
  return { otonan: norm.otonan.length, piodalan: norm.piodalan.length, personalEvents: norm.personalEvents.length, checklists: norm.checklists.length };
}
export function resetAll() { state = { settings: { ...DEFAULTS }, otonan: [], piodalan: [], personalEvents: [], checklists: [] }; persist(); }
