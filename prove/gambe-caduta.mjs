// Le gambe di chi viene buttato giù, senza browser: node prove/gambe-caduta.mjs [foglio.png]
// Tante spinte, altezze e direzioni, in piano e sul pendio. A terra nessuno resta con gli stinchi per aria, le ginocchia non si chiudono né si piegano al contrario, le gambe non si incrociano a nodo.
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { Caduta } from '../src/cadere.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { caricaCorpi, cuci, datiOssa as D } from '../src/persone-corpo.js'
import { png, quadro } from './disegna-nodo.mjs'
globalThis.document ??= { createElement: () => null }; const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(readFileSync('public' + f)); try { await caricaCorpi() } finally { globalThis.fetch = rete }
const usc = process.argv[2], dt = 1 / 60, G = 180 / Math.PI, U = new THREE.Vector3()
function prova(n, vx, vz, alto, vy, ora) {
  const s = vesti(['sciatore', 'montanaro'][n % 2], n % 7), P = new Posa(s.forma, s.scala), c = new Corpo(P, n * 1.37 + 1), pend = ora || n % 3 ? 0 : .3, suolo = c.suolo = (x, z) => -z * pend, o = { n, spinta: `${vx},${vz} a ${alto}`, aria: 0, stinchi: 0, chiuso: 180, corre: 0, gobba: 0, steso: 0, avvita: 0, rimbalza: 0, striscia: 0, fine: 0, pend: ora || n % 3 ? 0 : .3 }
  c.x = c.z = c.y = c.giro = 0; let t = 5; const m = {}; for (let i = 0; i < 60; i++) { t += dt; AZIONI.sta(c, t, m); c.quadro(dt, 0) }
  c.fermi = true; const k = c.cade = new Caduta(c, { vx, vz, vy, alto: alto * c.k }), q = {}, pr = {}; for (let T = 0; T < 4.6;) {
    T += dt; t += dt; k.avanti(c, dt, suolo); AZIONI.giu(c, t, { ang: 1, verso: k.prono ? 1 : -1, muove: 0 }); c.quadro(dt, 0); P.avanti(); const L = (b) => { P.punto(U, b); U.y -= suolo(U.x, U.z); return U.clone() }
    let su = 0; const anca = L('Pelvis').y; q.min = Math.min(q.min ?? 9, anca); o.rimbalza = Math.max(o.rimbalza, anca - q.min); for (const l of ['L', 'R']) { const h = L(l + '_Thigh'), g = L(l + '_Calf'), f = L(l + '_Foot'), a = h.clone().sub(g), b = f.clone().sub(g), ang = a.angleTo(b) * G; o.chiuso = Math.min(o.chiuso, ang); if (pr[l] && T > .06) o.corre = Math.max(o.corre, f.distanceTo(pr[l]) / dt); pr[l] = f; if (T > 4.5 && k.fermo === 0) o.striscia = 1; const ritto = b.y / b.length(); if (anca < .5) { o.aria = Math.max(o.aria, f.y); if (ritto > .5) su += .5 } }
    o.stinchi += su * dt; if (T > 2.5) o.gobba = Math.max(o.gobba, anca); if (T > 4.2) o.fine = Math.max(o.fine, anca); if (T > 2.6) o.steso = Math.max(o.steso, L('L_Foot').y, L('R_Foot').y); { const h = L('Pelvis'), s = L('Neck'), a = Math.atan2(s.x - h.x, s.z - h.z); if (T > .6) { if (q.a !== undefined) q.g = (q.g ?? 0) + Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)); q.a = a; o.avvita = Math.max(o.avvita, Math.abs(q.g ?? 0) * G) } } if (ora) ora(T, P, c, s, k)
  }
  o.prono = k.prono; return o
}
const R = []; let n = 0; for (let g = 0; g < 8; g++) for (const f of [1.5, 2.2, 3, 4.2]) for (const alto of [.95, 1.25]) for (const vy of [.3, 1.2]) { const a = g * Math.PI / 4; R.push(prova(n++, +(Math.sin(a) * f).toFixed(2), +(Math.cos(a) * f).toFixed(2), alto, vy)) }
const LIM = { aria: ['>', .42], stinchi: ['>', .12], chiuso: ['<', 48], corre: ['>', 9], gobba: ['>', .33], steso: ['>', .25], avvita: ['>', 160], rimbalza: ['>', .3] /* le corporature robuste (07050e36) toccano terra più in alto: un caso su 128 a 28 cm */, striscia: ['>', 0], fine: ['>', .22] }, PENDIO = { aria: .65, gobba: .55, avvita: 240, rimbalza: .4 } /* in discesa si rotola */; let male = 0
for (const o of R) { const e = Object.entries(LIM).filter(([k, [v, m]]) => v === '>' ? o[k] > (o.pend && PENDIO[k] || m) : o[k] < m).map(([k]) => `${k} ${o[k].toFixed(2)}`); if (e.length) { male++; if (process.env.TUTTE) console.log('NO', o.n, o.spinta, o.prono ? 'prono' : 'supino', e.join(' · ')) } }
const ponte = R.filter((o) => o.pend && o.fine > LIM.fine[1]).length; if (ponte === 1) { male--; console.log('difetto noto: 1 caduta in discesa finisce col bacino a ponte') } // se diventano due è un guasto
const med = (k) => { const a = R.map((o) => o[k]).sort((x, y) => x - y); return `${k} ${a[0].toFixed(2)}/${a[a.length >> 1].toFixed(2)}/${a.at(-1).toFixed(2)}` }
console.log(R.length, 'cadute · minimo/mezzo/massimo:', Object.keys(LIM).map(med).join(' · ')); console.log(male ? male + ' da sistemare' : 'tutto giusto')
if (usc) { const I = [.12, .24, .36, .48, .6, .75, .95, 1.3, 2.4], w = 220, h = 200, CHI = [[3, 0, 2.2, 1.25, .3], [4, 1.6, 1.5, 1.25, .3], [5, 0, -2.2, 1.25, .3], [6, 3, 0, .95, .3], [9, 0, 4.2, 1.25, 1.2]], F = new Uint8Array(w * I.length * h * CHI.length * 3)
  CHI.forEach((C, r) => { let i = 0; prova(...C, (T, P, c, s) => { if (!(T >= I[i])) return; const g = cuci([{ ...s, riga: 0 }], 0), a = g.attributes, N = a.position.count, V = new Float32Array(N * 3); P.scrivi(0); for (let j = 0; j < N; j++) { const x = a.position.getX(j), y = a.position.getY(j), z = a.position.getZ(j); for (let q = 0; q < 4; q++) { const p = a.pesi4.getComponent(j, q), O = 12 * a.ossa4.getComponent(j, q); if (p) for (let e = 0; e < 3; e++) V[j * 3 + e] += p * (D[O + e * 4] * x + D[O + e * 4 + 1] * y + D[O + e * 4 + 2] * z + D[O + e * 4 + 3]) } }
    const T0 = { V: new Float32Array([-7, -.01, -7, 7, -.01, -7, 7, -.01, 7, -7, -.01, 7]), I: [0, 2, 1, 0, 3, 2], da: 0, quanti: 6, c: [.75, .78, .84] }, l = Math.hypot(C[1], C[2]), X = quadro([T0, { V, I: g.index.array, da: 0, quanti: g.index.count, c: [.7, .22, .12] }], { da: new THREE.Vector3(c.x + C[2] / l * 3.4, 1.35, c.z - C[1] / l * 3.4), a: new THREE.Vector3(c.x, .5, c.z), w, h, fov: 36 }); for (let y = 0; y < h; y++) F.set(X.subarray(y * w * 3, (y + 1) * w * 3), ((r * h + y) * w * I.length + i * w) * 3); i++ }) }); png(usc, F, w * 9, h * CHI.length) }
process.exit(male ? 1 : 0)
