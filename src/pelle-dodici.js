// La pelle dei dodici, ognuno la sua: rossori del freddo, pori, macchie, lentiggini, lucido solo dove serve, luce che passa nelle orecchie, orlo umido delle palpebre.
// Dove stanno naso, guance, orecchie e palpebre lo dice un numero per vertice (segni), calcolato una volta alla nascita: 50 KB a testa. La grana è una trama sola per tutti, disegnata qui.
import * as THREE from 'three'
import { punti } from './tratti-dodici.js'
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, G = (d, r) => Math.exp(-((d / r) ** 2))

/** freddo: naso e guance; orecchie: quanto sono rosse; pori; macchie: colorito a chiazze; lentiggini; lucido 0..1. */
const PELLI = {
  toni: { freddo: 1.25, orecchie: 1.1, pori: 1.35, macchie: 1.5, lentiggini: .25, lucido: .35 },
  sepp: { freddo: 1.3, orecchie: 1.2, pori: 1.3, macchie: 1.1, lentiggini: .15, lucido: .75 },
  rudi: { freddo: .75, orecchie: .8, pori: 1.15, macchie: 1.2, lentiggini: .35, lucido: .45 },
  loris: { freddo: .45, orecchie: .7, pori: 1.0, macchie: .6, lentiggini: 0, lucido: .9 },
  milo: { freddo: 1.0, orecchie: 1.3, pori: .55, macchie: .8, lentiggini: .75, lucido: .55 },
  kassian: { freddo: .6, orecchie: .7, pori: 1.4, macchie: .9, lentiggini: 0, lucido: .3 },
  fumagalli: { freddo: 1.35, orecchie: 1.4, pori: .9, macchie: 1.1, lentiggini: 0, lucido: 1 },
  cardamone: { freddo: .4, orecchie: .6, pori: 1.2, macchie: .7, lentiggini: 0, lucido: .7 },
  volpe: { freddo: .8, orecchie: .9, pori: .7, macchie: .7, lentiggini: .3, lucido: .5 },
  greta: { freddo: .9, orecchie: .8, pori: .8, macchie: 1.2, lentiggini: .35, lucido: .3 },
  ilse: { freddo: .45, orecchie: .6, pori: .65, macchie: .6, lentiggini: .1, lucido: .35 },
  ragazza: { freddo: .95, orecchie: 1, pori: .4, macchie: .6, lentiggini: .85, lucido: .5 },
}
const COMUNE = { freddo: .7, orecchie: .8, pori: .9, macchie: .8, lentiggini: .1, lucido: .5 }

// ───────── La grana: rilievo dei pori (R, G), il buio nel poro (B), chiazze larghe (A). Si ripete senza cuciture
let GRANA = null
export function grana() {
  if (GRANA) return GRANA
  const N = 256, C = 34, h = new Float32Array(N * N).fill(1), q = new Float32Array(N * N), d = new Uint8Array(N * N * 4); let s = 71; const c = () => (s = s * 48271 % 2147483647) / 2147483647
  for (let i = 0; i < C * C; i++) { const x = (i % C + .15 + .7 * c()) / C * N, y = (Math.floor(i / C) + .15 + .7 * c()) / C * N, r = N / C * (.20 + .20 * c()), f = .45 + .55 * c(), R = Math.ceil(r * 2.2); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const X = Math.floor(x) + a, Y = Math.floor(y) + b, e = Math.hypot(X + .5 - x, (Y + .5 - y) * 1.15) / r, k = ((Y + N) % N) * N + (X + N) % N; h[k] = Math.min(h[k], 1 - f * Math.exp(-e * e * 1.3)) } }
  // fra un poro e l'altro, le righine della pelle
  const onde = (n, forza) => { const g = Float32Array.from({ length: n * n }, c); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * n, v = y / N * n, i = Math.floor(u), j = Math.floor(v), a = S(0, 1, u - i), b = S(0, 1, v - j), e = (p, r) => g[(r % n) * n + p % n]; q[y * N + x] += forza * ((e(i, j) * (1 - a) + e(i + 1, j) * a) * (1 - b) + (e(i, j + 1) * (1 - a) + e(i + 1, j + 1) * a) * b) } }
  onde(4, .5); onde(9, .3); onde(21, .2); const fine = Float32Array.from({ length: N * N }, c)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = (a, b) => { const k = ((y + b + N) % N) * N + (x + a + N) % N; return h[k] + fine[k] * .10 }, k = y * N + x; d[k * 4] = 127.5 + 127 * Math.max(-1, Math.min(1, (e(-1, 0) - e(1, 0)) * 1.1)); d[k * 4 + 1] = 127.5 + 127 * Math.max(-1, Math.min(1, (e(0, -1) - e(0, 1)) * 1.1)); d[k * 4 + 2] = 255 * h[k]; d[k * 4 + 3] = 255 * q[k] }
  const t = GRANA = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'grana-pelle'; return t
}

/** I quattro numeri per vertice: rossore del freddo, orecchio (sottile), lucido, orlo umido della palpebra. P: la pelle prima di scendere; occhi: raggio dell'occhio. */
export function segni(P, base, centri, raggio, labbra) {
  const Q = punti(P, base, centri, labbra), n = P.length / 3, d = new Uint8Array(n * 4), [nx, ny, nz] = Q.naso; let tempia = 0; for (let i = 0; i < P.length; i += 3) { const z = P[i + 2] - base[2], y = P[i + 1] - base[1]; if (z > -.008 && z < .006 && y > -.04 && y < 0) tempia = Math.max(tempia, Math.abs(P[i])) }
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = Math.abs(x), avanti = S(nz - .10, nz - .05, z), dn = Math.hypot(x - nx, (y - ny) * .8, (z - nz) * .7), zy = y - base[1], zz = z - base[2]
    const guancia = G(a - .039, .016) * G(y - ny - .001, .015) * avanti, mento = G(a, .014) * G(y - Q.mentoY - .006, .010) * avanti
    d[i * 4] = 255 * Math.min(1, .95 * G(dn, .017) + .8 * guancia + .25 * mento)
    d[i * 4 + 1] = 255 * S(tempia - .001, tempia + .009, a) * S(-.085, -.065, zy) * S(.045, .030, zy) * S(-.075, -.060, zz) * S(.002, -.010, zz)
    d[i * 4 + 2] = 255 * Math.min(1, .8 * G(a, .030) * G(y - Q.occhioY - .044, .020) * avanti + .9 * G(a, .009) * S(ny - .012, ny, y) * S(Q.occhioY + .020, Q.occhioY, y) * S(nz - .045, nz - .025, z) + .6 * G(a - .041, .013) * G(y - Q.occhioY + .024, .010) * avanti + .7 * mento)
    let o = 9; for (const c of centri) o = Math.min(o, Math.hypot(x - c[0], y - c[1], z - c[2])); d[i * 4 + 3] = 255 * S(raggio + .0016, raggio + .0006, o) * avanti
    // dietro l'orecchio la foto ha un secondo orecchio dipinto sulla testa: lo stesso numero lo segna, PEZZI lo distingue dal posto sul disegno della pelle
    if (a > .035 && a < tempia + .003) d[i * 4 + 3] = Math.max(d[i * 4 + 3], 255 * S(-.080, -.066, zy) * S(.030, .018, zy) * S(-.100, -.086, zz) * S(-.022, -.034, zz))
  }
  const A = new THREE.BufferAttribute(d, 4, true); A.name = 'segni'; return A
}

/** I pezzi di programma. Il vertice passa i segni e, per l'ombra, sposta l'orecchio di un centimetro verso il sole: se no la sua faccia davanti fa ombra a quella dietro e la luce non lo attraversa mai. */
export const VERTICE = { testa: 'attribute vec4 segni; varying vec4 vS;', corpo: 'vS = segni;', ombra: `#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  if (segni.y > .02) { vec3 s_ = vec3(directionalShadowMatrix[0][0].z, directionalShadowMatrix[0][1].z, directionalShadowMatrix[0][2].z); worldPosition.xyz -= normalize(s_ + 1e-7) * segni.y * .012; }
#endif
#include <shadowmap_vertex>` }
/** Come la pelle risponde a ogni luce diretta (il corpo di RE_Direct): la luce entra e il rosso gira oltre il bordo dell'ombra, poi due riflessi. Vuole `vNg`, la normale della forma senza rilievo. */
export const RISPOSTA = `
      float g = dot(normalize(vNg), directLight.direction), n = dot(geometryNormal, directLight.direction);
      // la luce entra nella pelle: il rosso gira oltre il bordo dell'ombra, il blu no
      vec3 w = vec3(.17, .075, .05), a = vec3(mix(n, g, .75), mix(n, g, .35), mix(n, g, .15)), d = clamp((a + w) / ((1. + w) * (1. + w)), 0., 1.);
      reflectedLight.directDiffuse += d * directLight.color * BRDF_Lambert(material.diffuseColor);
      float N = saturate(n); if (N > 0.) { PhysicalMaterial q = material; q.roughness = min(1., material.roughness * 1.2); vec3 s1 = BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, q); q.roughness = material.roughness * .68; s1 = mix(s1, BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, q), .28); reflectedLight.directSpecular += N * directLight.color * s1 * .75; }`
/** Chi usa questi pezzi deve avere: vU (disegno della pelle), vE (x buio, y barba, z orlo delle palpebre, w dentro la bocca), vNg, rad (0..1 dove la pelle è cute sotto i capelli) e gSole (conSole in luce-pelle.js). */
export const PEZZI = {
  testa: 'varying vec4 vS; uniform sampler2D uGrana; uniform vec4 uPelle, uPelle2; vec4 gr_ = vec4(.5, .5, 1., .5); float die_ = 0.;',
  /** dopo la foto e la barba: diffuseColor è la pelle */
  colore: `{ die_ = vS.w * step(.2, abs(vU.x - .5)); \n#ifdef USE_MAP /* le teste dei passanti non hanno la foto qui */\nif (die_ > .01) diffuseColor.rgb *= mix(vec3(1.), textureLod(map, vU, 7.).rgb / max(texture2D(map, vU).rgb, vec3(.02)), die_);\n#endif\ngr_ = texture2D(uGrana, vU * 17.); float ch_ = texture2D(uGrana, vU * 2.3 + .17).a, ch2_ = texture2D(uGrana, vU * 6.1).a, viva = (1. - rad) * (1. - vE.w) * (1. - vE.z);
      float ro_ = clamp(vS.x * uPelle.x * (.55 + .9 * ch_) + vS.y * uPelle.y * .75, 0., 1.35) * viva; diffuseColor.rgb *= mix(vec3(1.), vec3(1.03, .70, .69), ro_ * .62);
      diffuseColor.rgb *= 1. + (ch2_ - .5) * vec3(.10, .24, .26) * uPelle.w * viva;
      float le_ = smoothstep(.655, .72, texture2D(uGrana, vU * 11.7 + .31).a) * smoothstep(.40, .62, ch_) * clamp(vS.x * 1.5 + .12, 0., 1.); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .56, .45), le_ * uPelle2.x * viva);
      diffuseColor.rgb *= mix(vec3(1.), vec3(.86, .74, .70), (1. - gr_.b) * .55 * uPelle.z * viva * (.4 + vS.x + vS.z * .6)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, .74, .70), (vS.w - die_) * .7); }`,
  ruvido: `{ float lu_ = vS.z * uPelle2.y * (.6 + .8 * gr_.a); roughnessFactor = mix(mix(.60, .37, lu_), .16, vS.w - die_); roughnessFactor = mix(roughnessFactor, .36, clamp(vE.z, 0., 1.)); }`,
  rilievo: `\n#ifdef USE_NORMALMAP_TANGENTSPACE\nnormal = normalize(mix(normal, normalize(vNg), die_) + tbn * vec3((gr_.rg - .5) * vec2(1., 1.) * .62 * uPelle.z * (.35 + .65 * clamp(vS.x + vS.z, 0., 1.)) * (1. - vE.z) * (1. - vE.w) * (1. - rad), 0.));\n#endif\n`,
  /** la luce del sole che attraversa l'orecchio: solo quando il sole gli sta dietro, e con la sua ombra (gSole) */
  passa: `
  #if NUM_DIR_LIGHTS > 0
  if (vS.y > .02) { float d_ = dot(normalize(vNg), directionalLights[0].direction); reflectedLight.directDiffuse += diffuseColor.rgb * RECIPROCAL_PI * gSole * vec3(1.15, .20, .075) * vS.y * smoothstep(.12, -.45, d_) * .32 * (1. - .8 * rad); }
  #endif
` }
/** chi: uno dei dodici per nome, oppure i suoi numeri { freddo, orecchie, pori, macchie, lentiggini, lucido }. */
export const numeri = (chi) => { const p = { ...COMUNE, ...(typeof chi === 'string' ? PELLI[chi] : chi) }; return { uGrana: { value: grana() }, uPelle: { value: new THREE.Vector4(p.freddo, p.orecchie, p.pori, p.macchie) }, uPelle2: { value: new THREE.Vector4(p.lentiggini, p.lucido, 0, 0) } } }
