// Gli scarponi: da sci (guscio e gambale rigidi, ganci, scarpetta, suola coi risalti che entrano nell'attacco) e da tavola (morbidi, coi lacci o la rotella).
// Ogni scarpone è una maglia sola con due ossa: il piede e la gamba. Il rigido si piega allo snodo, il morbido alla caviglia, e lì fa le pieghe.
// Origine sotto il piede, la punta guarda −z. Quello da sci ha la suola a quota SUOLA_SCI (l'altezza dell'attacco), quello da tavola a zero.
import * as THREE from 'three'
import { COSA, Officina, normali } from './attrezzi-forme.js'
import { rotella } from './ghiere-scarponi.js'
import { impronta, ombraLaccio } from './ombre-scarponi.js'
import { fibbia, occhiello } from './fibbie-scarponi.js'
import { scafo, snodi, tomaia, collare, linguetta, luceScarpa, stringicavo } from './sagome-scarponi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), limita = (v, a, b) => Math.min(b, Math.max(a, v)), dolce = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const SUOLA_SCI = 0.056, SNODO_SCI = V(0, 0.186, 0.048), PENDE_SCI = 0.291, CAVIGLIA_TAVOLA = V(0, 0.118, 0.052)

/** Una superficie fatta di anelli: ognuno va da un punto davanti [y, z] a uno dietro [y, z], ed è largo w. t scorre gli anelli, a gira attorno (0 fuori, 90° davanti, −90° dietro/sotto).
 *  anelli: [davanti y, z, dietro y, z, mezza larghezza, quanto si stringe davanti, spostato di lato] */
function manica(anelli, lato, { quadro = [0.86, 0.6], rilievo = null, da = 0 } = {}) {
  const n = anelli.length, val = (t, k) => { t = limita(t + da, 0, n - 1); const i = Math.min(n - 2, Math.floor(t)), f = t - i, p = (j) => anelli[limita(j, 0, n - 1)][k] ?? 0, a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))) }
  const pot = (v, e) => Math.sign(v) * Math.abs(v) ** e
  const noti = new Map(), riga = (t) => { let q = noti.get(t); if (!q) { if (noti.size > 400) noti.clear(); noti.set(t, q = [0, 1, 2, 3, 4, 5, 6].map((k) => val(t, k))) } return q }
  const nudo = (t, a) => {
    const [fy, fz, by, bz, w, str, dl] = riga(t), s = Math.sin(a), c = Math.cos(a), su = pot(s, s > 0 ? quadro[0] : quadro[1]), stretto = 1 - str * Math.max(0, su) ** 1.6
    return V(lato * (pot(c, s > 0 ? 0.92 : 0.66) * w * stretto + dl), (fy + by) / 2 + (fy - by) / 2 * su, (fz + bz) / 2 + (fz - bz) / 2 * su)
  }
  const normale = (t, a) => { const h = 0.02, T = limita(t, h - da, n - 1 - h - da), d1 = nudo(T + h, a).sub(nudo(T - h, a)), d2 = nudo(T, a + h).sub(nudo(T, a - h)), m = d1.cross(d2).multiplyScalar(-lato); return m.lengthSq() < 1e-16 ? V(0, 0, -1) : m.normalize() }
  const S = (t, a, fuori = 0) => nudo(t, a).addScaledVector(normale(t, a), fuori + (rilievo ? rilievo(t, a) : 0))
  S.normale = normale; S.fine = n - 1 - da; S.capo = -da
  /** Il sistema per montarci sopra un pezzo: x gira attorno, y in fuori. */
  S.qui = (t, a, fuori = 0) => { const n = normale(t, a), p = S(t, a, fuori), d = S(t, a + 0.03).sub(S(t, a - 0.03)); return { p, n, a: d.addScaledVector(n, -d.dot(n)).normalize() } }
  return S
}
/** Un telo sulla superficie: `dove(u, v)` dice [t, a]; `alto` quanto sta sopra; il bordo scende morbido fino alla superficie. q dà la distanza dal bordo, per le cuciture. */
export function telo(o, S, dove, nu, nv, alto, cosa, colore, { orlo = 0.006, chiusi = [1, 1, 1, 1], gonfio = 0, uv = null, tutto = false, rovescio = false, fondo = -0.0008 } = {}) {
  const k = o.densita ?? [1, 0.62, 0.4][o.livello]; nu = Math.max(2, Math.round(nu * k)); nv = Math.max(2, Math.round(nv * k)); const P = [], N = [], U = [], Q = [], I = [], w = nv + 1, base = []
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, [t, a] = dove(u, v); base.push([t, a, S(t, a)]) }
  const at = (i, j) => base[i * w + j][2], riga = Array.from({ length: nv + 1 }, () => 0), Lu = [], Lv = []
  for (let i = 0; i <= nu; i++) { let l = 0; for (let j = 0; j <= nv; j++) { if (i) riga[j] += at(i, j).distanceTo(at(i - 1, j)); if (j) l += at(i, j).distanceTo(at(i, j - 1)); Lu.push(riga[j]); Lv.push(l) } }
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const q = i * w + j, [t, a] = base[q], d = Math.min(chiusi[0] ? Lu[q] : 9, chiusi[1] ? riga[j] - Lu[q] : 9, chiusi[2] ? Lv[q] : 9, chiusi[3] ? Lv[i * w + nv] - Lv[q] : 9), e = limita(d / orlo, 0, 1), h = typeof alto === 'function' ? alto(i / nu, j / nv) : alto
    const p = S(t, a, fondo + (h - fondo) * Math.sqrt(1 - (1 - e) ** 2) + gonfio * dolce(0, 0.018, d)); P.push(p.x, p.y, p.z); N.push(0, 0, 0); if (uv) U.push(...uv(i / nu, j / nv)); else U.push(Lu[q], Lv[q]); Q.push(tutto ? 0 : 1 - limita(d / 0.0125, 0, 1))
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; I.push(a, b, c, b, d, c) }
  // il verso giusto lo dice la superficie
  { const m = (nu >> 1) * w + (nv >> 1), p = (i) => V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), n = p(m + 1).sub(p(m)).cross(p(m + w).sub(p(m))); if (n.dot(S.normale(base[m][0], base[m][1])) * (rovescio ? -1 : 1) < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]] }
  normali(P, N, I); const giro = at(0, 0).distanceTo(at(0, nv)) < 1e-5 && at(nu, 0).distanceTo(at(nu, nv)) < 1e-5
  if (giro) for (let i = 0; i <= nu; i++) for (let q = 0; q < 3; q++) { const a = i * w * 3 + q, b = a + nv * 3, s = N[a] + N[b]; N[a] = N[b] = s }
  return o.aggiungi(P, N, I, cosa, colore, U, Q)
}
/** Di quanto girano, da aperti, leva e tirante (radianti). */
const APRE = [-1.75, 0.5]
/** Un gancio sulla superficie: cremagliera da una parte, tirante e leva con la vite di regolazione dall'altra. a0 → a1: dalla cremagliera alla leva. */
function gancio(o, S, t, a0, a1, { leva = 0xc3c8ce, base = 0x16181c, scala = 1, dente = 2, acceso = 0xf2601d, apre = APRE[0], rialzo = 0, sede = null } = {}) {
  const passo = (a1 - a0), su = Math.sign(passo), W = 0.021 * scala, arco = Math.abs(S(t, a1).distanceTo(S(t, a0)))
  const Qp = (a,h=0) => S.qui(t,a,h+rialzo)
  // Restano in ombra i punti sotto i fissaggi anche aprendo la leva.
  if(o.livello<2)for(const a of [a0,a1])impronta(o,Qp(a).p,.025*scala,.72)
  // Sotto la leva e sotto la cremagliera il guscio ha una sede in rilievo, con due ribattini.
  if (sede !== null && o.livello < 2) for (const [a, x] of [[a0, 0.036], [a1, 0.038]]) o.sopra(Qp(a), () => {
    o.scatola(x * scala, 0.0036, W * 1.42, COSA.guscio, sede, 0, -0.0010, 0, 0, 0, 0, 0.0016)
    if (!o.livello) for (const z of [-1, 1]) o.tondo([a === a1 ? su * 0.0125 : 0, 0.0002, z * W * 0.59], [a === a1 ? su * 0.0125 : 0, 0.0017, z * W * 0.59], 0.0021, COSA.metallo, 0xa4abb2, 9, 0.0015)
  })
  // cremagliera a quattro denti
  for (let k = 0; k < (o.livello === 2 ? 2 : 4); k++) o.sopra(Qp(a0 - su * 0.085 * scala * (k - 1)), () => { o.scatola(0.0046, 0.0052, W, COSA.metallo, 0xb9bec5, 0, 0.0022, 0, 0, 0, 0.35 * su, 0.0011) })
  o.sopra(Qp(a0), () => o.scatola(0.024 * scala, 0.0022, W * 1.08, COSA.metallo, 0x9ea4ab, 0, 0.0006, 0, 0, 0, 0, 0.0008))
  // aprendosi la leva gira sulla cerniera verso fuori; il tirante si allenta e si alza dalla cremagliera
  const Q = Qp(a1), perno = Q.p.clone().addScaledVector(Q.n, 0.006), asse = Q.a.clone().cross(Q.n).normalize(), apri = (ang) => { const q = new THREE.Quaternion().setFromAxisAngle(asse, ang * su); return (v) => { v.sub(perno).applyQuaternion(q).add(perno) } }
  // tirante: due fili e il ponticello che prende il dente
  o.muovi = apri(APRE[1])
  const am = a0 - su * 0.085 * scala * (dente - 1) - su * 0.02, ap = a1 - su * 0.30 * scala, pt = (a, z, h) => { const { p, n, a: dx } = Qp(a, h); return p.addScaledVector(V().crossVectors(dx, n).normalize(), z).toArray() }
  const n = 6, A = Array.from({ length: n + 1 }, (_, i) => pt(am + (ap - am) * i / n, -W * 0.4, 0.0052)), B = Array.from({ length: n + 1 }, (_, i) => pt(ap + (am - ap) * i / n, W * 0.4, 0.0052)); o.filo([...A, ...B], 0.00125 * scala, COSA.metallo, 0xd6dade, { lati: 5, passi: o.livello === 1 ? 22 : 26, chiuso: true, teso: 0.15 }); o.muovi = null
  // leva: basetta, vite di regolazione, braccio curvo che segue lo scafo, con la finestra
  o.sopra(Qp(a1), () => {
    o.scatola(0.03 * scala, 0.0035, W * 1.02, COSA.plastica, base, 0, 0.001, 0, 0, 0, 0, 0.0014)
    for (const z of [-1, 1]) o.scatola(0.013 * scala, 0.0075, 0.0022, COSA.metallo, 0xa9afb6, su * 0.002, 0.005, z * W * 0.46, 0, 0, 0, 0.0009)
    o.tondo([0, 0.006, -W * 0.56], [0, 0.006, W * 0.56], 0.0021 * scala, COSA.metallo, 0xdfe3e7, 8)
    o.tondo([-su * 0.013 * scala, 0.0066, 0], [-su * 0.002, 0.0066, 0], 0.0034 * scala, COSA.vernice, acceso, 8); for (let k = 0; k < (o.livello ? 0 : 5); k++) o.tondo([-su * (0.004 + k * 0.0021) * scala, 0.0066, 0], [-su * (0.0049 + k * 0.0021) * scala, 0.0066, 0], 0.0039 * scala, COSA.metallo, 0xb4bac0, 10)
  })
  o.muovi = apri(apre); const L = [], lungo = (0.044 * scala) / Math.max(0.02, arco) * Math.abs(passo); for (let i = 0; i <= 8; i++) { const k = i / 8, q = Qp(a1 + su * 0.02 - su * lungo * k, 0.0088 + 0.0022 * Math.sin(k * 2.6) - 0.0015 * k); L.push(q.p.toArray()) }
  const assi = Qp(a1).a.clone().cross(S.normale(t, a1))
  if (o.livello < 2) fibbia(o,L,W,assi,leva,acceso)
  else { striscia(o, L, (k) => W * (k < 0.15 ? 0.86 : 0.98 - 0.32 * dolce(0.55, 1, k)), 0.0026 * scala, assi, COSA.metallo, leva); striscia(o, L.slice(3, 7), () => W * 0.42, 0.0032 * scala, assi, COSA.gomma, base) }
  o.muovi = null
}
/** Una bandella rigida che passa per i punti, larga lungo `lato`. */
function striscia(o, punti, larga, spessa, lato, cosa, colore) { const inv = new THREE.Quaternion().setFromUnitVectors(lato.clone().normalize(), V(0, 0, 1)), M = new THREE.Matrix4().makeRotationFromQuaternion(inv.clone().invert()); o.pila.push(o.M.clone()); o.M.multiply(M); o.fascia(punti.map((p) => V(...p).applyQuaternion(inv).toArray()), larga, spessa, cosa, colore, 12); o.M = o.pila.pop() }
/** Laccio che va avanti e indietro fra i passanti. */
function lacci(o, S, righe, larga, colore, passante = 0x9aa0a7, r = 0.0021) {
  for (let i = 0; i < righe.length; i++) for (const s of [-1, 1]) {
    const t = righe[i], a = Math.PI / 2 + s * larga(i), { p, n } = S.qui(t, a, .0035)
    occhiello(o,S,t,a,passante,r)
    if(i < righe.length-1) {
      const t2=righe[i+1],a2=Math.PI/2-s*larga(i+1)
      const inFondo=o.livello===2
      const pts=inFondo ? [p.addScaledVector(n,.001).toArray()] : [S(t,a,.0025).toArray(),S(t,a,.0064).toArray()]
      for(let k=1;k<6;k++) {
        const u=k/6
        const h=.0068+(.0045-(s>0?0:2.12*r))*Math.sin(Math.PI*u)
        pts.push(S(t+(t2-t)*u,a+(a2-a)*u,h).toArray())
      }
      if(inFondo)pts.push(S(t2,a2,.0045).toArray())
      else pts.push(S(t2,a2,.0064).toArray(),S(t2,a2,.0025).toArray())
      const da=o.P.length
      o.filo(pts,r,COSA.laccio,colore,{lati:6,passi:14})
      if(!inFondo)ombraLaccio(o,da,s<0)
    }
  }
}
/** La ghetta: il tessuto elastico che dal pantalone chiude sullo scarpone, senza lasciare passare neve né luce. Va con la gamba, come l'orlo. */
function ghetta(o, S, asse, colore = 0x1b1f25) {
  const P = [], N = [], I = [], U = [], Q = [], lati = [40,30,14][o.livello], giri = [[0.003, 1.2], [0.006, 2.6], [0.016, 2.8], [0.019, 1.8]]
  // sotto abbraccia il gambale (elastico col bordo), sopra si allarga dentro l'orlo del pantalone, più in alto dell'orlo
  const larghi = [[0.026, 0.072, 0.075, 0.077], [0.040, 0.073, 0.074, 0.077], [0.058, 0.068, 0.071, 0.071], [0.085, 0.061, 0.066, 0.062]], n = giri.length + larghi.length + 1
  const { O, R } = asse, raggio = (h, a) => { let lo = 0.03, hi = 0.12; const d = V(Math.cos(a), 0, -Math.sin(a)); for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2, p = d.clone().multiplyScalar(m).setY(h).applyQuaternion(R).add(O); if (S.dentro(p)) lo = m; else hi = m } return (lo + hi) / 2 }; 
  for (let i = 0; i < n; i++) for (let j = 0; j <= lati; j++) {
    const a = j / lati * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let h, r
    if (i === 0) { h = 0.002; r = raggio(h, a) - 0.003 } else if (i <= giri.length) { h = giri[i - 1][0]; r = raggio(h, a) + giri[i - 1][1] * 0.001 } else { const [y, x, d, b] = larghi[i - 1 - giri.length]; h = y; r = 1 / Math.sqrt((c / x) ** 2 + (s / (s > 0 ? d : b)) ** 2) + 0.0012 * Math.sin(a * 11 + i * 1.7); r = Math.max(r, raggio(h, a) + 0.0035 - 0.013 * dolce(.026, .085, h)) }
    // La linguetta interna del rigido scende sotto la cerniera del
    // gambale. Mantiene chiuso il lembo davanti quando il piede ruota.
    if(i===0 && O===SNODO_SCI) {
      const t=dolce(.58,.93,s)
      h-=.031*t
      r-=.008*t
    }
    // Il risvolto si richiude dentro il pantalone salendo. Le pieghe
    // elastiche sono concentrate sulla parte visibile, vicino al bordo.
    if(o.livello<2 && i>0 && i<6) {
      r += .00082*Math.sin(i*.32+11*a)+.00043*Math.sin(7*a-i*.8)
      h += .00062*Math.sin(5*a+.22*i)
    }
    const p = V(c * r, h, -s * r).applyQuaternion(R).add(O); P.push(p.x, p.y, p.z); N.push(0, 0, 0); U.push(a * 0.07, h); Q.push(i < 5 ? 0.9 * (i % 2 ? 1 : -1) : 0)
  }
  const w = lati + 1; for (let i = 0; i < n - 1; i++) for (let j = 0; j < lati; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; I.push(a, b, c, b, d, c) }
  normali(P, N, I); for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) { const a = i * w * 3 + q, b = a + lati * 3, s = N[a] + N[b]; N[a] = N[b] = s }
  o.aggiungi(P, N, I, COSA.stoffa, colore, U, Q)
}
/** Contorno di suola: sezioni [z, mezza larghezza, basso, alto, di lato] col bordo smussato. */
const suola = (o, sez, cosa, colore, e = 0.3) => o.corpo(sez, cosa, colore, { e, lati: 16 })

/** Gli scarponi da sci. ganci sul guscio e sul gambale, fascia, leva per camminare, linguettone esterno (tre pezzi). */
export const DA_SCI = {
  's-cresta': { rigido: 0.75, kg: 3.9, nome: 'Cresta', guscio: 0xeef1f4, gambale: 0xef7d14, scuro: 0x1b2027, acceso: 0xef7d14, leva: 0xc9ced4, ganci: [2, 2], scritta: ['SPIGOLO', '#17222f'], fascia: 0x15181c, inserto: 0xaab2ba },
  's-brace': { rigido: 0.95, kg: 4.6, nome: 'Brace', guscio: 0xb5160f, gambale: 0xc4190f, scuro: 0x111215, acceso: 0xffc31f, leva: 0xe2e5e8, ganci: [2, 2], gara: true, scritta: ['BRACE 140', '#ffd24a'], fascia: 0x111215, scarpetta: 0x4a4f57, linguetta: 0xd9d3c6 },
  's-laguna': { rigido: 0.65, kg: 3.6, nome: 'Laguna', guscio: 0x10313c, gambale: 0x19b5a8, scuro: 0x0e1b22, acceso: 0xeafffb, leva: 0x2fd0c0, ganci: [2, 1], linguettone: 0x2fd0c0, scritta: ['LAGUNA', '#0a2c49'], fascia: 0x0e1b22, cammina: true },
  's-fuorivia': { rigido: 0.55, kg: 2.4, nome: 'Fuorivia', guscio: 0xc6e01f, gambale: 0x2b2f34, scuro: 0x1b1e22, acceso: 0xc6e01f, leva: 0xb8bec4, ganci: [1, 1], nervi: true, scritta: ['FUORIVIA', '#1b1e22', '#c6e01f'], inserto: 0x2b2f34, fascia: 0x3a4047, cammina: true, pin: true },
  's-folletto': { rigido: 0.35, kg: 2.2, nome: 'Folletto', guscio: 0x37b6f0, gambale: 0xffe04a, scuro: 0x1668d0, acceso: 0xe8332c, leva: 0xe8332c, ganci: [0, 2], tondo: true, scritta: ['FOLLETTO', '#e8332c'], inserto: 0x1f8fd0, fascia: 0xe8332c },
}
/** Quelli da tavola: lacci o rotella (una o due), pannelli di stoffa e pelle. */
export const DA_TAVOLA = {
  'm-duna': { rigido: 0.55, kg: 2.0, nome: 'Duna', tela: 0xa98a63, pelle: 0x6b4a2f, scuro: 0x2b241d, suola: 0xd9c7a4, lacci: 0xf0e6d2, imbottito: 0x3a3028, scritta: ['DUNA', '#f0e6d2'] },
  'm-notte': { rigido: 0.8, kg: 2.1, nome: 'Notte', tela: 0x23272e, pelle: 0x14171b, scuro: 0x0d0f12, suola: 0x5ff0c0, rotella: [0x5ff0c0], imbottito: 0x30363f, scritta: ['NOTTE', '#5ff0c0'], lucida: true },
  'm-gomma': { rigido: 0.4, kg: 1.9, nome: 'Gomma', tela: 0xf1ece4, pelle: 0xff79b8, scuro: 0x20123a, suola: 0x2fd6c3, rotella: [0xffe14a, 0x2fd6c3], imbottito: 0x20123a, scritta: ['GOMMA', '#20123a'], alti: true },
  'm-larice': { rigido: 0.65, kg: 2.4, nome: 'Larice', tela: 0x7d4b26, pelle: 0x54301a, scuro: 0x2a1a10, suola: 0x1c1712, lacci: 0xd8a441, imbottito: 0xd9c9ad, scritta: ['LARICE', '#e9c98f'], cuoio: true },
  'm-ghiaccio': { rigido: 0.6, kg: 1.8, nome: 'Ghiaccio', tela: 0x8fb4cf, pelle: 0xe9f2f8, scuro: 0x1c3550, suola: 0xf4f8fb, lacci: 0x1c3550, rotella: [0xe0442a], imbottito: 0xe9f2f8, scritta: ['GHIACCIO', '#1c3550'] },
}
// Il bordo della scarpetta si comprime ai lati. L'imbottitura è più
// alta sulla tibia e dietro, dove il polpaccio sfrega contro il gambale.
function imbottitura(u,v) {
  const lato=Math.sin(2*Math.PI*v)**2
  return -.0048*lato*Math.exp(-(((u-.63)/.18)**2))+.00083*Math.sin(v*18*Math.PI)*Math.sin(Math.PI*u)
}
const dentroDi = (S, t0, t1, sporge) => (p) => { // sta dentro la superficie? si guarda dal punto più vicino, cercato sugli anelli
  let m = 9, q = null; for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10; for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 2, s = S.punti[`${i},${j}`] ??= { p: S(t, a, sporge), n: S.normale(t, a) }, d = s.p.distanceToSquared(p); if (d < m) { m = d; q = s } } } return q.n.dot(V().subVectors(p, q.p)) < 0
}

// Il foglio delle scritte ha tre righe: nome sul guscio, nome sul gambale, dati in piccolo.
const riga3 = (r, v) => (2 - r + limita(v, 0.01, 0.99)) / 3
/** Lo scarpone da sci. lato 1 destro, −1 sinistro. */
export function geometriaSci(id, lato, livello = 0, o = new Officina(livello, true)) {
  const D = DA_SCI[id] ?? DA_SCI['s-cresta'], C = COSA, P2 = Math.PI / 2; o.ossa = true
  // ── suola: gomma sotto, risalti davanti (19 mm) e dietro (30 mm), larghi 69: sono loro che entrano nell'attacco; davanti sale un poco, per camminare
  const g0 = SUOLA_SCI
  suola(o, [[-0.186, 0.022, g0 + 0.0052, g0 + 0.0185], [-0.183, 0.0305, g0 + 0.0042, g0 + 0.019], [-0.172, 0.0345, g0 + 0.0022, g0 + 0.019], [-0.165, 0.0353, g0 + 0.00184, g0 + 0.01905], [-0.1585, 0.0361, g0 + 0.0015, g0 + 0.0191], [-0.145, 0.0375, g0 + 0.0008, g0 + 0.0192], [-0.138, 0.043, g0 + 0.0012, g0 + 0.021]], C.gomma, D.scuro)
  // Il ponte fra i due risalti è lo stesso pezzo del guscio, scavato sotto l'arco. Di gomma sono soltanto punta e tacco.
  suola(o, [[-0.143, 0.044, g0 + 0.005, g0 + 0.026], [-0.08, 0.0475, g0 + 0.0052, g0 + 0.027], [-0.02, 0.0415, g0 + 0.013, g0 + 0.027], [0.05, 0.0385, g0 + 0.0135, g0 + 0.027], [0.112, 0.0405, g0 + 0.005, g0 + 0.029]], C.guscio, D.guscio)
  suola(o, [[0.108, 0.0385, g0 + 0.001, g0 + 0.03], [0.14, 0.0365, g0, g0 + 0.03], [0.158, 0.0345, g0 + 0.0004, g0 + 0.03], [0.166, 0.029, g0 + 0.0016, g0 + 0.0295], [0.169, 0.02, g0 + 0.004, g0 + 0.027]], C.gomma, D.scuro)
  if (livello < 2) for (const [z, n, w] of [[-0.126, 3, 0.021], [-0.108, 3, 0.022], [-0.09, 3, 0.022], [-0.072, 3, 0.021], [0.092, 3, 0.019]]) for (let k = 0; k < n; k++) o.scatola(w, 0.006, 0.0115, C.gomma, D.acceso === 0xeafffb ? 0x2fd0c0 : k === 1 ? D.scuro : D.scuro, (k - 1) * w * 1.22, g0 + 0.0035, z, 0, 0, 0, 0.0016)
  if (o.fino) { // sotto: viti che tengono punta e tacco e le nervature dell'arco
    for (const [z, x, y] of [[-0.156, 0, 0.00152], [0.126, 0.018, 0.0006], [0.126, -0.018, 0.0006]]) o.tondo([x, g0 + y + 0.002, z], [x, g0 + y - 0.0002, z], 0.0042, C.metallo, 0x9aa1a9, 12)
    for (const x of [-0.026, -0.009, 0.009, 0.026]) o.scatola(0.0042, 0.006, 0.096, C.guscio, D.guscio, x, g0 + 0.0125, 0.022, 0, 0, 0, 0.0016)
    for (const s of [-1, 1]) { for (const [z, w] of [[-0.178, 0.0328], [-0.1712, 0.0347], [0.13, 0.0373], [0.139, 0.0366], [0.148, 0.0358]]) o.scatola(0.0022, 0.0105, 0.0034, C.gomma, D.scuro, s * w, g0 + (z < 0 ? 0.0105 : 0.0145), z, 0, 0, 0, 0.0009) }
  }
  if (D.pin) for (const [z, y] of [[-0.168, 0.0105], [0.156, 0.018]]) for (const x of [-1, 1]) o.tondo([x * 0.0335, g0 + y, z], [x * 0.0362, g0 + y, z], 0.0042, C.metallo, 0xc7ccd1, 10) // gli incavi per l'attacco da salita
  // ── guscio basso: la punta arretrata sullo scalino della suola, il collo del piede con la sovrapposizione, il tallone, e il collo che sale dentro il gambale
  const sovr = (t, a) => { // la falda esterna che passa sopra quella interna, nervature di fianco, conca per il gancio
    const k = dolce(3.2, 4.2, t), b = a > Math.PI * 1.5 ? a - Math.PI * 2 : a, st = D.linguettone ? 0 : 0.0021 * k * dolce(1.86, 1.93, b) * (1 - dolce(3.3, 3.7, b)), nerv = D.nervi || D.tondo ? 0.0016 * Math.max(0, Math.sin(t * 9)) ** 3 * dolce(2.5, 3.2, t) * (1 - dolce(6.5, 7.4, t)) * dolce(0.25, 0.6, Math.abs(Math.cos(b))) : 0
    const cresta = 0.0019 * Math.exp(-(((b - 0.1 - 0.075 * t) / 0.055) ** 2)) + 0.0019 * Math.exp(-(((b - 3.04 + 0.075 * t) / 0.055) ** 2)), incavo = -0.0016 * Math.exp(-(((b + 0.18) / 0.12) ** 2)) - 0.0016 * Math.exp(-(((b - 3.32) / 0.12) ** 2))
    return st + nerv + (cresta + incavo) * dolce(1.6, 3, t) * (1 - dolce(8.6, 10, t)) * (D.tondo ? 0.4 : 1)
  }
  const k = D.gara ? 0.955 : D.tondo ? 1.03 : 1, A = [
    // [davanti y, z, sotto y, z, mezza larghezza, quanto si stringe in alto]. Punta bassa e tonda, arretrata sul risalto;
    // il dorso resta quasi piano sulle dita, poi sale ripido sul collo del piede. Il tallone è stretto e si ferma prima della talloniera.
    [0.0866, -0.1738, 0.0862, -0.1738, 0.0003, 0], [0.1010, -0.1726, 0.0735, -0.1725, 0.0235, 0.02], [0.1125, -0.1662, 0.0710, -0.1665, 0.0372, 0.05],
    [0.1205, -0.1480, 0.0700, -0.1500, 0.0466, 0.09], [0.1272, -0.1190, 0.0700, -0.1210, 0.0532, 0.13], [0.1368, -0.0880, 0.0700, -0.0800, 0.0545, 0.17],
    [0.1515, -0.0580, 0.0700, -0.0220, 0.0508, 0.20], [0.1710, -0.0350, 0.0700, 0.0520, 0.0468, 0.21], [0.1930, -0.0245, 0.0720, 0.1090, 0.0450, 0.16],
    [0.2030, -0.0210, 0.0870, 0.1430, 0.0462, 0.08], [0.2120, -0.0180, 0.1200, 0.1465, 0.0492, 0.02], [0.2190, -0.0180, 0.1530, 0.1355, 0.0508, 0], [0.2230, -0.0180, 0.1930, 0.1080, 0.0490, 0],
  ].map((r) => [...r.slice(0, 4), r[4] * k, r[5], -0.004 * Math.max(0, -r[1] / 0.18) ** 1.5])
  const S = manica(A, lato, { quadro: [D.tondo ? .92 : .84, .46], rilievo: sovr, da: 1 }), tutto = (t0, t1) => (u, v) => [t0 + (t1 - t0) * u, -P2 + v * Math.PI * 2]
  telo(o, S, tutto(-1, S.fine), 46, 52, 0, C.guscio, D.guscio, { chiusi: [0, 0, 0, 0], tutto: true })
  telo(o, S, (u, v) => [S.fine - 3 + 3 * u, v * Math.PI * 2], 3, 26, -0.0005 - 0.0016 * livello, C.stoffa, D.scuro, { chiusi: [0, 0, 0, 0], tutto: true, rovescio: true }) // la fodera del collo
  if (o.fino && !D.tondo) { // lo scalino dello stampo attorno alle dita, e le cime incise sul dorso della punta
    telo(o, S, (u, v) => [1.02 + u * 0.95 + 0.16 * Math.cos(v * Math.PI * 2), -0.36 + v * (Math.PI + 0.72)], 7, 40, 0.0011, C.guscio, D.guscio, { orlo: 0.0022, fondo: 0 })
    o.sopra(S.qui(2.42, P2, 0.0006), () => o.entro(0, 0, 0, 0, lato > 0 ? Math.PI : 0, 0, () => o.cime(0.0082, C.vernice, D.acceso === D.guscio ? D.scuro : D.acceso)))
  }
  // Niente puntali riportati: dalla punta al tallone è un guscio solo. Dietro resta la conchiglia che tiene fermo il calcagno.
  telo(o, S, (u, v) => [7.35 + u * 2.35, Math.PI + 0.62 + v * (Math.PI - 1.24)], 12, 26, 0.0015, C.guscio, D.tallone ?? D.guscio, { orlo: 0.007 })
  if (D.linguettone) { telo(o, S, (u, v) => [2.7 + u * 8.3, P2 - 0.62 + v * 1.24], 40, 14, (u) => 0.0024 + 0.0016 * Math.max(0, Math.sin(u * 46)) * dolce(0.2, 0.35, u) * (1 - dolce(0.85, 0.95, u)), C.guscio, D.linguettone) }
  const fianco = (s, c) => (u, v) => { const b = c(u, v); return [b[0], s > 0 ? b[1] : Math.PI - b[1]] }
  // la scritta sul guscio, fuori, sotto le leve: più su la coprirebbe la ghetta
  telo(o, S, (u, v) => [2.95 + u * 3.4, -0.445 + v * 0.43], 18, 6, 0.0034, C.stampa, D.scritta[1], { chiusi: [0, 0, 0, 0], uv: (u, v) => [1 - u, riga3(0, v)] })
  if (D.nervi) for (const s of [-1, 1]) for (let q = 0; q < 5; q++) telo(o, S, fianco(s, (u, v) => [2.5 + q * 0.95 + v * 0.17 + u * 0.7, -0.02 + u * 0.30]), 14, 3, 0.0019, C.guscio, D.guscio, { orlo: 0.0022 }) // costole sottili, stampate nel guscio
  if (D.linguettone) for (const s of [-1, 1]) telo(o, S, fianco(s, (u, v) => [2.6 + u * 5.6, -0.5 + v * (0.34 + 0.5 * u * u)]), 24, 8, 0.0018, C.guscio, D.linguettone, { orlo: 0.004 }) // fascia bassa di colore
  if (D.tondo) for (const s of [-1, 1]) for (const [t, a, q] of [[3.0, 0.24, 0.0105], [4.35, 0.36, 0.0078], [5.6, 0.40, 0.0098]]) o.sopra(S.qui(t, s > 0 ? a : Math.PI - a, 0), () => o.metti(new THREE.CylinderGeometry(q * 0.93, q, 0.0052, [26, 18, 8][livello]), C.vernice, D.gambale, 0, -0.0006, 0)) // bolli tondi
  if (D.gara) for (const s of [-1, 1]) telo(o, S, fianco(s, (u, v) => [2.35 + u * 5.1 + v * 0.8, -0.50 + v * (0.50 + 0.34 * u)]), 22, 8, 0.0014, C.guscio, 0x141518, { orlo: 0.003 }) // il fianco nero, una campitura sola


  // ganci sul guscio: la leva sta fuori
  const sg = [[], [[5.1, 2.35, 0.62]], [[3.36, 2.3, .325], [5.58, 2.4, .405]]][D.ganci[0]]; for (const [t, a0, a1] of sg) gancio(o, S, t, a0, a1, { leva: D.leva, acceso: D.acceso, scala: 1.02, sede: D.gara ? 0x141518 : D.guscio })
  scafo(o, S, D, telo)
  if (livello < 2) linguetta(o,S,D,telo)
  // ── gambale: una fascia di plastica che gira e si sovrappone davanti, più alta davanti e sul polpaccio
  o.pesa = 1
  const zc = (y) => SNODO_SCI.z + 0.008 - (y - SNODO_SCI.y) * 0.3, CU = [
    // Sella raccolta sopra il perno, svasatura in alto per il polpaccio.
    [.142,.056,.073],[.165,.0595,.0735],[.190,.0605,.0715],
    [.216,.055,.062],[.249,.055,.061],[.292,.0595,.066],
    [.325,.065,.072],[.356,.068,.075],
  ].map(([y, w, d]) => { const p = 0.3 * d; return [y + p, zc(y) - d, y - p, zc(y) + d, w * (D.tondo ? 1.03 : 1), 0, 0] })
  const K = manica(CU, lato, { quadro: [0.86, 0.86] }), giro = Math.PI * 2 + 0.95, inizio = 1.05 // la falda parte dentro e finisce fuori, sul davanti
  const basso = (a) => { const s = Math.sin(a); return .37 + 1.07 * Math.max(0, s) ** 2 + .76 * Math.max(0, -s) }, alto = (a) => 5.9 + 0.7 * Math.max(0, -Math.sin(a)) - 0.6 * Math.max(0, Math.sin(a))
  const falda = (v) => 0.0016 + 0.0024 * dolce(0.02, 0.2, v) + 0.0022 * dolce(0.8, 0.9, v)
  telo(o, K, (u, v) => { const a = inizio + v * giro; return [basso(a) + (alto(a) - basso(a)) * u, a] }, 26, 72, (u, v) => falda(v) + 0.0011 * Math.exp(-(((u - 0.06) / 0.03) ** 2)), C.guscio, D.gambale, { orlo: 0.0022 })
  telo(o, K, (u, v) => { const a = inizio + v * giro; return [alto(a) - 0.2 - 0.9 * u, a] }, 4, 40, -0.0008, C.plastica, D.scuro, { chiusi: [0, 0, 0, 0] }) // la parete di dentro
  telo(o, K, (u, v) => { const a = v * Math.PI * 2; return [basso(a) + 0.03 + 4 * u, a] }, 3, 26, -0.0004, C.stoffa, D.scuro, { chiusi: [0, 0, 0, 0], tutto: true, rovescio: true }) // la fodera: quando il gambale si apre non si vede il vuoto
  // rinforzo dietro, vite della flessione o leva per camminare
  telo(o, K, (u, v) => [1.1 + u * 4.6, Math.PI * 1.5 - (0.5 - v) * 0.92 * (1 - 0.18 * u)], 20, 14, 0.0058, C.plastica, D.scuro)
  if (D.cammina) o.sopra(K.qui(2.3, Math.PI * 1.5, 0.007), () => { o.scatola(0.02, 0.006, 0.052, C.vernice, D.acceso, 0, 0.003, 0, 0, 0, 0, 0.002); o.scatola(0.012, 0.004, 0.018, C.metallo, 0xb8bec4, 0, 0.0065, 0.014, 0, 0, 0, 0.0015) })
  else for (const t of [1.55, 2.3]) o.sopra(K.qui(t, Math.PI * 1.5, 0.0062), () => { o.metti(new THREE.CylinderGeometry(0.0068, 0.0075, 0.003, 14), C.metallo, 0xc3c8ce, 0, 0.0015, 0); o.metti(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0006, 6), C.gomma, 0x0a0b0d, 0, 0.0031, 0) })
  if (!D.tondo) telo(o, K, (u, v) => [3.28 + u * 0.98, -1.0 + v * 1.18], 5, 14, 0.0072, C.stampa, D.scritta[2] ?? D.scritta[1], { chiusi: [0, 0, 0, 0], uv: (u, v) => [v, riga3(1, u)] }) // il nome anche sul gambale
  if (livello < 2) telo(o, S, (u, v) => [6.62 + u * 1.12, -0.44 + v * 0.27], 10, 6, 0.0046, C.stampa, D.scritta[1], { chiusi: [0, 0, 0, 0], uv: (u, v) => [1 - u, riga3(2, v)] }) // durezza, pianta e misura, in piccolo verso il tallone
  // snodi
  snodi(o, K, D, telo)
  for (const a of [0, Math.PI]) o.sopra(K.qui(1.75, a, 0.0035), () => { o.metti(new THREE.CylinderGeometry(0.0098, 0.0106, 0.0034, 22), C.metallo, 0xb4bac1, 0, 0.0018, 0); o.metti(new THREE.CylinderGeometry(0.0074, 0.0074, 0.0040, 18), C.metallo, 0x8d949c, 0, 0.0022, 0); o.metti(new THREE.CylinderGeometry(0.0036, 0.0036, 0.0008, 6), C.gomma, 0x0a0b0d, 0, 0.0043, 0) })
  for (const [t, a0, a1] of [[], [[1.45, 2.5, 0.62]], [[2.44, 2.55, .50], [3.89, 2.45, .49]]][D.ganci[1]]) gancio(o, K, t, a0, a1, { leva: D.leva, acceso: D.acceso, scala: 1.05, sede: D.gambale, apre: -0.55, rialzo: livello < 2 ? .0044 : 0 }) // questi si aprono poco: sopra c'è il pantalone
  // la fascia larga, che gira e si chiude col velcro
  { const F = (t0, t1, a0, a1, h, cosa, c) => telo(o, K, (u, v) => [t0 + (t1 - t0) * u, a0 + (a1 - a0) * v], 6, 44, h, cosa, c, { orlo: 0.003 }); F(4.7, 5.95, 0.2, 0.2 + Math.PI * 2, 0.0082, C.stoffa, D.fascia); F(4.75, 5.9, 0.7, 2.5, 0.0108, C.stoffa, D.fascia); F(5.1, 5.55, 0.85, 2.35, 0.0118, C.stoffa, D.acceso) }
  if (livello < 2) collare(o,K,D,telo)
  // scarpetta: bordo imbottito e linguetta che spuntano dal gambale
  { const interno = manica([
      [.31,-.052,.295,.075,.053],[.34,-.065,.325,.075,.056],
      [.355,-.068,.35,.069,.059],[.364,-.067,.358,.064,.057],
      [.364,-.055,.359,.051,.046],[.34,-.045,.335,.05,.041],
    ], lato, { quadro: [.90,.90] })
    // La scarpetta risale davanti, accompagna la tibia e dietro
    // sostiene il polpaccio. Scende ai due lati della linguetta.
    const L=(t,a,h)=>{
      const p=interno(t,a,h),s=Math.sin(a)
      p.y+=dolce(.4,2.7,t)*(-.012+.027*Math.max(0,s)**4+.050*Math.max(0,-s)**2)
      return p
    }
    L.fine=interno.fine; L.normale=interno.normale
    if(livello<2) {
      // Asola ripiegata verso l'interno, larga 15 mm.
      o.entro(0,0,0,0,Math.PI/2,0,()=>o.fascia(
        [[-.068,.368,0],[-.067,.387,0],[-.059,.411,0],[-.049,.410,0],[-.048,.394,0],[-.051,.382,0]],
        .015,.0023,C.stoffa,D.fascia,9))
    }
    telo(o, L, tutto(0, L.fine), 12, 34, imbottitura, C.stoffa, D.scarpetta ?? D.scuro, { chiusi: [0, 0, 0, 0] })
    telo(o, L, (u, v) => [u * 2.7, P2 - 0.8 + v * 1.6], 8, 12, 0.0062, C.stoffa, D.linguetta ?? (D.fascia === 0x15181c ? 0x3a4149 : D.fascia), { orlo: 0.008 }) }
  if (livello < 2) luceScarpa(o)
  const senzaGhetta = o.I.length
  K.punti = {}; K.dentro = dentroDi(K, 1.2, 6, 0.0066); ghetta(o, K, { O: SNODO_SCI, R: new THREE.Quaternion().setFromEuler(new THREE.Euler(-PENDE_SCI, 0, 0)) })
  const g = livello < 2 ? o.geometria(1, 0) : o.geometria() // la forma 0: i ganci aperti
  g.userData.senzaGhetta = senzaGhetta
  return g
}

const SM = [[0.041, -0.1715, 0.031, -0.1715, 0.004, 0], [0.052, -0.168, 0.025, -0.168, 0.0225, 0.1], [0.07, -0.157, 0.022, -0.16, 0.0405, 0.14], [0.086, -0.13, 0.02, -0.132, 0.0512, 0.2], [0.1, -0.096, 0.02, -0.092, 0.0538, 0.28], [0.121, -0.06, 0.02, -0.046, 0.0505, 0.32], [0.145, -0.033, 0.02, 0.012, 0.0468, 0.28], [0.164, -0.017, 0.021, 0.072, 0.0458, 0.2], [0.179, -0.01, 0.036, 0.114, 0.0468, 0.12], [0.191, -0.008, 0.077, 0.127, 0.0482, 0.05], [0.204, -0.009, 0.128, 0.123, 0.0498, 0], [0.222, -0.012, 0.18, 0.121, 0.0528, 0], [0.25, -0.017, 0.222, 0.1235, 0.0568, 0], [0.285, -0.022, 0.25, 0.126, 0.0598, 0], [0.306, -0.0245, 0.268, 0.127, 0.0605, 0]]
/** La superficie dello scarpone morbido: la usano anche le fasce dell'attacco, che così ci stanno sopra giuste. */
export function superficieMorbida(lato) {
  const preme = (t, a) => { const s = Math.max(0, Math.sin(a)) ** 0.5, f = (c, l) => Math.exp(-(((t - c) / l) ** 2)); return s * (-0.0026 * f(2.5, 0.42) + 0.0014 * f(3.4, 0.4) - 0.003 * f(6.2, 0.6) + 0.0016 * f(7.6, 0.45)) + 0.0009 * Math.sin(t * 7.3 + a * 2) * Math.sin(a * 3 + t) }
  return manica(SM.map((r, i) => [...r.slice(0, 6), -0.0045 * Math.max(0, (4 - i) / 4)]), lato, { quadro: [0.88, 0.52], rilievo: preme, da: 1 })
}
/** Lo scarpone morbido. */
export function geometriaTavola(id, lato, livello = 0) {
  const D = DA_TAVOLA[id] ?? DA_TAVOLA['m-duna'], o = new Officina(livello, true), C = COSA, P2 = Math.PI / 2; o.ossa = true
  const piega = (p) => dolce(0.132, 0.198, p.y + 0.47 * p.z); o.pesa = piega // quanto ogni punto va con la gamba: il piano della piega passa dal collo del piede al tendine
  // dove premono le due fasce dell'attacco la tomaia cede un poco, e di fianco si gonfia
  const S = superficieMorbida(lato), fine = S.fine, tutto = (t0, t1) => (u, v) => [t0 + (t1 - t0) * u, -P2 + v * Math.PI * 2]
  telo(o, S, tutto(-1, fine), 54, 44, 0, D.cuoio ? C.cuoio : C.stoffa, D.tela, { chiusi: [0, 0, 0, 0], tutto: true })
  // suola: intersuola morbida, battistrada con la punta che sale, tacchetti
  const pianta = [[-0.176, 0.016, 0.0145, 0.036], [-0.17, 0.033, 0.0095, 0.0345], [-0.15, 0.047, 0.0045, 0.0315], [-0.11, 0.0565, 0.0035, 0.029], [-0.06, 0.0545, 0.0035, 0.028], [-0.01, 0.0485, 0.0045, 0.0285], [0.05, 0.048, 0.004, 0.0295], [0.1, 0.0475, 0.0035, 0.031], [0.122, 0.041, 0.004, 0.032], [0.132, 0.026, 0.0065, 0.0325], [0.135, 0.012, 0.01, 0.031]].map((r) => [...r, lato * -0.0045 * Math.max(0, (-r[0] - 0.05) / 0.12)])
  // da vicino il battistrada è un foglio di gomma scura sotto l'intersuola chiara, che sta un millimetro più dentro: l'appoggio per terra resta quello
  const dentro = o.fino ? pianta.map(([z, w, b, a, x], i) => [z + (i ? i === pianta.length - 1 ? -0.0014 : 0 : 0.0014), w - 0.0011, b + 0.0009, a, x]) : pianta
  suola(o, dentro, C.gomma, D.suola, 0.42)
  if (o.fino) { // di fianco due solchi e la lista di gomma la spezzano in strati
    suola(o, pianta.map(([z, w, b, a, x]) => [z, w, b, b + (a - b) * 0.3, x]), C.gomma, D.scuro, 0.42)
    for (const s of [0, Math.PI]) { o.riga(dentro, 0.42, s ? Math.PI - 0.34 : 0.34, -0.168, 0.13, 0.0008, C.gomma, D.scuro); o.riga(dentro, 0.42, s ? Math.PI - 0.06 : 0.06, -0.15, 0.03, 0.0006, C.gomma, D.lacci ?? D.rotella?.[0] ?? D.pelle) }
  }
  if (o.fino) { // tasselli: a freccia nel mezzo, sul bordo più grossi e girati verso fuori
    const largo = (z) => { let k = 1; while (k < pianta.length - 1 && pianta[k][0] < z) k++; const [a, b] = [pianta[k - 1], pianta[k]], t = (z - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[4] + (b[4] - a[4]) * t] }
    for (const z of [-0.137, -0.118, -0.098, -0.078, -0.058, 0.046, 0.067, 0.088, 0.109]) { const [w, x] = largo(z), v = z < 0 ? 1 : -1; for (const s of [-1, 1]) { o.scatola(0.017, 0.0055, 0.0125, C.gomma, D.scuro, x + s * (w - 0.0095), 0.0024, z + 0.003 * v, 0, s * 0.34 * v, 0, 0.0014); o.scatola(w * 0.42, 0.0055, 0.0072, C.gomma, D.scuro, x + s * w * 0.235, 0.0024, z - 0.002 * v, 0, -s * 0.62 * v, 0, 0.0012) } }
    for (const z of [-0.026, -0.012, 0.002, 0.016]) o.scatola(0.052, 0.003, 0.0036, C.gomma, D.scuro, 0, 0.0032, z, 0, 0, 0, 0.0008) // le coste sotto l'arco, dove il piede libero poggia sulla tavola
  } else if (livello < 2) { for (const [z, n, w] of [[-0.138, 3, 0.023], [-0.116, 4, 0.0215], [-0.094, 4, 0.022], [-0.072, 4, 0.0215], [-0.05, 3, 0.027], [0.044, 3, 0.024], [0.066, 3, 0.024], [0.088, 3, 0.0235], [0.109, 3, 0.02]]) for (let k = 0; k < n; k++) o.scatola(w, 0.0055, 0.014, C.gomma, D.scuro, (k - (n - 1) / 2) * w * 1.17, 0.0024, z, 0, (k - (n - 1) / 2) * 0.28, 0, 0.0014) } else o.scatola(0.088, 0.004, 0.23, C.gomma, D.scuro, 0, 0.0022, -0.015)
  // fascione di gomma: più alto in punta e sul tallone
  telo(o, S, (u, v) => [-1 + u * (2.2 + 0.35 * Math.abs(v - 0.5) * 2), -0.42 + v * (Math.PI + 0.84)], 10, 34, 0.0021, C.gomma, D.scuro, { chiusi: [0, 1, 1, 1] })
  const pelle = D.lucida ? C.plastica : C.cuoio
  // pannelli: mascherina, quartieri di fianco, contrafforte, collare
  telo(o, S, (u, v) => [1.35 + u * 1.85, -0.5 + v * (Math.PI + 1)], 14, 36, 0.0014, D.lucida ? C.guscio : C.cuoio, D.cuoio ? D.tela : D.pelle, { chiusi: [0, 1, 1, 1] })
  for (const s of [-1, 1]) {
    const B = (b) => (s > 0 ? b : Math.PI - b)
    telo(o, S, (u, v) => { const t = 3.1 + u * 6.2, su = 0.92 - 0.12 * Math.sin(u * 3); return [t, B(-0.62 - 0.35 * u + v * (su + 0.62 + 0.35 * u))] }, 26, 12, 0.0017, pelle, D.pelle) // quartiere
    telo(o, S, (u, v) => { const t = 3.6 + u * 4.2, c = -0.05 + 0.55 * u; return [t, B(c + 0.2 * v * (1 - 0.4 * u))] }, 18, 4, 0.0031, C.vernice, D.scuro, { orlo: 0.0025 }) // rinforzo che scende dal collo del piede
    telo(o, S, (u, v) => [9 + u * (fine - 9.7), B(-0.5 + v * 1.62)], 16, 14, 0.0014, pelle, D.pelle, { gonfio: 0.0012 })
  }
  telo(o, S, (u, v) => [6.6 + u * 3.1, Math.PI + 0.36 + v * (Math.PI - 0.72)], 14, 26, 0.0026, D.lucida ? C.guscio : C.plastica, D.scuro) // contrafforte del tallone
  telo(o, S, (u, v) => [9.9 + u * 2.4, Math.PI * 1.5 - 0.42 + v * 0.84], 12, 10, 0.0022, C.stoffa, D.imbottito, { gonfio: 0.002 }) // soffietto dietro
  // linguetta: imbottita, a coste, spunta sopra il collare
  const lar = (t) => 0.4 - 0.06 * dolce(4, 8, t) + 0.05 * dolce(9, 13, t)
  telo(o, S, (u, v) => { const t = 3.3 + u * (fine - 3.35); return [t, P2 + (v * 2 - 1) * (lar(t) + 0.1)] }, 40, 12, (u, v) => 0.0012 + 0.0011 * Math.abs(Math.sin(u * 34)) * Math.sin(Math.PI * v), C.stoffa, D.imbottito)
  // collare imbottito: esce, gira sul bordo e scende dentro
  { const c = SM.at(-1), L = manica([[c[0] - 0.02, c[1] + 0.0015, c[2] - 0.02, c[3] - 0.001, c[4] - 0.0005], [c[0] - 0.006, c[1] - 0.004, c[2] - 0.006, c[3] + 0.004, c[4] + 0.004], [c[0] + 0.007, c[1] - 0.004, c[2] + 0.006, c[3] + 0.0045, c[4] + 0.0045], [c[0] + 0.014, c[1] + 0.003, c[2] + 0.012, c[3] - 0.002, c[4] - 0.002], [c[0] + 0.01, c[1] + 0.011, c[2] + 0.008, c[3] - 0.01, c[4] - 0.0105], [c[0] - 0.03, c[1] + 0.014, c[2] - 0.03, c[3] - 0.012, c[4] - 0.013]], lato, { quadro: [0.9, 0.9] })
    telo(o, L, tutto(0, L.fine), 14, 40, imbottitura, C.stoffa, D.imbottito, { chiusi: [0, 0, 0, 0], tutto: true }); telo(o, L, (u, v) => [0.6 + u * 2.6, P2 - 0.62 + v * 1.24], 8, 12, 0.0055, C.stoffa, D.pelle, { orlo: 0.007, gonfio: 0.003 })
    const Q = [0, 1, 2, 3, 4].map((i) => { const u = i / 4; return L.qui(1.4, Math.PI * 1.5 + (u - 0.5) * 0.36, 0.004 + 0.012 * Math.sin(Math.PI * u)).p.toArray() }); o.fascia(Q.map(([x, y, z]) => [x, y, z]), 0.004, 0.002, C.stoffa, D.scuro, 10) } // e il laccio per tirarlo su
  // chiusura
  if (D.lacci) lacci(o, S, D.rotella ? [3.7, 4.4, 5.1, 5.8, 6.4] : [3.7, 4.4, 5.1, 5.8, 6.5, 7.4, 8.5, 9.5, 10.4, 11.3], (i) => lar(3.7 + i * 0.7) + 0.02, D.lacci)
  if (D.rotella) {
    const cavo = (righe, c) => lacci(o, S, righe, (i) => 0.42, c, D.scuro, 0.0009), due = D.rotella.length > 1
    if (!D.lacci) cavo([3.8, 4.5, 5.2, 5.9, 6.6], 0xb9c0c7); cavo([7.7, 8.7, 9.6, 10.5, 11.2], 0xb9c0c7)
    const rot = (t, a, c, r = 0.0142) => o.sopra(S.qui(t, a, 0.0022), () => { // la rotella: base, corona zigrinata, tappo
      o.metti(new THREE.CylinderGeometry(r * 1.16, r * 1.3, 0.004, 22), C.plastica, D.scuro, 0, 0.0015, 0)
      if(livello<2) {
        impronta(o,S(t,a,.003),r*1.95,.93)
        rotella(o,r,c,D.scuro)
      } else {
        o.metti(new THREE.CylinderGeometry(r * .94,r,.0085,14), C.gomma,D.scuro,0,.0072,0)
        o.metti(new THREE.CylinderGeometry(r * .72,r*.8,.0022,20), C.vernice,c,0,.0122,0)
      }
    })
    rot(8.2, 0.42, D.rotella[0]); stringicavo(o,S,8.2,.42)
    if (due) {
      rot(4.6, 0.62, D.rotella[1], 0.0125)
      stringicavo(o,S,4.6,.62)
    }
  }
  // la scritta di fianco, sul tallone, ricamata
  telo(o, S, (u, v) => [3.55 + u * 2.6, -0.2 + v * 0.42], 14, 5, 0.0032, C.stampa, D.scritta[1], { chiusi: [0, 0, 0, 0], uv: (u, v) => [1 - u, riga3(0, v)] })
  if (D.cuoio && livello < 2) for (const t of [2.2, 2.9]) telo(o, S, (u, v) => [t + u * 0.12, -0.1 + v * (Math.PI + 0.2)], 2, 30, 0.0022, C.cuoio, D.scuro, { orlo: 0.0012 }) // doppia cucitura sul puntale, in rilievo
  tomaia(o, S, D, telo)
  if (livello < 2) luceScarpa(o)
  const senzaGhetta = o.I.length
  S.punti = {}; S.dentro = dentroDi(S, 8, fine, 0.0036); o.pesa = 1; ghetta(o, S, { O: V(0, 0.186, 0.055), R: new THREE.Quaternion() })
  const g = o.geometria()
  g.userData.senzaGhetta = senzaGhetta
  return g
}

const FOGLI = new Map()
/** Il foglietto con la scritta (trasparente): uno per scarpone. */
export function foglioScarpone(id) {
  if (FOGLI.has(id)) return FOGLI.get(id)
  const D = DA_SCI[id] ?? DA_TAVOLA[id] ?? DA_SCI['s-cresta'], [t, c, sopra = c] = D.scritta, k = document.createElement('canvas'); k.width = 1024; k.height = 768
  const x = k.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'
  const nome = (testo, y, colore, alto) => { x.fillStyle = colore; do x.font = `italic 800 ${alto}px "Barlow Condensed", sans-serif`; while (x.measureText(testo).width > 940 && (alto -= 8)); x.fillText(testo, 512, y) }
  nome(t, 140, c, 208); nome(t, 396, sopra, 208)
  x.fillStyle = c
  if (D.guscio !== undefined) { x.font = 'italic 800 150px "Barlow Condensed", sans-serif'; x.fillText(`FLEX ${Math.round(D.rigido * 14) * 10}`, 512, 582); x.font = '600 92px "Barlow Condensed", sans-serif'; x.fillText('98 MM · RACINES', 512, 702) }
  const o = new THREE.CanvasTexture(k); o.colorSpace = THREE.SRGBColorSpace; o.anisotropy = 8; FOGLI.set(id, o); return o
}
const FORME = new Map()
/** Lo specchio: il sinistro nasce dal destro (metà del lavoro); la scritta resta dritta. */
export function specchio(g) {
  const o = g.clone(); for (const a of [o.attributes.position, o.attributes.normal, ...(o.morphAttributes.position ?? [])]) { for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)) } const I = o.index.array, U = o.attributes.uv, T = o.attributes.strato; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]
  for (let i = 0; i < U.count; i++) if (T.getX(i) === COSA.stampa) U.setX(i, 1 - U.getX(i)); return o
}
/** Le scarpe esposte e quelle appoggiate sono prive dell'elastico del
 * pantalone. Usano gli stessi vertici e le stesse forme di apertura. */
export function geometriaScarpone(id, lato, livello = 0, indossato = true) {
  const k = [id,lato,livello,indossato].join(',')
  if (!FORME.has(k)) {
    if (indossato) FORME.set(k, lato < 0 ? specchio(geometriaScarpone(id, 1, livello))
      : id.startsWith('m-') ? geometriaTavola(id, 1, livello) : geometriaSci(id, 1, livello))
    else {
      const g = geometriaScarpone(id, lato, livello), q = new THREE.BufferGeometry()
      for (const [nome,a] of Object.entries(g.attributes)) q.setAttribute(nome,a)
      q.morphAttributes = g.morphAttributes
      q.morphTargetsRelative = g.morphTargetsRelative
      q.setIndex(new THREE.BufferAttribute(g.index.array.subarray(0,g.userData.senzaGhetta),1))
      FORME.set(k,q)
    }
  }
  return FORME.get(k)
}
