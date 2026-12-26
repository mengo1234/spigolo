// Sagoma da vicino dei passeggeri, costruita una volta per posa dall'operaio.
// Mantiene la sartoria e l'atlante di folla.js. Le zone 0..4 seguono la
// manica, 5..12 il guanto, 13..16 le cerniere. La destra aggiunge 32.
import { guantoInFila } from './guanti-sagome.js'
import { IMPUGNATURA } from './presa-in-spalla.js'
import { formaSci } from './attrezzi-grafiche.js'
import { Quaternion, Vector3, Triangle } from 'three'

const { sin, cos, abs, PI } = Math, TAU = 2 * PI
const onda = t => Math.exp(-t * t)
const V = (x, y, z) => new Vector3(x, y, z)
const interpola = (a, b, t) => a + (b - a) * t
const intervallo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))

// Il pantalone entra nell'orlo. Nella camminata si comprime la stoffa
// dietro la giacca sul primo tratto delle cosce. I vertici di riferimento
// restano intatti e le nuove facce condividono il resto della gamba.
function infila(B, J, A, L) {
  const x = L.punto(0, 0, 1).sub(L.punto(0, 0)), z = V().crossVectors(x, J.su)
  const c = L.centro(0), p = V(), sposta = new Map()
  const [rx, rz] = L.raggi(.085, 0)
  // Alla fascia del ginocchio la griglia duplica i vertici per cambiare
  // colore. Le due copie hanno la stessa V. La compressione deve fermarsi
  // prima di quella riga anche quando il ginocchio sale fino alla giacca.
  let bordo = -Infinity
  for (let i = 0; i < B.Z.length; i++) {
    if (B.Z[i] >> 6 === A.gamba && (B.Z[i] & 63) > 1) bordo = Math.max(bordo, B.U[2 * i + 1])
  }
  for (let k = 0; k < B.I.length; k++) {
    const i = B.I[k]
    if (B.Z[i] >> 6 !== A.gamba || (B.Z[i] & 63) > 1) continue
    if (!sposta.has(i)) {
      p.fromArray(B.P, i * 3)
      if (!J.pancaImbarco && B.U[2 * i + 1] !== bordo) {
        p.sub(c)
        const a = p.dot(x), b = p.dot(z), h = p.dot(J.su)
        const r = Math.hypot(a / rx, b / rz)
        const k = r > .93 ? (.93 / r - 1) * intervallo(h, -.188, -.055) : 0
        p.addScaledVector(x, a * k).addScaledVector(z, b * k).add(c)
      }
      sposta.set(i, B.Z.length)
      B.Z.push(B.Z[i])
      B.P.push(p.x, p.y, p.z)
      B.N.push(B.N[3 * i], B.N[3 * i + 1], B.N[3 * i + 2])
      B.U.push(B.U[2 * i], B.U[2 * i + 1])
      B.L.push(B.L[i])
    }
    B.I[k] = sposta.get(i)
  }
}

function giacca(B, J, C, A) {
  const { Z, griglia, tubo, uvQ, Q, lineaBusto, tagliBusto, bande } = A
  const L = lineaBusto(J, C), lato = 24, seme = C.variante
  const tagli = tagliBusto(0), anelli = [], colore = []
  // I pannelli seguono esattamente il carré e il filetto originali.
  // Campionare fra le cuciture restituisce il volume dei sette salsicciotti.
  const parti = C.piuma ? [2, 4, 4, 4, 5, 3, 1, 3, 3, 2, 2] : [2, 2, 3, 2, 3, 2, 1, 2, 2, 2, 2]
  for (let i = 0; i < parti.length; i++) for (let k = 0; k < parti[i]; k++) {
    anelli.push(a => interpola(tagli[i](a), tagli[i + 1](a), k / parti[i]))
    colore.push(bande[i])
  }
  anelli.push(tagli.at(-1))
  infila(B, J, A, L)
  const ruga = (t, a) => {
    const piega = .006 * sin(7 * a + t * 9 + seme) + .004 * cos(t * 34 + a * 4 - seme)
    const petto = .004 * cos(13 * a - t * 19) * onda((t - .695) / .084)
    const orlo = .007 * onda((t - .043) / .031) - .005 * onda((t - .084) / .017)
    return .012 * onda(t / .137) + orlo + petto + piega * onda((t - .265) / .255) * (C.piuma ? .58 : 1)
  }
  const punto = (t, a, e = 0) => L.punto(t, a, e + ruga(t, a))
  griglia(B, anelli.length - 1, lato, (i, j, v) => {
    const a = TAU * j / lato - PI / 2
    v.copy(punto(anelli[i](a), a))
  }, (i, j) => Z('busto', 2 * colore[i] + +(abs(sin(TAU * (j + .5) / lato)) > .86)),
  (i, j) => uvQ(C.piuma ? Q.piuma : Q.giacca, j / lato, anelli[i](TAU * j / lato - PI / 2)))
  const basso = J.petto.clone().addScaledVector(J.su, .042)
  const alto = J.petto.clone().addScaledVector(J.su, .141).addScaledVector(J.fr, .014)
  const profilo = [[0, .084, .082], [.3, .082, .081], [.62, .076, .075], [.84, .074, .076],
    [.91, .073, .074], [.97, .076, .076], [1, .069, .07]]
  tubo(B, { tagli: profilo.map(q => q[0]), lati: 18, centro: t => basso.clone().lerp(alto, t), assi: J.sx,
    raggi: t => A.tab(profilo, t), zona: Z('collo') })
  // Cerniera con patta e tiretto. Ogni campione resta sulla stessa riga
  // della giacca. La linguetta emerge dalla pattina della tasca laterale.
  const lunghezza = anelli.length - 3
  const fronte = (i, j) => {
    const a = PI / 2 + (j - 2) * .046
    return punto(anelli[i](a), a, [-.004, .003, .005, .003, -.004][j])
  }
  griglia(B, lunghezza, 4, (i, j, v) => v.copy(fronte(i, j)), (i, j) => Z('imbottito', j === 1 ? 14 : 13), null, 0, false)
  const tasca = (l, t, j) => {
    const a = PI / 2 + l * TAU * (.15 - .03 * t) + (j - 2) * .048
    return punto(.14 + .24 * t, a, [-.009, .004, .009, .004, -.009][j])
  }
  for (const l of [-1, 1]) {
    griglia(B, 10, 4, (i, j, v) => v.copy(tasca(l, i / 10, j)), (i, j) => Z('imbottito', j === 1 ? 14 : 13), null, 0, false)
    const t = l === 1 && seme % 2 ? .72 : .94
    griglia(B, 4, 6, (i, j, v) => {
      const a = TAU * j / 6, b = 1 - abs(i - 2) * .22
      v.copy(tasca(l, t - .113 + i * .028, 2)).addScaledVector(J.sx, .006 * b * cos(a) - l * .003)
        .addScaledVector(J.fr, .0032 * b * sin(a) + .003)
    }, Z('imbottito', 15), null, 1)
  }
}

const torni = [0, .035, .07, .117, .147, .18, .213, .24, .281, .31, .33, .365,
  .421, .46, .5, .54, .58, .614, .66, .707, .74, .79, .815, .851, .87, .889, .92]
const banda = t => t < .24 ? 0 : t < .31 ? 1 : t < .58 ? 2 : t < .87 ? 3 : 4
function manica(B, J, C, i, A) {
  const { Z, griglia, tab, MANICA, spezzata, Q, uvQ } = A
  const l = i ? -1 : 1, lato = 14, seme = C.variante + 2.7 * i
  const pre = J.spalle[i].clone().addScaledVector(J.sx, -l * .055).addScaledVector(J.su, -.008)
  const centro = spezzata(pre, J.gomiti[i], J.mani[i], .135)
  const rot = new Quaternion(), u = V(), s = J.sx.clone().multiplyScalar(l)
  // Trasporto del primo asse fra anelli successivi. Proiettare il lato
  // del busto ogni volta rovescerebbe la manica col braccio orizzontale.
  const anelli = torni.map((t, k) => {
    const d = centro(Math.min(1, t + .032)).sub(centro(Math.max(0, t - .032))).normalize()
    if (k) s.applyQuaternion(rot.setFromUnitVectors(u, d))
    else {
      s.addScaledVector(d, -d.dot(s))
      if (s.lengthSq() < .01) s.copy(J.su).addScaledVector(d, -d.dot(J.su))
      s.normalize()
    }
    u.copy(d)
    const [rx, rz] = tab(MANICA, t)
    const g = 1 + (C.piuma ? .109 * abs(sin(6 * PI * t)) : 0)
    const h = (C.largo > 1 ? 1.14 : C.donna ? .93 : 1) * g * (1 - .27 * intervallo(t, .835, .92))
    return { c: centro(t), x: s.clone(), z: V().crossVectors(s, d).normalize(), rx: h * rx, rz: h * rz }
  })
  griglia(B, torni.length - 1, lato, (k, j, v) => {
    const { c, x, z, rx, rz } = anelli[k], t = torni[k], a = TAU * j / lato
    const tessuto = .0028 * sin(a * 5 + t * 13 + seme) + .0021 * cos(t * 38 - a * 4)
    const gomito = .0052 * onda((t - .5) / .128) * cos(55 * t + 2 * cos(a))
    const ruga = tessuto + gomito
    v.copy(c).addScaledVector(x, (rx + ruga) * cos(a)).addScaledVector(z, (rz + ruga) * sin(a))
  }, k => Z('imbottito', i * 32 + banda((torni[k] + torni[k + 1]) / 2)),
  (k, j) => uvQ(Q.manica, j / lato, 1 - torni[k]))
}

const polso = [
  // asse rispetto al polso, semiassi, colore dell'intervallo
  [-.099, .050, .051, 6], [-.096, .056, .057, 6], [-.090, .057, .058, 5], [-.078, .056, .056, 5],
  [-.067, .055, .056, 8], [-.063, .056, .057, 6], [-.060, .055, .056, 5], [-.037, .051, .053, 6],
  [-.029, .046, .047, 6], [-.024, .044, .046, 7], [-.020, .047, .047, 7], [-.004, .047, .045, 6],
  [.001, .042, .041, 6], [.013, .038, .036, 6],
]
const mano = [
  [-.009, .035, .035], [.012, .042, .039], [.037, .046, .04], [.055, .046, .039],
  [.074, .044, .035], [.087, .040, .028], [.096, .033, .018], [.10, .018, .009], [.102, .002, .002],
]
function guanto(B, J, C, i, A) {
  const { griglia, Z, verso } = A, l = i ? -1 : 1
  const w = J.mani[i], direzione = w.clone().sub(J.gomiti[i]).normalize()
  const q = verso(direzione, V(i && C.sciPortato ? -1 : -l, .2, 0)), zona = n => Z('imbottito', i * 32 + n)
  const posa = (v, x, y, z) => v.set(x, y, z).applyQuaternion(q).add(w)
  const ellisse = (t, pot) => Math.sign(t) * abs(t) ** pot
  griglia(B, polso.length - 1, 14, (k, j, v) => {
    const [y, a, b] = polso[k], t = j / 14 * TAU, r = .0016 * sin(t * 4 + y * 24)
    posa(v, (a + r) * cos(t), y, (b + r) * sin(t))
  }, k => zona(polso[k][3]))
  // Passante e linguetta della chiusura sul dorso.
  griglia(B, 4, 6, (k, j, v) => {
    const a = PI * (1.24 + j * .077)
    const larg = .048 + .003 * sin(k / 4 * PI) + .002 * sin(j / 6 * PI)
    posa(v, cos(a) * larg, -.022 + .006 * k, sin(a) * larg)
  }, (k, j) => zona(j === 1 || j === 4 ? 8 : 7), null, .58, false)
  // Quando il paio è in spalla, il dorso segue la faccia dello sci.
  // Il manicotto resta solidale all'avambraccio. Le stesse griglie aiutano
  // a interpolare fino al pugno a riposo quando si siede in cabina.
  const presa = i === 1 && J.palmoSci
  const ditaZona = n => zona(i && C.sciPortato ? n + 4 : n)
  const bastone = J.bastoni?.[i]?.presa
  if (bastone && !(i && C.sciPortato)) return guantoInFila(B, bastone, griglia, zona)
  const F = presa && formaSci(C.sciPortato), bordo = presa && F.larghi[1] / 2
  const sullaLamina = (v, x, y, z) => v.set(x - IMPUGNATURA.x, y - IMPUGNATURA.y, z).applyQuaternion(J.spalla.q).add(presa)
  griglia(B, mano.length - 1, 14, (k, j, v) => {
    const [y, a, b] = mano[k], t = TAU * j / 14
    if (presa) {
      // Un raccordo al polso e 2 cm di imbottitura sopra le lamine.
      const h = y - .052, pelle = .004 + F.alto
      const dx = .046 - (.046 - pelle) * b / .038 * ellisse(sin(t), .88)
      sullaLamina(v, dx, IMPUGNATURA.y + h, a * ellisse(cos(t), .78))
      if (y < .035) v.lerp(posa(V(), a * cos(t), y, b * sin(t)), (.035 - y) / .044)
    } else posa(v, a * ellisse(cos(t), .78), y, -.004 + b * ellisse(sin(t), .88))
  }, (k, j) => zona(j < 7 ? 6 : k < 2 ? 5 : 7))
  // La fascia cucita sotto le nocche collega le quattro dita al pollice.
  // Segue la presa anche durante la pronazione, quando il manicotto gira
  // con il radio. Sul sedile si riassorbe nello stesso pugno a riposo.
  if (i && C.sciPortato) {
    const rinforzo = [[-.045, .023, .009], [-.038, .034, .016], [-.021, .04, .021],
      [-.017, .042, .022], [-.014, .042, .022], [.011, .044, .022],
      [.018, .043, .021], [.023, .041, .018], [.029, .034, .009]]
    griglia(B, rinforzo.length - 1, 12, (k, j, v) => {
      const [y, a, b] = rinforzo[k], t = TAU * j / 12
      const x = a * ellisse(cos(t), .71), z = b * ellisse(sin(t), .76)
      if (presa) sullaLamina(v, .048 - z, y, x)
      else posa(v, x, y + .058, z)
    }, k => ditaZona(k === 3 ? 8 : k >= 6 ? 7 : 5))
  }
  // Le falangi chiuse percorrono un arco dal dorso alla presa. La
  // posizione del centro resta quella dei due poli usati da PresaPaio.
  const dita = presa
    ? [[.006, -.052], [bordo - .007, -.049], [bordo + .008, -.038], [bordo + .012, -.018],
      [bordo + .011, .005], [bordo + .006, .024], [bordo - .006, .033]]
    : [[.055, -.031], [.083, -.032], [.104, -.018], [.106, .007], [.095, .025], [.073, .033], [.06, .027]]
  for (let d = 0; d < 4; d++) {
    const X = (d - 1.5) * .0215 * l, h = [0, .001, -.003, -.009][d]
    griglia(B, dita.length - 1, 7, (k, j, v) => {
      const a = TAU * j / 7, [y, z] = dita[k], da = dita[Math.max(0, k - 1)], a0 = dita[Math.min(dita.length - 1, k + 1)]
      const b = Math.atan2(a0[1] - da[1], a0[0] - da[0]), r = k === dita.length - 1 ? .006 : .011
      const u = X + r * cos(a), f = r * sin(a)
      if (presa) sullaLamina(v, -z - f * cos(b) - h, y - f * sin(b), u)
      else posa(v, u, y + h - f * sin(b), z + f * cos(b))
    }, k => ditaZona(k < 2 ? 5 : k === 2 ? 7 : 6))
  }
  // Il pollice chiude la presa di traverso verso l'indice.
  const pollice = presa
    ? [[-.027, -.041, -.042, .012], [-.033, -.042, -.03, .016], [-.033, -bordo - .01, -.02, .016],
      [-.026, -bordo - .013, -.004, .015], [-.015, -bordo - .013, .011, .014],
      [-.008, -bordo - .009, .021, .01], [-.004, -bordo - .007, .025, .003]]
    : [[-.027, .016, .012, .012], [-.038, .034, .024, .017], [-.035, .049, .035, .018],
      [-.021, .059, .042, .016], [-.005, .063, .047, .014], [.004, .066, .047, .009], [.008, .067, .045, .002]]
  griglia(B, pollice.length - 1, 8, (k, j, v) => {
    const [x, y, z, r] = pollice[k], a = TAU * j / 8, piega = k * .255
    if (presa) sullaLamina(v, -z, y + r * sin(a), -x - cos(a) * r)
    else posa(v, x * l + cos(piega) * cos(a) * r, y - l * sin(piega) * cos(a) * r, z + sin(a) * r)
  }, k => ditaZona(k < 2 ? 7 : 5))
}

export function sopraDaVicino(B, J, C, A) {
  giacca(B, J, C, A)
  for (let i = 0; i < 2; i++) {
    manica(B, J, C, i, A)
    guanto(B, J, C, i, A)
  }
}

// L'ultimo bersaglio dell'animazione coincide con il guscio leggero che
// prosegue sulla linea. Ricampioniamo solo allora i vertici aggiunti sui
// triangoli della stessa parte. Nessuna ricerca durante il disegno.
export function raccordaAllaPanca(B, origine, prima, parti) {
  const superfici = Array.from({ length: 6 }, () => [])
  const { busto, collo, guanto, braccio, imbottito } = parti
  const dx = B.Z.slice(0, prima).findLastIndex(z => z >> 6 === braccio)
  let inizio = dx
  while (inizio && B.Z[inizio - 1] >> 6 === braccio) inizio--
  function gruppo(i) {
    const z = B.Z[i], parte = z >> 6
    if (parte === busto) return 0
    if (parte === collo) return 1
    if (parte === braccio || parte === guanto) return 2 + +(parte === guanto) + 2 * +(i >= inizio)
    if (parte !== imbottito) return -1
    const k = z & 31
    return k >= 13 ? 0 : 2 + +(k >= 5) + 2 * +!!(z & 32)
  }
  for (let i = 0; i < origine.length; i += 3) {
    const k = gruppo(origine[i])
    if (k < 0) continue
    const f = new Triangle()
    f.a.fromArray(B.P, 3 * origine[i])
    f.b.fromArray(B.P, 3 * origine[i + 1])
    f.c.fromArray(B.P, 3 * origine[i + 2])
    if (f.getArea() > 1e-10) superfici[k].push({ f, i })
  }
  const p = V(), q = V(), esito = V(), w = V()
  for (let i = prima; i < B.Z.length; i++) {
    const lista = superfici[gruppo(i)]
    if (!lista?.length) continue
    p.fromArray(B.P, 3 * i)
    let distanza = Infinity, meglio
    for (const f of lista) {
      f.f.closestPointToPoint(p, q)
      const d = p.distanceToSquared(q)
      if (d < distanza) {
        distanza = d
        meglio = f
        esito.copy(q)
      }
    }
    esito.toArray(B.P, 3 * i)
    meglio.f.getBarycoord(esito, w)
    p.fromArray(B.N, 3 * origine[meglio.i]).multiplyScalar(w.x)
    p.addScaledVector(q.fromArray(B.N, 3 * origine[meglio.i + 1]), w.y)
    p.addScaledVector(q.fromArray(B.N, 3 * origine[meglio.i + 2]), w.z)
    p.normalize().toArray(B.N, 3 * i)
  }
}
