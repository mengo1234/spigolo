// Chi è in piedi alla festa non resta piantato per tutta la serata: quando gli va cambia posto. Va a scaldarsi, a guardare la valle dal bordo, da un gruppo di amici,
// da chi è a tavola, davanti a chi suona. Sceglie coi bisogni di bisogni.js, ci va a piedi (versoPunto di persone.js, che scansa tavoli e gente) e lì entra nel discorso di chi trova.
// Da quando parte, la casa di uno (d.x, d.z, d.giro) è il posto nuovo: chi si spaventa a metà strada torna lì. I bambini, chi ha un copione e chi ha un posto preciso non si muovono.
import { Bisogni, ambiente } from './bisogni.js'
import { AZIONI, B, liscio, tieni } from './movimenti.js'

const VUOTO = {}, TAU = Math.PI * 2, LATO = .25, angolo = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const GIRANO = new Set(['parla', 'beve', 'fuma', 'scalda', 'sta']), VOGLIE = { freddo: 260, stanco: 260, curioso: 120, compagnia: 150 }
const TOGLIE = { fuoco: { freddo: 1, compagnia: .2 }, vista: { curioso: .8, stanco: .4 }, amici: { compagnia: 1, curioso: .2 }, tavolo: { compagnia: .9, curioso: .2 }, musica: { curioso: .9 } }

/** Può andare in giro? Solo adulti in piedi, sulla pedana, senza un copione. */
const libero = (p, g) => p.rif && !p.rif.bambino && !p.spec?.bambino && GIRANO.has(p.d.fa) && !p.d.via && !p.d.sul && !p.d.recita && !p.d.fisso && !p.d.vicini && !p.d.assente && !p.copione && !p.m.davanti && !p.m.meta && Math.abs(p.d.x) < g.pedana.w / 2 && Math.abs(p.d.z) < g.pedana.d / 2
const presente = (p) => p.rif.stato === 'festa' && !(p.saluta > 0)
function occupato(g, x, z, largo) { for (const o of g.ostacoli ?? []) { const s = Math.sin(o.giro ?? 0), k = Math.cos(o.giro ?? 0), ax = x - o.x, az = z - o.z; if (Math.abs(ax * k - az * s) < o.w / 2 + largo && Math.abs(ax * s + az * k) < o.d / 2 + largo) return true } return false }

function prepara(g) {
  const { w, d } = g.pedana, n = Math.floor(w / LATO), h = Math.floor(d / LATO), muro = new Uint8Array(n * h), G = g.giretti = { n, h, muro, x0: -w / 2 + LATO / 2, z0: -d / 2 + LATO / 2, vie: [], fuoco: null, suona: null, chi: [] }
  for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) if (occupato(g, G.x0 + i * LATO, G.z0 + j * LATO, .32)) muro[j * n + i] = 1
  for (const p of g.gente) { // il braciere è l'ostacolo accanto a chi si scalda; chi suona si va ad ascoltare; dove passa il vassoio non ci si ferma
    if (p.d.fa === 'scalda' && !G.fuoco) { let m = 1.4; for (const o of g.ostacoli) { const l = Math.hypot(o.x - p.d.x, o.z - p.d.z); if (l < m) { m = l; G.fuoco = o } } }
    if (p.d.fa === 'fisa') G.suona = p; if (p.d.via?.p && !G.vie.includes(p.d.via.p)) G.vie.push(p.d.via.p) /* il trenino ha una strada sola */; if (libero(p, g)) G.chi.push(p)
  }
  return G
}
/** Qui ci si può fermare? Né addosso a uno, né sulla strada del vassoio, né contro un tavolo. */
function posto(g, p, x, z, spazio = .6) {
  const G = g.giretti; if (Math.abs(x) > g.pedana.w / 2 - .32 || Math.abs(z) > g.pedana.d / 2 - .32 || occupato(g, x, z, .33)) return false
  for (const q of g.gente) { const a = q.d.x - x, b = q.d.z - z; if (a > 1 || a < -1 || b > 1 || b < -1 || q === p || q.d.via || q.rif.stato === 'via') continue; const r = q.d.fa === 'balla' ? spazio + .2 : spazio; if (a * a + b * b < r * r) return false }
  for (const v of G.vie) for (let i = 0; i < v.length; i += 4) { const a = v[i] - x, b = v[i + 1] - z; if (a * a + b * b < .5625) return false }
  return true
}
/** I posti dove andrebbe volentieri adesso, uno per tipo (di amici e tavoli il più vicino e il più nuovo). */
function offerte(g, p, N) {
  const G = g.giretti, L = [], { x, z } = p.d, prova = (nome, cx, cz, r0, r1, verso, D = null, spazio) => { // attorno a un punto, dalla parte più comoda
    let m = null, voto = 1e9; const a0 = N.dado(0, TAU); for (let k = 0; k < 14; k++) { const a = a0 + k / 14 * TAU, r = r0 + (r1 - r0) * N.dado(), X = cx + Math.sin(a) * r, Z = cz + Math.cos(a) * r; if (!posto(g, p, X, Z, spazio)) continue; const v = Math.hypot(X - x, Z - z) + N.dado(0, 1.2); if (v < voto) { voto = v; m = { nome, x: X, z: Z, giro: verso ?? Math.atan2(cx - X, cz - Z), D, toglie: TOGLIE[nome], metri: Math.hypot(X - x, Z - z) } } } if (m) L.push(m) }
  const era = p.dove_ ?? (p.d.fa === 'scalda' ? 'fuoco' : '')
  if (G.fuoco && era !== 'fuoco') prova('fuoco', G.fuoco.x, G.fuoco.z, .88, .98)
  if (G.suona && era !== 'musica') { const s = G.suona.corpo; for (let k = 0; k < 5; k++) { const a = s.giro + N.dado(-.8, .8), r = N.dado(1.5, 2.4), X = s.x + Math.sin(a) * r, Z = s.z + Math.cos(a) * r; if (posto(g, p, X, Z)) { L.push({ nome: 'musica', x: X, z: Z, giro: Math.atan2(s.x - X, s.z - Z), D: null, toglie: TOGLIE.musica, metri: Math.hypot(X - x, Z - z) }); break } } }
  if (era !== 'vista') { // il bordo libero: davanti e di fianco, mai verso il muro del rifugio
    let m = null, voto = 1e9; const W = g.pedana.w / 2 - .42, H = g.pedana.d / 2 - .42
    for (let k = 0; k < 12; k++) { const u = N.dado(0, 3), lato = Math.floor(u), f = u - lato, X = lato === 0 ? (f * 2 - 1) * W : lato === 1 ? W : -W, Z = lato === 0 ? H : (f * 1.4 - .4) * H; if (!posto(g, p, X, Z, .75)) continue; const v = Math.hypot(X - x, Z - z) + N.dado(0, 4); if (v < voto) { voto = v; m = { nome: 'vista', x: X, z: Z, giro: (lato === 0 ? 0 : lato === 1 ? Math.PI / 2 : -Math.PI / 2) + N.dado(-.5, .5), D: null, toglie: TOGLIE.vista, metri: Math.hypot(X - x, Z - z) } } } if (m) L.push(m)
  }
  const visti = new Set([p.cerchio]); let n = 0
  for (const q of g.gente) { const D = q.cerchio; if (!D || visti.has(D) || D === p.ultimo_ || D.gente.length > 4 || !presente(q)) continue; visti.add(D); const seduti = q.d.fa === 'siede'; if (q.strada_ || q.d.recita || ++n > 7) continue
    let cx = 0, cz = 0; for (const o of D.gente) { cx += seduti ? o.m.centro?.x ?? o.d.x : o.d.x; cz += seduti ? o.m.centro?.z ?? o.d.z : o.d.z } cx /= D.gente.length; cz /= D.gente.length
    if (seduti) prova('tavolo', cx, cz, 1.35, 1.75, undefined, D); else if (D.gente.length < 2) prova('amici', q.d.x + Math.sin(q.d.giro) * .1, q.d.z + Math.cos(q.d.giro) * .1, .85, 1.0, undefined, D); else prova('amici', cx, cz, .72, .95, undefined, D) }
  return L
}
/** La strada fra i tavoli: griglia di 25 cm, poi si tira il filo e si smussa. null se di lì non si passa. */
function via(g, p, x1, z1) {
  const G = g.giretti, { n, h, muro } = G, c = p.corpo, cella = (x, z) => { const i = Math.min(n - 1, Math.max(0, Math.round((x - G.x0) / LATO))), j = Math.min(h - 1, Math.max(0, Math.round((z - G.z0) / LATO))); let m = j * n + i, b = 1e9; if (!muro[m]) return m; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const I = i + u, J = j + v; if (I >= 0 && J >= 0 && I < n && J < h && !muro[J * n + I] && u * u + v * v < b) { b = u * u + v * v; m = J * n + I } } return m }
  const C = G.costo ??= new Float32Array(n * h), D = G.dist ??= new Float32Array(n * h), da = G.da ??= new Int32Array(n * h); C.fill(1); D.fill(1e9)
  for (const q of g.gente) if (q !== p && !q.d.via && q.rif.stato !== 'via') { const I = Math.round((q.corpo.x - G.x0) / LATO), J = Math.round((q.corpo.z - G.z0) / LATO); for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const i = I + u, j = J + v; if (i >= 0 && j >= 0 && i < n && j < h && u * u + v * v < 6) C[j * n + i] += u * u + v * v < 3 ? 9 : 3 } } // fra due che parlano non si passa, se si può
  const s = cella(c.x, c.z), f = cella(x1, z1), Q = [[s]]; D[s] = 0; da[s] = -1
  for (let k = 0; k < Q.length && D[f] > k * .5; k++) for (const i of Q[k] ?? []) { if (Math.floor(D[i] * 2) !== k) continue; const u = i % n, v = (i - u) / n
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const I = u + a, J = v + b; if (!a && !b || I < 0 || J < 0 || I >= n || J >= h) continue; const j = J * n + I; if (muro[j] || a && b && (muro[v * n + I] || muro[J * n + u])) continue; const l = D[i] + (a && b ? 1.414 : 1) * (C[i] + C[j]) / 2; if (l < D[j] - 1e-4) { D[j] = l; da[j] = i; (Q[Math.floor(l * 2)] ??= []).push(j) } } }
  if (D[f] > 1e8) return null; let P = [[x1, z1]]; for (let i = da[f]; i >= 0; i = da[i]) P.push([G.x0 + i % n * LATO, G.z0 + Math.floor(i / n) * LATO]); P.push([c.x, c.z]); P.reverse()
  for (let k = 0; k < 10; k++) P = P.map((q, i) => { if (!i || i === P.length - 1) return q; const x = (P[i - 1][0] + 2 * q[0] + P[i + 1][0]) / 4, z = (P[i - 1][1] + 2 * q[1] + P[i + 1][1]) / 4; return occupato(g, x, z, .32) ? q : [x, z] })
  return P
}
/** Lascia il discorso dov'era, entra in quello che trova. */
function esce(p, t) { const D = p.cerchio; if (!D) return; const i = D.gente.indexOf(p); if (i >= 0) D.gente.splice(i, 1); if (D.chi === p) { D.chi = null; D.fino = t + .8 } if (D.prima === p) D.prima = null; p.ultimo_ = D; p.cerchio = null; const q = D.gente[0]; if (D.gente.length === 1 && q.giri_) { q.giri_.succede('compagnia', .5); q.va_ = Math.min(q.va_, t + q.giri_.dado(9, 24)) } }
function entra(g, p, o, t) {
  let D = o.D && o.D.gente.length && o.D.gente.length < 6 ? o.D : null; if (!D && o.nome !== 'vista') { let m = 1.5; for (const q of g.gente) if (q !== p && q.cerchio && !q.strada_ && q.d.fa !== 'siede' && q.cerchio.gente.length < 5) { const l = Math.hypot(q.d.x - p.d.x, q.d.z - p.d.z); if (l < m) { m = l; D = q.cerchio } } }
  p.cerchio = D ??= { gente: [], chi: null, prima: null, fino: 0, da: 0, rideDa: -99, n: 0, seme: p.seme + t }; if (!D.gente.includes(p)) D.gente.push(p)
  for (const q of g.gente) { if (q !== p && Math.hypot(q.d.x - p.d.x, q.d.z - p.d.z) > 2.6 && !q.vicini_?.includes(p)) continue; q.vicini_ = g.gente.filter((o) => o !== q && !o.d.via && Math.hypot(o.d.x - q.d.x, o.d.z - q.d.z) < 2.6).sort((a, b) => Math.hypot(a.d.x - q.d.x, a.d.z - q.d.z) - Math.hypot(b.d.x - q.d.x, b.d.z - q.d.z)).slice(0, 5); if (q.mente) q.mente.vicini = q.vicini_ }
}
function parte(g, p, o, t) {
  const P = via(g, p, o.x, o.z); if (!P) return false; const { d, m, mente: M } = p, N = p.giri_, amico = p.cerchio?.gente.length === 2 ? p.cerchio.gente.find((q) => q !== p) : null; esce(p, t)
  d.x = o.x; d.z = o.z; d.giro = o.giro; p.dove_ = o.nome; const vetro = m.bicchiere >= 0, mani = m.libere && !vetro
  if (mani && d.fa !== 'fuma') { d.fa = o.nome === 'fuoco' ? 'scalda' : o.nome === 'vista' || o.nome === 'musica' ? 'sta' : 'parla'; m.mani = d.fa === 'sta' ? ['tasche', 'conserte', undefined][Math.floor(N.dado(0, 2.99))] : undefined }
  M.schiena = false; M.px = M.pz = M.giraPosto = 0; M.muoviti = p.t + N.dado(6, 14); M.su = null; M.svolta(p.corpo, .8); p.vero = 0; p.strada_ = { P, k: 0, o, t: 0, da: 0, fermo: 0, v: N.dado(.82, 1.12) }
  if (amico?.giri_ && !amico.strada_ && presente(amico) && o.nome !== 'amici' && N.dado() < .4) { amico.va_ = t + N.dado(.5, 1.6); amico.con_ = o } // «vieni?»: a volte ci si va in due
  return true
}
/** Si muove adesso? true se sta andando da qualche parte: la posa l'ha già messa. PE = Persone (per versoPunto). */
export function giretto(PE, p, dt) {
  const g = p.gruppo; if (!g.pedana || !g.gente || !p.mente || !g.cerchi) return false; const G = g.giretti ?? prepara(g), t = PE.t, c = p.corpo; let S = p.strada_
  if (!S && p.vuole_) { const o = p.vuole_; p.vuole_ = null; if (!posto(g, p, o.x, o.z, .5) || !parte(g, p, o, t)) { p.va_ = t + p.giri_.dado(8, 20); return false } p.giri_.fatto(o); S = p.strada_ }
  if (!S) {
    if (p.giri_ === undefined) { p.giri_ = libero(p, g) ? new Bisogni(p.seme * 1.3, {}, VOGLIE) : null; if (p.giri_) p.va_ = t + p.giri_.dado(1, 24) } const N = p.giri_
    if (!N || t < p.va_ || p.rientra > 0 || p.benvenuto || p.mente.inCorso('sorso', p.t)) return false; if (!libero(p, g)) { p.va_ = t + 20; return false }
    let vanno = 0; for (const q of G.chi) if (q.strada_) vanno++; if (vanno >= Math.max(2, Math.round(G.chi.length / 5))) { p.va_ = t + N.dado(1.5, 5); return false } // non si muovono tutti insieme
    N.passa(t, ambiente(g.mondo_, { rumore: g.musica ? 1 : 0 })); const L = offerte(g, p, N), con = p.con_; p.con_ = null; let o = null
    if (con) { let m = 2.2; for (let k = 0; k < 10; k++) { const a = N.dado(0, TAU), x = con.x + Math.sin(a) * .8, z = con.z + Math.cos(a) * .8, l = Math.abs(Math.cos(a - con.giro)); if (l < m && posto(g, p, x, z)) { m = l; o = { ...con, x, z, giro: con.nome === 'fuoco' ? Math.atan2(G.fuoco.x - x, G.fuoco.z - z) : con.giro + N.dado(-.3, .3), D: null } } } }
    for (const q of L) { let c = 0; for (const s of G.chi) if (s !== p && (s.dove_ ?? (s.d.fa === 'scalda' ? 'fuoco' : '')) === q.nome) c++; q.peso = q.D ? 1 : 1 / (1 + .45 * c) } /* dove c'è già folla si va meno volentieri */ o ??= N.scegli(L, .1); p.va_ = t + N.dado(35, 95); if (!o || o.metri < 1.1 && !con) { p.va_ = t + N.dado(8, 20); return false } p.vuole_ = o; return false // la strada si cerca al quadro dopo: due conti piccoli invece di uno grande
  }
  S.t += dt; const P = S.P, u = P[P.length - 1], fine = Math.hypot(u[0] - c.x, u[1] - c.z); while (S.k < P.length - 1 && Math.hypot(P[S.k][0] - c.x, P[S.k][1] - c.z) < .5) S.k++; const [x, z] = P[S.k], a = Math.atan2(x - c.x, z - c.z), storto = angolo(a - c.giro)
  if (fine < .07 || S.fermo > 5 || S.t > 45) { // arrivato; o la strada è chiusa e va bene anche qui
    if (fine > .3) { p.d.x = c.x; p.d.z = c.z } c.vx = c.vz = 0; p.vero = 0; p.strada_ = null; entra(g, p, S.o, t); p.mente.svolta(c, 1.1); return false
  }
  if (S.t < 1.6 && !S.via) { // guarda dove va, si volta, sposta il peso, e solo allora parte
    c.vx = c.vz = 0; c.giro += storto * Math.min(1, dt * 3); AZIONI.sta(c, p.t, VUOTO); c.guarda(x, c.y + 1.5, z, .6 * liscio(0, .4, S.t)); if (Math.abs(storto) < .7) { S.da += dt; if (c.carica(S.da)) S.via = true }
  } else {
    S.via = true; const v = Math.min(S.v, .16 + 1.5 * fine) * Math.max(.2, Math.cos(Math.min(1.4, Math.abs(storto)))); const x0 = c.x, z0 = c.z; PE.versoPunto(p, x, z, v, dt); { const l = Math.hypot(c.x - x0, c.z - z0), max = 1.3 * dt; if (l > max) { c.x = x0 + (c.x - x0) * max / l; c.z = z0 + (c.z - z0) * max / l; c.vx *= max / l; c.vz *= max / l } } /* chi parte stretto fra i tavoli si sfila, non schizza via */ const va = Math.hypot(c.vx, c.vz); S.fermo = va < .08 ? S.fermo + dt : Math.max(0, S.fermo - dt)
    if (va > .06) AZIONI.cammina(c, p.t, p.m); else AZIONI.sta(c, p.t, VUOTO); if (fine > 1.2) c.guarda(u[0], c.y + 1.5, u[1], .35)
  }
  const i = p.m.bicchiere; if (i >= 0 && !p.senzaVetro) tieni(c, i, (i ? -1 : 1) * .24, 1.12, .30, 0) // il bicchiere non dondola con le braccia
  c.T[B.sorriso] = Math.max(c.T[B.sorriso], .25); return true
}
