// La tenda del balcone del re dei Krampus che si scosta: un doppione della portafinestra (luce, ombra del re, due teli) appoggiato davanti a quella vera. Da fermo è spento e non costa niente;
// quando serve si accende, i teli si raccolgono ai montanti in un fascio a pieghe grosse, l'ombra passa e tutto torna com'era. Dietro c'è la stessa stanza delle altre finestre. I punti dei due teli (qualche centinaio) si rifanno solo in quei tre secondi.
import * as THREE from 'three'
import { velo } from './scultura.js'
import { VILLONE } from './krampus-posti.js'
import { conStanza, posto } from './krampus-lusso.js'

const { sin, abs, min, max, exp, PI } = Math, misto = (a, b, t) => a + (b - a) * t, liscio = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
/** La portafinestra: larga, alta; `z` davanti al centro della casa e `y` dal pavimento del piano terra. */
export const FINESTRA = { w: 2.10, h: 2.20, y: 4.01, z: 3.93 }
/** Un foglio con una faccia sola che guarda di sicuro verso +z (`velo` su un foglio quasi piano non sa da che parte girarlo). */
export const davanti = (f, nu, nv) => { const g = velo(f, nu, nv, false), n = g.attributes.normal, I = g.index.array; let s = 0; for (let i = 0; i < n.count; i++) s += n.getZ(i); if (s < 0) { for (let t = 0; t < I.length; t += 3) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]]; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1 } return g }
/** Un telo di velluto a pieghe da x0 (dove è attaccato) a x1, legato a `nodo` dell'altezza. Una faccia sola, verso +z. */
export const telo = (x0, x1, y0, y1, z, seme = 1, nodo = 0.42, nu = 24, nv = 8) => { const L = x1 - x0; return davanti((u, v) => { const t = L > 0 ? u : 1 - u, s = misto(0.34, 1, liscio(0, 0.42, abs(v - nodo))); return [x0 + L * t * s, y0 + (y1 - y0) * v, z + 0.03 + 0.035 * s * sin(t * 25 + seme + 1.4 * sin((1 - v) * 3))] }, nu, nv) }
/** Quanto è chiaro il velluto: buio in fondo alle pieghe. */
export const piega = (z, zz) => 0.55 + 14 * max(0, zz - z - 0.005)
/** La luce della stanza del re in (u, v): da scaldata in mezzo ad ambra sugli orli. Il rosso sta sempre sopra 0,8: sotto, di notte, il gioco la prende per una cosa spenta. */
export const bagliore = (l) => [misto(0.82, 0.96, l), misto(0.27, 0.60, l), misto(0.03, 0.13, l)]
export const salotto = (u, v) => bagliore(exp(-(((u - 0.52) / 0.36) ** 2) - ((v - 0.60) / 0.5) ** 2))
const S = [[0, 0.56], [0.3, 0.52], [0.8, 0.44], [1.15, 0.43], [1.28, 0.36], [1.36, 0.16], [1.42, 0.13], [1.50, 0.15], [1.62, 0.145], [1.72, 0.09], [1.76, 0.02]]
/** L'ombra del re: spalle, testa e corna. */
export const ombra = (x, y, z) => { const V = (v) => { for (let i = 1; i < S.length; i++) if (v <= S[i][0]) return misto(S[i - 1][1], S[i][1], (v - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return 0.02 }; return [davanti((u, v) => [x + (u * 2 - 1) * V(1.76 * v), y + 1.76 * v, z], 2, 40), ...[-1, 1].map((l) => davanti((u, t) => { const c = (q) => [0.09 + 0.36 * sin(q * 2.5), 1.62 + 0.46 * q ** 1.3], a = c(t), b = c(t + 0.01), d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = (u * 2 - 1) * (0.055 * (1 - t) ** 0.6 + 0.003) / d; return [x + l * (a[0] + (b[1] - a[1]) * k), y + a[1] - (b[0] - a[0]) * k, z] }, 1, 14))] }

const DURA = 2.8
/** Attacca la tenda al gruppo del villone `R` e torna la funzione che la muove. `fermo` (0–1) la blocca a metà, per le foto; null la lascia andare. */
export function tenda(R) {
  const { w, h, y, z } = FINESTRA, G = new THREE.Group(), pezzi = []; G.name = 'tenda-del-re'; G.position.set(0, VILLONE.piano + y, z)
  const luce = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.9, vertexColors: true }); luce.onBeforeCompile = conStanza; luce.customProgramCacheKey = () => 'tenda-del-re'
  const stoffa = new THREE.MeshStandardMaterial({ color: 0xa01322, roughness: 0.85, vertexColors: true }), buio = new THREE.MeshBasicMaterial({ color: 0x050100 }); for (const m of [luce, stoffa, buio]) m.userData.insieme = [1, 0]
  const maglia = (g, m, f) => { if (f) { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)) } const o = new THREE.Mesh(g, m); o.castShadow = false; o.receiveShadow = m === stoffa; G.add(o); pezzi.push(o); return o }
  const fondo = maglia(davanti((u, v) => [(u - 0.5) * w, h * v, -0.080], 10, 12), luce, (a, b) => salotto(a / w + 0.5, b / h)), re = new THREE.Group(); G.add(re); for (const g of ombra(0, 0, 0)) { const o = maglia(g, buio); re.add(o) } re.position.set(0.06, 0, -0.074)
  { const p = fondo.geometry.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) u.set(posto(p.getX(i), p.getY(i) - h / 2, 40), i * 2); fondo.geometry.setAttribute('stanza', new THREE.BufferAttribute(u, 2)) }
  const teli = [-1, 1].map((l) => { const x0 = l * w * 0.49, g = telo(0, l * w * 0.15 - x0, 0, h, 0, 21 + l, 0.60), o = maglia(g, stoffa, (a, b, c) => { const k = min(1, piega(0, c)); return [k, k, k] }); o.position.set(x0, 0, -0.098)
    // il telo raccolto: largo un terzo di metro, stretto dove è legato, a cannoni grossi che vengono avanti
    const p = g.attributes.position, da = p.array.slice(), a = da.slice(), nd = g.attributes.normal.array.slice(), q = new THREE.BufferGeometry(); for (let i = 0; i < p.count; i++) { const x = da[i * 3], y = da[i * 3 + 1], v = y / h, s = misto(0.34, 1, liscio(0, 0.42, abs(v - 0.60))), t = min(1, abs(x) / (abs(l * w * 0.15 - x0) * s)), W = (0.215 + 0.165 * liscio(0.04, 0.40, abs(v - 0.60)) + 0.05 * (1 - v)) * (l > 0 ? 1 : 1.12); a[i * 3] = -l * (0.055 + W * t + 0.010 * sin(v * 9 + l)); a[i * 3 + 2] = 0.045 + (0.045 + 0.030 * abs(v - 0.60)) * (0.35 + 0.65 * sin(t * PI)) + 0.030 * sin(t * 5 * 2 * PI + 0.6 * sin(v * 5) + l) }
    q.setAttribute('position', new THREE.BufferAttribute(a, 3)); q.setIndex(g.index); q.computeVertexNormals(); const na = q.attributes.normal.array; let su = 0; for (let i = 2; i < na.length; i += 3) su += na[i]; if (su < 0) for (let i = 0; i < na.length; i++) na[i] *= -1;
    o.userData.piega = (k) => { const n = g.attributes.normal; for (let i = 0; i < a.length; i++) { p.array[i] = da[i] + (a[i] - da[i]) * k; n.array[i] = nd[i] + (na[i] - nd[i]) * k } p.needsUpdate = n.needsUpdate = true }; o.frustumCulled = false; return o })
  let t0 = -1, fermo = null; const posa = (t) => { // t da 0 a 1: si apre in fretta, resta, ricade con un rimbalzo
    const a = liscio(0, 0.16, t) * (1 - liscio(0.62, 0.86, t)), onda = 0.05 * sin(t * 34) * exp(-6 * max(0, t - 0.80)) * liscio(0, 0.1, t) * liscio(1, 0.93, t); teli.forEach((o, i) => { o.userData.piega(a * (i ? 1 : 0.94)); o.scale.x = 1 + onda * (i ? 1 : 0.6) })
    const p = liscio(0.10, 0.90, t); re.position.x = 0.06 - 0.46 * sin(p * 2 * PI); re.position.y = 0.02 * abs(sin(p * 6 * PI)); re.rotation.z = 0.03 * sin(p * 4 * PI); G.updateMatrixWorld(true) }
  // si accende una volta sola appena montata, così la scheda la prepara insieme al resto; poi sparisce finché qualcuno non la muove
  fondo.onBeforeRender = () => { if (t0 < 0) { posa(0); return } posa(fermo ?? min(1, (performance.now() - t0) / 1000 / DURA)) }
  fondo.onAfterRender = () => { if (fermo === null && (t0 < 0 || performance.now() - t0 > DURA * 1000)) { t0 = -1; G.visible = false } }
  posa(0); R.add(G); G.updateMatrixWorld(true); return (q = null) => { fermo = q; if (t0 < 0 || q !== null) t0 = performance.now(); G.visible = true }
}
