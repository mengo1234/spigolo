// Le aperture delle stazioni. Tutti i pezzi confluiscono nei materiali e nei LOD del cantiere.
import * as THREE from 'three'
import { griglia } from './veicoli.js'

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const vetro = { k: 'cupola', c: 0x7895ac }
const guarnizione = { k: 'opacoD', c: 0x151c24 }
const pi = Math.PI

/** Jaufen Lift. I tre moduli conservano l'asse del finestrone originario a z = −4,60 m.
 * Si interrompono sia i corsi di larice sia il tavolato scuro che si vede fra una doga e l'altra. */
export function fiancoCalice(C, x, z0, z1, H, doghe, giunti, caso) {
  const lato = Math.sign(x), a = -6.7, b = -2.5, n = Math.round((H + 0.3) / 0.21), passo = (H + 0.3) / n
  const quota = k => -0.3 + k * passo, sotto = quota(9), sopra = quota(16), centro = (a + b) / 2
  const Z = (z0 + z1) / 2, L = z1 - z0, Y = (sotto + sopra) / 2, h = sopra - sotto
  const legno = [], ferro = [], scuro = [], scossaline = [], viti = []
  // Divisioni lungo le tavole sfalsate fra i corsi, col fondo visibile negli accostamenti.
  const fascia = (u, v, da, fino) => {
    giunti.push([box(0.08, quota(fino) - quota(da), v - u), x, (quota(fino) + quota(da)) / 2, (u + v) / 2])
    for (let k = da; k < fino; k++) {
      const parti = Math.ceil((v - u) / 5)
      const taglio = j => u + j * (v - u) / parti + (j && j < parti ? 1.16 * (caso(k + j * 13 + x) - 0.5) : 0)
      for (let j = 0; j < parti; j++) {
        const d = taglio(j), e = taglio(j + 1), i = Math.floor(caso(k * 3.7 + x + v + j) * 3)
        doghe[i].push([box(0.13, passo - 0.015, e - d - 0.009), x, quota(k + 0.5), (e + d) / 2])
      }
    }
  }
  fascia(z0, z1, 0, 9); fascia(z0, a, 9, 16); fascia(b, z1, 9, 16); fascia(z0, z1, 16, n)
  for (const z of [a, b]) legno.push([box(0.224, h + 0.28, 0.143), x, Y, z])
  for (const y of [sotto, sopra]) legno.push([box(0.218, 0.131, b - a - 0.143), x, y, centro])
  const lastra = new THREE.PlaneGeometry(1.34, h - 0.15)
  for (let i = 0; i < 3; i++) {
    const z = a + 0.7 + 1.4 * i
    C.add([[lastra, x - lato * 0.024, Y, z, 0, lato * pi / 2]], vetro, false)
    for (const s of [-1, 1]) scuro.push([box(0.041, h - 0.14, 0.027), x, Y, z + s * 0.659])
  }
  for (const s of [-1, 1]) {
    const z = centro + s * 0.7, y = Y + s * (h / 2 - 0.084)
    ferro.push([box(0.131, h - 0.112, 0.075), x, Y, z], [box(0.135, 0.052, b - a - 0.12), x, y, centro])
    scuro.push([box(0.036, 0.021, b - a - 0.13), x, y - s * 0.033, centro])
    // Coprifili verticali sui due risvolti ad angolo della facciata.
    const testa = s < 0 ? z0 : z1
    legno.push([box(0.072, H - 0.19, 0.185), x + lato * 0.089, H / 2 + 0.12, testa - s * 0.03])
    scossaline.push([box(0.166, H - 0.22, 0.029), x + lato * 0.026, H / 2 + 0.12, testa + s * 0.081])
  }
  for (const z of [a, b]) for (const y of [sotto, Y, sopra]) {
    viti.push([new THREE.CylinderGeometry(0.013, 0.015, 0.01, 6), x + lato * 0.115, y, z, 0, 0, pi / 2])
  }
  // Davanzale inclinato verso l'esterno e bordo ripiegato per far gocciolare la fusione.
  for (const y of [sotto + 0.049, sopra + 0.105]) {
    scossaline.push([box(0.206, 0.025, 4.55), x + lato * 0.083, y, centro, 0, 0, -lato * 0.115],
      [box(0.022, 0.048, 4.55), x + lato * 0.177, y - 0.029, centro])
  }
  scossaline.push([box(0.2, 0.037, L), x + lato * 0.145, 0.276, Z, 0, 0, -lato * 0.12],
    [box(0.023, 0.045, L), x + lato * 0.239, 0.248, Z])
  // Il bordo di gronda segue la stessa falda del tetto.
  ferro.push([box(0.055, 0.118, L + 1.9), x + lato * 0.847, H + 0.109, Z, 0.06])
  for (let j = 0; j < 11; j++) {
    const z = z0 + 0.28 + j * (L - 0.56) / 10
    legno.push([box(0.76, 0.14, 0.102), x + lato * 0.436, H + 0.008 - (z - Z) * 0.06, z, 0.06])
  }
  C.add(legno, C.larice2); C.add(ferro, C.scuro); C.add(scossaline, C.grigio)
  C.minuto(scuro, guarnizione); C.minuto(viti, C.pannello2)
}

// Sotto la copertura si vedono la reticolare, i binari sospesi di ricovero e le lampade.
// Le travi corrono da pilastro a pilastro. Le parti minute vengono escluse da lontano.
function carpenteria(C, { w, h, d, x, z }, y0, y1) {
  const travi = [], binari = [], staffe = [], lampade = []
  const n = Math.round(d / 5), L = d - 0.62, W = w - 0.56, alto = y1 - 0.17, basso = y0 + 0.27
  const vie = w > 14 ? [-0.34, -0.115, 0.115, 0.34] : [-0.245, 0.245]
  for (let k = 0; k <= n; k++) {
    const v = z - L / 2 + L * k / n
    travi.push([box(W, 0.206, 0.129), x, alto, v])
    for (const l of [-1, 1]) {
      const u = x + l * (W / 2 - 0.08)
      travi.push([box(0.165, h - 0.25, 0.174), u, h / 2 + 0.13, v])
      const braccio = Math.min(1.35, (alto - y0) * 0.86)
      travi.push([box(braccio * Math.SQRT2, 0.093, 0.084), u - l * braccio / 2, alto - braccio / 2, v, 0, 0, -l * pi / 4])
    }
    for (const q of vie) {
      const u = x + q * w
      travi.push([box(0.066, alto - basso, 0.075), u, (alto + basso) / 2, v])
      staffe.push([box(0.245, 0.065, 0.23), u, basso + 0.134, v], [box(0.28, 0.052, 0.2), u, alto - 0.119, v])
    }
    if (k % 2) lampade.push([box(2.4, 0.062, 0.24), x, alto - 0.127, v])
  }
  for (const q of vie) {
    const u = x + q * w
    binari.push([box(0.18, 0.16, L + 0.16), u, basso, z])
    for (const s of [-1, 1]) staffe.push([box(0.225, 0.028, L + 0.16), u, basso + s * 0.089, z])
  }
  // Alle estremità una battuta in acciaio e un tampone di gomma fermano i carrelli.
  // Un paranco di servizio rimane parcheggiato sulla seconda via, libero dai portoni.
  const gomma = [], protezioni = []
  for (const q of vie) for (const s of [-1, 1]) {
    const u = x + w * q, v = z + s * (L / 2 - .16)
    protezioni.push([box(.286,.39,.066),u,basso-.055,v])
    gomma.push([box(.23,.105,.078),u,basso-.17,v-s*.068])
  }
  const u = x + w * vie[1], v = z + L / 2 - 1.65
  for (const l of [-1,1]) {
    protezioni.push([box(.035,.36,.46),u+l*.154,basso-.09,v])
    for (const s of [-1,1]) {
      // La ruota poggia sull'ala inferiore della trave. Il mozzo entra nella piastra.
      gomma.push([new THREE.CylinderGeometry(.062,.062,.038,8),u+l*.113,basso-.013,v+s*.14,0,0,pi/2])
      staffe.push([new THREE.CylinderGeometry(.021,.021,.068,6),u+l*.15,basso-.013,v+s*.14,0,0,pi/2])
    }
  }
  staffe.push([box(.42,.19,.3),u,basso-.236,v])
  gomma.push([new THREE.CylinderGeometry(.085,.085,.23,10),u+.313,basso-.236,v,0,0,pi/2])
  for (const l of [-1,1]) gomma.push([box(.013,.43,.013),u+l*.056,basso-.54,v])
  protezioni.push([box(.165,.13,.07),u,basso-.765,v])
  const gancio = new THREE.TorusGeometry(.074,.016,5,12,pi*1.52).rotateZ(pi/2)
  staffe.push([gancio,u,basso-.884,v])
  C.minuto(protezioni, C.arancio)
  C.minuto(gomma, C.nero)
  C.add(travi, C.pannello2, false); C.add(binari, C.scuro, false)
  C.minuto(staffe, C.grigio); C.minuto(lampade, C.luce)
}

/** Enzian nei panorami ufficiali 93 e 106. Sul lato della Waldhütte un portone alto
 * interrompe il nastro a tre ordini. A Rinneralm resta la finestra singola più bassa. */
export function rivestiRimessa(C, D, y0, y1, scatola) {
  const { w, d, h, x, z, vetrataAlta } = D, X = w / 2, Z = d / 2
  const telai = [], greca = [], pannelli = [], giunti = [], scuri = [], profili = [], stecche = [], guide = [], lastre = []
  const porta = (l, centro, larghezza, altezza, alta = false) => {
    const u = x + l * X, v = z + centro, r = larghezza / 2
    const metallo = alta ? C.chiaro : C.antracite
    C.add([[box(0.09, altezza, larghezza), u + l * 0.032, altezza / 2, v]], metallo, false)
    for (const s of [-1, 1]) {
      guide.push([box(0.253, altezza + 0.11, 0.119), u + l * 0.045, altezza / 2, v + s * r])
      profili.push([box(0.034, altezza, 0.051), u + l * 0.181, altezza / 2, v + s * r])
    }
    guide.push([box(0.315, 0.227, larghezza + 0.136), u + l * 0.036, altezza + 0.094, v])
    profili.push([box(0.34, 0.036, larghezza + 0.205), u + l * 0.044, altezza + 0.218, v])
    for (let y = 0.21; y < altezza - 0.04; y += alta ? 0.095 : 0.275) {
      stecche.push([box(0.026, alta ? 0.017 : 0.023, larghezza - 0.12), u + l * 0.08, y, v])
    }
    scuri.push([box(0.078, 0.076, larghezza - 0.1), u + l * 0.068, 0.048, v])
  }
  // Il pannello basso termina al davanzale. Dietro ai vetri rimane aria fino al lato opposto.
  for (const l of [-1, 1]) for (const fianco of [true, false]) {
    const lato = fianco ? Z : X, m = lato - (fianco ? 0.11 : 0), giro = fianco ? l * pi / 2 : l > 0 ? 0 : pi
    const punto = (u, y, t) => [x + (fianco ? l * (X + t) : u), y, z + (fianco ? u : l * (Z + t)), 0, giro]
    const pezzo = (u, y, t, L, H, sp) => [box(L, H, sp), ...punto(u, y, t)]
    const casella = (a, b) => {
      const L = b - a, u = (a + b) / 2, H = y1 - y0, Y = (y1 + y0) / 2
      pannelli.push(pezzo(u, (0.3 + y0) / 2, -0.055, L, y0 - 0.3, 0.11))
      lastre.push([new THREE.PlaneGeometry(L, H), ...punto(u, Y, -0.055)])
      for (const y of [y0, y1]) {
        telai.push(pezzo(u, y, -0.028, L, 0.085, 0.157))
        profili.push(pezzo(u, y, 0.061, L, 0.034, 0.029))
      }
      if (vetrataAlta) for (const k of [1, 2]) telai.push(pezzo(u, y0 + k * H / 3, -0.027, L, 0.048, 0.088))
      const n = Math.max(1, Math.round(L / (vetrataAlta ? 2.45 : 1.5)))
      for (let k = 0; k <= n; k++) {
        const p = a + k * L / n
        telai.push(pezzo(p, Y, -0.021, 0.078, H, 0.14))
        scuri.push(pezzo(p, Y, -0.028, 0.101, H, 0.024))
      }
      for (let y = vetrataAlta ? y0 * 0.53 : 0.46; y < y0 - 0.1; y += vetrataAlta ? y0 : 0.42) {
        giunti.push(pezzo(u, y, 0.004, L, 0.018, 0.012))
        profili.push(pezzo(u, y + 0.026, 0.011, L, 0.022, 0.027))
      }
{ // la greca del pannello coibentato: un foglio ondulato solo, dal davanzale allo zoccolo, così da lontano la luce ci scorre sopra senza sfarfallare
        const n = Math.max(2, Math.round((y0 - 0.42) / 0.125)), onda = [[0, 0], [0.22, 0], [0.34, 0.013], [0.78, 0.013], [0.9, 0]], righe = []
        for (let k = 0; k < n; k++) for (const [f, t] of onda) righe.push([0.36 + (y0 - 0.42) * (k + f) / n, t])
        righe.push([y0 - 0.06, 0]); greca.push([griglia(1, righe.length - 1, (e, r) => [(e ? 0.5 : -0.5) * L, righe[r][0], righe[r][1]]), ...punto(u, 0, 0.002)])
      }
      for (let p = a + L / 2; p < b - 1; p += 8) giunti.push(pezzo(p, (y0 + 0.3) / 2, 0.005, 0.015, y0 - 0.3, 0.012))
    }
    pannelli.push(pezzo(0, (h + y1) / 2, -0.055, 2 * m, h - y1, 0.11))
    if (vetrataAlta && fianco && l > 0) {
      const u = d / 3.4, r = 1.85, H = h - 1.19
      casella(-m, u - r); casella(u + r, m)
      porta(l, u, 2 * r, H, true)
      lastre.push([new THREE.PlaneGeometry(2 * r, y1 - H - 0.2), ...punto(u, (y1 + H + 0.2) / 2, -0.055)])
      telai.push(pezzo(u, y1, -0.028, 2 * r, 0.085, 0.157))
    } else {
      casella(-m, m)
      if (fianco && vetrataAlta && l < 0) for (const k of [-1, 0]) porta(l, k * d / 3.4, 3.2, y0 - 0.28)
      if (fianco && !vetrataAlta && l > 0) for (const k of [-1, 0, 1]) porta(l, k * d / 3.4, 3.2, y0 - 0.28)
    }
    profili.push(pezzo(0, h + 0.061, 0.254, 2 * lato + 0.5, 0.103, 0.035))
  }
  for (const l of [-1, 1]) for (const s of [-1, 1]) {
    const u = x + l * X, v = z + s * Z
    telai.push([box(0.149, h, 0.149), u - 0.026 * l, h / 2, v - 0.026 * s])
    profili.push([new THREE.CylinderGeometry(0.047, 0.047, h, 8), u + 0.071 * l, h / 2, v - 0.29 * s])
  }
  if (vetrataAlta) C.add([[scatola(0.72, 1.14, 0.85, 0.12), x + X - 0.17, 0.52, z + Z - 0.19]], C.arancio)
  C.add(pannelli, C.pannello); C.add(lastre, vetro, false)
  C.add(telai, C.chiaro); C.add(guide, C.scuro)
  C.minuto(greca, C.pannello); C.minuto(giunti, C.scuro); C.minuto(profili, C.chiaro); C.minuto(scuri, guarnizione); C.minuto(stecche, C.pannello2)
  carpenteria(C, D, y0, y1)
}
