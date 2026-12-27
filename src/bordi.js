// La pista si deve capire da lontano, ma come in montagna: la riga di colorante sulla neve (sottile vicino, più larga in lontananza),
// le paline a fasce coi bordi giusti, i bolli col numero, i cartelloni, le reti dove fuori si cade e le corde coi fiocchi.
// Le paline seguono l'uso italiano: aste del colore della pista con le fasce rifrangenti, e la punta arancione solo sul bordo destro
// (scendendo). Chi ci va addosso le piega; chi ci va forte le butta giù.
import { oscilla, palo, PALI, spingi } from './palo.js'
import * as THREE from 'three'
import { TINTA } from './aperto.js'
import { cordone, recinto } from './recinti.js'
import { COLORI, piantaCartelli } from './cartelli.js'
import { Banco } from './banco.js'
import { graffi, CIMA, SUOLO, TINTA as TINTA_PISTA, sostanza, tipografia } from './sostanze.js'
import { pontiNeve } from './arredo.js'
import { MISURE } from './misure.js'
import { scorta } from './scorta.js'
import { lungoLaStrada, guardrail } from './paramassi.js'

const caso = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const PASSO = 5

export function segnaPiste({ scena, altezza, piste, vicina, sgombro = () => true, impianti = [], occupato = () => false, bosco = () => 0, strade = [], rifugi = [], cannoni = [] }) {
  const nastro = new Map(), dentro = new Map(), frecce = new Map(), pali = [], mucchi = [], orli = []
  const nel = (m, c) => m.get(c) ?? m.set(c, []).get(c)
  const punto = (v, x, z, su) => v.push(x, altezza(x, z) + su, z)
  // dentro un'altra pista (agli incroci) il bordo non si disegna, se no sembra un muro in mezzo; e niente righe fra le code
  const libero = (x, z) => vicina(x, z).margine < 1.6
  const via = (x, z) => impianti.every((i) => Math.hypot(i.valle[0] - x, i.valle[1] - z) > 26 && Math.hypot(i.monte[0] - x, i.monte[1] - z) > 26)
  for (const p of piste) {
    const P = []
    for (let i = 0, t = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); for (; t < L; t += PASSO) P.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t -= L }
    if (P.length < 4) continue
    if (altezza(...P.at(-1)) > altezza(...P[0])) P.reverse()
    const dir = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m] })
    const mezza = p.w / 2
    for (const l of [-1, 1]) { // l = 1 è il bordo destro scendendo
      const lato = (i, d) => [P[i][0] - dir[i][1] * l * d, P[i][1] + dir[i][0] * l * d], orlo = []
      for (let i = 0; i + 1 < P.length; i++) {
        const a = lato(i, mezza), b = lato(i + 1, mezza), buono = libero(...a) && libero(...b) && via(...a)
        orlo.push(buono ? { a, b, fuori: lato(i, mezza + 7), oltre: lato(i, mezza + 14) } : null)
        if (!buono) continue
        const v = nel(nastro, p.c), c = lato(i, mezza - 0.22), e = lato(i + 1, mezza - 0.22)
        for (const q of [a, b, c, b, e, c]) punto(v, q[0], q[1], 0.12)
        // i vertici interni sanno da che parte allargarsi quando sono lontani
        const w = nel(dentro, p.c), D = (j) => [dir[j][1] * l, -dir[j][0] * l]
        for (const q of [null, null, D(i), null, D(i + 1), D(i)]) w.push(q ? q[0] : 0, 0, q ? q[1] : 0)
        if (i % 5 === (l > 0 ? 0 : 2)) { const [x, z] = lato(i, mezza + 0.35); if (sgombro(x, z)) pali.push({ x, z, c: p.c, destro: l > 0, p }) }
      }
      orli.push(orlo)
    }
    for (let i = 8; i + 2 < P.length; i += 16) { // una freccia ogni 80 metri, spruzzata a terra, con la punta a valle
      if (!via(...P[i])) continue
      const [tx, tz] = dir[i], v = nel(frecce, p.c), q = (a, l) => [P[i][0] + tx * a - tz * l, P[i][1] + tz * a + tx * l]
      for (const t of [[q(1.5, 0), q(-0.4, -1.1), q(0.45, 0)], [q(1.5, 0), q(0.45, 0), q(-0.4, 1.1)]]) for (const s of t) punto(v, s[0], s[1], 0.12)
    }
  }
  const stendi = (mappa, opacita, largo) => {
    for (const [c, v] of mappa) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: TINTA[c] ?? 0xd3231f, transparent: true, opacity: opacita, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
      if (largo) g.setAttribute('dentro', new THREE.Float32BufferAttribute(largo.get(c), 3)); spruzza(m.material, !!largo)
      m.renderOrder = 1; scena.add(m)
    }
  }
  stendi(nastro, 0.36, dentro); stendi(frecce, 0.2)
  protezioni({ scena, altezza, orli, sgombro, occupato, mucchi })
  const ponti = pontiNeve({ altezza, vicina, bosco, occupato, impianti, piste }); if (ponti) { scena.add(ponti.o); mucchi.push({ o: ponti.o, x: ponti.x, z: ponti.z, r: ponti.r, d: 900 }) }
  const quadri = piantaCartelli({ scena, altezza, piste, vicina, libero: sgombro, occupato, impianti, rifugi, cannoni }) // src/cartelli.js
  for (const o of orli) for (const q of o.fini ?? []) quadri.avvisa('fine', q.x, q.z, q.giro)
  for (const q of lungoLaStrada({ strade, altezza, vicina, occupato })) { scena.add(q.o); mucchi.push(q) }
  const hut = rifugi.find((r) => r.nome === 'Panorama-Hütte'); if (hut) { // il guardrail dietro il piazzale della Panorama-Hütte
    const c = Math.cos(hut.rot), s = Math.sin(hut.rot), p = Array.from({ length: 10 }, (_, k) => { const u = -15 + k * 3.4, v = -9.2 + Math.max(0, Math.abs(u) - 11) * 0.5; return [hut.x + u * c + v * s, hut.z - u * s + v * c] })
    const o = guardrail(p, -1, altezza, scena); scena.add(o); mucchi.push({ o, x: hut.x, z: hut.z, r: 20, d: 'guardrail' })
  }
  return Object.assign(new Paline(scena, altezza, pali, mucchi, ponti), { quadri })
}

const BORDO = { value: new THREE.Vector2(MISURE.bordiPieni, MISURE.bordiVia) }
/** La riga di colorante: da vicino granulosa e sottile, da lontano si allarga un poco e diventa piena, poi svanisce: sul versante di fronte si vede solo la neve battuta. */
export function spruzza(m, largo) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uBordo = BORDO
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying float vD; ${largo ? 'attribute vec3 dentro;' : ''} varying float vLontano; varying vec2 vSuolo;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 qui=(modelMatrix*vec4(transformed,1.)).xyz; vSuolo=qui.xz; vD=distance(qui,cameraPosition); vLontano=smoothstep(35.,320.,vD); ${largo ? 'transformed+=dentro*vLontano*.95;' : ''} transformed.y+=vLontano*.4;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec2 uBordo; varying float vD, vLontano; varying vec2 vSuolo;
      float hS(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gS(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hS(i),hS(i+vec2(1,0)),f.x),mix(hS(i+vec2(0,1)),hS(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gr=gS(vSuolo*9.)*.6+gS(vSuolo*1.3)*.6; diffuseColor.a=mix(diffuseColor.a*smoothstep(.2,.95,gr),${largo ? '.4' : 'diffuseColor.a*.7'},smoothstep(.05,.5,vLontano)); diffuseColor.a*=1.-smoothstep(uBordo.x,uBordo.y,vD)*1.; if(diffuseColor.a<.01) discard;`)
  }
  m.customProgramCacheKey = () => 'spruzza' + largo
}

// ───────── Le paline
const VENTO_PALINE = 0.6 // il lato da cui soffia, nel modello: posa() le gira quasi tutte dalla stessa parte
const adesivo = () => tipografia().zona('adesivoPalina', 54, 150, (x) => { x.scale(0.75, 0.75); x.fillStyle = '#e9e7de'; x.fillRect(0, 0, 72, 200); x.fillStyle = '#23262a'; x.fillRect(0, 0, 72, 44); x.fillRect(0, 160, 72, 40); x.save(); x.translate(37, 102); x.rotate(-Math.PI / 2); x.font = '700 34px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SOS 112', 0, 0, 108); x.restore(); x.fillStyle = '#f4f3ee'; x.font = '700 26px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('R-J', 36, 31); x.fillStyle = 'rgba(233,231,222,.55)'; for (let i = 0; i < 26; i++) { const c = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v) }; x.fillRect(c(1) * 72, c(2) * 200, 1 + c(3) * 5, 1 + c(4) * 9) } })
/** L'asta di polietilene: fasce rifrangenti in leggero rilievo, tappo, manicotto di gomma con la ghiera, e il collare di neve che resta fermo quando l'asta si piega. */
export function formaPalina(grado) {
  const B = new Banco(grado), T1 = { segni: TINTA_PISTA }, su = { segni: TINTA_PISTA | CIMA }, n = 20, L = (r, y0, y1) => B.tornio([[r - 0.001, y0], [r, y0 + 0.003], [r, y1 - 0.003], [r - 0.001, y1]], n)
  if (!grado) { B.con('#ffffff', 'liscio', 0, T1).tornio([[0.034, 0], [0.034, 1.1], [0.034, 1.62]], 8).con('#f4f4f0', 'rifrangente').tornio([[0.0355, 1.14], [0.0355, 1.36]], 8).con('#ffffff', 'liscio', 0, su).tornio([[0.036, 1.62], [0.036, 2.02], [0, 2.06]], 8); return B.forma() }
  const consumo = { zona: graffi(), avvolta: [0.1, 2.05] }, fila = (r, y0, y1, k) => Array.from({ length: k + 1 }, (_, i) => [r, y0 + (y1 - y0) * i / k]), LG = (r, y0, y1) => B.tornio([[r - 0.001, y0], [r, y0 + 0.003], [r, y1 - 0.003], [r - 0.001, y1]], n, undefined, undefined, consumo) // tanti anelli: quando si piega fa un arco, non uno spigolo
  const F = grado > 1
  // il fusto, con una costola di stampaggio e le fasce rifrangenti infossate fra due labbri
  B.con('#ffffff', 'liscio', 0.14, T1).tornio(fila(0.0255, 0.1, 1.135, F ? 12 : 5), n, undefined, undefined, consumo); LG(0.0255, 1.215, 1.285); LG(0.0255, 1.365, 1.66); B.con('#ffffff', 'liscio', 0.12, su); LG(0.0285, 1.66, 1.775); LG(0.0285, 1.875, 1.985)
  B.con('#f4f4f0', 'rifrangente', 0.05); L(0.0262, 1.139, 1.211); L(0.0262, 1.289, 1.361); L(0.0292, 1.779, 1.871)
  if (F) { B.con('#ffffff', 'liscio', 0.1, T1); for (const y of [1.137, 1.213, 1.287, 1.363]) B.tornio([[0.025, y - 0.005], [0.0278, y - 0.0025], [0.0278, y + 0.0025], [0.025, y + 0.005]], n); B.con('#ffffff', 'liscio', 0.1, su); for (const y of [1.777, 1.873]) B.tornio([[0.028, y - 0.005], [0.0308, y - 0.0025], [0.0308, y + 0.0025], [0.028, y + 0.005]], n) }
  // il giunto fra fusto e punta, e il tappo avvitato: gonna zigrinata, spalla tonda, foro
  B.con('#ffffff', 'liscio', 0.2, su).tornio([[0.0255, 1.632], [0.0300, 1.640], [0.0312, 1.655], [0.0285, 1.668]], n); B.con('#26282b', 'pvc', 0.75).tornio([[0.0285, 1.978], [0.0325, 1.982], [0.0335, 1.990], [0.0335, 2.018], [0.0318, 2.034], [0.0265, 2.047], [0.015, 2.053], [0, 2.054]], n)
  if (F) { for (let i = 0; i < 18; i++) { const g = i / 18 * 6.2832; B.qui([Math.cos(g) * 0.0333, 2.003, Math.sin(g) * 0.0333], [0, -g, 0], () => B.scatola([0.0028, 0.024, 0.0042], [0, 0, 0], null, 0.001)) } B.con('#eef2f9', 'neve').griglia(14, 5, (u, v) => { const g = u * 6.2832, q = 0.0325 * Math.sin(v * 1.62) * (1 + 0.12 * Math.sin(g * 2 + 1)), h = 0.026 * Math.cos(v * 1.57) ** 0.7 * (1 + 0.25 * Math.sin(g + 0.6)); return [Math.cos(g) * q, 2.036 + h + 0.008 * (1 - v), Math.sin(g) * q] }, { giro: true, metri: [0.2, 0.05], rovescia: true })
    // l'adesivo col numero di tratto, storto e scolorito, e la neve soffiata sul lato del vento
    B.con('#ffffff', 'pvc', 0.1).etichetta(adesivo(), 0.0259, -1.55, 0.75, 0.92, 1.085, 10); B.crosta(0, 0, (y) => (y > 1.65 ? 0.0298 : 0.0265), 0.36, 1.97, VENTO_PALINE, 0.012, 4) }
  // il manicotto di gomma a soffietto, la fascetta con la vite, l'anello di ghiaccio dove il palo entra nella neve
  B.con('#1c1e21', 'gomma', 0.25).tornio([[0.0275, 0.075], [0.0325, 0.08], [0.0335, 0.13], ...(F ? [0.142, 0.162, 0.182, 0.202].flatMap((y) => [[0.0305, y], [0.0352, y + 0.006], [0.0352, y + 0.010], [0.0305, y + 0.016]]) : [[0.034, 0.21]]), [0.0320, 0.228], [0.0325, 0.31], [0.0312, 0.322], [0.0265, 0.325]], n)
  if (F) { B.con('#8b9297', 'zinco').tornio([[0.0325, 0.262], [0.0338, 0.264], [0.0338, 0.278], [0.0325, 0.280]], n).scatola([0.016, 0.018, 0.012], [0.038, 0.271, 0], null, 0.003); B.qui([0.038, 0.271, 0.006], [], () => B.bullone(0, 0, 0, 0.0055)); B.tubo([[0.038, 0.271, -0.016], [0.038, 0.271, 0.004]], 0.003, 6) }
  B.con('#1c1e21', 'gomma', 0, { peso: 1 }).tornio([[0.045, -0.35], [0.045, 0.08], [0.036, 0.125], [0.028, 0.13]], n); B.con('#ffffff', 'neve', 0, { peso: 1 }); B.t.peso = 1
  B.manto = true; const c = B.v.bind(B); B.v = (...a) => { B.t.peso = 1; return c(...a) }; B.cumulo(0, 0, 0.44, 0.08, 0.034, 3, SUOLO, grado > 1 ? 2 : 1); return B.forma()
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), asse = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0), col = new THREE.Color()
/** Tutte le paline della montagna in tre maglie (addosso, vicine e lontane); più quello che si accende e si spegne con la distanza. */
const PRENDE = 0.4 // gomiti e ginocchia contano: si prende un po' più largo del busto
export class Paline {
  constructor(scena, altezza, pali, mucchi, ponti) {
    this.scorta = scorta(scena)
    Object.assign(this, { altezza, pali, mucchi, ponti, piegate: new Set(), qui: [], prima: null, tPrima: 0, colpite: 0 })
    pali.forEach((q, i) => { q.y = altezza(q.x, q.z); q.giro = 0.9 + 1.5 * (caso(i) - 0.5); q.pende = 0.012 + 0.075 * caso(i * 3 + 1) ** 2; q.verso = caso(i * 7) * 6.28; q.alta = 0.93 + 0.12 * caso(i * 5) })
    const m = sostanza({ serie: true, pieghe: true }), fa = (g, n, ombra) => { for (const [k, d] of [['tintaI', 4], ['stampaI', 4], ['piegaI', 4], ['frustaI', 4], ['pianoI', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * d), d)); const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = ombra; o.receiveShadow = true; o.userData.senzaPiede = true; scena.add(o); return o }
    this.addosso = fa(formaPalina(2), 8, true); this.vicine = fa(formaPalina(1), 60, true); this.lontane = fa(formaPalina(0), 420, false); const e = 0.4; for (const q of pali) { q.gx = (altezza(q.x + e, q.z) - altezza(q.x - e, q.z)) / (2 * e); q.gz = (altezza(q.x, q.z + e) - altezza(q.x, q.z - e)) / (2 * e) }
  }
  posa(o, n, q, grossa = 1) {
    Q.setFromAxisAngle(asse.set(Math.cos(q.verso), 0, Math.sin(q.verso)), q.pende).multiply(Q2.setFromAxisAngle(SU, q.giro))
    o.setMatrixAt(n, M.compose(V.set(q.x, q.y, q.z), Q, q.via ? S.setScalar(0) : S.set(grossa, q.alta, grossa)))
    const A = o.geometry.attributes, c = Math.cos(q.giro), s = Math.sin(q.giro), k = q.colpo; col.set(COLORI[q.c] ?? COLORI.rossa); A.tintaI.setXYZW(n, col.r, col.g, col.b, q.destro ? 1 : 0); A.pianoI.setXY(n, q.gx * c - q.gz * s, q.gx * s + q.gz * c); if (k) { const { a, f } = k; A.piegaI.setXYZW(n, a[0] * c - a[1] * s, a[0] * s + a[1] * c, 0, 0); A.frustaI.setXYZW(n, f[0] * c - f[1] * s, f[0] * s + f[1] * c, 0, 0) } else { A.piegaI.setXYZW(n, 0, 0, 0, 0); A.frustaI.setXYZW(n, 0, 0, 0, 0) }
  }
  /** Ogni tanto: chi è vicino e chi è lontano. */
  aggiorna(x, z) {
    this.ax = x; this.az = z; let a = 0, b = 0, c = 0; const D = MISURE; for (const q of this.qui) q.m = null;
    BORDO.value.set(D.bordiPieni, D.bordiVia); this.qui.length = 0
    for (const q of this.pali) {
      const dx = Math.abs(q.x - x), dz = Math.abs(q.z - z); if (dx > D.palineLontane || dz > D.palineLontane) { if (q.colpo) { q.colpo = null; this.piegate.delete(q) } continue }
      const d = Math.hypot(dx, dz); if (d > D.palineLontane) continue
      if (d < 12 && c < 8) { q.m = this.addosso; q.n = c; this.qui.push(q); this.posa(q.m, c++, q) } else if (d < D.palineVicine && a < 60) { q.m = this.vicine; q.n = a; this.qui.push(q); this.posa(q.m, a++, q) } else if (b < 420) this.posa(this.lontane, b++, q, 1 + d / 110) // lontane si ingrossano appena, se no sfarfallano
    }
    for (const [o, n] of [[this.addosso, c], [this.vicine, a], [this.lontane, b]]) { o.count = n; o.visible = n > 0; const A = o.geometry.attributes; o.instanceMatrix.needsUpdate = A.tintaI.needsUpdate = A.pianoI.needsUpdate = A.piegaI.needsUpdate = A.frustaI.needsUpdate = true }
    for (const m of this.mucchi) m.o.visible = Math.hypot(m.x - x, m.z - z) < (typeof m.d === 'string' ? D[m.d] : m.d) + m.r
  }
  /** A ogni fotogramma: chi ci passa le spinge giù col corpo, poi il manicotto le rimette su oscillando (src/palo.js). */
  muovi(x, y, z, t) {
    this.scorta.passo(x, z); if (Math.hypot(x - (this.ax ?? 1e9), z - this.az) > 5) this.aggiorna(x, z) // chi arriva addosso prende il dettaglio per tempo
    const dt = Math.min(0.05, t - this.tPrima); this.tPrima = t; if (dt <= 0) return
    const P = this.prima; this.prima = [x, z]; if (!P) return
    const mx = x - P[0], mz = z - P[1], passo = Math.hypot(mx, mz)
    if (passo > 0.004 && passo < 4) for (const q of this.qui) {
      const dx = x - q.x, dz = z - q.z; if (q.via || dx * dx + dz * dz > 5 || Math.abs(y - q.y) > 1.6) continue
      const v = Math.min(30, passo / dt), k = q.colpo ?? palo(), f = spingi(k, PALI.palina, dx, dz, mx / passo, mz / passo, v, dt, PRENDE); if (!(k.spinto > 0)) continue
      if (f && t - (q.preso ?? -9) > 0.8) {
        q.preso = t; this.colpite++; const g = this.urti?.palina(q, mx / passo, mz / passo, v, 0.35 + (1 - Math.min(1, f / v)) * 0.4, COLORI[q.c] ?? COLORI.rossa)
        if (g >= 2) { if (q.m) { this.posa(q.m, q.n, q); q.m.instanceMatrix.needsUpdate = true } continue } this.suColpo?.(v) // sradicata o spezzata: src/urti.js
      }
      q.colpo = k; this.piegate.add(q)
    }
    if (!this.piegate.size) return
    for (const q of this.piegate) {
      const c = q.colpo; if (!c) { this.piegate.delete(q); continue }
      if (oscilla(c, PALI.palina, dt, q.gx, q.gz)) { this.piegate.delete(q); q.colpo = null }
      if (c.botta > 2.5 && this.urti) { const n = Math.hypot(...c.a), X = q.x + c.a[0] / n * 1.2, Z = q.z + c.a[1] / n * 1.2; this.urti.sbuffo(X, this.altezza(X, Z), Z, c.a[0], c.a[1], Math.min(9, 2 + c.botta * 0.6) | 0, 0.7) }
      if (q.m) this.posa(q.m, q.n, q)
    }
    for (const o of [this.addosso, this.vicine]) o.instanceMatrix.needsUpdate = o.geometry.attributes.piegaI.needsUpdate = o.geometry.attributes.frustaI.needsUpdate = true
  }
  urto(x, z) { return this.scorta.urto(x, z) ?? this.ponti?.urto(x, z) ?? null }
}

/** Dove fuori dal bordo si cade: rete rossa coi pali; dove scende ma non troppo: corda coi fiocchi. */
function protezioni({ scena, altezza, orli, sgombro, occupato, mucchi }) {
  let metriRete = 0, metriCorda = 0
  const salto = (q) => { const h = altezza(...q.a); return Math.max(h - altezza(...q.fuori), (h - altezza(...q.oltre)) * 0.62) }
  for (const orlo of orli) {
    let fila = [], tipo = null
    const chiudi = () => {
      if (fila.length >= (tipo === 'rete' ? 4 : 5)) {
        const P = fila.map((q) => { const dx = q.fuori[0] - q.a[0], dz = q.fuori[1] - q.a[1], m = Math.hypot(dx, dz); return [q.a[0] + dx / m * 1.3, q.a[1] + dz / m * 1.3] })
        for (let i = 0; i + 1 < P.length; i += 12) {
          const Z = P.slice(i, i + 13); if (Z.length < 2) break
          const o = tipo === 'rete' ? recinto(Z, { altezza, scena }) : cordone(Z, { altezza, scena }), c = Z[Z.length >> 1]
          mucchi.push({ o, x: c[0], z: c[1], r: Z.length * 2.5, d: tipo === 'rete' ? 'reti' : 'corde' })
          if (tipo === 'corda' && !i && P.length > 6) { const m = P.length >> 1, dx = P[m][0] - P[m - 1][0], dz = P[m][1] - P[m - 1][1]; (orlo.fini ??= []).push({ x: P[m][0], z: P[m][1], giro: Math.atan2(-dx, -dz) }) }
          if (tipo === 'rete') metriRete += Z.length * PASSO; else metriCorda += Z.length * PASSO
        }
      }
      fila = []; tipo = null
    }
    for (const q of orlo) {
      const s = q && sgombro(...q.a) && !occupato(...q.fuori) ? salto(q) : 0, t = s > 5.2 && metriRete < 2600 ? 'rete' : s > 3.9 && metriCorda < 2600 ? 'corda' : null
      if (t !== tipo && !(tipo && s > 3.4 && fila.length < 8)) chiudi()
      if (t || (tipo && s > 3.4)) { tipo ??= t; fila.push(q) } else chiudi()
    }
    chiudi()
  }
}
