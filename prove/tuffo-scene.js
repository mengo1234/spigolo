// Il tuffo dall'alto nella partita vera (src/tuffo.js), un fotogramma ogni decimo dalla camera del gioco (numeri pari) e di fianco (dispari). Si aggiunge a prove/atterraggi-scene.js.
import { misura } from '/src/comandi.js'
const { D, M, passi, via, posto, scatto, daQui } = SCENE
const LEVE = {
  testa: (t) => [0, t > 1.7 ? 1 : 0],
  apre: (t) => (t < 1.5 ? [0, 0] : t < 2.9 ? [0, 1] : t < 4.1 ? [0, -1] : t < 5.2 ? [1, 0] : [-1, 0]),
  piedi: () => [0, 0],
}
let leva = LEVE.piedi
/** Di fianco, alla sua altezza: daQui misura le quote dalla neve, qui si tolgono. */
function fianco() {
  const d = D(), c = Math.cos(d.rotta), l = Math.sin(d.rotta), su = (q, a) => d.y + a - M().altezza(d.x + c * q, d.z + l * q)
  return daQui([0, 5.6, su(5.6, 1.2)], [0, 0, su(0, 0.86)], undefined, 34)
}
function* tuffo(attrezzo, quale, alto, da = 1.1, fino = 9) {
  leva = LEVE[quale]; __s.S.pilota = (d) => { const [x, y] = d.aria ? leva(d.aria) : [0, 0]; d.carica = 0; return misura({ x, y }, d, { t: performance.now(), carica: 0 }) }
  via(posto('pista', [0.2, 0.42], 90), 13, attrezzo); const d = D()
  { const T = () => __s.scena.tu, pronta = () => attrezzo !== 'tavola' || (T().tavola3d?.pronta && T().tavola3d.lama.visible); for (let i = 0; i < 60 && (i < 14 || !pronta()); i++) { passi(2); scatto(''); yield { aspetta: 250 } } }
  via(posto('pista', [0.2, 0.42], 90), 13, attrezzo); passi(6); d.y += alto; d.vy = 0; d.aria = 1 / 60; d.alto = 0; __s.scena.salta = true
  let ultimo = da - 0.1, giu = 0; const scrive = () => `aria ${d.aria.toFixed(2)} · giù ${(-d.vy).toFixed(0)} m/s · testa ${(d.tuffo?.testa ?? 0).toFixed(2)} · alto ${(d.y - d.terreno(d.x, d.s)).toFixed(0)} m${d.caduta ? ' · ' + d.caduta.causa : ''}`
  for (let n = 0; n < 1200 && giu < 1.3; n++) {
    passi(1); if (!d.aria) giu += 1 / 60; const t = d.aria || 0, ora = d.aria ? t : 100 + giu; if (d.aria && t > fino) break
    if (ora >= ultimo + 0.1 - 0.004 || (!d.aria && ultimo < 100)) { ultimo = ora; yield scatto(scrive()); yield fianco() }
  }
}
Object.assign(SCENE.altre, { 'sci-testa': () => tuffo('sci', 'testa', 110), 'sci-apre': () => tuffo('sci', 'apre', 400, 1.4, 6.4), 'sci-piedi': () => tuffo('sci', 'piedi', 42, 1), 'tavola-testa': () => tuffo('tavola', 'testa', 110) })
window.TRICK_PRONTI = true
