// La neve su sci, tavole e bastoncini di chi scia intorno: gli stessi conti di chi gioca, ognuno la sua. Solo chi ha già il corpo vero, cioè da vicino:
// un materiale a testa (stesso programma), nessun disegno in più. Oltre `LONTANO` i conti vanno a scatti, oltre `BASTA` stanno fermi.
import * as THREE from 'three'
import { NeveAttrezzi, perScheda } from './neve-attrezzi.js'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { materiaGente } from './attrezzi-gente.js'
import { aria, cadute, zonaGente } from './neve-cadute.js'
const LONTANO = 9, BASTA = 45, A = {}, M4 = new THREE.Matrix4(), caso = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s) }

function materia(pezzo) { const G = materiaGente(), m = materiaAttrezzi(G.map, { neve: 0.16, consumo: 0.7, pezzo, piede: -1 }); m.defines.ATTREZZI_OPACHI = 1; for (const k of ['LEGGERA']) if (G.defines[k] !== undefined) m.defines[k] = G.defines[k]; m.clearcoat = G.clearcoat; return m }
/** o: il corpo vero (corpi-pista.js). Una volta, quando è cucito. */
export function vesti(o) {
  const n = o.n.i, u = caso(n), nv = o.nv = new NeveAttrezzi().metti({ spatola: 0.05 * u, davanti: 0.12 + 0.2 * u, puntale: 0.25 + 0.35 * caso(n + 9), talloniera: 0.2 + 0.35 * caso(n + 5), dietro: 0.1 + 0.2 * u, rotella: 0.2 * u }, { crosta: caso(n + 3) > 0.7 ? 0.3 : 0 }) // hanno già sciato
  const m = o.mN = materia(o.tavola ? 6 : 2); for (const f of [o.sci, o.tavola]) if (f) f.material = m
  if (o.aste) { o.mB = materia(7); for (const k of ['uZone', 'uStatoN']) o.mB.userData.U[k] = m.userData.U[k]; o.aste.material = o.mB } perScheda(nv, m.userData.U); o.fermaN = 0
}
/** M: il mondo; fx: gli effetti (mondo.fx). */
export function passo(o, n, dist, dt, M) {
  if (!o.nv || dist > BASTA) return; o.fermaN += dt; if (o.fermaN < (dist > LONTANO ? 0.2 : 0.033)) return; const h = Math.min(0.5, o.fermaN); o.fermaN = 0
  const v = n.v ?? 0, giu = n.giu > 0, a = aria(M, null, A); a.dentro = a.acqua = 0; a.gradi = Math.min(a.gradi, 3); a.v = giu ? 0 : v; a.spigolo = -(n.curva ?? 0) * 48; a.fresca = n.fresca ?? 0; a.affondo = 0.2 * a.fresca; a.sbando = n.frenata ?? 0; a.caduto = giu; a.duro = n.gelo ?? 0; a.tavola = !!o.tavola; a.aria = (n.alto ?? 0) > 0.12; a.impatto = 3
  for (let t = h; t > 0; t -= 0.2) o.nv.passo(Math.min(t, 0.2), a); perScheda(o.nv, o.mN.userData.U)
  const f = o.sci ?? o.tavola; if (dist > 14 || !f.visible || !M?.fx) { o.nv.cadute.length = 0; return }
  const s = Math.sin(n.yaw ?? 0), c = Math.cos(n.yaw ?? 0); f.updateWorldMatrix(true, false); cadute(o.nv, M.fx, (i, z, p) => { f.getMatrixAt(o.tavola ? 0 : i, M4); M4.premultiply(f.matrixWorld); zonaGente(M4, z, p, !!o.tavola) }, s * v, c * v, (x, z) => M.altezza(x, z), dist < 6 ? 0.8 : 0.35)
}
export function via(o) { o.mN?.dispose(); o.mB?.dispose() }
