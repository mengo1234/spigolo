// Accessori della terrazza. Le quote sono in millimetri, con la stessa presa e
// lo stesso piano d'appoggio dei due stampi di distanza di persone-cose.js.
import { BufferGeometry, Color, Float32BufferAttribute, MeshStandardMaterial } from 'three'

const gres = new MeshStandardMaterial({ vertexColors: true, roughness: .23 })
const carta = new MeshStandardMaterial({ vertexColors: true, roughness: .82 })
const giro = 2 * Math.PI

// Rivoluzione con anelli condivisi. Le tacche si scavano nel bordo già
// arrotondato. Il riflesso continua sui fianchi dello scavo.
function pezzo(profilo, n, materiale, punto, tinta) {
  const pos = [], ind = [], colori = [], c = new Color()
  let prima
  for (const [j, [r, h, colore, peso = 0]] of profilo.entries()) {
    const anello = []
    for (let i = 0; i < (r ? n : 1); ++i) {
      const a = i * giro / n
      anello.push(pos.length / 3)
      pos.push(...punto(r, h, a, peso, j))
      c.set(colore).multiplyScalar(tinta(i, j, a))
      colori.push(c.r, c.g, c.b)
    }
    if (prima) for (let i = 0; i < n; ++i) {
      const k = (i + 1) % n
      const a = prima[i] ?? prima[0], b = prima[k] ?? prima[0]
      const d = anello[i] ?? anello[0], e = anello[k] ?? anello[0]
      if (a !== b) ind.push(a, b, d)
      if (d !== e) ind.push(d, b, e)
    }
    prima = anello
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(colori, 3))
  g.setIndex(ind)
  g.scale(.001, .001, .001)
  g.computeVertexNormals()
  return [g, materiale]
}
const cerchio = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)]
const grana = (i, j) => Math.sin(17 * i + j * 7.3) * Math.sin(j * 9.5 - i * 4.1)

function posacenere() {
  const corpo = pezzo([
    [0, 1.1, 0x613219], [42, 1.1, 0x623319], [43, 0, 0x863e20],
    [49, 0, 0x864723], [50, 1.1, 0x632513], [56, 1.6, 0x703119],
    [58, 3, 0x743118], [61, 17, 0x853c1b], [61.6, 19, 0xc07d3e],
    [62.2, 20, 0x602810, .1], [63.7, 26, 0x8e491f, .8],
    [64, 28.5, 0x87411e, 1], [62.5, 30, 0xbe7941, 1],
    [59.3, 30, 0xa05120, 1], [57.7, 28.5, 0x814020, 1],
    [57, 26, 0x843d1a, .85], [53, 14, 0x562916],
    [50, 8, 0x381e14], [46, 5, 0x452a1f], [0, 5, 0x2d2018]
  ], 96, gres, (r, y, a, peso) => {
    const lato = 30 * Math.sin(2 * a)
    return cerchio(r, y - peso * 8.6 * Math.max(0, 1 - (lato / 8.2) ** 2) ** 1.45, a)
  }, (i, j, a) => 1 + .11 * grana(i, j) + .075 * Math.sin(7 * a))
  const cenere = pezzo([[0, 4, 0x342e2c], [45, 4.5, 0x493b32], [43, 7, 0x554847],
    [32, 8.6, 0x756963], [18, 8, 0x5d5552], [0, 8, 0x494442]],
  32, carta, (r, y, a) => cerchio(r + (r ? 1.8 * Math.sin(5 * a) : 0), y, a),
  (i, j) => 1 + .62 * grana(i, j))
  const resti = [[.4, 20, 1], [2.1, 30, .84], [3.9, 15, 1.08]].map(([a, d, k]) => {
    const parte = pezzo([[0, -13, 0x382e28], [3.4, -13, 0x544741], [4, -11, 0x856958],
      [3.5, -8, 0x9b8475], [4, -6, 0xe7d9bd], [4, -3, 0xe6d9c5],
      [4.1, -2.6, 0xb8763c], [4.1, 11, 0xbd874d], [4, 12, 0xdeba83], [0, 12, 0x9c7658]],
    10, carta, (r, y, t) => cerchio(r, y * k, t), (i, j) => 1 + .25 * grana(i, j))
    parte[0].rotateZ(1.50).rotateY(a).translate(Math.sin(a) * d / 1000, .01155, Math.cos(a) * d / 1000)
    return parte
  })
  return [corpo, cenere, ...resti]
}

function sigaretta() {
  // La porzione accesa resta sotto uno strato discontinuo di cenere.
  const parte = pezzo([[0, -51, 0x756a5e], [3.3, -51, 0x938982, .6], [4.1, -49, 0x574e4a, 1],
    [4.2, -47, 0xb74a23, 1], [4, -46.4, 0xff7629, 1], [4, -45.4, 0x442d1a, 1],
    [4, -44, 0xbba187, 1], [4, -42, 0xe6dfcd], [4, 9.5, 0xf3efe1],
    [4.15, 10, 0xbb7d43], [4.15, 11, 0xd79c56], [4.15, 11.6, 0xffe6bc],
    [4.15, 12.2, 0xbd7e41], [4.15, 21, 0xd39452], [4.15, 33, 0xcd8c4c],
    [3.95, 34, 0xe1b27b], [3.5, 34, 0xf8ead4], [0, 33.85, 0xd9ccb5]],
  16, carta, (r, y, a, peso) => cerchio(r * (1 + peso * .056 * Math.cos(5 * a)), y + peso * Math.sin(a * 3), a),
  (i, j) => 1 + (j < 6 ? .73 : j < 9 ? .03 : .19) * grana(i, j))
  parte[0].rotateX(Math.PI / 2)
  return [parte]
}
export const BRACI = { posacenere, sigaretta }
