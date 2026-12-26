// Panorama-Hütte, foto del frontone e del passo indicate nel diario.
// Punti locali alla facciata, +z verso i tavoli. Il portico resta a sinistra.
import { Shape, ExtrudeGeometry } from 'three'
import { cuscino, lanterna, menuMuro } from './edile.js'

export const finestrePanorama = fin => [-.56, 1.49].map(x =>
  fin({ x: x - 1.3, y: .60, w: 1.00, h: 1.06, croce: [4, 2], anta: .445, bordo: .05 }))

// Il filetto fa un quarto di cerchio verso l'interno in ogni angolo.
function filetto(C, m, w, h, z) {
  const a = w / 2 - .036, b = h / 2 - .036, r = .044
  for (const l of [-1, 1]) {
    C.lista([-a + r, l * b, z], [a - r, l * b, z], .009, .004, m)
    C.lista([l * a, -b + r, z], [l * a, b - r, z], .009, .004, m)
    for (const k of [-1, 1]) {
      const p = i => [l * (a - r * Math.cos(i * Math.PI / 8)), k * (b - r * Math.sin(i * Math.PI / 8)), z]
      for (let i = 0; i < 4; i++) C.lista(p(i), p(i + 1), .009, .004, m)
    }
  }
}

function insegna(C, M) {
  const bianco = M.T('tinta', 0xf6f3e8, { neve: 0 })
  const grafite = M.T('tinta', 0x15191e, { neve: 0 })
  const pannello = (x, y, w, h, t) => C.entro(x, y, 0, 0, () => {
    for (const l of [-1, 1]) C.scatola(.07, h * .78, .063, M.vecchio, l * w * .32, 0, .02)
    C.smussa([-w / 2, 0, .073], [w / 2, 0, .073], .077, h + .038, M.vecchio, .009)
    C.smussa([-w / 2 + .019, 0, .117], [w / 2 - .019, 0, .117], .021, h, bianco, .004)
    C.in(1, () => {
      if (t.length > 1) filetto(C, grafite, w - .038, h, .129)
      for (const l of [-1, 1]) for (const k of [-1, 1]) {
        const a = l * (w / 2 - .052), b = k * (h / 2 - .034)
        C.tondo([a, b, .126], [a, b, .136], .012, M.lamiera, 7, .008)
      }
    })
    for (const [testo, larg, v] of t) C.scritta(testo, larg, 0, v, .137,
      { colore: '#15191e', alto: .26 / larg })
  })
  pannello(-.235, 2.78, 2.19, .681, [['PANORAMA-HÜTTE', 1.91, .126], ['CHIOSCO-PANORAMA', 2.04, -.126]])
  pannello(-.888, 3.318, .884, .314, [['BAR', .766, 0]])
}

// La carta a destra, come le tavole della biglietteria. Piste in vista
// dalla valle, semplificate dai punti della mappa del gioco. Non è navigabile.
function pianta(C, M) {
  const tinta = h => M.T('tinta', h, { neve: 0 })
  C.entro(3.29, 2.095, 0, 0, () => {
    C.scatola(1.11, 1.289, .06, M.vecchio, 0, 0, .04)
    C.scatola(1.062, 1.245, .013, tinta(0xa6cce2), 0, 0, .071)
    C.in(1, () => {
      const F = tinta(0xe4eef4), O = tinta(0xb7ccdc)
      const valle = tinta(0x779982)
      const fascia = (m, a, b, c, d, z) => C.quad(m, [a, -.574, z], [b, -.574, z], [b, d, z], [a, c, z])
      const profilo = [[-.5,.298],[-.44,.37],[-.332,.482],[-.23,.33],[-.12,.387],[-.044,.48],[.08,.352],[.23,.49],[.3,.437],[.391,.34],[.5,.415]]
      for (let i = 1; i < profilo.length; i++) {
        const [a, y] = profilo[i - 1], [b, t] = profilo[i]
        fascia(t > y ? F : O, a, b, y, t, .080)
        fascia(valle, a, b, y * .5 - .53, t * .5 - .53, .082)
      }
      const linee = [
        [[-1541,1277],[-1652,847],[-1518,594],[-1252,651],[-903,486],[-720,310]],
        [[-1541,1277],[-1110,1256],[-1075,1030],[-812,778],[-770,412]],
        [[-196,1299],[-444,1265],[-690,828],[-746,712]],
        [[743,1330],[436,1144],[418,1039],[118,748]],
        [[759,1320],[745,1129],[818,936],[929,712],[985,541],[788,654],[476,600],[174,388]],
        [[1308,1078],[1243,669],[1218,410],[1293,145]]
      ]
      const segno = [tinta(0x9f3731), tinta(0x294f7e)]
      for (const [i, punti] of linee.entries()) {
        const p = ([x, y]) => [(x + 170) * .000312, y * .00055 - .399, .086 + i * .0007]
        for (let j = 1; j < punti.length; j++) C.lista(p(punti[j - 1]), p(punti[j]), .011, .002, segno[i % 2])
      }
      for (const k of [-1, 1]) {
        C.lista([k * .512, -.616, .091], [k * .512, .616, .091], .035, .042, M.inox)
        C.lista([-.509, k * .598, .091], [.509, k * .598, .091], .034, .042, M.inox)
      }
      C.lista([-.126, .536, .084], [.126, .536, .084], .039, .01, M.mattone)
    })
  })
}

// Saette di legno intagliate a dente di sega, fra parete e terzera.
// Le due facce lunghe e il bordo si chiudono con la stessa sezione.
function mensola(C, M, x, y, z, alto, legno) {
  C.entro(x, y, z, 0, () => {
    const p = (l, k, fuori) => {
      const f = k / 16
      const d = fuori ? .126 + (k % 2 ? -.026 : .02) : -.02
      return [l * .063, alto * f, f * 1.02 + d]
    }
    const legato = C.tinta(legno)
    for (let k = 0; k < 16; k++) {
      const q = (l, f) => [p(l, k, f), p(l, k + 1, f)]
      const [a,b] = q(-1,true), [c,d] = q(1,true)
      C.quad(legno, a, c, d, b, null, legato)
      for (const l of [-1, 1]) {
        const [e,f] = q(l,false), [g,h] = q(l,true)
        C.quad(legno, ...(l < 0 ? [e,g,h,f] : [e,f,h,g]), null, legato)
      }
    }
    const A = p(-1,0,false), B = p(1,0,false), E = p(-1,16,false), D = p(1,16,false)
    C.quad(legno, A, E, D, B)
    C.quad(legno, A, B, p(1,0,true), p(-1,0,true))
    C.quad(legno, E, p(-1,16,true), p(1,16,true), D)
  })
}

export function frontePanorama(C, M, legno) {
  // Conserviamo i tre appoggi a sbalzo a ciascun estremo della falda.
  for (const x of [-4.1, 4.1]) for (const [k, l] of [[0, 1.25], [.28, .85], [.56, .45]]) {
    C.asta([x, 2.65 - k, 0], [x, 2.94 - k * .2, l], .12, .13, legno)
  }
  C.senza(() => {
    for (const x of [-1.61, 0, 1.456]) {
      const y = 4.546 - .32 * Math.abs(x), h = x ? 1.136 : 1.079
      if (x) C.smussa([x, y - .145, .01], [x, y - .145, 1.415], .189, .255, legno, .014)
      mensola(C, M, x, y - h - .24, .017, h, legno)
    }
    C.in(1, () => {
      // Dentelli appena sotto il bordo della lamiera.
      for (const l of [-1, 1]) for (let k = 0; k < 34; k++) {
        const a = (k + .5) * 5 / 34
        C.scatola(.073, .045, .045, M.miele, l * a, 4.546 - .32 * a + .174, 1.604, 0, 0, -l * Math.atan(.32))
      }
    })
    insegna(C, M)
    pianta(C, M)
    // Listino a sinistra con una tavola dietro che raggiunge il portico.
    C.scatola(.73, 1.53, .071, M.vecchio, -2.0, 1.298, .001)
    C.scatola(.078, .75, .071, M.vecchio, -1.751, 2.375, .001)
    menuMuro(C, M, -2.0, 1.15, .043, 'menu', .56)
    lanterna(C, M, -1.71, 2.27, .059)
  })
}

// Il cartello turistico è più alto e meno largo di quello del vecchio
// modello. Restano le fasce sui pali, la neve e il punto di posa.
export function segnaleGiovo(C, M) {
  const piastra = (w, h, r, m, z, s) => {
    const a = w / 2, b = h / 2, p = new Shape()
    p.moveTo(-a+r, -b)
    p.lineTo(a-r,-b); p.quadraticCurveTo(a,-b,a,-b+r)
    p.lineTo(a,b-r); p.quadraticCurveTo(a,b,a-r,b)
    p.lineTo(-a+r,b); p.quadraticCurveTo(-a,b,-a,b-r)
    p.lineTo(-a,-b+r); p.quadraticCurveTo(-a,-b,-a+r,-b)
    C.metti(new ExtrudeGeometry(p, { depth: s, bevelEnabled: false, curveSegments: 4 }), m, 0, 2.52, z)
  }
  for (const l of [-1, 1]) {
    const x = l * .697
    for (let k = 0; k < 6; k++) C.tondo([x, k * .5 - .2, 0], [x, k * .5 + .3, 0], .046, k % 2 ? M.bianco : M.rosso, 8)
    C.in(1, () => {
      for (const y of [2.023, 2.704]) {
        C.scatola(.158, .086, .124, M.zinco, x, y, -.014)
        C.tondo([x, y, .085], [x, y, .102], .016, M.zinco, 8)
      }
    })
  }
  piastra(2.16, 1.47, .085, M.ferroA, .045, .028)
  piastra(2.124, 1.434, .071, M.bianco, .072, .011)
  piastra(2.072, 1.382, .055, M.T('tinta', 0x582e20), .081, .011)
  for (const [t, w, y] of [['Jaufenpass', 1.84, 2.96], ['passo Giovo', 2.03, 2.516], ['m 2094', 1.08, 2.077]]) {
    C.scritta(t, w, 0, y, .107, { colore: '#ffffff', alto: .223 })
  }
  cuscino(C, M, 2.16, .099, .14, 0, 3.255, .07)
}
