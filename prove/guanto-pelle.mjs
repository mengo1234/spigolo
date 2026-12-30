// Quanto manca fra il guanto vero e la pelle vera di un animale: la usano carne-lati.mjs (Node) e spigolo-carne.mjs (dentro il gioco).
import * as THREE from 'three'
import { punti } from '../src/animali-ferite.js'
import { OSSA } from '../src/animali-corpo.js'
const T = new THREE.Triangle(), C = new THREE.Vector3(), scatola = new THREE.Box3(), CORNA = OSSA.indexOf('corna'), osso = (n) => OSSA.indexOf(n) * 3
/** Un vertice del guanto ogni tanti, nel mondo, con le dita com'è adesso. */
export const guanto = (tu, i) => { const L = []; tu.gruppo.updateMatrixWorld(true); tu.guanti[i].mano.traverse((m) => { if (m.isSkinnedMesh) { m.skeleton.update(); const n = m.geometry.attributes.position.count; for (let k = 0; k < n; k += 41) L.push(m.localToWorld(m.getVertexPosition(k, new THREE.Vector3()))) } }); return L }
/** Dentro il corpo? Angolo solido di tutta la pelle visto dal punto: non si confonde su orecchie, zampe e spigoli. */
const dentro = (p, P, I) => { let s = 0; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ax = P[a] - p.x, ay = P[a + 1] - p.y, az = P[a + 2] - p.z, bx = P[b] - p.x, by = P[b + 1] - p.y, bz = P[b + 2] - p.z, cx = P[c] - p.x, cy = P[c + 1] - p.y, cz = P[c + 2] - p.z, A = Math.hypot(ax, ay, az), B = Math.hypot(bx, by, bz), D = Math.hypot(cx, cy, cz); s += 2 * Math.atan2(ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx), A * B * D + (ax * bx + ay * by + az * bz) * D + (bx * cx + by * cy + bz * cz) * A + (cx * ax + cy * ay + cz * az) * B) } return Math.abs(s) > 2 * Math.PI }
/** Distanza dalla pelle (negativa = dentro) del punto più vicino e di quello più affondato; e la distanza dal corno. */
export const misura = (b, L) => {
  const { P, I, o, w } = punti(b.X, b.C, 2), corno = (i) => { for (let j = 0; j < 4; j++) if (w[i * 4 + j] && o[i * 4 + j] === CORNA) return true }; scatola.setFromPoints(L).expandByScalar(0.5); let vicino = 9, fondo = 0, palco = 9; const tri = []
  for (let k = 0; k < I.length; k += 3) { T.a.fromArray(P, I[k] * 3); T.b.fromArray(P, I[k + 1] * 3); T.c.fromArray(P, I[k + 2] * 3); if (scatola.containsPoint(T.a)) tri.push([T.a.clone(), T.b.clone(), T.c.clone(), !!corno(I[k])]) }
  for (const p of L) { let m = 9; for (const [a, c, e, cor] of tri) { T.a.copy(a); T.b.copy(c); T.c.copy(e); T.closestPointToPoint(p, C); const l = C.distanceTo(p); if (cor) palco = Math.min(palco, l); else if (l < m) m = l } vicino = Math.min(vicino, m); if (m > fondo && m < 0.2 && dentro(p, P, I)) fondo = m } return { vicino, fondo, palco }
}
/** Da che parte stanno testa, coda, pancia e schiena di un animale a terra: versi nel piano, lunghi uno. */
export function lati(c) {
  const x = (c[osso('bacino')] + c[osso('torace')]) / 2, z = (c[osso('bacino') + 2] + c[osso('torace') + 2]) / 2, ax = c[osso('torace')] - c[osso('bacino')], az = c[osso('torace') + 2] - c[osso('bacino') + 2], al = Math.hypot(ax, az), u = [ax / al, az / al]
  let px = 0, pz = 0; for (const n of ['piedeAS', 'piedeAD', 'piedePS', 'piedePD']) { px += (c[osso(n)] - x) / 4; pz += (c[osso(n) + 2] - z) / 4 } const s = Math.sign(px * -u[1] + pz * u[0]) || 1
  return { testa: u, coda: [-u[0], -u[1]], pancia: [-u[1] * s, u[0] * s], schiena: [u[1] * s, -u[0] * s] }
}
/** Porta chi è a piedi da un'altra parte coi piedi sulla neve: spostando solo x e z resterebbe in aria alla quota di prima, e cadendo il tasto non risponde più. */
export const metti = (P, M, x, z) => { const d = P.d; d.x = x; d.z = z; d.y = M.altezza(x, z); d.v = 0; P.vx = P.vz = P.vy = P.volo = 0 }
/** Di quanti gradi è piegato il polso i. */
export const piega = (tu, i) => { const a = tu.atleta.braccia[i]; return new THREE.Vector3(0, 0, -1).applyQuaternion(tu.guanti[i].mano.quaternion).angleTo(a.polso.clone().sub(a.gomito)) * 180 / Math.PI }
