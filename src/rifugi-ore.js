// I rifugi seguono le ore: a metà mattina mezzi vuoti, a pranzo pieni, nel pomeriggio si svuotano (le feste invece si riempiono la sera). Nessuno in più: sono le
// persone di sempre, che entrano ed escono dalla porta vera come quando nevica (al-riparo.js) o, se nessuno guarda, ci sono e basta. Si decide per tavolata.
// E i camerieri servono: si fermano da chi è seduto, prendono un boccale dal vassoio, lo posano sul tavolo, ritirano il vuoto, a vassoio finito tornano a riempirlo.
import * as THREE from 'three'
import { AZIONI, B, liscio } from './movimenti.js'
import { appoggia, braccio, caso, cavo, lerp, onda } from './mestieri.js'
import { fase } from './giornata.js'
import { curva, festivo } from './orari.js'

const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = new THREE.Vector3(), VUOTO = {}
/** Quanta gente è a tavola: rifugio normale, festa. A mezzogiorno pieni, la sera chi si ferma a cena, dopo mezzanotte nessuno. */
const ORE = [[0, 0.02, 0.35], [2, 0, 0.05], [6.5, 0, 0.05], [7, 0.12, 0.2], [9, 0.35, 0.55], [10, 0.6, 0.75], [11.4, 0.75, 0.85], [12, 1, 1], [13.8, 1, 1], [14.6, 0.75, 0.9], [15.6, 0.62, 1], [17, 0.42, 1], [18.3, 0.2, 1], [19.4, 0.45, 1], [21, 0.4, 1], [22.3, 0.12, 0.9], [24, 0.02, 0.35]]
export function quanti(h, festa) { const k = curva(ORE, h, festa ? 2 : 1); return festivo() ? Math.pow(k, 0.7) : k }

/** Chi siede vicino è una tavolata sola: arriva insieme e se ne va insieme. */
function tavolate(g) {
  const L = []; for (const p of g.gente) { if (p.d.fa !== 'siede' || p.d.recita || p.d.via || ['dorme', 'scarponi', 'canta'].includes(p.d.fa2)) continue; const c = p.m.centro ?? p.d, vicina = L.find((t) => t.some((q) => Math.hypot((q.m.centro ?? q.d).x - c.x, (q.m.centro ?? q.d).z - c.z) < 1.45)); if (vicina) vicina.push(p); else L.push([p]) }
  return L.map((gente, i) => ({ gente, posto: caso(i * 3.7 + g.nome.length + gente[0].seme * 0.01), dentro: false, muove: 0 }))
}

export class RifugiOre {
  constructor(mondo) { this.mondo = mondo; this.gruppi = new Map(); this.fra = 0; this.spento = false }
  get h() { return this.mondo.cielo?.h ?? 10 }
  passo(N, dt) {
    if (this.spento || (this.fra -= dt) > 0) return; this.fra = 0.4; davvero(N.riparo)
    for (const g of this.gruppi.keys()) if (!N.gruppi.includes(g) || !g.pronto) this.gruppi.delete(g)
    for (const g of N.gruppi) { if (!g.pronto || g.nome === 'paese' || g.nome === 'sentiero' || g.nome === 'banco') continue; let S = this.gruppi.get(g); if (!S) { S = { L: tavolate(g), prima: true, festa: !!g.musica || !!g.scene }; this.gruppi.set(g, S); for (const p of g.gente) if (p.d.fa === 'vassoio' && p.d.via && !p.d.recita) p.d.recita = (p, dt, eng) => serve(this, p, dt, eng) } this.tavoli(N, g, S) }
  }
  tavoli(N, g, S) {
    if (g.calma < 40 || N.riparo.nevica) return; const n = quanti(this.h, S.festa), ora = N.t
    for (const T of S.L) {
      const piccoli = T.gente.some((p) => p.rif.bambino), fuori = T.posto < n + (T.dentro ? -0.03 : 0.03) // chi è seduto non si alza per due minuti di differenza
      if (S.prima && !fuori) { T.dentro = true; for (const p of T.gente) if (p.rif.stato === 'festa') via(N, p) } else if (T.dentro === fuori && ora > T.muove && !(S.muove > ora) && (!piccoli || T.gente.every(nascosta))) { S.muove = ora + 6; T.muove = ora + 40; T.dentro = !fuori; T.coda = T.gente.map((p, i) => ({ p, t: ora + i * (1.4 + caso(p.seme)) })) }
      if (T.coda) { T.coda = T.coda.filter((q) => { if (q.t > ora) return true; return !(T.dentro ? this.entra(N, g, q.p) : this.esce(N, q.p)) }); if (!T.coda.length) T.coda = null }
    
      else if (!S.prima && T.dentro && T.gente.some((p) => p.rif.stato === 'festa')) T.coda = T.gente.map((p, i) => ({ p, t: ora + 4 + i * 2 })) // chi era uscito con la nevicata o per uno spavento torna dentro
    } S.prima = false
  }
  /** Si alza e va alla porta; se nessuno lo vede è già dentro. I bambini in vista non si muovono da soli: aspettano che non si guardi. */
  entra(N, g, p) {
    if (p.rif.stato === 'via') return true; if (p.rif.stato !== 'festa' || p.allarme) return true; if (nascosta(p)) { via(N, p); return true } if (p.rif.bambino || p.cop?.fa || p.saluta > 0) return false
    const porta = N.riparo.vicina(p); if (!porta) return false; p.porta = porta; p.lasciate = false; p.corpo.siede = 0; p.saluta = 0; p.tf = 0; p.passa = 0; p.cop.vuole = null; p.cop.volta = N.riparo.volta; p.rif.stato = 'entra'; return true
  }
  esce(N, p) { if (p.rif.stato !== 'via') return true; if (!p.cop) { p.aCasa(); return true } p.dentro = true; p.dentroPaura = false; p.cop.volta = N.riparo.volta; p.cop.vuole = 'esce'; p.cop.fra = 0; if (nascosta(p)) { p.dentro = false; p.cop.vuole = null; p.aCasa() } return true }
}
const nascosta = (p) => !p.davanti || p.liv >= 3 || p.dist > 70
function via(N, p) { N.riparo.sparisce(p); p.liv = p.prima = 4; p.mix = 1; if (p.cop) { p.cop.vuole = null; p.cop.fra = 1e9; p.cop.volta = N.riparo.volta } }
/** Chi passa la porta va subito al livello «assente»: finché sfumava, persone.js lo prendeva per uno che scappa e lo rimandava fuori. (Aggancio da portare in al-riparo.js.) */
function davvero(R) { if (R.davvero || !R.sparisce) return; R.davvero = true; const era = R.sparisce; R.sparisce = function (p) { era.call(this, p); p.liv = p.prima = 4; p.mix = 1 } }

// ───────── Il cameriere
const PEZZI = 5
/** Il giro di sempre, ma si ferma da chi è a tavola. A pranzo va svelto. */
function serve(R, p, dt, eng) {
  const c = p.corpo, d = p.d, m = p.m, g = p.gruppo, S = (m.serve ??= { resta: PEZZI, fra: 2, chi: null, f: 0, posati: [], v: d.v ?? 0.85 }), o = fase(R.h), corre = o === 'pranzo' ? 1.55 : o === 'sera' ? 1.2 : 1; d.v = S.v * corre
  S.fra -= dt; const vuoto = S.resta <= 0
  if (!S.chi && S.fra <= 0 && !vuoto && p.lancio > 0.5) { S.fra = 0.3; let b = 2.4; for (const q of g.gente) { if (q.d.fa !== 'siede' || q.d.recita || q.rif.stato !== 'festa' || q.rif.bambino || q.allarme || (q.m.servito ?? -1e9) > eng.t - 80 || Math.hypot(q.corpo.x - c.x, q.corpo.z - c.z) > 3) continue; const a = accanto(p, q); if (a && a.l < b) { b = a.l; S.chi = q; S.a2 = a } } if (S.chi) { S.fase = 'va'; S.f = S.tv = 0; S.qui = null; S.tr = undefined; S.da = [c.x, c.z]; S.h = null; S.chi.d.recita = (q, dt) => ringrazia(q, dt, p, S) } }
  if (S.chi && S.fase !== 'posa') { // due passi fuori dal giro fino alla testata del tavolo, e poi indietro
    const va = S.fase === 'va', [x, z] = va ? S.a2.posto : S.da, dx = x - c.x, dz = z - c.z, l = Math.hypot(dx, dz), q = S.chi; S.tv += dt; const male = q.rif.stato !== 'festa' || q.allarme || S.tv > 5
    if (l < 0.03 || male) { S.v2 = 0; c.vx = c.vz = 0; if (va && !male) { S.fase = 'posa'; S.f = S.giu = 0 } else if (va) { S.fase = 'torna'; S.tv = 0 } else { if (q.d.recita) delete q.d.recita; S.chi = null; S.fra = o === 'pranzo' ? 1.5 : 5; p.lancio = 0 } } else {
      S.v2 = Math.min(1.15, (S.v2 ?? 0) + 2.6 * dt, 0.18 + l * 2.2); c.vx = dx / l * S.v2; c.vz = dz / l * S.v2; const k = Math.min(l, S.v2 * dt); c.x += dx / l * k; c.z += dz / l * k; c.y = c.suolo(c.x, c.z); if (l > 0.25) c.giro += gira(Math.atan2(dx, dz) - c.giro) * Math.min(1, dt * 6); else if (va) c.giro += gira(S.a2.giro - c.giro) * Math.min(1, dt * 5)
    }
    AZIONI.vassoio(c, p.t, m); return
  }
  if (S.chi) {
    const q = S.chi, k = q.corpo; if (!S.f) { S.n = (S.n ?? 0) + 1; S.ritmo = 0.86 + 0.26 * caso(S.n * 2.3 + p.seme); S.modo = Math.floor(3 * caso(S.n * 4.1 + p.seme)) } S.f += dt * S.ritmo; const f = S.f, md = S.modo; c.vx = c.vz = 0; p.lancio = 0; const W = S.a2.passa, amico = W && W.chi !== q ? W.chi : null; if (W && S.giu >= 1) { if (S.tr === undefined) { S.tr = 0; if (amico && !amico.d.recita && amico.rif.stato === 'festa' && !amico.allarme) { let era = -1, ferma = 0; const mia = amico.d.recita = S.mia = (n, dt) => { ferma = S.tr === era ? ferma + dt : 0; era = S.tr; if (ferma > 0.5) { if (n.d.recita === mia) delete n.d.recita; return } /* il cameriere se n'è andato a metà */ const c = n.corpo; c.vx = c.vz = 0; AZIONI.siede(c, n.t, n.m); trascina(n, S, 0); c.guarda(q.corpo.x, q.corpo.y + 1.3, q.corpo.z, 0.8 * onda(1.3, 1.7, 3.0, 3.6, S.tr)) } } } S.tr += dt } if (q.rif.stato !== 'festa' || q.allarme || f > 4.4 && !(W && S.tr < (S.mia ? 4.1 : 2.8))) { if (S.mia && amico?.d.recita === S.mia) delete amico.d.recita; S.mia = null; S.tr = undefined; delete q.d.recita; q.m.servito = eng.t; S.fase = 'torna'; S.tv = 0; return }
    const { x, z } = S.a2, y = k.y + (q.m.tavolo ?? 0.783); c.giro += gira(S.a2.giro - c.giro) * Math.min(1, dt * 5) // il posto del boccale: sul tavolo, dalla parte del cameriere
    AZIONI.vassoio(c, p.t, m); const T = c.T, prende = onda(0.5, 1.0, 1.25, 1.7, f), porta = onda(1.5, 2.2, 2.9, 3.5, f); T[B.sx] += (15 + 11 * S.a2.teso) * porta; T[B.brx] += 8 * porta; T[B.by] -= 0.05 * porta; T[B.sorriso] = 0.5 + 0.2 * md; if (md === 0) T[B.tx] += 11 * onda(3.3, 3.5, 3.7, 4.1, f); else if (md === 1) { T[B.bocca] = 0.4 * onda(0.2, 0.4, 1.3, 1.6, f) * Math.abs(Math.sin(f * 8)); T[B.tz] += 8 * onda(2.7, 3.2, 3.9, 4.3, f) } else { T[B.sx] += 9 * onda(3.0, 3.4, 3.7, 4.3, f); T[B.tx] += 8 * onda(3.0, 3.4, 3.7, 4.3, f) } /* un cenno, due parole, mezzo inchino */ c.guarda(k.x, k.y + 1.25, k.z, 0.7 * (1 - porta))
    braccio(c, 1, prende, [0.10, 1.36, 0.34], [0.8, 0.1, 0.5], [0.3, 0, -0.9], 0.7, [1, -0.5, 0]); const e = c.locale({ x: 0, y: 0, z: 0 }, x, y + 0.07, z), l = Math.hypot(e.x, e.z) || 1, r = Math.min(1, 0.86 / l); braccio(c, 1, porta, [e.x * r - 0.05, Math.max(0.62, e.y), e.z * r - 0.07], [0.35, 0, 0.95], [0.9, 0, -0.2], 0.72, [1, -0.7, -0.1], 1)
    if (f > 1.1 && !S.h) { S.h = eng.cose.prendi('boccale') ?? VUOTO; S.resta--; const v = S.posati.find((n) => n.q === q); if (v) { eng.cose.lascia(v.h); S.posati.splice(S.posati.indexOf(v), 1) } }
    if (S.h && S.h !== VUOTO) { if (S.giu < 1 && c.posa.x !== undefined) { cavo(p, 1, eng, V); if (f > 2 && (S.giu || Math.hypot(V.x - x, V.z - z) < 0.12 || f > 2.9)) S.giu = Math.min(1, S.giu + dt / 0.22) /* il boccale si lascia quando la mano c'è, non a un'ora fissa */; const a = liscio(0, 1, S.giu), yy = V.y; appoggia(eng, g, S.h, lerp(V.x, x, a), lerp(yy, y + 0.064, a), lerp(V.z, z, a), k.giro) } else if (S.tr !== undefined && S.tr < (S.mia ? 3.0 : 1.9)) { const W = S.a2.passa, w = W.a, v = W.via, t = S.tr, k = S.mia ? liscio(0.6, 1.55, t) : 0, j = S.mia ? liscio(2.1, 2.9, t) : liscio(0.65, 1.75, t), X = lerp(x, v[0], k), Z = lerp(z, v[1], k); S.qui = [lerp(X, w[0], j), y + 0.064, lerp(Z, w[1], j)]; S.tiene = k > 0.02 && k < 0.98 ? W.chi : j > 0.02 && j < 0.98 ? S.chi : null; appoggia(eng, g, S.h, ...S.qui, q.corpo.giro) } else if (!S.posati.some((n) => n.h === S.h)) { const w = S.a2.passa?.a, [X, Z] = w && S.tr !== undefined ? w : [x, z]; if (w && S.tr === undefined) return; appoggia(eng, g, S.h, X, y + 0.064, Z, S.tr !== undefined ? k.giro : k.giro + 0.6); S.posati.push({ q, h: S.h }); if (S.posati.length > 6) eng.cose.lascia(S.posati.shift().h) } }
    return
  }
  eng.cammina(p, dt); AZIONI.vassoio(c, p.t, m); if (corre > 1.3) c.T[B.sx] += 5
  // vassoio finito: si finisce il giro col vassoio vuoto e dal banco si riparte col pieno
  const q = p.cose.find((q) => q.lato === 'L' && /^vassoio/.test(q.tipo)), vuole = vuoto ? 'vassoiovuoto' : 'vassoio'; if (q && q.tipo !== vuole) { const h = eng.cose.prendi(vuole); if (h) { eng.cose.lascia(q.h); q.h = h; q.tipo = vuole } }
  if (vuoto) { const L = d.via.lunga, a = ((p.s % L) + L) % L; if (S.a !== undefined && a < S.a - L * 0.5) { p.fermo = 3; S.resta = PEZZI } S.a = a } else S.a = undefined
}
/** Dove si mette per servire q: alla testata del tavolo dalla sua parte. Da dietro no, le panche hanno lo schienale. Chi sta in mezzo non ci si arriva: il boccale resta a portata di chi gli siede accanto o di fronte, che lo spinge fin dove lui lo prende; se non c'è nessuno se lo tira lui. Niente se la strada è occupata. */
function accanto(p, q) {
  const c = p.corpo, k = q.corpo, g = p.gruppo, P = q.m.panca, C = q.m.centro; if (!P || !C) return null; const o = g.ostacoli?.find((o) => Math.hypot(o.x - C.x, o.z - C.z) < 0.05); if (!o) return null
  const G = o.giro ?? 0, cs = Math.cos(G), sn = Math.sin(G), mezzo = Math.abs(P.u) < 0.28, su = (u, v) => [o.x + u * cs + v * sn, o.z - u * sn + v * cs]
  if (!mezzo) return testata(p, q, o, su, Math.sign(P.u), Math.min(0.80, Math.abs(P.u) + 0.30), P.v * 0.24, null)
  let b = null; for (const e of P.u ? [Math.sign(P.u), -Math.sign(P.u)] : [1, -1]) { const amico = g.gente.find((n) => n !== q && n.d.fa === 'siede' && n.rif.stato === 'festa' && !n.rif.bambino && !n.allarme && !n.d.recita && n.d.fa2 !== 'dorme' && n.m.centro && Math.hypot(n.m.centro.x - C.x, n.m.centro.z - C.z) < 0.05 && n.m.panca && n.m.panca.u * e >= 0.28) ?? null, fronte = amico && amico.m.panca.v !== P.v, a = testata(p, q, o, su, e, amico ? Math.min(0.80, Math.abs(amico.m.panca.u) + 0.28) : 0.56, P.v * (fronte ? -0.10 : 0.24), { chi: amico ?? q, via: su(P.u + e * (fronte ? 0.34 : 0.42), P.v * (fronte ? -0.02 : 0.20)), a: su(P.u + e * 0.25, P.v * 0.24) }); if (a && (!b || a.l < b.l)) b = a } return b
}
function testata(p, q, o, su, e, dove, v, passa) {
  const c = p.corpo, g = p.gruppo, P = q.m.panca, [x, z] = su(e * dove, v), [px, pz] = su(e * (o.w / 2 + (dove < 0.6 ? 0.17 : 0.21)), v + e * 0.12), l = Math.hypot(px - c.x, pz - c.z)
  for (let i = 1; i <= 12; i++) { const a = lerp(c.x, px, i / 12), b = lerp(c.z, pz, i / 12); for (const o of g.ostacoli) { const dx = a - o.x, dz = b - o.z, G = o.giro ?? 0, u = dx * Math.cos(G) - dz * Math.sin(G), v = dx * Math.sin(G) + dz * Math.cos(G); if (Math.abs(u) < o.w / 2 + 0.12 && Math.abs(v) < o.d / 2 + 0.12) return null } }
  if (g.gente.some((n) => n !== p && n.rif.stato === 'festa' && Math.hypot(n.corpo.x - px, n.corpo.z - pz) < 0.55)) return null
  return { l, posto: [px, pz], x, z, giro: Math.atan2(x - px, z - pz), passa, teso: dove < 0.6 ? 1 : 0 }
}
/** Il boccale scivola sul tavolo sotto la mano di chi lo passa, o di chi se lo tira vicino. */
function trascina(n, S, dopo) {
  if (S.tr === undefined || !S.qui) return; const c = n.corpo, t = S.tr - dopo, w = onda(0.05, 0.55, S.mia ? 1.75 : 1.85, S.mia ? 2.25 : 2.4, t), e = c.locale({ x: 0, y: 0, z: 0 }, S.qui[0], S.qui[1] + 0.02, S.qui[2]), piena = (i) => n.cose?.some((q) => q.lato === (i ? 'R' : 'L')); if (t < 0.05 || n.m.spinge === undefined) { const i = e.x > 0 ? 0 : 1; n.m.spinge = piena(i) && !piena(1 - i) ? 1 - i : i } const i = n.m.spinge, s = i ? -1 : 1 // la mano si sceglie una volta: il boccale passa davanti al busto e non si cambia a metà
  c.T[B.sz] -= 7 * Math.max(-1, Math.min(1, e.x / 0.4)) * w; c.T[B.sx] += (5 + 60 * Math.max(0, Math.min(0.3, e.z - 0.52))) * w; braccio(c, i, w, [e.x + s * 0.05, Math.max(0.6, e.y), e.z - 0.08], [-s * 0.35, 0, 0.95], [-s * 0.9, 0, -0.2], 0.68, [s > 0 ? 1 : 1, -0.7, -0.1], 1); if (w > 0.3 && t < 1.7) c.guarda(S.qui[0], S.qui[1], S.qui[2], 0.8 * w)
}
/** Chi è servito: alza gli occhi, sorride, un cenno; poi torna a quello che faceva. */
function ringrazia(q, dt, p, S) { const c = q.corpo, m = q.m; c.vx = c.vz = 0; AZIONI.siede(c, q.t, m); const f = S.f, k = onda(0.6, 1.2, 4.0, 4.9, f), o = p.corpo; if (Math.abs(gira(Math.atan2(o.x - c.x, o.z - c.z) - c.giro)) < 1.9) c.guarda(o.x, o.y + 1.5, o.z, 0.85 * k); c.T[B.sorriso] = lerp(c.T[B.sorriso], 1, k); const md = Math.floor(3 * caso((S.n ?? 0) * 6.7 + q.seme)); if (md !== 1) c.T[B.tx] += 12 * onda(3.0, 3.25, 3.4, 3.8, f); else { const v = onda(2.6, 3.0, 3.6, 4.2, f); braccio(c, 0, v, [0.20, (m.tavolo ?? 0.783) + 0.24, 0.34], [-0.1, 0.5, 0.85], [0, 0.7, -0.7], 0.12, [1, -0.8, -0.1], 1); c.T[B.tz] += 6 * v } if (md === 2) { c.T[B.sx] -= 5 * k; c.T[B.sorriso] = 1; c.T[B.arco ?? B.stupore] = 0.5 * onda(0.8, 1.2, 2, 2.6, f) } c.T[B.bocca] = 0.35 * onda(2.9, 3.1, 3.4, 3.7, f); if (S.a2.passa) trascina(q, S, S.mia ? 1.3 : 0) }
