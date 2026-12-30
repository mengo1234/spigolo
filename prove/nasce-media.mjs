// Chi non è ancora comparso si cuce prima, con la gente vera della pista (non persone finte): la corporatura deve stare già sulla scheda. Uso: node prove/nasce-media.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { banco, gelo } from './gente-scende.mjs'
const { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme } = banco, scena = new THREE.Scene()
const A = new AltriSciatori({ scena, altezza, percorsi, quanti: 14, affolla: true, gelo, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } })
const C = A.corpi; C.Q.quanti = 0; C.cuci = async () => {}; for (let k = 0; k < 600 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A)
for (const n of A.lista) n.vivo = false; C.Q.medie = true; C.conMedie(scena, [], .016); const G = C.medie, chiesti = []; G.cuoci = async (n) => { assert(n.stoffa, `la persona ${n.i} non ha corporatura`); assert.deepEqual(n.stoffa, A.F.corporatura(n.i, n.taglia)); chiesti.push(n); n.media = { cop: 0, mix: 0, riga: G.libere.pop(), n }; G.di.set(n, n.media) }
for (let k = 0; k < 400; k++) { C.conMedie(scena, A.lista, .016); await null; await null; await new Promise((ok) => setImmediate(ok)) }
console.log('persone', A.lista.length, '· cucite prima di comparire', chiesti.length, '· caselle libere', G.libere.length); assert(A.lista.length > 10); assert(chiesti.length === A.lista.length || G.libere.length === 30); console.log('tutto ok'); process.exit(0)
