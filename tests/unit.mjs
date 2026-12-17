// Uji unit modul pendukung (ICS, libur, long weekend, banten, piodalan, backup).
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { rahinanOf } from '../js/rahinan.js';
import { holidaysOf } from '../js/holidays.js';
import { longWeekendPlans } from '../js/planner.js';
import { buildIcs, alarmTrigger } from '../js/ics.js';
import { bantenTemplate } from '../js/banten.js';
import { PURA, matchesRule, nextOccurrences } from '../js/pura.js';

// localStorage tiruan untuk store.js
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const store = await import('../js/store.js');

let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error('GAGAL:', name, '\n ', e.message); process.exitCode = 1; } };
const hol = (iso, opt) => { const ed = E.parseIso(iso); const p = E.pawukonOf(ed); const { y, m, d } = E.fromEpochDay(ed); return holidaysOf(y, m, d, rahinanOf(ed, p, (x) => E.sakaOf(x)), opt); };

test('epoch day bolak-balik', () => {
  for (const iso of ['1900-03-01', '2000-02-29', '2026-12-17', '2100-12-31']) assert.equal(E.isoOf(E.parseIso(iso)), iso);
});
test('Nyepi 2026 libur nasional tanpa duplikat', () => {
  const h = hol('2026-03-19');
  assert.equal(h.filter((x) => x.kind === 'NASIONAL').length, 1);
  assert.match(h[0].title, /Nyepi/);
});
test('cuti bersama bisa disembunyikan', () => {
  assert.ok(hol('2026-12-24').some((x) => x.kind === 'CUTI'));
  assert.ok(!hol('2026-12-24', { cuti: false }).some((x) => x.kind === 'CUTI'));
});
test('libur rumus di luar tabel (Natal & Paskah 2030)', () => {
  assert.ok(hol('2030-12-25').some((x) => x.kind === 'NASIONAL'));
  assert.ok(hol('2030-04-19').some((x) => /Wafat/i.test(x.title))); // Paskah 2030 = 21 April
});
test('long weekend 2026', () => {
  const plans = longWeekendPlans(2026, (y, m, d) => hol(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`).filter((h) => h.kind !== 'DISPENSASI'));
  assert.ok(plans.length > 5);
  for (const p of plans) { assert.ok(p.totalDaysOff >= 3); assert.ok(p.leave.length <= 2); assert.ok(p.holidays.length > 0); }
  for (let i = 1; i < plans.length; i++) assert.ok(plans[i].start >= plans[i - 1].start);
});
test('ICS: CRLF, lipat 75 oktet, VALARM', () => {
  const ics = buildIcs('Uji', [{ uid: 'a@kb', date: '2026-12-23', title: 'Purnama Kapitu — ' + 'sangat panjang '.repeat(10), description: 'baris1\nbaris2; koma, ok', reminders: [1, 0], hour: 7 }]);
  const lines = ics.split('\r\n');
  assert.equal(lines.at(-1), '');
  for (const l of lines) assert.ok(Buffer.byteLength(l, 'utf8') <= 75, 'baris > 75 oktet: ' + l);
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261223'));
  assert.ok(ics.includes('DTEND;VALUE=DATE:20261224'));
  assert.equal(ics.split('BEGIN:VALARM').length - 1, 2);
  assert.ok(ics.includes('baris1\\nbaris2\\; koma\\, ok'));
  assert.equal(typeof alarmTrigger(1, 7), 'string');
});
test('banten: template terurut H-n menurun', () => {
  for (const t of ['NISTA', 'MADYA', 'UTAMA']) for (const p of ['OTONAN', 'PIODALAN', 'EVENT']) {
    const b = bantenTemplate(p, t, 'PAWIWAHAN');
    assert.ok(b.length > 0);
    for (let i = 1; i < b.length; i++) assert.ok(b[i].leadDay <= b[i - 1].leadDay);
  }
});
test('direktori pura: aturan menghasilkan jadwal', () => {
  assert.equal(PURA.length, 44);
  const from = E.parseIso('2026-01-01');
  for (const p of PURA) {
    const occ = nextOccurrences(p.rule, from, 2);
    assert.equal(occ.length, 2, p.name);
    for (const ed of occ) assert.ok(matchesRule(p.rule, ed), p.name);
    if (p.rule.type === 'PAWUKON') assert.equal(occ[1] - occ[0], 210, p.name);
  }
});
test('backup v3: ekspor → impor bolak-balik', () => {
  store.resetAll();
  store.upsert('otonan', { uuid: 'o1', name: 'Made', inputMode: 'GREGORIAN', birthYear: 1995, birthMonth: 3, birthDay: 14 });
  store.upsert('personalEvents', { uuid: 'e1', title: 'Metatah', dateIso: '2027-01-10', category: 'METATAH' });
  const json = JSON.parse(JSON.stringify(store.exportBackup()));
  assert.equal(json.schemaVersion, 3);
  store.resetAll();
  const r = store.importBackup(json, { replace: true });
  assert.deepEqual([r.otonan, r.personalEvents], [1, 1]);
  assert.equal(store.data().otonan[0].name, 'Made');
  assert.throws(() => store.importBackup({ schemaVersion: 9 }));
  assert.throws(() => store.importBackup({ personalEvents: [{ title: 'x', dateIso: '10/01/2027' }] }));
});
test('impor format Android (PANGELONG)', () => {
  store.resetAll();
  store.importBackup({ schemaVersion: 2, piodalan: [{ templeName: 'Pura Uji', ruleType: 'SASIH_LUNAR_DAY', sasihNumber: 4, lunarPhase: 'PANGELONG', lunarDayNumber: 5 }] });
  assert.equal(store.data().piodalan[0].lunarPhase, 'Pangelong');
});
console.log(`unit: ${passed} lulus`);
