// La biglietteria della stazione a valle, fra la cabinovia e la Ratschingser Stub'n, guardata in Street View: una lastra bianca col
// parapetto di vetro, sotto gli sportelli rientrati e la fascia delle cartine; a sinistra la scalinata con le due scale mobili e la
// parete di larice con gli oblò. Le masse semplici (che si vedono da lontano) stanno in stazioni.js, qui c'è tutto il resto.
import * as THREE from 'three'
import { H } from './scala-mobile.js'
import { vanoScale, SBARCO, TAGLIO } from './vano-scale.js'
import { attornoValle } from './attorno-valle.js'
import { materiali, faccia, cuscino, menuMuro, parapetto, rami } from './edile.js'

const PI = Math.PI
/** Misure comuni alle masse di stazioni.js: da x0 a x1, vano della scala fino a xs, fronte e retro, altezza della lastra. */
export const SALA = { x0: -11, x1: 8, xs: -2.6, zf: 10, zr: -10, muro: 6.2, scala: -3.4, h: H }

export function* biglietteria(C) {
  const M = materiali(), { x0, x1, xs, zf, muro, scala, h } = SALA, ferro = M.zinco, bianco = M.T('intonaco', 0xf6f5f1), bordo = h - 0.85, larice = M.T('legno', 0xb8743a, { vert: true, neve: 0 }), marmo = M.T('intonaco', 0xa6a49f, { neve: 0.1 })
  // la lastra: fronte bianco liscio, faretti sotto, parapetto di vetro sul bordo
  for (let x = x0 + 2; x < x1; x += 4.2) C.lume(x, bordo - 0.15, (muro + zf) / 2, 2.3, '#ffe6c8', { giu: 1, forza: 1.25 })
  C.in(1, () => { for (let x = x0 + 1.2; x < x1; x += 1.7) for (let z = muro + 0.9; z < zf; z += 1.5) C.tondo([x, bordo - 0.012, z], [x, bordo + 0.02, z], 0.08, M.luce, 8, 0.08) })
  for (let x = x0 + 0.1; x < x1 - 0.2; x += 1.9) { const b = Math.min(x + 1.86, x1 - 0.1); C.quad(M.lastra, [x, h + 0.1, zf - 0.1], [b, h + 0.1, zf - 0.1], [b, h + 1.02, zf - 0.1], [x, h + 1.02, zf - 0.1]); C.scatola(0.04, 1.05, 0.05, ferro, x, h + 0.5, zf - 0.14) }
  C.asta([x0, h + 1.06, zf - 0.12], [x1, h + 1.06, zf - 0.12], 0.05, 0.05, ferro)
  for (const x of [x0, x1]) { C.asta([x, h + 1.06, zf - 0.12], [x, h + 1.06, 0], 0.05, 0.05, ferro); for (let z = zf - 0.2; z > 0.5; z -= 1.9) C.quad(M.lastra, [x, h + 0.1, z - 1.84], [x, h + 0.1, z], [x, h + 1.02, z], [x, h + 1.02, z - 1.84]) }
  for (const [x, z, r] of [[1.0, zf - 0.7, 0.11], [5.6, zf - 0.7, 0.11], ...[[-0.3, 0.5], [0.1, 0.5], [-0.3, 1.1], [0.1, 1.1]].map(([a, b]) => [xs + a, zf - b, 0.085])]) C.tondo([x, -0.4, z], [x, bordo, z], r, ferro, 16)
  yield
  // la sala: gli sportelli in nicchia, la mensola, la fascia delle cartine, le finestre a nastro sopra
  C.entro((xs + x1) / 2, 0, muro, 0, () => {
    const L = x1 - xs
    faccia(C, M, { w: L, y0: 0, cima: [[-L / 2, bordo], [L / 2, bordo]], fasce: [{ a: null, m: bianco, sp: 0.04 }], ap: [{ x: -0.7, y: 1.02, w: L - 2.6, h: 1.15, tipo: 'buia', p: 2.3, spalla: bianco }, { x: L / 2 - 0.75, y: 0.02, w: 1.1, h: 2.2, tipo: 'porta', m: M.antracite, vetro: false }, { x: 0, y: 4.05, w: L - 0.8, h: 1.1, tipo: 'buia', p: 1.1, spalla: M.antracite }] })
    // il nastro di vetri scuri lassù, la fascia grigia di pannelli dietro ai quadri, il fronte scuro sotto la mensola, il pannello dei servizi
    { const n = 7, W = L - 0.8, F = -0.06, no = (h, b = 'tinta') => M.T(b, h, { neve: 0, mosso: 0.02 }), gr = no(0xc6c8c4), nr = no(0x2b3036, 'metallo'); for (let k = 0; k <= n; k++) C.asta([-W / 2 + k * W / n, 4.05, F], [-W / 2 + k * W / n, 5.15, F], 0.05, 0.09, nr, [0, 0, 1]); C.quad(no(0x1a2129, 'metallo'), [-W / 2, 4.05, F - 0.03], [W / 2, 4.05, F - 0.03], [W / 2, 5.15, F - 0.03], [-W / 2, 5.15, F - 0.03]); for (const y of [4.08, 5.12]) C.asta([-W / 2, y, F], [W / 2, y, F], 0.06, 0.09, nr, [0, 0, 1])
      for (let k = 0; k < n; k++) C.quad(M.lastra, [-W / 2 + k * W / n, 4.08, F], [-W / 2 + (k + 1) * W / n, 4.08, F], [-W / 2 + (k + 1) * W / n, 5.12, F], [-W / 2 + k * W / n, 5.12, F]);
      const q = 7, w = (L - 0.12) / q; for (let k = 0; k < q; k++) C.scatola(w - 0.01, 1.66, 0.024, gr, -L / 2 + 0.06 + (k + 0.5) * w, 3.17, 0.03)
      const a = -0.7 - (L - 2.6) / 2 - 0.1, b = a + L - 2.4, m = 6; for (let k = 0; k < m; k++) C.scatola((b - a) / m - 0.012, 0.86, 0.03, nr, a + (k + 0.5) * (b - a) / m, 0.53, 0.055); C.scatola(b - a, 0.1, 0.05, M.inox, (a + b) / 2, 0.06, 0.07)
      C.entro(L / 2 - 0.75, 3.17, 0.07, 0, () => { C.scatola(0.86, 1.5, 0.02, M.bianco, 0, 0, 0); C.in(1, () => { const s = no(0x23282d); C.scritta('WC', 0.42, 0, 0.5, 0.013, { colore: '#23282d', alto: 0.24 }); for (const [x, g] of [[-0.17, 0], [0.17, 1]]) { C.tondo([x, 0.2, 0.01], [x, 0.2, 0.016], 0.05, s, 16); C.scatola(0.1, 0.2, 0.006, s, x, 0.03, 0.013); if (g) C.quad(s, [x - 0.11, -0.12, 0.017], [x + 0.11, -0.12, 0.017], [x + 0.045, 0.1, 0.017], [x - 0.045, 0.1, 0.017]); for (const l of [-1, 1]) C.scatola(0.035, 0.2, 0.006, s, x + l * 0.028, -0.17, 0.013) } C.scritta('Deposito sci', 0.6, 0, -0.42, 0.013, { colore: '#23282d', alto: 0.085 }); C.scritta('Skidepot', 0.42, 0, -0.55, 0.013, { colore: '#23282d', alto: 0.075 }) }) }) }
    const a = -0.7 - (L - 2.6) / 2, n = 6, p = (L - 2.6) / n
    const nudo = (h) => M.T('tinta', h, { neve: 0 }), b = a + n * p, FO = -2.285, fondo = M.T('intonaco', 0xeee8d8, { neve: 0 }), chiaro = M.T('legno', 0xc99a62, { neve: 0 })
    // dietro i vetri c'è l'ufficio vero: pavimento, soffitto con le luci, scaffali, banchi e chi ci lavora
    C.quad(fondo, [a, 0.98, FO], [b, 0.98, FO], [b, 2.3, FO], [a, 2.3, FO]); C.quad(nudo(0x6a6258), [a, 1.03, -0.5], [b, 1.03, -0.5], [b, 1.03, FO], [a, 1.03, FO])
    C.scatola(b - a, 0.055, 0.42, M.inox, (a + b) / 2, 1.05, 0.10); C.scatola(b - a, 0.09, 0.02, M.inox, (a + b) / 2, 1.01, 0.305); C.scatola(b - a, 0.05, 0.62, chiaro, (a + b) / 2, 1.05, -0.62)
    C.in(1, () => {
      const F = -0.22, su = 2.14, gi = 1.10, AL = M.zinco, NE = M.antracite
      C.lista([a, su, F], [b, su, F], 0.07, 0.09, AL); C.lista([a, gi, F], [b, gi, F], 0.05, 0.09, AL)
      for (let k = 0; k <= n; k++) C.asta([a + k * p, gi, F + 0.03], [a + k * p, su, F + 0.03], 0.085, 0.10, AL, [0, 0, 1])
      for (let k = 0; k < n; k++) { const x = a + (k + 0.5) * p, w = p / 2 - 0.05
        // due lastre col montante sottile, il passadenaro, l'interfono forato, il lettore di carte sul suo gambo, lo schermo girato verso chi compra
        C.quad(M.lastra, [x - w, gi + 0.17, F], [x + w, gi + 0.17, F], [x + w, su, F], [x - w, su, F]); C.asta([x - w, gi + 0.17, F + 0.01], [x + w, gi + 0.17, F + 0.01], 0.022, 0.03, AL); C.scatola(0.44, 0.015, 0.3, M.inox, x - 0.06, 1.086, F + 0.02)
        C.tondo([x - 0.06, 1.62, F + 0.005], [x - 0.06, 1.62, F + 0.022], 0.062, NE, 20); for (let q = 0; q < 6; q++) C.tondo([x - 0.06 + 0.032 * Math.cos(q * 1.047), 1.62 + 0.032 * Math.sin(q * 1.047), F + 0.02], [x - 0.06 + 0.032 * Math.cos(q * 1.047), 1.62 + 0.032 * Math.sin(q * 1.047), F + 0.026], 0.008, AL, 6)
        C.tondo([x + 0.36, 1.08, 0.08], [x + 0.36, 1.20, 0.08], 0.013, NE, 8); C.scatola(0.082, 0.03, 0.155, NE, x + 0.36, 1.225, 0.10, 0.6); C.scatola(0.06, 0.006, 0.05, M.luce, x + 0.36, 1.252, 0.075, 0.6); C.scatola(0.058, 0.006, 0.06, nudo(0xd8dadc), x + 0.36, 1.217, 0.135, 0.6)
        C.scatola(0.34, 0.215, 0.02, NE, x + 0.30, 1.47, F - 0.10, 0, 0.25); C.quad(M.luce, [x + 0.145, 1.375, F - 0.045], [x + 0.455, 1.375, F - 0.122], [x + 0.455, 1.565, F - 0.122], [x + 0.145, 1.565, F - 0.045]); C.tondo([x + 0.3, 1.08, F - 0.13], [x + 0.3, 1.37, F - 0.12], 0.016, NE, 8)
        C.scatola(0.48, 0.30, 0.03, NE, x - 0.22, 1.42, -0.72, 0, PI - 0.3); C.scatola(0.05, 0.22, 0.05, NE, x - 0.22, 1.2, -0.72); C.scatola(0.36, 0.02, 0.13, NE, x - 0.18, 1.085, -0.88); C.scatola(0.20, 0.10, 0.22, nudo(0xcfd3d6), x + 0.42, 1.12, -0.68) // tastiera, schermo di spalle, stampante dei pass
        C.scatola(0.14, 0.20, 0.012, nudo([0x2456a8, 0xb3282a, 0x2a7d4f][k % 3]), x - 0.52, 1.2, F - 0.05, -0.25); C.scritta(String(k + 1), 0.15, x, 2.03, F + 0.05, { colore: '#14336b', alto: 0.15 })
        for (let q = 0; q < 3; q++) C.scatola(1.0, 0.022, 0.24, chiaro, x, 1.2 + q * 0.31, FO + 0.13); for (let q = 0; q < 9; q++) C.scatola(0.07, 0.17 + 0.07 * ((q * 5 + k) % 3) / 2, 0.17, nudo([0x35507a, 0xb8b2a4, 0x8e2f2f, 0x4d6b52, 0xd9d4c6][(q * 3 + k) % 5]), x - 0.42 + (q % 5) * 0.2, 1.31 + Math.floor(q / 5) * 0.31, FO + 0.13)
        C.scatola(0.9, 0.02, 0.16, M.luce, x, 2.15, -1.3)
      }
      for (const [k, giro, chi] of [[0, 0.1, 433], [2, -0.12, 695], [3, 0.05, 357], [5, 0.15, 603]]) C.persona(a + (k + 0.45) * p, 0.02, -1.22, chi, false, giro) // chi: numeri di gente col berretto, senza casco né sci
      // le transenne delle code
      for (let k = 0; k <= n; k++) { const x = a + k * p; for (const z of [0.55, 1.75]) C.tondo([x, -0.1, z], [x, 0.98, z], 0.022, M.inox, 6); C.asta([x, 0.98, 0.55], [x, 0.98, 1.75], 0.04, 0.04, M.inox); C.asta([x, 0.5, 0.55], [x, 0.5, 1.75], 0.025, 0.025, M.inox) }
      // le cornici dei quadri (i fogli li appende quadri-biglietteria.js) coi faretti a collo d'oca che li illuminano
      for (const [u, w] of [[0.60, 1.05], [1.78, 1.05], [3.64, 2.42], [5.92, 1.71]]) { const x = a + u, y = 3.17, s = 0.75; C.scatola(w + 0.02, 1.52, 0.04, M.antracite, x, y, 0.064)
        for (const l of [-1, 1]) { C.smussa([x + l * (w / 2 + 0.03), y - s - 0.06, 0.08], [x + l * (w / 2 + 0.03), y + s + 0.06, 0.08], 0.06, 0.085, ferro, 0.008, [0, 0, 1]); C.smussa([x - w / 2, y + l * (s + 0.03), 0.08], [x + w / 2, y + l * (s + 0.03), 0.08], 0.085, 0.06, ferro, 0.008) }
        for (const l of w > 2 ? [-0.7, 0, 0.7] : w > 1.2 ? [-0.45, 0.45] : [0]) { C.tondo([x + l, y + s + 0.05, 0.06], [x + l, y + s + 0.09, 0.30], 0.012, M.antracite, 6); C.tondo([x + l, y + s + 0.10, 0.27], [x + l, y + s + 0.03, 0.36], 0.05, M.antracite, 12, 0.062); C.tondo([x + l, y + s + 0.033, 0.355], [x + l, y + s + 0.028, 0.361], 0.05, M.luce, 12) } }
    })
  })
  yield
  // il vano della scala: trentasei gradini di pietra col corrimano, due scale mobili coi fianchi di vetro, la parete di larice cogli oblò
  const G = 36, z0 = zf - 2.6, dz = (z0 - scala - 0.6) / G, dy = h / G, xm = x0 + 4.1
  for (let k = 0; k < G; k++) C.scatola(xm - x0 - 0.2, dy + 0.02, dz + 0.03, marmo, (x0 + xm) / 2, dy * (k + 0.5), z0 - dz * (k + 0.5))
  const sali = (x, z) => [x, h * (z0 - z) / (z0 - scala - 0.6), z], fondo = scala + 0.6
  for (const x of [x0 + 0.24, (x0 + xm) / 2, xm - 0.1]) { const A = sali(x, z0), B = sali(x, fondo); C.asta([x, 0.95, z0], [x, B[1] + 0.95, fondo], 0.05, 0.05, M.inox); C.in(1, () => { for (let k = 0; k <= 5; k++) { const z = z0 + (fondo - z0) * k / 5, [, y] = sali(x, z); C.tondo([x, y, z], [x, y + 0.95, z], 0.022, M.inox, 6) } }); void A }
  C.scatola(xm-x0,.18,fondo-SBARCO,marmo,(x0+xm)/2,h-.09,(SBARCO+fondo)/2)
  vanoScale(C,M,SALA)
  C.entro(x0, 0, 0, PI / 2, () => { // la parete di larice (guarda la scala)
    const a = -zf + 0.6, b = -scala; C.quad(larice, [a, 0, 0.06], [b, 0, 0.06], [b, bordo, 0.06], [a, bordo, 0.06])
    C.in(1, () => { for (let u = a + 0.12; u < b; u += 0.24) C.lista([u, 0.02, 0.07], [u, bordo, 0.07], 0.035, 0.03, larice); for (const [u, v, r] of [[a + 2.0, 4.0, 0.55], [a + 4.3, 3.1, 0.34], [a + 6.0, 3.5, 0.5]]) { C.tondo([u, v, 0.04], [u, v, 0.14], r, M.antracite, 24); C.tondo([u, v, 0.1], [u, v, 0.145], r * 0.84, M.T('metallo', 0x1a222b, { neve: 0 }), 24) } })
  })
  // La luce entra dal vano ritagliato nel solaio e nel manto di neve.
  yield
  // davanti: la bacheca di legno col tettuccio, la torretta tonda del benvenuto, i cestini
  C.entro(x1 - 0.9, 0, zf - 0.4, 0, () => { for (const l of [-1, 1]) C.scatola(0.12, 2.6, 0.12, M.scuro, l * 0.72, 1.2, 0); C.scatola(1.5, 1.3, 0.1, M.scuro, 0, 1.45, 0); menuMuro(C, M, 0, 0.94, 0.03, 'carta', 0.72); for (const l of [-1, 1]) C.asta([l * 1.0, 2.35, 0.05], [0, 2.85, 0.05], 0.7, 0.07, M.scandoleScure); cuscino(C, M, 1.5, 0.2, 0.7, 0, 2.62, 0.05) })
  C.entro(-1.6, 0, zf + 2.2, 0, () => { const fumo = M.T('metallo', 0x3a4149); C.tondo([0, -0.4, 0], [0, 4.7, 0], 0.13, M.T('metallo', 0x59616a), 20); C.tondo([0, 0.3, 0], [0, 1.9, 0], 0.3, M.T('metallo', 0x858b91), 28); for (const y of [0.3, 1.1, 1.9]) C.tondo([0, y - 0.015, 0], [0, y + 0.015, 0], 0.308, ferro, 28); C.tondo([0, 4.6, 0], [0, 6.3, 0], 0.78, fumo, 32); C.tondo([0, 6.3, 0], [0, 6.36, 0], 0.82, ferro, 26); C.tondo([0, 4.56, 0], [0, 4.62, 0], 0.82, ferro, 26); cuscino(C, M, 1.35, 0.2, 1.35, 0, 6.33, 0)
    C.scritta('Willkommen', 1.25, 0, 5.98, 0.8, { colore: '#f4f6f8', alto: 0.17 }); C.scritta('Benvenuti', 1.1, 0, 4.92, 0.8, { colore: '#f4f6f8', alto: 0.17 }); const co = (h) => M.T('tinta', h, { neve: 0 }); C.quad(co(0x3f86bd), [-0.42, 5.2, 0.8], [0.02, 5.2, 0.81], [-0.2, 5.72, 0.805], [-0.2, 5.72, 0.805]); C.quad(co(0xc93a30), [-0.12, 5.2, 0.815], [0.44, 5.2, 0.81], [0.16, 5.84, 0.815], [0.16, 5.84, 0.815]) })
  yield
  // verso la Stub'n: la pietra chiara a mosaico della casa accanto continua fin qui, con l'arcata, la balconata e la sala dietro
  C.entro(x1, 0, 0, PI / 2, () => {
    const pietra = M.T('pietra', 0xffffff), p = 1.15, a = -(muro - 0.7), b = 9.9, L = b - a, m = (a + b) / 2, H = h + 0.12, archi = [-L / 2 + 3.1, L / 2 - 4.2]; pietra.c = new THREE.Color(1.75, 1.66, 1.5)
    C.entro(m, 0, p, 0, () => {
      faccia(C, M, { w: L, y0: -0.6, cima: [[-L / 2, H], [L / 2, H]], fasce: [{ a: null, m: pietra, sp: 0.02 }], ap: archi.map((x) => ({ x, y: 0, w: 3.9, h: 5.0, tipo: 'buia', arco: 0.62, p: p - 0.06, spalla: pietra })) })
      for (const [k, x] of archi.entries()) C.entro(x, 0, -p + 0.4, 0, () => {
        faccia(C, M, { w: 3.9, y0: 0, cima: [[-1.95, 5.0], [1.95, 5.0]], fasce: [{ a: null, m: M.panna }], ap: [k ? { x: 0, y: 0.05, w: 1.9, h: 2.2, tipo: 'porta', doppia: true, m: M.scuro, cornice: M.scuro } : { x: 0, y: 0.4, w: 3.0, h: 1.9, tipo: 'vetrata', n: 3, telaio: M.bianco, luce: true }, { x: 0, y: 3.05, w: 2.6, h: 1.5, tipo: 'vetrata', n: 3, telaio: M.telaioLegno, luce: !k }] })
        C.scatola(3.88, 0.24, 0.62, M.scuro, 0, 2.62, 0.33); parapetto(C, M, [[-1.94, 0.62], [1.94, 0.62]], 2.74, { m: M.miele, legno: M.miele, alto: 0.95, taglio: 'fessure', neve: false }); C.in(1, () => rami(C, M, -1.7, 1.7, 3.78, 0.69))
      })
    })
    for (const u of [a, b]) C.quad(pietra, ...((q) => (u === a ? q : q.reverse()))([[u, -0.6, 0], [u, -0.6, p + 0.02], [u, H, p + 0.02], [u, H, 0]]))
    C.scatola(L + 0.16, 0.12, p + 0.12, M.lastre, m, H + 0.05, p / 2 + 0.02); cuscino(C, M, L - 0.2, 0.2, p - 0.2, m, H + 0.1, p / 2)
  })
  yield* attornoValle(C, M)
  // le tre bandiere a vela lungo la strada, azzurre e senza scritte, e le sdraio di legno davanti alla sala
  for (const [k, H] of [4.6, 4.1, 3.6].entries()) C.entro(x1 + 1.2 + k * 1.7, 0, zf + 8.2, 0.5 + 0.25 * k, () => {
    const B = 8, x = (t) => 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7 * (1 - 0.35 * t), y = (t) => 0.55 + (H - 0.55) * t, z = (t, u) => 0.09 * Math.sin(t * 6 + k) * u, tela = M.T('tinta', 0x3f5fae, { neve: 0 })
    C.tondo([0, -0.5, 0], [0, H + 0.02, 0], 0.028, M.bianco, 6, 0.012); C.in(1, () => { for (let i = 0; i < B; i++) { const t = i / B, e = (i + 1) / B, q = [[0, y(t), 0], [x(t), y(t) - 0.12, z(t, 1)], [i === B - 1 ? 0.02 : x(e), y(e) - 0.12, z(e, 1)], [0, y(e), 0]]; C.quad(tela, ...q); C.quad(tela, ...q.reverse()) } })
  })
  C.in(2, () => { for (const [x, g] of [[x1 + 1, 0.25], [x1 + 2.2, -0.2], [x1 + 3.4, 0.1]]) C.entro(x, 0.393, zf + 0.9, g, () => { const tela = M.T('tinta', 0xe9e2cf, { neve: 0 }); for (const l of [-0.3, 0.3]) { C.asta([l, 0.02, 0.55], [l, 0.95, -0.45], 0.05, 0.035, M.miele); C.asta([l, 0.02, -0.5], [l, 0.62, 0.35], 0.05, 0.035, M.miele) } C.asta([-0.3, 0.95, -0.45], [0.3, 0.95, -0.45], 0.05, 0.04, M.miele); C.asta([-0.3, 0.4, 0.42], [0.3, 0.4, 0.42], 0.05, 0.04, M.miele); const q = [[-0.27, 0.42, 0.42], [0.27, 0.42, 0.42], [0.27, 0.36, 0.0], [-0.27, 0.36, 0.0]], r = [[-0.27, 0.36, 0], [0.27, 0.36, 0], [0.27, 0.95, -0.44], [-0.27, 0.95, -0.44]]; for (const v of [q, r]) { C.quad(tela, ...v); C.quad(tela, ...v.reverse()) } }) })
  C.impronta((xs + x1 + 1.2) / 2, (muro - 10) / 2, x1 + 1.2 - xs, muro + 10); C.impronta((x0 + xs) / 2, -6.7, xs - x0, 6.6)
  // la sala e il piede delle scale stanno sotto la lastra: lì la neve entra solo dal bordo e muore
  C.impronta((x0 + x1) / 2, (scala + zf + 2.4) / 2, x1 - x0 + 3, zf + 2.4 - scala, 0, true)
}
/** Le masse per stazioni.js: si vedono da ogni distanza e fanno da muri alla versione vicina. */
export function massa(scatola) {
  const { x0, x1, xs, zf, zr, muro, scala, h } = SALA, S = (a, b, y0, y1, c, d) => [scatola(b - a, y1 - y0, d - c, 0.02), (a + b) / 2, (y0 + y1) / 2, (c + d) / 2]
  // Sotto la scalinata rimane il cuneo continuo di calcestruzzo.
  const rampa = new THREE.BufferGeometry(), z0 = zf-2.62
  const q = [x0+.02,xs-.02].flatMap(x=>[[x,-.5,z0],[x,-.5,scala],[x,h-.15,scala]])
  rampa.setAttribute('position',new THREE.Float32BufferAttribute(q.flat(),3))
  rampa.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(12).fill(0),2))
  rampa.setIndex([0,5,2,0,3,5,0,2,1,3,4,5])
  rampa.computeVertexNormals()
  const bianco = [
    S(xs,x1,-.6,.98,zr,muro-.62), S(xs,x1,2.3,h-.8,zr,muro-.62), S(xs,x1,.98,2.3,zr,muro-2.32), S(xs,xs+.6,.98,2.3,muro-2.32,muro-.62), S(x1-2.02,x1,.98,2.3,muro-2.32,muro-.62), S(x0,xs,-.6,h-.8,zr,scala),
    S(xs,x1,h-.85,h,zr,zf), S(x0,xs,h-.85,h,TAGLIO,zf),
    S(x0,xs,h-.85,h,zr,SBARCO), S(x0,xs,h-.8,h-.145,SBARCO,scala),
    S(x0-.3,x0,-.6,h,scala,zf-.6),
    S(xs,xs+.25,-.6,h-.8,muro,zf-1.8),
    S(xs-.77,xs,-.6,h-.85,scala,zf-1.75),
  ]
  const neve = [
    S(xs+.05,x1-.4,h,h+.16,zr+.4,zf-.6),
    S(x0+.4,xs+.05,h,h+.16,TAGLIO+.12,zf-.6),
    S(x0+.4,xs+.05,h,h+.16,zr+.4,SBARCO-1.61),
  ]
  return { bianco, grigio:[[rampa,0,0,0]], neve }
}
