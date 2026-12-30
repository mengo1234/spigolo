// Il villaggio fuso in pochi disegni è lo stesso villaggio? Stessi triangoli, stessi posti, stesse tinte; e quanti disegni restano da vicino e da lontano.
// node prove/krampus-fuso.mjs [k/n]
import * as THREE from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { pezzi, suLaGriglia, campiona } from '../src/krampus-officina.js'
import { versoLocale } from '../src/krampus-posti.js'
import { snelle, pronta } from '../src/krampus-snelle.js'
import { snellisci, fuso, FORME } from '../src/krampus-maglie.js'
await pronta; const [kq, nq] = (process.argv[2] ?? '0/1').split('/').map(Number), { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), N = campiona((x, z) => W.altezza(x, z)); let q = N.next(); while (!q.done) q = N.next()
const h = q.value, mat = new THREE.MeshStandardMaterial(), P = [], male = [], dico = (ok, t) => { console.log(ok ? 'ok  ' : 'NO  ', t); if (!ok) male.push(t) }; mat.onBeforeCompile = () => {}
const fine = (g) => { let r; while (!(r = g.next()).done); return r.value }
for (const [i, p] of pezzi(suLaGriglia(h)).entries()) { if (i % nq !== kq) continue; const dati = snelle(rifinisci(costruisci({ tipo: 'krampus', id: p.id, h })).maglie, p.id), R = new THREE.Group(); R.name = p.id; R.position.set(p.x, p.y, p.z); R.rotation.y = p.giro
  for (const m of dati) { if (!m.parti || m.tipo !== 'muratura') continue; const g = new THREE.BufferGeometry(), n = m.p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(m.c, 4, true)); g.setAttribute('strato', new THREE.BufferAttribute(m.s, m.s.length / n)); g.setIndex(new THREE.BufferAttribute(m.i, 1)); const o = new THREE.Mesh(g, mat); o.castShadow = m.ombra; o.userData = { tipo: 'muratura', gruppo: m.g, parti: m.parti, lontana: m.lontana }; R.add(o) }
  P.push({ R, magre: fine(snellisci(R)), p }) }
const F = fine(fuso(P)), g = F.m.geometry, a = g.attributes, I = g.index.array.subarray(0, F.triangoli * 3), v = new THREE.Vector3(), w = new THREE.Vector3(), M = new THREE.Matrix4(); let t = 0, peggio = 0, storti = 0, tinte = 0
for (const { R, magre } of P) { R.updateMatrix(); for (const [k, [da, n]] of magre.fondi()) { const b = k.attributes, J = k.index.array; for (let i = 0; i < n; i++, t++) { const x = J[da + i], y = I[t]; v.fromBufferAttribute(b.position, x).applyMatrix4(R.matrix); w.fromBufferAttribute(a.position, y).add(F.m.position); peggio = Math.max(peggio, v.distanceTo(w)); v.fromBufferAttribute(b.normal, x).applyAxisAngle(THREE.Object3D.DEFAULT_UP, R.rotation.y).normalize(); w.fromBufferAttribute(a.normal, y).normalize(); if (v.distanceTo(w) > 0.03) storti++; for (let e = 0; e < 4; e++) if (b.color.array[x * 4 + e] !== a.color.array[y * 4 + e]) tinte++ } } }
dico(t === I.length, `stessi triangoli: ${t / 3}, da lontano ${F.magri}, punti ${a.position.count}`); dico(peggio < 0.001, `stesso posto: al più ${(peggio * 1000).toFixed(3)} mm`); dico(!storti && !tinte, `stesse facce e stesse tinte (${storti}, ${tinte})`)
const conta = (x, z) => { let c = 0, o = 0, to = 0; for (const { R, magre, p } of P) { magre.passo(...versoLocale(p, x, z)); R.traverse((m) => { if (!m.isMesh || !m.visible) return; if (m.name !== 'sola-ombra' && m.geometry.drawRange.count > 0) c++; if (m.castShadow) { o++; m.onBeforeShadow(); to += m.geometry.drawRange.count / 3; m.onAfterShadow() } }) } return `${c} disegni, ${o} d'ombra (${Math.round(to / 1000)} mila triangoli)` }
FORME.fusi = false; const prima = conta(210.5, 1313); FORME.fusi = true; const dopo = conta(210.5, 1313); console.log('piazza prima', prima, '· dopo', dopo)
for (const { magre } of P) magre.nascondi(); let resta = 0; for (const { R } of P) R.traverse((m) => { if (m.isMesh && m.visible) resta++ }); dico(resta === 0, `da lontano resta solo la copia fusa (${resta})`)
{ const { magre } = P[0]; dico(!magre.toccato(), 'nessuno ha toccato niente'); magre.pezzi[0].m.add(new THREE.Object3D()); dico(magre.toccato(), 'un buco si sente: la copia fusa si spegne'); magre.passo(1, 1); const s = magre.pezzi[0]; dico(!s.ombra || s.m.castShadow, 'col buco l’ombra torna a farla la casa vera'); s.m.clear() }
console.log(male.length ? male.length + ' da rifare' : 'tutto bene'); process.exit(male.length ? 1 : 0)
