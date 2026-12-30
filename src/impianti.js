// Gli impianti di risalita: piloni con rulliere, passerelle e materassi, funi, e il convoglio di seggiole e cabine che
// rallenta in stazione, fa il giro e riparte. Le stazioni sono in stazioni.js, i veicoli in veicoli.js.
// A Racines seguono il tracciato vero rispetto alla pista, anche dove la incrociano.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { folla, materialeGente } from './folla.js'
import { seggiola, cabina, morsa, morsaFissa, targaCabina, vetroCabina, materialiVeicoli, colorati, perGrandezza, sfoltisci, sgrossata, fine, gomiti, asta, griglia, smussata, tornito, PERNO, ALZATA, antaAperta, barraMossa } from './veicoli.js'
import { ruotaFune, traversa, grigliato, passerella, pelleFusto, materassoPilone, nevePiede } from './pezzi-pilone.js'
import { bulloni, neveSopra } from './pezzi-seggiola.js'
import { Figuranti } from './figuranti.js'
import { equipaggio, inCabina, numero, seduti } from './chi-sale.js' // chi c'è su ogni veicolo
import { caricoRitorno } from './ritorno-cabina.js'
import { caricoSedile } from './imbarco-npc.js'
import { MISURE } from './misure.js'
import { RF, MEZZA_TRECCIA, materialeFune, corde, cavoAlto, teso, Treccia } from './funi.js'
import { pancia as panciaVera } from './linea.js'
import { inverno } from './ombre.js'
import { stazione, giroDi, neveSmossa } from './stazioni.js'
export { stazione, annesso, ANNESSI } from './stazioni.js'

const PI = Math.PI, std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o })
const scatola = smussata, cil = (r1, r2, h, k = 10) => tornito(r1, r2, h, k), cassa = (w, h, d) => new THREE.BoxGeometry(w, h, d), canna = (r1, r2, h, k) => new THREE.CylinderGeometry(r1, r2, h, k)
const ALTO = 12.6, BASSO = 8.4, PASSO = 62, DIST = 2.5 // altezza della fune sui piloni e sul primo dopo la stazione, campata, semi-interasse
/** Quanto sta alta la fune in stazione: la cabina sfiora il marciapiede, il sedile arriva alle ginocchia. */
export const inStazione = (imp) => (imp.tipo === 'cabinovia' ? 3.85 : 3.62)

// ───────── Il pilone
const ZINCO = 0x98a2aa, CHIARO = 0xb9c1c8, NERO = 0x15181c, GRIGLIA = 0x6c747b, CALCE = 0x96958e, GIALLO = 0xc9a21a, FERRO_S = 0x5d646b, R = 0.215, PASSO_RUOTE = 0.5, RUOTE = 8
/** Dice a ogni vertice come si muove: ruota = [y del perno, z del perno, verso di giro], snodo = [centro della coppia, centro del quattro, lato, 1 coppia · 0,5 quattro · 0 fermo]. */
const segna = (g, a, b) => { const n = g.attributes.position.count; for (const [nome, v] of [['ruota', a], ['snodo', b]]) { const q = new Float32Array(n * v.length); for (let i = 0; i < n; i++) q.set(v, i * v.length); g.setAttribute(nome, new THREE.BufferAttribute(q, v.length)) } return g }
const PERNO_COPPIA = 0.1, PERNO_QUATTRO = 0.235
/** La testa del pilone: origine sulla fune, in mezzo. giu = −1 quando la fune passa SOTTO le ruote (dove la linea piega in su). */
function testa(giu) {
  const p = [], q = [], yR = -giu * (R + RF), s0 = -giu
  p.push(...traversa(DIST - 0.17)) // la trave a cassone; sopra il telaio per sollevare la fune
  p.push([asta([-2.75, 1.62, 0], [2.75, 1.62, 0], 0.075, 16), CHIARO], [asta([-1.28, 1.2, 0], [1.28, 1.2, 0], 0.035, 10), CHIARO], ...[-1, 1].flatMap((s) => [[tornito(0.082, 0.082, 0.03, 16), ZINCO, s * 2.75, 1.62, 0, 0, 0, PI / 2], [scatola(0.30, 0.02, 0.2, 0.005), ZINCO, s * 0.38, -0.638, 0], ...bulloni([[s * 0.27, -0.628, 0.07], [s * 0.27, -0.628, -0.07], [s * 0.49, -0.628, 0.07], [s * 0.49, -0.628, -0.07]], 'y', 1, 0.013, 0.014), [scatola(0.2, 0.2, 0.014, 0.004), ZINCO, s * 1.47, 1.56, 0.05], [scatola(0.2, 0.2, 0.014, 0.004), ZINCO, s * 1.47, 1.56, -0.05]]), [cil(0.012, 0.02, 0.7, 5), ZINCO, 0, 2.0])
  p.push([neveSopra([[-2.6, 1.692], [-0.5, 1.692]], 0, 0.11, 0.06, 21), null], [neveSopra([[0.3, 1.692], [2.4, 1.692]], 0, 0.11, 0.05, 27), null])
  p.push([scatola(0.3, 0.42, 0.18), CHIARO, 0.62, -0.34, 0.24], [gomiti([[0.62, -0.55, 0.24], [0.62, -0.66, 0.24], [0.2, -0.7, 0.24], [0.1, -1.05, 0.24]], 0.016, 0.08, 5), 0x23282e]) // la cassetta dei sensori e il suo cavo
  for (const s of [-1, 1]) {
    p.push([asta([s * 0.38, -0.7, 0], [s * 1.5, 1.62, 0], 0.06, 14), CHIARO], [new THREE.TorusGeometry(0.08, 0.018, fine() ? 8 : 5, fine() ? 20 : 10), ZINCO, s * DIST, 1.47], [tornito(0.083, 0.083, 0.05, 16), ZINCO, s * DIST, 1.62, 0, 0, 0, PI / 2])
    const x = s * DIST, in1 = x - s * 0.1, in2 = x - s * 0.18, in3 = x - s * 0.27, z = (i) => (i - (RUOTE - 1) / 2) * PASSO_RUOTE, muove = (pezzi, cP, cQ, liv, rz) => q.push(segna(rz === undefined ? colorati(pezzi) : pezzi, [yR, rz ?? 0, rz === undefined ? 0 : giu * s], [cP, cQ, s, liv]))
    // bilancieri: ogni ruota sta in coppia, le coppie a quattro, e il principale oscilla sul perno della traversa
    for (let i = 0; i < RUOTE; i++) { const cP = z(i - i % 2) + PASSO_RUOTE / 2, cQ = i < 4 ? -2 * PASSO_RUOTE : 2 * PASSO_RUOTE; muove(ruotaFune(x, yR, z(i), s, R), cP, cQ, 1, z(i)) }
    for (let i = 0; i < RUOTE; i += 2) { const c = z(i) + PASSO_RUOTE / 2, cQ = i < 4 ? -2 * PASSO_RUOTE : 2 * PASSO_RUOTE, yP = yR + s0 * PERNO_COPPIA, pr = [[-0.33, 0.045], [-0.06, 0.05 + 0.07], [0.06, 0.05 + 0.07], [0.33, 0.045], [0.33, -0.045], [-0.33, -0.045]].map(([a, b]) => new THREE.Vector2(a, b * s0))
      muove([[new THREE.ExtrudeGeometry(new THREE.Shape(s0 > 0 ? pr : [...pr].reverse()), { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).rotateY(-PI / 2), ZINCO, in1 + 0.009, yR, c], [cil(0.052, 0.052, 0.12, 10), GIALLO, in1, yP, c, 0, 0, PI / 2], ...[0, 1].flatMap((k) => [[cil(0.036, 0.036, 0.16, 6), ZINCO, x - s * 0.06, yR, z(i + k), 0, 0, PI / 2], [cil(0.04, 0.04, 0.03, 6), 0x5d646b, in1 - s * 0.03, yR, z(i + k), 0, 0, PI / 2]])], c, cQ, 1) }
    for (const c of [-2 * PASSO_RUOTE, 2 * PASSO_RUOTE]) { const y = yR + s0 * 0.16; muove([[scatola(0.05, 0.13, 1.16), ZINCO, in2, y, c], [scatola(0.05, 0.2, 0.34), ZINCO, in2, y + s0 * 0.02, c], [cil(0.068, 0.068, 0.13, 10), GIALLO, in2, yR + s0 * PERNO_QUATTRO, c, 0, 0, PI / 2]], c, c, 0.5) }
    p.push([scatola(0.08, 0.19, 2.5), ZINCO, in3, yR + s0 * 0.31, 0], [scatola(0.09, 0.3, 0.5), ZINCO, in3, yR + s0 * 0.32, 0], [cil(0.12, 0.12, 0.24, 14), CHIARO, in3, yR + s0 * 0.34, 0, 0, 0, PI / 2], [cil(0.05, 0.05, 0.28, 6), 0x5d646b, in3, yR + s0 * 0.34, 0, 0, 0, PI / 2])
    p.push([scatola(0.16, Math.abs(-0.72 - (yR + s0 * 0.34)) + 0.18, 0.26), ZINCO, in3 - s * 0.13, (-0.72 + yR + s0 * 0.34) / 2, 0]) // la staffa che lega la rulliera alla traversa
    for (const e of [-1, 1]) p.push([gomiti([[x - s * 0.02, yR, e * 2.06], [x, yR + giu * 0.12, e * 2.26], [x + s * 0.06, yR + giu * 0.27, e * 2.4]], 0.02, 0.06, 5), GIALLO], [scatola(0.05, 0.24, 0.05), 0x2b3138, in1, yR, e * 2.1], [scatola(0.05, 0.06, 0.95), ZINCO, in3, yR + s0 * 0.31, e * 1.7], [scatola(0.3, 0.05, 0.05), ZINCO, x - s * 0.14, yR, e * 2.1], [asta([in3, yR, e * 2.1], [in3, yR + s0 * 0.31, e * 2.1], 0.025, 5), ZINCO]) // raccoglifune, con la barretta che ferma l'impianto se la fune scarrucola
    // la passerella sta all'interno, perché fuori passano i veicoli: grigliato, parapetto e battipiede
    p.push(...passerella(s, gomiti))
  }
  p.push(...grigliato(0, -0.6, 0.45, 2.62, 0.52), [scatola(0.05, 0.05, 0.62, 0.006), ZINCO, -0.7, -0.63, 0.4], [scatola(0.05, 0.05, 0.62, 0.006), ZINCO, 0.7, -0.63, 0.4]) // il passaggio fra le due
  return perGrandezza([segna(colorati(p), [0, 0, 0], [0, 0, 0, 0]), ...q])
}
/** Il pilone in pezzi: fusto, testa (in due versi), materasso, neve al piede e la sagoma per lontano. */
export function geometrie() {
  const fusto = [], H = ALTO - 0.72, r = (y) => 0.45 - 0.2 * y / H
  const FL = [H * 0.36, H * 0.7]; fusto.push([pelleFusto(r, H, [...FL, H]), null], [cil(0.7, 0.7, 0.07, 24), ZINCO, 0, 0.2], [cil(0.96, 1.02, 0.5, 20), CALCE, 0, -0.08], [cil(1.02, 1.05, 2.2, 14), CALCE, 0, -1.4], [cil(0.33, 0.33, 0.09, 20), ZINCO, 0, H - 0.05])
  for (let k = 0; k < 12; k++) { const a = k * PI / 6; fusto.push([scatola(0.13, 0.3, 0.025), ZINCO, Math.cos(a) * 0.50, 0.38, -Math.sin(a) * 0.50, 0, a], [cil(0.03, 0.03, 0.14, 6), 0x5d646b, Math.cos(a + 0.26) * 0.62, 0.28, -Math.sin(a + 0.26) * 0.62]) }
  for (const y of FL) { for (const d of [-0.031, 0.031]) fusto.push([cil(r(y) + 0.09, r(y) + 0.09, 0.055, 32), CHIARO, 0, y + d]); const B = Array.from({ length: 16 }, (_, k) => [Math.cos(k * PI / 8) * (r(y) + 0.055), y, Math.sin(k * PI / 8) * (r(y) + 0.055)]); fusto.push(...bulloni(B.map(([a, b, c]) => [a, b + 0.058, c]), 'y', 1, 0.017, 0.022), ...bulloni(B.map(([a, b, c]) => [a, b - 0.058, c]), 'y', -1, 0.017, 0.022)); for (let k = 0; k < 8; k++) { const a = (k + 0.25) * PI / 4, q = r(y) + 0.03; for (const e of [-1, 1]) fusto.push([scatola(0.075, 0.13, 0.012, 0.003), ZINCO, Math.cos(a) * q, y + e * 0.12, Math.sin(a) * q, 0, -a]) } }
  // la scala verso valle, con la guida di sicurezza in mezzo, e i cavi dei comandi dall'altra parte
  const zS = (y) => -(r(y) + 0.2); for (let y = 3.9; y < H; y += 0.3) fusto.push([asta([-0.2, y, zS(y)], [0.2, y, zS(y)], 0.014, 8), GRIGLIA]); for (const x of [-0.2, 0.2]) fusto.push([asta([x, 3.8, zS(3.8)], [x, H + 0.4, zS(H)], 0.022, 10), GRIGLIA]); fusto.push([asta([0, 3.8, zS(3.8) - 0.03], [0, H + 0.4, zS(H) - 0.03], 0.012, 4), CHIARO])
  for (let y = 4; y < H; y += 1.8) for (const x of [-0.2, 0.2]) fusto.push([asta([x, y, zS(y)], [x * 0.7, y, -r(y) * 0.8], 0.016, 4), GRIGLIA])
  fusto.push([asta([0.1, 0.4, r(0.4) + 0.02], [0.05, H - 0.1, r(H) + 0.02], 0.022, 10), 0x23282e], [asta([0.16, 2.4, r(2.4) + 0.02], [0.10, H - 0.1, r(H) + 0.02], 0.012, 8), 0x23282e], [scatola(0.34, 0.46, 0.2, 0.012), CHIARO, 0.05, 2.9, r(2.9) + 0.1], [scatola(0.30, 0.42, 0.014, 0.004), 0xc7ced4, 0.05, 2.9, r(2.9) + 0.206], [cil(0.018, 0.018, 0.02, 12), FERRO_S, 0.16, 2.9, r(2.9) + 0.218, PI / 2], [scatola(0.38, 0.016, 0.25, 0.004), CHIARO, 0.05, 3.14, r(2.9) + 0.115], ...Array.from({ length: 5 }, (_, k) => [scatola(0.12, 0.03, 0.02, 0.004), 0x4d555c, 0.1 - k * 0.011, 3.9 + k * 1.6, r(3.9 + k * 1.6) + 0.035]))
  // da lontano: fusto, traversa, rulliere, passerelle, telaio e materasso come sagome
  const L = [[canna(0.25, 0.45, H, 8), ZINCO, 0, H / 2], [cassa(2 * DIST - 0.4, 0.34, 0.32), ZINCO, 0, ALTO - 0.7], [cassa(5.5, 0.13, 0.13), CHIARO, 0, ALTO + 1.77], [canna(0.57, 0.62, 2, 8), 0xc4421c, 0, 1.3], [canna(1.0, 1.05, 1.2, 8), CALCE, 0, -0.4]]
  for (const s of [-1, 1]) L.push([asta([s * 0.38, ALTO - 0.6, 0], [s * 1.5, ALTO + 1.77, 0], 0.07, 4), CHIARO], [cassa(0.1, 0.34, 4.1), 0x3a4148, s * DIST, ALTO - 0.06], [cassa(0.16, 0.16, 3), ZINCO, s * (DIST - 0.2), ALTO - 0.35], [cassa(0.6, 0.05, 4.4), GRIGLIA, s * 1.62, ALTO - 0.45], [cassa(0.05, 0.06, 4.4), ZINCO, s * 1.32, ALTO + 0.65])
  return { lontano: colorati(L), fusto: colorati(fusto), testa: testa(1), testaGiu: testa(-1), materasso: materassoPilone(0xc9311f), arancio: materassoPilone(0xe05a1a), neve: nevePiede() }
}
/** Il materiale della testa: le ruote girano alla velocità della fune, i bilancieri cedono quando passa una morsa e la rulliera si piega
 *  come la fune. `stato` è di ogni pilone: [piega, dov'è la morsa più vicina sulla fune che sale, e su quella che scende]. */
function materialeTesta(base) {
  const inv = inverno(base), m = base.clone(), giro = (m.userData.giro = { value: 0 })
  m.onBeforeCompile = (s, r) => {
    inv.onBeforeCompile(s, r); s.uniforms.uGiro = giro
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 ruota, stato; attribute vec4 snodo; uniform float uGiro;
      vec2 gira(vec2 v, float a){ float c=cos(a), k=sin(a); return vec2(v.x*c-v.y*k, v.x*k+v.y*c); } float cede(float x){ return x*exp(-x*x); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif(ruota.z!=0.) objectNormal.yz=gira(objectNormal.yz,uGiro*ruota.z);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float zr=position.z; if(ruota.z!=0.){ transformed.yz=ruota.xy+gira(transformed.yz-ruota.xy,uGiro*ruota.z); zr=ruota.y; }
          if(snodo.w>.1){ float lat=sign(ruota.x), g=snodo.z>0.?stato.y:stato.z; vec2 c=vec2(ruota.x+lat*${PERNO_COPPIA},snodo.x);
            if(snodo.w>.9) transformed.yz=c+gira(transformed.yz-c,-lat*.07*cede((g-snodo.x)/.27));
            c=vec2(ruota.x+lat*${PERNO_QUATTRO},snodo.y); transformed.yz=c+gira(transformed.yz-c,-lat*.034*cede((g-snodo.y)/.55)); }
          transformed.y+=stato.x*zr*zr; }`)
  }
  m.customProgramCacheKey = () => 'testa-pilone'; return m
}

/** Il piazzale di neve battuta sotto una costruzione: piano dentro l'impronta, poi scende a raccordarsi col pendio,
 *  così niente resta sospeso. `quota` è il terreno vero, `oggetto` la costruzione già posata. */
let viaDi = null
/** Il paese dice dove passano le strade: lì il piazzale resta sotto, non copre l'asfalto. */
export const segnaStrade = (f) => { viaDi = f }
export function scarpata(quota, oggetto, w, z0, z1, neve) {
  const m = 10, g = new THREE.PlaneGeometry(2 * (w + m), z1 - z0 + 2 * m, 36, 48).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), p = g.attributes.position
  const c = Math.cos(oggetto.rotation.y), s = Math.sin(oggetto.rotation.y), o = oggetto.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), X = o.x + x * c + z * s, Z = o.z - x * s + z * c, h = quota(X, Z) - o.y
    if (viaDi?.(X, Z)) { p.setY(i, h - 0.8); continue }
    const d = Math.hypot(Math.max(0, Math.abs(x) - w), Math.max(0, z0 - z, z - z1)), t = Math.min(1, d / m), k = t * t * (3 - 2 * t)
    const mosso = 0.14 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3) * Math.min(1, d / 2)
    p.setY(i, h < 0 ? -0.05 * (1 - k) + (h - 0.5) * k + mosso : -0.05 - 0.6 * k)
  }
  g.computeVertexNormals(); const q = new THREE.Mesh(g, neve); q.receiveShadow = true; return q
}
const NEVE = std(0xeef3fa, { roughness: 0.93 })

/** La quota della fune su una serie di appoggi [s, quota]: catenaria appesa fra i piloni, tonda sulle rulliere. */
const pancia = (L) => Math.min(2.6, L * 0.022)
export function quotaLinea(P, curve, s) {
  let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++
  const a = P[i], b = P[i + 1], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])))
  let y = a[1] + (b[1] - a[1]) * t - pancia(b[0] - a[0]) * 4 * t * (1 - t)
  for (const c of [curve[i], curve[i + 1]]) if (c) { const d = c.w - Math.abs(s - c.s); if (d > 0) y += c.delta * d * d / (4 * c.w) }
  return y
}
const curveDi = (P) => P.map((p, i) => { if (!i || i === P.length - 1) return null
  const a = P[i - 1], b = P[i + 1], l1 = p[0] - a[0], l2 = b[0] - p[0]
  return { s: p[0], delta: (b[1] - p[1]) / l2 - 4 * pancia(l2) / l2 - (p[1] - a[1]) / l1 - 4 * pancia(l1) / l1, w: Math.min(3.2, l1 / 2, l2 / 2) } })

// ───────── Il convoglio: i veicoli fanno un anello solo. In linea vanno a passo costante; in stazione la morsa si stacca,
// rallentano, girano attorno al fondo e riaccelerano. Le vecchie seggiole fisse girano alla velocità della fune.
const PASSI = { cabinovia: [5.5, 0.9, 9], seggiovia: [4.6, 1.2, 8.4], fissa: [2.3, 2.3, 7.5] }, SPINTA = 1.38 // la rampa delle gomme finisce dove finisce la rotaia: lì la morsa ha la velocità della fune e si chiude
// Il moto relativo a una spinta costante è una sinusoide smorzata. A ogni
// cambio di spinta si sposta l'equilibrio, ma angolo e velocità restano
// quelli del tratto prima. Prepariamo i due coefficienti una volta per linea.
// Il primo giro raccoglie anche la coda della curva a valle per il secondo.
const FRENO = 0.42, PULSAZIONE = 1.9
function pendolo(tratti) {
  let x = 0, v = 0
  for (let giro = 0; giro < 2; giro++) for (const q of tratti) {
    const a = q.coseno = x - q.acc, b = q.seno = (v + FRENO * a) / PULSAZIONE
    const f = Math.exp(-FRENO * q.t), c = f * Math.cos(PULSAZIONE * q.t), s = f * Math.sin(PULSAZIONE * q.t)
    x = q.acc + a * c + b * s
    v = PULSAZIONE * (b * c - a * s) - FRENO * (x - q.acc)
  }
}
function beccheggio(acc, t, a, b) {
  return 0.062 * (acc + Math.exp(-FRENO * t) * (a * Math.cos(PULSAZIONE * t) + b * Math.sin(PULSAZIONE * t)))
}
function corsa(imp) {
  const fissa = imp.posti <= 2, [v, l, ogni] = PASSI[fissa ? 'fissa' : imp.tipo === 'cabinovia' ? 'cabinovia' : 'seggiovia'], zv = giroDi(imp.nome, 'valle'), zm = giroDi(imp.nome, 'monte')
  const da = -zv, a = imp.L + zm, lungo = a - da, semi = PI * DIST, rampa = (v * v - l * l) / (2 * SPINTA), kv = fissa ? 0 : zv + 1.2, km = fissa ? 0 : zm + 1.2, piena = Math.max(1, lungo - kv - km - 2 * rampa)
  const tratti = [[kv, l, l], [rampa, l, v], [piena, v, v], [rampa, v, l], [km, l, l], [semi, l, l], [km, l, l], [rampa, l, v], [piena, v, v], [rampa, v, l], [kv, l, l], [semi, l, l]].filter((t) => t[0] > 1e-6).map(([d, v0, v1]) => ({ d, v0, v1, t: 2 * d / (v0 + v1), acc: (v1 * v1 - v0 * v0) / (2 * d) }))
  tratti.forEach((q, i) => { q.prima = tratti[(i + tratti.length - 1) % tratti.length].acc })
  pendolo(tratti)
  const T = tratti.reduce((s, q) => s + q.t, 0), n = Math.max(2, Math.round(T / ogni))
  // dove stanno le morse sulla fune: s = fase ± fune passata, a passo costante
  let d0 = 0, t0 = 0; const fasi = []; for (const q of tratti) { if (q.d === piena && q.v0 === v && q.v1 === v && fasi.length < 2) fasi.push(fasi.length ? a + lungo + semi - d0 + v * t0 : da + d0 - v * t0); d0 += q.d; t0 += q.t }
  return { v, da, a, lungo, semi, T, n, ogni: T / n, fasi, fissa, rampa: 1.2 + rampa, // da qui in fuori la morsa va come la fune
   
    dove(t) { t = ((t % T) + T) % T; let d = 0; for (const q of tratti) { if (t <= q.t) return [d + q.v0 * t + q.acc * t * t / 2, q.acc, t, q.prima, q.coseno, q.seno]; t -= q.t; d += q.d } return [0, 0, 0, 0, 0, 0] },
    quando(d) { let t = 0; for (const q of tratti) { if (d <= q.d) return t + (q.acc ? (Math.sqrt(q.v0 * q.v0 + 2 * q.acc * d) - q.v0) / q.acc : d / q.v0); t += q.t; d -= q.d } return t }, // dopo quanto tempo ha fatto d metri
    passo(s) { let d = Math.max(0, s - da); for (const q of tratti) { if (d <= q.d) return Math.sqrt(q.v0 * q.v0 + 2 * q.acc * d); d -= q.d } return v } }
}
/** Dov'è la morsa più vicina a un pilone, in metri lungo la linea (negativa = più a valle). */
const morsaVicina = (imp, s, lato) => { const h = imp.passoMorse, q = (((lato > 0 ? s - imp.fasi[0] - imp.corda : s - imp.fasi[1] + imp.corda) % h) + h) % h; return q < h / 2 ? -q : h - q }
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const su = new THREE.Vector3(0, 1, 0), uno = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), MM = new THREE.Matrix4(), C = new THREE.Matrix4(), A = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), PV = new THREE.Matrix4(), PALLA = new THREE.Sphere()

export class Impianti {
  constructor(scena, centro) {
    this.centro = centro; this.gruppo = new THREE.Group(); scena.add(this.gruppo); this.lista = []; this.G = sgrossata(geometrie)
    const pilone = std(0xffffff, { vertexColors: true, metalness: 0.55, roughness: 0.45 }), pad = inverno(std(0xffffff, { vertexColors: true, roughness: 0.62 }))
    this.m = {
      pilone: inverno(pilone), zinco: pilone, lontano: std(0xffffff, { vertexColors: true, metalness: 0.5, roughness: 0.5 }), neve: neveSmossa(),
      materasso: pad, veicoli: materialiVeicoli(), fune: std(0x9aa1a7, { metalness: 0.72, roughness: 0.42 }), cabina: vetroCabina(),
    }
    this.treccia = new Treccia(this.m.fune); this.m.cabinaMia = vetroCabina(); this.m.cabinaMia.opacity = 0.16
    this.cache = new Map()
  }

  forme(chiave, fa) { if (!this.cache.has(chiave)) this.cache.set(chiave, fa()); return this.cache.get(chiave) }

  l(imp, s) { // distanza laterale dall'asse pista al metro s
    const p = imp.p; let i = 0; while (i < p.length - 2 && s > p[i + 1][0]) i++
    const a = p[i], b = p[i + 1]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0] || 1)))
  }
  x(imp, s) { return this.centro(s) + this.l(imp, s) }

  /** C'è un impianto a meno di `raggio` metri da (l, s)? Serve a lasciare il corridoio nel bosco. */
  occupato(l, s, raggio = 7) { return this.lista.some((i) => s > i.da - 12 && s < i.a + 12 && Math.abs(this.l(i, s) - l) < raggio) }

  /** Piloni e veicoli di una linea dentro `gruppo`. La linea sa dire: L, punto(s) → [x, z], quota(s), giro(s) (dove guarda chi sale),
   *  suolo(x, z) e dove posano i piloni (pali = [[s, curva]]). Vale per il mondo aperto e per le gare. */
  monta(imp, gruppo) {
    const G = this.G, m = this.m, ist = (geo, mat, quanti, ombra = false) => { const o = new THREE.InstancedMesh(geo, mat, Math.max(1, quanti)); o.count = 0; o.castShadow = ombra; o.receiveShadow = true; o.frustumCulled = false; gruppo.add(o); return sfoltisci(o) }
    gruppo.add(this.treccia.o); imp.stazioni = []; imp.corsa = corsa(imp); imp.fasi = imp.corsa.fasi; imp.passoMorse = imp.corsa.v * imp.corsa.ogni; imp.corda = 0
    imp.freccia ??= panciaVera; imp.cala = imp.corsa.fissa ? () => 0 : (s) => 0.11 * (1 - smooth(6.6, 8.6, Math.min(imp.valle ? s : 99, imp.monte ? imp.L - s : 99))) // in stazione la fune scende sotto le morse aperte
    imp.mFune = this.forme('mf' + imp.nome, () => materialeFune(m.fune)); imp.mTesta = this.forme('mt' + imp.nome, () => materialeTesta(m.zinco)); Object.assign(imp.mFune.userData.stato.fase.value, { x: imp.fasi[0], y: imp.fasi[1] }); imp.mFune.userData.stato.passo.value = imp.passoMorse; imp.mFune.userData.stato.quota.value = 0.05 + 0.05 * (imp.nome.length % 3)
    imp.piloni = imp.pali.map(([s, curva]) => {
      const [x, z] = imp.punto(s), y = imp.quota(s), h = imp.suolo(x, z), k = (y - h) / (ALTO + 0.15), rot = Q.setFromAxisAngle(su, imp.giro(s)).clone(), w = 3.2 // i piloni più bassi hanno il fusto più corto
      const pend = -Math.atan((imp.quota(s + w) - imp.quota(s - w)) / (2 * w)), n = new THREE.Vector3(imp.suolo(x - 1.2, z) - imp.suolo(x + 1.2, z), 2.4, imp.suolo(x, z - 1.2) - imp.suolo(x, z + 1.2)).normalize()
      return { s, x, y, z, giu: (curva?.delta ?? 0) > 0.03, piega: curva ? curva.delta / (4 * curva.w) : 0,
        m: new THREE.Matrix4().compose(new THREE.Vector3(x, h, z), rot, new THREE.Vector3(1, k, 1)), base: new THREE.Matrix4().compose(new THREE.Vector3(x, h, z), rot, uno),
        testa: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), rot.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pend)), uno),
        neve: new THREE.Matrix4().compose(new THREE.Vector3(x, h - 0.03, z), new THREE.Quaternion().setFromUnitVectors(su, n), uno) }
    })
    const n = imp.piloni.length, vicini = Math.min(n, 12), pieghevole = (geo) => { const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a); g.setAttribute('stato', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, vicini) * 3), 3)); Object.assign(g.userData, { gradini: geo.userData.gradini, magri: geo.userData.magri }); return g }
    imp.vicini = [ist(G.fusto, m.pilone, vicini, true), ist(/Saxner|Rinneralm|Enzian|Racines-Giovo|Wasserfalleralm/.test(imp.nome) ? G.arancio : G.materasso, m.materasso, vicini, true)]; imp.piedi = ist(G.neve, m.neve, vicini)
    imp.teste = [ist(pieghevole(G.testa), imp.mTesta, vicini, true), ist(pieghevole(G.testaGiu), imp.mTesta, vicini, true)]; imp.lontani = ist(G.lontano, m.lontano, n)

    // i veicoli: interi da vicino, sagome leggere più in là
    const v = m.veicoli, nv = 24, lontani = 90, F = imp.tipo === 'cabinovia' ? this.forme('cabina', () => sgrossata(cabina)) : this.forme('s' + imp.posti + imp.nome, () => sgrossata(() => seggiola(imp.posti, imp.nome))), avvisa = (e) => console.warn('[folla]', e), per = (squadra, o) => { o.userData.squadra = squadra; return o }
    imp.numeri = this.numeri(imp, F, gruppo, nv); imp.valle0 = imp.punto(0); imp.monte0 = imp.punto(imp.L); folla().then((f) => { imp.vivi = new Figuranti(imp, gruppo, f, v.ferro) }).catch(avvisa)
    imp.gente = []; imp.cupole = []; imp.morse = ist(this.apribile(this.forme(imp.posti <= 2 ? 'morsaFissa' : 'morsa', () => ({ g: sgrossata(imp.posti <= 2 ? morsaFissa : morsa) })).g, nv), v.morsa, nv)
    if (imp.tipo === 'cabinovia') {
      const t = this.forme('targa', targaCabina)
      imp.veicoli = [ist(F.ferro, v.ferro, nv, true), ist(F.guscio, v.scocca, nv, true), ist(F.vetro, m.cabina, nv), ist(F.nero, v.sedile, nv), ist(t.g, t.m, nv)]
      Object.assign(imp.veicoli[3].userData, { fino: 4.5, taglio: 0.1 }) // l'interno, da fuori, si vede solo attraverso il vetro
      imp.ante = [ist(F.ante[0], v.scocca, nv), ist(F.ante[1], v.scocca, nv), ist(F.vetriAnte[0], m.cabinaMia, nv), ist(F.vetriAnte[1], m.cabinaMia, nv)]; imp.leggeri = [ist(F.lontano, v.scocca, lontani), null]
      imp.vetroMio = ist(F.vetro, m.cabinaMia, 1) // il vetro della tua cabina è più chiaro: ti si deve vedere
      // Gli sci viaggiano sul portasci di Figuranti, seguendo le ante e le mani dei passeggeri.
      folla().then((f) => { for (const q of [2, 4]) imp.gente.push(per(q, ist(this.forme('gc' + q, () => ({ g: inCabina(f, q) })).g, materialeGente, nv))) }).catch(avvisa)
    } else {
      imp.veicoli = [ist(F.telaio, v.ferro, nv, true), ist(F.sedili, v.sedile, nv, true)]; imp.barra = ist(F.barra, v.ferro, nv); imp.leggeri = [ist(F.lontanoSu, v.lontano, lontani), ist(F.lontanoGiu, v.lontano, lontani)]
      if (F.lontanoVetro) imp.leggeri.push(ist(F.lontanoVetro, v.lontano, 2 * lontani))
      if (F.vetro) imp.cupole = [ist(F.vetro, v.cupola(F.stile), nv), ist(F.bordo, v.scocca, nv)]
      folla().then((f) => { for (const q of [1, 2, 3, 4]) imp.gente.push(per(q, ist(this.forme('g' + imp.posti + q, () => ({ g: seduti(f, imp.posti, q) })).g, materialeGente, nv, true))) }).catch(avvisa)
    }
    for (const o of [...imp.veicoli, ...(imp.ante ?? []), ...imp.cupole, ...imp.leggeri, ...imp.gente, imp.barra, imp.morse, imp.numeri, imp.vetroMio]) if (o) o.userData.inAria = true // appesi alla fune: la prova degli appoggi li lascia stare
  }

  apribile(geo, nv) { const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a); g.setAttribute('apre', new THREE.InstancedBufferAttribute(new Float32Array(nv), 1)); Object.assign(g.userData, { gradini: geo.userData.gradini, magri: geo.userData.magri }); return g }
  /** Le funi di un impianto del mondo aperto: l'anello traente e il cavo dei comandi sopra i piloni. */
  funi(imp) { const F = corde(imp, imp.mFune, DIST), alto = cavoAlto(imp, imp.mFune); if (alto.length) { const o = F[0]; o.geometry = mergeGeometries([o.geometry, ...alto.map((q) => q.geometry)]); o.geometry.computeBoundingSphere(); o.geometry.boundingSphere.radius += 1.5 } imp.corde = F; return F } // il cavo sta nella prima maglia: un disegno in meno
  numeri(imp, F, gruppo, nv) { // il numero di ogni veicolo: la cella della tela la sceglie l'istanza
    const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(F.numero.attributes)) g.setAttribute(k, a); g.setIndex(F.numero.index); g.setAttribute('cella', new THREE.InstancedBufferAttribute(new Float32Array(nv), 1))
    const o = new THREE.InstancedMesh(g, this.m.veicoli.numeri, nv); o.count = 0; o.frustumCulled = false; gruppo.add(o); return o
  }

  /** Posa la stazione di un capo: le si dice com'è il suolo lì attorno e dove passa la fune, così niente resta sospeso. */
  posaStazione(imp, capo, manto = false) {
    const valle = capo === 'valle', [x, z] = imp.punto(valle ? 0 : imp.L), giro = imp.giro(valle ? 0 : imp.L) + (valle ? PI : 0), y = imp.suolo(x, z), c = Math.cos(giro), s = Math.sin(giro)
    const corda = (b, k) => { const q = Math.min(imp.L - 3.4, Math.max(3.4, valle ? -b : imp.L + b)); return imp.quota(q) - k * imp.cala(q) - y }
    const S = stazione(imp, capo, { manto, suolo: (a, b) => imp.suolo(x + a * c + b * s, z - a * s + b * c) - y, corda: (b) => corda(b, 0), fune: (b) => corda(b, 1), passo: (b) => imp.corsa.passo(valle ? -b : imp.L + b), vFune: imp.corsa.v, rampa: imp.corsa.rampa })
    S.position.set(x, y, z); S.rotation.y = giro; if (valle && S.userData.nastro) imp.nastro = { y, zN: S.userData.nastro }; S.userData.tempo = () => imp.tempo ?? 0; imp.stazioni.push({ S, x, z, via: null, n: 0 }); return S
  }

  /** Da che parte si guarda: quello che sta alle spalle, oltre l'ombra che può fare, non si disegna. */
  guarda(camera) { camera.updateMatrixWorld(); this.occhio = camera; (this.vista ??= new THREE.Frustum()).setFromProjectionMatrix(PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)) }
  davanti(x, y, z, d) { if (!this.vista || d < 55) return true; PALLA.center.set(x, y - 6, z); PALLA.radius = 12 + d * 0.05; return this.vista.intersectsSphere(PALLA) }

  /** Muove una linea: chi guarda sta in (x, y, z). In linea i veicoli dondolano appena; se ci sei seduto tu, il convoglio va al tuo passo. */
  muoviLinea(imp, x, y, z, t) {
    for (const q of imp.stazioni) { // da lontano restano i corpi grossi: scritte, vetri chiari, orme, gente e puleggia non si leggono più
      const via = Math.hypot(q.x - x, q.z - z) > MISURE.stazioniIntere, n = q.S.children.length; if (via === q.via && n === q.n) continue; q.via = via; q.n = n
      q.S.traverse((o) => { if (o.isMesh && (o.material.transparent || o.material.map || o.geometry.attributes.position.count < 130 || o.material === materialeGente || o.material.userData.piccola)) o.visible = !via })
    }
    const K = imp.corsa, [sc0] = imp.proietta(x, z), sc = imp.mia ? Math.min(imp.L, imp.mia.s) : sc0, [cx, cz] = imp.punto(sc), vicino = Math.hypot(cx - x, cz - z) < 800, soglia = imp.tipo === 'cabinovia' ? MISURE.cabineVicine : MISURE.seggioleVicine, quanti = Math.min(23, MISURE.veicoliVicini)
    const mia = imp.mia, sopra = !!mia // sei su questo impianto? Allora sotto di te c'è la tua seggiola (o la tua cabina)
    const dt = t - (imp.tPrima ?? -1e9); imp.tPrima = t
    if (mia?.aggancia) { mia.aggancia = false; imp.tempo = K.quando(Math.max(0, mia.s - K.da)) - (imp.tipo === 'cabinovia' ? 1 : 0) * K.ogni } // a ogni stacco il convoglio si mette in fase: la tua è una delle vuote
    else if (dt < 0 || dt > 1) imp.tempo = t; else imp.tempo += sopra && dt > 0 && imp.sPrima !== undefined ? Math.min(8, Math.max(0, (sc - imp.sPrima) / dt / K.passo(sc))) * dt : dt * (sopra ? 1 : imp.va ?? 1)
    imp.sPrima = sopra ? sc : undefined
    this.muoviFune(imp, t)
    let a = 0, f = 0, palo = 1e9, fusto = 1e9, veicolo = sopra ? 0 : 1e9; const h = [0, 0], nitido = Math.min(1.6, MISURE.minuterie / 90) // da qui in poi: quanto è vicino il più vicino, per togliere i pezzetti
    for (const p of imp.piloni) {
      const d = Math.hypot(p.x - x, p.z - z); if (p.caduto || !this.davanti(p.x, p.y, p.z, d)) continue // quelli caduti li disegna crolli.js
      palo = Math.min(palo, Math.hypot(d, p.y - y)); fusto = Math.min(fusto, d); if (d < MISURE.piloniVicini && a < imp.piedi.instanceMatrix.count) { for (const o of imp.vicini) o.setMatrixAt(a, p.m); imp.piedi.setMatrixAt(a, p.neve); a++; const k = p.giu ? 1 : 0, T = imp.teste[k]; T.setMatrixAt(h[k], p.testa); T.geometry.attributes.stato.setXYZ(h[k]++, p.piega, morsaVicina(imp, p.s, 1), morsaVicina(imp, p.s, -1)) } else if (d < MISURE.piloniLontani) imp.lontani.setMatrixAt(f++, p.m)
    }
    for (const o of imp.teste) o.userData.vicino = palo / nitido; for (const o of imp.vicini) o.userData.vicino = fusto / nitido // il materasso ce l'hai davanti al naso anche se la testa è lassù
    for (const o of [...imp.vicini, imp.piedi]) { o.count = a; o.visible = a > 0; o.instanceMatrix.needsUpdate = true }
    imp.teste.forEach((o, k) => { o.count = h[k]; o.visible = h[k] > 0; o.instanceMatrix.needsUpdate = o.geometry.attributes.stato.needsUpdate = true })
    imp.lontani.count = f; imp.lontani.visible = f > 0; imp.lontani.instanceMatrix.needsUpdate = true

    const portasci = imp.vivi?.portasci
    portasci?.inizia(this.occhio?.position)
    let n = 0; const l = [0, 0, 0]; for (const o of imp.gente) o.userData.qui = 0
    imp.vivi?.persone?.inizia(x, z, t)
    const intero = (pieno, alzata, numero, s, vetro = true, barra, squadra) => {
      (imp.chi ??= [])[n] = vetro ? numero : undefined; (imp.carichi ??= [])[n] = pieno // chi c'è in ogni posto disegnato: serve a crolli.js
      const ferma = 1 - smooth(5, 8.5, Math.min(s, imp.L - s)) // nelle stazioni la porta è aperta e la barra è su
      if (imp.ante) for (let k = 0; k < 4; k++) imp.ante[k].setMatrixAt(n, C.multiplyMatrices(M, antaAperta(A, k & 1, ferma)))
      if (imp.barra) imp.barra.setMatrixAt(n, C.multiplyMatrices(M, barraMossa(A, barra ?? (imp.posti <= 2 ? ferma : 1 - smooth(8, 15, s) * smooth(8, 17, imp.L - s)))))
      imp.numeri.setMatrixAt(n, M); imp.numeri.geometry.attributes.cella.setX(n, numero % 100)
      for (const o of imp.veicoli) if (vetro || !imp.vetroMio || o !== imp.veicoli[2]) o.setMatrixAt(n, M)
      imp.morse.setMatrixAt(n, MM); imp.morse.geometry.attributes.apre.setX(n, K.fissa ? 0 : 1 - smooth(8.1, 8.9, Math.min(s, imp.L - s))); if (imp.cupole.length) { cupolaMondo(C, M, A, alzata); for (const o of imp.cupole) o.setMatrixAt(n, C) }
      n++
      if (pieno) {
        portasci?.pieni(M, ferma, pieno)
        if (squadra === undefined || !imp.vivi?.sedute(squadra, pieno, M)) for (const o of imp.gente) if (o.userData.squadra === pieno) o.setMatrixAt(o.userData.qui++, M)
      }
    }
    // Nelle curve di stazione le cabine consecutive distano meno di
    // nove metri. Riserva soltanto il posto della vettura del giocatore.
    const riserva = sopra && imp.tipo === 'cabinovia' ? .7 * K.ogni * K.passo(0) : 9
    if (vicino) for (let i = 0; i < K.n; i++) {
      if (imp.persi?.has(i)) continue // è caduto
      const [d, acc, da, , coseno, seno] = K.dove(imp.tempo + i * K.ogni); let s, lat, gira = 0
      if (d < K.lungo) { s = K.da + d; lat = 1 } else if (d < K.lungo + K.semi) { const u = (d - K.lungo) / DIST; s = K.a + DIST * Math.sin(u); lat = Math.cos(u); gira = -u } else if (d < 2 * K.lungo + K.semi) { s = K.a - (d - K.lungo - K.semi); lat = -1; gira = PI } else { const u = (d - 2 * K.lungo - K.semi) / DIST; s = K.da - DIST * Math.sin(u); lat = -Math.cos(u); gira = PI - u }
      if (Math.abs(s - sc) > MISURE.veicoliLontani || (sopra && lat > 0 && Math.abs(s - sc) < riserva)) continue
      const q = Math.min(imp.L - 3.4, Math.max(3.4, s)), yaw = imp.giro(q), [px, pz] = imp.punto(s), sale = d < K.lungo
      V.set(px + Math.cos(yaw) * DIST * lat, imp.quota(q), pz - Math.sin(yaw) * DIST * lat)
      const libero = smooth(6, 20, Math.min(s, imp.L - s)), dist = Math.hypot(V.x - x, V.z - z); if (!this.davanti(V.x, V.y, V.z, dist)) continue
      // Distanza dalla stazione di partenza nella direzione di marcia.
      // Nelle due curve del convoglio le vetture sono sempre vuote.
      const cabina = imp.tipo === 'cabinovia', ritorno = cabina && gira === PI ? caricoRitorno(i) : 0
      const percorrenza = sale ? s : imp.L - s
      const occupata = cabina ? percorrenza > -.2 && percorrenza < imp.L - 1.2 : s > .5 && s < imp.L - .5
      const pieno = occupata ? (sale ? equipaggio(imp, numero(K, i, imp.tempo)) : ritorno) : 0
      // Anche le sagome lontane seguono lo stesso pendolo. Le rulliere vicine
      // possono lasciare due impulsi sovrapposti, che si spengono senza scalini.
      const dir = sale ? 1 : -1, capo = Math.min(s, imp.L - s)
      let colpo = 0
      if (libero > 0) for (const p of imp.piloni) {
        const m = (s - p.s) * dir
        if (m > 0 && m < 40) {
          const tau = m / K.v
          colpo += 0.034 * Math.exp(-0.45 * tau) * Math.sin(1.9 * tau) * smooth(40, 30, m)
        }
      }
      const larga = K.fissa ? 0 : beccheggio(acc, da, coseno, seno), raffica = (0.6 + 0.4 * Math.sin(t * 0.21 + s * 0.004)) * (1 + 2.4 * (imp.vento?.soffia ?? 0)), sale2 = pieno && capo < 9 ? 0.012 * Math.sin(t * 5.1 + i) * smooth(9, 5, capo) * smooth(-1.5, 0.5, percorrenza) * caricoSedile(imp, percorrenza) : 0
      M.compose(V, Q.setFromEuler(E.set(larga + libero * (colpo + 0.009 * Math.sin(t * 1.9 + i * 2.4)), yaw + gira, sale2 + 0.017 * libero * raffica * Math.sin(t * 1.27 + i * 1.7))), uno)
      // In stazione la cupola si apre anche sulle vuote. In linea alcuni
      // passeggeri la tengono chiusa a qualunque distanza dall'osservatore.
      const chiusa = pieno && i % 4 !== 1 ? 0 : sale ? smooth(10, 24, s) * smooth(10, 24, imp.L - s) : smooth(10, 24, imp.L - s) * smooth(8, 20, s)
      if (dist < soglia && n < quanti) {
        veicolo = Math.min(veicolo, Math.hypot(dist, V.y - y) - 2.5)
        if (capo < (cabina ? 8 : 6) && (lat > 0 || ritorno)) imp.vivi?.oscillazione(i, M, yaw + gira, imp.tempo, pieno)
        MM.compose(V, Q.setFromEuler(E.set(-Math.atan((imp.quota(q + 0.6) - imp.quota(q - 0.6)) / 1.2) * (sale ? 1 : gira === PI ? -1 : 0), yaw + gira, 0)), uno)
        intero(pieno, 1 - chiusa, i, s, true, undefined, cabina ? i : sale ? numero(K, i, imp.tempo) : undefined)
      } else {
        const k = imp.leggeri[1] && !pieno ? 1 : 0
        if (l[k] >= 90) continue
        imp.leggeri[k].setMatrixAt(l[k]++, M)
        if (imp.leggeri[2]) imp.leggeri[2].setMatrixAt(l[2]++, cupolaMondo(C, M, A, 1 - chiusa))
      }
    }
    let tua = 0
    if (sopra) { // per ultima, così il vetro comune si ferma prima e la tua cabina ha il suo
      const q = Math.min(imp.L - 3.4, Math.max(3.4, mia.s)), [px, pz] = imp.punto(mia.s), yaw = imp.giro(q)
      V.set(px + Math.cos(yaw) * DIST, imp.quota(q) + mia.su, pz - Math.sin(yaw) * DIST); M.compose(V, Q.setFromAxisAngle(su, yaw), uno); MM.compose(V, Q.setFromEuler(E.set(-Math.atan((imp.quota(q + 0.6) - imp.quota(q - 0.6)) / 1.2), yaw, 0)), uno)
      M.compose(V, Q.setFromEuler(E.set(mia.dondola, yaw, mia.rolla)), uno); intero(false, mia.cupola, imp.nome.length * 7, mia.s, false, mia.barra); tua = 1; if (imp.vetroMio) imp.vetroMio.setMatrixAt(0, M)
    }
    imp.numeri.geometry.attributes.cella.needsUpdate = imp.morse.geometry.attributes.apre.needsUpdate = true; imp.vivi?.muovi(x, z, imp.tempo, t)
    portasci?.fine()
    for (const o of [...imp.veicoli, ...imp.cupole, imp.morse, ...(imp.ante ?? []), ...(imp.barra ? [imp.barra] : []), ...imp.gente]) o.userData.vicino = veicolo / nitido
    for (const o of [...imp.veicoli, ...imp.cupole, imp.morse, imp.numeri, ...(imp.ante ?? []), ...(imp.barra ? [imp.barra] : [])]) { o.count = imp.vetroMio && o === imp.veicoli[2] ? n - tua : n; o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true }
    if (imp.vetroMio) { imp.vetroMio.count = tua; imp.vetroMio.visible = tua > 0; imp.vetroMio.instanceMatrix.needsUpdate = true }
    imp.leggeri.forEach((o, k) => { if (o) { o.count = l[k]; o.visible = l[k] > 0; o.instanceMatrix.needsUpdate = true } })
    for (const o of imp.gente) { const g = o.count = o.userData.qui; o.visible = g > 0; o.instanceMatrix.needsUpdate = true }
  }

  /** Quanta fune è passata: da qui il giro dei trefoli, delle ruote e delle pulegge. Dove l'occhio è a pochi metri si posa la treccia coi trefoli in rilievo. */
  muoviFune(imp, t) {
    const st = imp.mFune.userData.stato, K = imp.corsa; imp.corda = K.v * imp.tempo; st.corda.value = imp.corda % imp.passoMorse; st.arco.value = imp.corda % 3700; imp.mTesta.userData.giro.value = imp.corda / R % (2 * PI)
    if (this.trecciaT !== t) { this.trecciaT = t; this.trecciaD = MISURE.treccia; this.treccia.o.visible = false; if (this.conTreccia) this.conTreccia.pezzo.value.z = 0; this.conTreccia = null }
    const c = this.occhio?.position; if (!c || !imp.arcoDi || imp.L < 40) return
    const [s1, l] = imp.proietta(c.x, c.z), s = Math.min(imp.L - 3.45 - MEZZA_TRECCIA, Math.max(3.45 + MEZZA_TRECCIA, s1)), lato = l > 0 ? 1 : -1, y = imp.quota(s), d = Math.hypot(l - lato * DIST, y - c.y, s1 - s)
    if (d > this.trecciaD) return
    if (this.conTreccia) this.conTreccia.pezzo.value.z = 0
    this.trecciaD = d; this.conTreccia = st; const viva = (q) => imp.quota(q) - imp.cala(q) + teso(imp, q, lato)
    const u = this.treccia.u; u.uVero.value = imp.arcoDi(s, lato); u.uArco.value = st.arco.value; u.uQuota.value = st.quota.value; st.pezzo.value.set(s, lato, this.treccia.posa(imp, s, lato, DIST, viva, d), 0)
  }

  /** Le linee di gara e di lezione: qui si parla in metri di pista (z = −s, il monte sta all'inizio). */
  prepara(definizioni, altezza) {
    for (const o of [...this.gruppo.children]) { this.gruppo.remove(o); o.traverse((q) => { if (q.userData.mio && q.geometry) q.geometry.dispose() }) }
    this.lista = []
    for (const def of definizioni) {
      const p = [...def.p].sort((a, b) => a[0] - b[0]).filter((q, i, t) => !i || q[0] - t[i - 1][0] > 2)
      if (p.length < 2) continue
      for (const [i, vero] of [[0, def.monte], [p.length - 1, def.valle]]) if (vero && Math.abs(p[i][1]) <= 17) p[i] = [p[i][0], (p[i][1] < 0 ? -1 : 1) * 24]
      const imp = { ...def, p, da: p[0][0], a: p.at(-1)[0] }; imp.L = imp.a - imp.da
      // piloni ogni PASSO metri, ma mai in mezzo alla pista
      const posti = [imp.da]
      for (let s = imp.da + PASSO; s < imp.a - PASSO * 0.4; s += PASSO) {
        let q = s; if (Math.abs(this.l(imp, q)) < 20) { q = [s - 14, s + 14, s - 26, s + 26].find((v) => Math.abs(this.l(imp, v)) >= 20); if (q === undefined) continue }
        if (q - posti.at(-1) > 22) posti.push(q)
      }
      posti.push(imp.a)
      // le stazioni stanno solo dove l'impianto comincia o finisce davvero: lì la fune scende alla puleggia in due passi
      const capi = [[imp.da, def.monte, 1, 'monte'], [imp.a, def.valle, -1, 'valle']].filter(([, vero]) => vero), tipo = new Map(), alto = inStazione(imp)
      for (const [c, , verso] of capi) {
        for (let i = posti.length - 1; i >= 0; i--) if (posti[i] !== imp.da && posti[i] !== imp.a && Math.abs(posti[i] - c) < 40) posti.splice(i, 1)
        tipo.set(c, alto); if (imp.L > 60) { posti.push(c + verso * 24, c + verso * 9); tipo.set(c + verso * 24, BASSO); tipo.set(c + verso * 9, alto + 0.12) }
      }
      posti.sort((a, b) => b - a) // dalla valle al monte
      const P = posti.map((s) => [imp.a - s, altezza(this.x(imp, s), -s) + (tipo.get(s) ?? ALTO)]), curve = curveDi(P)
      imp.punto = (s) => { const q = imp.a - s; return [this.x(imp, q), -q] }; imp.quota = (s) => quotaLinea(P, curve, s); imp.suolo = altezza; imp.sostegni = P; imp.curve = curve; imp.freccia = pancia
      imp.giro = (s) => { const q = Math.min(imp.L - 2, Math.max(2, s)), [ax] = imp.punto(q - 2), [bx] = imp.punto(q + 2); return Math.atan2(bx - ax, 4) }
      imp.proietta = (x, z) => { const s = imp.a + z, [px] = imp.punto(s); return [Math.min(imp.L, Math.max(0, s)), x - px] }
      imp.pali = P.map(([s], i) => [s, curve[i], tipo.get(imp.a - s)]).filter(([, , q]) => q === undefined || q === BASSO)
      this.monta(imp, this.gruppo)
      // le funi, continue da un capo all'altro
      for (const f of [...corde(imp, imp.mFune, DIST, { valle: !!def.valle, monte: !!def.monte }), ...cavoAlto(imp, imp.mFune)]) { f.userData.mio = true; f.frustumCulled = false; this.gruppo.add(f) }
      for (const [, , , capo] of capi) {
        const [x, z] = imp.punto(capo === 'valle' ? 0 : imp.L), base = altezza(x, z), o = { position: new THREE.Vector3(x, base, z), rotation: { y: imp.giro(capo === 'valle' ? 0 : imp.L) + (capo === 'valle' ? PI : 0) } }
        const piazzale = scarpata(altezza, o, 9, -14, 18, NEVE), suolo = imp.suolo; piazzale.position.copy(o.position); piazzale.rotation.y = o.rotation.y; piazzale.userData.mio = true; this.gruppo.add(piazzale)
        imp.suolo = (a, b) => { const h = Math.hypot(a - x, b - z); return base + (h < 0.01 ? 0 : -0.05) }; const S = this.posaStazione(imp, capo); imp.suolo = suolo; S.traverse((q) => { q.userData.mio = true }); this.gruppo.add(S)
      }
      this.lista.push(imp)
    }
  }
  muovi(s0, t) { const x = this.centro(s0); for (const imp of this.lista) this.muoviLinea(imp, x, -1e9, -s0, t) }
}

/** La cupola gira attorno al suo perno: alzata = 1 aperta sopra le teste, 0 chiusa. */
const PP = new THREE.Vector3()
export function cupolaMondo(out, veicolo, appoggio, alzata) {
  const k = +alzata; if (k <= 0) return out.copy(veicolo)
  appoggio.makeRotationX(ALZATA * k); PP.copy(PERNO).applyMatrix4(appoggio); appoggio.setPosition(PERNO.x - PP.x, PERNO.y - PP.y, PERNO.z - PP.z)
  return out.multiplyMatrices(veicolo, appoggio)
}
