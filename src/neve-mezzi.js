// La neve che si attacca ai mezzi mentre camminano: lastre pressate fra una costola e l'altra, croste a grumi su gomme, cerchi, corona e rullo, un mucchietto
// sugli sci della motoslitta. Cresce con la strada fatta nella neve, sul battuto e in velocità una parte se ne va. Sono pezzi veri che girano con le ruote.
import * as THREE from 'three'
import { limita } from './corpo.js'

const NEVE = '#eef3fa', PI2 = Math.PI * 2, caso = (k, s = 0) => { const n = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return n - Math.floor(n) }
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const grumo = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = liscio(0, 1, x - i), v = liscio(0, 1, y - j), c = (a, b) => caso(i + a + s * 17, j + b + s * 5); return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v }
/** Una crosta su un disco (asse y): attorno all'angolo a e al raggio R, larga da radianti e dR metri; ai bordi sbocconcellati va sotto la superficie y. */
function crosta(B, a, R, da, dR, y, alta, seme, giu = 1) {
  const n = B.grado > 1 ? 16 : 7, m = B.grado > 1 ? 9 : 4
  B.con(NEVE, 'neve').griglia(n, m, (u, v) => { const p = u * 2 - 1, q = v * 2 - 1, orlo = Math.hypot(p, q) + (grumo(u * 5, v * 4, seme) - 0.5) * 0.75, h = alta * (0.35 + 0.9 * grumo(u * 7 + 3, v * 5, seme + 2) + 0.45 * grumo(u * 15, v * 11, seme + 4)) * (1 - liscio(0.45, 1, orlo)) - 0.022 * liscio(0.6, 1.05, orlo), r = R + q * dR, w = a + p * da; return [Math.cos(w) * r, y + giu * h, Math.sin(w) * r] }, { rovescia: giu > 0, metri: [da * R * 2, dR * 2] })
}
export const PEZZI_NEVE = { gatto: ['neveRuota', 'neveMotrice', 'neveRullo', 'neveLastra'], slitta: ['neveSci', 'neveLastra'] }
/** Un pezzo di neve, nel posto e con l'asse del pezzo a cui si attacca (gatti.js, slitte.js). passo: fra due costole; largo: del nastro. */
export function* croste(B, nome, { gatto, passo, r, y = 0.1 }) {
  if (nome === 'neveLastra') { const L = gatto ? 1.16 : 0.36, d = passo * (gatto ? 0.62 : 0.8), h = gatto ? 0.058 : 0.026, n = B.grado > 1 ? (gatto ? 26 : 12) : 8, m = B.grado > 1 ? 7 : 3
    B.con(NEVE, 'neve').griglia(n, m, (u, v) => { const p = Math.abs(u * 2 - 1), q = Math.abs(v * 2 - 1), orlo = Math.max(p ** 3, q ** 1.6) + (grumo(u * (gatto ? 13 : 7), v * 3, 1) - 0.5) * 0.7; return [(u - 0.5) * L, h * (0.45 + 0.75 * grumo(u * (gatto ? 17 : 9), v * 4, 3) + 0.35 * grumo(u * 41, v * 9, 6)) * (1 - liscio(0.5, 1.05, orlo)) - 0.02 * liscio(0.7, 1.1, orlo), (v - 0.5) * d] }, { rovescia: true, metri: [L, d] }); return }
  if (nome === 'neveSci') { const n = B.grado > 1 ? 12 : 5, m = B.grado > 1 ? 26 : 8 // attorno alla gamba dello sci, più alta davanti dove la neve batte
    B.con(NEVE, 'neve').griglia(n, m, (u, v) => { const q = u * 2 - 1, z = -0.42 + v * 0.80, orlo = Math.max(Math.abs(q) ** 2, Math.abs(v * 2 - 1) ** 2) + (grumo(u * 4, v * 11, 2) - 0.5) * 0.6, alto = 0.034 + 0.05 * Math.exp(-((z - 0.12) ** 2) * 60) + 0.03 * Math.exp(-((z + 0.14) ** 2) * 80); return [q * 0.088, (alto * (0.55 + 0.8 * grumo(u * 5, v * 17, 4)) + 0.012 * grumo(u * 11, v * 40, 5)) * (1 - liscio(0.45, 1.05, orlo)) - 0.012 * liscio(0.7, 1.1, orlo), z] }, { rovescia: true, metri: [0.18, 0.8] }); return }
  B.pila.push(B.M); B.M = B.M.clone().multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2))
  if (nome === 'neveRuota') { // nei vuoti del cerchio, e a tratti sulla spalla della gomma e fra i tasselli
    for (let k = 0; k < 6; k++) if (k !== 2) crosta(B, k / 6 * PI2 + 0.3 * caso(k, 1), r * (0.47 + 0.07 * caso(k, 2)), 0.30 + 0.24 * caso(k, 3), r * 0.135, 0.040, 0.046, k + 1); yield
    for (let k = 0; k < 7; k++) if (k !== 4) crosta(B, k / 7 * PI2 + 0.4 * caso(k, 5), r * (0.80 + 0.06 * caso(k, 6)), 0.18 + 0.26 * caso(k, 7), r * (0.07 + 0.05 * caso(k, 8)), 0.094, 0.030, k + 20)
  } else for (const f of [-1, 1]) { const M = nome === 'neveMotrice', y0 = f * (M ? 0.262 : 0.262); for (let k = 0; k < 6; k++) if ((k + f) % 4 !== 1) crosta(B, (k + 0.5) / 6 * PI2 + 0.2 * caso(k, 9 + f), r * (0.52 + 0.1 * caso(k, 10)), 0.34 + 0.16 * caso(k, 11), r * 0.19, y0 - f * 0.03, 0.055, k + 40 + f, f); yield
    for (let k = 0; k < 8; k++) if (k % 3 !== 1) crosta(B, k / 8 * PI2 + 0.3 * caso(k, 12 + f), r * 0.9, 0.16 + 0.2 * caso(k, 13), r * 0.08, f * (M ? 0.288 : 0.302), 0.026, k + 60 + f, f) }
  B.M = B.pila.pop()
}
/** Quanta ne ha addosso, 0 … 1: si riempie in qualche decina di metri di neve soffice; correndo sul duro cala a un terzo, non a zero. */
export function carica(prima, v, soffice, dt, bagnato) { v = Math.abs(v); const vuole = bagnato ? 0 : limita(0.42 + 0.75 * soffice - 0.22 * liscio(9, 24, v), 0, 1); return prima + (vuole - prima) * (1 - Math.exp(-dt * v * (vuole > prima ? 0.045 : 0.018) - (bagnato ? dt : 0))) }
/** Quanto è alta la lastra dietro la costola numero k: ognuna si riempie e si stacca per conto suo. */
export const lastra = (k, neve) => { const s = caso(k, 3); return liscio(s * 0.85 - 0.1, s * 0.85 + 0.25, neve) * (0.65 + 0.5 * caso(k, 4)) }
