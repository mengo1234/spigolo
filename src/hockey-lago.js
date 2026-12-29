// La partita di hockey sul lago: chi gioca sono adulti del paese, rossi contro blu, tre per parte. Si può entrare coi pattini dal varco nella sponda e si gioca coi blu.
// Regole e testa di chi gioca: hockey-conti.js. Qui: corpi, mazze, colori delle squadre, i tuoi comandi (salto o fuoco = tiro o passaggio dove guardi), il punteggio, le voci.
import { AZIONI, B } from './movimenti.js'
import { POSTO, tingi } from './persone-corpo.js'
import { limita } from './corpo.js'
import { vivo } from './vivo.js'
import { CAMPO } from './lago-ghiaccio.js'
import { VARCO } from './lago-cose.js'
import { Partita, REGOLE, fermaCampo } from './hockey-conti.js'
import { Pattinata, LAMA } from './pattini-conti.js'
import { china, impugna, maniMazza, matriceMazza, mazzaDaMani, mazzaInMano, pugnoTuo, stringe, giro } from './lago-pose.js'
import { Lame, Voce, radice } from './lago-gente.js'

const TINTE = [[0xb3161c, 0x7d0f14], [0x1a4db0, 0x12357c]] // rossi e blu: la maglia di sopra e i suoi disegni
const CORPI = [['sciatore', 30], ['sciatore', 36], ['sciatrice', 35], ['sciatore', 38], ['sciatore', 60], ['sciatrice', 44]] /* tutti coi guanti: a mani nude non si gioca */
const DICE = { gol: ['Goool!', 'Dentro! L’avete vista?', 'Bravo, bel tiro!'], tuo: ['Gran gol! Da dove sbuchi?', 'Questo lo teniamo con noi!'], entra: ['Dai, vieni coi blu! Porta di là, verso monte.', 'Ci manca uno: entra!'], fine: ['Buona partita! Il vin brulé lo pagano loro.', 'Stretta di mano e si rigioca.'], guarda: ['Alza la testa, passala!', 'Dai blu, dai!', 'Che partita, oggi.'] }

export class HockeyLago {
  constructor(vita) {
    this.vita = vita; this.persone = []; this.tu = null; this.voce = new Voce(vita); this.esulta = 0; this.partita = new Partita((che, x, z, forza, o) => this.fatto(che, x, z, forza, o)); const G = this.G = radice(vita, CAMPO.x, CAMPO.z, 'lago: hockey'), q = (x, z) => ({ x: x - CAMPO.x, z: z - CAMPO.z })
    const tifo = (p, dt) => this.tifa(p, dt); this.gruppo = vita.M.persone.gruppo({ G, nome: 'lago hockey', seme: 409, suolo: () => 0, scene: { nasce: (g) => this.nasce(g), muore: () => { this.persone = [] }, dopo: () => vita.dopoGente(this.gruppo) }, gente: [
      ...this.partita.G.map((g, i) => ({ tipo: CORPI[i][0], seme: CORPI[i][1], ...q(...g.casa()), giro: g.squadra ? Math.PI : 0, fa: 'sta', recita: (p, dt) => this.gioca(p, dt) })),
      { tipo: 'piumino', ...q(384.7, 450.2), giro: 1.5, fa: 'sta', recita: tifo }, { tipo: 'sciatrice', ...q(384.6, 454.3), giro: 1.7, fa: 'sta', recita: tifo }, { tipo: 'nonno', ...q(384.8, 446.5), giro: 1.4, fa: 'sta', m: { mani: 'tasche' }, recita: tifo }] })
  }
  nasce(g) { this.persone = g.gente.slice(0, 6).map((p, i) => { const L = new Lame(this.vita, this.partita.G[i].S, this.G); L.g = this.partita.G[i]; L.p = p; L.W = {}; L.e = new Float32Array(16); p.lagoL = L; const [a, b] = TINTE[L.g.squadra]; for (const q of [POSTO.sopra, POSTO.cappuccio]) { tingi(p.riga, q, a); tingi(p.riga, q + 1, b) } tingi(p.riga, POSTO.sopra + 2, 0xe9e7e0); return L }) }
  /** I suoni li fa chi ascolta «hockey»: { che, x, z, forza }. */
  fatto(che, x, z, forza, o) {
    vivo.manda('hockey', { che, x, z, forza: forza ?? 1, ...o }); const uno = (k) => DICE[k][Math.random() * DICE[k].length | 0], P = this.partita
    if (che === 'gol') { this.esulta = REGOLE.festa; const chi = this.persone.find((q) => q.g.squadra === o.squadra && !q.g.tu)?.p; if (chi) this.voce.di(chi, uno(o.tu ? 'tuo' : 'gol'), 2.6, 2); if (this.tu) this.vita.avviso(`${o.squadra ? 'Gol dei blu' : 'Gol dei rossi'} · ${o.punti[0]} a ${o.punti[1]}`, o.squadra ? 'bene' : 'info', 2600) }
    if (che === 'fine') { this.esulta = 6; const chi = this.persone.find((q) => q.g.squadra === o.vince && !q.g.tu)?.p; if (chi) this.voce.di(chi, uno('fine'), 3.4, 2); if (this.tu) this.vita.avviso(`${o.vince ? 'Vincono i blu' : 'Vincono i rossi'} ${Math.max(...o.punti)} a ${Math.min(...o.punti)}`, o.vince ? 'bene' : 'info', 4200) } void P
  }

  // ───────── Tu
  offerta(x, z) {
    const m = this.vita.tuoi; if (!m || Math.hypot(x - VARCO.x, z - VARCO.z) > (this.tu ? 2.6 : 3.4)) return null; if (this.tu) return { x: VARCO.x, z: VARCO.z, r: 1.5, nome: 'Esci dalla partita', figura: 'gara', fai: () => this.esce() }
    return { x: VARCO.x, z: VARCO.z, r: 3.4, prima: 1, nome: 'Entra in partita', figura: 'gara', fai: () => this.entra(m) }
  }
  entra(m) {
    if (this.tu) return; this.dentro = false; this.via = 0; this.libero = false; const P = this.partita, g = P.G[4]; g.tu = true; this.tu = m; const L = this.persone.find((q) => q.g === g); if (L) { L.panca = new Pattinata(g.S.x, g.S.z, g.S.rotta); L.panca.vx = g.S.vx; L.panca.vz = g.S.vz; L.S = L.panca } g.S = m.S; g.tiro = null; g.lato = 1; m.W = {}; m.prende = 0; m.e = new Float32Array(16)
    if (P.fase !== 'ingaggio') P.nuova(); P.punti = [0, 0]; P.tempo = REGOLE.tempo; P.fase = 'ingaggio'; P.da = 0
    m.mano = (F, dt) => this.maniTue(F, dt); m.chino = (O) => china(O, { x: g.mx, z: g.mz }, m.prende ?? 0); m.salto = () => this.tira(12.5); m.colpo = (c) => { if (c.che !== 'spara') return; if (c.giu) this.carica = 0.01; else if (this.carica) { this.tira(8 + 8.5 * this.carica); this.carica = 0 } }
    vivo.manda('hockey', { che: 'entra', x: m.S.x, z: m.S.z, forza: 1 }); this.vita.avviso('Coi blu: si segna nella porta verso monte. Il salto tira o passa dove guardi', 'info', 4200); this.segnapunti(true)
  }
  esce() {
    const m = this.tu; if (!m) return; const g = this.partita.G[4], L = this.persone.find((q) => q.g === g); this.tu = null; g.tu = false; g.tiro = null; const S = L?.panca ?? new Pattinata(...g.casa()); g.S = S; if (L) { L.S = S; L.panca = null; L.rientra = S.x < VARCO.x + 0.9 } if (this.partita.porta === g) this.partita.porta = null; m.mano = m.chino = m.salto = m.colpo = m.tiene = null; m.conMazza = false; this.carica = 0; vivo.manda('hockey', { che: 'esce', x: m.S.x, z: m.S.z, forza: 0.5 }); this.segnapunti(false)
  }
  /** Tira dove guarda la camera; se lì c'è un compagno gliela passa, se lì c'è la porta l'aggiusta un poco. */
  tira(v) {
    const P = this.partita, g = P.G[4], S = g.S, a = this.vita.P.yaw, pz = CAMPO.z - CAMPO.porta, porta = Math.atan2(CAMPO.x - S.x, -(pz - S.z)), e = giro(porta - a), vede = S.z > pz + 0.5 && Math.abs(e) < 0.3; let r = a, su = 0.5
    if (vede) r = a + e * 0.75 + (Math.random() - 0.5) * 0.05; else { let m = 0.3; for (const q of P.G) { if (q === g || q.squadra !== g.squadra || q.fuori) continue; const l = Math.hypot(q.S.x - S.x, q.S.z - S.z), T = l / 9, b = giro(Math.atan2(q.paletta.x + q.S.vx * T - S.x, -(q.paletta.z + q.S.vz * T - S.z)) - a); if (Math.abs(b) < m) { m = Math.abs(b); r = a + b; v = Math.min(10.5, 5.5 + l * 0.45); su = 0 } } } P.tira(g, r, v, su)
  }
  maniTue(F, dt) {
    const m = this.tu, g = this.partita.G[4], O = m.O, k = m.prende = Math.min(1, (m.prende ?? 0) + dt * 2.6), W = impugna(O, { x: g.mx, y: 0.012 + (g.my ?? 0), z: g.mz }, g.lato, m.W), su = g.lato > 0 ? 0 : 1, T = []; for (const i of [0, 1]) { const p = i === su ? W.alto : W.basso, l = i ? 1 : -1; F.m[i] = [p[0], p[1], -p[2]]; F.g[i] = [l * 0.9, -0.5, i === su ? 0.3 : 0.6]; T[i] = stringe(p, W.d, [l * (i === su ? 0.95 : 0.6), i === su ? -0.35 : -0.75, i === su ? -0.75 : -0.3], k * k * (3 - 2 * k)) } F.libere = true; m.tiene = T; m.conMazza = true
  }
  // ───────── Loro
  gioca(p, dt) {
    const L = p.lagoL, g = L?.g; if (!L) return; const S = L.S; if (L.panca) this.allaPanca(L, dt); else if (L.rientra) this.rientra(L, dt); g.fuori = !!L.rientra; const c = p.corpo
    const vuole = (this.partita.fase === 'gol' || this.partita.fase === 'fine') && g.gesto && !L.panca ? 1 : 0; L.fest = (L.fest ?? 0) + (vuole - (L.fest ?? 0)) * (1 - Math.exp(-dt * 6)); if (L.fest < 0.004) L.fest = 0; const f = L.fest, a = Math.sin(p.t * 6.4 + p.seme), l = g.lato
    const O = L.O, P = L.P3 ??= { x: 0, y: 0, z: 0 }; P.x = L.panca ? 0.42 * l : g.mx; P.y = 0.012 + (L.panca ? 0 : g.my ?? 0); P.z = L.panca ? 0.9 : g.mz; L.posa(p, dt, (O) => china(O, P, 1 - f)); impugna(O, P, l, L.W); const W = L.W
    if (f) { const su = [-0.4 * l, 1.7 + 0.05 * a, 0.14], d = [-0.34 * l + 0.1 * a, 0.92, 0.2], n = Math.hypot(...d); W.alto = W.alto.map((v, i) => v + (su[i] - v) * f); const e = W.d.map((v, i) => v + ((i === 0 ? d[0] : d[i]) / n - v) * f); if (f > 0.05 && f < 0.95) e[0] -= 0.9 * l * Math.sin(Math.PI * f); const m = Math.hypot(...e) || 1; W.d = e.map((v) => v / m); W.basso = W.alto.map((v, i) => v + W.d[i] * 0.42); W.pugno = 0.06 * Math.sin(p.t * 6.4 + p.seme + 1.2) }
    maniMazza(c, W, l, LAMA.alta, f); const D = this.partita.disco; c.guarda(D.x - CAMPO.x, 0.1, D.z - CAMPO.z, 0.75 * (1 - 0.6 * f)); c.T[B.sorriso] = Math.max(c.T[B.sorriso], f); c.T[B.bocca] = Math.max(c.T[B.bocca], 0.5 * f)
  }
  /** Chi ti lascia il posto si scosta, aspetta che tu sia passato, poi esce dal varco e guarda dalla sponda, fra gli altri. */
  allaPanca(L, dt) {
    const S = L.panca, tu = this.tu?.S, dentro = S.x > VARCO.x + 0.2; if (tu && tu.x > VARCO.x + 2.4) this.libero = true; const t = dentro && !this.libero ? [VARCO.x + 3.4, VARCO.z - 4.4] : dentro ? (Math.abs(S.z - VARCO.z) > 0.5 || S.x > VARCO.x + 1.6 ? [VARCO.x + 1.2, VARCO.z] : [VARCO.x - 1.6, VARCO.z]) : S.z > VARCO.z - 1.2 ? (S.x > VARCO.x - 1.2 ? [VARCO.x - 1.6, VARCO.z] : [VARCO.x - 2.8, VARCO.z - 1.7]) : [VARCO.x - 2.3, VARCO.z - 4.6]; this.va(S, t, dt)
  }
  /** Finita la tua partita riprende il suo posto, sempre dal varco. */
  rientra(L, dt) { const S = L.S, t = S.x > VARCO.x - 0.3 || Math.abs(S.z - VARCO.z) < 0.35 ? [VARCO.x + 2.4, VARCO.z] : S.z < VARCO.z - 1.4 && S.x > VARCO.x - 2.6 ? [VARCO.x - 2.8, VARCO.z - 1.7] : [VARCO.x - 1.6, VARCO.z]; this.va(S, t, dt); if (S.x > VARCO.x + 1.5) L.rientra = false }
  va(S, t, dt) { const x0 = S.x, z0 = S.z, dx = t[0] - S.x, dz = t[1] - S.z, l = Math.hypot(dx, dz); S.passo(dt, l < 0.35 ? { guarda: Math.PI / 2, frena: S.v > 0.8 } : { verso: Math.atan2(dx, -dz), quanto: Math.min(1, 0.3 + l / 3), tetto: 2.6 }); fermaCampo(S, x0, z0, 0.1) }
  tifa(p, dt) { const c = p.corpo, D = this.partita.disco, k = limita(this.esulta, 0, 1); c.vx = c.vz = 0; AZIONI.sta(c, p.t, p.m); c.guarda(D.x - CAMPO.x, 0.1, D.z - CAMPO.z, 0.95); if (k > 0) for (const i of [0, 1]) { const l = i ? -1 : 1, s = Math.sin(p.t * 9 + p.seme + i); c.mano(i, l * (0.3 + 0.04 * s), 1.2 + k * (0.62 + 0.06 * s), 0.16, 0.3); c.gomito(i, l, -0.2, 0.1); c.T[B.ginocchia] += 0.03 * k * Math.abs(s); c.T[B.bocca] = 0.55 * k; c.T[B.sorriso] = k } void dt }

  passo(dt, d) {
    const P = this.partita, pronti = this.gruppo.pronto; this.esulta = Math.max(0, this.esulta - dt); this.voce.passo(dt); if (!pronti) return; for (const q of this.persone) { const f = q.p.rif.stato !== 'festa'; if (f && !q.g.tu) { q.g.fuori = true; q.scappa = true } else if (q.scappa && !f) { q.scappa = false; q.S.x = q.p.corpo.x + CAMPO.x; q.S.z = q.p.corpo.z + CAMPO.z; q.S.vx = q.S.vz = 0 } }
    const g = P.G[4]; if (g.tu) { if (this.carica) this.carica = Math.min(1, this.carica + dt / 0.9); P.mazza(g, dt) } P.passo(dt)
    if (this.tu) { const x = d.x - CAMPO.x, z = d.z - CAMPO.z; const fuori = Math.abs(x) > CAMPO.a + 0.3 || Math.abs(z) > CAMPO.b + 0.3; if (!fuori) this.dentro = true; this.via = fuori ? (this.via ?? 0) + dt : 0; if (this.via > (this.dentro ? 8 : 25)) this.esce(); else this.scrive() } else if (Math.hypot(d.x - VARCO.x, d.z - VARCO.z) < 7 && this.vita.t > (this.poi ?? 0)) { this.poi = this.vita.t + 24; const a = this.persone[3]?.p; if (a) this.voce.di(a, DICE[this.vita.tuoi ? 'entra' : 'guarda'][Math.random() * 2 | 0], 3.2, 1) }
  }
  * mazze() { for (const L of this.persone) if (L.p.rif.stato === 'festa' && L.p.liv < 4 && L.P3) { mazzaInMano(L.p.corpo, L.W, L.P3.y, L.g.lato, LAMA.alta, L.fest); matriceMazza(L.e, L.W, L.S.x, this.vita.y, L.S.z, L.S.rotta, L.g.lato); yield L.e } // dove sono le mani adesso, non dove dovevano essere
    const m = this.tu; if (m?.conMazza && !m.P.d.caduta) { const tu = m.P.scena?.tu, g = this.partita.G[4]; if (tu?.dita?.dove && m.tiene) mazzaDaMani(m.W, pugnoTuo(tu, 0, m.a0 ??= [0, 0, 0]), pugnoTuo(tu, 1, m.a1 ??= [0, 0, 0]), 0.012 + (g.my ?? 0)); matriceMazza(m.e, m.W, m.S.x, this.vita.y, m.S.z, m.S.rotta, 1); yield m.e } }
  segnapunti(si) { if (typeof document === 'undefined' || !document.createElement) return; if (si && !this.el) { const e = this.el = document.createElement('div'); e.id = 'punti-lago'; e.style.cssText = 'position:fixed;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:7px 16px;border-radius:12px;background:rgba(12,18,28,.62);color:#fff;font:600 19px/1.2 inherit;font-family:inherit;font-variant-numeric:tabular-nums;z-index:6;pointer-events:none'; document.body.append?.(e) } if (this.el) this.el.style.display = si ? 'flex' : 'none'; this.scritto = '' }
  scrive() { const P = this.partita, s = Math.ceil(P.tempo), t = `${P.punti[0]}|${P.punti[1]}|${s}`; if (!this.el || t === this.scritto) return; this.scritto = t; this.el.innerHTML = `<span style="color:#ff8d86">Rossi ${P.punti[0]}</span><span style="opacity:.8;font-weight:500">${s / 60 | 0}:${String(s % 60).padStart(2, '0')}</span><span style="color:#8fb9ff">${P.punti[1]} Blu</span>` }
}
