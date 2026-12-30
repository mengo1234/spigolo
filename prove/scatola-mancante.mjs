// Una maglia cambiata butta via palla e scatola (src/mascherine.js): se la palla rifatta è uguale a prima, la quota del punto più alto non deve cercare una scatola che non c'è. Fermava il gioco a ogni fotogramma.
import * as THREE from 'three'
import { cimaDi } from '../src/fuori-dal-campo.js'
const g = new THREE.BoxGeometry(2, 4, 2), e = new THREE.Matrix4().makeTranslation(0, 10, 0).elements, va = (n, si) => { console.log(si ? 'ok  ' : 'NO  ', n); if (!si) process.exitCode = 1 }
g.computeBoundingSphere(); va('la prima volta', Math.abs(cimaDi(g, e) - 12) < 1e-6)
g.boundingSphere = g.boundingBox = null; g.computeBoundingSphere(); let q = null; try { q = cimaDi(g, e) } catch (x) { console.log(x.message) } va('scatola buttata, palla uguale', q !== null && Math.abs(q - 12) < 1e-6)
g.scale(1, 2, 1); g.boundingSphere = g.boundingBox = null; g.computeBoundingSphere(); va('forma cambiata', Math.abs(cimaDi(g, e) - 14) < 1e-6)
