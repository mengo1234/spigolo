// Costruisce i due tratti tangenti e le due porzioni avvolte di una
// cinghia. La sezione è a cuneo. Sulla curva della rotaia i due assi
// non sono paralleli e il dorso si torce fra una gola e la successiva.
import * as THREE from 'three'

const Y = new THREE.Vector3(0, 1, 0), TAU = 2 * Math.PI
const vec = a => new THREE.Vector3(...a)

/** va è la velocità lineare sulla tangente superiore, da A verso B. */
export function cinghiaChiusa(C, A, B, ra, rb, va, larghezza, colore, assi) {
  const a = vec(A), b = vec(B), d = a.distanceTo(b), dritto = b.clone().sub(a).normalize()
  const t = Math.acos((ra - rb) / d), l = Math.sqrt(d * d - (ra - rb) ** 2)
  const giro = l * 2 + 2 * (rb * t + ra * (Math.PI - t))
  // La tessitura del materiale ha 25 denti al metro. Sulla giunta deve
  // ritornare allo stesso dente. Lo stesso fattore sulla velocità conserva
  // i metri al secondo al contatto con le ruote, anche sulla rampa.
  const passo = Math.round(giro * 25) / (giro * 25)
  const asse = dritto.clone().cross(Y).normalize()
  const alto = asse.clone().cross(dritto)
  const piccolo = !!assi, n = piccolo ? 6 : 20
  const contorno = piccolo
    ? [[.009, -.5], [.009, .5], [0, .4], [0, -.4]]
    : [[.010, -.5], [.010, .5], [-.006, .21], [-.006, -.21]]
  function sezione(centro, r, fase, corsa, ax) {
    const x = ax.clone().cross(dritto).cross(ax).normalize()
    const radiale = x.multiplyScalar(Math.cos(fase)).addScaledVector(alto, Math.sin(fase))
    const pt = contorno.map(([h, w]) => centro.clone().addScaledVector(radiale, r + h).addScaledVector(ax, larghezza * w))
    return { pt, corsa: corsa * passo }
  }
  const ax = assi ? vec(assi[0]) : asse, bx = assi ? vec(assi[1]) : asse
  const sez = [sezione(a, ra, t, 0, ax)]
  for (let i = 0; i <= n; i++) {
    const u = 2 * t * i / n
    sez.push(sezione(b, rb, t - u, l + rb * u, bx))
  }
  for (let i = 0; i <= n; i++) {
    const u = (TAU - 2 * t) * i / n
    sez.push(sezione(a, ra, -t - u, 2 * l + 2 * rb * t + ra * u, ax))
  }
  function striscia(curve) {
    const pos = [], percorso = [], ind = []
    for (let f = 0; f < 4; f++) {
      if (piccolo && curve && f !== 0) continue // solo il dorso affiora fra le flange
      let ultimo = -1
      for (let i = 1; i < sez.length; i++) {
        const arco = i !== 1 && i !== n + 2
        if (piccolo && arco !== curve) continue
        if (ultimo !== i - 1) scrivi(sez[i - 1])
        const k = pos.length / 3 - 2
        scrivi(sez[i])
        ind.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
        ultimo = i
      }
      function scrivi({ pt, corsa }) {
        for (const j of [f, (f + 1) % 4]) {
          const p = pt[j]
          pos.push(p.x, p.y, p.z)
          percorso.push(corsa)
        }
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('percorso', new THREE.Float32BufferAttribute(percorso, 1))
    g.setIndex(ind)
    g.computeVertexNormals()
    g.userData.fine = curve
    g.userData.misura = larghezza
    C.cinghia(g, colore, dritto.toArray(), va * passo)
  }
  striscia(false)
  if (piccolo) striscia(true)
}
