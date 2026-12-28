// La marmotta gonfiabile della festa: il vento la strappa agli ormeggi e rotola giù per la pista. Chi la tocca la sgonfia; se nessuno la prende resta impigliata più in basso.
// Rimbalza sopra la gente, non la travolge: è piena d'aria. Fatto «marmotta»: { stato: 'scappa'|'passa'|'presa'|'impigliata'|'trovata', x, y, z, vx, vy, vz, premio }.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bastone, conCalma, pezzo, scolpisci, uovo } from './scolpito.js'
import { materiale } from './strane-forme.js'
import { limita, liscio } from './aereo-volo.js'
const { PI, sin, cos, hypot, min, max } = Math, RAGGIO = 1.65, G = 5.2, Q = new THREE.Quaternion(), W = new THREE.Vector3()

/** Solo numeri: una palla leggera che scende lungo una pista, spinta dal vento. */
export class Gonfia {
  constructor({ M, vie, v, s, soffio, caso, gente }) { Object.assign(this, { M, vie, v, s, soffio, caso, gente }); const p = vie.punto(v, s, 0); this.x = p.x; this.z = p.z; this.y = M.altezza(p.x, p.z) + RAGGIO; this.vx = p.tx * 9; this.vz = p.tz * 9; this.vy = 4; this.t = 0; this.resto = 0; this.botte = 0; this.schiaccia = 0; this.o = {}; this.lato = 0; this.passata = false }
  passo(dt, d) { this.t += dt; this.resto += min(dt, 0.25); while (this.resto >= 1 / 60) { this.resto -= 1 / 60; this.tick(1 / 60, d) } }
  tick(dt, d) {
    const { o, vie, v } = this; this.s = vie.segui(v, this.s, this.x, this.z, 8); const mio = vie.segui(v, this.s, d.x, d.z, 60), avanti = this.s - mio; if (avanti > 14) this.passata = true
    // arriva da monte più svelta di chi scia, poi rallenta: davanti si vede bene e si può raggiungere
    const voglio = this.passata ? limita(10.5 - avanti * 0.055, 6, 10) : limita((d.v ?? 0) + 5, 10, 21); vie.punto(v, min(v.lunga - 1, this.s + 9), this.lato, o)
    const ux = o.x - this.x, uz = o.z - this.z, l = hypot(ux, uz) || 1, w = this.soffio(this.x, this.z, 3), k = this.aria ? 0.7 : 1.9; this.vx += ((ux / l * voglio + w[0] * 0.18) - this.vx) * k * dt; this.vz += ((uz / l * voglio + w[2] * 0.18) - this.vz) * k * dt; this.vy -= G * dt
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; const q = this.M.altezza(this.x, this.z) + RAGGIO; this.schiaccia = max(0, this.schiaccia - dt * 3); this.aria = this.y > q + 0.1
    if (this.y <= q) { this.y = q; const giu = max(0, -this.vy); this.vy = min(4.4, giu * 0.4 + 1.2 + 2 * this.caso()); this.lato = (this.caso() - 0.5) * min(12, v.w * 0.5); this.schiaccia = min(1, 0.35 + giu * 0.09); this.botte++; if (this.gente(this.x + this.vx * 0.9, this.z + this.vz * 0.9, 5)) this.vy = 7; this.tocco = true } // c'è qualcuno davanti: lo scavalca
  }
  get finita() { return this.s > this.v.lunga - 12 || this.t > 95 }
}

export class Marmotta {
  constructor(R) { this.R = R; this.id = 'marmotta'; this.peso = 1.4; this.riposo = 1300; this.stato = 'no'; this.pelle = null }
  get attivo() { return this.stato !== 'no' }
  adatto(k) { return k.notte < 0.55 && !['bufera', 'nebbia'].includes(k.tempo) && k.zona === 'pista' && !k.d.aria }
  inizia(k) {
    const { R } = this, q = R.vie.qui(k.d.x, k.d.z, 260); if (!q || q.s < 75) return false; const da = q.s - 70; if (!R.vie.sgombra(q.v, da, min(q.v.lunga, q.s + 260))) return false
    this.p = new Gonfia({ M: R.M, vie: R.vie, v: q.v, s: da, soffio: (x, z, h) => R.soffio(x, z, h), caso: R.caso, gente: (x, z, r) => R.gente(x, z, r) }); this.stato = 'corre'; this.t = 0; this.chiamato = false; this.detto = false; this.dici('scappa'); return true
  }
  dici(stato, altro = {}) { const p = this.p ?? this.pelle; this.R.manda('marmotta', { stato, x: p.x, y: p.y ?? this.R.M.altezza(p.x, p.z), z: p.z, vx: p.vx ?? 0, vy: p.vy ?? 0, vz: p.vz ?? 0, ...altro }) }
  passo(dt, k) {
    const d = k.d; if (this.pelle) { const s = this.pelle, D = hypot(d.x - s.x, d.z - s.z); s.eta += dt; if (!s.trovata && k.interagisce && D < 3.5 && (d.v ?? 0) < 7) { s.trovata = true; this.dici('trovata', { premio: 5 }); this.R.scrivi = true } if ((s.eta > 700 || s.trovata) && D > 200) this.pelle = null }
    if (this.stato === 'no') return; this.t += dt; const p = this.p
    if (this.stato === 'corre') {
      p.passo(dt, d); if (p.passata && !this.detto) { this.detto = true; this.dici('passa') }
      const D = hypot(p.x - d.x, p.z - d.z), alto = p.y - (d.y ?? p.y)
      if (k.puoToccare && D < RAGGIO + 0.9 && alto < 3.6 && this.t > 1) { this.stato = 'fischia'; this.t = 0; this.su = { x: p.x, y: p.y, z: p.z, a: Math.atan2(p.vx, p.vz) }; this.dici('presa', { premio: p.t < 25 ? 20 : 14 }) }
      else if (p.finita || D > 520) { this.stato = 'no'; this.pelle = { ...this.bordo(p), giro: this.R.caso() * 6, eta: 0, trovata: false }; this.dici('impigliata'); this.p = null; this.R.scrivi = true }
    } else if (this.stato === 'fischia') { // sgonfiandosi parte a razzo, gira due volte in tondo e cade come uno straccio
      const u = min(1, this.t / 3.4), a = this.su.a + u * 13, r = 7 * sin(u * PI); p.x = this.su.x + r * sin(a) + 9 * u * sin(this.su.a); p.z = this.su.z + r * cos(a) + 9 * u * cos(this.su.a); const q = this.R.M.altezza(p.x, p.z); p.y = max(q + 0.2, this.su.y + 9 * sin(u * PI) * (1 - 0.3 * u) + 0.8 * sin(u * 40) - (this.su.y - q - 0.2) * liscio(0.6, 1, u)); this.vuoto = u
      if (u >= 1) { this.stato = 'no'; this.pelle = { x: p.x, z: p.z, giro: a, eta: 0, trovata: true }; this.p = null; this.R.scrivi = true }
    }
  }
  /** Dove resta impigliata: sull'orlo della pista, non in mezzo. */
  bordo(p) { const { M } = this.R, o = {}; for (let r = 0; r < 40; r += 3) for (const l of [-1, 1]) { this.R.vie.punto(p.v, min(p.s, p.v.lunga - 3), l * (p.v.w / 2 + r), o); if (M.piste.vicina(o.x, o.z, {}).margine < -1 && !M.urto(o.x, o.z)) return { x: o.x, z: o.z } } return { x: p.x, z: p.z } }
  crea() { this.g = new THREE.Group(); this.g.name = 'marmotta-gonfiabile'; this.g.userData.inAria = true; this.dentro = new THREE.Mesh(forma(), materiale('liscia')); this.dentro.castShadow = this.dentro.receiveShadow = true; this.g.add(this.dentro); this.R.scena.add(this.g); this.gira = new THREE.Quaternion() }
  disegna(dt, camera) {
    const p = this.p, s = this.pelle, q = p ?? s; if (!q) { if (this.g) this.g.visible = false; return } if (!this.g) this.crea(); const g = this.g, D = hypot(q.x - camera.position.x, q.z - camera.position.z); g.visible = D < 700; if (!g.visible) return
    if (p) { const v = hypot(p.vx, p.vz) || 1; W.set(p.vz / v, 0, -p.vx / v); this.gira.premultiply(Q.setFromAxisAngle(W, (this.stato === 'fischia' ? 9 : v / RAGGIO * 0.55) * dt)); this.dentro.quaternion.copy(this.gira); g.rotation.set(0, 0, 0); g.position.set(p.x, p.y, p.z); const u = this.stato === 'fischia' ? 1 - 0.72 * this.vuoto : 1, c = p.schiaccia; g.scale.set(u * (1 + 0.16 * c), u * (1 - 0.24 * c), u * (1 + 0.16 * c)); if (p.tocco) { p.tocco = false; if (D < 120) for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; this.R.polvere?.lancia(p.x + sin(a), p.y - RAGGIO + 0.1, p.z + cos(a), sin(a) * 2.5, 1 + this.R.caso() * 1.5, cos(a) * 2.5, 0.3) } } }
    else { g.position.set(s.x, this.R.M.altezza(s.x, s.z) + 0.10, s.z); g.rotation.set(0, s.giro, 0); g.scale.set(1.25, 0.11, 1.15); this.dentro.quaternion.setFromAxisAngle(W.set(1, 0, 0), -1.35) }
  }
  chiudi() { this.stato = 'no'; this.p = null; if (this.g) this.g.visible = false }
  salva() { const s = this.pelle; return s ? { x: +s.x.toFixed(2), z: +s.z.toFixed(2), giro: +s.giro.toFixed(2), eta: Math.round(s.eta), trovata: s.trovata } : null }
  riprendi(q) { if (Number.isFinite(q?.x) && Number.isFinite(q?.z) && q.eta < 700 && !this.R.M.urto(q.x, q.z)) this.pelle = { x: q.x, z: q.z, giro: +q.giro || 0, eta: +q.eta || 0, trovata: !!q.trovata } }
}
const forma = conCalma(() => { // gonfiata: corpo a pera, testa larga e bassa col muso avanti, guance chiare, orecchie piccole di lato, cuciture e valvola
  const M = '#a3713f', C = '#ecd5a8', S = '#5f3c20', P = [uovo([0, -0.55, -0.02], [1.10, 1.08, 1.0], { colore: M }), uovo([0, 0.15, 0.02], [0.86, 0.80, 0.78], { colore: M }), uovo([0, -0.45, 0.42], [0.76, 0.92, 0.68], { colore: C }), uovo([0, 1.05, 0.10], [0.78, 0.56, 0.80], { colore: M }), uovo([0, 1.36, -0.05], [0.56, 0.24, 0.62], { colore: S }), uovo([0, 0.94, 0.86], [0.40, 0.30, 0.38], { colore: C }), uovo([0, 1.10, 0.92], [0.24, 0.17, 0.36], { colore: M })]
  for (const l of [-1, 1]) P.push(uovo([l * 0.48, 0.86, 0.48], [0.36, 0.32, 0.38], { colore: C }), uovo([l * 0.70, 1.36, -0.14], [0.13, 0.17, 0.11], { colore: S, k: 0.06 }), bastone([l * 0.90, 0.10, 0.18], [l * 0.52, -0.22, 0.98], 0.22, 0.17, { colore: M }), uovo([l * 0.48, -0.22, 1.05], [0.17, 0.14, 0.17], { colore: S }), uovo([l * 0.66, -1.50, 0.50], [0.34, 0.20, 0.58], { colore: S })); P.push(bastone([0, -1.10, -0.85], [0, -0.95, -1.55], 0.26, 0.33, { colore: M }), uovo([0, -0.92, -1.72], [0.30, 0.30, 0.26], { colore: S }))
  const palla = (r, c, x, y, z, s = [1, 1, 1]) => pezzo(new THREE.SphereGeometry(r, 22, 16), c, 0, 0, [x, y, z], [0, 0, 0], s), O = [scolpisci(P, { da: [-1.45, -1.85, -2.15], a: [1.45, 1.75, 1.5], passo: [0.095, 0.095, 0.095], k: 0.17, ombra: 0.3 }), palla(0.12, '#1c1c20', 0, 1.13, 1.27, [1.25, 0.8, 0.7])]
  for (const l of [-1, 1]) O.push(palla(0.115, '#17171b', l * 0.40, 1.22, 0.74), palla(0.035, '#ffffff', l * 0.38, 1.27, 0.845), pezzo(new THREE.CapsuleGeometry(0.055, 0.12, 4, 10), '#fffaf0', 0, 0, [l * 0.06, 0.68, 1.15], [-0.1, 0, 0], [1, 1, 0.55]))
  O.push(pezzo(new THREE.TorusGeometry(0.80, 0.10, 12, 44), '#e8762a', 0.05, 0, [0, 0.50, 0.08], [PI / 2 - 0.12, 0, 0], [1, 1, 1]), pezzo(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 16), '#e8762a', 0, 0, [0.35, -0.55, -1.04], [-PI / 2, 0, 0])); return mergeGeometries(O)
})
