// Camminare e scappare in mezzo agli altri come fa la gente: chi va nella stessa direzione si mette dietro e tiene il passo, chi viene incontro si sposta
// ciascuno alla propria destra, chi taglia la strada passa uno alla volta, chi sta fermo si aggira dalla parte libera. Se non c'è posto si aspetta.
// Qui solo conti: persone.js (terrazze e rifugi) e panico.js (chi scappa sugli sci) decidono che cosa farne. Di lato: + sinistra, − destra.
export const SPALLE = 0.50, DIETRO = 0.85 // metri: due corpi affiancati senza toccarsi; quanto si sta indietro a chi ci precede
const lim = (x, a, b) => Math.min(b, Math.max(a, x))

/** io: {x, z, pri}; (dx, dz) dove si va, v quanto si vorrebbe; altri: [{x, z, vx, vz, pri, stretto}]; murato(l): a l metri di lato non si passa.
 *  Torna { v: fin dove si può andare, lato: di quanto conviene spostarsi, chi: per colpa di chi }. fine: quanto manca all'arrivo. */
export function traLaGente(io, dx, dz, v, altri, murato, { fine = 1e9, corre = false } = {}) {
  const lx = dz, lz = -dx, vista = Math.min(1.3 + v * 0.95, fine + 0.15), R = { v, lato: 0, chi: null }; let peso = 0
  const piega = (l, k) => { if (k > peso) { peso = k; R.lato = l } }, piano = (t, q) => { t = Math.max(0, t); if (t < R.v) { R.v = t; R.chi = q } }
  const aggira = (q, av, la, posto) => { let s = la > 0 ? -1 : 1, l = posto - Math.abs(la); if (murato(s * l)) { s = -s; l = posto + Math.abs(la); if (murato(s * l)) return piano((av - DIETRO) * 1.3, q) } piega(s * l, 1.01 - av / vista); piano(0.45 * v + Math.max(0, av - 0.55) * 1.6, q) }
  for (const q of altri) {
    const ex = q.x - io.x, ez = q.z - io.z, av = ex * dx + ez * dz; if (av < -0.05 || av > vista) continue; const la = ex * lx + ez * lz; if (Math.abs(la) > 2.6) continue
    const qa = q.vx * dx + q.vz * dz, ql = q.vx * lx + q.vz * lz, qv = Math.hypot(qa, ql), posto = q.stretto ? SPALLE - 0.12 : SPALLE + 0.10, m = Math.abs(la)
    if (qv < 0.22) { if (m < posto) aggira(q, av, la, posto); continue }
    if (qa > 0.5 * qv) { // va dove vado io: dietro, al suo passo. Chi corre lo supera, se di fianco c'è posto
      if (m > posto) continue; const s = la > 0 ? -1 : 1, l = posto + 0.08 - m; if (corre && v > qa + 0.6 && !murato(s * l)) { piega(s * l, 1.01 - av / vista); if (av < DIETRO + 0.3) piano(qa + 0.25 + (m / posto) * 0.8, q) } else piano(qa + (av - DIETRO) * 1.5, q)
    } else if (qa < -0.5 * qv) { // mi viene incontro: mezzo passo a destra per uno
      const largo = posto + 0.12; if (m > largo) continue; const mio = la < -0.30 ? (largo - m) / 2 : -(largo - la) / 2; if (!murato(mio)) piega(mio, 1.02 - av / vista); else if (!murato(-mio - 0.2) && la < 0) piega(-mio, 1.02 - av / vista); else piano((av - 1.1) * 0.8, q)
    } else { const t = av / Math.max(0.4, v), poi = la + ql * t; if (t < 2 && Math.abs(poi) < 0.62 && (q.pri ?? 0) > (io.pri ?? 0)) piano((av - DIETRO) * 1.1, q) } // taglia la strada: passa chi ha la precedenza
  }
  R.v = lim(R.v, 0, v); return R
}
/** Quanto spingere fuori un corpo che sta addosso a un altro: [x, z] in metri. */
export function addosso(io, altri, posto = 0.44) { let x = 0, z = 0; for (const q of altri) { const ex = io.x - q.x, ez = io.z - q.z, l = Math.hypot(ex, ez), m = (q.stretto ? posto - 0.10 : posto) - l; if (m > 0) { const a = l > 1e-3 ? [ex / l, ez / l] : [1, 0]; x += a[0] * m; z += a[1] * m } } return [x, z] }
/** Da che parte scappare: fra più direzioni quella meno affollata, senza tavoli né gradini. a: la direzione del cuore; altri: chi scappa già, con la sua (via). */
export function sceglieVia(io, a, altri, chiuso) {
  let m = 1e9, meglio = a; for (const s of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
    const b = a + s, dx = Math.sin(b), dz = Math.cos(b); let v = Math.abs(s) * 0.55; for (let l = 0.7; l < 6; l += 0.7) if (chiuso(io.x + dx * l, io.z + dz * l)) v += 1.1 - l * 0.12
    for (const q of altri) { const ex = q.x - io.x, ez = q.z - io.z, av = ex * dx + ez * dz, la = Math.abs(ex * dz - ez * dx); if (av > 0 && av < 6 && la < 0.8) v += q.via === undefined ? 0.45 : 0.25; if (q.via !== undefined && la < 1.6 && Math.abs(av) < 2.5 && Math.cos(q.via - b) > 0.9) v += 0.55 }
    if (v < m) { m = v; meglio = b } } return meglio
}
