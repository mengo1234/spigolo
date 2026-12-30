// node strumenti/interni-gradini.mjs [negozio stubn-0 stubn-1] — dopo strumenti/negozio.py e stubn.py. Prepara il file di ogni stanza per il gioco:
//   gradini   versioni sfoltite, per quando i particolari sono più piccoli di un punto dello schermo. I vertici restano quelli, con la loro luce. La stanza grande è divisa in riquadri, così anche da dentro si alleggerisce quello che è lontano o alle spalle.
//   piani     gli stessi numeri scritti come differenze, un elenco per volta: il file si comprime molto di più. Li legge `leggi` di src/stubn-viva.js.
// La testa dice `errori` (metri, per gradino), `riquadri` [{ box, g: [[da, quanti] …] }] e `vetri` [da, quanti]. Il primo gradino toglie solo quello che sposta meno di un quarto di millimetro.
// Vuole il file com'esce da Blender: su uno già preparato si ferma. PROVA=1: conta e non scrive. DA=cartella: legge i file interi da lì.
// INTERI=cartella: scrive lì la stanza senza togliere niente, nello stesso formato: è il «prima» di prove/interni-gradini.mjs. I file di Blender del 30 dicembre stanno nella storia: git show b35a052f:public/interni/negozio.bin
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { MeshoptSimplifier as M } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
await M.ready
const { INTERI } = process.env, ERRORI = INTERI ? [0] : (process.env.ERRORI ?? '0.00025,0.003,0.009,0.025').split(',').map(Number), LATO = { negozio: [4, 2] }, dir = fileURLToPath(new URL('../public/interni', import.meta.url)), S = 28
/** Come stanno i numeri di un punto nel file di Blender: [quanti, byte, da dove]. Lo stesso ordine in `leggi`. */
const POSTI = [[3, 2, 0], [2, 1, 6], [3, 1, 8], [3, 2, 12], [3, 2, 20]]
for (const nome of process.argv.length > 2 ? process.argv.slice(2) : ['negozio', 'stubn-0', 'stubn-1']) {
  const b = gunzipSync(readFileSync(`${process.env.DA ?? dir}/${nome}.bin`)), n = b.readUInt32LE(0), t = JSON.parse(b.subarray(4, 4 + n)), da = 4 + n, N = t.punti, t0 = Date.now(); if (t.piani) { console.log(nome, 'è già preparato: serve il file di Blender'); process.exitCode = 1; continue }
  const tutti = new Uint32Array(b.buffer.slice(b.byteOffset + da + N * S, b.byteOffset + da + N * S + t.indici * 4)), interi = t.indici / 3
  const P = new Float32Array(N * 3), A = new Float32Array(N * 6); for (let i = 0, o = da; i < N; i++, o += S) for (let c = 0; c < 3; c++) { P[i * 3 + c] = b.readInt16LE(o + c * 2) / 32767 * 8; A[i * 6 + c] = b.readInt8(o + 8 + c) / 127; A[i * 6 + 3 + c] = b.readUInt16LE(o + 20 + c * 2) / 65535 }
  const [cx, cz] = LATO[nome] ?? [1, 1], [X, Y] = t.stanza, R = Array.from({ length: cx * cz }, () => []), solidi = tutti.subarray(0, t.solidi), vetri = tutti.subarray(t.solidi)
  for (let i = 0; i < solidi.length; i += 3) { const m = (c) => (P[solidi[i] * 3 + c] + P[solidi[i + 1] * 3 + c] + P[solidi[i + 2] * 3 + c]) / 3, k = Math.min(cx - 1, Math.max(0, Math.floor((m(0) + X) / (2 * X) * cx))), j = Math.min(cz - 1, Math.max(0, Math.floor(-m(2) / Y * cz))); R[j * cx + k].push(solidi[i], solidi[i + 1], solidi[i + 2]) }
  const fuori = [], somma = ERRORI.map(() => 0); let u = 0; t.riquadri = []
  for (const L of R) {
    if (!L.length) continue; let I = Uint32Array.from(L); const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], g = []; for (const v of I) for (let c = 0; c < 3; c++) { box[c] = Math.min(box[c], P[v * 3 + c]); box[c + 3] = Math.max(box[c + 3], P[v * 3 + c]) }
    ERRORI.forEach((e, k) => {
      const w = [2 * e, 2 * e, 2 * e, 66 * e, 66 * e, 66 * e], q = INTERI ? I : M.simplifyWithAttributes(I, P, 3, A, 6, w, null, 0, e, ['ErrorAbsolute', 'LockBorder', ...(k ? ['Prune'] : [])])[0] // la luce scritta nei punti può cambiare di un centesimo e mezzo, non di più
      const era = g.at(-1); if (era && q.length > era[1] * 0.85) { g.push(era); somma[k] += era[1] / 3; return } if (!k) I = q; g.push([u, q.length]); u += q.length; fuori.push(q); somma[k] += q.length / 3 }); t.riquadri.push({ box: box.map((v) => +v.toFixed(3)), g })
  }
  t.errori = ERRORI; t.vetri = [u, vetri.length]; fuori.push(vetri); t.solidi = u; t.indici = u + vetri.length; t.piani = 1
  // i punti in ordine di apparizione; quelli che nessuno usa più se ne vanno
  const J = new Uint32Array(t.indici), nuovo = new Int32Array(N).fill(-1), vecchio = []; let o = 0; for (const q of fuori) for (const v of q) { if (nuovo[v] < 0) { nuovo[v] = vecchio.length; vecchio.push(v) } J[o++] = nuovo[v] } const K = t.punti = vecchio.length
  const B = Buffer.alloc(K * 23 + t.indici * 3); let x = 0
  for (const [quanti, byte, posto] of POSTI) for (let c = 0; c < quanti; c++) { let era = 0; for (let i = 0; i < K; i++) { const w = da + vecchio[i] * S + posto + c * byte; if (byte === 1) { B[x + i] = (b[w] - era) & 255; era = b[w] } else { const v = b.readUInt16LE(w), d = ((v - era) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; B[x + i] = z & 255; B[x + K + i] = z >> 8; era = v } } x += K * byte }
  for (let i = 0, alto = 0; i < J.length; i++) { const d = alto - J[i]; if (!d) alto++; B[x + i] = d & 255; B[x + J.length + i] = (d >> 8) & 255; B[x + 2 * J.length + i] = d >> 16 }
  const testa = Buffer.from(JSON.stringify(t)), lungo = Buffer.alloc(4); lungo.writeUInt32LE(testa.length); const z = gzipSync(Buffer.concat([lungo, testa, B]), { level: 9 })
  console.log(nome.padEnd(8), 'triangoli', [interi, ...somma].map((v) => Math.round(v).toLocaleString('it-IT')).join(' → '), `· punti ${N} → ${K} · ${t.riquadri.length} riquadri · file ${(z.length / 1e6).toFixed(2)} MB, sulla scheda ${((K * 28 + t.indici * 4) / 1e6).toFixed(1)} · ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (!process.env.PROVA) writeFileSync(`${INTERI ?? dir}/${nome}.bin`, z)
}
