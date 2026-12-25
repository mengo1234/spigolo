// Le funi: un solo tubo tondo e continuo per impianto, che gira attorno alle pulegge. Una fune da 7 cm vista
// da lontano sarebbe più sottile di un punto e verrebbe tratteggiata: resta larga un punto e intanto si fa trasparente
// di quanto è più sottile davvero, così si perde nell'aria invece di sembrare un tubo.
import * as THREE from 'three'
import { MISURE } from './misure.js'

const vista = new THREE.Vector4(), alto = { value: 1600 }, via = { value: 1500 }

/** Copia del materiale della fune con lo spessore minimo sullo schermo (in punti). */
export function materialeFune(base, punti = 1.35) {
  const m = base.clone(); m.transparent = true
  m.onBeforeCompile = (s) => {
    s.uniforms.uAlto = alto; s.uniforms.uVia = via
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float raggio; uniform float uAlto, uVia; varying float vPiena;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 asse=position-normal*raggio; float lontano=-(modelViewMatrix*vec4(asse,1.)).z;
          float punto=2.*max(lontano,0.)/(projectionMatrix[1][1]*uAlto);
          vPiena=pow(clamp(raggio/max(punto*${(punti / 2).toFixed(3)},1e-5),0.,1.),.8)*(1.-smoothstep(uVia*.45,uVia,lontano));
          transformed=asse+normal*max(raggio, punto*${(punti / 2).toFixed(3)}); }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPiena;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=vPiena; if(diffuseColor.a<.015) discard;')
  }
  m.customProgramCacheKey = () => 'fune' + punti
  return m
}

/** Tubo lungo una spezzata: gli anelli guardano le due campate vicine, così i pezzi si saldano senza cuciture. */
export function tubi(linea, raggio, ogni = 48, lati = 6) {
  const su = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3()
  const anelli = linea.map((p, i) => {
    t.subVectors(linea[Math.min(linea.length - 1, i + 1)], linea[Math.max(0, i - 1)]).normalize()
    a.crossVectors(t, su).normalize(); b.crossVectors(a, t)
    const P = [], N = []
    for (let k = 0; k <= lati; k++) { const g = k / lati * Math.PI * 2; n.set(0, 0, 0).addScaledVector(a, Math.cos(g)).addScaledVector(b, Math.sin(g)); N.push(n.x, n.y, n.z); P.push(p.x + n.x * raggio, p.y + n.y * raggio, p.z + n.z * raggio) }
    return [P, N]
  })
  const lungo = [0]; for (let i = 1; i < linea.length; i++) lungo.push(lungo[i - 1] + linea[i].distanceTo(linea[i - 1]))
  const fuori = []
  for (let da = 0; da < linea.length - 1; da += ogni) {
    const fine = Math.min(linea.length - 1, da + ogni), pos = [], nor = [], uv = [], r = [], idx = []
    for (let i = da; i <= fine; i++) { pos.push(...anelli[i][0]); nor.push(...anelli[i][1]); for (let k = 0; k <= lati; k++) { uv.push(lungo[i] / 0.22, k / lati); r.push(raggio) } }
    for (let i = 0; i < fine - da; i++) for (let k = 0; k < lati; k++) { const q = i * (lati + 1) + k, w = q + lati + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('raggio', new THREE.Float32BufferAttribute(r, 1)); g.setIndex(idx); g.computeBoundingSphere()
    fuori.push(g)
  }
  return fuori
}

/** Le maglie della fune, pronte da aggiungere alla scena. */
export function fune(linea, materiale, raggio = 0.034, ogni = 160) {
  return tubi(linea, raggio, ogni).map((g) => {
    const o = new THREE.Mesh(g, materiale); o.matrixAutoUpdate = false
    o.onBeforeRender = (r) => { r.getCurrentViewport(vista); alto.value = vista.w; via.value = MISURE.funeVia }
    return o
  })
}
