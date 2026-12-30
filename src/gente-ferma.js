// La gente «ferma» con il corpo vero di persone.js: chi guida e chi siede accanto nelle auto in marcia, chi lavora su motoslitte e gatti.
//   seduto(M, posto, o)            la posa di chi sta in auto, nelle coordinate dell'auto (furto-auto.js: misure)
//   suMezzo(P, di, o)              chi sta su 'slitta' o 'gatto', nelle coordinate del telaio
//   new Conducenti(mondo).passo(traffico, macchine, x, z, ora)
// I conducenti sono una rosa fissa: sempre le stesse persone, prestate alle auto più vicine e riprese quando si allontanano. Così la memoria non cresce col traffico.
// L'auto ricorda chi ha avuto a bordo (posa.equipaggio): se la si ruba, guida-auto.js ci trova la stessa persona.
import * as THREE from 'three'
import { ADESSO } from './edifici-livelli.js'
import { misure, risolvi, busto, addosso, corona } from './furto-auto.js'
import { nelGruppo, stretto, vesti } from './guida-auto.js'
import { aBordo } from './occupanti-auto.js'
import { cose } from './abitacolo.js'
import { comodo, guanti, sulVolante, sullaManopola } from './mani-comandi.js'
import { Cinture, misuraCintura } from './cinture.js'
import { POSTI } from './guida-posa.js'
import { VOLANTE } from './cabina-gatto.js'
import { MESTIERI } from './abiti-lavoro.js'

const R = Math.PI / 180, lim = (v, a, b) => Math.min(b, Math.max(a, v)), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), caso = (n, k) => { const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), A = V3(), B = V3(), MANI = 84 * R, NIENTE = { y: 0, z: 0, lean: 0 }, GIRO = 0.75

// ───────── Le pose
/** posto: 's' chi guida, 'd' chi siede accanto. o: { gira, lean, fianco, guarda, respiro }. */
export function seduto(M, posto, { gira = 0, lean = 0, fianco = 0, guarda = null, mani = 0, come = null } = {}) {
  const S = M.siede, c = come ?? NIENTE, l = posto === 'd' ? -1 : 1, guida = posto === 's', o = S.o * l, k = stretto(M), W = M.volante, piedi = W.z + 0.12, b = { p: [o - l * (guida ? 0.045 : 0.015) * k, S.y + c.y, S.z + c.z], psi: 0, lean: lean - 6 + c.lean, fianco }
  b.B = busto(b); b.piedi = guida ? [{ p: [o + 0.11, M.piano, piedi], psi: 4, giu: 1, u: 0 }, { p: [o - 0.11, M.piano, piedi], psi: -4, giu: 1, u: 0 }] : [{ p: [o + 0.13, M.piano, piedi - 0.05], psi: 6, giu: 1, u: 0 }, { p: [o - 0.12, M.piano, piedi - 0.12], psi: -6, giu: 1, u: 0 }]
  b.mani = [0, 1].map((i) => { const w = i ? -1 : 1; return guida ? { p: corona(W, w * MANI, gira), k: 0, dove: 'volante' } : { p: addosso(b, b.B, w * (0.13 - 0.07 * mani), 0.07 + 0.05 * mani, 0.33 - 0.10 * mani), k: 0, dove: '' } }); risolvi(b); if (guida) for (const m of b.mani) m.k = 1 /* a portare le mani alla corona ci pensa il sedile (comodo): se si sporgeva il bacino la testa finiva nel tetto */; if (guarda) b.guarda = guarda; b.stretto = k; return b
}
/** Mani in grembo di chi non guida: palmi giù sulle cosce, dita morbide. */
export function inGrembo(P, b, intreccio) {
  const k = P.scala; for (const i of [0, 1]) { const l = i ? 'R' : 'L', w = i ? -1 : 1, m = P.M[l], g = m.stinco * 3, a = m.coscia * 3, u = 0.60, x = P.P[a] + (P.P[g] - P.P[a]) * u, y = P.P[a + 1] + (P.P[g + 1] - P.P[a + 1]) * u, z = P.P[a + 2] + (P.P[g + 2] - P.P[a + 2]) * u; P.mano(l, x + (w * 0.02 - x) * intreccio, y + (0.118 + (i ? 0.03 : 0) * intreccio) / k, z - 0.075 - 0.10 * intreccio, w * (0.7 - 0.6 * (b.stretto ?? 0)), -0.7, -0.6); P.palmo(l, -w * (0.28 + 0.6 * intreccio), -0.10, 0.95 - 0.5 * intreccio, 0, -1, -0.12); P.dita(l, 0.24 + 0.12 * intreccio, 0.2) }
  P.avanti()
}
/** Chi sta su un mezzo della neve. P è nelle coordinate del telaio (z verso il muso). gira: quanto è girato manubrio o volante, in radianti. Torna quanto le mani mancano la presa, in metri. */
export function suMezzo(P, di, { gira = 0, lean = 0, fianco = 0, guarda = null, viso = {}, sciolta = 0, volte = 0 } = {}) {
  const Q = POSTI[di], gatto = di === 'gatto', p = [0, Q.y + Q.sede.y, Q.z - Q.sede.z], psi = gatto ? 0 : GIRO * gira / R, b = { p, psi, lean: Q.busto + lean + (gatto ? 0 : 14 * Math.abs(gira)), fianco, guarda, mani: [], piedi: [1, -1].map((w) => (gatto ? { p: [w * 0.13, Q.y, p[2] + 0.50], psi: w * 7, giu: 1, u: 0 } : { p: [w * 0.245, Q.y, Q.z - 0.05], psi: w * 8, giu: 1, u: 0 })) }; b.B = busto(b); b.mani = [1, -1].map((w) => ({ p: addosso(b, b.B, w * 0.2, 0.25, 0.3), k: 0, dove: '' }))
  vesti(P, b, null, { viso }); const k = P.scala, C = Math.cos(psi * R), S = Math.sin(psi * R), porta = (v) => { const x = v[0] - P.x, z = v[2] - P.z; return [(x * C - z * S) / k, v[1] / k, (x * S + z * C) / k] }, manca = [0, 0]
  for (const i of [0, 1]) {
    const l = i ? 'R' : 'L', w = i ? -1 : 1
    if (gatto) { if (i && sciolta > 0.5) { P.mano(l, -0.40 / k, (Q.y + 0.70) / k, (p[2] + 0.30 - P.z) / k, -0.9, -0.6, -0.4); P.palmo(l, 0.15, -0.25, 1, 0.1, -1, 0); P.dita(l, 0.45, 0.3); continue } manca[i] = sulVolante(P, l, { o: 0, ...VOLANTE }, w * 80 * R + gira, porta, [w * 0.55, -1, -0.2]) }
    else { const giu = (v) => { const x = v[0] * w, z = v[2] - Q.perno[2], c = Math.cos(gira), s = Math.sin(gira); return [x * c + z * s, v[1], Q.perno[2] - x * s + z * c] }; manca[i] = sullaManopola(P, l, giu(Q.dentro), giu(Q.fuori), porta) }
  }
  const m = Math.max(...manca); if (m > 0.012 && volte < 3) return suMezzo(P, di, { gira, lean: lean + Math.min(12, m * 130), fianco, guarda, viso, sciolta, volte: volte + 1 }) // non ci arriva: si piega in avanti
  P.avanti(); return manca
}

// ───────── Dove guardano
/** Lo sguardo di chi guida: la strada, ogni tanto uno specchio, e chi passa vicino. q: lo stato di quella persona; tu: tu nelle coordinate dell'auto o null. */
export function sguardo(q, dt, { M, posto, sterzo = 0, v = 0, tu = null }) {
  const guida = posto === 's', o = M.siede.o * (guida ? 1 : -1), y = M.siede.y + 0.70, W = M.volante; q.ts = (q.ts ?? 0) - dt
  if (q.ts <= 0) {
    const r = Math.random(), lt = tu ? Math.hypot(tu[0], tu[2]) : 99, dietro = tu ? tu[2] < M.z0 - 0.4 : true, era = q.che
    if (era !== 'strada' && guida) { q.che = 'strada'; q.ts = 1.6 + 3.5 * Math.random() } // dopo ogni occhiata si torna alla strada
    else if (lt < 9 && !dietro && r < (v < 2 ? 0.85 : 0.35)) { q.che = 'tu'; q.ts = v < 2 ? 1.4 + 1.6 * Math.random() : 0.7 }
    else if (guida) { q.che = r < 0.55 ? 'strada' : r < 0.80 ? 'specchio' : 'fianco'; q.ts = q.che === 'strada' ? 2 + 3 * Math.random() : 0.65 + 0.4 * Math.random() }
    else { q.che = r < 0.40 ? 'strada' : r < 0.75 ? 'finestra' : 'altro'; q.ts = 1.8 + 3 * Math.random() }
  }
  if (q.che === 'tu' && !tu) q.che = 'strada'
  const l = guida ? 1 : -1, t = q.che === 'tu' ? tu : q.che === 'specchio' ? [0, M.tetto - 0.10, W.z + 0.22] : q.che === 'fianco' ? [M.X + 0.12, M.cintura + 0.10, W.z + 0.30] : q.che === 'finestra' ? [l * (M.X + 3), y - 0.2, W.z + 1.6] : q.che === 'altro' ? [M.siede.o, y - 0.05, M.siede.z + 0.12] : [o + sterzo * 9, y - 0.25, W.z + 9], n = V3(t[0] - o, t[1] - y, t[2] - M.siede.z).normalize()
  const s = q.vede ??= n.clone(); s.lerp(n, 1 - Math.exp(-dt * (guida ? 9 : 5))).normalize(); q.batte = (q.batte ?? Math.random() * 4) - dt; if (q.batte < -0.13) q.batte = 2.2 + 3.4 * Math.random()
  return { guarda: [o + s.x * 4, y + s.y * 4, M.siede.z + s.z * 4], occhi: q.batte < 0 ? Math.sin(Math.PI * Math.min(1, -q.batte / 0.13)) : 0 }
}

// ───────── La rosa dei conducenti
export const ROSA = [['sciatore', 57], ['sciatrice', 83], ['montanaro', 29], ['piumino', 31], ['nonno', 16], ['piumino', 63], ['sciatore', 83], ['nonna', 65], ['montanaro', 71], ['sciatrice', 45], ['carabiniere', 38], ['carabiniere', 2]] // tutti di statura che sta sotto un tetto
/** Quante persone, e fin dove: qualche metro prima che i vetri si facciano trasparenti (QUANTO di auto.js), così nessuno compare. */
const QUANTI = { leggera: [4, 26], media: [6, 26], alta: [8, 26], ultra: [12, 30] }
/** Dove sta la faccia interna del montante all'altezza della spalla: le carrozzerie si stringono verso il tetto, la portiera (M.X) è molto più in fuori. Misurate sui modelli. */
const MONTANTE = { compatta: 0.44, 'due-volumi': 0.585, berlina: 0.455, familiare: 0.455, suv: 0.52, furgoncino: 0.635, pickup: 0.52, fuoristrada: 0.50 }
/** Fin dove il corpo intero, quello leggero e quello molto leggero: dietro i vetri si vedono pochi centimetri di persona. Il corpo intero solo a chi sta nell'auto più vicina. */
const ALTRE = [0, 6, 11], PRIMA = [3.2, 7, 11]
const RESTA = 5, SVEGLIA = 90, ANCORA = 160, CINTURE = 9
export class Conducenti {
  constructor(mondo) { this.M = mondo; this.t = 0; this.prese = new Map(); this.misure = new Map(); this.conti = { auto: 0, persone: 0, senza: 0 } }
  mis(m) { let q = this.misure.get(m); if (!q) this.misure.set(m, (q = misure(m, m.dentro))); return q }
  crea(x, z) {
    const n = (QUANTI[ADESSO.nome] ?? QUANTI.media)[0], palco = this.palco = new THREE.Group(), carab = ROSA.slice(-2); palco.name = 'conducenti'; this.M.scena.add(palco); this.ancora(x, z)
    const chi = [...ROSA.slice(0, -2).slice(0, n - (n > 6 ? 2 : 0)), ...(n > 6 ? carab : [])]
    this.gruppo = this.P.gruppo({ G: palco, nome: 'conducenti', seme: 77, suolo: () => 0, scene: { nasce: (g) => this.nasce(g), muore: () => this.scioglie() }, gente: chi.map(([tipo, seme]) => ({ tipo: tipo === 'carabiniere' ? 'sciatore' : tipo, seme, mestiere: MESTIERI[tipo], servizio: tipo === 'carabiniere', pedule: true, x: 0, z: 0, y: 0, fa: 'sta', sul: true, energia: 0.4, recita: (p, dt) => this.recita(p, dt), assente: () => true })) })
    this.gruppo.fasce = ALTRE
    this.gruppo.senzaOmbra = true // dentro l'auto l'ombra la fa già la carrozzeria
  }
  get P() { return this.M.persone }
  ancora(x, z) { this.palco.position.set(x, this.M.altezza?.(x, z) ?? 0, z); this.palco.updateMatrixWorld(true) }
  nasce(g) {
    this.cinture ??= new Cinture(this.M.scena); for (const p of g.gente) { p.corpo.posa.guanti = guanti(p.spec); p.donna = p.spec.donna; p.vecchio = /^nonn/.test(p.d.tipo); p.st = {}; p.rif.aBordo = p.rif.alVolante = true; p.nastro = {}; p.corpo.quadro = (h, riga) => { if (riga >= 0) p.corpo.posa.scrivi(riga) }; this.via(p) }
  }
  scioglie() { for (const c of [...this.prese.keys()]) this.lascia(c); this.cinture?.apri(); this.cinture?.chiudi() }
  via(p) { p.st = {}; p.rif.stato = 'via'; p.liv = p.prima = 4; p.mix = 1; p.nuovo = false; p.allarme = null; p.auto = null }
  /** Finché la scheda non ha pronta la carrozzeria l'auto non si vede: senza questo, arrivando di colpo in paese, c'era gente seduta per strada senza macchina.
   *  Si guarda a ogni fotogramma, una volta per modello e per livello: un cambio di luci o di ombre può rimandare in cottura una carrozzeria che si vedeva già. */
  carrozzeria(macchine, c, x, z) { const p = c.posa, o = macchine.maglie?.[p.k]?.[macchine.livello(Math.hypot(p.x - x, p.z - z))], V = this.viste ??= new Map(); if (!o) return false; if (!V.has(o)) V.set(o, macchine.carrozza(o)); return V.get(o) }
  /** Chi c'è a bordo secondo il traffico: lo stesso conto di quando la si ruba. */
  bordo(c, m) { const p = c.posa; return p.bordo ??= aBordo({ seme: c.seme, chi: p.chi, cose: p.cose ??= cose(p.s * 977 + p.k, m.dentro, { ferma: false, accanto: p.chi[1] > 0 }), s: p.s, dietro: false }) }
  /** La persona della rosa più adatta: libera, dello stesso sesso e della stessa età; se l'auto ha già avuto qualcuno, quello. */
  scegli(q, c, era) {
    const L = this.gruppo.gente.filter((p) => !p.auto && !!p.d.servizio === !!(c.servizio === 'pattuglia' || c.posa.banda)); if (era) { const p = L.find((p) => p.d.tipo === era.tipo && p.seme === era.seme); if (p) return p }
    const donna = /sciatrice|anni80|nonna/.test(q.tipo) || q.tipo === 'piumino' && caso(q.seme, 3) < 0.5, vecchio = /^nonn/.test(q.tipo), voto = (p) => (p.d.servizio ? 0 : (!!p.donna === donna ? 0 : 4) + (p.vecchio === vecchio ? 0 : 2)) + caso(q.seme, p.seme) + 1.5 * Math.max(0, 1 - (this.t - (p.lasciata ?? -99)) / 60); return L.sort((a, b) => voto(a) - voto(b))[0]
  }
  prendi(c, m) {
    const b = this.bordo(c, m), L = [['s', b.guida], ['d', b.altri.find((a) => a.posto === 'd')]], S = { c, m, M: this.mis(m), p: {} }; const E = c.posa.equipaggio ??= {}
    for (const [posto, q] of L) { if (!q) continue; const p = this.scegli(q, c, E[posto]); if (!p) { this.conti.senza++; continue } if (posto === 'd' && !S.p.s) break; S.p[posto] = p; p.auto = c; p.posto = posto; p.S = S; p.st = {}; p.rif.stato = 'festa'; p.corpo.nuovo = true; p.nuovo = true; E[posto] = { tipo: p.d.tipo, seme: p.seme, mestiere: p.d.mestiere } }
    if (S.p.s) { c.posa.chiVero = S.p; this.prese.set(c, S) }
  }
  lascia(c) { const S = this.prese.get(c); if (!S) return; for (const p of Object.values(S.p)) { p.lasciata = this.t; if (p.auto === c) this.via(p) } c.posa.chiVero = null; this.prese.delete(c) }
  passo(traffico, macchine, x, z, ora) {
    this.t = ora; if (!this.P?.gruppo || !macchine.modelli) return; const [, fin] = QUANTI[ADESSO.nome] ?? QUANTI.media, L = []; let vicina = 1e9; this.viste?.clear()
    for (const c of traffico.auto) { const m = macchine.modelli[c.posa.k]; if (c.nascosta || !m?.volante || !m.dentro || !c.posa.chi || !this.carrozzeria(macchine, c, x, z)) { if (this.prese.has(c)) this.lascia(c); continue } const d = Math.hypot(c.posa.x - x, c.posa.z - z); vicina = Math.min(vicina, d); if (d < fin + (this.prese.has(c) ? RESTA : 0)) L.push([d, c, m]) }
    if (!this.gruppo) { if (vicina < SVEGLIA) this.crea(x, z); return }
    if (vicina < SVEGLIA && Math.hypot(this.palco.position.x - x, this.palco.position.z - z) > (this.prese.size ? ANCORA : 40)) this.ancora(x, z)
    if (!this.gruppo.pronto) return
    for (const c of [...this.prese.keys()]) if (!L.some((q) => q[1] === c)) this.lascia(c)
    L.sort((a, b) => a[0] - b[0]); // un'auto accanto a chi gioca non resta vuota perché la rosa è finita: la gente la cede la più lontana
    if (L.length && L[0][0] < 12 && !this.prese.has(L[0][1]) && this.gruppo.gente.filter((p) => !p.auto && !p.d.servizio).length < 2) { const q = [...L].reverse().find((q) => this.prese.has(q[1]) && !Object.values(this.prese.get(q[1]).p).some((p) => p.d.servizio)); if (q && q[0] > L[0][0] + 5) this.lascia(q[1]) }
    for (const [d, c, m] of L) if (!this.prese.has(c)) { if (d > 12 && this.presto > this.t) continue; this.prendi(c, m); this.presto = this.t + 0.05 } // una alla volta: i corpi si cuciono in fila
    this.conti.auto = this.prese.size; this.conti.persone = 0; this.eroe = this.eroe ?? [0, 0]; this.eroe[0] = x; this.eroe[1] = z
    for (const S of this.prese.values()) for (const p of Object.values(S.p)) { this.conti.persone++; p.fasce = S.c === L[0]?.[1] ? PRIMA : ALTRE; p.allarme = null; p.rientra = 0; if (p.rif.stato !== 'festa') { p.rif.stato = 'festa'; p.fis = null; p.corpo.cade = p.corpo.leva = null } const c = p.corpo, e = S.c.posa.m.elements, G = this.palco.position, o = S.M.siede.o * (p.posto === 's' ? 1 : -1), s = S.M.siede.z; c.x = e[12] + e[0] * o + e[8] * s - G.x; c.z = e[14] + e[2] * o + e[10] * s - G.z; c.y = e[13] - G.y; c.vx = c.vz = 0 }
    this.cinture.apri()
  }
  /** La posa, a ogni fotogramma: chiamata da persone.js, dopo che il traffico ha mosso l'auto. */
  recita(p, dt) {
    const S = p.S, c = S?.c; if (!c || p.auto !== c) return; const P = p.corpo.posa, q = p.st, posa = c.posa, M = S.M, guida = p.posto === 's', nel = M2.copy(this.palco.matrixWorld).invert().multiply(posa.m)
    q.t = (q.t ?? 0) + dt; q.poi = (q.poi ?? 0) - dt
    if (q.poi <= 0 || !q.b) { // la posa intera; oltre i quattro metri basta trenta volte al secondo, oltre i sette quindici, oltre gli undici otto, ma il corpo segue l'auto a ogni fotogramma
      const h = Math.max(dt, q.h ?? 0); q.h = 0; q.poi = !p.davanti ? 0.2 : p.dist > 11 ? 0.12 : p.dist > 7 ? 0.066 : p.dist > 4 ? 0.033 : 0; const sterzo = posa.moto[1] ?? 0, v = c.v ?? 0, frena = Math.max(0, posa.moto[3] % 2), k = 1 - Math.exp(-h * 5); q.sterzo = (q.sterzo ?? sterzo) + (sterzo - (q.sterzo ?? sterzo)) * k; q.frena = (q.frena ?? 0) + (frena - (q.frena ?? 0)) * k
      A.set(this.eroe[0], (this.M.altezza?.(this.eroe[0], this.eroe[1]) ?? 0) + 1.55, this.eroe[1]).applyMatrix4(M1.copy(posa.m).invert()); const g = sguardo(q, h, { M, posto: p.posto, sterzo: q.sterzo, v, tu: Math.hypot(A.x, A.z) < 11 ? A.toArray() : null }), respiro = Math.sin(q.t * 1.5 + p.seme)
      const gira = lim(-q.sterzo * 1.2, -0.18, 0.18), b = q.b = seduto(M, p.posto, { gira, lean: 0.5 * respiro + 3 * q.frena * Math.min(1, v / 4), fianco: lim(q.sterzo * v * 2.2, -4, 4), guarda: g.guarda, mani: caso(p.seme, 5) > 0.5 ? 1 : 0, come: q.come ??= comodo(P, M, p.posto) })
      vesti(P, b, null, { viso: { occhi: g.occhi, sorriso: guida ? 0.05 : 0.18 }, stretto: b.stretto, volante: guida ? M.volante : null, gira, mani: 84 }); if (!guida) inGrembo(P, b, caso(p.seme, 5) > 0.5 ? 1 : 0); q.lx = P.x; q.lz = P.z; q.lg = P.giro
    } else q.h = (q.h ?? 0) + dt
    P.x = q.lx; P.y = 0; P.z = q.lz; P.giro = q.lg; P.piega = P.lato = 0; nelGruppo(P, nel); const C = p.corpo; C.x = P.x; C.y = P.y; C.z = P.z; C.giro = P.giro
    if (p.dist < CINTURE && p.davanti) {
      // il nastro si stende sulla maglia che si vede: la giacca intera sta fino a qualche centimetro più in fuori di quella leggera
      const o = p.liv < 2 && p.maglie[p.liv] || this.gruppo.maglia[2], k = p.posto + Math.min(p.liv, 2), F = p.nastro[k] === undefined && o && q.t > 0.4 /* prima si assesta sul sedile */ ? (p.nastro[k] = misuraCintura(o.geometry, p.riga, P, guida ? 1 : -1)) : p.nastro[k]
      if (F) { const l = guida ? 1 : -1; this.cinture.metti(P, F, this.palco.matrixWorld, A.set(l * (MONTANTE[M.nome] ?? M.X - 0.28), M.siede.y + 0.58, M.z0 - 0.02).applyMatrix4(posa.m), B.set(l * (M.siede.o - 0.25), M.siede.y - 0.03, M.siede.z + 0.06).applyMatrix4(posa.m)); this.cinture.chiudi() }
    }
  }
  togli() { this.scioglie(); this.cinture?.togli(); this.palco?.removeFromParent() }
}
