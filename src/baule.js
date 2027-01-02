// Il premio dei percorsi segreti. X corre lungo le assi del fronte,
// il coperchio si apre verso +Z. Un solo stampo per tutte le uscite.
import * as T from 'three'
import { pezzo, materia, ricco, fondiMaterie, poni, filo } from './scultura.js'
import { qualita } from './qualita.js'
import { medagliePremio } from './monete.js'

const ottone = { metallo: .84, ruvido: .34 }
const ferro = { metallo: .66, ruvido: .54 }
const ambra = '#e6a23b', bruno = '#976024', scuro = '#403331'
const legni = ['#844328', '#a85d33', '#985333', '#874127']
const PI = Math.PI
let cassa, metalli

export function stampoBaule() {
  if (cassa) return cassa
  const parti = []
  function posa(g, colore, m, p, a) {
    parti.push(poni(materia(g, colore, m), p, a))
  }
  function doga(w, h, d, p, a) {
    const seme = parti.length
    posa(pezzo(w, h, d, .006), legni[seme % 4], { tipo: 'legno', seme, scala: .83 }, p, a)
  }
  function lastra(w, h, d, p, a, colore = ambra) {
    posa(pezzo(w, h, d, .0045), colore, ottone, p, a)
  }
  function chiodo(p, a) {
    posa(new T.CylinderGeometry(.012, .019, .011, 8), '#ffe491', ottone, p, a)
  }
  // Piedi affondati nella neve e fondo incassato. Una fodera chiude le
  // fessure. La mensola nel vano è il piano d'appoggio delle monete.
  for (const x of [-.454, .454]) doga(.124, .162, .73, [x, .002, 0])
  posa(pezzo(1.11, .466, .691), '#462622', { tipo: 'legno' }, [0, .312, 0])
  posa(pezzo(1.085, .029, .665), '#643722', { tipo: 'legno' }, [0, .5455, 0])
  for (const l of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = .138 + .128 * i
      doga(1.194, .126, .056, [0, y, l * .362])
      doga(.054, .126, .666, [.571 * l, y, 0])
    }
    for (const y of [.093, .568]) {
      lastra(1.21, .044, .064, [0, y, l * .365])
      lastra(.062, .044, .682, [.577 * l, y, 0])
    }
    // Maniglia laterale snodata e rosette delle due sedi.
    for (const z of [-.104, .104]) {
      posa(new T.CylinderGeometry(.04, .045, .032, 12), bruno, ottone, [.61 * l, .385, z], [0, 0, -l * PI / 2])
      chiodo([.636 * l, .385, z], [0, 0, -l * PI / 2])
    }
    const ansa = [[.61, .385, -.104], [.66, .375, -.104], [.67, .28, -.092],
      [.67, .27, 0], [.67, .28, .092], [.66, .375, .104], [.61, .385, .104]]
    posa(filo(ansa.map(([x, y, z]) => [x * l, y, z]), .012, 7, 18), scuro, ferro)
    for (const s of [-1, 1]) {
      lastra(.094, .535, .022, [.454 * l, .331, .399 * s], [], bruno)
      lastra(.075, .518, .009, [.454 * l, .331, .412 * s])
      for (const y of [.098, .23, .435, .562]) chiodo([.454 * l, y, .42 * s], [s * PI / 2, 0, 0])
    }
    // Le due cerniere condividono l'asse del guscio.
    posa(new T.CylinderGeometry(.029, .029, .16, 12), bruno, ottone, [.454 * l, .604, .401], [0, 0, PI / 2])
  }
  // Volta di doghe in sezione semicircolare. Le fasce seguono le corde
  // del legno all'esterno, i due fianchi ne chiudono le estremità.
  const n = 11, passo = PI / n, r = .355
  for (let i = 0; i < n; i++) {
    const a = (i + .5) * passo, q = d => [.604 + r - d * Math.cos(a), .388 + d * Math.sin(a)]
    doga(1.12, .046, 2 * r * Math.tan(passo / 2), [0, ...q(r)], [-a, 0, 0])
    for (const l of [-1, 1]) {
      lastra(.09, .013, .111, [.454 * l, ...q(.383)], [-a, 0, 0], i % 2 ? '#cf8c36' : ambra)
      if (i % 3 === 0) chiodo([.454 * l, ...q(.394)], [PI - a, 0, 0])
    }
  }
  for (const l of [-1, 1]) {
    const g = new T.CylinderGeometry(.378, .378, .053, n, 1, false, -PI / 2, PI)
    posa(g, '#854528', { tipo: 'legno', seme: l }, [l * .574, .959, .388], [0, 0, PI / 2])
    lastra(.062, .76, .036, [.575 * l, .959, .388])
  }
  lastra(1.21, .04, .067, [0, 1.321, .385])
  lastra(.206, .203, .033, [0, .466, -.406], [], bruno)
  lastra(.181, .182, .018, [0, .466, -.428])
  for (const x of [-.064, .064]) for (const y of [.405, .527]) chiodo([x, y, -.442], [-PI / 2, 0, 0])
  posa(new T.CylinderGeometry(.026, .026, .007, 14), scuro, ferro, [0, .485, -.438], [-PI / 2, 0, 0])
  posa(pezzo(.025, .049, .006), scuro, ferro, [0, .446, -.439])
  return cassa = fondiMaterie(parti)
}

// Due file con più livelli. Lo spessore dei bordi del conio determina
// l'altezza di ciascuna pila. Nessun disco appeso sopra la cassa.
export function riempiBaule(o) {
  const m = new T.Object3D(), scala = .123 / .3035, passo = .0512 * scala
  m.scale.setScalar(scala)
  let i = 0
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
    const n = (j === 1 && s < 0 || j === 3 && s > 0) ? 1 : 2
    for (let k = 0; k < n; k++) {
      m.position.set((j - 1.5) * .265 + .008 * Math.cos(i), .56 + (k + .5) * passo, s * .15 + .014 * Math.sin(i))
      m.rotation.set(-PI / 2, 0, 2.4 * i)
      m.updateMatrix()
      o.setMatrixAt(i++, m.matrix)
    }
  }
  o.instanceMatrix.needsUpdate = true
  return i
}

// La regolazione automatica può cambiare durante la discesa.
class Premio extends T.LOD {
  update(camera) {
    this.levels[1].distance = 22 * qualita.ora.gente
    super.update(camera)
  }
}

export function baule(lontano, x, y) {
  const vicino = new T.Group()
  const involucro = new T.Mesh(stampoBaule(), metalli ??= ricco())
  involucro.castShadow = involucro.receiveShadow = true
  const premi = medagliePremio(14, 0)
  riempiBaule(premi)
  vicino.add(involucro, premi)
  const o = new Premio()
  o.addLevel(vicino, 0)
  o.addLevel(lontano, 22, .12)
  o.position.set(x, y, 1.6)
  o.rotation.y = .5
  return o
}

/** Le monete che saltano fuori dal baule e ti raggiungono. */
export class Zampillo {
  constructor(scena, n = 22) {
    this.o = medagliePremio(n)
    this.o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.o.frustumCulled = false; this.o.visible = false; scena.add(this.o); this.n = n; this.t = 9; this.p = new T.Object3D()
  }
  parti([x, z, y]) { this.da = [x, y, z]; this.t = 0; this.o.visible = true; this.c = Array.from({ length: this.n }, () => [(Math.random() - 0.5) * 5, 4 + Math.random() * 4, (Math.random() - 0.5) * 5, Math.random() * 0.35]) }
  passo(dt, d) {
    if (this.t > 2.4) { this.o.visible = false; return } this.t += dt
    this.c.forEach(([vx, vy, vz, r], i) => {
      const t = Math.max(0, this.t - r), k = Math.min(1, Math.max(0, (t - 0.55) / 0.8)) ** 2, X = this.da[0] + vx * t, Y = this.da[1] + vy * t - 4.9 * t * t, Z = this.da[2] + vz * t
      const fx = Math.sin(d.rotta ?? 0) * 0.36, fz = -Math.cos(d.rotta ?? 0) * 0.36 /* finiscono nelle mani a conca: prendi-passando.js */; this.p.position.set(X + (d.x + fx - X) * k, Math.max(Y, this.da[1] - 0.6) * (1 - k) + ((d.y ?? 0) + 1) * k, Z + (d.z + fz - Z) * k); this.p.rotation.set(t * 5 + i, t * 7, 0); this.p.scale.setScalar(k >= 1 ? 0 : (.235 / .3035) * (1 - 0.5 * k)); this.p.updateMatrix(); this.o.setMatrixAt(i, this.p.matrix)
    }); this.o.instanceMatrix.needsUpdate = true
  }
}
