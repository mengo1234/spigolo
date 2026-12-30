// Il rilievo delle stoffe della gente in 100 MB invece di 256 (2048 punti; a 1024: 25 invece di 64), con gli stessi punti. Lo shader ne usa tre canali: le due pendenze e quanto è incassata la piega.
// La scheda li riscrive da sola in BC5: due canali per foglio, ognuno coi suoi otto gradini in ogni riquadro di 4×4 punti, così le pendenze non si sporcano fra loro (49-65 dB sulle nostre stoffe; a metà misura sarebbero 34-43).
//   fogli 0…n-1: le pendenze della stoffa k · fogli n…: l'incavo, due stoffe per foglio (pari in R, dispari in G). È sempre una pila sola: nessuna immagine in più per i programmi. Chi legge guarda quanti fogli ci sono (src/persone-corpo.js).
// Un foglio per volta nei momenti buoni della guardia. I telefoni BC5 non ce l'hanno, e chi non passa il collaudo resta alla pila di prima.
import { ExternalTexture } from 'three'

const BC5 = 0x8DBD, VERTICI = '#version 300 es\nvoid main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0.,1.); }'
const STRINGE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D pari, dispari; uniform int lv; uniform bool incavo; out uvec4 esce;
uvec2 canale(float c[16]){ float lo=1.,hi=0.; for(int i=0;i<16;i++){ lo=min(lo,c[i]); hi=max(hi,c[i]); }
  uint a=uint(hi*255.+.5), b=uint(lo*255.+.5); uvec2 o=uvec2(a|(b<<8),0u); if(a==b) return o;
  for(int i=0;i<16;i++){ int s=int(clamp((c[i]-lo)/(hi-lo),0.,1.)*7.+.5), p=16+3*i; uint q=s==7?0u:s==0?1u:uint(8-s); // primo capo il più alto: otto gradini
    if(p<32){ o.x|=q<<uint(p); if(p>29) o.y|=q>>uint(32-p); } else o.y|=q<<uint(p-32); }
  return o; }
void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*4, dim=textureSize(pari,lv)-1; float x[16], y[16];
  for(int i=0;i<16;i++){ ivec2 p=min(b+ivec2(i&3,i>>2),dim); vec3 q=texelFetch(pari,p,lv).xyz; if(incavo){ x[i]=q.z; y[i]=texelFetch(dispari,p,lv).z; } else { x[i]=q.x; y[i]=q.y; } }
  esce=uvec4(canale(x),canale(y)); }`
const RILEGGE = '#version 300 es\nprecision highp float; precision highp sampler2DArray; uniform sampler2DArray src; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=vec4(texelFetch(src,ivec3(p,0),0).xy,texelFetch(src,ivec3(p,1),0).xy); }'

class Pressa {
  constructor(r, lato, fogli, filo) {
    const gl = this.gl = r.getContext(), livelli = this.livelli = Math.log2(lato) + 1; Object.assign(this, { r, lato, fogli }); this.misure = []; let n = 0
    for (let l = 0; l < livelli; l++) { const w = Math.max(1, lato >> l), b = Math.ceil(w / 4); this.misure.push({ w, b, da: n, n: b * b * 16 }); n += b * b * 16 }
    const T = gl.TEXTURE_2D_ARRAY, X = gl.getExtension('EXT_texture_filter_anisotropic'), A = this.esce = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, A); gl.texStorage3D(T, livelli, BC5, lato, lato, fogli + Math.ceil(fogli / 2))
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (X && filo > 1) gl.texParameteri(T, X.TEXTURE_MAX_ANISOTROPY_EXT, filo)
    this.vere = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, livelli, gl.RGBA8, lato, lato); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t })
    this.tela = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tela); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, lato / 4, lato / 4); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    this.quadro = gl.createFramebuffer(); this.vao = gl.createVertexArray(); this.posto = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.posto); gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_COPY); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
    this.p = this.programma(STRINGE); this.u = Object.fromEntries(['pari', 'dispari', 'lv', 'incavo'].map((k) => [k, gl.getUniformLocation(this.p, k)])); this.rende()
  }
  programma(testo) { const gl = this.gl, p = gl.createProgram(); for (const [t, s_] of [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, testo]]) { const s = gl.createShader(t); gl.shaderSource(s, s_); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s) } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) ?? 'programma'); return p }
  /** three.js si ricorda com'era la scheda: dopo di noi deve ripartire da capo. */
  rende() { const { r } = this, dove = r.getRenderTarget(); r.resetState(); r.setRenderTarget(dove) }
  pulisce() { const gl = this.gl; for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.STENCIL_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.RASTERIZER_DISCARD]) gl.disable(k); gl.colorMask(true, true, true, true); for (const k of [gl.PACK_ROW_LENGTH, gl.PACK_SKIP_PIXELS, gl.PACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH, gl.UNPACK_IMAGE_HEIGHT, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_SKIP_IMAGES]) gl.pixelStorei(k, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.PACK_ALIGNMENT, 4) }
  /** La stoffa k, intera, con le sue miniature: ne restano due per volta. */
  sale(k, dati) { const gl = this.gl; this.pulisce(); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.vere[k & 1]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.lato, this.lato, gl.RGBA, gl.UNSIGNED_BYTE, dati); gl.generateMipmap(gl.TEXTURE_2D); this.rende() }
  /** Riscrive in riquadri: le pendenze della stoffa k, o l'incavo della coppia che finisce con k. */
  stringe(k, incavo) {
    const gl = this.gl; this.pulisce(); gl.bindVertexArray(this.vao); gl.useProgram(this.p); gl.uniform1i(this.u.pari, 0); gl.uniform1i(this.u.dispari, 1); gl.uniform1i(this.u.incavo, incavo ? 1 : 0)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.vere[k & 1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.vere[incavo ? 0 : k & 1])
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tela, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.posto)
    for (const [l, m] of this.misure.entries()) { gl.viewport(0, 0, m.b, m.b); gl.uniform1i(this.u.lv, l); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, m.b, m.b, gl.RGBA_INTEGER, gl.UNSIGNED_INT, m.da) }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindVertexArray(null); this.rende()
  }
  /** Quello che ha riscritto va al suo foglio: un quadro dopo, quando è pronto. */
  posa(foglio) { const gl = this.gl; this.pulisce(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.esce); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, this.posto); for (const [l, m] of this.misure.entries()) gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, foglio, m.w, m.w, 1, BC5, m.n, m.da); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); this.rende() }
  chiude() { const gl = this.gl; for (const t of [...this.vere, this.tela]) gl.deleteTexture(t); gl.deleteFramebuffer(this.quadro); gl.deleteVertexArray(this.vao); gl.deleteBuffer(this.posto); gl.deleteProgram(this.p); this.rende() }
}

const CAPACI = new WeakMap()
/** Due stoffe piccole vanno e tornano: la scheda deve rendere quello che ha avuto. Una volta sola per scheda. */
function capace(r) {
  const gl = r.getContext(); if (CAPACI.has(gl)) return CAPACI.get(gl); let ok = false
  if (gl.getExtension('EXT_texture_compression_rgtc') && !gl.isContextLost()) try {
    while (gl.getError()); const L = 16, P = new Pressa(r, L, 2, 1), D = [0, 1].map((k) => { const d = new Uint8Array(L * L * 4); for (let i = 0; i < L * L; i++) d.set([40 + (i % L) * 11, k ? 128 : 220 - (i >> 4) * 12, k ? 255 - (i % L) * 6 : (i % 8 < 4 ? 30 : 240), 255], i * 4); return d })
    for (const k of [0, 1]) { P.sale(k, D[k]); P.stringe(k, false); P.posa(k) }
    const rilegge = (T) => { const p = P.programma(RILEGGE), t = gl.createTexture(), B = new Uint8Array(L * L * 4); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, L, L); P.pulisce(); gl.bindFramebuffer(gl.FRAMEBUFFER, P.quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindVertexArray(P.vao); gl.useProgram(p); gl.bindTexture(gl.TEXTURE_2D_ARRAY, T); gl.viewport(0, 0, L, L); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, L, L, gl.RGBA, gl.UNSIGNED_BYTE, B); gl.bindVertexArray(null); gl.deleteProgram(p); gl.deleteTexture(t); P.rende(); return B }
    let B = rilegge(P.esce), peggio = 0; for (let i = 0; i < L * L * 4; i++) peggio = Math.max(peggio, Math.abs(B[i] - D[i & 2 ? 1 : 0][(i & ~3) + (i & 1)]))
    P.stringe(1, true); P.posa(0); B = rilegge(P.esce); for (let i = 0; i < L * L; i++) for (const k of [0, 1]) peggio = Math.max(peggio, Math.abs(B[i * 4 + k] - D[k][i * 4 + 2]))
    P.chiude(); gl.deleteTexture(P.esce); ok = !gl.getError() && peggio <= 8; STOFFE.scarto = peggio
  } catch (e) { console.warn('[stoffe]', e); r.resetState() }
  CAPACI.set(gl, ok); return ok
}
export const STOFFE = { spente: false, scarto: null, strette: 0 }

/** La pila stretta, o null se questa scheda non può. `leggi(k)` dà i punti della stoffa k; `G` è la guardia. */
export async function stoffeStrette(quante, lato, filo, G, leggi) {
  if (STOFFE.spente) return null; let P = null, si = false; await G.quando(() => { si = capace(G.r) }); if (!si) return null
  await G.quando(() => { P = new Pressa(G.r, lato, quante, filo) }); if (!P) return null
  for (let k = 0; k < quante; k++) {
    let dati = await leggi(k); await G.quando(() => { P.sale(k, dati) }); dati = null
    await G.quando(() => P.stringe(k, false)); await G.quando(() => P.posa(k))
    if (k & 1 || k === quante - 1) { await G.quando(() => P.stringe(k, true)); await G.quando(() => P.posa(quante + (k >> 1))) }
  }
  await G.quando(() => P.chiude()); const gl = P.gl, t = new ExternalTexture(P.esce); t.dispose = () => { if (t.sourceTexture) gl.deleteTexture(t.sourceTexture); t.sourceTexture = null }; STOFFE.strette++; return t
}
