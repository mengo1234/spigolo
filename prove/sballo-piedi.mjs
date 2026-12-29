// I venditori stanno in piedi? Corpo vero, su un pendio a 1300 metri e girato in tutte le direzioni: le caviglie restano sotto il bacino e gli scarponi sulla neve. Senza grafica: node prove/sballo-piedi.mjs
import * as THREE from 'three'
import { readFileSync } from 'node:fs'
const rete = globalThis.fetch; globalThis.fetch = async (p) => new Response(readFileSync('public' + p))
const K = await import('../src/persone-corpo.js'), { CorpoAttore } = await import('../src/corpo-attore.js'); await K.caricaCorpi(); globalThis.fetch = rete
const x = new Proxy({ getImageData: (_, __, w, h) => ({ data: new Uint8Array(4 * w * h) }) }, { get: (o, k) => o[k] ?? (() => new Proxy({}, { get: () => () => {} })) }); globalThis.document = { createElement: () => ({ getContext: () => x }) }
const { VENDITORI, CorpoVenditore } = await import('../src/spacciatori.js'), V = (a, b, c) => new THREE.Vector3(a, b, c); let male = 0, peggio = 0, su = 0, casi = 0; const no = (t) => { if (male++ < 8) console.log('✗', t) }
for (const chi of VENDITORI) for (const pendio of [0, 0.08, 0.2]) for (const verso of [0, 1.2, 2.6, 4.1, 5.5]) {
  const mondo = { altezza: (x, z) => 1300 + pendio * x - pendio * 0.6 * z }, gruppo = new THREE.Group(), piedi = [new THREE.Group(), new THREE.Group()], a = { chi, t: 0, viso: new Float32Array(9), s: { gruppo, piedi, atleta: { scala: 1, W: {}, W0: V(0, 0.88, 0), braccia: [-1, 1].map((s) => ({ polso: V(s * 0.3, 0.8, 0), gomito: V(s * 0.3, 1.1, 0) })) } } }
  const corpo = (a.corpo = new CorpoAttore(a, { righe: [0] })); gruppo.add(corpo.g); const C = { x: 812, z: -2140, rotta: verso, fa: 'fermo' }, U = new CorpoVenditore(a, C, mondo)
  const n = V(-pendio, 1, pendio * 0.6).normalize(), f = V(Math.sin(verso), 0, -Math.cos(verso)); f.addScaledVector(n, -f.dot(n)).normalize(); const r = V().crossVectors(f, n)
  for (let t = 0; t < 180; t++) { // sta fermo, poi due passi avanti
    if (t > 60 && t < 140) { C.x += Math.sin(verso) * 0.012; C.z -= Math.cos(verso) * 0.012 } U.passo(1 / 60, { gesto: t > 90 ? 'telefono' : 'tasche', v: t > 60 && t < 140 ? 0.7 : 0 }); U.sceso = U.giu
    gruppo.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, n, f.clone().negate())); gruppo.position.set(C.x, mondo.altezza(C.x, C.z) - U.giu, C.z); gruppo.updateMatrixWorld(true); const P = corpo.P
    for (const [i, s] of [1, -1].entries()) piedi[i].position.set(-s * 0.1, 0, 0), piedi[i].rotation.set(0, 0, 0); corpo.passo(1 / 60, C); if (t < 2) continue
    for (const [i, l] of ['L', 'R'].entries()) { const h = P.M[l].piede * 3, p = corpo.g.localToWorld(V(P.P[h], P.P[h + 1], P.P[h + 2]).multiplyScalar(P.scala)), q = U.piedi[i], lato = Math.hypot(P.P[h] - P.P[K.INDICE.Pelvis * 3], P.P[h + 2] - P.P[K.INDICE.Pelvis * 3 + 2]) * P.scala, alto = p.y - mondo.altezza(p.x, p.z); peggio = Math.max(peggio, lato); su = Math.max(su, Math.abs(alto - (q.su ?? 0))); casi++; if (lato > 0.5) no(`${chi.id} pendio ${pendio} verso ${verso}: caviglia a ${lato.toFixed(2)} m dal bacino`); if (alto > 0.3 + (q.su ?? 0) || alto < 0) no(`${chi.id} pendio ${pendio} verso ${verso}: caviglia a ${alto.toFixed(2)} m dalla neve`) }
  }
}
console.log(`${casi} controlli, caviglia al massimo a ${peggio.toFixed(2)} m di lato dal bacino e ${su.toFixed(2)} m dalla neve;`, male ? `${male} errori` : 'tutto bene'); process.exit(male ? 1 : 0)
