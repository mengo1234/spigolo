// Il banco delle prove di prossimità: la gente vera del paese (persone.js, gente-paese.js, movimenti.js) su un piazzale finto, senza disegnare niente.
// L'aggancio in persone.js è di altri: qui si prova la riga proposta nel diario, applicata al volo. `aggancio: false` fa vedere il gioco com'è oggi.
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Group, PerspectiveCamera, Vector3 } from 'three'
export const RIGA = ['d.recita(p, dt, this); return }', '(globalThis.__senza ? d.recita(p, dt, this) : Prossimo.recita(this, p, dt)); return }']
/** Chi sta ai rifugi non ha un copione: per le voci che girano (dicerie-segni.js) serve questa, nello stesso file. */
export const RIFUGI = ['if (!this.riparo.pensa(p, h)) this.vive(p, h) }', 'if (!this.riparo.pensa(p, h)) { this.vive(p, h); if (!globalThis.__senza) Prossimo.presenza(this, p, h) } }']
export let giaDentro = false
registerHooks({ load(url, o, poi) {
  const r = poi(url, o); if (!url.endsWith('/src/persone.js')) return r; let s = r.source.toString()
  if (/Prossimo\.recita/.test(s)) { giaDentro = true; const [a, b] = ['Prossimo.recita(this, p, dt)', 'Prossimo.presenza(this, p, h)']; if (!s.includes(a) || !s.includes(b)) throw new Error('in persone.js gli agganci sono cambiati')
    return { ...r, source: s.replace(a, `(globalThis.__senza ? d.recita(p, dt, this) : ${a})`).replace(b, `if (!globalThis.__senza) ${b}`) } } // solo qui: per il confronto con com’era
  if (!s.includes(RIGA[0])) throw new Error('in persone.js la riga da agganciare è cambiata'); return { ...r, source: `import * as Prossimo from './prossimita.js'\n` + s.replace(RIGA[0], RIGA[1]).replace(RIFUGI[0], RIFUGI[1]) }
} })
const { Persone, Persona, Gruppo, QUALITA } = await import('../src/persone.js'), { GentePaese } = await import('../src/gente-paese.js'), { caricaCorpi } = await import('../src/persone-corpo.js')
export const { TRACCIA, statoDi, mondoDi, tratti } = await import('../src/prossimita.js'), { B } = await import('../src/movimenti.js'), { vivo } = await import('../src/vivo.js')
const rete = globalThis.fetch; try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await caricaCorpi() } finally { globalThis.fetch = rete }
const no = () => {}
export const gradi = (a) => Math.atan2(Math.sin(a), Math.cos(a)) * 180 / Math.PI
/** recita: { i: (p, dt, vera, t) } sostituisce il copione dell'i-esima. chi: righe come in gente-paese.js più { k: 'sta' | 'vai' | 'fila', strada, x, z, giro }. muri: [x0, x1, z0, z1]. */
export function piazza({ chi, recita = null, sci = false, muri = [], neve = [], hz = 60, aggancio = true, seme = 7, Q = QUALITA.ultra }) {
  let n = seme >>> 0; Math.random = () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296
  const inMuro = (x, z, r = 0) => muri.some((m) => x > m[0] - r && x < m[1] + r && z > m[2] - r && z < m[3] + r)
  const P = Object.assign(Object.create(Persone.prototype), { Q, mondo: { pedone: { attivo: !sci } }, t: 0, lanciNeve: { passo: no }, riparo: { passo: no, gesto: no, pensa: no, entra: no, porte: () => [] }, cose: { guarda: no, nascondi: no, metti: no, lascia: no }, orme: { passo: no, piedi: no }, sfuse: { M: {}, passo: no, portaAddosso: no, travolge: no, lancia: no, addosso: no }, schizzi: { passo: no, butta: no }, fumo: { passo: no, sbuffa: no }, ordine: [], conti: [0, 0, 0, 0], coda: [], righe: [], costruisci: no })
  const G = new Group(), g = new Gruppo(P, { G, nome: 'paese', suolo: () => 0, ostacoli: [] }); g.pronto = true; g.maglia[2] = {}; g.maglia[3] = {}; P.gruppi = [g]
  const V = Object.assign(Object.create(GentePaese.prototype), { ox: 0, oz: 0, file: new Map(), gruppo: g, capo: P, S: { giro: 0 }, P: { tipo: (x, z) => (inMuro(x, z) ? 0 : neve.some((m) => x > m[0] && x < m[1] && z > m[2] && z < m[3]) ? 1 : 5) }, paese: { traffico: { t: 0, arriva: () => false, auto: [] } }, mete: {} })
  P.mondo.paese = { gente: V, muro: (x, z) => inMuro(x, z, 0.3) }; V.sportello = (k, d) => [k * 1.4, -4 + d]
  chi.forEach((q, i) => { const d = { tipo: 'sciatore', ruolo: 'attesa', passo: 1.2, fa: 'sta', sul: true, x: 0, z: 0, giro: 0, ...q, cose: [], recita: (p, dt, eng) => (recita?.[i] ? recita[i](p, dt, (p, dt) => V.recita(p, dt, eng), P.t) : V.recita(p, dt, eng)), assente: () => true }; const p = new Persona(g, d, q.seme ?? 17 * i + 3); p.riga = i; if (q.sci) for (const _ of [0, 1]) p.cose.push({ h: { v: {} }, lato: 'X', tipo: 'scio' }); p.maglie = [{ geometry: {}, visible: false, userData: {} }, { userData: {} }]; p.liv = 1; p.m.entrato = p.m.insieme = true; p.m.n = 0; p.m.f = 0; p.m.piano = [q.k === 'vai' ? { k: 'vai' } : q.k === 'fila' ? { k: 'fila' } : { k: 'sta', t: 1e9, fa: q.fai }, { k: 'sta', t: 1e9 }]; if (q.k === 'fila') { const L = V.file.get(0) ?? []; L.push(p); V.file.set(0, L); Object.assign(p.m, { sp: 0, via: [[0, 0], [0, 0]], k: 0, servito: -1e9 }) } if (q.k === 'vai') { p.m.via = q.strada; p.m.k = 0 } g.gente.push(p) })
  const camera = new PerspectiveCamera(65, 16 / 9, 0.1, 200); camera.position.set(0, 6, 14); camera.lookAt(0, 0, 0); camera.updateMatrixWorld()
  globalThis.__senza = !aggancio; const eroe = new Vector3(0, 0, 40), dt = 1 / hz
  return { P, g, V, eroe, dt, inMuro, p: g.gente[0], di: (i) => g.gente[i],
    /** f(t) → [x, z] dove sei; ogni(p, t) a ogni fotogramma. */
    va(secondi, f, ogni = no) { globalThis.__senza = !aggancio; const N = Math.round(secondi * hz); for (let i = 0; i < N; i++) { const t = (i + 1) * dt, q = f(t, this); if (q) { eroe.x = q[0]; eroe.z = q[1] } P.passo(dt, camera, eroe); ogni(this.p, t) } return this } }
}
/** Quanto la testa è voltata, in gradi, rispetto ai piedi; e di quanto sbaglia rispetto a te. */
export const testa = (p) => p.corpo.X[B.ty] + p.corpo.X[B.sy]
export const occhi = (p) => testa(p) + p.corpo.X[B.gx]
export const versoTe = (p, e) => gradi(Math.atan2(e.x - p.corpo.x, e.z - p.corpo.z) - p.corpo.giro)
export const lontano = (p, e) => Math.hypot(e.x - p.corpo.x, e.z - p.corpo.z)

const OSSA = ['Head', 'Spine2', 'L_Hand', 'R_Hand', 'L_Forearm', 'R_Forearm', 'L_UpperArm', 'R_UpperArm', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot'], PT = {}
/** I corpi veri: quanto passa fra l'asse del tuo corpo e l'osso più vicino di p, e fra l'asse e gli sci che porta (dove sono davvero). Il tuo petto è spesso 15 cm, le spalle larghe 22. */
export function corpi(p, e) {
  const c = p.corpo; let ossa = 9, quale = '', sci = 9; for (const n of OSSA) { try { c.posa.punto(PT, n) } catch { continue } const l = Math.hypot(PT.x - e.x, PT.z - e.z); if (l < ossa) { ossa = l; quale = n } }
  const q = p.m.sci === 'spalla' && p.m.sciTetto?.[1]; if (q?.su) { const s = Math.sin(c.giro), k = Math.cos(c.giro), f = Math.cos(q.su); for (let i = -10; i <= 10; i++) { const l = 0.084 * i, y = q.y - l * Math.sin(q.su); if (y - e.y < 1.85) sci = Math.min(sci, Math.hypot(q.x + s * f * l - e.x, q.z + k * f * l - e.z)) } }
  return { ossa, quale, sci }
}
const fra = (a, b) => Math.hypot(a.corpo.x - b.corpo.x, a.corpo.z - b.corpo.z)
/** Fa girare e misura tutti: scelte di ognuno, scatti di testa, muri, distanze fra loro. */
export function caso(o, secondi, f, ogni) {
  TRACCIA.attiva = true; TRACCIA.max = 4000; TRACCIA.righe.length = 0; const b = piazza(o), L = b.g.gente, R = { b, min: 9, coppia: 9, muro: 0, giri: 0 }, h = []; let k = 0
  b.va(secondi, f, (_, t) => { k++; L.forEach((p, i) => { if (p.rif.stato !== 'festa') { h[i] = undefined; return } R.min = Math.min(R.min, lontano(p, b.eroe)); if (b.inMuro(p.corpo.x, p.corpo.z, 0.15)) R.muro++; const a = testa(p); if (h[i] !== undefined && k > 5) R.giri = Math.max(R.giri, Math.abs(a - h[i]) / b.dt); h[i] = a; for (let j = 0; j < i; j++) R.coppia = Math.min(R.coppia, fra(p, L[j])) }); ogni?.(b, t, R) })
  const nome = (i) => `paese/${L[i].seme}/${L[i].d.tipo}`; R.di = (i) => TRACCIA.righe.filter((r) => r.chi === nome(i)).map((r) => ({ ...r })); R.scelte = (i) => R.di(i).map((r) => r.scelta); TRACCIA.attiva = false; if (process.argv[2] === 'traccia' && o.hz === 60) console.table(TRACCIA.righe.map(({ t, chi, dist, da, scelta, perche, tensione }) => ({ t, chi, dist, da, scelta, perche, tensione }))); return R
}
