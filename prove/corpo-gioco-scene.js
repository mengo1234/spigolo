// Curve e lanci veri in partita, coi comandi della leva: prove/corpo-gioco.mjs li aggiunge a prove/atterraggi-scene.js.
import { misura } from '/src/comandi.js'
import { disegnabile } from '/src/guardia.js'
const { D, passi, via, posto, scatto, daQui } = SCENE, C = () => __s.S.R.extra.giochi.cubi
let ora = {}
const comanda = () => { __s.S.pilota = (d) => misura({ x: ora.gira ?? 0, y: ora.y ?? 0 }, d, { t: performance.now(), usa: !!ora.usa }) }
function* pronto(attrezzo) {
  comanda(); ora = {}; via(posto('pista', [0.2, 0.42], 90), 11, attrezzo); const T = () => __s.scena.tu, si = () => (attrezzo !== 'tavola' || (T().tavola3d?.pronta && T().tavola3d.lama.visible)) && disegnabile(T().gruppo), t0 = Date.now()
  for (let i = 0; i < 110 && (i < 14 || !si()); i++) { passi(2); scatto(''); yield { aspetta: 400 } } // gli attrezzi arrivano nel tempo vero, e solo se si disegna
  yield scatto(`${attrezzo}: tutto disegnabile ${si()} dopo ${((Date.now() - t0) / 1000).toFixed(0)} s, in coda ${__s.scena.guardia?.fila?.length ?? '?'}`)
  if (!si()) { const N = []; T().gruppo.traverse((o) => { if (o.material && !Array.isArray(o.material) && !disegnabile(o)) N.push(o.name || o.material.name || o.type) }); console.warn('non disegnabili:', N.slice(0, 12).join(', '), '· tavola', !!T().tavola3d?.pronta, !!T().tavola3d?.lama?.visible) }
  via(posto('pista', [0.2, 0.42], 90), 11, attrezzo); passi(20)
}
const fianco = (dice) => daQui([0.9, 3.4, 1.2], [0.3, 0, 0.95], dice, 44)
function* lancio(attrezzo) {
  yield* pronto(attrezzo); C().dai('palla'); for (let i = 0; i < 240 && !(C().palla.pronta && C().ho?.t > 0.5); i++) passi(1); yield fianco(`${attrezzo}: palla pronta`)
  const quante = C().ho?.n, volo = C().palle.length; C().ho.t = 7; passi(1) /* la prova gira come dimostrazione: lì tira da sola quando la tiene da un po' */; let n = 1, partita = 0
  for (const t of [0.06, 0.12, 0.18, 0.25, 0.3, 0.36, 0.46, 0.7, 1.15]) { while (n / 60 < t) { passi(1); n++; if (!partita && C().palle.length > volo) partita = n / 60 } yield fianco(`${attrezzo} ${t.toFixed(2)} s, in volo ${C().palle.length}`); if (t === 0.18 || t === 0.3) yield scatto(`${attrezzo} ${t} nel gioco`) }
  console.warn(`${attrezzo}: palle ${quante} -> ${C().ho?.n ?? 0}, partita dopo ${partita.toFixed(2)} s`); yield fianco(`${attrezzo}: palle ${quante} -> ${C().ho?.n ?? 0}, partita dopo ${partita.toFixed(2)} s`)
}
function* curve(attrezzo) { yield* pronto(attrezzo); for (let i = 0; i < 9; i++) { ora = { gira: 0.8 * Math.sign(Math.sin((i * 0.3 + 0.01) * 2.6)) }; passi(18); yield daQui([1.6, -3.4, 1.3], [0, 0.6, 0.9], `${attrezzo} curva ${(i * 0.3).toFixed(1)}`, 44) } ora = {} }
Object.assign(SCENE.altre, { 'sci-lancio': () => lancio('sci'), 'tavola-lancio': () => lancio('tavola'), 'sci-curve': () => curve('sci'), 'tavola-curve': () => curve('tavola') })
window.TRICK_PRONTI = true
