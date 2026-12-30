// Le palpebre dei bestioni (mammut e yeti): nascono dall'occhio e finiscono esattamente sulla pelle scolpita, con il suo colore. Così l'occhio sta dentro il muso e non appoggiato sopra.
import * as THREE from 'three'
const { sin, cos, hypot, PI, sqrt, max, min } = Math, liscio = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/**
 * P, N, C: punti, normali e colori della pelle. o: dove sta l'occhio, asse: dove guarda, R: raggio della palla.
 * apre(f): quanto è aperto (radianti dal centro) nella direzione f. fermo: la palla resta in o, altrimenti si posa alla quota giusta.
 * Rende { c: centro della palla, palpebra, bordo, quota: quanto la pelle sta sopra il centro, in raggi }.
 */
export function occhioNellaPelle(P, N, C, o, asse, R, { apre, largo = 2.1, fermo = false, scuro = '#241611', piega = 1 } = {}) {
  const U = new THREE.Vector3(0, 1, 0).cross(asse).normalize(), W = asse.clone().cross(U), vicini = []
  for (let i = 0; i < P.length; i += 3) { const x = P[i] - o.x, y = P[i + 1] - o.y, z = P[i + 2] - o.z, u = x * U.x + y * U.y + z * U.z, w = x * W.x + y * W.y + z * W.z, h = x * asse.x + y * asse.y + z * asse.z, r = hypot(u, w); if (r < R * 3.4 && r > R * 1.05 && Math.abs(h) < R * 3 && N[i] * asse.x + N[i + 1] * asse.y + N[i + 2] * asse.z > 0.15) vicini.push([u, w, h, C[i], C[i + 1], C[i + 2]]) }
  if (vicini.length < 8) throw Error('occhio lontano dalla pelle')
  const pelle = (u, w) => { let t = 0; const q = [0, 0, 0, 0]; for (const v of vicini) { const k = 1 / ((v[0] - u) ** 2 + (v[1] - w) ** 2 + R * R * 0.01) ** 2; t += k; for (let i = 0; i < 4; i++) q[i] += k * v[i + 2] } return q.map((v) => v / t) }
  let media = 0; for (let i = 0; i < 16; i++) media += pelle(1.8 * R * cos(i / 8 * PI), 1.8 * R * sin(i / 8 * PI))[0] / 16
  const giu = fermo ? 0 : media - 0.50 * R, c = o.clone().addScaledVector(asse, giu), nu = 56, nv = 20, p = [], col = [], x = [], nero = new THREE.Color(scuro), k = new THREE.Color()
  const punto = (u, w, h) => c.clone().addScaledVector(U, u).addScaledVector(W, w).addScaledVector(asse, h)
  for (let i = 0; i <= nu; i++) { const f = i / nu * 2 * PI, a = apre(f), r0 = R * sin(a) * 1.01, h0 = R * cos(a) * 1.01, su = sin(f)
    for (let j = 0; j <= nv; j++) { const v = j / nv, r = r0 + (R * largo - r0) * v ** 1.25, [sq, ...sc] = pelle(r * cos(f), r * sin(f)), s = sq - giu - R * 0.05 * v, orlo = R * 0.10 * liscio(0, 0.10, v) * liscio(0.42, 0.10, v), grinza = piega * R * (su > 0 ? -0.085 * su : 0.05 * su) * Math.exp(-(((v - 0.40) / 0.07) ** 2)) - piega * R * 0.030 * sin(v * 34 + 2 * sin(f * 2)) * liscio(0.40, 0.55, v) * liscio(1, 0.8, v), sfera = sqrt(max(0, 1.02 * R * R - r * r)), h = h0 + (s - h0) * liscio(0.05, 0.92, v)
      const q = punto(r * cos(f), r * sin(f), max(h, (sfera + 0.03 * R) * (v < 0.6 ? 1 : 0)) + orlo + grinza); p.push(q.x, q.y, q.z); k.setRGB(...sc).lerp(nero, 0.80 * liscio(0.42, 0.02, v)); col.push(k.r, k.g, k.b); if (i < nu && j < nv) { const A = i * (nv + 1) + j, B = A + nv + 1; x.push(A, A + 1, B, A + 1, B + 1, B) } } }
  const palpebra = new THREE.BufferGeometry(); palpebra.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); palpebra.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); palpebra.setIndex(x); palpebra.computeVertexNormals()
  { const n = palpebra.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(); let verso = 0; for (let i = 0; i < n.count; i++) verso += n.getX(i) * asse.x + n.getY(i) * asse.y + n.getZ(i) * asse.z; if (verso < 0) { for (let t = 0; t < x.length; t += 3) [x[t], x[t + 1]] = [x[t + 1], x[t]]; palpebra.setIndex(x); palpebra.computeVertexNormals() } for (let j = 0; j <= nv; j++) { const e = nu * (nv + 1) + j; a.fromBufferAttribute(palpebra.attributes.normal, j); b.fromBufferAttribute(palpebra.attributes.normal, e); a.add(b).normalize(); palpebra.attributes.normal.setXYZ(j, a.x, a.y, a.z); palpebra.attributes.normal.setXYZ(e, a.x, a.y, a.z) } }
  const curva = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const f = i / 40 * 2 * PI, a = apre(f) - 0.02; return punto(R * 1.015 * sin(a) * cos(f), R * 1.015 * sin(a) * sin(f), R * 1.015 * cos(a)) }), true), bordo = new THREE.TubeGeometry(curva, 56, R * 0.045, 6, true); bordo.deleteAttribute('uv')
  return { c, palpebra, bordo, quota: media / R, U, W }
}
