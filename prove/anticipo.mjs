// Le forme che salgono in anticipo (src/anticipo.js): chi è buttato mentre aspetta in fila non deve tornare nel conto di three.js, chi torna in scena deve risalire.
// node prove/anticipo.mjs   (un disegnatore finto che tiene il conto come WebGLGeometries di three.js)
import assert from 'node:assert/strict'
import * as T from 'three'
import { Anticipo } from '../src/anticipo.js'

const banco = () => {
  const su = new Set(), via = (e) => { e.target.removeEventListener('dispose', via); su.delete(e.target) }
  const r = { autoClear: true, sortObjects: true, getRenderTarget: () => null, setRenderTarget() {}, render(s) { for (const { geometry: g } of s.children) if (!su.has(g)) { su.add(g); g.addEventListener('dispose', via) } } }
  const scena = new T.Scene(), camera = new T.PerspectiveCamera(), A = new Anticipo(r)
  return { su, scena, A, passi: (n) => { for (let i = 0; i < n; i++) A.passo(scena, camera) } }
}
const pezzo = (scena, g) => { if (!g) { g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(150000), 3)) } const m = new T.Mesh(g); scena.add(m); return m } // 600 kB: due per fotogramma
const tanti = (scena, n = 40) => Array.from({ length: n }, () => pezzo(scena))

{ const { su, scena, passi } = banco(); tanti(scena); passi(200); assert.equal(su.size, 40, 'chi resta in scena sale tutto') }
{ const { su, scena, passi } = banco(), L = tanti(scena); passi(1); assert(su.size > 0 && su.size < 40); for (const m of L) { scena.remove(m); m.geometry.dispose() } passi(200); assert.equal(su.size, 0, 'buttate mentre aspettavano: nel conto non deve restarne nessuna') }
{ const { su, scena, passi } = banco(), L = tanti(scena); passi(1); for (const m of L) { scena.remove(m); m.geometry.dispose() } passi(60); for (const m of L.slice(10)) if (!su.has(m.geometry)) scena.add(m); const attese = scena.children.length; passi(200); assert(attese > 20); for (const m of scena.children) assert(su.has(m.geometry), 'tolta, liberata e rimessa: risale') }
{ const { su, scena, passi } = banco(), L = tanti(scena); passi(1); const g = L.map((m) => m.geometry).filter((g) => !su.has(g)); for (const m of L) scena.remove(m); passi(60); for (const q of g) pezzo(scena, q); passi(200); assert(g.length > 20 && g.every((q) => su.has(q)), 'forma riusata da un altro oggetto: risale') }
{ const { su, scena, passi } = banco(), L = tanti(scena), M = L.map((m) => pezzo(scena, m.geometry)); passi(1); for (const m of L) scena.remove(m); passi(200); assert(M.every((m) => su.has(m.geometry)), 'forma di due oggetti, uno tolto: sale per l’altro') }
{ const { su, scena, passi } = banco(), L = tanti(scena), vecchie = L.map((m) => m.geometry); passi(1); for (const m of L) { m.geometry.dispose(); m.geometry = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(300), 3)) } passi(200); assert(vecchie.every((g) => !su.has(g)) && L.every((m) => su.has(m.geometry)), 'forma cambiata sul posto: sale solo la nuova') }
console.log('OK. Le forme buttate non risalgono; quelle rimesse, riusate, condivise o cambiate salgono.')
