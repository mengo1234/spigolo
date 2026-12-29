// Costruzione sul Banco del parco, nelle quote verticali della neve usate da profiloBox.
// Le sezioni della parte sciabile restano verticali anche quando la pendenza cambia.
const PI = Math.PI
const R = 0.165

/** Vernice e metallo consumato dividono i vertici di bordo, senza un secondo tubo sovrapposto. */
export function guidaTonda(B, lunghezza, alto, colore, lustro) {
  const fine = B.grado === 2, n = fine ? 16 : B.grado ? 8 : 3
  const estremi = B.grado ? 3 : 2
  const tratti = n + 2 * estremi, mezzo = lunghezza / 2
  const anelli = []
  for (let i = -estremi; i <= n + estremi; i++) {
    // Le teste si ripiegano nella neve con un arco di 26 cm.
    const j = Math.min(n, Math.max(0, i)), t = 1.36 * (i - j) / estremi
    const z = lunghezza * j / n - mezzo
    const bordo = fine ? 0.625 + 0.042 * Math.sin(z * 7) + 0.022 * Math.sin(z * 13) : 0.625
    anelli.push({ z, seno: Math.sin(t), coseno: Math.cos(t), bordo, suolo: t ? null : B.suolo(0, z) })
  }
  function settore(sopra) {
    return (p, q) => {
      const { z, seno, coseno, bordo, suolo } = anelli[Math.round(q * tratti)]
      const a = sopra ? (2 * p - 1) * bordo : bordo + (2 * PI - 2 * bordo) * p
      const r = 0.26 + R * Math.cos(a), s = z + r * seno
      return [R * Math.sin(a), (suolo ?? B.suolo(0, s)) + alto - R - 0.26 + r * coseno, s]
    }
  }
  B.con(colore, 'vernice', 0.1).griglia(B.tondo(20), tratti, settore(false),
    { rovescia: true, metri: [0.83, lunghezza] })
  B.con('#ffffff', 'alluminio').griglia(fine ? 8 : 4, tratti, settore(true),
    { rovescia: true, zona: lustro, metri: [0.2, lunghezza] })
}

/** Cinque culle in lamiera ripiegata. La staffa arriva soltanto alle spalle del tubo. */
export function culle(B, lunghezza, alto, colore) {
  if (!B.grado) return
  const fine = B.grado === 2, n = fine ? 16 : 10
  const fasce = [[-0.042, -0.003], [-0.037, 0.011], [0.037, 0.011], [0.042, -0.003]]
  for (let z = 0.5 - lunghezza / 2; z < lunghezza / 2; z += 1.25) {
    const y = B.suolo(0, z), quote = fasce.map(([dz]) => B.suolo(0, z + dz))
    B.con(colore, 'vernice', 0.3).scatola([0.09, 0.30, 0.09], [0, y + 0.02, z], null, 0) // la gamba è interrata
    B.scatola([0.34, 0.012, 0.16], [0, y + 0.06, z], null, 0.003)
    B.con('#8f979c', 'zinco', 0.15).griglia(n, 3, (p, q) => {
      const j = Math.round(q * 3), [dz, dr] = fasce[j], i = Math.round(p * n)
      const a = i === 0 ? 1.02 : i === n ? 2 * PI - 1.02 : 1.08 + (2 * PI - 2.16) * (i - 1) / (n - 2)
      const r = R + (i === 0 || i === n ? -0.003 : dr)
      return [r * Math.sin(a), quote[j] + alto - R + r * Math.cos(a), z + dz]
    }, { rovescia: true, metri: [0.72, 0.084] })
    if (!fine) continue
    for (const lato of [-1, 1]) {
      const centro = [lato * (R + 0.009), y + alto - R, z], giro = [0, 0, -lato * PI / 2]
      B.con('#404951', 'gomma').tornio([[0.021, -0.003], [0.021, 0.003], [0.014, 0.005]], 6, centro, giro)
      B.con('#bcc3c8', 'zinco').tornio([[0.015, 0.002], [0.015, 0.01], [0.012, 0.012], [0, 0.012]], 6, centro, giro)
    }
  }
}

// Ordine antiorario guardando il piano dall'alto. Ogni settore di lastra si
// ferma al foro, così la testa può rientrare senza sparire sotto la stampa.
const ottagono = Array.from({ length: 8 }, (_, i) => [Math.cos(i * PI / 4), -Math.sin(i * PI / 4)])
function vite(B, x, y, z, dx, dz) {
  function corona(r, fondo, inclinazione, esterno) {
    const anello = []
    for (const [u, v] of ottagono) {
      anello.push(B.v(x + r * u, y + r * (dx * u + dz * v) - fondo, z + r * v,
        -dx - inclinazione * u, 1, -dz - inclinazione * v, x + r * u, z + r * v))
    }
    if (esterno) for (let k = 0; k < 8; k++) {
      const j = (k + 1) % 8
      B.quad(esterno[k], esterno[j], anello[j], anello[k])
    }
    return anello
  }
  // Svasatura, sede, testa di zinco, impronta scura della chiave.
  B.con('#858f95', 'zinco')
  const bordo = corona(0.014, 0, 0.1)
  const fondo = corona(0.011, 0.002, 0.65, bordo)
  B.con('#c6ced1', 'zinco')
  const testa = corona(0.009, 0.0007, -0.5, fondo)
  corona(0.0038, 0.0007, 0, testa)
  B.con('#363e43', 'zinco')
  const foro = corona(0.0038, 0.0007, 1)
  const centro = B.v(x, y - 0.004, z, -dx, 1, -dz)
  for (let i = 0; i < 8; i++) B.tri(foro[i], foro[(i + 1) % 8], centro)
}

function lastra(B, largo, alto, a, b, stampa) {
  const x = [-largo, -0.48, -0.24, 0, 0.24, 0.48, largo]
  const z = [a, a + 0.08, a + (b - a) / 4, (a + b) / 2, b - (b - a) / 4, b - 0.08, b]
  const quote = z.map(s => x.map(t => B.suolo(t, s) + alto))
  B.con('#ffffff', 'pvc', 0.1)
  const vertice = (t, y, s, dx, dz) => B.v(t, y, s, -dx, 1, -dz, t + largo, s - a,
    0.5 - t / (2 * largo), (s - a) / (b - a), stampa)
  const nodi = quote.map((riga, j) => riga.map((y, i) => {
    const l = Math.max(i - 1, 0), r = Math.min(i + 1, 6), p = Math.max(j - 1, 0), q = Math.min(j + 1, 6)
    const dx = (riga[r] - riga[l]) / (x[r] - x[l]), dz = (quote[q][i] - quote[p][i]) / (z[q] - z[p])
    if (i % 2 && j % 2) return { dx, dz }
    return vertice(x[i], y, z[j], dx, dz)
  }))
  for (const j of [1, 3, 5]) for (const i of [1, 3, 5]) {
    const { dx, dz } = nodi[j][i], y = quote[j][i]
    B.con('#ffffff', 'pvc', 0.1)
    const esterno = [], interno = []
    for (const [u, v] of ottagono) {
      const t = x[i] + 0.014 * u, s = z[j] + 0.014 * v
      interno.push(vertice(t, y + 0.014 * (dx * u + dz * v), s, dx, dz))
      esterno.push(nodi[j + Math.round(v)][i + Math.round(u)])
    }
    for (let k = 0; k < 8; k++) {
      const h = (k + 1) % 8
      B.quad(esterno[k], esterno[h], interno[h], interno[k])
    }
    vite(B, x[i], y, z[j], dx, dz)
  }

  B.con('#d3d5d3', 'pvc', 0.08)
  // Labbro vivo di 2 mm, poi lo spessore di 24 mm sui quattro bordi.
  for (const lato of [-1, 1]) {
    const h = lato > 0 ? 6 : 0
    B.griglia(6, 2, (p, q) => {
      const i = Math.round(p * 6)
      return [x[i], quote[h][i] - (q === 1 ? 0.024 : q * 0.005), z[h] + lato * (q ? 0.002 : 0)]
    }, { rovescia: lato > 0, metri: [2 * largo, 0.024] })
    B.griglia(6, 2, (p, q) => {
      const j = Math.round(p * 6)
      return [x[h] + lato * (q ? 0.002 : 0), quote[j][h] - (q === 1 ? 0.024 : q * 0.005), z[j]]
    }, { rovescia: lato < 0, metri: [b - a, 0.024] })
  }
}

export function pianoBox(B, lungo, mezzo, alto, stampa) {
  const l = lungo / 3, fine = B.grado === 2, largo = mezzo - 0.046
  for (let k = 0; k < 3; k++) {
    const a = k * l - lungo / 2, b = a + l
    if (fine) lastra(B, largo, alto, a + 0.004, b - 0.004, stampa)
    else B.con('#ffffff', 'pvc', 0.1).griglia(4, B.grado ? 6 : 2, (p, q) => {
      const x = (2 * p - 1) * (mezzo - 0.026), s = a + l * q
      return [x, B.suolo(x, s) + alto, s]
    }, { rovescia: true, zona: stampa, stampa: (p, q) => [1 - p, q], metri: [2 * largo, l] })
    if (fine && k) {
      B.con('#343d45', 'gomma').griglia(6, 1, (p, q) => {
        const x = (2 * p - 1) * (mezzo - 0.024), s = a + (q - 0.5) * 0.04
        return [x, B.suolo(x, s) + alto - 0.017, s]
      }, { rovescia: true, metri: [2 * largo, 0.04] })
    }
  }
}

/** Acciaio arrotondato a filo delle lastre. Gli estremi scendono nella neve. */
export function bordoBox(B, lungo, mezzo, alto, lato) {
  const fine = B.grado === 2, n = fine ? 16 : B.grado ? 8 : 3
  const r = 0.026, asse = lato * (mezzo - r)
  // Due quote a sezione bastano per i 52 mm del filetto, senza ricampionare
  // il terreno per ogni vertice.
  const sezioni = []
  for (let j = -1; j <= n + 1; j++) {
    const s = j < 0 ? -lungo / 2 - 0.10 : j > n ? lungo / 2 + 0.10 : lungo * (j / n - 0.5)
    const sx = B.suolo(asse - r, s), dx = B.suolo(asse + r, s)
    sezioni.push({ s, y: (sx + dx) / 2 + alto - r - (j < 0 || j > n ? 0.13 : 0), salto: (dx - sx) / 2 })
  }
  B.con('#c6ccd1', 'alluminio', 0.05).griglia(fine ? 12 : B.grado ? 6 : 4, n + 2, (p, q) => {
    const { s, y, salto } = sezioni[Math.round(q * (n + 2))]
    const a = 2 * PI * p, seno = Math.sin(a)
    return [asse + r * seno, y + seno * salto + r * Math.cos(a), s]
  }, { rovescia: true, giro: true, metri: [2 * PI * r, lungo] })
  if (!fine) return
  // Correntino sotto il tubo, con un labbro nero rientrante sopra i pannelli.
  B.con('#414f5d', 'vernice').griglia(n, 2, (p, q) => {
    const { s, y, salto } = sezioni[1 + Math.round(p * n)]
    const x = lato * (mezzo - (q ? 0.016 : 0.042))
    return [x, y + r + (x - asse) * salto / r - (q === 1 ? 0.032 : 0.062), s]
  }, { rovescia: lato > 0, metri: [lungo, 0.056] })
}

/** Montanti arretrati sotto il binario. Anche le viti alle due estremità
 * seguono la quota del montante e non quella del bordo della rampa. */
export function montanti(B, lungo, mezzo, alto, lato) {
  if (!B.grado) return
  const x = lato * (mezzo - 0.024)
  for (let i = 0; i <= 4; i++) {
    const z = lungo * (i / 4 - 0.5) + (i === 0 ? 0.03 : i === 4 ? -0.03 : 0)
    const y = B.suolo(x, z)
    B.con('#8f979c', 'zinco', 0.3).scatola([0.03, alto - 0.012, 0.05], [x, y + 0.108, z], null, 0.005)
    if (B.grado > 1) for (const h of [0.08, 0.22]) {
      B.bullone(x + lato * 0.014, y + h, z, 0.009, [0, lato * PI / 2, 0])
    }
  }
}
