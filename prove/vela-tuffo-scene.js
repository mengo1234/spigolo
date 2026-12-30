// La vela che si apre nel tuffo, nella partita vera: camera del gioco (numeri pari) e di fianco (dispari). Si aggiunge a prove/atterraggi-scene.js.
import { misura } from '/src/comandi.js'
const { D, M, passi, via, posto, scatto } = SCENE
const P = () => M().montagna.parapendio, sopra = (d) => d.y - M().altezza(d.x, d.z)
/** Di fianco, da un punto che segue il corpo. */
function fianco(largo) { // passa dalla ripresa del gioco: cielo, ombre e nebbia seguono la camera
  const s = __s.scena, k = s.c, prima = [k.position.clone(), k.quaternion.clone(), k.fov, s.libera], quando = s.libera
  s.libera = { applica: (c) => { const d = D(), y = d.y ?? M().altezza(d.x, d.z), a = Math.cos(d.rotta), l = Math.sin(d.rotta); c.position.set(d.x + a * largo, y + 1.8 + largo * 0.12, d.z + l * largo); c.fov = 46; c.updateProjectionMatrix(); c.lookAt(d.x, y + largo * 0.20, d.z); c.updateMatrixWorld(true) } }
  try { return scatto('') } finally { s.libera = quando; k.position.copy(prima[0]); k.quaternion.copy(prima[1]); k.fov = prima[2]; k.updateProjectionMatrix(); k.updateMatrixWorld(true) }
}
/** In dimostrazione la regia della montagna è ferma: dopo il tocco la muove la prova, se no vela e funi restano dove sono. */
function regia() { const R = M().montagna; if (P().fase) return; const S = __s.S, prima = [S.demo, S.passi]; S.demo = false; S.passi = null; try { R.passo(1 / 60, __s.scena.c) } finally { [S.demo, S.passi] = prima } }
function* apre({ testa, alto, quota, fino = 4.2, ogni = 0.15 }) {
  __s.S.pilota = (d) => { const y = d.aria && testa && d.aria > 1.7 ? 1 : 0; d.carica = 0; return misura({ x: 0, y }, d, { t: performance.now(), carica: 0 }) }
  via(posto('pista', [0.2, 0.42], 90), 13, 'sci'); for (let i = 0; i < 14; i++) { passi(2); scatto(''); yield { aspetta: 250 } }
  const R = M().montagna; if (R.A?.record) R.A.record.parapendio = { vela: 1, piegata: 1 }
  via(posto('pista', [0.2, 0.42], 90), 13, 'sci'); passi(6); const d = D(); d.y += alto; d.vy = 0; d.aria = 1 / 60; d.alto = 0; __s.scena.salta = true
  let n = 0; while (n++ < 900 && !(d.tuffo && sopra(d) <= quota)) passi(1); yield scatto(`da ${sopra(d).toFixed(0)} m a ${(-d.vy).toFixed(0)} m/s, ${P().cade(d)}`); yield fianco(11)
  const parte = P().apri(); if (!parte) { yield scatto('NON SI APRE'); return }
  let t = 0, ultimo = 0; for (let i = 0; i < 60 * fino; i++) { passi(1); regia(); t += 1 / 60; if (t >= ultimo + ogni - 0.004) { ultimo = t; const v = P().volo; yield scatto(`${t.toFixed(2)} s · ${P().fase ?? (d.caduta ? 'caduta' : 'neve')} · aperta ${(P().ap?.k ?? 1).toFixed(2)} · ${(P().ap?.g ?? 1).toFixed(1)} g · giù ${(-v.vy).toFixed(0)} m/s · alto ${sopra({ ...d, y: d.y ?? M().altezza(d.x, d.z) }).toFixed(0)} m`); yield fianco(t < 1 ? 11 : 14) } }
}
Object.assign(SCENE.altre, { 'vela-pancia': () => apre({ alto: 190, quota: 90 }), 'vela-testa': () => apre({ testa: true, alto: 330, quota: 120 }), 'vela-tardi': () => apre({ alto: 190, quota: 24, fino: 2.6 }) })
window.TRICK_PRONTI = true
