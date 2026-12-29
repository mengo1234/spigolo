// Il villaggio costa quello che si vede. Ogni maglia tiene in coda al suo indice due copie di se stessa coi punti raccolti in cellette di 4 e 9 cm:
// le usano l'ombra e chi guarda da una distanza dove la celletta è più piccola di un punto dello schermo. Da vicino si disegna tutto, com'è.
// Niente punti nuovi: solo un indice più lungo, contato una volta a fettine mentre il villaggio si monta.
export const CELLE = [0.04, 0.09], DA = [36, 82] // cellette, e da quanti metri valgono
/** Oltre questa distanza paglia, pelo e chiodi (sotto i 3 cm) sono meno di un punto. */
export const MINUZIE = 26
const FETTA = 8000

/** Un indice con i punti raccolti in cellette di `lato`: i triangoli che si chiudono spariscono. `P` = [x, y, z…]; un passo ogni `FETTA` punti. */
export function* raccogli(P, I, lato, k = [1, 1, 1]) {
  const n = P.length / 3, capo = new Uint32Array(n), celle = new Map(), q = 1 / lato
  for (let v = 0; v < n; v++) { const c = (Math.round(P[v * 3] * k[0] * q) + 4096) + (Math.round(P[v * 3 + 1] * k[1] * q) + 4096) * 8192 + (Math.round(P[v * 3 + 2] * k[2] * q) + 4096) * 67108864, g = celle.get(c); if (g === undefined) { celle.set(c, v); capo[v] = v } else capo[v] = g; if (v % FETTA === FETTA - 1) yield }
  const F = new Uint32Array(I.length); let m = 0; const visti = new Set()
  for (let i = 0; i < I.length; i += 3) {
    const a = capo[I[i]], b = capo[I[i + 1]], c = capo[I[i + 2]]
    if (a !== b && b !== c && a !== c) { const r = a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b], s = r[0] + '_' + r[1] + '_' + r[2]; if (!visti.has(s)) { visti.add(s); F[m++] = a; F[m++] = b; F[m++] = c } }
    if (i % (FETTA * 1.5) === 0) yield
  }
  return F.slice(0, m)
}
/** Prepara le maglie di un pezzo e torna { da(d) }: la chiama il villaggio con la distanza dal pezzo. */
export function* snellisci(R) {
  const L = [], minuzie = []; let box = null
  for (const o of [...R.children]) {
    if (!o.isMesh || o.isInstancedMesh) continue; if (o.userData.gruppo === 1) { minuzie.push(o); continue } const g = o.geometry, p = g.attributes.position; if (!g.index || !p || o.userData.vetro) continue
    const P = new Float32Array(p.count * 3); for (let v = 0; v < p.count; v++) { P[v * 3] = p.getX(v); P[v * 3 + 1] = p.getY(v); P[v * 3 + 2] = p.getZ(v); if (v % FETTA === FETTA - 1) yield }
    const I = g.index.array, k = o.scale.toArray(), pieno = I.length, mag = []; for (const c of CELLE) mag.push(yield* raccogli(P, I, c, k)); yield
    const T = new (p.count > 65535 ? Uint32Array : Uint16Array)(pieno + mag[0].length + mag[1].length); T.set(I); T.set(mag[0], pieno); T.set(mag[1], pieno + mag[0].length)
    const u = g.index.constructor; g.setIndex(new u(T, 1)); const V = [[0, pieno], [pieno, mag[0].length], [pieno + mag[0].length, mag[1].length]]; g.setDrawRange(...V[0]); g.computeBoundingBox(); const b = g.boundingBox, q = o.position
    const B = [b.min.x * k[0] + q.x, b.min.z * k[2] + q.z, b.max.x * k[0] + q.x, b.max.z * k[2] + q.z]; box = box ? [Math.min(box[0], B[0]), Math.min(box[1], B[1]), Math.max(box[2], B[2]), Math.max(box[3], B[3])] : B
    const s = { g, V, i: 0 }; if (o.castShadow) { o.onBeforeShadow = () => g.setDrawRange(...V[Math.max(1, s.i)]); o.onAfterShadow = () => g.setDrawRange(...V[s.i]) } L.push(s); yield
  }
  box ??= [0, 0, 0, 0]
  return {
    /** Quanto dista (a, b), nelle coordinate del pezzo, dal suo ingombro. */
    lontano: (a, b) => Math.hypot(Math.max(box[0] - a, 0, a - box[2]), Math.max(box[1] - b, 0, b - box[3])),
    da(d) { for (const s of L) { const m = s.i * 1.5, i = d > DA[1] - (s.i > 1 ? 3 : 0) ? 2 : d > DA[0] - (s.i > 0 ? m : 0) ? 1 : 0; if (i !== s.i) { s.i = i; s.g.setDrawRange(...s.V[i]) } } if (d > MINUZIE) for (const o of minuzie) o.visible = false; else for (const o of minuzie) o.visible = true },
    conto: () => L.map((s) => s.V.map((v) => v[1] / 3)),
  }
}
