// L'arredo del bivio costruito davvero, senza disegnarlo: node prove/bivio-arredo.mjs
// Geometrie sane, triangoli contati, niente sulla linea di chi scia, lumi che si accendono uno per campanaccio.
import * as THREE from 'three'
import { campo } from './bivio-guida.mjs'
import { BIVIO } from '../src/bivio-bosco.js'
import { creaBivio } from '../src/bivio-arredo.js'
import { portale, uscita } from '../src/percorsi-porte.js'
import { Progressi, TESORI } from '../src/progressi.js'
let ko = 0; const prova = (n, ok, d = '') => { if (!ok) ko++; console.log(`${ok ? 'ok ' : 'KO '} ${n} ${d}`) }
const { V, ap } = campo(); V.monete = []; V.ostacoli = []; const io = { record: {}, voti: {} }; new Progressi(io)
const G = new THREE.Group(), K = { V, G, altezza: (x, z) => ap.altezza(x, z), mondo: ap }; portale(K); uscita(K); const prima = G.children.length; V.vivo = creaBivio(K); G.updateMatrixWorld(true)
let tri = 0, disegni = 0, rotti = 0; const alti = []; G.traverse((o) => { if (!o.isMesh) return; disegni++; const g = o.geometry, p = g?.attributes.position; if (!p?.count) { rotti++; return } if (!p.array.every(Number.isFinite)) rotti++; tri += (g.index ? g.index.count : p.count) / 3 })
prova('geometrie sane', !rotti, `${disegni} pezzi, ${Math.round(tri / 1000)}k triangoli, ${G.children.length - prima} del bivio`); for (const o of G.children.slice(prima)) if (o.isMesh) console.log('  ', o.name || 'altro', Math.round((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3)); prova('non pesa', tri < 245000 && disegni < 50)
// quello che sta in piedi (fra 0,5 e 2,2 m da terra) non deve stare dove si scia: si guardano i vertici veri
{ const v = new THREE.Vector3(), male = new Map(); for (const o of G.children.slice(prima)) o.traverse((m) => { if (!m.isMesh || m.isInstancedMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const s0 = V.X.reduce((b, x, k) => { const d = (x - v.x) ** 2 + (V.Z[k] - v.z) ** 2; return d < b[0] ? [d, k * 2] : b }, [1e9, 0])[1], q = V.posto(s0), s = s0 + (v.x - q.x) * q.tx + (v.z - q.z) * q.tz, r = V.posto(s), l = (v.x - r.x) * r.tz - (v.z - r.z) * r.tx, h = v.y - ap.altezza(v.x, v.z); if (h > 0.9 && h < 2.2 && Math.hypot(s - BIVIO.larice, l) > 3.2) for (const R of V.attivi(s)) if (Math.abs(l - R.f(s)) < 2.6 + 0.6 * V.largo(R.id, s) && s < V.lunga - 12) male.set(`${R.id} s ${Math.round(s / 4) * 4}`, (male.get(`${R.id} s ${Math.round(s / 4) * 4}`) ?? 0) + 1) } }); prova('niente ad altezza d’uomo sulle linee', !male.size, [...male].join(' · ')) }
prova('gli ostacoli stanno fuori dalle linee', V.ostacoli.every(([x, z, r]) => { let ok = true; for (let s = 40; s < V.lunga - 10; s += 1) for (const R of V.attivi(s)) { const p = V.posto(s, R.f(s)); if (Math.hypot(p.x - x, p.z - z) < r + 2) ok = false } return ok }), V.ostacoli.length)
{ const lumi = G.children.filter((o) => o.type === 'Group' && !o.visible); prova('tre lumi spenti all’inizio', lumi.length === 3); const d = { x: 0, z: 0, v: 9 }, A = { s: 0 }; V.vivo.inizio(A); let t = 0; const accesi = []
  for (const c of BIVIO.campane) { const l = (c.ramo ? V.ramo[c.ramo].f(c.s) : 0) + c.l; V.vivo.passo(0.02, d, A, { s: c.s - 1, l, a: 0 }); V.vivo.passo(0.02, d, A, { s: c.s + 0.2, l, a: 0 }); V.vivo.anima(t += 0.1, 0.1, d, A); accesi.push(lumi.filter((o) => o.visible).length) }
  prova('un lume per campanaccio', accesi.join() === '1,2,3', accesi.join()); V.vivo.inizio(A); V.vivo.anima(t += 0.1, 0.1, d, A); prova('alla discesa dopo si riparte spenti', lumi.every((o) => !o.visible)) }
{ const r = G.children.find((o) => o.isInstancedMesh); prova('la moneta rara si vede finché non è presa', r.visible); TESORI.prendi(BIVIO.rara.id); V.vivo.anima(9, 0.1, { x: 0, z: 0, v: 0 }, null); prova('e poi sparisce', !r.visible) }
console.log(ko ? `${ko} KO` : 'tutto ok'); process.exit(ko ? 1 : 0)
