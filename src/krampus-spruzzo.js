// Freni di traverso accanto a un Krampus, o gli tiri una curva addosso ai piedi: la neve che alzi gli arriva addosso davvero. Poca, se la spolvera. Tanta, se la scrolla, cerca chi è stato e magari te la rende con una palla di neve; gli altri ridono, uno batte le mani.
// Conta solo la neve che c'è: quanto gratti, a che velocità, da che parte va. Da sola non fa mai scoppiare una lite: frenare non è un pugno. Vicino ai bambini, o dopo una lite, nessuno te la rende.
// Qui c'è chi decide, senza grafica (prove/krampus-spruzzo.mjs). La neve in aria è quella di effetti.js, le palle sono di krampus-palle.js, i gesti di krampus-neve-gesti.js e krampus-vicino.js.
import { INDOLE_PALLE } from './krampus-palle.js'
import { CUORE } from './krampus-pubblico.js'
const { hypot, abs, min, max, sin, cos } = Math, lis = (a, b, x) => { const q = min(1, max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q) }

/** riempie: secondi sotto il getto pieno per essere imbiancati; forte: da qui in su non basta spolverarsi; arriva: ritardo della neve in volo; calma: secondi prima che valga di nuovo; vede: chi ride o applaude sta entro questi metri. */
export const SPRUZZO = { riempie: .08, poca: .3, forte: .55, arriva: .12, calma: 5, vede: 11, rende: .7 }

/** La neve che stai buttando: { x, z: dove va, forza: 0..1, arriva: metri, largo } o null. d: la discesa (fisica.js, libero.js). */
export function getto(d, G = {}) {
  const v = d.v ?? 0; if (d.piedi || d.aria || d.caduta || v < 2.5) return null; const c = d.corsa ?? d.rotta, morde = 1 - .55 * (d.gelo ?? 0), der = min(1, max(abs(d.derapata ?? 0), d.attrezzo === 'tavola' ? abs(sin(d.rotta - c)) : 0)), muro = lis(.25, .7, der) * lis(1.5, 6, v) * morde, curva = lis(.45, .95, abs(d.spigolo ?? 0) / 55) * lis(7, 14, v) * (1 - der) * .6 * morde
  if (max(muro, curva) < .08) return null; if (muro >= curva) { G.x = sin(c); G.z = -cos(c); G.forza = muro; G.arriva = min(6, .8 + .62 * v) /* quanto volano i granelli di effetti.js */ } else { const s = -Math.sign(d.spigolo); G.x = cos(d.rotta) * s; G.z = sin(d.rotta) * s; G.forza = curva; G.arriva = min(2.8, 1 + .12 * v) } return G
}

export class Spruzzo {
  constructor(K) { this.K = K; let n = 941; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.t = 0; this.dopo = [] }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** tu.getto: quello di getto(), o null. */
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; this.t += dt; if (occupato) { this.dopo.length = 0; return } const g = tu.getto
    for (const k of K.L) {
      const N = k.spruzzo ??= { q: 0, da: 0, poi: 0 }; if (!g && !N.q) continue; if (N.poi > this.t || !K.palle.puo(k)) { N.q = 0; continue }
      if (g) { const X = k.x - tu.x, Z = k.z - tu.z, a = X * g.x + Z * g.z, b = abs(X * g.z - Z * g.x); if (a > .1 && a < g.arriva && b < .5 + .25 * a && K.M.libera(tu.x, tu.z, k.x, k.z)) { N.q += g.forza * (1 - .75 * a / g.arriva) * dt / SPRUZZO.riempie; N.forza = max(N.forza ?? 0, g.forza); N.x = g.x; N.z = g.z; N.preso = true } else N.preso = false } else N.preso = false
      if (N.q >= SPRUZZO.poca && (N.da += dt) > SPRUZZO.arriva && (!N.preso || N.da > .4)) this.colpisce(k, N); else if (!N.preso && N.q < SPRUZZO.poca) { N.q = max(0, N.q - dt); N.da = 0; if (!N.q) N.forza = 0 }
    }
    for (let i = this.dopo.length - 1; i >= 0; i--) if ((this.dopo[i].t -= dt) < 0) { const q = this.dopo.splice(i, 1)[0]; if (K.accorge.libero(q.k)) K.accorge.fa(q.k, q.che, q.d ?? {}, true) }
  }
  colpisce(k, N) {
    const K = this.K, A = K.accorge, quanto = min(1, N.q) * min(1, .4 + .65 * N.forza), I = INDOLE_PALLE[k.id] ?? { pazienza: 4 }, x = N.x, z = N.z; Object.assign(N, { q: 0, da: 0, forza: 0, poi: this.t + SPRUZZO.calma }); k.nota.scosso = 12; k.nota.neve = 0; k.nota.spavento = max(k.nota.spavento, 6)
    const piano = K.lite.freddo > 0 || K.M.bimbi(k.x, k.z, 14), P = k.palle, prese = P && (P.su || K.palle.t - P.fine < 60) ? P.prese : 0, colma = prese + 1 > I.pazienza - .5 /* un'altra e sarebbe una lite: per la neve di una frenata no */, botta = { dove: this.caso() < .6 ? 'coscia' : 'petto', x, z, a: { y: K.M.altezza?.(k.x, k.z) + 1 || 0 }, getto: quanto }
    K.manda('spruzzo', k, { quanto, x_: x, z_: z }); if (quanto < SPRUZZO.forte || piano || colma) { const dietro = x * sin(k.rotta) - z * cos(k.rotta) > .35; if (quanto < SPRUZZO.forte) A.fa(k, 'spolvera', {}, true); else { K.manda('palla', k, { dove: botta.dove, x_: x, z_: z, dietro, botta }); if (colma && !piano) this.dopo.push({ k, t: 2.4, che: 'braccia' }) } }
    else { if (!K.palle.presa(k, botta)) return; if (this.caso() > SPRUZZO.rende) k.palle.tiri = 0 /* stavolta te la fa passare */ }
    if (quanto >= SPRUZZO.forte && !piano && !(this.applausi > this.t)) { const L = K.L.filter((o) => o !== k && A.libero(o) && !o.palle?.su && !(o.spruzzo?.q > 0) && hypot(o.x - k.x, o.z - k.z) < SPRUZZO.vede && this.caso() < (CUORE[o.id]?.batte ?? .4)); if (L.length) { this.applausi = this.t + 20; this.dopo.push({ k: L[Math.floor(this.caso() * L.length)], t: this.tra(.7, 1.6), che: 'applaude', d: { forza: .35 + .4 * this.caso() } }) } }
  }
}
