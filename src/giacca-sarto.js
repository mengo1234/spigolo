// La giacca tagliata dal sarto: le forme della stoffa vera (simulata fuori dal gioco, strumenti/sarto-nedo) al posto delle pieghe scolpite.
// Tre zone (due maniche e il busto), ognuna con una forma media e qualche modo di piegarsi. Dallo scheletro di adesso si ricava quanto di ogni modo;
// il vertice legge le forme da una tessera, si sposta PRIMA delle ossa e prende la normale della stoffa. In partita non si simula niente.
// Senza i dati, o con uSarto a 0, la giacca resta quella di prima.
import * as THREE from 'three'
export const LARGA = 1024, MODI = 8
export const nuoveForme = () => ({ uModi: { value: new Float32Array(MODI * 3) }, uSarto: { value: 0 }, uTela: { value: null }, uRighe: { value: 0 } })

// ---- i dati: testa json, poi per ogni strato (media e modi delle maniche, media e modi del busto) spostamento a 16 bit, normale e conca a 8
export function leggi(b) {
  const l = new DataView(b).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), N = T.vertici.length, strati = T.scale.length, i16 = new Int16Array(b, 4 + l, N * 3 * strati), i8 = new Int8Array(b, 4 + l + i16.byteLength, N * 4 * strati)
  const righe = Math.ceil(T.quanti / LARGA), D = new Uint16Array(LARGA * righe * 2 * strati * 4), H = THREE.DataUtils.toHalfFloat, chi = []; let v = 0; for (const [da, n] of T.tratti) for (let i = 0; i < n; i++) chi[v++] = da + i
  for (let s = 0; s < strati; s++) { const [sd, sn, sc] = T.scale[s]; for (let j = 0; j < N; j++) { const o = (s * righe * 2 * LARGA + chi[j]) * 4, q = o + righe * LARGA * 4, a = (s * N + j) * 3, c = (s * N + j) * 4; for (let k = 0; k < 3; k++) { D[o + k] = H(i16[a + k] * sd); D[q + k] = H(i8[c + k] * sn) } D[o + 3] = H(i8[c + 3] * sc) } }
  const t = new THREE.DataTexture(D, LARGA, righe * 2 * strati, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return { t, righe, cervello: T.cervello }
}

// ---- dalla posa ai modi. rel(a, b, v): dove guarda v dell'osso b, visto dall'osso a, con lo scheletro cucito
const BRACCIO = [.69, -.66, .02], AVAMB = [.64, -.68, .37] // versi di omero e avambraccio sinistri nello scheletro cucito
export function caratteri(rel) {
  const sp = rel('Pelvis', 'Spine2', [0, 1, 0]), fr = rel('Pelvis', 'Spine2', [0, 0, 1]), m = (v, l) => [v[0] * l, v[1], v[2]], om = [1, -1].map((l) => rel('Spine2', l > 0 ? 'L_UpperArm' : 'R_UpperArm', m(BRACCIO, l))), av = [1, -1].map((l) => rel('Spine2', l > 0 ? 'L_Forearm' : 'R_Forearm', m(AVAMB, l))), co = ['L_Thigh', 'R_Thigh'].map((o) => rel('Pelvis', o, [0, -1, 0]))
  return [[...om[0], ...av[0], ...sp.map((x) => x * .4)], [...om[1], ...av[1], ...sp.map((x) => x * .4)], [...sp.map((x) => x * 1.6), ...fr, ...co[0], ...co[1], ...om[0].map((x) => x * .5), ...om[1].map((x) => x * .5)]]
}
export function pensa(cervello, F, modi) { // campane attorno alle pose imparate: lontano da tutte si torna alla forma media
  for (let z = 0; z < 3; z++) { const { centri, largo, pesi } = cervello[z], x = F[z]; for (let k = 0; k < MODI; k++) modi[z * MODI + k] = 0
    for (let c = 0; c < centri.length; c++) { let d = 0; const q = centri[c]; for (let i = 0; i < x.length; i++) d += (x[i] - q[i]) ** 2; const w = Math.exp(-d / (2 * largo * largo)); if (w > 1e-4) for (let k = 0; k < MODI; k++) modi[z * MODI + k] += w * pesi[c][k] } }
  return modi
}
const qa = new THREE.Quaternion(), va = new THREE.Vector3()
/** Le ossa dell'atleta (W[n].D: quanto gira ognuna da come è cucita; il gioco lo guarda girato di mezzo giro). */
const relAtleta = (W) => (a, b, v) => { qa.copy(W[a].D).conjugate().multiply(W[b].D); va.set(-v[0], v[1], -v[2]).applyQuaternion(qa); return [-va.x, va.y, -va.z] }
export function muoviSarto(F, W) { if (F.cervello && F.uSarto.value > 0) pensa(F.cervello, caratteri(relAtleta(W)), F.uModi.value) }
let DATI
/** Accende il sarto su un atleta. */
export async function accendiSarto(F, file = `${import.meta.env.BASE_URL}atleti/giacca-sarto.bin`) {
  DATI ??= fetch(file).then(async (r) => { if (!r.ok) throw new Error(file); const b = await r.arrayBuffer(); return leggi(new Uint8Array(b)[0] === 31 ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b) })
  const q = await DATI; F.uTela.value = q.t; F.uRighe.value = q.righe; Object.defineProperty(F, 'cervello', { value: q.cervello, enumerable: false, configurable: true }); F.uSarto.value = 1
}

// ---- il disegno
const TESTA = `
uniform highp sampler2D uTela; uniform float uModi[${MODI * 3}]; uniform float uSarto; uniform int uRighe;
mat4 ossaSarto(vec3 r){ mat4 m=mat4(0.); vec3 p=(bindMatrix*vec4(r,1.)).xyz; for(int j=0;j<4;j++){ float w=skinWeight[j]; if(w<=0.) continue; mat4 B=getBoneMatrix(skinIndex[j]);
  for(int i=0;i<2;i++) if(abs(skinIndex[j]-uQuali[i].x)<.5){ vec3 k; float a=torce(p,i,k), c=cos(a), s=sin(a); vec3 q=uSnodi[i*3]; mat3 G=mat3(c)+(1.-c)*outerProduct(k,k)+s*mat3(0.,k.z,-k.y,-k.z,0.,k.x,k.y,-k.x,0.); B=B*mat4(vec4(G[0],0.),vec4(G[1],0.),vec4(G[2],0.),vec4(q-G*q,1.)); }
  m+=w*B; } return m; }
void strato(int s,float w,inout vec4 d,inout vec3 n){ ivec2 t=ivec2(gl_VertexID%${LARGA},gl_VertexID/${LARGA}+s*2*uRighe); d+=w*texelFetch(uTela,t,0); n+=w*texelFetch(uTela,t+ivec2(0,uRighe),0).xyz; }
`
const forma = (normale) => `
if(uSarto>0. && disegno.w>.5 && disegno.w<1.5){
  vec4 d_=vec4(0.); vec3 n_=vec3(0.); int l_=position.x>0.?0:1; float m_=smoothstep(-.07,.09,dot(position-uSnodi[l_*3],normalize(uSnodi[l_*3+1]-uSnodi[l_*3])));
  if(m_>0.){ strato(0,m_,d_,n_); for(int k=0;k<${MODI};k++) strato(1+k,m_*uModi[l_*${MODI}+k],d_,n_); }
  if(m_<1.){ strato(${MODI + 1},1.-m_,d_,n_); for(int k=0;k<${MODI};k++) strato(${MODI + 2}+k,(1.-m_)*uModi[${MODI * 2}+k],d_,n_); }
  vec4 v_=texelFetch(uTela,ivec2(gl_VertexID%${LARGA},gl_VertexID/${LARGA}+${4 * (MODI + 1)}*uRighe),0); float q_=uSarto*v_.w; // v_: colori sulla tela liscia, e quanto vale il sarto (zero sotto le cinghie dello zaino)
  ${normale ? 'vD.xyz+=uSarto*v_.xyz;' : ''}
  mat4 o_=ossaSarto(position); transformed=mix(transformed,(bindMatrixInverse*o_*bindMatrix*vec4(position+d_.xyz+vivo_,1.)).xyz,q_);
  ${normale ? 'vRil=mix(vRil,-d_.w,q_); vNormal=normalize(mix(vNormal,normalize(normalMatrix*(mat3(bindMatrixInverse)*mat3(o_)*mat3(bindMatrix)*n_)),q_));' : ''}
}
`
/** Nel materiale della tuta, dopo snoda() e le aggiunte di atleta.js (disegno, vivo_: neve, vento e fondo che pende). */
export function cuciSarto(q, F, normale = true) {
  Object.assign(q.uniforms, F); q.vertexShader = q.vertexShader.replace('void main() {', TESTA + 'void main() {').replace('#include <project_vertex>', forma(normale) + '#include <project_vertex>')
}
export function ombraSarto(q, F) { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 disegno;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 vivo_=vec3(0.);'); cuciSarto(q, F, false) }
