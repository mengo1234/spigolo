// Il sangue addosso: dove il colpo entra (e dove esce) la stoffa si inzuppa a poco a poco, cola e si schizza attorno.
// Il punto è quello vero: il raggio passa per la maglia com'è in quel momento, e la macchia resta attaccata al vertice trovato.
import * as THREE from 'three'
export { ferisci } from './male.js' // il male di chi gioca (stato, zoppicare, fiato): qui sotto c'è solo la macchia sulla stoffa

export const QUANTE_FERITE = 4
/** I numeri di una persona: posto sul corpo a riposo e raggio; crescita, seme, colatura in metri, tipo (0 entrata, 1 uscita, 2 schizzo). */
export const nuoveFerite = () => ({ posti: Array.from({ length: QUANTE_FERITE }, () => new THREE.Vector4(0, 0, 0, 0)), tempi: Array.from({ length: QUANTE_FERITE }, () => new THREE.Vector4(0, 0, 0, 0)) })
export const FERITE_GLSL = `
uniform vec4 uFer[${QUANTE_FERITE}], uFerT[${QUANTE_FERITE}];
float fH(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float fN(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(fH(i),fH(i+vec3(1,0,0)),f.x),mix(fH(i+vec3(0,1,0)),fH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fH(i+vec3(0,0,1)),fH(i+vec3(1,0,1)),f.x),mix(fH(i+vec3(0,1,1)),fH(i+vec3(1,1,1)),f.x),f.y),f.z); }
// x: quanto è bagnato, y: quanto è denso, z: il foro
vec3 ferite(vec3 P){
  vec3 o=vec3(0.);
  for(int i=0;i<${QUANTE_FERITE};i++) if(uFer[i].w>0.){
    vec3 q=P-uFer[i].xyz; float R0=uFer[i].w, R=R0*mix(.3,1.,uFerT[i].x), s=uFerT[i].y, cola=uFerT[i].z, tipo=uFerT[i].w;
    if(dot(q,q)>(R0*2.7+cola)*(R0*2.7+cola)) continue;
    float n=fN(P*31.+s)*.5+fN(P*74.+s)*.32+fN(P*190.)*.18, d=length(q);
    float b=tipo>1.5?0.:1.-smoothstep(R*.8,R*1.02,d+(n-.5)*R*1.25), c=tipo>1.5?0.:1.-smoothstep(R*.1,R*.75,d+(n-.5)*R*.7);
    // le colature: rivoli sottili che scendono dal bordo della macchia, ognuno lungo quanto vuole
    float g=-q.y, onda=(fN(vec3(P.y*26.,s,1.))-.5)*.013, r=fN(vec3((q.x+onda)*64.,(q.z+onda)*64.,s)), l=cola*smoothstep(.5,.92,r)+R*.6;
    float rivo=step(0.,g)*(1.-smoothstep(R*.75,R*.95,length(q.xz)))*smoothstep(.56,.66,r-.07*smoothstep(0.,l,g))*(1.-smoothstep(l*.86,l,g)); if(cola>0.){ b=max(b,rivo); c=max(c,rivo*.55); }
    // gli schizzi attorno: gocce rade, più piccole lontano
    vec3 u=P*62.+s, k=floor(u); float caso=fH(k+3.7), lon=d/(R0*2.6), rg=.12+.3*fH(k+9.1); float sp=step(caso,(tipo>1.5?.5:.24)*(1.-lon))*(1.-smoothstep(rg*.7,rg,length(fract(u)-.5-.3*(vec3(fH(k+1.),fH(k+2.),fH(k+5.))-.5)))); b=max(b,sp); c=max(c,sp*.3);
    o.x=max(o.x,b); o.y=max(o.y,c); if(tipo<.5) o.z=max(o.z,1.-smoothstep(.006,.0095,d+(n-.5)*.007));
  } return o; }
vec3 insanguina(vec3 base, vec3 f){ float luce=dot(base,vec3(.3,.5,.2)); vec3 velo=mix(base*vec3(.62,.05,.045),vec3(.30,.008,.010),.6+.2*luce), fondo=vec3(.085,.0015,.0025); return mix(mix(base,mix(velo,fondo,f.y),f.x),vec3(.006,.001,.001),f.z); }
`
/** Aggancia le ferite a un materiale già pronto: `posto` è la posizione a riposo nel fragment shader. */
export function insanguinabile(s, F, posto) {
  s.uniforms.uFer = { value: F.posti }; s.uniforms.uFerT = { value: F.tempi }
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FERITE_GLSL).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 fer=ferite(${posto}); diffuseColor.rgb=insanguina(diffuseColor.rgb,fer);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.42,.17,fer.y),fer.x*.9);')
}

// le zone di folla.js (PARTE × 64 + tinta): qui conta solo che parte del corpo è
const DOVE = { 1: 'busto', 2: 'braccio', 3: 'gamba', 4: 'testa', 5: 'testa', 6: 'testa', 7: 'testa', 8: 'braccio', 9: 'gamba', 12: 'testa', 13: 'testa', 17: 'testa' }
const O = new THREE.Vector3(), D = new THREE.Vector3(), I = new THREE.Matrix4()
/** Dov'è adesso il vertice i, nello spazio della maglia. */
function vertice(m, i, o) {
  const g = m.geometry, p = g.attributes.position.array, M = g.morphAttributes.position, w = m.morphTargetInfluences; let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]
  if (M && w) for (let k = 0; k < w.length; k++) if (w[k] > 0.004 || w[k] < -0.004) { const a = M[k].array; x += a[i * 3] * w[k]; y += a[i * 3 + 1] * w[k]; z += a[i * 3 + 2] * w[k] } return o.set(x, y, z)
}
const altra = new THREE.Vector3()
/** Dov'è adesso la ferita: fra entrata e uscita, quella più in basso (è lei che tocca la neve). */
export function doveOra(f, o) { if (f.g) return f.m.viva || !f.riserva ? f.m.doveOra(f, o) : doveOra(f.riserva, o); f.m.updateWorldMatrix(true, false); vertice(f.m, f.i, o).applyMatrix4(f.m.matrixWorld); if (f.j >= 0 && vertice(f.m, f.j, altra).applyMatrix4(f.m.matrixWorld).y < o.y) o.copy(altra); return o }
const Q = new THREE.Vector3()
/** Il raggio contro la persona com'è posata in questo istante: { entra, esce, parte } coi posti sul corpo a riposo. */
export function tocca(m, o, dir) {
  m.updateWorldMatrix(true, false); I.copy(m.matrixWorld).invert(); O.copy(o).applyMatrix4(I); D.copy(dir).transformDirection(I)
  const g = m.geometry, Z = g.userData.zone, n = g.attributes.position.count; let a = -1, ta = 1e9, b = -1, tb = -1e9, c = -1, tc = 1e9
  for (let i = 0; i < n; i++) { if (!DOVE[Z[i] >> 6]) continue; vertice(m, i, Q).sub(O); const t = Q.dot(D), l = Math.sqrt(Math.max(0, Q.lengthSq() - t * t)); if (l < 0.055) { if (t < ta) { ta = t; a = i } if (t > tb) { tb = t; b = i } } if (l < tc) { tc = l; c = i } }
  if (a < 0) { a = c; b = -1 } if (a < 0) return null; const riposo = (i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, i)
  return { m, entra: { i: a, p: riposo(a) }, esce: b >= 0 && b !== a && tb - ta > 0.05 ? { i: b, p: riposo(b) } : null, parte: DOVE[Z[a] >> 6] }
}
