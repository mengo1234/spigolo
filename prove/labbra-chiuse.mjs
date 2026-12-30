// A viso fermo le labbra della gente si toccano: quanto resta la fessura, prima e dopo, su 400 persone. node prove/labbra-chiuse.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => { const p = String(f).replace(/^\/+/, ''); return new Response(await readFile(p.startsWith('public') ? p : 'public/' + p)) }
const { caricaForme } = await import('../src/visi-cuce.js'), { chiudi } = await import('../src/labbra-chiuse.js'), { vesti } = await import('../src/persone-guardaroba.js'), { pesiDi } = await import('../src/visi-forme.js')
const F = await caricaForme(), nv = F.pezzi[0].v, peggio = [0, 0]; let mossi = 0; console.log('coppie sulla fessura', F.labbra.coppie.length, 'punti', F.labbra.punti.length); assert(F.labbra.coppie.length > 15)
for (const t of ['nonno', 'montanaro', 'sciatore', 'tirolese', 'bambino']) for (let s = 1; s < 81; s++) {
  const R = vesti(t, s, { cappello: true }).forma.tratti.ricetta; if (!R) continue; const [w, z] = pesiDi(R, F.J.nomi), B = F.base.tu, P = new Float32Array(B)
  for (let j = 0; j < w.length; j++) { const { a, k } = F.spost[j]; for (let i = 0; i < nv; i++) { const q = (w[j] + z[j] * Math.max(-1, Math.min(1, B[i * 3] / .012))) * k; for (let e = 0; e < 3; e++) P[i * 3 + e] += a[i * 3 + e] * q } }
  const apre = () => Math.max(...F.labbra.coppie.map(([a, b]) => (P[a * 3 + 1] - P[b * 3 + 1]) * 1000)), prima = apre(), A = P.slice(); chiudi(P, B, F.primo, F.labbra, nv); const dopo = apre(); peggio[0] = Math.max(peggio[0], prima); peggio[1] = Math.max(peggio[1], dopo); for (let i = 0; i < nv * 3; i++) mossi = Math.max(mossi, Math.abs(P[i] - A[i]) * 1000)
}
console.log('fessura più larga, mm: prima', peggio[0].toFixed(2), 'dopo', peggio[1].toFixed(2), '· spostamento massimo', mossi.toFixed(2)); assert(peggio[1] < .35, 'labbra ancora aperte'); assert(mossi < 2)
