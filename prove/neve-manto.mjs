// Il manto di neve sugli attrezzi, solo la forma (Node): sta sopra l'attrezzo, è sottile ai bordi, dove non c'è neve sta sotto il dorso, niente numeri rotti. node prove/neve-manto.mjs
import * as THREE from 'three'
globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }) }
const { NeveAttrezzi } = await import('../src/neve-attrezzi.js'), { Manto } = await import('../src/neve-manto.js'), { geometriaAttrezzo } = await import('../src/attacchi.js'), { formaSci, formaTavola } = await import('../src/attrezzi-grafiche.js')
let male = 0; const ok = (c, t, n = '') => { if (!c) male++; console.log(c ? '  ok ' : '  NO ', t, n) }
for (const id of ['cresta', 'fuorivia', 't-cresta']) {
  const tav = id.startsWith('t-'), F = (tav ? formaTavola : formaSci)(id), g = geometriaAttrezzo(id, 0), lama = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); lama.morphTargetInfluences ??= [0, 0, 0]
  const M = new Manto(lama, tav ? -1 : 0), nv = new NeveAttrezzi(); M.forma('p' + id, F, tav); const t0 = performance.now(); nv.metti(0.75); ok(M.passo(nv), id + ': si fa'); const primo = performance.now() - t0, V = M.m.geometry.attributes.position.array, p = M.p
  let alto = 0, rotti = 0, media = 0, sopra = 0, bordo = 0; for (let k = 0; k < p.X.length; k++) { const h = M.H[k]; if (!Number.isFinite(V[k * 3 + 1])) rotti++; if (p.via[k]) continue; alto = Math.max(alto, h); if (h > 0) { sopra++; media += h } if (p.bordo[k] < 0.02) bordo = Math.max(bordo, h) }
  ok(!rotti, id + ': nessun numero rotto'); ok(alto > 0.006 && alto < 0.034, id + ': spessore vero', `${(alto * 1000).toFixed(1)} mm al massimo, ${(media / sopra * 1000).toFixed(1)} in media, copre ${(100 * sopra / p.X.length).toFixed(0)}%`); ok(bordo < 0.012, id + ': sottile sul bordo', `${(bordo * 1000).toFixed(1)} mm`)
  const prima = Float32Array.from(M.H); nv.metti(0.7405); M.passo(nv); let salto = 0; for (let k = 0; k < prima.length; k++) salto = Math.max(salto, Math.abs(prima[k] - M.H[k])); ok(salto < 0.0015 && salto > 0, id + ': cala senza scatti', `${(salto * 1000).toFixed(2)} mm`)
  let t = 0; for (let i = 0; i < 30; i++) { nv.metti(0.5 + 0.02 * (i & 1)); const a = performance.now(); M.passo(nv); t += performance.now() - a } nv.metti(0); M.passo(nv); ok(!M.m.visible, id + ': pulito non si disegna'); console.log(`  ·   ${primo.toFixed(1)} ms la prima volta, ${(t / 30).toFixed(2)} ms a rifacimento, ${M.m.geometry.index.count / 3} triangoli`)
}
console.log(male ? `${male} da sistemare` : 'Il manto torna.'); process.exit(male ? 1 : 0)
