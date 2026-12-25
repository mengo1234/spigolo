// La pista si deve capire da lontano, ma come in montagna: la riga di colorante sulla neve (sottile vicino, più larga in lontananza),
// le paline a fasce coi bordi giusti, i bolli col numero, i cartelloni, le reti dove fuori si cade e le corde coi fiocchi.
// Le paline seguono l'uso italiano: aste del colore della pista con le fasce rifrangenti, e la punta arancione solo sul bordo destro
// (scendendo). Chi ci va addosso le piega; chi ci va forte le butta giù.
import * as THREE from 'three'
import { TINTA } from './aperto.js'
import { cordone, recinto } from './recinti.js'
import { COLORI, piantaCartelli } from './cartelli.js'
import { Banco } from './banco.js'
import { graffi, CIMA, SUOLO, TINTA as TINTA_PISTA, sostanza } from './sostanze.js'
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
    const o = guardrail(p, -1, altezza); scena.add(o); mucchi.push({ o, x: hut.x, z: hut.z, r: 20, d: 'guardrail' })
  }
  return Object.assign(new Paline(scena, altezza, pali, mucchi, ponti), { quadri })
}

const BORDO = { value: new THREE.Vector2(MISURE.bordiPieni, MISURE.bordiVia) }
/** La riga di colorante: da vicino granulosa e sottile, da lontano si allarga un poco e diventa piena, poi svanisce: sul versante di fronte si vede solo la neve battuta. */
function spruzza(m, largo) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uBordo = BORDO
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying float vD; ${largo ? 'attribute vec3 dentro;' : ''} varying float vLontano; varying vec2 vSuolo;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSuolo=position.xz; vD=distance(transformed,cameraPosition); vLontano=smoothstep(35.,320.,vD); ${largo ? 'transformed+=dentro*vLontano*.95;' : ''} transformed.y+=vLontano*.4;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec2 uBordo; varying float vD, vLontano; varying vec2 vSuolo;
      float hS(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gS(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hS(i),hS(i+vec2(1,0)),f.x),mix(hS(i+vec2(0,1)),hS(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gr=gS(vSuolo*9.)*.6+gS(vSuolo*1.3)*.6; diffuseColor.a=mix(diffuseColor.a*smoothstep(.2,.95,gr),${largo ? '.4' : 'diffuseColor.a*.7'},smoothstep(.05,.5,vLontano)); diffuseColor.a*=1.-smoothstep(uBordo.x,uBordo.y,vD)*1.; if(diffuseColor.a<.01) discard;`)
  }
  m.customProgramCacheKey = () => 'spruzza' + largo
}

// ───────── Le paline
/** L'asta di polietilene: fasce rifrangenti in leggero rilievo, tappo, manicotto di gomma con la ghiera, e il collare di neve che resta fermo quando l'asta si piega. */
export function formaPalina(grado) {
  const B = new Banco(grado), T1 = { segni: TINTA_PISTA }, su = { segni: TINTA_PISTA | CIMA }, n = 20, L = (r, y0, y1) => B.tornio([[r - 0.001, y0], [r, y0 + 0.003], [r, y1 - 0.003], [r - 0.001, y1]], n)
  if (!grado) { B.con('#ffffff', 'liscio', 0, T1).tornio([[0.034, 0], [0.034, 1.1], [0.034, 1.62]], 8).con('#f4f4f0', 'rifrangente').tornio([[0.0355, 1.14], [0.0355, 1.36]], 8).con('#ffffff', 'liscio', 0, su).tornio([[0.036, 1.62], [0.036, 2.02], [0, 2.06]], 8); return B.forma() }
  const consumo = { zona: graffi(), avvolta: [0.1, 2.05] }, fila = (r, y0, y1, k) => Array.from({ length: k + 1 }, (_, i) => [r, y0 + (y1 - y0) * i / k]), LG = (r, y0, y1) => B.tornio([[r - 0.001, y0], [r, y0 + 0.003], [r, y1 - 0.003], [r - 0.001, y1]], n, undefined, undefined, consumo) // tanti anelli: quando si piega fa un arco, non uno spigolo
  B.con('#ffffff', 'liscio', 0.14, T1).tornio(fila(0.0255, 0.1, 1.14, grado > 1 ? 12 : 5), n, undefined, undefined, consumo); LG(0.0255, 1.21, 1.29); LG(0.0255, 1.36, 1.66); B.con('#f4f4f0', 'rifrangente', 0.06); L(0.0268, 1.14, 1.21); L(0.0268, 1.29, 1.36)
  B.con('#ffffff', 'liscio', 0.12, su); LG(0.0285, 1.66, 1.78); LG(0.0285, 1.87, 2.0); B.con('#f4f4f0', 'rifrangente', 0.06); L(0.0298, 1.78, 1.87); B.con('#ffffff', 'liscio', 0.8, su).tornio([[0.0285, 2.0], [0.031, 2.003], [0.031, 2.03], [0.024, 2.045], [0, 2.05]], n)
  B.con('#1c1e21', 'gomma', 0.25).tornio([[0.0275, 0.13], [0.0325, 0.135], [0.034, 0.2], [0.030, 0.205], [0.030, 0.225], [0.034, 0.23], [0.032, 0.31], [0.0265, 0.32]], n)
  if (grado > 1) { B.con('#8b9297', 'zinco').tornio([[0.0345, 0.150], [0.0355, 0.152], [0.0355, 0.170], [0.0345, 0.172]], n).scatola([0.012, 0.018, 0.016], [0.04, 0.161, 0], null, 0.002); B.con('#f4f4f0', 'pvc'); for (const a of [0, 1.57]) B.tubo([[-0.0262 * Math.cos(a), 1.9, -0.0262 * Math.sin(a)], [0.0262 * Math.cos(a), 1.9, 0.0262 * Math.sin(a)]], 0.002, 4) }
  B.con('#1c1e21', 'gomma', 0, { peso: 1 }).tornio([[0.045, -0.35], [0.045, 0.08], [0.036, 0.125], [0.028, 0.13]], n); B.con('#ffffff', 'neve', 0, { peso: 1 }); B.t.peso = 1
  const c = B.v.bind(B); B.v = (...a) => { B.t.peso = 1; return c(...a) }; B.cumulo(0, 0, 0.36, 0.12, 0.042, 3, SUOLO, grado > 1 ? 2 : 1); return B.forma()
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), asse = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0), col = new THREE.Color()
/** Tutte le paline della montagna in due maglie (vicine e lontane); più quello che si accende e si spegne con la distanza. */
export class Paline {
  constructor(scena, altezza, pali, mucchi, ponti) {
    this.scorta = scorta(scena)
    Object.assign(this, { altezza, pali, mucchi, ponti, piegate: new Set(), qui: [], prima: null, tPrima: 0, colpite: 0 })
    pali.forEach((q, i) => { q.y = altezza(q.x, q.z); q.giro = caso(i) * 6.28; q.pende = 0.012 + 0.075 * caso(i * 3 + 1) ** 2; q.verso = caso(i * 7) * 6.28; q.alta = 0.93 + 0.12 * caso(i * 5) })
    const m = sostanza({ serie: true, pieghe: true }), fa = (g, n, ombra) => { for (const [k, d] of [['tintaI', 4], ['stampaI', 4], ['piegaI', 4], ['pianoI', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * d), d)); const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = ombra; o.receiveShadow = true; o.userData.senzaPiede = true; scena.add(o); return o }
    this.vicine = fa(formaPalina(2), 60, true); this.lontane = fa(formaPalina(0), 420, false); const e = 0.4; for (const q of pali) { q.gx = (altezza(q.x + e, q.z) - altezza(q.x - e, q.z)) / (2 * e); q.gz = (altezza(q.x, q.z + e) - altezza(q.x, q.z - e)) / (2 * e) }
  }
  posa(o, n, q, grossa = 1) {
    Q.setFromAxisAngle(asse.set(Math.cos(q.verso), 0, Math.sin(q.verso)), q.pende).multiply(Q2.setFromAxisAngle(SU, q.giro))
    o.setMatrixAt(n, M.compose(V.set(q.x, q.y, q.z), Q, S.set(grossa, q.alta, grossa)))
    const A = o.geometry.attributes, c = Math.cos(q.giro), s = Math.sin(q.giro), k = q.colpo; col.set(COLORI[q.c] ?? COLORI.rossa); A.tintaI.setXYZW(n, col.r, col.g, col.b, q.destro ? 1 : 0); A.pianoI.setXY(n, q.gx * c - q.gz * s, q.gx * s + q.gz * c); A.piegaI.setXYZW(n, k ? (k.ax * c - k.az * s) * k.a : 0, k ? (k.ax * s + k.az * c) * k.a : 0, 0, 0)
  }
  /** Ogni tanto: chi è vicino e chi è lontano. */
  aggiorna(x, z) {
    let a = 0, b = 0; const D = MISURE; BORDO.value.set(D.bordiPieni, D.bordiVia); this.qui.length = 0
    for (const q of this.pali) {
      const dx = Math.abs(q.x - x), dz = Math.abs(q.z - z); if (dx > D.palineLontane || dz > D.palineLontane) { if (q.colpo) { q.colpo = null; this.piegate.delete(q) } continue }
      const d = Math.hypot(dx, dz); if (d > D.palineLontane) continue
      if (d < D.palineVicine && a < 60) { q.n = a; this.qui.push(q); this.posa(this.vicine, a++, q) } else if (b < 420) this.posa(this.lontane, b++, q, 1 + d / 110) // lontane si ingrossano appena, se no sfarfallano
    }
    for (const [o, n] of [[this.vicine, a], [this.lontane, b]]) { o.count = n; o.visible = n > 0; const A = o.geometry.attributes; o.instanceMatrix.needsUpdate = A.tintaI.needsUpdate = A.pianoI.needsUpdate = A.piegaI.needsUpdate = true }
    for (const m of this.mucchi) m.o.visible = Math.hypot(m.x - x, m.z - z) < (typeof m.d === 'string' ? D[m.d] : m.d) + m.r
  }
  /** A ogni fotogramma: chi ci passa sopra le piega, poi il manicotto le rimette su (o restano a terra). */
  muovi(x, y, z, t) {
    this.scorta.passo(x, z)
    const dt = Math.min(0.05, t - this.tPrima); this.tPrima = t; if (dt <= 0) return
    const P = this.prima; this.prima = [x, z]; if (!P) return
    const mx = x - P[0], mz = z - P[1], passo = Math.hypot(mx, mz)
    if (passo > 0.02 && passo < 4) for (const q of this.qui) {
      if (q.colpo?.giu) continue
      const k = Math.min(1, Math.max(0, ((q.x - P[0]) * mx + (q.z - P[1]) * mz) / (passo * passo))), d = Math.hypot(q.x - P[0] - mx * k, q.z - P[1] - mz * k)
      if (d > 0.42 || Math.abs(y - q.y) > 1.6) continue
      const v = passo / dt; q.colpo = { ax: mx / passo, az: mz / passo, a: q.colpo?.a ?? 0.1, w: Math.min(9, 1.2 + v * 0.75), giu: v > 11 }; this.piegate.add(q); this.colpite++; this.suColpo?.(v)
    }
    if (!this.piegate.size) return
    for (const q of this.piegate) {
      const c = q.colpo; if (!c) { this.piegate.delete(q); continue }
      for (let i = 0; i < 3; i++) { const h = dt / 3, riposo = c.giu ? 1.47 : 0; c.w += ((riposo - c.a) * (c.giu ? 26 : 95) - c.w * (c.giu ? 5 : 3.4)) * h; c.a += c.w * h; if (c.a > 1.5) { c.a = 1.5; c.w *= -0.25 } }
      if (q.n < this.vicine.count && this.qui[q.n] === q) this.posa(this.vicine, q.n, q)
      if (Math.abs(c.w) < 0.02 && Math.abs(c.a - (c.giu ? 1.47 : 0)) < 0.02) { this.piegate.delete(q); if (!c.giu) q.colpo = null }
    }
    this.vicine.instanceMatrix.needsUpdate = this.vicine.geometry.attributes.piegaI.needsUpdate = true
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
