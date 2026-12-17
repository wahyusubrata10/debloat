// Membandingkan jam matahari terbit (Endag Surya) JS dengan keluaran mesin asli.
// Baris: <iso> <menit Denpasar> <menit Jakarta> <menit Jayapura>
import fs from 'node:fs';
import zlib from 'node:zlib';
import { sunriseMinutes, REGIONS } from '../js/sun.js';

const file = process.argv[2];
const raw = fs.readFileSync(file);
const text = (file.endsWith('.gz') ? zlib.gunzipSync(raw) : raw).toString('utf8');
const regions = [REGIONS.DENPASAR_BALI, REGIONS.JAKARTA_WIB, REGIONS.JAYAPURA_WIT];
let n = 0, bad = 0;
for (const line of text.split('\n')) {
  if (!line.trim()) continue;
  const [iso, ...vals] = line.trim().split(/\s+/);
  const [y, m, d] = iso.split('-').map(Number);
  vals.forEach((v, i) => {
    n++;
    const got = sunriseMinutes(y, m, d, regions[i]);
    if (got !== +v) { bad++; if (bad <= 5) console.log(iso, i, 'oracle=', v, 'js=', got); }
  });
}
console.log(`${n} jam terbit, ${bad} berbeda`);
process.exit(bad ? 1 : 0);
