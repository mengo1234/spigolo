// La pelle da vicino di donne adulte, anziani e anziane: le foto con gli anni, il rilievo e i ritocchi di colore. Chi sono e che lineamenti hanno sta in visi-donne.js. Lo legge solo visi-vicini.js.
/** Le foto con gli anni (strumenti/volti-nuovi/rughe.py) e il loro colore lineare medio sulla guancia. Greta e Toni tengono f001v e m002v. */
import { cuciPiano, colloGiu } from './persone-corpo.js'
export const FOTO_PRONTE = true, FOTO_ANNI = ['nonna', 'nonno'], MEDIE_ANNI = [[.549, .286, .194], [.529, .300, .216]]
/** Quanto conta il rilievo: con gli anni di più, ma solo per chi sta in visi-donne.js (riga 12, y). */
export const RILIEVO_ADULTI = 'mix(.9, 1.35, a0.w * suo(12).y) * (1. - .38 * step(.5, suo(12).y) * smoothstep(1.700, 1.716, vR.y - suo(7).x)) * (1. - .92 * step(99.5, suo(12).w) * smoothstep(1.578, 1.527, vR.y - suo(7).x))'
/** Dopo il rossetto. u: posto nella foto, q: metri dagli occhi, pe: la pelle sua. Riga 12: x trucco degli occhi, y uno di noi, z quanto è a chiazze, w dove cominciano. Solo colore: la luce la dà la scena. */
export const COLORE_ADULTI = /* glsl */`{ vec4 ad = suo(12); if (ad.y > .5) { vec2 w = vec2(abs(u.x * 1100. - 549.), u.y * 1100.), h = u * 1100. + mod(ad.w, 100.) * 37.; float ap = smoothstep(302., 296., w.y - 14. * pow((w.x - 76.) / 37., 2.));
  vec2 k1 = h / 23., k2 = h / 8.5, i1 = floor(k1), i2 = floor(k2), f1 = fract(k1), f2 = fract(k2); f1 *= f1 * (3. - 2. * f1); f2 *= f2 * (3. - 2. * f2);
  float n1 = mix(mix(cs(i1), cs(i1 + vec2(1., 0.)), f1.x), mix(cs(i1 + vec2(0., 1.)), cs(i1 + 1.), f1.x), f1.y), n2 = mix(mix(cs(i2), cs(i2 + vec2(1., 0.)), f2.x), mix(cs(i2 + vec2(0., 1.)), cs(i2 + 1.), f2.x), f2.y), n = n1 * .6 + n2 * .4;
  // la pelle viva non è di un colore solo: chiazze appena più rosse, e il freddo sulle guance che si rompe invece di fare un tondo
  diffuseColor.rgb *= 1. + (.5 - n) * vec3(.03, .12, .12) * (1. + ad.z); diffuseColor.rgb *= mix(vec3(1.), vec3(1.03, .80, .78), ad.z * smoothstep(.36, .66, n) * min(1., mc(w, vec2(106., 376.), vec2(44., 32.)) + .8 * mc(w, vec2(0., 372.), vec2(24., 20.))));
  if (ad.w > 99.5) { float co = smoothstep(1.578, 1.527, vR.y - giu); diffuseColor.rgb = mix(diffuseColor.rgb, pe * vec3(1.015, .985, .945) * (1. + (vn(gGiro * 190.) - .5) * vec3(.04, .09, .09)), co); uPelle *= 1. - co; gAO = mix(gAO, 1., smoothstep(1.550, 1.518, vR.y - giu)); } // scollata: in cinque centimetri la pelle della testa diventa quella del corpo (pelle-nuda.js: stessa tinta, stesse chiazze, niente ombre della foto)
  diffuseColor.rgb *= mix(vec3(1.), vec3(1.20, .95, 1.03), li * smoothstep(.10, .22, pe.g) * (1. - .6 * a0.w)); // le labbra di chi non si trucca: più rosa, non marroni
  // nella foto le palpebre sono truccate: chi non si trucca le ha di pelle
  diffuseColor.rgb = mix(diffuseColor.rgb, pe * vec3(.90, .80, .77), .78 * (1. - .8 * ad.x) * mc(w, vec2(82., 289.), vec2(46., 14.)) * ap);
  if (ad.x > .02) { float yl = 295. + 14. * pow((w.x - 74.) / 37., 2.); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .62, .60), ad.x * .7 * mc(w, vec2(80., 284.), vec2(38., 11.)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .020, .017), ad.x * .7 * smoothstep(3.4, .8, abs(w.y - yl)) * smoothstep(42., 58., w.x) * smoothstep(118., 108., w.x)); diffuseColor.rgb *= mix(vec3(1.), vec3(1.04, .84, .84), ad.x * .5 * mc(w, vec2(116., 366.), vec2(34., 18.))); }
} }`
/** I punti della pelle nella testa da vicino: stanno per primi. */
const PUNTI = 12532
const liscio = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
/** Chi ha la scollatura: il fondo del collo della testa vera si posa sulla pelle del busto, e l'orlo ci entra. Prima le spalle della testa facevano un anello largo, e davanti il busto la bucava a chiazze. */
function* scollo(spec) { // la pelle attorno al collo, a triangoli: normale e centro
  const g = yield* cuciPiano([{ ...spec, capi: spec.capi.filter((c) => c.n === 'busto'), riga: 0 }], 0), A = g.attributes.position.array, I = g.index.array, L = []
  for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; if (Math.max(A[a + 1], A[b + 1], A[c + 1]) < 1.45 || Math.min(Math.abs(A[a]), Math.abs(A[b]), Math.abs(A[c])) > .12) continue
    const ux = A[b] - A[a], uy = A[b + 1] - A[a + 1], uz = A[b + 2] - A[a + 2], vx = A[c] - A[a], vy = A[c + 1] - A[a + 1], vz = A[c + 2] - A[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); if (l > 1e-10) L.push(x / l, y / l, z / l, (A[a] + A[b] + A[c]) / 3, (A[a + 1] + A[b + 1] + A[c + 1]) / 3, (A[a + 2] + A[b + 2] + A[c + 2]) / 3) }
  g.dispose(); return new Float32Array(L)
}
function* posaCollo(spec, pos, nor, quanti) {
  const giu = colloGiu(spec.forma)
  const T = yield* scollo(spec), n = [0, 0, 0]; let mossi = 0; if (!T.length) return 0
  for (let i = 0; i < quanti; i++) { const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2]; if (y > 1.568 + giu || y < 1.4) continue
    // la pelle del busto lì attorno: media dei triangoli vicini, se no fra uno e l'altro restavano pieghe
    let m = .0016, W = 0, nx = 0, ny = 0, nz = 0, e0 = 0; for (let t = 0; t < T.length; t += 6) { const dx = x - T[t + 3], dy = y - T[t + 4], dz = z - T[t + 5], d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; if (d > .0008) continue; const p = Math.exp(-d / .00012); W += p; nx += p * T[t]; ny += p * T[t + 1]; nz += p * T[t + 2]; e0 += p * (dx * T[t] + dy * T[t + 1] + dz * T[t + 2]) } if (!W) continue
    const l = Math.hypot(nx, ny, nz) || 1; n[0] = nx / l; n[1] = ny / l; n[2] = nz / l; const d = e0 / W, w = liscio(1.568, 1.540, y - giu) * (1 - liscio(.016, .030, Math.sqrt(m))), alto = .0007 + .0006 * liscio(1.520, 1.535, y - giu) - .0040 * liscio(1.514, 1.504, y - giu), s = (alto - d) * w; pos[o] = x + n[0] * s; pos[o + 1] = y + n[1] * s; pos[o + 2] = z + n[2] * s
    const k = liscio(.0, .0193, 1.526 + giu - pos[o + 1]) * .075; pos[o] /= 1 - k; pos[o + 2] = (pos[o + 2] + .015 * k) / (1 - k) // il vertice in visi-vicini.js stringe l'orlo per chi ha il maglione: qui è già a posto
    if (nor) { const e = i * 4; for (let j = 0; j < 3; j++) nor[e + j] = nor[e + j] * (1 - w) + n[j] * 127 * w } if (++mossi % 120 === 0) yield }
  return mossi
}
/** Il lavoro del sarto della testa, con in coda il collo di chi è scollato. A pezzetti come quello. */
export function* conCollo(spec, sarta) { const v = yield* sarta; if (spec.forma.tratti?.ricetta?.di === 'donne' && spec.capi.some((c) => c.n === 'busto')) yield* posaCollo(spec, v.pos, v.nor, PUNTI); return v }
/** Le caselle di questa persona (riga 12). */
export function pelleAdulti(D, o, spec) {
  if (spec.forma.tratti?.ricetta?.di !== 'donne') return; const seme = Math.abs(Math.round(spec.forma.naso * 1e4)) % 97, trucco = spec.forma.vecchio || !spec.donna ? 0 : (spec.num.find((t) => t[0] === 60)?.[2] ?? 0) // 60: trucco, da persone-guardaroba.js
  D[o] = Math.max(0, trucco - .15) * .5; D[o + 1] = 1; D[o + 2] = spec.forma.vecchio ? .55 : .10 + .30 * (seme % 7) / 7; D[o + 3] = seme
  if (spec.capi.some((c) => c.n === 'busto')) D[o + 3] += 100 /* scollata */; else D[o - 20] -= .022 // dentro una maglia il collo da vicino scende fin sotto l'orlo: più in basso quello del corpo è un'altra pelle, e la giunta si vedeva
}
/** Le mosse a riposo stanno in visi-donne.js (riposo): qui niente in più. */
export function mosseAdulti() { }
