// La tavola nel mondo aperto: chi disegna lo sciatore passa di qui, e se ai piedi c'è una tavola ci pensa questo file.
// Qui stanno anche la traccia (un solco solo) e la neve che la tavola alza.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'
import { Posa } from './tavola-posa.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { diSerie, inSella, riposaTavola, stancaTavola } from './tavola-riposo.js'

const R = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), destra = V(), punto = V()
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const tra = (a, b) => a + (b - a) * Math.random(), quante = (ritmo, dt) => Math.floor(ritmo * dt + Math.random())

/** La posa della tavola, che nasce la prima volta che serve. */
export const posaDi = (scena) => { const P = (scena.posaT ??= new Posa(scena.tu)), t = scena.tu; P.scena = scena; P.T.veste({ tavola: t.capoTavola, morbidi: t.capoMorbidi }); return P }
/** Rimette gli sci (scuola, casa, armadio). */
export const togliTavola = (scena) => scena.posaT?.T.metti(false)

/** Con le levette le braccia arrivano già messe da sciatore (anima.js): di fianco sulla tavola sono sbagliate, e si lasciano a tavola-posa.js. Chi lancia o beve muove solo la mano che serve. */
export function bracciaTavola(p, posa, sue) { if (!diSerie(posa.braccia)) return; if (p.braccia === sue) p.braccia = BRACCIA; else if (p.appeso) p.mischia = p.appeso }

/** Disegna chi va in tavola. Torna false se ai piedi ci sono gli sci. */
export function inTavola(scena, d, p, posa, dt) {
  if (d?.attrezzo !== 'tavola') { togliTavola(scena); return false }
  const M = scena.ap, sx = Math.cos(d.rotta), sz = Math.sin(d.rotta), T = d.trick
  const monte = d.aria ? 0 : Math.atan((M.altezza(d.x + sx * 0.8, d.z + sz * 0.8) - M.altezza(d.x - sx * 0.8, d.z - sz * 0.8)) / 1.6) / R // di traverso al pendio ci si tiene dritti verso il cielo
  scena.monteT = d.aria || !dt ? (scena.monteT ?? 0) : (scena.monteT ?? 0) + (monte - (scena.monteT ?? 0)) * (1 - Math.exp(-dt * 8))
  if (T && T.fase !== 'annuncio' && !T.giu) T.durata = Math.max(T.durata ?? 0, T.aria + (p.tocca ?? 0.5))
  const P = posaDi(scena); P.suoi = diSerie(p.braccia); p = stancaTavola(d, p, P, dt); if (p.caduto) { riposaTavola(P, p, d); return true } inSella(P)
  P.applica({ ...p, braccia: T && T.fase !== 'annuncio' ? posa.braccia ?? p.braccia : p.braccia, giroSpalle: (d.tuffo ? p.giroSpalle : posa.giroSpalle) ?? 0 }, d, dt, { monte: scena.monteT }); return true
}

/** In copertina e nella scelta: quello che hai scelto, `scena.inPiedi` = { attrezzo, guardia }. */
export function casaTavola(scena, r) {
  const q = scena.inPiedi; if (q?.attrezzo !== 'tavola') { togliTavola(scena); return false }
  const e = 30 * Math.sin(scena.t * 0.55); posaDi(scena).applica({ ...r, piega: 38 + 6 * Math.sin(scena.t * 1.1), giroSpalle: 0, tempo: scena.t }, { attrezzo: 'tavola', guardia: q.guardia, spigolo: e, piega: e, v: 7, fresca: 0, aria: 0 }, 0.016); return true
}
/** La camera della scelta: si gira piano intorno a chi scia, che resta libero dai pulsanti. */
export function vetrina(scena, x, z, dt) {
  const L = scena.verticale, a = -0.75 + 0.35 * Math.sin(scena.t * 0.35), D = L ? 5.6 : 6, y = scena.mondo.altezza(x, z)
  scena.inquadra(V(x + Math.sin(a) * D, y + 1.35, z + Math.cos(a) * D * -1), V(x, y + 0.86, z), dt, 3, 0)
  const w = innerWidth, h = innerHeight; if (L) scena.c.setViewOffset(w, h, 0, h * 0.27, w, h); else scena.c.setViewOffset(w, h, w * 0.27, 0, w, h)
}

/** La camera dell'armadio: vicino a quello che stai scegliendo (`scena.capo`: la fila dell'armadio) [quota, distanza, alzata]. Il pannello copre il resto dello schermo. */
const VICINO = { sci: [0.3, 3.1, 0.75], tavola: [0.3, 3.1, 0.75], scarponi: [0.2, 1.75, 0.45], morbidi: [0.22, 1.75, 0.45], testa: [1.42, 2.4, 0.1], occhiali: [1.44, 2.05, 0.05] }
export function armadio(scena, x, z, dt) {
  const L = scena.verticale, [q, D, su] = VICINO[scena.capo] ?? [0.86, L ? 5.2 : 6, 0.4], a = 0.55 + 0.4 * Math.sin(scena.t * 0.35), y = scena.mondo.altezza(x, z), w = innerWidth, h = innerHeight, k = L ? 1.12 : 1
  scena.inquadra(V(x + Math.sin(a) * D * k, y + q + su, z - Math.cos(a) * D * k), V(x, y + q, z), dt, 5, 0)
  if (L) scena.c.setViewOffset(w, h, 0, h * 0.29, w, h); else scena.c.setViewOffset(w, h, w * 0.23, 0, w, h)
}

/** In seggiovia: un piede solo legato. Prende il posto di tu.applica in salita.js. */
export function siedi(scena, p, alzato, scende = 0, cabina = false) {
  if (scena.d?.attrezzo !== 'tavola') { togliTavola(scena); scena.tu.applica(p); return }
  posaDi(scena).applica({ ...p, tempo: scena.t }, null, 0, { seduto: 1 - alzato, passo: scende ? Math.max(0, Math.sin(scende * 5)) : 0, guardia: scena.d.guardia, cabina })
}
/** Fuori dalla cabina: si cammina con la tavola sotto braccio, poi la si posa e ci si salta sopra. */
export function inTavolaAPiedi(scena, S, p, alzato) {
  if (scena.d?.attrezzo !== 'tavola') return false
  posaDi(scena).applica({ ...p, rotta: 0, spigolo: 0, tempo: scena.t }, null, 0, { cammina: { k: alzato, fase: S.q / 1.5 * 6.283, posa: liscio(0, 0.42, S.calza ?? 0) }, seduto: 1 - alzato, cabina: true, guardia: scena.d.guardia }); return true
}

/** Neve e traccia. `fx`: gli effetti della scena; torna la forza del colpo, come Effetti.scia. */
export function sciaTavola(fx, tavola, dt, d, centro, dir, uovo = 0) { fx.mondo.nevicata?.legno?.scivola(d, [centro], 0.14); fx.strada(dt, d, centro); fx.smuovi(dt, d, centro); const f = solcaTavola(fx, tavola, dt, d, centro, dir, uovo); fx.sp.scorre(); return f }
function solcaTavola(fx, tavola, dt, d, centro, dir, uovo) {
  const { mezza: MEZZA, larga: LARGA } = tavola, sp = fx.sp, v = d.v, fr = d.fresca ?? 0, gelo = d.gelo ?? 0, e = limita(Math.abs(d.spigolo) / 50, 0, 1), corsa = d.corsa ?? Math.atan2(dir.x, -dir.z), cx = Math.sin(corsa), cz = -Math.cos(corsa)
  const beta = Math.abs(Math.sin(d.rotta - corsa)), sk = d.sbando ?? 0, lato = Math.sign(d.spigolo) || 1, C = [centro]
  destra.set(-dir.z, 0, dir.x) // il fianco destro della tavola
  fx.colpo = 0; fx.botta = Math.max(0, fx.botta - dt * 2.4)
  if (d.caduta) {
    if (!fx.giu) { fx.giu = true; fx.eraTerra = false; const q = limita(v / 14, 0.1, 1.15); fx.scoppio(centro, (42 + 26 * fr) * q, 90 * q, cx * v * 0.45, cz * v * 0.45, 0.4 + 1.2 * q) }
    else if (v > 0.8) for (let i = quante(11 * Math.min(v, 14), dt); i > 0; i--) sp.lancia(centro.x + tra(-0.8, 0.8), centro.y + 0.1, centro.z + tra(-0.8, 0.8), cx * v * 0.35 + tra(-1, 1), tra(0.3, 1.5), cz * v * 0.35 + tra(-1, 1), 0.2, NUVOLA, centro.y - 0.05)
    fx.aria = d.aria; fx.strisci(d); return 0
  }
  if (fx.giu) { fx.giu = fx.eraTerra = false; fx.alza(); fx.impronta?.alza(); fx.esce = fx.impronta ? { x: d.x, z: d.z } : null }
  if (d.aria) {
    if (!fx.aria) { const q = centro.clone().addScaledVector(dir, -0.6); fx.scoppio(q, 6, 26, cx * v * 0.6, cz * v * 0.6, 0.6) } // l'ollie parte dalla coda
    fx.aria = d.aria; if (d.aria > 0.16 && (d.alto ?? 1) > 0.18) { fx.alza(); return 0 }
  }
  if (fx.aria && !d.aria) {
    const k = limita(fx.aria * 1.25, 0, 1.5); fx.aria = 0
    if (k > 0.2) { fx.colpo = fx.botta = k; if (!d.tonfo) for (const a of [-0.5, 0.5]) fx.scoppio(punto.copy(centro).addScaledVector(dir, a), Math.round((14 + 20 * fr) * k), Math.round(48 * k), cx * v * 0.42, cz * v * 0.42, 0.6 + 0.55 * k + 0.4 * fr) }
  }
  // ── un solco solo: in conduzione è la riga sottile di una lamina, piatta è larga quanto la tavola, di traverso quanto è lunga
  const inciso = liscio(0.12, 0.6, e) * (1 - beta), mezza = MEZZA * 0.92 * beta + (LARGA + 0.012) * (1 - 0.66 * inciso) * (1 - 0.6 * beta) + 0.03 * fr
  fx.mezzaT = fx.tr.ult ? (fx.mezzaT ?? mezza) + (mezza - (fx.mezzaT ?? mezza)) * (1 - Math.exp(-dt * 14)) : mezza
  punto.copy(centro).addScaledVector(destra, lato * LARGA * 0.8 * inciso); C[0] = punto.clone()
  fx.tr.aggiungi(C, V(cx, 0, cz), { forza: fx.forzaTraccia(d) < 0 ? -1 : 1, largo: Math.min(1, sk * 0.75 + beta * 0.6), fresca: fr, spigolo: d.spigolo / 55, botta: fx.botta, mezza: fx.mezzaT })
  fx.scava(d, C[0].x, C[0].z, dir, 0, fx.mezzaT, limita((beta - 0.15) / 0.6, 0, 1), e, 0.3 + (MEZZA - 0.3) * (1 - beta))
  if (v < 0.6) return fx.colpo
  // ── la lamina che lavora: un punto a caso lungo il bordo, a = −1 coda … +1 punta
  const bordo = (a) => punto.copy(centro).addScaledVector(dir, a * MEZZA * 0.86).addScaledVector(destra, lato * LARGA)
  const fuoriX = -destra.x * lato, fuoriZ = -destra.z * lato, duro = (1 - fr * 0.6) * (1 - 0.55 * gelo)
  const qc = liscio(2.5, 11, v) * liscio(0.12, 0.85, e) * duro * (1 - beta)
  for (let i = quante(380 * qc * limita(v / 14, 0.5, 1.4), dt); i > 0; i--) { // in conduzione la neve esce dalla coda, verso fuori
    const f = bordo(tra(-1, 0.1)), fuori = tra(1.2, 5.2) * (0.5 + 0.7 * e), su = tra(0.7, 3.6) * (0.4 + 0.8 * e)
    sp.lancia(f.x, f.y + 0.03, f.z, cx * v * tra(0.45, 0.75) + fuoriX * fuori, su, cz * v * tra(0.45, 0.75) + fuoriZ * fuori, tra(0.018, 0.05), GRANELLO, f.y - 0.1)
  }
  for (let i = quante(120 * qc, dt); i > 0; i--) { const f = bordo(tra(-1.3, -0.4)), fuori = tra(0.6, 2.8) * (0.5 + e); sp.lancia(f.x, f.y + 0.1, f.z, cx * v * tra(0.25, 0.5) + fuoriX * fuori, tra(0.4, 1.8) * (0.4 + e), cz * v * tra(0.25, 0.5) + fuoriZ * fuori, 0.14 + 0.11 * e, NUVOLA, f.y - 0.04) }
  // ── di traverso: il muro di neve largo quanto la tavola, spinto avanti
  const qf = liscio(0.12, 0.75, beta) * liscio(0.8, 8, v) * (1 - 0.5 * gelo)
  if (qf > 0.01) {
    for (let i = quante(640 * qf * limita(v / 10, 0.4, 1.4), dt); i > 0; i--) { const f = bordo(tra(-1, 1)), s = v * tra(0.75, 1.4) + tra(0, 1.6); sp.lancia(f.x + cx * 0.12, f.y + 0.04, f.z + cz * 0.12, cx * s + tra(-1, 1), tra(0.6, 3.9) * Math.min(1, v / 7), cz * s + tra(-1, 1), tra(0.018, 0.052), GRANELLO, f.y - 0.1) }
    for (let i = quante(210 * qf, dt); i > 0; i--) { const f = bordo(tra(-1, 1)), s = v * tra(0.55, 1.05); sp.lancia(f.x + cx * 0.2, f.y + 0.1, f.z + cz * 0.2, cx * s + tra(-0.8, 0.8), tra(0.3, 1.6), cz * s + tra(-0.8, 0.8), tra(0.16, 0.3), NUVOLA, f.y - 0.04, 1.15) }
  }
  if (gelo > 0.3 && sk + beta > 0.25) for (let i = quante(130 * gelo * liscio(2, 9, v) * (sk + beta), dt); i > 0; i--) { const f = bordo(tra(-0.9, 0.9)); sp.lancia(f.x, f.y + 0.02, f.z, cx * v * tra(0.8, 1.2) + tra(-1.6, 1.6), tra(0.2, 1.1), cz * v * tra(0.8, 1.2) + tra(-1.6, 1.6), tra(0.01, 0.022), GRANELLO, f.y - 0.05) } // schegge di ghiaccio, basse e veloci
  for (let i = quante(30 * liscio(5, 18, v) * duro * (1 - beta), dt); i > 0; i--) { const f = punto.copy(centro).addScaledVector(dir, -MEZZA).addScaledVector(destra, tra(-LARGA, LARGA)); sp.lancia(f.x, f.y + 0.02, f.z, cx * v * 0.55 + tra(-0.7, 0.7), tra(0.2, 1.1), cz * v * 0.55 + tra(-0.7, 0.7), tra(0.015, 0.04), GRANELLO, f.y - 0.06) }
  // ── nella fresca: la punta spacca la neve in due ali e in curva il corpo sparisce dietro un muro bianco
  if (fr > 0.05) {
    const M = fx.mondo, q = fr * liscio(1.5, 9, v) * (1 - 0.4 * uovo), giu = 1 + limita(d.sprofonda ?? 0, 0, 1.5)
    for (let i = quante(88 * q * giu * (1 + 1.7 * e + beta), dt); i > 0; i--) {
      const a = tra(-0.9, 1), l = Math.random() < 0.5 - 0.42 * e * lato ? 1 : -1, x = centro.x + dir.x * a * MEZZA + destra.x * l * 0.16, z = centro.z + dir.z * a * MEZZA + destra.z * l * 0.16, y = M.altezza(x, z), fuori = l * tra(0.5, 2) - lato * e * tra(0, 4.6)
      sp.lancia(x, y + 0.12, z, cx * v * tra(0.4, 0.7) + destra.x * fuori, tra(0.4, 1.5 + 3 * e) * (1 - 0.4 * uovo), cz * v * tra(0.4, 0.7) + destra.z * fuori, 0.14 + 0.1 * q + 0.1 * e, NUVOLA, y - 0.03, 0.75)
    }
    for (let i = quante(180 * q * giu, dt); i > 0; i--) { const a = tra(-0.6, 1), l = Math.random() < 0.5 ? 1 : -1, fuori = l * tra(0.4, 2.4) - lato * e * tra(0, 4.6), x = centro.x + dir.x * a * MEZZA, z = centro.z + dir.z * a * MEZZA; sp.lancia(x, centro.y + 0.12, z, cx * v * tra(0.5, 0.85) + destra.x * fuori, tra(1, 4), cz * v * tra(0.5, 0.85) + destra.z * fuori, tra(0.03, 0.085), GRANELLO, centro.y - 0.2) }
  }
  // il piede che spinge calcia via un po' di neve
  if ((d.piedeFuori ?? 0) > 0.6 && d.passata > 0.32 && d.passata < 0.5) for (let i = quante(60, dt); i > 0; i--) sp.lancia(centro.x + tra(-0.3, 0.3) - dir.x * 0.4, centro.y + 0.04, centro.z + tra(-0.3, 0.3) - dir.z * 0.4, -dir.x * tra(0.4, 1.4), tra(0.3, 1), -dir.z * tra(0.4, 1.4), tra(0.02, 0.045), GRANELLO, centro.y - 0.05)
  return fx.colpo
}
