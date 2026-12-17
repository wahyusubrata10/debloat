// Membandingkan evaluasi Dewasa Ayu JS dengan keluaran mesin asli.
import fs from 'node:fs';
import readline from 'node:readline';
import zlib from 'node:zlib';
import * as E from '../js/engine.js';
import { rahinanOf } from '../js/rahinan.js';
import { evaluate } from '../js/dewasa.js';

const file = process.argv[2];
const APPS = [[], [116], [5, 150]];
const dict = {};
const ruleStr = (r) => [r.id, r.name, r.polarity, r.summary, [...r.goodFor].sort().join(','), [...r.avoidFor].sort().join(','), r.hard, r.sourceRef, r.pillar, r.primary].join('\t');
const dayCache = new Map();
function day(iso) {
  if (!dayCache.has(iso)) { dayCache.clear(); const ed = E.parseIso(iso); const p = E.pawukonOf(ed); dayCache.set(iso, { pawukon: p, saka: E.sakaOf(ed), rahinan: rahinanOf(ed, p, (d) => E.sakaOf(d)) }); }
  return dayCache.get(iso);
}
let n = 0, bad = 0; const fails = {};
const rl = readline.createInterface({ input: file.endsWith('.gz') ? fs.createReadStream(file).pipe(zlib.createGunzip()) : fs.createReadStream(file) });
for await (const line of rl) {
  const f = line.split('\t');
  if (f[0] === 'R') { dict[f[1]] = f.slice(2).join('\t'); continue; }
  n++;
  const [, iso, ai, cat, pakem, rating, ayu, ala, other, pillars, note] = f;
  const ev = evaluate(day(iso), cat, APPS[+ai], pakem);
  const exp = (ids) => (ids ? ids.split(',').map((i) => dict[i]) : []).join('\n');
  const got = (l) => l.map(ruleStr).join("\n");
  const short = (s) => s.split("\n").map((x) => x.split("\t")[0] + (x.split("\t")[0] ? "" : "")).join(" ");
  const ps = ev.pillars.map((x) => `${x.pillar}:${x.state}:${x.ayuCount}:${x.minorAlaCount}:${x.hardBlockCount}:${x.highlight}|`).join('');
  const checks = { rating: [rating, ev.rating], ayu: [exp(ayu), got(ev.ayu)], ala: [exp(ala), got(ev.ala)], other: [exp(other), got(ev.other)], pillars: [pillars, ps], note: [note, ev.note] };
  let ok = true;
  for (const [k, [o, j]] of Object.entries(checks)) {
    if (o !== j) { ok = false; fails[k] = (fails[k] || 0) + 1; if (fails[k] <= (+process.env.SHOW || 3)) {
      let a = o, b = j;
      if (['ayu', 'ala', 'other'].includes(k)) {
        if (short(o) !== short(j)) { a = short(o); b = short(j); }
        else { const ol = o.split('\n'), jl = j.split('\n'); const i = ol.findIndex((x, n) => x !== jl[n]); a = ol[i]; b = jl[i]; }
      }
      console.log(`${iso} ${ai} ${cat} ${pakem} [${k}]\n  oracle: ${a}\n  js:     ${b}`);
    } }
  }
  if (!ok) bad++;
}
console.log(`${n} evaluasi, ${bad} berbeda`, fails);
process.exit(bad ? 1 : 0);
