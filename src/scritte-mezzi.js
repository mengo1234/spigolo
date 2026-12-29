import {pelleElicottero,pelleMotoslitta} from './pelli-mezzi.js'
// Le scritte dei carabinieri su motoslitta ed elicottero: decalcomanie che seguono la carrozzeria (si ritagliano dalle maglie già scaricate).
// Una tela e un materiale per tutto. La fiamma è disegnata da noi (marche.js), non è lo stemma dell'Arma.
//   scrivi(id, gruppo)   → gruppo è quello di modello(id, 'mezzi'): le scritte compaiono insieme al modello
import * as THREE from 'three'
import { fiamma } from './marche.js'

/** Dove: [cella, centro, direzione da cui si guarda, 'destra' di chi legge, larghezza in metri, materiali su cui attaccarla]. Avanti = −z. */
const POSTI = {
  motoslitta: [1, -1].flatMap((l) => [
    ['bianca', [l * 0.3, 0.71, -0.225], [l, 0.25, 0], [0, 0, -l], 0.37, ['pelle_m']],
    ['blu', [l * 0.25, 0.455, 0.76], [l, 0, 0], [0, 0, -l], 0.86, ['acciaio']],
  ]).concat([['bianca', [-0.035, 0.70, 1.5], [0, 0, 1], [1, 0, 0], 0.29, ['pelle_m']], ['fiamma', [0, 0.80, -0.62], [0, 1, -0.55], [-1, 0, 0], 0.17, ['pelle_m']]]),
  elicottero: [1, -1].flatMap((l) => [
    ['bianca', [l * 0.9, 0.93, -0.35], [l, -0.45, 0], [0, 0, -l], 1.7, ['pelle_e']],
    ['fiamma', [l * 0.6, 2.24, 1.25], [l, 0, 0], [0, 0, -l], 0.42, ['pelle_e']],
  ]).concat([['bianca', [0, 0.9, 0.1], [0, -1, 0], [0, 0, -1], 2.3, ['pelle_e']]]),
}
const CELLE = { bianca: [0, 0, 1024, 208], blu: [0, 208, 1024, 208], fiamma: [0, 416, 208, 208] }, TELA = [1024, 624]
const decal = [], scafi = new Map()
function materiale(esercito) {
  const materia=decal[+esercito], testo=esercito?'ESERCITO':'CARABINIERI'
  if (materia) return materia; const c = document.createElement('canvas'); [c.width, c.height] = TELA; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const riga = (y, colore) => { x.save(); x.font = '800 200px "Barlow Condensed", "Arial Narrow", sans-serif'; x.letterSpacing = '10px'; const w = x.measureText(testo).width - 10; x.translate(512, y + 104); x.scale(990 / w, 1.12); x.fillStyle = colore; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(testo, -w / 2, 70); x.restore() }
  const disegna = () => { x.clearRect(0, 0, ...TELA); riga(0, '#f3f5f7'); riga(208, '#14234a'); if (!esercito) fiamma(x, 104, 520, 92, '#f3f5f7', '#b8141f'); t.needsUpdate = true }; disegna(); document.fonts?.load('800 200px "Barlow Condensed"').then(disegna).catch(() => {})
  return (decal[+esercito] = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.42, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }))
}
/** Ritaglia un poligono [u, v, …] col lato k (0 u, 1 v) a ±1. */
const taglia = (P, k, s) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = 1 - s * a[k], db = 1 - s * b[k]; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push(a.map((q, j) => q + (b[j] - q) * t)) } } return o }
const FATTE = new Map()
function geometria(id, parti) {
  if (FATTE.has(id)) return FATTE.get(id); const p = [], n = [], uv = [], a = new THREE.Vector3(), N = new THREE.Vector3()
  for (const [cella, centro, verso, destra, larga, dove] of POSTI[id.replace('_lontano', '')] ?? []) {
    const [cx, cy, cw, ch] = CELLE[cella], O = new THREE.Vector3(...centro), D = new THREE.Vector3(...destra).normalize(), S = new THREE.Vector3().crossVectors(new THREE.Vector3(...verso), D).normalize(), F = new THREE.Vector3().crossVectors(D, S).normalize(), mw = larga / 2, mh = mw * ch / cw, fondo = Math.max(0.5, larga * 0.35), su = larga * 0.0012 + 0.0008
    for (const g of parti) {
      if (!dove.includes(g.name)) continue; const G = g.geometry, P = G.attributes.position.array, Q = G.attributes.normal, I = G.index.array, V = P.length / 3, U = new Float32Array(V * 3)
      for (let i = 0; i < V; i++) { a.fromArray(P, i * 3).sub(O); U[i * 3] = a.dot(D) / mw; U[i * 3 + 1] = a.dot(S) / mh; U[i * 3 + 2] = a.dot(F) }
      for (let i = 0; i < I.length; i += 3) {
        const t = [I[i], I[i + 1], I[i + 2]]; let fuori = false; for (const k of [0, 1]) if (t.every((j) => U[j * 3 + k] > 1) || t.every((j) => U[j * 3 + k] < -1)) fuori = true; if (fuori || t.some((j) => Math.abs(U[j * 3 + 2]) > fondo)) continue
        if (t.some((j) => N.fromBufferAttribute(Q, j).dot(F) < 0.3)) continue
        let L = t.map((j) => { N.fromBufferAttribute(Q, j).normalize(); return [U[j * 3], U[j * 3 + 1], P[j * 3] + N.x * su, P[j * 3 + 1] + N.y * su, P[j * 3 + 2] + N.z * su, N.x, N.y, N.z] }); for (const [k, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) L = taglia(L, k, s)
        for (let k = 1; k + 1 < L.length; k++) for (const q of [L[0], L[k], L[k + 1]]) { p.push(q[2], q[3], q[4]); n.push(q[5], q[6], q[7]); uv.push((cx + 1 + (q[0] + 1) / 2 * (cw - 2)) / TELA[0], 1 - (cy + 1 + (1 - q[1]) / 2 * (ch - 2)) / TELA[1]) }
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); FATTE.set(id, g); return g
}
export function scrivi(id, gruppo, esercito=false) {
  if (POSTI[id.replace('_lontano', '')]) gruppo.userData.pronto.then(() => {
    if(esercito) for(const m of gruppo.children) if(['pelle_m','pelle_e'].includes(m.name)) {
      if(!scafi.has(m.name)) {
        const mat=m.material.clone()
        const disegno=m.name==='pelle_e'?pelleElicottero:pelleMotoslitta
        const tela=new THREE.CanvasTexture(disegno(true).colore)
        tela.colorSpace=THREE.SRGBColorSpace
        tela.wrapS=mat.map.wrapS;tela.wrapT=mat.map.wrapT
        mat.map=tela;mat.color.set(0xffffff);mat.roughness=.74;mat.clearcoat=.08
        scafi.set(m.name,mat)
      }
      m.material=scafi.get(m.name)
    }
    const o = new THREE.Mesh(geometria(id, gruppo.children.filter((c) => c.isMesh)), materiale(esercito)); o.receiveShadow = true; o.name = 'scritte'; o.userData.condivisa = true; gruppo.add(o) }).catch(() => {})
  return gruppo
}
