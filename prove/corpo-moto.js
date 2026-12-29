// Chi scia davvero, con la fisica del gioco (libero.js, tavola.js) e la levetta comandata da un copione, senza mondo e senza grafica.
// Lo usano prove/corpo-misure.mjs (Node) e prove/corpo-studio.html (strisce di foto).
import * as THREE from 'three'
import { Anima } from '../src/anima.js'
import { equilibra } from '../src/vita.js'
import { DiscesaLibera } from '../src/libero.js'
import { Scioltezza, misura } from '../src/comandi.js'
import { posaTrick } from '../src/trick.js'
import { posaCaduta, corica } from '../src/caduta.js'
import { bracciaTavola, inTavola } from '../src/tavola-scena.js'
import { TIRO, lanciaInPista, tempi } from '../src/lancio-pista.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v))
const slalom = (t) => ({ x: 0.85 * lim(1.7 * Math.sin((t - 1) * 2.1), -1, 1) * (t > 1), y: 0 }), dritto = () => ({ x: 0, y: 0 })
/** leva(t): la levetta · tiro: quando si lancia · v: velocità di partenza · gobbe: altezza delle onde del terreno. */
export const SCENE = {}
for (const [n, O] of [['sci', { attrezzo: 'sci' }], ['tavola', { attrezzo: 'tavola' }], ['goofy', { attrezzo: 'tavola', guardia: 'goofy' }]]) {
  SCENE[`${n}-curve`] = { ...O, v: 11, leva: slalom, da: 1, dura: 7 }
  SCENE[`${n}-frena`] = { ...O, v: 12, leva: (t) => ({ x: 0, y: t > 1.2 ? -1 : 0 }), traversa: true, da: 1.1, dura: 4 }
  SCENE[`${n}-gobbe`] = { ...O, v: 8, leva: dritto, gobbe: 0.15, da: 1, dura: 5 }
  SCENE[`${n}-lancio`] = { ...O, v: 9, leva: dritto, tiro: 1.5, da: 1.4, dura: 3.2 }
  SCENE[`${n}-lancio-curva`] = { ...O, v: 10, leva: slalom, tiro: 2.2, da: 2.1, dura: 3.8 }
}
export class Moto {
  constructor(tu, nome) {
    const O = this.O = SCENE[nome], k = Math.tan(14 / 57.3), G = O.gobbe ?? 0; this.nome = nome; this.tu = tu; this.t = 0; this.dt = 1 / 60; let seme = 9; this.caso = () => (seme = seme * 16807 % 2147483647) / 2147483647
    const alt = (x, z) => z * k + G * Math.sin(z * 0.9), M = this.M = { altezza: alt, normale: (x, z) => V(0, 1, -(k + G * 0.9 * Math.cos(z * 0.9))).normalize(), urto: () => null, gelo: () => 0, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o ?? {}, { margine: 30, tx: 0, tz: -1, lat: 0, w: 60 }) } }
    const d = this.d = new DiscesaLibera(M); d.metti(0, 0, 0); d.attrezzo = O.attrezzo; d.guardia = O.guardia ?? 'regular'; d.cade = false; d.y = 0; d.v = O.v; d.vy = -O.v * k; d.carica = 0
    this.sciolto = new Scioltezza(); this.sciolto.t = 0; this.anima = new Anima(); this.anima.gioco = true; this.scena = { tu, ap: M, anima: this.anima, t: 0, d, posaT: tu.posaT_ }; if (O.attrezzo !== 'tavola') tu.posaT_?.T.metti(false)
  }
  passo() {
    const { d, dt, O, tu, scena } = this, vero = Math.random; Math.random = this.caso; this.t += dt; scena.t += dt
    try {
      const L = O.leva(this.t), m = this.m = this.sciolto.passo(misura(this.sciolto.leva(L, d, dt), d, { t: this.t * 1000, traversa: !!O.traversa && L.y < 0 }), L, d, dt); d.passo(m, dt); d.eventi.length = 0
      const posa = { leva: true, spigolo: (m.gambe ?? 0), piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione ?? 0, bustoAvanti: m.bustoAvanti, giroSpalle: m.giroSpalle ?? 0, avanti: 0, base: m.base, braccia: m.braccia, testaG: m.testaGiro ?? 0 }
      const p = { ...this.anima.passo(posa, d, dt), spigolo: lim(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: 0, spazza: d.spazza ?? 0 }; equilibra(scena, d, p, posa, dt); const sue = p.braccia
      this.u = O.tiro && this.t > O.tiro ? this.t - O.tiro : null; const T = this.T = tempi(this.u); if (T) { lanciaInPista(p, d, T); p.sparisce = [0, Math.min(1, T.k * 2)]; p.mani = [null, this.u < TIRO.parte ? 'pallaNeve' : 'tesa'] }
      if (d.attrezzo === 'tavola') bracciaTavola(p, posa, sue)
      const S = inTavola(scena, d, p, posa, dt); if (scena.posaT) tu.posaT_ = scena.posaT; if (!S) tu.applica(posaCaduta(posaTrick(p, posa, d.trick, d), d.caduta)); this.p = p
      tu.colloca(d.x, d.z, this.M, d.rotta, (d.y ?? this.M.altezza(d.x, d.z)) - (d.affondo ?? 0)); if (!S) corica(tu.gruppo, d.caduta); tu.gruppo.updateMatrixWorld(true)
    } finally { Math.random = vero }
  }
}
