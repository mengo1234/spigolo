// La pista si deve capire da lontano, ma come in montagna: la riga di colorante sulla neve (sottile vicino, più larga in lontananza),
// le paline a fasce coi bordi giusti, i bolli col numero, i cartelloni, le reti dove fuori si cade e le corde coi fiocchi.
// Le paline seguono l'uso italiano: aste del colore della pista con le fasce rifrangenti, e la punta arancione solo sul bordo destro
// (scendendo). Chi ci va addosso le piega; chi ci va forte le butta giù.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TINTA } from './aperto.js'
import { rete, corda, pontiNeve, arrediImpianti, cartoleria } from './arredo.js'
import { doppio, fondi, scatola, tinto, tubo } from './oggetti.js'
import { MISURE } from './misure.js'
import { lungoLaStrada, guardrail } from './paramassi.js'

const caso = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const esa = (c) => '#' + (TINTA[c] ?? 0xd3231f).toString(16).padStart(6, '0')
const FONT = '"Barlow Condensed", "Arial Narrow", sans-serif'
const sigla = (p) => String(p.r || (p.n || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 2)).slice(0, 3)
const PASSO = 5, zona = (...a) => cartoleria().zona(...a)

export function segnaPiste({ scena, altezza, piste, vicina, sgombro = () => true, impianti = [], occupato = () => false, bosco = () => 0, strade = [], rifugi = [] }) {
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
  cartelli(scena, altezza, piste, sgombro, mucchi)
  protezioni({ scena, altezza, orli, sgombro, occupato, mucchi })
  const ponti = pontiNeve({ altezza, vicina, bosco, occupato, impianti, piste }); if (ponti) { scena.add(ponti.o); mucchi.push({ o: ponti.o, x: ponti.x, z: ponti.z, r: ponti.r, d: 900 }) }
  for (const q of arrediImpianti({ altezza, impianti, piste, vicina, occupato })) { scena.add(q.o); mucchi.push(q) }
  for (const q of lungoLaStrada({ strade, altezza, vicina, occupato })) { scena.add(q.o); mucchi.push(q) }
  const hut = rifugi.find((r) => r.nome === 'Panorama-Hütte'); if (hut) { // il guardrail dietro il piazzale della Panorama-Hütte
    const c = Math.cos(hut.rot), s = Math.sin(hut.rot), p = Array.from({ length: 10 }, (_, k) => { const u = -15 + k * 3.4, v = -9.2 + Math.max(0, Math.abs(u) - 11) * 0.5; return [hut.x + u * c + v * s, hut.z - u * s + v * c] })
    const o = guardrail(p, -1, altezza); scena.add(o); mucchi.push({ o, x: hut.x, z: hut.z, r: 20, d: 'guardrail' })
  }
  return new Paline(scena, altezza, pali, mucchi, ponti)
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
/** peso: 0 colore suo, 1 colore della pista, 2 la cima (arancione sul bordo destro). */
function formaPalina(lati, minima) {
  const pezzi = [], B = (r1, r2, y0, y1, colore, peso, l = lati, aperto = true) => {
    const g = tinto(new THREE.CylinderGeometry(r1, r2, y1 - y0, l, 1, aperto).translate(0, (y0 + y1) / 2, 0), colore), n = g.attributes.position.count
    g.setAttribute('peso', new THREE.BufferAttribute(new Float32Array(n).fill(peso), 1)); pezzi.push(g)
  }
  if (minima) { B(0.034, 0.036, 0, 1.62, '#ffffff', 1); B(0.036, 0.036, 1.62, 2.06, '#ffffff', 2) } else {
    B(0.026, 0.028, -0.4, 1.12, '#ffffff', 1); B(0.0275, 0.0275, 1.12, 1.2, '#ffffff', 0); B(0.026, 0.026, 1.2, 1.3, '#ffffff', 1); B(0.0275, 0.0275, 1.3, 1.38, '#ffffff', 0); B(0.0255, 0.026, 1.38, 1.66, '#ffffff', 1)
    B(0.029, 0.029, 1.66, 2.02, '#ffffff', 2); B(0.031, 0.031, 1.78, 1.88, '#ffffff', 0); B(0.014, 0.029, 2.02, 2.06, '#ffffff', 2, lati, false)
    B(0.045, 0.06, 0.02, 0.12, '#2a2e33', 0) // il manicotto di gomma che la fa piegare
    const n = 9, c = new THREE.LatheGeometry([[0.03, 0.17], [0.1, 0.14], [0.2, 0.06], [0.36, -0.06]].map(([a, b]) => new THREE.Vector2(a, b)), n) // il colletto di neve
    const p = c.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) + 0.025 * Math.sin(a * 2 + 1) * (r > 0.05 ? 1 : 0)) } c.computeVertexNormals()
    const g = tinto(c, '#eef3fa'); g.setAttribute('peso', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(-1), 1)); pezzi.push(g)
  }
  return mergeGeometries(pezzi)
}
function materialePalina() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float peso; attribute vec4 pista; varying float vRiflesso;')
      .replace('#include <color_vertex>', 'vColor=vec4(color,1.); if(peso>1.5) vColor.rgb=pista.a>.5?vec3(.93,.16,.012):pista.rgb; else if(peso>.5) vColor.rgb=pista.rgb; vRiflesso=(peso>-.5&&peso<.5&&color.r>.9)?1.:0.;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRiflesso;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vRiflesso*.22+diffuseColor.rgb*.07;')
  }
  m.customProgramCacheKey = () => 'palina'; return m
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), asse = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0), col = new THREE.Color()
/** Tutte le paline della montagna in due maglie (vicine e lontane); più quello che si accende e si spegne con la distanza. */
class Paline {
  constructor(scena, altezza, pali, mucchi, ponti) {
    Object.assign(this, { altezza, pali, mucchi, ponti, piegate: new Set(), qui: [], prima: null, tPrima: 0, colpite: 0 })
    pali.forEach((q, i) => { q.y = altezza(q.x, q.z); q.giro = caso(i) * 6.28; q.pende = 0.012 + 0.075 * caso(i * 3 + 1) ** 2; q.verso = caso(i * 7) * 6.28; q.alta = 0.93 + 0.12 * caso(i * 5) })
    const m = materialePalina(), fa = (g, n, ombra) => { const c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('pista', c); const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = ombra; scena.add(o); return o }
    this.vicine = fa(formaPalina(8), 60, true); this.lontane = fa(formaPalina(3, true), 420, false)
  }
  posa(o, n, q, grossa = 1) {
    Q.setFromAxisAngle(asse.set(Math.cos(q.verso), 0, Math.sin(q.verso)), q.pende).multiply(Q2.setFromAxisAngle(SU, q.giro))
    if (q.colpo) Q.premultiply(Q2.setFromAxisAngle(asse.set(q.colpo.az, 0, -q.colpo.ax), q.colpo.a))
    o.setMatrixAt(n, M.compose(V.set(q.x, q.y, q.z), Q, S.set(grossa, q.alta, grossa)))
    const c = o.geometry.attributes.pista; col.setHex(TINTA[q.c] ?? 0xd3231f); c.setXYZW(n, col.r, col.g, col.b, q.destro ? 1 : 0)
  }
  /** Ogni tanto: chi è vicino e chi è lontano. */
  aggiorna(x, z) {
    let a = 0, b = 0; const D = MISURE; BORDO.value.set(D.bordiPieni, D.bordiVia); this.qui.length = 0
    for (const q of this.pali) {
      const dx = Math.abs(q.x - x), dz = Math.abs(q.z - z); if (dx > D.palineLontane || dz > D.palineLontane) { if (q.colpo) { q.colpo = null; this.piegate.delete(q) } continue }
      const d = Math.hypot(dx, dz); if (d > D.palineLontane) continue
      if (d < D.palineVicine && a < 60) { q.n = a; this.qui.push(q); this.posa(this.vicine, a++, q) } else if (b < 420) this.posa(this.lontane, b++, q, 1 + d / 110) // lontane si ingrossano appena, se no sfarfallano
    }
    for (const [o, n] of [[this.vicine, a], [this.lontane, b]]) { o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = o.geometry.attributes.pista.needsUpdate = true }
    for (const m of this.mucchi) m.o.visible = Math.hypot(m.x - x, m.z - z) < (typeof m.d === 'string' ? D[m.d] : m.d) + m.r
  }
  /** A ogni fotogramma: chi ci passa sopra le piega, poi il manicotto le rimette su (o restano a terra). */
  muovi(x, y, z, t) {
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
    this.vicine.instanceMatrix.needsUpdate = true
  }
  urto(x, z) { return this.ponti?.urto(x, z) ?? null }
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
          const o = tipo === 'rete' ? rete(Z, '#d8261d', 1.75, altezza) : corda(Z, altezza), c = Z[Z.length >> 1]
          scena.add(o); mucchi.push({ o, x: c[0], z: c[1], r: Z.length * 2.5, d: tipo === 'rete' ? 'reti' : 'corde' })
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

/** All'inizio di ogni pista un cartellone col nome, e lungo il bordo destro i bolli col numero e il nome, come in montagna. */
function cartelli(scena, altezza, piste, libero, mucchi) {
  const fatti = [], casse = new Map()
  const cassa = (x, z) => { const i = Math.floor(x / 260), j = Math.floor(z / 260), k = i * 4096 + j; return casse.get(k) ?? casse.set(k, { solidi: [], teli: [], x: (i + 0.5) * 260, z: (j + 0.5) * 260 }).get(k) }
  const bollo = (p) => zona(`b${sigla(p)}${p.c}${p.n ?? ''}`, 96, 128, (x) => {
    x.fillStyle = '#fff'; x.beginPath(); x.arc(48, 48, 47, 0, 7); x.fill(); x.fillStyle = esa(p.c); x.beginPath(); x.arc(48, 48, 41, 0, 7); x.fill()
    x.fillStyle = '#fff'; x.font = `800 ${sigla(p).length > 2 ? 42 : 56}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sigla(p), 48, 51)
    if (!p.n) return
    x.fillStyle = '#fff'; x.fillRect(0, 98, 96, 28); x.fillStyle = '#15202e'; x.font = `700 23px ${FONT}`; x.fillText(p.n, 48, 113, 90)
  })
  const neve = '#eef3fa'
  for (const p of piste) {
    if (p.p.length < 2) continue
    let P = p.p
    if (altezza(...P.at(-1)) > altezza(...P[0])) P = [...P].reverse()
    // il verso della discesa e il punto a `q` metri dall'inizio, sul bordo destro
    const lungo = (q) => {
      let i = 0, L = 0
      for (; i + 1 < P.length; i++) { L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (q <= L) break; q -= L }
      if (i + 1 >= P.length) return null
      const [ax, az] = P[i], [bx, bz] = P[i + 1], tx = (bx - ax) / (L || 1), tz = (bz - az) / (L || 1), d = p.w / 2 + 1.1
      return { x: ax + tx * q - tz * d, z: az + tz * q + tx * d, tx, tz }
    }
    const faccia = (K, r, w, h, [x, y, z], s) => { const giro = Math.atan2(-s.tx, -s.tz); for (const g of doppio(r, w, h, [0, 0, 0], 0.03)) { g.applyMatrix4(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z)); K.teli.push(g) } }
    for (let q = 90, s; sigla(p) && (s = lungo(q)); q += 140) {
      if (!libero(s.x, s.z)) continue // non fra le code degli impianti e contro i rifugi
      const K = cassa(s.x, s.z), y = altezza(s.x, s.z), T = esa(p.c)
      K.solidi.push(tubo([s.x, y - 0.4, s.z], [s.x, y + 1.35, s.z], 0.035, T, 8), tubo([s.x, y + 1.35, s.z], [s.x, y + 1.5, s.z], 0.037, '#ffffff', 8), tubo([s.x, y + 1.5, s.z], [s.x, y + 3.0, s.z], 0.034, '#aeb6bd', 8), tinto(new THREE.ConeGeometry(0.4, 0.2, 9, 1, true).translate(s.x, y + 0.05, s.z), neve))
      faccia(K, bollo(p), 0.84, 1.12, [s.x, y + 2.5, s.z], s)
      const g = Math.atan2(-s.tx, -s.tz); K.solidi.push(scatola(0.3, 0.05, 0.07, neve, [s.x, y + 3.08, s.z], [0, g, 0]))
    }
    // il cartellone va al primo posto sgombro dall'inizio (non dentro le code di un impianto)
    const s = [10, 28, 46, 66, 90].map(lungo).find((s) => s && [-1.6, 1.6, 4].every((d) => libero(s.x - s.tz * d, s.z + s.tx * d))), [x0, z0] = P[0]
    if (!s || !p.n || p.w < 26 || fatti.some(([n, a, b]) => n === p.n && Math.hypot(a - x0, b - z0) < 250)) continue
    fatti.push([p.n, x0, z0])
    const grado = { blu: 'facile', rossa: 'media', nera: 'difficile' }[p.c] ?? ''
    const r = zona(`p${p.n}${p.r}${p.c}`, 384, 96, (x) => {
      x.fillStyle = '#f6f8fa'; x.fillRect(0, 0, 384, 96); x.fillStyle = esa(p.c); x.fillRect(0, 0, 100, 96); x.fillRect(0, 86, 384, 10)
      x.fillStyle = '#fff'; x.beginPath(); x.arc(50, 44, 35, 0, 7); x.fill(); x.fillStyle = esa(p.c); x.font = `800 ${sigla(p).length > 2 ? 34 : 44}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sigla(p), 50, 47)
      x.textAlign = 'left'; x.fillStyle = '#101a28'; x.font = `800 52px ${FONT}`; x.fillText(p.n, 114, grado ? 34 : 46, 216)
      if (grado) { x.fillStyle = '#4a5563'; x.font = `600 23px ${FONT}`; x.fillText(`Pista ${grado}`, 115, 70, 200) }
      x.fillStyle = esa(p.c); x.beginPath(); x.moveTo(356, 72); x.lineTo(336, 44); x.lineTo(348, 44); x.lineTo(348, 18); x.lineTo(364, 18); x.lineTo(364, 44); x.lineTo(376, 44); x.fill() // giù di qua
    })
    const giro = Math.atan2(-s.tx, -s.tz), lx = Math.cos(giro), lz = -Math.sin(giro), largo = 4.4, K = cassa(s.x, s.z)
    // il cartellone sporge verso fuori, i due pali ai lati coi materassi al piede
    const cx = s.x - s.tz * 1.6, cz = s.z + s.tx * 1.6, y = Math.max(altezza(cx - lx * largo / 2, cz - lz * largo / 2), altezza(cx + lx * largo / 2, cz + lz * largo / 2))
    for (const l of [-1, 1]) { const px = cx + lx * l * (largo / 2 - 0.4), pz = cz + lz * l * (largo / 2 - 0.4), b = altezza(px, pz); K.solidi.push(tubo([px, b - 0.4, pz], [px, y + 3.36, pz], 0.055, '#8f989f', 8), tubo([px, b - 0.1, pz], [px, b + 1.25, pz], 0.17, '#e05a1a', 10), tubo([px, b + 1.0, pz], [px, b + 1.08, pz], 0.176, '#f4f5f2', 10), tinto(new THREE.ConeGeometry(0.62, 0.34, 10, 1, true).translate(px, b + 0.08, pz), neve)) }
    faccia(K, r, largo, 1.1, [cx, y + 2.8, cz], s)
    for (const h of [2.23, 3.37]) K.solidi.push(scatola(largo + 0.08, 0.05, 0.09, '#8f989f', [cx, y + h, cz], [0, giro, 0]))
    K.solidi.push(scatola(largo * 0.94, 0.11, 0.16, neve, [cx, y + 3.45, cz], [0, giro, 0]))
  }
  for (const K of casse.values()) {
    const G = new THREE.Group(); G.add(fondi(K.solidi, undefined, true)); if (K.teli.length) G.add(new THREE.Mesh(mergeGeometries(K.teli), cartoleria().stampa))
    scena.add(G); mucchi.push({ o: G, x: K.x, z: K.z, r: 184, d: 'cartelloni' })
  }
}
