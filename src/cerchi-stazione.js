// Dischi stampati delle gomme e dei rulli guidafune. Le finestre passano
// da una faccia all'altra. L'asse della ruota nel pezzo è y.
import * as THREE from 'three'

const TAU = 2 * Math.PI
export function disco(r, mozzo, spessore, n, lati) {
  function anello(centro, u, v, angolo, k) {
    const c = Math.cos(angolo), s = Math.sin(angolo)
    return Array.from({ length: k }, (_, i) => {
      const t = i * TAU / k, x = centro + u * Math.cos(t), y = v * Math.sin(t)
      return new THREE.Vector2(c * x - s * y, s * x + c * y)
    })
  }
  const esterno = anello(0, r, r, 0, lati)
  const interno = anello(0, mozzo, mozzo, 0, 8)
  const fori = []
  for (let i = 0; i < n; i++) {
    const centro = (r + mozzo) / 2
    const u = (r - mozzo) * .28, v = centro * Math.sin(Math.PI / n) * .52
    fori.push(anello(centro, u, v, i * TAU / n, 6))
  }
  const pos = [], ind = [], lontano = []
  const punti = [...esterno, ...interno, ...fori.flat()], m = punti.length, h = spessore / 2
  // I piani stampati coprono solo le facce. Su bordo e perno si inseriscono
  // nella gola del cerchio e sul mozzo, senza calotte nascoste.
  for (const y of [-h, h]) for (const v of punti) pos.push(v.x, y, v.y)
  function piani(uscita, ritagli) {
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(esterno, [interno, ...ritagli]))
      uscita.push(a, b, c, m + c, m + b, m + a)
  }
  piani(ind, fori)
  piani(lontano, [])
  // La parete dei fori ha normali proprie, il bordo resta netto.
  for (const foro of fori) {
    const k = pos.length / 3
    for (const v of foro) pos.push(v.x, -h, v.y, v.x, h, v.y)
    for (let i = 0; i < foro.length; i++) {
      const a = k + i * 2, b = k + ((i + 1) % foro.length) * 2
      ind.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(ind)
  g.computeVertexNormals()
  g.userData.lontano = lontano
  return g
}

export function riscontro(r, y) {
  // Una tacca di controllo sul bordo e sul dado. Restano allineate
  // durante la rotazione e si tolgono col primo cambio di dettaglio.
  const g = new THREE.BoxGeometry(r * .17, .003, .014)
  g.userData.fine = true
  return [g, 0xf1ae2f, r * .19, y]
}

// A distanza il profilo resta identico, ma si saltano quattro meridiani
// dei sedici. Le superfici accostate usano tutte la stessa successione.
export function corona(g) {
  const passo = g.parameters.points.length
  const ind = g.userData.lontano = []
  for (let i = 0; i < 16;) {
    const j = i + (i % 4 === 1 ? 2 : 1)
    for (let k = 0; k < passo - 1; k++) {
      const a = i * passo + k, b = j * passo + k
      ind.push(a, b, a + 1, b + 1, a + 1, b)
    }
    i = j
  }
  return g
}

// Dente rastremato con gioco sul fondo della gola della ruota opposta.
// Conserva le dodici facce del blocco precedente.
export function dente(m, spessore) {
  const g = new THREE.BoxGeometry(1, .085, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const punta = p.getX(i) > 0
    p.setX(i, m * (punta ? .64 : -1))
    p.setZ(i, p.getZ(i) * m * (punta ? .99 : 1.87) * spessore)
  }
  g.computeVertexNormals()
  return g
}
