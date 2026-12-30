// La tenda del balcone del re dei Krampus che si scosta. Da ferma è spenta e non costa niente; quando serve i teli si raccolgono ai montanti in un fascio a pieghe grosse.
// Da vicino dietro c'è il re in persona (krampus-re.js), in una nicchia vera dentro il muro: la finestra della casa per quei sei secondi si toglie. Da lontano, o se il re non è pronto, passa la sua ombra davanti a una lastra di luce.
import * as THREE from 'three'
import { velo } from './scultura.js'
import { VILLONE } from './krampus-posti.js'
import { conStanza } from './krampus-lusso.js'
import { STRATI } from './disegni-misure.js'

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

/** Quanto dura: la sola ombra che passa, vista da lontano; il re in persona, che ti guarda e richiude. */
const DURA = 2.8, DURA_RE = 6.4, PIANO = -0.080, lato = 1 // si affaccia nell'anta di destra: lì davanti la ringhiera è di sci e catene e da sotto si vede, a sinistra ci sono i balaustrini
/** Entro `nasce` metri il re si prepara, oltre `muore` se ne va; `righe`: quanti posti si lasciano liberi alla gente.
 *  La maschera da vicino (circa 100 MB) arriva entro `piena` metri o quando la tenda si muove, e se ne va oltre `leggera` metri o `dopo` secondi dalla tenda richiusa; torna alla visita dopo, o alla prossima tenda. */
export const VICINO = { nasce: 48, muore: 110, righe: 6, piena: 32, leggera: 42, dopo: 20 }
/** Attacca la tenda al gruppo del villone `R` e torna la funzione che la muove. `fermo` (0–1) la blocca a quel punto, per le foto; null la lascia andare. `chiama`: () => la promessa di krampus-re.js.
 *  `.prepara(d, mondo)`: da chiamare ogni tanto con la distanza; fa nascere il re quando si è vicini. Finché non è pronto (o senza `mondo.persone`) dietro il vetro passa la sua ombra. */
export function tenda(R, chiama = null) {
  const { w, h, y, z } = FINESTRA, G = new THREE.Group(); G.name = 'tenda-del-re'; G.position.set(0, VILLONE.piano + y, z)
  const uFin = { value: new THREE.Matrix4() }, uLampa = { value: 0 }, luce = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.9, side: THREE.DoubleSide }); luce.onBeforeCompile = conStanza(uFin, PIANO, w, h, 40, uLampa); luce.customProgramCacheKey = () => 'tenda-del-re'
  const stoffa = new THREE.MeshStandardMaterial({ color: 0xa01322, roughness: 0.85, vertexColors: true, side: THREE.DoubleSide }), buio = new THREE.MeshBasicMaterial({ color: 0x050100 }); for (const m of [luce, stoffa, buio]) m.userData.insieme = [1, 0]
  const maglia = (g, m, f) => { if (f) { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)) } const o = new THREE.Mesh(g, m); o.castShadow = false; o.receiveShadow = m === stoffa; G.add(o); return o }
  // davanti alla finestra vera: una lastra di luce e l'ombra piatta. Col re vero: la nicchia, fonda un metro e mezzo, più larga del buco nel muro
  const lastra = maglia(davanti((u, v) => [(u - 0.5) * w, h * v, PIANO], 1, 1), luce), re = new THREE.Group(); G.add(re); for (const g of ombra(0, 0, 0)) re.add(maglia(g, buio)); re.position.set(0.06, 0, -0.074)
  const nicchia = maglia((() => { const g = new THREE.BoxGeometry(3.0, 2.9, 1.6).translate(0, 1.45, -0.86), I = [...g.index.array], q = g.groups[4]; I.splice(q.start, q.count); g.setIndex(I); g.clearGroups(); return g })(), luce); nicchia.visible = false // senza la faccia davanti
  const teli = [-1, 1].map((l) => { const x0 = l * w * 0.49, g = telo(0, l * w * 0.15 - x0, 0, h, 0, 21 + l, 0.60), o = maglia(g, stoffa, (a, b, c) => { const k = min(1, piega(0, c)); return [k, k, k] }); o.position.set(x0, 0, -0.098)
    // il telo raccolto: largo un terzo di metro, stretto dove è legato, a cannoni grossi che vengono avanti
    const p = g.attributes.position, da = p.array.slice(), a = da.slice(), nd = g.attributes.normal.array.slice(), q = new THREE.BufferGeometry(); for (let i = 0; i < p.count; i++) { const x = da[i * 3], y = da[i * 3 + 1], v = y / h, s = misto(0.34, 1, liscio(0, 0.42, abs(v - 0.60))), t = min(1, abs(x) / (abs(l * w * 0.15 - x0) * s)), W = (0.215 + 0.165 * liscio(0.04, 0.40, abs(v - 0.60)) + 0.05 * (1 - v)) * (l > 0 ? 1 : 1.12); a[i * 3] = -l * (0.055 + W * t + 0.010 * sin(v * 9 + l)); a[i * 3 + 2] = 0.045 + (0.045 + 0.030 * abs(v - 0.60)) * (0.35 + 0.65 * sin(t * PI)) + 0.030 * sin(t * 5 * 2 * PI + 0.6 * sin(v * 5) + l) }
    q.setAttribute('position', new THREE.BufferAttribute(a, 3)); q.setIndex(g.index); q.computeVertexNormals(); const na = q.attributes.normal.array; let su = 0; for (let i = 2; i < na.length; i += 3) su += na[i]; if (su < 0) for (let i = 0; i < na.length; i++) na[i] *= -1;
    o.userData.piega = (k) => { const n = g.attributes.normal; for (let i = 0; i < a.length; i++) { p.array[i] = da[i] + (a[i] - da[i]) * k; n.array[i] = nd[i] + (na[i] - nd[i]) * k } p.needsUpdate = n.needsUpdate = true }; o.frustumCulled = false; return o })
  // ── la finestra vera (luce, ombra e teli fusi nella casa): finché c'è il re in persona i suoi punti stanno tutti in uno, e non si vede
  let veri = null; const cerca = () => { veri = []; const visti = new Set(), y0 = VILLONE.piano + y; R.traverse((o) => { const p = o.isMesh && o.userData.tipo === 'muratura' && o.geometry.attributes.position; if (!p || visti.has(p) || p.isInterleavedBufferAttribute) return; visti.add(p); const a = p.array, st = o.geometry.attributes.strato, I = []; for (let i = 0; i < a.length; i += 3) if (abs(a[i]) < w / 2 + 0.10 && a[i + 2] > z - 0.26 && a[i + 2] < z - 0.02 && a[i + 1] > y0 - 0.006 && a[i + 1] < y0 + h + 0.006) { const q = st.getX(i / 3); if (q === STRATI.luce || q === STRATI.tessuto || q === STRATI.metallo && abs(a[i + 1] - y0 - 1.32) < 0.12) I.push(i) } // luce, teli e i loro legacci; non le assi del pavimento
      if (!I.length) return; const tratti = []; for (const i of I) { const q = tratti.at(-1); if (q && i - q[1] < 3000) q[1] = i + 3; else tratti.push([i, i + 3]) } veri.push({ p, I, tratti, era: Float32Array.from(I.flatMap((i) => [a[i], a[i + 1], a[i + 2]])) }) }); return veri.length > 0 }
  let nascosta = false; const nascondi = (si) => { if (si === nascosta || !veri) return; nascosta = si; for (const { p, I, tratti, era } of veri) { I.forEach((i, k) => { for (let j = 0; j < 3; j++) p.array[i + j] = si ? (j === 1 ? VILLONE.piano + y : j ? z - 1.7 : 0) : era[k * 3 + j] }); p.clearUpdateRanges(); for (const [a, b] of tratti) p.addUpdateRange(a, b - a); p.needsUpdate = true } }

  // ── il re
  let vivo = null, nasce = false, lungi = 12, via = false, scalda = 0; const lume = { value: new THREE.Vector3() }
  const libera = () => { if (!vivo) return; if (persona) chiudi(); vivo.libera(); vivo = null; ricca = vista = false }
  let ricca = false, vista = false, chiusa = 0 // la maschera piena: chiesta, già mostrata in questa visita, quando si è richiusa la tenda
  const bada = () => { if (!vivo) return; const su = t0 >= 0; if (lungi > VICINO.leggera) vista = false
    if (ricca) { if (!su && (lungi > VICINO.leggera || vista && performance.now() - chiusa > VICINO.dopo * 1000)) { ricca = false; vivo.leggera() } } else if (su && persona || !vista && lungi < VICINO.piena) { ricca = true; return vivo.piena() } }
  const prepara = (d, mondo) => {
    lungi = d; bada(); if (d > VICINO.muore) libera(); if (!chiama || nasce || vivo || via || d > VICINO.nasce || !(mondo?.persone?.righe?.length > VICINO.righe)) return
    nasce = true; posto_(); return chiama().then((m) => m.nasceRe(mondo, G, lume)).then((k) => { if (!k) return; if (via || !cerca()) { k.libera(); via = true; return } vivo = k; k.corona.onAfterRender = () => { if (scalda && !--scalda && t0 < 0) { G.visible = k.gruppo.visible = false } }; if (t0 < 0) { mostra(false); k.gruppo.visible = G.visible = true; for (const o of [lastra, re, nicchia, ...teli]) o.visible = false; k.posa(1 / 60, 0, 0, 1, null, max(4, lungi)); scalda = 2 } return bada() }).catch((e) => { via = true; console.error('krampus: il re', e) }).finally(() => { nasce = false })
  } // `scalda`: due fotogrammi dietro la finestra chiusa, così la scheda ha già punti e disegni quando la tenda si apre
  const posto_ = () => { G.updateWorldMatrix(true, true); uFin.value.copy(G.matrixWorld).invert(); lume.value.set(-0.46, 1.60, -1.55).applyMatrix4(G.matrixWorld) }
  const mostra = (si) => { lastra.visible = re.visible = !si; nicchia.visible = si; for (const o of teli) o.visible = true; if (vivo) vivo.gruppo.visible = si; nascondi(si) }

  let t0 = -1, fermo = null, persona = false, prima = 0; const occhi = new THREE.Vector3()
  const chiudi = () => { if (t0 >= 0 && persona) { vista = true; chiusa = performance.now() } t0 = -1; uLampa.value = 0; persona = false; mostra(false); G.visible = false }
  const stoffe = (a, onda) => { uLampa.value = a; teli.forEach((o, i) => { o.userData.piega(a * (i ? 1 : 0.94)); o.scale.x = 1 + onda * (i ? 1 : 0.6) }) }
  const posa = (t) => { // t da 0 a 1: si apre in fretta, resta, ricade con un rimbalzo
    stoffe(liscio(0, 0.16, t) * (1 - liscio(0.62, 0.86, t)), 0.05 * sin(t * 34) * exp(-6 * max(0, t - 0.80)) * liscio(0, 0.1, t) * liscio(1, 0.93, t))
    const p = liscio(0.10, 0.90, t); re.position.x = 0.06 - 0.46 * sin(p * 2 * PI); re.position.y = 0.02 * abs(sin(p * 6 * PI)); re.rotation.z = 0.03 * sin(p * 4 * PI); G.updateMatrixWorld(true) }
  const posaRe = (t, camera, ora) => { const s = t * DURA_RE, a = liscio(0.10, 1.05, s) * (1 - liscio(5.15, 6.05, s)); stoffe(a, 0.05 * sin((s - 5.6) * 11) * exp(-5 * max(0, s - 5.9)) * liscio(5.3, 5.9, s) * liscio(6.4, 6.2, s) + 0.012 * sin(s * 2.3) * a)
    if (camera) occhi.setFromMatrixPosition(camera.matrixWorld); const passi = fermo === null ? 1 : prima ? 1 : 60, dt = fermo === null ? min(0.05, max(0.001, (ora - prima) / 1000)) : 1 / 60; for (let i = 0; i < passi; i++) vivo.posa(dt, s, a, lato, camera ? occhi : null, camera ? occhi.distanceTo(lume.value) : lungi); prima = ora; G.updateMatrixWorld(true) }
  // si accende una volta sola appena montata, così la scheda la prepara insieme al resto; poi sparisce finché qualcuno non la muove
  const guida = (r, s, camera) => { const ora = performance.now(); if (scalda) return; if (t0 < 0) { posa(0); return } const t = fermo ?? min(1, (ora - t0) / 1000 / (persona ? DURA_RE : DURA)); if (!persona) posa(t); else if (camera?.userData?.occhio !== true && ora - prima > 3) posaRe(t, camera, ora) } // la fotografia dei riflessi (fabbrica.js) non muove niente
  const fine = () => { if (!scalda && fermo === null && (t0 < 0 || performance.now() - t0 > (persona ? DURA_RE : DURA) * 1000)) chiudi() }
  for (const o of [lastra, nicchia]) { o.onBeforeRender = guida; o.onAfterRender = fine; o.frustumCulled = false }
  posa(0); R.add(G); posto_()
  const muovi = (q = null) => {
    if (t0 >= 0 && q === null && fermo === null) return; scalda = 0; fermo = q; prima = 0; t0 = performance.now(); posto_(); persona = !!vivo && !R.userData.spento; mostra(persona); G.visible = true // se è già in moto lascia finire
    bada(); if (persona) vivo.posa(1 / 60, fermo === null ? 0 : fermo * DURA_RE, 0, lato, null, max(4, lungi))
  }
  const butta = R.userData.butta; R.userData.butta = () => { via = true; libera(); butta?.() }
  return Object.assign(muovi, { prepara, pronto: () => !!vivo, ricca: () => !!vivo?.k.vera, conto: () => (veri ?? []).reduce((s, q) => s + q.I.length, 0), gruppo: G })
}
