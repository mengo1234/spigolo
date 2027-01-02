// I ricci da vicino: boccoli veri, non uncini. Ogni ricciolo è un mazzetto di nastri che gira tutto insieme attorno a un asse; l'asse parte dalla testa, si apre
// e poi cade col suo peso, senza entrare nel cranio. I vicini vanno dalla stessa parte (a ciuffi), in cima sono corti e ai lati e dietro più lunghi: così
// la sagoma è tonda e piena e sulla nuca non restano peli sparsi.
const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const uni = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const C = [0, 1.703, .012]
/** Le misure: quanti riccioli, quanto lunghi in cima e in basso, quanto larghi, quanti nastri per ricciolo, quanto scendono. */
export const RICCI = { donna: { quanti: 620, cima: .040, lati: .062, nuca: .070, giro: .0058, fili: 3, largo: .0021, passi: 17, cade: 1 }, uomo: { quanti: 620, cima: .030, lati: .026, nuca: .024, giro: .0044, fili: 3, largo: .0018, passi: 13, cade: .55 } }
/** A = { radici, sopraLinea, normaleCranio, raggio, attaccatura, angolo, onda, caso } di capelli.js. rado: quale parte dei riccioli si tiene (di lontano). */
export function* boccoli(N, c, seme, M, A, { rado = 1, passi = M.passi, fili = M.fili, grossi = 1 } = {}) {
  const { caso, onda } = A; let k = 0
  // davanti le radici sono il doppio: lì la testa si vede di fronte e i riccioli vanno quasi verso chi guarda
  const tiene = A.sopraLinea(.1, .0005), radici = A.radici(Math.round(M.quanti * rado), c, tiene), avanti = A.radici(Math.round(M.quanti * rado * 2.1), c, (p) => tiene(p) && p[2] > .030 && A.angolo(p) < 62).map(([p, i]) => [p, i + 4001])
  for (const [p, i] of radici.concat(avanti)) {
    if (++k % 20 === 0) yield
    const nn = A.normaleCranio(p, c), ang = A.angolo(p), a = caso(i, 1), b = caso(i, 2), su = S(1.72, 1.785, p[1]), dietro = S(70, 120, ang), orlo = S(.030, 0, p[1] - A.attaccatura(ang, .1)), davanti = S(62, 30, ang) * orlo
    const L = mis(mis(M.lati, M.nuca, dietro), M.cima, su) * (.78 + .44 * a) * mis(1, .62, davanti)
    // il verso del ciuffo: cambia piano lungo la testa, quindi i vicini vanno insieme
    const g = 2.6 * onda(p[0] * .55 + seme * .31, p[1] * .55, p[2] * .55) + 1.1 * (b - .5), t1 = uni(cro(nn, [0, 1, .15])), t2 = cro(nn, t1), di = [0, 1, 2].map((j) => t1[j] * Math.cos(g) + t2[j] * Math.sin(g))
    const fuori = mis(.95, .70, dietro) * (.8 + .4 * b), strato = .002 + .020 * caso(i, 8) * mis(.55, 1, su + .5 * dietro), asse = [], r0 = A.raggio(uni(p.map((x, j) => x - C[j])), c)
    let q = p.slice(), d = uni([0, 1, 2].map((j) => nn[j] * fuori + di[j] * (.55 + .25 * su))); const h = L / (passi - 1)
    for (let j = 0; j < passi; j++) { asse.push([q, d]); const t = j / (passi - 1), peso = M.cade * mis(.26, .11, su) * (.35 + 1.3 * t) * 16 / passi; d = uni([d[0] + .02 * (caso(i * 7 + j, 3) - .5), d[1] - peso, d[2] + .02 * (caso(i * 7 + j, 4) - .5) + .030 * davanti]); q = q.map((x, e) => x + d[e] * h)
      const u = q.map((x, e) => x - C[e]), l = Math.hypot(...u), n = u.map((x) => x / l), R = (q[1] > 1.60 ? A.raggio(n, c) : 0) + M.giro * S(0, .3, t) + .0015 + strato * S(0, .3, t); if (l < R) { q = q.map((x, e) => x + n[e] * (R - l)); const v = dot(d, n); if (v < 0) d = uni(d.map((x, e) => x - n[e] * v)) } }
    const giri = (L / .020) * (.85 + .35 * b), verso = caso(i, 7) < .5 ? 1 : -1, ph = a * 2 * PI, R0 = M.giro * (.72 + .56 * caso(i, 9)) * mis(1, .86, su); let s1 = uni(cro(asse[0][1], Math.abs(asse[0][1][1]) > .9 ? [1, 0, 0] : [0, 1, 0]))
    const terne = asse.map(([x, e]) => { const v = dot(s1, e); s1 = uni(s1.map((y, j) => y - e[j] * v)); return [x, e, s1, cro(e, s1)] }), tono = caso(i, 95) < .24 ? 3 : caso(i, 97) < .24 ? 2 : 0
    for (let f = 0; f < fili; f++) { const m = f * 9 + i * 31, sf = (f - (fili - 1) / 2) * .46 + (caso(m, 90) - .5) * .22, rr = R0 * (1 + .22 * (caso(m, 91) - .5)), pt = [], no = []
      for (let j = 0; j < passi; j++) { const t = j / (passi - 1), [x, e, u, v] = terne[j], w = verso * (ph + t * giri * 2 * PI) + sf * S(0, .15, t), r = rr * S(0, .2, t) * mis(1, .55, S(.72, 1, t)), co = Math.cos(w), se = Math.sin(w), n = [0, 1, 2].map((o) => u[o] * co + v[o] * se); pt.push(x.map((o, z) => o + n[z] * r)); no.push(uni(n.map((o, z) => o + .35 * nn[z]))) }
      const W = M.largo * grossi * (.78 + .44 * caso(m, 92)); N.ciocca(pt, no, (t) => W * mis(.45, 1, S(0, .18, t)) * (1 - .78 * S(.7, 1, t)), { tinta: tono, seme: Math.floor(caso(m, 96) * 31.9), molle: 4, storta: 0 }) }
  }
}
/** Le onde dei lunghi: la guida si distende (via i gomiti alla tempia) e poi ondeggia larga, di più verso le punte. Le guide vicine ondeggiano insieme, a ciuffi; `mossi` da 0 a 2. Cambia pt sul posto. */
export function ondeggia(pt, i, seme, mossi, caso) {
  const n = pt.length - 1; for (let r = 0; r < 26; r++) { let a = pt[0].slice(); for (let j = 1; j < n; j++) { const b = pt[j].slice(), w = .5 * S(.5, 3, j); for (let e = 0; e < 3; e++) pt[j][e] += w * (.5 * (a[e] + pt[j + 1][e]) - b[e]); a = b } }
  const fondo = pt[n], giro = Math.atan2(fondo[0], fondo[2] - .012), ciuffo = Math.round(giro * 4.2), fase = ciuffo * 2.3 + seme * 1.1 + .9 * (caso(i, 21) - .5), lungo = .088 + .030 * caso(ciuffo + 40, seme), x = Math.cos(giro), z = -Math.sin(giro); let s = 0
  for (let j = 1; j <= n; j++) { const p = pt[j]; s += Math.hypot(p[0] - pt[j - 1][0], p[1] - pt[j - 1][1], p[2] - pt[j - 1][2]); const giu = S(1.705, 1.60, p[1]), corpo = .0125 * S(1.778, 1.715, p[1]) * (1 - .55 * S(1.62, 1.50, p[1])) * (fondo[2] < -.05 ? .6 : 1), a = (.0052 + .0052 * mossi) * giu * (.75 + .5 * S(1.60, 1.45, p[1])), q = s / lungo * 2 * PI + fase, su = .55 * a * Math.cos(q)
    p[0] += x * a * Math.sin(q) + Math.sin(giro) * (su + .5 * a + corpo); p[2] += z * a * Math.sin(q) + Math.cos(giro) * (su * (fondo[2] < 0 ? 1 : .6) + .4 * a + corpo * (fondo[2] < 0 ? 1 : .3)) }
}
