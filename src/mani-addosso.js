// Le mani dello sciatore: due guanti con le dita, o le mani nude quando li toglie. Qui si decide come stanno le dita e dove va la mano dato il polso.
// Le forme vengono da src/mani.js, le prese da src/prese.js.
//   mani.vuole(i, 'bombardino')     → la presa che la mano i (0 sinistra, 1 destra) deve raggiungere; anche una fila di 21 gradi
//   mani.nude(true)                 → via i guanti: pelle, polsino della giacca, manica lunga
//   mani.metti(i, polso, q)         → la mano con quell'orientamento, attaccata al polso
//   mani.dove(i, 'bombardino', M)   → dove sta la cosa stretta in quella mano (Matrix4, nello spazio dello sciatore)
import * as THREE from 'three'
import { Mano, carica, pelle, stoffa } from './mani.js'
import { presa, specchia } from './prese.js'
export { carica }

/** Il polso, visto dall'origine della mano destra (dove passa quello che si stringe). */
export const POLSO = new THREE.Vector3(0.026, 0, 0.095)
/** Quanto sta avanti il pugno sul polso, lungo l'avambraccio. */
export const PUGNO = 0.095
// Indice, medio, anulare, mignolo, ventaglio e pollice fuori dal pomolo.
const APERTURA = [-16,6,3, -12,6,3, -12,6,3, -24,0,4, 6,1,-4,-10, 30,24,-16,-4,-8]
// Corsa normalizzata del manico. Al ritorno le falangi distali si
// incurvano prima che le nocche scendano sulla presa. Il pollice lascia
// libero il varco al pomolo fino agli ultimi millimetri.
const CORSA = [.235,.26,.28, .26,.29,.31, .245,.27,.29, .21,.235,.255, .235,.26,.245,.21]
const curva = t => t * t * (3 - 2 * t)
const V1 = new THREE.Vector3(), M1 = new THREE.Matrix4(), UNO = new THREE.Vector3(1, 1, 1)

/** Il nastro del laccio: segue i punti restando piatto contro la mano. verso(p): da che parte sta il fuori. */
function nastro(punti, largo, spesso, fuori, giri = 48) {
  const c = new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p)), true, 'centripetal'), pos = [], idx = [], t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3()
  for (let i = 0; i <= giri; i++) { c.getPointAt((i % giri) / giri, p); c.getTangentAt((i % giri) / giri, t); fuori(p, n); n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n); for (const [x, y] of [[-1, 0.4], [-0.86, 1], [0.86, 1], [1, 0.4], [0.86, 0], [-0.86, 0]]) pos.push(p.x + b.x * x * largo / 2 + n.x * y * spesso, p.y + b.y * x * largo / 2 + n.y * y * spesso, p.z + b.z * x * largo / 2 + n.z * y * spesso) }
  for (let i = 0; i < giri; i++) for (let j = 0; j < 6; j++) { const a = i * 6 + j, d = i * 6 + (j + 1) % 6; idx.push(a, a + 6, d, d, a + 6, d + 6) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

export class ManiAddosso {
  constructor(tu) {
    this.tu = tu; this.senza = false; this.livello = 0; this.ora = null
    // finché le forme non sono arrivate: una sagoma tonda
    const sagoma = new THREE.SphereGeometry(0.045, 14, 10).scale(0.75, 1, 1.05), tubo = new THREE.CylinderGeometry(0.046, 0.056, 0.09, 16, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 0.03)
    this.pezzi = [-1, 1].map((lato) => { const q = { lato, mano: new THREE.Group(), polso: new THREE.Group(), P: null, vuole: 'bastone', svelta: 12 }; q.mano.add(new THREE.Mesh(sagoma, tu.mat.mani)); q.polso.add(new THREE.Mesh(tubo, tu.mat.mani)); return q })
  }
  /** Arrivate le forme: i guanti veri. */
  monta(giacca) {
    const tu = this.tu, neve = tu.M.neveMani; stoffa(tu.mat.mani, neve); tu.mat.mani.needsUpdate = true; this.pelle = pelle(undefined, neve); this.tessuto = new THREE.MeshStandardMaterial({ color: new THREE.Color(giacca).multiplyScalar(0.8), roughness: 0.92, side: THREE.DoubleSide })
    this.fettuccia = new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.85, side: THREE.DoubleSide })
    for (const [i, q] of this.pezzi.entries()) {
      for (const g of [q.mano, q.polso]) for (const m of [...g.children]) if (m.isMesh) g.remove(m)
      q.guanto = new Mano(q.lato, 'guanto', tu.mat.mani, Math.min(1, this.livello), q); q.vera = q.guanto
      // il laccio del bastone, piatto: dalla cima dell'impugnatura dietro il polso e di nuovo su, fra pollice e palmo
      const s = q.lato, giro = [[-0.008, 0.074, 0.006], [0.012, 0.064, 0.02], [0.041, 0.04, 0.05], [0.0555, 0.008, 0.074], [0.05, -0.018, 0.088], [0.026, -0.036, 0.09], [0.003, -0.022, 0.082], [-0.0065, 0.006, 0.066], [-0.0125, 0.03, 0.044], [-0.014, 0.058, 0.018]].map(([x, y, z]) => [x * s, y, z]), cuore = new THREE.Vector3(0.024 * s, 0.004, 0.06)
      q.laccio = new THREE.Mesh(nastro(giro, 0.0125, 0.0014, (p, n) => n.subVectors(p, cuore)), this.fettuccia); q.mano.add(q.laccio)
      const cade = [[0, 0.083, 0.006], [0.018, 0.115, 0.012], [0.044, 0.165, 0.004], [0.02, 0.205, -0.004], [-0.02, 0.205, -0.004], [-0.044, 0.165, 0.004], [-0.018, 0.115, 0.012]]
      q.appeso = new THREE.Mesh(nastro(cade, 0.0125, 0.0014, (p, n) => n.set(p.x, p.y - 0.15, 0)), this.fettuccia); q.appeso.visible = false; tu.bastoni[i].add(q.appeso)
      for (const m of [q.guanto.maglia, q.guanto.manica, q.laccio, q.appeso]) { m.userData.fatto = true; m.castShadow = m.receiveShadow = true }
    }
    this.pronte = true; if (this.senza) { this.senza = false; this.nude(true) }
  }
  dettaglio(l) { this.livello = l; if (this.pronte) for (const q of this.pezzi) for (const m of [q.guanto, q.nuda]) m?.livello(Math.min(1, l)) }
  /** Via i guanti, o di nuovo su. */
  nude(si) {
    if (si === this.senza) return; this.senza = si; if (!this.pronte) return
    for (const q of this.pezzi) {
      if (si && !q.nuda) { q.nuda = new Mano(q.lato, 'nuda', this.pelle, Math.min(1, this.livello), q); q.nuda.maglia.userData.fatto = true; q.nuda.polsino = new THREE.Mesh(polsino(), this.tessuto); q.nuda.polsino.userData.fatto = true; q.nuda.polsino.castShadow = q.nuda.polsino.receiveShadow = true; q.polso.add(q.nuda.polsino) }
      q.guanto.maglia.visible = q.guanto.manica.visible = !si; if (q.nuda) q.nuda.maglia.visible = q.nuda.polsino.visible = si; q.vera = si ? q.nuda : q.guanto; if (q.P) q.vera.metti(q.P)
    }
    this.tu.atleta?.manica(si ? 0.5 : 0.457)
  }
  get tipo() { return this.senza ? 'nuda' : 'guanto' }
  vuole(i, che, svelta = 12) { const q = this.pezzi[i]; q.vuole = che ?? 'sciolta'; q.svelta = svelta }
  /** Le dita vanno verso la presa voluta. tempo: l'orologio della posa (senza: subito). */
  passo(tempo) {
    if (!this.pronte) return; const dt = tempo === undefined || this.ora === null ? 1 : Math.min(0.1, Math.max(0, tempo - this.ora)); this.ora = tempo ?? null
    for (const q of this.pezzi) {
      const giocatore = !this.senza && this.tu.atleta?.tipo === 'tu'
      // L'apertura segue la corsa del manico, anche al ritorno.
      // Evita che le dita inseguano il bastone già passato attraverso il palmo.
      if (giocatore && !this.bastone && (q.vuole === 'bastone' || q.rilascio != null)) {
        // Il bordo imbottito sul mignolo tocca prima della nocca.
        // Copia privata anche se si entra in scena con il bastone appeso.
        this.bastone = presa('bastone', this.tipo).P.slice()
        this.bastone[9] -= 7
      }
      if (giocatore && q.rilascio != null) {
        const k = q.rilascio, riposo = curva(Math.max(0, Math.min(1, (k - .32) / .4)))
        const pollice = curva(Math.min(1, k / .15))
        const distesa = presa('sciolta', this.tipo).P, P = q.P ??= new Float32Array(21)
        for (let j = 0; j < P.length; j++) {
          const apre = j < 16 ? curva(Math.min(1, k / CORSA[j])) : pollice
          const libera = APERTURA[j] + riposo * (distesa[j] - APERTURA[j])
          P[j] = this.bastone[j] + apre * (libera - this.bastone[j])
        }
        q.vera.metti(P)
        continue
      }
      let T = typeof q.vuole === 'string' ? presa(q.vuole, this.tipo)?.P : q.vuole
      if (!T) continue
      if (giocatore && q.vuole === 'bastone') T = this.bastone
      const k = q.P ? 1 - Math.exp(-dt * q.svelta) : 1, P = (q.P ??= Float32Array.from(T)); let mosso = k === 1; for (let j = 0; j < 21; j++) { const d = T[j] - P[j]; if (Math.abs(d) > 0.05) { P[j] += d * k; mosso = true } } if (mosso) q.vera.metti(P) }
  }
  /** La mano attaccata al polso, con quell'orientamento. Torna il punto dove stringe. */
  metti(i, polso, q) { const g = this.pezzi[i]; g.mano.quaternion.copy(q); return g.mano.position.copy(polso).sub(V1.set(POLSO.x * g.lato, POLSO.y, POLSO.z).applyQuaternion(q)) }
  posto(i, nome) { const r = presa(nome, this.tipo); if (!r?.posto) return null; return i ? r.posto : (r.manca ??= specchia(r.posto)) }
  dove(i, nome, M = new THREE.Matrix4()) { const g = this.pezzi[i].mano, P = this.posto(i, nome); M.compose(g.position, g.quaternion, UNO); return P ? M.multiply(P) : M }
  /** Il contrario: dove deve stare la mano perché la cosa stia in M. Torna { p, q } della mano. */
  per(i, nome, M, out = { p: new THREE.Vector3(), q: new THREE.Quaternion() }) { M1.copy(M); const P = this.posto(i, nome); if (P) M1.multiply(INV.copy(P).invert()); M1.decompose(out.p, out.q, S1); return out }
  /** Il laccio: infilato (0), o col bastone che pende dal polso (1); niente se il bastone non c'è. */
  lacci(i, bastone, pende) { const q = this.pezzi[i]; if (!q.laccio) return; q.laccio.visible = bastone && !pende && !this.senza; q.appeso.visible = bastone && pende }
}
const INV = new THREE.Matrix4(), S1 = new THREE.Vector3()
let POLSINO = null
/** Il polsino di maglia della giacca, che si vede quando il guanto non c'è: coste, orlo doppio, e un po' di manica sopra. */
function polsino() {
  if (POLSINO) return POLSINO; const N = 72, S = [[-0.004, 0.0275, 0.0315], [-0.0075, 0.0298, 0.0338], [-0.0055, 0.032, 0.036], [0.004, 0.0326, 0.0366], [0.016, 0.0334, 0.0374], [0.027, 0.0352, 0.0392], [0.034, 0.038, 0.0415], [0.046, 0.0405, 0.044], [0.07, 0.042, 0.0455]], pos = [], idx = []
  for (const [z, a, b] of S) for (let j = 0; j <= N; j++) { const t = j / N * Math.PI * 2, r = 1 + 0.018 * Math.cos(j * Math.PI) * (z < 0.03 ? 1 : 0); pos.push(Math.cos(t) * a * r, Math.sin(t) * b * r, z) }
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < N; j++) { const q = i * (N + 1) + j, w = q + N + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  POLSINO = new THREE.BufferGeometry(); POLSINO.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); POLSINO.setIndex(idx); POLSINO.computeVertexNormals(); return POLSINO
}
