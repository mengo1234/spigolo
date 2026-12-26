// La slitta dei rifugi. Come lo slittino in macchine.js, qui con la coda
// piallata in sbieco per reggersi anche in piedi. Coordinate in metri.
import * as T from 'three'
import { TAVOLE } from './disegni-misure.js'

const CODA = -.52, PEND = .12, SEDUTA = .316, TRAVERSE = [-.32, .18]
const LISTE = [-.164, -.082, 0, .082, .164]
const MAT = new T.Matrix4().makeRotationX(-Math.PI / 2 - Math.atan(PEND))
  .setPosition(0, -CODA / Math.hypot(1, PEND), .45)

// La vena prosegue per tutta la piega. La lamina è una suola di 4,5 mm,
// con la stessa curvatura del frassino e la stessa battuta sulla coda.
function pattino(C, M, lato, ferro) {
  const N = C.raccolto ? 4 : 10, c = ferro || C.raccolto ? 0 : .003
  const w = ferro ? .014 : .016, b = ferro ? -.024 : -.0195, h = ferro ? -.0195 : .0195
  const sezione = c ? [[w,b+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,b+c],[-w+c,b],[w-c,b]]
    : [[w,b],[w,h],[-w,h],[-w,b]]
  const m = ferro ? M.inox : M.mieleP, F = C.foglio(m), col = C.tinta(m)
  const v = (lato < 0 ? 1 : 3) / TAVOLE, L = sezione.length
  let prima, normali, u0
  for (let k = -1; k <= N; k++) {
    const t = Math.max(0, k / N), a = Math.PI * .5 * t, ca = Math.cos(a), sa = Math.sin(a)
    const x = lato * (.2 - .043 * t * t * (3 - 2 * t)), y = .024 + .28 * (1 - ca), z = .303 + .28 * sa
    const ora = sezione.map(([i, j]) => [x + i, y + j * ca, k < 0 ? CODA + PEND * (y + j) : z - j * sa])
    const n = [[1,0,0],[0,ca,-sa],[-1,0,0],[0,-ca,sa]]
    const u = (k < 0 ? 0 : .303 - CODA + .28 * a) / m.base.userData.metri
    if (prima) for (let i = 0; i < L; i++) {
      const j = (i + 1) % L, p = c ? i >> 1 : i, q = c ? j >> 1 : i
      const v0 = v + .1 / TAVOLE, v1 = v + (p === q ? .91 : .18) / TAVOLE
      C.tri(F, col, prima[i], prima[j], ora[j], normali[p], normali[q], n[q], [u0,v0], [u0,v1], [u,v1])
      C.tri(F, col, prima[i], ora[j], ora[i], normali[p], n[q], n[p], [u0,v0], [u,v1], [u,v0])
    }
    if (k === -1 || k === N) {
      const f = k < 0 ? new T.Vector3(0, PEND, -1).normalize().toArray() : [0,1,0]
      const uv = sezione.map(([i, j]) => [u + i, v + .5 / TAVOLE + j])
      for (let i = 1; i < L - 1; i++) {
        const p = k < 0 ? i + 1 : i, q = k < 0 ? i : i + 1
        C.tri(F, col, ora[0], ora[p], ora[q], f, f, f, uv[0], uv[p], uv[q])
      }
    }
    prima = ora; normali = n; u0 = u
  }
}

// Le geometrie indicizzate vengono copiate da C.metti prima di trasformarle.
// Lo stesso lavoratore le riutilizza fra gli isolati e le baite.
const corde = [], fiocchi = []
let anello
function corda(dritta) {
  // In piedi la fune scende dietro la traversa, sul lato libero dei listelli.
  const punti = []
  for (let i = -7; i <= 7; i++) {
    const u = i / 7, v = 1 - u * u
    punti.push(dritta ? new T.Vector3(.122 * u, .274 - .036 * v, .581 - .235 * v)
      : new T.Vector3(.122 * u, .296 - .235 * v, .601 + .016 * v))
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(punti), 16, .006, 6)
}

function traino(C, M, dritta) {
  const rosso = M.T('tessuto', 0xb3261e, { neve: .16 })
  C.metti(corde[+dritta] ??= corda(dritta), rosso)
  for (const lato of [-1, 1]) {
    C.metti(anello ??= new T.TorusGeometry(.019, .006, 5, 10), rosso, lato * .122, .296, .581, 0, Math.PI / 2)
    C.tondo([lato * .15,.296,.581], [lato * .177,.296,.581], .012, M.ottone, 8, .009)
  }
}

function ferramenta(C, M) {
  for (const z of TRAVERSE) {
    for (const x of LISTE) C.tondo([x,.315,z], [x,.318,z], .006, M.ottone, 6, .0045)
    for (const s of [-1, 1]) {
      // Staffe di lamiera piegata che serrano il tenone del montante.
      for (const [x, y, w, h] of [[.197,.048,.04,.055],[.166,.233,.041,.046]]) {
        C.scatola(w, h, .046, M.zinco, x*s, y, z, 0, 0, .152*s)
        C.tondo([x*s,y,z], [(x+.024)*s,y,z], .006, M.ferroA, 6, .005)
      }
    }
  }
}

function accumuli(C, M, dritta) {
  // La neve resta sul lato in alto anche quando la slitta è stata raddrizzata.
  let i = dritta ? 0 : 3
  const neve = (x,y,z,a,b,c) => C.metti(fiocchi[i++] ??= new T.SphereGeometry(1, 8, 4).scale(a,b,c), M.neve, x,y,z)
  if (dritta) {
    neve(.012,.296,.594,.086,.011,.008)
    neve(-.043,.279,.204,.097,.012,.008)
    neve(.078,.278,-.296,.071,.011,.006)
  } else {
    neve(-.081,.315,-.21,.032,.011,.147)
    neve(.003,.314,-.16,.031,.009,.094)
    neve(.16,.315,.35,.027,.007,.079)
  }
}

export function slittaDiLegno(C, M, dritta, pendenza) {
  const n = C.n
  if (pendenza) {
    C.M4.multiply(new T.Matrix4().makeRotationZ(Math.atan(pendenza[0])))
    C.M4.multiply(new T.Matrix4().makeRotationX(-Math.atan(pendenza[1])))
  }
  const ombra = { y: .004, forza: .72, sfuma: .044 }
  for (const x of [-.2,.2]) {
    if (dritta) C.tocca(x,.491,.016,.023,ombra)
    else C.tocca(x,-.108,.016,.411,ombra)
  }
  if (dritta) {
    C.tocca(0,.196,.185,.014,ombra)
    C.M4.multiply(MAT)
  }
  const trave = (a,b,w,h,m,su) => C.raccolto ? C.asta(a,b,w,h,m,su) : C.smussa(a,b,w,h,m,.003,su)
  for (const s of [-1,1]) {
    pattino(C, M, s, false)
    pattino(C, M, s, true)
    trave([s*.166,.245,-.46], [s*.157,.245,.583], .034,.04,M.mieleP)
    for (const z of TRAVERSE) trave([s*.199,.032,z], [s*.164,.245,z], .04,.031,M.lariceP,[0,0,1])
  }
  for (const z of TRAVERSE) trave([-.192,.281,z], [.192,.281,z], .05,.032,M.rossiccioP)
  for (const x of LISTE) trave([x,.3065,CODA+PEND*SEDUTA], [x,.3065,.49-.11*Math.abs(x)], .068,.019,M.lariceP)
  C.tondo([-.16,.296,.581], [.16,.296,.581], .016, M.mieleP, C.raccolto ? 6 : 12)
  C.minuti(() => C.senza(() => {
    traino(C, M, dritta)
    ferramenta(C, M)
    accumuli(C, M, dritta)
  }))
  C.n = n + 14 // conserva le tinte degli arredi successivi alle quattordici aste originarie
}
