// Stazione a monte, vista 159 del giro a 360° di Racines-Giovo. Il banco, le finestre
// inferiori e le attrezzature sono quelli del casotto comune. Solo qui il fianco bianco
// arriva fino al profilo blu della stazione. Misure stimate, impronta di gioco invariata.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function garittaRinneralm(C, { x, z, s, w, d, h }) {
  const X = w / 2, Z = d / 2, tetto = h + 1.94, basso = h + .14, alto = tetto - .19
  const pannelli = [], ossatura = [], vetri = [], bianchi = [], guarnizioni = [], lattoneria = [], bordo = []
  const pezzo = (W, H, D, u, y, v, ...angoli) => [new THREE.BoxGeometry(W, H, D), x + u, s + y, z + v, ...angoli]
  const tubo = (r, H, y) => [new THREE.CylinderGeometry(r, r, H, 8), x + X + .085, s + y, z + Z - .12]

  // Il solaio rimane visibile attraverso i vetri. Sul fianco cieco i giunti
  // delle cassette lasciano intravedere il risvolto più scuro della parete.
  ossatura.push(pezzo(w, basso - h, d, 0, (h + basso) / 2, 0),
    pezzo(.10, tetto - h, d, X - .05, (h + tetto) / 2, 0),
    pezzo(w, tetto - alto, d, 0, (alto + tetto) / 2, 0))
  const tagli = [.13, 1.03, 2.64, 4.24, tetto]
  const cassetta = (H, D) => new RoundedBoxGeometry(.05, H, D, 1, .012), viti = []
  for (let j = 1; j < tagli.length; j++) {
    const a = tagli[j - 1], b = tagli[j]
    // Ogni cassetta è un pezzo piegato a sé, staccato dalle altre di tre centimetri: nel giunto entra l'ombra vera.
    for (const l of [-1, 1]) {
      pannelli.push([cassetta(b - a - .03, Z - .03), x + X + .018, s + (a + b) / 2, z + l * Z / 2])
      for (const q of [-1, 1]) for (const v of [.06, Z - .06]) viti.push([new THREE.CircleGeometry(.013, 6), x + X + .0445, s + (a + b) / 2 + q * ((b - a) / 2 - .06), z + l * v, 0, Math.PI / 2])
    }
    if (j > 1) guarnizioni.push(pezzo(.012, .023, d, X + .005, a, 0))
  }
  guarnizioni.push(pezzo(.013, tetto - .13, .021, X + .006, (tetto + .13) / 2, 0))
  for (const l of [-1, 1]) {
    bianchi.push(pezzo(.069, tetto - .12, .067, X - .009, (tetto + .12) / 2, l * (Z - .016)))
    lattoneria.push(pezzo(.1, .033, .1, X + .07, h + (l < 0 ? .25 : 1.53), Z - .12))
  }
  lattoneria.push(tubo(.035, tetto - h, (h + tetto) / 2), tubo(.043, .086, h + .014))

  // Vetrata sul lato linea e sulle due testate, con gli stessi assi dei
  // montanti inferiori. I telai hanno una battuta in ombra e un gocciolatoio.
  const fascia = (l, a, b, sotto) => {
    const lato = l === 0, n = lato ? 3 : 2, L = lato ? d : w, A = lato ? X : Z
    const passo = (L - (lato ? .09 : .08)) / n, altezza = b - a, Y = (a + b) / 2
    const fila = (W, H, D, u, y, f) => lato
      ? pezzo(D, H, W, -A - f, y, u)
      : pezzo(W, H, D, u, y, l * (A + f))
    if (!sotto) {
      // Un solo strato di vetro per vano. Il cielo si vede in trasparenza
      // senza aggiungere una seconda superficie coincidente.
      const lastra = new THREE.PlaneGeometry(passo - .07, altezza - .034)
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * passo
        vetri.push([lastra, x + (lato ? -X + .046 : u), s + Y, z + (lato ? u : l * (Z - .046)), 0,
          lato ? -Math.PI / 2 : l < 0 ? Math.PI : 0])
      }
    }
    for (let k = 0; k <= n; k++) {
      const u = (k - n / 2) * passo
      // I due angoli anteriori sono condivisi.
      if (!sotto && (lato || k > 0)) ossatura.push(fila(.09, altezza, .093, u, Y, -.044))
      guarnizioni.push(fila(.116, altezza, .018, u, Y, -.016))
      bordo.push(fila(.061, altezza, .027, u, Y, .005))
    }
    for (const q of [-1, 1]) {
      const y = Y + q * (altezza / 2 - .022)
      ossatura.push(fila(L - .09, .044, .091, 0, y, -.022))
      guarnizioni.push(fila(L - .09, .025, .02, 0, y - .027 * q, -.01))
    }
    lattoneria.push(fila(L + .014, .031, .118, 0, a - .014, .031), fila(L + .014, .041, .018, 0, a - .043, .082))
  }
  for (const l of [-1, 0, 1]) {
    fascia(l, basso, alto, false)
    if (l !== 1) fascia(l, 1.12, h - .34, true) // il retro conserva la porta di servizio
  }

  // Bordo cieco ripiegato, neve contenuta dal risalto e scarico sul pluviale esistente.
  bianchi.push(pezzo(w + .17, .18, d + .17, 0, tetto + .09, 0))
  lattoneria.push(pezzo(w + .19, .035, d + .19, 0, tetto + .184, 0))
  for (const l of [-1, 1]) {
    bianchi.push(pezzo(.043, .105, d + .15, l * (X + .053), tetto + .25, 0),
      pezzo(w + .063, .105, .043, 0, tetto + .25, l * (Z + .053)))
  }
  C.add([[new RoundedBoxGeometry(w + .04, .225, d + .04, 1, .098), x, s + tetto + .284, z]], C.neve)
  C.add(ossatura, C.antracite)
  C.add(pannelli, C.bianco, false)
  C.add(bianchi, C.bianco)
  C.add(vetri, C.limpido, false)
  C.minuto(guarnizioni, C.scuro)
  C.minuto(bordo, C.grigio)
  C.minuto(viti, C.chiaro)
  C.minuto(lattoneria, C.chiaro)
  return tetto
}
