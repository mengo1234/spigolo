// Chi scia è sempre a schermo e da solo faceva mezzo milione di triangoli, quasi altrettanti nell'ombra. Alla distanza di gioco la maggior parte è più piccola di un punto dello schermo.
// Qui ogni suo pezzo grande riceve gli elenchi più corti di ordine-triangoli.js (stessi vertici, errore in millimetri) e a ogni quadro si usa il più corto che sbaglia meno di MEZZO punto. Da vicino e nelle scene torna quello pieno.
//   const L = new TuLeggero(tu); L.passo(camera, alto)   un pezzo per volta, a tempo perso; se il gioco cambia un capo (sci, casco, zaino) il pezzo nuovo si prepara da sé
import * as THREE from 'three'
import { FASCE_MM, conFasce, fasceDi, ombraCorta, ordina, raffina, raffinato, semplici } from './ordine-triangoli.js'
export const MEZZO = .5, MINIMO = 1500
const V = new THREE.Vector3(), W = new THREE.Vector3(), S = new THREE.Vector3()
const adatta = (m) => { const g = m.geometry, P = g?.attributes.position; return m.isMesh && !m.isInstancedMesh && P && !P.isInterleavedBufferAttribute && g.index && g.index.count / 3 >= MINIMO && !g.groups.length && g.drawRange.start === 0 && g.drawRange.count >= g.index.count && !/^(capelli|barba|ciglio|ciglia|pelle|occhio|cornea|bocca)$/.test(m.name) } // la testa ha già i suoi livelli (testa-nuova.js)
/** Una geometria uguale con gli elenchi in fila. scala: quanti metri fa un'unità della maglia. */
export function accorcia(g, scala = 1) {
  const P = g.attributes.position, n = P.count, I = ordina(g.index.array, 0, g.index.count, n), Q = g.attributes.normal, u = g.attributes.uv ?? g.attributes.metri
  const elenchi = semplici({ i: I, n }, () => { const p = new Float32Array(n * 3), a = new Float32Array(n * 5); for (let i = 0; i < n; i++) { p[i * 3] = P.getX(i) * scala; p[i * 3 + 1] = P.getY(i) * scala; p[i * 3 + 2] = P.getZ(i) * scala; if (Q) { a[i * 5] = Q.getX(i); a[i * 5 + 1] = Q.getY(i); a[i * 5 + 2] = Q.getZ(i) } if (u) { a[i * 5 + 3] = u.getX(i); a[i * 5 + 4] = u.getY(i) } } return { P: p, A: a } })
  const T = [I, ...elenchi], f = [], tutti = new (n > 65535 ? Uint32Array : Uint16Array)(T.reduce((s, x) => s + x.length, 0)); let o = 0; T.forEach((x, k) => { tutti.set(x, o); f.push([o, x.length, k === 0 ? 0 : FASCE_MM[k - 1] ?? Infinity]); o += x.length })
  const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.morphAttributes = g.morphAttributes; c.morphTargetsRelative = g.morphTargetsRelative; c.setIndex(new THREE.BufferAttribute(tutti, 1)); c.boundingBox = g.boundingBox; c.boundingSphere = g.boundingSphere; c.userData = g.userData; return conFasce(c, f)
}
const fatte = new WeakMap() // geometria piena → geometria con gli elenchi
export class TuLeggero {
  constructor(tu) { this.tu = tu; this.pezzi = []; this.coda = []; this.conto = 0; this.piena = false; raffina().catch(() => {}) }
  /** Si guarda ogni tanto che cosa ha addosso. */
  cerca() { this.pezzi.length = 0; this.coda.length = 0; this.tu.gruppo.traverse((m) => { if (!m.isMesh) return; if (fasceDi(m.geometry)) { if (m.userData.corto) this.pezzi.push(m) } else if (adatta(m)) this.coda.push(m) }) }
  prepara(m) { const g = m.geometry; if (!adatta(m)) return; let c = fatte.get(g); if (!c) { m.userData.intera ??= g /* sciatore.dettaglio() parte sempre da quella piena */; m.matrixWorld.decompose(V, new THREE.Quaternion(), S); fatte.set(g, c = accorcia(g, S.x || 1)) } m.geometry = c; if (m.morphTargetInfluences) { const w = [...m.morphTargetInfluences]; m.updateMorphTargets(); m.morphTargetInfluences.splice(0, w.length, ...w) } if (!m.userData.corto) { m.userData.corto = true; ombraCorta(m) } this.pezzi.push(m) }
  /** Tutto subito, durante il caricamento, con un respiro fra un pezzo e l'altro. */
  async tutto() { await raffina(); this.cerca(); while (this.coda.length) { this.prepara(this.coda.shift()); await new Promise((k) => setTimeout(k, 0)) } }
  passo(camera, alto) {
    if (!raffinato()) return; if (this.conto++ % 60 === 0) this.cerca(); if (this.coda.length && this.conto % 6 === 0) this.prepara(this.coda.shift())
    const d = camera.isPerspectiveCamera ? V.setFromMatrixPosition(camera.matrixWorld).distanceTo(W.setFromMatrixPosition(this.tu.gruppo.matrixWorld).setY(V.y < W.y + 1.8 && V.y > W.y ? V.y : W.y + 1)) - .45 : 99, perMetro = alto / (2 * Math.max(.2, d) * Math.tan((camera.fov ?? 50) * Math.PI / 360)); this.perMetro = perMetro
    for (const m of this.pezzi) { const g = m.geometry, f = fasceDi(g); if (!f) continue; let k = 0; if (!this.piena) for (let i = 1; i < f.length - 1; i++) if (f[i][2] / 1000 * perMetro < MEZZO * (g.drawRange.start >= f[i][0] ? 1 : .92)) k = i; if (g.drawRange.start !== f[k][0]) g.setDrawRange(f[k][0], f[k][1]) }
  }
}
