// I cartelli delle piste come sono in montagna: lamiera piegata con le guide dietro, fascette sul palo zincato, materasso al piede,
// pellicola rifrangente, neve sul bordo alto. Frecce di larice ai bivi, insegne intagliate dei rifugi, bacheca con la cartina, tabellone degli impianti.
// Il davanti guarda +z del modello, cioè chi scende. Ogni tipo è una serie sola (src/scorta.js) e le scritte stanno tutte nella stessa tela.
import { nomeRifugio } from './insegne.js'
import * as THREE from 'three'
import { INCISO, STAMPA, SUOLO, TINTA as COLORATO, tipografia } from './sostanze.js'
import { caso, cerchio, targa } from './banco.js'
import { scorta } from './scorta.js'

const PI = Math.PI, T = (k, w, h, f) => tipografia().zona(k, w, h, f), font = (px, peso = 800) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
export const COLORI = { blu: '#1450b4', rossa: '#c4201a', nera: '#17191c' }
const GRADO = { blu: ['Pista facile', 'Leichte Piste'], rossa: ['Pista media', 'Mittelschwere Piste'], nera: ['Pista difficile', 'Schwere Piste'] }
/** I nomi come vanno scritti sul posto: italiano e tedesco. Nei dati ci sono sviste e parole miste. */
const NOMI = { 'Collegamento Ratschungs Jaufen': ['Collegamento Racines-Giovo', 'Verbindung Ratschings-Jaufen'], 'Collegamento Jaufen-Ratschings': ['Collegamento Giovo-Racines', 'Verbindung Jaufen-Ratschings'], 'Collegamento Wasserfalleralm-Enzian': ['Collegamento Wasserfalleralm-Enzian', 'Verbindung Wasserfalleralm-Enzian'], Waldabfahrt: ['Pista del bosco', 'Waldabfahrt'], 'Piste 2C': ['Pista 2c', 'Piste 2c'], 'Piste 2b': ['Pista 2b', 'Piste 2b'], Wasserfalleralm: ['Wasserfalleralm'], 'Rinneralm Profi': ['Rinneralm Profi'] }
export const nomePista = (p) => NOMI[p.n] ?? [p.n]
const breve = (p) => nomePista(p)[0].replace('Collegamento ', 'Coll. ')
export const sigla = (p) => String(p.r || (p.n || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 2)).slice(0, 3)
const centrato = (x, t, a, b, l) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, a, b, l) }
/** Un velo di uso: qualche colatura e i bordi appena spenti. */
const usato = (x, w, h, seme) => { x.save(); x.globalCompositeOperation = 'multiply'; for (let i = 0; i < 9; i++) { const a = caso(seme, i) * w, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(120,125,130,0)'); g.addColorStop(0.3 + caso(i, seme) * 0.5, 'rgba(120,125,130,.10)'); g.addColorStop(1, 'rgba(120,125,130,0)'); x.fillStyle = g; x.fillRect(a, 0, 1 + caso(i) * 5, h) } x.restore() }
const disco = (x, a, b, r, p, px) => { x.fillStyle = '#f7f7f4'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = COLORI[p.c] ?? COLORI.rossa; x.beginPath(); x.arc(a, b, r * 0.88, 0, 7); x.fill(); x.fillStyle = x.strokeStyle = '#f7f7f4'; if (p.r) { x.font = font(px); centrato(x, sigla(p), a, b + px * 0.05, r * 1.5) } else { x.lineWidth = r * 0.17; x.lineCap = x.lineJoin = 'round'; for (const y of [-0.24, 0.16]) { x.beginPath(); x.moveTo(a - r * 0.42, b + r * y); x.lineTo(a, b + r * (y + 0.3)); x.lineTo(a + r * 0.42, b + r * y); x.stroke() } } } // chi non ha numero: due punte che scendono

// ───────── Le stampe
const stampaBollo = (p) => T(`bollo${p.n}|${p.r}|${p.c}`, 168, 220, (x) => {
  x.fillStyle = COLORI[p.c]; x.fillRect(0, 0, 168, 168); disco(x, 84, 84, 84, p, sigla(p).length > 2 ? 76 : 100); usato(x, 168, 168, p.p.length); x.fillStyle = '#f4f4f0'; x.fillRect(0, 170, 168, 50); x.strokeStyle = '#17212e'; x.lineWidth = 2.5; x.strokeRect(4, 174, 160, 42)
  x.fillStyle = '#17212e'; const [a, b] = nomePista(p); if (b) { x.font = font(21, 700); centrato(x, a.replace('Collegamento ', ''), 84, 187, 148); x.font = font(18, 600); centrato(x, b.replace('Verbindung ', ''), 84, 205, 148) } else { x.font = font(29, 700); centrato(x, a, 84, 197, 148) }
})
const stampaCartellone = (p) => T(`cart${p.n}|${p.r}|${p.c}`, 480, 120, (x) => {
  const c = COLORI[p.c]; x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 480, 120); x.fillStyle = c; x.fillRect(0, 0, 122, 120); x.fillRect(0, 108, 480, 12); disco(x, 61, 54, 47, p, sigla(p).length > 2 ? 44 : 58)
  const [a, b] = nomePista(p); x.fillStyle = '#121b27'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = font(b ? 43 : 58); x.fillText(a, 140, b ? 28 : 38, 268); if (b) { x.font = font(31, 600); x.fillText(b, 140, 60, 268) }
  x.fillStyle = '#46515e'; x.font = font(21, 600); x.fillText((GRADO[p.c] ?? []).join('  ·  '), 141, 88, 268); x.fillStyle = c; x.beginPath(); x.moveTo(444, 92); x.lineTo(420, 60); x.lineTo(435, 60); x.lineTo(435, 18); x.lineTo(453, 18); x.lineTo(453, 60); x.lineTo(468, 60); x.fill(); usato(x, 480, 120, a.length)
})
/** I segnali d'avviso: triangolo giallo e nero, e sotto la scritta nelle due lingue. */
export const AVVISI = {
  incrocio: ['INCROCIO PISTE', 'PISTENKREUZUNG', (x) => { x.lineWidth = 11; x.beginPath(); x.moveTo(72, 74); x.quadraticCurveTo(94, 108, 124, 136); x.moveTo(120, 74); x.quadraticCurveTo(98, 108, 68, 136); x.stroke() }],
  rallentare: ['RALLENTARE', 'LANGSAM FAHREN', (x) => { x.lineWidth = 9; for (const y of [78, 100, 122]) { const l = (y - 40) * 0.30; x.beginPath(); x.moveTo(96 - l, y); x.lineTo(96, y + 13); x.lineTo(96 + l, y); x.stroke() } }],
  neve: ['CANNONI IN FUNZIONE', 'BESCHNEIUNG', (x) => { x.lineWidth = 6; for (let k = 0; k < 6; k++) { x.save(); x.translate(96, 108); x.rotate(k * PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -32); x.moveTo(-9, -29); x.lineTo(0, -19); x.lineTo(9, -29); x.stroke(); x.restore() } }],
  pericolo: ['PERICOLO', 'GEFAHR', (x) => { x.beginPath(); x.moveTo(86, 62); x.lineTo(106, 62); x.lineTo(101, 112); x.lineTo(91, 112); x.fill(); x.beginPath(); x.arc(96, 128, 9, 0, 7); x.fill() }],
  fine: ['FINE PISTA', 'PISTENENDE', (x) => { x.beginPath(); x.moveTo(86, 62); x.lineTo(106, 62); x.lineTo(101, 112); x.lineTo(91, 112); x.fill(); x.beginPath(); x.arc(96, 128, 9, 0, 7); x.fill() }],
  battipista: ['BATTIPISTA AL LAVORO', 'PISTENRAUPE', (x) => { x.fillRect(66, 116, 62, 18); x.fillRect(82, 88, 30, 30); x.fillRect(118, 104, 18, 6); x.fillRect(134, 98, 6, 30); x.fillStyle = '#f0b616'; x.fillRect(87, 93, 20, 12); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(74 + i * 15, 125, 5, 0, 7); x.fill() } }],
}
const stampaAvviso = (q) => { const [a, b, f] = AVVISI[q]; return T(`avv${q}`, 192, 250, (x) => {
  x.fillStyle = '#15181b'; x.fillRect(0, 0, 192, 172); x.fillStyle = '#f0b616'; x.beginPath(); x.moveTo(96, 16); x.lineTo(178, 160); x.lineTo(14, 160); x.fill(); x.fillStyle = x.strokeStyle = '#15181b'; x.lineCap = x.lineJoin = 'round'; f(x)
  x.fillStyle = '#f0b616'; x.fillRect(0, 176, 192, 74); x.strokeStyle = '#15181b'; x.lineWidth = 4; x.strokeRect(6, 182, 180, 62); x.fillStyle = '#15181b'; x.font = font(28); centrato(x, a, 96, 201, 164); x.font = font(24, 700); centrato(x, b, 96, 227, 164); usato(x, 192, 250, q.length * 3)
}) }
const legnoChiaro = (x, w, h) => { x.fillStyle = '#bd9c70'; x.fillRect(0, 0, w, h); x.fillStyle = '#3f2510' }
const stampaFreccia = (p, destra) => T(`fr${p.n}|${p.r}|${p.c}|${destra}`, 288, 58, (x, w, h) => { legnoChiaro(x, w, h); const u = destra > 0 ? 32 : w - 32, m = nomePista(p), l = w - 116; disco(x, u, h / 2, 25, p, sigla(p).length > 2 ? 22 : 29); x.fillStyle = '#3f2510'; x.textAlign = destra > 0 ? 'left' : 'right'; const X = destra > 0 ? 66 : w - 66; x.textBaseline = 'middle'; if (m[1]) { x.font = font(23); x.fillText(breve(p), X, 20, l); x.font = font(18, 600); x.fillText(m[1].replace('Verbindung ', 'Verb. '), X, 42, l) } else { x.font = font(34); x.fillText(m[0], X, h / 2 + 2, l) } })
const stampaRifugio = (nome, metri) => T(`rif${nome}`, 320, 104, (x, w, h) => {
  legnoChiaro(x, w, h); x.font = font(46); centrato(x, nomeRifugio(nome), w / 2, 38, 296); x.fillRect(24, 64, w - 48, 2.5); x.font = font(23, 700); centrato(x, `ristoro · einkehr · ${metri} m`, w / 2, 84, 260)
})

// ───────── I modelli
const parte = (u0, v0, u1, v1) => ({ u0, v0, u1, v1 }) // un pezzo della stampa di ogni esemplare
/** La neve rimasta sul bordo alto di un cartello tondo. */
function cresta(B, r, y, z, d = 0.03) {
  const t = { ...B.t }, o = (a, f, p) => 0.5 + 0.5 * Math.sin(a * f + p + 1.6 * Math.sin(a * f * 0.41 + p)); B.con('#eef2f9', 'neve').griglia(B.grado > 1 ? 44 : 10, B.grado > 1 ? 7 : 3, (u, v) => {
    const a = PI / 2 + (0.5 - u) * 1.9, q = Math.min(u, 1 - u), e = Math.sqrt(Math.min(1, q * 7)) * Math.max(0.12, Math.min(1, (0.6 * o(u, 13, 2) + 0.4 * o(u, 31, 5) - 0.12) * 2.6)) * (0.55 + 0.35 * o(u, 41, 1) + 0.12 * o(u, 83, 4)) * (0.35 + 0.65 * Math.sin(a) ** 6), s = v * PI, R = r - 0.004 + Math.sin(s) ** 0.8 * 0.05 * e
    return [Math.cos(a) * R, y + Math.sin(a) * R, z - Math.cos(s) * (d * 0.5 + 0.014 * e)]
  }, { metri: [r * 1.7, 0.12], rovescia: true }); B.con(t.colore, t.s, t.brina, t)
}
const zincato = (B) => B.con('#b4babf', 'zinco', 0.25)
/** Una guida a omega dietro la lamiera, con le teste dei rivetti che si vedono davanti. */
function guida(B, y, w, z) { if (!B.grado) return; zincato(B).scatola([w, 0.034, 0.016], [0, y, z - 0.012], null, 0.004); if (B.grado > 1) for (const l of [-1, 1]) B.con('#d5d8da', 'alluminio').tornio([[0.0085, 0], [0.007, 0.004], [0, 0.005]], 8, [l * w * 0.42, y, z + 0.0075], [PI / 2, 0, 0]) }
function piede(B, { r = 0.03, alto = 1.45, x = 0, z = 0, colore = '#ffffff', segni = COLORATO, terra = 0 } = {}) { // terra: SUOLO se il piede sta lontano dal centro e deve seguire la pendenza // il materasso col colore della pista e le cinghie
  B.con(colore, 'materasso', 0.3, { segni: segni | terra }).tornio([[r + 0.064, -0.3], [r + 0.07, -0.26], [r + 0.07, alto / 2 - 0.012], [r + 0.062, alto / 2], [r + 0.07, alto / 2 + 0.012], [r + 0.07, alto - 0.05], [r + 0.055, alto - 0.01], [r, alto]], 18, [x, 0, z]); if (B.grado) { B.con('#1b1d20', 'tessuto', 0, { segni: terra }); for (const h of [0.22, 0.78]) B.tornio([[r + 0.069, alto * h - 0.02], [r + 0.075, alto * h - 0.018], [r + 0.075, alto * h + 0.018], [r + 0.069, alto * h + 0.02]], 18, [x, 0, z]); B.con('#eef2f9', 'neve', 0, { segni: terra }).tornio([[r, alto - 0.008], [r + 0.03, alto + 0.024], [r + 0.058, alto + 0.014], [r + 0.068, alto - 0.02]], 14, [x, 0, z]) }
}
export function* bollo(B) {
  const y = 2.55, R = 0.42, z = 0.052; zincato(B).palo(0, 0, -0.6, 3.04, 0.03, 16); B.con('#1b1d20', 'gomma', 0.6).tornio([[0.0315, 3.0], [0.033, 3.03], [0.028, 3.05], [0, 3.056]], 14); piede(B)
  const lamiera = (f, x, y) => B.qui([x, y, z], [], f); lamiera(() => B.con('#ffffff', 'rifrangente', 0.10, { segni: STAMPA }).lastra(cerchio(R, B.grado > 1 ? 48 : B.grado ? 28 : 14), 0.014, { davanti: parte(0, 53 / 220, 1, 1), orlo: ['#c9ced2', 'alluminio', 0.2] }), 0, y); lamiera(() => B.con('#ffffff', 'rifrangente', 0.10, { segni: STAMPA }).lastra(targa(0.84, 0.25, 0.025, 3), 0.012, { davanti: parte(0, 1 / 220, 1, 49 / 220), orlo: ['#c9ced2', 'alluminio', 0.2] }), 0, 1.965)
  for (const [h, w] of [[y + 0.17, 0.62], [y - 0.17, 0.62], [1.965, 0.6]]) { guida(B, h, w, z); B.fascetta(h, 0.03) } if (B.grado) { cresta(B, R, y, z, 0.014); B.cappello([0.74, 0.035], [0, 2.09, z], null, 0.028, 4) }
  B.cumulo(0, 0, 0.46, 0.12, 0.09, 3, SUOLO)
}
/** Il triangolo giallo con la targhetta: contorno dagli spigoli tondi. */
const triangolo = (l, r, k) => { const h = l * 0.866, P = [[l / 2, -h / 3], [0, h * 2 / 3], [-l / 2, -h / 3]], out = []; for (let i = 0; i < 3; i++) { const p = P[i], c = [p[0] * (1 - 2 * r / (h * 2 / 3)), p[1] * (1 - 2 * r / (h * 2 / 3))], a0 = Math.atan2(p[1], p[0]) - PI / 3; for (let j = 0; j <= k; j++) { const a = a0 + j / k * 2 * PI / 3; out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]) } } return out }
export function* avviso(B) {
  const z = 0.048, y = 2.0; zincato(B).palo(0, 0, -0.6, 2.56, 0.028, 14); B.con('#1b1d20', 'gomma', 0.6).tornio([[0.029, 2.52], [0.031, 2.55], [0.026, 2.57], [0, 2.576]], 12); piede(B, { r: 0.028, alto: 1.1, colore: '#d9a21c', segni: 0 })
  B.qui([0, y, z], [], () => B.con('#ffffff', 'rifrangente', 0.1, { segni: STAMPA }).lastra(triangolo(0.96, 0.05, B.grado ? 5 : 2), 0.014, { davanti: parte(0.02, 78 / 250, 0.98, 1), orlo: ['#c9ced2', 'alluminio', 0.2] })); B.qui([0, 1.5, z], [], () => B.con('#ffffff', 'rifrangente', 0.1, { segni: STAMPA }).lastra(targa(0.9, 0.34, 0.025, 3), 0.012, { davanti: parte(0, 0, 1, 74 / 250), orlo: ['#c9ced2', 'alluminio', 0.2] }))
  for (const [h, w] of [[y - 0.13, 0.6], [y + 0.18, 0.3], [1.5, 0.62]]) { guida(B, h, w, z); B.fascetta(h, 0.028) }
  if (B.grado) { B.cappello([0.8, 0.034], [0, 1.67, z], null, 0.026, 2); for (const l of [-1, 1]) B.qui([l * 0.215, y + 0.185, z], [0, 0, -l * PI / 3], () => B.cappello([0.36, 0.028], [-0.02, 0.0, 0], null, 0.022, l + 2)) } B.cumulo(0, 0, 0.42, 0.11, 0.09, 5, SUOLO)
}
export function* cartellone(B) {
  const W = 4.4, H = 1.1, y = 2.95, z = 0.11, R = 0.057; for (const l of [-1, 1]) { const x = l * (W / 2 - 0.42); zincato(B).palo(x, 0, -1.2, y + H / 2 + 0.1, R, 18); B.con('#8b9297', 'zinco', 0.6).tornio([[R + 0.004, y + H / 2 + 0.07], [R + 0.006, y + H / 2 + 0.11], [0, y + H / 2 + 0.125]], 14, [x, 0, 0]); piede(B, { r: 0.1, alto: 1.7, x, colore: '#c2551a', segni: 0, terra: SUOLO }); B.cumulo(x, 0, 0.72, 0.18, 0.15, l + 4, SUOLO) } yield
  // tre pannelli accostati nella cornice d'alluminio; dietro le guide orizzontali e le fascette sui pali
  B.con('#ffffff', 'rifrangente', 0.07, { segni: STAMPA }); for (let k = 0; k < 3; k++) B.scatola([W / 3 - 0.004, H - 0.05, 0.012], [(k - 1) * W / 3, y, z], null, 0.002, { davanti: parte(k / 3 + 0.002, 0.01, (k + 1) / 3 - 0.002, 0.99), sinistra: parte(0.6, 0.5, 0.6, 0.5), destra: parte(0.6, 0.5, 0.6, 0.5), sopra: parte(0.6, 0.5, 0.6, 0.5), sotto: parte(0.6, 0.5, 0.6, 0.5), dietro: parte(0.6, 0.5, 0.6, 0.5) })
  B.con('#a9afb4', 'alluminio', 0.35); for (const s of [-1, 1]) { B.scatola([W + 0.05, 0.05, 0.05], [0, y + s * (H / 2), z - 0.004], null, 0.007); B.scatola([0.05, H, 0.05], [s * W / 2, y, z - 0.004], null, 0.007) } if (!B.grado) return
  for (const h of [-0.36, 0, 0.36]) { zincato(B).scatola([W - 0.08, 0.05, 0.026], [0, y + h, z - 0.024], null, 0.005); for (const l of [-1, 1]) B.fascetta(y + h, R, l * (W / 2 - 0.42), 0) } if (B.grado > 1) for (let k = 0; k < 4; k++) for (const h of [-0.44, 0.44]) for (const e of [-1, 1]) { const x = (k - 1.5) * W / 3 + e * 0.05; if (Math.abs(x) < W / 2) B.bullone(x, y + h, z + 0.006, 0.0085) }
  yield; zincato(B); for (const l of [-1, 1]) B.tubo([[l * (W / 2 - 0.42), 2.2, -0.05], [l * (W / 2 - 0.42), -1.0, -1.586]], 0.026, 9); for (const l of [-1, 1]) B.cumulo(l * (W / 2 - 0.42), -1.1, 0.34, 0.08, 0.03, l * 2, SUOLO); B.cappello([W * 0.96, 0.075], [0, y + H / 2 + 0.022, z - 0.004], null, 0.10, 3)
}
/** Il palo di larice dei bivi, col cappuccio di rame e la neve. */
export function* paloBivio(B) {
  B.con('#7a5b41', 'legno', 0.25).scatola([0.15, 4.2, 0.15], [0, 1.5, 0], null, 0.016); B.con('#8a5a3a', 'alluminio', 0.5).tornio([[0.125, 3.6], [0.128, 3.62], [0.02, 3.72], [0, 3.725]], 4, [0, 0, 0], [0, PI / 4, 0]); if (B.grado) B.con('#eef2f9', 'neve').tornio([[0.112, 3.628], [0.116, 3.65], [0.096, 3.7], [0.05, 3.745], [0, 3.757]], 24)
  if (B.grado > 1) { zincato(B); for (const s of [-1, 1]) { B.scatola([0.16, 0.5, 0.008], [0, 0.32, s * 0.079], null, 0.003); for (const h of [0.16, 0.42]) B.bullone(0, h, s * 0.083, 0.015, [0, s > 0 ? 0 : PI, 0]) } } B.cumulo(0, 0, 0.6, 0.15, 0.1, 2, SUOLO)
}
/** Una freccia di larice spesso, scritta intagliata; tirata con due viti sul palo. */
const freccia = (d) => function* (B) {
  const w = 0.8, h = 0.16, P = [[-w * 0.72, -h], [w * 0.92, -h], [w * 1.12, 0], [w * 0.92, h], [-w * 0.72, h], [-w * 0.67, 0]], C = P.map(([x, y]) => [x * d, y]); if (d < 0) C.reverse(); B.convessa = false
  B.qui([0, 0, 0.1], [], () => B.con('#ffffff', 'legno', 0.12, { segni: STAMPA | INCISO }).lastra(C, 0.045, { davanti: parte(0, 0, 1, 1), dietro: null, orlo: ['#8a5c36', 'legno', 0.2] })); B.convessa = true
  if (B.grado) { for (const v of [-0.08, 0.08]) B.bullone(d * -0.02 , v, 0.123, 0.0105); B.cappello([1.24, 0.045], [d * 0.08, h + 0.0, 0.1], null, 0.042, d + 2) }
}
/** L'insegna del rifugio appesa al braccio con due catenelle. */
export function* insegna(B) {
  const L = '#7a5b41'; B.con(L, 'legno', 0.25).scatola([0.16, 3.6, 0.16], [-0.95, 1.2, 0], null, 0.018).scatola([2.0, 0.13, 0.12], [0.0, 2.82, 0], null, 0.016); B.tubo([[-0.92, 2.2, 0], [-0.3, 2.78, 0]], 0.04, 7); B.cappello([1.9, 0.12], [0.02, 2.885, 0], null, 0.08, 5); B.cappello([0.16, 0.16], [-0.95, 3.0, 0], null, 0.07, 2); B.cumulo(-0.95, 0, 0.6, 0.15, 0.11, 2, SUOLO)
  const dondola = { segni: STAMPA | INCISO, vento: () => [0, 0, 0.018, 0.1] }, C = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 2 * PI, c = Math.cos(a), s = Math.sin(a), k = 0.28; return [Math.sign(c) * Math.abs(c) ** k * 0.78 * (1 + 0.012 * Math.sin(i * 5)), Math.sign(s) * Math.abs(s) ** k * 0.255 * (1 + 0.03 * Math.sin(i * 3))] })
  B.qui([0.13, 2.27, 0], [], () => B.con('#ffffff', 'legno', 0.14, dondola).lastra(C, 0.055, { davanti: parte(0, 0, 1, 1), dietro: parte(0, 0, 1, 1), orlo: ['#6e4727', 'legno', 0.2] })); if (!B.grado) return
  B.con('#3a3d40', 'zinco'); for (const l of [-1, 1]) { const x = 0.13 + l * 0.56; if (B.grado > 1) for (let k = 0; k < 6; k++) B.anello(0.019, 0.0045, [x, 2.735 - k * 0.036, 0], [0, k % 2 ? PI / 2 : 0, 0], 10, 5); else B.tubo([[x, 2.75, 0], [x, 2.52, 0]], 0.006, 4) } B.cappello([1.36, 0.05], [0.13, 2.522, 0], null, 0.045, 8)
}
/** Lo striscione di rete che dice di rallentare prima delle stazioni. */
export function* striscione(B) {
  const W = 3.4, H = 0.95, y0 = 0.62, z = T('slow', 600, 168, (x, w, h) => { x.fillStyle = '#e8a417'; x.fillRect(0, 0, w, h); x.fillStyle = '#15181b'; x.font = font(92); centrato(x, 'RALLENTARE', w / 2, 58, 560); x.font = font(48, 700); centrato(x, 'LANGSAM  ·  SLOW', w / 2, 128, 520); for (const u of [0, 1]) for (let i = 0; i < 4; i++) { x.beginPath(); const X = u ? w : 0, d = u ? -1 : 1; x.moveTo(X, i * 48); x.lineTo(X + d * 26, i * 48); x.lineTo(X, i * 48 + 26); x.fill() } })
  for (const l of [-1, 1]) { B.con('#c4201a', 'liscio', 0.12).palo(l * (W / 2 + 0.12), 0, -0.5, 1.9, 0.019, 12); B.con('#1b1d20', 'gomma', 0.4).palo(l * (W / 2 + 0.12), 0, 1.88, 1.93, 0.023, 10); B.cumulo(l * (W / 2 + 0.12), 0, 0.28, 0.08, 0.03, l, SUOLO) }
  const p = (u, v) => 0.10 * Math.sin(PI * u) * Math.sin(PI * (0.2 + v * 0.6)) + 0.012 * Math.sin(u * 40 + v * 6) * (2 * v - 1) ** 2 + 0.01 * Math.sin((u * 3 + v) * 5); for (const f of [1, -1]) B.con('#ffffff', 'tessuto', 0.08, { vento: (x) => [0, 0, 0.05 * Math.cos(x / W * PI), x * 0.1] }).griglia(B.grado > 1 ? 34 : B.grado ? 12 : 3, B.grado > 1 ? 10 : 3, (u, v) => [f * (u - 0.5) * W, y0 + H * v - 0.03 * Math.sin(PI * u), p(f > 0 ? u : 1 - u, v) + f * 0.002], { zona: z, metri: [W, H] })
  if (B.grado > 1) for (const l of [-1, 1]) for (const v of [0.03, 0.5, 0.97]) { B.con('#8b9297', 'alluminio').anello(0.013, 0.004, [l * (W / 2 - 0.03), y0 + v * H, 0.006], null, 10, 4); B.con('#1b1d20', 'gomma').tubo([[l * (W / 2 - 0.03), y0 + v * H, 0.01], [l * (W / 2 + 0.12), y0 + v * H + 0.01, 0]], 0.005, 4) }
}

/** Il rilievo dipinto a mano delle cartine: quote lette una volta ogni 6 punti, luce da nord-ovest, boschi fatti di pini, creste in ombra azzurra. q(u, v): la quota in un punto; k: punti per metro. */
function rilievo(x, X0, Y0, w, h, q, k) {
  const P = 6, nx = Math.ceil(w / P) + 4, ny = Math.ceil(h / P) + 4, Q = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) Q[j * nx + i] = q((i - 1) * P, (j - 1) * P)
  const pesi = (t) => [((-t + 2) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((-3 * t + 4) * t + 1) * t / 2, (t - 1) * t * t / 2], riga = new Float32Array(nx), quota = new Float32Array((w + 1) * (h + 1))
  for (let y = 0; y <= h; y++) { const f = y / P, j = Math.min(ny - 4, Math.floor(f)), W = pesi(f - j); for (let i = 0; i < nx; i++) riga[i] = Q[j * nx + i] * W[0] + Q[(j + 1) * nx + i] * W[1] + Q[(j + 2) * nx + i] * W[2] + Q[(j + 3) * nx + i] * W[3]; for (let a = 0; a <= w; a++) { const g = a / P, i = Math.min(nx - 4, Math.floor(g)), V = a % P === 0 ? [0, 1, 0, 0] : TAPPE[a % P] ??= pesi(g - i); quota[y * (w + 1) + a] = riga[i] * V[0] + riga[i + 1] * V[1] + riga[i + 2] * V[2] + riga[i + 3] * V[3] } }
  const tela = document.createElement('canvas'); tela.width = w; tela.height = h; const c = tela.getContext('2d'), I = c.createImageData(w, h), D = I.data, luce = (a, y) => { const o = y * (w + 1) + a; return [(quota[o + 1] - quota[o]) * k, (quota[o + w + 1] - quota[o]) * k] }
  // il bosco: sotto il limite degli alberi, fitto sui versanti, assente sui prati piani di fondovalle, con le radure
  const bosco = (a, y, l, m) => { const z = quota[y * (w + 1) + a], su = 1980 + 70 * Math.sin(a * 0.05) + 50 * Math.sin(y * 0.09 + a * 0.02), n = Math.sin(a * 0.043 + 2 * Math.sin(y * 0.031)) * Math.sin(y * 0.052 + 1.3 * Math.sin(a * 0.027)) + 0.4 * Math.sin(a * 0.13 + y * 0.09) * Math.sin(y * 0.15); return Math.max(0, Math.min(1, (su - z) / 110)) * Math.max(0, Math.min(1, (Math.hypot(l, m) - 0.16) * 5)) * Math.max(0, Math.min(1, 0.75 + n * 1.5)) }
  for (let y = 0, o = 0; y < h; y++) for (let a = 0; a < w; a++, o += 4) { const [l, m] = luce(a, y), n = Math.hypot(l, m, 1), s = Math.max(0, (l * 0.62 + m * 0.62 + 0.62) / n), t = Math.min(1, s * 1.15) ** 1.2, b = bosco(a, y, l, m) * 0.5, c = 1 - b; D[o] = (146 + 108 * t) * c + (96 + 70 * t) * b; D[o + 1] = (176 + 78 * t) * c + (134 + 66 * t) * b; D[o + 2] = (216 + 39 * t) * c + (136 + 60 * t) * b; D[o + 3] = 255 }
  c.putImageData(I, 0, 0)
  for (let y = 9; y < h; y += 6) for (let a = 4 + (y % 12) / 2 * 1.3; a < w; a += 8.5) { const b = Math.floor(a + 6 * caso(a, y)), e = Math.min(h - 1, Math.floor(y + 5 * caso(y, a))); if (b >= w) continue; const [l, m] = luce(b, e); if (caso(b, e + 9) > bosco(b, e, l, m) * 0.85) continue
    const t = 4 + 2.4 * caso(b + 3, e), v = caso(e, b), g = (q, x0) => { c.fillStyle = `rgb(${52 + 26 * v + q | 0},${96 + 26 * v + q | 0},${88 + 18 * v + q | 0})`; c.beginPath(); c.moveTo(b, e - t * 1.6); c.lineTo(b + x0, e); c.lineTo(b, e); c.fill() }; g(0, t * 0.42); g(30, -t * 0.42) }
  x.drawImage(tela, X0, Y0)
}
const TAPPE = []
// ───────── La bacheca con la cartina e il tabellone degli impianti
function disegnaCartina(altezza, piste, impianti) {
  return T('cartinaGrande', 920, 570, (x, w, h) => {
    const X = [], Z = []; for (const p of piste) for (const [a, b] of p.p) { X.push(a); Z.push(b) } const x0 = Math.min(...X) - 130, x1 = Math.max(...X) + 130, z0 = Math.min(...Z) - 60, z1 = Math.max(...Z) + 110, C = 58
    const H = h - C, k = Math.min(w / (x1 - x0), H / (z1 - z0)), ox = (w - (x1 - x0) * k) / 2, P = (a, b) => [ox + (a - x0) * k, C + (z1 - b) * k]
    rilievo(x, 0, C, w, H, (u, v) => altezza(x0 + (u - ox) / k, z1 - v / k), k)
    x.lineCap = x.lineJoin = 'round'; for (const [spesso, bianco] of [[11, true], [6.5, false]]) for (const p of piste) { x.strokeStyle = bianco ? '#fff' : COLORI[p.c]; x.lineWidth = spesso; x.beginPath(); p.p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](...P(a, b))); x.stroke() }
    for (const i of impianti) { const a = P(...i.valle), b = P(...i.monte); x.strokeStyle = '#14181d'; x.lineWidth = 3; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.fillStyle = '#14181d'; for (const q of [a, b]) x.fillRect(q[0] - 6, q[1] - 6, 12, 12) }
    for (const p of piste) if (p.r) { const [a, b] = P(...p.p[p.p.length >> 1]); disco(x, a, b, 14, p, String(p.r).length > 1 ? 15 : 19) }
    for (const i of impianti) { let [a, b] = P(...i.monte); const d = a > w * 0.72; b = Math.max(b, C + 28); x.font = font(23, 700); x.textAlign = d ? 'right' : 'left'; x.textBaseline = 'middle'; const u = a + (d ? -12 : 12); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 5; x.strokeText(i.nome, u, b - 12); x.fillStyle = '#101820'; x.fillText(i.nome, u, b - 12) }
    { const u = 46, v = h - 44; x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(u, v, 25, 0, 7); x.fill(); x.fillStyle = '#c4201a'; x.beginPath(); x.moveTo(u, v - 21); x.lineTo(u + 7, v); x.lineTo(u - 7, v); x.fill(); x.fillStyle = '#14181d'; x.beginPath(); x.moveTo(u, v + 21); x.lineTo(u + 7, v); x.lineTo(u - 7, v); x.fill(); x.font = font(16, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', u + 15, v - 13) }
    const [vx, vy] = [w - 120, h - 96]; x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(vx - 26, vy - 18, 136, 104); x.font = font(19, 700); x.textAlign = 'left'; [['blu', 'facile · leicht'], ['rossa', 'media · mittel'], ['nera', 'difficile · schwer']].forEach(([c, t], i) => { x.fillStyle = COLORI[c]; x.fillRect(vx - 16, vy - 4 + i * 30, 20, 9); x.fillStyle = '#14181d'; x.fillText(t, vx + 12, vy + 1 + i * 30, 92) })
    x.fillStyle = '#0d2f66'; x.fillRect(0, 0, w, C); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = font(44); x.fillText('Racines-Giovo', 24, 34); x.textAlign = 'right'; x.font = font(25, 600); x.fillText('Cartina delle piste · Pistenplan', w - 24, 35)
  })
}
function* bacheca(B, mappa) {
  const L = '#7a5b41', C = '#a87342', W = 3.4, y = 2.0, suolo = (x, z) => B.suolo(x, z); for (const l of [-1, 1]) { const x = l * (W / 2 + 0.06), b = suolo(x, 0); B.con(L, 'legno', 0.2).scatola([0.16, 3.72 - b, 0.16], [x, (3.22 + b - 0.5) / 2 + 0.0, 0], null, 0.018).scatola([0.11, 0.11, 1.15], [x, 3.12, 0.14], [0.14, 0, 0], 0.012); B.tubo([[x, 2.6, 0.06], [x, 3.02, 0.5]], 0.034, 7); if (B.grado > 1) for (const h of [1.0, 2.9]) B.bullone(x, h, 0.082, 0.016); B.cumulo(x, 0, 0.62, 0.16, 0.12, l + 2) } yield
  const n = B.grado > 1 ? 7 : B.grado ? 3 : 1; for (let k = 0; k < n; k++) B.con(k % 2 ? C : '#9a6b41', 'legno', 0.08).scatola([W, 2.28 / n - 0.008, 0.045], [0, y - 1.14 + (k + 0.5) * 2.28 / n, -0.005], null, 0.006)
  B.con('#d9dcdc', 'alluminio').scatola([3.14, 1.97, 0.018], [0, y, 0.03], null, 0.003); B.con('#ffffff', 'vetro', 0.03).scatola([3.06, 1.9, 0.008], [0, y, 0.042], null, 0.001, { davanti: mappa }); B.con(L, 'legno', 0.25); for (const s of [-1, 1]) { B.scatola([W + 0.02, 0.12, 0.1], [0, y + s * 1.06, 0.03], null, 0.014); B.scatola([0.1, 2.0, 0.09], [s * 1.64, y, 0.03], null, 0.012) } if (B.grado > 1) for (const a of [-1, 1]) for (const b of [-1, 0, 1]) B.bullone(a * 1.5, y + b * 0.93, 0.047, 0.01); yield
  B.qui([0, 3.3, 0.16], [0.16, 0, 0], () => { const m = B.grado > 1 ? 12 : 1; for (let k = 0; k < m; k++) B.con(['#6a4629', '#745032', '#5f3f26'][k % 3], 'legno', 0.3).scatola([4.1 / m - 0.008, 0.04, 1.2], [(k + 0.5) / m * 4.1 - 2.05, 0, 0], null, 0.008); B.cappello([4.06, 1.18], [0, 0.022, 0], null, 0.23, 7) })
}
const disegnaLed = (impianti) => T('ledImpianti', 320, 280, (x) => {
  x.scale(320 / 384, 280 / 336); const w = 384, h = 336
  x.fillStyle = '#07090b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb52e'; x.font = font(38); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('IMPIANTI · LIFTE', 18, 30); x.textAlign = 'right'; x.fillText(`${impianti.length}/${impianti.length}`, w - 18, 30); x.fillStyle = '#5b3d0c'; x.fillRect(14, 56, w - 28, 3)
  impianti.forEach((i, k) => { const y = 82 + k * 37; x.fillStyle = '#25e05c'; x.beginPath(); x.arc(30, y, 9, 0, 7); x.fill(); x.textAlign = 'left'; x.fillStyle = '#ffd98a'; x.font = font(31, 700); x.fillText(i.nome, 54, y + 1, 200); x.textAlign = 'right'; x.fillStyle = '#25e05c'; x.font = font(26, 700); x.fillText('aperto · offen', w - 18, y + 1, 118) }); x.globalAlpha = 0.34; x.fillStyle = '#000'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1.4); for (let a = 0; a < w; a += 4) x.fillRect(a, 0, 1.4, h)
})
function* quadro(B, led) {
  const b = B.suolo(0, -0.14); zincato(B).scatola([0.18, 4.5 - b, 0.18], [0, (4.0 + b - 0.5) / 2, -0.16], null, 0.02); B.qui([0, b, -0.16], [], () => piede(B, { r: 0.13, alto: 1.7, colore: '#c2551a', segni: 0 })); B.con('#1a1c1f', 'vernice', 0.35).scatola([2.0, 1.8, 0.2], [0, 3.15, 0.02], null, 0.025); B.con('#2a2d31', 'alluminio', 0.4).scatola([2.1, 0.04, 0.44], [0, 4.09, 0.06], null, 0.008); for (const l of [-1, 1]) B.scatola([0.02, 0.5, 0.2], [l * 1.03, 3.85, 0.16], null, 0.004); B.cappello([2.02, 0.4], [0, 4.11, 0.06], null, 0.14, 4)
  B.con('#ffffff', 'oro').scatola([1.84, 1.62, 0.004], [0, 3.15, 0.122], null, 0.001, { davanti: led }); if (B.grado > 1) { zincato(B); for (const h of [2.6, 3.6]) B.scatola([0.7, 0.07, 0.06], [0, h, -0.1], null, 0.006); B.con('#17191b', 'gomma').curvo([[0.3, 2.3, -0.08], [0.25, 2.0, -0.12], [0.12, 1.75, -0.2], [0.11, 0.2, -0.26]], 0.012, 5) } B.cumulo(0, -0.16, 0.8, 0.18, 0.14, 3)
}

// ───────── Dove stanno
/** I cartelli di tutte le piste. Restituisce i posti, per chi vuole andarli a vedere. */
export function piantaCartelli({ scena, altezza, piste, vicina, libero, occupato, impianti, rifugi = [], cannoni = [] }) {
  const S = scorta(scena), e = 0.7, posti = { bollo: [], cartellone: [], avviso: [], bivio: [], rifugio: [], striscione: [], cartina: [], led: [] }, tutti = [], h = altezza
  const serie = { bollo: S.modello('bollo', bollo, { quanti: [12, 40, 90] }), cartellone: S.modello('cartellone', cartellone, { quanti: [4, 14, 40] }), avviso: S.modello('avviso', avviso, { quanti: [8, 24, 60] }), striscione: S.modello('striscione', striscione, { quanti: [3, 8, 20] }), rifugio: S.modello('insegna', insegna, { quanti: [3, 8, 20] }), bivio: S.modello('paloBivio', paloBivio, { quanti: [4, 12, 30] }), destra: S.modello('freccia+', freccia(1), { quanti: [16, 40, 90] }), sinistra: S.modello('freccia-', freccia(-1), { quanti: [16, 40, 90] }) }
  const GAMBE = { cartellone: 1.78, striscione: 1.6 }, piano = (x, z) => ({ gx: (h(x + e, z) - h(x - e, z)) / (2 * e), gz: (h(x, z + e) - h(x, z - e)) / (2 * e) }), sgombro = (x, z, r = 3) => libero(x, z) && !occupato(x, z) && !S.urto(x, z) && tutti.every((q) => Math.hypot(q[0] - x, q[1] - z) > r)
  /** Chi ha due gambe (a ±w dal centro) si misura sotto le gambe, non nel mezzo: così nessuna resta sepolta o per aria. */
  const dueGambe = (x, z, giro, w) => { const c = Math.cos(giro), s = Math.sin(giro), a = h(x + c * w, z - s * w), b = h(x - c * w, z + s * w), l = (a - b) / (2 * w), n = (h(x + s * 0.7, z + c * 0.7) - h(x - s * 0.7, z - c * 0.7)) / 1.4; return { y: (a + b) / 2, gx: l * c + n * s, gz: n * c - l * s } }
  const metti = (tipo, x, z, giro, altro = {}, r = 0.3) => { const q = { x, z, giro, da: [Math.sin(giro), Math.cos(giro)] }; posti[tipo].push(q); tutti.push([x, z]); const es = q.es = serie[tipo].metti({ x, z, y: h(x, z), giro, ...(GAMBE[tipo] ? dueGambe(x, z, giro, GAMBE[tipo]) : piano(x, z)), ...altro }); es.ost = r ? [Object.assign(S.ostacolo(x, z, r), { e: es })] : []; return q } // es: l'esemplare, per gli urti
  const discesa = piste.filter((p) => p.p.length > 1).map((p) => { let P = p.p; if (h(...P.at(-1)) > h(...P[0])) P = [...P].reverse(); const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { p, P, s, lunga: s.at(-1) } })
  /** Il punto a q metri dall'inizio, sul bordo destro (lato 1) o sinistro (−1). */
  const lungo = (D, q, fuori = 1.1, lato = 1) => { if (q < 0 || q > D.lunga) return null; let i = 1; while (i < D.s.length - 1 && D.s[i] < q) i++; const [ax, az] = D.P[i - 1], [bx, bz] = D.P[i], L = D.s[i] - D.s[i - 1] || 1, tx = (bx - ax) / L, tz = (bz - az) / L, t = q - D.s[i - 1], d = (D.p.w / 2 + fuori) * lato; return { x: ax + tx * t - tz * d, z: az + tz * t + tx * d, tx, tz, giro: Math.atan2(-tx, -tz) } }
  const fuoriPista = (s) => vicina(s.x, s.z).margine < -0.4
  const fatti = [], colore = (p) => COLORI[p.c] ?? COLORI.rossa
  for (const D of discesa) { // i cartelloni all'inizio, sul primo posto sgombro
    const { p } = D; if (!p.n || p.w < 26 || fatti.some(([n, a, b]) => n === p.n && Math.hypot(a - D.P[0][0], b - D.P[0][1]) < 250)) continue
    const s = [10, 28, 46, 66, 90].map((q) => lungo(D, q, 3.1)).find((s) => s && [-2.2, 0, 2.2].every((d) => sgombro(s.x - s.tz * d, s.z + s.tx * d, 6)) && fuoriPista({ x: s.x + s.tz * 2.2, z: s.z - s.tx * 2.2 })); if (!s) continue
    fatti.push([p.n, ...D.P[0]]); const es = metti('cartellone', s.x, s.z, s.giro, { stampa: stampaCartellone(p) }, 0).es; for (const l of [-1, 1]) es.ost.push(Object.assign(S.ostacolo(s.x + Math.cos(s.giro) * l * 1.78, s.z - Math.sin(s.giro) * l * 1.78, 0.4), { e: es }))
  }
  for (const D of discesa) for (let q = 90; sigla(D.p) && q < D.lunga; q += 140) { const s = lungo(D, q); if (s && sgombro(s.x, s.z) && fuoriPista(s)) metti('bollo', s.x, s.z, s.giro, { colore: colore(D.p), stampa: stampaBollo(D.p) }) }
  // i bivi: dove una pista comincia dentro un'altra, il segnale d'incrocio più a monte e le frecce subito prima
  const chi = (x, z, non) => { let m = null, b = 40; for (const D of discesa) if (D !== non && D.p.n && D.p.n !== non.p.n) for (let i = 1; i < D.P.length; i++) { const [ax, az] = D.P[i - 1], [bx, bz] = D.P[i], L = D.s[i] - D.s[i - 1] || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L))), d = Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z); if (d < b) { b = d; m = { D, q: D.s[i - 1] + t * L } } } return m }
  const frecce = (x, z, giro, lista) => { const g = metti('bivio', x, z, giro, {}, 0.35); g.es.con = lista.slice(0, 5).map(({ p, destra }, k) => serie[destra > 0 ? 'destra' : 'sinistra'].metti({ x, z, y: h(x, z) + 3.32 - k * 0.42, giro: giro + 0.05 * Math.sin(k * 4 + x), stampa: stampaFreccia(p, destra) })); return g }
  const verso = (giro, dx, dz) => (dx * Math.cos(giro) - dz * Math.sin(giro) > 0 ? 1 : -1) // la destra di chi legge
  for (const D of discesa) for (const [x, z, capo] of [[...D.P[0], 0], [...D.P.at(-1), 1]]) {
    if (!D.p.n || D.lunga < 120 || impianti.some((i) => Math.hypot(i.monte[0] - x, i.monte[1] - z) < 90 || Math.hypot(i.valle[0] - x, i.valle[1] - z) < 90)) continue
    const c = chi(x, z, D); if (!c) continue
    if (posti.avviso.every((q) => Math.hypot(q.x - x, q.z - z) > 160)) for (const [Z, q0] of [[c.D, c.q], ...(capo ? [[D, D.lunga]] : [])]) { const s = [48, 60, 38, 74].map((d) => lungo(Z, q0 - d)).find((s) => s && sgombro(s.x, s.z) && fuoriPista(s)); if (s) metti('avviso', s.x, s.z, s.giro, { stampa: stampaAvviso('incrocio') }) }
    if (capo || posti.bivio.some((q) => Math.hypot(q.x - x, q.z - z) < 120)) continue
    const s = [14, 22, 30, 8].flatMap((d) => [1, -1].map((l) => lungo(c.D, c.q - d, 1.6, l))).find((s) => s && sgombro(s.x, s.z) && fuoriPista(s)); if (!s) continue
    const [mx, mz] = D.P[Math.min(2, D.P.length - 1)], a = lungo(c.D, Math.min(c.D.lunga, c.q + 50), 0) ?? s; frecce(s.x, s.z, s.giro, [{ p: D.p, destra: verso(s.giro, mx - x, mz - z) }, { p: c.D.p, destra: verso(s.giro, a.x - x - (mx - x) * 0.4, a.z - z - (mz - z) * 0.4) === verso(s.giro, mx - x, mz - z) ? -verso(s.giro, mx - x, mz - z) : verso(s.giro, a.x - x, a.z - z) }])
  }
  // prima delle stazioni a valle si rallenta; vicino ai cannoni si sta attenti
  for (const i of impianti) { let m = null, b = 95; for (const D of discesa) if (D.lunga > 150) { const d = Math.hypot(D.P.at(-1)[0] - i.valle[0], D.P.at(-1)[1] - i.valle[1]); if (d < b) { b = d; m = D } } if (!m) continue; const s = [46, 58, 72, 90].flatMap((d) => [1, -1].map((l) => lungo(m, m.lunga - d, 2.4, l))).find((s) => s && [-1.8, 0, 1.8].every((d) => sgombro(s.x - s.tz * d, s.z + s.tx * d, 4)) && fuoriPista(s)); if (s) metti('striscione', s.x, s.z, s.giro, {}, 0.5) }
  for (const [n, c] of cannoni.entries()) if (n % 5 === 1) { const m = chi(c.x, c.z, { p: {} }); const s = m && [26, 34, 44].map((d) => lungo(m.D, m.q - d, 1.1, vicina(c.x, c.z).lat < 0 ? 1 : -1)).find((s) => s && sgombro(s.x, s.z, 9) && fuoriPista(s)); if (s) metti('avviso', s.x, s.z, s.giro, { stampa: stampaAvviso('neve') }) }
  // le insegne dei rifugi: sulla pista più vicina, poco prima di arrivarci
  for (const r of rifugi) { let m = null, b = 190; for (const D of discesa) for (let i = 1; i < D.P.length; i++) { const [x, z] = D.P[i], d = Math.hypot(x - r.x, z - r.z); if (d < b) { b = d; m = { D, q: D.s[i] } } } if (!m) continue
    const s = [70, 55, 90, 110, 40].flatMap((d) => [1, -1].map((l) => ({ ...lungo(m.D, m.q - d, 1.9, l), ok: m.q - d > 0 }))).find((s) => s.ok && s.x !== undefined && sgombro(s.x, s.z, 5) && fuoriPista(s)); if (s) metti('rifugio', s.x, s.z, s.giro, { stampa: stampaRifugio(r.nome, Math.round(Math.hypot(s.x - r.x, s.z - r.z) / 10) * 10) }, 0.9) }
  // attorno alle stazioni
  if (impianti.length) {
    const mappa = disegnaCartina(h, piste, impianti), led = disegnaLed(impianti)
    for (const imp of impianti) for (const capo of ['valle', 'monte']) {
      const L = Math.hypot(imp.monte[0] - imp.valle[0], imp.monte[1] - imp.valle[1]), v = capo === 'valle' ? -1 : 1, g = Math.atan2((imp.monte[0] - imp.valle[0]) / L * v, (imp.monte[1] - imp.valle[1]) / L * v), c = Math.cos(g), s = Math.sin(g), [ox, oz] = imp[capo], W = (a, b) => [ox + a * c + b * s, oz - a * s + b * c], h0 = h(ox, oz), usati = []
      const trova = (largo, lati, righe) => { for (const b of righe) for (const a of lati) { const Q = [-largo / 2, 0, largo / 2].map((d) => W(a + d, b)), H = Q.map((q) => h(...q)); if (Math.max(...H) - Math.min(...H) > 0.8 || Math.abs(H[1] - h0) > 1.3 || Q.some((q) => occupato(...q) || S.urto(...q)) || [[-1.6, 0], [1.6, 0], [0, 1.6], [0, -1.6]].some(([i, j]) => occupato(...W(a + i, b + j)))) continue; if (usati.some(([q, r, m]) => Math.abs(q - a) < (m + largo) / 2 + 0.6 && Math.abs(r - b) < 4)) continue; usati.push([a, b, largo]); const [x, z] = W(a, b); return { x, z, y: H[1], a, b } } return null }
      const unico = (tipo, q, giro, fa, piedi) => { const G = g + giro, C = Math.cos(G), Z = Math.sin(G); S.unico({ x: q.x, z: q.z, y: q.y, giro: G, r: 2.2, fa, suolo: (a, b) => h(q.x + a * C + b * Z, q.z - a * Z + b * C) - q.y, piedi }); posti[tipo].push({ x: q.x, z: q.z, da: [Math.sin(G), Math.cos(G)] }); tutti.push([q.x, q.z]) }
      const N = capo === 'valle' ? 0 : PI, m = trova(3.6, capo === 'valle' ? [9.5, -10.5, 12, -13, 15, -16] : [-8, 8.5, -11, 11, -14, 14], capo === 'valle' ? [15, 18, 21, 12] : [19, 22, 25, 16])
      if (m) unico('cartina', m, N - Math.sign(m.a) * 0.25 * (capo === 'valle' ? 1 : -1), (B) => bacheca(B, mappa), [[-1.76, 0, 0.45], [0, 0, 0.9], [1.76, 0, 0.45]])
      if (capo === 'valle') { const q = trova(2, [7.5, -8.5, 13.5, -14.5, 17, -18], [16, 19, 13, 22]); if (q) unico('led', q, -Math.sign(q.a) * 0.3, (B) => quadro(B, led), [[0, -0.14, 0.45]]); continue }
      const visti = new Set(), Q = discesa.filter((D) => D.p.n && Math.hypot(D.P[0][0] - ox, D.P[0][1] - oz) < 170).sort((a, b) => (b.p.r ? 1 : 0) - (a.p.r ? 1 : 0)).filter((D) => !visti.has(D.p.n) && visti.add(D.p.n)).slice(0, 5), q = Q.length && trova(1.8, [6.5, -6.5, 9, -9, 12, -12], [15, 18, 21, 24]); if (q) frecce(q.x, q.z, g + N, Q.map((D) => { const t = D.P[Math.min(3, D.P.length - 1)]; return { p: D.p, destra: verso(g + N, t[0] - q.x, t[1] - q.z) } }))
    }
  }
  return { posti, tutti, avvisa(tipo, x, z, giro) { if (sgombro(x, z, 12)) metti('avviso', x, z, giro, { stampa: stampaAvviso(tipo) }) } }
}
/** Per il banco di prova: un modello di serie con la sua stampa. */
export function* provaCartello(B, quale = 'bollo', p = { n: 'Enzian I', r: '11', c: 'rossa', p: [1, 2, 3] }) {
  const Z = { bollo: () => stampaBollo(p), cartellone: () => stampaCartellone(p), avviso: () => stampaAvviso('incrocio'), freccia: () => stampaFreccia(p, 1), insegna: () => stampaRifugio('Jaufenalm', 240) }[quale]?.(), v = B.v.bind(B)
  if (Z) B.v = (x, y, z, a, b, c, g, w, u, k, z0) => (B.t.segni & STAMPA && z0 ? v(x, y, z, a, b, c, g, w, z0.u0 + (z0.u1 - z0.u0) * u, z0.v0 + (z0.v1 - z0.v0) * k, Z) : v(x, y, z, a, b, c, g, w, u, k, z0))
  if (quale === 'freccia') { yield* paloBivio(B); B.qui([0, 3.32, 0], [], () => { for (const _ of freccia(1)(B)); }); return } if (quale === 'cartina') return yield* bacheca(B, disegnaCartina(() => 0, [p, { ...p, p: [[0, 0], [300, 400]] }].slice(1), [{ nome: 'Saxner', valle: [0, 0], monte: [200, 300] }])); if (quale === 'led') return yield* quadro(B, disegnaLed([{ nome: 'Saxner' }, { nome: 'Racines-Giovo' }, { nome: 'Enzian' }]))
  yield* { bollo, cartellone, avviso, insegna, striscione }[quale](B)
}
