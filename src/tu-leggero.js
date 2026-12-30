// Chi scia è sempre a schermo e da solo faceva mezzo milione di triangoli, quasi altrettanti nell'ombra. Alla distanza di gioco la maggior parte è più piccola di un punto dello schermo.
// Qui ogni suo pezzo grande riceve elenchi di triangoli più corti (stessi vertici, errore in millimetri) e a ogni quadro si usa il più corto che sbaglia meno di MEZZO punto. Da vicino e nelle scene torna quello pieno.
//   const L = new TuLeggero(tu); L.passo(camera, alto)   gli elenchi li fa un operaio a parte; se il gioco cambia un capo (sci, casco, zaino) il pezzo nuovo resta pieno finché i suoi non sono pronti
import * as THREE from 'three'
import { dati, spoglia } from './tu-elenchi-dati.js'
import { COPIA } from './una-copia.js'
import { conFasce, fasceDi, ombraCorta } from './ordine-triangoli.js'
export { dati, PIEGA } from './tu-elenchi-dati.js'
export const MEZZO = .5, MINIMO = 1500, STOFFA = 1.45, VESTITO = [2, 2.2, 2.2] /* una per fascia: il primo cambio serve alla distanza di gioco, gli altri restano prudenti. Con 2,2 anche lì, a 1080p, alla distanza normale di gioco (266 punti al metro), restava sempre tutto pieno: prova in pieghe-leggere.mjs. Tuta, zaino e pezzi fittissimi (attacchi con la piastra): a 3 m si vedeva sparire una piega della manica e muoversi la coda della piastra */, FITTO = 25000 // stoffa: rannicchiato, l'errore cresce ancora un poco (misurato in prove/pieghe-leggere.mjs): si dichiara, e il cambio avviene più lontano. Per il metallo di attacchi e scarponi la stessa prudenza: a 2 m si vedevano muovere le molle
const V = new THREE.Vector3(), W = new THREE.Vector3(), S = new THREE.Vector3(), Z = new THREE.Quaternion()
const adatta = (m) => { const g = m.geometry, P = g?.attributes.position; return m.isMesh && m.visible && !((g.morphAttributes.position?.length ?? 0) > 6) /* il semplificatore regge 32 numeri a punto */ && !m.isInstancedMesh && P && !P.isInterleavedBufferAttribute && g.index && g.index.count / 3 >= MINIMO && !g.groups.length && g.drawRange.start === 0 && g.drawRange.count >= g.index.count && !/^(capelli|barba|ciglio|ciglia|pelle|occhio|cornea|bocca|neve sugli attrezzi)$/.test(m.name) && m.material?.name !== 'testa' } // il viso resta sempre pieno; la neve sugli attrezzi cambia forma da sola
/** Una geometria uguale (stessi vertici in memoria) con gli elenchi in fila. */
export function conElenchi(g, { tutti, F }, vestito = false) {
  const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.morphAttributes = g.morphAttributes; c.morphTargetsRelative = g.morphTargetsRelative
  c.setIndex(new THREE.BufferAttribute(tutti, 1)); c.boundingBox = g.boundingBox; c.boundingSphere = g.boundingSphere; c.userData = g.userData; return conFasce(c, F.map(([o, n, mm], i) => [o, n, mm * (vestito ? VESTITO[i - 1] ?? 1 : STOFFA)]))
}
export class TuLeggero {
  constructor(tu, conto = null, mezzo = MEZZO) { this.tu = tu; this.mezzo = mezzo /* sul telefono un punto è un decimo di millimetro: 0,8 */; this.pezzi = []; this.fatte = new WeakMap(); this.quadri = 0; this.piena = false; this.conto = conto ?? this.operaio() }
  operaio() {
    const w = this.w = new Worker(new URL('./tu-leggero.worker.js', import.meta.url), { type: 'module' }), attese = new Map(); let n = 0
    w.onmessage = ({ data: { id, r, no } }) => { const q = attese.get(id); attese.delete(id); if (r) q?.si(r); else q?.no(new Error(no)) }; w.onerror = (e) => { for (const q of attese.values()) q.no(new Error(e.message || 'operaio fermo')); attese.clear() }
    return (d) => new Promise((si, no) => { attese.set(++n, { si, no }); w.postMessage({ id: n, d }) })
  }
  /** Che cosa ha addosso adesso. I pezzi nuovi vanno all'operaio, uno per volta. */
  cerca() {
    this.pezzi.length = 0; let nuovo = null
    this.tu.gruppo.traverse((m) => { if (!m.isMesh) return; if (fasceDi(m.geometry)) { if (m.userData.corto) this.pezzi.push(m); return } if (!adatta(m)) return; const c = this.fatte.get(m.geometry); if (c?.isBufferGeometry) this.metti(m, c); else if (c === undefined) nuovo ??= m }); return nuovo
  }
  metti(m, c) {
    m.userData.intera ??= m.geometry // sciatore.dettaglio() riparte sempre da quella piena
    const w = m.morphTargetInfluences && [...m.morphTargetInfluences]; m.geometry = c; if (w) { m.updateMorphTargets(); m.morphTargetInfluences.splice(0, w.length, ...w) }
    m.userData.corto = true; ombraCorta(m); m.userData.intera.userData.condivisa = true /* stessi vertici: non scendono dalla scheda (magazzino.js) */; this.pezzi.push(m)
  }
  async prepara(m) {
    const g = m.geometry; this.fatte.set(g, null); await COPIA.piano?.([...Object.values(g.attributes), ...g.morphAttributes.position ?? []]) /* se i vertici stanno solo sulla scheda si aspettano senza fermare il gioco */; m.updateWorldMatrix(true, false); m.matrixWorld.decompose(V, Z, S); const e = await this.conto({ ...(this.w ? { g: spoglia(g), scala: S.x || 1 } : dati(g, S.x || 1)), stoffa: !!(m.userData.zaino || m.userData.tuta || m.name === 'scaldacollo') }) /* gli scarponi si piegano ma sono plastica */; const c = conElenchi(g, e, !!(m.userData.zaino || m.userData.tuta) || g.index.count / 3 > FITTO)
    this.fatte.set(g, c); this.tu.gruppo.traverse((o) => { if (o.isMesh && o.geometry === g) this.metti(o, c) }); return c
  }
  passo(camera, alto) {
    if (!this.fa && this.quadri++ % 30 === 0) { const m = this.cerca(); if (m) this.fa = this.prepara(m).catch((e) => console.warn('[chi scia leggero]', m.name || m.material?.name || m.material?.type, m.geometry.attributes.position.count, e.message)).finally(() => { this.fa = null; this.quadri = 0 }) }
    W.setFromMatrixPosition(this.tu.gruppo.matrixWorld); V.setFromMatrixPosition(camera.matrixWorld); W.y = Math.min(W.y + 1.8, Math.max(W.y, V.y)) // il punto del corpo più vicino alla camera, non i piedi
    const d = Math.max(.2, V.distanceTo(W) - .45), perMetro = this.perMetro = alto / (2 * d * Math.tan((camera.fov ?? 50) * Math.PI / 360))
    for (const m of this.pezzi) { const g = m.geometry, f = fasceDi(g); if (!f) continue; let k = 0; if (!this.piena) for (let i = 1; i < f.length - 1; i++) if (f[i][2] / 1000 * perMetro < this.mezzo * (g.drawRange.start >= f[i][0] ? 1 : .92)) k = i; if (g.drawRange.start !== f[k][0]) g.setDrawRange(f[k][0], f[k][1]) }
  }
}
