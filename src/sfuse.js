// Le cose che scappano di mano: boccali, piatti, cibo, posate, telefoni, sci, bastoncini e, di rado, il casco.
// Sono gli stessi oggetti che la gente tiene in mano o ha sul tavolo (persone-cose.js): qui smettono di essere attaccati a qualcuno e diventano corpi veri
// (urti-conti.js), con il loro peso. Il vetro e la ceramica si rompono se cadono abbastanza forte su qualcosa di duro; sulla neve fresca quasi mai.
import * as THREE from 'three'
import { Corpo, SCIATORE } from './urti-conti.js'
import { avanza } from './appoggi.js'
import { crepata, lenti, lentiDi, partiDi, sciolta } from './rotti.js'
import { assesta, fermo, forgia, involucro, pezzi, vesti } from './gusci.js'
import { forgiaFuori } from './sarto-fuori.js'
import { pavimentoRotto } from './breccia.js'
import { perLivello } from './qualita.js'

const PORTANO = /^(piatto|vassoio|tagliere)/ // hanno qualcosa sopra
export const MISURE = { svegli: 64, tutti: 170, cocci: 7, terra: 130, riposti: 500 }
perLivello(MISURE, { leggera: { svegli: 22, tutti: 56, cocci: 3, terra: 60 }, media: { svegli: 38, tutti: 100, cocci: 5, terra: 90 }, ultra: { svegli: 90, tutti: 240, cocci: 9, terra: 190 } })

const tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), PI = Math.PI
const V = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), QG = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), EU = new THREE.Euler(), C = new THREE.Color(), limitaMassa = (q) => limita(26 / (q.R.massa + 6), 0.2, 0.9)

/** massa in chili; di: materia (urti-conti.js); rompe: metri al secondo oltre cui si spacca sul legno; liquido e schiuma: di che colore si rovescia; intero: non va in pezzi, resta senza la lente o con lo schermo crepato (rotti.js). */
const ROBA = {
  boccale: { massa: 1.05, di: 'vetro', rompe: 3.9, liquido: '#d8942a', schiuma: '#fff4dc' }, bombardino: { massa: 0.34, di: 'vetro', rompe: 3.3, liquido: '#e2b04a', schiuma: '#fdf8ee' }, grappino: { massa: 0.09, di: 'vetro', rompe: 3.8, liquido: '#e9d9a0' },
  vino: { massa: 0.24, di: 'vetro', rompe: 2.2, liquido: '#6b0f1c' }, magnum: { massa: 1.9, di: 'vetro', rompe: 5.4, liquido: '#ead9a0', schiuma: '#fffaf0' }, piattovuoto: { massa: 0.62, di: 'coccio', rompe: 2.9 }, posacenere: { massa: 0.2, di: 'legno' },
  forchetta: { massa: 0.05, di: 'metallo' }, coltello: { massa: 0.07, di: 'metallo' }, cucchiaio: { massa: 0.05, di: 'metallo' }, telefono: { massa: 0.2, di: 'plastica', rompe: 4.4, intero: 'schermo' }, vassoiovuoto: { massa: 0.8, di: 'legno' }, sigaretta: { massa: 0.01, di: 'stoffa', aria: 1.5 },
  casco: { massa: 0.55, di: 'plastica', rompe: 5.2, intero: 'lente' }, cuffie: { massa: 0.25, di: 'plastica' }, scarpone: { massa: 3.4, di: 'plastica' }, scio: { massa: 2.6, di: 'plastica' }, sci: { massa: 2.6, di: 'plastica' }, tavola: { massa: 3.1, di: 'plastica' }, snow: { massa: 3.1, di: 'plastica' }, slitta: { massa: 1.3, di: 'plastica' },
  bastoncini: { massa: 0.5, di: 'metallo' }, guanti: { massa: 0.16, di: 'stoffa', aria: 0.6 }, giacca: { massa: 0.9, di: 'stoffa', aria: 0.8 }, coperta: { massa: 1.2, di: 'stoffa', aria: 0.9 }, mascherina: { massa: 0.16, di: 'plastica', rompe: 4.8, intero: 'lente' }, sole: { massa: 0.03, di: 'plastica', aria: 0.3, rompe: 4, intero: 'lente' }, lente: { massa: 0.03, di: 'plastica', aria: 0.2, resto: true }, lana: { massa: 0.1, di: 'stoffa', aria: 1.1 },
  knodel: { massa: 0.1, di: 'cibo' }, wurstel: { massa: 0.08, di: 'cibo' }, crauti: { massa: 0.09, di: 'cibo' }, scheggiav: { massa: 0.03, di: 'vetro', resto: true }, fondov: { massa: 0.36, di: 'vetro', resto: true }, manicov: { massa: 0.12, di: 'vetro', resto: true }, coccio: { massa: 0.1, di: 'coccio', resto: true },
}
const nota = new Map()
/** Un oggetto rotto pesa e tocca come quello intero. */
const sano = (tipo) => /^(rotto|crepa)\//.test(tipo) ? tipo.slice(6) : tipo
const guai = new WeakMap() // lenti addosso a qualcuno: 1 crepata, 2 saltata via; e com'erano
/** Quella lente non c'è più: chi copia il casco (casco-via.js, testa-nuda.js) la salta. */
export const persa = (o) => guai.get(o)?.n === 2
/** Che roba è: 'sci4' è uno sci, 'casco7' un casco; i berretti di lana hanno nomi loro. */
export function roba(tipo) { let r = nota.get(tipo); if (r === undefined && tipo.includes('/')) { r = tipo.startsWith('lente/') ? ROBA.lente : tipo.startsWith('crepa/') ? roba(sano(tipo)) : { ...roba(sano(tipo)), rompe: 0, intero: null }; nota.set(tipo, r) } if (r === undefined) { const n = tipo === 'giacca1L' ? 'giacca' : tipo.replace(/\d+$/, ''); r = ROBA[n] ?? (/^(palla|zaino)/.test(n) ? null : ROBA.lana); nota.set(tipo, r) } return r }

const sposta = (x, y, z, rx = 0, ry = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)).setPosition(x, y, z)
/** Quello che sta sopra a un'altra cosa parte per conto suo: il cibo dal piatto, i bicchieri dal vassoio. */
const INSIEME = {
  piatto: [['piattovuoto', sposta(0, 0, 0)], ['knodel0', sposta(-0.038, 0.030, 0.012)], ['knodel1', sposta(0.026, 0.030, 0.038)], ['wurstel', sposta(0.022, 0.020, -0.036, 0, 0.5)], ['crauti', sposta(-0.045, 0.014, -0.045)]],
  vassoio: [['vassoiovuoto', sposta(0, 0, 0)], ...[[0.10, 0.02], [-0.08, 0.09], [-0.03, -0.10], [0.07, -0.12], [-0.13, -0.03]].map(([x, y], i) => [i % 2 ? 'bombardino' : 'boccale', sposta(x, y, i % 2 ? 0.058 : 0.070, PI / 2)])],
}
const RESTI = ['coccio0', 'coccio1', 'coccio2', 'scheggiav0', 'scheggiav1', 'scheggiav2', 'fondov', 'manicov']

/** Mezze misure e centro di un oggetto fatto di più maglie, nelle sue coordinate. */
export function misura(G) { const B = new THREE.Box3(), b = new THREE.Box3(), giu = (o, m) => { if (o.isMesh) { o.geometry.computeBoundingBox(); B.union(b.copy(o.geometry.boundingBox).applyMatrix4(m)) } for (const f of o.children) { f.updateMatrix(); giu(f, m.clone().multiply(f.matrix)) } }; giu(G, new THREE.Matrix4()); return { c: B.getCenter(new THREE.Vector3()), m: B.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray().map((q) => Math.max(q, 0.004)) } }

/** I triangoli di una maglia, rispetto al centro c. */
function triangoliDi(G, m, c, T) { const A = G.attributes.position, I = G.index; for (let i = 0, n = I ? I.count : A.count; i < n; i++) { V.fromBufferAttribute(A, I ? I.getX(i) : i); if (m) V.applyMatrix4(m); T.push(V.x - c.x, V.y - c.y, V.z - c.z) } }
export const triangoli = (G, c) => { const T = [], giu = (n, k) => { if (n.isMesh) triangoliDi(n.geometry, k, c, T); for (const f of n.children) { f.updateMatrix(); giu(f, k.clone().multiply(f.matrix)) } }; giu(G, new THREE.Matrix4()); return T }

/** Le chiazze di quello che si rovescia: sulla neve scavano un po' e restano del colore della birra. */
class Chiazze {
  constructor(scena, N = 40) {
    const L = 128, c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 5
    const tondo = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }; let s = 7; const caso = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 26; i++) { const a = caso() * 6.283, d = caso() * 24; g.globalAlpha = 0.5; tondo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 7 + caso() * 9) } for (let i = 0; i < 34; i++) { const a = caso() * 6.283, d = 30 + caso() * 28; g.globalAlpha = 0.35 + 0.4 * caso(); tondo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 0.8 + caso() * 3.2) }
    this.N = N; this.k = 0; this.vive = []; const o = this.o = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.62, depthWrite: false, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), N)
    o.count = 0; o.visible = false; o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = 2; o.setColorAt(0, C.set('#fff')); scena.add(o)
  }
  butta(x, y, z, n, colore, r) { const i = this.k++ % this.N; this.vive = this.vive.filter((q) => q.i !== i); this.vive.push({ i, x, y, z, n: [...n], r, giro: Math.random() * 6.283, t: 0 }); this.o.setColorAt(i, C.set(colore)); this.o.instanceColor.needsUpdate = true; this.o.count = Math.min(this.N, this.k); this.o.visible = true }
  passo(dt) { if (!this.vive.length) return; for (const q of this.vive) { q.t += dt; const k = 1 - Math.exp(-q.t * 7); Q.setFromUnitVectors(V.set(0, 1, 0), P.fromArray(q.n)); this.o.setMatrixAt(q.i, M.compose(P.set(q.x, q.y + 0.012, q.z), Q.multiply(new THREE.Quaternion().setFromAxisAngle(V, q.giro)), S.setScalar(q.r * (0.35 + 0.65 * k)))) } this.o.instanceMatrix.needsUpdate = true; this.vive = this.vive.filter((q) => q.t < 0.8) }
  togli() { this.o.parent?.remove(this.o); this.o.geometry.dispose(); this.o.material.map.dispose(); this.o.material.dispose(); this.o.dispose() }
}

export class Sfuse {
  /** cose: il disegnatore di persone-cose.js; schizzi: le sue gocce; gruppi(): chi ha pedane e tavoli dove le cose possono fermarsi. */
  constructor({ mondo, cose, schizzi, gruppi = () => [] }) { Object.assign(this, { M: mondo, cose, schizzi, gruppi, tutte: [], svegli: new Set(), rotte: new Map(), teste: new WeakMap(), riposti: [], t: 0, chiazze: new Chiazze(mondo.scena), scatole: new Map(), gusci: new Map(), conti: { volate: 0, rotte: 0 } }); this.terreno = (x, z) => mondo.altezza(x, z) }
  /** Quanto è grande davvero: mezze misure e centro, dalla sua forma. */
  scatola(tipo) {
    tipo = sano(tipo); let b = this.scatole.get(tipo); if (b) return b; const B = new THREE.Box3(); for (const { o, banda } of this.cose.vasca(tipo).maglie) { if (banda === 0) continue; o.geometry.computeBoundingBox(); B.union(o.geometry.boundingBox) }
    b = { c: B.getCenter(new THREE.Vector3()), m: B.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray().map((q) => Math.max(q, 0.004)) }; this.scatole.set(tipo, b); return b
  }
  /** La sua forma vera, per toccare le altre cose senza entrarci: gusci.js, dalle maglie che si vedono da vicino. */
  guscio(tipo) { const k = this.nome(tipo), F = this.gusci.get(k); if (F) return F; let f = this.fucina?.k === k ? this.fucina.f : this.forgia(tipo), q; while (!(q = f.next()).done) if (q.value?.then) f = this.forgia(tipo); /* serve subito: non si aspetta l'operaio */ if (this.fucina?.k === k) this.fucina = null; this.gusci.set(k, q.value); return q.value }
  nome(tipo) { tipo = sano(tipo); return this.cose.vasca(tipo).inAttesa ? tipo + '…' : tipo } // finché il modello vicino non è arrivato vale la forma leggera
  forgia(tipo, come = forgia) {
    tipo = sano(tipo); const v = this.cose.vasca(tipo), c = this.scatola(tipo).c, fine = !v.inAttesa && v.maglie.some((q) => q.banda === 0)
    const forme = v.maglie.filter(({ banda }) => banda === undefined || banda === (fine ? 0 : 1)).map(({ o }) => o.geometry), quanto = roba(tipo)?.resto ? { vertici: 24, parti: 1 } : undefined
    if (v.accesi === undefined) { v.accesi = 0; for (const { o } of v.maglie) o.visible = false } // preparata, ma ancora di nessuno
    return (function* () { const quanti = (G) => (G.index ?? G.attributes.position).count * 3, T = new Float64Array(forme.reduce((n, G) => n + quanti(G), 0)); let k = 0; for (const G of forme) { const A = G.attributes.position, I = G.index; for (let i = 0, n = I ? I.count : A.count; i < n; i++) { const j = I ? I.getX(i) : i; T[k++] = A.getX(j) - c.x; T[k++] = A.getY(j) - c.y; T[k++] = A.getZ(j) - c.z; if (i % 6000 === 5999) yield } yield } return yield* come(T, quanto) })()
  }
  /** Le forme di quello che c'è in giro si preparano prima che cada qualcosa, un paio di millesimi per fotogramma. */
  prepara(ms = 1.5) {
    if (!this.fucina) { if (this.t < (this.riposo ?? 0)) return; let tipo = null; const serve = (t) => { if (tipo || !roba(t) && !INSIEME[t]) return; if (INSIEME[t]) INSIEME[t].forEach(([s]) => serve(s)); const G = roba(t)?.intero; if (G === 'lente') for (const f of [false, true]) lenti(this.cose, t, f).forEach(serve); else if (G) this.cose.vasca('rotto/' + t); if (!tipo && !this.gusci.has(this.nome(t))) tipo = t }; for (const t of [...this.cose.vasche.keys()]) serve(t); if (this.cose.vasche.size) RESTI.forEach(serve); if (!tipo) { this.riposo = this.t + 2; return } this.fucina = { k: this.nome(tipo), f: this.forgia(tipo, forgiaFuori) }; return }
    const t = performance.now(); let q; do q = this.fucina.f.next(); while (!q.done && !q.value?.then && performance.now() - t < ms); if (q.done) { this.gusci.set(this.fucina.k, q.value); this.fucina = null }
  }
  /**
   * Una cosa parte da dov'è: m la sua matrice nel mondo, v la velocità (metri al secondo), w quanto gira. o: una maglia sua (il casco di uno sciatore), al posto del tipo.
   * Torna la cosa sfusa, o null se non è roba che cade.
   */
  lancia(tipo, m, v, w = null, { pieno = 1, o = null, scatola = null, R: suo = null, origine = null, seRotto = null } = {}) {
    if (!o && INSIEME[tipo]) { let primo = null; const base = m.clone(); INSIEME[tipo].forEach(([t, dove], i) => { const q = this.lancia(t, M2.multiplyMatrices(base, dove).clone(), i ? [v[0] * tra(0.75, 1.15) + tra(-0.5, 0.5), v[1] + tra(0.2, 0.9), v[2] * tra(0.75, 1.15) + tra(-0.5, 0.5)] : v, null, { pieno: tra(0.5, 1), origine }); primo ??= q }); return primo }
    const R = suo ?? roba(tipo); if (!R) return null; const folla = this.svegli.size >= MISURE.svegli, h = o ? null : this.cose.prendi(tipo); if (!h && !o) return null
    const resti = !!R.resto; if (this.quanti(resti) >= (resti ? MISURE.terra : MISURE.tutti)) { let q = null, l = -1; for (const s of this.tutte) { if (s.R.mobile || !!s.R.resto !== resti) continue; const k = this.occhio ? Math.hypot(s.c.p[0] - this.occhio.x, s.c.p[2] - this.occhio.z) : -s.nato; if (!q || k > l) { q = s; l = k } } if (q) this.riponi(q) } if (folla && !R.resto) { let q = null; for (const s of this.svegli) if (s.R.resto) { q = s; if (s.R !== ROBA.lente) break } if (q) this.adagia(q) } // troppa roba in volo: una scheggia è già per terra
    const B = scatola ?? this.scatola(tipo), scala = new THREE.Vector3(), g = 2 + 1.1 * Math.hypot(...v); m.decompose(P, Q, scala); const centro = B.c.clone().multiply(scala), p = V.copy(centro).applyQuaternion(Q).add(P)
    const q = { tipo, h, o, R, origine, seRotto, centro, scala, pieno: R.liquido ? pieno : 0, nato: this.t, chiazza: false, lontano: false, c: new Corpo({ p: p.toArray(), q: Q.toArray(), v: [...v], w: w ?? [tra(-g, g), tra(-g, g), tra(-g, g)], mezzi: B.m.map((k, i) => k * Math.abs(scala.getComponent(i))), massa: R.massa, materia: R.di, aria: R.aria ?? 0.08 }) }
    if (R.mobile) q.c.veri = () => pezzi(triangoli(o, B.c)) // solo se qualcosa gli arriva vicino
    else vesti(q.c, o ? involucro(triangoli(o, B.c)) : this.guscio(tipo), scala.toArray())
    this.tutte.push(q); this.conti.volate++; if (folla && R.resto) this.adagia(q); else { this.svegli.add(q); this.scrivi(q) } return q
  }
  /** Posa un coccio o una lente dove sarebbe caduto: di piatto, non sopra gli altri. */
  adagia(q) {
    const c = q.c, m = c.mezzi, k = m.indexOf(Math.min(...m)), [x0, y0, z0] = c.p, corsa = 0.12 + 0.3 * Math.random(); let x, z, a, y
    for (let i = 0; i < 9; i++) { x = x0 + c.v[0] * corsa + tra(-0.06, 0.06) * (i + 1); z = z0 + c.v[2] * corsa + tra(-0.06, 0.06) * (i + 1); a = this.sotto(x, y0, z); y = a ?? this.M.altezza(x, z); if (!this.tutte.some((s) => s !== q && Math.abs(s.c.p[0] - x) < s.c.raggio + c.raggio && Math.abs(s.c.p[2] - z) < s.c.raggio + c.raggio && Math.abs(s.c.p[1] - y) < s.c.raggio + 0.05)) break }
    const e = 0.15, N = P.set(0, 1, 0); if (a === null) N.set(this.M.altezza(x - e, z) - this.M.altezza(x + e, z), 2 * e, this.M.altezza(x, z - e) - this.M.altezza(x, z + e)).normalize()
    Q.setFromUnitVectors(V.set(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0), N); const su = m[k] + 0.0006; Q.premultiply(QG.setFromAxisAngle(N, Math.random() * 6.283)); c.q = Q.toArray(); c.p = [x + N.x * su, y + N.y * su, z + N.z * su]; c.v = [0, 0, 0]; c.w = [0, 0, 0]; c.dorme = true; c.aTerra = true; c.entrato = 0; this.svegli.delete(q); this.scrivi(q); (this.coda ??= []).push(q)
  }
  scrivi(q) { const c = q.c; Q.fromArray(c.q); P.copy(q.centro).applyQuaternion(Q).negate().add(V.fromArray(c.p)); M.compose(P, Q, q.scala); if (q.o) { M.decompose(q.o.position, q.o.quaternion, q.o.scale); q.o.updateMatrixWorld(true) } else this.cose.metti(q.h, M, q.pieno > 0.05 ? q.pieno : 0.04, q.lontano) }
  togli(q) { const i = this.tutte.indexOf(q); if (i < 0) return; this.tutte.splice(i, 1); this.svegli.delete(q); if (!q.R.mobile) this.sveglia(q.c.p[0], q.c.p[2], q.c.raggio, q); if (q.h) this.cose.lascia(q.h); if (q.o) { q.o.parent?.remove(q.o); q.fine?.() } q.via = true }

  /** Che cosa c'è sotto: un tavolo, la pedana, o la neve. Torna { y } se è duro e piano, null se è neve. */
  sotto(x, y, z) {
    let l = null; for (const g of this.gruppi()) {
      if (!g.pronto) continue; const e = g.G.matrixWorld.elements; if (Math.abs(e[12] - x) > 16 || Math.abs(e[14] - z) > 16) continue; V.set(x, y, z).applyMatrix4(g.inv)
      if (g.pedana && Math.abs(V.x) < g.pedana.w / 2 && Math.abs(V.z) < g.pedana.d / 2 && V.y > -0.25) l = Math.max(l ?? -1e9, e[13])
      for (const t of g.piani ?? []) { if (t.via) continue; const s = Math.sin(t.giro ?? 0), k = Math.cos(t.giro ?? 0), a = (V.x - t.x) * k - (V.z - t.z) * s, b = (V.x - t.x) * s + (V.z - t.z) * k; if (Math.abs(a) < t.w / 2 && Math.abs(b) < t.d / 2 && V.y > t.y - 0.05) l = Math.max(l ?? -1e9, e[13] + t.y) }
    }
    return l !== null && l > this.M.altezza(x, z) - 0.05 ? l : null
  }
  /** Tutto quello su cui una cosa in (x, z) può appoggiarsi: neve, pedane, i triangoli veri degli edifici, i mobili caduti. */
  attorno(x, z, r) {
    const A = this.amb ??= { altezza: this.terreno, rotto: pavimentoRotto, neve: (a, b) => this.M.urti?.neve(a, b) ?? 0 }; A.piani = []; A.corpi = this.M.urti?.giu.size ? [...(this.grossi ?? []), ...[...this.M.urti.giu].map((g) => g.c)] : this.grossi ?? []
    for (const g of this.gruppi()) { if (!g.pronto || !g.pedana) continue; const e = g.G.matrixWorld.elements; if (Math.abs(e[12] - x) < 16 && Math.abs(e[14] - z) < 16) A.piani.push(g.suolone ??= { inv: g.inv.elements, w: g.pedana.w, d: g.pedana.d, y: e[13] }) }
    A.zuppe = this.M.mobili?.zuppe(x, z, r) ?? []; return A
  }
  /** Chi dormiva appoggiato a qualcosa che si è mosso si sveglia. */
  sveglia(x, z, r, tranne = null) { for (const q of this.tutte) if (q.c.dorme && q !== tranne && !q.fisso && Math.abs(q.c.p[0] - x) < r + q.c.raggio && Math.abs(q.c.p[2] - z) < r + q.c.raggio) { q.c.dorme = false; q.c.posa = null; this.svegli.add(q) } }
  suona(q, forza, rotto = false) { this.M.urti?.suona(q.R.di === 'cibo' ? 'neve' : q.R.di, forza, q.c.p[0], q.c.p[2], rotto) }

  // ───────── Si rompe, si rovescia
  rompi(q, v) {
    if (q.R.intero) return this.guasta(q, v)
    if (!q.R.resto) { q.seRotto?.(); if (q.origine?.tipo) this.perduta(q.origine) }
    const { p, v: u } = q.c, coccio = q.R.di === 'coccio', grande = q.tipo === 'magnum' ? 1.5 : q.tipo === 'boccale' ? 1 : q.tipo === 'grappino' ? 0.42 : 0.72, n = Math.max(2, Math.round(MISURE.cocci * (coccio ? 0.8 : grande))), m = new THREE.Matrix4(); this.conti.rotte++; this.suona(q, limita(0.35 + v * 0.07, 0, 1), true)
    const pezzo = (tipo, k, forza) => { const a = Math.random() * 6.283, r = q.c.raggio * 0.55, f = forza * tra(0.4, 1.3); Q.setFromEuler(EU.set(tra(-3, 3), tra(-3, 3), tra(-3, 3))); this.lancia(tipo, m.compose(P.set(p[0] + Math.cos(a) * r, p[1] + 0.02 + Math.random() * r, p[2] + Math.sin(a) * r), Q, S.setScalar(k)), [u[0] * 0.45 + Math.cos(a) * f, 0.4 + Math.random() * f * 1.1, u[2] * 0.45 + Math.sin(a) * f]) }
    const spinta = 0.7 + v * 0.22; for (let i = 0; i < n; i++) pezzo(coccio ? 'coccio' + i % 3 : 'scheggiav' + i % 3, grande * tra(0.7, 1.2), spinta); if (!coccio && q.tipo !== 'grappino') { pezzo('fondov', grande, spinta * 0.4); if (q.tipo === 'boccale') pezzo('manicov', 1, spinta * 0.8) }
    for (let i = 0; i < n * 2; i++) this.schizzi.butta(p[0], p[1] + 0.02, p[2], tra(-2, 2), tra(0.6, 2.6), tra(-2, 2), coccio ? '#f0ede4' : '#e8f1f4', tra(0.002, 0.005), p[1] - 0.02, 0.9)
    if (q.pieno > 0.1) this.rovescia(q, 1); this.togli(q)
  }
  /** Il telefono e gli occhiali non vanno in pezzi: allo schermo vengono le crepe, le lenti saltano fuori dalla montatura. */
  guasta(q, v) {
    if (q.o) { const L = lentiDi(q.o).filter((o) => o.visible); q.R = { ...q.R, rompe: 0 }; if (L.length) this.conti.rotte++; for (const o of L) { this.salta(o, q.c.v, v > ROBA.casco.rompe * 1.35, q.origine); o.visible = false } if (L.length) q.seRotto?.(); return }
    const tipo = sano(q.tipo), { R } = q, h = q.h && this.cose.prendi('rotto/' + tipo); if (!h) return; this.cose.lascia(q.h); q.h = h; q.tipo = 'rotto/' + tipo; q.R = roba(q.tipo); if (q.origine?.tipo) { q.origine.tipo = q.tipo; if (q.origine.f) q.origine.f.tipo = q.tipo } /* quando torna sul tavolo è ancora rotto */ this.scrivi(q); this.conti.rotte++
    const m = M.clone(), [x, y, z] = q.c.p, u = q.c.v, L = R.intero === 'lente' ? lenti(this.cose, tipo, v > R.rompe * 1.35) : []; this.M.urti?.suona(L.length ? 'plastica' : 'vetro', limita(0.12 + v * 0.03, 0, 0.45), x, z, true)
    if (!L.length) for (let i = 0; i < 7; i++) this.schizzi.butta(x, y + 0.01, z, tra(-0.9, 0.9), tra(0.4, 1.5), tra(-0.9, 0.9), '#dfeaf0', tra(0.0007, 0.0018), y - 0.01, 1.2)
    const f = V.set(0, 0.15, 1).transformDirection(m).toArray(); for (const [i, t] of L.entries()) { const s = L.length > 1 ? (i ? 1 : -1) * 0.5 : 0, k = tra(0.7, 1.3) + v * 0.08; this.lancia(t, m.clone().setPosition(m.elements[12] + f[0] * 0.012, m.elements[13] + f[1] * 0.012 + 0.004, m.elements[14] + f[2] * 0.012), [u[0] * 0.5 + f[0] * k + s * m.elements[0], Math.max(0.5, f[1] * k) + tra(0, 0.5), u[2] * 0.5 + f[2] * k + s * m.elements[2]], null, { origine: q.origine }) }
  }
  /** Una lente parte dal viso, o dal casco, in cui sta: o è la sua maglia, v la velocità di chi la porta. */
  salta(o, v, forte = false, origine = null) {
    o.updateWorldMatrix(true, false); const m = o.matrixWorld.clone(), e = m.elements, f = V.set(0, 0.2, -1).transformDirection(m).toArray(), P_ = partiDi(o.geometry, forte)
    for (const [i, k] of P_.entries()) { const G = new THREE.Group(), g = sciolta(o.geometry, k), c = new THREE.Mesh(g, o.material), s = P_.length > 1 ? (i ? 9 : -9) * 0.06 : 0; c.renderOrder = o.renderOrder; c.castShadow = true; c.frustumCulled = false; c.userData.condivisa = true; G.add(c); this.M.scena.add(G); const via = tra(0.8, 1.6)
      const q = this.lancia('lente', m.clone().setPosition(e[12] + f[0] * 0.015, e[13] + f[1] * 0.015, e[14] + f[2] * 0.015), [v[0] * 0.8 + f[0] * via + s * e[0], (v[1] ?? 0) * 0.5 + tra(0.7, 1.7), v[2] * 0.8 + f[2] * via + s * e[2]], null, { o: G, scatola: misura(G), origine }); if (!q) this.M.scena.remove(G) }
  }
  /** Una botta sulla faccia di uno che ha maschera, occhiali o visiera. gruppi: le sue teste, in tutte le finezze; forza: da 0,5 la lente si crepa, da 1 salta via, da 1,5 in due pezzi. Torna true se qualcosa si è rotto. */
  viso(gruppi, forza, v = [0, 0, 0], chi = null) {
    if (forza < 0.5) return false; if (chi) this.porta(gruppi, chi); const n = forza < 1 ? 1 : 2; let fatto = false, partita = false; const T = gruppi.filter(Boolean), davanti = T.filter((g) => g.visible)
    for (const g of T) for (const o of lentiDi(g)) { const q = guai.get(o) ?? { n: 0, m: o.material }; if (q.n >= n) continue; if (n === 1) o.material = crepata(q.m, o.geometry); else { if (davanti.includes(g) && o.visible) { this.salta(o, v, forza > 1.5); partita = true } o.visible = false } q.n = n; guai.set(o, q); fatto = true; const e = o.matrixWorld.elements; q.p = [e[12], e[13], e[14]] }
    if (fatto) { const g = davanti[0] ?? T[0], e = g.matrixWorld.elements; this.M.urti?.suona(partita ? 'plastica' : 'vetro', limita(0.2 + forza * 0.15, 0, 0.5), e[12], e[14], true); for (let i = 0; i < 5; i++) this.schizzi.butta(e[12], e[13], e[14], v[0] * 0.4 + tra(-1, 1), tra(0.3, 1.4), v[2] * 0.4 + tra(-1, 1), '#dfeaf0', tra(0.0007, 0.0018), e[13] - 2, 0.9); this.conti.rotte++; if (chi) { this.rotte.set(chi, n); this.teste.set(gruppi, { chi, n }) } } return fatto
  }
  /** Quello che si rompe resta rotto per tutta la partita: chi (una persona) porta queste teste, e le sue lenti sono come le aveva lasciate. Da chiamare quando si vuole, costa solo quando cambia qualcosa. */
  porta(gruppi, chi) {
    const n = this.rotte.get(chi) ?? 0, s = this.teste.get(gruppi); if ((s?.n ?? 0) === n && (!n || s.chi === chi)) return; this.teste.set(gruppi, { chi, n })
    for (const g of gruppi) if (g) for (const o of lentiDi(g)) { const q = guai.get(o) ?? { m: o.material }; q.n = n; o.material = n === 1 ? crepata(q.m, o.geometry) : q.m; o.visible = n < 2; guai.set(o, q) }
  }
  /** Qualcuno ha rimesso tutto visibile: le lenti perse restano perse. */
  rivedi(gruppi) { for (const g of gruppi) if (g) for (const o of lentiDi(g)) if (persa(o)) o.visible = false }
  /** Lo stesso per la gente dei rifugi, che in testa ha gli oggetti di persone-cose.js: q è uno dei suoi (q.rotto dice come si chiama adesso). */
  addosso(q, forza, v, p) {
    if (roba(q.tipo)?.intero !== 'lente' || !q.h?.visto || !q.mondo || forza < 0.5) return; const n = forza < 1 ? 'crepa/' : 'rotto/', via = n === 'rotto/'; if (q.rotto === n + q.tipo || q.rotto?.startsWith('rotto/')) return
    const h = this.cose.prendi(n + q.tipo); if (!h) return; const banda = q.h.banda; this.cose.lascia(q.h); q.h = h; q.rotto = n + q.tipo; this.segna(p, q, n); this.cose.metti(h, q.mondo, 1, banda === 1); const e = q.mondo.elements; this.conti.rotte++; this.M.urti?.suona(via ? 'plastica' : 'vetro', 0.35, e[12], e[14], true)
    if (via) for (const [i, t] of lenti(this.cose, q.tipo, forza > 1.5).entries()) this.lancia(t, q.mondo.clone().setPosition(e[12] + e[8] * 0.015, e[13] + 0.003, e[14] + e[10] * 0.015), [v[0] * 0.8 + e[8] * tra(0.8, 1.6) + (i - 0.5) * e[0], tra(0.7, 1.7), v[2] * 0.8 + e[10] * tra(0.8, 1.6) + (i - 0.5) * e[2]])
  }
  /** Lo stesso per uno dei rifugi: p è la persona. Anche quello che gli è caduto e che ha raccolto (q.sfusa) resta com'è. */
  portaAddosso(p) {
    for (const q of p.cose) { if (this.rotte.get(p.d)?.[q.lato + q.tipo]) { this.senza(p, q); continue } if (!roba(q.tipo)?.intero) continue; if (q.sfusa?.tipo.startsWith('rotto/')) this.segna(p, q); const n = this.rotte.get(p.d)?.[q.tipo] ?? null; if ((q.rotto ?? null) === n) continue; const h = this.cose.prendi(n ?? q.tipo); if (h) { this.cose.lascia(q.h); q.h = h; q.rotto = n } }
  }
  /** Il bicchiere che aveva in mano è in pezzi: chi era resta a mani vuote, e invece di bere parla. */
  perso(p, q) { const S = this.rotte.get(p.d) ?? {}; S[q.lato + q.tipo] = 'perso'; this.rotte.set(p.d, S); this.senza(p, q) }
  senza(p, q) { q.via = q.persa = true; this.cose.nascondi(q.h); const m = p.m, i = q.lato === 'L' ? 0 : 1; if ((m.bicchiere ?? 1) === i) m.bicchiere = -1; if (m.fa === 'beve') m.fa = 'parla'; else if (m.fa === 'canta') m.fa = 'ride'; p.senzaVetro = true }
  segna(p, q, come = 'rotto/') { const S = this.rotte.get(p.d) ?? {}; S[q.tipo] = come + q.tipo; this.rotte.set(p.d, S) }
  /** Quello che c'era dentro: gocce, e una chiazza dove finisce. */
  rovescia(q, quanto) {
    const { p, v } = q.c, R = q.R, giu = this.sotto(...p), y = giu ?? this.M.altezza(p[0], p[2]), n = Math.round(12 * quanto * Math.min(1, R.massa + 0.4)); for (let i = 0; i < n; i++) this.schizzi.butta(p[0], p[1], p[2], v[0] * 0.5 + tra(-1.3, 1.3), v[1] * 0.3 + tra(0.4, 2), v[2] * 0.5 + tra(-1.3, 1.3), R.schiuma && i % 3 === 0 ? R.schiuma : R.liquido, tra(0.005, 0.011), y)
    if (!q.chiazza && p[1] - y < 2.4) { q.chiazza = true; let N = [0, 1, 0]; if (giu === null) { const e = 0.3, gx = (this.M.altezza(p[0] + e, p[2]) - this.M.altezza(p[0] - e, p[2])) / (2 * e), gz = (this.M.altezza(p[0], p[2] + e) - this.M.altezza(p[0], p[2] - e)) / (2 * e), l = Math.hypot(gx, 1, gz); N = [-gx / l, 1 / l, -gz / l] } this.chiazze.butta(p[0] + v[0] * 0.08, y, p[2] + v[2] * 0.08, N, R.liquido, limita(0.35 + 0.55 * Math.sqrt(R.massa * q.pieno), 0.28, 1.0)) }
  }

  // ───────── Quello che le colpisce
  /** Uno scoppio: tutto vola, il vetro vicino va in mille pezzi. forza: metri al secondo al centro. */
  scoppio(x, y, z, raggio, forza) {
    for (const q of [...this.tutte]) { const [a, b, c] = q.c.p, dx = a - x, dz = c - z, l = Math.hypot(dx, dz) || 0.1, k = 1 - l / raggio; if (k <= 0 || Math.abs(b - y) > 4 || (q.R.mobile && this.t - q.nato < 0.1)) continue; const f = q.R.mobile ? limitaMassa(q) : 1; this.spingi(q, f < 1 ? [dx / l * forza * k * f, forza * k * 0.4 * f, dz / l * forza * k * f] : [dx / l * forza * k, forza * k * tra(0.3, 0.7), dz / l * forza * k]); if (q.R.rompe && forza * k > 7) this.rompi(q, forza * k) }
    for (const [g, q] of this.posate(x, z, raggio)) { const dx = q.x - x, dz = q.z - z, l = Math.hypot(dx, dz) || 0.1, k = 1 - l / raggio, f = forza * k; if (f < 1.5) continue; const o = this.smuovi(g, q, [dx / l * f * tra(0.5, 0.9), f * tra(0.3, 0.7), dz / l * f * tra(0.5, 0.9)]); if (o?.R.rompe && f > 8) this.rompi(o, f) }
  }
  spingi(q, v) { const c = q.c, l = Math.hypot(...v) / Math.max(1, q.c.raggio * 3); for (let i = 0; i < 3; i++) { c.v[i] += v[i]; c.w[i] += tra(-l, l) } c.dorme = false; c.quieto = 0; this.svegli.add(q); if (!q.R.mobile) this.sveglia(c.p[0], c.p[2], c.raggio, q) }
  /** Le cose ancora ferme sui tavoli vicino a (x, z): [gruppo, cosa]. */
  posate(x, z, r) { const L = []; for (const g of this.gruppi()) if (g.pronto && g.posate) for (const q of g.posate) if (q.h && Math.abs(q.x - x) < r && Math.abs(q.z - z) < r && Math.hypot(q.x - x, q.z - z) < r) L.push([g, q]); return L }
  /** Una cosa sul tavolo (o appoggiata) parte, e con lei quello che ci sta sopra. */
  smuovi(g, q, v, w = null) { if (!q.h) return null; this.cose.lascia(q.h); q.h = null; g.smosso = true; this.sveglia(q.x, q.z, 0.12); const s = this.lancia(q.tipo, q.m, v, w, { pieno: q.pieno, origine: q }); for (const k of this.sopra(g, q)) this.smuovi(g, k, [v[0] * tra(0.8, 1), v[1] + tra(0.1, 0.4), v[2] * tra(0.8, 1)]); return s }
  /** Quello che sta nel piatto, o sul vassoio. */
  sopra(g, q) { return PORTANO.test(q.tipo) ? g.posate.filter((k) => k !== q && !PORTANO.test(k.tipo) && k.y > q.y - 0.02 && k.y < q.y + 0.2 && Math.hypot(k.x - q.x, k.z - q.z) < 0.1) : [] }
  /** Un bicchiere o un piatto rotto non torna sul tavolo per tutta la partita, e nemmeno quello che c'era nel piatto. */
  perduta(o) { const via = (k) => { k.via = true; if (k.f) k.f.via = true }; via(o); for (const g of this.gruppi()) if (g.posate?.includes(o)) for (const k of this.sopra(g, o)) { if (k.h) this.smuovi(g, k, [tra(-0.3, 0.3), 0.3, tra(-0.3, 0.3)]); via(k) } }
  quanti(resti) { let n = 0; for (const q of this.tutte) if (!!q.R.resto === resti) n++; return n }
  /** I cocci lontani lasciano il posto a quelli vicini, ma non spariscono: si ritrovano dov'erano. */
  riponi(q) { const resta = q.R.resto && q.c.dorme && !q.fine; this.togli(q); if (resta) { this.riposti.push(q); if (this.riposti.length > MISURE.riposti) this.riposti.shift() } }
  ritrova(occhio) {
    let posto = MISURE.terra - this.quanti(true), tolti = false; if (posto <= 0) return
    for (let i = 0; i < this.riposti.length && posto > 0; i++) { const q = this.riposti[i]; if (Math.hypot(q.c.p[0] - occhio.x, q.c.p[2] - occhio.z) > 32) continue; if (q.o) this.M.scena.add(q.o); else if (!(q.h = this.cose.prendi(q.tipo))) continue; q.via = false; q.lontano = true; this.tutte.push(q); this.scrivi(q); this.riposti[i] = null; tolti = true; posto-- }
    if (tolti) this.riposti = this.riposti.filter(Boolean)
  }
  // Tra i 45 e i 75 metri un oggetto caduto può essere ancora nella scena.
  // Recupera solo i pezzi di quel posto, lasciando a terra i cocci e le cose perse di mano.
  riordina(g, occhio) {
    g.smosso = false
    for (const q of g.posate) if (!q.h) {
      // Un oggetto è rotolato fino a chi guarda: rimanda solo quel posto.
      if (this.tutte.some(s => s.origine === q && Math.hypot(s.c.p[0] - occhio.x, s.c.p[2] - occhio.z) < 7)) { g.smosso = true; continue }
      for (let i = this.tutte.length - 1; i >= 0; i--) if (this.tutte[i].origine === q) this.togli(this.tutte[i])
      if (q.via) continue // era un piatto, o un bicchiere, ed è in pezzi: il suo posto resta vuoto
      q.h = this.cose.prendi(q.tipo)
      if (q.h) this.cose.apparecchia(q.h, q.m, q.pieno)
      else g.smosso = true
    }
  }
  /** Un corpo che passa o cade di lì: urta quello che trova sul tavolo. v: la sua velocità. */
  travolge(x, z, r, v, quante = 0.75) { const l = Math.hypot(v[0], v[2]); for (const [g, q] of this.posate(x, z, r)) if (Math.random() < quante) this.smuovi(g, q, [v[0] * tra(0.4, 1) + tra(-0.6, 0.6), 0.5 + l * tra(0.1, 0.35), v[2] * tra(0.4, 1) + tra(-0.6, 0.6)]) }
  /** Un colpo che attraversa: ogni bicchiere sulla traiettoria va in pezzi, il resto salta via. */
  trafigge(o, d, max) {
    const presa = (x, y, z, r) => { const a = x - o.x, b = y - o.y, c = z - o.z, t = a * d.x + b * d.y + c * d.z; return t > 0 && t < max && Math.hypot(a - d.x * t, b - d.y * t, c - d.z * t) < r }, v = [d.x * 5, 1.5, d.z * 5]
    for (const g of this.gruppi()) if (g.pronto && g.posate) for (const q of g.posate) if (q.h && presa(q.x, q.y + 0.03, q.z, 0.1)) { const s = this.smuovi(g, q, v); if (s?.R.rompe) this.rompi(s, 9) }
    for (const q of [...this.tutte]) if (!q.R.resto && presa(...q.c.p, Math.max(0.08, q.c.raggio * 0.8))) { this.spingi(q, q.R.mobile ? v.map((k) => k * 0.05) : v); if (q.R.rompe) this.rompi(q, 9) }
  }
  /**
   * Un piede vicino a (x, y, z), punta verso g (0 = +z), che si muove a (vx, vz). giu: si è appena posato e porta il peso.
   * Quello che incontra lo spinge via; sotto la suola il vetro scricchiola, e un bicchiere intero si rompe.
   */
  piede(x, y, z, g, vx, vz, giu, k = 1) {
    if (!this.tutte.length) return 0; const s = Math.sin(g), c = Math.cos(g), v = Math.hypot(vx, vz), ux = v > 0.05 ? vx / v : s, uz = v > 0.05 ? vz / v : c; let n = 0, vetro = 0
    for (const q of [...this.tutte]) {
      const b = q.c, dx = b.p[0] - x, dz = b.p[2] - z; if (Math.abs(dx) > 0.42 || Math.abs(dz) > 0.42 || q.R.mobile || q.fisso || Math.abs(b.p[1] - y) > 0.12 + b.raggio || this.t < (q.pestata ?? 0)) continue
      const a = limita(dx * s + dz * c, -0.1 * k, 0.1 * k), ex = dx - s * a, ez = dz - c * a, l = Math.hypot(ex, ez), R = 0.05 * k + Math.min(0.09, b.raggio * 0.75); if (l > R) continue
      q.pestata = this.t + 0.16; n++; const diVetro = q.R.di === 'vetro' || q.R.di === 'coccio'; if (diVetro) vetro++
      if (giu && q.R.rompe && l < R * 0.8 && k > 0.8) { this.scrivi(q); this.rompi(q, q.R.rompe + 0.6); if (q.via || q.R.intero) continue }
      const fuori = tra(0.25, 0.6) * (giu ? 1.3 : 1), f = Math.min(3.2, v * tra(0.3, 0.7)) * (q.R.resto ? 1 : 0.4 / (0.4 + q.R.massa)), ox = l > 0.004 ? ex / l : c, oz = l > 0.004 ? ez / l : -s
      this.spingi(q, [ux * f + ox * fuori, tra(0.12, 0.4) + f * 0.12, uz * f + oz * fuori])
    }
    if (n && this.t > (this.scricchia ?? 0)) { this.scricchia = this.t + 0.07; this.M.urti?.suona(vetro ? 'vetro' : 'plastica', limita((giu ? 0.14 : 0.06) + 0.03 * vetro, 0, 0.35), x, z, giu && vetro > 0); if (giu && vetro) for (let i = 0; i < 3; i++) this.schizzi.butta(x + tra(-0.05, 0.05), y + 0.01, z + tra(-0.05, 0.05), tra(-0.7, 0.7), tra(0.2, 0.8), tra(-0.7, 0.7), '#e8f1f4', tra(0.0008, 0.002), y, 0.7) }
    this.pestati = (this.pestati ?? 0) + n; return n
  }
  /** Chi scia ci passa sopra: le cose saltano via, il vetro scricchiola e si rompe. */
  calcia(d) {
    if (!this.tutte.length || d.v < 0.8 || d.aria) return; const aPiedi = !!d.piedi?.attivo, suolo = this.M.altezza(d.x, d.z), ux = Math.sin(d.rotta), uz = -Math.cos(d.rotta); for (const q of [...this.tutte]) { const [x, y, z] = q.c.p; if (q.R.mobile) { this.ingombro(q, d, ux, uz, suolo); continue } if (aPiedi) continue // le cose piccole le toccano i piedi, uno per uno
       if (Math.abs(x - d.x) > 0.6 || Math.abs(z - d.z) > 0.6 || Math.abs(y - suolo) > 0.8 || this.t < (q.calciata ?? 0)) continue; q.calciata = this.t + 0.4
      const lato = Math.sign((x - d.x) * uz * -1 + (z - d.z) * ux) || 1, f = Math.min(9, d.v) * 12 / (12 + q.R.massa * 4); if (q.R.rompe && d.v > (q.R.intero ? q.R.rompe : 2.5)) { this.rompi(q, d.v); if (q.via) continue } this.spingi(q, [ux * f * tra(0.2, 0.6) - uz * lato * f * 0.2, 0.3 + f * 0.12, uz * f * tra(0.2, 0.6) + ux * lato * f * 0.2]); this.suona(q, limita(f * 0.05, 0.05, 0.5)) }
  }

  /** Un mobile per terra: chi ci passa contro lo sposta col suo peso e ci lascia velocità. */
  ingombro(q, d, ux, uz, y) {
    const c = q.c; if (Math.hypot(c.p[0] - d.x, c.p[2] - d.z) > c.raggio + 0.4) return; const { r, a } = c.asse(), n = a[0] * a[0] + a[2] * a[2], t = n > 1e-6 ? limita(((d.x - c.p[0]) * a[0] + (d.z - c.p[2]) * a[2]) / n, -1, 1) : 0, x = c.p[0] + a[0] * t, z = c.p[2] + a[2] * t, h = c.p[1] + a[1] * t, l = Math.hypot(x - d.x, z - d.z) || 0.01, R = Math.min(r, 0.45); if (l > R + 0.28 || h - R > y + 1.6 || h + R < y + 0.1) return
    const nx = (x - d.x) / l, nz = (z - d.z) / l; if (nx * ux + nz * uz < 0.1) return; const J = c.urta([x - nx * R, limita(y + 0.5, h - R, h + R), z - nz * R], [nx * 0.99, 0.12, nz * 0.99], [ux * d.v, 0, uz * d.v], SCIATORE * 0.8, 0.1, 0.3); if (J <= 0) return
    this.svegli.add(q); const persa = Math.min(d.v, J / SCIATORE); d.v = Math.max(d.caduta ? 0 : 0.6, d.v - persa); if (persa > 0.3 && this.t > (q.calciata ?? 0)) { q.calciata = this.t + 0.5; this.suona(q, limita(persa / 5, 0.08, 0.9)); this.M.urti?.suChi(d, persa, -nx, -nz, 'scontro', c.massa < 45) }
  }

  passo(dt, occhio) {
    this.t += dt; dt = Math.min(dt, 0.05); this.chiazze.passo(dt); this.grossi = this.tutte.filter((q) => q.R.mobile && !q.fisso).map((q) => q.c)
    for (const q of [...this.svegli]) {
      const c = q.c, [x, y, z] = c.p; if (q.fisso) { this.svegli.delete(q); continue }
      if (q.pieno > 0.08) { const su = 1 - 2 * (c.q[0] ** 2 + c.q[2] ** 2); if (su < 0.6) { const via = Math.min(q.pieno, dt * (1.4 + 3 * (0.6 - su))); if (Math.random() < dt * 40) { Q.fromArray(c.q); V.set(0, 1, 0).applyQuaternion(Q); const l = this.sotto(x, y, z) ?? this.M.altezza(x, z); this.schizzi.butta(x + V.x * 0.08, y + V.y * 0.08, z + V.z * 0.08, c.v[0] * 0.6 + V.x + tra(-0.3, 0.3), c.v[1] * 0.4 + V.y * 0.8, c.v[2] * 0.6 + V.z + tra(-0.3, 0.3), q.R.schiuma && Math.random() < 0.3 ? q.R.schiuma : q.R.liquido, tra(0.005, 0.010), l) } q.pieno -= via; if (q.pieno < 0.3 && !q.chiazza) this.rovescia(q, 0.3) } }
      if (!q.R.mobile) continue; avanza(c, dt, this.attorno(x, z, c.raggio)); if (this.t > (q.scossa ?? 0) && Math.hypot(...c.v) > 0.5) { q.scossa = this.t + 0.25; this.sveglia(c.p[0], c.p[2], c.raggio + 0.05, q) }
    }
    // chi è stato posato in fretta (adagia) tocca terra davvero appena c'è posto: così non resta dentro la gamba di un tavolo o un piatto
    while (this.coda?.length && this.svegli.size < MISURE.svegli * 0.7) { const q = this.coda.shift(), c = q.c; if (q.via || !c.dorme) continue; c.p[1] += 0.012; c.dorme = false; c.posa = null; c.quieto = 0; this.svegli.add(q) }
    this.piccole(dt); if (!this.svegli.size) this.prepara()
    for (const q of [...this.svegli]) {
      const c = q.c, soffice = this.M.urti?.neve(c.p[0], c.p[2]) ?? 0
      if (c.botta > 0.9) { if (q.R.rompe && c.botta > q.R.rompe * tra(0.8, 1.25) * (c.suDuro ? 1 : 2.1 + 5 * soffice)) { this.scrivi(q); this.rompi(q, c.botta); continue } if (this.t > (q.zitta ?? 0)) { q.zitta = this.t + 0.12; this.suona(q, limita(c.botta * (c.suDuro ? 0.07 : 0.035) * (0.5 + q.R.massa * 0.5), 0, 0.6)) } }
      if (c.dorme && q.R.resto && c.entrato > 0.003) { this.togli(q); continue } // una scheggia nata dentro il legno non resta lì
      this.scrivi(q); if (c.dorme) this.svegli.delete(q)
    }
    if (occhio && (this.guarda = (this.guarda ?? 0) - dt) < 0) { this.guarda = 0.4; this.occhio = { x: occhio.x, z: occhio.z }; if (this.riposti.length) this.ritrova(occhio); for (const q of [...this.tutte]) { const l = Math.hypot(q.c.p[0] - occhio.x, q.c.p[2] - occhio.z), eta = this.t - q.nato; if (q.R.mobile) continue; if (l > 75 && eta > 25 || q.R.resto && l > 45 && (q.c.dorme || eta > 20)) { this.riponi(q); continue } const f = l > 7; if (q.h && f !== q.lontano && q.h.v.maglie.some((m) => m.banda !== undefined)) { q.lontano = f; this.scrivi(q) } }
      for (const g of this.gruppi()) if (g.smosso && g.pronto && g.calma > 60 && g.visto > 45) this.riordina(g, occhio) } // con calma e senza nessuno che guarda, qualcuno riapparecchia
  }
  /** Le cose piccole si muovono tutte insieme, così ognuna sa dove sono le altre. Quelle ancora in ordine sui tavoli reggono un colpetto; uno più forte le fa partire. */
  piccole(dt) {
    const L = this.tutte.filter((q) => !q.R.mobile && !q.fisso); if (!L.some((q) => !q.c.dorme)) return
    const F = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const { c } of L) if (!c.dorme) { const r = c.raggio + 1.2; x0 = Math.min(x0, c.p[0] - r); x1 = Math.max(x1, c.p[0] + r); z0 = Math.min(z0, c.p[2] - r); z1 = Math.max(z1, c.p[2] + r) }
    for (const g of this.gruppi()) if (g.pronto && g.posate) for (const q of g.posate) if (q.h && q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1) F.push(this.inOrdine(g, q))
    assesta(L.map((q) => q.c), dt, { attorno: (c) => this.attorno(c.p[0], c.p[2], c.raggio), fermi: F, urtato: ({ g, q }, v) => { if (this.quanti(false) < MISURE.tutti && this.svegli.size < MISURE.svegli) this.smuovi(g, q, v.map((k) => k * 0.5)) } })
    for (const q of L) if (!q.c.dorme && !q.via) this.svegli.add(q)
  }
  inOrdine(g, q) { if (q.posto?.h !== q.h) { const c = this.scatola(q.tipo).c; q.posto = { ...fermo(this.guscio(q.tipo), M2.copy(q.m).multiply(M.makeTranslation(c.x, c.y, c.z))), h: q.h, q: { g, q } } } return q.posto }
  azzera() { for (const q of [...this.tutte]) this.togli(q); this.riposti.length = 0; this.rotte.clear(); for (const g of this.gruppi()) for (const p of g.gente ?? []) this.portaAddosso(p) }
  via() { this.azzera(); this.chiazze.togli() }
}
