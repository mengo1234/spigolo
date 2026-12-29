// Chi sta a bordo, la regola sui bambini, i passeggeri e il taglio delle portiere su ogni modello. node prove/occupanti-auto.mjs
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { aBordo, FANNO, passeggero, Ricordi, rubabile, SEGGIOLINO, serratura } from '../src/occupanti-auto.js'
import { cose, forme } from '../src/abitacolo.js'
import { CARATTERI, misure, scena, specchio } from '../src/furto-auto.js'
import { taglia, varchi } from '../src/portiere-auto.js'
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
const buf = (n) => { const b = readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }, MM = JSON.parse(readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/macchine.json')), D = forme(JSON.parse(readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/abitacoli.json')), buf('abitacoli.bin'))
const conti = {}, fanno = {}; let bimbi = 0, sfuggiti = 0, uguali = true, bimboFuori = 0
for (let n = 0; n < 20000; n++) {
  const s = 0.35 + 0.65 * ((n * 0.61803) % 1), k = n % 8, chi = [n % 4, n % 5 < 2 ? 4 + n % 2 : -1], c = cose(s * 977 + k, D[k], { ferma: false, accanto: chi[1] > 0 }), o = { seme: 5000 + n, chi, cose: c, s, dietro: n % 3 > 0 }, B = aBordo(o)
  if (c & SEGGIOLINO) { bimbi++; if (rubabile(B)) sfuggiti++ } else if (!rubabile(B)) bimboFuori++
  if (JSON.stringify(B) !== JSON.stringify(aBordo(o))) uguali = false; conti[B.guida.come] = (conti[B.guida.come] ?? 0) + 1; for (const p of B.altri) { fanno[p.fa] = (fanno[p.fa] ?? 0) + 1; if (/bambin/.test(p.tipo)) sfuggiti++ }
}
ok(bimbi > 1000 && !sfuggiti, 'con un bambino a bordo il comando non compare mai', `${bimbi} auto con seggiolino su 20000`); ok(!bimboFuori, 'le altre si possono rubare'); ok(uguali, 'stessa auto, stessa gente')
ok([...CARATTERI, 'riparte'].every((c) => conti[c] > 600), 'chi guida ha tutti i caratteri', JSON.stringify(conti)); ok(FANNO.every((f) => fanno[f] > 500), 'i passeggeri fanno cose diverse', JSON.stringify(fanno))
ok(rubabile(aBordo({ seme: 1, cose: SEGGIOLINO })), 'parcheggiata con il seggiolino vuoto: è solo un’auto vuota'); { const q = {}; for (let i = 0; i < 2000; i++) { const v = serratura(i); q[v] = (q[v] ?? 0) + 1 } ok(Object.keys(q).length === 3, 'porte chiuse, aperte e accostate', JSON.stringify(q)) }
for (const hz of [30, 60, 120]) for (const fa of FANNO) { // scende una volta sola, mai mentre l'auto va, e chi resta scende appena ti fermi
  const P = { fa, ritardo: 0.5 }, S = []; let mossa = false; for (let i = 0; i < 40 * hz; i++) { const t = i / hz, ferma = t > 20 ? t - 20 : 0, r = passeggero(P, t, { afferra: 2, siede: 6, parte: t > 9 ? 9 : null, ferma }); if (r.fase !== S.at(-1)?.[0]) S.push([r.fase, t]); if (r.fase === 'scende' && t > 9 && t < 20) mossa = true }
  const via = S.map((x) => x[0]).join('>'); if (via !== 'siede>scende>fuori' || mossa || (fa === 'resta') !== S[1][1] > 20) ok(false, `${fa} a ${hz}`, JSON.stringify(S))
}
ok(true, 'ogni passeggero scende una volta sola, a macchina ferma (30, 60, 120 Hz)'); { const r = new Ricordi(100); r.segna(7, 10); ok(r.ladro(7, 50) && !r.ladro(7, 200) && !r.ladro(8, 50), 'il proprietario si ricorda, poi passa'); ok(aBordo({ seme: 7, chi: [0, -1], ladro: true }).guida.come === 'riparte', 'chi ti riconosce se ne va') }
// volante a sinistra, come in Italia: su ogni modello, e chi ruba finisce sempre su quel sedile, anche entrando dall'altra parte
{ let bene = true; for (const m of MM) { const M = misure(m, D.find((d) => d.nome === m.nome)); if (!(m.volante[0] > 0.2)) bene = false; for (const lato of [1, -1]) { const S = scena(99, M, { vuota: true, lato }), b = specchio(S.io, lato); if (Math.abs(b.p[0] - m.volante[0]) > 0.03 || Math.abs(b.mani[0].p[0] + b.mani[1].p[0] - 2 * m.volante[0]) > 0.05) { bene = false; console.log(m.nome, lato, b.p, b.mani.map((x) => x.p)) } } } ok(bene, 'si guida a sinistra su tutti i modelli, da qualunque porta si salga') }
// il taglio: niente triangoli persi (l'area resta la stessa), le porte ci sono, le ruote no
const b = buf('macchine.bin'); let o = 0
const area = (g, k = 1) => { const P = g.attributes.position, I = g.index.array; let s = 0; const v = [0, 1, 2].map(() => new THREE.Vector3()); for (let t = 0; t < I.length; t += 3) { v.forEach((q, j) => q.fromBufferAttribute(P, I[t + j]).multiplyScalar(k)); s += v[1].sub(v[0]).cross(v[2].sub(v[0])).length() / 2 } return s }
for (const m of MM) {
  let g0; m.livelli.forEach(({ v, i, vetri }, l) => { const p = new Int16Array(b, o, v * 4); o += v * 8; const n = new Int16Array(b, o, v * 4); o += v * 8 + v * 4; const I = new Uint16Array(b, o, i); o += i * 2 + (i % 2) * 2; if (l) return; const P = new Float32Array(v * 3), c = new Float32Array(v * 4); for (let k = 0; k < v; k++) { for (let j = 0; j < 3; j++) P[k * 3 + j] = p[k * 4 + j] / 1e4; c[k * 4] = n[k * 4 + 3] } g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.BufferAttribute(P, 3)); g0.setAttribute('fatto', new THREE.BufferAttribute(c, 4)); g0.setIndex(new THREE.BufferAttribute(I, 1)); g0.addGroup(0, i - vetri, 0); g0.addGroup(i - vetri, vetri, 1) })
  const d = D.find((q) => q.nome === m.nome), M = misure(m, d), F = taglia(g0, d, M), N = taglia(d.g, d, M, true), a0 = area(g0), a1 = Object.values(F).reduce((s, g) => s + area(g), 0), d0 = area(d.g, 1e-4), d1 = Object.values(N).reduce((s, g) => s + area(g, 1e-4), 0), porte = varchi(M, d).map((v) => v.nome)
  const ruote = porte.reduce((s, n) => { const f = F[n].attributes.fatto; let q = 0; for (let i = 0; i < f.count; i++) if (f.getX(i) === 2) q++; return s + q }, 0)
  ok(Math.abs(a1 / a0 - 1) < 1e-3 && Math.abs(d1 / d0 - 1) < 1e-3 && porte.every((n) => area(F[n]) > 0.5) && !ruote && N.volante && Math.abs(area(F.s) / area(F.d) - 1) < 0.12, `${m.nome}: porte tagliate senza buchi`, porte.map((n) => `${n} ${area(F[n]).toFixed(2)} m²`).join(', '))
}
console.log(male ? `${male} cose non vanno` : 'tutto bene'); process.exitCode = male ? 1 : 0
