// La casa degli ospiti Zum Sepp affianca il ristorante. L'ala in legno
// e quella intonacata stanno sotto lo stesso tetto, con la gronda a valle.
import { corpo, faccia, fila, parapetto } from './edile.js'

function nome(C, M) {
  const colore = '#292a2b', metallo = M.T('metallo', 0x323236, { neve: 0 })
  C.scritta('ZUM SEPP', 2.45, -1.98, 7.24, 0.021, { colore, alto: 0.211 })
  C.scritta('bed & breakfast', 2.97, -1.98, 6.782, 0.021, { colore, alto: 0.123 })
  // Nastri metallici appena sollevati dall'intonaco.
  C.in(1, () => {
    for (const i of [0, 1]) {
      const bordo = t => [-1.98 + (t - 0.5) * (1.42 - 0.35 * i), 7.71 + i * 0.124 + 0.074 * Math.sin(2 * Math.PI * t), 0.016]
      for (let k = 0; k < 10; k++) C.lista(bordo(k / 10), bordo((k + 1) / 10), 0.037 - 0.008 * i, 0.025, metallo)
    }
  })
}

/** Le solette sono alla stessa quota. Sulla prima la fascia di lamelle
 * torna fino al muro, sulla seconda il parapetto lascia passare la luce. */
function ballatoi(C, M) {
  const alluminio = M.T('metallo', 0x535f68, { neve: 0.12 })
  for (const [a, b, tipo] of [[-4.22, 0.43, 'orizz'], [0.63, 4.22, 'doghe']]) {
    const scuro = tipo === 'orizz'
    C.smussa([a, 3, 0.7], [b, 3, 0.7], 1.4, 0.2, M.cemento, 0.024)
    C.asta([a, 3.082, 1.41], [b, 3.082, 1.41], 0.045, 0.055, M.zinco)
    parapetto(C, M, [[a, 0], [a, 1.35], [b, 1.35], [b, 0]], 3.10,
      { tipo, m: scuro ? alluminio : M.ferroA, legno: scuro ? alluminio : M.ferroA, alto: 1.08 })
    C.in(1, () => {
      for (let i = 0; i <= 3; i++) {
        const x = a + 0.05 + (b - a - 0.1) * i / 3
        C.scatola(0.096, 0.19, 0.032, M.ferroA, x, 3, 1.418)
        C.tondo([x, 2.96, 1.43], [x, 2.96, 1.441], 0.015, M.zinco, 6)
      }
    })
  }
}

export function* casaOspiti(C, M) {
  const bianco = [{ m: M.intonaco }], legno = [{ m: M.chiaroV, sp: 0.08 }]
  // Stessa impronta e stesse aperture a terra. La faccia sulla strada si
  // divide all'attacco del rivestimento verticale, sopra il ballatoio.
  C.impronta(12.4, -2.6, 8.6, 11)
  corpo(C, M, {
    x: 12.4, z: -2.6, w: 11, d: 8.6, giro: Math.PI / 2, quota: null, muto: 's',
    y: 0, h: 8.7, pend: 0.25, base: M.cemento, zoccolo: 0.1,
    fasce: { f: [{ a: 5.9, m: M.intonaco }, ...legno], d: bianco, r: bianco },
    ap: { f: [0, 3, 6].flatMap(q => fila(3, 3.2, { y: q + 0.9, w: 1.4, h: 1.3, telaio: M.telaioScuro })) },
    copri: { manto: M.scandoleArdesia, sporto: 1.3, sf: 0.92, sfr: 0.8, sp: 0.42, legno: M.chiaro, seme: 8, travetti: 0.6 },
  })
  yield
  C.entro(12.4, 0, 2.9, 0, () => {
    const fascia = (x, w, da, a, fasce, ap) => C.entro(x, 0, 0, 0, () => faccia(C, M,
      { w, y0: da, cima: [[-w / 2, a], [w / 2, a]], fasce, ap, par: 1 }))
    const vetro = (x, y, w, h, n = 1) => ({
      x, y, w, h, tipo: 'vetrata', croce: [n, 1], sala: [2, 0.095, 0.91, x > 0],
      telaio: M.telaioScuro, soglia: M.ferroA, p: 0.193, davanzale: y > 6,
    })
    C.quad(M.cemento, [-4.3, -2.8, 0.066], [4.3, -2.8, 0.066], [4.3, 0.1, 0.066], [-4.3, 0.1, 0.066])
    fascia(0, 8.6, 0, 5.9, bianco, [
      vetro(-1.8, 0.12, 2.6, 2.2, 3), vetro(1.8, 0.12, 2.6, 2.2, 3),
      ...[-3.13, -0.75, 1.56, 3.18].map(x => vetro(x, 3.12, 0.825, 2.2)),
    ])
    fascia(-1.87, 4.86, 5.9, 8.7, bianco, [
      vetro(-1.77, 7.014, 0.78, 0.96), vetro(1.34, 7.014, 0.43, 0.96), vetro(1.935, 7.014, 0.43, 0.96),
    ])
    fascia(2.43, 3.74, 5.9, 8.7, legno, [vetro(-1.05, 7.014, 0.64, 0.96), vetro(0.65, 7.014, 1.54, 0.96, 2)])
    C.asta([-4.29, 5.911, 0.059], [4.37, 5.911, 0.059], 0.138, 0.043, M.ferroA)
    for (const x of [0.56, 4.34]) C.asta([x, 5.91, 0.045], [x, 8.7, 0.045], 0.082, 0.099, M.vecchio, [0, 0, 1])
    for (const x of [-3.88, 0.49, 2.72, 4.02]) C.smussa([x, 8.50, -0.01], [x, 8.242, 1.21], 0.184, 0.25, M.chiaro, 0.012)
    nome(C, M)
  })
  yield
  C.entro(12.4, 0, 2.9, 0, () => ballatoi(C, M))
}

/** Nella veranda del ristorante il vetro si fermava sotto la falda,
 * lasciando un cuneo aperto di 80 cm. Il traverso torna contro i montanti. */
export function chiudiVeranda(C, M, y) {
  C.asta([-2.27, y + 2.506, 3.1], [2.27, y + 2.506, 3.1], 0.139, 0.112, M.bianco)
  C.asta([-2.27, y + 3.227, -3], [2.27, y + 3.227, -3], 0.12, 0.112, M.bianco)
  C.quad(M.lastra, [2.2, y + 2.5, 3.1], [2.2, y + 2.5, -3], [2.2, y + 3.3, -3], [2.2, y + 2.55, 3.1])
  C.quad(M.lastra, [2.2, y, -3], [-2.2, y, -3], [-2.2, y + 3.3, -3], [2.2, y + 3.3, -3])
  for (const x of [-2.2, -0.75, 0.75, 2.2]) C.asta([x, y, -3], [x, y + 3.3, -3], 0.092, 0.092, M.bianco)
  for (const z of [-1.4, 0.8]) C.asta([2.2, y + 2.6, z], [2.2, y + 3.3 - (z + 3) * 0.122, z], 0.1, 0.1, M.bianco)
  C.asta([2.2, y + 2.5, -3], [2.2, y + 2.5, 3.1], 0.097, 0.086, M.bianco)
  C.asta([2.2, y + 3.315, -3.09], [2.2, y + 2.547, 3.19], 0.153, 0.084, M.zinco)
  C.quad(M.perla, [-2.3, y + 3.3, -3], [2.3, y + 3.3, -3], [2.3, y + 2.55, 3.1], [-2.3, y + 2.55, 3.1])
}
