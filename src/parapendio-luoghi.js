// Da dove si può partire col parapendio e dove si va ad atterrare: solo rilievo, bosco, funi e case. Niente grafica.
//   decolli.vicino(x, z)   { x, z, rotta, voto }  il prato di partenza più vicino a una cima · prova(M, x, z, rotta) → null se va bene, o il motivo
import { limita, liscio } from './parapendio-aria.js'
import { urtoMuri } from './appoggio.js'
const { abs, sin, cos, hypot, PI, max, min } = Math
export const PRATO = { libero: 11, corsa: 45, salto: 38, lontano: 280, cerca: 230, funi: 45 } // metri attorno senza ostacoli · di rincorsa in discesa · quanto deve scendere il monte davanti · entro quanti metri · quanto lontano da una cima si cerca · dalle funi

/** Quanto è alto quello che in (x, z) ferma chi ci va addosso: un tavolino non è una casa, e chi gli vola sopra passa. 0: niente. */
export function altoOstacolo(M, x, z) {
  if (!M.urto?.(x, z)) return 0; let h = 2.4 // sassi, steccati, auto, terrazze coi tavoli
  if (M.casella && M.foreste) { const f = M.foreste.get(M.casella(x, z)); if (f && !M.senzaAlberi) for (let k = 0; k < f.length; k += 5) if (abs(f[k] - x) < 1.2 && abs(f[k + 2] - z) < 1.2) h = max(h, f[k + 3] * 0.92) }
  for (const i of M.impianti ?? []) { for (const p of i.piloni ?? []) if (abs(p.x - x) < 1.1 && abs(p.z - z) < 1.1) return 14; for (const a of i.annessi ?? []) if (hypot(a.x - x, a.z - z) < min(a.D.w, a.D.d) / 2 + 1) h = max(h, 7) }
  for (const c of M.case ?? []) if (urtoMuri(c, x, z, true)) h = max(h, 8.5)
  const e = M.paese?.muro?.(x, z); if (e) h = max(h, 8.5)
  return h
}
const daFune = (i, x, z) => { const [ax, az] = i.valle, [bx, bz] = i.monte, dx = bx - ax, dz = bz - az, t = limita(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return hypot(x - ax - dx * t, z - az - dz * t) }
/** Si può partire da qui guardando là? Torna il motivo per cui no, o null. */
export function prova(M, x, z, rotta) {
  const s = sin(rotta), c = -cos(rotta), y = M.grezza(x, z), giu = (l, a = 0) => y - M.grezza(x + s * l - c * a, z + c * l + s * a)
  if (giu(12) < 0.6 || giu(PRATO.corsa) < 3.6) return 'piano'; if (giu(12) > 9) return 'ripido'
  if (max(giu(160), giu(PRATO.lontano)) < PRATO.salto) return 'basso'
  for (const l of [70, 110, 160, 230]) if (giu(l) - l / 7 < (l - 45) * 0.12) return 'monte' // chi plana deve staccarsi dal pendio, non sfiorarlo sopra la gente
  for (let l = -6; l <= 110; l += 8) for (const a of l < 40 ? [-6, 0, 6] : [-10, 0, 10]) if (M.coperto?.(x + s * l - c * a, z + c * l + s * a) > 0.15 && giu(l, a) < 26) return 'alberi'
  for (let l = -4; l <= PRATO.corsa; l += 4) for (const a of [-5, 0, 5]) if (M.urto?.(x + s * l - c * a, z + c * l + s * a)) return 'ostacolo'
  for (let l = PRATO.corsa; l <= 320; l += 7) for (const a of [-18, -9, 0, 9, 18]) if (giu(l, a) - l / 7 < 22 && M.urto?.(x + s * l - c * a, z + c * l + s * a)) return 'casa' // una casa sulla strada di chi è ancora basso
  for (const i of M.impianti ?? []) for (const l of [0, 40, 90, 150]) if (daFune(i, x + s * l, z + c * l) < PRATO.funi && giu(l) < 45) return 'funi'
  return null
}
/** La direzione migliore da qui, entro mezzo giro da dove si guarda. */
export function verso(M, x, z, rotta, largo = PI / 3) { let b = null, m = -1; for (let k = -4; k <= 4; k++) { const r = rotta + k / 4 * largo; if (prova(M, x, z, r)) continue; const v = 1 - Math.abs(k) * 0.12; if (v > m) { m = v; b = r } } return b }

export class Decolli {
  constructor(M) { this.M = M; this.lista = []; this.finito = false }
  /** Un poco per volta: due millesimi, poi si riprende. */
  prepara(ms = 1) { if (this.finito) return true; this.g ??= this.cerca(); const da = performance.now(); let r; do r = this.g.next(); while (!r.done && performance.now() - da < ms); if (r.done) this.finito = true; return this.finito }
  * cerca() {
    const { M } = this, cime = M.impianti.map((i) => i.monte).sort((a, b) => M.grezza(b[0], b[1]) - M.grezza(a[0], a[1]))
    for (const [cx, cz] of cime) {
      if (this.lista.some((q) => hypot(q.x - cx, q.z - cz) < 260)) continue; let b = null
      for (let r = 45; r <= PRATO.cerca; r += 22) for (let k = 0, n = Math.round(r / 7); k < n; k++) { const a = k / n * 2 * PI, x = cx + sin(a) * r, z = cz - cos(a) * r, p = M.piste?.vicina?.(x, z, {}); yield; if (p && p.margine > -9) continue // mai in mezzo alla pista
        const gx = M.grezza(x + 14, z) - M.grezza(x - 14, z), gz = M.grezza(x, z + 14) - M.grezza(x, z - 14), rotta = Math.atan2(-gx, gz); if (prova(M, x, z, rotta)) continue; const y = M.grezza(x, z), giu = y - min(...[200, 400, 700].map((l) => M.grezza(x + sin(rotta) * l, z - cos(rotta) * l))), voto = giu - 0.35 * r + 40 * liscio(0.5, 0.25, Math.abs(hypot(gx, gz) / 28 - 0.38)); if (!b || voto > b.voto) b = { x, z, rotta, voto, giu } }
      if (b) this.lista.push(b)
    }
  }
  vicino(x, z, fin = 1e9) { let b = null, m = fin; for (const q of this.lista) { const l = hypot(q.x - x, q.z - z); if (l < m) { m = l; b = q } } return b }
}
/** Il vento per chi parte guardando là: 'coda' se spinge da dietro, 'forte' se non si tiene la vela, 'traverso', o null. w: [est, su, sud] m/s. */
export function ventoContro(w, rotta) { const s = sin(rotta), c = -cos(rotta), coda = w[0] * s + w[2] * c, lato = Math.abs(w[0] * c - w[2] * s), f = hypot(w[0], w[2]); return f > 8 ? 'forte' : coda > 1.2 ? 'coda' : lato > 4.5 ? 'traverso' : null }
/** Quanto è scomodo atterrare qui: pendenza e sassi attorno. null: non si può (ripido, pista, bosco, funi, ostacoli). */
function spiazzo(M, x, z) {
  const gx = (M.grezza(x + 9, z) - M.grezza(x - 9, z)) / 18, gz = (M.grezza(x, z + 9) - M.grezza(x, z - 9)) / 18; if (hypot(gx, gz) > 0.3 || M.coperto?.(x, z) > 0.05) return null
  const p = M.piste?.vicina?.(x, z, {}); if (p && p.margine > -14 || (M.impianti ?? []).some((i) => daFune(i, x, z) < 32)) return null
  for (let q = 0; q < 8; q++) for (const l of [5, 11]) if (M.urto?.(x + sin(q * PI / 4) * l, z + cos(q * PI / 4) * l)) return null
  let sassi = 0; for (let q = 0; q < 12; q++) for (const l of [16, 21, 27]) if (M.urto?.(x + sin(q * PI / 6) * l, z + cos(q * PI / 6) * l)) sassi++; return 260 * hypot(gx, gz) + 9 * sassi
}
/** Il bersaglio di un rifugio: uno spiazzo largo, quasi piano, fuori da piste, bosco e tavoli. */
export function bersaglio(M, r) {
  const [cx, cz] = r.p; let b = null, m = 1e9; for (let d = 54; d < 140; d += 9) for (let k = 0; k < 24; k++) { const a = k * PI / 12, x = cx + sin(a) * d, z = cz + cos(a) * d, s = spiazzo(M, x, z); if (s !== null && d + s < m) { m = d + s; b = { x, z, nome: r.nome, r: 9 } } }
  return b
}
/** Da (x, z) alla quota y ci si arriva planando? Conta le virate, e il monte in mezzo: si parte guardando a `rotta`, si plana sette a uno e non si sfiora il pendio. */
export function arriva(M, x, y, z, b, rotta) {
  const dx = b.x - x, dz = b.z - z, giu = y - M.grezza(b.x, b.z), l = hypot(dx, dz) || 1, a = rotta === undefined ? 0 : abs(Math.atan2(sin(Math.atan2(dx, -dz) - rotta), cos(Math.atan2(dx, -dz) - rotta))); if (giu < 40 || a > 1.9 || l + a * 45 > giu * 5 || l < giu * 1.2) return false
  for (let j = 50; j < l - 40; j += 25) if (y - j / 6.2 - a * 5 < M.grezza(x + dx / l * j, z + dz / l * j) + 5) return false
  return true
}
