// Agenda: Otonan keluarga, Piodalan pura, Acara pribadi (+ checklist banten) dan Libur & Cuti.
import { icon, tile, AGENDA_ICON } from '../icons.js';
import { dayInfo, today, otonanIndex, otonanBirthEd, nextOtonan, wetonLabel, pawukonByIndex } from '../cal.js';
import { WUKU, SAPTAWARA, SASIH, toEpochDay, parseIso, isoOf, fromEpochDay } from '../engine.js';
import { PURA, PURA_FILTERS, filterPura, nextOccurrences } from '../pura.js';
import { bantenTemplate, BANTEN_TIER, EVENT_CATEGORY } from '../banten.js';
import { HOLIDAY_KIND } from '../holidays.js';
import { longWeekendPlans } from '../planner.js';
import { buildIcs } from '../ics.js';
import { settings, data, upsert, remove, uuid, setChecklist } from '../store.js';
import { esc, fmtDate, relDays, sheet, toast, confirmDialog, shareFile, HARI_PENDEK, BULAN, hm } from '../ui.js';
import { avatar, groups, timelineHtml, familyName } from '../family.js';
import { patraRule } from '../patra.js';

let tab = 'otonan';
let liburYear = null;
const csv = (s) => String(s || '').split(',').map((x) => parseInt(x, 10)).filter((x) => Number.isFinite(x) && x >= 0);
const REMINDER_OPTS = [14, 7, 3, 1, 0];

// ---------- Aturan & kejadian ----------
export function piodalanRule(p) {
  switch (p.ruleType) {
    case 'PAWUKON': return { type: 'PAWUKON', wuku: p.wukuIndex ?? 0, sapta: p.saptawaraIndex ?? 0 };
    case 'SASIH_TILEM': return { type: 'TILEM', sasih: (p.sasihNumber ?? 1) - 1, includeMala: !!p.includeMalaSasih };
    case 'SASIH_LUNAR_DAY': return { type: 'LUNAR', sasih: (p.sasihNumber ?? 1) - 1, phase: p.lunarPhase || 'Penanggal', n: p.lunarDayNumber ?? 1, includeMala: !!p.includeMalaSasih };
    default: return { type: 'PURNAMA', sasih: (p.sasihNumber ?? 1) - 1, includeMala: !!p.includeMalaSasih };
  }
}
export function ruleLabel(p) {
  const r = piodalanRule(p);
  if (r.type === 'PAWUKON') { const pw = pawukonByIndex(r.wuku * 7 + r.sapta); return `${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name} · tiap 210 hari`; }
  const s = SASIH[r.sasih];
  const mala = r.includeMala ? ' (termasuk Nampih)' : '';
  if (r.type === 'TILEM') return `Tilem Sasih ${s}${mala}`;
  if (r.type === 'LUNAR') return `${r.phase} ${r.n} Sasih ${s}${mala}`;
  return `Purnama Sasih ${s}${mala}`;
}
function eventOccurrences(e, fromEd, toEd) {
  const base = parseIso(e.dateIso);
  if (!e.isRecurringYearly) return base >= fromEd && base <= toEd ? [base] : [];
  const out = [];
  const { y } = fromEpochDay(fromEd);
  const [, mm, dd] = e.dateIso.split('-').map(Number);
  for (let yy = y; yy <= y + 2; yy++) {
    if (mm === 2 && dd === 29 && !((yy % 4 === 0 && yy % 100 !== 0) || yy % 400 === 0)) continue;
    const ed = toEpochDay(yy, mm, dd);
    if (ed >= base && ed >= fromEd && ed <= toEd) out.push(ed);
  }
  return out;
}
export function upcomingAgenda(fromEd, days) {
  const toEd = fromEd + days;
  const d = data();
  const mode = settings().pengalantaka;
  const out = [];
  for (const o of d.otonan) for (const x of nextOtonan(o, fromEd, 2)) if (x.ed <= toEd) out.push({ type: 'OTONAN', id: o.uuid, ed: x.ed, title: `Otonan ${o.name}`, sub: `${x.n != null ? `Otonan ke-${x.n} · ` : ''}${wetonLabel(dayInfo(x.ed).pawukon)}`, item: o });
  for (const p of d.piodalan) for (const ed of nextOccurrences(piodalanRule(p), fromEd, 2, mode)) if (ed <= toEd) out.push({ type: 'PIODALAN', id: p.uuid, ed, title: p.templeName, sub: ruleLabel(p), item: p });
  for (const e of d.personalEvents) for (const ed of eventOccurrences(e, fromEd, toEd)) out.push({ type: 'EVENT', id: e.uuid, ed, title: e.title, sub: `${EVENT_CATEGORY[e.category] || 'Acara'}${e.isAllDay ? '' : ` · ${hm(e.startMinuteOfDay ?? 0)}${e.endMinuteOfDay != null ? '–' + hm(e.endMinuteOfDay) : ''}`}`, item: e });
  return out.sort((a, b) => a.ed - b.ed || a.title.localeCompare(b.title));
}
export function remindersDue(todayEd) {
  return upcomingAgenda(todayEd, 31).filter((a) => {
    const it = a.item;
    if (a.type !== 'EVENT' && it.reminderEnabled === false) return false;
    return csv(it.reminderDaysCsv || (a.type === 'EVENT' ? '1,0' : '7,1,0')).includes(a.ed - todayEd);
  });
}
export function agendaRow(a, todayEd, due = false) {
  return `<li><button class="row" data-agenda="${a.type}" data-id="${esc(a.id)}" data-ed="${a.ed}">
    <span class="date-badge${a.ed === todayEd ? ' today' : ''}"><span class="d">${fromEpochDay(a.ed).d}</span><span class="m">${HARI_PENDEK[dayInfo(a.ed).dow]}</span></span>
    <span class="grow"><span class="title">${icon(AGENDA_ICON[a.type][0], 't-' + AGENDA_ICON[a.type][1])} ${esc(a.title)}</span><div class="meta">${esc(a.sub)}</div></span>
    <span class="end">${due ? `<b style="color:var(--primary)">${a.ed === todayEd ? 'Hari ini' : 'H-' + (a.ed - todayEd)}</b>` : esc(relDays(a.ed, todayEd))}</span></button></li>`;
}

// ---------- ICS ----------
function agendaIcs(kind) {
  const t = today();
  const items = upcomingAgenda(t.bali, 400).filter((a) => !kind || a.type === kind);
  const events = items.map((a) => ({
    uid: `${a.type}-${a.id}-${isoOf(a.ed)}@kalenderbali.pwa`, date: isoOf(a.ed), title: a.title,
    description: [a.sub, a.item.notes].filter(Boolean).join('\n'), location: a.item.location || '',
    reminders: (a.type !== 'EVENT' && a.item.reminderEnabled === false) ? [] : csv(a.item.reminderDaysCsv || (a.type === 'EVENT' ? '1,0' : '7,1,0')), hour: 7,
  }));
  return { ics: buildIcs(kind === 'OTONAN' ? 'Otonan Keluarga' : kind === 'PIODALAN' ? 'Piodalan Pura' : kind === 'EVENT' ? 'Acara Pribadi' : 'Agenda Kalender Bali', events), count: events.length };
}

// ---------- Checklist banten ----------
function checklistFor(parentType, item, occurrenceIso, tier, eventCategory) {
  const all = data().checklists;
  let items = all.filter((c) => c.parentUuid === item.uuid && c.occurrenceIso === occurrenceIso);
  if (!items.length || items[0].tier !== tier) {
    const rest = all.filter((c) => !(c.parentUuid === item.uuid && c.occurrenceIso === occurrenceIso));
    items = bantenTemplate(parentType, tier, eventCategory).map((b) => ({ uuid: uuid(), parentUuid: item.uuid, parentType, tier, leadDay: b.leadDay, label: b.label, isChecked: false, occurrenceIso }));
    setChecklist([...rest, ...items]);
  }
  return items;
}
function checklistHtml(items, occEd) {
  const done = items.filter((c) => c.isChecked).length;
  return `<div class="section-title">Checklist Banten <span class="muted" data-chk-count style="text-transform:none;letter-spacing:0">${done}/${items.length}</span></div>
    <ul class="list">${items.map((c) => `<li><label class="check${c.isChecked ? ' done' : ''}"><input type="checkbox" data-chk="${c.uuid}" ${c.isChecked ? 'checked' : ''}>
      <span><span class="lb">${esc(c.label)}</span><div class="ld">${c.leadDay === 0 ? 'Hari H' : `H-${c.leadDay}`} · ${esc(fmtDate(occEd - c.leadDay, { short: true }))}</div></span></label></li>`).join('')}</ul>`;
}
function bindChecklist(body) {
  body.addEventListener('change', (e) => {
    const id = e.target.dataset?.chk;
    if (!id) return;
    const all = data().checklists.map((c) => (c.uuid === id ? { ...c, isChecked: e.target.checked } : c));
    setChecklist(all);
    e.target.closest('.check').classList.toggle('done', e.target.checked);
    const boxes = body.querySelectorAll('[data-chk]');
    const cnt = body.querySelector('[data-chk-count]');
    if (cnt) cnt.textContent = `${[...boxes].filter((b) => b.checked).length}/${boxes.length}`;
  });
}

// ---------- Detail item ----------
export function openAgendaItem(type, id, ed) {
  const d = data();
  const t = today();
  if (type === 'OTONAN') {
    const o = d.otonan.find((x) => x.uuid === id); if (!o) return;
    const occ = nextOtonan(o, t.bali, 4);
    const target = ed || occ[0].ed;
    const idx = otonanIndex(o);
    const pw = pawukonByIndex(idx);
    const birth = otonanBirthEd(o);
    const tier = o.bantenTier;
    const cl = tier ? checklistFor('OTONAN', o, isoOf(target), tier) : null;
    sheet(o.name, `
      <div class="card pad">
        <div class="small muted">Weton / Oton</div>
        <div style="font-family:var(--font-display);font-size:24px;font-weight:700">${esc(`${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name}`)}</div>
        <div class="small">Urip ${pw.urip} · Ingkel ${esc(pw.ingkel.name)} · Pancasuda ${esc(pw.pancasuda)}</div>
        ${birth != null ? `<div class="small muted mt8">Lahir ${esc(fmtDate(toEpochDay(o.birthYear, o.birthMonth, o.birthDay)))}${o.bornBeforeSunrise ? ' (sebelum Endag Surya)' : ''} · ${esc(dayInfo(birth).saka.lunarText)} Sasih ${esc(dayInfo(birth).saka.sasihLabel)} Saka ${dayInfo(birth).saka.year}</div>` : ''}
        ${o.notes ? `<p class="small" style="margin:8px 0 0">${esc(o.notes)}</p>` : ''}
      </div>
      <div class="section-title">Otonan Berikutnya</div>
      <ul class="list">${occ.map((x) => `<li><button class="row" data-day="${x.ed}"><span class="grow"><span class="title">${esc(fmtDate(x.ed))}</span><div class="meta">${x.n != null ? `Otonan ke-${x.n}` : 'Otonan'} · ${esc(dayInfo(x.ed).saka.lunarText)}</div></span><span class="end">${esc(relDays(x.ed, t.bali))}</span></button></li>`).join('')}</ul>
      ${cl ? checklistHtml(cl, target) : ''}
      <div class="btn-row"><button class="btn card-cta" data-act="petemon">${icon('pawiwahan')} Petemon</button><button class="btn card-cta" data-act="card">${icon('jepun')} Kartu Ucapan</button></div>
      <div class="btn-row"><button class="btn danger" data-act="del">Hapus</button><button class="btn" data-act="ics">.ics</button><button class="btn primary" data-act="edit">Ubah</button></div>`, {
      onMount(body, close) {
        bindChecklist(body);
        body.addEventListener('click', async (e) => {
          const day = e.target.closest('[data-day]'); if (day) { (await import('./day.js')).openDay(+day.dataset.day, { from: day }); return; }
          const a = e.target.closest('[data-act]')?.dataset.act;
          if (a === 'petemon') { close(); const other = d.otonan.find((q) => q.uuid !== o.uuid && familyName(q) === familyName(o)) || d.otonan.find((q) => q.uuid !== o.uuid); location.hash = `#/petemon?a=${o.uuid}${other ? '&b=' + other.uuid : ''}`; return; }
          if (a === 'card') { const x = occ.find((q) => q.ed === target) || occ[0]; (await import('../card.js')).openCard({ kind: 'OTONAN', ed: x.ed, name: o.name, n: x.n }); return; }
          if (a === 'edit') { close(); openOtonanForm(o); }
          if (a === 'ics') { const ev = occ.map((x) => ({ uid: `OTONAN-${o.uuid}-${isoOf(x.ed)}@kalenderbali.pwa`, date: isoOf(x.ed), title: `Otonan ${o.name}`, description: `${x.n != null ? 'Otonan ke-' + x.n + ' · ' : ''}${wetonLabel(dayInfo(x.ed).pawukon)}`, reminders: o.reminderEnabled === false ? [] : csv(o.reminderDaysCsv), hour: 7 })); await shareFile(`otonan-${o.name}.ics`, buildIcs(`Otonan ${o.name}`, ev), 'text/calendar'); }
          if (a === 'del' && await confirmDialog(`Hapus profil otonan "${o.name}"?`, { ok: 'Hapus', danger: true })) { remove('otonan', o.uuid); close(); toast('Profil dihapus'); rerender(); }
        });
      },
    });
  } else if (type === 'PIODALAN') {
    const p = d.piodalan.find((x) => x.uuid === id); if (!p) return;
    const occ = nextOccurrences(piodalanRule(p), t.bali, 3, settings().pengalantaka);
    const target = ed || occ[0];
    const dir = p.directorySlug ? PURA.find((x) => x.slug === p.directorySlug) : null;
    const cl = p.bantenTier && target != null ? checklistFor('PIODALAN', p, isoOf(target), p.bantenTier) : null;
    sheet(p.templeName, `
      <div class="card pad">
        <div style="font-weight:700;font-size:17px">${esc(ruleLabel(p))}</div>
        ${p.location ? `<div class="small muted">${esc(p.location)}</div>` : ''}
        ${dir ? `<p class="small" style="margin:8px 0 0">${esc(dir.notes)} <span class="muted">(${esc(dir.category)})</span></p>` : ''}
        ${p.notes ? `<p class="small" style="margin:8px 0 0">${esc(p.notes)}</p>` : ''}
      </div>
      <div class="section-title">Piodalan Berikutnya</div>
      <ul class="list">${occ.map((x) => `<li><button class="row" data-day="${x}"><span class="grow"><span class="title">${esc(fmtDate(x))}</span><div class="meta">${esc(wetonLabel(dayInfo(x).pawukon))} · ${esc(dayInfo(x).saka.lunarText)}</div></span><span class="end">${esc(relDays(x, t.bali))}</span></button></li>`).join('') || '<li><div class="empty">Tidak ditemukan dalam rentang perhitungan.</div></li>'}</ul>
      ${cl ? checklistHtml(cl, target) : ''}
      <div class="btn-row"><button class="btn danger" data-act="del">Hapus</button><button class="btn" data-act="ics">.ics</button><button class="btn primary" data-act="edit">Ubah</button></div>`, {
      onMount(body, close) {
        bindChecklist(body);
        body.addEventListener('click', async (e) => {
          const day = e.target.closest('[data-day]'); if (day) { (await import('./day.js')).openDay(+day.dataset.day); return; }
          const a = e.target.closest('[data-act]')?.dataset.act;
          if (a === 'edit') { close(); openPiodalanForm(p); }
          if (a === 'ics') { const ev = occ.map((x) => ({ uid: `PIODALAN-${p.uuid}-${isoOf(x)}@kalenderbali.pwa`, date: isoOf(x), title: `Piodalan ${p.templeName}`, description: ruleLabel(p), location: p.location, reminders: p.reminderEnabled === false ? [] : csv(p.reminderDaysCsv), hour: 7 })); await shareFile(`piodalan-${p.templeName}.ics`, buildIcs(`Piodalan ${p.templeName}`, ev), 'text/calendar'); }
          if (a === 'del' && await confirmDialog(`Hapus jadwal piodalan "${p.templeName}"?`, { ok: 'Hapus', danger: true })) { remove('piodalan', p.uuid); close(); toast('Jadwal dihapus'); rerender(); }
        });
      },
    });
  } else {
    const e0 = d.personalEvents.find((x) => x.uuid === id); if (!e0) return;
    const target = ed || parseIso(e0.dateIso);
    const info = dayInfo(target);
    const cl = e0.bantenEnabled ? checklistFor('EVENT', e0, isoOf(target), e0.bantenTier || 'NISTA', e0.category) : null;
    sheet(e0.title, `
      <div class="card pad">
        <div style="font-weight:700;font-size:17px">${esc(fmtDate(target))}</div>
        <div class="small muted">${esc(EVENT_CATEGORY[e0.category] || 'Acara')}${e0.isAllDay ? ' · Seharian' : ` · ${hm(e0.startMinuteOfDay ?? 0)}${e0.endMinuteOfDay != null ? '–' + hm(e0.endMinuteOfDay) : ''}`}${e0.isRecurringYearly ? ' · Berulang tiap tahun' : ''}</div>
        <div class="small mt8">${esc(wetonLabel(info.pawukon))} · ${esc(info.saka.lunarText)} · Sasih ${esc(info.saka.sasihLabel)}</div>
        ${e0.notes ? `<p class="small" style="margin:8px 0 0;white-space:pre-wrap">${esc(e0.notes)}</p>` : ''}
      </div>
      ${cl ? checklistHtml(cl, target) : ''}
      <div class="btn-row"><button class="btn" data-act="day">Detail Hari</button><button class="btn" data-act="ics">.ics</button></div>
      <div class="btn-row" style="margin-top:8px"><button class="btn danger" data-act="del">Hapus</button><button class="btn primary" data-act="edit">Ubah</button></div>`, {
      onMount(body, close) {
        bindChecklist(body);
        body.addEventListener('click', async (e) => {
          const a = e.target.closest('[data-act]')?.dataset.act;
          if (a === 'day') (await import('./day.js')).openDay(target);
          if (a === 'edit') { close(); openEventForm(e0.uuid); }
          if (a === 'ics') { await shareFile(`acara-${e0.title}.ics`, buildIcs('Acara Pribadi', [{ uid: `EVENT-${e0.uuid}@kalenderbali.pwa`, date: isoOf(target), title: e0.title, description: e0.notes, reminders: csv(e0.reminderDaysCsv), hour: 7 }]), 'text/calendar'); }
          if (a === 'del' && await confirmDialog(`Hapus acara "${e0.title}"?`, { ok: 'Hapus', danger: true })) { remove('personalEvents', e0.uuid); close(); toast('Acara dihapus'); rerender(); }
        });
      },
    });
  }
}

// ---------- Form helpers ----------
const field = (label, inner, hint = '') => `<div class="field"><label>${esc(label)}</label>${inner}${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
const sw = (name, label, checked, sub = '') => `<div class="card"><label class="switch-row"><span class="grow"><span style="font-weight:600">${esc(label)}</span>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</span><span class="switch"><input type="checkbox" name="${name}" ${checked ? 'checked' : ''}><span></span></span></label></div>`;
const reminderChips = (cur) => `<div class="chips" data-rem>${REMINDER_OPTS.map((d) => `<button type="button" class="chip ${cur.includes(d) ? 'on' : ''}" data-day="${d}">${d === 0 ? 'Hari H' : 'H-' + d}</button>`).join('')}</div>`;
const tierSelect = (name, cur, allowNone = true) => `<select name="${name}">${allowNone ? `<option value="" ${!cur ? 'selected' : ''}>Tanpa checklist banten</option>` : ''}${Object.entries(BANTEN_TIER).map(([k, v]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>`;
const opts = (arr, cur) => arr.map((v, i) => `<option value="${i}" ${+cur === i ? 'selected' : ''}>${esc(v)}</option>`).join('');
function readReminders(form) { return [...form.querySelectorAll('[data-rem] .chip.on')].map((c) => +c.dataset.day).sort((a, b) => b - a).join(','); }
function bindReminderChips(body) { body.addEventListener('click', (e) => { const c = e.target.closest('[data-rem] .chip'); if (c) c.classList.toggle('on'); }); }

// ---------- Otonan form ----------
export function openOtonanForm(o = null) {
  const t = today();
  const now = fromEpochDay(t.civil);
  const v = o || { uuid: uuid(), name: '', inputMode: 'GREGORIAN', birthYear: now.y - 20, birthMonth: now.m, birthDay: now.d, wukuIndex: 0, saptawaraIndex: 0, bornBeforeSunrise: false, notes: '', reminderEnabled: true, reminderDaysCsv: '7,1,0', bantenTier: '' };
  const iso = `${String(v.birthYear).padStart(4, '0')}-${String(v.birthMonth).padStart(2, '0')}-${String(v.birthDay).padStart(2, '0')}`;
  sheet(o ? 'Ubah Otonan' : 'Catat Otonan', `<form class="form" novalidate>
    ${field('Nama', `<input type="text" name="name" value="${esc(v.name)}" placeholder="mis. Made Wirawan" required autocomplete="off">`)}
    ${field('Keluarga', `<input type="text" name="family" list="fam-list" value="${esc(v.family || '')}" placeholder="mis. Keluarga Wirawan" autocomplete="off"><datalist id="fam-list">${[...new Set(data().otonan.map((x) => (x.family || '').trim()).filter(Boolean))].map((f) => `<option value="${esc(f)}"></option>`).join('')}</datalist>`, 'Mengelompokkan profil di Ruang Keluarga (opsional).')}
    <div class="segmented" data-mode><button type="button" data-m="GREGORIAN" class="${v.inputMode !== 'WETON' ? 'on' : ''}">Tanggal Lahir</button><button type="button" data-m="WETON" class="${v.inputMode === 'WETON' ? 'on' : ''}">Weton</button></div>
    <div data-g ${v.inputMode === 'WETON' ? 'hidden' : ''}>
      ${field('Tanggal lahir', `<input type="date" name="birth" value="${iso}" min="1900-01-01" max="2150-12-31">`)}
      <div class="mt8">${sw('bbs', 'Lahir sebelum Endag Surya', v.bornBeforeSunrise, 'Lahir sebelum matahari terbit dihitung hari sebelumnya')}</div>
    </div>
    <div data-w class="two" ${v.inputMode === 'WETON' ? '' : 'hidden'}>
      ${field('Saptawara', `<select name="sapta">${opts(SAPTAWARA.map((s) => s[0] || s.name || s), v.saptawaraIndex)}</select>`)}
      ${field('Wuku', `<select name="wuku">${opts(WUKU.map((w) => w[0] || w.name || w), v.wukuIndex)}</select>`)}
    </div>
    <div class="callout info" data-preview></div>
    ${field('Catatan', `<textarea name="notes" placeholder="Opsional">${esc(v.notes)}</textarea>`)}
    ${sw('rem', 'Pengingat Otonan', v.reminderEnabled !== false)}
    ${field('Ingatkan', reminderChips(csv(v.reminderDaysCsv)))}
    ${field('Checklist banten', tierSelect('tier', v.bantenTier))}
    <button class="btn primary block" type="submit">Simpan</button>
  </form>`, {
    onMount(body, close) {
      const f = body.querySelector('form');
      let mode = v.inputMode === 'WETON' ? 'WETON' : 'GREGORIAN';
      bindReminderChips(body);
      const build = () => {
        const [by, bm, bd] = (f.birth.value || iso).split('-').map(Number);
        return { ...v, name: f.name.value.trim(), family: f.family.value.trim(), inputMode: mode, birthYear: by, birthMonth: bm, birthDay: bd, bornBeforeSunrise: f.bbs.checked,
          wukuIndex: +f.wuku.value, saptawaraIndex: +f.sapta.value, notes: f.notes.value, reminderEnabled: f.rem.checked, reminderDaysCsv: readReminders(f), bantenTier: f.tier.value };
      };
      const preview = () => {
        try {
          const x = build();
          if (x.inputMode === 'GREGORIAN' && !f.birth.value) throw new Error();
          const pw = pawukonByIndex(otonanIndex(x));
          const nx = nextOtonan(x, t.bali, 1)[0];
          body.querySelector('[data-preview]').innerHTML = `Weton: <b>${esc(`${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name}`)}</b> (urip ${pw.urip})<br>Otonan berikutnya: <b>${esc(fmtDate(nx.ed))}</b>${nx.n != null ? ` · ke-${nx.n}` : ''}`;
        } catch { body.querySelector('[data-preview]').textContent = 'Isi tanggal lahir yang valid.'; }
      };
      preview();
      f.addEventListener('input', preview);
      f.addEventListener('change', preview);
      body.querySelector('[data-mode]').addEventListener('click', (e) => {
        const b = e.target.closest('[data-m]'); if (!b) return;
        mode = b.dataset.m;
        body.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b));
        body.querySelector('[data-g]').hidden = mode === 'WETON';
        body.querySelector('[data-w]').hidden = mode !== 'WETON';
        preview();
      });
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const x = build();
        if (!x.name) { toast('Nama profil tidak boleh kosong'); f.name.focus(); return; }
        if (x.inputMode === 'GREGORIAN' && !f.birth.value) { toast('Tanggal lahir tidak valid'); return; }
        upsert('otonan', x); close(); toast('Otonan disimpan'); rerender();
      });
    },
  });
}

// ---------- Direktori pura ----------
function openDirectory(onPick) {
  let filter = 'Semua', q = '';
  const listHtml = () => {
    const items = filterPura(PURA, filter).filter((p) => !q || (p.name + ' ' + p.location + ' ' + p.regency).toLowerCase().includes(q.toLowerCase()));
    return items.length ? `<ul class="list">${items.map((p) => `<li><button class="row" data-slug="${p.slug}"><span class="grow"><span class="title">${esc(p.name)}</span><div class="meta">${esc(p.location)} · ${esc(p.category)}</div><div class="meta">${esc(p.notes)}</div></span><span class="chev">›</span></button></li>`).join('')}</ul>` : '<div class="card"><div class="empty">Pura tidak ditemukan.</div></div>';
  };
  sheet('Direktori Pura', `<div class="field search"><input type="search" placeholder="Cari pura atau daerah" data-q aria-label="Cari pura atau daerah"></div>
    <div class="scroll-x mt8" data-filters>${PURA_FILTERS.map((f) => `<button class="chip ${f === filter ? 'on' : ''}" data-f="${esc(f)}">${esc(f)}</button>`).join('')}</div>
    <div class="mt12" data-list>${listHtml()}</div>`, {
    onMount(body, close) {
      const upd = () => { body.querySelector('[data-list]').innerHTML = listHtml(); };
      body.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; upd(); });
      body.addEventListener('click', (e) => {
        const f = e.target.closest('[data-f]');
        if (f) { filter = f.dataset.f; body.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === f)); upd(); return; }
        const s = e.target.closest('[data-slug]');
        if (s) { close(); onPick(PURA.find((p) => p.slug === s.dataset.slug)); }
      });
    },
  });
}
function fromDirectory(p, base) {
  const r = p.rule;
  return { ...base, templeName: p.name, location: p.location, directorySlug: p.slug,
    ruleType: r.type === 'PAWUKON' ? 'PAWUKON' : 'SASIH_PURNAMA', wukuIndex: r.type === 'PAWUKON' ? r.wuku : null, saptawaraIndex: r.type === 'PAWUKON' ? r.sapta : null,
    sasihNumber: r.type === 'PAWUKON' ? null : r.sasih + 1, includeMalaSasih: !!r.includeMala, lunarPhase: null, lunarDayNumber: null };
}

// ---------- Piodalan form ----------
export function openPiodalanForm(p = null, preset = null) {
  const v = p || { uuid: uuid(), templeName: '', location: '', notes: '', ruleType: 'PAWUKON', wukuIndex: 0, saptawaraIndex: 0, sasihNumber: 4, lunarPhase: 'Penanggal', lunarDayNumber: 1, includeMalaSasih: false, reminderEnabled: true, reminderDaysCsv: '7,1,0', bantenTier: '', directorySlug: null, ...(preset || {}) };
  const sasihOpts = SASIH.map((s, i) => `<option value="${i + 1}" ${(v.sasihNumber ?? 1) === i + 1 ? 'selected' : ''}>${esc(s)}</option>`).join('');
  sheet(p ? 'Ubah Piodalan' : 'Jadwal Piodalan', `<form class="form" novalidate>
    <button type="button" class="btn block" data-act="dir">${icon('candi')} Pilih dari Direktori Pura</button>
    ${field('Nama pura', `<input type="text" name="temple" value="${esc(v.templeName)}" placeholder="mis. Pura Dalem Desa" autocomplete="off">`)}
    ${field('Lokasi', `<input type="text" name="loc" value="${esc(v.location)}" placeholder="Opsional" autocomplete="off">`)}
    ${field('Aturan piodalan', `<select name="rt">
      <option value="PAWUKON" ${v.ruleType === 'PAWUKON' ? 'selected' : ''}>Pawukon (tiap 210 hari)</option>
      <option value="SASIH_PURNAMA" ${v.ruleType === 'SASIH_PURNAMA' ? 'selected' : ''}>Purnama Sasih (tahunan)</option>
      <option value="SASIH_TILEM" ${v.ruleType === 'SASIH_TILEM' ? 'selected' : ''}>Tilem Sasih (tahunan)</option>
      <option value="SASIH_LUNAR_DAY" ${v.ruleType === 'SASIH_LUNAR_DAY' ? 'selected' : ''}>Penanggal/Pangelong Sasih</option></select>`)}
    <div class="two" data-pw>
      ${field('Saptawara', `<select name="sapta">${opts(SAPTAWARA.map((s) => s[0] || s.name || s), v.saptawaraIndex ?? 0)}</select>`)}
      ${field('Wuku', `<select name="wuku">${opts(WUKU.map((w) => w[0] || w.name || w), v.wukuIndex ?? 0)}</select>`)}
    </div>
    <div data-ss>
      ${field('Sasih', `<select name="sasih">${sasihOpts}</select>`)}
      <div class="two mt8" data-ld>
        ${field('Fase', `<select name="phase"><option ${v.lunarPhase !== 'Pangelong' ? 'selected' : ''}>Penanggal</option><option ${v.lunarPhase === 'Pangelong' ? 'selected' : ''}>Pangelong</option></select>`)}
        ${field('Hari ke-', `<select name="n">${Array.from({ length: 15 }, (_, i) => `<option ${(v.lunarDayNumber ?? 1) === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>`)}
      </div>
      <div class="mt8">${sw('mala', 'Sertakan Nampih (Mala Sasih)', v.includeMalaSasih)}</div>
    </div>
    <div class="callout info" data-preview></div>
    ${field('Catatan', `<textarea name="notes" placeholder="Opsional">${esc(v.notes)}</textarea>`)}
    ${sw('rem', 'Pengingat Piodalan', v.reminderEnabled !== false)}
    ${field('Ingatkan', reminderChips(csv(v.reminderDaysCsv)))}
    ${field('Checklist banten', tierSelect('tier', v.bantenTier))}
    <button class="btn primary block" type="submit">Simpan</button>
  </form>`, {
    onMount(body, close) {
      const f = body.querySelector('form');
      bindReminderChips(body);
      let slug = v.directorySlug;
      const build = () => ({ ...v, templeName: f.temple.value.trim(), location: f.loc.value.trim(), ruleType: f.rt.value, wukuIndex: +f.wuku.value, saptawaraIndex: +f.sapta.value,
        sasihNumber: +f.sasih.value, lunarPhase: f.phase.value, lunarDayNumber: +f.n.value, includeMalaSasih: f.mala.checked, notes: f.notes.value,
        reminderEnabled: f.rem.checked, reminderDaysCsv: readReminders(f), bantenTier: f.tier.value, directorySlug: slug });
      const sync = () => {
        const rt = f.rt.value;
        body.querySelector('[data-pw]').hidden = rt !== 'PAWUKON';
        body.querySelector('[data-ss]').hidden = rt === 'PAWUKON';
        body.querySelector('[data-ld]').hidden = rt !== 'SASIH_LUNAR_DAY';
        const x = build();
        const nx = nextOccurrences(piodalanRule(x), today().bali, 2, settings().pengalantaka);
        body.querySelector('[data-preview]').innerHTML = `${esc(ruleLabel(x))}<br>Berikutnya: <b>${nx.map((e) => esc(fmtDate(e, { short: true }))).join(', ') || '—'}</b>`;
      };
      sync();
      f.addEventListener('change', sync);
      f.temple.addEventListener('input', () => { slug = null; });
      body.querySelector('[data-act=dir]').addEventListener('click', () => openDirectory((pura) => {
        const x = fromDirectory(pura, build());
        slug = x.directorySlug;
        f.temple.value = x.templeName; f.loc.value = x.location; f.rt.value = x.ruleType;
        if (x.ruleType === 'PAWUKON') { f.wuku.value = x.wukuIndex; f.sapta.value = x.saptawaraIndex; } else { f.sasih.value = x.sasihNumber; }
        f.mala.checked = x.includeMalaSasih;
        if (!f.notes.value) f.notes.value = pura.notes;
        sync();
      }));
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const x = build();
        if (!x.templeName) { toast('Nama pura tidak boleh kosong'); f.temple.focus(); return; }
        if (x.ruleType === 'PAWUKON') { x.sasihNumber = null; x.lunarPhase = null; x.lunarDayNumber = null; x.includeMalaSasih = false; }
        else { x.wukuIndex = null; x.saptawaraIndex = null; if (x.ruleType !== 'SASIH_LUNAR_DAY') { x.lunarPhase = null; x.lunarDayNumber = null; } }
        upsert('piodalan', x); close(); toast('Jadwal piodalan disimpan'); rerender();
      });
    },
  });
}

// ---------- Acara form ----------
export function openEventForm(id = null, iso = null, preset = null) {
  const e0 = id ? data().personalEvents.find((x) => x.uuid === id) : null;
  const v = e0 || { uuid: uuid(), title: '', category: 'LAINNYA', dateIso: iso || isoOf(today().civil), isAllDay: true, startMinuteOfDay: 9 * 60, endMinuteOfDay: 10 * 60, notes: '', isRecurringYearly: false, reminderDaysCsv: '1,0', bantenEnabled: false, bantenTier: 'NISTA', ...(preset || {}) };
  const tm = (m) => (m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  sheet(e0 ? 'Ubah Acara' : 'Acara Pribadi', `<form class="form" novalidate>
    ${field('Judul', `<input type="text" name="title" value="${esc(v.title)}" placeholder="mis. Metatah Putu" autocomplete="off">`)}
    <div class="two">
      ${field('Kategori', `<select name="cat">${Object.entries(EVENT_CATEGORY).map(([k, l]) => `<option value="${k}" ${v.category === k ? 'selected' : ''}>${esc(k === 'LAINNYA' ? 'Lainnya' : l)}</option>`).join('')}</select>`)}
      ${field('Tanggal', `<input type="date" name="date" value="${esc(v.dateIso)}" min="1900-01-01" max="2150-12-31">`)}
    </div>
    <div class="callout info small" data-preview></div>
    ${sw('allday', 'Acara seharian', v.isAllDay)}
    <div class="two" data-time ${v.isAllDay ? 'hidden' : ''}>
      ${field('Mulai', `<input type="time" name="start" value="${tm(v.startMinuteOfDay)}">`)}
      ${field('Selesai', `<input type="time" name="end" value="${tm(v.endMinuteOfDay)}">`)}
    </div>
    ${sw('yearly', 'Ulangi tiap tahun', v.isRecurringYearly)}
    ${field('Catatan', `<textarea name="notes" placeholder="Opsional">${esc(v.notes)}</textarea>`)}
    ${field('Ingatkan', reminderChips(csv(v.reminderDaysCsv)))}
    ${sw('banten', 'Checklist persiapan banten', v.bantenEnabled)}
    <div data-tier ${v.bantenEnabled ? '' : 'hidden'}>${field('Tingkat banten', tierSelect('tier', v.bantenTier || 'NISTA', false))}</div>
    <button class="btn primary block" type="submit">Simpan</button>
  </form>`, {
    onMount(body, close) {
      const f = body.querySelector('form');
      bindReminderChips(body);
      const sync = () => {
        body.querySelector('[data-time]').hidden = f.allday.checked;
        body.querySelector('[data-tier]').hidden = !f.banten.checked;
        if (/^\d{4}-\d{2}-\d{2}$/.test(f.date.value)) {
          const info = dayInfo(parseIso(f.date.value));
          body.querySelector('[data-preview]').innerHTML = `${esc(wetonLabel(info.pawukon))} · ${esc(info.saka.lunarText)} · Sasih ${esc(info.saka.sasihLabel)}${info.rahinan.length ? '<br>' + info.rahinan.map((r) => esc(r.title)).join(', ') : ''} · <a href="#/dewasa" data-dw>Cek Dewasa</a>`;
        }
      };
      sync();
      f.addEventListener('change', sync);
      body.addEventListener('click', async (e) => {
        if (e.target.closest('[data-dw]')) {
          e.preventDefault();
          const k = { PAWIWAHAN: 'PAWIWAHAN', METATAH: 'MANUSA_YADNYA', MANUSA_YADNYA: 'MANUSA_YADNYA', MELASPAS: 'MEMBANGUN', NGABEN: 'PITRA_YADNYA' }[f.cat.value] || 'DEWA_YADNYA';
          (await import('./dewasa.js')).openDewasaDetail(parseIso(f.date.value), k);
        }
      });
      const toMin = (s) => { if (!s) return null; const [h, m] = s.split(':').map(Number); return h * 60 + m; };
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const x = { ...v, title: f.title.value.trim(), category: f.cat.value, dateIso: f.date.value, isAllDay: f.allday.checked, startMinuteOfDay: f.allday.checked ? null : toMin(f.start.value),
          endMinuteOfDay: f.allday.checked ? null : toMin(f.end.value), isRecurringYearly: f.yearly.checked, notes: f.notes.value, reminderDaysCsv: readReminders(f), bantenEnabled: f.banten.checked, bantenTier: f.tier.value };
        if (!x.title) { toast('Judul acara tidak boleh kosong'); f.title.focus(); return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(x.dateIso)) { toast('Tanggal tidak valid'); return; }
        if (!x.isAllDay && x.startMinuteOfDay != null && x.endMinuteOfDay != null && x.endMinuteOfDay < x.startMinuteOfDay) { toast('Waktu selesai sebelum waktu mulai'); return; }
        upsert('personalEvents', x); close(); toast('Acara pribadi disimpan'); rerender();
      });
    },
  });
}

// ---------- Render tab ----------
let shellRef = null;
function rerender() { if (shellRef && location.hash.startsWith('#/agenda')) shellRef.rerender(); }

function liburHtml(t) {
  const y = liburYear || fromEpochDay(t.civil).y;
  const st = settings();
  const list = [];
  for (let ed = toEpochDay(y, 1, 1); ed <= toEpochDay(y, 12, 31); ed++) {
    const info = dayInfo(ed);
    for (const h of info.holidays) if (h.kind !== 'DISPENSASI' || st.showDispensasi) list.push({ ed, h });
  }
  const plans = longWeekendPlans(y, (yy, mm, dd) => dayInfo(toEpochDay(yy, mm, dd)).holidays.filter((h) => h.kind !== 'DISPENSASI'), t.civil);
  return `
    <div class="flex between"><button class="icon-btn" data-y="${y - 1}" aria-label="Tahun sebelumnya">‹</button><h2 style="font-family:var(--font-display)">${y}</h2><button class="icon-btn" data-y="${y + 1}" aria-label="Tahun berikutnya">›</button></div>
    ${y < 2020 || y > 2027 ? '<div class="callout mt12 small">Data resmi libur & cuti bersama tersedia 2020–2027. Tahun lain memakai perhitungan tanggal tetap & Paskah; hari raya Islam/Imlek/Waisak tidak termasuk.</div>' : ''}
    <div class="section-title">Saran Long Weekend</div>
    ${plans.length ? `<ul class="list">${plans.slice(0, 14).map((p) => `<li><div class="row static"><span class="grow">
      <span class="title">${esc(fmtDate(p.start, { short: true, year: false }))} – ${esc(fmtDate(p.end, { short: true, year: false }))} · ${p.totalDaysOff} Hari Libur Beruntun</span>
      ${p.leave.length ? `<div class="meta">Saran cuti: ${p.leave.map((e) => esc(fmtDate(e, { short: true, year: false }))).join(', ')}</div>` : ''}
      <div class="meta">${esc([...new Set(p.holidays.map((h) => h.title))].join(' · '))}</div></span>
      <span class="badge ${p.leave.length ? 'r-BAIK' : 'r-SANGAT_BAIK'}">${p.leave.length ? `Ambil ${p.leave.length} Cuti` : 'Tanpa Cuti'}</span></div></li>`).join('')}</ul>` : '<div class="card"><div class="empty">Tidak ada saran long weekend tersisa tahun ini.</div></div>'}
    <div class="section-title">Hari Libur & Cuti ${y}</div>
    <ul class="list">${list.map(({ ed, h }) => `<li><button class="row" data-dayed="${ed}"><span class="date-badge${ed === t.civil ? ' today' : ''}"><span class="d">${fromEpochDay(ed).d}</span><span class="m">${BULAN[fromEpochDay(ed).m - 1].slice(0, 3)}</span></span>
      <span class="grow"><span class="title" style="font-size:14.5px">${esc(h.title)}</span><div class="meta">${HARI_PENDEK[dayInfo(ed).dow]} · <span class="badge k-${h.kind}">${esc(HOLIDAY_KIND[h.kind].label)}</span></div></span></button></li>`).join('')}</ul>`;
}

export function render(root, params, shell) {
  shellRef = shell;
  if (params.tab) tab = params.tab;
  const t = today();
  const d = data();
  const titles = { otonan: 'Ruang Keluarga', piodalan: 'Piodalan Pura', acara: 'Acara Pribadi', libur: 'Libur & Cuti' };
  shell.setTitle('Agenda', titles[tab]);
  const seg = `<div class="segmented" style="margin-bottom:6px">${Object.entries({ otonan: 'Otonan', piodalan: 'Piodalan', acara: 'Acara', libur: 'Libur' }).map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  let body = '';
  const addBtn = (label, act) => `<div class="btn-row"><button class="btn primary" data-act="${act}">＋ ${label}</button><button class="btn" data-act="ics-${act}">Ekspor .ics</button></div>`;
  if (tab === 'otonan') {
    // Ruang Keluarga: garis waktu satu siklus + kartu anggota per keluarga.
    const gs = groups(t.bali);
    body = addBtn('Catat Otonan', 'otonan') + (gs.length ? `${timelineHtml(t.bali)}${gs.map(([name, ms]) => `
      <div class="section-title">${esc(name)} <span class="muted" style="text-transform:none;letter-spacing:0">${ms.length} orang</span>${ms.length >= 2 ? `<a href="#/petemon?a=${ms[0].o.uuid}&b=${ms[1].o.uuid}">Petemon</a>` : ''}</div>
      <div class="fam-grid">${ms.map(({ o, nx, days, frac, pw }) => `<button class="fam-card${days <= 7 ? ' soon' : ''}" data-agenda="OTONAN" data-id="${o.uuid}" data-ed="${nx.ed}">
        ${avatar(o, { size: 52, frac })}
        <span class="fam-n">${esc(o.name)}</span>
        <span class="fam-w">${esc(`${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name}`)}</span>
        <span class="fam-x">${days === 0 ? '<b>Otonan hari ini</b>' : `<b>${esc(relDays(nx.ed, t.bali))}</b>`} · ${nx.n != null ? `ke-${nx.n}` : esc(fmtDate(nx.ed, { short: true, year: false }))}</span>
      </button>`).join('')}</div>`).join('')}
      ${patraRule('mt16')}`
      : `<div class="card"><div class="empty">${tile('canang', 'gold', 'big')}Ruang Keluarga masih kosong.<br>Catat otonan keluarga untuk pengingat, garis waktu otonan, Petemon & Dewasa Ayu pemohon.</div></div>`);
  } else if (tab === 'piodalan') {
    const mode = settings().pengalantaka;
    const rows = d.piodalan.map((p) => ({ p, nx: nextOccurrences(piodalanRule(p), t.bali, 1, mode)[0] })).sort((a, b) => (a.nx ?? 1e9) - (b.nx ?? 1e9));
    body = addBtn('Tambah Piodalan', 'piodalan') + `<div class="section-title">Jadwal (${rows.length})<button data-act="dir">Direktori Pura</button></div>` + (rows.length ? `<ul class="list">${rows.map(({ p, nx }) => `<li><button class="row" data-agenda="PIODALAN" data-id="${p.uuid}" data-ed="${nx ?? ''}">
        ${nx != null ? `<span class="date-badge${nx === t.bali ? ' today' : ''}"><span class="d">${fromEpochDay(nx).d}</span><span class="m">${BULAN[fromEpochDay(nx).m - 1].slice(0, 3)}</span></span>` : ''}
        <span class="grow"><span class="title">${esc(p.templeName)}</span><div class="meta">${esc(ruleLabel(p))}</div></span><span class="end">${nx != null ? esc(relDays(nx, t.bali)) : ''}</span></button></li>`).join('')}</ul>`
      : `<div class="card"><div class="empty">${tile('candi', 'sage', 'big')}Belum ada jadwal Piodalan.<br>Pilih dari Direktori Pura (44 pura) atau buat aturan sendiri.</div></div>`);
  } else if (tab === 'acara') {
    const up = upcomingAgenda(t.bali - 1, 800).filter((a) => a.type === 'EVENT');
    const upIds = new Set(up.map((a) => a.id));
    const past = d.personalEvents.filter((e) => !upIds.has(e.uuid)).sort((a, b) => b.dateIso.localeCompare(a.dateIso));
    body = addBtn('Tambah Acara', 'acara') + `<div class="section-title">Mendatang (${up.length})</div>` + (up.length ? `<ul class="list">${up.map((a) => agendaRow(a, t.bali)).join('')}</ul>` : `<div class="card"><div class="empty">${tile('acara', 'terra', 'big')}Belum ada Acara Pribadi mendatang.</div></div>`)
      + (past.length ? `<div class="section-title">Lalu (${past.length})</div><ul class="list">${past.map((e) => agendaRow({ type: 'EVENT', id: e.uuid, ed: parseIso(e.dateIso), title: e.title, sub: EVENT_CATEGORY[e.category] || 'Acara', item: e }, t.bali)).join('')}</ul>` : '');
  } else {
    body = liburHtml(t);
  }
  root.innerHTML = seg + body;
  root.onclick = async (e) => {
    const tb = e.target.closest('[data-tab]');
    if (tb) { tab = tb.dataset.tab; history.replaceState(null, '', `#/agenda?tab=${tab}`); shell.rerender(); return; }
    const yb = e.target.closest('[data-y]');
    if (yb) { liburYear = +yb.dataset.y; shell.rerender(); return; }
    const dd = e.target.closest('[data-dayed]');
    if (dd) { (await import('./day.js')).openDay(+dd.dataset.dayed); return; }
    const ag = e.target.closest('[data-agenda]');
    if (ag) { openAgendaItem(ag.dataset.agenda, ag.dataset.id, ag.dataset.ed ? +ag.dataset.ed : null); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'otonan') openOtonanForm();
    if (a === 'piodalan') openPiodalanForm();
    if (a === 'acara') openEventForm();
    if (a === 'dir') openDirectory((pura) => openPiodalanForm(null, fromDirectory(pura, { uuid: uuid(), notes: pura.notes, reminderEnabled: true, reminderDaysCsv: '7,1,0', bantenTier: '' })));
    if (a && a.startsWith('ics-')) {
      const kind = { 'ics-otonan': 'OTONAN', 'ics-piodalan': 'PIODALAN', 'ics-acara': 'EVENT' }[a];
      const { ics, count } = agendaIcs(kind);
      if (!count) { toast('Belum ada data untuk diekspor'); return; }
      const r = await shareFile(`${kind.toLowerCase()}-kalender-bali.ics`, ics, 'text/calendar');
      if (r !== 'cancelled') toast(`${count} jadwal diekspor`);
    }
  };
}
export { agendaIcs };
