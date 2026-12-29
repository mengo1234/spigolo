// Le voci che girano, viste da te: due che parlottano e ti lanciano un'occhiata, chi al rifugio si fa scuro prima ancora che tu abbia aperto bocca,
// chi alza il bicchiere, chi ti indica dove sta la pattuglia. Niente punti e niente avvisi: sguardi, gesti e mezze frasi.
// Chi sa che cosa sta in dicerie.js. `giro` si chiama da sé una volta per fotogramma; `segni` scrive sopra la posa di chi racconta e di chi ascolta;
// `presenza` serve per chi sta ai rifugi (nessun copione suo). Chi ha un copione passa da prossimita.js, che usa `amico` e `sussurra`.
import { B } from './movimenti.js'
import { Dicerie, DICE } from './dicerie.js'
import { ASPETTO, certezza, chiE } from './memoria-incontri.js'
import { gira, lim, sale, verso, vistaLibera } from './percezione.js'
import { FRASI_VOCI } from './mezze-frasi.js'
import * as Favori from './favori.js'
import { cheUmore, umore } from './umori.js'
import { vivo } from './vivo.js'

const MONDI = new WeakMap(), ATTORI = new WeakMap(), VISTI = new WeakMap(), G = 180 / Math.PI, caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }, lerp = (a, b, k) => a + (b - a) * k
const FERMI = /^(dorme|male|dj|fisa|gioca|angelo|sdraio|scigrappa)$/, FUORI = /^(allievo|maestro|pattuglia|soccorritori)$/
let A = null // quello che serve di prossimita.js: { tratti, mondoDi, manoLibera, porta, alto }
export const lega = (api) => { A = api; Favori.lega({ ...api, mondo, sente, sussurra, risponde, segnala }) }
/** Chi scia, se qualcuno lo dice: () => [n, …] di gente-pista.js. E dove stanno i carabinieri: funzioni che danno [{ x, z }]. */
export const PISTA = { lista: null }, PATTUGLIE = new Set()
let ULTIMO = null
export const mondo = (P) => { let W = MONDI.get(P); if (!W) MONDI.set(P, W = { D: new Dicerie(), prossimo: 0, prima: 0, gente: [], accesi: new Map(), scena: new Map(), ultimi: [], stelle: 0, frasi: new Map(), parla: -99, o: { male: 0, bene: 0, voce: null }, bolle: [], offerta: -1e9 }); return W }
export const voci = (P) => mondo(P).D
/** Quello che ha vissuto di persona: chi ti vuole bene non crede al male. */
const cuore = (P) => { const W = mondo(P), M = A.mondoDi(P).memoria; return (W.cuore ??= (chi, ora) => ({ male: M.rancore(chi, ora), bene: M.affetto(chi, ora) })) }
export const sente = (P, p, o = mondo(P).o) => mondo(P).D.sente(chiE(p), P.t, o)

// ───────── Che cosa succede, e chi l'ha visto
function storia(P, fatto, segno, x, z) { const W = mondo(P); W.ultimi = W.ultimi.filter((q) => P.t - q.t < 6); return W.ultimi.find((q) => q.segno === segno && Math.hypot(q.x - x, q.z - z) < 8) ?? (W.ultimi.push({ t: P.t, segno, x, z, id: 0, fatto }), W.ultimi.at(-1)) }
/** p l'ha vissuto (quanto 1) o visto. Lo chiama prossimita.js, che sa già chi guardava. */
export function accade(P, p, fatto, quanto = 1) {
  if (p.rif?.bambino) return 0; const W = mondo(P), chi = chiE(p); if (fatto === 'scuse' || fatto === 'aiuto') W.D.pace(chi); const s = storia(P, fatto, fatto === 'aiuto' || fatto === 'bere' ? 1 : -1, p.rif.x, p.rif.z)
  const id = W.D.nasce(chi, P.t, fatto, A.tratti(p), { id: s.id, quanto, abito: ASPETTO.abito, x: p.rif.x, z: p.rif.z, mio: true }); if (id) s.id = id; return id
}
const REATI = { rissa: ['rissa', 26], ferito: ['rissa', 40], furto: ['furto', 24], sparo: ['spavento', 60], investito: ['urto', 40], danni: ['danni', 26] }
/** Un fatto in un posto del mondo: lo sa chi era lì, girato da quella parte, senza un muro in mezzo. */
export function testimoni(P, fatto, x, z, r, tranne = null) {
  const W = mondo(P), s = storia(P, fatto, fatto === 'aiuto' ? 1 : -1, x, z), L = []; attori(P, W); for (const a of W.gente) { const d = Math.hypot(a.x - x, a.z - z); if (d > r || a.p === tranne || a.t.eta === 'bambino' || !a.presente) continue; const v = Math.abs(gira(Math.atan2(x - a.x, z - a.z) - a.verso)); if (d > 3.5 && v > 1.9 || !libera(P, a, x, z)) continue; L.push([d, a]) }
  L.sort((a, b) => a[0] - b[0]); for (const [d, a] of L.slice(0, 7)) { const id = W.D.nasce(a.chi, P.t, fatto, a.t, { id: s.id, quanto: 0.85 - 0.4 * d / r, abito: ASPETTO.abito, x, z }); if (id) s.id = id } return L.length
}
vivo.su('reato', (e) => { const q = REATI[e?.tipo]; if (!ULTIMO || !q || e.perche || (e.gravita ?? 1) < 0.6 || !Number.isFinite(e.x)) return; testimoni(ULTIMO, q[0], e.x, e.z, q[1]) })
vivo.su('soccorso', (e) => { if (!ULTIMO || !Number.isFinite(e?.x)) return; const W = mondo(ULTIMO), n = PISTA.lista?.().find((k) => k.i === e.chi); if (n && !fuori(n)) W.D.nasce('pista/' + n.i, ULTIMO.t, 'aiuto', tipoDi(n), { x: e.x, z: e.z, abito: ASPETTO.abito }); testimoni(ULTIMO, 'aiuto', e.x, e.z, 30) })
vivo.su('ricercato', (e) => { if (ULTIMO) mondo(ULTIMO).stelle = e?.stelle ?? 0 })
const fuori = (n) => n.bimbo || FUORI.test(n.ruolo ?? ''), TIPI = new WeakMap(), tipoDi = (n) => TIPI.get(n) ?? TIPI.set(n, { eta: 'adulto', socievole: 0.1 + 0.85 * caso(n.i + 7), prudenza: 0.15 + 0.7 * caso(n.i), pazienza: 0.15 + 0.75 * caso(n.i + 3) }).get(n)
function libera(P, a, x, z) { if (!a.p?.gruppo) return true; const p = a.p, ox = p.rif.x - p.corpo.x, oz = p.rif.z - p.corpo.z; return p.gruppo.nome !== 'paese' || vistaLibera(a.x, a.z, x, z, (u, v) => A.alto(P, p, u - ox, v - oz)) }

// ───────── Un giro ogni 0,4 secondi
function attore(p) {
  let a = ATTORI.get(p); if (!a) ATTORI.set(p, a = { chi: chiE(p), t: A.tratti(p), p, x: 0, y: 0, z: 0, vx: 0, vz: 0, siede: false, verso: 0, libero: false, presente: false, visto: -1 })
  const c = p.corpo, g = p.gruppo.angolo || 0, s = Math.sin(g), k = Math.cos(g), vx = c.vx || 0, vz = c.vz || 0; a.x = p.rif.x; a.y = p.rif.y; a.z = p.rif.z; a.vx = vx * k + vz * s; a.vz = vz * k - vx * s; a.verso = c.giro + g + (c.X[B.ty] || 0) / G; a.siede = !!c.siede; a.presente = p.rif.stato === 'festa' && !p.allarme; a.libero = a.presente && !p.rif.bambino && !FERMI.test(p.d.fa ?? '') && !p.m.riparo && !p.lotta && !A.preso(p); return a
}
function sciatore(n) { let a = ATTORI.get(n); if (!a) ATTORI.set(n, a = { chi: 'pista/' + n.i, t: tipoDi(n), p: n, visto: -1 }); a.x = n.x; a.y = n.y ?? n.g?.position?.y ?? 0; a.z = n.z; a.verso = n.yaw ?? 0; a.vx = Math.sin(a.verso) * (n.vc ?? 0); a.vz = Math.cos(a.verso) * (n.vc ?? 0); a.presente = !!n.vivo && !n.giu; a.libero = a.presente && !n.fuga; return a }
function attori(P, W) { const L = W.gente; L.length = 0; for (const g of P.gruppi) if (g.pronto) for (const p of g.gente) if (!p.rif.bambino) { const a = attore(p); a.visto = P.t; L.push(a) } for (const n of PISTA.lista?.() ?? []) if (n.vivo && !fuori(n)) { const a = sciatore(n); a.visto = P.t; L.push(a) } return L }
const posto = (g) => g.G?.matrixWorld?.elements, META = (P, x, y, z, su) => { let m = null, D = 4000; for (const g of P.gruppi) { if (g.nome === 'banco' || su && g.nome === 'paese') continue; const e = posto(g); if (!e) continue; const d = Math.hypot(e[12] - x, e[14] - z); if (d < 30 || d > D || !su && e[13] > y + 20) continue; D = d; m = g } return m && { nome: m.nome, d: D } }
/** Una volta per fotogramma, chiunque lo chiami per primo. */
export function giro(P, p) {
  const W = mondo(P); ULTIMO = P; Favori.passo(P); if (P.t < W.prossimo && P.t >= W.prima) return W; const tu = eroe(P, p); const dt = Math.min(1, Math.max(0, P.t - W.prima)); W.prima = P.t; W.prossimo = P.t + DICE.ogni; A.mondoDi(P).memoria.scrivi(P.t) /* ai rifugi non lo fa nessun altro: il secondo ricordo in otto secondi andava perso */; const D = W.D; if (!DICE.attive) return W
  if (Favori.CACCE.size && W.stelle > 0) Favori.chiedono(P, attori(P, W), tu); if (!D.size && !D.viaggi.length && !W.scena.size) { W.accesi.clear(); return W } // nessuno sa niente: non costa niente
  const L = attori(P, W), C = cuore(P); for (const g of P.gruppi) { const era = W.accesi.get(g.nome); if (g.pronto) { if (!era) D.recupera(g.nome, P.t, C); const q = era ?? W.accesi.set(g.nome, { L: [] }).get(g.nome); q.L.length = 0; for (const p of g.gente) if (!p.rif.bambino) q.L.push(ATTORI.get(p)); if (D.viaggi.length) D.arrivano(g.nome, q.L, P.t, C) } else if (era) { D.fotografa(g.nome, era.L, P.t); W.accesi.delete(g.nome) } }
  D.incontra(L, tu, P.t, dt, (a, b) => libera(P, a, b.x, b.z), C)
  for (const a of L) { if (!D.L.has(a.chi)) continue; const p = a.p; if (p.gruppo?.nome === 'paese' && p.rif?.stato === 'via' && p.m?.piano?.[p.m.n]?.da === 'scala') { const m = META(P, a.x, a.y, a.z, true); if (m) D.parte(a.chi, a.t, m.nome, 200 + m.d / 5, P.t) } else if (!p.gruppo?.nome && p.stato === 'scia' && !p.giu && P.t - (p.partita ?? -999) > 400) { const m = META(P, a.x, a.y, a.z, false); p.partita = P.t; if (m) D.parte(a.chi, a.t, m.nome, 90 + m.d / 7, P.t) } }
  W.scena.clear(); for (const r of D.racconti.values()) { W.scena.set(r.a.p, { r, dice: true }); W.scena.set(r.b.p, { r, dice: false }) } D.scrivi(P.t); return W
}

// ───────── Mezze frasi
const conta = (W, p) => p.seme * 7 + W.frasi.size
/** Una frase corta per quel motivo, mai la stessa due volte finché ce ne sono, e non più di una ogni tanto. Parte come evento e, se si può, come fumetto. */
export function sussurra(P, p, motivo, { fatto = '', peso = 2, secondi = 2.4, forza = false } = {}) {
  const W = mondo(P); if (!forza && P.t - W.parla < 3.5) return false; const M = FRASI_VOCI[motivo]; if (!M) return false; let L = [...(M[fatto] ?? []), ...(M.sempre ?? [])]; const nuove = L.filter((t) => P.t - (W.frasi.get(t) ?? -1e9) > 420); if (!nuove.length) return false; const testo = nuove[Math.floor(caso(conta(W, p)) * (M[fatto] ? Math.min(nuove.length, M[fatto].length) : nuove.length))]
  if (W.frasi.size > 60) W.frasi.delete(W.frasi.keys().next().value); W.frasi.set(testo, P.t); W.parla = P.t; vivo.manda('mezzafrase', { p, rif: p.rif, testo, motivo, secondi, peso }); bolla(P, W, p, testo, secondi, peso, motivo); return true
}
let dice = null, chiesto = false
/** Il fumetto è quello di tutti (gente-pista.js e parlata.js): qui si dà solo un appiglio sopra la testa. */
function bolla(P, W, p, testo, secondi, peso, motivo) {
  if (typeof document === 'undefined') return; if (!dice) { if (!chiesto) { chiesto = true; import('./gente-pista.js').then((m) => { dice = m.dice; bolla(P, W, p, testo, secondi, peso, motivo) }).catch(() => {}) } return }
  const n = (p.bocca ??= { i: p.seme * 9, ruolo: 'festa', chi: { nome: p.d.tipo }, g: new (P.gruppi[0].G.constructor)(), vivo: true }); if (n.g.parent !== p.gruppo.G) p.gruppo.G.add(n.g); n.x = p.rif.x; n.z = p.rif.z; if (dice(n, testo, secondi, 0, peso, motivo)) { dentroQuadro(n.fum); n.fino = P.t + secondi; if (!W.bolle.includes(p)) W.bolle.push(p) }
}
const PB = {}
/** Il fumetto resta sempre dentro l'inquadratura: se esce in alto scende accanto alla testa, se esce di lato rientra. Si decide mentre si disegna, con la camera vera di quel momento. */
export function dentroQuadro(f) {
  if (!f || f.dentroQuadro) return; f.dentroQuadro = true; f.frustumCulled = false
  f.onBeforeRender = (r, s, C) => {
    const e = f.matrixWorld.elements, v = C.matrixWorldInverse.elements, q = C.projectionMatrix.elements; if (!q[5] || q[15]) return; const x = v[0] * e[12] + v[4] * e[13] + v[8] * e[14] + v[12], y = v[1] * e[12] + v[5] * e[13] + v[9] * e[14] + v[13], z = -(v[2] * e[12] + v[6] * e[13] + v[10] * e[14] + v[14]); if (z < 0.3) return
    const S = scarto(x, y, z, Math.hypot(e[0], e[1], e[2]) / 2, Math.hypot(e[4], e[5], e[6]) / 2, q[0], q[5], PB); if (!S.x && !S.y) return; e[12] += v[0] * S.x + v[1] * S.y; e[13] += v[4] * S.x + v[5] * S.y; e[14] += v[8] * S.x + v[9] * S.y
  }
}
/** Di quanto spostarlo (metri, nel verso della camera). x, y, z: dov'è il centro, visto dalla camera; w, h: mezza larghezza e mezza altezza; px, py: la proiezione. Solo se il fumetto è di qualcuno che si vede. */
export function scarto(x, y, z, w, h, px, py, o = {}) {
  o.x = o.y = 0; const X = 0.95 * z / px, Y = 0.93 * z / py; if (Math.abs(x) > X * 1.25 || y > Y * 2.2 + 0.4 || y < -Y) return o; const giu = Math.max(0, y + h - Y); o.y = -giu; const lato = giu > 0.12 ? Math.min(1, (giu - 0.12) / 0.25) * (w + 0.2) * (x > 0 ? -1 : 1) : 0; const nx = Math.max(-Math.max(0, X - w), Math.min(Math.max(0, X - w), x + lato)); o.x = nx - x; return o
}
function segueBolle(P, W) { for (let i = W.bolle.length - 1; i >= 0; i--) { const p = W.bolle[i], n = p.bocca, c = p.corpo; n.x = p.rif.x; n.z = p.rif.z; n.g.position.set(c.x, c.y + (c.siede ? 1.75 : 2.3) * c.k, c.z); if (P.t > n.fino || p.rif.stato !== 'festa' || !p.gruppo.pronto) { if (n.fum) n.fum.visible = false; n.g.removeFromParent(); W.bolle.splice(i, 1) } } }

// ───────── Come si vede
const visto = (p) => VISTI.get(p) ?? VISTI.set(p, { k: 0, ty: 0, sy: 0, r: null, dice: false, u: 0, mano: -2, ric: 0, rea: null, t: 0, dura: 0, pausa: 0, km: 0, f: 0, sorriso: 0, detto: false, meta: 0, nota: 0 }).get(p)
const rivolto = (p, x, z) => gira(Math.atan2(x - p.rif.x, z - p.rif.z) - p.corpo.giro - (p.gruppo.angolo || 0))
/** Testa e busto verso un punto, con peso k: gli occhi arrivano prima. */
function volge(p, V, a, k, dt, busto = 0.3) { const T = p.corpo.T; a = lim(a, -1.5, 1.5); V.ty += lim((a - V.ty) * verso(dt, 6), -3.2 * dt, 3.2 * dt); V.sy += lim((a * busto - V.sy) * verso(dt, 3), -1.2 * dt, 1.2 * dt); if (T[B.sx] > 6) T[B.sx] = lerp(T[B.sx], 6 + 0.4 * (T[B.sx] - 6), k) /* chi sta chino sul tavolo si tira su */; T[B.tx] = lerp(T[B.tx], 1 - T[B.sx] * 0.7, k); T[B.gy] = lerp(T[B.gy], 0, k); T[B.sy] = lerp(T[B.sy], V.sy * G, k); T[B.ty] = lerp(T[B.ty], lim(V.ty * G - T[B.sy] * 0.8, -62, 62), k); T[B.gx] = lerp(T[B.gx], lim(a * G - T[B.ty] - T[B.sy], -24, 24), k) }
/** Chi racconta e chi ascolta. Non serve che tu sia vicino: si vede da lontano che parlottano. */
export function segni(P, p, dt, libero = true) {
  const W = mondo(P); if (W.bolle.length && W.segue !== P.t) { W.segue = P.t; segueBolle(P, W) } if (!W.scena.size && !VISTI.has(p)) return false; const Q = W.scena.get(p), V = Q ? visto(p) : VISTI.get(p); if (!V) return false
  if (Q) { if (V.r !== Q.r) { V.r = Q.r; V.dice = Q.dice; V.u = 0; V.mano = -2; const X = p.corpo.X; V.ty = ((X[B.ty] || 0) + (X[B.sy] || 0)) / G; V.sy = (X[B.sy] || 0) / G } } const vivo = Q && libero && P.t - Q.r.zitto > 1.2; V.k += ((vivo ? 1 : 0) - V.k) * verso(dt, vivo ? 3 : 4); if (V.k < 0.01) { V.k = 0; if (!Q) V.r = null; return false } if (!V.r) return false
  V.u += dt; const r = V.r, o = V.dice ? r.b : r.a, T = p.corpo.T, k = V.k, u = V.u, e = p.gruppo.eroe, tu = V.tu ??= { x: 0, z: 0 }; { const c = p.corpo, dx = e.x - c.x, dz = e.z - c.z, g = p.gruppo.angolo || 0, s = Math.sin(g), h = Math.cos(g); tu.x = p.rif.x + dx * h + dz * s; tu.z = p.rif.z + dz * h - dx * s }
  const qui = Math.hypot(tu.x - p.rif.x, tu.z - p.rif.z) < 18, D = r.dura, guardaTe = qui && (V.dice ? u > D * 0.42 && u < D * 0.66 : u > D * 0.58 && u < D * 0.86); volge(p, V, guardaTe ? rivolto(p, tu.x, tu.z) : rivolto(p, o.x, o.z), k, dt); const male = r.v.segno < 0, forte = sale(0.25, 0.8, r.v.peso)
  if (V.dice) {
    T[B.bocca] = Math.max(T[B.bocca], k * 0.34 * Math.abs(Math.sin(u * 10.3) * Math.sin(u * 3.7 + 0.6)) * sale(0.2, 0.5, u) * (1 - sale(D - 0.5, D - 0.1, u))); T[B.sx] += 4 * k; T[B.tx] += 3 * k * Math.sin(u * 2.6) + (male ? 2 : -2) * k; if (male) T[B.broncio] = Math.max(T[B.broncio], 0.45 * k * forte); else T[B.sorriso] = Math.max(T[B.sorriso], 0.6 * k)
    if (V.mano === -2) V.mano = A.manoLibera(p); const h = k * sale(0.5, 1, u) * (1 - sale(D - 1.2, D - 0.5, u)); if (V.mano >= 0 && h > 0.01 && !p.corpo.siede) { const w = 0.5 + 0.5 * Math.sin(u * 3.1 + p.seme); if (guardaTe && male) A.porta(T, V.mano, h * 0.8, 0.19, 1.14, 0.3, 0.1, 0.3, 0.9, -0.5, 0.8, -0.2, 0.7, 0.6, -1, -0.3); else A.porta(T, V.mano, h * 0.85, 0.2 + 0.05 * w, 1.06 + 0.09 * w, 0.32, 0.15, 0.25, 0.9, -0.35, 0.85, 0.1, 0.22, 0.7, -1, -0.3) }
  } else {
    T[B.sx] += 3 * k; T[B.tx] += (u > D * 0.35 && u < D * 0.55 ? 7 * Math.sin((u - D * 0.35) / (D * 0.2) * 2 * Math.PI) : 0) * k; const s = k * sale(D * 0.45, D * 0.7, u); if (male) { T[B.stupore] = Math.max(T[B.stupore], 0.55 * s * forte); T[B.broncio] = Math.max(T[B.broncio], 0.4 * s); T[B.sorriso] *= 1 - 0.8 * s } else T[B.sorriso] = Math.max(T[B.sorriso], 0.55 * s)
  } return true
}
/** Alza il bicchiere, o indica: la mano giusta, verso quel punto (radianti rispetto al corpo). */
export function indica(T, i, k, a) { const s = i ? -1 : 1, x = Math.sin(a), z = Math.max(0.2, Math.cos(a)); A.porta(T, i, k, lim(s * x * 0.42 + 0.12, 0.02, 0.5), 1.34, 0.16 + 0.26 * z, s * x, 0.02, z, 0, -1, 0.1, 0.25, 0.8, -0.8, -0.3) }
export function pattuglia(P, x, z, D = 260) { let m = null; for (const u of Favori.unita()) { const d = Math.hypot(u.x - x, u.z - z); if (d < D) { D = d; m = u } } const f = (q) => { const d = Math.hypot(q.x - x, q.z - z); if (d < D) { D = d; m = q } }; for (const g of PATTUGLIE) try { for (const q of g() ?? []) f(q) } catch { /* chi non c'è più */ } for (const n of PISTA.lista?.() ?? []) if (n.ruolo === 'pattuglia' && n.vivo) f(n); return m }
/** Che cosa fa per te chi ti vuole bene, adesso. bicchiere: ne ha uno in mano. */
export function amico(P, p, bene, bicchiere) {
  const W = mondo(P); const q = bene > 0.22 && (W.stelle > 0 || P.t - (W.controllo ?? -1e9) > 180) ? pattuglia(P, p.rif.x, p.rif.z, W.stelle > 0 ? 260 : 90) : null; if (W.stelle > 0 && bene > 0.22) return { che: q ? 'avvisa' : 'copre', verso: q }; if (q) { W.controllo = P.t; return { che: 'avvisa', verso: q } }
  if (p.gruppo.nome !== 'paese') { const i = bene > 0.4 && P.t - W.offerta > 300 ? Favori.puoOffrire(P, p) : -1; if (i >= 0) { W.offerta = P.t; Favori.offre(P, p, i); vivo.manda('offerta', { p, rif: p.rif, cosa: 'bere' }); return { che: 'offre' } } if (bene > 0.25 && Favori.postoVuoto(p) >= 0) return { che: 'posto', posto: Favori.postoVuoto(p) } } return { che: bicchiere ? 'brinda' : 'sorride' }
}
/** Chi sta ai rifugi. Da chiamare dopo la posa e prima di quadro(), per chi non ha un copione suo. */
export function presenza(P, p, dt) {
  if (p.d.recita || !A) return; const g = p.gruppo, c = p.corpo, dx = g.eroe.x - c.x, dz = g.eroe.z - c.z, d2 = dx * dx + dz * dz, W = giro(P, p); if (segni(P, p, dt)) return
  let V = VISTI.get(p); if (d2 > 100 || p.rif.stato !== 'festa' || p.allarme || p.rif.bambino) { if (!V || V.f < 0.01 && V.sorriso < 0.01 && !V.rea) return } if (!W.D.size && !A.mondoDi(P).memoria.size && !V?.rea) return
  V ??= visto(p); const M = A.mondoDi(P), dist = Math.sqrt(d2), a = gira(Math.atan2(dx, dz) - c.giro), T = c.T
  if ((V.pausa -= dt) <= 0 && d2 < 100) { // cinque volte al secondo si pensa, a ogni fotogramma si muove
    V.pausa = 0.2; const chi = chiE(p), o = sente(P, p), r = M.memoria.di(chi, P.t), male = Math.max(M.memoria.rancore(chi, P.t), 0.9 * o.male), bene = Math.max(M.memoria.affetto(chi, P.t), 0.9 * o.bene); V.male = male; V.bene = bene; if (male > 0.15 && male > bene) p.riposoSaluto = Math.max(p.riposoSaluto, 5) // non ti fa le feste
    if (!V.rea && P.t > V.nota && Math.max(male, bene) > 0.12 && Math.abs(gira(a - (c.X[B.ty] || 0) / G)) < 1.45) { V.ric += (certezza(1, dist, r ?? { abito: o.voce?.abito ?? '', volte: 0 }) - 0.2) * 0.3; if (V.ric < 0) V.ric = 0; if (V.ric > 0.5) { M.scene = M.scene.filter((k) => P.t - k.t < 6); if (M.scene.length < 3) reagisce(P, p, V, M, o, r) } }
  }
  const R = V.rea; if (R) { V.t += dt; if (R.che === 'offre' && Favori.offerta(P)?.p === p) V.t = Math.min(V.t, 2.2); if (V.t > V.dura || p.rif.stato !== 'festa') { V.rea = null; V.nota = P.t + 14 + 16 * caso(p.seme + P.t); V.ric = 0.2 } } const attivo = V.rea && V.t < V.dura - 0.5, brutto = attivo && R.male; V.km += ((attivo ? 1 : 0) - V.km) * verso(dt, attivo ? 4 : 2.4); V.f += (((brutto ? 0.45 + 0.55 * V.male : 0)) - V.f) * verso(dt, 2.6); V.sorriso += ((attivo && !R.male ? (R.che === 'accetta' || R.che === 'ripagato' ? 0.45 : 1) : 0) - V.sorriso) * verso(dt, 3)
  if (V.km < 0.01 && V.f < 0.01) return; const k = V.km, beve = T[B.R + 1] > 1.36 && T[B.mR] > 0.5 || T[B.L + 1] > 1.36 && T[B.mL] > 0.5 ? 0.35 : 1, che = R?.che ?? V.che; if (p.saluta > 0 && V.f > 0.1) p.saluta = 0; const beveTu = che === 'offre' && Favori.offerta(P)?.p === p
  const via = che === 'gira' ? (V.t < 1.1 ? a : gira(a + (a > 0 ? -1.5 : 1.5))) : che === 'parlotta' && V.t > 1.2 && V.t < 3 && R?.con ? rivolto(p, R.con.rif.x, R.con.rif.z) : a; volge(p, V, via, k * beve, dt, c.siede ? 0.2 : 0.3)
  const occupa = /^(offre|brinda|avvisa|copre|dilà|tradisce|posto|nega|rinfaccia|parlotta|accetta|ripagato)$/.test(che) || k * beve < 0.5, gesto = { t: p.t, seme: p.seme, mani: Favori.mani(p), siede: !!c.siede, a, porta: A.porta, quieta: occupa, parla: che === 'parlotta' || che === 'rinfaccia' }; if (V.f > 0.01) umore(T, V.umore ?? 'diffida', V.f * beve, gesto); if (V.sorriso > 0.01) umore(T, 'stima', V.sorriso * beve, gesto)
  if (!attivo && k < 0.05) return; const i = p.m.bicchiere >= 0 && !p.senzaVetro ? p.m.bicchiere : -1, su = k * sale(0.5, 1, V.t) * (1 - sale(2.6, 3.2, V.t))
  if (beveTu) Favori.porge(P, p, dt, a); else if (che === 'nega' || che === 'posto') { if (R?.posto >= 0) Favori.sulPosto(T, R.posto, k * sale(0.3, 0.8, V.t), V.t, che === 'posto') } else if (che === 'rinfaccia') { const m = R?.mano ?? -1; if (m >= 0) Favori.dito(T, m, k * sale(0.3, 0.8, V.t), a, V.t, !!c.siede); T[B.bocca] = Math.max(T[B.bocca], 0.36 * k * Math.abs(Math.sin(V.t * 9.3) * Math.sin(V.t * 3.4)) * sale(0.5, 0.8, V.t) * (1 - sale(2.6, 3, V.t))) } else if ((che === 'dilà' || che === 'tradisce') && R?.mano >= 0 && R.verso) { indica(T, R.mano, su, rivolto(p, R.verso.x, R.verso.z)); T[B.bocca] = Math.max(T[B.bocca], 0.4 * k * Math.abs(Math.sin(V.t * 9)) * (1 - sale(1.6, 2, V.t))) } else if ((che === 'brinda' || che === 'offre') && i >= 0) A.porta(T, i, su, 0.2, 1.42, 0.36, -0.2, 0.2, 0.95, -0.97, 0, 0.1, 0.75, 0.8, -0.9, -0.2); else if ((che === 'avvisa' || che === 'copre') && R?.mano >= 0) { if (R.verso) indica(T, R.mano, su, rivolto(p, R.verso.x, R.verso.z)); else A.porta(T, R.mano, su, 0.17, c.siede ? 0.95 : 1.27, 0.35, -0.05, 0.97, 0.2, -0.1, -0.15, 0.98, 0.1, 0.75, -0.9, -0.2) } else if (/^(sorride|offre|accetta|ripagato)$/.test(che)) T[B.tx] += 9 * Math.sin(Math.PI * lim((V.t - 0.4) / 0.7, 0, 1)) * k
  if (che === 'parlotta' && V.t > 1.2 && V.t < 3) T[B.bocca] = Math.max(T[B.bocca], 0.3 * k * Math.abs(Math.sin(V.t * 10) * Math.sin(V.t * 3.9)))
  if (R && che === 'alza' && V.t > 1.7) { V.rea = null; V.nota = P.t + 40; V.km = V.f = 0; Favori.alza(P, p); return } if (R && !V.detto && V.t > (che === 'parlotta' ? 1.3 : 0.8)) { V.detto = true; const m = { parlotta: V.certo < 0.55 ? 'forse' : 'eccolo', avvisa: 'avvisa', copre: 'copre', offre: 'offre', sorride: R.sentito ? 'saputo' : 'grazie', brinda: R.sentito ? 'saputo' : 'grazie', posto: 'posto', nega: 'nega', alza: 'alza', rinfaccia: 'rinfaccia' }[che]; if (m) sussurra(P, p, m, { fatto: R.fatto, peso: che === 'avvisa' || che === 'rinfaccia' ? 3 : 2 }) }
}
function reagisce(P, p, V, M, o, r) {
  const W = mondo(P), t = A.tratti(p), male = V.male > V.bene, sentito = !r || o.voce && (male ? o.male > M.memoria.rancore(chiE(p), P.t) : o.bene > M.memoria.affetto(chiE(p), P.t)), R = V.rea = { male, sentito, fatto: (sentito ? o.voce?.fatto : r?.fatto) ?? '', che: 'fissa', con: null, verso: null, mano: A.manoLibera(p) }; V.umore = male ? cheUmore(t, R.fatto, V.male) : 'stima'; V.t = 0; V.detto = false; V.certo = o.voce && sentito ? o.voce.certo : 1; V.dura = 3.4 + 3 * Math.max(V.male, V.bene); const X = p.corpo.X; V.ty = ((X[B.ty] || 0) + (X[B.sy] || 0)) / G; V.sy = (X[B.sy] || 0) / G
  if (male) { let b = null, D = 2.4; for (const q of p.gruppo.gente) if (q !== p && !q.rif.bambino && q.rif.stato === 'festa') { const l = Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z); if (l < D) { D = l; b = q } } R.con = b; const n = Math.floor(P.t / 30), v = { fissa: 0.5 + 0.5 * V.male, gira: 0.25 + 0.6 * t.prudenza, parlotta: b ? 0.35 + 0.6 * t.socievole : -1, ...Favori.mosse(P, p, { male: V.male, sentito, umore: V.umore, dist: Math.hypot(p.gruppo.eroe.x - p.corpo.x, p.gruppo.eroe.z - p.corpo.z) }) }; let m = -9; for (const q in v) { const z = v[q] + 0.7 * caso(p.seme + q.length * 3.3 + n) - (M.scene.some((s) => s.che === q) ? 0.6 : 0); if (z > m) { m = z; R.che = q } } }
  if (R.che === 'nega') R.posto = Favori.postoVuoto(p); if (!male) Object.assign(R, amico(P, p, V.bene, p.m.bicchiere >= 0 && !p.senzaVetro)); V.che = R.che; M.scene.push({ t: P.t, che: R.che }); W.reazioni = (W.reazioni ?? 0) + 1; vivo.manda('accoglienza', { p, rif: p.rif, che: R.che, male, fatto: R.fatto, sentito })
}
/** Una reazione decisa da altri (favori.js): ha accettato le scuse, ha indicato alla pattuglia. In paese ci pensa prossimita.js. */
function forza(P, p, R, dura) { const V = visto(p), X = p.corpo.X, M = A.mondoDi(P); Object.assign(V, { rea: { male: false, sentito: false, fatto: '', con: null, verso: null, mano: A.manoLibera(p), ...R }, che: R.che, umore: R.umore ?? 'diffida', t: 0, detto: true, dura, ric: 0, male: Math.max(M.memoria.rancore(chiE(p), P.t), V.male ?? 0) }); V.ty = ((X[B.ty] || 0) + (X[B.sy] || 0)) / G; V.sy = (X[B.sy] || 0) / G }
function risponde(P, p, che) { if (p.d.recita) return A.risponde?.(P, p, che); const o = sente(P, p); visto(p).male = Math.max(A.mondoDi(P).memoria.rancore(chiE(p), P.t), 0.9 * o.male); forza(P, p, { che, male: che === 'nonbasta' }, 4.2) }
function segnala(P, p, verso, che) { if (p.d.recita) return A.segnala?.(P, p, verso, che); forza(P, p, { che: che === 'copre' ? 'dilà' : 'tradisce', male: che !== 'copre', verso }, 4) }
const TU = { x: 0, z: 0 }
function eroe(P, p) { const g = p.gruppo, e = g.G?.matrixWorld?.elements; if (!e) { TU.x = p.rif.x + g.eroe.x - p.corpo.x; TU.z = p.rif.z + g.eroe.z - p.corpo.z; return TU } const v = g.eroe; TU.x = e[0] * v.x + e[4] * v.y + e[8] * v.z + e[12]; TU.z = e[2] * v.x + e[6] * v.y + e[10] * v.z + e[14]; return TU }
export { eroe }
