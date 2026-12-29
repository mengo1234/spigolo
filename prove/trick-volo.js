// Un salto intero col codice vero del gioco (anima, equilibrio, trick, tavola, atterraggio), senza mondo e senza grafica: lo usano
// prove/trick-misure.mjs (in Node) e prove/trick-studio.html (le strisce di foto). Il terreno è un piano; lo stacco è una spinta sola.
import * as THREE from 'three'
import { Anima } from '../src/anima.js'
import { equilibra } from '../src/vita.js'
import { Trick, TRICK, giraTrick, posaTrick } from '../src/trick.js'
import { TRICK_TAVOLA } from '../src/trick-tavola.js'
import { direzione } from '../src/trick-leva.js'
import { avanzaTonfo, tocca } from '../src/atterraggio.js'
import { aTerra, posaCaduta, corica } from '../src/caduta.js'
import { bracciaTavola, inTavola, togliTavola } from '../src/tavola-scena.js'
import { misura } from '../src/comandi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v))
const finto = () => ({ classList: { add() {}, remove() {}, toggle() {} }, style: {}, textContent: '', innerHTML: '' })
export const PRIMA = 0.7, VOLO = 1.3, DOPO = 1.2 // secondi: carica, aria, atterraggio

/** Le scene: ogni trick con gli sci e con la tavola, i giri, il cambio di presa, l'errore, gli atterraggi storti. */
export const SCENE = {}
for (const [attrezzo, L] of [['sci', TRICK], ['tavola', TRICK_TAVOLA]]) {
  SCENE[`${attrezzo}-salto`] = { attrezzo }
  for (const t of L) SCENE[`${attrezzo}-${t.id}`] = t.gira ? { attrezzo, avvita: 1 } : { attrezzo, prese: [[0.22, 0.95, t]] }
  const p = L.filter((t) => !t.gira); SCENE[`${attrezzo}-cambio`] = { attrezzo, prese: [[0.2, 0.55, p[0]], [0.55, 0.95, p[2]]] }
  SCENE[`${attrezzo}-giro-presa`] = { attrezzo, avvita: 1, prese: [[0.25, 0.9, p[attrezzo === 'sci' ? 2 : 0]]] }
  SCENE[`${attrezzo}-tardi`] = { attrezzo, prese: [[0.55, 1.16, p[attrezzo === 'sci' ? 2 : 1]]] } // lasciata all'ultimo
  SCENE[`${attrezzo}-errore`] = { attrezzo, prese: [[0.2, 0.5, p[1]]], errore: 0.55 }
  SCENE[`${attrezzo}-storto`] = { attrezzo, avvita: 1, finoA: attrezzo === 'sci' ? 0.62 : 0.5 }
}
for (const t of TRICK_TAVOLA.filter((t) => !t.gira)) SCENE[`goofy-${t.id}`] = { attrezzo: 'tavola', guardia: 'goofy', prese: [[0.22, 0.95, t]] }

export class Volo {
  constructor(tu, nome, extra = {}) {
    this.tu = tu; this.nome = nome; this.O = { ...SCENE[nome], ...extra }; this.t = 0; this.dt = 1 / 60
    const O = this.O, M = this.M = { altezza: () => 0, normale: () => V(0, 1, 0), scena: null }
    this.vy0 = 9.81 * VOLO / 2; this.anima = new Anima(); this.anima.gioco = true
    this.d = { attrezzo: O.attrezzo, guardia: O.guardia ?? 'regular', x: 0, z: 0, s: 0, y: 0, vy: 0, v: 11, rotta: 0, spigolo: 0, aria: 0, alto: 0, eventi: [], terreno: () => 0, mondo: M, piega: 0, cade: true, immune: 0, aiuto: 0, carica: 0, fresca: 0, gelo: 0, ...(O.d ?? {}) }
    this.scena = { tu, ap: M, anima: this.anima, t: 0, d: this.d }; tu.posaT_ ??= null; this.scena.posaT = tu.posaT_ ?? undefined
    if (O.attrezzo !== 'tavola' && tu.tavola3d) tu.tavola3d.metti(false)
    this.T = new Trick({ carta: finto(), targhetta: finto() }); this.esito = null
  }
  get aria() { return this.t - PRIMA }
  passo() {
    const { d, dt, O, tu, scena } = this; this.t += dt; const a = this.aria
    d.carica = a < 0 ? lim((this.t - 0.1) * 2.1, 0, 1) : 0
    if (!d.aria && !this.saltato && a >= 0) { this.saltato = true; d.vy = this.vy0; d.aria = dt; d.alto = 0; d.eventi.push({ tipo: 'stacco' }) }
    else if (d.aria) {
      d.aria += dt; d.y += d.vy * dt - 9.81 * dt * dt / 2; d.vy -= 9.81 * dt; d.alto = Math.max(d.alto, d.y)
      if (d.y <= 0) { d.y = 0; const im = -d.vy; d.aria = 0; d.vy = 0; this.giu = this.t; tocca(d, im, d.alto, this.m?.piegaS ?? 45) }
    }
    const presa = O.prese?.find(([da, fino]) => a >= da && a < fino), avv = O.avvita && a > 0.02 && a < (O.finoA ?? VOLO - 0.35) ? O.avvita : 0
    const D = presa && direzione(presa[2]), m = this.m = misura({ x: avv, y: 0 }, d, { t: this.t * 1000, carica: d.carica, trick: { giu: !!presa, x: D?.[0] ?? 0, y: D?.[1] ?? 0 } })
    if (d.caduta) aTerra(d, dt) // a terra il tempo della caduta lo manda avanti il gioco: senza, il corpo restava in piedi
    const e = this.T.passo(dt, d, m, null); if (e) this.esito = e.tipo
    if (O.errore && a >= O.errore && !this.sbagliato && d.trick) { this.sbagliato = true; d.trick.sbanda = 0.75; d.trick.sbagli = 1; d.trick.latoS = 1 }
    if (d.attrezzo === 'tavola' && d.aria) { const w = avv * 4.6 * 1.05 * lim((d.aria - 0.12) / 0.23, 0, 1); d.gira = (d.gira ?? 0) + (w - (d.gira ?? 0)) * (1 - Math.exp(-dt * 9)); d.rotta += d.gira * dt }
    if (d.tonfo) { const k = avanzaTonfo(d, dt, 0, 1); d.affondo = k ? k[0] : 0 } else d.affondo = 0
    d.x += 0; // la camera sta con chi salta: l'avanzamento non serve
    const posa = { leva: true, spigolo: 0, piega: m.piegaS, angolazione: m.angolazione ?? 0, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: m.base, braccia: m.braccia, testaG: m.testaGiro ?? 0 }
    scena.t += dt; const p = { ...this.anima.passo(posa, d, dt), spigolo: 0, rotta: 0, spazza: 0 }; equilibra(scena, d, p, posa, dt)
    const sue = p.braccia; if (d.attrezzo === 'tavola') bracciaTavola(p, posa, sue)
    const T = inTavola(scena, d, p, posa, dt); if (scena.posaT) tu.posaT_ = scena.posaT
    if (!T) tu.applica(posaCaduta(posaTrick(p, posa, d.trick, d), d.caduta)); this.p = p
    tu.colloca(d.x, d.z, this.M, d.rotta, d.y - (d.affondo ?? 0)); if (!T) corica(tu.gruppo, d.caduta); giraTrick(tu.gruppo, d.trick, d); tu.gruppo.updateMatrixWorld(true)
  }
}
export { togliTavola }
