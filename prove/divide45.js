// Prova: il materiale del bosco è un programma solo che sa fare aghi, sagome, neve e corteccia. Qui i triangoli si dividono per specie, e ogni specie
// ha lo stesso programma coi rami impossibili già tolti: chi disegna un ago non porta con sé la corteccia. I conti che restano sono gli stessi, l'immagine anche.
import * as THREE from 'three'
/** Le condizioni sugli attributi che, per tutti i triangoli di una specie, hanno sempre la stessa risposta. lim: { nome: [min, max] }. */
export function decidi(testo, lim) {
  const n = '(-?\\d*\\.?\\d+)', certo = (op, v, [a, b]) => op === '>' ? (a > v ? true : b <= v ? false : null) : (b < v ? true : a >= v ? false : null)
  for (const k in lim) { const N = k.replace('.', '\\.'), [a, b] = lim[k], ab = a >= 0 ? [a, b] : b <= 0 ? [-b, -a] : [0, Math.max(-a, b)]
    testo = testo.replace(new RegExp(`abs\\(${N}\\)([<>])${n}`, 'g'), (t, op, v) => certo(op, +v, ab) ?? t).replace(new RegExp(`(?<![\\w.])${N}([<>])${n}(?![\\w.])`, 'g'), (t, op, v) => certo(op, +v, lim[k]) ?? t) }
  return testo
}
const EPS = 1e-4
export function specie(g) { // una chiave per triangolo, e fin dove arrivano gli attributi in ogni specie
  const F = g.attributes.fronda.array, U = g.attributes.uv.array, I = g.index.array, da = g.userData.ombra || 0, S = new Map()
  const nome = (i) => { const f = F[i] === 0.5 ? -0.03 : F[i], u = U[i * 2], v = U[i * 2 + 1]; return f > 3.9 ? 'cuscino' : f > 3.4 && f < 3.6 ? 'colletto' : f > 2.85 && f < 3.35 && u > 1.9 ? 'lama' : Math.abs(f) < 0.05 ? 'legno' : f < -0.05 ? 'sagoma' : 'resto' }
  for (let t = 0; t < I.length; t += 3) { const parte = t >= da && da ? 1 : 0, k = parte + nome(I[t]); let q = S.get(k); if (!q) S.set(k, q = { k: k.slice(1), parte, i: [], f: [9, -9], u: [9, -9], v: [9, -9] })
    for (let j = 0; j < 3; j++) { const i = I[t + j], f = F[i] === 0.5 ? -0.03 : F[i]; q.i.push(i); for (const [r, x] of [[q.f, f], [q.u, U[i * 2]], [q.v, U[i * 2 + 1]]]) { r[0] = Math.min(r[0], x - EPS); r[1] = Math.max(r[1], x + EPS) } } }
  return [...S.values()].sort((a, b) => a.parte - b.parte)
}
export function dividi(maglie) {
  const mat = new Map(), torna = [], limiti = new Map(), fatte = maglie.map((o) => [o, specie(o.geometry)])
  for (const [o, S] of fatte) for (const q of S) { const k = o.material.uuid + q.k, L = limiti.get(k) ?? { f: [9, -9], u: [9, -9], v: [9, -9] }; limiti.set(k, L); for (const c of 'fuv') { L[c][0] = Math.min(L[c][0], q[c][0]); L[c][1] = Math.max(L[c][1], q[c][1]) } } // un programma per specie e per materiale: gli stessi limiti per tutti gli alberi che lo usano
  for (const [o, S] of fatte) { const m = o.material, g = o.geometry, G = Object.assign(new THREE.BufferGeometry(), {}); for (const k in g.attributes) G.setAttribute(k, g.attributes[k]); G.userData = g.userData; G.boundingSphere = g.boundingSphere; G.boundingBox = g.boundingBox
    const I = new (g.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(g.index.count); let da = 0; const M = []
    for (const q of S) { const k = m.uuid + q.k, L = limiti.get(k); let c = mat.get(k); if (!c) { c = m.clone(); c.userData = m.userData; const era = m.onBeforeCompile; c.onBeforeCompile = (s, r) => { era.call(m, s, r); s.fragmentShader = decidi(s.fragmentShader, { vFronda: L.f, 'vMapUv.x': L.u, 'vMapUv.y': L.v }) }; c.customProgramCacheKey = () => m.customProgramCacheKey() + '|' + q.k + JSON.stringify(L); mat.set(k, c) }
      I.set(q.i, da); G.addGroup(da, q.i.length, M.length); M.push(c); da += q.i.length }
    G.setIndex(new THREE.BufferAttribute(I, 1)); const { onBeforeShadow, onAfterShadow } = o, inizio = g.userData.ombra; torna.push([o, { material: M, geometry: G, ombra: inizio && Object.hasOwn(o, 'onBeforeShadow') ? [() => G.setDrawRange(inizio, Infinity), () => G.setDrawRange(0, Infinity)] : null }, { material: m, geometry: g, onBeforeShadow, onAfterShadow }]) }
  return { materiali: [...mat.values()], specie: fatte.map(([o, S]) => S.map((q) => [q.parte, q.k, q.i.length / 3])), accendi() { for (const [o, n] of torna) { o.material = n.material; o.geometry = n.geometry; if (n.ombra) [o.onBeforeShadow, o.onAfterShadow] = n.ombra } }, spegni() { for (const [o, , v] of torna) { o.material = v.material; o.geometry = v.geometry; if (Object.hasOwn(o, 'onBeforeShadow')) { o.onBeforeShadow = v.onBeforeShadow; o.onAfterShadow = v.onAfterShadow } } } }
}
let D = null
globalThis.__leveNuove = (S) => ({ ...(globalThis.__altreLeve?.(S) ?? {}), 'alberi divisi': () => { D.accendi(); return () => D.spegni() } })
globalThis.__preparaLeve = async (S) => { const B = S.ap.boschi; D = dividi([...B.modelli, ...B.ricchi, ...B.leggeri]); console.log('specie', JSON.stringify(D.specie)); const t = performance.now(), dove = S.r.getRenderTarget(); D.accendi(); S.r.setRenderTarget(S.finitura.foto); try { await S.r.compileAsync({ traverse: (f) => [...B.modelli, ...B.ricchi, ...B.leggeri].forEach(f), traverseVisible() {} }, S.c, S.scenaAp) } finally { S.r.setRenderTarget(dove); D.spegni() } return { ms: Math.round(performance.now() - t), programmi: D.materiali.length, specie: D.specie.map((q) => q.map((x) => x.join(' ')).join(', ')) } }
