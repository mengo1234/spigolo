// Il proprietario si riprende la sua auto: torna alla portiera, risale (la discesa di furto-auto.js, all'indietro), aspetta chi era con lui e se ne va guidando davvero (pilota.js).
// Lo chiama guida-auto.js (`io`). Qui non si tocca mai chi gioca: se è davanti all'auto si aspetta e si suona.
import * as THREE from 'three'
import { liscio, posto, scena, scendeDa, specchio, USCITA } from './furto-auto.js'
import { davanti, Pilota, Rete } from './pilota.js'
const M1 = new THREE.Matrix4(), P1 = new THREE.Vector3(), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const RIPARTE = { sfogo: 1.6, aspetta: 8, strada: 30, via: 180 }

/** La foto di una posa, e il ritorno graduale verso di lei: k = 1 è la foto. */
export const foto = (P) => ({ q: Float32Array.from(P.q), x: P.x, y: P.y, z: P.z, giro: P.giro, piega: P.piega, lato: P.lato, bx: P.bx, by: P.by, bz: P.bz })
export function verso(P, F, k) {
  for (let i = 0; i < F.q.length; i += 4) { let d = 0; for (let j = 0; j < 4; j++) d += P.q[i + j] * F.q[i + j]; const g = d < 0 ? -k : k; let n = 0; for (let j = 0; j < 4; j++) { P.q[i + j] = P.q[i + j] * (1 - k) + F.q[i + j] * g; n += P.q[i + j] ** 2 } n = Math.sqrt(n) || 1; for (let j = 0; j < 4; j++) P.q[i + j] /= n }
  for (const n of ['x', 'y', 'z', 'bx', 'by', 'bz', 'piega', 'lato']) P[n] += (F[n] - P[n]) * k; P.giro += gira(F.giro - P.giro) * k; P.avanti()
}
/** Può ripartire: intera, ferma, vuota, vicina a una strada. */
export const puo = (io, q) => !!q?.f && !q.perso && !q.rotto && q.vita > 0.12 && io.G.q !== q && !q.va && Math.abs(q.f.v) < 0.5 && !q.f.aria && !(q.f.buca > 0.5) && (q.strada ??= rete(io)?.presso(q.f.x, q.f.z).d ?? 99) < RIPARTE.strada
const rete = (io) => { const T = io.M.paese?.traffico?.tratti; if (!T?.length || !T[0].capi) return null; if (io.reteDi !== T) { io.reteDi = T; io.rete = new Rete(T) } return io.rete }

/** Chi è fuori torna alla sua portiera. { x, z } dove andare nel suo gruppo, o vero appena si siede. */
export function sale(io, g, o, p) {
  const q = g.auto ?? g.C, c = p.corpo, S = specchio(scendeDa(USCITA, q.M, o.dietro), o.lato), N = M1.copy(g.palco.matrixWorld).invert().multiply(q.vera.g.matrixWorld); P1.set(S.p[0], 0, S.p[2]).applyMatrix4(N)
  const x = P1.x - c.x, z = P1.z - c.z, l = Math.hypot(x, z); if (l > 0.32 + 0.2 * Math.max(0, Math.min(4, (q.ripresa?.t ?? 0) - 5))) return { x: x / l, z: z / l, l } // se un muro o un'altra auto gli fa girare attorno al punto giusto, dopo un po' sale da dov'è
  o.stato = 'siede'; o.risale = USCITA; o.chiusa = false; o.foto = foto(c.posa); o.fotoT = 0; p.rif.aBordo = true; p.rif.stato = 'festa'; return null
}
/** La posa di chi sta risalendo o è già risalito. */
export function siede(io, g, o, dt) {
  const q = g.auto ?? g.C, M = q.M, n = o.posto; o.risale = Math.max(-2, o.risale - dt * 1.2); const S = scendeDa(Math.max(0, o.risale), M, o.dietro), b = specchio(S, o.lato)
  if (o.risale > 0) { q.porte[n] = (q.porte[n] ?? 0) + (S.porta - (q.porte[n] ?? 0)) * Math.min(1, dt * 7); q.vera.porta(n, q.porte[n]) } else if (!o.chiusa) { o.chiusa = true; q.porte[n] = 0; q.vera.porta(n, 0); io.suona('metallo', 0.4, q.vera.g.position.x, q.vera.g.position.z) }
  if (o.capo && o.risale < 0) { const V = scena(0, M, io.V(q, 1)).lui, k = liscio(0, 0.6, -o.risale), t = (a, c) => a.map((v, i) => v + (c[i] - v) * k); b.p = t(b.p, V.p); for (const j of ['psi', 'lean', 'fianco']) b[j] += (V[j] - b[j]) * k; b.piedi = b.piedi.map((f, i) => ({ ...f, p: t(f.p, V.piedi[i].p), psi: f.psi + (V.piedi[i].psi - f.psi) * k })); b.mani = b.mani.map((m, i) => ({ p: t(m.p, V.mani[i].p), k: k > 0.9 ? 1 : 0, dove: k > 0.9 ? 'volante' : '' })) }
  return b
}
/** Tutti a bordo (o chi non arriva resta): in strada, dalla parte dove c'è più da andare. */
export function parte(io, q, dt) {
  const g = q.g, R = q.ripresa; R.t += dt; const capo = g.chi[0]; if (capo.stato !== 'siede' || capo.risale > -0.7) return; if (R.t < RIPARTE.aspetta && g.chi.some((o, i) => (o.stato === 'fuori' ? !o.perde && ['festa', 'giu', 'fugge'].includes(g.gruppo.gente[i].rif.stato) : o.risale > 0))) return
  g.corsa = true; q.luci = q.motore = true; q.autista = new Pilota(q.f, { bravura: 0.8 }); strada(io, q); io.conti.ripartite = (io.conti.ripartite ?? 0) + 1
}
function strada(io, q) {
  const W = rete(io), f = q.f, da = W?.presso(f.x, f.z), s = Math.sin(f.rotta), c = -Math.cos(f.rotta); let meglio = null, voto = -1e9; if (!da) return
  W.tratti.forEach((t, i) => { if (!t.viva || t.P.length < 40) return; for (const k of [2, t.P.length - 3]) { const e = t.P[k]; if (Math.hypot(e[0] - f.x, e[2] - f.z) < 120) continue; const m = W.cammino(da, { i, k }); if (!m || m.P.length < 20) continue; const a = m.P[0], b = m.P[14], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, v = Math.min(500, m.m) + 260 * ((b[0] - a[0]) * s + (b[2] - a[2]) * c) / l; if (v > voto) { voto = v; meglio = m.P } } })
  const t = W.tratti[da.i]; q.autista.mano = t.stretta ? 0.2 : t.m / 2; q.autista.segui(meglio ?? t.P)
}
/** Quello che c'è davanti: chi gioca, la gente, le altre auto. */
export function ostacoli(io, q, insegue = false) {
  const f = q.f, O = [], d = io.d, T = io.M.paese?.traffico; if (io.G.q !== q && !(insegue && io.G.q?.auto)) O.push(io.G.q?.auto ? { x: d.x, z: d.z, r: 1.6 } : { x: d.x, z: d.z, r: 1.3, tu: true }); for (const g of io.P.gruppi) if (g.pronto) for (const { rif: p } of g.gente) if (!p.aBordo && p.stato !== 'via' && Math.abs(p.x - f.x) < 40 && Math.abs(p.z - f.z) < 40) O.push({ x: p.x, z: p.z, r: p.bambino ? 2.4 : 1.1 }); /* i bambini larghi il doppio: ci si ferma ben prima */ for (const [x, z, r] of T?.gente ?? []) O.push({ x, z, r: Math.min(r ?? 1.3, 1.4) })
  for (const g of io.gruppi) g.gruppo.gente.forEach((p, i) => { if (g.chi[i]?.stato === 'fuori' && p.rif.stato !== 'via') { P1.set(p.corpo.x, 0, p.corpo.z).applyMatrix4(g.palco.matrixWorld); O.push({ x: P1.x, z: P1.z, r: 1.1 }) } })
  for (const c of T?.auto ?? []) if (c !== q.c) for (const k of [-1.5, 0, 1.5]) O.push({ x: c.x + c.fx * k, z: c.z + c.fz * k, r: 1.15 }); for (const o of io.mie) if (o !== q && o !== io.G.q && !o.perso) for (const k of [-1.5, 0, 1.5]) O.push({ x: o.f.x + Math.sin(o.f.rotta) * k, z: o.f.z - Math.cos(o.f.rotta) * k, r: 1.15 }); return O
}
/** Un passo alla guida; vero quando è lontana e si può togliere. */
export function guida(io, q, dt, l) {
  const A = q.autista, f = q.f, x0 = f.x, z0 = f.z; if ((q.occhio = (q.occhio ?? 0) - dt) < 0) { q.occhio = 0.15; q.davanti = davanti(A, ostacoli(io, q)) } else q.davanti = Math.max(0, q.davanti - Math.abs(f.v) * dt)
  if (A.via && A.resta < 6) strada(io, q); if (q.davanti < 2) A.fermo = 0; A.passo(dt, { v: 9 + 3 * Math.min(1, l / 60), liberi: q.davanti }); if (q.davanti < 5 && Math.abs(f.v) < 0.4) { if ((q.stufo = (q.stufo ?? 0) + dt) > 2.5) { q.stufo = -5; io.M.paese?.traffico?.suona?.({ x: f.x, y: f.y, z: f.z, seme: q.seme, posa: q.posa }); io.parla(q.g, 0, 'via') } } else q.stufo = 0
  io.G.urti.passo(q, x0, z0, dt, false); f.eventi.length = 0; if (io.G.peso.passo(q, dt)) q.perso = true; q.vera.luci = true; q.vera.segui(f); return l > RIPARTE.via
}

// ───────── Chi è bloccato troppo a lungo scende a dirtelo, poi risale e riparte
export const PAZIENTE = { scende: 9, tregua: 25 }
const DICE = [
  ['Senta, si può spostare? Sono dieci minuti che suono!', 'Questa è una strada, non una pista. Qui d’inverno non si frena in due metri.', 'Su, da bravo: si metta sul marciapiede e siamo tutti contenti.'],
  ['Tutto bene? Pensavo si sentisse male, fermo lì in mezzo.', 'Ho i bambini da prendere a scuola, e dietro di me c’è la fila fino alla curva.', 'Ecco, grazie. E stia attento, che è tutto ghiacciato.'],
  ['Ma scusi, le sembra il posto per fermarsi?', 'Se arriva lo spazzaneve, quello non lo ferma mica con lo sguardo!', 'Io torno in macchina. Quando riparto la strada la voglio libera.'],
]
export function sgrida(io, C, dt, d, l) {
  const c = C.c, g = C.g, o = g?.chi[0], p = g?.gruppo.gente?.[0]; if (!p) return; let s = C.sgrida
  if (!s) {
    const fermo = c.piedi && c.v < 0.3 && c.davanti < 6 && l < 8 && l > 2.4 && d.piedi && !c.paura; c.blocco = fermo ? (c.blocco ?? 0) + dt : c.blocco > 0 ? Math.max(0, c.blocco - 2 * dt) : Math.min(0, (c.blocco ?? 0) + dt)
    if (c.blocco < PAZIENTE.scende || o.stato !== 'siede' || C.va) return; if (!posto(C.M, io.libero(C), 1, true)) { c.blocco = -PAZIENTE.tregua; return }
    s = C.sgrida = { t: 0, n: 0, torna: false, testi: DICE[C.seme % DICE.length] }; C.porte = {}; o.esce = 0; o.risale = undefined; o.giu = false; io.conti.sgridate = (io.conti.sgridate ?? 0) + 1
  }
  s.t += dt; c.trattenuta = true; C.vera.g.updateMatrixWorld(true); if (o.stato === 'fuori' && (l > 13 || c.paura || o.giu || s.fine || !d.piedi)) s.torna = true
  if (s.t > 75 && o.stato === 'fuori') { o.stato = 'siede'; o.risale = 0.01; o.chiusa = false } // mai un'auto ferma per sempre
  if (o.risale !== undefined && o.risale < -0.7) { o.risale = o.esce = undefined; o.dopo = C.B.guida.dopo; C.sgrida = null; C.attesa = 0; C.stanca = 6; c.trattenuta = false; c.davanti = undefined; c.passa = 2; c.blocco = -PAZIENTE.tregua }
}
/** La discesa: dal volante alla strada. */
export function scende(io, g, o, p, dt) {
  const C = g.C, M = C.M; o.esce += dt * 1.1; const S = scendeDa(Math.min(o.esce, USCITA), M, false), b = specchio(S, 1), k = 1 - liscio(0, 0.5, o.esce); C.porte.s = S.porta; C.vera.porta('s', S.porta)
  if (k > 0) { const V = scena(0, M, io.V(C, 1)).lui, t = (a, c) => a.map((v, i) => v + (c[i] - v) * k); b.p = t(b.p, V.p); for (const j of ['psi', 'lean', 'fianco']) b[j] += (V[j] - b[j]) * k; b.piedi = b.piedi.map((f, i) => ({ ...f, p: t(f.p, V.piedi[i].p) })); b.mani = b.mani.map((m, i) => ({ ...m, p: t(m.p, V.mani[i].p) })) }
  return b
}
