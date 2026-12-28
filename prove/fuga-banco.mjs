// Il banco delle fughe a piedi, senza grafica: le terrazze vere (terrazza.js) coi loro tavoli, un rifugio coi muri e la porta, qualche abete, e la gente di persone.js
// coi suoi corpi e le sue ossa. Lo usano prove/fuga.mjs e chi vuole guardare una fuga nei numeri. SRC = cartella src di un'altra versione, per il confronto.
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import * as THREE from 'three'
const pixel = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), sfuma = () => ({ addColorStop() {} })
const tela = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (o, k) => o[k] ?? { measureText: () => ({ width: 100 }), createImageData: pixel, getImageData: (x, y, w, h) => pixel(w, h), createLinearGradient: sfuma, createRadialGradient: sfuma, createPattern: sfuma }[k] ?? (() => {}), set: (o, k, v) => ((o[k] = v), true) }) })
globalThis.document ??= { createElement: tela, createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), fonts: { load: () => new Promise(() => {}) } }
let s0 = 7; export const seme = (s) => { s0 = s * 16807 % 2147483647 || 1 }; Math.random = () => { s0 = s0 * 16807 % 2147483647; return s0 / 2147483647 }
const SRC = process.env.SRC ? pathToFileURL(process.env.SRC + '/') : new URL('../src/', import.meta.url), usa = (n) => import(new URL(n, SRC))
export const K = await usa('persone-corpo.js'), { Persone, Persona } = await usa('persone.js'), { AZIONI, B } = await usa('movimenti.js'), { AlRiparo } = await usa('al-riparo.js'), { terrazza } = await usa('terrazza.js'), Piedi = await usa('panico-piedi.js').catch(() => null)
const rete = globalThis.fetch; try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await K.carica(null) } catch { await K.caricaCorpi() } finally { globalThis.fetch = rete }

export const NEVE = -.35 // la neve attorno alla pedana
/** Il rifugio dietro la terrazza: 12 × 8 metri, la porta verso la pedana. */
export const CASA = (D) => ({ n: 'prova', p: [1.5, -D / 2 - 6.4], rot: 0, terra: { muri: [{ x: 0, z: 0, w: 6, d: 4, g: 0 }], soglie: [[-2, 4, 0, 1]], cardini: [[-2, 1, 4, 0, 0, 1, 1.0, 2.0]] } })
export function mondoFinto({ casa = null, alberi = [] } = {}) {
  const F = new Map([[0, alberi.flatMap(([x, z]) => [x, 0, z, 1, 0])]]), case_ = casa ? [casa] : []
  return { case: case_, impianti: [], foreste: F, boschi: { carico: { spezzato: () => false } }, min: [-80, -80], altezza: () => NEVE, scena: new THREE.Object3D(), alberi, urto(x, z) { for (const [a, b] of alberi) if (Math.abs(a - x) < 1.2 && Math.abs(b - z) < 1.2) return [a, b]; const c = casa; if (c && Math.abs(x - c.p[0]) < 6.6 && Math.abs(z - c.p[1]) < 4.6) return c.p; return null } }
}
/** Una scena: { P: Persone, g: gruppo, passo(dt), spara(x, z) }. gente: quella della terrazza `nome`, o un elenco. */
export function scena({ nome = null, w = 10.5, d = 8.5, gente, ostacoli = [], mondo = mondoFinto(), semi = 1, suolo, eroe = { x: 60, y: 0, z: 60 } }) {
  seme(semi); let pedana = null, piani = null; if (nome) { const { S } = terrazza(nome, w, d, () => NEVE); gente = S.gente.map((p) => ({ ...p })); ostacoli = S.ostacoli; pedana = { w, d }; piani = S.piani; seme(semi) }
  const dentro = (x, z) => pedana && Math.abs(x) <= w / 2 + .02 && Math.abs(z) <= d / 2 + .02
  suolo ??= (x, z, p) => { if ((p?.d.sul || p?.d.fa === 'siede' || p?.d.fa === 'dj' || p?.d.fa === 'fisa') && p.rif?.stato === 'festa') return p.d.y ?? 0; return pedana ? (dentro(x, z) ? 0 : NEVE) : 0 }
  const P = Object.create(Persone.prototype), niente = () => {}, vuoto = { nascondi: niente, metti: niente, prendi: () => null, lascia: niente }; P.t = 0; P.mondo = mondo; P.gruppi = []; P.ordine = []; P.cose = vuoto; P.schizzi = { butta: niente }; P.sfuse = { travolge: niente, portaAddosso: niente, lancia: () => null, togli: niente, perso: niente }; P.fumo = null; P.Q = { cose: 0, casco: 0 }; P.riparo = new AlRiparo(P); P.lanciNeve = { lascia: () => true }
  const g = { capo: P, G: new THREE.Object3D(), nome: nome ?? 'prova', dati: gente, suolo, ostacoli, musica: false, seme: semi, piani, pedana, pronto: true, gente: [], calma: 1e9, allegria: 1, loc: new THREE.Vector3(), eroe: new THREE.Vector3(eroe.x, 0, eroe.z), visto: 5, inv: new THREE.Matrix4(), angolo: 0, get spaventati() { return this.calma < 26 } }
  P.gruppi.push(g); gente.forEach((q, i) => { const p = new Persona(g, q, q.seme ?? semi * 131 + i * 17 + 3); p.riga = i; p.dist = 8; p.liv = 1; P.riparo.nasce(p); p.cose = []; g.gente.push(p) })
  for (const p of g.gente) { const m = p.m; if (p.d.davanti !== undefined) m.davanti = g.gente[p.d.davanti].corpo; if (p.d.vicini) m.vicini = p.d.vicini.map((k) => (k === null ? null : g.gente[k].corpo)); if (p.d.vicino !== undefined) m.vicino = g.gente[p.d.vicino].corpo }
  let tempo = 0
  const passo = (dt) => { P.t += dt; tempo += dt; g.calma += dt; P.riparo.passo(dt); Piedi?.passo(P, dt); for (const p of g.gente) { if (p.rif.stato === 'via') { P.torna(p, dt); continue } muovi(P, p, dt) } }
  return { P, g, mondo, passo, spara: (x, z, r = 130, perche = 'sparo') => P.spavento(x, z, r, perche), ora: () => tempo }
}
/** La parte di `muovi` (persone.js) che non disegna. */
function muovi(P, p, h) {
  const { corpo: c, m, gruppo: g, rif } = p; p.t += h; m.b = P.t * 2; m.coro = m.hey = false; c.fermi = false; c.punte = 0; c.fretta = 1; c.aria = 0; const st = rif.stato
  if (st === 'festa') { if (!P.riparo.pensa(p, h)) P.vive(p, h) } else if (st === 'entra') P.riparo.entra(p, h, AZIONI); else if (st === 'giu') { P.terra(p, h) } else P.scappa(p, h)
  P.riparo.gesto(p, h); c.quadro(h, -1); P.aggiornaRif(p)
}
