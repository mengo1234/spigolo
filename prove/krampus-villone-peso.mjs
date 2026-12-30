// Quanto pesa il villone da 10, 25, 40, 90 e 150 metri davanti alla facciata: disegni e triangoli, colore, forma (il giro senza colore di krampus-maglie.js) e ombra separati.
// E la sagoma che fa l'ombra da lontano: quanto combacia con la casa vera vista dal sole. node prove/krampus-villone-peso.mjs
import * as THREE from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { suLaGriglia, campiona, pezzi } from '../src/krampus-officina.js'
import { snelle, pronta } from '../src/krampus-snelle.js'
import { snellisci } from '../src/krampus-maglie.js'
import { VILLA } from '../src/krampus-villone.js'
import { sagoma, ombraLieve, siVede } from '../src/krampus-villone-ombra.js'
await pronta; const { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), N = campiona((x, z) => W.altezza(x, z)); let q = N.next(); while (!q.done) q = N.next()
let male = 0; const vero = (si, ...t) => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', ...t) }; pezzi(suLaGriglia(q.value))
const D = rifinisci(costruisci({ tipo: 'krampus', id: 'villone', h: q.value })).maglie, S = sagoma(), R = new THREE.Group()
// ── l'ombra da lontano, dal sole del pomeriggio e da altre due parti, un punto ogni cinque centimetri; sotto la neve non conta
{ const PX = 0.05, L = 640; for (const s of [[-0.56, 0.47, 0.68], [0.6, 0.35, -0.7], [0.9, 0.25, 0.3]]) { const A = new THREE.Vector3(...s).normalize(), U = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), A).normalize(), B = new THREE.Vector3().crossVectors(A, U), P = new THREE.Vector3()
  const fa = (p, I, Z) => { const T = [0, 0, 0]; for (let t = 0; t < I.length; t += 3) { for (let j = 0; j < 3; j++) { P.fromArray(p, I[t + j] * 3); T[j] = [P.dot(U) / PX + L / 2, (P.dot(B) - 2.5) / PX + L / 2, P.dot(A)] } const [a, b, c] = T, K = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(K) < 1e-6) continue
    for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); y <= Math.min(L - 1, Math.max(a[1], b[1], c[1])); y++) for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); x <= Math.min(L - 1, Math.max(a[0], b[0], c[0])); x++) { const v = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / K, w = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / K; if (v < 0 || w < 0 || v + w > 1) continue; const z = a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2]), i = y * L + x; if (z > Z[i]) Z[i] = z } } return Z }
  const V = new Float32Array(L * L).fill(-1e9), O = fa(S.attributes.position.array, S.index.array, new Float32Array(L * L).fill(-1e9)); for (const m of D) if (m.ombra) fa(m.p, m.i, V); let casa = 0, manca = 0, sporca = 0; for (let i = 0; i < V.length; i++) if (V[i] > -1e8) { casa++; if (O[i] < -1e8) manca++; else if (O[i] > V[i] + 0.03) sporca++ }
  vero(manca / casa < 0.14 && sporca / casa < 0.06, `sole da ${s.join(' ')}: alla sagoma manca il ${(manca / casa * 100).toFixed(1)}% della casa (quasi tutto mucchi di neve) e la copre per sbaglio nel ${(sporca / casa * 100).toFixed(1)}%`) } }
snelle(D, 'villone'); for (const m of D) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setIndex(new THREE.BufferAttribute(m.i, 1)); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial()); o.castShadow = m.ombra; o.userData = { tipo: m.tipo, gruppo: m.g, parti: m.parti, lontana: m.lontana }; R.add(o) }
const coppia = console.warn; console.warn = () => {}; const G = snellisci(R); let k; do k = G.next(); while (!k.done); console.warn = coppia; const M = k.value; ombraLieve(R, M)
const LIMITI = { 10: [156e3, 36.5e3], 25: [82e3, 36.5e3], 40: [36.5e3, 2500], 90: [11.5e3, 2500] }
for (const [d, [mc, mo]] of Object.entries(LIMITI)) { for (let i = 0; i < 3; i++) M.passo(0, VILLA.balcone + 0.1 + +d); const c = { colore: [0, 0], forma: [0, 0], ombra: [0, 0] }, piu = (n, t) => { if (t) { c[n][0]++; c[n][1] += t } }; for (const o of R.children) if (o.visible) { const t = () => o.geometry.drawRange.count / 3; piu(o.name === 'sagoma' ? 'forma' : 'colore', t()); if (o.castShadow) { o.onBeforeShadow(); piu('ombra', t()); o.onAfterShadow() } }
  vero(c.colore[1] < mc && c.ombra[1] <= mo && c.ombra[0] < 2, `${d} m:`, Object.entries(c).map(([n, [a, b]]) => `${n} ${a} disegni ${Math.round(b)} triangoli`).join(' · ')) }
vero(siVede(140, true) && siVede(149, false) && !siVede(155, true) && !siVede(160, false), 'oltre 150 m il villone è spento del tutto: 0 disegni, 0 triangoli (lo spegne krampus-villaggio.js)')
{ M.passo(0, 12); const muro = M.gruppi[0].L[0].m, finto = new THREE.Object3D(); muro.add(finto); M.passo(0, 12); const rotto = muro.castShadow && !R.children.some((o) => o.userData.ombra && o.visible); muro.remove(finto); M.passo(0, 12); vero(rotto && !muro.castShadow, "se un botto apre un muro l'ombra torna quella dei pezzi veri") }
console.log(male ? `${male} da rifare` : 'tutto bene'); process.exit(male ? 1 : 0)
