// Quanto è chino chi scia: node prove/postura.mjs [gente|tu] [--misura]. Gradi rispetto alla verticale del pendio, dal corpo vero.
// busto = dal bacino alla base del collo; bacino = inclinazione dell'osso; collo = di quanto sporge rispetto al busto; viso = dove guarda (+ in basso); ginocchia = flessione.
// mani = cm davanti al petto; peso = cm fra il baricentro (stimato dai segmenti) e la caviglia, + avanti.
import assert from 'node:assert/strict'
import { Vector3, Quaternion } from 'three'
const G = 180 / Math.PI, V = () => new Vector3(), quale = process.argv[2]?.startsWith('--') ? undefined : process.argv[2], misura = process.argv.includes('--misura')
const PESI = [['Pelvis', .14], ['Spine1', .16], ['Spine2', .2], ['Head', .08], ['L_Thigh', .05], ['R_Thigh', .05], ['L_Calf', .08], ['R_Calf', .08], ['L_Foot', .05], ['R_Foot', .05], ['L_Forearm', .03], ['R_Forearm', .03]]
/** p(osso) → punto, q(osso) → rotazione rispetto al riposo; avanti = +1 se il davanti è +z. */
export function angoli(p, q, avanti = 1) {
  const pelvi = p('Pelvis'), collo = p('Neck'), testa = p('Head'), incl = (a, b) => Math.atan2((b.z - a.z) * avanti, b.y - a.y) * G, guarda = V().set(0, 0, avanti).applyQuaternion(q('Head')), su = V().set(0, 1, 0).applyQuaternion(q('Pelvis'))
  const gin = ['L_', 'R_'].map((l) => p(l + 'Calf').clone().sub(p(l + 'Thigh')).angleTo(p(l + 'Foot').clone().sub(p(l + 'Calf'))) * G), petto = p('Spine2'), M = (a) => a.reduce((x, y) => x + y, 0) / a.length
  let c = 0, w = 0; for (const [o, k] of PESI) { c += p(o).z * k; w += k }
  const busto = incl(pelvi, collo)
  return { busto, bacino: Math.atan2(su.z * avanti, su.y) * G, collo: incl(collo, testa) - busto, viso: -Math.asin(guarda.y) * G, ginocchia: M(gin), mani: (M(['L_Hand', 'R_Hand'].map((o) => p(o).z)) - petto.z) * avanti * 100, peso: (c / w - (p('L_Foot').z + p('R_Foot').z) / 2) * avanti * 100 }
}
const media = (L) => Object.fromEntries(Object.keys(L[0]).map((k) => [k, Math.round(L.reduce((a, b) => a + b[k], 0) / L.length)]))
export const CARATTERI = { imbranato: 0, prudente: 0, curioso: 1, tranquillo: 1, testardo: 1, giocoliere: 1, esperto: 2, garista: 2, velocista: 2, bimbo: 0 }, PASSI = [['ferma', 0], ['piano', 3], ['media', 7], ['veloce', 11]]
export async function gente(quanti = 8) {
  const { sciatore } = await import('./figurante-pista.mjs'), { arcoPista } = await import('./arco-pista.mjs'), { AltriSciatori } = await import('../src/gente-pista.js'), { INDICE } = await import('../src/persone-corpo.js'), A = AltriSciatori.prototype, finto = Object.assign(Object.create(A), { t: 0, gesti: () => {} }), leggi = (o) => angoli((s) => o.P.punto(V(), s), (s) => new Quaternion().fromArray(o.P.R, INDICE[s] * 4)), out = [], gobbi = []
  for (const tavola of [false, true]) for (const [tipo, liv] of Object.entries(CARATTERI)) { if (tavola && !['tranquillo', 'esperto'].includes(tipo)) continue
    for (const [nome, v] of PASSI) { const L = []; for (let i = 0; i < quanti; i++) {
      const { o, n, vai } = sciatore(i * 7 + 3, liv, tavola, tipo === 'bimbo' ? 'bimbo' : 'sciatore'); n.tipo = tipo; n.vc = v; n.g.rotation.x = v ? .2 : 0; n.maglie.push(...[0, 1].map(() => ({ morphTargetInfluences: [] }))); if (!v) { n.stato = 'fermo'; n.forma = 'ferma'; n.fai = 'guarda'; n.fermo = true; n.pesi = new Float32Array(15); n.t = 9 }
      const mio = []; for (let f = 0; f < 150; f++) { if (!v) { finto.muoviFermo(n, 1 / 30); vai(1 / 30); if (f > 60 && f % 6 === 0) mio.push(leggi(o)); continue } const uovo = v && liv === 2 ? (tipo === 'velocista' ? .95 : .55) * .4 * (v > 9 ? 1 : 0) : 0
        if (v > 5 && !tavola) { const a = arcoPista(liv, f / 30 + i, .7); Object.assign(n, a.n, { vc: v, tipo }); const m = [...a.mosse]; m[3] = Math.max(m[3] ?? 0, uovo); A.muovi(n, ...m) } else A.muovi(n, 0, 0, liv === 0 && v ? .5 : 0, uovo, {}); vai(1 / 30); if (f > 60 && f % 6 === 0) mio.push(leggi(o)) }
      const m = media(mio); L.push(m); gobbi.push({ tipo, nome, i, busto: m.busto, viso: m.viso }) }
      const b = L.map((m) => m.busto); out.push({ chi: tipo + (tavola ? ' tavola' : ''), passo: nome, ...media(L), 'busto da-a': Math.min(...b) + '…' + Math.max(...b) }) } }
  return { out, gobbi }
}
/** Chi gioca con le levette: comandi veri, anima vera, scheletro vero. proposte = con le righe di prove/spigolo-cadute-agganci.mjs. */
export async function tua(proposte) {
  if (proposte) { const { registerHooks } = await import('node:module'), { aggancia } = await import('./spigolo-cadute-agganci.mjs'); registerHooks({ load(url, o, next) { const r = next(url, o); return /\/src\/anima\.js$/.test(url) ? { ...r, source: aggancia('anima.js', r.source.toString()) } : r } }) }
  const { tu } = await import('./giocatore-nodo.mjs'), { Anima } = await import('../src/anima.js'), { misura: comandi } = await import('../src/comandi.js'), { BRACCIA } = await import('../src/sciatore.js'), out = [], N = V().set(0, 1, 0), mondo = { altezza: () => 0, normale: () => N.clone() }
  for (const [chi, L, altro] of [['dritto', { x: 0, y: 0 }], ['curva', { x: .7, y: 0 }], ['levetta avanti', { x: 0, y: 1 }], ['uovo', { x: 0, y: 1 }, { uovo: 1 }], ['frena', { x: 0, y: -.7 }]]) for (const [nome, v] of PASSI) { if (chi !== 'dritto' && v < 5) continue
    const anima = new Anima(), mio = [], d = { v, spigolo: 0, attrezzo: 'sci', gradi: 15, raccolto: altro?.uovo ?? 0, racchette: { forza: 0, moto: 0 } }; anima.gioco = true
    for (let f = 0; f < 90; f++) { const m = comandi(L, d, { t: f / 30, ...altro }); d.spigolo += (m.gambe * 1.5 - d.spigolo) * .1
      const p = { ...anima.passo({ leva: true, spigolo: d.spigolo, piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: 1, braccia: BRACCIA }, d, 1 / 30), rotta: 0, spazza: chi === 'frena' ? .7 : 0 }
      tu.applica(p); tu.colloca(0, 0, mondo, 0); if (f > 50 && f % 6 === 0) { const W = tu.atleta.W; mio.push(angoli((o) => W[o].p, (o) => W[o].D, -1)) } }
    out.push({ chi: 'tu, ' + chi, passo: nome, ...media(mio) }) }
  return out
}
const tabella = (out) => { console.log('| ' + Object.keys(out[0]).join(' | ') + ' |'); for (const r of out) console.log('| ' + Object.values(r).join(' | ') + ' |') }
if (process.argv[1]?.endsWith('postura.mjs')) {
  if (quale === 'tu') tabella(await tua(!process.argv.includes('--comera')))
  else {
    const { out, gobbi } = await gente(); tabella(out); if (!misura) {
      const { gobbo } = await import('../src/stile-pista.js'); let g = 0; for (let i = 0; i < 800; i++) if (gobbo({ i, tipo: 'tranquillo' })) g++
      console.log('gobbi per stile:', (g / 8).toFixed(1) + '%'); assert(g > 40 && g <= 100, 'gobbi per stile: al massimo uno su otto')
      for (const r of out) { const sci = !r.chi.includes('tavola'); if (r.passo === 'ferma') assert(r.busto < 14, r.chi + ' fermo è chino'); if (sci && r.passo === 'piano') assert(r.busto < 17, r.chi + ' piano è chino'); if (r.passo === 'media') assert(r.busto < 22, r.chi + ' è chino'); assert(r.busto < 34 && r.viso < 14 && r.mani > 5 && Math.abs(r.peso) < 12, r.chi + ' ' + r.passo) }
      console.log('Postura in pista: tutti dritti quanto basta')
    }
  }
}
