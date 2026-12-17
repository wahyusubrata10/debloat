// Menjalankan semua uji: unit + pembanding terhadap keluaran mesin aplikasi asli (sampel di tests/fixtures).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const fx = (f) => path.join(dir, 'fixtures', f);
const jobs = [
  ['unit.mjs'],
  ['compare-oracle.mjs', fx('calendar-auto2000.txt.gz'), 'AUTO_2000'],
  ['compare-oracle.mjs', fx('calendar-paing.txt.gz'), 'PAING'],
  ['compare-oracle.mjs', fx('calendar-pon.txt.gz'), 'PON'],
  ['compare-dewasa.mjs', fx('dewasa.txt.gz')],
  ['compare-sun.mjs', fx('sunrise.txt.gz')],
];
let failed = 0;
for (const [script, ...args] of jobs) {
  const r = spawnSync(process.execPath, [path.join(dir, script), ...args], { encoding: 'utf8' });
  const out = (r.stdout + r.stderr).trim().split('\n');
  const ok = r.status === 0;
  if (!ok) failed++;
  console.log(`${ok ? '✓' : '✗'} ${script} ${args.map((a) => path.basename(a)).join(' ')}\n    ${ok ? out.at(-1) : out.slice(-15).join('\n    ')}`);
}
console.log(failed ? `\n${failed} uji gagal` : '\nSemua uji lulus');
process.exit(failed ? 1 : 0);
