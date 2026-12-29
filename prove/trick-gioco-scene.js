// I salti di prove/trick-gioco.mjs: nella partita vera, in pista, coi comandi della leva. Si aggiunge a prove/atterraggi-scene.js.
import { misura } from '/src/comandi.js'
import { TRICK } from '/src/trick.js'
import { TRICK_TAVOLA } from '/src/trick-tavola.js'
import { direzione } from '/src/trick-leva.js'
const { D, passi, via, posto, scatto, daQui } = SCENE, FIN = 1 / 60
let ora = null
const comanda = () => { __s.S.pilota = (d) => { const o = ora ?? {}, t = o.presa && direzione(o.presa); d.carica = d.aria ? 0 : o.carica ?? 0; return misura({ x: o.gira ?? 0, y: 0 }, d, { t: performance.now(), carica: d.carica, trick: { giu: !!t, x: t?.[0] ?? 0, y: t?.[1] ?? 0 } }) } }
/** Carica, stacco, figura, atterraggio: a ogni momento una foto dalla camera del gioco e una di fianco. */
function* volo(attrezzo, presa, gira, spinta = 6.4) {
  comanda(); ora = {}; via(posto('pista', [0.2, 0.42], 90), 13, attrezzo); const d = D(), nome = presa?.nome ?? presa?.id ?? 'giro'
  { const T = () => __s.scena.tu, pronta = () => (attrezzo === 'tavola' ? T().tavola3d?.pronta && T().tavola3d.lama.visible : true); for (let i = 0; i < 60 && (i < 14 || !pronta()); i++) { passi(2); scatto(''); yield { aspetta: 400 } } } // gli attrezzi arrivano nel tempo vero, e solo se si disegna
  via(posto('pista', [0.2, 0.42], 90), 13, attrezzo); passi(30); let c = 0; passi(32, () => { ora.carica = c = Math.min(1, c + FIN * 2.1) }); yield daQui([0.6, 3.6, 1.2], [0.4, 0, 0.8], `${nome}: carica`, 44)
  d.spinta = spinta; ora = { gira }; let visto = null
  for (const t of [0.1, 0.3, 0.55, 0.8, 1.05]) { while (d.aria < t) { ora = { gira: d.aria < 0.85 ? gira : 0, presa: d.aria > 0.2 && d.aria < 0.9 ? presa : null }; passi(1); if (!d.aria && t > 0.2) break } if (!d.aria) break; visto = d.trick?.t?.id ?? visto; const su = d.y - d.terreno(d.x, d.s); yield daQui([0.4, 3.6, su + 0.9], [0.2, 0, su + 0.7], `${nome} ${d.aria.toFixed(2)} s`, 44); if (t === 0.55) yield scatto(`${nome}: nel gioco`) }
  ora = {}; let n = 0; while (d.aria && n++ < 200) passi(1); passi(1); yield daQui([0.4, 3.6, 1.1], [0.2, 0, 0.8], `${nome}: tocca`, 44); passi(8); yield daQui([0.4, 3.6, 1.1], [0.2, 0, 0.8], `${nome}: assorbe`, 44); passi(26); yield daQui([0.4, 3.6, 1.1], [0.2, 0, 0.8], `${nome}: via (${visto ?? 'nessuna figura'}, ${d.caduta ? 'caduto' : 'in piedi'})`, 44)
}
const sci = Object.fromEntries(TRICK.map((t) => [t.id, t])), tav = Object.fromEntries(TRICK_TAVOLA.map((t) => [t.id, t]))
Object.assign(SCENE.altre, { 'sci-grab': () => volo('sci', sci.grab, 0), 'sci-giro': () => volo('sci', null, 1), 'tavola-method': () => volo('tavola', TRICK_TAVOLA.find((t) => t.presa === 'method'), 0), 'tavola-indy': () => volo('tavola', TRICK_TAVOLA.find((t) => t.presa === 'indy'), 0) })
window.TRICK_PRONTI = true
