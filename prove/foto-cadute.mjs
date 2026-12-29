// Le cadute vere disegnate in Node: node prove/foto-cadute.mjs <cartella> <caso> [istanti]. Una riga per lato di ripresa, una colonna per istante.
// Con FILM=10 gli istanti sono dieci al secondo, a tempo vero e da un lato solo.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { mkdirSync } from 'node:fs'
import { Vector3 } from 'three'
import { cadi, aTerra, posaCaduta } from '../src/caduta.js'
import { maglie, png, quadro, rgb } from './disegna-nodo.mjs'
export const CASI = { lungo: ['tronco', 'veloce', 17, .45, 1], spigolo: ['fianco', 'interno', 12, .3, 1], incrocio: ['faccia', 'avanti', 10, .25, -1], urto: ['spalla', 'scontro', 13, .3, -1], arresto: ['tuffo', 'avanti', 12, .3, 1], salto: ['capriola', 'atterraggio', 14, .4, 1], scivolata: ['scivola', 'interno', 15, .45, -1], stella: ['stella', 'veloce', 17, .45, 1], inciampo: ['inciampo', 'avanti', 5, .15, 1] }
const [cartella, nome, quali] = process.argv.slice(2), [modo, causa, v, pend, lato] = CASI[nome], ISTANTI = quali ? quali.split(',').map(Number) : [.15, .31, .46, .68, 1.05, 1.52, 1.95, 2.3, 2.7, 3.1]
const film = +process.env.FILM || 0, w = film ? 360 : 400, h = film ? 300 : 340, lati = film ? [[0, 35, .38]] : [[0, 35, .38], [1, -100, .3]], dt = 1 / 60, N = new Vector3(0, 1, -pend).normalize(), mondo = { altezza: (x, z) => z * pend, normale: () => N.clone() }
let s = 7919; const caso = Math.random; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
const d = { cade: true, v, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca: .2, gelo: 0, mondo }; try { cadi(d, causa, lato) } finally { Math.random = caso }
const ARANCIO = rgb('#f08a12'), BLU = rgb('#1c3a5e'), NERO = rgb('#24272d'), PELLE = rgb('#d9a583'), ROSSO = rgb('#c8202c'), GRIGIO = rgb('#8a929c'), GIALLO = rgb('#e8b820')
const tinta = (o) => {
  const a = o.geometry.attributes
  if (a.mano) { const testa = o.skeleton.bones.map((b) => /head|neck|testa|collo/i.test(b.name)), S = a.skinIndex, P = a.skinWeight; return (i) => { let q = 0; for (let c = 0; c < 4; c++) if (testa[S.getComponent(i, c)]) q += P.getComponent(i, c); return q > .5 ? PELLE : null } } // sotto i vestiti il gioco non la disegna
  return a.disegno ? BLU : a.tipo ? ARANCIO : a.strato ? (o.isSkinnedMesh ? ROSSO : GIALLO) : a.cuci || a.grana ? NERO : GRIGIO
}
if (film) { ISTANTI.length = 0; for (let j = 0; j < 7.5 * film; j++) ISTANTI.push(j / film) }
const F = new Uint8Array(w * ISTANTI.length * h * lati.length * 3), W = w * ISTANTI.length; let k = 0, t = 0
for (let j = 0; j < 1500 && d.caduta && k < ISTANTI.length; j++) {
  aTerra(d, dt); t += dt; const r = d.caduta?.direzione ?? d.rotta; d.x += Math.sin(r) * d.v * dt; d.z -= Math.cos(r) * d.v * dt; if (!d.caduta) break
  const p = posaCaduta(posaIdeale(0), d.caduta); p.tempo = t; tu.applica(p); tu.colloca(d.x, d.z, mondo, d.rotta)
  while (k < ISTANTI.length && (film ? t : d.caduta.t) >= ISTANTI[k]) {
    const L = maglie(tu.gruppo, tinta), a = new Vector3(d.x, mondo.altezza(d.x, d.z) + .42, d.z)
    for (const [riga, az, alzo] of lati) { const q = az * Math.PI / 180, da = a.clone().add(new Vector3(Math.sin(q), alzo, Math.cos(q)).multiplyScalar(3.7)), Q = quadro(L, { da, a, w, h, pend }); for (let y = 0; y < h; y++) F.set(Q.subarray(y * w * 3, (y + 1) * w * 3), ((riga * h + y) * W + k * w) * 3) }
    k++
  }
}
mkdirSync(cartella, { recursive: true }); png(`${cartella}/${nome}.png`, F, W, h * lati.length); console.log(nome, modo, t.toFixed(2), 's', k)
