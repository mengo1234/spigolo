// L'inseguimento simulato sul rilievo vero, senza grafica: tanti fuggitivi diversi, tanti livelli. Dice quanto spesso si scappa, in quanto tempo, quanto è tesa.
// node prove/caccia.mjs [quante per caso]
import fs from 'node:fs'
import zlib from 'node:zlib'
import { Caccia } from '../src/inseguimento.js'
const D = new URL('../public/racines/', import.meta.url), M = JSON.parse(fs.readFileSync(new URL('mappa.json', D))), apri = (n) => { const b = fs.readFileSync(new URL(n, D)); return b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b }
const r = apri('rilievo.dat'), d16 = new Uint16Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)), selva = apri('bosco.dat'), Q = new Float32Array(M.w * M.h)
for (let j = 0; j < M.h; j++) { let s = 0; for (let i = 0; i < M.w; i++) { s = (s + d16[j * M.w + i]) & 0xffff; Q[j * M.w + i] = s / 10 } }
const altezza = (x, z) => { const u = Math.min(M.w - 2, Math.max(0, (x - M.x0) / M.passo)), v = Math.min(M.h - 2, Math.max(0, (z - M.z0) / M.passo)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * M.w + i; return (Q[k] * (1 - a) + Q[k + 1] * a) * (1 - b) + (Q[k + M.w] * (1 - a) + Q[k + M.w + 1] * a) * b }
const seg = M.piste.flatMap((p) => p.p.slice(1).map((b, k) => ({ a: p.p[k], b, w: p.w }))), celle = new Map()
for (const s of seg) for (let cx = Math.floor((Math.min(s.a[0], s.b[0]) - 40) / 60); cx <= Math.floor((Math.max(s.a[0], s.b[0]) + 40) / 60); cx++) for (let cz = Math.floor((Math.min(s.a[1], s.b[1]) - 40) / 60); cz <= Math.floor((Math.max(s.a[1], s.b[1]) + 40) / 60); cz++) { const k = `${cx},${cz}`; (celle.get(k) ?? celle.set(k, []).get(k)).push(s) }
const margine = (x, z) => { let m = -99; for (const { a, b, w } of celle.get(`${Math.floor(x / 60)},${Math.floor(z / 60)}`) ?? []) { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); m = Math.max(m, w / 2 - Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)) } return m }
const B = M.bosco, osm = (x, z) => { const i = Math.round((x - B.x0) / B.passo), j = Math.round((z - B.z0) / B.passo); return i < 0 || j < 0 || i >= B.w || j >= B.w ? 0 : selva[j * B.w + i] / 255 }
const coperto = (x, z) => osm(x, z) * Math.min(1, Math.max(0, (-4 - margine(x, z)) / 7)), caso2 = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n) }
const urto = (x, z) => { const i = Math.floor(x / 5), j = Math.floor(z / 5); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = i + a, v = j + b, px = (u + 0.2 + 0.6 * caso2(u, v)) * 5, pz = (v + 0.2 + 0.6 * caso2(v, u)) * 5; if (Math.abs(px - x) < 1.2 && Math.abs(pz - z) < 1.2 && caso2(u + 9, v) < 0.6 * coperto(px, pz)) return [px, pz] } return null }
const lunga = (p) => p.p.slice(1).reduce((s, b, k) => s + Math.hypot(b[0] - p.p[k][0], b[1] - p.p[k][1]), 0), piste = M.piste.filter((p) => lunga(p) > 400), campioni = piste.flatMap((p) => p.p)
const seme = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296 }
const giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/** Un fuggitivo: `v` quanto va forte, `furbo` se si infila nel bosco, `lesto` quanto spesso scarta uno scatto. */
export function corsa({ livello, v = 10, furbo = false, lesto = 0.6, seggiovia = true, seme: n = 1, max = 300 }) {
  const c = seme(n); for (let k = 0; k < 5; k++) c()
  const T = { altezza, coperto, urto, nascita: (p, min, m) => { for (let k = 0; k < 30; k++) { const q = campioni[c() * campioni.length | 0], l = Math.hypot(q[0] - p.x, q[1] - p.z); if (l > min && l < m) return q } const a = c() * 6.28, l = min + c() * (m - min); return [p.x + Math.sin(a) * l, p.z + Math.cos(a) * l] } }
  const C = new Caccia(T, c), d = { v: 0, rotta: 0, caduta: false, nascosto: null, tuta: 'a', immune: 0, giro: 0 }; let P, k, su = 0, scarta = 0, dove = 0, terra = 0, bosco = 0, visto = 0, vicino = 0, colpi = 0, placcati = 0, top = 0
  const via = () => { P = piste[c() * piste.length | 0].p; k = 1 + (c() * P.length * 0.3 | 0); [d.x, d.z] = P[k]; d.v = v * 0.6; d.rotta = Math.atan2(P[k + 1]?.[0] - d.x || 0, d.z - P[k + 1]?.[1] || 1) }
  via(); C.voci.push({ t: 0, x: d.x, z: d.z, peso: livello }); const dt = 1 / 30
  for (let t = 0; t < max; t += dt) {
    if (su > 0) { su -= dt; d.nascosto = 'su'; d.v = 2.4; if (su <= 0) { d.nascosto = null; via() } }
    else if (terra > 0) { terra -= dt; d.caduta = true; d.v = Math.max(0, d.v - 5 * dt); if (terra <= 0) { d.caduta = false; d.immune = 2.6 } }
    else {
      d.immune = Math.max(0, d.immune - dt); let meta
      if (furbo && C.visto && t > 8 && !bosco) for (const a of [0.7, -0.7, 1.2, -1.2]) if (coperto(d.x + Math.sin(d.rotta + a) * 45, d.z - Math.cos(d.rotta + a) * 45) > 0.5) { bosco = 14 + c() * 10; dove = d.rotta + a; break }
      if (bosco > 0) { bosco -= dt; meta = dove; const q = urto(d.x + Math.sin(d.rotta) * 4, d.z - Math.cos(d.rotta) * 4); if (q) meta = d.rotta + (giro(d.rotta, Math.atan2(q[0] - d.x, d.z - q[1])) > 0 ? -1 : 1) } else { bosco = 0; while (k < P.length - 1 && Math.hypot(P[k][0] - d.x, P[k][1] - d.z) < 14) k++; meta = Math.atan2(P[k][0] - d.x, d.z - P[k][1]) + 0.35 * Math.sin(t * 1.1); if (k >= P.length - 1) { if (seggiovia && Math.hypot(P[k][0] - d.x, P[k][1] - d.z) < 20) { su = 70; continue } } }
      if (scarta > 0) { scarta -= dt; meta += dove2 }
      const m = coperto(d.x, d.z), pend = (altezza(d.x, d.z) - altezza(d.x + Math.sin(d.rotta) * 3, d.z - Math.cos(d.rotta) * 3)) / 3, vv = Math.max(4.4, Math.min(v * (1 - 0.35 * m), 3 + 45 * Math.max(0, pend))); d.v += Math.max(-4 * dt, Math.min(2.6 * dt, vv - d.v)); d.giro = Math.max(-1.6, Math.min(1.6, giro(d.rotta, meta) * 2)); d.rotta += d.giro * dt
      const nx = d.x + Math.sin(d.rotta) * d.v * dt, nz = d.z - Math.cos(d.rotta) * d.v * dt; if (urto(nx, nz)) { if (d.v > 9 && c() < 0.3) terra = 3.4; d.v *= 0.5; d.rotta += 0.8 } else { d.x = nx; d.z = nz }
    }
    C.passo(dt, d); if (C.visto) visto += dt; const u = C.vicina(d); if (u && Math.hypot(u.x - d.x, u.z - d.z) < 12) vicino += dt; top = Math.max(top, C.unita.length)
    for (const e of C.eventi.splice(0)) {
      if (e.tipo === 'scatto' && c() < lesto) { scarta = 0.9; dove2 = (c() < 0.5 ? -1 : 1) * 0.9 } if (e.tipo === 'placca' && !terra && scarta <= 0) { terra = 3.4; placcati++ } if (e.tipo === 'spara' && e.preso) { colpi++; d.v *= 0.72 }
      if (e.tipo === 'arresto') return { fine: 'preso', t, visto, vicino, colpi, placcati, top }; if (e.tipo === 'scappato') return { fine: 'scappato', t, visto, vicino, colpi, placcati, top }
    }
  }
  return { fine: 'tempo', t: max, visto, vicino, colpi, placcati, top }
}
let dove2 = 0
export function tabella(N = 40) {
  const out = []
  for (const [nome, o] of [['principiante', { v: 6.5, lesto: 0.35 }], ['medio', { v: 10, lesto: 0.6 }], ['furbo', { v: 10, lesto: 0.6, furbo: true }], ['bravo', { v: 14, lesto: 0.8, furbo: true }]]) for (let livello = 1; livello <= 5; livello++) {
    const R = Array.from({ length: N }, (_, i) => corsa({ ...o, livello, seme: i * 7919 + livello * 31 + 1 })), q = (f) => R.reduce((s, x) => s + f(x), 0) / N, L = R.map((x) => x.t).sort((a, b) => a - b)
    out.push({ nome, livello, scappa: q((x) => x.fine === 'scappato'), preso: q((x) => x.fine === 'preso'), mezzo: L[N >> 1], visto: q((x) => x.visto / x.t), vicino: q((x) => x.vicino / x.t), colpi: q((x) => x.colpi), placcati: q((x) => x.placcati) })
  }
  return out
}
if (process.argv[1]?.endsWith('caccia.mjs')) for (const x of tabella(+process.argv[2] || 24)) console.log(x.nome.padEnd(13), x.livello, `scappa ${(x.scappa * 100).toFixed(0).padStart(3)}%  preso ${(x.preso * 100).toFixed(0).padStart(3)}%  ${x.mezzo.toFixed(0).padStart(3)} s  visto ${(x.visto * 100).toFixed(0)}%  addosso ${(x.vicino * 100).toFixed(0)}%  colpi ${x.colpi.toFixed(1)}  placcato ${x.placcati.toFixed(1)}`)
