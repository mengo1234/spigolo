// I Krampus nel gioco: qui la giornata (krampus-giornata.js) e lo sguardo (krampus.js) prendono un corpo (krampus-corpo.js) e un modo di muoversi (krampus-mosse.js), e il villaggio si monta.
// Si accende da copione.js quando ci si avvicina, e si aggiorna a ogni quadro dal mondo aperto: anche a piedi, quando la storia tace.
// La rotta della giornata gira al contrario del giro dei corpi: giro = π − rotta. I corpi stanno in un solo gruppo, coi numeri piccoli, piantato in mezzo al villaggio.
import * as THREE from 'three'
import { Krampus } from './krampus.js'
import { pistaDi, posti } from './krampus-giornata.js'
import { KrampusCorpo, KRAMPUS } from './krampus-corpo.js'
import { Mosse } from './krampus-mosse.js'
import { Corpo, B } from './movimenti.js'
import { villaggio, POSTI, CENTRO, quotaPark, versoLocale, pavimento } from './krampus-villaggio.js'
import { protetti } from './bambini-salvi.js'
import { compilaPrima } from './ombre.js'
import { vivo } from './vivo.js'

const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = () => new THREE.Vector3(), A = V(), DIR = V(), OX = CENTRO.x, OZ = CENTRO.z
/** Da che distanza c'è il villaggio, da che distanza chi ci vive ha un corpo, e quanti corpi insieme. */
const LONTANO = { villaggio: 950, corpo: 95, via: 130, corpi: 7 }
/** Chi porta quale maschera. Finché le altre non ci sono, le due fatte con altro pelo e altre corna: si riconosce chi è dalla stazza. */
const VESTE = {
  murl: 'capo', vroni: 'destro',
  zottel: { ...KRAMPUS.capo, forma: { petto: .7, robusto: 1, spalle: .5 }, corna: { tipo: 'caprone', lunghe: .7 }, pelo: { ...KRAMPUS.capo.pelo, scuro: [.045, .024, .012], chiaro: [.30, .19, .10], macchie: .5, seme: 31 } },
  zack: { ...KRAMPUS.destro, forma: { petto: .2, robusto: 0, spalle: .35 }, corna: { tipo: 'stambecco', lunghe: 1.15 }, pelo: { ...KRAMPUS.destro.pelo, scuro: [.012, .012, .014], chiaro: [.55, .55, .56], macchie: .25, seme: 41 } },
  perchta: { ...KRAMPUS.destro, forma: { donna: 1, petto: .5, robusto: .45, spalle: .2 }, corna: { tipo: 'caprone', lunghe: .6 }, pelo: { ...KRAMPUS.destro.pelo, scuro: [.10, .085, .07], chiaro: [.62, .56, .47], macchie: .8, seme: 53 } },
  ploff: { ...KRAMPUS.capo, forma: { petto: .8, robusto: .9, spalle: 1 }, corna: { tipo: 'caprone', lunghe: 1.1 }, pelo: { ...KRAMPUS.capo.pelo, scuro: [.02, .018, .017], chiaro: [.10, .085, .07], macchie: .3, seme: 61 } },
  lumpi: { ...KRAMPUS.destro, forma: { petto: .1, robusto: .1, spalle: .1 }, corna: { tipo: 'stambecco', lunghe: .55 }, pelo: { ...KRAMPUS.destro.pelo, scuro: [.09, .045, .02], chiaro: [.42, .30, .17], macchie: .6, seme: 71 } },
}
/** Quanta luce c'è a quell'ora: la giornata la sente così, non guarda l'orologio. */
const luceDi = (h) => { const q = (a, b) => { const t = lim((h - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }; return q(6.6, 8.2) * (1 - q(16.4, 17.9)) }
const GESTO = { ride: 'ride', petto: 'vanto', accusa: 'fissa', saluta: 'rispetto', applaude: 'ride' }

let legno, ferro
/** Due assi di frassino con la punta tirata su a vapore, l'attacco a cinghia: sci da nomadi. L'origine è sotto il piede. */
function sci(k) {
  legno ??= new THREE.MeshStandardMaterial({ color: 0x7a4f2a, roughness: .55 }); ferro ??= new THREE.MeshStandardMaterial({ color: 0x1d1813, roughness: .8 }); const G = new THREE.Group(), n = 28, L = 1.86 * k, p = [], idx = []
  for (let i = 0; i <= n; i++) { const t = i / n, z = (t - .44) * L, su = .17 * Math.max(0, (t - .84) / .16) ** 2 + .02 * Math.max(0, (.06 - t) / .06), w = .044 * (t > .93 ? Math.sqrt(Math.max(.02, 1 - ((t - .93) / .07) ** 2)) : 1 - .16 * Math.sin(PI * lim(t / .9, 0, 1))), h = .012 + .010 * Math.sin(PI * lim(t, 0, 1)); p.push(-w, su, z, w, su, z, -w, su + h, z, w, su + h, z) }
  for (let i = 0; i < n; i++) { const a = i * 4, b = a + 4; for (const [q, r] of [[1, 0], [2, 3], [0, 2], [3, 1]]) idx.push(a + q, a + r, b + q, b + q, a + r, b + r) } idx.push(0, 1, 2, 1, 3, 2); { const a = n * 4; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); g.dispose(); const m = new THREE.Mesh(f, legno); G.add(m)
  for (const [z, w] of [[.07, .055], [-.12, .05]]) { const c = new THREE.Mesh(new THREE.TorusGeometry(w * k, .007, 6, 18, PI), ferro); c.position.set(0, .022, z * k); c.scale.y = 1.5; G.add(c) } G.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true }); return G
}

/** Uno di loro col suo corpo. La giornata dice dove va; qui ci va lui, coi suoi passi. */
class Vivo {
  constructor(S, k, corpo) {
    this.S = S; this.k = k; this.corpo = corpo; this.vero = true; const c = this.c = new Corpo(corpo.P, k.i * 7 + 3, .6); c.suolo = (x, z) => S.suolo(x + OX, z + OZ); this.M = new Mosse(c, { seme: k.i * 7 + 3, evento: (n, d) => this.succede(n, d), indole: { coraggio: k.chi.reazione === 'timido' ? .3 : .75, robusto: lim((k.chi.statura ?? 1) - .4, .3, 1), nervi: .5 } }); this.M.riga = -1
    this.sci = [sci(corpo.P.scala), sci(corpo.P.scala)]; for (const s of this.sci) { s.visible = false; corpo.gruppo.add(s) } this.scia = 0; this.punta = [0, 0]; this.qui(); this.pianta = true
    // la camera dei dialoghi lo cerca fra gli attori (inquadrature.js)
    this.attore = { chi: k.chi, pronto: true, s: { gruppo: { get visible() { return corpo.gruppo.visible }, set visible(_) {}, position: new THREE.Vector3() }, dettaglio() {} }, occhio: (v = V()) => this.osso(v, 'Head', .07, .10), petto: (v = V()) => this.osso(v, 'Spine2', .05, .1), fronte: (v = V()) => { const a = this.osso(V(), 'Head', .07, 0); return this.osso(v, 'Head', .07, .3).sub(a).normalize() }, volto: null, g: null }
  }
  osso(v, n, su, av) { this.c.posa.punto(v, n, 0, su, av); return v.set(v.x + OX, v.y, v.z + OZ) }
  /** Subito al suo posto: alla nascita, o se è rimasto troppo indietro. */
  qui() { const k = this.k, c = this.c; c.x = k.x - OX; c.z = k.z - OZ; c.giro = PI - k.rotta; c.y = c.suolo(c.x, c.z); c.nuovo = true; this.M.g = c.giro; this.M.v = 0 }
  succede(n, d) { this.S.succede(this, n, d) }
  passo(dt, lontano, tu) {
    const k = this.k, c = this.c, M = this.M, scia = k.stato === 'scia' && !k.perso || k.salta_ && k.pronto_ >= 1 || k.alto > 0 || !!k.sci && k.v > 2.4
    if (scia) this.scivola(dt); else { if (this.scia) this.scende(); this.cammina(dt, tu) }
    this.corpo.passo(dt, lontano, { detto: k.detto }); if (scia) this.calza()
  }
  cammina(dt, tu) {
    const k = this.k, c = this.c, M = this.M, P = this.S.K.banda.P, x = k.x - OX, z = k.z - OZ, dx = x - c.x, dz = z - c.z, l = Math.hypot(dx, dz), fermo = !k.meta && !k.fermo, giro = PI - k.rotta
    if (l > 7) { M.smetti(); if (M.stare !== 'piedi') { M.stare = M.voglia = 'piedi'; M.posto = M.letto = null; M.q = 0 } this.qui() }
    const come = !fermo ? null : k.stato === 'dorme' ? 'dorme' : k.stato === 'mangia' && !this.S.K.banda.sedia(k).piedi ? 'mangia' : k.stato === 'siede' || k.stato === 'parla' ? 'stravacca' : null
    if (come && l < 1.2) { // al suo posto: si siede, o si mette a letto
      if (this.come !== come) { this.come = come; const s = come === 'dorme' ? P.letti[k.i] : come === 'mangia' ? this.S.K.banda.sedia(k) : P.fuoco[k.i], q = { x: s.x - OX, z: s.z - OZ, giro: PI - s.giro, quota: s.alto ?? .45, y: c.suolo(s.x - OX, s.z - OZ) }; if (come === 'dorme') { const b = s.sponda; M.sdraia({ ...q, giro: q.giro, lato: b && ((b.x - s.x) * Math.cos(q.giro) - (b.z - s.z) * Math.sin(q.giro)) < 0 ? -1 : 1 }) } else M.siedi(come === 'mangia' ? { ...q, tavolo: { alto: POSTI.tavolo.alto } } : q, come) }
    } else {
      if (this.come) { this.come = null; M.alza() }
      if (M.stare !== 'piedi') k.aspetta = Math.max(k.aspetta ?? 0, .1) // la giornata aspetta che si sia alzato davvero
      else if (l > .22 || Math.abs(gira(giro - c.giro)) > .3 && !k.fase) { const u = k.v > .3 ? .5 / Math.max(.5, l) : 0; M.vai(x + dx * u, z + dz * u, { v: lim(k.v + 1.1 * l, .5, 3), giro: k.v < .1 ? giro : null }) }
      if (k.fase === 'faccia' || k.fase === 'fissa') M.meta = null
    }
    M.passo(dt, { tu, vicini: this.S.bimbiQui }); if (k.gesto && k.gesto !== this.era) { this.era = k.gesto; if (GESTO[k.gesto.nome]) M.chiedi(GESTO[k.gesto.nome], { tu }) }
  }
  /** Sugli sci. Posa provvisoria: ginocchia piegate, mani avanti, il busto dentro la curva; nei salti si raccoglie e si distende per toccare. */
  scivola(dt) {
    const k = this.k, c = this.c, T = c.T; if (!this.scia) { this.M.smetti(); this.M.stare = this.M.voglia = 'piedi'; this.come = null; for (const s of this.sci) s.visible = true } this.scia = Math.min(1, this.scia + dt * 3)
    const x = k.x - OX, z = k.z - OZ, g = PI - k.rotta, sx = Math.sin(g), cx = Math.cos(g), w = lim(-(k.w ?? 0) * (k.v || 0) / 9.81, -.7, .7); this.w = (this.w ?? 0) + (w - (this.w ?? 0)) * Math.min(1, dt * 6); const aria = k.alto > .05 ? 1 : 0; this.su = (this.su ?? 0) + (aria - (this.su ?? 0)) * Math.min(1, dt * 7); if (aria) this.botta = 1; else this.botta = Math.max(0, (this.botta ?? 0) - dt * 2.2)
    const y = c.suolo(x, z) + quotaPark(k.x, k.z) + (k.alto || 0) + .03; c.x = x - sx * .02; c.z = z - cx * .02; c.y = y; c.giro = c.giroPrima = g; c.vx = c.vz = 0; c.riposo(); c.fermi = true; c.aria = 1
    const giu = .10 + .07 * this.su + .16 * (aria ? 0 : this.botta); T[B.ginocchia] = giu; T[B.bz] = -.05 - .6 * giu * .5; T[B.sx] = 24 + 30 * giu; T[B.tx] = -16; T[B.sz] = this.w * 26; T[B.bx] = -this.w * .16; T[B.tz] = -this.w * 18
    for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (.34 + .16 * this.su), 1.02 + .14 * this.su, .34 - .1 * this.su); c.gomito(i, s * .7, -.5, -.6) }
    for (const i of [0, 1]) { const s = i ? -1 : 1, f = c.piedi[i], la = s * .13 * c.k, av = (i ? 1 : -1) * lim(this.w, -.4, .4) * .16, X = x + cx * la + sx * av, Z = z - sx * la + cx * av; f.t = 1; f.x = f.x1 = X; f.z = f.z1 = Z; f.y = f.y1 = (aria ? y : c.suolo(X, Z) + quotaPark(X + OX, Z + OZ) + .03); f.g = f.g1 = g; const e = .5, giuDi = (c.suolo(X + sx * e, Z + cx * e) + quotaPark(X + OX + sx * e, Z + OZ + cx * e) - c.suolo(X - sx * e, Z - cx * e) - quotaPark(X + OX - sx * e, Z + OZ - cx * e)) / (2 * e); this.punta[i] += ((aria ? .05 : Math.atan(giuDi)) - this.punta[i]) * Math.min(1, dt * (aria ? 2.5 : 14)); f.punta = -this.punta[i] * 180 / PI }
    c.voltato = true; c.quadro(dt, -1); this.M.g = g
  }
  calza() { const g = this.c.giro; for (const i of [0, 1]) { const f = this.c.piedi[i], s = this.sci[i]; s.position.set(f.x, f.y - .025, f.z); s.rotation.set(-this.punta[i], g, -(this.w ?? 0) * .7, 'YXZ') } }
  scende() { this.scia = 0; const c = this.c; c.fermi = false; c.aria = 0; for (const s of this.sci) s.visible = false; this.M.v = Math.min(1.2, this.k.v); c.y = c.suolo(c.x, c.z); for (const f of c.piedi) f.punta = 0 }
}

export class KrampusScena {
  /** H: il Copione (copione.js), che porta con sé palco e mondo. */
  constructor(H) {
    this.H = H; const palco = this.palco = H.scena, M = this.M = H.mondo; this.G = new THREE.Group(); this.G.name = 'krampus'; this.G.position.set(OX, 0, OZ); M.scena.add(this.G); this.vivi = new Map(); this.bimbiQui = []; this.T = {}; this.tuM = { x: 0, y: 0, z: 0, k: 1, testa: {}, petto: {} }; this.piani = POSTI.capanne.map((c) => ({ c, y: pavimento(c, (x, z) => M.altezza(x, z)) }))
    this.K = new Krampus({ mondo: { quota: (x, z) => M.altezza(x, z), pista: pistaDi(H.vie), posti: posti(), vede: (x, z) => this.vede(x, z), libera: (a, b, x, z) => this.libera(a, b, x, z), bimbi: (x, z, r) => { for (const _ of protetti(M, this.gente(), x, z, r)) return true; return false } },
      gioco: { b: (id) => H.storia.T.gente?.[id]?.b ?? 0, ricorda: (id, n, che) => H.incontri.ricorda(id, n, che), apri: (...q) => this.apri(...q), manda: (tipo, d) => this.sente(tipo, d) } }); this.K.banda.leggi(H.io.trama?.krampus); this.salvato = 0
  }
  gente() { return this.H.S?.gente?.lista ?? this.H.gente?.lista ?? [] }
  /** Il terreno coi pavimenti delle capanne: sulla soglia si sale in mezzo metro. */
  suolo(x, z) { const h = this.M.altezza(x, z); for (const { c, y } of this.piani) { const [a, b] = versoLocale(c, x, z), d = Math.max(Math.abs(a) - c.w / 2, Math.abs(b) - c.d / 2); if (d < .5) return y + (h - y) * lim(d / .5, 0, 1) } return h }
  vede(x, z) { const c = this.camera; if (!c) return false; const dx = x - c.position.x, dz = z - c.position.z, l = Math.hypot(dx, dz); return l < 45 || l < 380 && (dx * DIR.x + dz * DIR.z) / l > .5 }
  libera(a, b, x, z) { const l = Math.hypot(x - a, z - b), n = Math.ceil(l / 1.2); for (let i = 1; i < n; i++) { const X = a + (x - a) * i / n, Z = b + (z - b) * i / n; if (this.M.coperto?.(X, Z) > .8 && this.M.urto(X, Z)) return false; for (const { c } of this.piani) { const [u, v] = versoLocale(c, X, Z); if (Math.abs(u) < c.w / 2 && Math.abs(v) < c.d / 2) return false } } return true }

  // ───────── parlano con te
  apri(copione, persone, x, fine) {
    const H = this.H; if (!H.attivo || H.dialogo || H.storia.ora) { this.dopo = [1.6, fine]; return } // a piedi o con altro in corso: due spinte e basta, il discorso è per un'altra volta
    const L = Object.values(persone), era = L.map((k) => [k.x, k.z, k.rotta, k.v]); H.apri(copione, persone, x, () => { this.mio = null; for (const k of L) if (this.palco.compagnia.attori.get(k.chi.id)?.krampus) this.palco.compagnia.attori.delete(k.chi.id); fine() }, { giraTi: false })
    H.comparse = H.comparse.filter((C) => !L.includes(C)); L.forEach((k, i) => { [k.x, k.z, k.rotta, k.v] = era[i]; k.umore = k.faccia; const v = this.vivi.get(k.id); if (v?.vero) { v.attore.krampus = true; this.palco.compagnia.attori.set(k.chi.id, v.attore) } }); this.mio = H.dialogo
  }
  /** Quello che decide krampus.js diventa un gesto; il resto (campane, voci) lo ascolta chi vuole da vivo.js. */
  sente(tipo, d) {
    vivo.manda(tipo, d); const v = this.vivi.get(d.chi), che = tipo.slice(8), tu = this.tuM; if (!v?.vero) return; const M = v.M, fa = { fissa: 'fissa', viene: 'avanza', spinge: 'spintone', ruba: 'berretto', rende: 'rende', stordito: 'resa', inchino: 'inchino', saluta: 'rispetto', rissa: 'testata' }[che]
    if (fa) M.chiedi(fa, { tu }); else if (che === 'lascia' || che === 'faccia') M.smetti(); if (che === 'rissa') this.rissa = { id: d.chi, t: 0, n: 0 }
  }
  succede(v, n, d) {
    vivo.manda('krampus:corpo', { chi: v.k.id, che: n, x: v.k.x, z: v.k.z, ...d }); const S = this.H.S, q = S?.d; if (!q) return
    if (n === 'spintone' && this.lontanoDa(v) < 2.2) { q.scossa = .8; const g = v.c.giro; if (!this.H.dialogo && S.passi) { q.x += Math.sin(g) * .25; q.z += Math.cos(g) * .25 } } else if (n === 'testata') q.scossa = .4
  }
  lontanoDa(v) { return Math.hypot(v.c.x - this.tuM.x, v.c.z - this.tuM.z) }
  /** La lite provvisoria: tre spinte a testa, poi si stancano tutti e due. Quella vera, coi pugni di chi gioca, passa da lotta.js. */
  litiga(dt) {
    const R = this.rissa, v = R && this.vivi.get(R.id); if (!R) return; R.t += dt; const L = v ? this.lontanoDa(v) : 99; if (!v || L > 9 || R.t > 11) { this.rissa = null; this.K.finita(R.id, L > 9 ? 'niente' : 'lui'); return }
    if (R.t > 1.8 + 2.7 * R.n) { R.n++; v.M.chiedi('spintone', { tu: this.tuM }) }
  }

  // ───────── a ogni quadro
  fotogramma(camera, dove, t) {
    const dt = lim(t - (this.t ?? t), 0, .05); this.t = t; if (!dt) return; const H = this.H, S = H.S, d = S?.d ?? dove, lont = Math.hypot(d.x - OX, d.z - OZ); this.camera = camera; camera.getWorldDirection(DIR); this.monta(d, lont)
    const C = this.M.cielo, luce = luceDi(C?.ora?.() ?? 12), bufera = C?.meteo?.() === 'bufera' ? 1 : 0, p = camera.position, tu = { x: d.x, z: d.z, v: d.v ?? 0 }; const testa = this.palco.tu; { const q = this.tuM; q.x = d.x - OX; q.z = d.z - OZ; q.y = this.M.altezza(d.x, d.z); testa.occhio(A); Object.assign(q.testa, { x: A.x - OX, y: A.y, z: A.z - OZ }); Object.assign(q.petto, { x: q.x, y: A.y - .33, z: q.z }) }
    if (this.dopo && (this.dopo[0] -= dt) < 0) { const f = this.dopo[1]; this.dopo = null; f() } const con = this.K.con; if (con?.fase === 'faccia' && !this.dopo && !(this.mio && H.dialogo === this.mio)) { if ((this.solo = (this.solo ?? 0) + dt) > .6) { this.solo = 0; this.mio = null; this.K.fa(con, 'pace', { n: 0 }) } } else this.solo = 0
    this.bimbiQui.length = 0; if (lont < 1100) for (const q of protetti(this.M, this.gente(), d.x, d.z, 24)) this.bimbiQui.push({ x: q.x - OX, z: q.z - OZ, y: this.tuM.y, bimbo: true })
    this.K.passo(dt, tu, lont < 1100 ? { x: p.x, y: p.y, z: p.z, dx: DIR.x, dy: DIR.y, dz: DIR.z } : null, { luce, freddo: .3 + .5 * (1 - luce), bufera }, !!H.dialogo || !!H.storia.ora || !!S?.giro?.salita || !!S?.demo); this.litiga(dt)
    this.corpi(dt, camera); if ((this.salvato += dt) > 45 && H.io.trama) { this.salvato = 0; H.io.trama.krampus = this.K.banda.esporta() }
  }
  corpi(dt, camera) {
    const p = camera.position; for (const k of this.K.L) {
      const l = Math.hypot(k.x - p.x, k.z - p.z), v = this.vivi.get(k.id), su = !k.nascosto && l < (v?.corpo.gruppo.visible ? LONTANO.via : LONTANO.corpo)
      if (!v) { if (su && !this.nasce && this.M.persone?.righe?.length > 4) { this.nasce = true; const segno = { vero: false, corpo: { gruppo: {} } }; this.vivi.set(k.id, segno); KrampusCorpo.nasce(KRAMPUS[k.id] ?? VESTE[k.id], this.M).then(async (c) => { if (!c) { this.vivi.delete(k.id); return } c.suona = (i, forza, q) => { if (k.campane) vivo.manda('krampus:campana', { chi: k.id, i, forza, quale: q.nome, x: k.x, z: k.z }) }; c.gruppo.visible = false; this.G.add(c.gruppo); await compilaPrima(c.gruppo).catch(() => {}); this.vivi.set(k.id, new Vivo(this, k, c)) }).catch((e) => console.error('krampus', k.id, e)).finally(() => { this.nasce = false }) } continue }
      if (!v.vero) continue; if (su && !v.corpo.gruppo.visible) v.qui(); v.corpo.gruppo.visible = su; if (su) v.passo(dt, l, this.tuM)
    }
  }
  /** Il villaggio: un pezzo per quadro, e si vede solo quando è pronto. */
  monta(d, lont) {
    if (!this.casa) { if (lont > LONTANO.villaggio) return; this.lavori ??= villaggio((x, z) => this.M.altezza(x, z)); const q = this.lavori.next(); if (!q.done) return; this.casa = q.value; this.casa.visible = false; this.M.scena.add(this.casa); compilaPrima(this.casa).catch(() => {}).then(() => { this.casa.visible = true; this.pronto = true; this.M.krampus = this.casa /* da qui i muri e i pavimenti valgono anche a piedi: calpestio.js */ }); return }
    if (this.pronto && ((this.giro = (this.giro ?? 0) + 1) % 10 === 0)) this.casa.userData.distanza(this.camera.position.x, this.camera.position.z)
  }
}
