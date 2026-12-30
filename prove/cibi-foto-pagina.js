import * as THREE from 'three'
export { fotografa } from '../src/cibi.js'
export const disegna = () => { const r = new THREE.WebGLRenderer({ antialias: true }); r.shadowMap.enabled = true; return r }
