import { boccoli, RICCI } from './ricci.js'
import { radiciFini, sfila, pesoBarba, dietroOrecchio, liberaOrecchio, piegaFascio, cadutaLunga } from './filamenti.js'
import { BARBE, tagliBarba } from './barbe.js'
import { posaSuTesta, guida, ricampiona, vesti as vestiTesta, FOLTO } from './chiome.js'
import { attornoOrecchio, VESTE_ORECCHIO } from './orecchio.js'
import { teloSciolto, teloRaccolto, teloCorto, massa } from './telo-capelli.js'
import { CORTI, regolaCorta } from './tagli-corti.js'
import { basette, contorno, legame, pettinaBarba, capelliSciolti } from './pettine.js'
// Capelli, barbe e sopracciglia a ciocche: nastri sottili piantati sulla pelle e pettinati lungo la testa. Nessun modello scaricato: nascono dal codice, una volta per taglio.
// Escono nello stesso formato dei pezzi di persone-corpo.js, quindi entrano nella maglia di ciascuno: stesso materiale, nessuna chiamata in più.
// Per aggiungere un taglio: una voce in TAGLI. Per usarne uno: capi.push({ n: 'lunghi', posto: POSTO.capelli, disegno: DISEGNO.ciocche, testa: 'tu' | 'maestro', seme }).
const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v) }
export const onda = (x, y, z) => Math.sin(x * 61 + z * 23) * .5 + Math.sin(y * 47 + x * 31 + 1.7) * .3 + Math.sin(z * 53 - y * 29 + 4.1) * .4   // la stessa per ciocche vicine: le tiene insieme
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const SCALA = 2.2 / 32767, PASSO = 22, TESTA = 13, COLLO = 12, SCHIENA = 11, MANDIBOLA = 52

// ───────── Il cranio: una forma liscia, la stessa a cui persone-corpo.js arrotonda le teste
export const CRANI = { tu: { x: .0885, y: .1035, dietro: .1095, davanti: .1115 }, maestro: { x: .0845, y: .1025, dietro: .0975, davanti: .1125 } }
const CX = 0, CY = 1.703, CZ = .012, E = 2.3
/** Quanto dista dal centro la superficie del cranio nella direzione u (unitaria). */
export function raggio(u, c) { const y = u[1] > 0 ? c.y : c.y * 1.12; return Math.pow(Math.pow(Math.abs(u[0]) / c.x, E) + Math.pow(Math.abs(u[1]) / y, E) + Math.pow(Math.abs(u[2]) / (u[2] < 0 ? c.dietro : c.davanti), E), -1 / E) }
export function sulCranio(p, c) { const u = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), r = raggio(u, c); return [CX + u[0] * r, CY + u[1] * r, CZ + u[2] * r] }
export function normaleCranio(p, c) { const x = p[0] - CX, y = p[1] - CY, z = p[2] - CZ, f = (v, r) => Math.sign(v) * Math.pow(Math.abs(v) / r, E - 1) / r; return uni([f(x, c.x), f(y, y > 0 ? c.y : c.y * 1.12), f(z, z < 0 ? c.dietro : c.davanti)]) }
/** L'attaccatura dei capelli: altezza sotto cui, a quell'angolo (gradi dal naso), la pelle è nuda. La rasatura dipinta la legge da qui, punto per punto (persone-corpo.js, quarto numero della normale). */
export function attaccatura(an, stempio = 0) {
  // più bassa di prima e mai diritta: rientra e sporge di uno o due millimetri
  if (stempio < 0 && an < 83) { const y = 1.7372 + .0016 * Math.sin(an * .37 + 1) + .0010 * Math.sin(an * .93) - .0227 * S(2, 58, an) /* ad arco: diritta fino alla tempia sembrava una scodella */; return an < 58 ? y : mis(mis(y, 1.6830, S(56, 73, an)), 1.7005, S(74, 83, an)) } // BASSA: chi li ha tirati su ha la fronte un dito più bassa, le tempie tonde e una basetta corta
  if (an < 50) return 1.7462 + .003 * Math.cos(an * .1) + .0013 * Math.sin(an * .37 + 1) + .0008 * Math.sin(an * .93) + stempio * .030 * S(10, 34, an) - .024 * S(32, 50, an) * (1 - stempio * .5)
  if (an < 65) return mis(1.7245 + stempio * .042, 1.664, S(50, 65, an)); if (an < 98) return mis(1.664, 1.7005, S(73, 83, an))
  return mis(1.7005, 1.588, S(96, 122, an))
}
export const angolo = (p) => Math.abs(Math.atan2(p[0], p[2] - .008)) * 180 / PI

// ───────── I nastri
export class Nastri {
  constructor() { this.P = []; this.N = []; this.T = []; this.U = []; this.O = []; this.W = []; this.I = []; this.rado = 1; this.conta = 0 /* rado: quota di fili tenuta sul telefono */ }
  get triangoli() { return this.I.length / 3 }
  /** Una ciocca: pt i punti dalla radice alla punta, no la direzione «fuori» a ogni punto, w(t) la mezza larghezza. tinta 0..4 dentro il posto dei capelli; seme 0..31; molle 0..15: quanto la muove il vento. */
  ciocca(pt, no, w, { tinta = 0, seme = 0, molle = 0, storta = 0, ossa = null, tonda = .30, da = 0, fino = 1 /* 1 = la punta si sfila; meno = resta piena, legata nel nastro */ } = {}) {
    if (this.rado < 1) { if (caso(this.conta++, 78) > this.rado) return; const w0 = w, p = Math.pow(this.rado, -.6); w = (t) => w0(t) * p }
    const n = pt.length, v0 = this.P.length / 3, largo = 2 * Math.max(w(.12), w(.35), w(.6))
    seme = (largo < .0012 ? 0 : largo < .0036 ? 8 : largo < .0100 ? 16 : 24) + Math.floor(seme) % 8 // quanti capelli ci stanno: 5, 12, 34, 64 (persone-corpo.js li disegna così)
    const fine = this.fine && tinta !== 1 && n > 2 && n <= 30
    let lato = null
    for (let i = 0; i < n; i++) {
      const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n - 1, i + 1)], t = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let s = uni(cro(t, no[i]));
      const k = i / (n - 1), giro = storta + (fine ? .21*k*Math.sin(k*5.2+seme) : 0)
      if (giro) { const c = Math.cos(giro), q = Math.sin(giro), f = cro(s, t); s = uni([s[0] * c + f[0] * q, s[1] * c + f[1] * q, s[2] * c + f[2] * q]) }
      // Se la curva sfiora la normale, evita di scambiare i due lembi.
      if (fine && lato && pun(s,lato)<0) s=[-s[0],-s[1],-s[2]]
      lato=s
      const rastrema = !fine ? 1 : this.fine.folta ? .94-.73*S(.36,1,k) : this.fine.barba ? .85-.40*S(.49,1,k) : (.70+.30*S(0,.23,k))*(1-.79*S(.57,1,k))
      const g0 = cro(s, t), dr = pun(no[i], t), fu = uni([no[i][0] - t[0] * dr, no[i][1] - t[1] * dr, no[i][2] - t[2] * dr]), sg = pun(g0, fu) < 0 ? -.3 : .3, f = uni([fu[0] + g0[0] * sg, fu[1] + g0[1] * sg, fu[2] + g0[2] * sg]) /* la luce segue la testa, non la torsione di ogni nastro */, m = w(k)*rastrema, v = da + (fino - da) * k, os = ossa ? ossa(pt[i], k) : null
      for (const l of [-1, 1]) { this.P.push(pt[i][0] + s[0] * m * l, pt[i][1] + s[1] * m * l, pt[i][2] + s[2] * m * l); const q = uni([f[0] + s[0] * tonda * l, f[1] + s[1] * tonda * l, f[2] + s[2] * tonda * l]); this.N.push(q[0], q[1], q[2]); this.T.push(tinta); this.U.push((seme + .02 + .96 * (l > 0 ? 1 : 0)) / 32, (molle + .01 + .98 * v) / 16); this.O.push(...(os ? os[0] : [TESTA, 0, 0, 0])); this.W.push(...(os ? os[1] : [255, 0, 0, 0])) }
      if (i) { const q = v0 + i * 2; this.I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q) }
    }
    if(fine) sfila(this,pt,no,seme,molle,ossa,da,v0)
  }
  /** Nel formato di persone.bin. */
  pezzo(strato = 7) {
    const n = this.P.length / 3, b = new ArrayBuffer(n * PASSO), i16 = new Int16Array(b), u16 = new Uint16Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b), q = 1 / SCALA
    for (let i = 0; i < n; i++) { const o = i * PASSO, h = o >> 1; for (let a = 0; a < 3; a++) { i16[h + a] = Math.round(this.P[i * 3 + a] * q); i8[o + 6 + a] = Math.round(this.N[i * 3 + a] * 127) } u8[o + 9] = this.T[i]; u16[h + 5] = this.U[i * 2] * 65535; u16[h + 6] = this.U[i * 2 + 1] * 65535; for (let a = 0; a < 4; a++) { u8[o + 14 + a] = this.O[i * 4 + a]; u8[o + 18 + a] = this.W[i * 4 + a] } }
    return { i16, i8, u8, i: n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), v0: 0, n, i0: 0, m: this.I.length, strato }
  }
}

// ───────── Il pettine: da una radice sulla pelle, la ciocca segue la testa e poi cade
/** Quanto spazio serve attorno all'asse del collo perché i capelli stiano fuori da collo, bavero e spalle. */
export const attorno = (y, dietro) => y > 1.60 ? 0 : mis(mis(.074, .098, S(1.60, 1.53, y)), dietro ? .150 : .158, S(1.53, 1.42, y))
export function pettina(da, lungo, passi, corrente, alza, c, fine = 0, viso = false) {
  const pt = [da], no = [normaleCranio(da, c)]; let p = da, h = 0; const ds = lungo / (passi - 1)
  if (fine === 2) { const n0 = no[0]; for (let i = 1; i < passi; i++) { const t = i / (passi - 1); let d = corrente(p, t, n0); const k = pun(d, n0); d = uni([d[0] - k * n0[0], d[1] - k * n0[1], d[2] - k * n0[2]]); p = [p[0] + d[0] * ds, p[1] + d[1] * ds, p[2] + d[2] * ds]; h = alza(t); const n = p[1] > 1.69 ? normaleCranio(p, c) : n0, b = p[1] > 1.69 ? sulCranio(p, c) : p; pt.push([b[0] + n[0] * h, b[1] + n[1] * h, b[2] + n[2] * h]); no.push(n) } return [pt, no] } // i corti stanno sulla pelle: niente bavero da scavalcare
  for (let i = 1; i < passi; i++) {
    const t = i / (passi - 1), n = no[i - 1], ds = lungo / (passi - 1) * mis(.30, 1.70, (i - 1) / Math.max(1, passi - 2)); let d = corrente(p, t, n); const k = pun(d, n); if (k < 0) d = [d[0] - k * n[0], d[1] - k * n[1], d[2] - k * n[2]]; d = uni(d); p = [p[0] + d[0] * ds, p[1] + d[1] * ds, p[2] + d[2] * ds]
    h = alza(t); const sotto = p[1] < 1.655 && (p[2] < .03 || Math.abs(p[0]) > .05), u = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), r = raggio(u, c) + h, q = Math.hypot(p[0] - CX, p[1] - CY, p[2] - CZ); let nn = normaleCranio(p, c)
    if (!sotto) { if (q < r || t < .9 && fine === 0) { p = [CX + u[0] * r, CY + u[1] * r, CZ + u[2] * r] } } else { const zc = -.012, dx = p[0], dz = p[2] - zc, l = Math.hypot(dx, dz) || 1e-3, m = Math.max(l, attorno(p[1], dz < 0) * (Math.abs(dx) / l * .72 + .28 * 1 + Math.abs(dz) / l * .06) + h * .6); p = [dx / l * m, p[1], zc + dz / l * m]; nn = uni([dx, .15 * l, dz]) }
    if (viso && p[2] > .02 && p[1] < 1.735) { const lx = mis(.0, .088 + h, S(1.745, 1.655, p[1])), s = Math.sign(p[0]) || 1; if (Math.abs(p[0]) < lx) p = [s * lx, p[1], p[2]]; const zz = mis(.085, .052, S(1.735, 1.66, p[1])); if (p[2] > zz) p = [p[0], p[1], zz]; nn = uni([s, .1, .45]) } // incornicia il viso, non lo copre
    pt.push(p); no.push(nn)
  }
  return [pt, no]
}
/** Punti sparsi in modo uniforme su mezza testa. */
export function radici(n, c, tiene) { const o = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.62, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996323 + .3 * (caso(i, 9) - .5), p = sulCranio([CX + Math.sin(a) * r, CY + y, CZ + Math.cos(a) * r], c); if (tiene(p)) o.push([p, i]) } return o }
export const sopraLinea = (stempio, margine = 0) => (p) => p[1] > attaccatura(angolo(p), stempio) + margine
export const COLLOTESTA = (p) => { const k = S(1.57, 1.44, p[1]); return k < .01 ? [[TESTA, 0, 0, 0], [255, 0, 0, 0]] : [[TESTA, COLLO, SCHIENA, 0], [Math.round(255 * (1 - .75 * k)), Math.round(255 * .35 * k), 255 - Math.round(255 * (1 - .75 * k)) - Math.round(255 * .35 * k), 0]] }

/** La pelle vera delle teste: ce la mette persone-corpo.js quando carica. Serve dove il cranio liscio non basta: nuca, mascella, labbro, sopracciglia. */
export const MAGLIE = {}
/** Punti sulla pelle vera, sparsi in modo uniforme (area per area), solo dove tiene(p, n) > 0 (è anche una probabilità). Ognuno: { p, n, ossa: [indici, pesi], i }. */
export function* sullaPelle(testa, quanti, tiene, seme = 0) {
  const M = MAGLIE[testa]; if (!M) return []; const o = [], buoni = []; let area = 0
  for (let k = 0; k < M.T.length; k += 3) { const [a, b, c] = [M.V[M.T[k]], M.V[M.T[k + 1]], M.V[M.T[k + 2]]]; if (a.fermo || b.fermo || c.fermo) continue; if (tiene(a.p,a.n) <= 0 && tiene(b.p,b.n) <= 0 && tiene(c.p,c.n) <= 0 && tiene([0, 1, 2].map((j) => (a.p[j] + b.p[j] + c.p[j]) / 3), a.n) <= 0) continue; const e = cro([0, 1, 2].map((j) => b.p[j] - a.p[j]), [0, 1, 2].map((j) => c.p[j] - a.p[j])); area += Math.hypot(...e) / 2; buoni.push([a, b, c, area]) }
  let q = 0; const passo = area / quanti; for (let i = 0; i < quanti; i++) { if (i % 400 === 399) yield; const x = (i + caso(i, 21 + seme)) * passo; while (q < buoni.length - 1 && buoni[q][3] < x) q++; const [a, b, c] = buoni[q] ?? []; if (!a) break; let u = caso(i, 22 + seme), v = caso(i, 23 + seme); if (u + v > 1) { u = 1 - u; v = 1 - v } const w = 1 - u - v, p = [0, 1, 2].map((j) => a.p[j] * w + b.p[j] * u + c.p[j] * v), n = uni([0, 1, 2].map((j) => a.n[j] * w + b.n[j] * u + c.n[j] * v)); if (tiene(p, n) <= caso(i, 24 + seme)) continue; o.push({ p, n, ossa: legame(a,b,c,u,v), i }) }
  return o
}
/** Peluria corta che segue la pelle vera: verso(p, n, i) la direzione, alza quanto si stacca in punta. */
export function* peli(N, punti, { lungo, largo, verso, alza = .003, passi = 4, tinta = null, molle = 0, storta = .5, curva = 0, base = 0, punta = .75, attacco = false, barba = false, baffi = false }) {
  let fatti = 0; for (const { p, n, ossa, i } of punti) { if (++fatti % 90 === 0) yield; let d = uni(verso(p, n, i)), q = [...p]; const L = (typeof lungo === 'function' ? lungo(p, i) : lungo) * (.7 + .6 * caso(i, 31)), al = typeof alza === 'function' ? alza(p, i) : alza, pt = [], no = []
    // Sulle guance i peli corti bastano a descrivere la curva con meno
    // segmenti. Usiamo i triangoli risparmiati per distribuire più radici.
    const folta = barba && N.fine?.folta
    let campioni = passi
    if (folta && !baffi) {
      if (passi === 7) campioni = L < .022 ? 4 : L < .049 ? 5 : 7
      if (passi === 4 && L < .0195) campioni = 3
    }
    const sporgenza = folta && !baffi ? Math.min(al, .405*L) : al
    for (let k = 0; k < campioni; k++) {
      const t = k / (campioni - 1), dn = pun(d, n)
      const e = uni([d[0] - dn * n[0], d[1] - dn * n[1] - curva * t, d[2] - dn * n[2]])
      if (k) q = [0, 1, 2].map(j => q[j] + e[j] * L / (campioni - 1))
      const h = base + sporgenza * Math.pow(t, .8) * (.6 + .8 * caso(i, 32))
      pt.push([0, 1, 2].map(j => q[j] + n[j] * h))
      no.push(n)
    }
    if (barba) pettinaBarba(pt, p, i, baffi, L)
    if (barba && N.fine) pesoBarba(pt,p,i,baffi,L,folta)
    const w = largo * (.7 + .6 * caso(i, 33)), morbida = barba && passi > 2
    const profilo = t => {
      if (folta && baffi) return w * (.065+.78*S(.018,.335,t)) * (1-.95*t*t)
      if (folta) return w * (.10+.94*S(.045,.39,t)) * (1-.93*t*t*t)
      if (morbida) return w * (.12+.98*S(0,.38,t)) * (1-.93*t*t*t)
      return w * (1-punta*t*t) * (attacco ? .12+.88*S(0,.42,t) : 1)
    }
    const vento = barba ? (molle ? Math.min(11, Math.max(1, Math.round(L * (baffi ? 60 : 115)))) : 0) : molle
    N.ciocca(pt, no, profilo, { tinta: tinta ?? (caso(i, 34) < .2 ? 3 : caso(i, 35) < .3 ? 2 : 0), seme: Math.floor(caso(i, 36) * 31.9), molle: vento, storta: (caso(i, 37) - .5) * storta, ossa: () => ossa }) }
}
/** La nuca: lì la testa diventa collo e il cranio liscio non arriva. su = tirati verso l'alto (coda, chignon, trecce). */
export function* nuca(N, liv, testa, su, seme, T = null) { if (liv > 1) return; yield* peli(N, yield* sullaPelle(testa, liv ? 26 : su ? 1500 : 900, (p, n) => p[2] < .02 && p[1] < 1.700 && p[1] > 1.575 && p[1] > attaccatura(angolo(p), .1) - .002 && angolo(p) > 99 ? 1 : 0, seme), { lungo: (p) => su ? .030 : mis(.013, .024, S(1.59, 1.68, p[1])), largo: liv ? .012 : su ? .0008 : .0012, passi: liv ? 3 : 4, alza: su ? (liv ? .004 : .0016) : .0038, base: -.00035, punta: .95, attacco: true, verso: (p, n, i) => su ? [T[0] - p[0] + .02 * (caso(i, 3) - .5), T[1] - p[1] + .01, T[2] - p[2]] : [-p[0] * 2 + .5 * (caso(i, 3) - .5), -1, 0], molle: 0 }) }

/** Quante ciocche e quanti passi, per livello di dettaglio: [quante, passi corti, passi lunghi, larghezza]. */
export const FITTO = [[1050, 5, 10, 1], [150, 3, 5, 2.5], [28, 3, 3, 5], [10, 2, 3, 8.4]]
/** Semina n ciocche con le regole di un taglio: r(p, i) → { lungo, corrente, alza, largo, molle, tinta }. */
export function* semina(N, liv, c, tiene, regola, seme, lunghi = false, quante = 1) {
  const [n, pc, pl, lar] = FITTO[liv], tot = Math.round(n * quante)
  yield; let fatti = 0; for (const [p, i] of radici(tot, c, tiene)) { if (++fatti % 60 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); if (!g) continue; const passi = g.passi ?? (lunghi ? pl : pc), [pt, no] = pettina(p, g.lungo, passi, g.corrente, g.alza, c, g.libera ?? 0, g.viso), w0 = g.largo * lar * (.75 + .5 * caso(i, 3))
    if (lunghi && g.viso && liv < 2) capelliSciolti(pt, i, seme)
    if (!liv && (N.fine?.corto || lunghi && g.viso)) piegaFascio(pt,i,seme,lunghi)
    if (N.fine?.lunghi) cadutaLunga(pt,no,c===CRANI.maestro,i,seme)
    const fascio = liv ? 1 : N.fine?.lunghi ? .70+.24*caso(i,52) : N.fine?.corto ? .63+.25*caso(i,52) : lunghi && g.viso ? .56+.26*caso(i,52) : 1
    N.ciocca(pt, no, (t) => w0 * fascio * (1 - (g.punta ?? .55) * t * t) * (g.radice ? mis(g.radice, 1, S(0, .16, t)) : 1), { tinta: g.tinta ?? (caso(i, 4) < .22 ? 3 : caso(i, 5) < .25 ? 2 : 0), seme: Math.floor(caso(i, 6) * 31.9), molle: g.molle ?? 1, storta: liv < 2 ? (caso(i, 7) - .5) * (g.storta ?? .7) : 0, ossa: lunghi ? COLLOTESTA : null }) }
}
/** Le ciocche corte e sottili lungo l'attaccatura: tolgono la riga netta fra pelle e capelli. */
function* orlo(N, liv, c, stempio, verso, lungo, seme, solo = () => true) { if (liv > 1) return; const n = liv ? 26 : 420; for (let i = 0; i < n; i++) { const an = (i + caso(i, 11)) / n * 360 - 180, a = an * PI / 180, y = attaccatura(Math.abs(an), stempio) - .001 + .007 * caso(i, 12); let r = .1, p = null; for (let k = 0; k < 4; k++) { p = sulCranio([Math.sin(a) * r, y, .008 + Math.cos(a) * r], c); r = Math.hypot(p[0], p[2] - .008); p[1] = y } if (Math.abs(an) > 82 && Math.abs(an) < 108 || !solo(p, an)) continue
    const [pt, no] = pettina(p, lungo * (.6 + .8 * caso(i, 13)), liv ? 3 : 4, (q, t, n) => verso(q, t, n, i), (t) => .0022 * t + .0008, c, 2), w = (liv ? (Math.abs(an) < 75 ? .0030 : .0075) : .00052) * (.7 + .6 * caso(i, 14)); N.ciocca(pt, no, (t) => w * (1 - .7 * t), { tinta: 2, seme: Math.floor(caso(i, 15) * 31.9), molle: 1 }) } }

export const lato = (seme) => (seme % 2 ? 1 : -1)
export const TAGLI = {
  *sottoCasco(N, liv, c, seme, testa) {
    if(!liv) yield* radiciFini(N,'sottoCasco',testa,seme,MAGLIE[testa],sullaPelle,peli,attaccatura)
    // quelli veri non spariscono sotto il guscio: escono schiacciati sulla nuca e davanti alle orecchie, a ciuffi, uno diverso dall'altro
    if (!liv) yield* peli(N, yield* sullaPelle(testa, 650, (p) => p[1] < 1.688 && p[1] > 1.60 && p[2] < -.026 && p[1] > attaccatura(angolo(p), .1) - .001 ? 1 : 0, seme + 41), { lungo: (p) => mis(.016, .034 - .003 * (seme % 3), S(1.61, 1.68, p[1])), largo: .00135, passi: 4, alza: (p, i) => .0052 + .004 * caso(i, 5), base: -.0004, attacco: true, punta: .93, storta: .8, molle: 3, verso: (p, n, i) => { const f = Math.sin(p[0] * 210 + seme * 2) ; return [f * .45 + .25 * (caso(i, 3) - .5), -1, -.10 + .12 * f] } })
  },
  *basette(N, liv, c, seme, testa) {
    yield* basette(N, liv, testa, seme, sullaPelle, peli)
    contorno(N, liv, c, seme, 'corti', curva, COLLOTESTA)
  },
  *cioccheLunghe(N, liv, c, seme) { contorno(N, liv, c, seme, 'lunghi', curva, COLLOTESTA) },
  *cioccheTrecce(N, liv, c, seme) { contorno(N, liv, c, seme, 'trecce', curva, COLLOTESTA) },
  /** Corto da uomo: pieno sopra, sfumato ai lati. */
  *cortiCoperti(N, liv, c, seme, testa) { yield* TAGLI.corti(N, liv, c, seme, testa, true) },
  *corti(N, liv, c, seme, testa, coperti = false) {
    if (!coperti) return yield* corto(N, liv, c, seme, testa, 'corti')
    const s = lato(seme), stile = seme % 3, stem = stempioDi('corti')
    // I corti si fermano entro 50 mm dalle radici. Con il copricapo
    // evitiamo di tessere la calotta nascosta, lasciando intatta la nuca.
    const nasce = sopraLinea(stem, .003)
    const visibile = p => nasce(p) && (!coperti || (p[1] < 1.77 && (p[1] > 1.70 || p[2] < .003)))
    const regola = (p, i, a, b) => { const su = S(1.728, 1.768, p[1]), av = S(.0, .085, p[2]), on = onda(p[0], p[1], p[2] + seme), f = mis(.023, stile === 2 ? .050 : .040, su) * (.75 + .5 * a), h = mis(.0026, .011 + .008 * av * (stile !== 1 ? 1 : .4), su) * (.55 + .8 * b)
      return { libera: 2, lungo: f, largo: mis(.0040, .0056, su), alza: (t) => h * Math.pow(t, .55) * (1 - .22 * t), corrente: (q) => { const g = S(1.735, 1.77, q[1]); return stile === 0 ? [s * (.75 + .35 * on) * g, -.35 - 1.1 * (1 - g), (.35 + .4 * av) * g - .25 * (1 - g) + .3 * on] : stile === 1 ? [q[0] * 4 + .3 * on, -1.2 + g, 1.1 * g - .2 + .25 * on] : [s * .35 * g + .45 * on * g, -.2 - 1.1 * (1 - g) + .7 * g * av, (-.95 * g) - .3 * (1 - g)] }, molle: su > .5 ? 2 : 0, storta: .9 } }
    if (!liv) yield* daVicino(N, c, seme, visibile, regola, { guide: 520, quante: 6000, passi: 4, largo: .00130, stretta: .62, alto: .0035, mosso: .0010, stempio: stem, molle: 1, libera: 2 })
    else yield* semina(N, liv, c, visibile, regola, seme, false, 1)
    yield* orlo(N, liv, c, stem, (q, t, n, i) => q[2] > .05 && q[1] > 1.735 ? [s * .8 * (stile === 1 ? .1 : 1), .55 * (stile !== 1 ? 1 : -.2), stile === 2 ? -.8 : .25] : [0, -1, -.45], .016, seme, (p,an) => !coperti || Math.abs(an)>98); yield* nuca(N, liv, testa, false, seme)
  },
  /** Ciuffo lungo pettinato all'indietro, lati corti ma pieni. */
  *ciuffo(N, liv, c, seme, testa) {
    const s = lato(seme), regola = (p, i, a, b) => { const su = S(1.748, 1.772, p[1]), av = S(-.03, .09, p[2]), on = onda(p[0], p[1], p[2] + seme); const h = mis(.0025, .010 + .020 * av, su) * (.6 + .6 * b); return { libera: 2, lungo: mis(.027, .062 + .030 * av, su) * (.8 + .4 * a), largo: mis(.0056, .0064, su), alza: (t) => h * Math.sin(Math.min(1, t * 1.5) * PI / 2) * (1 - .35 * S(.6, 1, t)), corrente: (q) => { const g = S(1.74, 1.77, q[1]); return [s * .30 * g + .3 * on * g, .9 * av * g - .25 - .9 * (1 - g), -1.1 * g - .3 * (1 - g)] }, molle: su > .5 ? 4 : 0 } }
    if (liv) return yield* corto(N, liv, c, seme, testa, 'ciuffo')
    if (!liv) yield* daVicino(N, c, seme, sopraLinea(.12, .002), regola, { guide: 340, quante: 7600, passi: 7, largo: .00150, stretta: .26 /* si stringevano in punte e fra una e l'altra si vedeva il cranio */, alto: .0040, mosso: .0012, stempio: .12, molle: 3, libera: 2 }), teloCorto(N, 1, c, seme, .12, { alto: (u) => fondo(u, .021), orlo: (g) => attaccatura(Math.abs(g), .12) + .012 }, { raggio, attaccatura }, 2)
    else yield* semina(N, liv, c, sopraLinea(.12, .003), regola, seme)
    yield* orlo(N, liv, c, .12, (q) => q[2] > .05 && q[1] > 1.735 ? [s * .3, 1.2, -.5] : [0, -1, -.45], .018, seme); yield* nuca(N, liv, testa, false, seme)
  },
  /** Chi ne ha persi: solo la corona, ai lati e dietro. */
  /** Pieno e a strati, pettinato in avanti e di lato. */
  *scalato(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'scalato') },
  /** La riga di lato. */
  *riga(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'riga') },
  /** Mossi, lunghi una spanna di dita. */
  *mosso(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'mosso') },
  /** Come restano dopo una mattina di casco. */
  *spettinato(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'spettinato') },
  /** Da bambino: scendono dal cocuzzolo tutto intorno, con la frangetta. */
  *scodella(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'scodella') },
  /** Le tempie sono salite, sopra ce ne sono ancora: pettinati indietro, in ordine. */
  *stempiati(N, liv, c, seme, testa) { yield* corto(N, liv, c, seme, testa, 'stempiati') },
  /** Da uomo, fino al collo. */
  *mediolungo(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.612 - .010 * (seme % 3), riga: lato(seme) * (seme % 3 ? .032 : .014), mossi: [1.7, 1.1, 2.2][seme % 3], fasci: true }) },
  /** Lunghi e lisci. */
  *lisci(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.425 - .025 * (seme % 3), riga: seme % 3 === 0 ? 0 : lato(seme) * .022, mossi: .22 }) },
  /** Lunghi con la frangia. */
  *frangia(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.46 - .03 * (seme % 3), riga: 0, mossi: seme % 2 ? .4 : 1.1, frangia: true }) },
  /** Lunghi a boccoli larghi. */
  *boccoli(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.47 - .025 * (seme % 3), riga: lato(seme) * (seme % 3 === 1 ? .004 : .025), mossi: 2.0, boccolo: .0085 }) },
  *corona(N, liv, c, seme, testa) { const m = sopraLinea(.4, .002); yield* semina(N, liv, c, (p) => m(p) && p[1] < 1.722 + .026 * caso(p[0] * 999, p[2] * 777) && angolo(p) > 58, (p, i, a) => ({ libera: 2, lungo: .017 * (.7 + .6 * a), largo: liv ? .0030 : .0011, alza: (t) => .0018 * Math.pow(t, .6), corrente: (q) => [q[0] * 3, -1, -.75 * S(-.06, .03, q[2]) + .2 * onda(q[0], q[1], q[2])], molle: 0 }), seme, false, liv ? 3.2 : 8); yield* orlo(N, liv, c, .4, () => [0, -1, -.5], .012, seme, (p, an) => Math.abs(an) > 60); yield* nuca(N, liv, testa, false, seme) },
  /** Ricci: molle elicoidali che si aprono verso l'alto. */
  *ricci(N, liv, c, seme, testa) {
    if (!liv) teloCorto(N, 1, c, seme, .1, { alto: () => .0024, orlo: (g) => attaccatura(Math.abs(g), .1) + .006 }, { raggio, attaccatura }, 2) // fondo scuro: fra i ricci non si vede la pelle del cranio
    else teloCorto(N, liv, c, seme, .1, { alto: (u) => .0155 * (1 + .22 * Math.sin(u[0] * 31 + u[2] * 17) * Math.sin(u[1] * 27 + u[2] * 23)), orlo: (g) => attaccatura(Math.abs(g), .1) - .004 }, { raggio, attaccatura })
    if (!liv) yield* boccoli(N, c, seme, RICCI.uomo, { radici, sopraLinea, normaleCranio, raggio, attaccatura, angolo, onda, caso })
    else { const [n, , , lar] = FITTO[liv], g = [15, 6, 3, 3][liv]; let fatti = 0; for (const [p, i] of radici([745, 46, 14, 6][liv], c, sopraLinea(.1, .001))) { if (++fatti % 25 === 0) yield; const nn = normaleCranio(p, c), a = caso(i, 1), on = caso(i, 2), L = (liv ? .035 + .018 * a : .030 + .018 * a) * mis(.6, 1, S(1.66, 1.76, p[1])), tg = uni(cro(nn, [Math.sin(i * 2.1), Math.cos(i * 1.3), Math.sin(i * .7 + 1)])), d = uni([0, 1, 2].map((j) => nn[j] * (.40 + .24 * on) + tg[j] * .95 - (j === 1 ? .25 : 0))), s1 = uni(cro(d, [.3, 1, .2])), s2 = cro(d, s1), ph = a * 7, gi = liv ? 1.5 + .7 * on : 1.6 + .8 * on, R = liv > 1 ? .002 : (liv ? .0060 : .0044) * (.7 + .6 * on), alto = liv ? .004 + .019 * caso(i, 8) : .003 + .019 * caso(i, 8), pt = [], no = []
      for (let k = 0; k < g; k++) { const t = k / (g - 1), q = ph + t * gi * 2 * PI, r = R * S(0, .25, t), x = L * t, cad = .020 * t * t; pt.push([0, 1, 2].map((j) => p[j] + nn[j] * alto * S(0, .4, t) + d[j] * x + (s1[j] * Math.cos(q) + s2[j] * Math.sin(q)) * r - (j === 1 ? cad : 0))); no.push(uni([0, 1, 2].map((j) => s1[j] * Math.cos(q) + s2[j] * Math.sin(q) + d[j] * .5 + nn[j] * (liv ? 0 : 1.1)))) }
      const w = .0044 * lar * (.7 + .5 * on); N.ciocca(pt, no, (t) => w * (.65 + .35 * Math.sin(t * PI)) * (1 - .4 * t), { tinta: a < .25 ? 3 : on < .25 ? 2 : 0, seme: Math.floor(caso(i, 6) * 31.9), molle: 3 }) } }
    yield* semina(N, liv, c, sopraLinea(.1, .003), (p, i, a) => ({ libera: 2, lungo: .036, largo: liv ? .0074 : .0013, alza: (t) => .016 * Math.pow(t, .5), corrente: (q, t) => [onda(q[0] * 2, q[1], q[2]), Math.sin(a * 9 + t * 6), onda(q[2], q[0], q[1] * 2)], tinta: 2, molle: 1 }), seme, false, liv ? .5 : .8); yield* orlo(N, liv, c, .1, (q, t, n, i) => [Math.sin(i * 3), .5, .4], .014, seme); yield* nuca(N, liv, testa, false, seme)
  },
  /** Lunghi sciolti, con la riga di lato o in mezzo. */
  *lunghi(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.405 - .03 * (seme % 3), riga: seme % 3 === 1 ? 0 : lato(seme) * .024, mossi: seme % 2 ? .7 : 1.6 }) },
  /** Caschetto alla mandibola, a volte con la frangia. */
  *caschetto(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: seme % 3 === 2 ? 1.640 : 1.575, riga: lato(seme) * (seme % 3 === 2 ? .030 : .02), mossi: seme % 3 === 2 ? 1.9 : .35, frangia: seme % 2 === 0 }) },
  /** Coda alta: tutto tirato indietro, elastico, e la coda che cade. */
  *coda(N, liv, c, seme, testa) { yield* sfuggite(N, liv, c, seme); yield* raccolta(N, liv, c, seme, [0, 1.716, -.004 - c.dietro]); yield* nuca(N, liv, testa, true, seme, [0, 1.716, -.09]); const y0 = 1.716, z0 = CZ - c.dietro - .010; yield* coda(N, liv, [0, y0, z0], [[0, y0 + .004, z0 + (liv > 1 ? .020 : .004)], [.002 * lato(seme), y0 + .002, z0 - .015], [.004 * lato(seme), y0 - .030, z0 - .030], [.008 * lato(seme), y0 - .11, z0 - .038], [.012 * lato(seme), y0 - .20, z0 - .036], [.010 * lato(seme), y0 - .275, z0 - .032]], .022, seme) },
  /** Coda bassa, morbida, legata alla nuca. */
  *codabassa(N, liv, c, seme, testa) { yield* sfuggite(N, liv, c, seme); const y0 = 1.655, z0 = CZ - c.dietro * .92, l = lato(seme); yield* raccolta(N, liv, c, seme, [0, y0, z0]); yield* nuca(N, liv, testa, true, seme, [0, y0, z0]); yield* coda(N, liv, [0, y0, z0 - .006], [[0, y0 + .002, z0], [.002 * l, y0 - .006, z0 - .020], [.004 * l, y0 - .045, z0 - .030], [.008 * l, y0 - .12, z0 - .040], [.010 * l, y0 - .19, z0 - .046], [.008 * l, y0 - .245, z0 - .046]], .021, seme) },
  /** Una treccia sola, lungo la schiena. */
  *treccia(N, liv, c, seme, testa) { yield* sfuggite(N, liv, c, seme); const y0 = 1.655, z0 = CZ - c.dietro * .92, l = lato(seme); yield* raccolta(N, liv, c, seme, [0, y0, z0]); yield* nuca(N, liv, testa, true, seme, [0, y0, z0]); yield* treccia(N, liv, [[0, y0 + .006, z0 - .004], [.001 * l, y0 - .045, z0 - .024], [.003 * l, y0 - .11, z0 - .040], [.006 * l, y0 - .18, z0 - .048], [.006 * l, y0 - .25, z0 - .050]], .0205, seme) },
  /** Raccolti in uno chignon basso, con qualche filo che scappa. Va bene per chi sta al banco. */
  *raccolti(N, liv, c, seme, testa) { yield* sfuggite(N, liv, c, seme)
    const T = [0, 1.672, CZ - c.dietro * .94], B = [0, 1.676, T[2] - .024], R = .034; yield* raccolta(N, liv, c, seme, T); yield* nuca(N, liv, testa, true, seme, T); const n = [380, 24, 6, 3][liv], g = [8, 6, 4, 3][liv], lar = FITTO[liv][3]
    for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r0 = Math.sqrt(1 - y * y), a0 = i * 2.4, pt = [], no = [], len = 1.5 + caso(i, 1); for (let k = 0; k < g; k++) { const t = k / (g - 1), a = a0 + t * len, yy = lim(y + .5 * (t - .5) * (caso(i, 2) - .5), -.97, .97), r = Math.sqrt(1 - yy * yy), q = [Math.cos(a) * r, Math.sin(a) * r, yy * .72], m = R * (1 + .10 * caso(i, 3) + .05 * Math.sin(a * 3)); pt.push([B[0] + q[0] * m, B[1] + q[1] * m, B[2] + q[2] * m]); no.push(uni(q)) } N.ciocca(pt, no, () => (liv ? .0052 : .0016) * lar * (.7 + .5 * caso(i, 4)), { tinta: caso(i, 5) < .25 ? 3 : caso(i, 5) > .75 ? 2 : 0, seme: i % 32 }) }
    if (liv < 2) for (let i = 0; i < (liv ? 6 : 14); i++) { const s = i % 2 ? 1 : -1, p = sulCranio([s * .08, 1.702 + .008 * caso(i, 1), .050 + .012 * caso(i, 2)], c); if (i > 7) continue; const [pt, no] = pettina(p, .075 + .035 * caso(i, 3), 7, (q, t) => [s * .25, -1, .1 - .5 * t], (t) => .004 + .010 * t, c, 1); if (liv) N.ciocca(pt, no, (t) => .0022 * (1 - .6 * t), { seme: i * 3, molle: 8 }); else for (let f = 0; f < 7; f++) { const a = caso(i * 7 + f, 61) - .5, b = caso(i * 7 + f, 62) - .5, m = 4 + (caso(i * 7 + f, 63) * 4 | 0); N.ciocca(pt.slice(0, m).map((q, k) => [q[0] + a * .0022, q[1], q[2] + b * .0050 * mis(1, .35, k / 6) + .0012 * Math.sin(k * 1.1 + f)]), no.slice(0, m), (t) => .0011 * (1 - .8 * t), { seme: f * 5, molle: 8, tinta: f % 3 === 1 ? 3 : 0 }) } }
  },
  /** Due trecce che scendono davanti. */
  *trecce(N, liv, c, seme, testa) {
    yield* nuca(N, liv, testa, true, seme, [.0, 1.69, -.08]);
    for (const s of [1, -1]) { const T = [s * .078, 1.648, -.030]; yield* raccolta(N, liv, c, seme, T, (p) => (p[0] || .001) * s > 0, .5); yield* treccia(N, liv, [T, [s * .092, 1.600, -.012], [s * .100, 1.540, .030], [s * .098, 1.470, .100], [s * .092, 1.400, .148], [s * .088, 1.330, .164]], .0185, seme, liv ? null : nascono(c, T, s)) }
  },
}
/** Le ciocche lasciate fuori davanti alle orecchie da chi li lega: incorniciano il viso, se no da davanti sembrava un taglio corto. */
function* sfuggite(N, liv, c, seme) {
  if (liv > 1) return; const m = 5 + seme % 2
  for (const s of [1, -1]) for (let i = 0; i < m; i++) { const j = i + (s > 0 ? 0 : 9) + seme * 20, p = sulCranio([s * .08, 1.708 + .024 * caso(j, 1), .038 + .026 * caso(j, 2)], c), [pt, no] = pettina(p, .095 + .080 * caso(j, 3), 9, (q, t) => [s * (.30 + .12 * Math.sin(t * 6 + j)), -1, -.10 - .25 * t + .18 * Math.sin(t * 5 + j)], (t) => .003 + .009 * t, c, 1); yield
    if (liv) { N.ciocca(pt.filter((_, k) => k % 2 === 0), no.filter((_, k) => k % 2 === 0), (t) => .0042 * (1 - .7 * t), { seme: j % 32, molle: 8 }); continue }
    for (let f = 0; f < 15; f++) { const a = caso(j * 7 + f, 61) - .5, b = caso(j * 7 + f, 62) - .5, n = 6 + (caso(j * 7 + f, 63) * 4 | 0); N.ciocca(pt.slice(0, n).map((q, k) => [q[0] + a * .0034, q[1], q[2] + b * .0085 * mis(1, .35, k / 8) + .0010 * Math.sin(k * .9 + f)]), no.slice(0, n), (t) => .0012 * (1 - .8 * t * t), { seme: (f * 5 + j) % 32, molle: 8, tinta: f % 4 === 1 ? 3 : f % 4 === 2 ? 2 : 0 }) } }
}
/** Un boccolo: la guida gira attorno a se stessa, sempre più larga andando in giù. I vicini girano insieme. */
function arriccia(pt, no, r, i, seme) {
  const n = pt.length, P = pt.map((p) => p.slice()), a0 = Math.floor(Math.atan2(P[0][0], P[0][2]) * 5) * 1.9 + seme + caso(i, 71) * 1.1, giri = 3.1 + .8 * caso(Math.floor(a0 * 3), 72)
  for (let k = 1; k < n; k++) { const t = k / (n - 1), T = uni([0, 1, 2].map((e) => P[Math.min(n - 1, k + 1)][e] - P[k - 1][e])), f = uni(no[k]), l = uni(cro(T, f)), w = r * S(.22, .62, t) * (1 - .25 * t) * S(1.70, 1.64, P[k][1]), q = a0 + t * giri * 2 * PI; for (let e = 0; e < 3; e++) pt[k][e] += (l[e] * Math.cos(q) + f[e] * (Math.sin(q) + .7)) * w }
}
/** Lo strato pettinato sulla calotta: ciocche larghe e piatte dalla riga in giù (verso(p) → direzione). Senza, in cima si vedeva la testa dipinta. */
export function* calotta(N, liv, c, seme, riga, verso, da = 1.728) {
  if (liv > 1) return; const m = sopraLinea(.08, .001), n = liv ? 130 : 1000, lar = liv ? 2.6 : 1, R = radici(n, c, (p) => m(p) && p[1] > da)
  for (let i = 0; i < (liv ? 24 : 170); i++) { const s = i & 1 ? 1 : -1, f = mis(1.12, -.80, (i + caso(i, 60)) / (liv ? 24 : 170)), z = CZ + Math.sin(f) * .1, p = sulCranio([riga * S(-.06, .02, z) + s * .0014, CY + Math.cos(f) * .1, z], c); if (m(p)) R.push([p, 5000 + i]) } // la fila che nasce proprio sulla riga
  let fatti = 0; for (const [p, i] of R) { if (++fatti % 60 === 0) yield; const a = caso(i, 61), s = Math.sign(p[0] - riga) || 1, on = onda(p[0], p[1], p[2] + seme * 1.3), vicino = S(.016, .0, Math.abs(p[0] - riga)), h = mis(.0022, .0046, a) + .003 * vicino
    const [pt, no] = pettina(p, mis(.045, .075, caso(i, 62)), liv ? 4 : 7, (q) => { const v = verso(q, s); return [v[0] + .10 * on, v[1], v[2] + .16 * on] }, (t) => .0009 + h * Math.sin(Math.min(1, t * 1.7) * PI / 2) * (1 - .35 * S(.6, 1, t)), c, 0), w0 = .0043 * lar * (.75 + .5 * caso(i, 63))
    N.ciocca(pt, no, (t) => w0 * mis(.22, 1, S(0, .22, t)) * (1 - .8 * t * t), { tinta: caso(i, 64) < .20 ? 3 : caso(i, 65) < .22 ? 2 : 0, seme: Math.floor(caso(i, 66) * 31.9), molle: 1, storta: (caso(i, 67) - .5) * .35 }) }
}
/** Da vicino: le guide seguono la regola del taglio, le ciocche sottili seguono le guide (chiome.js). */
function* daVicino(N, c, seme, tiene, regola, o) {
  const G = [], tieniFine = N.fine; let k = 0
  for (const [p, i] of radici(o.guide, c, tiene)) { if (++k % 40 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); if (!g) continue; let [pt, no] = pettina(p, g.lungo, o.lunghi ? 19 : o.passi + 2, g.corrente, g.alza, c, g.libera ?? 0, g.viso); if (o.lunghi && g.viso) capelliSciolti(pt, i, seme); if (N.fine?.lunghi) cadutaLunga(pt, no, c === CRANI.maestro, i, seme); if (o.lunghi) for (let r = 0; r < 9; r++) { const z = pt.map((a) => a.slice()); for (let j = 1; j < pt.length - 1; j++) for (let e = 0; e < 3; e++) pt[j][e] += .34 * (z[j - 1][e] + z[j + 1][e] - 2 * z[j][e]) } [pt, no] = ricampiona(pt, no, o.boccolo ? 30 : o.lunghi ? 22 : o.passi + 2); if (o.boccolo) arriccia(pt, no, o.boccolo, i, seme); const q = guida(pt, no); q.sp = o.separa?.(p); G.push(q) }
  N.fine = null; const R = radici(o.quante * 1.0 | 0, c, tiene); if (o.altre) R.push(...o.altre); yield* vestiTesta(N, c, G, R, o); N.fine = tieniFine
}
/** Quanto è alto lo strato chiuso sotto le ciocche: in cima sale con loro, se no fra una e l'altra passava il cielo. */
const fondo = (u, alto) => mis(.0022, Math.max(.0022, alto * .42), S(.45, .85, u[1]))
/** I ricci da vicino: mazzetti di capelli che si avvolgono insieme attorno allo stesso asse, coricati sulla testa. Prima ogni filo andava per conto suo, dritto in fuori. quanti: radici da provare; lungo e giro: misure del ricciolo. */
export function* riccioli(N, c, seme, { quanti = 400, lungo = .034, giro = .0052, fili = 4, largo = .00098 } = {}) {
  const g = 18; let fatti = 0; for (const [p, i] of radici(quanti, c, sopraLinea(.1, .001))) { if (++fatti % 25 === 0) yield
    const nn = normaleCranio(p, c), a = caso(i, 1), on = caso(i, 2), vic = onda(p[0] * .7, p[1] * .7, p[2] * .7 + seme), L = lungo * (.75 + .55 * a) * mis(.65, 1, S(1.66, 1.76, p[1])), tg = uni(cro(nn, [Math.sin(vic * 3 + i * .21), .35, Math.cos(vic * 3 + i * .21)])), d = uni([0, 1, 2].map((j) => nn[j] * (.34 + .22 * on) + tg[j] * (.8 + .3 * a) - (j === 1 ? .38 : 0))), s1 = uni(cro(d, [.3, 1, .2])), s2 = cro(d, s1), verso = caso(i, 7) < .5 ? 1 : -1, ph = a * 7, gi = 1.9 + .8 * on, R = giro * (.75 + .5 * caso(i, 9)), alto = .002 + .017 * caso(i, 8)
    for (let f = 0; f < fili; f++) { const h = i * 5 + f, da = (f - (fili - 1) / 2) * .30 + (caso(h, 90) - .5) * .18, dr = 1 + (caso(h, 91) - .5) * .30, asse = (caso(h, 92) - .5) * .0026, m = Math.round((g - 1) * (.86 + .14 * caso(h, 94))) + 1, pt = [], no = []
      for (let k = 0; k < m; k++) { const t = k / (g - 1), q = verso * (ph + t * gi * 2 * PI + da * S(0, .2, t)), r = R * dr * S(0, .22, t) * mis(1, .62, S(.6, 1, t)), x = L * t + asse, e1 = Math.cos(q), e2 = Math.sin(q); pt.push([0, 1, 2].map((j) => p[j] + nn[j] * alto * S(0, .35, t) + d[j] * x + (s1[j] * e1 + s2[j] * e2) * r - (j === 1 ? .012 * t * t : 0))); no.push(uni([0, 1, 2].map((j) => s1[j] * e1 + s2[j] * e2 + d[j] * .4 + nn[j] * .9))) }
      N.ciocca(pt, no, (t) => largo * mis(.5, 1, S(0, .25, t)) * (1 - .65 * t * t), { tinta: caso(i, 95) < .22 ? 3 : caso(h, 97) < .22 ? 2 : 0, seme: Math.floor(caso(h, 96) * 31.9), molle: 3, storta: .2 }) } }
  yield* fronte(N, c, seme, .1, (q, t, i) => { const w = caso(i, 80) * 6.28 + t * 5; return [Math.cos(w) + Math.sign(q[0]) * .3, Math.sin(w) * .8 - .25, .15] }, { lungo: .024, alto: .0060, fascia: .022, largo: .0015, quante: 14000 })
}
/** La fascia fra l'attaccatura e le prime ciocche: lì i capelli alzati lasciavano la pelle scoperta, come un'attaccatura finta. Ciocchette fitte, basse, che vanno dove va il taglio. verso(q, t, i). */
export function* fronte(N, c, seme, stem, verso, { lungo = .034, alto = .0045, fascia = .026, largo = .0013, quante = 11000, riga = null, su: alza = 0 /* metri sopra la cute, lontano dall'orlo */ } = {}) {
  let fatti = 0; for (const [p0, i] of radici(quante, c, (p) => p[2] > .012 && angolo(p) < 74 && p[1] > attaccatura(angolo(p), stem) - .001 && (p[1] < attaccatura(angolo(p), stem) + fascia || riga !== null && p[2] > .02 && Math.abs(p[0] - riga) < .012))) { if (++fatti % 100 === 0) yield; if (Math.abs(p0[0]) > .055 && p0[1] < 1.704) continue
    const p = sulCranio([p0[0] + (caso(i, 71) - .5) * .004, p0[1] + (caso(i, 72) - .5) * .005, p0[2]], c), su = S(0, fascia, p[1] - attaccatura(angolo(p), stem)), h = alto * (.4 + .8 * caso(i, 73)) * mis(.55, 1, su), [pt, no] = pettina(p, lungo * mis(.55, 1, su) * (.7 + .6 * caso(i, 74)), 5, (q, t) => verso(q, t, i), (t) => .0004 + alza * mis(S(.1, .5, su), 1, S(0, .3, t)) + h * Math.sin(Math.min(1, t * 1.25) * PI / 2), c, 2), w = largo * mis(.45, 1, su) * (.7 + .6 * caso(i, 75))
    N.ciocca(pt, no, (t) => w * mis(.35, 1, S(0, .3, t)) * (1 - .8 * t * t), { tinta: caso(i, 76) < .2 ? 3 : caso(i, 77) < .2 ? 2 : 0, seme: 8 + caso(i, 78) * 7.9, molle: 1, storta: (caso(i, 79) - .5) * .4 }) }
}
/** I tagli corti (tagli-corti.js): da vicino migliaia di fili che seguono le guide; da lontano un telo chiuso alto quanto le stesse guide, più qualche ciocca che ne rompe il bordo. */
function* corto(N, liv, c, seme, testa, n) {
  const P = CORTI[n], stem = stempioDi(n), s = lato(seme), regola = regolaCorta(P, s, seme, onda), nasce = sopraLinea(stem, .002), rado = (p) => nasce(p) && caso(p[0] * 4e3 | 0, p[2] * 4e3 | 0) > (P.rado ?? 0) * S(1.735, 1.78, p[1])
  if (!liv) yield* daVicino(N, c, seme, P.rado ? rado : nasce, regola, { guide: P.guide ?? 820, quante: P.quante ?? 6400, passi: P.passi ?? 5, largo: P.largo ?? .00082, stretta: Math.min(.86, (P.stretta ?? .55) * 1.05), alto: .0040, mosso: .0011, stempio: stem, molle: P.molle ?? 2, volano: .06, ferma: (p) => p[1] < 1.744, separa: P.riga ? (p) => (p[1] > 1.745 && p[2] > -.05 ? Math.sign(p[0] * s + P.riga) || 1 : undefined) : undefined }), teloCorto(N, 1, c, seme, stem, { alto: (u) => fondo(u, P.alto), orlo: (g) => attaccatura(Math.abs(g), stem) + .007 }, { raggio, attaccatura }, 2), yield* fronte(N, c, seme, stem, (q, t, i) => { const on = onda(q[0], q[1], q[2] + seme), v = P.verso(q, s, on, .7); return [v[0] + .5 * (caso(i, 80) - .5), v[1] + .10 - .55 * t, v[2]] }) // sotto, uno strato chiuso e scuro: se no fra le ciocche alzate si vedeva il cranio liscio
  else {
    const guide = []; let k = 0; for (const [p, i] of radici(420, c, nasce)) { if (++k % 60 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); guide.push(pettina(p, g.lungo, 6, g.corrente, g.alza, c, 2)[0]) }
    teloCorto(N, liv, c, seme, stem, massa(guide, c, { raggio, attaccatura }, stem), { raggio, attaccatura }); if (liv < 3) yield* semina(N, liv, c, (p) => nasce(p) && p[2] < (p[1] > 1.765 ? .035 : -.045), regola, seme, false, liv === 1 ? .62 : .9)
  }
  yield* orlo(N, liv, c, stem, (q, t, n0, i) => q[2] > .05 && q[1] > 1.735 ? P.orlo(s, i) : [0, -1, -.45], P.lungoOrlo ?? .017, seme); yield* nuca(N, liv, testa, false, seme)
}
/** Capelli sciolti che partono dalla riga e cadono: fine = altezza delle punte. boccolo: quanto è largo il ricciolo (m). */
function* sciolti(N, liv, c, seme, { fine, riga, mossi, frangia = false, boccolo = 0, fasci = false }) {
  const regola = (p, i, a, b) => { if (liv && p[1] < 1.735 && caso(i, 41) < .62) return null; const s = Math.sign(p[0] - riga * S(-.06, .02, p[2])) || (a < .5 ? 1 : -1), an = angolo(p), av = S(.02, .08, p[2]), on = onda(p[0], p[1], p[2] + seme * 1.3), fr = frangia && p[2] > .055 && an < 46 && p[1] > 1.745, L = fr ? Math.max(.03, p[1] - 1.722 + .024) : (p[1] - fine) * (fine > 1.5 ? .74 + .34 * a * (2 - a) : .52 + .54 * a * (2 - a)) + .045 + .06 * S(.09, 0, Math.abs(p[0] - riga)) * S(1.74, 1.80, p[1]), h = (.003 + .006 * b)
    return { lungo: L, passi: liv ? undefined : fr ? 9 : 19, largo: mis(.0037, .0090, S(.0, .022, p[1] - attaccatura(an, .08))), punta: .89, radice: .35, libera: fr ? 2 : 0, viso: !fr, alza: fr ? (t) => .0012 + (.002 + .004 * b) * Math.sin(Math.min(1, t * 1.5) * PI / 2) : (t) => h * S(0, .16, t) * (1 + .25 * Math.sin(t * 9 * mossi + on * 3)), molle: fr ? 3 : fine > 1.5 ? 7 : 11, storta: .8, corrente: (q, t) => { if (fr) return [q[0] * 3 + .1 * on, -1, mis(.12, .9, S(1.755, 1.785, q[1]))]; const g = S(1.735, 1.785, q[1]), viso = q[2] > .035 && q[1] < 1.745 ? 1 : 0, w = mossi * Math.sin(t * 11 + on * 4 + a * 1.5); return [s * (1.25 * g + .10 - (fasci ? .30 * S(1.675, 1.635, q[1]) : 0) + .20 * viso) * (liv ? 1 : S(-.105, -.03, q[2])) + .16 * w + .1 * on, -.35 - 1.15 * (1 - g) + (t < .22 ? .9 * S(.055, .085, q[2]) * (1 - viso) : 0), -.42 * av * g - 1.05 * viso - (p[2] < -.02 ? .06 : .10) * (1 - g) + .12 * w * mossi + (fine < 1.5 && b > .22 && Math.abs(p[0]) > .03 && p[2] > -.045 ? .80 * S(1.60, 1.55, q[1]) : 0)] } } }
  if (!liv) { const m = sopraLinea(.08, .001), R = []; for (let i = 0; i < 260; i++) { const s = i & 1 ? 1 : -1, f = mis(1.12, -.80, (i + caso(i, 60)) / 260), z = CZ + Math.sin(f) * .1, p = sulCranio([riga * S(-.06, .02, z) + s * (.0010 + .002 * caso(i, 59)), CY + Math.cos(f) * .1, z], c); if (m(p)) R.push([p, 9000 + i]) }
    teloCorto(N, 1, c, seme, .08, { alto: () => .0014, orlo: (g) => attaccatura(Math.abs(g), .08) + .014 }, { raggio, attaccatura }, 2) // il fondo scuro: sulla riga e sul cocuzzolo si vedeva la pelle
    yield* daVicino(N, c, seme, m, regola, { guide: fasci ? 150 : 230, quante: 2300, altre: R, passi: boccolo ? 22 : fine > 1.5 ? 12 : 17, boccolo, largo: .0027, stretta: fasci ? .18 : .40, alto: fasci ? .0052 : .0082 /* a fasci: ciocche che si separano e testa meno tonda */, mosso: fasci ? .0036 : .0027, volano: .04, fasci, molle: fine > 1.5 ? 7 : 11, ossa: COLLOTESTA, lunghi: true, cala: fine > 1.5 ? undefined : (p, i) => mis(.60, 1.05, Math.pow(caso(i, 5), .6)), separa: (p) => p[2] < -.045 ? undefined : Math.sign(p[0] - riga * S(-.06, .02, p[2])) || 1 }); yield* orlo(N, liv, c, .08, (q) => frangia && q[2] > .05 && Math.abs(q[0]) < .07 ? [q[0] * 3, -1, .15] : [Math.sign(q[0] - riga) * .9, .15, -.8], .026, seme); if (!frangia) yield* fronte(N, c, seme, .08, (q, t, i) => [(Math.sign(q[0] - riga) || 1) * 1.1, .10 - .5 * t, -.55 + .3 * (caso(i, 80) - .5)], { lungo: .046, alto: .0040, riga }); return }
  teloSciolto(N, liv, c, seme, { riga, fine, mossi, frangia }, { raggio, attaccatura, attorno }, COLLOTESTA)
  yield* orlo(N, liv, c, .08, (q) => frangia && q[2] > .05 && Math.abs(q[0]) < .07 ? [q[0] * 3, -1, .15] : [Math.sign(q[0] - riga) * .9, .15, -.8], .026, seme)
}
/** Chi lega basso, i capelli della fronte passano sopra l'orecchio: la strada più corta tagliava il viso. a: la direzione della radice. */
export const sopra = (a, T) => Math.abs(T[0]) > .03 ? 0 : .62 * S(1.714, 1.676, T[1]) * S(-.1, .55, a[2]) * S(1.05, .35, Math.abs(a[0]))
/** Da a a b sulla sfera: la via più corta, o un arco che passa più in alto (h). Colonne vicine restano vicine. */
export const strada = (a, b, t, fi, h) => { const sa = Math.sin(fi) || 1e-3, u = [0, 1, 2].map((i) => a[i] * Math.sin((1 - t) * fi) / sa + b[i] * Math.sin(t * fi) / sa); if (h < .005) return uni(u); const C = uni([a[0] + b[0], a[1] + b[1] + h, a[2] + b[2]]), q = uni([0, 1, 2].map((i) => a[i] * (1 - t) * (1 - t) + 2 * t * (1 - t) * C[i] * 1.2 + b[i] * t * t)), w = Math.min(1, h / .22); return uni([0, 1, 2].map((i) => mis(u[i], q[i], w))) }
/** Tutti i capelli tirati verso un punto T. */
function* raccolta(N, liv, c, seme, T, solo = () => true, quante = 1) {
  if (liv) { teloRaccolto(N, liv, c, seme, T, solo([1, 0, 0]) && solo([-1, 0, 0]) ? 0 : solo([1, 0, 0]) ? 1 : -1, { raggio, attaccatura, sopra, strada }, COLLOTESTA); yield* orlo(N, liv, c, .08, (q) => [T[0] - q[0], T[1] - q[1] + .06, T[2] - q[2]], .024, seme, (p) => solo(p)); return }
  const m = sopraLinea(.08, .002), [, , pl, lar] = FITTO[liv], lente = seme % 3 === 0 ? .0060 : .0036
  const bordo = (p) => p[2] > -.02 && p[1] - attaccatura(angolo(p), .08) < .032, R = liv ? radici(Math.round(FITTO[liv][0] * .85), c, (p) => m(p) && solo(p)) : [...radici(560, c, (p) => m(p) && solo(p)).map(([p, i]) => [p, i, 1]), ...radici(1900, c, (p) => m(p) && solo(p)), ...radici(5200, c, (p) => m(p) && solo(p) && bordo(p)).map(([p, i]) => [p, i + 20000, 2])]
  for (const [p, i, sotto] of R) { if (!liv && i % 150 === 0) yield; if (!liv && Math.abs(p[0]) > .055 && p[1] < 1.704 && p[2] > -.026) continue /* qui ci pensa orecchio.js */; const passi = liv ? Math.max(2, Math.min(pl, 6)) : sotto === 2 ? 7 : p[2] > .02 ? 9 : 6 /* con pochi punti, in cima la corda entrava nel cranio */, a = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), b = uni([T[0] - CX, T[1] - CY, T[2] - CZ]), fi = Math.acos(lim(pun(a, b), -1, 1)), pt = [], no = [], fin = 1 - .10 * caso(i, 1) , r1 = caso(i, 2)
    for (let k = 0; k < passi; k++) { const t = k / (passi - 1) * fin, u = strada(a, b, t, fi, sopra(a, T)), w = .012 * Math.sin(t * PI) * Math.sin(i * 1.7) * .4; u[0] += w; let q = uni(u); { const s = [CX + q[0] * .1, CY + q[1] * .1, CZ + q[2] * .1], an = angolo(s), y = attaccatura(an, .08) + .003; if (k && an < 74 && s[1] < y) q = uni([s[0] - CX, y - CY, s[2] - CZ]) } const r = raggio(q, c) + .0012 + (liv ? 0 : .0030 * S(1.735, 1.775, CY + q[1] * .1) * S(0, .2, t)) + (sotto === 1 ? .0004 : lente + .0035 * r1) * Math.sin(Math.min(1, t * 1.6) * PI / 2) + .004 * S(.75, 1, t); pt.push([CX + q[0] * r, CY + q[1] * r, CZ + q[2] * r])
      if (liv===0 && k>0) dietroOrecchio(pt[k], c===CRANI.maestro)
      no.push(normaleCranio(pt[k], c))
    }
    const w0 = (liv ? .0066 : sotto === 1 ? .0082 : sotto ? .0034 : .0026) * lar * (.7 + .5 * caso(i, 3)); N.ciocca(pt, no, (t) => w0 * (liv ? 1 : mis(sotto === 1 ? .15 : .35, 1, S(0, sotto === 1 ? .15 : .04, t))) * (1 - .5 * t), { tinta: sotto === 1 ? 2 : caso(i, 4) < .2 ? 3 : caso(i, 5) < .28 ? 2 : 0, seme: Math.floor(caso(i, 6) * 31.9), molle: 0, storta: liv < 2 ? (caso(i, 7) - .5) * .5 : 0, da: liv ? 0 : .17 }) }
  yield* orlo(N, liv, c, .08, (q) => [T[0] - q[0], T[1] - q[1] + .06, T[2] - q[2]], .024, seme, (p) => solo(p))
}
export const curva = (P, t) => { const n = P.length - 1, x = lim(t, 0, .9999) * n, i = Math.floor(x), u = x - i, q = (k) => P[lim(k, 0, n)]; return [0, 1, 2].map((j) => { const a = q(i - 1)[j], b = q(i)[j], c = q(i + 1)[j], d = q(i + 2)[j]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u) }) }
/** La coda: fili che escono dall'elastico, si allargano e si stringono in punta. */
export function* coda(N, liv, T, via, R, seme) {
  const n = [1000, 26, 7, 3][liv], g = [14, 6, 4, 3][liv], lar = FITTO[liv][3]
  // da vicino una coda vera: stretta all'elastico, piena a metà, ciocche che ondeggiano insieme e finiscono a lunghezze diverse. Era un nastro liscio
  if (!liv) for (let i = 0; i < n; i++) { if (i % 60 === 59) yield; const j = i % 19, a = j * 2.4 + .55 * (caso(i, 3) - .5), r = Math.min(1, Math.sqrt((j + .5) / 19) + .16 * (caso(i, 2) - .5)), L = .74 + .20 * caso(j, seme + 1) + .12 * caso(i, 1), f0 = caso(j, seme + 7) * 6.28, pt = [], no = []
    for (let k = 0; k < g; k++) { const t = k / (g - 1), q = curva(via, t * L), m = R * r * (.50 + 1.05 * Math.sin(Math.PI * Math.pow(Math.min(1, t * .94 + .03), .72)) * S(0, .30, t)) * mis(1, .62, S(.7, 1, t)), w = .35 * Math.sin(t * 5 + f0), o = .0052 * S(.12, .55, t); pt.push([q[0] + Math.cos(a + w) * m * 1.15 + o * Math.sin(t * 8.5 + f0), q[1] + .3 * Math.sin(a) * m * (1 - t), q[2] + Math.sin(a + w) * m + o * .8 * Math.cos(t * 7.5 + f0 * 1.3) - .004 * S(.1, .5, t)]); no.push(uni([Math.cos(a + w), .15, Math.sin(a + w)])) }
    const c0 = caso(j, seme + 11); N.ciocca(pt, no, (t) => .00175 * lar * (.75 + .5 * caso(i, 5)) * (1 - .8 * t * t), { tinta: c0 < .22 ? 3 : c0 > .74 ? 2 : 0, seme: i % 32, molle: 13, ossa: COLLOTESTA }) }
  else for (let i = 0; i < n; i++) { if (i % 60 === 59) yield; const a = i * 2.4, r = Math.sqrt((i + .5) / n), L = .82 + .2 * caso(i, 1), pt = [], no = []; for (let k = 0; k < g; k++) { const t = k / (g - 1), q = curva(via, t * L), m = R * r * mis(liv ? .42 : .55, 1, S(0, .22, t)) * mis(1, .42, S(.55, 1, t)), w = .25 * Math.sin(t * 7 + i); pt.push([q[0] + Math.cos(a + w) * m, q[1] + .3 * Math.sin(a) * m * (1 - t), q[2] + Math.sin(a + w) * m]); no.push(uni([Math.cos(a + w), .1, Math.sin(a + w)])) }
    N.ciocca(pt, no, (t) => (liv ? .0052 : .0017) * lar * (1 - (liv ? .5 : .75) * t * t), { tinta: caso(i, 4) < .25 ? 3 : r < .6 ? 2 : 0, seme: i % 32, molle: 13, ossa: COLLOTESTA }) }
  elastico(N, liv, T, uni([via[1][0] - T[0], via[0][1] - T[1] + .002, via[0][2] - T[2]]), liv ? .0115 : .0098)
}
/** L'elastico: un anello nella tinta 1. */
export function elastico(N, liv, c, d, r) { if (liv > 1) return; const s1 = uni(cro(d, [.2, 1, .1])), s2 = cro(d, s1), n = liv ? 7 : 13, pt = [], no = []; for (let k = 0; k <= n; k++) { const a = k / n * 2 * PI, u = [0, 1, 2].map((j) => s1[j] * Math.cos(a) + s2[j] * Math.sin(a)); pt.push([0, 1, 2].map((j) => c[j] + d[j] * .004 + u[j] * r)); no.push(u) } N.ciocca(pt, no, () => .0048, { tinta: 1, seme: 3, tonda: .9, ossa: COLLOTESTA }) }
/** Dove nascono le tre ciocche di una treccia: ognuna parte larga sulla testa (da sopra l'orecchio, da dietro, dalla nuca) e si stringe entrando nell'intreccio. */
export const nascono = (c, T, s) => (q, f, p0, n0) => {
  const [y, z, ly, lz] = [[.050, -.014, .016, .016], [.022, -.052, .030, .014], [-.020, -.040, .014, .022]][q], u = caso(f * 3 + q, 71) * 2 - 1, v = caso(f * 3 + q, 72) * 2 - 1, K = 9, P = [], M = [], da = sulCranio([s * .085, T[1] + y + ly * u, T[2] + z + lz * v], c)
  for (let k = 0; k < K; k++) { const t = k / K, e = S(0, 1, t) * .55 + t * .45, d = [0, 1, 2].map((j) => mis(da[j], p0[j], e)), sul = sulCranio(d, c), n = normaleCranio(sul, c), h = .0008 + .0040 * S(0, .4, t) * (.4 + .6 * caso(f, 73 + q)) + .010 * Math.sin(t * PI * .85) * t, w = S(.72, 1, t), q1 = [0, 1, 2].map((j) => mis(sul[j] + n[j] * h, d[j], w)); if (k > 0 && q === 0) dietroOrecchio(q1, c === CRANI.maestro); P.push(q1); M.push(uni([0, 1, 2].map((j) => mis(n[j], n0[j], w)))) }
  return [P, M]
}
/** Una treccia di tre ciocche lungo una curva. */
export function* treccia(N, liv, via, R, seme, nascita = null) {
  N.rado = 1; /* una treccia rada ha i buchi: meno fili, ma più larghi */ const giri = 4.5, g = [84, 16, 5, 3][liv], fili = [FOLTO.k < 1 ? 9 : 15, 2, 1, 1][liv], lar = [FOLTO.k < 1 ? .56 : .40, 2.1, 3, 3.6][liv]
  for (let q = 0; q < 3; q++) for (let f = 0; f < fili; f++) { if (f % 4 === 3) yield; const pt = [], no = [], fa = (f / fili) * 2 * PI + q; for (let k = 0; k < g; k++) { const t = k / (g - 1), a = curva(via, t), b = curva(via, Math.min(1, t + .02)), d = uni([b[0] - a[0], b[1] - a[1] - 1e-5, b[2] - a[2]]), n = uni([a[0] * .4, 0, a[2] + .12]), s = uni(cro(d, n)), fuori = cro(s, d), ph = t * giri * 2 * PI + q * 2 * PI / 3, m = R * mis(1, .55, t), x = Math.sin(ph) * m * .82, z = Math.sin(ph * 2) * m * .42, c = m * (liv ? .46 : .30 + .17 * caso(f, 81 + q)), u = [0, 1, 2].map((j) => s[j] * Math.cos(fa + ph * .5) + fuori[j] * Math.sin(fa + ph * .5)); pt.push([0, 1, 2].map((j) => a[j] + s[j] * x + fuori[j] * (z + m * .5) + u[j] * c)); no.push(uni(u)) } let da0 = 0, inizio = 0; if (nascita) { const [a, b] = nascita(q, f, pt[0], no[0]); inizio = a.length; pt.unshift(...a); no.unshift(...b); da0 = .40 } N.ciocca(pt, no, (t) => (liv ? .0050 : mis(.0016, .0039, S(0, inizio / g, t))) * lar, { fino: .66, da: liv ? 0 : da0 || .17, tinta: f % 3 === 1 ? 3 : f % 3 === 2 ? 2 : 0, seme: (q * 9 + f * 3) % 32, molle: 5, ossa: COLLOTESTA, tonda: .7 }) }
  const e = curva(via, .995), p = curva(via, .93); elastico(N, liv, e, uni([e[0] - p[0], e[1] - p[1], e[2] - p[2]]), R * .55); const n = [22, 10, 3, 1][liv]; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .006 * Math.sqrt((i + .5) / n); N.ciocca([0, .5, 1].map((t) => [e[0] + Math.cos(a) * r * (1 + 1.2 * Math.sin(t * PI)), e[1] - .045 * t, e[2] + Math.sin(a) * r * (1 + 1.2 * Math.sin(t * PI)) - .004 * t]), [0, 1, 2].map(() => uni([Math.cos(a), .1, Math.sin(a)])), (t) => .0032 * lar * (1 - .6 * t), { seme: i % 32, molle: 5, ossa: COLLOTESTA }) }
}
// Barbe, baffi, sopracciglia e ciglia: src/barbe.js
Object.assign(TAGLI, tagliBarba())
export { BARBE }
/** Le chiome che scendono sotto l'orecchio o sporgono dietro: non stanno dentro un casco. */
export const LUNGHI = ['lunghi', 'lisci', 'frangia', 'boccoli'], GRANDI = ['ricci', ...LUNGHI, 'coda', 'codabassa', 'raccolti', 'trecce', 'treccia', 'caschetto', 'mediolungo'], CHIOME = [...GRANDI, ...Object.keys(CORTI), 'corona']
/** Quanto sono salite le tempie, da 0 a 1: la stessa misura per le ciocche e per la tinta sotto. */
const STEMPIO = { corona: .4, stempiati: .5, ciuffo: .12, corti: .12, cortiCoperti: .12 }
/** La linea dei capelli legati di donne e bambine, da dare al posto della stempiatura. */
export const BASSA = -.5, lineaDi = (n) => ['coda', 'codabassa', 'raccolti', 'treccia', 'trecce'].includes(n) ? BASSA : stempioDi(n)
export function stempioDi(n) { return STEMPIO[n] ?? .1 }
/** I tagli che non passano da chiome.js: qui i fili in meno si tolgono uno sì e uno no. */
const RADI = ['ricci', 'coda', 'codabassa', 'raccolti', 'trecce', 'treccia', 'corona', 'basette']
/** Quanto la massa dei capelli si alza dal cranio (metri): in cima e ai lati. Al bordo resta sulla pelle e cresce in tre centimetri, quindi l'attaccatura non si stacca. */
const VOLUME = { lunghi: [.0165, .0050], caschetto: [.015, .010], coda: [.0175, .0070], raccolti: [.0195, .0090], trecce: [.0150, .0060], lisci: [.0155, .0050], frangia: [.0165, .0060], boccoli: [.0180, .0100], mediolungo: [.013, .0085], codabassa: [.0190, .0090], treccia: [.0180, .0080], corti: [.0070, .0028], scalato: [.0115, .0052], riga: [.0100, .0040], mosso: [.0120, .0075], spettinato: [.0085, .0055], scodella: [.0115, .0070], stempiati: [.0050, .0022], cortiCoperti: [.0020, .0005], ciuffo: [.0110, .0024], ricci: [.0085, .0070] }
/** Si chiama mentre si cuce, a testa scoperta: sotto un berretto il volume non c'è. */
export function gonfia(p, n, testa, seme, vol = 1) {
  if (n === 'frangia' && p[2] > .045 && Math.abs(p[0]) < .07) vol *= 1 - .7 * S(.045, .075, p[2]) * S(1.795, 1.765, p[1]) // la frangia sta sulla fronte, non è una visiera
  const V = VOLUME[n], [x, y, z] = p; if (!V || y < 1.52) return
  const c = CRANI[testa], a = [x - CX, y - CY, z - CZ], l = Math.hypot(...a) || 1, via = l - raggio(a.map((q) => q / l), c); if (via > .034) return
  const d = y - attaccatura(Math.abs(Math.atan2(x, z - .008)) * 180 / PI, .08), w = Math.max(S(.001, .034, d), S(.002, .026, via) * (SCIOLTI.includes(n) ? 1 : 0)) * S(1.52, 1.64, y); if (w <= 0) return
  const h = w * vol * mis(V[1], V[0], S(1.70, 1.785, y)) * (1 + .08 * onda(x * .5, y * .5, z * .5 + seme % 6)); for (let j = 0; j < 3; j++) p[j] += a[j] / l * h
  if (LUNGHI.includes(n) || n === 'caschetto') p[1] += .0085 * vol * S(1.755, 1.80, y) * Math.exp(-((x / .050) ** 2)) * S(.09, .03, z) // la cima è tonda: divisi dalla riga, da dietro facevano un tetto piatto
}
const SCIOLTI = [...LUNGHI, 'caschetto', 'mediolungo']
/** Ognuno li porta lunghi a modo suo: si allungano o si accorciano le punte, dal collo in giù. k = 1 com'è il taglio. */
export function allunga(p, k) { if (p[1] < 1.60) p[1] = 1.60 - (1.60 - p[1]) * k }
/** Le chiome da vicino pesano mezzo megabyte l'una: restano le ultime che sono servite. */
const TENUTE = 48
const FATTI = new Map()
/** Il pezzo di un taglio a un livello; nasce la prima volta e resta. */
export function taglio(n, liv, testa, seme) { const g = taglioPiano(n, liv, testa, seme); let q; while (!(q = g.next()).done); return q.value }
/** Lo stesso a fettine: chi la chiama decide quando andare avanti (una chioma intera sono decine di millisecondi). */
export function* taglioPiano(n, liv, testa = 'tu', seme = 0) {
  const v = seme % 6, k = `${n}|${liv}|${testa}|${v}|${liv ? 1 : FOLTO.k}`
  let z = FATTI.get(k)
  if (!z) {
    const N = new Nastri(), barba = BARBE.includes(n), chioma = CHIOME.includes(n)
    const corto = !!CORTI[n] || ['corona','cortiCoperti'].includes(n)
    if (!liv && (barba || chioma || corto)) N.fine = { barba, folta: n==='barbapiena' || n==='barbalunga', corto, lunghi:LUNGHI.includes(n), seme:v, resto:n==='cortiCoperti' ? 0 : barba ? 820 : 860 }
    if (!liv && FOLTO.k < 1 && RADI.includes(n)) N.rado = Math.pow(FOLTO.k, .6)
    yield* TAGLI[n](N, liv, CRANI[testa], v, testa)
    N.fine=null; N.rado = 1
    if ((!liv || CORTI[n]) && (chioma || corto)) { posaSuTesta(N.P, testa, CRANI[testa], MAGLIE[testa]); yield }
    if (!liv && chioma) yield* radiciFini(N,n,testa,v,MAGLIE[testa],sullaPelle,peli,attaccatura)
    if (!liv && (chioma || corto || n==='basette' || n==='sottoCasco')) {
      liberaOrecchio(N.P,testa,SCIOLTI.includes(n)||n==='ricci')
    }
    if (!liv && VESTE_ORECCHIO.includes(n)) yield* attornoOrecchio(N, n, testa, v, sullaPelle, peli)
    yield
    z = N.pezzo()
    FATTI.set(k, z)
    if (!liv) { const L = [...FATTI.keys()].filter((q) => q.split('|')[1] === '0'); if (L.length > TENUTE) FATTI.delete(L[0]) }
  }
  else if (!liv) { FATTI.delete(k); FATTI.set(k, z) } // usata adesso: va in fondo alla fila
  return z
}
