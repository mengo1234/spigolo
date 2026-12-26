// Il padiglione dell'Edelweisshütte mantiene il riferimento di edelweiss()
// in rifugi-veri. +z guarda la valle. Quote assolute nel sistema del rifugio.
import { cuscino } from './edile.js'

// Profilato ad U contro il muro, con la faccia nascosta aperta. Su un
// triangolo lungo 25 metri l'occlusione del cantiere genererebbe migliaia
// di suddivisioni. Le sezioni seguono il passo del rivestimento.
function lamiera(C, m, x, y, z, l, h, p) {
  const col = C.tinta(m), n = Math.ceil(l / 2.25)
  const a = y - h / 2, b = y + h / 2, r = z - p / 2, f = z + p / 2
  for (let k = 0; k < n; k++) {
    const s = x + l * (k / n - 0.5), d = x + l * ((k + 1) / n - 0.5)
    C.quad(m, [s, a, f], [d, a, f], [d, b, f], [s, b, f], null, col)
    C.quad(m, [s, b, f], [d, b, f], [d, b, r], [s, b, r], null, col)
    C.quad(m, [s, a, r], [d, a, r], [d, a, f], [s, a, f], null, col)
    if (!k) C.quad(m, [s, a, r], [s, a, f], [s, b, f], [s, b, r], null, col)
    if (k === n - 1) C.quad(m, [d, a, f], [d, a, r], [d, b, r], [d, b, f], null, col)
  }
}

// Un giunto di dilatazione fra le lastre di bordo e la lamiera ripiegata
// sullo spigolo della soletta. Le teste in acciaio si vedono solo da vicino.
function bordo(C, M, da, a, z, y, h, n) {
  const x = (da + a) / 2, l = a - da
  lamiera(C, M.lamiera, x, y - 0.033, z + 0.015, l, 0.121, 0.063)
  lamiera(C, M.ferroA, x, y - h + 0.018, z + 0.013, l, 0.055, 0.052)
  C.in(1, () => {
    lamiera(C, M.zinco, x, y + 0.029, z + 0.035, l, 0.025, 0.055)
    for (let k = 1; k < n; k++) {
      const u = da + k * l / n
      C.lista([u, y - h + 0.018, z + 0.002], [u, y - 0.074, z + 0.002], 0.024, 0.005, M.ferroA)
      for (const v of [u - 0.054, u + 0.054]) C.tondo([v, y - 0.043, z + 0.045], [v, y - 0.043, z + 0.056], 0.016, M.zinco, 6, 0.011, false)
    }
  })
}

export function bordoBelvedere(C, M) {
  bordo(C, M, -13.3, 13.3, 5.8, 4.54, 0.51, 13)
  bordo(C, M, 13.3, 21, 5.6, 4.53, 0.44, 4)
  C.entro(21, 0, 0, Math.PI / 2, () => bordo(C, M, -5.6, 4, 0, 4.53, 0.44, 5))
  // La soletta in aggetto rientra di 20 cm. Portiamo il parapetto fino al
  // bordo e continuiamo il profilo nel risvolto fra le due parti.
  C.scatola(7.7, 0.121, 0.206, M.lamiera, 17.15, 4.46, 5.688)
  // Lo sguincio del vetro resta profondo 35 cm. La veletta continua anche
  // all'angolo del portale, che prima restava aperto fra i due edifici.
  C.scatola(0.438, 4.73, 1.5, M.antracite, -12.715, 1.924, 3.325)
  lamiera(C, M.antracite, 0, 3.961, 4.382, 25.24, 0.156, 0.208)
  for (const x of [-12.205, -4.05, 4.05, 12.205])
    C.smussa([x, 0.245, 4.397], [x, 3.969, 4.397], 0.184, 0.203, M.lamiera, 0.012)
  C.in(1, () => {
    for (const x of [-8.1, 0, 8.1]) {
      lamiera(C, M.lamiera, x, 0.664, 4.153, 7.724, 0.067, 0.453)
      lamiera(C, M.zinco, x, 0.628, 4.355, 7.75, 0.055, 0.087)
      // Una barra schermata, senza luci dinamiche, nella gola sopra i vetri.
      C.scatola(6.6, 0.062, 0.11, M.ferroA, x, 4.008, 5.18)
      C.scatola(6.39, 0.011, 0.036, M.luce, x, 3.973, 5.18)
    }
    // Piastre e camicie ai capi dei puntoni originali. Ogni boccola segue
    // il proprio asse, anche dove i due tubi hanno inclinazioni diverse.
    for (const z of [-2, 4]) for (const x of [16, 20.4]) {
      const asse = t => [x - t * (x - 13.4), 4.1 - t * 7.1, z - t * 0.6]
      C.scatola(0.712, 0.083, 0.519, M.ferroA, x - 0.086, 4.057, z)
      C.tondo(asse(0.046), asse(0.007), 0.157, M.zinco, 10, 0.163, false)
      C.tondo(asse(0.051), asse(0.045), 0.146, M.ferroA, 10, 0.16, false)
    }
  })
}

// Ingresso della Stella. La soglia arretrata si raggiunge dalla neve
// a 0.095 con tre alzate da 15.8 cm, senza allargare il volume di collisione.
export function portaleBelvedere(C, M) {
  // La lamiera raccorda il tetto di neve, che si arresta 50 cm dietro la
  // facciata, e posa sulla vecchia trave di legno. Il bordo chiude i fianchi.
  C.scatola(7.5, 0.18, 7.99, M.antracite, 0, 4.43, -3.085)
  C.smussa([-3.78, 4.489, 0.888], [3.78, 4.489, 0.888], 0.162, 0.123, M.lamiera, 0.012)
  C.smussa([-3.69, 4.35, 0.833], [3.69, 4.35, 0.833], 0.052, 0.049, M.vecchio, 0.009)
  C.scatola(4.44, 0.48, 0.354, M.pietraScura, 0, 0.32, 0.168)
  for (let k = 0; k < 3; k++) {
    const y = 0.573 - k * 0.159, z = 0.172 + k * 0.359
    C.smussa([-2.241, y - 0.081, z], [2.241, y - 0.081, z], 0.368, 0.162, M.pietraGrigia, 0.012)
    if (k) C.scatola(4.39, 0.241, 0.34, M.cemento, 0, y - 0.264, z)
    C.in(1, () => C.scatola(4.266, 0.005, 0.034, M.ferroA, 0, y, z + 0.113))
  }
  for (const s of [-1, 1]) {
    const x = s * 2.6
    C.scatola(0.526, 0.067, 0.525, M.ferroA, x, 3.718, 0.249)
    C.scatola(0.568, 0.683, 0.546, M.pietraScura, x, 0.373, 0.241)
    C.smussa([x, 0.649, 0.514], [x, 3.697, 0.514], 0.312, 0.079, M.vecchio, 0.012)
    C.smussa([x, 2.968, 0.27], [x - s * 0.51, 3.774, 0.27], 0.178, 0.167, M.vecchio, 0.014)
    C.in(1, () => {
      // Sulla trave, due staffe a sella con teste esagonali. Nessun testo
      // o stemma aggiunto all'insegna di fantasia del gioco.
      const u = s * 3.011
      C.scatola(0.134, 0.641, 0.034, M.ferroA, u, 4.052, 0.462)
      for (const y of [3.847, 4.229]) C.tondo([u, y, 0.477], [u, y, 0.506], 0.037, M.zinco, 6, 0.033)
      // Sul lato interno di ciascun pilastro, applique con cappello e base.
      C.scatola(0.194, 0.399, 0.08, M.ferroA, x, 2.348, 0.586)
      C.scatola(0.136, 0.244, 0.115, M.luce, x, 2.341, 0.681)
      for (const y of [2.216, 2.466]) C.scatola(0.179, 0.037, 0.16, M.lamiera, x, y, 0.668)
      cuscino(C, M, 2.31, 0.183, 0.571, s * 2.452, 4.503, 0.609)
    })
  }
}
