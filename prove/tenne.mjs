// node prove/tenne.mjs — la facciata completa, prima di ombre e pezzi fini.
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { costruisci } from '../src/officina-case.js'

const { maglie, cartelli } = costruisci({ tipo: 'rifugio', nome: 'Tenne Lodges' })
const raggi = []
function inVista(nome, x, y, z, distanza = 1.65) {
  raggi.push({ nome, r: new Ray(new Vector3(x, y, z + distanza), new Vector3(0, 0, -1)), z, primo: -Infinity })
}

// Il primo vetro dev'essere quello sul fondo della mansarda. Una parete
// piena o un palo che taglia la finestra principale farebbero fallire il test.
for (const [x, gronda, z, base = 4.65] of [[-29.4, 9.9, 2.1], [-20.4, 10.3, 2.6], [-5.9, 10.9, 1.4], [4.55, 9.6, 1],
  [12.55, 9.8, 1], [32.2, 9.9, -3.2], [-26.6, 14.7, -11.7, 10.15], [-16.6, 15, -11.4, 10.15], [6.6, 14.8, -11.7, 10.15]]) {
  const piano = (gronda - base) / 2
  for (const l of [-1, 1]) {
    const u = x + l * .32
    inVista('prima loggia ' + x, u, base + piano * .6, z - 1.34)
    inVista('seconda loggia ' + x, u, base + piano * 1.6, z - 1.34)
    inVista('mansarda ' + x, u, gronda + 1.37, z - 1.33)
  }
}

// Tra il blocco piano e le logge il cielo non deve filtrare in mezzo.
for (const x of [.28, 8.45, 16.71]) for (const y of [4.65, 7.1, 9.5]) inVista('giunto ' + x, x, y, -.82)

// Gli spigoli dei pilastri rastremati devono restare fuori dal varco.
// Alle due altezze il raggio termina sulla superficie di ciascuna anta.
for (const [x, z] of [[-13.45, -2], [11.6, -1.6]]) {
  for (const l of [-1, 1]) for (const y of [.66, .95]) inVista('porta ' + x, x + l * .72, y, z - .25, 3.45)
}

assert.equal(cartelli.map(([testo]) => testo).join(' '), 'tenne LODGES & CHALETS')
for (const [testo, w, m, o] of cartelli) {
  for (const u of [-.445, 0, .445]) for (const v of [-.34, 0, .34]) {
    inVista(testo, m[12] + u * w, m[13] + v * o.alto * w, 9.66)
  }
  assert(m[14] > 9.66, testo + ' deve stare davanti alla lastra')
}
inVista('foro della t', .53, 1.05, 9.66)
inVista('smalto', .4, 1.04, 9.69)
inVista('stella centrale', 2.015, .606, 9.674)

const a = new Vector3(), b = new Vector3(), c = new Vector3(), p = new Vector3()
for (const { v } of maglie) {
  assert(v.every(Number.isFinite))
  for (let i = 0; i < v.length; i += 39) {
    a.fromArray(v, i)
    b.fromArray(v, i + 13)
    c.fromArray(v, i + 26)
    for (const q of raggi) if (q.r.intersectTriangle(a, b, c, true, p)) q.primo = Math.max(q.primo, p.z)
  }
}
for (const q of raggi) assert(Math.abs(q.primo - q.z) < .0001, q.nome + ' a ' + q.primo + ' anziché ' + q.z)
console.log('Tenne Lodges,', raggi.length, 'raggi sui tre piani delle logge, sulle porte e sulla targa')
