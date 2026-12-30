// La lente di un casco già crepato: i pezzi che si staccano hanno il nome dell'oggetto sano, sennò il gioco cerca una forma chiamata «crepa». node prove/lente-crepata.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { lenti, rotti } from '../src/rotti.js'
const m = new THREE.MeshPhysicalMaterial({ transparent: true }); m.customProgramCacheKey = () => 'lente' // così rotti.js riconosce una lente
const o = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), m), chiesti = [], cose = { vasca: (t) => { chiesti.push(t); return { maglie: [{ o, banda: 0 }] } } }
let n = 0; for (const forte of [false, true]) for (const t of ['casco3', 'crepa/casco3']) for (const nome of lenti(cose, t, forte)) { chiesti.length = 0; rotti(cose, nome); assert.equal(chiesti[0], 'casco3', nome + ' cerca ' + chiesti[0]); n++ }
assert.equal(n, 6); console.log('lente crepata: i pezzi cercano sempre il casco')
