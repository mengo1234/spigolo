// Il cannone sparaneve in mano a chi gioca: ci si ferma sotto, si gira la bocca, si alza e si spara. La neve vola per davvero (vento, peso, aria che frena),
// dove cade si ammucchia (neve-mossa.js), copre chi resta sotto il getto, spegne il fuoco e fa scivolare via chi lo prende in pieno.
// Fa le veci del mezzo: giro.mezzo = lui mentre lo si comanda, così il resto del gioco sa che le gambe sono ferme.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { Banco } from './banco.js'
import { ALZO, PERNO, ventola } from './cannoni.js'
import { scorta } from './scorta.js'
import { protetto } from './armi.js'
import { perLivello } from './qualita.js'
import { Getto } from './getto.js'
import { vivo } from './vivo.js'

export const GETTO = { vicino: 2.6, bocca: 1.15, v: 19, freno: 0.55, cade: 3.4, m3: 1.9, granelli: 5, nuvole: 2, pennacchio: 5, alto: [0.02, 0.95], giro: 0.9, sale: 0.45, copre: 1.3, largo: 0.8 }
perLivello(GETTO, { leggera: { granelli: 2, nuvole: 1, pennacchio: 2 }, media: { granelli: 4, nuvole: 2, pennacchio: 3 }, ultra: { granelli: 8, nuvole: 3, pennacchio: 8 } })
const caso = (a, b) => a + Math.random() * (b - a), V = new THREE.Vector3(), W = new THREE.Vector3(), B0 = new THREE.Vector3()

export class Cannone {
  constructor(G) { this.G = G; this.e = null; this.pezzi = null; this.fuori = new Map(); this.sotto = new Map(); this.punto = { x: 0, y: 0, z: 0 }; this.forza = 0; this.t = 0 }
  get M() { return this.G.M }
  get lista() { return scorta(this.M.scena).serie.get('ventolaNuova')?.lista ?? [] }
  /** I due pezzi, base e testa: si costruiscono a fette quando se ne ha uno vicino. */
  *monta() { const p = {}; for (const solo of ['base', 'testa']) { const B = new Banco(2), g = ventola(B, solo); while (!g.next().done) yield; p[solo] = B.maglia() } this.pezzi = p }
  accanto(d, dt) {
    let e = null, min = GETTO.vicino, presso = 45; for (const q of this.lista) { const l = Math.hypot(q.x - d.x, q.z - d.z); if (l < presso) presso = l; if (l < min) { min = l; e = q } }
    if (presso < 45 && !this.pezzi) { this.lavoro ??= this.monta(); const fine = performance.now() + 1.5; while (!this.pezzi && performance.now() < fine) this.lavoro.next() } void dt; return e
  }
  /** La copia con la testa che gira prende il posto di quella ferma. */
  apri(e) {
    let c = this.fuori.get(e); if (c) return c; while (!this.pezzi) (this.lavoro ??= this.monta()).next(); const g = new THREE.Group(), testa = new THREE.Group(); const copia = (m) => { const o = new THREE.Mesh(m.geometry, m.material); o.castShadow = o.receiveShadow = true; return o }
    g.position.set(e.x, e.y, e.z); g.add(copia(this.pezzi.base)); const t = copia(this.pezzi.testa); t.position.y = -PERNO; testa.position.y = PERNO; testa.add(t); g.add(testa); g.userData.senzaPiede = true; this.M.scena.add(g); e.acceso = false; const S = scorta(this.M.scena); S.ultimo = null; this.M.urti?.rifai(e.s) // chi lo tocca trova sempre l'ostacolo: la scorta spegne solo il disegno
    c = { g, testa, gira: e.giro, alza: ALZO, om: 0, su: 0 }; this.punta(c); this.fuori.set(e, c); return c
  }
  punta(c) { c.testa.rotation.set(-(c.alza - ALZO), c.gira, 0, 'YXZ') }
  prendi(e) { const G = this.G, d = G.d; this.e = e; this.c = this.apri(e); this.fase = 0; G.giro.mezzo = this; d.v = 0; document.body.classList.add('guida'); this.yaw = undefined; this.mucchio = 0; G.A?.suono?.nota?.(196, 0.3, 0.07) }
  lascia() { if (!this.e) return; this.e = null; this.getto?.spegni(); this.zitto(); this.forza = 0; const G = this.G; if (G.giro) G.giro.mezzo = null; if (G.d) G.d.mezzo = null; document.body.classList.remove('guida'); if (G.sc) G.sc.posaPrima = null }
  molla() { this.lascia() }
  get q() { return null }

  // ───────── Un passo (da Giro.passo)
  passo(dt, m) {
    const G = this.G, d = G.d, k = G.c, c = this.c; dt = Math.min(dt, 0.05); if (!G.letto) G.colCorpo(m, k); G.letto = false; this.t += dt; this.fase += dt
    c.om += (k.sterzo * GETTO.giro - c.om) * Math.min(1, dt * 4); c.su += (k.gas * GETTO.sale - c.su) * Math.min(1, dt * 4); c.gira -= c.om * dt; c.alza = limita(c.alza + c.su * dt, ...GETTO.alto); this.punta(c) // la bocca pesa: parte e si ferma piano
    const vuole = k.su || (!document.body.dataset.leva && this.fase > 1) ? 1 : 0; this.forza += (vuole - this.forza) * Math.min(1, dt * (vuole ? 1.8 : 2.6)); if (this.forza < 0.02 && !vuole) this.forza = 0
    d.v = 0; d.spigolo = d.giro = d.sbando = 0; d.mezzo = this; d.immune = Math.max(d.immune ?? 0, 0.3); if (this.forza > 0.05) this.spara(dt); else this.getto?.spegni(); this.voce()
  }
  bocca(out) { const c = this.c, a = Math.cos(c.alza); return out.set(Math.sin(c.gira) * a, Math.sin(c.alza), Math.cos(c.gira) * a) }
  spara(dt) {
    const e = this.e, sp = this.M.spruzzi, u = this.bocca(V), f = this.forza, v0 = GETTO.v * (0.45 + 0.55 * f), x = e.x + u.x * GETTO.bocca, y = e.y + PERNO + u.y * GETTO.bocca, z = e.z + u.z * GETTO.bocca
    if (sp) for (let i = 0; i < GETTO.granelli + GETTO.nuvole; i++) { const nube = i >= GETTO.granelli, a = Math.random() * 6.283, r = caso(0.05, 0.34), l = caso(0, 0.5); sp.lancia(x + u.x * l + Math.cos(a) * r * u.z, y + Math.sin(a) * r, z + u.z * l - Math.cos(a) * r * u.x, u.x * v0 + caso(-1.3, 1.3), u.y * v0 + caso(-1, 1.2), u.z * v0 + caso(-1.3, 1.3), nube ? caso(0.4, 1.1) : 0.045, nube ? 1 : 0, y - 40, f, 0.45) }
    // la strada del getto: dove tocca terra si ammucchia
    let px = x, py = y, pz = z, vx = u.x * v0, vy = u.y * v0, vz = u.z * v0; const h = 0.06, via = this.via ??= []; let passi = 0; for (let i = 0; i < 90; i++) { const q = Math.exp(-GETTO.freno * h); vx *= q; vz *= q; vy = vy * q - GETTO.cade * h; px += vx * h; py += vy * h; pz += vz * h; const w = via[passi++] ??= [0, 0, 0, 0, 0, 0]; w[0] = px; w[1] = py; w[2] = pz; w[3] = vx; w[4] = vy; w[5] = vz; if (i % 3 === 0) this.colpisce(px, py, pz, vx, vz, dt, 0.35 + i * 0.016); if (py < this.M.altezza(px, pz)) break }
    if (passi > 2) (this.getto ??= new Getto(this.M.scena, this.M.spruzzi?.m.material.uniforms.uSole.value ?? new THREE.Vector3(0.3, 0.8, 0.5))).segui(B0.set(x, y, z), via, passi, h, f, dt)
    // il pennacchio: nubi e fiocchi nati lungo tutta la strada del getto, più larghi e lenti man mano che si va lontano
    if (sp && passi > 2) for (let i = 0; i < GETTO.pennacchio * 2 * f; i++) { const nube = i % 2 === 0, k = Math.min(passi - 1, passi * Math.random() ** 0.8 | 0), w = via[k], l = 0.12 + k * 0.022, a = Math.random() * 6.283, r = l * Math.sqrt(Math.random()); sp.lancia(w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r * 0.8, w[2] + Math.sin(a * 1.7) * r, w[3] + caso(-0.6, 0.6), w[4] + caso(-0.5, 0.7), w[5] + caso(-0.6, 0.6), nube ? 0.3 + k * 0.011 : caso(0.02, 0.05), nube ? 1 : 0, w[1] - 40, nube ? 0.4 * f : f, nube ? 0.75 : 0.5) }
    const P = this.punto; P.x = px; P.z = pz; P.y = py; const largo = GETTO.largo + 0.022 * Math.hypot(px - x, pz - z); this.mucchio += GETTO.m3 * f * dt; if (this.mucchio > 0.045) { // si ammucchia dove batte il cuore del getto e sfuma intorno; quando è troppo ripido frana da sé (neve-mossa.js)
      const n = this.mucchio, a = Math.random() * 6.283, l = largo * Math.sqrt(-0.9 * Math.log(1 - Math.random() * 0.95)), av = Math.hypot(vx, vz) || 1, lungo = l * Math.sin(a) * 1.35, lato = l * Math.cos(a); this.mucchio = 0; this.M.mossa?.versa(px + vx / av * lungo + vz / av * lato, pz + vz / av * lungo - vx / av * lato, n, caso(0.85, 1.35), 2.4)
      if (!(this.batte > this.t)) { this.batte = this.t + 0.5; this.M.urti?.suona('neve', 0.12 * f, px, pz) } const Z = this.G.sc?.fxAp?.zolle; if (Z && Math.random() < 0.35) Z.lancia(px + caso(-largo, largo), py + 0.15, pz + caso(-largo, largo), vx * 0.12 + caso(-0.8, 0.8), caso(0.3, 1.2), vz * 0.12 + caso(-0.8, 0.8), caso(0.012, 0.045), 8) }
    // dove batte la farina rimbalza e resta appesa: una corona bassa che si allarga
    if (sp) for (let i = 0; i < 3 * f; i++) { const a = Math.random() * 6.283, r = largo * caso(0.2, 1.3), v = caso(0.8, 2.6); sp.lancia(px + Math.cos(a) * r, py + 0.15, pz + Math.sin(a) * r, Math.cos(a) * v + vx * 0.15, caso(0.3, 1.5), Math.sin(a) * v + vz * 0.15, i ? caso(0.03, 0.06) : caso(0.35, 0.8), i ? 0 : 1, py - 0.6, 0.8, i ? 0.8 : 0.6) }
    if (sp && Math.random() < 0.7) sp.lancia(px + caso(-largo, largo), this.M.altezza(px, pz) + 0.2, pz + caso(-largo, largo), caso(-0.8, 0.8), caso(0.4, 1.4), caso(-0.8, 0.8), caso(0.4, 0.9), 1, py - 1); this.G.danni.spegneNeve(px, pz, largo)
  }
  /** Chi sta nel getto: prima si copre, poi resta sepolto. I bambini mai: su di loro il getto passa sopra. */
  colpisce(x, y, z, vx, vz, dt, r) {
    const S = this.G.S; if (y - this.M.altezza(x, z) > 1.9) return; for (const n of S.gente?.lista ?? []) { if (!n.vivo || n.azione || protetto(n) || Math.hypot(n.x - x, n.z - z) > r) continue; const t = (this.sotto.get(n) ?? 0) + dt; this.sotto.set(n, t); n.v = (n.v ?? 0) * Math.exp(-dt * 3); if (t > GETTO.copre) { this.sotto.delete(n); this.G.lama.copri(n.x, n.z, 0.7, 2.2, S); this.M.mossa?.versa(n.x, n.z, 0.5, 1); vivo.manda('innevato', { n, x: n.x, z: n.z }) } } if (this.sotto.size > 40) this.sotto.clear(); void W; void vx; void vz
  }
  voce() {
    const S = this.G.A?.suono, A = S?.c; if (!A || !S.g || !S.buf) return; if (!this.s) { try { const b = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), go = A.createGain(); b.buffer = S.buf; b.loop = true; f.type = 'bandpass'; f.Q.value = 0.5; g.gain.value = go.gain.value = 0; o.type = 'sawtooth'; o.frequency.value = 60; b.connect(f).connect(g).connect(S.g); o.connect(go).connect(S.g); b.start(); o.start(); this.s = { b, f, g, o, go } } catch { this.s = null; return } }
    const s = this.s, t = A.currentTime; s.f.frequency.setTargetAtTime(500 + 1300 * this.forza, t, 0.1); s.g.gain.setTargetAtTime(0.16 * this.forza, t, 0.12); s.o.frequency.setTargetAtTime(48 + 95 * this.forza, t, 0.2); s.go.gain.setTargetAtTime(0.012 * this.forza, t, 0.15)
  }
  zitto() { const s = this.s; if (!s) return; this.s = null; try { s.b.stop(); s.o.stop() } catch { /* già fermo */ } }

  // ───────── La camera: sopra la spalla del cannone (da scena.scorri)
  scena(sc, dt) {
    this.G.sc = sc; const c = this.c, e = this.e, tu = sc.tu, M = this.M; tu.gruppo.visible = true; sc.trAp.ult = null; const g = c.gira; this.yaw = this.yaw === undefined || sc.salta ? g : this.yaw + Math.atan2(Math.sin(g - this.yaw), Math.cos(g - this.yaw)) * (1 - Math.exp(-dt * 5)); const s = Math.sin(this.yaw), k = Math.cos(this.yaw), die = sc.verticale ? 6.6 : 5.2, la = sc.verticale ? 0.7 : 1.5
    const px = e.x - s * die - k * la, pz = e.z - k * die + s * la, su = Math.tan(c.alza - 0.2) * 5, pos = W.set(px, Math.max(e.y + PERNO + 1.35 - su * 0.35, M.altezza(px, pz) + 1.2), pz).clone(), mira = V.set(e.x + s * 9, e.y + PERNO + 0.1 + su, e.z + k * 9).clone(); sc.allarga(dt, 4 * this.forza); sc.fissa = !!sc.d.ripresa?.(pos, mira); sc.inquadra(pos, mira, dt, 6, 0); const b = 0.006 * this.forza; sc.c.position.y += b * Math.sin(sc.t * 83); sc.c.position.x += b * Math.sin(sc.t * 67); sc.yaw = Math.PI - this.yaw
  }
}
