// node prove/strade-passa.mjs — un'auto vera del traffico passa sugli incroci ricuciti del paese: ci arriva, non salta e non resta né sospesa né sepolta. Terreno e strade veri, senza grafica.
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { mondoVero } from './mondo-vero.mjs'
const { tracciati } = await import('../src/paese.js'), { strade, Tela } = await import('../src/strade.js'), { fianco } = await import('../src/passeggio.js'), { Traffico } = await import('../src/traffico.js'), { manda, presso, PUNTI } = await import('./auto-che-passa.js')
const w = await mondoVero(), V = tracciati(), vie = [], A = new Tela(), W = new Tela(), modelli = JSON.parse(readFileSync('public/auto/macchine.json'))
strade(V, { suolo: (x, z) => w.altezza(x, z), grezza: (x, z) => w.grezza(x, z), margine: (x, z) => w.piste.vicina(x, z, {}).margine, zona: () => ({ A, W }), occupa() {}, casa: () => false, piazza: () => false, palo() {}, steccato() {}, fianco: (id, x, s) => (id ? null : fianco(x, s)), profilo: (v) => vie.push(v) })
const macchine = { modelli, gruppo: new THREE.Group(), nuova: (s) => ({ k: s % 4, m: new THREE.Matrix4(), x: 0, z: 0, moto: [0, 0, 1, 0], modello: modelli[s % 4], s: 0.5, chi: [0, -1] }), muovi() {} }
let male = 0, seme = 7; Math.random = () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646
for (const [nome, dove] of Object.entries(PUNTI)) {
  const T = new Traffico(vie); T.nasci = T.nasciBus = () => {}; T.nasciSpazza = () => null; const b = presso(T, dove), t = T.tratti[b.t], m = t.P[b.k], c = manda(T, b, macchine.nuova(5003)), da = [c.x, c.y, c.z]
  let meno = 1e9, salto = 0, alto = -9, basso = 9, py = null, px = 0, pz = 0, s = 0, passata = null; for (let q = 0; q < 60 && T.auto.includes(c); q += 1 / 30) { T.muovi(q, m[0] + 30, m[2] + 30, macchine, 'alta', []); const d = Math.hypot(c.x - m[0], c.z - m[2]); if (d < meno) { meno = d; passata = q } if (d < 25) { const h = c.y - w.altezza(c.x, c.z); if (h > alto) { alto = h; T.dove = [c.x, c.z] } basso = Math.min(basso, h); if (py !== null) { const l = Math.hypot(c.x - px, c.z - pz); if (l > 0.02) salto = Math.max(salto, Math.abs(c.y - py) / l) } } py = c.y; px = c.x; pz = c.z; s = q; if (d > 30 && q > passata + 4 && meno < 6) break }
  const va = meno < 6 && salto < 0.25 && alto < (nome === 'bivio' ? 2.1 : 0.95) /* al bivio la via sta da sempre su un rilevato */ && basso > -0.1; if (!va) male++; console.log(`${va ? 'ok ' : 'NO '} ${nome}: tratto ${b.t} punto ${b.k}/${t.P.length} ${t.viva ? 'aperto' : 'CHIUSO'} · passa a ${meno.toFixed(1)} m dopo ${passata?.toFixed(0)} s · pendenza massima ${(salto * 100).toFixed(0)}% · sopra la neve da ${basso.toFixed(2)} a ${alto.toFixed(2)} (${T.dove?.map((v) => v.toFixed(0))}), y punto ${m[1].toFixed(1)} partenza (${da.map((v) => v.toFixed(0))})`)
}
console.log(male ? `${male} non vanno` : 'tutto bene'); process.exit(male ? 1 : 0)
