// Chi prende i colpi, uno per uno: chi scia, chi sta al rifugio, i carabinieri, e tu. A ognuno presta il suo corpo vero a reazione.js e gli racconta il mondo attorno:
// la neve, i muri, chi c'è vicino, dove stai tu. Le regole restano fuori: chi è `protetto` non arriva mai qui.
import * as THREE from 'three'
import { disegnabile } from './guardia.js'
import { AZIONI, B, Corpo } from './movimenti.js'
import { Posa } from './persone-ossa.js'
import { INDICE as I } from './persone-corpo.js'
import { misuraCapo } from './persone.js'
import { protetto } from './armi.js'
import { ferisci } from './male.js'
import { dice } from './gente-pista.js'
import { passa } from './reazione-punti.js'
import { P as PAURA } from './figure-azione.js'
import { SS, SD, MS, MD } from './corpo-attivo.js'
import { Reazione } from './reazione.js'
import { ZONA, dove as sullaPelle, tocca } from './punti-corpo.js'
import { perLivello } from './qualita.js'
import { misura } from './sfuse.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { Pestaggio } from './pestaggio.js'
import { Testa, TestaMia } from './testa-nuda.js'
import { vivo } from './vivo.js'
import { preparaBotte, suonaBotta } from './botte-suoni.js'

/** Quanti alla volta hanno i muscoli, e quanta neve si alza quando uno cade. */
const MIE = { insieme: 4, sbuffi: 16, morti: 3 }
perLivello(MIE, { leggera: { insieme: 2, sbuffi: 7, morti: 1 }, media: { insieme: 3, sbuffi: 12, morti: 2 }, ultra: { insieme: 8, sbuffi: 30, morti: 5 } })
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), tra = (a, b) => a + (b - a) * Math.random(), PI = Math.PI, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }, Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), MEZZO = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI), a = V(), b = V()
const VOCI = { affronta: ['Vuoi le botte?', 'Adesso ti sistemo!', 'Fatti sotto!'], scusa: ['Basta, basta!', 'Calma, calma!', 'Non voglio guai!'], scappa: ['Aiuto!', 'È impazzito!', 'Lasciami stare!'], basta: ['Lascia perdere…', 'Va’ a quel paese!', 'Tu sei matto.'] }

/** Le ossa che servono, nel sistema del gruppo: testa, petto, pancia, spalle. */
const OSSO = { testa: ['Head', 0.09], petto: ['Spine2', 0.06], pancia: ['Spine1', 0.03] }, GROSSO = { testa: 0.105, petto: 0.135, pancia: 0.13 }
function dove(P, nome, o) { const [n, su] = OSSO[nome]; P.punto(o, I[n], 0, su, 0); return o }

// Il colpo ha già dato velocità alle ossa. Qui cambiamo solo la posa
// che i muscoli cercano, finché la persona non ritrova l'equilibrio.
export class ReazioneLotta extends Reazione {
  prende(e) {
    const cade = super.prende(e)
    this.urto = !this.giu && ['jab', 'diretto', 'gancio', 'corpo'].includes(e.che)
      ? { x: e.x, z: e.z, testa: this.dove === 'testa' } : null
    return cade
  }

  passo(dt) {
    const fine = super.passo(dt)
    if (fine || !this.urto || this.giu || this.c.leva) return fine
    if (this.fase !== 'preso' && this.fase !== 'tiene') {
      this.urto = null
      return fine
    }
    const c = this.c, T = c.T, u = this.urto
    const s = Math.sin(c.giro), q = Math.cos(c.giro)
    const lato = u.x*q - u.z*s, avanti = u.x*s + u.z*q
    const peso = Math.min(1, this.barcolla * (1 + .3*this.molla))
    const collo = peso * (u.testa ? 1 : .38)
    T[B.ty] += 16 * lato * collo
    T[B.tz] -= 7 * lato * collo
    T[B.tx] += 9 * avanti * collo
    T[B.sz] -= 8 * lato * peso
    T[B.sy] += (7*lato - 5*avanti*this.parte) * peso
    T[B.sx] += 6 * avanti * peso
    this.recupera()
    return fine
  }

  terra(dt, A) {
    // Il corpo cerca già la neve con entrambe le mani. Anticipa con
    // quella che rischia di toccare per prima, seguendo la spalla.
    if (this.urto && A?.giu && !A.a && !A.dorme && !this.c.leva && !this.morto && A.come !== 'floscio') {
      const p = A.p, c = this.c, k = c.k
      let presa, prima = Infinity
      for (const i of [0, 1]) {
        const spalla = i ? SD : SS, mano = i ? MD : MS, j = 3*spalla, m = 3*mano
        const v = A.velocita(spalla)
        if (v.y >= -.12 || p[m+1] <= c.terra(p[m], p[m+2]) + k*(A.spesso(mano)+.02)) continue
        const x = p[j] + Math.max(-.32*k, Math.min(.32*k, v.x*.12))
        const z = p[j+2] + Math.max(-.32*k, Math.min(.32*k, v.z*.12))
        const y = c.terra(x,z) + A.spesso(mano)*k
        const tempo = (p[j+1]-y-.45*k) / -v.y
        if (tempo > .32 || tempo >= prima || this.casa.muro?.(x,z)) continue
        prima = tempo
        presa = { mano, x: x-p[m], y: y-p[m+1], z: z-p[m+2] }
      }
      if (presa) {
        const { mano, x, y, z } = presa
        const forza = Math.min(1, .5*k/(Math.hypot(x,y,z) || 1)) * 32 * Math.min(.05, dt)
        A.spinge(mano, x*forza, y*forza, z*forza)
      }
    }
    return super.terra(dt, A)
  }

  // Proietta il peso sul segmento tra le due suole. Se il busto esce
  // dalla base, anticipa un solo passo. Di corsa decide già Corpo.bilancia.
  recupera() {
    const c = this.c, p = this.A?.p
    if (!p || this.cede || c.nuovo || c.fermi || c.aria || c.seduta || this.barcolla < .16 ||
        Math.hypot(c.vx, c.vz) > 1.5 || c.piedi.some(f => f.t < 1)) return
    const [a, b] = c.piedi, dx = b.x-a.x, dz = b.z-a.z
    const x = .6*c.x + .2*(p[3*SS]+p[3*SD]) + .13*c.vx
    const z = .6*c.z + .2*(p[3*SS+2]+p[3*SD+2]) + .13*c.vz
    const t = Math.max(0, Math.min(1, ((x-a.x)*dx + (z-a.z)*dz) / (dx*dx + dz*dz || 1)))
    const u = x-a.x-t*dx, v = z-a.z-t*dz, fuori = Math.hypot(u,v)
    if (fuori < .11*c.k) return
    const i = t < .2 ? 0 : t > .8 ? 1 : c.turno, f = c.piedi[i], altro = c.piedi[1-i]
    const h = c.casa(i, {}, 0), k = Math.min(1, .22*c.k/fuori)
    for (const scala of [1, .55]) {
      const X = h.x + u*k*scala, Z = h.z + v*k*scala
      const d = Math.hypot(X-f.x, Z-f.z)
      if (d < .09*c.k || d > .58*c.k || Math.hypot(X-altro.x, Z-altro.z) < .17*c.k) continue
      const y = c.terra(X, Z)
      if (Math.abs(y-f.y) > .18*c.k || this.casa.muro?.(X,Z) ||
          this.casa.muro?.((X+f.x)/2, (Z+f.z)/2)) continue
      c.passo(i, X, Z, h.g, .16 + d*.19, .055*c.k + Math.max(0, y-f.y)*.4, y)
      c.turno = 1-i
      return
    }
  }
}

/** Uno che le prende. Le classi sotto dicono solo com'è fatto il suo posto nel mondo. */
class Colpito {
  constructor(L, c, indole) { this.L = L; this.c = c; this.R = new ReazioneLotta(c, this, indole); this.N = { x: 0, y: 0, z: 0, testa: {}, petto: {}, pancia: {} }; this.ostacoli = [] }
  mondo(o) { return o }
  /** Dov'è chi lo picchia, nel suo sistema. */
  nemico() { const N = this.N, P = this.L.P, d = P.d, G = this.L.tu; this.dentro(d.x, P.corpoY ?? P.y ?? 0, d.z, N); N.giu = !!(d.caduta || G.giu); N.schiva = !!this.L.difesa?.via; N.guardia = !!this.L.difesa?.su; for (const k in GROSSO) { const h = G.punto(k); this.dentro(h.x, h.y, h.z, N[k]) } return N }
  /** A terra o quasi: qui il pugno non arriva, il piede sì. */
  basso() { return this.R.giu ? !!this.R.A?.a || this.punto('petto', this.pb ??= {}).y - this.L.P.d.y < 0.75 : !!this.c.leva && this.punto('petto', this.pb ??= {}).y - this.L.P.d.y < 0.75 }
  /** Il punto del corpo che il pugno deve toccare, nel mondo. */
  punto(nome, o = {}) { dove(this.c.posa, nome, o); return this.fuori(o) }
  /** Lo stesso punto, ma sulla pelle (punti-corpo.js): lato + la sua sinistra. */
  pelle(nome, lato, o = {}) { sullaPelle(this.c.posa, nome, lato, o); return this.fuori(o) }
  /** Le nocche vanno da un punto all'altro (nel mondo): cosa incontrano di questo corpo, adesso. Torna nel mondo, o null se passano a vuoto. */
  toccato(da, a, r) { const A = this.dentro(da.x, da.y, da.z, this.t0 ??= {}), B = this.dentro(a.x, a.y, a.z, this.t1 ??= {}), t = tocca(this.c.posa, A, B, r, {}) ?? tocca(this.c.posa, A, B, r + 0.05, {}); return t && this.fuori(t) }
  umore(f) { if (f !== 'affronta' && this.L.turno === this) this.L.turno = null }
  tocca() { const L = this.L; if (L.tu.occupato || L.tu.giu) return L.turno === this; if (!L.turno || L.turno.morto) L.turno = this; return L.turno === this }
  colpisce(e) {
    const w = this.verso(e.x, e.z), P = this.c.posa, l = e.mano ? 'R' : 'L', M = P.punto({}, I[l + '_Hand']), G = P.punto({}, I[l + '_Forearm']), n = Math.hypot(M.x - G.x, M.y - G.y, M.z - G.z) || 1, k = 0.1 / n; for (const c of ['x', 'y', 'z']) M[c] += (M[c] - G[c]) * k // le sue nocche, e la strada che fanno
    e.da = this.fuori({ x: M.x - e.x * 0.3, y: M.y, z: M.z - e.z * 0.3 }); e.a = this.fuori({ x: M.x + e.x * 0.18, y: M.y, z: M.z + e.z * 0.18 }); return this.L.tu.prende({ ...e, x: w[0], z: w[1] }, this) }
  carica() { this.L.suoni('fiato', 0.5, this) }
  scatta(e) { }
  botto(v, amico) { if (!amico) { const p = this.punto('petto', {}); this.L.P.M?.urti?.scrolla('legno', Math.min(1, v / 5), p.x, p.z) } this.L.suoni(amico ? 'stoffa' : 'muro', Math.min(1, v / 2), this) }
  terra(v) { this.L.cade(this, v); this.capo?.batte(v) }
  trattiene(dt) { const P = this.L.P; P.frena = 0.12 }
}

/** Chi scia: scende dagli attacchi al primo passo indietro, e il suo corpo passa dagli sci al mondo. */
class InPista extends Colpito {
  constructor(L, n, o) {
    const k = 0.35 + 0.65 * caso(n.i * 3.3 + 1), P = o.P, c = new Corpo(P, n.i * 1.7 + 2, 0.5); super(L, c, { coraggio: n.servizio ? 0.95 : caso(n.i * 5.1 + 4), robusto: n.servizio ? 0.8 : k * (o.C?.donna ? 0.72 : 1), nervi: caso(n.i * 8.7) })
    this.n = n; this.o = o; this.M = L.P.M; this.x0 = n.x; this.z0 = n.z; this.y0 = this.M.altezza(n.x, n.z); this.sci = true; const g = o.g; n.g.updateMatrixWorld(true); g.updateMatrixWorld(true); this.molla(); const era = g.matrixWorld.clone(); this.era = era
    c.giro = Math.atan2(era.elements[8], era.elements[10]); c.x = c.z = 0; c.suolo = (x, z) => this.M.altezza(this.x0 + x, this.z0 + z) - this.y0 + (this.sci ? 0.036 : 0.012); c.y = c.suolo(0, 0); P.avanti() // le ossa sono ancora dove le ha messe chi scia
    L.scena.add(g); g.position.set(this.x0, this.y0, this.z0); g.quaternion.identity(); g.scale.setScalar(1); g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert().multiply(era); this.giro = inv; for (const m of [...(o.sci?.isInstancedMesh ? [o.sci, o.aste, o.lacci] : [o.sci, o.aste].flat()), o.tavola].filter(Boolean)) { m.applyMatrix4(inv); m.updateMatrix() }
    P.x = 0; P.z = 0; P.y = c.y; P.giro = c.giro; P.piega = P.lato = 0; this.R.corpo(); this.R.va('vede', 0.5); n.maglie[0].parent.visible = false
    this.azione = n.azione = { fa: 'lotta', t: 0, alto: 1.75, w: n.azione?.w, vx: 0, vz: 0, v: 0, pianta: true, senza: true, perso: n.azione?.perso }; n.lotta = this; n.giu = 0; n.parla = 0; if (n.fum) n.fum.visible = false
  }
  dentro(x, y, z, o) { o.x = x - this.x0; o.y = y - this.y0; o.z = z - this.z0; return o }
  fuori(o) { o.x += this.x0; o.y += this.y0; o.z += this.z0; return o }
  verso(x, z) { return [x, z] }
  muro(x, z) { const X = x + this.x0, Z = z + this.z0, u = this.L.P.muro(X, Z); return u && [u[0] - this.x0, u[1] - this.z0] }
  amico(x, z, vx, vz) { const v = Math.hypot(vx, vz); if (v < 0.5) return null; for (const q of this.L.gente?.lista ?? []) if (q !== this.n && q.vivo && !q.azione && q.stato === 'fermo') { const dx = q.x - this.x0 - x, dz = q.z - this.z0 - z, l = Math.hypot(dx, dz); if (l < 0.62 && (dx * vx + dz * vz) / v > 0.3 * l) { if (!protetto(q)) q.corpo.rotation.x = 0.12 * Math.sign(Math.cos(Math.atan2(dx, dz) - q.yaw)); return [dx + x, dz + z, q] } } return null }
  voce(k) { if (!this.n.servizio && Math.random() < 0.6) this.detto = this.azione.t + 2.2, dice(this.n, VOCI[k][Math.random() * VOCI[k].length | 0], 2, 2.2) }
  /** Quello che teneva in mano (telefono, cartina, borraccia: in-mano.js) gli vola via al primo colpo: restava in aria dov'era la mano. */
  molla() {
    const q = this.o.inMano, F = this.M.persone?.sfuse; if (!q?.visible) return; q.visible = false; if (!F) return
    const m = new THREE.Mesh(q.geometry, q.material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = true; this.L.scena.add(m); F.lancia('casco', q.matrixWorld.clone(), [tra(-0.7, 0.7), tra(0.6, 1.4), tra(-0.7, 0.7)], [tra(-5, 5), tra(-3, 3), tra(-5, 5)], { o: m, scatola: misura(m) })
  }
  /** Gli attacchi scattano: sci (o tavola) e bastoncini restano lì, cose vere sulla neve. */
  scatta() {
    if (!this.sci) return; this.sci = false; const n = this.n, o = this.o; for (const m of [o.sci, o.aste, o.lacci, o.tavola].flat().filter(Boolean)) m.visible = false; if (!this.azione.perso?.sci) this.sfila(); this.azione.perso = { sci: true, asta: true }; this.L.suoni('attacco', 0.7, this)
  }
  /** Ognuno parte da dov'è, con una spinta piccola: gli sci scivolano appena, i bastoncini cadono. */
  sfila() {
    const F = this.M.persone?.sfuse, o = this.o, R = this.R; if (!F) return this.M.urti?.perde?.(this.n, { x: this.n.x, y: 0, z: this.n.z, vx: 0, vy: 0, vz: 0 }, 2.6); o.g.updateMatrixWorld(true); const m = new THREE.Matrix4(), uno = (g, mat, giu, dove) => { const q = new THREE.Mesh(g, mat); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.userData.condivisa = true; this.L.scena.add(q); const s = F.lancia(giu ? 'bastoncini0' : 'sci0', dove, giu ? [R.vx * 0.5 + tra(-0.4, 0.4), tra(0.1, 0.6), R.vz * 0.5 + tra(-0.4, 0.4)] : [-R.vx * 0.25 + tra(-0.15, 0.15), 0.25, -R.vz * 0.25 + tra(-0.15, 0.15)], giu ? [tra(-2, 2), tra(-1, 1), tra(-2, 2)] : [0, tra(-0.7, 0.7), 0], { o: q, scatola: misura(q) }); if (s) s.preda = { di: this.n, [giu ? 'asta' : 'paio']: true }; return q }
    for (const [q, giu] of [[o.sci, 0], [o.aste, 1], [o.tavola, 0]]) for (const e of [q].flat().filter(Boolean)) for (let i = 0; i < (e.isInstancedMesh ? e.count : 1); i++) { const w = e.matrixWorld.clone(); if (e.isInstancedMesh) { e.getMatrixAt(i, m); w.multiply(m) } const a = uno(e.geometry, e.material, giu, w), k = giu && o.lacci?.isInstancedMesh && e.isInstancedMesh && o.lacci; if (k) { const l = new THREE.Mesh(k.geometry, k.material); k.getMatrixAt(i, m); l.applyMatrix4(k.matrixWorld.clone().multiply(m).premultiply(w.clone().invert())); l.frustumCulled = false; l.userData.condivisa = true; a.add(l) } } // il laccio cade col suo bastoncino
  }
  crollato() { this.azione.terra = true; this.azione.alto = 0.6 } siAlza() { setTimeout(() => 0) }
  umore(f) { super.umore(f); if (this.azione && f !== 'cede') { this.azione.terra = !!this.n.servizio; this.azione.alto = 1.75 } }
  /** Il carabiniere, una volta in piedi, torna al suo mestiere. */
  fine(R) { if (!this.n.servizio) return false; this.finito = true; return true }
  resta() { return false }
  lontano(l) { if (l > 46 || (l > 22 && this.dietro())) { this.via(); return true } return false }
  dietro() { const c = this.L.scena3.c, e = c.matrixWorld.elements; return (this.n.x - e[12]) * -e[8] + (this.n.z - e[14]) * -e[10] < 0 }
  passo(dt) {
    const n = this.n, c = this.c, o = this.o; if (!this.finito && n.azione !== this.azione) return this.lascia(false) // un'arma, un botto: da qui in poi comanda la paura
    if (n.parla > 0 && (this.R.morto || !(this.azione.t < this.detto))) { n.parla = 0; if (n.fum) n.fum.visible = false } // quello che stava per dire prima, adesso no
    this.azione.t += dt; if (this.R.passo(dt) || this.morto) return; if (this.finito) return this.lascia(true); o.visto = this.L.gente.corpi.giro
    const x = c.x + this.x0, z = c.z + this.z0; this.L.gente.posa(n, x, z, c.giro, 0.012); if (this.azione.terra) { this.azione.x = x; this.azione.z = z } c.quadro(dt, o.riga); this.cose()
  }
  cose() { // casco e occhiali seguono le ossa; lo zaino le legge da sé (zaino-gente.js)
    const o = this.o, P = o.P, T = P.R, g = P.giro, h = I.Head; Q2.setFromAxisAngle(b.set(0, 1, 0), g); const capo = o.capo ?? o.misura; if (!capo) return; if (P.piega || P.lato) Q2.multiply(Q.setFromEuler(new THREE.Euler(P.piega, 0, P.lato)))
    P.punto(a, h, 0, capo[0] + 0.004, 0.01 * capo[1] - 0.004); Q.fromArray(T, h * 4).premultiply(Q2).multiply(MEZZO); for (const G of o.teste ?? (o.caschi ? [o.caschi[o.L]] : [])) { G.position.copy(a); G.quaternion.copy(Q) }
  }
  via() { this.morto = true; this.stacca(); this.L.gente.spegni(this.n) }
  /** Non si rialza: il corpo diventa nostro, così in pista ne resta uno libero per gli altri. */
  spento() { const C = this.L.gente.corpi, n = this.n; if (n.corpoVero !== this.o) return; this.mio = true; C.pronti.delete(n); C.usati-- }
  stacca() { const n = this.n, o = this.o; this.L.P.M.mezzi?.investe.arti.sana(o.P); this.botte?.via(); this.capo?.riapre(); { const P = o.P; P.x = P.y = P.z = P.giro = P.piega = P.lato = 0 } /* torna nel posto di chi lo porta: se no si disegna dov'era caduto, metri più in là */ if (this.mio) { this.mio = false; const C = this.L.gente.corpi; C.pronti.set(n, o); C.usati++ } n.lotta = null; this.morto = true; if (this.L.turno === this) this.L.turno = null; o.g.position.set(0, 0, 0); for (const m of [o.sci, o.aste, o.lacci, o.tavola].flat().filter(Boolean)) { m.visible = true; m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.setScalar(1) } if (n.corpoVero === o) this.L.gente.corpi.svesti(n) }
  /** Rende il corpo a chi lo muoveva prima. */
  lascia(bene) { const n = this.n, o = this.o; this.stacca(); if (n.servizio) { if (n.ossuto === o) n.corpo.add(o.g); if (bene) { n.azione = this.azione; n.rialza?.() } } }
}

/** Chi sta al rifugio: il suo corpo c'è già, con i tavoli e le cose in mano. */
class AlRifugio extends Colpito {
  constructor(L, p, persone) { const s = p.seme; super(L, p.corpo, { coraggio: caso(s * 5.1 + 4), robusto: 0.3 + 0.7 * caso(s * 3.3 + 1), nervi: caso(s * 8.7) }); this.p = p; this.g = p.gruppo; this.K = persone; this.ostacoli = this.g.ostacoli ?? []; p.lotta = this; p.allarme = null; p.ritorno = false; p.rif.stato = 'paura'; p.reaz = 'lotta'; p.lasciate = false; p.poi = 99; p.corpo.siede = 0; p.corpo.posa.piega = p.corpo.posa.lato = 0; this.R.corpo(); this.R.va('vede', 0.5) }
  dentro(x, y, z, o) { a.set(x, y, z).applyMatrix4(this.g.inv); o.x = a.x; o.y = a.y; o.z = a.z; return o }
  fuori(o) { a.set(o.x, o.y, o.z).applyMatrix4(this.g.G.matrixWorld); o.x = a.x; o.y = a.y; o.z = a.z; return o }
  verso(x, z, su = 1) { const k = Math.cos(this.g.angolo), s = Math.sin(this.g.angolo) * su; return [x * k + z * s, -x * s + z * k] }
  muro(x, z) { for (const q of this.ostacoli) { const s = Math.sin(q.giro ?? 0), c = Math.cos(q.giro ?? 0), ux = (x - q.x) * c - (z - q.z) * s, uz = (x - q.x) * s + (z - q.z) * c, w = q.w / 2 + 0.16, d = q.d / 2 + 0.16; if (Math.abs(ux) < w && Math.abs(uz) < d) { const px = Math.max(-q.w / 2, Math.min(q.w / 2, ux)), pz = Math.max(-q.d / 2, Math.min(q.d / 2, uz)), i = w - Math.abs(ux) < d - Math.abs(uz) ? [Math.sign(ux) * q.w / 2 - Math.sign(ux) * 0.1, pz] : [px, Math.sign(uz) * q.d / 2 - Math.sign(uz) * 0.1]; return [q.x + i[0] * c + i[1] * s, q.z - i[0] * s + i[1] * c] } } return null }
  amico(x, z, vx, vz) { const v = Math.hypot(vx, vz); if (v < 0.5) return null; for (const q of this.g.gente) if (q !== this.p && !q.rif.bambino && q.rif.stato === 'festa' && !q.corpo.siede) { const dx = q.corpo.x - x, dz = q.corpo.z - z, l = Math.hypot(dx, dz); if (l < 0.62 && (dx * vx + dz * vz) / v > 0.3 * l) return [q.corpo.x, q.corpo.z, q] } return null }
  scatta(e) { const p = this.p; if (e.che !== 'jab' && !p.lasciate) { p.lasciate = true; this.K.perde(p, this.R.vx, 0.5, this.R.vz, 'scontro') } this.K.spavento(p.rif.x, p.rif.z, 1.4, 'scontro'); p.allarme = null }
  crollato({ x, z, forza }) { const p = this.p, A = this.R.A, w = this.verso(x, z, 1); this.K.butta(p.rif, { vx: w[0] * (1 + forza), vy: 0.3, vz: w[1] * (1 + forza), come: 'scontro' }); if (p.fis) p.fis.corpo = this.c.cade = A }
  spento() {}
  passo(dt) { const p = this.p; if (p.rif.stato !== 'paura' && p.rif.stato !== 'giu') return this.lascia(); if (this.R.passo(dt)) return this.lascia(); if (!this.R.giu && p.rif.stato === 'giu') { p.rif.stato = 'paura'; p.fis = null } if (this.R.fase === 'scappa' || this.R.fase === 'vattene') this.lascia('fugge') }
  lontano() { return false }
  lascia(poi) { const p = this.p, c = p.corpo; this.L.P.M.mezzi?.investe.arti.sana(c.posa); p.lotta = null; this.morto = true; if (this.L.turno === this) this.L.turno = null; c.fermi = false; if (poi) { p.rif.stato = 'fugge'; p.reaz = 'fugge'; p.vf = 2.6; p.tf = 0; p.scivola = -1; p.meta = null; const A = this.R.A; if (A) { p.scioglie = A } } }
}

/** Tu. Lo stesso corpo e le stesse regole; quando passa, i comandi tornano a te. */
export class Tu extends Colpito {
  constructor(L) { super(L, new Corpo(new Posa({}, 1), 41, 0.7), { coraggio: 1, robusto: 0.75, nervi: 0.5 }); this.k = 0; this.attivo = false; this.breve = true; this.F = null; this.c.suolo = (x, z) => this.L.P.neve(x + this.x0, z + this.z0) - this.y0 + 0.01; this.x0 = this.z0 = this.y0 = 0; this.umore = () => {} }
  get giu() { return this.attivo && this.R.giu } get occupato() { return this.attivo && (this.R.giu || !!this.c.leva) }
  dentro(x, y, z, o) { o.x = x - this.x0; o.y = y - this.y0; o.z = z - this.z0; return o }
  fuori(o) { o.x += this.x0; o.y += this.y0; o.z += this.z0; return o }
  verso(x, z) { return [x, z] }
  nemico() { const N = this.N, q = this.chi?.punto('petto') ?? { x: 0, z: 0 }; N.x = q.x - this.x0; N.z = q.z - this.z0; N.y = 0; return N }
  /** Le tue ossa nel mondo: quelle disegnate, se ci sono. */
  punto(nome) { const o = this.q ??= { testa: {}, petto: {}, pancia: {} }, u = this.L.P.scena?.tu, q = o[nome]; if (this.attivo) return super.punto(nome, q); const U = u?.punti, p = U && (nome === 'testa' ? U.testa : nome === 'petto' ? U.petto : U.anche); if (p?.isVector3) { a.copy(p); u.gruppo.localToWorld(a); q.x = a.x; q.y = a.y + (nome === 'pancia' ? 0.16 : 0); q.z = a.z } else { const P = this.L.P, d = P.d; q.x = d.x; q.z = d.z; q.y = (P.corpoY ?? d.y ?? 0) + (nome === 'testa' ? 1.6 : nome === 'petto' ? 1.3 : 1.1) } return q }
  muro(x, z) { const u = this.L.P.muro(x + this.x0, z + this.z0); return u && [u[0] - this.x0, u[1] - this.z0] }
  amico = null
  prende(e, chi) {
    const P = this.L.P, d = P.d, c = this.c, R = this.R; if (!P.attivo || d.caduta || this.occupato || P.volo) return 0; this.chi = chi; { const D = this.L.difesa, k = D?.riceve(e, chi); if (k != null) { this.ultimo = { difesa: D.esito, che: e.che }; return k } } const nome = e.dove === 'pancia' || e.dove === 'petto' ? e.dove : 'testa', vista = !this.attivo && e.da && { ...this.punto(nome) } // la testa che l'altro ha visto e mirato: quella disegnata
    if (!this.attivo) { if (I.Pelvis === undefined) return 0; this.attivo = true; this.x0 = d.x; this.z0 = d.z; this.y0 = P.neve(d.x, d.z); c.x = c.z = 0; c.y = c.suolo(0, 0); c.giro = PI - d.rotta; c.nuovo = true; c.cade = c.leva = null; R.A = null; R.giu = R.lev = false; R.cede = null; R.vx = P.vx; R.vz = P.vz; R.barcolla = 0; R.va('sta'); c.riposo(); c.vx = c.vz = 0; c.quadro(1 / 60, -1); this.eredita(P.passi); this.k = 0 }
    if (vista) { const q = this.punto(nome); for (const a of ['x', 'y', 'z']) { const s = q[a] - vista[a]; e.da[a] += s; e.a[a] += s } } // il corpo coi muscoli parte qualche centimetro più in là di quello disegnato: le nocche lo seguono
    const lato = Math.sign(Math.sin(gira(Math.atan2(-e.x, -e.z) - c.giro))) || 1, k = e.da ? this.toccato(e.da, e.a, 0.04) : null, punto = k?.punto ?? e.dove, zona = ZONA[punto] ?? e.dove, testa = zona === 'testa', giu = R.prende({ ...e, dove: punto, parte: k?.lato || 0, lato, fermo: 0.05 }); this.ultimo = { punto, tocco: k, che: e.che }; if (testa) this.L.testaMia.colpo(e.che, e.x, e.z); this.presa = 0; if (R.vita < 0.9) this.tregua = 5; ferisci(d, { dove: testa ? 'viso' : 'busto', quanto: e.che === 'jab' ? 0.14 : 0.24, lato: -lato, sangue: testa && e.che !== 'jab' && R.vita < 0.75 }); this.L.scossa(e, 1); this.L.suoni(punto, e.che === 'jab' ? 0.6 : 0.95, this); this.L.suoni('verso', giu ? 1 : 0.6, this); vivo.manda('colpito', { chi: 'tu', rif: d, x: d.x, y: (d.y ?? 0) + 1.4, z: d.z, vx: e.x * 2, vz: e.z * 2, come: 'pugno', giu }); this.L.trema(giu ? 1 : 0.7, giu ? 260 : 140); return 0.06
  }
  /** I piedi restano dove li aveva il passo: quello a terra regge, quello in aria finisce la sua discesa. Poi i passi per non cadere li sceglie il corpo, uno alla volta. */
  eredita(W) {
    const c = this.c; W.fase = 0.08 // al ritorno si riparte coi due piedi a terra
    for (const i of [0, 1]) { const f = W.p[i], g = c.piedi[i], qui = c.casa(i, {}); g.x = g.x1 = f.x - this.x0; g.z = g.z1 = f.z - this.z0; g.g = g.g1 = PI - f.r; g.y = g.y1 = c.terra(g.x, g.z) + (f.giu ? 0 : f.su); if (!f.giu) c.passo(i, qui.x, qui.z, qui.g, 0.2, 0.03) }
  }
  /** I piedi li muove questo corpo, non il passo (pugni.js). */
  get comanda() { return this.attivo && !this.finito }
  terra(v) { super.terra(v); this.L.trema(0.9, 220); this.L.scossa({ x: 0, z: 0, giu: true }, 1) }
  fine() { this.finito = true; return true }
  /** Dopo il passo del pedone: il corpo con i muscoli dice dove sei. */
  passo(dt) {
    const P = this.L.P, d = P.d, R = this.R, c = this.c; if (!this.attivo) { this.tregua = Math.max(0, (this.tregua ?? 0) - dt); if (!this.tregua) R.vita = Math.min(R.pieno, R.vita + dt * 0.12); passa(R.mali, dt); return } if (!P.attivo || d.caduta) return this.smetti(true)
    if (!this.finito) { P.legato = 0.12; P.mira = null; c.x += d.x - (this.ux ?? d.x); c.z += d.z - (this.uz ?? d.z); if (R.lev || c.leva) R.ritmo = Math.max(R.ritmo, 1.35); R.passo(dt); d.x = this.ux = c.x + this.x0; d.z = this.uz = c.z + this.z0; d.y = P.neve(d.x, d.z); d.rotta = PI - c.giro; P.vx = P.vz = 0; d.v = 0; this.k = Math.min(1, this.k + dt * 14); c.quadro(dt, -1) } else { this.k -= dt * 5; c.x = d.x - this.x0; c.z = d.z - this.z0; c.quadro(dt, -1); if (this.k <= 0) return this.smetti() /* da qui i piedi sono già del passo */ }
    if (!this.finito) for (const i of [0, 1]) { // steso o mentre si rialza nessun piede è piantato
      const f = P.passi.p[i], g = c.piedi[i], era = f.giu; f.x = g.x + this.x0; f.z = g.z + this.z0; f.r = PI - g.g; f.giu = g.t >= 1 && !R.giu; f.t = 1; f.su = R.giu ? 0 : Math.max(0, g.y - c.terra(g.x, g.z)); f.becco = 0; if (f.giu && !era) P.posato(i, f, Math.hypot(c.vx, c.vz))
    }
    if (this.finito && !this.reso) { this.reso = true; P.vx = R.vx * 0.6; P.vz = R.vz * 0.6 }
  }
  smetti() { this.attivo = this.finito = this.reso = false; this.ux = undefined; this.k = 0; this.c.cade = this.c.leva = null; this.R.A = null; this.R.giu = false }
  /** Dalle ossa al fotogramma dello sciatore (x a destra, y in su, −z avanti). */
  disegna(F) {
    if (!this.attivo || !(this.k > 0)) return; const P = this.c.posa, p = P.P, R = P.R, k = this.k * this.k * (3 - 2 * this.k), c = this.c, d = this.L.P.d, g = c.giro - (PI - d.rotta), sg = Math.sin(g), cg = Math.cos(g), dy = c.y + this.y0 - this.quota, piega = P.piega, cp = Math.cos(piega), sp = Math.sin(piega), px = c.x + this.x0 - d.x, pz = c.z + this.z0 - d.z, sr = Math.sin(d.rotta), cr = Math.cos(d.rotta), ox = px * cr + pz * sr, oz = -(px * sr - pz * cr)
    const J = (n, o) => { const j = I[n] * 3; let x = p[j], y = p[j + 1], z = p[j + 2]; const y1 = y * cp - z * sp; z = y * sp + z * cp; o.set(-(x * cg + z * sg) + ox, y1 + dy, -(-x * sg + z * cg) + oz); return o }, D = (n, x, y, z, o) => { const j = I[n] * 4; o.set(x, y, z).applyQuaternion(Q.set(R[j], R[j + 1], R[j + 2], R[j + 3])); const y1 = o.y * cp - o.z * sp, z1 = o.y * sp + o.z * cp; return o.set(-(o.x * cg + z1 * sg), y1, -(-o.x * sg + z1 * cg)) }
    const H = this.H ??= Object.fromEntries('aS aD sS sD gS gD mS mD kS kD cS cD tS tD su fr te'.split(' ').map((n) => [n, V()])); for (const [o, n] of [['aS', 'L_Thigh'], ['aD', 'R_Thigh'], ['sS', 'L_UpperArm'], ['sD', 'R_UpperArm'], ['gS', 'L_Forearm'], ['gD', 'R_Forearm'], ['mS', 'L_Hand'], ['mD', 'R_Hand'], ['kS', 'L_Calf'], ['kD', 'R_Calf'], ['cS', 'L_Foot'], ['cD', 'R_Foot'], ['tS', 'L_Toe0'], ['tD', 'R_Toe0']]) J(n, H[o])
    const m = (o, v) => { o[0] += (v.x - o[0]) * k; o[1] += (v.y - o[1]) * k; o[2] += (v.z - o[2]) * k }; m(F.a, a.copy(H.aS).add(H.aD).multiplyScalar(0.5)); H.su.copy(H.sS).add(H.sD).multiplyScalar(0.5).sub(a).normalize(); D('Spine2', 0, 0, 1, H.fr); m(F.su, H.su); m(F.fr, H.fr); D('Head', 0, 0, 1, H.te); const lat = b.crossVectors(H.fr, H.su).normalize(), avanti = a.crossVectors(H.su, lat).normalize(), te = [Math.asin(Math.max(-1, Math.min(1, H.te.dot(H.su)))) * 57.3, Math.atan2(H.te.dot(lat), H.te.dot(avanti)) * 57.3]; F.te[0] += (Math.max(-60, Math.min(60, te[0])) - F.te[0]) * k; F.te[1] += (Math.max(-75, Math.min(75, te[1])) - F.te[1]) * k
    for (const [i, l] of [[0, 'S'], [1, 'D']]) { m(F.m[i], H['m' + l]); m(F.g[i], a.copy(H['s' + l]).add(H['m' + l]).multiplyScalar(-0.5).add(H['g' + l]).normalize()); m(F.p[i], H['c' + l]); m(F.gi[i], a.copy(H['a' + l]).add(H['c' + l]).multiplyScalar(-0.5).add(H['k' + l]).normalize()); m(F.sc[i], a.copy(H['t' + l]).sub(H['c' + l]).normalize()) }
  }
}

export class Lotta {
  constructor(P, comandi) { this.P = P; this.comandi = comandi; this.vivi = []; this.tu = new Tu(this); this.testaMia = new TestaMia(this); this.turno = null; this.spinta = V(); this.spintaV = V(); this.gelo = 0 }
  get scena() { return this.P.M.scena } get scena3() { return this.P.scena }
  /** Prende in mano una persona già sulla mira. Torna null se da lontano non ha ancora un corpo: allora vale la caduta di sempre. */
  prendi(tipo, q, az) {
    if (!q || protetto(q) || q.classe) return null; preparaBotte(this.S?.suono ?? az?.S?.suono); const L = this.vivi.filter((v) => !v.R.morto && !v.grave), G = this.gente = az?.S?.gente ?? this.S?.gente; this.az = az; const n = tipo === 'carabiniere' ? q.f : q; if (n?.lotta && !n.lotta.morto) return n.lotta
    if (tipo === 'festa') { const K = this.P.M.persone, p = K?.di(q); if (!p) return null; if (p.lotta && !p.lotta.morto) return p.lotta; if (q.stato === 'giu' || q.stato === 'via' || p.liv > 2) return null; this.aggancia(K); if (L.length >= MIE.insieme) return null; const v = new AlRifugio(this, p, K); this.vivi.push(v); return v }
    if (tipo !== 'gente' && tipo !== 'carabiniere' || !n || !G || L.length >= MIE.insieme) return null; this.agganciaPista(G, az); const C = G.corpi; let o = null
    if (tipo === 'carabiniere') { if (q.terra || q.tipo !== 'sci' || !(o = n.ossuto) || o.mix < 0.9) return null } else { if (n.azione && !n.azione.terra) { const p = C.pronti.get(n); if (!p || !disegnabile(p.g)) return null; if (n.ossuto) az.veri.lascia(n); n.azione = null; if (n.tel) n.tel.visible = false; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0); if (!n.corpoVero) { n.corpoVero = p; p.mix = 1; p.esce = false; C.usati++; n.corpo.add(p.g); C.anima(n, p, 1, 0) } } else if (n.azione) return null; o = n.corpoVero; if (!o || o.esce) return null; o.mix = 1; C.anima(n, o, 1, 0) }
    const v = new InPista(this, n, o); if (n.servizio) { const era = v.fine; v.u = q; q.terra = true; n.rialza ??= () => { n.azione = null }; const fa = () => { n.azione = null; q.terra = false; q.v = 0.5; q.x = n.x; q.z = n.z; q.yaw = n.yaw; q.attesa = 3; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0) }; n.rialza = fa } this.vivi.push(v); return v
  }
  /** Una riga sola negli altri: chi è in una lotta non lo muove nessun altro. */
  agganciaPista(G, az) { if (this.presoG === G) return; this.presoG = G; const veste = G.corpi.veste.bind(G.corpi), azione = G.azione; G.corpi.veste = (n, ...r) => (n.lotta ? undefined : veste(n, ...r)); G.azione = (n, dt, ...r) => (n.lotta ? undefined : azione(n, dt, ...r)); const p = az.panico, V_ = az.veri, B = G.butta.bind(G); G.butta = (n, ...r) => { n.lotta?.stacca(); return B(n, ...r) }; if (p) { const C = p.colpito.bind(p); p.colpito = (n, ...r) => { n.lotta?.stacca(); return C(n, ...r) }; const t = p.aTerra.bind(p); p.aTerra = (n, ...r) => (n.lotta ? 1 : t(n, ...r)) } if (V_) { const v = V_.veste.bind(V_), l = V_.lascia.bind(V_); V_.veste = (n, ...r) => (n.lotta ? undefined : v(n, ...r)); V_.lascia = (n) => { if (n.lotta) n.lotta.stacca(); l(n) } } }
  aggancia(K) { if (this.presoK === K) return; this.presoK = K; const s = K.scappa.bind(K), t = K.terra.bind(K); K.scappa = (p, dt) => (p.lotta ? p.lotta.passo(dt) : s(p, dt)); K.terra = (p, dt) => (p.lotta ? p.lotta.passo(dt) : t(p, dt)) }
  azzera() { if (this.presenti?.size) this.seguiTestimoni(true); for (const v of this.vivi) if (!v.morto) v.n ? v.via() : v.lascia('fugge'); this.vivi.length = 0; this.turno = null; if (this.tu.attivo) this.tu.smetti(); this.testaMia.azzera() }

  // La gente del rifugio riceve già «paura». Qui reagiscono solo gli
  // adulti fermi in pista, senza interrompere un soccorso o un'altra scena.
  testimoni(v) {
    const P = this.az?.panico, lista = this.gente?.lista
    if (!P?.haForma || !lista || P.livello > .1) return
    const centro = v.punto('petto', {}), d = this.P.d
    let telefono = null, migliore = Infinity, riprende = false, chiama = false, filmaQui = null
    const vicini = []
    for (const n of lista) {
      if (!n.vivo || n === v.n || protetto(n) || n.classe || n.serve || n.servizio || n.lotta || n.giu || n.recita) continue
      const x = n.x - centro.x, z = n.z - centro.z, l = Math.hypot(x, z)
      if (!(l < 15)) continue
      const rec = n.azione?.fa === 'filma'
      riprende ||= rec
      chiama ||= n.azione?.fa === 'telefona'
      if (n.azione && !(rec && this.presenti?.get(n)?.v === v)) continue
      if (n.stato !== 'fermo' || n.fai === 'seduto' || n.diverbio || n.addosso?.tiro || !P.haForma(n)) continue
      const vicino = Math.min(l, Math.hypot(n.x - d.x, n.z - d.z)) < 3.2
      const fronte = -(x * Math.sin(n.yaw) + z * Math.cos(n.yaw)) / (l || 1)
      if (!vicino && fronte < .1) continue
      const occhi = V().set(n.x, (n.y ?? this.P.M.altezza(n.x, n.z)) + 1.6, n.z)
      if (this.vistaLibera(occhi, centro) < occhi.distanceTo(centro)) continue
      if (rec) filmaQui = n
      else if (vicino) vicini.push({ n, l })
      else {
        const costo = l - 3 * fronte + Math.random()
        if (costo < migliore) { migliore = costo; telefono = n }
      }
    }
    const attivi = this.presenti ??= new Map()
    for (const { n } of vicini.sort((a, b) => a.l - b.l).slice(0, 2)) {
      const via = this.scostati(n, centro)
      if (via && P.schiva(n, via)) attivi.set(n, { a: n.azione, v, centro })
    }
    const avvisa = v.R.giu || v.R.cede || v.R.presi > 1
    if (avvisa) telefono ??= filmaQui
    if (!telefono || chiama || v.segnalato || (!avvisa && (v.filmato || riprende))) return
    // Non usare la posizione dell'ultimo sparo di Panico né le sue battute.
    const a = P.comincia(telefono, avvisa ? 'telefona' : 'filma', { muto: true, chiamato: true, senza: telefono.azione?.senza })
    if (!a) return
    if (!avvisa) v.filmato = true
    attivi.set(telefono, { a, v, centro })
  }

  scostati(n, centro) {
    const d = this.P.d
    const da = Math.atan2(n.x - (centro.x + d.x)/2, n.z - (centro.z + d.z)/2)
    const lato = Math.sin(n.yaw - da) > 0 ? 1 : -1
    for (const delta of [0, .7, -.7, 1.2, -1.2]) {
      const x = Math.sin(da + lato*delta), z = Math.cos(da + lato*delta)
      const manca = tra(.75, 1.15)
      if (this.spazio(n, x, z, manca)) return { x, z, manca, passo: tra(1.9, 2.8), forte: 0 }
    }
  }

  spazio(n, x, z, manca) {
    const M = this.P.M, d = this.P.d, X = n.x + x*manca, Z = n.z + z*manca
    if (M.barriere?.tocca(n.x, n.z, X, Z) || Math.hypot(X-d.x, Z-d.z) < 1) return false
    for (const o of this.gente.lista) if (o !== n && o.vivo) {
      const t = Math.max(0, Math.min(manca, (o.x-n.x)*x + (o.z-n.z)*z))
      if (t > 0 && Math.hypot(o.x-n.x-x*t, o.z-n.z-z*t) < .95) return false
    }
    for (const q of this.az.giochi?.cubi?.lista ?? []) if (!q.rotto && Math.hypot(X-q.x, Z-q.z) < 1.5) return false
    for (const t of [.5, 1]) {
      const u = n.x + x*manca*t, w = n.z + z*manca*t
      if (M.urto?.(u, w) || this.P.muro?.(u, w) || Math.abs(M.altezza(u, w)-n.y) > .45) return false
    }
    return true
  }

  seguiTestimoni(fine = false) {
    for (const [n, { a, v, centro }] of this.presenti) {
      if (!n.vivo || n.azione !== a || protetto(n) || n.classe || n.lotta) { this.presenti.delete(n); continue }
      const J = a.salta
      if (J && J.manca > J.fatto && !this.spazio(n, J.x, J.z, J.manca - J.fatto)) J.manca = J.fatto
      // Un telefono all'orecchio, una sola segnalazione sul punto visto.
      if (!fine && a.fa === 'telefona' && !v.segnalato && n.tel?.visible && a.w[PAURA.telA] + a.w[PAURA.telB] > .9) {
        this.az.carabinieri?.chiamata?.([centro.x, centro.z])
        v.segnalato = true
      }
      const smette = a.fa === 'filma' && (v.morto || v.R.fase === 'scappa' || Math.hypot(n.x-this.P.d.x, n.z-this.P.d.z) < 2)
      if (!fine && !smette && a.t < a.dura - .12) continue
      this.presenti.delete(n)
      if (J && n.q) this.gente.postoQui?.(n)
      this.az.panico.calmato(n, a)
    }
  }

  /** Un colpo andato a segno su v: il sangue, e se era l'ultimo. */
  pesta(v, C, w, d, zona = C.dove) {
    this.testimoni(v)
    v.capo ??= new Testa(v); if (zona === 'testa') v.capo.colpo(C.che, d.x, d.z)
    if (v.R.presi > 6 && v.botte?.morto && C.che !== 'calcio') return false; const B = v.botte ??= new Pestaggio(v, this.az); if (!B.colpo(C.che, zona, d.x, d.z)) return false
    B.muore(); v.R.muore(w[0], w[1]); v.spento(); if (this.turno === v) this.turno = null; this.suoni('rantolo', 1, v); return true
  }
  passo(S, dt) {
    if (this.presenti?.size) this.seguiTestimoni()
    this.S = S; this.gente = S.gente; const L = this.vivi; { let n = 0; for (let i = L.length - 1; i >= 0; i--) { const v = L[i]; v.botte?.passo(dt); if ((v.R.morto || v.grave) && v.n && !v.morto) { n++; const l = Math.hypot(v.n.x - this.P.d.x, v.n.z - this.P.d.z); if (l > 150 || (l > 9 && n > MIE.morti && v.dietro())) v.via() } } } for (let i = L.length - 1; i >= 0; i--) { const v = L[i]; if (!v.morto && v.n) { if (!v.n.vivo) v.stacca(); else { v.passo(dt); if (!v.R.giu && v.c?.piedi) this.P.M.persone?.orme?.piedi(v.c, (o) => v.fuori(o), dt) } } else if (!v.morto && v.p && !v.R.giu) this.P.M.persone?.orme?.piedi(v.c, (o) => v.fuori(o), dt); if (v.morto) L.splice(i, 1) } this.tu.passo(dt); this.testaMia.passo(dt)
    const s = this.spinta, q = this.spintaV; q.addScaledVector(s, -210 * dt).multiplyScalar(Math.exp(-dt * 17)); s.addScaledVector(q, dt); const giu = this.tu.giu ? 1 : this.chi && !this.chi.morto && this.chi.R.giu && this.lato > 0.3 ? 0.6 : 0; this.bassa = (this.bassa ?? 0) + (giu - (this.bassa ?? 0)) * (1 - Math.exp(-dt * (giu ? 4 : 2)))
  }
  /** La camera sente il colpo: un cenno nel verso del pugno, che torna da solo. */
  scossa(e, tuo = 0) { const k = tuo ? 1.15 : { jab: 0.35, diretto: 0.75, gancio: 0.85, corpo: 0.6, spinta: 0.5, calcio: 0.65 }[e.che] ?? 0.5; this.spintaV.x += (e.x + (e.latoCam ?? 0) * -e.z) * k * 0.9; this.spintaV.z += (e.z + (e.latoCam ?? 0) * e.x) * k * 0.9; this.spintaV.y -= (e.giu ? 1.2 : 0.3) * k }
  /** Tratto libero dal petto fino alla camera. Anche il punto finale
   * conta, specie se ci si sta spostando di lato accanto a uno spigolo. */
  vistaLibera(centro, occhio) {
    const P = this.P, M = P.M, D = centro.distanceTo(occhio)
    const n = Math.ceil(D / .18)
    for (let i = 1; i <= n; i++) {
      const t = i / n, x = centro.x + (occhio.x - centro.x) * t, z = centro.z + (occhio.z - centro.z) * t
      const y = centro.y + (occhio.y - centro.y) * t
      if (P.calp?.pronto
        ? P.calp.tocca(x, y, z) || M.paesaggio?.sagome?.cima(x, z) > y - .2
        : P.muro?.(x, z) && y < M.altezza(x, z) + 3.5) return Math.max(0, t * D - .24)
    }
    return D
  }
  /** La spalla che parte detta il lato anche a vuoto. Durante la serie
   * tieni il lato scelto finché il muro non toglie la visuale. */
  regia(pos, mira, dt = 1 / 60) {
    const P = this.P, d = P.d, pugni = P.pugni, C = pugni?.C
    const tiro = C && pugni.u < C.M.fine && !d.caduta && !this.tu.giu
    const v = tiro ? pugni.chi?.v : this.chi
    const q = v && !v.morto && v.R.fase !== 'scappa' && v.R.fase !== 'vattene' ? v.punto('pancia', this.q ??= {}) : null
    const l = q ? Math.hypot(q.x - d.x, q.z - d.z) : Infinity, vicino = l < 3.4
    const si = tiro || vicino ? Math.min(1, (P.quiete ?? 1) * 2.5) : 0
    const prima = this.lato ?? 0
    const ritmo = tiro ? 3.6 / Math.max(.15, C.M.arriva ?? .22) : si ? 4 : 4.8
    this.lato = prima + (si - prima) * (1 - Math.exp(-dt * ritmo))
    const k = this.lato * this.lato * (3 - 2 * this.lato)
    const y = P.corpoY ?? d.y ?? 0
    const centro = (this.centroCam ??= V()).set(d.x, y + 1.26, d.z)
    if (k > .003) {
      const alto = P.scena.verticale, yaw = P.yaw, g = alto ? .92 : 1.28
      const D = (alto ? 4.1 : 3.25) + (vicino ? .5 * Math.max(0, l - 1) : 0)
      const x = vicino ? (q.x + d.x) / 2 : d.x + .46 * Math.sin(d.rotta)
      const z = vicino ? (q.z + d.z) / 2 : d.z - .46 * Math.cos(d.rotta)
      const mezzo = this.mezzo ??= V()
      a.set(x, y + 1.13, z)
      if (prima < .04 || mezzo.distanceToSquared(a) > 16) mezzo.copy(a)
      else mezzo.lerp(a, 1 - Math.exp(-dt * 10))
      const metti = lato => {
        const r = yaw - lato * g, X = mezzo.x - Math.sin(r) * D, Z = mezzo.z + Math.cos(r) * D
        return a.set(X, Math.max(y + 1.62 - .5 * D * Math.sin(P.alza ?? 0), P.M.altezza(X, Z) + .7), Z)
      }
      const inizio = prima < .04 || !this.fianco
      let lato = inizio ? (tiro && C.mano === 0 ? -1 : 1) : this.fianco
      const libero = this.vistaLibera(centro, metti(lato))
      if (libero < D - .15 && this.vistaLibera(centro, metti(-lato)) > libero + (inizio ? .1 : .65)) lato *= -1
      this.fianco = lato
      this.orbita = inizio ? lato : this.orbita + (lato - this.orbita) * (1 - Math.exp(-dt * 7))
      pos.lerp(metti(this.orbita), k)
      mira.lerp(mezzo, k)
    }
    pos.addScaledVector(this.spinta, .7); mira.add(this.spinta)
    if (this.bassa > .01) { mira.y -= .45 * this.bassa; pos.y -= .22 * this.bassa }
    // Controlla la posizione già miscelata, compresa la scossa al contatto.
    if (k > .003 || this.spinta.lengthSq() > .000001 || this.bassa > .01) {
      const D = centro.distanceTo(pos), libero = this.vistaLibera(centro, pos)
      const prima = this.limiteCam ?? D
      this.limiteCam = Math.min(libero, prima + (D - prima) * (1 - Math.exp(-dt * 7)))
      if (this.limiteCam < D) pos.lerp(centro, 1 - this.limiteCam / D)
      // Scena.inquadra interpola dalla posizione precedente. Se quel tratto
      // taglia l'angolo del muro, riparti sullo stesso raggio già verificato.
      const precedente = P.scena?.pos
      if (precedente?.isVector3 && !P.scena.salta && precedente.distanceToSquared(pos) > .01) {
        const tratto = precedente.distanceTo(pos)
        const disponibile = this.vistaLibera(pos, precedente)
        if (disponibile < tratto) precedente.lerp(pos, 1 - disponibile / tratto)
      }
    } else this.limiteCam = null
  }
  trema(f, ms) { this.comandi?.trema?.(f, ms) }
  /** Cade: la neve si alza dove arriva il peso, e si sente. */
  cade(v, forza) {
    const q = v.punto('pancia', {}), k = Math.min(1, forza / 4), sp = this.P.scena?.fxAp?.sp, y = this.P.M.altezza(q.x, q.z); this.suoni('tonfo', 0.5 + 0.5 * k, v); if (v.p || !sp) return
    for (let i = 0; i < MIE.sbuffi; i++) { const a = tra(0, 6.28), r = tra(0.1, 0.45); sp.lancia(q.x + Math.cos(a) * r, y + 0.04, q.z + Math.sin(a) * r, Math.cos(a) * tra(0.4, 1.9) * (0.5 + k), tra(0.3, 1.5) * (0.5 + k), Math.sin(a) * tra(0.4, 1.9) * (0.5 + k), i % 4 ? tra(0.01, 0.026) : tra(0.1, 0.2), i % 4 ? GRANELLO : NUVOLA, y - 0.04, 0.7) } this.P.scena?.fxAp?.impronta?.premi?.(q.x - 0.25, y + 0.05, q.z, q.x + 0.25, y + 0.05, q.z, 0.24, 0.05 * k + 0.02, 0.05 * k + 0.035); this.P.scena?.fxAp?.impronta?.aggiorna?.()
  }
  suoni(che, k = 1, v) {
    const s = this.S?.suono; if (!s?.c) return; const q = v === this.tu || !v ? { x: this.P.d.x, z: this.P.d.z } : v.punto('petto', {}), l = Math.hypot(q.x - this.P.d.x, q.z - this.P.d.z); if (suonaBotta(s, che, k, l, v === this.tu ? !this.testaMia.fuori[0] : !!v?.o && !v.o.nuda && !v.o.C?.berretto)) return; k /= 1 + l / 7; const r = 0.92 + 0.16 * Math.random(), so = (b, ...a) => s.soffio(b, ...a)
    if (che === 'stoffa') { so(s.buf, 'bandpass', 950 * r, 0.16 * k, 0.12); so(s.buf, 'lowpass', 400, 0.3 * k, 0.09) } else if (che === 'fendente') so(s.buf, 'bandpass', (700 + 500 * k) * r, 0.13 * k, 0.12)
    else if (che === 'verso') { const f = (v?.o?.C?.donna ? 230 : 128) * r; s.nota(f, 0.1, 0.10 * k); s.nota(f * 0.8, 0.13, 0.09 * k, 0.05); so(s.buf, 'bandpass', f * 5.2, 0.22 * k, 0.14); so(s.buf, 'bandpass', f * 9, 0.1 * k, 0.11) } // l'aria che esce
    else if (che === 'rantolo') { const f = v?.o?.C?.donna ? 1500 : 1050; so(s.buf, 'bandpass', f * r, 0.13 * k, 0.75); s.nota((v?.o?.C?.donna ? 190 : 104) * r, 0.5, 0.05 * k, 0.08); so(s.buf, 'lowpass', 500, 0.16 * k, 0.9) } // l'ultima aria
    else if (che === 'fiato') so(s.buf, 'bandpass', 1300 * r, 0.07 * k, 0.2); else if (che === 'attacco') { s.nota(1450 * r, 0.02, 0.09 * k); so(s.buf, 'highpass', 2600, 0.2 * k, 0.03); so(s.buf, 'bandpass', 900, 0.2 * k, 0.05) }
    else if (che === 'plastica') { so(s.buf, 'bandpass', 2300 * r, 0.3 * k, 0.03); so(s.buf, 'bandpass', 880 * r, 0.26 * k, 0.05); s.nota(540 * r, 0.03, 0.07 * k) }
    else if (che === 'muro') { so(s.buf, 'lowpass', 300, 0.7 * k, 0.12); s.nota(88 * r, 0.12, 0.3 * k) } else if (che === 'tonfo') { so(s.buf, 'lowpass', 260 * r, 0.9 * k, 0.17); s.nota(47, 0.24, 0.4 * k); so(s.grani, 'lowpass', 1200 * r, 0.42 * k, 0.34); setTimeout(() => so(s.grani, 'bandpass', 1900, 0.12 * k, 0.25), 90) }
  }
}
export { GROSSO }
