// Membandingkan mesin JS dengan keluaran mesin asli (dijalankan di JVM).
// Pemakaian: node tests/compare-oracle.mjs <oracle.txt> <MODE>
import fs from 'node:fs';
import readline from 'node:readline';
import zlib from 'node:zlib';
import * as E from '../js/engine.js';
import { rahinanOf } from '../js/rahinan.js';

const [file, mode = 'AUTO_2000'] = process.argv.slice(2);
const up = (s) => s.toUpperCase().replace(/[ -]/g, '_');
const rl = readline.createInterface({ input: file.endsWith('.gz') ? fs.createReadStream(file).pipe(zlib.createGunzip()) : fs.createReadStream(file) });
let n = 0, bad = 0; const fails = {};
for await (const line of rl) {
  n++;
  const g = (k) => (line.match(new RegExp(`[(, ]${k}=([^,)\\]]+)`)) || [])[1];
  const iso = g('gregorian');
  const ed = E.parseIso(iso);
  const p = E.pawukonOf(ed);
  const s = E.sakaOf(ed, mode);
  const exp = {
    dayOfPawukon: String(p.index), wuku: up(p.wuku.name), ekawara: p.ekawara === 'Luang' ? 'LUANG' : 'NONE', dwiwara: up(p.dwiwara),
    triwara: up(p.triwara), caturwara: up(p.caturwara), pancawara: up(p.pancawara.name), sadwara: up(p.sadwara),
    saptawara: up(p.saptawara.name), astawara: up(p.astawara), sangawara: up(p.sangawara), dasawara: up(p.dasawara),
    ingkel: up(p.ingkel.name), jejepan: up(p.jejepan), watekAlit: up(p.watekAlit), watekMadya: up(p.watekMadya),
    lintang: up(p.lintang), pancasuda: up(p.pancasuda), pararasan: up(p.pararasan), rakam: up(p.rakam), ekaJalaRsi: up(p.ekaJalaRsi.name),
    sakaYear: String(s.year), sasih: E.SASIH_ENUM[s.sasih], isMalaSasih: String(s.mala), isNgunaratri: String(s.ngunaratri),
    isPurnama: String(s.purnama), isTilem: String(s.tilem), isFirstDayOfSasih: String(s.firstDay), pratiti: up(s.pratiti.name),
  };
  const lunarExp = s.lunar.map((l) => `LunarDay(phase=${up(l.phase)}, number=${l.n})`).join(', ');
  const lunarGot = (line.match(/lunarDays=\[(.*?)\]/) || [])[1];
  const rh = rahinanOf(ed, p, (d) => E.sakaOf(d, mode));
  const rhExp = rh.map((r) => `${r.type}|${r.title}|${r.subtitle}|${r.category}|${r.national}|${r.optional}`).join(';');
  const rhGot = [...line.matchAll(/RahinanEvent\(type=(.*?), title=(.*?), subtitle=(.*?), category=(.*?), isNationalHoliday=(.*?), isBaliOptionalHoliday=(.*?)\)/g)]
    .map((m) => m.slice(1).join('|')).join(';');
  let ok = true;
  for (const [k, v] of Object.entries(exp)) {
    if (g(k) !== v) { ok = false; fails[k] = (fails[k] || 0) + 1; if (fails[k] <= 3) console.log(iso, k, 'oracle=', g(k), 'js=', v, '|', lunarGot); }
  }
  if (lunarGot !== lunarExp) { ok = false; fails.lunar = (fails.lunar || 0) + 1; if (fails.lunar <= 3) console.log(iso, 'lunar oracle=', lunarGot, 'js=', lunarExp); }
  if (rhGot !== rhExp) { ok = false; fails.rahinan = (fails.rahinan || 0) + 1; if (fails.rahinan <= 5) console.log(iso, 'rahinan\n  oracle=', rhGot, '\n  js=    ', rhExp); }
  if (!ok) bad++;
}
console.log(`${file} [${mode}]: ${n} hari, ${bad} berbeda`, fails);
process.exit(bad ? 1 : 0);
