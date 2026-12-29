// Anteprima leggera di un arredo senza browser: node strumenti/anteprima-arredi.mjs <uscita.bin> <pezzo>   poi strumenti/anteprima-arredi.py
// Scrive i triangoli (x y z, normale, colore) e dice quanti sono e quanti guardano dalla parte sbagliata. Serve a trovare gli errori di forma: il giudizio resta alle foto in partita.
import { writeFileSync } from 'node:fs'
import { Cantiere, materiali } from '../src/edile.js'
import { legnaia, abetino, lanterna, maniglia, pelle, tondo, sedia } from '../src/arredi-fini.js'
import { focolare } from '../src/focolare.js'
const M = materiali(), C = new Cantiere(), [, , uscita, pezzo] = process.argv, Q = [[-2, 4.6, -2], [2, 4.6, -2], [2, 4.6, 2], [-2, 4.6, 2]]
const t = performance.now(); ({ legnaia: () => legnaia(C, M, 0, 0, 1.7, 1.2, 0, 0), abete: () => abetino(C, M, 1.3, M.vecchio, 3), lanterna: () => lanterna(C, M, 0, 0, 0), focolare: () => focolare(C, M, Q), tondo: () => tondo(C, M), sedia: () => sedia(C, M, 1), maniglia: () => { C.quad(M.vecchio, [-0.3, -0.4, 0], [0.3, -0.4, 0], [0.3, 0.4, 0], [-0.3, 0.4, 0]); maniglia(C, M, 0, 0, 0, -1) }, pelle: () => { C.scatola(1.4, 0.04, 0.42, M.vecchio, 0, -0.02, 0); pelle(C, M, 0, 0, 0) } })[pezzo]()
const L = []; let storti = 0, rotti = 0; const per = {}
for (const [k, q] of C.maglie) { per[k] = q.n / 39; for (let i = 0; i < q.n; i += 39) {
  const v = q.v.subarray(i, i + 39), a = [0, 1, 2].map((k) => v[13 + k] - v[k]), b = [0, 1, 2].map((k) => v[26 + k] - v[k]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  if (![...v].every(Number.isFinite)) rotti++; if (n[0] * (v[3] + v[16] + v[29]) + n[1] * (v[4] + v[17] + v[30]) + n[2] * (v[5] + v[18] + v[31]) < -1e-9 && !k.startsWith('stampe')) storti++
  for (let j = 0; j < 3; j++) L.push(...v.subarray(j * 13, j * 13 + 6), v[j * 13 + 8], v[j * 13 + 9], v[j * 13 + 10], k.startsWith('stampe') ? 1 : v[j * 13 + 12] === 9 ? 2 : 0) } }
writeFileSync(uscita, Buffer.from(new Float32Array(L).buffer)); console.log(pezzo, L.length / 30, 'triangoli', (performance.now() - t).toFixed(0), 'ms · storti', storti, '· rotti', rotti, JSON.stringify(per))
