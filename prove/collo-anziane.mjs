// Il collo entra nella maglia: attorno al collo il bordo basso della pelle deve stare sotto l'orlo del capo, davanti, di lato e dietro. Senza browser: node prove/collo-anziane.mjs
import { readFile } from 'node:fs/promises'
globalThis.DONNE_NUOVE = 1; globalThis.fetch = async (u) => { const b = await readFile('public/' + String(u).replace(/^\//, '')); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) } }
const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'); await K.carica(); let male = 0
for (const t of ['nonna', 'nonno', 'sciatrice', 'piumino', 'montanaro', 'cameriere']) for (const s of process.argv[2] ? process.argv[2].split(',').map(Number) : [1, 2, 3, 4, 5, 9, 12, 31, 44, 60]) {
  const v = vesti(t, s, { cappello: true }), G = (f) => { const c = v.capi.filter(f); if (!c.length) return null; const g = K.cuci([{ ...v, capi: c, riga: 0 }], 0); return g.attributes.position.array }, P = G((c) => c.n.startsWith('testa')), Q = G((c) => ['maglione', 'giacca', 'piumino', 'dirndl', 'busto', 'cappuccio'].includes(c.n)); if (!Q) continue
  const giro = (A, f) => { const o = Array(8).fill(f === Math.min ? 9 : -9); for (let i = 0; i < A.length; i += 3) { if (Math.abs(A[i]) > .12 || A[i + 1] < 1.2) continue; const a = Math.floor((Math.atan2(A[i], A[i + 2] - .02) / Math.PI + 1) * 4) % 8; o[a] = f(o[a], A[i + 1]) } return o }, p = giro(P, Math.min), q = giro(Q, Math.max), d = p.map((x, i) => (q[i] - x) * 1000), m = Math.min(...d); if (m < 4) male++
  if (m < 4 || process.argv[2]) console.log(m < 4 ? 'MALE ' : 'bene ', t, s, v.capi.filter((c) => ['maglione', 'giacca', 'piumino', 'dirndl', 'busto', 'cappuccio'].includes(c.n)).map((c) => c.n).join('+'), 'pelle sotto l\'orlo, mm (dietro … davanti … dietro):', d.map((x) => x.toFixed(0)).join(' '))
}
console.log(male ? `NON riuscita: ${male}` : 'riuscita'); process.exit(male ? 1 : 0)
