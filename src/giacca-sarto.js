// La giacca tagliata dal sarto: le forme della stoffa vera (simulata fuori dal gioco, strumenti/sarto-nedo) al posto delle pieghe scolpite.
// Per ogni vertice una tessera dice di quanto spostarlo prima delle ossa e dove guarda la stoffa; più forme si mescolano coi pesi di uForme.
// In partita non si simula niente: qualche lettura nel vertice. Senza i dati, o con uSarto a 0, la giacca resta quella di prima.
import * as THREE from 'three'
export const LARGA = 1024
/** forme: [{ d, n, cur }] per ogni vertice della tuta. Una tessera a quattro numeri per lo spostamento, una per la normale, a mezza precisione. */
export function tessuto(forme) {
  const NV = forme[0].d.length / 3, righe = Math.ceil(NV / LARGA), D = new Uint16Array(LARGA * righe * 2 * forme.length * 4), H = THREE.DataUtils.toHalfFloat
  forme.forEach(({ d, n, cur }, f) => { for (let i = 0; i < NV; i++) { let o = (f * righe * 2 * LARGA + i) * 4; for (let k = 0; k < 3; k++) { D[o + k] = H(d[i * 3 + k]); D[o + righe * LARGA * 4 + k] = H(n[i * 3 + k]) } D[o + 3] = H(cur[i] * 100) } })
  const t = new THREE.DataTexture(D, LARGA, righe * 2 * forme.length, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return { t, righe, quante: forme.length }
}
export const QUANTE = 12
export const nuoveForme = () => ({ uForme: { value: new Float32Array(QUANTE) }, uSarto: { value: 0 }, uTela: { value: null }, uRighe: { value: 0 }, uAccese: { value: 0 } })
const TESTA = `
uniform highp sampler2D uTela; uniform float uForme[${QUANTE}]; uniform float uSarto; uniform int uRighe,uAccese;
mat4 ossaDritte(vec3 r){ mat4 m=mat4(0.); vec3 p=(bindMatrix*vec4(r,1.)).xyz; for(int j=0;j<4;j++){ float w=skinWeight[j]; if(w<=0.) continue; mat4 B=getBoneMatrix(skinIndex[j]);
  for(int i=0;i<2;i++) if(abs(skinIndex[j]-uQuali[i].x)<.5){ vec3 k; float a=torce(p,i,k), c=cos(a), s=sin(a); vec3 q=uSnodi[i*3]; mat3 G=mat3(c)+(1.-c)*outerProduct(k,k)+s*mat3(0.,k.z,-k.y,-k.z,0.,k.x,k.y,-k.x,0.); B=B*mat4(vec4(G[0],0.),vec4(G[1],0.),vec4(G[2],0.),vec4(q-G*q,1.)); }
  m+=w*B; } return m; }
`
/** vivo: quello che si muove dal vivo (neve, vento, fondo che pende) e si somma alla forma. */
const forma = (normale) => `
if(uSarto>.0 && disegno.w>.5 && disegno.w<1.5){
  vec3 d_=vec3(0.), n_=vec3(0.); float c_=0.; ivec2 t_=ivec2(gl_VertexID%${LARGA},gl_VertexID/${LARGA});
  for(int f=0;f<uAccese;f++){ float w=uForme[f]; if(w==0.) continue; vec4 a=texelFetch(uTela,t_+ivec2(0,f*uRighe*2),0); d_+=w*a.xyz; c_+=w*a.w; ${normale ? 'n_+=w*texelFetch(uTela,t_+ivec2(0,(f*2+1)*uRighe),0).xyz;' : ''} }
  vec3 r_=position+d_+vivo_; mat4 o_=ossaDritte(position); vec3 s_=(bindMatrixInverse*o_*bindMatrix*vec4(r_,1.)).xyz; transformed=mix(transformed,s_,uSarto);
  ${normale ? 'vRil=mix(vRil,-c_*.01,uSarto); vNormal=normalize(mix(vNormal,normalize(normalMatrix*(mat3(bindMatrixInverse)*mat3(o_)*mat3(bindMatrix)*n_)),uSarto));' : ''}
}
`
/** Nel materiale della tuta, dopo snoda() e le aggiunte di atleta.js (disegno, vivo_). */
export function cuciSarto(q, F, normale = true) {
  Object.assign(q.uniforms, F); q.vertexShader = q.vertexShader.replace('void main() {', TESTA + 'void main() {').replace('#include <project_vertex>', forma(normale) + '#include <project_vertex>')
}
export function ombraSarto(q, F) { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 disegno;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 vivo_=vec3(0.);'); cuciSarto(q, F, false) }
