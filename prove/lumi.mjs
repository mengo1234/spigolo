// I lumi della notte (src/lumi.js): di giorno spenti, di notte solo i più vicini, senza salti quando si danno il cambio. node prove/lumi.mjs
import * as THREE from 'three'
globalThis.document ??= { createElement: () => ({ getContext: () => null }) }
const { LUCE } = await import('../src/luce.js'), { accendi, passoLumi, quanti } = await import('../src/lumi.js')
let male = 0; const ok = (c, t) => { console.log(c ? 'ok  ' : 'NO  ', t); if (!c) male++ }
const scena = new THREE.Scene(), k = new THREE.PerspectiveCamera(), case_ = Array.from({ length: 30 }, (_, i) => { const g = new THREE.Group(); g.position.set(0, 0, -6 * i - 3); scena.add(g); accendi(g, [[0, 2, 0, 1.5], [1, 2, 0, 1.5, '#ffffff', { trema: 1 }]]); return g }); scena.updateMatrixWorld(true); k.updateMatrixWorld()
const L = LUCE.uLumi.value, C = LUCE.uLumiC.value, accese = () => { const n = L.findIndex((v) => !v.w); return n < 0 ? L.length : n }, passa = (s) => { for (let i = 0; i < s * 60; i++) passoLumi(1 / 60, k) }
LUCE.uGiorno.value.w = 0; passa(1); ok(accese() === 0, 'di giorno nessuno')
LUCE.uGiorno.value.w = 1; passa(1.5); ok(accese() === quanti(), `di notte ${accese()} su ${quanti()}`); ok(L.slice(0, accese()).every((v) => v.z > -24), 'sono i più vicini')
// si cammina lungo la fila: nessun punto cambia luce di colpo
const luce = (z) => { let t = 0; for (let i = 0; i < accese(); i++) { const d = (L[i].x ** 2 + (L[i].z - z) ** 2 + 4) / L[i].w ** 2; t += C[i].x / (1 + d * (1 + d)) } return t }
let peggio = 0; k.position.z = 0; k.updateMatrixWorld(); passa(1.5); let v = luce(-9); for (let i = 0; i < 240; i++) { k.position.z -= 0.1; k.updateMatrixWorld(); passoLumi(1 / 60, k); const q = luce(-9); peggio = Math.max(peggio, Math.abs(q - v)); v = q } ok(peggio < 0.06, `il cambio più brusco in un fotogramma: ${peggio.toFixed(3)}`)
k.position.z = 0; k.updateMatrixWorld(); passa(1.5); scena.remove(case_[0]); passa(1.5); ok(L.slice(0, accese()).every((q) => q.z !== -3), 'tolta la casa, spento il lume'); case_[1].visible = false; passa(1.5); ok(L.slice(0, accese()).every((q) => q.z !== -9), 'nascosta la casa, spento il lume')
const t = performance.now(); passa(10); const ms = (performance.now() - t) / 600; ok(ms < 0.1, `costo ${ms.toFixed(4)} ms a fotogramma`)
console.log(male ? 'QUALCOSA NON VA' : 'tutto ok'); process.exit(male ? 1 : 0)
