// La paura di chi è a piedi, dall'inizio alla fine: il sobbalzo, capire da dove viene, decidere, correre a un riparo vero, starci dietro sbirciando,
// e quando torna la calma guardarsi attorno, cercarsi, aiutare chi è a terra, tornare. Ognuno a modo suo: lo decidono il suo seme, l'età, le scarpe,
// quanto è vicino il pericolo e chi ha accanto. Un bambino non resta mai solo e non lo tocca niente: un grande lo prende per mano e lo porta via.
// Il corpo lo muove movimenti.js (AZIONI.paura e AZIONI.corre), le strade e i ripari li conosce fuga-campo.js; qui si decide soltanto.
import { AZIONI, B, liscio } from './movimenti.js'
import { velocitaArrivo } from './partenze-corsa.js'
import { Campo } from './fuga-campo.js'
import * as Pericolo from './pericolo.js'
import * as Salvi from './bambini-salvi.js'
import { spezza } from './chiacchiera.js'

const VUOTO = {}, H = { x: 0, y: 0, z: 0 }, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k
const GRAVI = ['sparo', 'botto'], fra = (r, a, b) => a + (b - a) * r()
/** Il caso di ognuno: sempre lo stesso per la stessa persona e lo stesso spavento. */
function dado(s) { let a = Math.imul(s | 0, 0x9e3779b9) ^ 0x5bd1e995; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const vecchio = (p) => /^nonn/.test(p.d?.tipo ?? ''), lontani = (p, q) => Math.hypot(p.corpo.x - q.corpo.x, p.corpo.z - q.corpo.z)
/** Dove sta adesso il pericolo: se a sparare sei tu ti si segue con gli occhi, altrimenti è il punto dello scoppio. */
const pericolo = (g, p) => p?.stima ?? (g.daTe && g.eroe ? g.eroe : g.da ?? VUOTO) // p.stima: da dove crede che venga (pericolo.js)

// ───────── Accorgersene
/** Uno sparo o un botto a d metri: chi è tranquillo sobbalza quando il rumore arriva, chi scappa già o è al riparo ha un sussulto. */
export function allarma(P, g, p, d, perche) {
  const st = p.rif.stato, c = p.corpo; if (st === 'giu' || st === 'via') return
  const suono = Math.min(.5, d / 340), r = dado(p.seme * 31 + (P.t * 7 | 0)); if (p.ritorno) return P.reagisce(p)
  if (st === 'festa') { if (p.allarme || Pericolo.mio(P, p, perche) || Salvi.mio(P, p)) return; p.stima = null; spezza(p); const spalle = Math.cos(Math.atan2(g.da.x - c.x, g.da.z - c.z) - c.giro) < -.1 ? r() * .26 : 0; p.allarme = { fra: suono + (p.rif.bambino ? .05 + r() * .14 : .07 + r() ** 1.7 * 1.1 + spalle + (d > 25 ? r() * .25 : 0)) }; return }
  const F = p.fuga; if (F) { F.sussulto = suono + .05 + r() * .14; F.scosso = perche !== 'scontro' }
}
/** Il primo istante: molla quello che fa e si raccoglie. Che cosa farà dopo è già deciso, ma non si vede ancora. */
export function reagisce(P, p) {
  const g = p.gruppo, r = dado(p.seme * 5 + (P.t * 3 | 0)), c = p.corpo, D = pericolo(g, p), d = Math.hypot(c.x - (D.x ?? c.x), c.z - (D.z ?? c.z)), grave = GRAVI.includes(g.perche ?? 'sparo'), old = vecchio(p), piccolo = !!p.rif.bambino
  spezza(p); p.allarme = null; p.ritorno = false; p.da = g.da; c.siede = 0; c.posa.piega = c.posa.lato = 0; p.tf = 0; p.meta = null; p.scivola = -1; p.lasciate = p.d.fa !== 'siede' || r() < .7
  const n = r(), modo = piccolo ? 'segue' : old ? (n < .55 ? 'gela' : 'scatta') : n < .30 ? 'scatta' : n < .52 ? 'coperto' : n < .68 ? 'gela' : n < .82 ? 'butta' : d > 16 && grave && p.cose.some((q) => q.tipo === 'telefono') ? 'filma' : 'guarda'
  const F = p.fuga = { modo, grave, t: 0, gesto: r() * 4 | 0, sussulto: -1, scossa: 0, giri: 0, prove: 0, strada: null, k: 0, riparo: null, porta: null, chiesto: false,
    decide: piccolo ? .16 + r() * .2 : modo === 'scatta' ? fra(r, .22, .5) : modo === 'gela' ? fra(r, 1.0, 2.3) : modo === 'guarda' ? fra(r, .7, 1.5) : modo === 'butta' ? fra(r, .2, .45) : fra(r, .3, .85), volge: r() < .75 ? fra(r, .35, 1) : 0,
    v: (old ? fra(r, 1.55, 2.0) : modo === 'coperto' ? fra(r, 3.0, 3.9) : fra(r, 3.3, 4.6)) * (c.calzata?.rigida ? .88 : 1), spinta: old ? 2.4 : piccolo ? 2.9 : fra(r, 4.4, 6.2), copre: modo === 'coperto' ? fra(r, 2.2, 6) : r() < .25 ? fra(r, .8, 1.8) : 0, mani: r() < .6 ? 2 : r() < .5 ? 1 : 0, basso: modo === 'coperto' ? fra(r, .6, 1) : r() * .35,
    volta: fra(r, .9, 2.6), dura: 0, lato: 1, incia: !old && r() < .2 ? fra(r, .9, 3.2) : -1, caso: r }
  if (!old && !piccolo && r() < .10) p.scivola = fra(r, .9, 2.8)
  if (suTavolo(p)) resta(p); p.vf = F.v; p.rif.stato = 'paura'; p.reaz = 'sobbalzo'; compagnia(p, F); if (!F.tutore) (P.codaFuga ??= []).push(p); F.chiesto = true
  // chi vede uno che salta capisce prima degli altri
  if (grave) for (const q of g.gente) if (q !== p && q.allarme && q.allarme.fra > .8 && lontani(p, q) < 5) q.allarme.fra = .35 + r() * .45
}
/** Chi c'è con me: il bambino e il grande che lo prende, la coppia che si aspetta. */
function compagnia(p, F) {
  const L = p.gruppo.gente; if (p.rif.bambino) { let m = 9, q = null; for (const o of L) { if (o.rif.bambino || o.rif.stato === 'giu' || o.rif.stato === 'via' || o.lotta || o.fuga?.figlio && o.fuga.figlio !== p || o.d.fa === 'dj' || o.d.fa === 'male') continue; const l = lontani(p, o) + (vecchio(o) ? 2 : 0); if (l < m) { m = l; q = o } } if (q) { F.tutore = q; q.tiene = p; if (q.fuga) q.fuga.figlio = p } return }
  if (p.tiene?.fuga?.tutore === p && p.tiene.rif.stato !== 'via') { F.figlio = p.tiene; return }
  let m = 1.9, q = null; for (const o of L) if (o !== p && !o.rif.bambino && o.rif.stato !== 'via' && o.rif.stato !== 'giu') { const l = lontani(p, o); if (l < m && (o.compagno === p || !o.compagno && (p.seme + o.seme) % 5 < 3)) { m = l; q = o } } p.compagno = q; if (q) q.compagno = p
}

// ───────── Dove
/** Ogni fotogramma: si preparano i ripari dei gruppi vicini, si cercano le strade di chi ha deciso (poche per volta), si sparge la paura. */
export function passo(P, dt) {
  Pericolo.passo(P)
  const coda = P.codaFuga; let resto = coda?.length ? 0 : 1; for (const g of P.gruppi) { if (!g.pronto || !g.gente.length || g.visto > 90) continue; if (!g.campo) { g.campo = new Campo(g, P.mondo); continue } if (!g.campo.pronto && resto) { resto = 0; g.campo.prepara(.16) } // un gruppo per volta, e mai mentre si cercano strade
    if (g.calma < 7 && GRAVI.includes(g.perche)) { g.voce = (g.voce ?? 0) - dt; if (g.voce < 0) { g.voce = .35; for (const q of g.gente) if (q.rif.stato === 'festa' && !q.allarme) for (const o of g.gente) if (o.rif.stato === 'fugge' && lontani(o, q) < 5) { if (Pericolo.mio(P, q)) Pericolo.contagio(P, q, o); else q.allarme = { fra: .15 + Math.random() * .6 }; break } } } }
  // una ricerca per volta, a pezzetti, meno di un millesimo in tutto a fotogramma: chi aspetta la sua strada intanto si guarda attorno
  if (coda?.length) { const t = performance.now(); do { const p = coda[0], F = p.fuga; if (!p.gruppo.pronto || !F?.chiesto || (F.cerca ??= assegna(P, p)).next().done) { coda.shift(); if (F) { F.chiesto = false; F.cerca = null } } } while (coda.length && performance.now() - t < .7) }
}
/** Il suo riparo e la strada per arrivarci: il più comodo fra quelli che coprono davvero e che non fanno passare davanti al pericolo. */
function* assegna(P, p) {
  const F = p.fuga, g = p.gruppo, c = p.corpo, C = g.campo, D = pericolo(g, p), r = F.caso; lasciaRiparo(p); F.strada = null; F.porta = null; F.k = 0; if (p.meta || !C || D.x === undefined) return
  const d0 = Math.hypot(c.x - D.x, c.z - D.z), ux = (c.x - D.x) / (d0 || 1), uz = (c.z - D.z) / (d0 || 1), L = [], corto = F.modo === 'butta' && !F.prove || vecchio(p)
  if (F.grave) {
    for (const q of C.ripari) { if (q.presi >= (q.alto ? 1 : 1)) continue; const dx = q.x - c.x, dz = q.z - c.z, l = Math.hypot(dx, dz); if (l > 24) continue; const D1 = Math.hypot(q.x - D.x, q.z - D.z), cop = C.copre(q, D.x, D.z); if (cop < .55 || D1 < 5.5) continue
      const verso = l > 1 ? (dx * ux + dz * uz) / l : 1; let accanto = 0; for (const o of g.gente) if (o !== p && o.fuga?.riparo && Math.hypot(o.fuga.riparo.x - q.x, o.fuga.riparo.z - q.z) < .8) accanto++
      const voto = l * (corto ? 1.1 : .42) + Math.max(0, d0 - D1 + .5) * 2.4 + Math.max(0, 10 - D1) * .7 + (q.alto ? 0 : corto ? .5 : 4) - cop * 1.5 + (verso < 0 ? -verso * 5 : 0) + accanto * 3.2 + r() * 5; L.push([voto, q]) }
    if (!p.rif.bambino && !p.d.recita) for (const q of P.riparo?.porte(g) ?? []) { const l = Math.hypot(q[0] - c.x, q[1] - c.z), x = q[0] + q[2], z = q[1] + q[3], D1 = Math.hypot(x - D.x, z - D.z); let fila = 0; for (const o of g.gente) if (o.fuga?.porta && o.rif.stato !== 'via' && Math.hypot(o.fuga.porta[0] - q[0], o.fuga.porta[1] - q[1]) < .6) fila++
      if (l < 20 && fila < 5 && D1 > 6 && (q[0] - D.x) * -q[2] + (q[1] - D.z) * -q[3] > -2) L.push([l * .42 + Math.max(0, d0 - D1 + .5) * 2.4 + fila * 1.7 + r() * 5 - 2.5, { porta: q, x, z }]) }
    L.push([(corto ? 16 : 11) + r() * 6, null]); L.sort((a, b) => a[0] - b[0]) // null: correre via e basta, lontano
  } else L.push([0, null])
  for (let n = 0; n < Math.min(4, L.length); n++) {
    const q = L[n][1]; if (!q) break; yield; if (q.presi) continue; const s = yield* C.cercaStrada(c.x, c.z, q.x, q.z, D, 1700); if (!s || s.costo > 2.4 * Math.hypot(q.x - c.x, q.z - c.z) + 14) continue
    if (incontro(s, c, D, d0) > (d0 > 6 ? 1.2 : 3)) continue // girare attorno alla casa e tornargli incontro no
    F.strada = s; if (q.porta) F.porta = p.porta = q.porta; else { F.riparo = q; q.presi++ } return
  }
  // nessun riparo che valga la corsa: lontano, ognuno dalla sua parte, dove la strada c'è
  const lungo = F.grave ? fra(r, 20, 34) : fra(r, 4.5, 8), a0 = Math.atan2(ux, uz) + fra(r, -.95, .95); let m = 1e9, scelta = null
  for (const s of [0, .4, -.4, .8, -.8, 1.2, -1.2]) { const a = a0 + s, x = c.x + Math.sin(a) * lungo, z = c.z + Math.cos(a) * lungo, i = C.i(x, z); if (i < 0 || C.tipo(i) !== 1) continue; const v = Math.abs(s) * 3 + C.folla[i] * 2 + (C.dritto(c.x, c.z, x, z) ? 0 : 4) + (Math.cos(a - Math.atan2(ux, uz)) < .25 ? 6 : 0); if (v < m) { m = v; scelta = [x, z] } }
  // l'uscita è solo dalla parte sua: si resta giù dietro quello che c'è
  yield
  if (scelta) { const s = yield* C.cercaStrada(c.x, c.z, scelta[0], scelta[1], D, 2600), i = s && F.grave && d0 > 6 ? incontro(s, c, D, d0) : 0; if (i > 1.2) { F.prove = 9; F.giri += 2 } else F.strada = s }
  if (!F.strada && F.prove < 9) p.meta = P.viaDiFuga(p, fra(r, -.6, .6), lungo)
}
/** Quanti metri si torna indietro, verso il pericolo, facendo questa strada. */
function incontro(s, c, D, d0) { let max = d0, giu = 0, x0 = c.x, z0 = c.z; for (const [x, z] of s) { const n = Math.ceil(Math.hypot(x - x0, z - z0) / .8); for (let i = 1; i <= n; i++) { const d = Math.hypot(x0 + (x - x0) * i / n - D.x, z0 + (z - z0) * i / n - D.z); if (d > max) max = d; else giu = Math.max(giu, max - d) } x0 = x; z0 = z } return giu }
/** Quando si spara un bambino corre via col suo grande, ma dentro la scena non ci resta: la porta se c'è, se no sfuma mentre corre. Torna per ultimo, da persone.js. */
function fuoriScena(p) { const G = p.fuga.tutore; if (G) { if (G.tiene === p) G.tiene = null; if (G.fuga?.figlio === p) G.fuga.figlio = null } lasciaRiparo(p); p.fuga.tutore = null; p.corpo.vx = p.corpo.vz = 0; p.vero = 0; p.rif.stato = 'via'; p.tf = 0 }
function lasciaRiparo(p) { const F = p.fuga; if (F?.riparo) { F.riparo.presi = Math.max(0, F.riparo.presi - 1); F.riparo = null } }
function richiede(P, p) { const F = p.fuga; if (F.chiesto) return; F.chiesto = true; (P.codaFuga ??= []).push(p) }

// ───────── Fare
const campana = (t, d, a = .3) => (t < 0 || t > d ? 0 : liscio(0, d * a, t) * (1 - liscio(d * (1 - a), d, t)))
export function scappa(P, p, dt) {
  if (p.salto && salta(P, p, dt)) return
  const c = p.corpo; c.terra === TERRA || (c.terra = TERRA); muove(P, p, dt); piedi(c, dt)
}
/** Il terreno sotto i piedi. Chi cambia passo con un piede in volo sopra un gradino non se lo ritrova più basso in un fotogramma: ci arriva scendendo. */
function TERRA(x, z) { const y = this.suolo ? this.suolo(x, z) : this.y; for (const f of this.piedi) if (f.t < .8 && f.t > 0 && f.x1 === x && f.z1 === z) return f.y1 + lim(y - f.y1, -.035, .035); return y }
/** Chi stava ballando su un tavolo o su una panca: resta su finché non ha deciso, poi salta giù piegando le ginocchia. */
const suTavolo = (p) => { const c = p.corpo, a = c.y - p.gruppo.suolo(c.x, c.z, p); return a > .3 && a < 1.6 ? a : 0 }
function resta(p) { const c = p.corpo, y = c.y; p.salto = { y, t: -1, vy: 0, suolo: c.suolo }; c.suolo = () => y }
function salta(P, p, dt) {
  const S = p.salto, c = p.corpo, m = p.m, F = p.fuga; if (p.rif.stato === 'giu' || p.rif.stato === 'via' || !F) { c.suolo = S.suolo; c.aria = 0; p.salto = null; return false }
  if (S.t < 0) { if (p.reaz === 'sobbalzo') return false; S.t = 0; const D = pericolo(p.gruppo, p), V = F.strada?.[0] ?? (p.meta ? [p.meta.x, p.meta.z] : [2 * c.x - (D.x ?? 0), 2 * c.z - (D.z ?? 0)]); S.a = Math.atan2(V[0] - c.x, V[1] - c.z); let l = 1.05; while (l < 2.4 && p.gruppo.campo?.chiuso(c.x + Math.sin(S.a) * l, c.z + Math.cos(S.a) * l)) l += .25; S.l = l; S.x = c.x; S.z = c.z; S.dura = .52 + .10 * l }
  // si carica, stacca, vola, atterra: un quarto di secondo sulle ginocchia prima di partire
  p.tf += dt; S.t += dt; const e = .24, u = lim((S.t - e) / (S.dura - e), 0, 1), giu = S.suolo(S.x + Math.sin(S.a) * S.l, S.z + Math.cos(S.a) * S.l), vola = S.t > e && u < 1; c.giro += lim(gira(S.a - c.giro), -8 * dt, 8 * dt); const vx = vola ? Math.sin(S.a) * S.l / (S.dura - e) : 0, vz = vola ? Math.cos(S.a) * S.l / (S.dura - e) : 0; c.x += vx * dt; c.z += vz * dt; c.vx = vx * .3; c.vz = vz * .3
  c.y = S.y + (giu - S.y) * u * u + .34 * u * (1 - u); c.fretta = 1.4; m.come = 'sobbalzo'; m.f = .6; m.gesto = 0; m.scossa = 0; AZIONI.paura(c, p.t, m); const T = c.T, k = vola ? 0 : S.t < e ? liscio(0, e, S.t) : 1 - liscio(S.dura, S.dura + .24, S.t); T[B.ginocchia] = .05 + .24 * k; T[B.sx] = 10 + 22 * k; T[B.brx] = 8 * k; for (const i of [0, 1]) { const o = i ? B.R : B.L, q = i ? -1 : 1; T[o] = q * (.34 + .12 * u); T[o + 1] = 1.05 + .22 * (1 - k); T[o + 2] = S.t < e ? -.10 : .30 }
  if (vola) for (let i = 0; i < 2; i++) { const f = c.piedi[i], h = c.casa(i, H, i === c.turno ? .16 : -.04); f.x += (h.x - f.x) * Math.min(1, dt * 16 + u * .3); f.z += (h.z - f.z) * Math.min(1, dt * 16 + u * .3); f.g += gira(h.g - f.g) * Math.min(1, dt * 14); const y = c.y + (i === c.turno ? .16 : .24) * Math.sin(Math.PI * u) * (1 - u); f.y += (y - f.y) * Math.min(1, dt * 22 + u * .4); f.x0 = f.x1 = f.x; f.z0 = f.z1 = f.z; f.y0 = f.y1 = f.y; f.g0 = f.g1 = f.g; f.t = 1; f.punta = 18 * Math.sin(Math.PI * u) }
  c.aria = vola ? 1e-9 : 0; if (u >= 1 && !S.giu) { S.giu = true; c.y = giu; for (const f of c.piedi) f.y = f.y1 = giu; c.V[B.ginocchia] += 1.6; c.V[B.sx] += 90; c.suolo = S.suolo; p.vero = 0 }
  if (S.t < S.dura + .16) return true; p.salto = null; c.aria = 0; return false
}
/** I piedi di chi corre: quello a terra fa perno quando il corpo gli gira sopra (nessuno corre con un piede all'indietro), quello in volo non resta alto dov'era il gradino. */
function piedi(c, dt) {
  if (c.siede || c.seduta || c.fermi || c.aria > 0) return
  let giu = 1e9; for (const f of c.piedi) if (f.t === 1) giu = Math.min(giu, f.y); if (c.y > giu + .10) c.y = Math.max(giu + .10, c.y - 4.5 * dt) // salendo un gradino il corpo aspetta che il piede sia su: se no la gamba dietro non ci arriva e il bacino crolla
  for (const f of c.piedi) {
    const a = gira(f.g - c.giro), o = Math.abs(a) - .75; if (o > 0) { const q = Math.sign(a) * o; f.g -= q; f.g0 -= q; f.g1 -= q }
    if (f.t < 1) { const y = c.y + .10; if (f.y0 > y) f.y0 += Math.max(y - f.y0, -3 * dt); if (f.y1 > y) f.y1 += Math.max(y - f.y1, -3 * dt); if (Math.abs(f.y0 - c.y) > .05 || Math.abs(f.y1 - c.y) > .05) f.su += Math.max(Math.min(0, Math.max(.06, c.y + .24 - (f.y0 + f.y1) / 2) - f.su), -1.2 * dt) }
    else { const y = c.suolo ? c.suolo(f.x, f.z) : f.y, d = lim(y - f.y, -2.5 * dt, 2.5 * dt); if (d) { f.y += d; f.y1 = f.y } }
  }
}
function muove(P, p, dt) {
  const { corpo: c, rif, m, gruppo: g } = p, st = rif.stato; p.tf += dt; m.da = p.da; c.fretta = c.k < .85 ? 1.6 : 1.25; /* gambe corte, passi fitti */ m.f = 0
  if (p.ritorno) return torna(P, p, dt)
  if (rif.bambino && p.fuga?.grave && P.t - (p.fuga.nata ??= P.t) > (p.davanti && p.dist < 45 ? 4.4 : 2)) return fuoriScena(p)
  if (p.reaz === 'aiuta' && p.amico) return aiuta(P, p, dt)
  if (!p.fuga && st !== 'paura' && g.da) { const v = p.vf; nuova(p); if (v) p.fuga.v = v }
  const F = p.fuga; if (F) { F.t += dt; if (F.sussulto >= 0 && (F.sussulto -= dt) < 0) sussulta(P, p, F); F.scossa = Math.max(0, F.scossa - dt); m.scossa = campana(.42 - F.scossa, .42, .25) } else m.scossa = 0
  if (st === 'fugge') return F?.tutore && F.tutore.rif.stato !== 'giu' ? segue(P, p, dt) : corre(P, p, dt)
  if (st === 'riparo') return F ? alRiparo(P, p, dt) : fermo(P, p, dt)
  if (p.reaz === 'sobbalzo' && F) return sobbalza(P, p, dt)
  fermo(P, p, dt)
}
/** Chi si rialza o è stato spinto a correre da altri non è passato dal sobbalzo: la sua fuga comincia adesso. */
function nuova(p) { const r = dado(p.seme * 5 + 77); p.fuga = { modo: 'scatta', grave: true, t: 0, gesto: 0, sussulto: -1, scossa: 0, giri: 0, prove: 1, strada: null, k: 0, riparo: null, porta: null, chiesto: false, decide: 0, volge: 0, v: p.vf ?? 3, spinta: 4.5, copre: 0, mani: 0, basso: .1, volta: 1.5, dura: 0, lato: 1, incia: -1, caso: r }; compagnia(p, p.fuga) }
/** Un altro colpo mentre si scappa o ci si nasconde: la testa va giù, le spalle su. Se il riparo non copre più si riparte. */
function sussulta(P, p, F) {
  F.sussulto = -1; F.scossa = .42; F.sb = 0; F.sbFra = 1.5 + 2.5 * F.caso(); F.fase = 0; p.da = p.gruppo.da; if (p.rif.stato === 'fugge' && F.copre <= F.t && F.caso() < .45) { F.copre = F.t + fra(F.caso, .7, 2); F.mani = F.caso() < .6 ? 2 : 1 }
  if (p.rif.stato === 'riparo') { p.tf = Math.min(p.tf, 1); if (scoperto(p)) riparte(P, p) }
}
/** Il pericolo mi vede, o mi è addosso? */
function scoperto(p) {
  const F = p.fuga, g = p.gruppo, c = p.corpo, D = pericolo(g, p); if (D.x === undefined) return false; const d = Math.hypot(D.x - c.x, D.z - c.z); if (d < 4.5) return true
  if (F.riparo) return g.campo.copre(F.riparo, D.x, D.z) < .15 && d < 30; return d < 13
}
function riparte(P, p) { const F = p.fuga; if (F.giri++ > 4 || p.rif.bambino) return; p.rif.stato = 'paura'; p.reaz = 'sobbalzo'; F.modo = 'scatta'; F.volge = 0; F.t = 0; F.decide = fra(F.caso, .14, .42); F.prove = 1; p.meta = null; richiede(P, p) }

function sobbalza(P, p, dt) {
  const { corpo: c, m, gruppo: g } = p, F = p.fuga; c.vx = c.vz = 0; p.vero = 0; m.come = F.modo === 'gela' && F.t > .5 ? 'ferma' : 'sobbalzo'; m.f = F.t; m.gesto = F.gesto; m.da = pericolo(g, p).x === undefined ? null : p.da
  // dopo il sobbalzo si guarda da dove viene: chi gira solo la testa, chi tutto il busto
  if (m.da && F.volge && F.t > .16) { const a = gira(Math.atan2(m.da.x - c.x, m.da.z - c.z) - c.giro), via = Math.sign(a) * Math.max(0, Math.abs(a) - (1 - F.volge) * 1.2); c.giro += via * Math.min(1, dt * 6) }
  AZIONI.paura(c, p.t, m); if (F.t > F.decide) parte(P, p)
}
function parte(P, p) {
  const F = p.fuga; p.tf = 0; F.t = 0; F.partito = true; if (F.modo === 'filma') { p.rif.stato = 'paura'; p.reaz = 'filma'; p.poi = 99; return }
  if (F.modo === 'butta' && !F.prove && !F.riparo && !F.porta && !p.fuga.figlio) { F.prove = 1; p.rif.stato = 'paura'; p.reaz = 'sotto'; p.poi = fra(F.caso, 1.8, 5); return } // niente a portata: giù dov'è, con le mani sulla testa
  p.rif.stato = 'fugge'; p.reaz = 'fugge'
}

/** Corre lungo la sua strada: parte di scatto, si volta, si copre, incespica, aspetta chi è con lui, frena prima di arrivare. */
function corre(P, p, dt) {
  const { corpo: c, m, gruppo: g, rif } = p, F = p.fuga; m.basso = m.copre = m.indietro = m.incia = 0; m.mani = 2
  if (!F) { p.meta ??= P.viaDiFuga(p, (p.seme % 9 - 4) * .2, 26); const r = Math.hypot(p.meta.x - c.x, p.meta.z - c.z) - 1, d = P.versoPunto(p, p.meta.x, p.meta.z, velocitaArrivo(p.vf * (p.zoppo ? .45 : 1), r), dt); AZIONI.corre(c, p.t, m); if (d < 1 || p.tf > 16) arriva(P, p); return }
  if (!F.strada && !p.meta && !F.chiesto) { if (F.prove++ > 4) return arriva(P, p); richiede(P, p) }
  let v = (p.zoppo ? .45 : 1) * (p.reaz === 'fugge' ? Math.max(F.v, 0) : 2.4) * (p.tf > 4 ? .86 : 1), x, z, resto
  const figlio = F.figlio && F.figlio.rif.stato !== 'via' && F.figlio.fuga?.tutore === p ? F.figlio : null
  if (figlio) { const l = lontani(p, figlio); v = Math.min(v, figlio.corpo.k < .72 ? 2.15 : 2.5); if (l > 1.05 && !F.preso) { x = figlio.corpo.x; z = figlio.corpo.z; resto = l - .7 } else { F.preso = true; if (l > 1.3) v *= lim(1.9 - l, .2, 1) } }
  if (x === undefined) {
    const V = F.strada; if (V) { while (F.k < V.length - 1 && (Math.hypot(V[F.k][0] - c.x, V[F.k][1] - c.z) < .55 || Math.hypot(V[F.k][0] - c.x, V[F.k][1] - c.z) < 1.8 && g.campo.dritto(c.x, c.z, V[F.k + 1][0], V[F.k + 1][1]))) F.k++; [x, z] = V[F.k]; resto = Math.hypot(x - c.x, z - c.z); for (let k = F.k; k < V.length - 1; k++) resto += Math.hypot(V[k + 1][0] - V[k][0], V[k + 1][1] - V[k][1]); resto -= F.riparo ? .05 : .8 } else if (p.meta) { x = p.meta.x; z = p.meta.z; resto = Math.hypot(x - c.x, z - c.z) - 1 }
    else { const D = pericolo(g, p), a = Math.atan2(c.x - (D.x ?? 0), c.z - (D.z ?? 0)); x = c.x + Math.sin(a) * 6; z = c.z + Math.cos(a) * 6; resto = 9; v *= .6 } // la strada arriva fra un attimo: intanto ci si allontana
  }
  // chi è in coppia non lascia indietro l'altro: rallenta e si volta a cercarlo
  const K = p.compagno, D = pericolo(g, p); let cerca = false; if (K && ['fugge', 'paura'].includes(K.rif.stato) && !F.stufo) { const l = lontani(p, K); if (l > 2.6 && l < 13 && D.x !== undefined && Math.hypot(c.x - D.x, c.z - D.z) > Math.hypot(K.corpo.x - D.x, K.corpo.z - D.z) + 1.2) { v *= .5; cerca = true; if ((F.aspetta = (F.aspetta ?? 0) + dt) > 3.2) F.stufo = true } }
  // si incespica: il busto va avanti, le mani cercano l'aria, due passi corti e si riprende
  if (F.incia > 0 && p.vero > 2.2 && (F.incia -= dt) <= 0) F.inc = 0; if (F.inc !== undefined) { F.inc += dt; m.incia = campana(F.inc, .85, .22); v *= 1 - .5 * m.incia; if (F.inc > .85) F.inc = undefined }
  // ogni tanto si guarda indietro, dalla parte del pericolo
  if (F.dura > 0) { F.dura -= dt; m.indietro = F.lato * campana(F.quanto - F.dura, F.quanto, .3); v *= 1 - .1 * Math.abs(m.indietro) } else if ((F.volta -= dt * (cerca ? 2.4 : 1)) < 0 && p.vero > 1.4 && !m.incia) { const T = cerca ? K.corpo : D; if (T.x !== undefined) { const a = gira(Math.atan2(T.x - c.x, T.z - c.z) - c.giro); F.lato = Math.sign(a) || 1; if (Math.abs(a) > 1) F.dura = F.quanto = .55 + .4 * F.caso() } F.volta = 1.5 + 2.6 * F.caso() }
  const cop = F.t < F.copre && !m.incia && !figlio ? 1 : 0; F.cop = (F.cop ?? 0) + (cop - (F.cop ?? 0)) * Math.min(1, dt * 6); m.copre = F.cop < .02 ? 0 : F.cop; m.mani = F.mani || 2; m.basso = F.basso * lim(1.4 - p.tf * .16, .25, 1)
  const d = P.versoPunto(p, x, z, velocitaArrivo(v, resto), dt); AZIONI.corre(c, p.t, m); if (figlio && F.preso) perMano(p, figlio)
  if (p.scivola > 0 && !figlio && (p.scivola -= dt) <= 0 && p.vero > 2) { P.crolla(p, Math.sin(c.giro) * 2.4, 0, Math.cos(c.giro) * 2.4, 'scivola'); return }
  // davanti a una porta si entra; se in mezzo secondo non si è fatta strada, se ne cerca un'altra
  if (F.porta && resto < 1.4) { entra(p); return }
  F.guado = (F.guado ?? 0) + dt; if (F.guado > .7) { const l = Math.hypot(c.x - (F.gx ?? 1e9), c.z - (F.gz ?? 1e9)); F.gx = c.x; F.gz = c.z; F.guado = 0; if (l < .25 && resto > 1 && p.tf > 1) { p.meta = null; if (F.strada && !F.chiesto) { F.prove++; F.strada = null } } }
  if (resto < .3 && x !== undefined || !F.strada && d < 1 || p.tf > 18) arriva(P, p)
}
function entra(p) { const c = p.corpo; p.rif.stato = 'entra'; p.passa = 0; p.tf = 0; p.corre = p.vf; p.anta = undefined; p.dentroPaura = true; c.siede = 0 }
/** Trovata chiusa o troppa gente davanti: si cambia strada (lo chiama al-riparo.js). */
export function cambia(P, p) { const F = p.fuga; p.corre = 0; p.dentroPaura = false; p.rif.stato = 'fugge'; p.reaz = 'fugge'; p.tf = 0; if (!F) return; F.porta = null; F.strada = null; F.prove = Math.max(1, F.prove); F.caso(); richiede(P, p) }

/** Chi corre tenuto per mano non passa attraverso gli altri. */
function scosta(p, G, dt) { const c = p.corpo, C = p.gruppo.campo; for (const o of p.gruppo.gente) if (o !== p && o.rif.stato !== 'via') { const a = c.x - o.corpo.x, b = c.z - o.corpo.z, l = Math.hypot(a, b), r = o === G ? .36 : .46; if (l < r && l > 1e-3) { const q = Math.min(r - l, 2.8 * dt) / l, x = c.x + a * q, z = c.z + b * q; if (!C?.muro(x, z)) { c.x = x; c.z = z } } } }
/** Il posto libero accanto a un grande che si è fermato, il più vicino a dove il bambino è già. */
function accanto(p, G) {
  const c = p.corpo, q = G.corpo, a0 = Math.atan2(c.x - q.x, c.z - q.z), C = p.gruppo.campo; let m = 1e9, o = [c.x, c.z]; for (let i = 0; i < 12; i++) { const a = a0 + (i + 1 >> 1) * (i & 1 ? 1 : -1) * Math.PI / 6, x = q.x + Math.sin(a) * .56, z = q.z + Math.cos(a) * .56; if (C?.chiuso(x, z)) continue; let v = (i + 1 >> 1); for (const r of p.gruppo.gente) if (r !== p && r !== G && r.rif.stato !== 'via' && Math.hypot(r.corpo.x - x, r.corpo.z - z) < .5) v += 4; if (v < m) { m = v; o = [x, z] } } return o
}
/** Il bambino va dov'è il suo grande, e gli tiene la mano. */
function segue(P, p, dt) {
  const { corpo: c, m } = p, G = p.fuga.tutore, q = G.corpo, F = p.fuga; m.basso = .2; m.copre = m.incia = 0; m.indietro = 0
  if (G.rif.stato === 'via' || G.rif.stato === 'entra') { if (G.porta) { const o = G.porta, x = o[0] + o[2] * .5, z = o[1] + o[3] * .5, d = Math.hypot(x - c.x, z - c.z); if (d < .7) { p.porta = o; p.dentroPaura = true; P.riparo.sparisce(p); return } P.versoPunto(p, x, z, Math.min(2.6, .6 + d * 1.6), dt, true); AZIONI.corre(c, p.t, m); return } F.tutore = null; return }
  const l = lontani(p, G), fermi = G.rif.stato === 'riparo'; const s = F.fianco = fermi || !F.fianco ? Math.sign((c.x - q.x) * Math.cos(q.giro) - (c.z - q.z) * Math.sin(q.giro)) || 1 : F.fianco, k = Math.cos(q.giro), n = Math.sin(q.giro), via = l < .44 ? (.44 - l) * 2.5 / Math.max(.05, l) : 0, L = fermi ? F.posto ??= accanto(p, G) : (F.posto = null); let x = L ? L[0] : q.x + s * .54 * k - .12 * n + (c.x - q.x) * via, z = L ? L[1] : q.z - s * .54 * n - .12 * k + (c.z - q.z) * via /* accanto, mai dentro */
  if (!L && p.gruppo.campo?.chiuso(x, z)) { x = q.x - n * .64; z = q.z - k * .64 } // di fianco non c'è posto: in fila dietro
  const d = Math.hypot(x - c.x, z - c.z)
  if (fermi && (d < .16 || l > .42 && l < .8 && (F.lotta = (F.lotta ?? 0) + dt) > 1.2) || !G.fuga && d < .5) { p.rif.stato = 'riparo'; p.tf = 0; c.vx = c.vz = 0; return }
  const v = G.fuga?.preso ? Math.min(3.9 * c.k, (G.vero ?? 0) * .96 + d * 2.6) : Math.min(3.6 * c.k, .4 + l * 2); if (d < .10 && (G.vero ?? 0) < .2) { c.vx = c.vz = 0; p.vero = 0; c.giro += gira(q.giro - c.giro) * Math.min(1, dt * 6); m.come = 'sobbalzo'; m.f = 1; m.gesto = 1; AZIONI.paura(c, p.t, m) } else { P.versoPunto(p, x, z, v, dt, l < 1.6); if (l < 1.6) scosta(p, G, dt); AZIONI.corre(c, p.t, m) }
  if (l < 1.15 && G.fuga?.preso) perMano(p, G)
}
/** La mano dalla parte dell'altro va nella sua: un punto solo a metà strada, all'altezza di chi è più piccolo. */
function perMano(p, q) { const a = p.corpo, b = q.corpo, k = Math.min(a.k, b.k), l = a.locale(H, (a.x + b.x) / 2, (a.y + b.y) / 2 + .86 * k + .06, (a.z + b.z) / 2), i = l.x > 0 ? 0 : 1, s = i ? -1 : 1; if (Math.hypot(l.x, l.z) > .75) return; a.mano(i, l.x, l.y, l.z, 1); a.palmo(i, s * .5, -.75, .2, -.1, 0, a.k > b.k ? -1 : 1); a.dita(i, .55, .4); a.gomito(i, s * .4, -.8, -.7) }

function arriva(P, p) { const F = p.fuga, c = p.corpo; p.rif.stato = 'riparo'; p.tf = 0; c.vx = c.vz = 0; p.vero = 0; if (F) { F.sb = 0; F.sbFra = fra(F.caso, 1.4, 4); F.dura = 0; F.fase = 0; F.posa = F.riparo ? (F.riparo.alto && F.caso() < .55 ? 'muro' : 'basso') : F.grave && F.caso() < .4 ? 'basso' : F.caso() < .6 ? 'fiato' : 'ferma'; F.obliquo = fra(F.caso, -.7, .7) } }
/** Dietro al riparo: giù, le mani sulla testa finché si spara, poi si sbircia. Se il pericolo si avvicina si scatta via; se tace a lungo si torna. */
function alRiparo(P, p, dt) {
  const { corpo: c, m, gruppo: g, rif } = p, F = p.fuga, D = pericolo(g, p), calma = g.calma; c.vx = c.vz = 0; p.vero = 0; const G = F.tutore
  if (F.posa === undefined) { F.posa = 'basso'; F.sb = 0; F.sbFra = 3; F.obliquo = 0 }
  if (G) { if (G.rif.stato === 'fugge') { rif.stato = 'fugge'; return segue(P, p, dt) } if (G.ritorno) { p.ritorno = true; p.tf = 0; return torna(P, p, dt) } }
  const limite = F.grave ? 17 + p.seme % 14 : 6 + p.seme % 5; if (calma > limite && !F.fase && !G) { F.fase = 1; F.quieto = 0; F.quanto2 = 2.4 + 2.6 * F.caso() }
  if (F.fase) return siCalma(P, p, dt)
  F.occhio = (F.occhio ?? F.caso() * .3) - dt; if (F.occhio < 0) { F.occhio = .3; if (calma < limite && p.tf > .5 && !G && scoperto(p)) return riparte(P, p) }
  // il corpo: spalle al muro, o accucciato verso il riparo, o piegato sulle ginocchia a riprendere fiato
  const dove = F.riparo ? F.posa === 'muro' ? Math.atan2(-F.riparo.nx, -F.riparo.nz) : Math.atan2(F.riparo.nx, F.riparo.nz) + F.obliquo : D.x === undefined ? c.giro : Math.atan2(D.x - c.x, D.z - c.z) + F.obliquo * .5; c.giro += gira(dove - c.giro) * Math.min(1, dt * 4.5)
  if (F.sb > 0) F.sb -= dt; else if (calma > 1.1 && (F.sbFra -= dt) < 0) { F.sb = F.sbDura = fra(F.caso, 1.1, 2.1); F.sbFra = fra(F.caso, 2.2, 6) }
  m.sbircia = F.sb > 0 ? campana(F.sbDura - F.sb, F.sbDura, .28) : 0; m.come = F.posa; m.tiene = lim(1.3 - (calma - 1) * .45, 0, 1) * (F.gesto % 3 ? 1 : .0); m.gesto = F.gesto; m.f = p.tf; m.da = D.x === undefined ? p.da : { x: D.x, y: 1.4, z: D.z }; m.lato = null; AZIONI.paura(c, p.t, m)
  const f = F.figlio ?? G; if (f && f.rif.stato === 'riparo' && lontani(p, f) < .95 && f.rif.stato !== 'via') perMano(p, f)
}
/** È finita? Ci si alza piano, si guarda di qua e di là, si cerca chi era con noi; se qualcuno è a terra si va da lui. */
function siCalma(P, p, dt) {
  const { corpo: c, m, gruppo: g } = p, F = p.fuga; c.fretta = .8; F.quieto += dt; const T = c.T; AZIONI.sta(c, p.t, VUOTO); T[B.broncio] = .7; T[B.sorriso] = 0; T[B.stupore] = .4; T[B.spL] += 7; T[B.spR] += 7; T[B.sx] += 6 * (1 - liscio(0, 2, F.quieto)); T[B.ginocchia] = .14 * (1 - liscio(.2, 1.6, F.quieto))
  const K = F.figlio ?? p.compagno, u = F.quieto / F.quanto2; if (K && K.rif.stato !== 'via' && lontani(p, K) < 14 && u > .5) { c.guarda(K.corpo.x, K.corpo.y + 1.4 * K.corpo.k, K.corpo.z, .9); c.giro += gira(Math.atan2(K.corpo.x - c.x, K.corpo.z - c.z) - c.giro) * Math.min(1, dt * 2) } else T[B.ty] += 52 * Math.sin(F.quieto * 1.9 + F.obliquo * 2) * liscio(0, .5, F.quieto)
  if (u < 1 || P.mondo.mobili?.manca(p)) return; lasciaRiparo(p)
  let a = null, l0 = 13; if (F.grave) for (const q of g.gente) if (q.rif.stato === 'giu' && !q.lotta && !g.gente.some((o) => o.amico === q)) { const l = lontani(p, q); if (l < l0) { l0 = l; a = q } } if (a && !F.figlio) { p.reaz = 'aiuta'; p.rif.stato = 'paura'; p.amico = a; m.lato = null; p.tf = 0; p.poi = 99; return }
  p.rif.stato = 'riparo'; p.ritorno = true; p.tf = 0; F.strada = null; F.cercata = false
}
/** Chi filma, chi è bloccato, chi si è buttato giù dov'era. */
function fermo(P, p, dt) {
  const { corpo: c, m, gruppo: g, rif } = p, F = p.fuga; c.vx = c.vz = 0; p.vero = 0
  if (rif.stato === 'riparo') { m.come = p.seme % 3 ? 'copre' : 'ferma'; AZIONI.paura(c, p.t, m); if (g.calma > 24 + p.seme % 11 && !P.mondo.mobili?.manca(p)) { p.ritorno = true; p.tf = 0 } return }
  m.come = p.reaz; const D = pericolo(g, p); m.da = D.x === undefined ? p.da : { x: D.x, y: 1.4, z: D.z }; m.sbircia = 0; m.tiene = 1; AZIONI.paura(c, p.t, m); if (p.reaz === 'filma' && m.da) c.giro += gira(Math.atan2(m.da.x - c.x, m.da.z - c.z) - c.giro) * Math.min(1, dt * 3)
  if (p.reaz === 'filma' ? F && D.x !== undefined && (Math.hypot(D.x - c.x, D.z - c.z) < 15 || F.scosso && F.scossa > 0 && F.caso() < .02) : p.tf > p.poi) { p.reaz = 'fugge'; rif.stato = 'fugge'; p.vf = F?.v ?? 3.1; p.tf = 0; if (F) { F.t = 0; F.modo = F.modo === 'filma' ? 'filma' : F.modo; F.prove = Math.max(1, F.prove); if (!F.strada) richiede(P, p) } } else if (g.calma > 20 + p.seme % 9 && !P.mondo.mobili?.manca(p)) { rif.stato = 'riparo'; p.ritorno = true; p.tf = 0; if (F) { F.strada = null; F.cercata = false } }
}
const NESSUNO = { x: NaN, z: NaN } // nessun pericolo da cui stare lontani: ogni confronto è falso
/** Si torna a camminare verso il proprio posto, per una strada vera. */
function torna(P, p, dt) {
  const { corpo: c, m, gruppo: g } = p, F = p.fuga ?? (p.fuga = {}), Q = P.casaDi(p), lontana = Math.hypot(Q.x - c.x, Q.z - c.z); m.basso = m.copre = m.indietro = m.incia = m.scossa = 0; F.spinta = undefined; p.compagno = null
  if (P.t > (F.guardo ?? 0)) { if (F.guardo && lontana > F.mancava - 2) { F.infila = P.t + 4; if (lontana > 3) F.cercata = false } F.guardo = P.t + 6; F.mancava = lontana } // sei secondi senza avvicinarsi: di lì non si passa, si cerca un'altra strada
  if (!F.cercata && lontana > 3 && g.campo) { F.cercata = true; F.strada = g.campo.strada(c.x, c.z, Q.x, Q.z, NESSUNO, F.guardato ? 6000 : 2600, true); F.guardato = true; F.k = 0 }
  let { x, z } = Q; const V = F.strada; if (V && lontana > 2.4) { while (F.k < V.length - 1 && Math.hypot(V[F.k][0] - c.x, V[F.k][1] - c.z) < .7) F.k++; if (F.k < V.length - 1) [x, z] = V[F.k] }
  // fra due tavoli ci si infila piano, anche quando per sei secondi non si è andati avanti; mai dentro un muro
  const C = g.campo, l = Math.hypot(x - c.x, z - c.z) || 1, a = c.x + (x - c.x) * .4 / l, b = c.z + (z - c.z) * .4 / l, stretto = !!C && lontana > 2.4 && !C.muro(a, b) && (P.t < (F.infila ?? 0) || !!V && (C.chiuso(c.x, c.z) || C.chiuso(x, z) || C.chiuso(a, b)))
  P.versoPunto(p, x, z, stretto ? .85 : p.zoppo ? 1.2 : vecchio(p) ? 1.15 : 1.45 + .35 * ((p.seme * 13 % 10) / 10) + .4 * liscio(5, 14, lontana), dt, lontana < 2.4 || stretto); AZIONI.cammina(c, p.t, m); if (lontana < .3 || p.tf > (p.davanti && p.dist < 70 ? 120 : 60)) { // al suo posto di colpo solo se non lo si vede
    p.fuga = null; p.tiene = null; p.aCasa() }
}
function aiuta(P, p, dt) { P.soccorri(p, dt); if (p.reaz === 'fugge' && p.fuga) { p.fuga.t = 0; p.fuga.strada = null; p.fuga.prove = 1 } }
