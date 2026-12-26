// Testata verso il bar della Waldhütte. Le lavorazioni seguono la sezione
// della parete di calce senza allargare le finestre o coprire il nome.
import { BufferGeometry, CircleGeometry, Float32BufferAttribute } from 'three'
import { cuscino } from './edile.js'

/** Neve sulla scossalina. Il colmo deve cadere su una fila di vertici:
 * se il campionamento scavalca x=0, un triangolo taglia la punta del muro.
 * La sezione torna sotto il labbro di neve, che sporge vicino allo spigolo
 * e in un punto della falda destra, come nella foto dalla pista. */
function neveSulFilo(C, M, lato, pend, h, z) {
  const pos = [], ind = []
  const profilo = [
    [-0.446, -0.003], [-0.364, 0.103], [-0.16, 0.164],
    [0.073, 0.171], [0.159, 0.138], [0.196, 0.074], [0.172, 0.038], [0.119, 0.021],
  ]
  const n = profilo.length, passi = 32
  for (let i = 0; i <= passi; i++) {
    const x = (2 * i / passi - 1) * (lato + 0.14)
    const sbalzo = Math.max(0, 1 - ((x - 1.327) / 0.36) ** 2) ** 2
    const bordo = Math.min(1, Math.min(i, passi - i) / 2)
    const peso = 0.87 * sbalzo + 0.62 * (1 - bordo) + 0.19 * Math.max(0, Math.sin(x * 5 + 2))
    const y = h - Math.abs(x) * pend
    for (let k = 0; k < n; k++) {
      const [d, a] = profilo[k], davanti = Math.max(0, k - 2) / 5
      const extra = Math.min(1, davanti * 2.2) * peso
      const caduta = davanti * extra * 0.265
      pos.push(x, y + a * (0.95 + 0.12 * Math.cos(x * 3.8) - 0.24 * (1 - bordo)) - caduta, z + d + extra * 0.139)
      if (i && k) {
        const p = i * n + k
        ind.push(p - n - 1, p - n, p, p - n - 1, p, p - 1)
      }
    }
  }
  const neve = new BufferGeometry()
  neve.setAttribute('position', new Float32BufferAttribute(pos, 3))
  neve.setIndex(ind)
  neve.computeVertexNormals()
  C.metti(neve, M.neve)
}

export function colmoWald(C, M, w, h, fianco, z) {
  const lato = w / 2, pend = (h - fianco) / lato
  const pietra = M.T('intonaco', 0xddd4c5, { mosso: 0, neve: 0 })
  const calce = M.T('intonaco', 0xf3ebde, { mosso: 0, neve: 0.32 })
  for (const l of [-1, 1]) {
    const falda = (s, y, d) => [l * s, h - pend * s + y, z + d]
    // Ripresa di calce e fascia inclinata sotto il mantello, con rompi-
    // goccia, lamiera ripiegata, orlo di zinco e giunti delle scossaline.
    C.smussa(falda(0, -0.092, 0.021), falda(lato + 0.008, -0.092, 0.021), 0.094, 0.129, pietra, 0.013)
    C.smussa(falda(0, -0.043, 0.056), falda(lato + 0.047, -0.043, 0.056), 0.136, 0.129, calce, 0.015)
    C.smussa(falda(0, 0, -0.093), falda(lato + 0.106, 0, -0.093), 0.515, 0.071, M.lamiera, 0.009)
    C.in(1, () => {
      C.asta(falda(0, -0.041, 0.15), falda(lato + 0.113, -0.041, 0.15), 0.051, 0.043, M.ferroA)
      C.asta(falda(0, -0.012, 0.166), falda(lato + 0.113, -0.012, 0.166), 0.021, 0.027, M.zinco)
      for (const x of [0.68, 1.57, 2.337]) C.asta(falda(x, -0.058, 0.174), falda(x, 0.047, 0.174), 0.031, 0.016, M.zinco)
      // Lo spigolo protetto gira sulla parete laterale verso i tronchi.
      const e = l * lato
      C.smussa([e - l * 0.024, 0.579, z - 0.025], [e - l * 0.024, fianco - 0.035, z - 0.025], 0.111, 0.118, calce, 0.019)
      C.asta([e - l * 0.082, 0.586, z + 0.004], [e - l * 0.082, fianco - 0.117, z + 0.004], 0.012, 0.012, pietra)
      C.smussa([e, 0.571, z + 0.036], [e, 0.571, 0.053], 0.112, 0.074, M.cemento)
      C.smussa([e + l * 0.051, fianco - 0.098, z + 0.12], [e + l * 0.051, fianco - 0.098, z - 0.298], 0.058, 0.129, M.lamiera, 0.006)
    })
  }
  neveSulFilo(C, M, lato, pend, h, z)
}

/** Il piano di lavoro è il filo del muro, sotto il vano. La strombatura
 * di calce rientra verso il falso telaio senza ridurre il foro vetrato. */
export function imbottiWald(C, M, q, z) {
  const { w, h, x, y, p } = q, u = w / 2, retro = -p - z
  const calce = M.T('intonaco', 0xf6ede1, { mosso: 0, neve: 0.19 })
  const ombra = M.T('intonaco', 0xb9a894, { mosso: 0, neve: 0 })
  C.entro(x, y, z, 0, () => {
    C.smussa([-0.64, -0.035, -0.019], [0.64, -0.035, -0.019], 0.453, 0.069, M.grigio, 0.009)
    C.in(1, () => {
      for (const l of [-1, 1]) {
        const a = u * l
        // Bordo rialzato, risvolto in rientranza e battuta del telaio di legno.
        C.smussa([a + l * 0.032, 0, 0.019], [a + l * 0.032, h + 0.05, 0.019], 0.085, 0.079, calce, 0.013)
        C.asta([a + l * 0.072, 0, 0.006], [a + l * 0.072, h + 0.055, 0.006], 0.017, 0.017, ombra)
        C.smussa([a - l * 0.021, 0.016, retro + 0.095], [a - l * 0.021, h, retro + 0.095], 0.049, 0.073, M.legno, 0.006)
        C.asta([a - l * 0.01, 0.011, retro + 0.135], [a - l * 0.01, h, retro + 0.135], 0.024, 0.025, M.scuro)
        // Il bordo del davanzale impedisce all'acqua di risalire sulle spalle.
        C.smussa([a + l * 0.079, 0.006, -0.01], [a + l * 0.079, 0.006, 0.205], 0.041, 0.047, M.zinco, 0.005)
      }
      C.smussa([-u - 0.077, h + 0.038, 0.019], [u + 0.077, h + 0.038, 0.019], 0.093, 0.086, calce)
      C.smussa([-u, h - 0.022, retro + 0.092], [u, h - 0.022, retro + 0.092], 0.076, 0.048, M.legno)
      C.asta([-u - 0.07, h - 0.004, 0.002], [u + 0.07, h - 0.004, 0.002], 0.049, 0.017, ombra)
      C.smussa([-0.635, -0.031, 0.21], [0.635, -0.031, 0.21], 0.029, 0.069, M.zinco, 0.005)
      C.asta([-0.608, -0.067, 0.194], [0.608, -0.067, 0.194], 0.025, 0.02, M.ferroA)
      C.asta([-0.592, -0.081, 0.012], [0.592, -0.081, 0.012], 0.052, 0.033, ombra)
      // Fiocchi ai due angoli e lato spazzato, diversi sui due davanzali.
      const l = Math.sign(x)
      cuscino(C, M, 1.148, 0.041, 0.155, 0, -0.003, 0.115)
      cuscino(C, M, 0.42, 0.055, 0.128, l * 0.351, 0.018, 0.155)
    })
  })
}

// Al vetro dell'oculo arriva il riflesso del bosco già usato dalle finestre.
// Il cerchio prende solo il centro di una stanza spenta, senza fregi o tende.
export function vetroOculo(C, M, y, z) {
  const disco = new CircleGeometry(0.225, 32)
  const uv = disco.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.138 + uv.getX(i) * 0.192, 0.411 + uv.getY(i) * 0.052)
  disco.setAttribute('uvM', uv)
  C.metti(disco, M.vetro, 0, y, z - 0.145)
}
