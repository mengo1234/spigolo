// Portico di Midls. Il muro ha z=0, il tavolato della terrazza è a y=0.8.
// La tettoia arriva alla parete e sotto il frontone si vedono i puntoni.
import { camino, coltre, lanterna, tetto } from './edile.js'

function ribattino(C, M, x, y, z) {
  C.tondo([x, y, z - 0.003], [x, y, z + 0.005], 0.025, M.ferroA, 8, 0.023, false)
  C.tondo([x, y, z + 0.004], [x, y, z + 0.015], 0.014, M.zinco, 6, 0.012)
}

// Quattro listelli giuntati a V. Il fondo dell'anta è a z = -0.18,
// maniglia e vetro superiori sono quelli originali dell'apertura.
function rombo(C, M) {
  const lato = 0.435, obliquo = Math.PI / 4
  C.scatola(lato, lato, 0.034, M.miele, 0, 1.382, -0.154, 0, 0, obliquo)
  for (const s of [-1, 1]) for (const t of [-1, 1])
    C.smussa([0, 1.382 + s * 0.313, -0.131], [t * 0.313, 1.382, -0.131], 0.033, 0.021, M.rossiccio, 0.004, [0, 0, 1])
  C.scatola(0.113, 0.113, 0.012, M.rossiccio, 0, 1.382, -0.132, 0, 0, obliquo)
  C.tondo([0, 1.382, -0.128], [0, 1.382, -0.109], 0.035, M.ottone, 8, 0.022)
}

function portale(C, M) {
  // Conserviamo i due appoggi originali. La capriata lascia passare in asse
  // più di due metri e l'architrave resta al di sopra del vano della porta.
  const z = 2.22, colmo = 3.48
  C.entro(0, 0, 1.15, 0, () => tetto(C, M, {
    w: 2, d: 2.1, y: 3.02, pend: 0.46, sporto: 0.3, sf: 0.35, sfr: 0.13,
    manto: M.scandoleScure, legno: M.vecchio, neve: 0, gronda: false,
    saette: false, travetti: 0, ghiaccio: 0, seme: 4,
  }))
  // Solo la parte che sporge dalla gronda della baita prende la neve.
  coltre(C, M, { a0: -1.32, a1: 1.32, b0: 1.49, b1: 2.57, sp: 0.187, base: x => colmo + 0.19 - 0.46 * Math.abs(x), seme: 4 })
  C.smussa([-1.07, 2.952, z], [1.07, 2.952, z], 0.175, 0.146, M.vecchio, 0.013)
  C.smussa([0, 3.008, z], [0, 3.247, z], 0.132, 0.143, M.rossiccio)
  for (const s of [-1, 1]) {
    const x = s * 0.92
    C.smussa([x, 0.863, z], [x, 2.894, z], 0.17, 0.17, M.vecchio, 0.013)
    C.smussa([x, 2.51, z], [s * 0.565, 2.914, z], 0.127, 0.117, M.rossiccio)
    C.smussa([x, 2.409, z], [x, 2.849, 1.62], 0.123, 0.118, M.vecchio)
    C.scatola(0.208, 0.103, 0.208, M.pietraGrigia, x, 0.849, z)
    C.in(1, () => {
      // La scarpa di ferro isola il legno dall'acqua di disgelo.
      C.scatola(0.177, 0.142, 0.177, M.ferroA, x, 0.951, z)
      C.scatola(0.186, 0.044, 0.186, M.ferro, x, 2.814, z)
      ribattino(C, M, x, 0.965, z + 0.088)
      ribattino(C, M, x, 2.815, z + 0.093)
      // Il bordo piallato chiude la testa delle scandole, sotto resta la
      // scanalatura scura. I tre chiodi si leggono alzando lo sguardo.
      const Y = u => colmo - 0.46 * u + 0.06
      C.smussa([0, Y(0), 2.634], [s * 1.32, Y(1.32), 2.634], 0.118, 0.033, M.legno, 0.005, [0, 0, 1])
      for (const u of [0.09, 0.78, 1.232]) ribattino(C, M, s * u, Y(u), 2.651)
    })
  }
  C.in(1, () => {
    rombo(C, M)
    // Lampadina riparata dalla terzera, accesa senza costi di luce dinamica.
    C.tondo([0, 3.23, 2.364], [0, 3.23, 2.52], 0.026, M.ferroA, 8)
    C.tondo([0, 3.23, 2.52], [0, 3.135, 2.52], 0.029, M.ferroA, 8)
    C.tondo([0, 3.15, 2.52], [0, 3.102, 2.52], 0.033, M.rame, 10, 0.088)
    C.tondo([0, 3.11, 2.52], [0, 3.044, 2.52], 0.04, M.luce, 8, 0.026)
  })
  lanterna(C, M, 0.752, 2.13, 0.04)
}

export function porticoMidls(C, M) {
  C.entro(3, 0, 0, 0, () => portale(C, M))
  camino(C, M, 1.68, -2.63, 4.26, 5.303, { lato: 0.528, m: M.crema, fuma: false })
  // Lo sporto sopra lo sportello di servizio prende la luce sul taglio
  // del larice. Le staffe appoggiano fra gli infissi e non toccano i tavoli.
  C.smussa([-3.191, 2.913, 0.203], [0.264, 2.913, 0.203], 0.433, 0.087, M.vecchio, 0.009)
  C.smussa([-3.186, 2.846, 0.085], [0.247, 2.846, 0.085], 0.152, 0.106, M.rossiccio)
  C.in(1, () => {
    C.lista([-3.201, 2.96, 0.405], [0.272, 2.96, 0.405], 0.04, 0.042, M.rame)
    for (const x of [-3.089, -1.48, 0.181]) {
      C.smussa([x, 2.487, 0.048], [x, 2.857, 0.048], 0.113, 0.103, M.vecchio)
      C.smussa([x, 2.537, 0.056], [x, 2.898, 0.382], 0.087, 0.086, M.legno)
      ribattino(C, M, x, 2.916, 0.42)
    }
  })
}
