// Il freno di emergenza lavora sulla fascia esterna del disco. Il collare
// inferiore sostiene i due bracci fissi sotto le razze. Quote in metri dal
// centro della ruota, y positiva verso il piano macchine.
import * as THREE from 'three'
import { incassato, piega } from './cerchi-stazione.js'
import { asta, gomiti } from './veicoli.js'

const PI = Math.PI
const cilindro = (r, h, n = 12) => new THREE.CylinderGeometry(r, r, h, n)
const piastra = (x, y, z) => new THREE.BoxGeometry(x, y, z)
const tornito = (punti, lati) => new THREE.LatheGeometry(punti.map(p => new THREE.Vector2(...p)), lati)
const vicino = g => { g.userData.fine = true; return g }
const ACCIAIO = 0x7d8388, GHISA = 0x59626a, RONDELLA = 0x373f45, DADO = 0xcdd3d8

function lamiera(punti, spessore) {
  const s = new THREE.Shape(punti.map(p => new THREE.Vector2(...p)))
  return new THREE.ExtrudeGeometry(s, { depth: spessore, bevelEnabled: false }).translate(0, 0, -.5 * spessore)
}

export function raccordi(p, colore, r) {
  // Piedi allargati nel punto dove le piattabande delle razze si saldano
  // al cerchio. Il rinforzo sul lato in vista porta anche due bulloni.
  const fazzoletto = vicino(lamiera([[-.22, -.085], [-.08, -.18], [.02, -.18],
    [.02, .18], [-.08, .18], [-.22, .085]], .023).rotateX(-PI / 2))
  const rondella = vicino(incassato(cilindro(.036, .01, 8), true)), dado = vicino(incassato(cilindro(.024, .024, 6), true))
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * PI / 4, c = Math.cos(a), s = -Math.sin(a), x = c * (r - .3), z = s * (r - .3)
    p.push([fazzoletto, colore, x, -.131, z, 0, a])
    for (const l of [-1, 1]) {
      const u = x - c * .053 - s * .119 * l, v = z - s * .053 + c * .119 * l
      p.push([rondella, RONDELLA, u, -.147, v], [dado, DADO, u, -.161, v, 0, a])
    }
  }
  // Banda di riscontro per seguire il moto anche quando il cerchio è in ombra.
  for (const l of [-1, 1]) p.push([vicino(piastra(.35, .005, .045)), 0xfff3cf, r - .116, -.152, l * .073, 0, l * .19])
  p.push([vicino(tornito([[r - .308, -.113], [r - .308, -.144], [r - .296, -.157], [r - .269, -.157]], 48)), RONDELLA])
}

export function frenoPuleggia(C, p, y, z) {
  // Anche al passaggio di una razza sotto la pinza, i distanziali interni
  // (r ≤ 1,47) restano completamente fuori dalla pista di frenata.
  p.push([tornito([[1.32, -.320], [1.86, -.320], [1.86, -.288], [1.32, -.288], [1.32, -.320]], 48), ACCIAIO])
  p.push([vicino(tornito([[1.535, -.321], [1.82, -.321]], 48)), 0xb7b9b8])
  for (const r of [1.534, 1.796, 1.828]) p.push([vicino(tornito([[r, -.322], [r + .008, -.322]], 48)), GHISA])
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * PI / 4, x = Math.cos(a) * 1.4, u = -Math.sin(a) * 1.4
    p.push([piastra(.14, .19, .14), GHISA, x, -.202, u, 0, a],
      [vicino(incassato(cilindro(.05, .01), true)), RONDELLA, x, -.324, u], [vicino(incassato(cilindro(.033, .031, 6), true)), DADO, x, -.343, u, 0, a])
  }
  const ferro = [], giallo = [], rosso = [], cromo = [], nero = []
  ferro.push([cilindro(.315, .093, 24), 0, y - .497, z])
  cromo.push([cilindro(.22, .038, 20), 0, y - .555, z])
  nero.push([cilindro(.164, .054, 16), 0, y - .43, z])
  for (let i = 0; i < 10; i++) {
    const a = i * PI / 5
    cromo.push([incassato(cilindro(.021, .03, 6), true), .267 * Math.cos(a), y - .557, z + .267 * Math.sin(a)])
  }
  // Le due bocche hanno pattini separati. La ganascia superiore passa
  // sotto la razza, la staffa esterna gira intorno al bordo del disco.
  const pinza = lamiera([[1.51, -.211], [1.54, -.182], [1.88, -.182], [1.995, -.24],
    [1.995, -.406], [1.91, -.469], [1.56, -.469], [1.51, -.431], [1.51, -.352],
    [1.881, -.352], [1.881, -.257], [1.51, -.257]], .263)
  const braccio = lamiera([[.16, -.553], [.16, -.461], [1.848, -.461], [1.883, -.494],
    [1.536, -.527], [.405, -.527], [.304, -.553]], .11)
  for (const a of [.25 * PI, 1.75 * PI]) {
    const c = Math.cos(a), s = -Math.sin(a)
    const q = (r, h, u = 0) => [c * r - s * u, y + h, z + s * r + c * u]
    giallo.push([pinza, 0, y, z, 0, a])
    ferro.push([braccio, 0, y, z, 0, a])
    for (const s of [-1, 1]) {
      nero.push([piastra(.262, .021, .198), ...q(1.686, -.304 + s * .031), 0, a])
      cromo.push([piastra(.28, .012, .214), ...q(1.686, -.304 + s * .042), 0, a])
      rosso.push([cilindro(.066, .088, 12), ...q(1.679, -.458, s * .094)])
      cromo.push([cilindro(.053, .012, 12), ...q(1.679, -.502, s * .094)],
        [cilindro(.022, .064, 6), ...q(1.679, -.524, s * .094), 0, a])
      for (const h of [-.224, -.413])
        cromo.push([cilindro(.019, .026, 6), ...q(1.802, h, .138 * s), PI / 2, 0, -a])
    }
    const u = a < PI ? 1 : -1
    ferro.push([asta(q(1.691, -.542, u * .094), q(1.772, -.542, u * .094), .018, 6)])
    nero.push([piega(gomiti([q(1.746, -.542, u * .094), q(1.93, -.542, u * .094), q(1.93, -.593),
      q(1.7, -.593), q(1.18, -.552), q(.52, -.552), q(.33, -.507), q(.28, -.507)], .012, .035, 5), 5)])
  }
  C.minuto(ferro, C.grigio); C.minuto(giallo, C.giallo)
  C.minuto(rosso, C.rosso); C.minuto(cromo, C.chiaro); C.minuto(nero, C.nero)
}
