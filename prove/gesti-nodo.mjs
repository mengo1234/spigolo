// Il banco dei gesti: attori veri (scheletro, giacca, mani) mossi in Node, senza schermo. Lo usano gesti-vivi.mjs e i fogli.
// `radice` è la cartella di cui si carica src: quella di adesso o una copia vecchia, per il prima e dopo con la stessa scena.
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve, join } from 'node:path'
import * as T from 'three'
registerHooks({ load(url, o, next) { const r = next(url, o); if (!url.includes('/src/') || url.includes('node_modules') || !r.source) return r; return { ...r, source: r.source.toString().replaceAll('import.meta.env.BASE_URL', "'http://locale/'") } } })
globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 8, height: 8, close() {} }); globalThis.ProgressEvent = class {}; globalThis.matchMedia = () => ({ matches: false }); globalThis.Path2D = class {}; globalThis.Worker = class { postMessage() {} }
globalThis.fetch = async (p) => new Response(await readFile('public' + new URL(p.url ?? p, 'http://locale/').pathname))
const dati = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), sfuma = () => ({ addColorStop() {} })
const penna = new Proxy({ measureText: () => ({ width: 40 }), createImageData: dati, getImageData: (x, y, w, h) => dati(w, h), createLinearGradient: sfuma, createRadialGradient: sfuma }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { fonts: { load: async () => {} }, createElement: () => ({ getContext: () => penna, style: {} }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) }
T.TextureLoader.prototype.load = function (url, cb) { const t = new T.Texture({ width: 8, height: 8 }); queueMicrotask(() => cb?.(t)); return t }

export async function banco(radice = '.') {
  const usa = (n) => import(pathToFileURL(resolve(join(radice, 'src', n + '.js'))))
  const { atletiPronti } = await usa('atleta'); await atletiPronti
  const [{ Compagnia, Attore }, { Comparsa }, { PERSONE, PASSANTI }, K, mani] = await Promise.all(['attori', 'comparse', 'personaggi', 'persone-corpo', 'mani'].map(usa)); await mani.carica(); await K.caricaCorpi()
  // qui contano le ossa: vestiti e zaini non si cuciono (era un minuto di sartoria), lo scheletro, le mani e le pose sono quelli del gioco
  const { CorpoAttore } = await usa('corpo-attore'), { Sciatore } = await usa('sciatore'); Sciatore.prototype.metti = function () { return this.zaino }
  CorpoAttore.nasce = async (a, m) => { const o = new CorpoAttore(a, m.persone); a.s.zaino.visible = false; a.s.atleta.gruppo.add(o.g); return o }
  const mondo = { altezza: () => 0, normale: () => new T.Vector3(0, 1, 0), scena: new T.Scene(), persone: { righe: Array.from({ length: 30 }, (_, i) => i), mat: { m: new T.MeshBasicMaterial(), d: new T.MeshBasicMaterial() } } }
  const chiE = (id) => PERSONE[id] ?? PASSANTI.find((p) => p.id === id)
  /** Attori pronti per queste persone, davanti a chi gioca. */
  async function scena(L) {
    const C = L.map(([id, o = {}]) => new Comparsa(chiE(id), { guarda: 'tu', ...o })), camera = { position: new T.Vector3(0, 1.6, 0) }, tu = { x: 0, z: 0 }, G = new Compagnia(mondo), A = []
    for (const c of C) { const a = new Attore(c.chi, mondo); await a.fatto; if (!a.pronto || !a.corpo) throw new Error('attore senza corpo: ' + c.chi.id); a.pronto = true; G.attori.set(c.chi.id, a); A.push(a) }
    return { C, A, G, camera, tu, passo(dt) { for (const c of C) c.passo(dt); G.passo(dt, C, camera, tu, 9); for (const a of A) a.s.gruppo.updateMatrixWorld(true) } }
  }
  return { usa, scena, K, mondo, T, chiE }
}
