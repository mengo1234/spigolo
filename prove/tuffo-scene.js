// Il tuffo dall'alto nella partita vera (src/tuffo.js), un fotogramma ogni decimo dalla camera del gioco (numeri pari) e di fianco (dispari). Si aggiunge a prove/atterraggi-scene.js.
import { misura } from '/src/comandi.js'
const { D, M, passi, via, posto, scatto, daQui } = SCENE
const LEVE = {
  testa: (t) => [t > 3.4 && t < 4 ? 1 : t > 4 && t < 4.5 ? -1 : 0, t > 1.7 ? 1 : 0],
  apre: (t) => (t < 1.5 ? [0, 0] : t < 2.9 ? [0, 1] : t < 4.1 ? [0, -1] : t < 5.2 ? [1, 0] : [-1, 0]),
  piedi: () => [0, 0],
}
let leva = LEVE.piedi
/** Di fianco, alla sua altezza: daQui misura le quote dalla neve, qui si tolgono. */
function fianco() {
  const d = D(), c = Math.cos(d.rotta), l = Math.sin(d.rotta), su = (q, a) => d.y + a - M().altezza(d.x + c * q, d.z + l * q)
  return daQui([0, 5.6, su(5.6, 1.2)], [0, 0, su(0, 0.86)], undefined, 34)
}
/** Un ciglio vero della montagna: si arriva in piano con gli sci e davanti manca la terra. Prova la parabola di chi esce a 15 m/s; tipo dice dove si atterra. */
const cigli = {}
function ciglio(tipo) {
  if (cigli[tipo]) return cigli[tipo]; const m = M(), P = m.paesaggio, p = {}, trovati = []
  // prima solo la parabola, a passi larghi; gli alberi si cercano dopo e solo sui voli più lunghi: a cercarli ovunque il Mac restava fermo e perdeva la scheda video
  const arco = (q, t) => [q.x + q.c * 15 * t, q.z + q.l * 15 * t, q.h + 4 * t - 4.9 * t * t]
  for (let x = m.min[0] + 200; x < m.max[0] - 200; x += 32) for (let z = m.min[1] + 200; z < m.max[1] - 200; z += 32) { const h = m.altezza(x, z); for (let k = 0; k < 8; k++) {
    const r = k * Math.PI / 4, c = Math.sin(r), l = -Math.cos(r); if (h - m.altezza(x + c * 26, z + l * 26) < 22) continue
    const dietro = m.altezza(x - c * 14, z - l * 14) - h; if (dietro < -1.5 || dietro > 11) continue
    const q = { x, z, r, c, l, h, t: 0.2 }; for (; q.t < 9; q.t += 0.2) { const [X, Z, Y] = arco(q, q.t); if (Y <= m.altezza(X, Z)) break }
    if (q.t > 2.4) trovati.push(q)
  } }
  trovati.sort((a, b) => b.t - a.t)
  const solito = tipo === 'fonda' && trovati.find((q) => Math.hypot(q.x - 342, q.z - 1560) < 3 && Math.cos(q.r) < -0.9) // sempre lo stesso ciglio, se c'è ancora: finisce contro un masso e le foto si confrontano
  const scelto = solito || trovati.find((q) => {
    const [X, Z] = arco(q, q.t), sasso = P.roccia(X, Z); if (!(tipo === 'roccia' ? sasso > 0.5 : sasso < 0.15 && m.piste.vicina(X, Z, p).margine < -9) || m.urto(q.x, q.z)) return false
    for (let t = 0.2; t < q.t; t += 0.1) { const [A, B, Y] = arco(q, t); if (Y - m.altezza(A, B) < 26 && m.urto(A, B)) return false } return true })
  console.warn(`cigli ${tipo}: ${trovati.length} oltre 2,4 s; scelto ${scelto ? scelto.t.toFixed(1) + ' s' : 'nessuno'}`)
  return (cigli[tipo] = scelto ?? trovati[0])
}
/** Giù da un ciglio vero, con un salto piccolo. */
function* dalBordo(quale, tipo, soloTerra) {
  leva = quale; __s.S.pilota = (d) => { const [x, y] = d.aria ? leva(d.aria) : [0, 0]; d.carica = 0; return misura({ x, y }, d, { t: performance.now(), carica: 0 }) }
  const q = ciglio(tipo), P = [q.x - Math.sin(q.r) * 9, q.z + Math.cos(q.r) * 9, q.r]; console.warn(`${quale} a ${P.map((v) => v.toFixed(1)).join(' ')}`)
  // il posto nuovo si prepara un poco per volta: tutto in un colpo il Mac perdeva la scheda video
  for (let i = 0; i < 14; i++) { via(P, 15); yield { aspetta: 600 }; const I = __s.scena.r.info; if (i < 4) console.warn(`${i} disegni ${I.render.calls} triangoli ${I.render.triangles} forme ${I.memory.geometries} figure ${I.memory.textures}`) } via(P, 15)
  passi(30); const d = D(); d.spinta = 4; passi(1)
  if (soloTerra) { for (let n = 0; n < 900 && d.aria; n++) passi(1); for (let k = 0; k < 9; k++) { passi(k ? 15 : 6); yield scatto(`masso, a terra da ${(k * 0.25 + 0.1).toFixed(2)} s${d.caduta ? ' · ' + d.caduta.causa : ''}`) } return }
  yield* fotografa(d, 0.2, 12)
}
function* tuffo(attrezzo, quale, alto, da = 1.1, fino = 9) {
  leva = LEVE[quale]; __s.S.pilota = (d) => { const [x, y] = d.aria ? leva(d.aria) : [0, 0]; d.carica = 0; return misura({ x, y }, d, { t: performance.now(), carica: 0 }) }
  via(posto('pista', [0.2, 0.42], 90), 13, attrezzo); const d = D()
  { const T = () => __s.scena.tu, pronta = () => attrezzo !== 'tavola' || (T().tavola3d?.pronta && T().tavola3d.lama.visible); for (let i = 0; i < 60 && (i < 14 || !pronta()); i++) { passi(2); scatto(''); yield { aspetta: 250 } } }
  via(posto('pista', [0.2, 0.42], 90), 13, attrezzo); passi(6); d.y += alto; d.vy = 0; d.aria = 1 / 60; d.alto = 0; __s.scena.salta = true
  yield* fotografa(d, da, fino)
}
function* fotografa(d, da, fino) {
  let ultimo = da - 0.1, giu = 0; const scrive = () => `aria ${d.aria.toFixed(2)} · giù ${(-d.vy).toFixed(0)} m/s · testa ${(d.tuffo?.testa ?? 0).toFixed(2)} · alto ${(d.y - d.terreno(d.x, d.s)).toFixed(0)} m${d.caduta ? ' · ' + d.caduta.causa : ''}`
  for (let n = 0; n < 1200 && giu < 1.3; n++) {
    passi(1); if (!d.aria) giu += 1 / 60; const t = d.aria || 0, ora = d.aria ? t : 100 + giu; if (d.aria && t > fino) break
    if (ora >= ultimo + 0.1 - 0.004 || (!d.aria && ultimo < 100)) { ultimo = ora; yield scatto(scrive()); yield fianco() }
  }
}
const giu = (t) => [0, t > 1.6 ? 1 : 0], frenata = (t) => [0, t > 1.5 && t < 2.2 ? 1 : t > 2.2 ? -1 : 0]
Object.assign(SCENE.altre, { 'bordo-fonda': () => dalBordo(frenata, 'fonda'), masso: () => dalBordo(frenata, 'fonda', true), 'bordo-roccia': () => dalBordo(giu, 'roccia'), 'testa-fonda': () => dalBordo(giu, 'fonda'), 'salto-grande': () => tuffo('sci', 'testa', 9, 0.1), 'sci-testa': () => tuffo('sci', 'testa', 110), 'sci-apre': () => tuffo('sci', 'apre', 400, 1.4, 6.4), 'sci-piedi': () => tuffo('sci', 'piedi', 42, 1), 'tavola-testa': () => tuffo('tavola', 'testa', 110) })
window.TRICK_PRONTI = true
