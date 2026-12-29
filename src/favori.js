// Amici e nemici in valle: quello che la gente fa davvero dopo averti giudicato. Il bicchiere te lo porge e lo bevi; la pattuglia va dove le dicono; chi ce l'ha con te
// si alza, ti nega il posto, ti rinfaccia il fatto; e tu puoi chiedere scusa o pagare da bere. Chi sa che cosa resta in dicerie.js e memoria-incontri.js.
// Lo usa dicerie-segni.js. Tutto quello che serve della partita (zaino, fiato, modelli) si chiede solo quando serve: nelle prove senza grafica non c'è.
import * as THREE from 'three'
import { B } from './movimenti.js'
import { chiE } from './memoria-incontri.js'
import { presaBicchiere } from './gesto-sorso.js'
import { gira, lim, sale } from './percezione.js'
import { vivo } from './vivo.js'
import { lasciaPanca, mani, uscita } from './lascia-panca.js'

export const FAVORI = { attesa: 14, prezzo: 7, scuse: 600, ascolta: 17, ripensa: 25 }
const BERE = 'bombardino', PRESA = presaBicchiere(BERE), M1 = new THREE.Matrix4(), V = new THREE.Vector3(), caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }
let A = null // da dicerie-segni.js e prossimita.js: { mondo, sente, sussurra, pattuglia, tratti, mondoDi, porta, ricorda, stato, gesto, preso, attesa }
export const lega = (api) => { A = { ...A, ...api } }
/** Gli inseguimenti in corso: carabinieri.js ci mette la sua Caccia (inseguimento.js). Da qui si leggono le pattuglie e le si manda dove dice la gente. */
export const CACCE = new Set()
const stato = (P) => { const W = A.mondo(P); return (W.F ??= { off: null, dentro: [], caschi: [], uc: 0, scuse: new Map(), pagato: new Map(), via: -99, visto: new Map(), sente: 0, pedone: null, q: null, qt: -1, u: -1 }) }

// ───────── Mani e posti
export { mani }
/** Il posto vuoto accanto a chi siede, dalla parte di una mano libera: 0 sinistra, 1 destra, -1 niente. */
export function postoVuoto(p) {
  if (!p.corpo.siede || !p.m.panca) return -1; const c = p.corpo, s = Math.sin(c.giro), k = Math.cos(c.giro), M = mani(p), u = p.m.panca.u
  for (const i of [p.seme & 1, 1 - (p.seme & 1)]) { if (!M[i]) continue; const l = (i ? -1 : 1) * 0.62, x = c.x + k * l, z = c.z - s * l; if (u !== undefined && Math.abs(u) > 0.35 && !dentroPanca(p, x, z)) continue; if (!p.gruppo.gente.some((q) => q !== p && q.rif.stato !== 'via' && Math.hypot(q.corpo.x - x, q.corpo.z - z) < 0.45)) return i } return -1
}
const dentroPanca = (p, x, z) => { const m = p.m.centro; return !m || Math.hypot(x - m.x, z - m.z) < Math.hypot(p.corpo.x - m.x, p.corpo.z - m.z) + 0.12 } // verso il centro del tavolo la panca continua
const conBambino = (p) => p.gruppo.gente.some((q) => q.rif.bambino && Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z) < 1.8)

// ───────── Che cosa fa chi ce l'ha con te, e chi ti stima
/** Le mosse possibili di chi ce l'ha con te, col loro peso. sentito: lo sa solo per sentito dire. */
export function mosse(P, p, { male, sentito, umore, dist }) {
  const F = stato(P), t = A.tratti(p), L = {}, seduto = !!p.corpo.siede; if (seduto && male > 0.42 && P.t - F.via > 45 && !conBambino(p) && !P.riparo?.nevica && uscita(P, p, P.riparo?.vicina?.(p) ?? undefined) && P.riparo.vicina(p)) L.alza = 0.1 + 0.6 * male + (umore === 'paura' ? 0.4 : 0)
  if (umore !== 'paura' && dist < 4 && postoVuoto(p) >= 0) L.nega = 0.75 + 0.3 * (1 - t.pazienza); if (umore !== 'paura' && !sentito && dist < 4.5) L.rinfaccia = 0.7 + 0.7 * (1 - t.prudenza) + 0.3 * male; return L
}
/** Il bicchiere si offre solo se può arrivarti in mano: una mano libera, un tavolo da cui prenderlo, e tu dalla parte giusta. */
export function puoOffrire(P, p) { const F = stato(P); if (F.off || !p.corpo.siede || !(p.m.tavolo > 0)) return -1; const c = p.corpo, e = p.gruppo.eroe, a = gira(Math.atan2(e.x - c.x, e.z - c.z) - c.giro), M = mani(p); if (Math.abs(a) > 2) return -1; const i = a >= 0 ? 0 : 1; return M[i] ? i : M[1 - i] && Math.abs(a) < 0.5 ? 1 - i : -1 }
export function offre(P, p, i) { const F = stato(P); F.off = { P, p, i, t: 0, fase: 'porge', h: null, k: 0, tenuto: 0, ti: 0, mondo: new THREE.Matrix4(), presa: false }; if (typeof document !== 'undefined') pronti(); return F.off }
export const offerta = (P) => A.mondo(P).F?.off ?? null
/** Si alza (lascia-panca.js) e se ne va dentro, dalla porta vera. Torna quando te ne sei andato. */
export function alza(P, p) {
  const porta = P.riparo?.vicina?.(p); if (!porta) return false; davvero(P.riparo); const F = stato(P); F.via = P.t; p.porta = porta; p.lasciate = false; if (!lasciaPanca(P, p)) return false; p.saluta = 0; p.tf = 0; p.passa = 0; if (p.cop) { p.cop.vuole = null; p.cop.fa = null; p.cop.volta = P.riparo.volta }
  p.rif.stato = 'entra'; F.dentro.push({ p, t: P.t, liv: false }); vivo.manda('sialza', { p, rif: p.rif }); return true
}
/** Chi passa la porta è subito «assente»: mentre sfumava, persone.js lo prendeva per uno che scappa e lo rimandava fuori. Lo stesso rimedio (e lo stesso segno) di rifugi-ore.js, nel ramo giornata. */
function davvero(R) { if (R.davvero || !R.sparisce) return; R.davvero = true; const era = R.sparisce; R.sparisce = function (p) { era.call(this, p); p.liv = p.prima = 4; p.mix = 1 } }
/** La mano sul posto accanto, «siediti»: due colpetti. */
export function sulPosto(T, i, k, t) { const su = 0.05 * Math.abs(Math.sin(lim(t - 0.6, 0, 1.4) / 1.4 * 2 * Math.PI)); A.porta(T, i, k, 0.46, 0.56 + su, 0.06, 0.6, -0.15, 0.75, 0, -1, 0, 0.05, 0.9, 0.1, -0.5); T[B.sz] += (i ? 1 : -1) * 3 * k; T[B.tx] += 6 * Math.sin(lim((t - 0.5) / 0.7, 0, 1) * Math.PI) * k }
/** Ti nega il posto con tutto il corpo: ci si sposta sopra col sedere, prende il casco da sotto il tavolo e ce lo pianta, tende il braccio aperto verso di te e la testa dice no. i: da che parte è il posto. a: dove sei. */
export function nega(P, p, i, k, t, a, dt) {
  const c = p.corpo, T = c.T, s = i ? -1 : 1, F = stato(P), M = mani(p), y0 = (p.m.quota ?? 0.472) / c.k; let q = F.caschi.find((q) => q.p === p); if (!q && k > 0.3 && t < 1 && P.cose.vasche) F.caschi.push(q = { p, i, h: null, fase: 0, M: new THREE.Matrix4(), t: P.t }); if (q && q.fase < 2) prendeCasco(P, q)
  const va = sale(0.25, 0.8, t), gia = q?.fase === 2 && q.t < P.t - 6 /* il casco è lì da prima */, w = gia ? 1 : sale(1.25, 1.6, t); T[B.bx] += s * 0.17 * va * k; T[B.sz] += (i ? 1 : -1) * 7 * k * va
  const j = a >= 0 ? 0 : 1, m = M[j] ? j : M[1 - j] ? 1 - j : -1, stessa = m === i, tende = sale(stessa ? 1.75 : 1.2, stessa ? 2.15 : 1.6, t) // la mano dalla tua parte; se è quella del casco, prima lo posa
  { const giu = sale(0.35, 0.8, t) * (1 - w), su = sale(0.85, 1.25, t), x = lerp(0.42, 0.6, su), y = lerp(0.6, y0 + 0.42 - 0.08 * w, su), z = lerp(0.25, 0.02, su), n = gia ? sale(0.3, 0.7, t) : Math.max(giu, w, su), fermo = k * Math.min(1, n + sale(0.3, 0.7, t)) * (stessa ? 1 - tende : 1); A.porta(T, i, fermo, x, y, z, 0.25, -0.1, 0.95, 0, -1, 0, 0.3, 0.9, 0.2, -0.6); T[i ? B.mR : B.mL] = lerp(T[i ? B.mR : B.mL], 1, fermo) }
  if (q && q.fase === 1 && t > 1.6) { q.fase = 2; q.t = P.t; const g = c.giro, x = c.x + Math.cos(g) * s * 0.6 * c.k + Math.sin(g) * 0.05, z = c.z - Math.sin(g) * s * 0.6 * c.k + Math.cos(g) * 0.05; q.fine = new THREE.Matrix4().makeRotationY(g + s * 0.35).setPosition(x, c.y + (p.m.quota ?? 0.472) + 0.15, z) }
  if (m >= 0) { const l = m ? -1 : 1, b = lim(a * l, -0.5, 1.75), sx = Math.sin(b), cz = Math.cos(b), o = tende * k; A.porta(T, m, o, 0.17 + 0.5 * sx, 1.0 + 0.03 * Math.sin(t * 7.2) * sale(1.6, 2, t), Math.max(0.12, 0.52 * cz + 0.02), 0.3 * sx, 0.93, 0.3 * cz, sx, -0.25, cz, 0.03, 0.5, -0.85, -0.2); T[m ? B.mR : B.mL] = lerp(T[m ? B.mR : B.mL], 1, o) }
  const v = sale(0.9, 1.5, t) * k; T[B.sy] += lim(a, -1, 1) * 30 * v; T[B.sx] += 15 * v; T[B.ty] += 19 * Math.sin((t - 1.3) * 7.4) * sale(1.3, 1.6, t) * (1 - sale(3.4, 3.9, t)) * k; T[B.tx] += 5 * v; T[B.broncio] = Math.max(T[B.broncio], 0.8 * v)
}
const TIPI = ['casco0', 'casco1', 'casco2'], lerp = (a, b, k) => a + (b - a) * k
/** Il modello del casco: se il rifugio ne ha già uno è subito pronto, se no si costruisce a passi mentre la persona si sposta. */
function prendeCasco(P, q) { if (q.h) return; const S = P.cose, tipo = q.tipo ??= TIPI.find((n) => S.vasche.has(n)) ?? TIPI[Math.floor(q.p.seme) % 3]; if (!S.vasche.has(tipo)) { q.passi ??= S.vascaPiano?.(tipo); if (q.passi && !q.passi.next().done) return } q.h = S.prendi(tipo); q.fase = 1 }
/** Il casco segue la mano finché non è sulla panca; poi resta lì finché chi l'ha messo sta seduto e tu sei in giro. */
function disegnaCaschi(P, F) {
  for (let n = F.caschi.length - 1; n >= 0; n--) {
    const q = F.caschi[n], p = q.p, c = p.corpo, e = p.gruppo.eroe, V0 = q.fase === 2 && q.fine.elements; if (!p.gruppo.pronto || p.rif.stato !== 'festa' || !c.siede || Math.hypot(e.x - c.x, e.z - c.z) > 16 || P.t - q.t > 6 && q.fase < 2 || V0 && p.gruppo.gente.some((o) => o !== p && o.rif.stato !== 'via' && Math.hypot(o.corpo.x - V0[12], o.corpo.z - V0[14]) < 0.42)) { if (q.h) P.cose.lascia(q.h); F.caschi.splice(n, 1); continue }
    if (!q.h || c.posa.x === undefined || q.fase === 1 && !(P.t - q.t > 0.95)) continue
    if (q.fase === 1) { c.posa.punto(V, q.i ? 'R_Hand' : 'L_Hand'); q.M.makeRotationY(c.giro + (q.i ? -0.35 : 0.35)).setPosition(V.x + Math.sin(c.giro) * 0.07, V.y - 0.17, V.z + Math.cos(c.giro) * 0.07) } else { const k = 1 - Math.exp(-(P.t - F.uc) * 14); for (let j = 12; j < 15; j++) q.M.elements[j] += (q.fine.elements[j] - q.M.elements[j]) * k }
    M1.multiplyMatrices(p.gruppo.G.matrixWorld, q.M); P.cose.metti(q.h, M1, 1); q.dove = q.M.elements
  } F.uc = P.t
}
/** Il dito verso di te, che batte sulle parole. */
export function dito(T, i, k, a, t, siede) { const s = i ? -1 : 1, x = lim(s * Math.sin(a), -0.5, 1), z = Math.max(0.35, Math.cos(a)), y = siede ? 0.98 : 1.27, q = 0.035 * Math.sin(t * 8.5) * sale(0.4, 0.7, t); A.porta(T, i, k, 0.14 + 0.28 * x, y + q, 0.16 + 0.27 * z, x, 0.12, z, 0.15, -0.95, 0.1, 0.3, 0.75, -0.9, -0.2); T[B.sx] += 9 * k; T[B.tx] += 2.5 * Math.sin(t * 8.5) * k }

// ───────── Il bicchiere
/** Chi offre: lo prende dal tavolo, te lo porge, aspetta, se lo riprende. Si chiama nella posa, a ogni fotogramma. Torna vero finché ha il bicchiere in ballo. */
export function porge(P, p, dt, a) {
  const O = stato(P).off; if (O?.p !== p) return false; const c = p.corpo, T = c.T, s = O.i ? -1 : 1; O.t += dt; a = lim(a * s, -0.7, 1.9); const pronto = sale(0.55, 1.15, O.t), vuole = O.fase === 'beve' ? 0.35 : O.fase === 'posa' ? 0 : 1; O.k += (vuole * pronto - O.k) * (1 - Math.exp(-dt * 6)); const k = O.k, w = sale(0, 0.45, O.t) * (O.fase === 'posa' ? 1 - sale(0.5, 0.9, O.tp += dt) : 1)
  // dal tavolo alla tua mano, col palmo di taglio e il bicchiere dritto
  const x = 0.2 + (0.5 * Math.sin(a) + 0.03 - 0.2) * k, y = 0.88 + 0.16 * k, z = 0.33 + (0.5 * Math.cos(a) - 0.33) * k, g = a * k; A.porta(T, O.i, w, x, y, z, Math.sin(g), 0, Math.cos(g), -Math.cos(g), 0, Math.sin(g), O.presa ? 0.2 : 0.78, 0.8, -0.9, -0.2); T[B.sy] += s * 10 * Math.sin(a) * k; T[B.sx] += 4 * k
  if (O.fase === 'porge' && O.t > FAVORI.attesa) { O.fase = 'posa'; O.tp = 0; A.sussurra(P, p, 'rifiutato'); vivo.manda('rifiutato', { p, rif: p.rif }) } if (O.fase === 'torna' && (O.tr = (O.tr ?? 0) + dt) > 0.5) { O.fase = 'posa'; O.tp = 0 }
  if (O.fase === 'posa' && O.tp > 0.95 || p.rif.stato !== 'festa') chiude(P); return true
}
function chiude(P) { const F = stato(P), O = F.off; if (!O) return; if (O.h) P.cose.lascia(O.h); if (BEVI.O === O && O.fase !== 'beve') BEVI.via(); F.off = null }
/** Il bicchiere disegnato nella mano di chi lo porge: dopo la posa del fotogramma prima. */
function disegna(P, O) {
  const p = O.p; if (!p.gruppo.pronto || p.rif.stato !== 'festa') return chiude(P); const su = O.t > 0.42 && !O.presa && O.fase !== 'beve' && !(O.fase === 'posa' && O.tp > 0.6); if (!su) { if (O.h?.visto) P.cose.nascondi(O.h); return }
  if (!P.presa || p.corpo.posa.x === undefined) return; O.h ??= P.cose.prendi(BERE); if (!O.h) return; P.presa(p, O.i ? 'R' : 'L', M1, PRESA.fuori, PRESA.lungo); O.mondo.multiplyMatrices(p.gruppo.G.matrixWorld, M1); P.cose.metti(O.h, O.mondo, O.bevuto ? 0.03 : 1); O.visto = true
}

// ───────── Chi gioca lo prende e lo beve
let pezzi = null
/** Zaino, fiato, modello e viso: arrivano quando qualcuno offre, così al momento di prenderlo sono già lì. */
function pronti() { return (pezzi ??= Promise.all([import('./sopravvivi.js'), import('./cibi.js'), import('./viso-mio.js')]).then(([S, C, W]) => { pezzi.ora = { dentro: () => A.vita?.() ?? S.dentro(), // vita: la sala di posa ne porta una sua
      ...C, VisoMio: W.VisoMio, bicchiere: C.modello(BERE) }; return pezzi.ora }).catch(() => (pezzi = null))) }
const ORLO = [0.1235, 0.0345], X = new THREE.Vector3(1, 0, 0), UNO = new THREE.Vector3(1, 1, 1), LAB = new THREE.Vector3(0, 1.6, -0.12), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), EU = new THREE.Euler(), S1 = new THREE.Vector3(), N1 = new THREE.Matrix4(), OUT = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, DURA = 5.6, PRENDE = 0.6, RENDE = 4.7
/** La bevuta (o l'inchino di chi si scusa) passa sopra la posa dello zaino, solo finché dura: poi lo zaino torna com'era.
 *  D: chi va a piedi (a-piedi.js). Finché dura la posa è quella «semplice», come quando si mangia: con l'altra le braccia non le comanda nessuno da qui. */
const GIU = { sopraS: [-0.16, -0.98, 0.04], sottoS: [-0.04, -0.96, 0.26], sopraD: [0.16, -0.98, 0.04], sottoD: [0.04, -0.96, 0.26] }
/* gira: il manico guarda alla tua destra, non davanti: la mano resta di fianco al bicchiere e non sale sulla maschera quando lo inclini */
const BEVI = {
  gira: 0, O: null, z: null, t: 0, che: null, h: { p: new THREE.Vector3(), q: new THREE.Quaternion(), k: 0, polo: new THREE.Vector3(0.35, -1, 0.1), presa: BERE },
  parte(z, che, O = null, D = null) { if (this.z) return false; const io = this; if (D) { const era = D.semplice; D.semplice = () => true; this.rimetti = () => { D.semplice = era } } const N = Object.getPrototypeOf(z); Object.assign(this, { z, che, O, t: 0, preso: false }); z.apri = () => null; z.posa = function (p, avanti) { return io.vesti(N.posa.call(this, p, avanti), this) }; z.segui = function (tu) { N.segui.call(this, tu); io.segui(tu) }; return true },
  via() { const z = this.z; if (!z) return; this.rimetti?.(); this.rimetti = null; this.modello?.removeFromParent(); delete z.posa; delete z.segui; delete z.apri; if (this.che === 'beve') z.viso?.finisce(); z.peso = 0; this.z = this.O = this.che = null },
  k() { return sale(0, 0.4, this.t) * (1 - sale(this.che === 'beve' ? DURA - 0.4 : 1.5, this.che === 'beve' ? DURA : 2, this.t)) },
  vesti(p, z) {
    const k = this.k(), t = this.t, m = (a, b) => a.map((v, j) => v + (b[j] - v) * k), via = (n, d) => { p.braccia[n] = m(p.braccia[n], d) }; p.braccia = { ...p.braccia, ...GIU }; z.peso = 1; /* si parte e si torna con le braccia lungo i fianchi, non in posa da sci */ p.uovo = (p.uovo ?? 0) * (1 - k)
    if (this.che === 'scusa') { const g = Math.sin(Math.PI * lim((t - 0.25) / 1.2, 0, 1)); p.testaS = (p.testaS ?? 0) - 24 * g; p.bustoAvanti = (p.bustoAvanti ?? 0) + 13 * g; via('sopraD', [0.34, -0.92, 0.16]); via('sottoD', [-0.76, 0.52, 0.36]); p.mani = [p.mani?.[0], 'tesa']; return p } // la mano sul petto, la testa giù
    if (this.che === 'paga') { via('sopraD', [0.2, -0.6, 0.78]); via('sottoD', [-0.05, -0.05, 1]); return p }
    const su = this.su(); via('sopraD', [0.3, -0.6, 0.74]); via('sottoD', [-0.45, 0.45, 0.77]); p.testaS = (p.testaS ?? 0) + (18 + 10 * sale(2, 3.6, this.t)) * su; p.sparisce = [p.sparisce?.[0] ?? 0, Math.max(p.sparisce?.[1] ?? 0, k)]; p.ciondola = [0, k]; p.mani = [p.mani?.[0], t > 0.2 ? BERE : 'tesa']
    const prima = p.tiene; p.tiene = (tu, ...a) => [prima?.(tu, ...a)?.[0] ?? { k: 0 }, this.tiene(tu, su, k)]; return p
  },
  su() { return sale(1.35, 1.8, this.t) * (1 - sale(3.9, 4.3, this.t)) },
  /** La mano destra: prima va al bicchiere che le porgono, poi al petto, alle labbra, e lo ridà. */
  tiene(tu, su, k) {
    const D = tu.dita, C = pezzi.ora, H = this.h; if (!D.pronte || !this.z.viso?.labbra(LAB)) return { k: 0 }; const G = C.bicchiere, versa = Math.max(0.12, Math.min(1.3, C.versaDi(G, ORLO) + 0.06)) * su; Q2.setFromEuler(EU.set(versa, this.gira, 0, 'XYZ')); P2.set(0, ORLO[0] - 0.004, ORLO[1]).applyAxisAngle(X, versa); const alza = Math.sin(Math.PI * lim((this.t - 0.75) / 0.6, 0, 1)) // un cenno di brindisi
    P1.copy(LAB).sub(P2); P1.x += 0.15 * (1 - su); P1.y -= (0.3 - 0.22 * alza) * (1 - su); P1.z -= (0.22 + 0.1 * alza) * (1 - su)
    const suo = Math.max(1 - sale(PRENDE, PRENDE + 0.45, this.t), sale(RENDE - 0.5, RENDE, this.t) * (1 - sale(RENDE + 0.1, DURA, this.t))); if (suo > 0 && this.O?.visto) { N1.copy(tu.gruppo.matrixWorld).invert().multiply(this.O.mondo); N1.decompose(V, Q1, S1); V.addScaledVector(S1.set(0, 1, 0).applyQuaternion(Q1), -0.05); P1.lerp(V, suo); Q2.slerp(Q1.setFromEuler(EU.set(0, this.gira, 0, 'XYZ')), suo) }
    N1.compose(P1, Q2, UNO); D.per(1, BERE, N1, OUT); H.p.copy(OUT.p); H.q.copy(OUT.q); H.k = k; return H
  },
  segui(tu) { const G = pezzi?.ora?.bicchiere; if (this.che !== 'beve' || !G) return; const mio = this.preso && this.t < RENDE; if (!mio) return G.removeFromParent(); if (G.parent !== tu.gruppo) tu.gruppo.add(G); tu.dita.dove(1, BERE, N1); N1.decompose(G.position, G.quaternion, G.scale); this.modello = G },
  passo(P, dt) {
    if (!this.z) return; const O = this.O, C = pezzi?.ora, t = (this.t += dt); if (this.che !== 'beve') { if (t > 2) this.via(); return } const viso = this.z.viso
    if (!this.preso && t >= PRENDE) { this.preso = O.presa = true; C.riempi(C.bicchiere, 1); O.fase = 'beve' } viso?.fai(t < 0.7 ? null : t < 1.3 ? 'sorride' : t < 1.75 ? 'apre' : t < 3.9 ? 'beve' : 'sorride'); if (t > 1.7 && t < 4) C.riempi(C.bicchiere, 1 - 0.6 * sale(1.7, 3.9, t) /* ne resta un po': a svuotarlo la mano finiva davanti agli occhi */)
    if (t > RENDE - 0.6 && O.fase === 'beve') { O.fase = 'rende'; O.bevuto = true } if (t >= RENDE && O.presa) { O.presa = false; O.fase = 'torna'; const v = C.dentro(); v?.fiato.consuma(BERE); vivo.manda('consuma', { id: BERE, prezzo: 0 }); vivo.manda('bevuto', { p: O.p, rif: O.p.rif, t: O.P.t }) } if (t > DURA) this.via()
  },
}
export const bevuta = () => BEVI
/** Ti giri verso chi hai davanti e, se sei lontano, ci vai: poi si comincia. */
function davanti(P, p, l, poi) { const D = P.mondo?.pedone, d = D?.d; if (!d) return poi(); const dx = p.rif.x - d.x, dz = p.rif.z - d.z, q = Math.hypot(dx, dz) || 1, k = q > l + 0.15 ? q - l : 0; D.porta = { x: d.x + dx / q * k, z: d.z + dz / q * k, rotta: Math.atan2(dx, -dz), t: 0, fine: poi } }
async function prende(P) { const O = stato(P).off; if (!O || O.fase !== 'porge' || O.chiesto) return; O.chiesto = true; O.t = Math.min(O.t, 4); const C = await pronti(), z = C?.dentro()?.zaino; if (!z || z.ora) { O.chiesto = false; return } davanti(P, O.p, 1.02, () => { O.chiesto = false; if (stato(P).off !== O || O.fase !== 'porge') return; O.t = Math.min(O.t, 4); const tu = z.tu; if (tu?.viso?.altrove) return; if (tu) (tu.viso ??= new C.VisoMio(tu)).comincia(); BEVI.parte(z, 'beve', O, P.mondo?.pedone) }) }
const gestoTuo = (P, che) => pronti()?.then((C) => { const z = C?.dentro()?.zaino; if (z && !z.ora) BEVI.parte(z, che, null, P.mondo?.pedone) })

// ───────── Chiedere scusa, riparare
const rancore = (P, p) => { const o = A.sente(P, p, {}); return { mio: A.mondoDi(P).memoria.rancore(chiE(p), P.t), voce: 0.9 * (o.male ?? 0) } }
/** Chiedi scusa a chi hai davanti. Le prime scuse valgono; ripetute a raffica no. Torna quanto rancore gli resta. */
export function scusa(P, p) {
  const F = stato(P), chi = chiE(p), era = F.scuse.get(chi) ?? -1e9; if (P.t - era < FAVORI.scuse) return null; F.scuse.set(chi, P.t); if (typeof document !== 'undefined') gestoTuo(P, 'scusa'); A.ricorda(P, p, 'scuse'); const r = rancore(P, p), resta = Math.max(r.mio, r.voce); risponde(P, p, resta < 0.36 ? 'accetta' : 'nonbasta'); vivo.manda('scuse', { p, rif: p.rif, resta }); return resta
}
/** Gli paghi da bere. Costa, e si può fare una volta al giorno o quasi. */
export function ripara(P, p, paga = null) { const F = stato(P), chi = chiE(p); if (P.t - (F.pagato.get(chi) ?? -1e9) < 3600 || paga && !paga(FAVORI.prezzo)) return null; F.pagato.set(chi, P.t); if (typeof document !== 'undefined') gestoTuo(P, 'paga'); A.ricorda(P, p, 'bere'); const r = rancore(P, p), resta = Math.max(r.mio, r.voce); risponde(P, p, 'ripagato'); vivo.manda('riparato', { p, rif: p.rif, resta }); return resta }
function risponde(P, p, che) { A.risponde(P, p, che); stato(P).dopo = { p, che, t: P.t + 1.2 } }
const paga = (n) => { const v = pezzi?.ora?.dentro(), io = v?.io; if (!io || !((io.monete ?? 0) >= n)) { v?.A?.avviso?.(`Servono ${n} monete`, 'occhio', 1600); return false } if (v.A?.moneta) v.A.moneta(-n); else io.monete -= n; return true }
/** Che cosa c'è da fare con chi hai davanti, a piedi: prendere il bicchiere, scusarsi, pagare da bere. (pedone.offri, a-piedi.js) */
export function proposta(P, x, z) {
  const F = stato(P); if (F.qt >= 0 && P.t - F.qt < 0.15 && P.t >= F.qt) return F.q; F.qt = P.t; F.q = null; const O = F.off; if (BEVI.z) return null
  if (O?.fase === 'porge' && O.t > 0.8 && !O.chiesto && Math.hypot(O.p.rif.x - x, O.p.rif.z - z) < 2.4) return (F.q = { x: O.p.rif.x, z: O.p.rif.z, r: 2.4, prima: 1.5, nome: 'Prendi il bicchiere', figura: 'mano', fai: () => prende(P) })
  let m = null, D = 9; const r0 = P.mondo?.pedone?.d?.rotta; for (const g of P.gruppi) if (g.pronto) for (const p of g.gente) { const dx = p.rif.x - x, dz = p.rif.z - z, lontano = Math.hypot(dx, dz), l = lontano + (r0 === undefined ? 0 : 0.7 * (1 - Math.cos(Math.atan2(dx, -dz) - r0))) /* fra due arrabbiati conta quello che guardi */; if (lontano >= 2.2 || l >= D || p.rif.bambino || p.rif.stato !== 'festa' || p.allarme) continue; const r = rancore(P, p); if (Math.max(r.mio, r.voce) < 0.13) continue; D = l; m = p } if (!m) return null; const chi = chiE(m), o = { x: m.rif.x, z: m.rif.z, r: 2.2, prima: 0.2 }
  if (P.t - (F.scuse.get(chi) ?? -1e9) >= FAVORI.scuse) return (F.q = { ...o, nome: 'Chiedi scusa', figura: 'fumetto', fai: () => davanti(P, m, 1.25, () => scusa(P, m)) })
  if (P.t - (F.scuse.get(chi) ?? 0) > 3 && m.gruppo.nome !== 'paese' && P.t - (F.pagato.get(chi) ?? -1e9) >= 3600) { if (typeof document !== 'undefined') pronti(); return (F.q = { ...o, nome: `Offri da bere · ${FAVORI.prezzo} monete`, figura: 'moneta', fai: () => davanti(P, m, 1.25, () => ripara(P, m, paga)) }) } return null
}

// ───────── La pattuglia chiede in giro
export function unita() { const L = []; for (const c of CACCE) for (const u of c.unita ?? []) if (!u.via && !u.finito) L.push(u); return L }
/** Manda la caccia a cercare lì. sbaglia: è una bugia, e ci perdono tempo. */
export function manda(c, x, z, sbaglia) { c.ultimo = { x, z, r: 0, v: 0 }; c.raggio = 30; c.perso = sbaglia ? (c.perso ?? 0) + 6 : Math.min(c.perso ?? 0, 2); for (const u of c.unita ?? []) { u.meta = [x, z]; u.metaT = (u.t ?? 0) + 14 } }
/** Una pattuglia che ti ha perso passa accanto a chi ti ha appena visto, e chiede. L: gli attori di dicerie-segni.js; tu: dove sei. */
export function chiedono(P, L, tu) {
  const F = stato(P); for (const c of CACCE) if (c.stelle > 0 && c.ultimo) {
    for (const a of L) if (a.p?.gruppo && a.presente && Math.hypot(a.x - tu.x, a.z - tu.z) < 18) F.visto.set(a.p, P.t)
    if (c.visto || c.stato !== 'cerca' || P.t < F.sente) continue; let S = null
    for (const u of c.unita ?? []) { if (u.via || u.terra || u.finito) continue; for (const a of L) { if (!a.p?.gruppo || !a.libero || !(P.t - (F.visto.get(a.p) ?? -1e9) < 90)) continue; const l = Math.hypot(a.x - u.x, a.z - u.z); if (l > FAVORI.ascolta) continue; const r = rancore(P, a.p), male = Math.max(r.mio, r.voce), bene = Math.max(A.mondoDi(P).memoria.affetto(a.chi, P.t), 0.9 * (A.sente(P, a.p, {}).bene ?? 0)), v = Math.abs(bene - male); if (Math.max(male, bene) > 0.2 && v > (S?.v ?? 0.1)) S = { v, a, u, bene: bene > male } } }
    if (!S) continue; F.sente = P.t + 20; const { a } = S, dx = a.x - tu.x, dz = a.z - tu.z, l = Math.hypot(dx, dz), ux = l > 0.5 ? dx / l : Math.sin(a.verso), uz = l > 0.5 ? dz / l : Math.cos(a.verso), x = S.bene ? a.x + ux * 85 : tu.x, z = S.bene ? a.z + uz * 85 : tu.z
    manda(c, x, z, S.bene); A.segnala(P, a.p, { x, z }, S.bene ? 'copre' : 'tradisce'); A.sussurra(P, a.p, S.bene ? 'dilà' : 'tradisce', { peso: 3, forza: true }); vivo.manda(S.bene ? 'copre' : 'tradisce', { p: a.p, rif: a.p.rif, x: a.x, z: a.z, verso: { x, z } })
  } if (F.visto.size > 200) F.visto.clear()
}

// ───────── Una volta per fotogramma
export function passo(P) {
  const W = A.mondo(P), D = P.mondo?.pedone; if (D?.offri && W.pedone !== D) { W.pedone = D; D.offri((x, z) => proposta(P, x, z)) } const F = W.F; if (!F || F.u === P.t) return; const dt = lim(P.t - F.u, 0, 0.1); F.u = P.t; if (BEVI.z) BEVI.passo(P, dt); if (F.off) disegna(P, F.off); if (F.caschi.length) disegnaCaschi(P, F); if (F.dopo && P.t > F.dopo.t) { const Q = F.dopo; F.dopo = null; A.sussurra(P, Q.p, Q.che, { peso: 3, forza: true, secondi: 2.6 }) }
  for (let i = F.dentro.length - 1; i >= 0; i--) { const Q = F.dentro[i], p = Q.p, s = p.rif.stato; if (!p.gruppo.pronto || s !== 'via' && s !== 'entra') { F.dentro.splice(i, 1); continue } if (s !== 'via') continue
    if (!Q.liv) { Q.liv = true; Q.t = P.t; p.dentro = true; p.dentroPaura = false; if (p.cop) { p.cop.vuole = null; p.cop.fra = 1e9; p.cop.volta = P.riparo.volta } } // è entrato davvero: non rispunta mentre sfuma
    const e = p.gruppo.eroe, q = p.porta; if (P.t - Q.t > FAVORI.ripensa && Math.hypot(e.x - q[0], e.z - q[1]) > 14 && !P.riparo.nevica && p.cop) { p.cop.volta = P.riparo.volta; p.cop.vuole = 'esce'; p.cop.fra = 0; F.dentro.splice(i, 1) } }
}
