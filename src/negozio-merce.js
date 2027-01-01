// La merce del negozio: ogni sci, tavola, scarpone, casco, occhiale e bastoncino appeso è quello vero dell'armadio, lo stesso che poi hai addosso.
// Si costruisce un pezzo alla volta quando ci si avvicina e si rende tutto quando si va via. I muri sono in negozio-casa.js.
import * as THREE from 'three'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { TAVOLE, formaSci, formaTavola } from './attrezzi-grafiche.js'
import { attaccoTavola, geometriaAttrezzo, geometriaBastone } from './attacchi.js'
import { ATTACCHI, PASSO } from './tavola-3d.js'
import { foglioScarpone } from './scarponi.js'
import { Scarpa, caratteri, lasciaFoglio, prendiFoglio } from './attrezzatura.js'
import { RACCHETTE } from './bastoncini.js'
import { ARMADIO } from './progressi.js'
import { casco, occhiali } from './caschi.js'
import { copricapo, copricapoPiano, COPRICAPI } from './copricapi.js'
import { qualita, calma } from './qualita.js'
import { POSTO } from './negozio-misure.js'
import { REPARTI } from './negozio-reparti.js'

const P2 = Math.PI / 2, R = Math.PI / 180, VICINO = 26, SPARISCE = 40, LONTANO = 70
/** Quello che è in vetrina adesso: lo cerca chi fa la spesa (negozio.js). */
export const NEGOZIO = { merce: null }

/** Un capo da solo, coi piedi a zero e il davanti verso +z. Torna { g, via }: `via` rende i fogli dei disegni. */
export function pezzo(fila, id, livello = 1) {
  const g = new THREE.Group(), fogli = [], materie = [], maglia = (geo, m) => { const o = new THREE.Mesh(geo, m); o.receiveShadow = true; o.userData.fatto = o.userData.senzaUrto = true; if (geo.morphAttributes.position) o.morphTargetInfluences = geo.morphAttributes.position.map(() => 0); return o }
  const materia = (foglio, o = {}) => { const m = materiaAttrezzi(foglio, { neve: 0, consumo: 0.06, ...o }); materie.push(m); return m }, disegno = (quale) => { const q = prendiFoglio(quale, livello); fogli.push(q); return q.t }
  if (fila === 'sci') { // il paio in piedi, dorso in fuori
    const F = formaSci(id), m = materia(disegno(id)), geo = geometriaAttrezzo(id, livello)
    for (const s of [-1, 1]) { const o = maglia(geo, m), p = new THREE.Group(); o.rotation.x = P2; o.position.y = F.dietro; p.add(o); p.position.x = s * 0.082; g.add(p) }
  } else if (fila === 'racchette') {
    const Q = RACCHETTE[id], da = Q?.da ?? 'cresta', m = materia(disegno(da)), geo = geometriaBastone(da, livello, Q)
    for (const s of [-1, 1]) { const o = maglia(geo, m); o.position.set(s * 0.055, 0, 0); g.add(o) }
  } else if (fila === 'tavola') {
    const F = formaTavola(id), D = TAVOLE[id], m = materia(disegno(id)), p = new THREE.Group(); p.add(maglia(geometriaAttrezzo(id, livello), m))
    for (const i of [0, 1]) { const s = i ? 1 : -1, a = maglia(attaccoTavola(s, livello, D.c1, D.c2, F.alto < 0.01), m); a.position.set(0, F.alto * 1.025, s * PASSO); a.rotation.y = -(90 - ATTACCHI[i]) * R; p.add(a) }
    p.rotation.x = P2; p.position.y = F.dietro; g.add(p)
  } else if (fila === 'scarponi' || fila === 'morbidi') {
    const molle = fila === 'morbidi', m = materia(null, { scritte: true, consumo: 0.04 }), U = m.userData.U; U.uScritte.value = foglioScarpone(id); U.uPieghe.value = 0.1; U.uSnodo.value.set(0.186, 0.048, molle ? 0 : 1)
    for (const s of [-1, 1]) { const o = new Scarpa(s, m, molle); o.forma(id, livello, false); o.ganci(0); o.position.set(s * 0.085, 0, 0); o.rotation.y = Math.PI - s * 0.16; g.add(o) } // la punta guarda verso chi compra
  } else {
    const q = ARMADIO[fila].find((c) => c.id === id), d = new THREE.Group()
    if (fila === 'occhiali') d.add(occhiali(q.occhiali.tipo, q.occhiali.colori, livello)); else { const c = q.casco ?? ARMADIO.testa[0].casco; d.add(casco(c.tipo, c.colori, livello)); if (COPRICAPI[id]) d.add(copricapo(id, livello).clone()) }
    d.rotation.y = Math.PI; g.add(d); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()); d.position.set(-c.x, -b.min.y, -c.z)
  }
  return { g, via() { for (const f of fogli) lasciaFoglio(f); for (const m of materie) m.dispose() } }
}

export class NegozioMerce {
  constructor(casa) { this.casa = casa; this.G = new THREE.Group(); this.G.name = 'Merce del negozio'; this.G.position.set(POSTO.x, POSTO.y, POSTO.z); this.G.rotation.y = POSTO.giro; this.G.visible = false; casa.add(this.G); this.pezzi = new Map(); this.giro = 0 }
  chiave(fila, id) { return fila + ':' + id }
  /** dietro: chi guarda sta dietro la casa, da lì le vetrine non si vedono. */
  distanza(d, dietro = false) {
    this.G.visible = d < SPARISCE && !dietro && this.pezzi.size > 0
    if (d < VICINO && !this.lavoro && !this.finita) this.lavoro = this.riempi().catch((e) => { console.warn('[negozio]', e); this.finita = true }).finally(() => { this.lavoro = null })
    if (d < SPARISCE) NEGOZIO.merce = this; else if (d > LONTANO && this.pezzi.size) this.svuota()
  }
  async riempi() {
    const giro = ++this.giro, livello = qualita.nome === 'ultra' || qualita.nome === 'alta' ? 1 : 2; await caratteri
    for (const r of REPARTI) for (const c of r.capi) {
      if (this.pezzi.has(this.chiave(r.fila, c.id))) continue; await calma(); if (giro !== this.giro) return
      if (r.fila === 'testa' && COPRICAPI[c.id]) for (const f = copricapoPiano(c.id, livello); !f.next().done;) { await calma(); if (giro !== this.giro) return } // il pelo e l'oro a passi piccoli: qui sotto si trovano pronti
      const q = pezzo(r.fila, c.id, livello); q.casa = c; q.g.position.fromArray(c.p); q.g.rotation.y = c.giro; q.g.traverse((o) => { o.frustumCulled = !o.isSkinnedMesh }); this.G.add(q.g); this.pezzi.set(this.chiave(r.fila, c.id), q)
    }
    this.finita = true
  }
  svuota() { this.giro++; this.finita = false; for (const q of this.pezzi.values()) { q.g.removeFromParent(); q.via() } this.pezzi.clear(); this.G.visible = false; if (NEGOZIO.merce === this) NEGOZIO.merce = null }
  /** Il pezzo che si sta guardando esce dal suo posto verso chi compra e gira piano; gli altri tornano a posto. */
  mostra(fila, id, dt, quanto = 1) {
    const k = fila ? this.chiave(fila, id) : null; this.t = (this.t ?? 0) + dt; if (k !== this.scelto) { this.scelto = k; this.t = 0 }
    for (const [n, q] of this.pezzi) { const v = n === k ? quanto : 0; if (!v && !q.k) continue; q.k = (q.k ?? 0) + (v - (q.k ?? 0)) * (1 - Math.exp(-dt * 7)); if (!v && q.k < 0.002) q.k = 0; const c = q.casa, f = q.k * (n.startsWith('testa') || n.startsWith('occh') ? 0.34 : 0.42)
      q.g.position.set(c.p[0] + Math.sin(c.giro) * f, c.p[1] + 0.05 * q.k, c.p[2] + Math.cos(c.giro) * f); q.g.rotation.y = c.giro + q.k * 0.85 * Math.sin(this.t * 0.8) }
  }
}
