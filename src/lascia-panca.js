// Alzarsi da una panca coi tavoli come si fa davvero: le mani sul tavolo, su, di lato fra panca e tavolo fino in fondo, e solo lì ci si volta e si va.
// Prima chi si alzava andava dritto alla porta attraverso lo schienale. Lo chiama al-riparo.js per chi entra; `p.lascia` dura finché serve.
import { AZIONI, B } from './movimenti.js'
import { gira, lim, sale } from './percezione.js'

const PRONTO = 0.5, SU = 1.15, PASSO = 0.42, FALCATA = 0.3, lerp = (a, b, k) => a + (b - a) * k
/** Le mani che adesso non reggono niente: [sinistra, destra]. */
export function mani(p) { const o = [true, !p.d.sci]; for (const q of p.cose ?? []) if (!q.via && !q.persa) { if (q.lato === 'L') o[0] = false; if (q.lato === 'R') o[1] = false; if (q.lato === 'X') o[0] = o[1] = false } if (!p.senzaVetro && p.m.bicchiere >= 0) o[p.m.bicchiere] = false; return o }

/** Da che parte si esce: il capo della panca libero (nessuno seduto in mezzo, niente in fondo), il più comodo per la porta. null: si è chiusi dai vicini, e in `chi` ci sono, lato per lato, quelli che chiudono. */
export function uscita(P, p, porta = p.porta, chi = null) {
  const c = p.corpo, q = p.m.panca; if (!q || !Number.isFinite(q.u) || !Number.isFinite(q.v) || !Number.isFinite(q.d)) return null
  // assi del tavolo: U lungo la panca, W verso il tavolo; w = 0 al centro del sedile
  const stretto = q.d < 0.6, v = Math.sign(q.v) || 1, G = c.giro - (v < 0 ? 0 : Math.PI), U = [Math.cos(G), -Math.sin(G)], W = [Math.sin(c.giro), Math.cos(c.giro)], x0 = c.x, z0 = c.z, dove = (u, w) => ({ x: x0 + U[0] * (u - q.u) + W[0] * w, z: z0 + U[1] * (u - q.u) + W[1] * w })
  const passo = stretto ? 0.185 : 0.224, capo = (stretto ? 1.1 : 1) + 0.33, fuori = (stretto ? 0.7 : 1.06) + 0.32 - (q.d - 0.02), dentro = fuori + 2 * (q.d - 0.02); let m = null
  for (const l of [-1, 1]) {
    const u1 = l * capo, fine = dove(u1, passo); if (l * (u1 - q.u) < 0.1 || P.chiuso?.(p, fine.x, fine.z, 0.2)) continue
    const libero = (o) => { const dx = o.x - x0, dz = o.z - z0, u = dx * U[0] + dz * U[1], w = dx * W[0] + dz * W[1]; return l * u < 0.05 || l * u > l * (u1 - q.u) + 0.4 || w < -0.4 || w > 0.62 }
    const C = p.gruppo.gente.filter((o) => o !== p && o.rif.stato !== 'via' && !libero(o.corpo)); if (C.length) { chi?.push(C); continue } if (p.gruppo.eroe && !libero(p.gruppo.eroe)) continue
    // la porta sta dietro la panca o oltre il tavolo: prima si gira attorno all'angolo
    const dx = (porta?.[0] ?? fine.x) - x0, dz = (porta?.[1] ?? fine.z) - z0, u = q.u + dx * U[0] + dz * U[1], w = dx * W[0] + dz * W[1], oltre = w > 0.3, angolo = l * u >= capo + 0.3 || l * u >= capo && !oltre ? null : dove(l * (capo + (oltre ? 0.34 : 0.08)), oltre ? dentro : -fuori), testa = oltre && angolo && dove(l * (capo + 0.34), passo + 0.12) /* in testa al tavolo ci stanno i bastoncini: si passa più larghi */
    if (angolo && P.chiuso?.(p, angolo.x, angolo.z, 0.1)) continue; const via = Math.abs(u1 - q.u) + (angolo ? Math.hypot(angolo.x - fine.x, angolo.z - fine.z) + Math.hypot(angolo.x - x0 - dx, angolo.z - z0 - dz) : Math.hypot(u - u1, w)); if (!m || via < m.via) m = { via, l, D: Math.abs(u1 - q.u), dir: [U[0] * l, U[1] * l], passo, testa, indietro: stretto ? 0.075 : 0.03 /* il bacino sta sopra la panca, le cosce non toccano il bordo del tavolo */, angolo, mezzo: capo - 0.33 - l * q.u, ls: l * (v < 0 ? 1 : -1) }
  } return m
}
/** Chi è chiuso fa alzare chi gli sta accanto, dalla parte con meno gente: `alza(q)` lo fa andare, e torna falso se quello non può. Torna falso se non si muove nessuno. */
export function faiPosto(P, p, puo, alza) {
  const chi = []; if (uscita(P, p, p.porta, chi)) return true; const L = chi.filter((C) => C.every((q) => q.rif.stato === 'entra' || puo(q))).sort((a, b) => a.length - b.length)[0]; if (!L) return false; for (const q of L) if (q.rif.stato !== 'entra') alza(q); return true
}
/** Comincia ad alzarsi. Torna falso se non c'è una via d'uscita. */
export function lasciaPanca(P, p) { const E = p.corpo.siede ? uscita(P, p) : null; p.lascia = E && { ...E, t: 0, fase: 'mani', giro: p.corpo.giro, libere: mani(p) }; return !!E }

/** Le mani libere sul piano del tavolo; quella che passa il bordo si stacca. s: quanta strada si è fatta di lato. */
function appoggia(p, L, k, z, s = 0) {
  const c = p.corpo, T = c.T, y = ((p.m.tavolo || 0.783) + 0.035) / c.k; for (const i of [0, 1]) { const l = i ? -1 : 1, o = i ? B.R : B.L; if (!L.libere[i]) { T[o] = lerp(T[o], l * 0.2, k); T[o + 1] = lerp(T[o + 1], y + 0.16, k); T[o + 2] = lerp(T[o + 2], Math.max(z, 0.26), k); T[i ? B.mR : B.mL] = lerp(T[i ? B.mR : B.mL], 1, k); continue } // chi ha qualcosa in mano lo tiene alto sopra il tavolo
    const w = k * (1 - sale(L.mezzo - 0.12, L.mezzo + 0.1, s + l * L.ls * 0.26)); T[o] = lerp(T[o], l * 0.26, w); T[o + 1] = lerp(T[o + 1], y, w); T[o + 2] = lerp(T[o + 2], z, w); T[i ? B.mR : B.mL] = lerp(T[i ? B.mR : B.mL], 1, w); if (w < 0.02) continue; const m = (j, v) => { T[o + j] = lerp(T[o + j], v, w) }; m(3, l); m(4, 0.2); m(5, -0.7); m(6, -l * 0.35); m(7, -0.05); m(8, 0.93); m(9, 0); m(10, -1); m(11, 0); m(12, 0.08); m(13, 0.1) }
}
/** Un fotogramma di chi si sta alzando. Torna falso quando è fuori dalla panca e può camminare da solo. */
export function lascia(P, p, dt) {
  const L = p.lascia; if (!L) return false; const c = p.corpo, T = c.T, t = (L.t += dt); c.vx = c.vz = 0; p.vero = 0
  if (L.fase === 'mani') { // il peso in avanti, le mani al tavolo, ancora seduti
    AZIONI.siede(c, p.t, p.m); const k = sale(0, PRONTO * 0.8, t); appoggia(p, L, k, 0.44 / c.k); T[B.sx] += 13 * k; T[B.tx] += 4 * k; if (t < PRONTO) return true
    // il riferimento passa dal sedile alle caviglie, come al contrario in accosta(): la posa non si sposta
    const [q, h] = [L.passo / c.k, L.passo]; c.x += Math.sin(c.giro) * h; c.z += Math.cos(c.giro) * h; c.posa.bz -= q; for (const [o, m] of [[B.L, B.mL], [B.R, B.mR]]) { const w = c.X[m]; c.X[o + 2] -= q * w; c.A1[o + 2] -= q * w; c.A2[o + 2] -= q * w } c.X[B.bz] = 0; c.moto.x = c.x; c.moto.z = c.z; L.x = c.x; L.z = c.z; L.fase = 'su'; L.t = 0; p.lasciate = false
  }
  if (L.fase === 'su') { AZIONI.sta(c, p.t, p.m); c.fretta = 0.5; const k = 1 - 0.45 * sale(0.5, SU, L.t); appoggia(p, L, 1, 0.24 / c.k); T[B.sx] += 24 * k; T[B.tx] += 5 * k; T[B.ginocchia] += 0.05 * k; T[B.bz] -= L.indietro; if (L.t < SU || c.seduta) return true; L.fase = 'lato'; L.t = 0; L.n = Math.max(1, Math.round(L.D / FALCATA)); L.j = 0 }
  if (L.fase === 'lato') { // un piede apre, l'altro lo raggiunge: mai incrociati, sempre rivolti al tavolo
    const T0 = L.n * 2 * PASSO, u = lim(L.t / T0, 0, 1), s = L.D * (u * u * (3 - 2 * u) * 0.25 + u * 0.75), x = L.x + L.dir[0] * s, z = L.z + L.dir[1] * s; c.vx = (x - c.x) / dt; c.vz = (z - c.z) / dt; c.x = x; c.z = z; c.y = c.suolo(x, z); AZIONI.sta(c, p.t, p.m); c.fermi = true; c.fretta = 0.8
    if (L.j < 2 * L.n && L.t >= L.j * PASSO) { const primo = L.ls > 0 ? 0 : 1, i = L.j % 2 ? 1 - primo : primo, a = (Math.floor(L.j / 2) + 1) / L.n * L.D, l = (i ? -1 : 1) * 0.115 * c.k; c.passo(i, L.x + L.dir[0] * a + Math.cos(c.giro) * l, L.z + L.dir[1] * a - Math.sin(c.giro) * l, c.giro + (i ? -1 : 1) * 0.12, PASSO * 0.86, 0.045); L.j++ }
    const k = 1 - sale(L.D - 0.35, L.D, s); appoggia(p, L, k, 0.24 / c.k, s); T[B.sx] += 13 * k; T[B.bz] -= L.indietro * k; T[B.ty] += L.ls * 26; T[B.tx] += 8; T[B.sy] += L.ls * 6; if (u < 1 || c.piedi.some((f) => f.t < 1)) return true; c.vx = c.vz = 0; L.fase = 'angolo'; L.t = 0
  }
  // fuori dalla panca ci si volta, e se serve si gira attorno all'angolo
  const meta = (L.testa || L.angolo) ?? { x: p.porta?.[0] ?? c.x, z: p.porta?.[1] ?? c.z }, g = gira(Math.atan2(meta.x - c.x, meta.z - c.z) - c.giro); if (L.fase === 'angolo') { if (Math.abs(g) > 0.35 && L.t < 1.4) { c.giro += g * Math.min(1, dt * 4); AZIONI.sta(c, p.t, p.m); return true } L.fase = 'gira'; L.t = 0; L.v = 0 }
  if (L.angolo) { p.vero = L.v; const d = P.versoPunto(p, meta.x, meta.z, lim(0.45 + L.t, 0, 1.2), dt, !!L.testa); L.v = p.vero; AZIONI.cammina(c, p.t, p.m); if (d > 0.2 && L.t < 7) return true; if (L.testa) { L.testa = null; return true }
  } p.lascia = null; return false
}
