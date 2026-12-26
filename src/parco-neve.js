// La neve lavorata dello snowpark: trampolini tirati dal gatto (corduroy, ciglio dipinto, muro tagliato a pala), box con piano di plastica e filetti d'acciaio, tubi, porta d'ingresso.
// Le misure sono quelle della fisica (sorprese.js le importa da qui): quello che si vede è quello su cui si scia.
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
  // le file di traverso: fitte dove passa il pettine del gatto, rade sulle spalle
  if (G > 1) { for (const v of [-bordo, -2.3, -2.12, -1.98, -1.84, -1.7, -1.56, -1.46]) X.push(v); for (let v = -1.4; v < 1.4001; v += 0.0275) X.push(v); for (const v of [1.46, 1.56, 1.7, 1.84, 1.98, 2.12, 2.3, bordo]) X.push(v) } else X.push(...(G ? [-bordo, -2.2, -2, -1.8, -1.6, -1.45, -1.36, -1, -0.6, -0.2, 0.2, 0.6, 1, 1.36, 1.45, 1.6, 1.8, 2, 2.2, bordo] : [-bordo, -2, -1.42, 0, 1.42, 2, bordo]))
  if (G > 1) { for (let u = -1.8; u < 4.7; u += 0.36) Z.push(u); Z.push(4.8, 5.0, 5.12, 5.2, 5.3, 5.4, 5.5) } else Z.push(...(G ? [-1.8, -0.8, 0, 0.9, 1.8, 2.7, 3.6, 4.4, 5.05, 5.18, 5.38, 5.5] : [-1.4, 0, 1.8, 3.6, 5.1, 5.5]))
  const piano = Z.length, F = G > 1 ? [0.03, 0.1, 0.22, 0.4, 0.6, 0.8, 1, 1.12] : G ? [0.05, 0.4, 0.8, 1.1] : [0.1, 1.1] // il muro dietro: dal ciglio tondo in giù
  const pettine = (v) => (G > 1 && Math.abs(v) < 1.4 ? 0.011 * Math.abs(Math.sin((v + 1.4) / 0.11 * PI)) : 0), cima = (u, v) => { const a = Math.abs(v), k = Math.min(1, Math.max(0, (LARGO / 2 - a) / 0.6)), s = k < 1 ? k + 0.09 * Math.sin(k * PI) : 1, h = ALTO * (Math.max(0, u) / LUNGO) ** 1.6 * s, vivo = Math.min(1, (u + 1.8) / 1.4); return h + 0.035 * Math.min(1, (bordo - a) / 0.3) * vivo + pettine(v) * vivo + (G ? 0.014 * grana(v + seme, u) * (a > 1.4 ? 1.6 : 0.35) : 0) - (a > 2.4 || u < -1.7 ? 0.05 : 0) }
  const n = piano + F.length
  B.con('#ffffff', 'neve').griglia(X.length - 1, n - 1, (p, q) => {
    const v = X[Math.round(p * (X.length - 1))], j = Math.round(q * (n - 1))
    if (j < piano) { const u = Z[j], z = u - LUNGO / 2; return [v, su(v, z) + cima(u, v), z] }
    const t = F[j - piano], pala = G ? 0.05 * Math.abs(Math.sin(v * 5.3 + seme)) * Math.sin(Math.min(1, t) * PI) + 0.02 * grana(v * 2, t * 3) : 0, z = LUNGO / 2 + 0.05 + 0.24 * t + pala, y0 = su(v, LUNGO / 2) + cima(LUNGO, v), y1 = su(v, z) - 0.05
    return [v, y0 + (y1 - y0) * (t < 0.12 ? t * 0.35 : Math.min(1.05, t)), z]
  }, { rovescia: true, uv: (p, q) => {
    const v = X[Math.round(p * (X.length - 1))], j = Math.round(q * (n - 1)), u = j < piano ? Z[j] : LUNGO + F[j - piano], a = Math.abs(v), sotto = j >= piano + 1
    let k = !sotto && u > 5.1 && a < 1.86 ? 0.8 : numero && !sotto && a > 1.38 && a < 1.5 && u > 0.2 ? 0.75 : 0; if (k) k *= 0.82 + 0.18 * grana(v * 9, u * 9)
    B.rgb = [0, 1, 2].map((c) => NEVE[c] * (sotto ? 0.93 : 1) * (1 - k) + dye[c] * k); return [v, u]
  } }); yield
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
  const G = B.grado, su = B.suolo, m = MEZZO_BOX, Q = (u) => u - PIANO / 2, passi = G > 1 ? 16 : G ? 8 : 3, lungo = (x, y, r = [0, PIANO], n = passi) => Array.from({ length: n + 1 }, (_, i) => { const u = r[0] + (r[1] - r[0]) * i / n; return [x, su(0, Q(u)) + (su(x, Q(u)) - su(0, Q(u))) + y, Q(u)] })
  const bacchette = [-0.12, PIANO + 0.12]
  if (tubo) {
    const R = 0.165, piega = (u, l) => [0.3, 0.6, 0.9, 1.2].map((a) => [0, su(0, Q(u)) + ALTO_BOX - R + 0.005 - 0.26 * (1 - Math.cos(a)) - 0.03 * a, Q(u + l * 0.26 * Math.sin(a))]), P = [...piega(0, -1).reverse(), ...lungo(0, ALTO_BOX - R + 0.005), ...piega(PIANO, 1)] /* le due teste curvano e finiscono sotto la neve */; B.con(colore, 'vernice', 0.1).tubo(P, R, 26); B.con('#ffffff', 'liscio'); const lustro = T('lustroTubo', 32, 256, (x) => { x.fillStyle = '#b9c0c6'; x.fillRect(0, 0, 32, 256); for (let k = 0; k < 70; k++) { x.fillStyle = k % 3 ? 'rgba(235,240,245,.35)' : 'rgba(60,66,74,.35)'; x.fillRect((k * 13) % 32, (k * 97) % 256, 1, 30 + (k * 17) % 70) } })
    B.con('#ffffff', 'alluminio').griglia(8, passi, (p, q) => { const a = (p - 0.5) * 1.25, u = PIANO * q; return [Math.sin(a) * (R + 0.0015), su(0, Q(u)) + ALTO_BOX - R + 0.005 + Math.cos(a) * (R + 0.0015), Q(u)] }, { zona: lustro, rovescia: true, metri: [0.2, PIANO] }); yield // in cima la vernice è andata via a forza di lamine
    if (G) for (let u = 0.5; u < PIANO; u += 1.25) { const y = su(0, Q(u)); B.con(colore, 'vernice', 0.3).scatola([0.09, 0.3, 0.09], [0, y + 0.02, Q(u)], null, 0.008); B.scatola([0.34, 0.012, 0.16], [0, y + 0.06, Q(u)], null, 0.003); B.con('#8f979c', 'zinco').tornio([[R + 0.003, -0.03], [R + 0.012, -0.026], [R + 0.012, 0.026], [R + 0.003, 0.03]], 20, [0, y + ALTO_BOX - R + 0.005, Q(u)], [PI / 2, 0, 0]) }
    B.con('#e4eaf4', 'neve').griglia(G > 1 ? 16 : G ? 8 : 4, G > 1 ? 44 : 8, (p, q) => { const a = (p - 0.5) * 2, u = -0.3 + (PIANO + 0.6) * q, x = a * (0.62 + 0.08 * Math.sin(q * 17)); return [x, su(x, Q(u)) + 0.17 * (1 - a * a) ** 1.7 * (0.8 + 0.25 * Math.sin(q * 23 + a * 2) + (G > 1 ? 0.35 * (grana(x * 3, u * 1.7) - 0.5) : 0)) - 0.03 * a * a, Q(u)] }, { rovescia: true, uv: B.svanisce((p) => (Math.abs(p - 0.5) * 2 - 0.62) / 0.36, (p, q) => [p * 1.3, q * PIANO]) })
  } else {
    // il piano di polietilene, a lastre avvitate, fra due filetti d'acciaio lucidati dalle lamine
    const stampa = T('pianoBox', 160, 512, (x) => { x.fillStyle = '#e8e9e5'; x.fillRect(0, 0, 160, 512); x.save(); x.translate(80, 256); x.rotate(-PI / 2); x.fillStyle = '#4a2f8f'; x.font = font(104, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SNOWPARK', 0, 6, 440); x.restore(); x.strokeStyle = 'rgba(70,80,95,.30)'; for (let k = 0; k < 60; k++) { const a = (k * 53) % 160, b = (k * 197) % 512; x.lineWidth = 0.6 + (k % 3) * 0.5; x.beginPath(); x.moveTo(a, b); x.lineTo(a + ((k * 7) % 9) - 4, b + 60 + (k * 31) % 150); x.stroke() } })
    for (let k = 0; k < 3; k++) { const a = PIANO / 3 * k + 0.004, b = PIANO / 3 * (k + 1) - 0.004; B.con('#ffffff', 'pvc', 0.1).griglia(4, G ? 6 : 2, (p, q) => { const x = (p - 0.5) * 2 * (m - 0.03), u = a + (b - a) * q; return [x, su(x, Q(u)) + ALTO_BOX, Q(u)] }, { zona: stampa, stampa: (p, q) => [1 - p, q], rovescia: true, metri: [1.1, 2] }); if (G > 1) for (const u of [a + 0.08, (a + b) / 2, b - 0.08]) for (const x of [-0.48, 0, 0.48]) B.bullone(x, su(x, Q(u)) + ALTO_BOX - 0.004, Q(u), 0.010, [-PI / 2, 0, 0]) }
    yield
    for (const l of [-1, 1]) {
      const c = lungo(l * (m - 0.012), ALTO_BOX - 0.012); c.unshift([l * (m - 0.012), c[0][1] - 0.13, c[0][2] - 0.10]); c.push([l * (m - 0.012), c.at(-1)[1] - 0.13, c.at(-1)[2] + 0.10]); B.con('#c6ccd1', 'alluminio', 0.05).tubo(c, 0.026, 12)
      const fianco = (a, b, zona, col) => B.con(zona ? '#ffffff' : col, zona ? 'pvc' : 'vernice', 0.3).griglia(G ? 6 : 1, 2, (p, q) => { const u = a + (b - a) * p, x = l * (m - 0.02 + 0.015 * (1 - q)); return [x, su(x, Q(u)) - 0.03 + (ALTO_BOX - 0.0) * q, Q(u)] }, { zona, stampa: (p, q) => [l > 0 ? 1 - p : p, q], rovescia: l > 0, metri: [b - a, 0.32] })
      fianco(0, 1.5, null, colore); fianco(1.5, 3.0, sponsorParco(indice * 2 + (l > 0 ? 1 : 0))); fianco(3.0, 4.5, null, colore); fianco(4.5, 6, sponsorParco(indice * 2 + 3))
      if (G) for (let u = 0; u < PIANO + 0.1; u += 1.5) { const y = su(l * m, Q(u)); B.con('#8f979c', 'zinco', 0.3).scatola([0.03, 0.34, 0.05], [l * (m + 0.004), y + 0.12, Q(Math.min(PIANO - 0.03, Math.max(0.03, u)))], null, 0.005); if (G > 1) for (const h of [0.08, 0.22]) B.bullone(l * (m + 0.02), y + h, Q(Math.min(PIANO - 0.03, Math.max(0.03, u))), 0.009, [0, l * PI / 2, 0]) }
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
