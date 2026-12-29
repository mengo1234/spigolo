// Le bandiere vere: stoffa cucita appesa alla fune, che il vento del posto (VENTO) muove. Con la calma pende e fa le pieghe lungo l'asta, con la brezza
// si apre a metà, in bufera si tende e sbatte. Le onde nascono all'asta e corrono verso la punta, dove la stoffa è libera. Tutte in un disegno solo.
import * as THREE from 'three'
import { VENTO } from './vento.js'

const PI = Math.PI, caso = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
// ───────── Le stampe: sei per riga, orlo doppio, cuciture fra i teli, la fettuccia bianca dal lato dell'asta
const COL = 6, RIG = 3, CW = 340, CH = 340
export const DISEGNI = ['tirolo', 'italia', 'europa', 'belgio', 'celeste', 'austria', 'svizzera', 'germania', 'olanda', 'francia', 'sudtirolo', 'bianca', 'bianco-verde', 'gialla', 'arancio', 'blu', 'rossa', 'verde']
const stelo = { // colori: v = teli in piedi, o = coricati
  tirolo: ['o', '#f4f2ec', '#c4161f'], sudtirolo: ['o', '#f4f2ec', '#c4161f'], italia: ['v', '#12814a', '#f3f3ee', '#c5202a'], europa: ['v', '#1c419b'], belgio: ['v', '#17181b', '#f0c21c', '#c9262e'], celeste: ['v', '#86b4dc', '#f3f3ee', '#86b4dc'],
  austria: ['v', '#c8202b', '#f3f3ee', '#c8202b'], svizzera: ['v', '#c9202a'], germania: ['v', '#17181b', '#c9262e', '#f0b91c'], olanda: ['o', '#a81f2c', '#f3f3ee', '#22458f'], francia: ['v', '#24408e', '#f3f3ee', '#d0212d'],
  bianca: ['v', '#f3f3ee'], 'bianco-verde': ['o', '#f3f3ee', '#1d7a4c'], gialla: ['v', '#e6b31e'], arancio: ['v', '#de6a1c'], blu: ['v', '#1d57a0'], rossa: ['v', '#c4161f'], verde: ['v', '#1d7a4c'],
}
/** L'aquila: ali aperte a penne, coda, zampe, corona e i due trifogli d'oro. Disegnata qui, non copiata. */
function aquila(x, a, b, r, rosso = '#b3121b', oro = '#e2ae2c') {
  x.save(); x.translate(a, b); x.scale(r, r); x.fillStyle = rosso; x.strokeStyle = '#7d0c13'; x.lineWidth = 0.02; x.lineJoin = 'round'
  for (const l of [-1, 1]) {
    for (let k = 6; k >= 0; k--) { const g = -1.12 + k * 0.33, L = 0.92 - 0.055 * Math.abs(k - 2.2) ** 1.5; x.save(); x.translate(l * 0.13, -0.20 + k * 0.045); x.scale(l, 1); x.rotate(g); x.beginPath(); x.moveTo(0, -0.07); x.quadraticCurveTo(L * 0.7, -0.12, L, 0.01); x.quadraticCurveTo(L * 0.7, 0.10, 0, 0.08); x.fill(); x.stroke(); x.restore() } // le penne, a ventaglio dalla spalla
    x.beginPath(); x.moveTo(l * 0.10, 0.34); x.lineTo(l * 0.36, 0.62); x.lineTo(l * 0.30, 0.70); x.lineTo(l * 0.05, 0.48); x.fill(); x.strokeStyle = oro; x.lineWidth = 0.045; for (const q of [-0.09, 0, 0.09]) { x.beginPath(); x.moveTo(l * 0.33, 0.66); x.lineTo(l * (0.40 + q), 0.80 - Math.abs(q) * 0.4); x.stroke() }
    x.lineWidth = 0.05; x.lineCap = 'round'; x.beginPath(); x.moveTo(l * 0.16, 0.0); x.quadraticCurveTo(l * 0.42, 0.02, l * 0.50, -0.40); x.stroke(); x.fillStyle = oro; for (const [q, w] of [[0.50, -0.46], [0.43, -0.42], [0.57, -0.42]]) { x.beginPath(); x.arc(l * q, w, 0.05, 0, 7); x.fill() } x.fillStyle = rosso; x.strokeStyle = '#7d0c13'; x.lineWidth = 0.02
  }
  for (let k = -2; k <= 2; k++) { x.save(); x.translate(k * 0.04, 0.42); x.rotate(-k * 0.24); x.beginPath(); x.ellipse(0, 0.27, 0.062, 0.30, 0, 0, 7); x.fill(); x.stroke(); x.restore() }
  x.beginPath(); x.ellipse(0, 0.08, 0.21, 0.46, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-0.10, -0.26); x.quadraticCurveTo(-0.13, -0.62, 0.02, -0.68); x.quadraticCurveTo(0.17, -0.66, 0.12, -0.52); x.quadraticCurveTo(0.06, -0.42, 0.11, -0.26); x.fill()
  x.fillStyle = oro; x.beginPath(); x.moveTo(-0.10, -0.62); x.lineTo(-0.28, -0.53); x.lineTo(-0.09, -0.52); x.fill(); x.beginPath(); x.moveTo(-0.09, -0.68); x.lineTo(-0.12, -0.84); x.lineTo(-0.03, -0.76); x.lineTo(0.02, -0.88); x.lineTo(0.07, -0.76); x.lineTo(0.16, -0.84); x.lineTo(0.13, -0.68); x.fill(); x.restore()
}
let foglio = null
function stampe() {
  if (foglio) return foglio
  const c = document.createElement('canvas'); c.width = COL * CW; c.height = RIG * CH; const x = c.getContext('2d')
  DISEGNI.forEach((nome, k) => {
    const [verso, ...T] = stelo[nome], W = CW, H = CH, n = T.length; x.save(); x.translate((k % COL) * W, Math.floor(k / COL) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip()
    T.forEach((t, i) => { x.fillStyle = t; if (verso === 'v') x.fillRect(Math.floor(W * i / n), 0, W / n + 1, H); else x.fillRect(0, Math.floor(H * i / n), W, H / n + 1) })
    if (nome === 'sudtirolo') { x.save(); x.translate(W / 2, H / 2); x.scale(0.68, 1); x.fillStyle = '#f7f5ef'; x.strokeStyle = '#c9a23a'; x.lineWidth = 4; x.beginPath(); x.moveTo(-82, -96); x.lineTo(82, -96); x.lineTo(82, 14); x.quadraticCurveTo(78, 78, 0, 110); x.quadraticCurveTo(-78, 78, -82, 14); x.closePath(); x.fill(); x.stroke(); aquila(x, 0, -6, 84); x.restore() }
    if (nome === 'europa') { x.fillStyle = '#f6cf2a'; for (let i = 0; i < 12; i++) { const a = i * PI / 6, u = W / 2 + 92 * Math.cos(a), v = H * 0.42 + 46 * Math.sin(a); x.beginPath(); for (let j = 0; j < 10; j++) { const b = -PI / 2 + j * PI / 5, r = j % 2 ? 5.4 : 14; x.lineTo(u + r * Math.cos(b), v + r * 0.5 * Math.sin(b)) } x.fill() } }
    if (nome === 'svizzera') { x.fillStyle = '#f6f5f0'; x.fillRect(W * 0.2, H * 0.36, W * 0.6, H * 0.075); x.fillRect(W * 0.4, H * 0.29, W * 0.2, H * 0.215) }
    // cuciture fra i teli, orlo ripiegato, punta logora e schiarita dal sole
    x.setLineDash([5, 4]); x.lineWidth = 1.5; x.strokeStyle = 'rgba(30,20,20,.30)'; for (let i = 1; i < n; i++) for (const d of [-4, 4]) { x.beginPath(); if (verso === 'v') { x.moveTo(W * i / n + d, 0); x.lineTo(W * i / n + d, H) } else { x.moveTo(0, H * i / n + d); x.lineTo(W, H * i / n + d) } x.stroke() }
    x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(0, 0, W, 9); x.fillRect(0, H - 9, W, 9); x.fillRect(W - 12, 0, 12, H); x.strokeRect(14, 11, W - 30, H - 22); x.setLineDash([])
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,245,230,0)'); g.addColorStop(1, 'rgba(255,245,230,.12)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ebe7dc'; x.fillRect(0, 0, 13, H); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(12, 0, 2, H); x.restore()
  })
  foglio = new THREE.CanvasTexture(c); foglio.colorSpace = THREE.SRGBColorSpace; foglio.anisotropy = 8; return foglio
}

// ───────── Il movimento. La matrice di ogni bandiera dice dov'è attaccata, quanto è larga e alta e, per quelle col braccio, da che parte guarda
const MOTO = `
attribute vec3 drappo; uniform float tempo; uniform vec2 aria; // drappo: stampa, caso, 1 = appesa anche in alto a un braccio
vec3 stoffa(vec2 q, vec3 O, vec3 X, float W, float H, vec3 soffio){ float u=q.x, v=q.y, s=drappo.y, t=tempo+s*31.;
  float w=clamp(.16+1.15*aria.x+.75*aria.y+(.07+.35*aria.x)*(sin(t*.61)+.55*sin(t*1.47+s*9.)),.04,1.6), teso=smoothstep(.08,.98,w);
  if(drappo.z>.5){ vec3 N=normalize(cross(X,vec3(0.,1.,0.))); float verso=dot(N,soffio), lib=smoothstep(0.,.30,u)*.8+.2*u, giu=v*v*(1.6-.6*v);
    float gonfio=H*giu*lib*(.03+.20*teso)*(.35+.65*verso)*(1.+.35*sin(t*1.7))+H*giu*.06*sin(t*.9+u), o=lib*(.25+v)*W*(.045+.085*teso);
    float l=gonfio+o*sin(v*7.5-t*(2.4+3.*w)+u*2.2)+o*.5*sin(v*13.+u*5.-t*(4.+4.5*w))+W*.02*cos(u*18.85)*exp(-v*4.); return O+X*(u*W*(1.-.07*v*(1.+teso))+.05*W*v*v*(.5+w)*sin(t*1.9-v*3.))+N*l-vec3(0.,v*H*(1.-.07*teso*v)-.07*H*teso*v*v*u*(.5+.5*sin(t*2.6+u*2.))+.012*W*sin(u*3.14159),0.); }
  float giro=.30*sin(t*.53)+.14*sin(t*1.31+2.)+.5*(1.-teso)*sin(s*40.); vec3 D=normalize(vec3(soffio.x*cos(giro)-soffio.z*sin(giro),0.,soffio.x*sin(giro)+soffio.z*cos(giro))), N=vec3(-D.z,0.,D.x);
  float pende=1.38*pow(1.-teso,.8)+.07, a1=pende*(1.-exp(-3.2*u)), corsa=u*W, x=corsa*cos(a1*.86), y=-corsa*sin(a1*.86)*(1.-.16*v*(1.-teso));
  float k=6.28318/(W*mix(.40,.66,teso)), f=k*corsa-t*(2.2+6.4*w)+v*mix(.5,1.3,teso)+s*6.28, amp=W*(.050+.028*teso)*pow(u,.75)*(1.-.18*sin(v*3.14159));
  float l=amp*sin(f)+amp*.36*sin(f*2.17+v*3.4+1.)+W*.010*u*u*(1.+2.*w)*sin(f*4.6-v*7.); x*=1.-.20*(amp*k)*(amp*k); // onda più alta, bandiera più corta: la stoffa non si allunga
  y+=W*.028*u*u*teso*sin(f*.83+1.7)-H*.05*u*(1.-v)*(1.-teso); return O+D*x+N*l+vec3(0.,y-v*H*(1.-.05*u*(1.-teso)),0.); }
`
let mat = null, ombra = null; const U = { tempo: { value: 0 }, aria: { value: new THREE.Vector2(0.3, 0) } }
const ATTACCO = 'vec3 oD=instanceMatrix[3].xyz, xD=instanceMatrix[0].xyz; float wD=length(xD), hD=length(instanceMatrix[1].xyz); xD/=wD; vec3 sD=vec3(.8,0.,-.6)*mat3(modelMatrix); sD=normalize(vec3(sD.x,0.,sD.z)); vec2 qD=vec2(position.x,-position.y); vec3 pD=stoffa(qD,oD,xD,wD,hD,sD);'
function materiali() {
  if (mat) return
  mat = new THREE.MeshStandardMaterial({ map: stampe(), roughness: 0.78, side: THREE.DoubleSide }); mat.customProgramCacheKey = () => 'drappi'
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + MOTO)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=(vec2(mod(drappo.x,${COL}.),floor(drappo.x/${COL}.))+vec2(position.x,-position.y)*.988+.006)/vec2(${COL}.,${RIG}.); vMapUv.y=1.-vMapUv.y;`)
      .replace('#include <beginnormal_vertex>', ATTACCO + ' vec3 aD=stoffa(qD+vec2(.012,0.),oD,xD,wD,hD,sD)-pD, bD=stoffa(qD+vec2(0.,.012),oD,xD,wD,hD,sD)-pD; vec3 objectNormal=normalize(cross(bD,aD));')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalMatrix*objectNormal;')
      .replace('#include <begin_vertex>', 'vec3 transformed=pD;').replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.); gl_Position=projectionMatrix*mvPosition;')
      .replace('#include <worldpos_vertex>', '#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nvec4 worldPosition=modelMatrix*vec4(transformed,1.);\n#endif')
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 w=vMapUv*vec2(${COL * 900}.,${RIG * 900}.); float da=1.-smoothstep(2.,7.,length(vViewPosition)); diffuseColor.rgb*=1.+da*(.05*sin(w.x)*sin(w.y)); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        { float die=max(0.,dot(-geometryNormal,directionalLights[0].direction)); reflectedLight.directDiffuse+=diffuseColor.rgb*diffuseColor.rgb*directionalLights[0].color*die*.13; } // il sole che passa attraverso la stoffa
      #endif`)
  }
  ombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); ombra.customProgramCacheKey = () => 'drappi-ombra'
  ombra.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + MOTO).replace('#include <begin_vertex>', ATTACCO + ' vec3 transformed=pD;').replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.); gl_Position=projectionMatrix*mvPosition;') }
}
/** `lista` = [{ p: [x, y, z] l'angolo in alto dal lato dell'asta, w, h: larga e alta, d: nome della stampa, giro: dove guarda il braccio, braccio: true se è appesa anche in alto }…]. */
export function drappi(lista) {
  materiali(); const n = lista.length, g = new THREE.PlaneGeometry(1, 1, 30, 14).translate(0.5, -0.5, 0), D = new Float32Array(n * 3), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), box = new THREE.Box3(), v = new THREE.Vector3(); let R = 0
  lista.forEach((q, i) => { D.set([Math.max(0, DISEGNI.indexOf(q.d ?? 'tirolo')), caso(q.p[0] * 3 + q.p[2] * 7 + i), q.braccio ? 1 : 0], i * 3); box.expandByPoint(v.set(...q.p)); R = Math.max(R, q.w + q.h) }); g.setAttribute('drappo', new THREE.InstancedBufferAttribute(D, 3))
  const o = new THREE.InstancedMesh(g, mat, n); lista.forEach((q, i) => o.setMatrixAt(i, M.compose(v.set(...q.p), Q.setFromAxisAngle(Y, q.giro ?? 0), new THREE.Vector3(q.w, q.h, 1))))
  o.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); o.boundingSphere.radius += R; o.castShadow = o.receiveShadow = true; o.customDepthMaterial = ombra; o.userData.senzaPiede = true
  o.onBeforeRender = () => { const t = performance.now() / 1000 % 3600, dt = Math.min(0.1, Math.max(0, t - U.tempo.value)); if (!dt && U.tempo.value) return; U.tempo.value = t; const a = U.aria.value, k = 1 - Math.exp(-dt * 1.6); a.x += (Math.min(1.1, VENTO.brezza ?? 0.3) - a.x) * k; a.y += (Math.min(1, VENTO.qui ?? 0) - a.y) * k } // si muove solo quando si vede
  return o
}
export const ariaDrappi = U
