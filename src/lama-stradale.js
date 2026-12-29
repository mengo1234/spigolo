// Lama zincata del piazzale. Tutte le misure sono in metri. Come per le
// porte di gara un Banco solo contiene metallo, neve, gomma e rifrangenti.
import { Banco, caso } from './banco.js'
import { Group } from 'three'
import { scorta } from './scorta.js'

// Mezzo profilo della faccia esposta, dal labbro ripiegato alla gola.
// q va verso la strada, h è la quota sulla neve. La piega centrale ha
// una sede piana larga 36 mm per la testa della vite.
const mezza = [
  [.074, .373], [.074, .367], [.076, .362], [.081, .36],
  [.094, .36], [.100, .361], [.105, .365], [.146, .415],
  [.149, .420], [.150, .426], [.150, .492], [.149, .498],
  [.145, .503], [.106, .534], [.101, .539], [.100, .542], [.100, .56],
]
const fronte = [...mezza, ...mezza.slice(0, -1).reverse().map(([q, h]) => [q, 1.12 - h])]
const retro = fronte.map(([q, h], j) => {
  const a = fronte[Math.max(0, j - 1)], b = fronte[Math.min(fronte.length - 1, j + 1)]
  const u = b[0] - a[0], v = b[1] - a[1], k = .0035 / Math.hypot(u, v)
  return [q - k * v, h + k * u]
})
const sviluppo = [0]
for (let i = 1; i < fronte.length; i++) sviluppo.push(sviluppo.at(-1) + Math.hypot(fronte[i][0] - fronte[i - 1][0], fronte[i][1] - fronte[i - 1][1]))

function* lama(B, pali, dentro) {
  // Sezioni comuni fra due campate. Le due estremità curvano all'indietro
  // di un quarto di giro con la stessa piega della lamiera.
  const stazioni = []
  const sezione = (p, s, angolo = 0) => {
    const a = s * (.064 + .067 * angolo), ultima = stazioni.at(-1)
    const t = ultima ? ultima.t + Math.hypot(p.x - ultima.x, p.z - ultima.z, a - ultima.a) : 0
    stazioni.push({ ...p, a, t, punto: ([q, h]) => {
      const l = s * (.064 + (q - .052) * Math.sin(angolo)), d = .052 + (q - .052) * Math.cos(angolo)
      return [p.x + p.nz * l + p.nx * d, p.y + h - p.scende, p.z - p.nx * l + p.nz * d]
    } })
  }
  for (let k = 3; k > 0; k--) sezione(pali[0], dentro, k * Math.PI / 6)
  // Una battuta piana da 128 mm ad ogni distanziatore. Anche in curva
  // la faccia posteriore resta appoggiata sulla piastra per tutta la larghezza.
  for (const p of pali) {
    sezione(p, dentro)
    sezione(p, -dentro)
  }
  for (let k = 1; k <= 3; k++) sezione(pali.at(-1), -dentro, k * Math.PI / 6)
  const sezioneFine = B.grado === 2 ? fronte.map((_, i) => i).filter(i => i !== 16)
    : [0, 3, 5, 8, 11, 14, 18, 21, 24, 27, 29, 32]
  const n = stazioni.length - 1, m = sezioneFine.length - 1, inverso = dentro > 0
  const p = (u, a) => stazioni[Math.round(u * n)].punto(a)
  const indice = v => sezioneFine[Math.round(v * m)]
  const uv = (u, v) => [stazioni[Math.round(u * n)].t, sviluppo[indice(v)]]
  B.con(0xb7bfc4, 'zinco', .4)
  B.griglia(n, m, (u, v) => p(u, fronte[indice(v)]), { uv, rovescia: inverso })
  yield
  B.con(0x929ca2, 'zinco', .14)
  B.griglia(n, m, (u, v) => p(u, retro[indice(v)]), { uv, rovescia: !inverso })
  yield
  B.con(0xc9d1d6, 'alluminio')
  for (const i of [0, 1]) {
    const faccia = u => u ? fronte : retro
    B.griglia(n, 1, (u, v) => p(u, faccia(v)[indice(i)]), { metri: [stazioni[n].t, .0035], rovescia: !!i !== inverso })
    B.griglia(1, m, (u, v) => p(i, faccia(u)[indice(v)]), { metri: [.0035, sviluppo.at(-1)], rovescia: !!i !== inverso })
  }
}

// Nella sagoma del passo si vedono ancora distanziatore e staffa.
function paloLontano(B, p) {
  const box = (w, h, d, quota, q, tinta, s = 'zinco') => B.con(tinta, s, .15).scatola([w, h, d], [0, quota - p.scende, q], null, 0)
  box(.1, 1.25 - p.scende, .06, .16 + p.scende / 2, 0, 0x8d9498)
  box(.078, .11, .078, .56, .066, 0x737d84)
  if (p.lente) {
    box(.054, .026, .144, .765, .09, 0x737d84)
    box(.06, .1, .03, .82, .17, p.lente, 'rifrangente')
  }
}

// Montante a U con bordi ripiegati. Il cappuccio chiude la sommità.
function montante(B, p, seme, altezza) {
  const h = .774 - p.scende, pied = -.465, H = h - pied, y = (h + pied) / 2
  B.con(seme % 3 ? 0x8a959b : 0x808d93, 'zinco', .18)
  B.scatola([.100, H, .006], [0, y, .027], null, .0015)
  for (const l of [-1, 1]) {
    B.scatola([.005, H, .056], [l * .0475, y, -.002], null, 0)
    B.scatola([.013, H, .004], [l * .041, y, -.028], null, 0)
  }
  B.con(0x626e76, 'zinco').scatola([.106, .024, .065], [0, h - .007, 0], null, .002)
  B.con(0xb0bcc2, 'zinco', .75).scatola([.109, .01, .068], [0, h + .006, 0], null, .003)
  // Una piccola conca di neve appoggiata al terreno anche sui due fianchi.
  const giro = Array.from({ length: 10 }, (_, k) => {
    const a = k * Math.PI / 5, s = 1 + .21 * caso(seme, k)
    const x = .145 * Math.cos(a) * s, z = .10 * Math.sin(a) * s
    const quota = altezza(p.x + x * p.nz + z * p.nx, p.z - x * p.nx + z * p.nz) - p.y
    return [x, z, quota]
  })
  B.con(0xe4ecf7, 'neve')
  B.griglia(10, 3, (u, v) => {
    const [x, z, q] = giro[Math.round(u * 10) % 10], k = Math.round(v * 3)
    const r = [.17, .46, .74, 1][k], y = [.026, .036, .015, -.049][k]
    return [x * r, y + q * r, z * r]
  }, { giro: true, metri: [.60, .12] })
  // Distanziatore a canale e piastra. La faccia posteriore della
  // nervatura centrale cade a q=.0965, il distanziatore arriva a .097.
  const z = .56 - p.scende
  B.con(0x69757a, 'zinco', .2)
  B.scatola([.084, .118, .008], [0, z, .033], null, 0)
  for (const l of [-1, 1]) B.scatola([.006, .094, .056], [l * .035, z, .063], null, 0)
  B.con(0x88959c, 'zinco', .18).scatola([.100, .082, .008], [0, z, .093], null, .0015)
  if (p.lente) {
    // Staffa a L, avvitata sul cappuccio e sul retro del catarifrangente.
    B.con(0x69777e, 'zinco', .24)
    B.scatola([.045, .008, .158], [0, h + .014, .078], null, .001)
    B.scatola([.045, .079, .006], [0, h + .050, .154], null, .001)
    B.con(0x343b43, 'gomma', .4).scatola([.067, .108, .023], [0, h + .046, .166], null, .006)
    B.con(p.lente, 'rifrangente', .16).scatola([.056, .096, .012], [0, h + .046, .18], null, .004)
  }
}

function ferramenta(B, p) {
  const h = .56 - p.scende
  // Testa bombata sulla lama, dado esagonale e rondella nel canale del palo.
  B.con(0x69757c, 'zinco').tubo([[0, h, .098], [0, h, .102]], .017, 8)
  B.con(0xc9d2d7, 'alluminio')
  B.tubo([[0, h, .101], [0, h, .105], [0, h, .109], [0, h, .111]], t => .013 - .008 * t * t, 8)
  B.con(0x68747a, 'zinco')
  B.tubo([[0, h, .026], [0, h, .020]], .0195, 8)
  B.con(0xb9c3c6, 'alluminio')
  B.tubo([[0, h, .021], [0, h, .009]], .013, 6)
  B.con(0x758087, 'zinco').tubo([[0, h, .009], [0, h, .003]], .007, 6)
  if (p.lente) {
    B.con(0xc2c9ce, 'alluminio')
    B.tubo([[0, h + .23, .008], [0, h + .237, .008]], .009, 6)
    B.tubo([[0, h + .271, .152], [0, h + .271, .146]], .007, 6)
  }
}

function* modello(B, pali, dentro, altezza, segni) {
  if (B.grado) yield* lama(B, pali, dentro)
  else {
    // Le sette pieghe della sagoma originale.
    B.con(0xa9b0b4, 'zinco', .18)
    B.griglia(pali.length - 1, segni.length - 1, (u, v) => {
      const p = pali[Math.round(u * (pali.length - 1))]
      const [f, h] = segni[Math.round(v * (segni.length - 1))]
      return [p.x + p.nx * (.1 + f), p.y + h - p.scende, p.z + p.nz * (.1 + f)]
    }, { rovescia: dentro > 0, metri: [3.4 * (pali.length - 1), .46] })
  }
  for (const [i, p] of pali.entries()) {
    B.qui([p.x, p.y, p.z], [0, p.giro, 0], () => {
      if (B.grado === 2) {
        montante(B, p, i, altezza)
        ferramenta(B, p)
      } else paloLontano(B, p)
    })
    if (B.grado === 2) yield
  }
}

export function rivestiGuardrail(pali, dentro, altezza, profilo, scena) {
  if (!scena) {
    // Banco isolato per le misure e per gli studi di una sola maglia.
    const B = new Banco(2)
    for (const _ of modello(B, pali, dentro, altezza, profilo)) void _
    return B.maglia()
  }
  const o = new Group(), a = pali[0], b = pali.at(-1), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2
  // Il gruppo padre conserva i punti d'urto nelle coordinate del mondo.
  // Il figlio usa la stessa coda e le stesse distanze degli arredi vicini.
  scorta(scena).unico({ x, z, r: 2, dentro: o, fa: B =>
    B.dentro([-x, 0, -z], [], () => modello(B, pali, dentro, altezza, profilo)) })
  return o
}
