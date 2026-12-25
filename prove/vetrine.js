// Vetrine per il banco di prove/oggetti.mjs: le cose che non sono una maglia sola (monete, cubi, pedane), messe in fila sulla neve.
import * as THREE from 'three'
import { Monete } from '../src/monete.js'

const O = new THREE.Object3D(), posa = (x, y, z, giro = 0) => { O.position.set(x, y, z); O.rotation.set(0, giro, 0); O.updateMatrix(); return O.matrix }
export const monete = (scena) => {
  const M = new Monete(scena, 40); M.inizia(1.2); for (const [i, a] of [0.15, 0.9, 1.45, 2.6].entries()) M.metti(posa((i - 1.5) * 0.85, 0.9, 0, a), 5); for (const [i, a] of [0.15, 0.9, 1.45, 2.6].entries()) M.metti(posa((i - 1.5) * 0.85, 0.9, -3, a), 90); M.finisci()
}
/** Lo scoppio a quattro istanti (uno per colonna) e in quattro colori. */
export const scoppi = (scena, quando = 0.2) => { const M = new Monete(scena, 4); M.uTu.value.set(0, 1, 0); M.inizia(5); for (let i = 0; i < 4; i++) M.scoppia((i - 1.5) * 2.4, 0.3, 0, i * 2); M.uT.value = 5 + quando; M.finisci() }
export const premi = async (scena) => {
  const P = await import('../src/premi.js'), { sostanza } = await import('../src/sostanze.js'), uno = (g, m, x, y, z, giro = 0) => { const o = new THREE.InstancedMesh(g, m, 1); o.setMatrixAt(0, posa(x, y, z, giro)); o.castShadow = o.receiveShadow = true; scena.add(o); return o }
  const s = new THREE.Mesh(P.formaStella(), sostanza({ forte: 1.8 })); s.position.set(-2.6, 1.15, 0); s.rotation.set(0.55, 0.4, 0); s.castShadow = true; scena.add(s)
  uno(P.formaPacco(), sostanza(), 0, 1.0, 0, 0.5); const g = uno(P.formaGhiaccio(), P.materialeGhiaccio(), 0, 1.0, 0, 0.5); g.castShadow = false; g.renderOrder = 2
  const t = new THREE.Group(); t.position.set(2.4, 0, 0); t.rotation.y = 0.2; for (const [f, d] of P.formaPupazzo()) { const m = new THREE.Mesh(f, sostanza()); m.position.set(...d); m.castShadow = m.receiveShadow = true; t.add(m) } scena.add(t)
}
export const pedana = async (scena) => { const { Pedane } = await import('../src/pedane.js'); new Pedane({ scena, altezza: () => 0, posti: [{ x: 0, z: 0, tx: 0, tz: 1 }] }).vedi({ x: 0, z: 0 }) }
/** Paline di pista (blu, rossa, nera; destre e sinistre; dritte, piegate, a terra) e una porta da gara appena toccata. */
export const pali = async (scena) => {
  const { Paline } = await import('../src/bordi.js'), { PorteGara } = await import('../src/porte-gara.js'), l = ['blu', 'rossa', 'nera', 'rossa', 'blu'].map((c, i) => ({ x: (i - 2) * 0.9, z: 0, c, destro: i % 2 === 0 })), P = new Paline(scena, () => 0, l, [], null)
  l[3].colpo = { ax: 0.8, az: 0.6, a: 0.42 }; l[4].colpo = { ax: 0.5, az: 0.86, a: 1.47 }; P.aggiorna(0, 2)
  const G = new PorteGara(scena, () => 0); G.pianta(0, -3, 0, '#c8161d'); const q = G.pianta(2.6, -3.4, 0, '#1450b4'); q.piega.set([0.15, 0.5, 0.05, 0.2]); G.S.passo?.(0, 0)
}
