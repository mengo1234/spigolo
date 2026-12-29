// I lumi della notte: fuochi, lanterne e faretti che schiariscono davvero quello che hanno attorno — muri, neve, assi, gente — tutti dallo stesso gancio di
// luce.js. Se ne possono mettere centinaia: ne contano solo i pochi più vicini (3, 6 o 8 secondo il telefono), e chi entra o esce lo fa in dissolvenza.
// Di giorno il conto non si fa nemmeno. Nessuna luce di three.js, quindi nessun materiale da ricompilare e nessuna ombra in più.
//   accendi(oggetto, [[x, y, z, raggio, colore, { giu, trema, forza, presto }]…])   coordinate dell'oggetto; giu: solo sotto di sé, come un faretto; trema: 0–1, il fuoco; presto: piena già all'imbrunire, invece di crescere con la notte
import * as THREE from 'three'
import { LUCE } from './luce.js'

const POSTI = LUCE.uLumi.value.length, FIN = 90, P = new THREE.Vector3(), V = new THREE.Vector3()
let tutti = [], attesa = 0, tempo = 0
const accesi = [] // { l, f, su }: il lume, quanto è acceso, se deve restare

/** Appende dei lumi a un oggetto della scena: seguono lui, e spariscono con lui. */
export function accendi(o, lista) {
  const chi = new WeakRef(o)
  for (const [x, y, z, raggio, colore = '#ffb45e', { giu = 0, trema = 0, forza = 1, presto = false } = {}] of lista ?? []) tutti.push({ chi, p: new THREE.Vector3(x, y, z), qui: new THREE.Vector3(), raggio, c: new THREE.Color(colore).multiplyScalar(forza), giu, trema, presto, seme: tutti.length * 1.7 })
  return o
}
const inScena = (o) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true } return false }
export const quanti = () => [3, 6, 8][Math.max(0, Math.min(2, Math.round(LUCE.uFine.value)))]

function scegli(camera) {
  camera.getWorldDirection(V); P.setFromMatrixPosition(camera.matrixWorld); const vicini = [], visti = new Map(); let morti = 0
  for (const l of tutti) {
    const o = l.chi.deref(); if (!o) { morti++; l.morto = true; continue }
    if (!visti.has(o)) visti.set(o, inScena(o)); if (!visti.get(o)) continue
    l.qui.copy(l.p).applyMatrix4(o.matrixWorld); const x = l.qui.x - P.x, y = l.qui.y - P.y, z = l.qui.z - P.z, d = Math.hypot(x, y, z); if (d > FIN) continue
    const dietro = x * V.x + y * V.y + z * V.z < -l.raggio * 2 // alle spalle non si vede che cosa schiarisce
    vicini.push([d / Math.sqrt(l.raggio) * (dietro ? 3 : 1) * (accesi.some((q) => q.l === l && q.su) ? 0.8 : 1), l])
  }
  if (morti) tutti = tutti.filter((l) => !l.morto)
  const N = quanti(), S = new Set(vicini.sort((a, b) => a[0] - b[0]).slice(0, N).map((q) => q[1]))
  for (const q of accesi) q.su = S.has(q.l); for (const l of S) if (accesi.length < POSTI && !accesi.some((q) => q.l === l)) accesi.push({ l, f: 0, su: true })
}

/** Chi è dentro una stanza (il negozio di sci) tiene accese le lampade anche di giorno: k da 0 a 1. */
export const DENTRO = { k: 0 }
/** Uno per fotogramma, da src/cielo.js. */
export function passoLumi(dt, camera) {
  const L = LUCE.uLumi.value, C = LUCE.uLumiC.value, su = LUCE.uCubo.value[2], notte = Math.max(LUCE.uGiorno.value.w, DENTRO.k * (su.x + su.y + su.z) / 3 * 0.9) // dentro valgono quanto il cielo di fuori
  if (notte <= 0.01) { if (accesi.length) { accesi.length = 0; for (const v of L) v.w = 0 } attesa = 0; return }
  tempo = (tempo + dt) % 1000; if ((attesa -= dt) <= 0) { attesa = 0.3; scegli(camera) }
  P.setFromMatrixPosition(camera.matrixWorld); let n = 0
  for (let i = 0; i < accesi.length; i++) {
    const q = accesi[i], l = q.l; q.f = Math.min(1, Math.max(0, q.f + (q.su ? dt : -dt) * 2.8)); if (!q.su && q.f <= 0) { accesi.splice(i--, 1); continue }
    const t = tempo * 1.0 + l.seme, vivo = 1 - l.trema * (0.13 + 0.10 * Math.sin(t * 8.3) + 0.07 * Math.sin(t * 13.7 + 1) + 0.06 * Math.sin(t * 23.1 + 2)), k = q.f * vivo * (l.presto ? Math.min(1, (notte - 0.01) * 30) : notte) * (1 - Math.max(0, Math.min(1, (l.qui.distanceTo(P) - 60) / (FIN - 60))))
    L[n].set(l.qui.x + l.trema * 0.05 * Math.sin(t * 6.1), l.qui.y + l.trema * 0.06 * Math.sin(t * 9.7), l.qui.z, l.raggio); C[n].set(l.c.r * k, l.c.g * k, l.c.b * k, l.giu); n++
  }
  if (n < POSTI) L[n].w = 0
}
