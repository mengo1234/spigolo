// Chi scia, per gente-scatti.mjs: chi guarda sta fermo a lato della pista; si leggono la figura che si vede (posto, quota, giro), non i conti dietro. metri = la distanza minima di chi si conta (fino al doppio).
import * as THREE from 'three'
import { banco, gelo } from './gente-scende.mjs'
const { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme } = banco, V = new THREE.Vector3(), E = new THREE.Vector3()
export async function pista(metri) {
  let s0 = 11; Math.random = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647
  const A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, gelo, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } })
  A.corpi.Q.quanti = 0; A.corpi.cuci = async () => {}; for (let k = 0; k < 600 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A)
  const via = A.percorsi[percorsi.findIndex((q) => q.nome === 'Kalcher Alm III')], [x, z] = via.p(420), [X, Z] = via.p(426), d = { a: false, caduta: false, v: 0, x: x + (Z - z) / 6 * 9, z: z - (X - x) / 6 * 9, rotta: Math.atan2(X - x, -(Z - z)) }; d.y = altezza(d.x, d.z)
  const R = new Map()
  return { d, lista: () => A.lista, passo: (dt) => A.passo(dt, d), chi: () => A.lista.map((n) => { let r = R.get(n); if (!r) R.set(n, r = { n, nome: n.ruolo, leggi() { const o = new Float64Array(13), g = n.g; for (const [i, y] of [[0, .9], [1, 1.6], [2, 0], [3, 0]]) { V.set(0, y, i > 1 ? .3 : 0).applyQuaternion(g.quaternion).add(g.position); o[i * 3] = V.x; o[i * 3 + 1] = V.y; o[i * 3 + 2] = V.z } E.set(0, 0, 1).applyQuaternion(g.quaternion); o[12] = Math.atan2(E.x, E.z); return o } }); r.dist = Math.hypot(n.x - d.x, n.z - d.z); r.via = !n.vivo || n.giu || n.azione || r.dist < metri * .7 || r.dist > Math.max(12, metri * 2); return r }) }
}
