// Chi guida e chi siede: per ogni auto e ogni persona della rosa quanto mancano palmo e dita dalla corona, se qualcosa la attraversa, se corpo e testa stanno dentro portiera e tetto. Poi motoslitta e gatto.
//   node prove/gente-ferma.mjs [foto.png auto|slitta|gatto persona]
import './senza-rete.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { modelli } from './mondo-auto.mjs'
import { carica, cuci, datiOssa as D, INDICE as I } from '../src/persone-corpo.js'
import { vesti as veste } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { misure } from '../src/furto-auto.js'
import { vesti } from '../src/guida-auto.js'
import { seduto, suMezzo, ROSA, inGrembo } from '../src/gente-ferma.js'
import { MESTIERI } from '../src/abiti-lavoro.js'
import { misuraCintura } from '../src/cinture.js'
import { POSTI } from '../src/guida-posa.js'
import { VOLANTE } from '../src/cabina-gatto.js'
import { PRESA, comodo, guanti } from '../src/mani-comandi.js'
import { TUBO, MANOPOLA } from '../src/presa-volante.js'

{ const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(readFileSync('public' + String(f).replace(/^.*?(?=\/(corpi|persone|gente|modelli))/, ''))); try { await carica() } finally { globalThis.fetch = rete } } // anche i capi da vicino: le mani vere hanno altre dita
const [foto, soloMezzo, soloChi] = process.argv.slice(2), v = new THREE.Vector3(), gente = ROSA.map(([tipo, seme], n) => { const s = MESTIERI[tipo] ? MESTIERI[tipo](seme) : veste(tipo, seme, { pedule: true }); return { n, nome: tipo + seme, s, P: Object.assign(new Posa(s.forma, s.scala), { guanti: guanti(s) }), g: null } })
const pelle = (q) => { const g = q.g ??= cuci([{ ...q.s, riga: 0 }], 0), a = g.attributes, n = a.position.count, V = new Float32Array(n * 3), O = q.osso ??= Int16Array.from({ length: n }, (_, i) => { let m = 0; for (let k = 1; k < 4; k++) if (a.pesi4.getComponent(i, k) > a.pesi4.getComponent(i, m)) m = k; return a.ossa4.getComponent(i, m) }); q.P.scrivi(0)
  for (let i = 0; i < n; i++) { const x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i); let X = 0, Y = 0, Z = 0, W = 0; for (let k = 0; k < 4; k++) { const p = a.pesi4.getComponent(i, k); if (!p) continue; const o = 12 * a.ossa4.getComponent(i, k); W += p; X += p * (D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3]); Y += p * (D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7]); Z += p * (D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11]) } V[i * 3] = X / W; V[i * 3 + 1] = Y / W; V[i * 3 + 2] = Z / W } return { V, O, I: g.index.array } }
const mano = { L: [], R: [] }; for (const l of ['L', 'R']) for (const [n, i] of Object.entries(I)) if (n.startsWith(l + '_Finger')) mano[l].push([i, +n[8]]); for (const l of ['L', 'R']) mano[l].push([I[l + '_Hand'], 5])
const manca = [], va = (si, che) => { if (!si) manca.push(che) }; let prove = 0
/** Per ogni mano: distanza minima di pollice, quattro dita e palmo dal tubo, in mm, e quanti punti ci stanno dentro. */
function dita({ V, O }, lato, dist) { const m = [99, 99, 99, 99, 99, 99], Q = new Map(mano[lato]); let dentro = 0, tutti = 0; for (let i = 0; i < O.length; i++) { const d = Q.get(O[i]); if (d === undefined) continue; tutti++; const e = dist(v.set(V[i * 3], V[i * 3 + 1], V[i * 3 + 2])) * 1000; if (e < m[d]) m[d] = e; if (e < -3) dentro++ } return { m, dentro: dentro / tutti } }
const anello = (W) => { const n = new THREE.Vector3(0, Math.sin(W.pende), -Math.cos(W.pende)), O = new THREE.Vector3(W.o ?? 0, W.y, W.z), r = new THREE.Vector3(); return (x) => { r.copy(x).sub(O); const a = r.dot(n); return Math.hypot(Math.hypot(r.x - n.x * a, r.y - n.y * a, r.z - n.z * a) - W.r, a) - TUBO } }
if (process.env.PRESA) Object.assign(PRESA, JSON.parse(process.env.PRESA))
const NOMI = Object.fromEntries(Object.entries(I).map(([n, i]) => [i, n])), righe = [], segna = (nome, T, dist) => { for (const l of ['L', 'R']) { const { m, dentro } = dita(T, l, dist[l] ?? dist); prove++; righe.push([nome, l, ...m.map((x) => x.toFixed(0)), (dentro * 100).toFixed(1) + '%'].join(' ')); va(m[5] < 9, `${nome} ${l}: palmo a ${m[5].toFixed(0)} mm`); va(m.slice(0, 5).filter((x) => x < 9).length >= 3, `${nome} ${l}: dita ${m.slice(0, 5).map((x) => x.toFixed(0))}`); va(dentro < 0.08, `${nome} ${l}: ${(dentro * 100).toFixed(0)}% dentro il tubo`) } }
const FOTO = []
for (const m of modelli) { if (!m.volante || process.env.SOLO && !process.env.SOLO.includes(m.nome) || foto && soloMezzo !== m.nome) continue; const M = misure(m, m.dentro)
  for (const q of gente) for (const gira of [0, 0.18, -0.18]) { if (foto && (q.n !== +soloChi || gira)) continue
    const b = seduto(M, 's', { gira, come: comodo(q.P, M, 's') }); vesti(q.P, b, null, { stretto: b.stretto, volante: M.volante, gira, mani: 84 }); const T = pelle(q), nome = `${m.nome} ${q.nome} ${gira}`; segna(nome, T, anello(M.volante))
    let fuori = -9, alto = 0, dove = ''; for (let i = 0; i < T.O.length; i++) { const e = T.V[i * 3] - M.X; if (e > fuori) { fuori = e; dove = Object.keys(I).find((n) => I[n] === T.O[i]) } alto = Math.max(alto, T.V[i * 3 + 1]) } righe.push(`${nome}: portiera ${(fuori * 100).toFixed(1)} cm (${dove}), tetto ${((alto - M.tetto) * 100).toFixed(1)} cm`); va(fuori < 0, `${nome}: ${dove} fuori dalla portiera di ${(fuori * 100).toFixed(1)} cm`); va(alto < M.tetto, `${nome}: testa nel tetto di ${((alto - M.tetto) * 100).toFixed(1)} cm`); if (foto) FOTO.push(T) }
  for (const q of gente) { if (foto && q.n !== (+soloChi + 1) % ROSA.length) continue; const b = seduto(M, 'd', { mani: q.n % 2, come: comodo(q.P, M, 'd') }); vesti(q.P, b); inGrembo(q.P, b, q.n % 2); const T = pelle(q); let fuori = -9, dove = ''; for (let i = 0; i < T.O.length; i++) { const e = -T.V[i * 3] - M.X; if (e > fuori) { fuori = e; dove = Object.keys(I).find((n) => I[n] === T.O[i]) } } prove++; va(fuori < 0, `${m.nome} ${q.nome} accanto: ${dove} fuori di ${(fuori * 100).toFixed(1)} cm`); if (foto) FOTO.push(T) }
}
for (const di of ['slitta', 'gatto']) for (const [tipo, seme] of [['soccorso', 11], ['soccorso', 25], ['gattista', 7], ['gattista', 16]]) for (const gira of [0, 0.4, -0.4]) { if (foto && (soloMezzo !== di || gira || seme !== +soloChi)) continue
  const s = MESTIERI[tipo](seme), q = { s, P: Object.assign(new Posa(s.forma, s.scala), { guanti: guanti(s) }) }, r = suMezzo(q.P, di, { gira }), T = pelle(q), Q = POSTI.slitta; let dist
  if (di === 'gatto') dist = anello(VOLANTE); else { const barra = (w) => { const g = (p) => { const x = p[0] * w, z = p[2] - Q.perno[2], c = Math.cos(gira), k = Math.sin(gira); return new THREE.Vector3(x * c + z * k, p[1], Q.perno[2] - x * k + z * c) }, L = new THREE.Line3(g(Q.dentro), g(Q.fuori)), o = new THREE.Vector3(); return (x) => L.closestPointToPoint(x, false, o).distanceTo(x) - MANOPOLA }; dist = { L: barra(1), R: barra(-1) } }
  segna(`${di} ${tipo}${seme} ${gira} manca ${r.map((x) => (x * 1000).toFixed(0))}`, T, dist); if (foto) FOTO.push(T) }
// la cintura: a ogni punto del nastro, quanto la giacca vera (posa da seduto, maglia da vicino) sta più in fuori lungo la normale; e se dalla spalla al montante la taglia
{ const m = modelli.find((x) => x.volante), M = misure(m, m.dentro), o = {}
  for (const q of gente) for (const [posto, lato] of [['s', 1], ['d', -1]]) { for (let n = 0; n < 4; n++) { /* qualche quadro per assestarsi, come nel gioco */ const b = seduto(M, posto, { mani: 1, come: comodo(q.P, M, posto) }); vesti(q.P, b, null, posto === 's' ? { stretto: b.stretto, volante: M.volante, gira: 0, mani: 84 } : undefined); if (posto === 'd') inGrembo(q.P, b, 1) }
    const F = misuraCintura(cuci([{ ...q.s, riga: 0 }], 0), 0, q.P, lato); prove++; va(F && F.length === 11 && F.every((f) => Number.isFinite(f.z)), `${q.nome} ${posto}: cintura`); if (!F) continue; const T = pelle(q), L = F.map((f) => { q.P.punto(o, f.osso, f.x, f.y, f.z); return new THREE.Vector3(o.x, o.y, o.z) }); let peggio = -9, k = 0
    L.forEach((a, i) => { const t = L[Math.min(10, i + 1)].clone().sub(L[Math.max(0, i - 1)]).normalize(), n = new THREE.Vector3(); q.P.punto(o, F[i].osso, F[i].x, F[i].y + (i > 1 ? 0 : 0.1), F[i].z + (i > 1 ? 0.1 : i * 0.06)); n.set(o.x, o.y, o.z).sub(a).normalize(); n.addScaledVector(t, -n.dot(t)).normalize(); const c = new THREE.Vector3().crossVectors(t, n); for (let j = 0; j < T.O.length; j++) { const che = NOMI[T.O[j]] ?? 'spalla'; if (/Hand|Finger|Forearm|Head|Neck|Thigh|Calf/.test(che) || i > 2 && /UpperArm|spalla/.test(che)) continue; /* braccia e cosce le passano davanti */ v.set(T.V[j * 3], T.V[j * 3 + 1], T.V[j * 3 + 2]).sub(a); const h = v.dot(n); if (h > peggio && h < 0.09 && Math.abs(v.dot(t)) < 0.012 && Math.abs(v.dot(c)) < 0.02) { peggio = h; k = i } } })
    righe.push(`${q.nome} ${posto} cintura: la giacca passa ${(peggio * 1000).toFixed(0)} mm sopra al punto ${k}`); va(peggio < 0.006, `${q.nome} ${posto} cintura sotto la giacca di ${(peggio * 1000).toFixed(0)} mm al punto ${k}`) } }
if (process.env.TUTTO || foto) console.log(righe.join('\n'))
if (foto) { const { quadro, png } = await import('./disegna-nodo.mjs'), L = FOTO.map((T, i) => ({ V: T.V, I: T.I, da: 0, quanti: T.I.length, c: [[0.7, 0.3, 0.15], [0.15, 0.35, 0.6]][i % 2] })), m = modelli.find((x) => x.nome === soloMezzo), w = 420, h = 420
  const W = m ? misure(m, m.dentro).volante : soloMezzo === 'gatto' ? { o: 0, ...VOLANTE } : null, seg = []; if (W) { const T = new THREE.TorusGeometry(W.r, TUBO, 8, 40); T.rotateX(-(Math.PI / 2 - (Math.PI / 2 - W.pende)) ); T.translate(W.o ?? 0, W.y, W.z); seg.push(T) } else for (const s of [1, -1]) { const a = new THREE.Vector3(...POSTI.slitta.dentro), b = new THREE.Vector3(...POSTI.slitta.fuori); a.x *= s; b.x *= s; const T = new THREE.CylinderGeometry(MANOPOLA, MANOPOLA, a.distanceTo(b), 10); T.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); T.translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); seg.push(T) }
  for (const T of seg) L.push({ V: T.attributes.position.array, I: T.index.array, da: 0, quanti: T.index.count, c: [0.12, 0.12, 0.14] })
  const C = W ? new THREE.Vector3(W.o ?? 0, W.y, W.z) : new THREE.Vector3(0, 1.1, -0.05), viste = [[[1.5, 0.5, -0.1], [0, 0, -0.25], 45], [[0.5, 0.45, 1.5], [0, 0, -0.2], 45], [[0.35, 0.55, -0.42], [0, 0, 0], 50], [[0, 0.35, 0.55], [0, 0, 0], 50]], F = new Uint8Array(w * 4 * h * 3)
  viste.forEach(([a, b, fov], k) => { const X = quadro(L, { da: C.clone().add(new THREE.Vector3(...a)), a: C.clone().add(new THREE.Vector3(...b)), w, h, fov }); for (let y = 0; y < h; y++) F.set(X.subarray(y * w * 3, (y + 1) * w * 3), (y * w * 4 + k * w) * 3) }); png(foto, F, w * 4, h); process.exit(0) }
console.log(`${prove} controlli, ${manca.length} da vedere`); if (manca.length) { console.log(manca.slice(0, 60).join('\n')); process.exit(1) } assert.ok(prove > 100)
