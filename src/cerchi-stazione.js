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
  const fori = []
  for (let i = 0; i < n; i++) {
    const centro = (r + mozzo) / 2
    const u = (r - mozzo) * .28, v = centro * Math.sin(Math.PI / n) * .52
    fori.push(anello(centro, u, v, i * TAU / n, lati === 20 ? 8 : 6))
  }
  const pos = [], ind = [], lontano = []
  const punti = [...esterno, ...fori.flat()], m = punti.length, h = spessore / 2
  // La lamiera continua sotto il mozzo. Evitiamo una foratura interna
  // coperta dal perno, mantenendo invece tutti i fori di alleggerimento.
  for (const y of [-h, h]) for (const v of punti) pos.push(v.x, y, v.y)
  function piani(uscita, ritagli) {
    // I vertici di due asole opposte possono diventare collineari
    // passando a Float32. Escludi i triangoli di area nulla sulla GPU.
    const piano = punti.map(v => new THREE.Vector2(Math.fround(v.x), Math.fround(v.y)))
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(esterno, ritagli)) {
      if (THREE.ShapeUtils.area([piano[a], piano[b], piano[c]]) === 0) continue
      uscita.push(a, b, c, m + c, m + b, m + a)
    }
  }
  piani(ind, fori)
  // Da lontano le gomme da trenta scendono a dieci, e il disco da venti con loro.
  if (lati === 20) { const q = 2; for (let i = q; i < lati - q; i += q) lontano.push(0, i, i + q, m, m + i + q, m + i) }
  else piani(lontano, [])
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
  const g = new THREE.PlaneGeometry(r * .17, .014).rotateX(Math.PI / 2)
  g.userData.fine = true
  return [g, 0xf1ae2f, r * .19, y]
}

// A distanza restano dieci meridiani sulle ruote da trenta. Le superfici accostate
// usano tutte la stessa successione senza spostare i vertici.
export function corona(g) {
  const passo = g.parameters.points.length, n = g.parameters.segments
  const ind = g.userData.lontano = []
  for (let i = 0; i < n;) {
    const j = i + (n === 20 || n === 56 ? 2 : n === 30 ? 3 : i % (n === 14 ? 7 : 4) === 1 ? 2 : 1)
    for (let k = 0; k < passo - 1; k++) {
      const a = i * passo + k, b = j * passo + k
      ind.push(a, b, a + 1, b + 1, a + 1, b)
    }
    i = j
  }
  // Sulle gomme e sui rulli teniamo i 30 meridiani del battistrada e
  // delle spalle. Il canale del cerchio e gli anelli rientrati di almeno
  // 20 mm ne usano 15. Tutte le sezioni conservano vertici e normali, anche
  // quelli richiamati soltanto dal livello a distanza.
  if (n === 30) {
    const raggi = g.parameters.points.map(p => p.x), esterno = Math.max(...raggi)
    const salti = raggi.map(r => passo === 2 || esterno - r >= .02 ? 2 : 1)
    if (salti.includes(2)) {
      const vicino = []
      for (let k = 0; k < passo - 1; k++) {
        const a = salti[k], b = salti[k + 1]
        // Avanza sull'anello il cui prossimo vertice è più vicino
        // in angolo. Al cambio di passo si formano tre triangoli per settore.
        for (let i = 0, j = 0; i < n || j < n;) {
          const s = i * passo + k, t = j * passo + k + 1
          if (i + a <= j + b) { vicino.push(s, s + a * passo, t); i += a }
          else { vicino.push(t + b * passo, t, s); j += b }
        }
      }
      g.setIndex(vicino)
    }
  }
  return g
}

// Dente rastremato con gioco sul fondo della gola della ruota opposta.
// La faccia posteriore resta interamente all'interno della corona.
export function dente(m, spessore) {
  const g = new THREE.BoxGeometry(1, .085, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const punta = p.getX(i) > 0
    p.setX(i, m * (punta ? .64 : -1))
    p.setZ(i, p.getZ(i) * m * (punta ? .99 : 1.87) * spessore)
  }
  incassato(g, true) // il gruppo 1 della scatola è la faccia −x
  g.computeVertexNormals()
  return g
}

// Testate coperte dal mozzo o dalla staffa. Si toglie solo il fondello
// incassato, senza ridurre il numero di lati della testa in vista.
export function incassato(g, sopra) {
  const { start, count } = g.groups[sopra ? 1 : 2]
  const ind = g.index.array
  g.setIndex([...ind.subarray(0, start), ...ind.subarray(start + count)])
  g.clearGroups()
  return g
}

// Le due facce piane delle pulegge piccole arrivano sotto l'asse.
// Un ventaglio per lato mantiene tutti i meridiani della gola.
export function puleggina(r) {
  const n = 10
  // La sede a V tocca la cinghia a ±11 mm dall'asse mediano. La sua
  // larghezza interna è 20,8 mm, quella esterna 26 mm.
  const p = [[0, -.022], [r + .012, -.022], [r - .012, 0], [r + .012, .022], [0, .022]]
  const g = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n)
  const ind = []
  for (let i = 0; i < n; i++) {
    const a = i * p.length, b = a + p.length
    ind.push(b + 1, a + 1, a)
    for (let k = 1; k < p.length - 2; k++) ind.push(a + k, b + k, a + k + 1, b + k + 1, a + k + 1, b + k)
    ind.push(a + 3, b + 3, a + 4)
  }
  g.setIndex(ind)
  return g
}

// Le guide piegate hanno sei suddivisioni per gomito. Sulle tubazioni
// di pochi centimetri bastano tre corde, con i medesimi punti di tangenza
// e le normali originali. Rettifili e sezioni trasversali rimangono interi.
export function piega(g, lati) {
  const passo = lati + 1, n = g.attributes.position.count / passo
  if (!Number.isInteger(n) || (n - 2) % 7) return g
  const ind = []
  for (let i = 0; i < n - 1;) {
    const j = i + (i % 7 ? 2 : 1)
    for (let k = 0; k < lati; k++) {
      const a = i * passo + k, b = j * passo + k
      ind.push(a, a + 1, b, b, a + 1, b + 1)
    }
    i = j
  }
  g.setIndex(ind)
  return g
}
