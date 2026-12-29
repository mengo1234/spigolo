// La neve lavorata dello snowpark: trampolini tirati dal gatto (corduroy, ciglio dipinto, muro tagliato a pala), box con piano di plastica e filetti d'acciaio, tubi, porta d'ingresso.
// Le misure sono quelle della fisica (sorprese.js le importa da qui): quello che si vede è quello su cui si scia.
import { guidaTonda, culle, pianoBox, bordoBox, montanti } from './guide-parco.js'
import { caso, targa } from './banco.js'
import { T, arcoGonfiabile, bandiera, bandierine, dipinto, fiamma, font, riga, stampaVela } from './archi.js'
import { sponsorParco, velaMarca } from './stampe-marche.js'

export const LUNGO = 5.5, LARGO = 4, ALTO = 1.2, SU = 2.6, PIANO = 6, GIU = 1.4, ALTO_BOX = 0.32, MEZZO_BOX = 0.6
const PI = Math.PI, morbido = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
export const profiloBox = (u) => (u < -SU || u > PIANO + GIU ? 0 : ALTO_BOX * (u < 0 ? morbido((u + SU) / SU) : u > PIANO ? morbido(1 - (u - PIANO) / GIU) : 1))
export const profiloSalto = (u, v) => (u < 0 || u > LUNGO || Math.abs(v) > LARGO / 2 ? 0 : ALTO * (u / LUNGO) ** 1.6 * Math.min(1, (LARGO / 2 - Math.abs(v)) / 0.6))
const NEVE = [0.774 * 255, 0.823 * 255, 0.905 * 255] // la stessa neve dei cumuli, in lineare
const grana = (x, y) => Math.sin(x * 5.1 + y * 2.3) * 0.5 + Math.sin(x * 11.7 - y * 7.9) * 0.3 + Math.sin(x * 23 + y * 19) * 0.2
const spruzzo = { '#1c5fb8': [6, 62, 158], '#c8285a': [150, 9, 38], '#c4521c': [150, 34, 5] }

/** Un paletto di fibra con la fiammella di stoffa. */
export function astina(B, x, z, colore, alto = 1.15, verso = 1) {
  const y = B.suolo(x, z), G = B.grado; B.con('#d9c08a', 'legno', 0.1).tubo([[x, y - 0.25, z], [x + 0.01 * verso, y + alto * 0.5, z], [x + 0.03 * verso, y + alto, z]], (t) => 0.014 - 0.004 * t, 7)
  if (G) B.con('#c9b27c', 'legno'); if (G > 1) for (const t of [0.25, 0.5, 0.74]) B.tornio([[0.012, -0.012], [0.016, 0], [0.012, 0.012]], 7, [x + verso * (t < 0.5 ? 0.02 * t : 0.01 + 0.04 * (t - 0.5)), y + alto * t, z])
  const h = 0.25, w = 0.38, su = (t) => [x + 0.03 * verso * (1 - 0.3 * t), y + alto - 0.03 - t * h, z]; fiamma(B, colore, su, { largo: h, lungo: w, giu: [verso * 0.97, -0.24, 0], fuori: [0, 0, 1], seme: caso(x, z), vento: (px) => { const k = Math.min(1, Math.abs(px - x) / w); return [0, 0.03 * k, 0.13 * k * k, x * 0.3 + z * 0.17 - k * 0.2] } })
  if (G > 1) { B.con('#1b1d20', 'gomma', 0.6).tornio([[0.0105, alto - 0.012], [0.0145, alto - 0.010], [0.0145, alto + 0.012], [0.009, alto + 0.022], [0, alto + 0.024]], 10, [x + 0.03 * verso, y, z]); B.con('#1b1d20', 'gomma').tornio([[0.012, alto - h - 0.058], [0.0165, alto - h - 0.054], [0.0165, alto - h - 0.04], [0.012, alto - h - 0.036]], 9, [x + 0.022 * verso, y, z]) }
  if (G) B.cumulo(x, z, 0.24, 0.06, 0.016)
}

/** Il trampolino: la rampa sta fra z = −LUNGO/2 e +LUNGO/2, si salta verso +z. */
export function* trampolino(B, { colore = '#c4521c', numero = 0, seme = 1 } = {}) {
  const G = B.grado, su = B.suolo, dye = spruzzo[colore] ?? spruzzo['#c4521c'], X = [], Z = [], bordo = 2.5
  // le file di traverso: fitte dove passa il pettine del gatto (sette centimetri a dente, quattro file per dente), rade sulle spalle
  const DENTE = 0.07, PETTINE = 1.33
  if (G > 1) { const S = [1.355, 1.39, 1.43, 1.48, 1.54, 1.61, 1.69, 1.78, 1.88, 1.98, 2.1, 2.22, 2.36, bordo]; for (const v of [...S].reverse()) X.push(-v); for (let k = 0; k <= 152; k++) X.push(-PETTINE + k * DENTE / 4); X.push(...S) } else X.push(...(G ? [-bordo, -2.2, -2, -1.8, -1.6, -1.45, -1.36, -1, -0.6, -0.2, 0.2, 0.6, 1, 1.36, 1.45, 1.6, 1.8, 2, 2.2, bordo] : [-bordo, -2, -1.42, 0, 1.42, 2, bordo]))
  if (G > 1) { for (let u = -1.8; u < 4.5; u += 0.25) Z.push(u); Z.push(4.55, 4.68, 4.8, 4.92, 5.02, 5.1, 5.18, 5.26, 5.34, 5.4, 5.44, 5.47, 5.49, 5.5) } else Z.push(...(G ? [-1.8, -0.8, 0, 0.9, 1.8, 2.7, 3.6, 4.4, 5.05, 5.18, 5.38, 5.5] : [-1.4, 0, 1.8, 3.6, 5.1, 5.5]))
  const piano = Z.length, F = G > 1 ? [0.02, 0.07, 0.15, 0.26, 0.4, 0.55, 0.7, 0.85, 1, 1.12] : G ? [0.05, 0.4, 0.8, 1.1] : [0.1, 1.1] // il muro dietro: dal ciglio tondo in giù
  // il pettine si ferma prima del ciglio, che e' spianato a pala; dove sono passati gli sci restano due solchi lucidi
  const spianato = (v, u) => morbido((u - 4.42 - 0.10 * Math.sin(v * 3.1 + seme) - 0.05 * Math.sin(v * 9.7)) / 0.22)
  const solco = (v, u) => { let q = 0; for (const [a, b, f] of [[0.34, 0.10, 0.8], [-0.52, 0.16, 0.55]]) for (const l of [-0.11, 0.11]) q = Math.max(q, 1 - morbido((Math.abs(v - l - a - b * Math.sin(u * f + seme)) - 0.022) / 0.022)); return q * morbido((u + 1.7) / 0.8) }
  const pettine = (v, u) => { if (G < 2 || Math.abs(v) > PETTINE) return 0; const q = solco(v, u), t = Math.abs(Math.sin((v + PETTINE) / DENTE * PI)) ** 0.7; return (0.0095 * t * (0.8 + 0.2 * grana(v * 0.7, u * 1.3)) * (1 - q) - 0.007 * q) * (1 - spianato(v, u) * (1 - 0.6 * q)) }
  const calo = (a) => { const x = Math.max(0, (a - 1.36) / 0.64); return Math.min(1, x * x / (x + 0.16) * 1.16) } // la spalla parte tonda, senza spigolo
  const cima = (u, v) => { const a = Math.abs(v), h = ALTO * (Math.max(0, u) / LUNGO) ** 1.6, vivo = Math.min(1, (u + 1.8) / 1.4), t = Math.max(0, (u - 5.38) / 0.12), ciglio = G > 1 ? 0.055 * (1 - Math.sqrt(Math.max(0, 1 - t * t))) : 0
    return h * (1 - calo(a)) - ciglio + 0.035 * Math.min(1, (bordo - a) / 0.3) * vivo + pettine(v, u) * vivo + (G ? (0.014 * grana(v + seme, u) * (a > 1.4 ? 1.6 : 0.35) + 0.006 * grana(v * 2.7, u * 3.1 + seme) * spianato(v, u)) * (1 - 0.7 * t) : 0) - (a > 2.4 || u < -1.7 ? 0.05 : 0) }
  const n = piano + F.length
  B.con('#ffffff', 'neve').griglia(X.length - 1, n - 1, (p, q) => {
    const v = X[Math.round(p * (X.length - 1))], j = Math.round(q * (n - 1))
    if (j < piano) { const u = Z[j], z = u - LUNGO / 2; return [v, su(v, z) + cima(u, v), z] }
    // il muro tagliato a pala: colpi affiancati, ognuno un po' piu' dentro o piu' fuori, con la bava in basso
    const t = F[j - piano], colpo = v * 3.4 + 0.25 * Math.sin(t * 5 + seme), c = Math.floor(colpo), w = colpo - c, pala = G > 1 ? ((caso(c + 7, seme) - 0.5) * 0.045 + 0.030 * (1 - (2 * w - 1) ** 2) + 0.012 * grana(v * 2, t * 3)) * Math.sin(Math.min(1, t) * PI) ** 0.6 : G ? 0.03 * Math.sin(Math.min(1, t) * PI) : 0, z = LUNGO / 2 + 0.012 + 0.27 * t + pala, y0 = su(v, LUNGO / 2) + cima(LUNGO, v), y1 = su(v, z) - 0.05
    return [v, y0 + (y1 - y0) * (t < 0.12 ? t * 0.55 : Math.min(1.05, t)), z]
  }, { rovescia: true, uv: (p, q) => {
    const v = X[Math.round(p * (X.length - 1))], j = Math.round(q * (n - 1)), u = j < piano ? Z[j] : LUNGO + F[j - piano], a = Math.abs(v), sotto = j >= piano + 1, h = ALTO * (Math.max(0, Math.min(LUNGO, u)) / LUNGO) ** 1.6
    // la vernice e' spruzzata: fitta in mezzo alla riga, a granelli ai lati, consumata dove passano gli sci
    const riga_ = sotto ? 0 : Math.max(morbido((u - 5.02 - 0.03 * Math.sin(v * 7)) / 0.12) * (1 - morbido((a - 1.80) / 0.16)), numero && u > 0.2 ? 0.85 * (1 - morbido((Math.abs(a - 1.45 - 0.012 * Math.sin(u * 6)) - 0.035) / 0.06)) * morbido((u - 0.2) / 0.5) : 0)
    const k = Math.max(0, riga_ * (0.70 + 0.22 * grana(v * 9, u * 9) + 0.16 * (caso(v * 31, u * 17) - 0.5)) * (1 - 0.55 * solco(v, u))), ghiaccio = sotto ? 0.93 : 1 - 0.05 * solco(v, u) - 0.03 * spianato(v, u)
    // l'orlo si perde a granelli nella pista
    B.t.brina = sotto ? 0 : Math.min(1, Math.max(0, Math.max((a - 2.08) / 0.38 + 0.12 * grana(u * 1.7, a), (-0.75 - u) / 0.95 + 0.12 * grana(v * 1.9, u))))
    B.rgb = [0, 1, 2].map((c) => NEVE[c] * ghiaccio * (1 - k) + dye[c] * k); return [v + Math.sign(v) * h * calo(a) * 0.9, u]
  } }); B.t.brina = 0; yield
  if (G) { B.con('#e4eaf4', 'neve'); for (let k = 0; k < (G > 1 ? 13 : 5); k++) { const c = (q) => { const w = Math.sin((k + 1) * 12.99 + q * 78.2 + seme) * 43758.5; return w - Math.floor(w) }, v = (c(1) - 0.5) * 4.2, z = LUNGO / 2 + 0.34 + c(2) * 0.45, r = 0.04 + 0.09 * c(3) ** 2; zolla(B, v, su(v, z) + r * 0.35, z, r, k) } }
  for (const l of [-1, 1]) {
    bandiera(B, [l * (LARGO / 2 + 0.42), LUNGO / 2 - 0.35], { alto: numero ? 2.9 : 2.3, largo: numero ? 0.66 : 0.56, verso: l, zona: numero ? stampaVela('SNOWPARK', '#4a2f8f', '#c8501e') : stampaVela('SALTO', '#c4521c', '#17233a') })
    astina(B, l * (LARGO / 2 + 0.3), -LUNGO / 2 - 0.1, colore, 1.15, l)
  }
  yield
  if (numero) {
    const x = -(LARGO / 2 + 1.05), z = -LUNGO / 2 - 1.2, y = su(x, z), zona = T(`parco${numero}`, 112, 140, (c) => { c.fillStyle = '#f3f2ec'; c.fillRect(0, 0, 112, 140); c.fillStyle = colore; c.fillRect(7, 7, 98, 98); c.fillStyle = '#f7f6f1'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(92, 800); c.fillText(String(numero), 56, 61); c.fillStyle = '#17233a'; c.font = font(25, 700); c.fillText('SALTO', 56, 122) })
    B.con('#aeb5ba', 'zinco', 0.3).tubo([[x, y - 0.4, z], [x, y + 1.86, z]], 0.03, 12); B.qui([x, y + 1.42, z - 0.045], [0, PI, 0], () => { B.con('#ffffff', 'rifrangente', 0.35).lastra(targa(0.62, 0.78, 0.05, 5), 0.022, { davanti: zona, orlo: ['#8f979c', 'alluminio', 0.4] }); if (G > 1) for (const h of [-0.3, 0.3]) B.bullone(0, h, 0.012, 0.011) })
    for (const h of [1.2, 1.64]) B.fascetta(y + h, 0.03, x, z); B.cappello([0.6, 0.06], [x, y + 1.815, z - 0.045], null, 0.035, numero); B.cumulo(x, z, 0.36, 0.09, 0.03); yield
  }
}
/** Una zolla di neve compatta. */
export function zolla(B, x, y, z, r, seme = 0, schiaccia = 0.72) { const n = B.grado > 1 ? 9 : 6; return B.griglia(n, n - 2, (u, v) => { const a = u * PI * 2, b = v * PI, q = r * (1 + 0.16 * Math.sin(a * 2 + seme * 3 + b * 3) + 0.10 * Math.sin(b * 5 + seme * 7 + a * 3)); return [x + Math.cos(a) * Math.sin(b) * q, y + Math.cos(b) * q * schiaccia, z + Math.sin(a) * Math.sin(b) * q] }, { giro: true, metri: [r * 6, r * 3] }) }

/** Il box (o il tubo): si sale dalla neve a z = −PIANO/2, si scivola verso +z. */
export function* boxParco(B, { tubo = false, colore = '#c4521c', indice = 0 } = {}) {
  const G = B.grado, su = B.suolo, m = MEZZO_BOX, Q = (u) => u - PIANO / 2
  const bacchette = [-0.12, PIANO + 0.12]
  if (tubo) {
    const lustro = T('lustroTubo', 32, 256, (x) => { x.fillStyle = '#b9c0c6'; x.fillRect(0, 0, 32, 256); for (let k = 0; k < 70; k++) { x.fillStyle = k % 3 ? 'rgba(235,240,245,.35)' : 'rgba(60,66,74,.35)'; x.fillRect((k * 13) % 32, (k * 97) % 256, 1, 30 + (k * 17) % 70) } })
    guidaTonda(B, PIANO, ALTO_BOX, colore, lustro); yield
    culle(B, PIANO, ALTO_BOX, colore)
    B.con('#e4eaf4', 'neve').griglia(G > 1 ? 16 : G ? 8 : 4, G > 1 ? 44 : 8, (p, q) => { const a = (p - 0.5) * 2, u = -0.3 + (PIANO + 0.6) * q, x = a * (0.62 + 0.08 * Math.sin(q * 17)); return [x, su(x, Q(u)) + 0.17 * (1 - a * a) ** 1.7 * (0.8 + 0.25 * Math.sin(q * 23 + a * 2) + (G > 1 ? 0.35 * (grana(x * 3, u * 1.7) - 0.5) : 0)) - 0.03 * a * a, Q(u)] }, { rovescia: true, uv: B.svanisce((p) => (Math.abs(p - 0.5) * 2 - 0.62) / 0.36, (p, q) => [p * 1.3, q * PIANO]) })
  } else {
    // il piano di polietilene, a lastre avvitate, fra due filetti d'acciaio lucidati dalle lamine
    const stampa = T('pianoBox', 400, 1280, (x) => { x.scale(2.5, 2.5); x.fillStyle = '#e8e9e5'; x.fillRect(0, 0, 160, 512); x.save(); x.translate(80, 256); x.rotate(-PI / 2); x.fillStyle = '#4a2f8f'; x.font = font(104, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SNOWPARK', 0, 6, 440); x.restore(); x.strokeStyle = 'rgba(70,80,95,.30)'; for (let k = 0; k < 60; k++) { const a = (k * 53) % 160, b = (k * 197) % 512; x.lineWidth = 0.6 + (k % 3) * 0.5; x.beginPath(); x.moveTo(a, b); x.lineTo(a + ((k * 7) % 9) - 4, b + 60 + (k * 31) % 150); x.stroke() } })
    pianoBox(B, PIANO, m, ALTO_BOX, stampa)
    yield
    for (const l of [-1, 1]) {
      bordoBox(B, PIANO, m, ALTO_BOX, l)
      // i pannelli dipinti: smalto su compensato, strisciato dalle lamine, colature di neve sporca, viti e bande chiare in coda
      const smalto = T('smaltoBox' + colore, 384, 82, (x) => {
        const c = (a, b = 0) => { const w = Math.sin(a * 12.99 + b * 78.2) * 43758.5; return w - Math.floor(w) }; x.fillStyle = colore; x.fillRect(0, 0, 384, 82)
        for (let k = 0; k < 90; k++) { x.fillStyle = k % 2 ? 'rgba(255,240,225,.05)' : 'rgba(40,10,0,.06)'; const r = 6 + 26 * c(k, 1); x.beginPath(); x.ellipse(384 * c(k, 2), 82 * c(k, 3), r * 2, r * 0.5, 0, 0, PI * 2); x.fill() }
        x.fillStyle = 'rgba(238,232,218,.88)'; for (const k of [0, 1, 2]) { const a = 292 + k * 26; x.beginPath(); x.moveTo(a, 82); x.lineTo(a + 13, 82); x.lineTo(a + 39, 0); x.lineTo(a + 26, 0); x.fill() }
        for (let k = 0; k < 46; k++) { const y = 82 * c(k, 5) ** 0.7, a = 384 * c(k, 6), l = 12 + 90 * c(k, 7) ** 2; x.strokeStyle = k % 3 ? 'rgba(236,222,205,.38)' : 'rgba(58,28,16,.42)'; x.lineWidth = 0.5 + 1.1 * c(k, 8); x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo(a + l / 2, y + 3 * (c(k, 9) - 0.5), a + l, y + 7 * (c(k, 4) - 0.5)); x.stroke() }
        for (let k = 0; k < 9; k++) { const a = 384 * c(k, 11), b = 82 * c(k, 12); x.fillStyle = '#a98d68'; x.beginPath(); for (let i = 0; i < 7; i++) { const g = i / 7 * PI * 2, r = 1.5 + 3.5 * c(k, 20 + i); x[i ? 'lineTo' : 'moveTo'](a + Math.cos(g) * r * 1.6, b + Math.sin(g) * r) } x.fill() } // smalto saltato fino al legno
        for (let y = 0; y < 82; y++) { const q = y < 10 ? 0.38 * (1 - y / 10) : 0.62 * morbido((y - 36) / 46); x.fillStyle = `rgba(${y < 10 ? '20,14,12' : '60,50,44'},${q.toFixed(3)})`; x.fillRect(0, y, 384, 1) } // ombra sotto il filetto, sporco al piede
        for (let k = 0; k < 26; k++) { const a = 384 * c(k, 14), h = 14 + 50 * c(k, 15); x.fillStyle = 'rgba(62,50,42,.16)'; x.fillRect(a, 82 - h, 1 + 3 * c(k, 16), h) }
        for (const a of [12, 192, 372]) for (const b of [17, 62]) { x.fillStyle = 'rgba(30,14,8,.55)'; x.beginPath(); x.arc(a + 0.7, b + 1, 4.1, 0, PI * 2); x.fill(); x.fillStyle = '#b9bfc4'; x.beginPath(); x.arc(a, b, 3.1, 0, PI * 2); x.fill(); x.fillStyle = '#6b7177'; x.fillRect(a - 1.9, b - 0.5, 3.8, 1) }
      })
      const fianco = (a, b, zona, col) => B.con(zona ? '#ffffff' : col, zona ? 'pvc' : 'vernice', 0.3).griglia(G ? 6 : 1, 2, (p, q) => { const u = a + (b - a) * p, x = l * (m - 0.039 + 0.011 * (1 - q)); return [x, su(x, Q(u)) - 0.03 + (ALTO_BOX - (G > 1 ? 0.021 : 0)) * q, Q(u)] }, { zona, stampa: (p, q) => [l > 0 ? 1 - p : p, q], rovescia: l > 0, metri: [b - a, 0.32] })
      fianco(0, 1.5, smalto); fianco(1.5, 3.0, sponsorParco(indice * 2 + (l > 0 ? 1 : 0))); fianco(3.0, 4.5, smalto); fianco(4.5, 6, sponsorParco(indice * 2 + 3))
      montanti(B, PIANO, m, ALTO_BOX, l)
      B.con('#e4eaf4', 'neve').griglia(3, G > 1 ? 24 : 8, (p, q) => { const u = PIANO * q, w = 0.30 + 0.12 * Math.sin(q * 19 + indice) + 0.05 * Math.sin(q * 41), x = l * (m - 0.03 + w * p); return [x, su(x, Q(u)) + (0.10 + 0.05 * Math.sin(q * 13 + l)) * (1 - p) ** 1.4 - 0.012 * p, Q(u)] }, { rovescia: l > 0, uv: B.svanisce((p) => (p - 0.35) / 0.6, (p, q) => [p * 0.4, q * PIANO]) })
    }
  }
  yield
  // le rampe di neve per salire e per scendere, pettinate
  for (const [a, b] of [[-SU - 0.9, 0.03], [PIANO - 0.03, PIANO + GIU + 0.8]]) {
    const nx = G > 1 ? 60 : G ? 12 : 6, nz = G > 1 ? 14 : G ? 7 : 4, nf = G > 1 ? 6 : 2, giu = 0.62, tot = nz + nf, sale = a < 0 // giu: lo scivolo di neve spalata oltre l'orlo, che passa sotto il piano
    const riga_ = (q) => { const j = Math.round(q * tot), r = sale ? j : tot - j; return r <= nz ? [r / nz, 0] : [1, (r - nz) / nf] } // [quanto è avanti sulla rampa, quanto è giù per lo scivolo]
    B.con('#e4eaf4', 'neve').griglia(nx, tot, (p, q) => {
      const v = (p - 0.5) * 2.7, [t, f] = riga_(q), u0 = sale ? a + (b - a) * t : b - (b - a) * t, u = u0 + (sale ? 1 : -1) * f * giu * (0.8 + 0.25 * Math.sin(v * 4.1 + indice * 2) + 0.12 * Math.sin(v * 11)), k = Math.min(1, Math.max(0, (1.3 - Math.abs(v)) / 0.66))
      const h = (profiloBox(Math.min(PIANO + GIU, Math.max(-SU, u0))) - 0.004) * morbido(k) + 0.004 + 0.018 * Math.min(1, k * 3) + (G ? 0.012 * grana(v * 1.3, u) * (1 - k) + 0.03 * grana(v * 1.7, u * 2.1) * Math.sin(f * PI) : 0), c = 1 - morbido(f)
      return [v, su(v, Q(u)) + h * c - 0.012 * (f + Math.max(0, Math.abs(v) - 1.2) * 4 + Math.max(0, 0.08 - t) * 8), Q(u)]
    }, { rovescia: true, uv: B.svanisce((p, q) => { const [t, f] = riga_(q), v = Math.abs(p - 0.5) * 2.7; return Math.max((v - 0.92) / 0.42, (0.3 - t) / 0.3, (f - 0.5) / 0.5) }, (p, q) => [(p - 0.5) * 2.7, a + (b - a) * q]) })
  }
  for (const u of bacchette) for (const l of [-1, 1]) astina(B, l * (m + 0.42), Q(u), colore, 1.0, l)
}

/** L'ingresso del parco: arco gonfiabile viola, bandiere, file di bandierine. Si entra verso +z. */
export function* portaParco(B, { mezzo = 4.8 } = {}) {
  const su = B.suolo, viola = '#4a2f8f'; yield* arcoGonfiabile(B, { mezzo, alto: 5.8, colore: viola, testo: 'SNOWPARK', marca: 'kappao', lato: 'PARK' }); yield
  for (const l of [-1, 1]) {
    bandiera(B, [l * (mezzo + 2.9), -0.4], { alto: 5.6, largo: 1.05, verso: l, zona: stampaVela('SNOWPARK', viola, '#c8501e') }); bandiera(B, [l * (mezzo + 1.2), -9], { alto: 3.8, largo: 0.82, verso: l, zona: velaMarca('kappao') }); yield
    const px = l * (mezzo + 4.6), y = su(px, -5); B.con('#aeb5ba', 'zinco', 0.3).tubo([[px, y - 0.4, -5], [px, y + 2.2, -5]], 0.028, 10); B.cumulo(px, -5, 0.34, 0.08, 0.03); bandierine(B, [l * (mezzo + 0.35), 4.6, -0.3], [px, y + 2.15, -5], { colori: [viola, '#c8501e', '#d9a21c', '#e9e7df'] }); yield
  }
}
/** Il colorante sulla neve: corsia d'ingresso e righe d'atterraggio (già in coordinate del mondo). */
export const righeIngresso = (suolo, mezzo = 4.8) => { const P = []; for (const l of [-1, 1]) for (let q = -10; q < -1; q += 2.4) P.push(riga(suolo, [[l * (mezzo - 1.4), q], [l * (mezzo - 1.4), q + 1.4]], 0.32, '#4a2f8f', 0.85)); return dipinto(P) }
export function righeAtterraggio(suolo, colore) {
  const P = [], z0 = LUNGO / 2; for (const d of [6, 9.5, 13]) P.push(riga(suolo, [[-2.1, z0 + d], [2.1, z0 + d]], 0.3, d === 13 ? '#c8285a' : colore, 0.9))
  for (const l of [-1, 1]) for (let d = 4; d < 17; d += 2.6) P.push(riga(suolo, [[l * 2.15, z0 + d], [l * 2.15, z0 + d + 1.5]], 0.2, colore, 0.85)); return dipinto(P)
}
export function* provaParco(B, quale = 0) { quale = +quale; if (quale === 0) yield* trampolino(B, { numero: 2, colore: '#c8285a' }); else if (quale === 1) yield* boxParco(B, { indice: 1 }); else if (quale === 2) yield* boxParco(B, { tubo: true }); else if (quale === 3) yield* portaParco(B); else yield* trampolino(B, {}) }
