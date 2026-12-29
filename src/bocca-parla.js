// La bocca di chi parla da vicino: labbra che si chiudono anche a mandibola aperta, denti sul labbro per f e v, una lingua vera, sopracciglia, palpebre e cenni
// legati alla frase. Lavora sopra le teste di src/volti.js senza cambiarle: aggiunge mosse in coda alle nove che ci sono già.
//   const b = new BoccaParla(teste, seme) · b.passo(dt, { detto, umore, viso }) dopo che il viso ha deciso il resto · b.cenno = { su, no, lato } in gradi per la testa
import * as THREE from 'three'
import { MOSSE } from './volti.js'
import { labbra, labbraMute } from './labbra-voce.js'
import { arrotondaLabbra } from './labbra.js'
import { VisoMio } from './viso-mio.js'

const BOCCA = 1.6141, CARDINE = [1.655, 0.012], ANGOLO = 0.27
/** Quanto della mandibola di volti.js (15 gradi) si usa parlando: nel parlato normale fra i denti passa un dito, non un pugno. */
const PARLATO = 0.74
export const NUOVE = ['sigilla', 'preme', 'morde', 'tende', 'scopre']
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, gob = (d, w) => Math.exp(-((d / w) ** 2))
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

/** Le cinque mosse nuove di un punto, da dove sta e da come lo muove la mandibola (dy, dz). Vale per la pelle e per i peli che ci crescono sopra. */
export function mosse(x, y, z, dy, dz, out) {
  const a = Math.abs(x), s = Math.sign(x), sotto = dy < -0.008 ? 1 : 0, viso = liscio(0.095, 0.113, z), vicino = liscio(1.583, 1.602, y) * (1 - liscio(1.628, 1.642, y)) * (1 - liscio(0.034, 0.052, a)) * viso
  const labbro = gob(y - BOCCA, 0.0105) * (1 - liscio(0.019, 0.031, a)) * viso, angolo = gob(a - 0.027, 0.012) * gob(y - BOCCA, 0.013) * viso, orlo = Math.max(0, 1 - Math.abs(y - BOCCA) / 0.012), mento = gob(y - 1.588, 0.0095) * gob(a, 0.02) * viso
  // sigilla: le labbra non seguono la mandibola. Per la stessa quantità, si toccano qualunque sia l'apertura dei denti.
  out[0] = [0, -dy * vicino, -dz * vicino]
  // preme: le labbra si schiacciano una sull'altra e rientrano; il mento si alza, la guancia tiene l'aria
  const guancia = gob(a - 0.043, 0.014) * gob(y - 1.612, 0.018) * viso
  out[1] = [s * 0.0011 * guancia, (sotto ? 0.0018 : -0.0008) * labbro * (0.4 + 0.6 * orlo) + 0.0012 * mento, -0.0016 * labbro * orlo + 0.0009 * guancia]
  // morde: il labbro di sotto sale e rientra sotto gli incisivi, quello di sopra si alza e li scopre
  out[2] = sotto ? [0, 0.0006 * labbro + 0.0008 * mento, -0.0052 * labbro] : [0, 0.0034 * labbro, 0.0004 * labbro]
  // tende: gli angoli vanno di lato e un filo indietro, le labbra si assottigliano. Non è un sorriso: gli zigomi restano fermi.
  out[3] = [s * 0.0056 * angolo + x * 0.07 * labbro, 0.0009 * angolo - (y - BOCCA) * 0.12 * labbro, -0.0026 * angolo - 0.0008 * labbro]
  // scopre: si vedono i denti, sopra e sotto
  out[4] = [0, sotto ? -0.0006 * labbro : 0.0030 * labbro, 0.0005 * labbro] // parlando si vedono soprattutto quelli di sopra
  return out
}

const CUCITE = new WeakMap() // non in userData: le copie di una geometria se lo dividono
/** Aggiunge le mosse nuove a una geometria della testa o della barba. Restituisce l'indice della prima. */
export function cuci(g) {
  if (CUCITE.has(g)) return CUCITE.get(g)
  const M = g.morphAttributes.position, P = g.attributes.position, U = g.attributes.uv, A = M[MOSSE.apri], n = P.count, T = NUOVE.map(() => new Float32Array(n * 3)), o = []
  for (let i = 0; i < n; i++) {
    const y = P.getY(i), z = P.getZ(i); if (y < 1.55 || y > 1.66 || z < 0.05) continue
    if (U && U.getX(i) * 1024 < 196 && U.getY(i) * 1024 > 614) continue // i denti del modello d'origine, che non si disegnano
    mosse(P.getX(i), y, z, A.getY(i), A.getZ(i), o); for (let k = 0; k < 5; k++) T[k].set(o[k], i * 3)
  }
  const da = M.length; g.morphAttributes.position = [...M, ...T.map((t) => new THREE.BufferAttribute(t, 3))]; CUCITE.set(g, da); return da
}

/** Le mosse della lingua. Quelle con la «A» tolgono la mandibola: la punta arriva al palato qualunque sia l'apertura. */
export const LINGUA = ['apri', 'punta', 'puntaA', 'dorso', 'dorsoA', 'tondo']
let FORMA_LINGUA = null
/** La lingua: larga, piatta, col solco in mezzo e la punta dietro gli incisivi di sotto. Coordinate della testa, in metri. */
export function lingua() {
  if (FORMA_LINGUA) return FORMA_LINGUA
  const N = 26, G = 20, P = [], C = [], I = [], T = LINGUA.map(() => []), rosa = new THREE.Color('#b4605c'), scuro = new THREE.Color('#5d1f22'), w = new THREE.Color()
  const Z0 = 0.058, Z1 = 0.1128, c = Math.cos(ANGOLO), m = Math.sin(ANGOLO)
  for (let i = 0; i <= N; i++) for (let j = 0; j < G; j++) {
    const t = i / N, a = j / G * Math.PI * 2, largo = 0.0172 * Math.pow(Math.max(0, 1 - Math.pow(t, 5)), 0.5) * (0.86 + 0.14 * Math.sin(Math.PI * Math.min(1, t * 1.2))), spesso = 0.0052 * Math.pow(Math.max(0, 1 - Math.pow(t, 6)), 0.5)
    const x = Math.cos(a) * largo, su = Math.sin(a), alto = Math.sign(su) * Math.pow(Math.abs(su), 0.8) * spesso, solco = su > 0 ? -0.0011 * gob(x, 0.0028) * (1 - liscio(0.8, 1, t)) : 0
    const y = 1.6052 + 0.0026 * Math.sin(Math.PI * t) - 0.0004 * t + alto + solco, z = Z0 + (Z1 - Z0) * t
    P.push(x, y, z); const dy = y - CARDINE[0], dz = z - CARDINE[1], gy = dy * c - dz * m - dy, gz = dy * m + dz * c - dz, segue = 0.34 + 0.4 * liscio(0.1, 0.8, t)
    T[0].push(0, gy * segue, gz * segue)
    const p = liscio(0.52, 1, t), d = gob(t - 0.42, 0.26)
    T[1].push(-x * 0.16 * p, 0.0068 * p, 0.0016 * p); T[2].push(0, -gy * segue * p, -gz * segue * p)
    T[3].push(0, 0.0062 * d, -0.0022 * d); T[4].push(0, -gy * segue * d * 0.8, -gz * segue * d * 0.8)
    T[5].push(-x * 0.12, 0.0012 * d, -0.0042 * (0.3 + 0.7 * t))
    w.copy(scuro).lerp(rosa, liscio(0.12, 0.85, t) * (su > 0 ? 1 : 0.55)).multiplyScalar(1 - 0.3 * gob(x, 0.0016) * (su > 0 ? 1 : 0) + 0.06 * (caso(i * 31 + j) - 0.5)); C.push(w.r, w.g, w.b)
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < G; j++) { const a = i * G + j, b = i * G + (j + 1) % G; I.push(a, b, a + G, b, b + G, a + G) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals()
  g.morphTargetsRelative = true; g.morphAttributes = { position: T.map((t) => new THREE.Float32BufferAttribute(t, 3)) }; return (FORMA_LINGUA = g)
}
const LINGUE = new WeakMap()
/** La stessa lingua con l'osso della testa di quel modello. */
function linguaPer(denti) {
  let g = LINGUE.get(denti.geometry); if (g) return g
  g = lingua().clone(); const n = g.attributes.position.count
  for (const nome of ['skinIndex', 'skinWeight']) { const A = denti.geometry.attributes[nome], T = new A.array.constructor(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) T[i * 4 + j] = A.array[j]; g.setAttribute(nome, new THREE.BufferAttribute(T, 4, A.normalized)) }
  LINGUE.set(denti.geometry, g); return g
}

/** La parete interna di labbra.js è fatta con la pelle del viso, e di tre quarti rifletteva il cielo: grigia. Gli stessi triangoli, stessi vertici, ma color guancia e in ombra. */
const PARETI = new WeakMap(), GUANCIA = [202 / 1024, 910 / 1024]
function parete(g) {
  if (PARETI.has(g)) return PARETI.get(g)
  const U = g.attributes.uv, I = g.index?.array, dentro = [], fuori = []; let q = null
  if (U && I) for (let i = 0; i < I.length; i += 3) ([0, 1, 2].every((k) => Math.abs(U.getX(I[i + k]) - GUANCIA[0]) < 1e-4 && Math.abs(U.getY(I[i + k]) - GUANCIA[1]) < 1e-4) ? dentro : fuori).push(I[i], I[i + 1], I[i + 2])
  if (dentro.length) { q = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, a); q.morphTargetsRelative = g.morphTargetsRelative; q.morphAttributes = { position: g.morphAttributes.position }; q.setIndex(dentro); g.setIndex(fuori) }
  PARETI.set(g, q); return q
}

/** Poca luce entra fra le labbra: più in fondo è più buio, e tutto si spegne quando si chiudono. uFuori: quanto la bocca lascia passare. */
function ombra(m, uFuori, chiave, bagnato) {
  const era = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    era?.call(m, s, r); s.uniforms.uFuori = uFuori
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDentro;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDentro=smoothstep(.062,.1215,position.z);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDentro; uniform float uFuori;')
      .replace('#include <opaque_fragment>', `float luceBocca=mix(.13,mix(.42,.86,uFuori),vDentro*vDentro);\noutgoingLight=max(outgoingLight*luceBocca*vec3(1.05,.98,.90),vec3(.05,.015,.013)*uFuori);\n${bagnato ? 'outgoingLight+=vec3(.05,.045,.045)*uFuori*vDentro*pow(max(0.,dot(normal,normalize(normalize(vViewPosition)+vec3(-.2,.75,.5)))),42.);\n' : ''}#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => chiave; m.needsUpdate = true
}

/** I denti di chi gioca hanno già la loro ombra (conBocca in volti.js), ma in fondo arrivava al nero: lo stesso minimo di rosso scuro degli altri. */
function fondo(m, uFuori) {
  const era = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => { era?.call(m, s, r); s.uniforms.uFuori = uFuori; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFuori;').replace('#include <opaque_fragment>', 'outgoingLight=max(outgoingLight,vec3(.05,.015,.013)*uFuori);\n#include <opaque_fragment>') }
  m.customProgramCacheKey = () => 'denti-gioca'; m.needsUpdate = true
}

export class BoccaParla {
  /** teste: quelle di daiVolto o conBocca, [testa, denti, …peli]. giocatore: la testa di chi gioca, che ha già la sua ombra in bocca. */
  constructor(teste, seme = 1, giocatore = false) {
    this.teste = teste; this.seme = seme; this.v = null; this.t = caso(seme) * 9; this.parla = 0; this.cenno = { su: 0, no: 0, lato: 0 }; this.traccia = null; this.F = {}; this.resto = {}; this.decade = 0; this.uFuori = { value: 0 }
    this.ampia = 0.93 + 0.16 * caso(seme + 3); this.vivace = 0.75 + 0.5 * caso(seme + 7); this.battute = 0; this.accento = 0; this.arco = 0; this.battito = 1; this.colpo = { su: 0, no: 0, lato: 0 }; this.eraForte = false
    this.riposa = giocatore ? 0.35 : 0 // la testa di chi gioca ha le labbra un filo staccate anche a bocca chiusa
    if (giocatore && !CUCITE.has(teste[0].geometry)) arrotondaLabbra(teste[0].geometry) // e non ha la parete interna: di lato ci si vedeva attraverso
    this.da = []; teste.forEach((o, i) => { if (i === 1 || !o.geometry.morphAttributes.position) return; this.da[i] = cuci(o.geometry); this.aggiorna(o) })
    const denti = teste[1], g = linguaPer(denti), M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, side: THREE.DoubleSide, envMapIntensity: 0.5 })
    this.lingua = new THREE.SkinnedMesh(g, M); this.lingua.frustumCulled = false; this.lingua.name = 'lingua'; denti.parent.add(this.lingua); if (denti.skeleton) this.lingua.bind(denti.skeleton, denti.bindMatrix); this.lingua.updateMorphTargets()
    const p = parete(teste[0].geometry); if (p) { const c = new THREE.MeshStandardMaterial({ color: '#8f413e', roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 0.25 }); this.parete = new THREE.SkinnedMesh(p, c); this.parete.name = 'guancia-dentro'; this.parete.frustumCulled = false; denti.parent.add(this.parete); if (teste[0].skeleton) this.parete.bind(teste[0].skeleton, teste[0].bindMatrix); this.parete.updateMorphTargets(); ombra(c, this.uFuori, 'guancia-parla', false) }
    ombra(M, this.uFuori, 'lingua-parla', true); if (giocatore) fondo(denti.material, this.uFuori); else ombra(denti.material, this.uFuori, 'denti-parla', true)
  }
  /** Le mosse nuove si contano da capo, senza perdere i pesi di adesso. */
  aggiorna(o) { const era = o.morphTargetInfluences ?? []; o.updateMorphTargets(); for (let i = 0; i < era.length; i++) o.morphTargetInfluences[i] = era[i] }

  /** viso: i nove pesi già decisi (attori.js), che qui si correggono; detto: la battuta; umore: { rabbia, sorriso, triste, stupore }. */
  passo(dt, { detto = null, umore = NIENTE, viso, muto = true } = {}) {
    const q = detto ? labbra(detto) ?? (muto ? labbraMute(detto) : null) : null, F = q?.forma, C = this.F, R = this.resto; this.t += dt
    // Battuta interrotta, cambiata o arrivata tardi: si parte da dove le labbra sono adesso e lo scarto si spegne in un decimo di secondo.
    const chi = F ? q.traccia : null, k0 = F ? this.ampia * q.forza * (1 + 0.3 * (umore.rabbia ?? 0) + 0.12 * (umore.stupore ?? 0) - 0.14 * (umore.triste ?? 0)) : 0; const cambia = chi !== this.traccia; this.traccia = chi
    this.decade = cambia ? 1 : this.decade * Math.exp(-dt / 0.045); if (this.decade < 1e-3) this.decade = 0
    for (const c of CAN) { let x = F ? F[c] : 0; if (c === 'mascella') x *= k0; else if (c === 'tondo' || c === 'largo' || c === 'scopre') x *= Math.min(1.15, 0.55 + 0.45 * k0); if (cambia) R[c] = (C[c] ?? 0) - x; C[c] = x + (R[c] ?? 0) * this.decade }
    const voce = C.voce; this.parla = voce
    this.espressione(dt, F, q, umore, chi, cambia); this.metti(viso, umore, F ? 1 : this.decade > 0 ? this.decade : 0)
    return this
  }
  metti(viso, umore, attiva) {
    const C = this.F, apri = Math.min(1, C.mascella * PARLATO), chiuse = limita(C.chiuse, 0, 1), morde = limita(C.morso, 0, 1) * (1 - chiuse), aperte = 1 - Math.max(chiuse, morde), v = viso, sorriso = Math.min(1, v?.[MOSSE.sorriso] ?? 0)
    const pesi = this.pesi ??= new Float32Array(5); pesi[0] = apri * Math.max(chiuse, 0.86 * morde); pesi[1] = Math.max(chiuse * (1 + 1.3 * this.riposa), this.riposa * liscio(0.05, 0, apri + 0.4 * C.scopre + morde + sorriso * 0.2 + (v?.[MOSSE.apri] ?? 0))); pesi[2] = morde; pesi[3] = C.largo * (1 - 0.75 * sorriso); pesi[4] = (C.scopre - 0.35 * C.tondo) * aperte
    this.uFuori.value = limita(apri * aperte * 4 + pesi[4] * 0.35 + 0.5 * morde + sorriso * 0.5 + (v ? v[MOSSE.apri] : 0), 0, 1)
    if (v && attiva) {
      // Chi parla ha la bocca della voce; quello che il viso voleva (sorriso, broncio) resta sotto, più piano sulle labbra chiuse.
      v[MOSSE.apri] = v[MOSSE.apri] * (1 - attiva) + apri * attiva; v[MOSSE.stretta] = v[MOSSE.stretta] * (1 - attiva) + 0.92 * C.tondo * attiva; v[MOSSE.sorriso] *= 1 - 0.55 * C.tondo * attiva - 0.3 * chiuse * attiva
      v[MOSSE.sopracciglia] = Math.min(1.1, v[MOSSE.sopracciglia] + this.arco); v[MOSSE.palpebre] = Math.max(v[MOSSE.palpebre], this.chiude)
    }
    this.teste.forEach((o, i) => { const w = o.morphTargetInfluences; if (!w) return; if (v) for (let k = 0; k < 9; k++) w[k] = v[k]; const da = this.da[i]; if (da !== undefined) for (let k = 0; k < 5; k++) w[da + k] = pesi[k] })
    if (this.parete) { const w = this.parete.morphTargetInfluences, o = this.teste[0].morphTargetInfluences; for (let k = 0; k < w.length; k++) w[k] = o[k] }
    const L = this.lingua.morphTargetInfluences, a = v ? v[MOSSE.apri] : apri; L[0] = a; L[1] = C.punta * (1 - 0.35 * chiuse); L[2] = a * L[1]; L[3] = C.dorso; L[4] = a * C.dorso * (1 - L[1]); L[5] = C.tondo
  }
  /** Le sopracciglia e i cenni stanno sugli accenti, le palpebre sulle pause. Non tutti gli accenti: qualcuno sì, qualcuno no, mai due uguali di fila. */
  espressione(dt, F, q, umore, chi, cambia) {
    if (cambia) { this.battute = 0; this.serie = caso(this.seme * 3 + this.t) * 100; this.pausa = 0 }
    const forte = !!F && F.accento > 0.6, K = this.colpo
    if (forte && !this.eraForte) {
      const n = ++this.battute + this.serie, c = caso(n * 1.7), d = caso(n * 2.9 + 1), e = caso(n * 4.3 + 2), peso = this.vivace * q.forza * (this.battute === 1 ? 1.15 : 0.8)
      K.su = c < 0.62 ? -(1.1 + 2.2 * d) * peso : 0.7 * peso; K.no = (e - 0.5) * 3.4 * peso * (umore.rabbia > 0.5 ? 1.5 : 1); K.lato = (d - 0.5) * 2.6 * peso; this.alza = c > 0.58 ? (0.16 + 0.3 * e) * this.vivace : 0
    }
    this.eraForte = forte; const giu = !F || F.accento < 0.2, m = this.cenno, k = 1 - Math.exp(-dt * (forte ? 13 : 5))
    for (const c of ['su', 'no', 'lato']) { K[c] *= giu ? Math.exp(-dt * 6) : 1; m[c] += (K[c] - m[c]) * k }
    this.alza = (this.alza ?? 0) * (giu ? Math.exp(-dt * 4) : 1); this.arco += (this.alza - this.arco) * (1 - Math.exp(-dt * 11))
    // chi parla batte le ciglia soprattutto quando prende fiato
    this.pausa = F && F.voce < 0.25 ? (this.pausa ?? 0) + dt : 0; this.riposo = (this.riposo ?? 1) - dt; if (this.pausa > 0.05 && this.pausa - dt <= 0.05 && this.riposo < 0 && caso(this.t) < 0.7) { this.batte = 0; this.riposo = 1.6 + 2 * caso(this.t + 1) }
    if (this.batte !== undefined) { this.batte += dt; const u = this.batte; this.chiude = u < 0.07 ? liscio(0, 0.07, u) : 1 - liscio(0.1, 0.24, u); if (u > 0.25) this.batte = undefined } else this.chiude = 0
  }
}

/** Bomba, chi gioca, quando parla: lo scaldacollo scende sotto il mento e la bocca è quella di tutti gli altri. Il viso di src/viso-mio.js resta di chi mangia e beve.
 *  const b = new BombaParla(tu) · b.passo(dt, detto, umore) a ogni quadro, con detto = null quando tace · b.cenno come sopra */
export class BombaParla {
  constructor(tu) { this.tu = tu; this.w = new Float32Array(9); this.cenno = FERMO; this.dopo = 0; this.batte = 2 }
  /** Da chiamare mentre il gioco si carica: la testa con la bocca vuole programmi nuovi, e finché la scheda grafica non li ha pronti non si disegna. Montata alla prima battuta, Bomba restava senza testa. */
  prepara() {
    const Y = this.tu.viso ??= new VisoMio(this.tu); if (!Y.teste) Y.monta(); if (!Y.teste || this.teste === Y.teste) return
    this.teste = Y.teste; this.bocca = new BoccaParla(Y.teste, 28, true); this.w.set(Y.v); this.bocca.passo(0, { viso: this.w })
  }
  passo(dt, detto = null, umore = NIENTE) {
    if (!detto && !(this.dopo > 0)) { // ha finito: lo scaldacollo torna su da solo, anche se nessun altro muove il viso
      this.cenno = FERMO; const Y = this.tu.viso; if (this.torna && Y && !Y.altrove) { if (Y.scopre || Y.fermo) this.torna = false; else Y.passo(dt) } return this
    }
    const Y = this.tu.viso ??= new VisoMio(this.tu); this.dopo = detto ? 0.9 : this.dopo - dt
    if (!Y.altrove && !this.suo) { Y.comincia(); this.suo = true } else if (!Y.teste) Y.monta(); if (!Y.teste) return this
    if (this.teste !== Y.teste) { this.teste = Y.teste; this.bocca = new BoccaParla(Y.teste, 28, true) }
    if (!Y.altrove) Y.passo(dt); const w = this.w; w.set(Y.v); const M = MOSSE, k = 1 - Math.exp(-dt * 7), E = this.E ??= [0, 0, 0, 0]
    ;[(umore.sorriso ?? 0) * 0.8, Math.max((umore.triste ?? 0) * 0.9, (umore.rabbia ?? 0) * 0.6) * 0.5, (umore.stupore ?? 0) + (umore.triste ?? 0) * 0.35, umore.rabbia ?? 0].forEach((x, i) => { E[i] += ((detto ? x : 0) - E[i]) * k })
    w[M.sorriso] = Math.min(1, w[M.sorriso] + E[0]); w[M.broncio] = Math.max(w[M.broncio], E[1]); w[M.sopracciglia] = Math.max(w[M.sopracciglia], E[2]); w[M.rabbia] = Math.max(w[M.rabbia], E[3])
    this.batte -= dt; if (this.batte < -0.13) this.batte = 1.7 + 3 * caso(this.batte * 97 + this.bocca.t); if (this.batte < 0) w[M.palpebre] = Math.max(w[M.palpebre], Math.sin(Math.PI * -this.batte / 0.13))
    this.bocca.passo(dt, { detto, umore, viso: w }); this.cenno = this.bocca.cenno
    if (!detto && this.dopo <= 0 && this.suo) { this.suo = false; if (!Y.altrove) { Y.finisce(); this.torna = true } } return this
  }
}
const FERMO = { su: 0, no: 0, lato: 0 }, NIENTE = {}, CAN = ['mascella', 'tondo', 'largo', 'scopre', 'punta', 'dorso', 'chiuse', 'morso', 'voce']
