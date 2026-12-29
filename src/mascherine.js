// Le mascherine addosso alla testa vera di chi le porta: la spugna arriva alla pelle di ognuno, la fascia gira sulla lana o sui capelli, la lana sotto si schiaccia.
// ── Per gli altri file ──
//   pelleTesta(nome)                → (angolo, quota) → metri: la pelle della testa 'tu' o 'maestro' a riposo
//   pelleDi(forma, nome)            → la stessa, con la forma del viso di una persona (persone-corpo.js deforma le teste così)
//   calza(gruppo, pelle)            → sposta la spugna di occhiali() su quella pelle: per chi ha maglie sue (piste, dialoghi, lotta)
//   Calzate                         → lo stesso per le vasche a istanze: una riga di numeri per persona, il programma sposta i punti
//   lana(tipo, seme)                → la superficie di un berretto, da dare a occhiali({ lana })
//   premi(gruppoBerretto, occhiali) → la lana cede sotto il telaio e la fascia
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { CAPPELLI, cappello } from './berretti.js'
import { pelle, pelleTesta } from './pelle.js'

const PI2 = Math.PI * 2, lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** misura: [quanto sta sopra l'osso il centro della testa, quanto è grande] di misuraCapo (persone.js). */
export function pelleDi(forma, nome, [su, k]) {
  const T = pelleTesta(nome), h = K.INDICE.Head * 3, o = K.scheletro(forma), hx = o[h], hy = o[h + 1], hz = o[h + 2], z0 = K.RIPOSO[K.INDICE.Head][2], x0 = K.RIPOSO[K.INDICE.Head][0], p = [0, 0, 0]
  return (a, y) => { // si cerca il punto della testa a riposo che, deformato, finisce in quella direzione e a quella quota
    let ga = a, gy = y, r = 0
    for (let n = 0; n < 5; n++) { const R = T(ga, gy); p[0] = x0 - Math.sin(ga) * R; p[1] = gy + 1.706; p[2] = z0 + 0.006 + Math.cos(ga) * R; K.deforma(p, forma); const u = (hx - p[0]) / k, w = (hz - p[2]) / k + 0.006, v = (p[1] - hy - su) / k - 0.004; r = Math.hypot(u, w); ga += lim(Math.atan2(Math.sin(a - Math.atan2(u, -w)), Math.cos(a - Math.atan2(u, -w))), -0.2, 0.2); gy += lim(y - v, -0.012, 0.012) }
    return r
  }
}
export const testaDi = (spec) => spec.capi.some((c) => c.n === 'testa_maestro') ? 'maestro' : 'tu'

/** La pelle di una testa modellata (chi gioca, i dialoghi), vista dal gruppo che porta il casco: vale in ogni posa, perché seguono lo stesso osso. */
export function pelleMaglia(m, gruppo, sopra = m.parent) {
  let cima = gruppo; while (cima.parent) cima = cima.parent; cima.updateMatrixWorld(true); const g = m.geometry, P = g.attributes.position, S = m.skeleton, h = S.bones.findIndex((b) => /Head$/.test(b.name)), M = new THREE.Matrix4().copy(gruppo.matrixWorld).invert().multiply(S.bones[h].matrixWorld).multiply(S.boneInverses[h]).multiply(m.bindMatrix), v = new THREE.Vector3(), p = new Float32Array(P.count * 3)
  for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(p, i * 3)
  return pelle(p, g.index?.array ?? Uint32Array.from({ length: P.count }, (_, i) => i), { na: 240, nv: 64, v0: -0.11, v1: 0.05 })
}
/** La mascherina di chi gioca o parla (src/sciatore.js), sulla faccia che ha adesso. nuova: la maglia della pelle, se la testa è un'altra (testa-nuova.js, maglia 'pelle'). */
export function calzaSciatore(s, nuova = null) {
  const o = s.capo?.[1]; if (!o?.userData.impronta?.punto || !s.atleta) return; let m = nuova; if (!m) s.atleta.gruppo.traverse((q) => { if (q.isSkinnedMesh && q.material.name === 'testa') m = q }); if (m) calza(o, pelleMaglia(m, s.testa))
}
/** Per i corpi della gente con le maglie loro. capo: misuraCapo(). */
export const calzaGente = (G, spec, capo) => { for (const o of G.children) if (o.userData.impronta?.punto) calza(o, pelleDi(spec.forma, testaDi(spec), capo)); return G }
/** Che taglia prende una testa: quanto è grande rispetto a quella del modello. */
export const taglia = (k, bimbo = false) => bimbo ? 'bimbo' : k < 0.975 ? 'piccola' : k > 1.012 ? 'larga' : 'media'

// ───────── Quanto si sposta la spugna, punto per punto del giro: due file (bordo della lente, bordo di fuori)
export const GIRO = 96
function scarti(I, P, fuori = new Float32Array(GIRO * 2)) { for (let i = 0; i < GIRO; i++) for (const f of [0, 1]) { let m = -1; for (const e of [-0.3, 0, 0.3]) { const [a, y, r] = I.punto((i + e) / GIRO, f); m = Math.max(m, P(a, y) - I.sotto - r) } fuori[i * 2 + f] = lim(m, -0.04, 0.02) } return fuori }
/** Sposta la spugna di un gruppo fatto da occhiali(): solo dove la mascherina sta sugli occhi. */
export function calza(G, P) {
  const I = G.userData.impronta; if (!I?.punto) return G; const N = scarti(I, P), V = G.userData.calzata, S = V ? N.map((x, i) => x - V[i]) : N; G.userData.calzata = N // si può ricalzare su un'altra testa
  for (const o of G.children) { const s = o.geometry.attributes.spugna; if (!s) continue; const p = o.geometry.attributes.position
    for (let i = 0; i < p.count; i++) { const w = s.getZ(i); if (w <= 0) continue; const u = s.getX(i), k = Math.floor(u) % GIRO, h = (k + 1) % GIRO, t = u - Math.floor(u), f = s.getY(i), a = S[k * 2] * (1 - f) + S[k * 2 + 1] * f, b = S[h * 2] * (1 - f) + S[h * 2 + 1] * f, x = p.getX(i), z = p.getZ(i), q = 1 + (a + (b - a) * t) * w / Math.hypot(x, z); p.setXYZ(i, x * q, p.getY(i), z * q) }
    p.needsUpdate = true; o.geometry.boundingSphere = o.geometry.boundingBox = null }
  return G
}
/** Le righe delle persone con la mascherina presa da una vasca. La riga 0 è la testa di misura. */
export class Calzate {
  constructor(righe = 256) { this.righe = righe; this.d = new Float32Array(GIRO * righe * 2); this.t = new THREE.DataTexture(this.d, GIRO, righe, THREE.RGFormat, THREE.FloatType); this.t.needsUpdate = true; this.libere = Array.from({ length: righe - 1 }, (_, i) => righe - 1 - i); this.u = { value: this.t }; this.copie = new Map() }
  prende(I, P) { const r = this.libere.pop(); if (r === undefined) return 0; scarti(I, P, this.d.subarray(r * GIRO * 2, (r + 1) * GIRO * 2)); this.t.needsUpdate = true; return r }
  lascia(r) { if (r) this.libere.push(r) }
  /** Lo stesso materiale, che in più sposta la spugna di ogni istanza. */
  materiale(m) {
    let c = this.copie.get(m); if (c) return c; c = m.clone(); const era = m.onBeforeCompile, chiave = m.customProgramCacheKey?.() ?? '', u = this.u
    c.onBeforeCompile = (S, r) => { era?.call(m, S, r); S.uniforms.uCalza = u
      S.vertexShader = 'attribute vec3 spugna; attribute float rigaI; uniform highp sampler2D uCalza;\n' + S.vertexShader.replace('#include <project_vertex>', `if(spugna.z>0. && rigaI>.5){ int r_=int(rigaI+.5), a_=int(spugna.x); vec2 q_=mix(texelFetch(uCalza,ivec2(a_%${GIRO},r_),0).xy,texelFetch(uCalza,ivec2((a_+1)%${GIRO},r_),0).xy,fract(spugna.x)), c_=transformed.xz+vec2(0.,.004); transformed.xz+=normalize(c_)*mix(q_.x,q_.y,spugna.y)*spugna.z; }\n#include <project_vertex>`) }
    c.customProgramCacheKey = () => chiave + 'calza'; this.copie.set(m, c); return c
  }
}

// ───────── La lana
const lane = new Map()
/** La superficie di fuori di un berretto (senza pompon): giro(a, y) = raggio orizzontale; palla(a, s) = distanza dal centro, s radianti dalla cima. Lisciata: le coste cedono. */
export function lana(tipo, seme = 1) {
  const n = tipo + seme; let L = lane.get(n); if (L) return L
  const G = cappello(tipo, { seme }, 2), g = G.children[0].geometry, I = g.index?.array ?? Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i), P = g.attributes.position.array
  const T = pelle(P, I, { modo: 'palla', na: 96, nv: 60, v0: 0.25, v1: 2.2 }); G.userData.libera?.()
  for (let giro = 0; giro < 3; giro++) { const R = T.R.slice(), k = T.nv + 1; for (let i = 0; i <= T.na; i++) for (let j = 0; j <= T.nv; j++) { let s = 0, w = 0; for (const [x, y, p] of [[0, 0, 2], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) { const a = (i + x + T.na) % T.na, b = j + y; if (b < 0 || b > T.nv || !(R[a * k + b] > 0)) continue; s += R[a * k + b] * p; w += p } if (R[i * k + j] > 0) T.R[i * k + j] = s / w } }
  // sotto l'orlo non c'è lana: si continua dritti, così la fascia non cade nel vuoto
  { const k = T.nv + 1; for (let i = 0; i <= T.na; i++) for (let j = 1; j <= T.nv; j++) if (!(T.R[i * k + j] > 0.05)) { const s0 = T.v0 + (j - 1) * T.dv, s1 = s0 + T.dv; T.R[i * k + j] = T.R[i * k + j - 1] * Math.sin(s0) / Math.sin(s1) } }
  const verso = (a, y) => { let s0 = 0.3, s1 = 2.15; for (let q = 0; q < 16; q++) { const s = (s0 + s1) / 2; Math.cos(s) * T(a, s) > y ? s0 = s : s1 = s } return (s0 + s1) / 2 }
  L = { n, tipo, seme, corto: CAPPELLI[tipo]?.corto ?? 0, palla: T, verso, giro: (a, y) => { const s = verso(a, y); return Math.sin(s) * T(a, s) } }; lane.set(n, L); return L
}
/** La lana si schiaccia sotto la mascherina e fa un orlino appena fuori. */
export function premi(G, O) {
  const I = O.userData.impronta; if (!I?.lana) return G; const T = I.lana.palla
  G.traverse((o) => { if (!o.isMesh && !o.isPoints) return; const g = o.geometry, p = g.attributes.position; if (!p || g.boundingSphere === undefined) return
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y, z), a = Math.atan2(x, -z), s = Math.acos(lim(y / r, -1, 1)); if (s < 0.4 || s > 2) continue
      const d = I.lontano(a, s); if (d > 0.016) continue // quanto è lontano il punto da dove preme: negativo = sotto
      const R = T(a, s), preme = I.preme(a, s), limite = R - preme - 0.0008, orlino = 0.0016 * Math.exp(-(((d - 0.0085) / 0.003) ** 2)), k = sfuma(0.0095, 0.0035, d), E = preme + 0.0068, b = R - E, q = r > b ? r + (Math.min(limite, b + (r - b) * (limite - b) / E) - r) * k + (r > R - 0.004 ? orlino * (1 - k) : 0) : r // gli strati si schiacciano tutti insieme e restano in ordine: premendo solo quello di fuori, il berretto attraversava il risvolto
      if (q !== r) p.setXYZ(i, x * q / r, y * q / r, z * q / r)
    }
    p.needsUpdate = true })
  return G
}
