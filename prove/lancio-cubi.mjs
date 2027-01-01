// node prove/lancio-cubi.mjs — la palla di neve vera (src/cubi.js) con sci e tavola: si pigia, si tira, parte in cima al gesto, cadendo resta in mano.
import { tu } from './giocatore-nodo.mjs'
import * as THREE from 'three'
import assert from 'node:assert/strict'
const { Cubi } = await import('../src/cubi.js'), { TIRO, tempi } = await import('../src/lancio-pista.js'), nulla = new Proxy({}, { get: () => () => {} })
const elemento = () => ({ style: {}, classList: { toggle() {}, add() {}, remove() {} }, append() {}, querySelector: () => null, innerHTML: '', getContext: () => new Proxy({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), measureText: () => ({ width: 9 }) }, { get: (o, k) => o[k] ?? (() => {}) }) })
document.createElement = elemento; document.head = document.body = elemento(); document.getElementById = () => null
const scena = new THREE.Scene(); scena.add(tu.gruppo); await tu.pronto
const C = new Cubi({ scena, altezza: () => 0, posti: [], polvere: nulla, gente: () => [], sorprese: null, urto: () => false, mondo: null })
const A = { corpo: () => tu, mano: (i) => tu.gruppo.localToWorld(tu.punti.manine[i].clone()), moneta() {}, voce: nulla }, { posaIdeale } = await import('../src/sciatore.js')
for (const attrezzo of ['sci', 'tavola']) {
  const d = { attrezzo, x: 0, y: 0, z: 0, v: 9, rotta: 0, eventi: [] }, S = { d, m: { leva: true, usa: false, t: 0 } }; C.dai('palla'); let t = 0
  const passo = () => { t += 1 / 60; S.m.t = t * 1000; C.passo(1 / 60, S, A, nulla); const p = { ...posaIdeale(0) }; d.posaCubi(p); if (attrezzo === 'sci') tu.applica(p); tu.gruppo.updateMatrixWorld(true); d.dopoPosa?.(tu); return p }
  while (!(C.palla.pronta && C.ho.t > 0.5)) { passo(); assert(t < 2, `${attrezzo}: la palla non è mai pronta`) } console.log(attrezzo, 'pronta dopo', t.toFixed(2), 's')
  const prima = C.palle.length, n = C.ho.n; S.m.usa = true; passo(); S.m.usa = false; let u = 1 / 60, via = 0, lontana = 0
  const P = new THREE.Vector3(), H = new THREE.Vector3(), M4 = new THREE.Matrix4(); while (u < 1.2) { passo(); u += 1 / 60; if (!via && C.palle.length > prima) via = u; if (!via && attrezzo === 'sci') { tu.dita.dove(1, 'pallaNeve', M4); P.setFromMatrixPosition(M4); lontana = Math.max(lontana, P.distanceTo(C.mani.palla.position)) } }
  console.log(attrezzo, 'partita dopo', via.toFixed(2), 's · palle', n, '->', C.ho?.n, ...(attrezzo === 'sci' ? ['· fuori dalle dita al massimo', (lontana * 1000).toFixed(1), 'mm'] : [])); assert(via > TIRO.parte / 1.4 && via < TIRO.parte / 0.87 + 0.05) /* il ritmo cambia ogni volta: src/lancio-vivo.js */; assert.equal(C.ho.n, n - 1); assert(lontana < 0.002, 'la palla resta indietro rispetto alla mano')
  while (!C.palla.pronta || C.ho.t < 0.5) passo(); const q = C.palle.length; S.m.usa = true; passo(); S.m.usa = false; for (let i = 0; i < 6; i++) passo(); d.caduta = { t: 0 }; for (let i = 0; i < 40; i++) passo(); assert.equal(C.palle.length <= q, true); assert.equal(C.ho.n, n - 1); console.log(attrezzo, 'chi cade mentre si carica la tiene')
  d.caduta = null; C.posa()
}
{ // bambini, scuola sci e maestri: il mirino non li prende mai, nemmeno da soli e a due passi
  const d = { x: 0, y: 0, z: 0, v: 0, rotta: 0 }, n = (piu) => ({ vivo: true, g: { visible: true }, x: 0, y: 0, z: -6, yaw: 0, v: 0, ...piu }), chi = (...L) => { C.gente = () => L; return C.bersaglio(d)?.o ?? null }, adulto = n({ z: -14 })
  assert.equal(chi(adulto), adulto, 'un adulto davanti si prende'); for (const piu of [{ bimbo: true }, { bambino: true }, { ruolo: 'allievo' }, { ruolo: 'maestro' }]) { assert.equal(chi(n(piu)), null, 'il mirino prende un protetto: ' + JSON.stringify(piu)); assert.equal(chi(n(piu), adulto), adulto) }
  C.gente = () => []; console.log('mirino: mai su bambini, scuola e maestri')
}
assert.equal(tempi(null), null); console.log('lancio: tutto bene'); process.exit(0)
