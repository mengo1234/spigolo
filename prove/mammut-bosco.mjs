// Il mammut del bosco sul terreno vero, senza grafica: node prove/mammut-bosco.mjs
import * as THREE from 'three'
import { mondoVero } from './mondo-vero.mjs'
import { strade } from './strade-sci.mjs'
import { vivo } from '../src/vivo.js'
import { suonoFinto } from './suono-finto.mjs'
let ko = 0; const ok = (c, t) => { if (!c) ko++; console.log(c ? '  ok ' : '  NO ', t) }, { hypot, sin, cos, atan2, max } = Math
const M = await mondoVero(), { MammutBosco, RADURA: D } = await import('../src/mammut-bosco.js'), { forme } = await import('../src/mammut.js'); await Promise.all([forme(0), forme(1)])
const A = { record: {}, soldi: 0, detti: [], avviso(t) { this.detti.push(t) }, moneta(n) { this.soldi += n }, salva() {}, suono: suonoFinto() }, R = { M, A, scena: new THREE.Scene(), neve: null }, B = new MammutBosco(R), d = { x: D.x + 200, z: D.z, v: 0, rotta: 0, immune: 0, spigolo: 0, cade: true, caduta: null, eventi: [], vx: 0, vz: 0 }, k = { d, puoToccare: true, interagisce: true }
const S = strade(M), i = S.arriva([D.x, D.z]), o = S.torna([D.x, D.z]); ok(i && o, `ci si arriva da ${i?.dove} (${i?.metri} m) e si torna in ${o?.dove} (${o?.metri} m)`)
B.passo(1 / 60, k); await 0; await 0; const m = B.m; ok(!!m, 'nasce'); let nan = 0, dentro = 0; const gira = (s, f) => { for (let n = 0; n < s * 60; n++) { f?.(n); B.passo(1 / 60, k); if (!Number.isFinite(m.x + m.z + m.rotta + m.o.position.y)) nan++; if (M.urto(m.x, m.z)) dentro++ } }
gira(120); ok(!nan && !dentro && hypot(m.x - D.x, m.z - D.z) < D.largo + 8, `due minuti da sola: resta nella radura (${hypot(m.x - D.x, m.z - D.z).toFixed(0)} m), tronchi attraversati ${dentro}`)
const vicino = (l) => { d.x = m.x + l; d.z = m.z; d.caduta = null; d.immune = 0 }; vicino(20); gira(1); ok(A.soldi === 50 && A.record.mammut === 1, `la prima volta: ${A.detti.join(' · ')}`); gira(5); A.soldi = 0; vicino(20); gira(1); ok(A.soldi === 0, 'il premio è uno')
const spara = () => vivo.manda('sparo', { x: d.x, y: m.quota(m.x, m.z) + 2, z: d.z, dx: m.x - d.x, dy: 0, dz: m.z - d.z, da: 'tu' })
gira(5); vicino(18); spara(); ok(B.stato === 'avvisa', 'uno sparo la fa arrabbiare, prima avvisa'); gira(8); ok(!!d.caduta || B.stato !== 'carica', `chi resta fermo ${d.caduta ? 'viene travolto' : 'se la cava, ha trovato un tronco'}`)
gira(6); vicino(18); spara(); let min = 99; gira(9, () => { const l = hypot(d.x - m.x, d.z - m.z); min = Math.min(min, l); if (B.stato === 'carica' && l < 10) { d.x += cos(m.rotta) * 7 / 60; d.z += sin(m.rotta) * 7 / 60 } }); ok(!d.caduta, `chi si scansa di lato si salva: passa a ${min.toFixed(1)} m`)
A.record.tunnel = { cuccioli: { salvi: 1 } }; vicino(30); gira(0.1); await 0; await 0; gira(20); ok(B.L.length === 2 && max(...B.L.map((c) => hypot(c.x - m.x, c.z - m.z))) < 9, 'salvati i cuccioli, stanno con la madre'); ok(!nan, 'numeri rotti: 0'); d.x = 1e4; B.passo(1 / 60, k); ok(!m.o.visible, 'da lontano sparisce'); B.butta()
console.log(ko ? `\n${ko} NO` : '\ntutto bene'); process.exit(ko ? 1 : 0)
