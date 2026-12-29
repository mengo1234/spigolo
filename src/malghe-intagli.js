// Piccoli rilievi delle insegne. Le facce condividono la maglia della
// muratura e seguono il livello di dettaglio della ferramenta dei portici.

/** Un'unica tavola sagomata in basso, con la vena continua. Due correnti
 * dietro il bordo portano il peso ai montanti del balcone. */
export function tavolaWasser(C, M) {
  const legno = M.T('legno', 0x916748, { neve: 0, mosso: 0 })
  const col = C.tinta(legno)
  // Il bordo inferiore sale fra due piccole anse. Il risalto alle teste
  // lascia il vano delle viti fuori dalla zona delle lettere.
  const fianco = [[0.223, -0.317], [0.382, -0.293], [0.523, -0.248],
    [0.711, -0.247], [0.904, -0.285], [1.124, -0.315], [1.283, -0.304],
    [1.451, -0.256], [1.528, -0.191], [1.613, -0.168], [1.705, -0.128]]
  const bordo = [...fianco.map(([x, y]) => [-x, y]).reverse(), [0, -0.32], ...fianco]
  C.entro(0, 3.86, 1.49, 0, () => {
    const faccia = (...p) => C.quad(legno, ...p, null, col, { liscio: true })
    for (let i = 1; i < bordo.length; i++) {
      const [a, u] = bordo[i - 1], [b, v] = bordo[i]
      faccia([a, u, 0], [b, v, 0], [b, 0.273, 0], [a, 0.273, 0])
      faccia([a, u - 0.013, -0.013], [b, v - 0.013, -0.013], [b, v, 0], [a, u, 0])
      faccia([a, u - 0.013, -0.065], [b, v - 0.013, -0.065], [b, v - 0.013, -0.013], [a, u - 0.013, -0.013])
      faccia([a, u - 0.013, -0.065], [a, 0.287, -0.065], [b, 0.287, -0.065], [b, v - 0.013, -0.065])
    }
    C.smussa([-1.705, 0.284, -0.032], [1.705, 0.284, -0.032], 0.068, 0.033, legno, 0.008)
    for (const l of [-1, 1]) {
      const x = l * 1.705
      const lato = [[x, -0.141, 0], [x, -0.141, -0.065], [x, 0.29, -0.065], [x, 0.29, 0]]
      faccia(...(l < 0 ? lato.reverse() : lato))
      C.asta([-1.905, 0.104 * l, -0.108], [1.905, 0.104 * l, -0.108], 0.108, 0.062, M.vecchio)
      C.in(1, () => {
        for (const y of [-0.104, 0.104]) {
          C.tondo([1.59 * l, y, -0.01], [1.59 * l, y, 0.012], 0.029, M.ferroA, 10)
          C.tondo([1.59 * l, y, 0.012], [1.59 * l, y, 0.023], 0.018, M.zinco, 6)
        }
      })
    }
    C.scritta('Wasserfalleralm', 3.24, 0, 0.024, 0.011, { serif: true, stile: 'incisa', colore: '#fff2d6', alto: 0.144 })
  })
}

/** I due fiori ai lati del nome sulla tavola chiara della Kalcher-Alm. */
export function fioriKalcher(C, M, w, x, y, z) {
  const foglia = M.T('tinta', 0x3c5450, { neve: 0 }), luce = M.T('tinta', 0x738780, { neve: 0 })
  C.in(1, () => {
    const r = 0.04 * w
    for (const l of [-1, 1]) {
      const u = x + w * 0.396 * l
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4 + l * 0.116, s = Math.sin(a), c = Math.cos(a)
        const p = (t, h, d) => [u + (t * c + h * s) * r, y + (h * c - t * s) * r, z + d]
        // Le due falde del petalo prendono la luce con inclinazioni diverse.
        const radice = p(0, 0.07, 0.009), punta = p(0, 1, 0.007)
        C.quad(luce, radice, p(0.35, 0.54, 0.003), p(0.21, 0.92, 0.004), punta)
        C.quad(foglia, radice, punta, p(-0.2, 0.91, 0.004), p(-0.32, 0.57, 0.002))
      }
      C.tondo([u, y, z], [u, y, z + 0.016], r * 0.214, M.ottone, 8, r * 0.159)
    }
  })
}

/** Sulla testata est di Waldhütte l'abete è alto circa una volta e
 * mezza la finestra. La punta si piega verso l'oculo. Il piede del
 * tronco rimane a fianco delle lettere, le fronde iniziano più in alto. */
export function abeteWald(C, M, z) {
  const tronco = M.T('tinta', 0x9b785e, { mosso: 0.02, neve: 0 })
  const ago = M.T('tinta', 0xbbbeb0, { mosso: 0.02, neve: 0 })
  const costa = M.T('tinta', 0x949988, { mosso: 0.02, neve: 0 })
  C.in(1, () => {
    C.lista([1.303, 2.64, z + 0.013], [1.279, 3.42, z + 0.013], 0.105, 0.022, tronco)
    for (const l of [-1, 1]) {
      C.lista([1.304 + l * 0.091, 2.632, z + 0.014], [1.295 + l * 0.024, 2.783, z + 0.014], 0.049, 0.016, tronco)
    }
    // I sei palchi si sovrappongono come scandole. Il dorso del ramo
    // e i tre rametti intagliati restano a vista in ogni fronda.
    for (let i = 0; i < 6; i++) for (const l of [-1, 1]) {
      const x = 1.174 + i * (0.042 - 0.0038 * i), y = 4.42 - i * 0.166
      const dx = l * (0.094 + i * 0.078), d = z + 0.064 - i * 0.007
      const piatto = (u, a, b = 0) => [x + dx * u + (i ? 0 : a * 0.29), y - a, d + b]
      const punti = [0, 0.24, 0.37, 0.6, 0.72, 0.94, 1]
      const quad = (m, ...p) => C.quad(m, ...(l < 0 ? p.reverse() : p))
      let sopra, sotto
      for (const [k, t] of punti.entries()) {
        const a = piatto(t, 0.26 * t + (k === 6 ? 0.055 : 0))
        const b = piatto(t, 0.27 + t * 0.094 + (k % 2 ? 0.056 : 0))
        if (k) {
          quad(ago, sotto, b, a, sopra)
          quad(costa, sotto, [sotto[0], sotto[1], z], [b[0], b[1], z], b)
          quad(ago, sopra, a, [a[0], a[1], z], [sopra[0], sopra[1], z])
        }
        sopra = a
        sotto = b
      }
      quad(costa, sotto, [sotto[0], sotto[1], z], [sopra[0], sopra[1], z], sopra)
      C.lista(piatto(0, 0.018, 0.001), piatto(0.95, 0.287, 0.001), 0.021, 0.012, costa)
      for (const t of [0.24, 0.6, 0.94]) {
        C.lista(piatto(t - 0.06, 0.04 + 0.25 * t, 0.002), piatto(t, 0.309 + t * 0.094, 0.002), 0.016, 0.011, costa)
      }
    }
  })
}

/** Genziana in ferro tra le finestre. Foglie e petali piegati, in tinta
 * con le lettere della facciata, senza sovrapporsi ai davanzali. */
export function genziana(C, M, x, y, sc = 1) { // sc: quanto è grande, 1 = alta 1,24 m
  const ferro = M.T('metallo', 0x262222, { mosso: 0.025, neve: 0 })
  C.in(1, () => C.entro(x, y, 0, 0, () => {
    const filo = (punti, l = 1, z = 0.019) => {
      for (let k = 1; k < punti.length; k++) {
        const [u, v] = punti[k - 1], [s, t] = punti[k]
        C.lista([l * u * sc, v * sc, z], [l * s * sc, t * sc, z], 0.023 * (0.4 + 0.6 * sc), 0.018, ferro)
      }
    }
    filo([[0, -0.626], [0, -0.24], [0, 0.243]])
    for (const l of [-1, 1]) {
      filo([[0, -0.5], [0.196, -0.392], [0.224, -0.233], [0, -0.323]], l)
      filo([[0.068, -0.285], [0.247, 0.135], [0.285, 0.465], [0, 0.243]], l)
      filo([[0, 0.61], [0.247, 0.135], [0, 0.08]], l, 0.023)
      filo([[0, -0.32], [0.118, 0.103]], l, 0.022)
    }
    for (const v of [-0.558, 0.218]) C.tondo([0, v * sc, 0], [0, v * sc, 0.035], 0.018 * sc, ferro, 7)
  }))
}
