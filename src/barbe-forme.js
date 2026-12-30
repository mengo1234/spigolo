// Le forme di barbe, baffi, basette e sopracciglia: dove crescono, quanto sono lunghe, da che parte vanno. Solo conti, nessuna grafica: le usano le teste della gente (barbe.js) e quelle nuove (testa-nuova.js).
// Le misure sono sul viso di ciascuno: si prendono dai suoi punti (naso, labbra, mento, orecchio), quindi ogni modello va su ogni testa.
// Per aggiungere un modello: una voce in MODELLI (millimetri). seminaBarba(pelle, 'barbapiena', { seme }) → peli { p: punti, n, tri, bar, … }.
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const dado = (s) => { let a = (s * 2654435761 + 97) >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
/** Macchie morbide, larghe circa un centimetro: diradano la barba dove capita. */
const macchie = (x, y, z, s) => .5 + .5 * Math.sin(x * 410 + s * 1.7 + 1.3 * Math.sin(y * 330 + s)) * Math.sin(y * 370 + z * 190 + s * 2.3 + 1.1 * Math.sin(x * 290 + z * 240))

/** Lunghezze in mm e quanto è folta ogni zona (0..1). sfuma: quanti mm ci mette il bordo sulle guance a sparire; alta: quanto sale sulle guance; giu: quanto scende sul collo; ombra: la pelle scurita sotto.
 *  alza: quanto il pelo si stacca; onda: quanto è mosso; ciocche: quanto si raccolgono le punte (1 niente); punta: quanto si stringe in fondo; chioma: 'incolta' dirada a chiazze. */
export const MODELLI = {
  ricrescita: { nome: 'ombra di due giorni', peli: 4200, lungo: { baffo: 1.5, mento: 1.7, guancia: 1.4, basetta: 1.7, collo: 1.3 }, folta: { baffo: .85, mosca: .9, mento: 1, guancia: .62, basetta: .85, collo: .55 }, sfuma: 15, alta: 0, giu: 24, ombra: .34, alza: .42, onda: .02, ciocche: 1, chiazze: .12, spesso: .8, nodi: 2 },
  barbacorta: { nome: 'corta curata', peli: 6400, lungo: { baffo: 5.5, mento: 6.5, guancia: 4.2, basetta: 4.2, collo: 3.4 }, folta: { baffo: 1, mosca: 1, mento: 1, guancia: .74, basetta: .9, collo: .75 }, sfuma: 16, alta: -2, giu: 14, ombra: .55, alza: .36, onda: .05, ciocche: .88, chiazze: .08, spesso: .95, nodi: 3 },
  barbaincolta: { nome: 'corta incolta', peli: 5200, lungo: { baffo: 7, mento: 9, guancia: 5, basetta: 5.5, collo: 5.5 }, folta: { baffo: 1, mosca: 1, mento: 1, guancia: .70, basetta: .85, collo: .68 }, sfuma: 17, alta: 3, giu: 26, ombra: .50, alza: .52, onda: .10, ciocche: .8, chiazze: .12, spesso: .95, nodi: 3, ribelli: .14 },
  barbapiena: { nome: 'piena', peli: 5600, lungo: { baffo: 13, mento: 25, guancia: 11, basetta: 8, collo: 15 }, folta: { baffo: 1, mosca: 1, mento: 1, guancia: .82, basetta: .92, collo: .9 }, sfuma: 15, alta: 2, giu: 17, ombra: .72, alza: .50, onda: .085, ciocche: .55, chiazze: .1, spesso: 1.15, nodi: 4, punta: .30 },
  barbalunga: { nome: 'lunga', peli: 5200, lungo: { baffo: 17, mento: 64, guancia: 23, basetta: 10, collo: 40 }, folta: { baffo: 1, mosca: 1, mento: 1, guancia: 1, basetta: .95, collo: .75 }, sfuma: 9, alta: 3, giu: 15, ombra: .72, alza: .46, onda: .06, ciocche: .42, chiazze: .08, spesso: 1.1, nodi: 5, punta: .42 },
  montanara: { nome: 'da montanaro', peli: 5400, lungo: { baffo: 21, mento: 46, guancia: 24, basetta: 14, collo: 28 }, folta: { baffo: 1, mosca: 1, mento: 1, guancia: 1, basetta: 1, collo: .95 }, sfuma: 12, alta: 6, giu: 22, ombra: .74, alza: .62, onda: .13, ciocche: .5, chiazze: .1, spesso: 1.15, nodi: 5, punta: .22, ribelli: .13, sporge: -.6 },
  pizzo: { nome: 'pizzetto', peli: 2300, lungo: { baffo: 0, mento: 17, guancia: 0, basetta: 0, collo: 8 }, folta: { baffo: 0, mosca: 1, mento: 1, guancia: 0, basetta: 0, collo: .8 }, stretto: .92, sfuma: 4, alta: 0, giu: 7, ombra: .6, alza: .42, onda: .07, ciocche: .55, chiazze: .05, spesso: 1, nodi: 5, punta: .5 },
  pizzetto: { nome: 'pizzetto coi baffi', peli: 3700, lungo: { baffo: 9, mento: 15, guancia: 7, basetta: 0, collo: 7 }, folta: { baffo: 1, mosca: 1, mento: 1, guancia: 1, basetta: 0, collo: .8 }, stretto: 1.42, sfuma: 4, alta: 0, giu: 7, ombra: .6, alza: .40, onda: .07, ciocche: .6, chiazze: .05, spesso: 1, nodi: 4, punta: .42 },
  basettoni: { nome: 'basette lunghe', peli: 2900, lungo: { baffo: 0, mento: 0, guancia: 11, basetta: 11, collo: 6 }, folta: { baffo: 0, mosca: 0, mento: 0, guancia: .95, basetta: 1, collo: .5 }, dietro: .46, sfuma: 7, alta: -2, giu: 4, ombra: .6, alza: .52, onda: .09, ciocche: .62, chiazze: .05, spesso: 1.05, nodi: 4 },
  soli_baffi: { nome: 'baffi folti', peli: 2100, lungo: { baffo: 15, mento: 0, guancia: 0, basetta: 0, collo: 0 }, folta: { baffo: 1 }, sfuma: 4, ombra: .5, alza: .52, onda: .05, ciocche: .6, chiazze: 0, spesso: 1.05, nodi: 5, sporge: -.5, largo: 1.22 },
  baffoni: { nome: 'baffi a manubrio', peli: 2300, lungo: { baffo: 27, mento: 0, guancia: 0, basetta: 0, collo: 0 }, folta: { baffo: 1 }, sfuma: 4, ombra: .5, alza: .42, onda: .025, ciocche: .22, chiazze: 0, spesso: 1.0, nodi: 7, sporge: 1.6, largo: 1.12, manubrio: 1 },
  baffetti: { nome: 'baffi sottili', peli: 1250, lungo: { baffo: 5.6, mento: 0, guancia: 0, basetta: 0, collo: 0 }, folta: { baffo: 1 }, sfuma: 2, ombra: .42, alza: .30, onda: .03, ciocche: .85, chiazze: 0, spesso: .9, nodi: 3, sporge: .4, largo: 1.02, sottile: .52 },
}

/** Una pelle su cui piantare: P e N tre numeri a vertice, T i triangoli; buono(i) falso dove non cresce niente (bocca, occhi); segni: i punti del viso { naso, su, giu: altezze sotto il naso e dei bordi delle labbra al centro; ang: [x, y, z] l'angolo della bocca; mento, sotto: altezze della punta e del fondo del mento; ore: [x, y, z] davanti all'orecchio; mand: [x, y, z] l'angolo della mandibola }. */
export class Pelle {
  constructor(P, N, T, segni, buono = () => true) {
    this.P = P; this.N = N; this.s = segni; const { ang, naso, giu, ore, sotto } = segni, C = this.C = .009; this.caselle = new Map()
    const n = P.length / 3; this.k = (x, y, z) => (Math.floor(x / C) + 40) + 100 * ((Math.floor(y / C) & 1023) + 1024 * (Math.floor(z / C) + 40)); const su = ore[1] + .075 /* fin sopra le sopracciglia */, sta = (i) => P[i * 3 + 1] > sotto - .085 && P[i * 3 + 1] < su && P[i * 3 + 2] > ore[2] - .06
    // la parte più avanti del labbro, spicchio per spicchio: i baffi le stanno sopra
    this.labbro = new Float32Array(16); for (let i = 0; i < n; i++) { const x = Math.abs(P[i * 3]), y = P[i * 3 + 1]; if (y > giu - .002 && y < naso - .003 && x < ang[0] * 1.6) { const b = Math.round(x / (ang[0] * 1.6) * 15); this.labbro[b] = Math.max(this.labbro[b], P[i * 3 + 2]) } } for (let b = 1; b < 16; b++) if (!this.labbro[b]) this.labbro[b] = this.labbro[b - 1]
    this.T = []; this.A = []; let area = 0
    for (let k = 0; k < T.length; k += 3) { const a = T[k], b = T[k + 1], c = T[k + 2]; if (!sta(a) || !sta(b) || !sta(c) || !buono(a) || !buono(b) || !buono(c)) continue
      const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3; if (Math.abs(x) < ang[0] * 1.05 && y > sotto + .012 && y < naso + .004 /* più su c'è la fronte: con le labbra piene perdeva le sopracciglia */ && z < this.fronte(Math.abs(x)) - (y > giu - .003 ? .0085 : .030)) continue // l'interno della bocca
      const q = [0, 1, 2].map((e) => P[b * 3 + e] - P[a * 3 + e]), r = [0, 1, 2].map((e) => P[c * 3 + e] - P[a * 3 + e]); area += Math.hypot(q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]) / 2; this.T.push(a, b, c); this.A.push(area)
      for (const i of [a, b, c]) { const h = this.k(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), l = this.caselle.get(h); l ? l.includes(i) || l.push(i) : this.caselle.set(h, [i]) } }
  }
  fronte(x) { const u = lim(x / (this.s.ang[0] * 1.6)) * 14.99, i = u | 0; return mis(this.labbro[i], this.labbro[i + 1], u - i) }
  /** Solo i triangoli dove forza(p) > 0 in un angolo, a metà di un lato o nel centro: { T, A } per pesca. Pescare su tutta la faccia per trovare i baffi costa cento volte tanto. */
  parte(forza) {
    const T = [], A = [], P = this.P; let area = 0; for (let k = 0; k < this.A.length; k++) { const t = [this.T[k * 3], this.T[k * 3 + 1], this.T[k * 3 + 2]], q = (a, b, c) => forza([0, 1, 2].map((e) => P[t[0] * 3 + e] * a + P[t[1] * 3 + e] * b + P[t[2] * 3 + e] * c)); if (q(1, 0, 0) > 0 || q(0, 1, 0) > 0 || q(0, 0, 1) > 0 || q(.34, .33, .33) > 0 || q(.5, .5, 0) > 0 || q(0, .5, .5) > 0 || q(.5, 0, .5) > 0) { area += this.A[k] - (k ? this.A[k - 1] : 0); T.push(...t); A.push(area) } } return { T, A }
  }
  /** Un punto a caso sulla pelle: p, n, il triangolo e dove sta nel triangolo. */
  pesca(r, L = this) {
    let a = 0, b = L.A.length - 1; const x = r() * L.A[b]; while (a < b) { const m = a + b >> 1; L.A[m] < x ? a = m + 1 : b = m } let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v }
    const t = [L.T[a * 3], L.T[a * 3 + 1], L.T[a * 3 + 2]], w = [1 - u - v, u, v], f = (A) => [0, 1, 2].map((e) => A[t[0] * 3 + e] * w[0] + A[t[1] * 3 + e] * w[1] + A[t[2] * 3 + e] * w[2]), p = f(this.P), n = f(this.N), l = Math.hypot(...n) || 1; return { p, n: n.map((q) => q / l), tri: t, bar: w }
  }
  /** Tiene q fuori dalla pelle di almeno h: guarda il vertice più vicino e il suo piano. */
  fuori(q, h) {
    const C = this.C, P = this.P, N = this.N; let m = 1e9, j = -1; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { const l = this.caselle.get(this.k(q[0] + x * C, q[1] + y * C, q[2] + z * C)); if (l) for (const i of l) { const d = (P[i * 3] - q[0]) ** 2 + (P[i * 3 + 1] - q[1]) ** 2 + (P[i * 3 + 2] - q[2]) ** 2; if (d < m) { m = d; j = i * 3 } } }
    if (j < 0) return q; const d = (q[0] - P[j]) * N[j] + (q[1] - P[j + 1]) * N[j + 1] + (q[2] - P[j + 2]) * N[j + 2]; if (d < h) { q[0] += N[j] * (h - d); q[1] += N[j + 1] * (h - d); q[2] += N[j + 2] * (h - d) } return q
  }
}

/** Le altezze dei bordi delle labbra a quella distanza dal centro. */
const labbroSu = (s, x) => mis(s.su, s.ang[1], S(.35 * s.ang[0], 1.06 * s.ang[0], x)), labbroGiu = (s, x) => mis(s.giu, s.ang[1], S(.40 * s.ang[0], 1.06 * s.ang[0], x))
/** Quanto un punto sta in ogni zona, e quanto è folta lì la barba M. Torna { d: densità 0..1, z: i pesi delle zone }. */
export function zone(p, s, M, seme = 0) {
  const x = Math.abs(p[0]), y = p[1], z = p[2], ax = s.ang[0], k = x / ax, Z = { baffo: 0, mosca: 0, mento: 0, guancia: 0, basetta: 0, collo: 0 }, prof = (z - s.ore[2]) / (s.ang[2] - s.ore[2]) // 0 all'orecchio, 1 all'angolo della bocca
  const F = M.folta, grana = (macchie(p[0], y, z, seme) - .5), mm = .001
  if (z < s.ore[2] - .004 - .03 * S(s.mand[1], s.sotto - .01, y) || prof < .08 && x > s.ore[0] + (M.fine ? .006 : .0025)) return { d: 0, z: Z }
  // i baffi: dal naso al bordo del labbro, più bassi verso gli angoli
  if (prof > .80 && k < 1.6) {
    const basso = labbroSu(s, x) + .0006, tetto = mis(s.naso - .0012 - .0105 * S(.35, 1.35, k), basso + .0065, k < 1.1 ? 1 - (M.sottile ? 0 : 1) : 0), alto = M.sottile ? basso + (s.naso - s.su) * M.sottile * (1 - .35 * S(.5, 1.05, k)) : tetto, lar = M.largo ?? 1.2
    Z.baffo = S(alto + .0008, alto - .0030, y) * S(basso - .0012 - (k > 1 ? .010 * (k - 1) * 2.2 : 0), basso + .0008, y) * S(lar + .10, lar - .16, k) * mis(.70, 1, S(.02, .16, k))
  }
  const labbra = x < ax * 1.07 && y > labbroGiu(s, x) - .0010 && y < labbroSu(s, x) + .0004
  if (!labbra) {
    const sotto = labbroGiu(s, x) - y
    if (sotto > 0 && prof > .8) { Z.mosca = S(.011, .006, x) * S(0, .0015, sotto) * S(.017, .011, sotto); const giuM = S(.0085, .0145, s.giu - y); Z.mento = S(M.stretto ? 1.0 : 1.45, .70, k) * giuM * S(s.sotto - .004, s.sotto + .004, y) }
    // la mandibola: sotto comincia il collo
    const osso = mis(s.mand[1] - .003, s.sotto + .003, S(0, 1.02, prof)), linea = s.ang[1] + .0015 + (s.ore[1] - .014 - s.ang[1]) * Math.max(0, 1 - Math.max(0, prof)) ** 1.55 + (M.alta ?? 0) * mm * Math.sin(lim(prof) * Math.PI) * 1.3 + grana * .005 + (F.baffo && F.guancia ? .0065 * S(.62, .92, prof) : 0), sf = M.sfuma * mm
    const sulla = S(linea + sf * .25, linea - sf, y), sulCollo = S(osso - (M.giu ?? 10) * mm, osso - (M.giu ?? 10) * mm * .25, y), tutta = sulla * (1 - Z.baffo) * (prof < 1.0 ? 1 : S(.55, .95, k + S(.004, .014, s.giu - y))) * (y > s.ang[1] ? S(1.02, 1.28, k) : 1)
    Z.basetta = S(.36, .20, prof) * S(s.ore[1] + .021 + (M.fine ? .016 : 0), s.ore[1] + .009 + (M.fine ? .012 : 0), y) /* fine: la basetta arriva dentro i capelli */ * S(s.mand[1] + .004, s.mand[1] + .020, y) * S(-.02, .05, prof)
    Z.collo = S(osso + .002, osso - .004, y) * sulCollo
    Z.guancia = Math.max(0, tutta * S(osso - .004, osso + .003, y) * (1 - Z.mento) * (1 - .8 * Z.basetta) - Z.mosca)
    if (M.stretto) { const t = S(M.stretto + .16, M.stretto - .06, k * (prof > .75 ? 1 : 9)); Z.guancia *= t; Z.collo *= t; Z.mento *= t; if (!F.guancia) Z.guancia = 0 }
    if (M.dietro) { const t = S(M.dietro + .07, M.dietro - .10, prof + (s.ang[1] - y) * 3); Z.guancia *= t; Z.collo *= t }
    { const t = S(-.06, .13, prof + grana * .10); Z.guancia *= t; Z.collo *= t } // verso l'orecchio finisce sfumando, non con un taglio dritto
    // ai lati della mosca la barba è sempre rada
    if (!M.stretto || F.guancia) { const rado = S(.0075, .0105, x) * S(1.02, .72, k) * S(.0165, .010, s.giu - y); Z.mento *= 1 - .55 * rado; Z.guancia *= 1 - .5 * rado }
  }
  let d = 0; for (const n in Z) d += Z[n] * (F[n] ?? 0); d = lim(d); if (M.chiazze) d *= 1 - M.chiazze * S(.12, .72, .5 + grana) * (Z.baffo > .4 || Z.mento > .5 ? .35 : 1)
  return { d, z: Z }
}
const lunghezza = (z, M) => { let a = 0, b = 1e-6; for (const n in z) { const w = z[n] * ((M.folta[n] ?? 0) > 0), l = n === 'mosca' ? Math.min(M.lungo.mento, Math.max(5, M.lungo.mento * .42)) : M.lungo[n] ?? 0; a += w * l; b += w } return a / b * .001 }
const via = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v }

/** Un pelo guida: nasce, segue la pelle, poi pesa verso il basso; non entra mai nella pelle né in bocca. */
function cresce(pelle, { p, n }, z, M, L, r, seme) {
  const s = pelle.s, lato = Math.sign(p[0]) || 1, x0 = Math.abs(p[0]), k = x0 / s.ang[0], K = Math.max(3, M.nodi), pt = [[...p]], ds = L / (K - 1), baffo = z.baffo > .3 && z.baffo >= z.mento + z.guancia
  // da che parte va il pelo in ogni zona
  const d = [0, 0, 0], ag = (w, a, b, c) => { d[0] += w * a; d[1] += w * b; d[2] += w * c }, apre = S(0, .60, k)
  ag(z.baffo, lato * mis(.20, 1, apre), -mis(1, .50, S(.05, .9, k)) - .5 * S(1, 1.35, k), -.12 * apre); ag(z.mosca, 0, -1, .15); ag(z.mento, -lato * .12, -1, .25); ag(z.guancia, lato * .04, -1, .20); ag(z.basetta, 0, -1, .06); ag(z.collo, -lato * .15, -.75, .60)
  const fase = p[0] * 95 + p[1] * 120 + p[2] * 80 + seme, sb = mis(.10, .24, M.chiazze ?? 0); d[0] += (r() - .5) * sb * 2 + .13 * Math.sin(fase); d[1] += (r() - .5) * sb; d[2] += (r() - .5) * sb * 2
  let t = via([0, 1, 2].map((e) => d[e] - n[e] * (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / (Math.hypot(...d) || 1))); const al = M.alza * (baffo ? .8 : 1) * (.75 + .5 * r()); let v = via([0, 1, 2].map((e) => t[e] + n[e] * al))
  const peso = baffo ? .10 : mis(.16, .42, S(.010, .050, L)), f1 = r() * .8 + fase * .6, onda = M.onda * L, q = [...p]
  for (let j = 1; j < K; j++) {
    const u = j / (K - 1)
    if (M.manubrio) { // i baffoni seguono una linea: fuori, un filo in giù, poi le punte in su
      const a = Math.abs(q[0]) / s.ang[0], giu = a < .95 ? -.40 : a < 1.25 ? mis(-.40, .25, S(.95, 1.25, a)) : mis(.25, 1.5, S(1.25, 1.62, a)); v = via([mis(v[0], lato, .55), mis(v[1], giu, .75), mis(v[2], -.30 * S(.4, 1.3, a), .5)])
    } else { v[1] -= peso; if (baffo) { v[0] += lato * .10; v[2] -= .10 * S(.5, 1.2, Math.abs(q[0]) / s.ang[0]) } via(v) }
    for (let e = 0; e < 3; e++) q[e] += v[e] * ds
    q[0] += onda * u * Math.sin(f1 + u * 5.2) * .5; q[2] += onda * u * Math.cos(f1 * 1.3 + u * 4.4) * .5
    if (baffo) { // sul labbro, mai in bocca: chi è lungo scavalca e resta davanti
      const x = Math.abs(q[0]), limite = labbroSu(s, x) - (M.sporge ?? 1.8) * .001 * S(1.15, .75, x / s.ang[0]); if (x < s.ang[0] * 1.12 && q[1] < limite) q[1] = limite - (limite - q[1]) * .12
      const av = pelle.fronte(x) + .0011 + .0016 * u; if (x < s.ang[0] * 1.02 && q[1] < labbroSu(s, x) + .003 && q[2] < av) q[2] = av
    } else if (Math.abs(q[0]) < s.ang[0] * 1.03 && q[1] > s.giu - .012 && q[1] < s.giu + .002) { const av = pelle.fronte(Math.abs(q[0])) - .010; if (q[2] < av) q[2] = av }
    if (M.punta && q[1] < s.sotto) { const g = S(s.sotto, s.sotto - .055, q[1]) * M.punta; q[0] *= 1 - g * .30; q[2] = mis(q[2], s.ang[2] - .030, g * .22) }
    pelle.fuori(q, .0005 + (baffo ? .0008 : Math.min(.004, L * .10)) * u); if (baffo && q[0] * lato < .0005) q[0] = lato * .0005; pt.push([...q])
  }
  return pt
}

/** Le barbe. quanti: moltiplica i peli; corta: le lunghezze. Ogni pelo: { p: [punti], n: normale della pelle, tri, bar, largo (mezza larghezza, m), tinta 0..1, grigio 0..1 (quanto è probabile che lì sia grigio), dentro 0..1 (quanto sta sotto agli altri), baffo, L }. A fettine. */
export function* seminaBarba(pelle, nome, { seme = 0, quanti = 1, guide = 0, corta = 1, baffi = 1 /* quante volte più fitti del resto */ } = {}) {
  const M = MODELLI[nome], s = pelle.s, r = dado(seme * 31 + nome.length * 7 + nome.charCodeAt(1)), G = [], CG = new Map(), ce = .010, kg = (p) => Math.floor(p[0] / ce) + 32 + 64 * (Math.floor(p[1] / ce) + 512 * (Math.floor(p[2] / ce) + 32)); if (!M) return []; const Q = pelle.parte((p) => zone(p, s, M, seme).d); if (!Q.A.length) return []; yield
  const ng = guide || Math.round(lim(M.peli * .075, 120, 460)); for (let g = 0, prove = 0; g < ng && prove < ng * 60; prove++) { if (prove % 200 === 199) yield; const c = pelle.pesca(r, Q), { d, z } = zone(c.p, s, M, seme); if (d < .12 || r() > .3 + d) continue; const L = lunghezza(z, M) * corta; if (L < .0004) continue; const pt = cresce(pelle, c, z, M, L, r, seme), o = { r: c.p, pt, L, b: z.baffo > .3 }; G.push(o); const h = kg(c.p); CG.has(h) ? CG.get(h).push(o) : CG.set(h, [o]); g++ }
  const out = [], n = Math.round(M.peli * quanti), ribelli = M.ribelli ?? .07; if (!G.length) return out
  // le guide attorno a una casella, cercate una volta sola: prima le vicine, poi sempre più larghe
  const VI = new Map(), vicine = (p) => { const h = kg(p); let l = VI.get(h); if (l) return l; l = []; for (let R = 1; R < 5 && l.length < 3; R++) { l = []; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let w = -R; w <= R; w++) { const q = CG.get(h + x + 64 * (y + 512 * w)); if (q) l.push(...q) } } VI.set(h, l); return l }
  for (let i = 0, prove = 0; i < n && prove < n * 40; prove++) { if (prove % 300 === 299) yield; const c = pelle.pesca(r, Q), { d, z } = zone(c.p, s, M, seme); if (d < .03 || r() > (M.fine ? d ** .65 : d) * mis(.40, 1, Math.max(z.baffo, z.mosca, z.mento * .32, z.guancia * .50, z.basetta * .5)) / (z.baffo > .3 ? 1 : baffi) || z.baffo > .3 && Math.abs(c.p[0]) < .0005) continue; i++; const b = z.baffo > .3, orlo = M.fine && !b ? mis(1, S(.05, .42, d), M.fine * (1 - Math.min(1, z.mento * 1.5))) : 1 // fine: verso il bordo sulla guancia i peli si fanno corti e sottili, non radi
    let g = null, m = 1e9; for (const o of vicine(c.p)) { if (o.b !== b || o.r[0] * c.p[0] < 0 && Math.abs(c.p[0]) > .002) continue; const x = o.r[0] - c.p[0], y = o.r[1] - c.p[1], w = o.r[2] - c.p[2], e = x * x + y * y + w * w; if (e < m) { m = e; g = o } } if (!g) continue
    const matto = r() < ribelli, l0 = r(), corto = mis(.42, 1.05, Math.sqrt(l0)) * (.50 + .50 * S(.05, .75, d)) * (matto ? 1.12 : 1) * mis(.45, 1, orlo), K = M.nodi, J = g.pt.length - 1, st = matto ? 1.25 : mis(M.ciocche, 1, .55 * r() ** 2), f1 = r() * 6.28, f2 = r() * 6.28, mosso = Math.min(.0022, g.L * .055) * (matto ? 2.6 : 1), o = [0, 1, 2].map((e) => c.p[e] - g.r[e]), p = []
    for (let k = 0; k < K; k++) { const t = k / (K - 1), a = t * corto * J, j = Math.min(J - 1, a | 0), f = a - j, sp = mis(1, st, S(.05, .9, t)), q = [0, 1, 2].map((e) => mis(g.pt[j][e], g.pt[Math.min(J, j + 1)][e], f) + o[e] * sp); if (k) { q[0] += mosso * t * Math.sin(f1 + t * 4); q[1] += mosso * .5 * t * Math.sin(f2 + t * 3); q[2] += mosso * t * Math.cos(f2 * 1.7 + t * 4); { const n = c.n, h = (q[0] - c.p[0]) * n[0] + (q[1] - c.p[1]) * n[1] + (q[2] - c.p[2]) * n[2], v = .0003 + .0008 * t; if (g.L < .016 && h < v) for (let e = 0; e < 3; e++) q[e] += n[e] * (v - h) } /* la guida sta già fuori dalla pelle: al figlio basta non rientrare */ if (b) { const x = Math.abs(q[0]), av = pelle.fronte(x) + .0008; if (x < s.ang[0] && q[1] < labbroSu(s, x) + .001 && q[2] < av) q[2] = av; const giu = labbroSu(s, x) - (M.sporge ?? 1.8) * .001 + .0009 * Math.sin(f1 * 7); if (x < s.ang[0] * 1.05 && q[1] < giu) q[1] = giu - (giu - q[1]) * .06 /* anche i figli si fermano sul labbro: se no pendono sui denti */ } } else for (let e = 0; e < 3; e++) q[e] = c.p[e] - c.n[e] * .0003; p.push(q) }
    if (b) { const la = Math.sign(c.p[0]) || 1; for (const q of p) if (q[0] * la < .0003) q[0] = la * .0003 } // ognuno dalla sua parte
    out.push({ p, n: c.n, tri: c.tri, bar: c.bar, largo: .000095 * M.spesso * mis(.75, 1.25, r()) * mis(.7, 1, d) * (matto ? .8 : 1) * mis(.40, 1, orlo), tinta: r(), grigio: z.mento * .95 + z.basetta * .85 + z.baffo * .55 + z.guancia * .45 + z.collo * .5 + z.mosca * .9, dentro: 1 - l0, baffo: b, L: g.L * corto, matto })
  }
  return out
}
/** Quanto la pelle va scurita sotto la barba in quel punto, 0..1. */
export const ombraBarba = (p, segni, nome, seme = 0) => { const M = MODELLI[nome]; return M ? zone(p, segni, M, seme).d * M.ombra : 0 }

/** Le sopracciglia: arco(x) altezza della mezzeria e mezza altezza a quella distanza dal naso, da x0 a x1. o: { folte 1, lunghe mm, disordine 0..1 }. Alla radice vanno in su, poi si coricano verso la tempia; sopra scendono, sotto salgono: in mezzo si incontrano. */
export function* seminaCigli(pelle, arco, [x0, x1], { seme = 0, quanti = 1300, lunghe = 8, folte = 1, disordine = .3, coda = 0 /* 0..1: la punta esterna sfuma in peli radi, corti e sottili invece di chiudersi in una riga */ } = {}) {
  const r = dado(seme * 17 + 5), out = [], n = Math.round(quanti * folte), Q = pelle.parte((p) => { const x = Math.abs(p[0]); if (x < x0 || x > x1) return 0; const [y, h] = arco(x); return Math.abs(p[1] - y) < h * (1 + 1.4 * coda * S(.66, 1, (x - x0) / (x1 - x0))) + .002 ? 1 : 0 }); if (!Q.A.length) return out
  for (let i = 0, prove = 0; i < n && prove < n * 60; prove++) { if (prove % 500 === 499) yield; const c = pelle.pesca(r, Q), x = Math.abs(c.p[0]); if (x < x0 || x > x1 || c.n[2] < .1) continue; const t = (x - x0) / (x1 - x0), fine = coda * S(.66, 1, t), ym = arco(x)[0], h = arco(x)[1] * (1 + 1.4 * fine), v = (c.p[1] - ym) / h; if (Math.abs(v) > 1 || r() > (1 - .55 * v * v) * mis(.62, 1, S(0, .16, t)) * mis(1, .65, S(.75, 1, t)) * mis(1, .10, fine)) continue; i++
    const s = Math.sign(c.p[0]), ang = mis(1.25, .30, S(0, .28, t)) - .62 * S(.45, .95, t) - .42 * v * S(.05, .3, t) + (r() - .5) * (mis(.3, .9, disordine) + .5 * fine), d = [s * Math.cos(ang), Math.sin(ang), 0], dn = d[0] * c.n[0] + d[1] * c.n[1]; via([0, 1, 2].map((e) => d[e] -= dn * c.n[e])); via(d); const matto = r() < .05 + .08 * disordine, L = lunghe * .001 * mis(.72, 1, S(0, .2, t)) * mis(1, .58, S(.6, 1, t)) * mis(.65, 1.15, r()) * (matto ? 1.25 : 1) * mis(1, .62, fine), al = matto ? .42 : .20, p = []
    for (let k = 0; k < 4; k++) { const u = k / 3; p.push([0, 1, 2].map((e) => c.p[e] + L * (d[e] * u + c.n[e] * (al * u - .16 * u * u)) - (e === 1 ? L * .16 * u * u * S(.2, .6, t) : 0) - (k ? 0 : c.n[e] * .0003))) }
    out.push({ p, n: c.n, tri: c.tri, bar: c.bar, largo: .000075 * mis(.75, 1.2, r()) * mis(1, .55, fine), tinta: r(), grigio: .35, dentro: r(), L, matto })
  }
  return out
}

/** L'arco delle sopracciglia delle teste nuove, sul disegno della pelle: distanza dal centro, altezza, mezza altezza (su 1100). */
const ARCO = [[19, 281, 3.5], [30, 277, 6], [48, 271.5, 6.4], [68, 268.5, 5.4], [86, 270, 4.2], [104, 278, 2.9], [124, 290, 1.2]]
/** Dal disegno al viso: il punto della pelle che sta lì. */
function sulDisegno(P, uv, T, x, y) {
  x /= 1100; y /= 1100; for (let k = 0; k < T.length; k += 3) { const [a, b, c] = [T[k] * 2, T[k + 1] * 2, T[k + 2] * 2], d = (uv[b] - uv[a]) * (uv[c + 1] - uv[a + 1]) - (uv[b + 1] - uv[a + 1]) * (uv[c] - uv[a]); if (!d) continue; const u = ((x - uv[a]) * (uv[c + 1] - uv[a + 1]) - (y - uv[a + 1]) * (uv[c] - uv[a])) / d, v = ((y - uv[a + 1]) * (uv[b] - uv[a]) - (x - uv[a]) * (uv[b + 1] - uv[a + 1])) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0002) continue; const w = 1 - u - v; return [0, 1, 2].map((e) => P[a / 2 * 3 + e] * w + P[b / 2 * 3 + e] * u + P[c / 2 * 3 + e] * v) } return null
}
/** { arco, da: [x0, x1] } per seminaCigli. o: { alto, arco (quanto è curvo), spesso } sul disegno, uomo. */
export function arcoDaDisegno(P, uv, T, { alto = 0, arco = 0, spesso = 1, uomo = true } = {}) {
  const curva = [0, .2, .6, 1, .9, .4, 0], L = []; ARCO.forEach(([x, y, h], i) => { const H = h * (uomo ? 1.25 : .86) * spesso, m = y - alto - arco * curva[i], a = sulDisegno(P, uv, T, 549 + x, m - H), b = sulDisegno(P, uv, T, 549 + x, m + H); if (a && b) L.push([(Math.abs(a[0]) + Math.abs(b[0])) / 2, (a[1] + b[1]) / 2, Math.max(.0006, (a[1] - b[1]) / 2)]) })
  return { da: [L[0][0], L.at(-1)[0]], arco: (x) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; const t = S(0, 1, (x - L[i][0]) / (L[i + 1][0] - L[i][0]) || 0), f = lim((x - L[i][0]) / (L[i + 1][0] - L[i][0])); return [mis(L[i][1], L[i + 1][1], (t + f) / 2), mis(L[i][2], L[i + 1][2], f)] } }
}

// ───────── I punti del viso
/** Le due teste della gente (persone-corpo.js), a riposo. */
export const SEGNI = {
  tu: { naso: 1.6345, su: 1.6205, giu: 1.6005, ang: [.0250, 1.6125, .1165], mento: 1.576, sotto: 1.5625, ore: [.0715, 1.672, .023], mand: [.062, 1.600, .016] },
  maestro: { naso: 1.6345, su: 1.6210, giu: 1.6020, ang: [.0245, 1.6130, .1160], mento: 1.583, sotto: 1.5700, ore: [.0690, 1.680, .029], mand: [.060, 1.606, .020] },
}
/** Le teste nuove hanno tutte lo stesso disegno della pelle: i segni si leggono lì (uv in 0..1, P in metri). */
export function segniDaDisegno(P, uv) {
  const v = (x, y) => { let d = 9, j = 0; for (let i = 0; i < uv.length / 2; i++) { const e = (uv[i * 2] * 1100 - x) ** 2 + (uv[i * 2 + 1] * 1100 - y) ** 2; if (e < d || !i) { d = e; j = i } } return [Math.abs(P[j * 3]), P[j * 3 + 1], P[j * 3 + 2]] }
  return { naso: v(549, 404)[1], su: v(549, 431)[1], giu: v(549, 469)[1], ang: v(613, 450), mento: v(549, 520)[1], sotto: v(549, 562)[1], ore: ((o) => [o[0], o[1], o[2] - .012])(v(747, 385)), mand: ((o) => [o[0], o[1], o[2] - .009])(v(722, 540)) }
}
