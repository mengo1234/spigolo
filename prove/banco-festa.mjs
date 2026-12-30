// Le persone vere delle tre terrazze (terrazza.js) senza browser e senza grafica, sempre uguali: lo usano gente-viva.mjs e il conto del processore.
// SRC=cartella src di un'altra versione, per il confronto.
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import * as THREE from 'three'
const SRC = process.env.SRC ? pathToFileURL(process.env.SRC.replace(/\/?$/, '/')) : new URL('../src/', import.meta.url)
export const usa = (n) => import(new URL(n, SRC))
registerHooks({ load(url, o, poi) { const r = poi(url, o); if (/\/festa\.js$/.test(url)) return { format: 'module', shortCircuit: true, source: 'export ' + (/function riempi[^]*?\n}\n/.exec(readFileSync(new URL(url), 'utf8'))?.[0] ?? 'const riempi = () => {}') }; if (url.endsWith('/persone.js') && !/export class Persona |export \{ Persona/.test(r.source.toString())) return { ...r, source: r.source.toString() + '\nexport { Persona }\n' }; return r } })
const tela = () => { const c = { width: 0, height: 0, style: {} }; c.getContext = () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'measureText' ? () => ({ width: 100 }) : k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) } } : /Gradient|Pattern/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) }); return c }
globalThis.document ??= { createElement: tela, createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), fonts: { load: () => new Promise(() => {}) } }
globalThis.__gente ??= 'ultra'
let s0 = 11; export const semina = (s) => { s0 = s }; Math.random = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647
const { Persone, Persona, Gruppo, QUALITA, eHey, eCoro } = await usa('persone.js'), Ossa = await usa('persone-corpo.js'), { terrazza } = await usa('terrazza.js'), { riempi } = await usa('festa.js')
const { rito } = await usa('intenzioni.js').catch(() => ({})) // le versioni vecchie non ce l'hanno
const { sciGrappa } = await usa('sci-grappa.js').catch(() => ({}))
export const K = Ossa, { B } = await usa('movimenti.js')
{ const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(await readFile(new URL('../public' + f, import.meta.url))); try { await K.caricaCorpi() } finally { globalThis.fetch = rete } }
export const TERRAZZE = { stubn: ["Ratschingser Stub'n", 15.5, 12.5], saxner: ['Saxnerhütte', 10.5, 8.5], kalcher: ['Kalcheralm', 10.5, 8.5] }
/** Lo stesso orologio per la musica (battito legge performance.now) e per le persone. */
let ora = 1e6; export const vero = performance.now.bind(performance); export const orologio = (si) => { performance.now = si ? () => ora : vero }
const no = () => {}
/** La macchina delle persone senza niente da disegnare. I gruppi che nascono da soli (paese, sentieri) sono subito pronti. */
export function monta() { const Q = QUALITA.ultra
  const P = Object.assign(Object.create(Persone.prototype), { Q, mondo: {}, scena: new THREE.Scene(), t: 0, lanciNeve: { passo: no, lascia: () => true }, riparo: { passo: no, gesto: no, pensa: no, nasce: no }, cose: { guarda: no, metti: no, nascondi: no, lascia: no, prendi: () => ({ v: {} }) }, orme: { passo: no, piedi: no }, sfuse: { M: {}, passo: no, portaAddosso: no }, schizzi: { passo: no, butta: no }, fumo: { passo: no, sbuffa: no }, ordine: [], conti: [0, 0, 0, 0], coda: [], righe: [], costruisci: no })
  P.gruppi = []; P.posaCose = no
  P.gruppo = (o) => { const g = new Gruppo(P, o); o.gente.forEach((d, i) => { const p = new Persona(g, d, d.seme ?? g.seme * 131 + i * 17 + 3); p.riga = i + 200 * P.gruppi.length; p.maglie = [{ geometry: new THREE.BufferGeometry(), userData: {} }, { userData: {} }]; p.cose = (d.cose ?? []).map(([lato, tipo]) => ({ h: { v: {} }, lato, tipo })); g.gente.push(p) }); g.pronto = true; g.maglia[2] = magliaVuota(); g.maglia[3] = magliaVuota(); P.gruppi.push(g); return g }
  return { P }
}
export const avanza = (dt) => { ora += dt * 1000 }
/** Monta una terrazza con la sua gente. vicino = da dove guarda chi gioca, nel sistema della pedana. */
export function festa(quale, { vicino = [0, 1.65, 9], piu = [] } = {}) {
  const [nome, W, D] = TERRAZZE[quale], suolo = () => -.36, { G, S } = terrazza(nome, W, D, suolo), Q = QUALITA.ultra
  G.updateMatrixWorld(true)
  if (quale !== 'kalcher') riempi(S, W, D, { nome, grande: quale === 'stubn' }, quale === 'stubn' ? Q.folla : Q.folla >> 1) // la gente in più, come fa festa.js
  const dentro = (x, z) => Math.abs(x) <= W / 2 + .02 && Math.abs(z) <= D / 2 + .02
  const { P } = monta()
  const brindisi = S.gente.map((p, i) => (p.fa === 'brinda' ? i : -1)).filter((i) => i >= 0), male = -1
  const g = new Gruppo(P, { G, nome, gente: S.gente, ostacoli: S.ostacoli, musica: true, seme: nome.length * 7, piani: S.piani,
    suolo: (x, z, p) => (p?.d.suolo ? p.d.suolo(x, z, p) : p?.d.sul || p?.d.fa === 'dj' || p?.d.fa === 'fisa' ? (p.m?.giu ? 0 : p.d.y ?? 0) : p?.d.fa === 'siede' ? p.d.y ?? 0 : dentro(x, z) ? 0 : suolo(x, z)),
    scene: { passo(g, dt, b) { for (const i of brindisi) g.gente[i].m.fase = rito ? rito(S, 'brindisi' + g.gente[i].d.brindisi, P.t, 9.6, 22, 60) : (P.t / 9.6 + .2 * (g.gente[i].d.brindisi % 3)) % 1; if (S.sci) { if (sciGrappa) sciGrappa(S, S, g, P.cose, P.t, 0, null); else for (const i of S.sci.gente) g.gente[i].m.fase = rito ? rito(S, 'sci', P.t, 13, 25, 70) % 1 : (P.t / 13) % 1 } } } }) // come regia() in festa.js
  S.gente.forEach((d, i) => { const copione = !!d.recita; if (d.recita) d.recita = null; const p = new Persona(g, d, d.seme ?? g.seme * 131 + i * 17 + 3); p.copione = copione; /* follie.js: qui non si misura */ p.riga = i; p.maglie = [{ geometry: new THREE.BufferGeometry(), userData: {} }, { userData: {} }]; p.cose = (d.cose ?? []).map(([lato, tipo]) => ({ h: { v: {} }, lato, tipo })); g.gente.push(p) })
  for (const p of g.gente) { const m = p.m; if (p.d.davanti !== undefined) m.davanti = g.gente[p.d.davanti].corpo; if (p.d.vicini) m.vicini = p.d.vicini.map((k) => (k === null ? null : g.gente[k].corpo)); if (p.d.vicino !== undefined) m.vicino = g.gente[p.d.vicino].corpo }
  g.pronto = true; g.pedana = { w: W, d: D }; g.maglia[2] = magliaVuota(); g.maglia[3] = magliaVuota(); P.gruppi = [g]; P.posaCose = no
  const camera = new THREE.PerspectiveCamera(75, 16 / 9, .1, 400); camera.position.set(vicino[0], vicino[1], vicino[2]); camera.lookAt(0, 1, 0); camera.updateMatrixWorld(true)
  const eroe = new THREE.Vector3(vicino[0], 0, vicino[2])
  return { P, g, S, camera, eroe, W, D, passo(dt) { ora += dt * 1000; P.passo(dt, camera, eroe) } }
}
export { eHey, eCoro }
/** Una maglia di gruppo senza triangoli: folla-corta.js ne legge l'elenco anche quando non si disegna niente. */
export function magliaVuota() { const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(new Uint16Array(0), 1)); g.setAttribute('chi', new THREE.BufferAttribute(new Uint8Array(0), 4)); return { geometry: g } }
