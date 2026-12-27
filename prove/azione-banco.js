// Il banco dell'azione, dentro la pagina: ferma il gioco vero e lo manda avanti a passo fisso, uguale su ogni computer.
// Lo usano prove/armi.mjs (controlli) e prove/armi-foto.mjs (foto).
import { incontri } from '/src/avventura.js'
import { vivo } from '/src/vivo.js'
import { SERVIZIO } from '/src/figure-azione.js'
export { vivo, SERVIZIO }
export const attendi = (ms) => new Promise((f) => setTimeout(f, ms))
export async function banco({ disegna = false } = {}) {
  const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; await new Promise((f) => raf(f))
  const S = __s.S, scena = __s.scena, d = S.d, X = S.R.extra, G = X.giochi, z = X.azione, dt = 1 / 60, P = G.percorsi, muto = { c: null, nota() {}, botta() {}, bene() {}, correggi() {} }, dis = scena.disegna.bind(scena); S.fase = 'prova'; S.demo = false; S.passi = null; d.cade = true; scena.bloccaQualita = true; if (!disegna) scena.disegna = () => { scena.guardia?.passo(2) }
  const detti = [], A = { n: 0, moneta: (n) => { z.io.monete = (z.io.monete ?? 0) + n; A.n += n }, avviso: (t) => detti.push(t), voce: { di() {} }, suono: muto, riquadro: document.getElementById('garaBox'), record: {}, salva() {}, stelle() {}, mano: (i) => scena.tu.punti.manine && scena.tu.gruppo.localToWorld(scena.tu.punti.manine[i].clone()), sposta: (x, y, r) => { S.giro.vai(x, y, r); scena.salta = true } }
  const BR = { sopraS: [-0.2, -0.8, 0.5], sopraD: [0.2, -0.8, 0.5], sottoS: [0, -0.2, 0.95], sottoD: [0, -0.2, 0.95] }; let ora = 1000
  const corpo = (gambe = 0, piega = 48, altro = {}) => { const s = Math.sign(gambe); return { t: (ora += 1000 / 60), piegaS: piega, piegaD: piega, gambe, busto: -s * 4, angolazione: gambe + s * 4, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - s * 0.22, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.4, v: 1, larga: 0.1 }, manoD: { alta: 0.4, v: 1, larga: 0.1 }, spostato: 0, visto: 1, polsiSu: false, braccia: BR, ...altro } }
  const posaDi = (m) => ({ piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: m.giroSpalle, avanti: 0, base: 1, braccia: m.braccia, testaG: 0, testaS: 0, testaL: 0 })
  /** Un passo di gioco. con: anche figura e camera (serve quando contano le mani vere). */
  const passo = (m = corpo(), con = false) => { S.m = S.fluida = m; const giu = S.giro.passo(m, dt); if (!S.giro.salita) incontri(S, dt * z.tempo, A); else z.salita(S, dt, A); const L = scena.ap.lotta; if (L) { L.passo(S, dt); scena.ap.mezzi?.investe.passo(dt, S) } d.eventi.length = 0; if (con) scena.passo(dt, posaDi(m)); return giu }
  const giri = (s, f, con = false) => { for (let i = 0; i < s * 60; i++) { const m = f?.(i / 60, i); if (m === true) return i / 60; passo(m || corpo(), con) } return s }
  const metti = (x, y, r, v = 8) => { S.giro.vai(x, y, r); d.v = v; d.immune = 0; d.caduta = null; d.turbo = 0; P.lascia?.(); P.tregua = 99; X.gare.lascia?.(); X.gare.tregua = 99; scena.salta = true }
  const comando = (che, giu, altro = {}) => vivo.manda('comando', { che, giu, ...altro })
  /** Un tratto di pista largo con una certa pendenza, preso dai percorsi della gente: { i, s, x, z, tx, tz, rotta } verso valle. */
  const tratto = (n = 0, pend = [0.16, 0.34], largo = 7) => { let k = 0; const M = scena.ap, q = {}, L = S.gente.percorsi; for (let i = 0; i < L.length; i++) for (let s = 40; s < L[i].lunga - 160; s += 40) { const a = L[i].p(s), b = L[i].p(s + 40), l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, p = (M.altezza(...a) - M.altezza(...b)) / l; if (l > 37 && p > pend[0] && p < pend[1] && M.piste.vicina(...a, q).margine > largo && M.piste.vicina(...b, q).margine > largo && k++ === n) return { i, s, x: a[0], z: a[1], tx, tz, rotta: Math.atan2(tx, -tz), pend: p } } return null }
  const togliGente = () => { scena.ap.lotta?.azzera(); scena.ap.mezzi?.investe.azzera(); for (const n of S.gente.lista) { if (n.azione) n.azione = null; n.vivo = false; n.g.visible = false; n.mia = false } }
  /** Mette una persona in pista: metri più avanti e di lato rispetto al tratto, ferma o in discesa. */
  const persona = (T, avanti, lato = 0, v = 0, quale = (n) => n.ruolo === 'scia' && !n.bimbo) => { const g = S.gente, n = g.lista.find((q) => quale(q) && !q.mia); if (!n) return null; n.mia = true; g.parte(n, T.i, T.s + avanti, n.liv ?? 1); const a = g.percorsi[T.i].p(T.s + avanti), x = a[0] - T.tz * lato, y = a[1] + T.tx * lato; if (v) { Object.assign(n, { x, z: y, v, vc: v, stato: 'scia', scarto: 0 }); g.posa(n, x, y, Math.atan2(T.tx, T.tz)) } else g.fermati(n, x, y, Math.atan2(T.tx, T.tz) + 2.4, 'chiacchiera'); n.vivo = true; n.g.visible = true; return n }
  /** Una foto: camera in metri attorno a un punto (a destra, su, dietro) rispetto a un verso. */
  const foto = (c = null, largo = null) => { const K = scena.c; if (c) { const { x, z: y, r = 0, da, a = [0, 1, 0], fov = 42 } = c, b = scena.ap.altezza(x, y), p = (q) => [x + q[0] * Math.cos(r) - q[2] * -Math.sin(r) * -1, b + q[1], y + q[0] * Math.sin(r) + q[2] * Math.cos(r)]; const u = p(da), w = p(a); K.position.set(...u); K.position.y = Math.max(K.position.y, scena.ap.altezza(u[0], u[2]) + 0.35); K.up.set(0, 1, 0); K.lookAt(...w); K.fov = fov; K.updateProjectionMatrix(); K.updateMatrixWorld(true); scena.ap.aggiorna(K, scena.tu.gruppo.position, scena.t) } dis(0.016); void largo; return scena.r.domElement.toDataURL('image/jpeg', 0.92) }
  return { S, d, X, G, z, A, dt, detti, scena, corpo, passo, giri, metti, comando, tratto, togliGente, persona, foto, vivo, M: scena.ap, dis }
}
