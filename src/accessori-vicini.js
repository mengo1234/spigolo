// Accessori della festa. Misure in millimetri attorno alle prese di persone-cose.js.
// Ogni generatore restituisce due maglie indicizzate condivise fra le istanze.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const PI = Math.PI
const materia = (roughness, metalness) => new T.MeshStandardMaterial({ vertexColors: true, roughness, metalness })
const smalto = materia(.29, .06), gomma = materia(.79, .02), metallo = materia(.31, .75)
const giro = (profilo, n = 24) => new T.LatheGeometry(profilo.map(([r, h]) => new T.Vector2(r, h)), n)
const disco = (r, y, n = 24) => new T.CircleGeometry(r, n).rotateX(-PI / 2).translate(0, y, 0)
const tubo = (punti, r, n) => new T.TubeGeometry(new T.CatmullRomCurve3(punti.map(p => new T.Vector3(...p))), n, r, 8)
function parti() {
  const gruppi = new Map()
  function aggiungi(m, g, tinta) {
    g.deleteAttribute('uv')
    const c = new T.Color(tinta), colori = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colori.length; i += 3) c.toArray(colori, i)
    g.setAttribute('color', new T.BufferAttribute(colori, 3))
    if (!gruppi.has(m)) gruppi.set(m, [])
    gruppi.get(m).push(g)
  }
  return { aggiungi, fine: () => Array.from(gruppi, ([m, l]) => [mergeGeometries(l).scale(.001, .001, .001), m, 0, true]) }
}

// Un nastro per ogni fascia della sezione. Normali continue lungo le curve,
// spigoli distinti fra materiali adiacenti.
function nastro(sezioni, i) {
  const p = [], indici = []
  for (const r of sezioni) {
    const k = p.length / 3
    p.push(...r[i], ...r[(i + 1) % r.length])
    if (k) indici.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(indici)
  g.computeVertexNormals()
  return g
}

function tappo(contorno) {
  const n = contorno.length
  const centro = [0, 1, 2].map(i => contorno.reduce((s, p) => s + p[i], 0) / n)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([centro, ...contorno].flat(), 3))
  g.setIndex(contorno.flatMap((_, i) => [0, i+1, 1+(i+1)%n]))
  g.computeVertexNormals()
  return g
}

// x, rialzo, semilarghezza e semispessore della spatola. I primi 2,55 m
// restano la scatola di Claude sul livello lontano.
const punta = [[1200, 0, 50, 7], [1226, 1, 50, 7], [1250, 5, 50, 6.8], [1275, 13, 49, 6.4],
  [1298, 24, 47, 6], [1317, 37, 44, 5.5], [1332, 51, 39, 5], [1342, 63, 31, 4.5],
  [1348, 72, 21, 4], [1350, 76, 11, 3.8]]
export function puntaLontana() {
  const sezioni = [0, 3, 5, 7, 9].map(i => {
    const [x, y, w, h] = punta[i]
    return [[x, y+h, -w], [x, y+h, w], [x, y-h, w], [x, y-h, -w]]
  })
  const g = [0, 1, 2, 3].map(i => nastro(sezioni, i))
  g.push(tappo(sezioni.at(-1)))
  return mergeGeometries(g).scale(.001, .001, .001)
}

function sci() {
  const { aggiungi, fine } = parti()
  const rosso = 0xbf211e, panna = 0xffefd4, nero = 0x242330, arancio = 0xf57d27
  const profilo = [[-1350, 9, 36, 4], [-1347, 8, 43, 4.4], [-1342, 6, 47, 5], [-1334, 4, 49, 5.5],
    [-1314, 1, 50, 6], [-1260, 0, 50, 7], [-1030, 0, 49, 7], [-600, 0, 47.8, 7], [0, 0, 47, 7],
    [600, 0, 47.8, 7], [1030, 0, 49, 7], ...punta]
  const sezioni = profilo.map(([x, y, w, h]) => {
    const p = (z, v) => [x, y + v*h, z*w]
    return [p(-.94,1), p(-.53,1), p(-.48,1), p(-.435,1), p(.435,1), p(.48,1), p(.53,1), p(.94,1),
      p(1,.72), p(1,-.28), p(1,-.7), p(.98,-1), p(.055,-1), p(-.055,-1), p(-.98,-1), p(-1,-.7), p(-1,-.28), p(-1,.72)]
  })
  const fasce = [rosso, nero, arancio, panna, arancio, nero, rosso, 0xed4132, 0xad352a, 0x985938, 0xc6cbcf,
    0x302a31, 0x120f19, 0x302a31, 0xc6cbcf, 0x985938, 0xad352a, 0xed4132]
  fasce.forEach((c, i) => aggiungi(i === 10 || i === 14 ? metallo : smalto, nastro(sezioni, i), c))
  aggiungi(metallo, tappo(sezioni[0].slice().reverse()), 0x9ba5a9)
  aggiungi(metallo, tappo(sezioni.at(-1)), 0x9ba5a9)
  // Smalto «Vettallegra». Il profilo delle quattro guglie riprende i posti.
  const cresta = [[-72,-12],[-49,9],[-33,-3],[-13,17],[2,4],[22,14],[35,-1],[49,8],[72,-12]]
  const fregio = cresta.map(([x,z]) => [[x,7.6,-z-2.8], [x,7.6,-z+2.8], [x,7,-z+2.8], [x,7,-z-2.8]])
  for (let i = 1; i < fregio.length; i++) aggiungi(smalto, nastro(fregio.slice(i-1,i+1), 0), i % 2 ? nero : rosso)
  for (const i of [1,3]) aggiungi(smalto, nastro(fregio, i), nero)
  // Il fondo del grappino è a 40 - 30 = 10 mm. A 18 mm di quota il
  // bicchiere si è già allargato a 14,58 mm di raggio.
  for (const x of [-855, -285, 285, 855]) {
    aggiungi(metallo, giro([[27, 7], [27, 9], [26, 10], [21, 10], [20, 15], [19, 16], [17, 16]]).translate(x, 0, 0), 0xb9c2c7)
    aggiungi(smalto, giro([[18, 15], [17.6, 17], [16.6, 18], [15.1, 18], [14.5, 10]]).translate(x, 0, 0), nero)
    aggiungi(smalto, disco(15, 10).translate(x, 0, 0), 0x3e3134)
    for (const s of [-1, 1]) {
      aggiungi(metallo, new T.CylinderGeometry(2.1, 2.45, .8, 8).translate(x, 10.4, s*23.4), 0xe7d9bb)
      aggiungi(smalto, new T.BoxGeometry(3, .25, .6).rotateY(.7*s).translate(x, 10.78, s*23.4), nero)
      // Tre inserti antiscivolo a 135 mm dalla coppa, nella presa di ogni mano.
      for (let i = -1; i <= 1; i++) {
        const X = x + s * (135 + i * 18)
        aggiungi(smalto, new T.BoxGeometry(12, 15.1, 89).translate(X, 0, 0), i ? nero : arancio)
      }
    }
  }
  return fine()
}

function cuffie() {
  const { aggiungi, fine } = parti()
  const carbone = 0x191b21, pelle = 0x292831, arancio = 0xe8751d
  // Archetto a lamina con imbottitura e sottile filetto nel bordo.
  const curva = (r, z, t) => [r * Math.cos(t), 35 + r * Math.sin(t), -z]
  const sezione = [[122,-12], [122,12], [120,15], [117,15], [115,15], [113,14], [113,-14], [115,-15], [117,-15], [120,-15]]
  const arco = (profilo, taglio) => Array.from({ length: 25 }, (_, i) =>
    profilo.map(([r, z]) => curva(r, z, taglio + (PI - taglio * 2) * i / 24)))
  const fascia = arco(sezione, .16)
  sezione.forEach((_, i) => aggiungi(smalto, nastro(fascia, i), i === 3 || i === 7 ? arancio : carbone))
  const sotto = arco([[114,14], [107,14], [103,10], [102,0], [103,-10], [107,-14], [114,-14]], .52)
  for (let i = 0; i < 6; i++) aggiungi(gomma, nastro(sotto, i), pelle)
  for (const a of [sotto, fascia]) {
    aggiungi(gomma, tappo(a[0].slice().reverse()), pelle)
    aggiungi(gomma, tappo(a.at(-1)), pelle)
  }
  for (const s of [-1, 1]) {
    const lato = (m, g, tinta) => aggiungi(m, g.rotateZ(-s * PI/2).translate(0, 15, 0), tinta)
    // Cuscino ovale, cucitura e rete interna, poi la calotta a due gusci.
    lato(gomma, giro([[19,108], [17,102], [18,96], [22,92], [27,91], [33,92], [38,95], [40,101], [39,108]], 24).scale(1.05, 1, .94), pelle)
    lato(gomma, disco(22,-107).rotateX(PI), 0x131318)
    lato(smalto, giro([[38,104], [40,106], [40,110], [38,111], [34,120], [31,123], [26,124]]), carbone)
    lato(smalto, giro([[39.8,109], [40.3,109.5], [40.3,111], [39,111.5]]), 0x535965)
    lato(smalto, giro([[27,123], [27,126], [25,128], [20,128], [18,126.8]]), arancio)
    lato(smalto, disco(19,127), 0x333640)
    // Cinque rilievi sul padiglione, come i cursori del banco del DJ.
    for (let i = -2; i <= 2; i++) {
      const h = [8, 15, 21, 12, 8][i+2]
      aggiungi(smalto, new T.BoxGeometry(1.6, h, 2.2).translate(s * 127.6, 15, i*4.4), arancio)
    }
    // Cerniere del giogo e cursori metallici che rientrano nella fascia.
    aggiungi(smalto, tubo([[111*s,15,-40], [111*s,36,-35], [112*s,51,-17], [113*s,54,0],
      [112*s,51,17], [111*s,36,35], [111*s,15,40]], 4, 14), 0x424652)
    aggiungi(smalto, new T.BoxGeometry(10, 14, 31).rotateZ(.15*s).translate(115*s, 57, 0), 0x333540)
    for (const d of [-1, 1]) {
      aggiungi(smalto, new T.CylinderGeometry(6, 6, 6, 12).rotateX(PI/2).translate(s*111, 15, d*40), arancio)
      aggiungi(smalto, new T.CylinderGeometry(3, 3, 1.6, 6).rotateX(PI/2).translate(s*111, 15, d*43), carbone)
    }
  }
  return fine()
}

function slitta() {
  const { aggiungi, fine } = parti()
  const rosso = 0xcf202b, bordo = 0x981124
  // Disco stampato con risvolto arrotolato sul bordo. Il centro resta a y=4
  // sotto la seduta. Il piccolo pattino chiude il vuoto fra disco e neve.
  const scocca = (g, c) => aggiungi(smalto, g.scale(1, 1, 1.12), c)
  const profilo = [[187,-4], [202,-3], [213,1], [225,10], [235,23], [239,26], [242,25],
    [243,29], [242,34], [239,36], [235,36], [231,33], [224,22], [215,13], [205,7], [191,4]]
  scocca(giro(profilo, 48), rosso)
  scocca(disco(191, 4, 48), rosso)
  scocca(disco(187, 4, 48).rotateX(PI), bordo)
  scocca(giro([[171,-4], [171,-9], [173,-12], [177,-12], [180,-9], [181,-4]], 40), bordo)
  // Le nervature sul fondo si vedono quando il vassoio torna a monte in mano.
  for (let i = 0; i < 8; i++) {
    scocca(new T.CylinderGeometry(3, 5, 151, 8).rotateZ(-PI/2).translate(96,-4,0).rotateY(i*PI/4), rosso)
  }
  // Scanalature della seduta e delle due zone su cui si appoggia il peso.
  scocca(giro([[156,4], [154,6], [150,6], [148,4]], 40), 0xac1725)
  for (let i = -4; i <= 4; i++) {
    const z = i * 31, w = Math.sqrt(136**2 - (z/1.12)**2)
    for (const s of [-1, 1]) {
      aggiungi(gomma, new T.CylinderGeometry(4,4,w-20,8).rotateZ(PI/2).translate(s * (w+20)/2, 4, z), 0x87121c)
    }
  }
  // Maniglie passanti da stringere con i guanti, occhielli e perni alle radici.
  for (const s of [-1, 1]) {
    const punti = [[222,20,-49], [237,34,-49], [260,36,-46], [274,35,-37], [278,34,-27]]
    const via = [...punti, ...punti.slice().reverse().map(([x,y,z]) => [x,y,-z])]
    aggiungi(smalto, tubo(via.map(([x,y,z]) => [x*s,y,z]), 8, 18), bordo)
    const impugnatura = [[7,-30], [10,-29], [10,-26], [9,-24], [9,24], [10,26], [10,29], [7,30]]
    aggiungi(gomma, giro(impugnatura, 12).rotateX(PI/2).translate(s*278,34,0), 0x2d2330)
    for (const d of [-1, 1]) {
      aggiungi(smalto, new T.CylinderGeometry(7, 9, 8, 12).translate(s*230, 34, d*49), 0x751420)
      aggiungi(smalto, new T.CylinderGeometry(4, 5, 2, 8).translate(s*230, 38, d*49), 0xd7b592)
    }
  }
  return fine()
}

export const ACCESSORI = { sci, cuffie, slitta }
