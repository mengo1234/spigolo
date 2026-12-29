// Il mondo finto delle prove del furto: un piano, un'auto, la gente e la fisica vere. Senza file da leggere: va in Node (mondo-auto.mjs) e nel browser (strada-studio.html)
import * as THREE from 'three'
import { cose } from '../src/abitacolo.js'
import { SEGGIOLINO, aBordo } from '../src/occupanti-auto.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { Mezzi } from '../src/guidare.js'
import { misure } from '../src/furto-auto.js'
import { vivo } from '../src/vivo.js'
export function finto(modelli) {
/** Un mondo piano con un'auto in strada. */
function mondo({ k = 0, dove = new THREE.Matrix4().makeRotationY(0.4).setPosition(20, 0, 30), macchine = {}, seme, chi = [0, -1], asfalto = true, muro = null, mossa = true, altezza = () => 0 }) {
  const scena3 = new THREE.Scene(), m4 = dove, [X, Z] = [dove.elements[12], dove.elements[14]], s = 0.6, mod = modelli[k], posa = { k, c: new THREE.Color('#446'), neve: 0, s, m: m4, x: X, z: Z, moto: [0, 0, 1, 0], modello: mod, chi }, c = { posa, x: X, z: Z, fx: dove.elements[8], fz: dove.elements[10], v: 0, s: 0, seme, mezza: mod.lungo / 2 }
  const T = { auto: [c], spaventi: 0, spavento() { this.spaventi++ } }, K = { ...macchine, modelli, posti: [], celle: new Map(), da: [0, 0] }, P = { gruppi: [], buttati: [], vicine: () => [], butta(r) { this.buttati.push(r); r.stato = 'giu' }, gruppo(q) { const g = { ...q, pronto: true, eroe: new THREE.Vector3(), gente: q.gente.map((d) => { const v = vesti(d.tipo, d.seme), b = new Corpo(new Posa(v.forma, v.scala), d.seme); Object.assign(b, { x: d.x, z: d.z, y: 0, giro: 0, suolo: q.suolo ?? (() => 0) }); return { d, corpo: b, seme: d.seme, m: { bicchiere: -1 }, t: 0, rif: { stato: 'festa' }, gruppo: null } }), spegni() { this.pronto = false } }; for (const p of g.gente) p.gruppo = g; this.gruppi.push(g); return g } }
  const M = { scena: scena3, persone: P, paese: { macchine: K, traffico: T, asfalto: { has: () => asfalto }, muro: muro ?? (() => null), urto: () => null }, piste: { vicina: (x, z, p = {}) => Object.assign(p, { margine: 5, i: -1 }) }, parcheggio: [], altezza, urto: () => null, urti: null, case: [], paesaggio: { onde: [], centro: [1e4, 1e4], livello: -50, riva: () => 1e3 } /* il lago, lontanissimo */, pedone: { attivo: true, spoglia() {}, esce: () => true, F: null, scena: null } }
  const d = { x: 0, z: 0, y: 0, rotta: 0, v: 0, max: 0, dove: {}, piedi: { via() { d.piedi = null } }, metti(x, z, r) { Object.assign(d, { x, z, rotta: r, v: 0 }) } }, giro = { d, mezzo: null, staccati(n, via) { via?.(); return true } }, S = { d, giro, gente: { lista: [] }, R: { extra: { gare: { tregua: 0 }, giochi: { percorsi: { tregua: 0 } }, azione: { occupato: false } } } }, G = new Mezzi(M); void mossa
  G.segnato = true; const A = { avvisi: [], avviso(t) { this.avvisi.push(t) }, suono: null }; const W = { M, G, S, A, d, c, T, P, K, giro, auto: G.autisti.auto, reati: [], passo(dt) { if (giro.mezzo) { G.letto = true; G.guidaPasso(dt) } G.mondo(dt, S, A); for (const g of P.gruppi) for (const p of g.gente) { p.t += dt; p.d.recita?.(p, dt); g.eroe.set(d.x, d.y, d.z).applyMatrix4(new THREE.Matrix4().copy(g.G.matrixWorld).invert()); p.corpo.quadro(dt, -1) } } }
  W.via = vivo.su('reato', (e) => W.reati.push(e)); return W
}
/** Si va accanto alla portiera e si preme; poi la camminata finisce subito. */
function ruba(W, dt, lato = 1) {
  const m = W.c.posa.m, M = misure(W.c.posa.modello, W.c.posa.modello.dentro), p = new THREE.Vector3(lato * (M.X + 0.9), 0, M.z0).applyMatrix4(m); W.d.x = p.x; W.d.z = p.z; for (let i = 0; (i < 10 / dt || (W.auto.cand?.lavoro && i < 40000)) && !W.G.puo; i++) { // l'auto si monta a tempo vero: col PC carico servono più passi
    W.passo(dt); if (i > 200 && !W.auto.cand) break }
  if (!W.G.puo?.auto) return false; W.G.usa(); const P = W.M.pedone.porta; if (!P) return false; W.d.x = P.x; W.d.z = P.z; W.d.rotta = P.rotta; P.fine(); W.M.pedone.porta = null; return W.G.fase === 'furto'
}
const semeDi = (come, k, s = 0.6) => { const c = cose(s * 977 + k, modelli[k].dentro, { ferma: false, accanto: false }); if (c & SEGGIOLINO) return null; for (let n = 5000; n < 9000; n++) { const B = aBordo({ seme: n, chi: [0, -1], cose: c, s, dietro: true, ladro: false }); if (B.guida.come === come) return n } return null }
return { mondo, ruba, semeDi }
}
