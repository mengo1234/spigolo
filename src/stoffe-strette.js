// Il rilievo delle stoffe della gente in 100 MB invece di 256 (2048 punti; a 1024: 25 invece di 64), con gli stessi punti. Lo shader ne usa tre canali: le due pendenze e quanto è incassata la piega.
// La scheda li riscrive da sola in BC5: due canali per foglio, ognuno coi suoi otto gradini in ogni riquadro di 4×4 punti, così le pendenze non si sporcano fra loro (49-65 dB sulle nostre stoffe; a metà misura sarebbero 34-43).
//   fogli 0…n-1: le pendenze della stoffa k · fogli n…: l'incavo, due stoffe per foglio (pari in R, dispari in G). È sempre una pila sola: nessuna immagine in più per i programmi. Chi legge guarda quanti fogli ci sono (src/persone-corpo.js).
// Un foglio per volta nei momenti buoni della guardia, e mai aspettando la scheda: i programmi si preparano in disparte e un foglio si posa quando il segno lasciato dietro è passato. I telefoni BC5 non ce l'hanno, e chi non passa il collaudo resta alla pila di prima.
import { ExternalTexture } from 'three'

/** Come si legge una stoffa, da qualunque programma: pendenze e incavo, con la pila intera o con quella stretta. Va dopo `uniform … rilievo`. */
export const LEGGE_STOFFA = `vec3 stoffa_(vec2 uv, int k, float piu) { vec3 n = texture(rilievo, vec3(uv, float(k)), piu).xyz; if (textureSize(rilievo, 0).z > 12) { vec2 i = texture(rilievo, vec3(uv, float(12 + k / 2)), piu).xy; n.z = k % 2 == 0 ? i.x : i.y; } return n; }`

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
const RILEGGE = '#version 300 es\nprecision highp float; precision highp sampler2DArray; uniform sampler2DArray src; uniform int da; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=vec4(texelFetch(src,ivec3(p,da),0).xy,texelFetch(src,ivec3(p,min(da+1,2)),0).xy); }'

class Pressa {
  constructor(r, p, lato, fogli, filo) {
    const gl = this.gl = r.getContext(), livelli = this.livelli = Math.log2(lato) + 1; Object.assign(this, { r, lato, fogli, tutti: fogli + Math.ceil(fogli / 2) }); this.misure = []; 
    for (let l = 0; l < livelli; l++) { const w = Math.max(1, lato >> l), b = Math.ceil(w / 4); this.misure.push({ w, b, n: b * b * 16 }) }
    const T = gl.TEXTURE_2D_ARRAY, X = gl.getExtension('EXT_texture_filter_anisotropic'), A = this.esce = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, A); gl.texStorage3D(T, livelli, BC5, lato, lato, this.tutti)
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (X && filo > 1) gl.texParameteri(T, X.TEXTURE_MAX_ANISOTROPY_EXT, filo)
    this.vere = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, livelli, gl.RGBA8, lato, lato); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t })
    this.tela = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tela); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, lato / 4, lato / 4); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    this.quadro = gl.createFramebuffer(); this.vao = gl.createVertexArray(); this.posti = []
    this.p = p; this.u = Object.fromEntries(['pari', 'dispari', 'lv', 'incavo'].map((k) => [k, gl.getUniformLocation(this.p, k)])); this.rende()
  }
  /** three.js si ricorda com'era la scheda: dopo di noi deve ripartire da capo. */
  rende() { const { r } = this, dove = r.getRenderTarget(); r.resetState(); r.setRenderTarget(dove) }
  pulisce() { const gl = this.gl; for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.STENCIL_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.RASTERIZER_DISCARD]) gl.disable(k); gl.colorMask(true, true, true, true); for (const k of [gl.PACK_ROW_LENGTH, gl.PACK_SKIP_PIXELS, gl.PACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH, gl.UNPACK_IMAGE_HEIGHT, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_SKIP_IMAGES]) gl.pixelStorei(k, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.PACK_ALIGNMENT, 4) }
  /** Dove aspettano i fogli già stretti, un livello per volta. La scheda azzera da capo ogni posto nuovo: tutti insieme erano 96 MB in un colpo. */
  posto(l) { const gl = this.gl, b = this.posti[l] = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, this.misure[l].n * this.tutti, gl.STREAM_COPY); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null) }
  /** La stoffa k, intera, con le sue miniature: ne restano due per volta. */
  sale(k, dati) { const gl = this.gl; this.pulisce(); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.vere[k & 1]); if (ArrayBuffer.isView(dati)) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.lato, this.lato, gl.RGBA, gl.UNSIGNED_BYTE, dati); else { gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, dati); dati.close() } gl.generateMipmap(gl.TEXTURE_2D); this.rende() }
  /** Riscrive in riquadri: le pendenze della stoffa k, o l'incavo della coppia che finisce con k. Ogni livello ha il suo posto, coi fogli in fila. */
  stringe(k, incavo) {
    const gl = this.gl, foglio = incavo ? this.fogli + (k >> 1) : k; this.pulisce(); gl.bindVertexArray(this.vao); gl.useProgram(this.p); gl.uniform1i(this.u.pari, 0); gl.uniform1i(this.u.dispari, 1); gl.uniform1i(this.u.incavo, incavo ? 1 : 0)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.vere[k & 1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.vere[incavo ? 0 : k & 1])
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tela, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0])
    for (const [l, m] of this.misure.entries()) { gl.viewport(0, 0, m.b, m.b); gl.uniform1i(this.u.lv, l); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.posti[l]); gl.readPixels(0, 0, m.b, m.b, gl.RGBA_INTEGER, gl.UNSIGNED_INT, foglio * m.n) }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindVertexArray(null); this.rende()
  }
  /** Un livello di tutti i fogli insieme. A un foglio per volta la scheda azzerava prima la pila intera, 96 MB: 200-280 ms in un colpo sui Mac (prove/prima-posa.mjs). */
  posa(l) { const gl = this.gl, m = this.misure[l]; this.pulisce(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.esce); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, this.posti[l]); gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, 0, m.w, m.w, this.tutti, BC5, m.n * this.tutti, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.deleteBuffer(this.posti[l]); this.posti[l] = null; this.rende() }
  chiude() { const gl = this.gl; for (const t of [...this.vere, this.tela]) gl.deleteTexture(t); gl.deleteFramebuffer(this.quadro); gl.deleteVertexArray(this.vao); for (const b of this.posti) if (b) gl.deleteBuffer(b); this.rende() }
}

export const STOFFE = { spente: false, scarto: null, strette: 0, passi: {} }
const dorme = (ms) => new Promise((si) => setTimeout(si, ms))
/** Un passo nel momento buono; quanto ha tenuto ferma la pagina resta scritto. */
const fa = (G, nome, f) => G.quando(() => { const t = performance.now(); f(); (STOFFE.passi[nome] ??= []).push(Math.round(performance.now() - t)) })
/** Quando la scheda ha finito quello che ha avuto fin qui, senza fermare la pagina. */
async function finita(gl) { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!s) return; gl.flush(); for (let i = 0; i < 400 && !gl.isContextLost() && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED; i++) await dorme(5); gl.deleteSync(s) }

const CAPACI = new WeakMap()
/** Il programma, se due stoffe piccole vanno e tornano com'erano; se no null. Una volta sola per scheda. */
async function capace(G) {
  const { r } = G, gl = r.getContext(), X = gl.getExtension('KHR_parallel_shader_compile'); if (!gl.getExtension('EXT_texture_compression_rgtc') || gl.isContextLost()) return null
  try {
    let P2 = null; await fa(G, 'programmi', () => { P2 = [STRINGE, RILEGGE].map((testo) => { const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, testo]]) { const s = gl.createShader(t); gl.shaderSource(s, q); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s) } gl.linkProgram(p); return p }) }); if (!P2) return null
    if (X) for (let i = 0; i < 4000 && !P2.every((p) => gl.getProgramParameter(p, X.COMPLETION_STATUS_KHR)); i++) await dorme(5)
    const [p, q] = P2; if (gl.isContextLost() || !gl.getProgramParameter(p, gl.LINK_STATUS) || !gl.getProgramParameter(q, gl.LINK_STATUS)) return null
    const L = 16, D = [0, 1].map((k) => { const d = new Uint8Array(L * L * 4); for (let i = 0; i < L * L; i++) d.set([40 + (i % L) * 11, k ? 128 : 220 - (i >> 4) * 12, k ? 255 - (i % L) * 6 : (i % 8 < 4 ? 30 : 240), 255], i * 4); return d }), N = L * L * 4, B = [0, 1].map(() => new Uint8Array(N)); let P = null, letti = null
    const rilegge = (k) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, L, L); P.pulisce(); gl.bindFramebuffer(gl.FRAMEBUFFER, P.quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindVertexArray(P.vao); gl.useProgram(q); gl.uniform1i(gl.getUniformLocation(q, 'da'), k * 2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, P.esce); gl.viewport(0, 0, L, L); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, letti); gl.readPixels(0, 0, L, L, gl.RGBA, gl.UNSIGNED_BYTE, k * N); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindVertexArray(null); gl.deleteTexture(t); P.rende() }
    await fa(G, 'collaudo', () => { P = new Pressa(r, p, L, 2, 1); for (const l of P.misure.keys()) P.posto(l); letti = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, letti); gl.bufferData(gl.PIXEL_PACK_BUFFER, N * 2, gl.STREAM_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); for (const k of [0, 1]) { P.sale(k, D[k]); P.stringe(k, false) } P.stringe(1, true); for (const l of P.misure.keys()) P.posa(l); rilegge(0); rilegge(1) }); if (!P) return null
    await finita(gl); let peggio = 999
    await fa(G, 'esito', () => { gl.bindBuffer(gl.COPY_READ_BUFFER, letti); for (const k of [0, 1]) gl.getBufferSubData(gl.COPY_READ_BUFFER, k * N, B[k]); gl.bindBuffer(gl.COPY_READ_BUFFER, null); gl.deleteBuffer(letti); P.chiude(); gl.deleteTexture(P.esce); gl.deleteProgram(q)
      peggio = 0; for (let i = 0; i < N; i++) peggio = Math.max(peggio, Math.abs(B[0][i] - D[i & 2 ? 1 : 0][(i & ~3) + (i & 1)])); for (let i = 0; i < L * L; i++) for (const k of [0, 1]) peggio = Math.max(peggio, Math.abs(B[1][i * 4 + k] - D[k][i * 4 + 2])) })
    STOFFE.scarto = peggio; if (peggio <= 8) return p; console.warn('[stoffe] questa scheda non le stringe bene: restano intere')
  } catch (e) { console.warn('[stoffe]', e); r.resetState() }
  return null
}

/** La pila stretta, o null se questa scheda non può. `leggi(k)` dà la stoffa k, punti o immagine già a misura; `G` è la guardia. */
export async function stoffeStrette(quante, lato, filo, G, leggi) {
  if (STOFFE.spente) return null; const gl = G.r.getContext(); if (!gl.getExtension('EXT_texture_compression_rgtc')) return null
  let prossima = leggi(0); prossima.catch(() => {}); if (!CAPACI.has(gl)) CAPACI.set(gl, capace(G)); const p = await CAPACI.get(gl); let P = null; if (p) await fa(G, 'posto', () => { P = new Pressa(G.r, p, lato, quante, filo) }); if (!P) { (await prossima).close?.(); return null }
  await finita(gl); for (const l of P.misure.keys()) { await fa(G, 'posto', () => P.posto(l)); if (l < 2) await finita(gl) } // finché la scheda azzera, chi le manda altro resta fermo ad aspettarla
  let fine = Promise.resolve()
  for (let k = 0; k < quante; k++) { // mentre la scheda lavora si apre già la stoffa dopo
    const dati = await prossima; prossima = k + 1 < quante ? leggi(k + 1) : null; prossima?.catch(() => {}); if (!(k & 1)) await fine
    await fa(G, 'sale', () => P.sale(k, dati)); await fa(G, 'stringe', () => P.stringe(k, false))
    if (k & 1 || k === quante - 1) { await fa(G, 'stringe', () => P.stringe(k, true)); fine = finita(gl) }
  }
  await fine; for (const l of P.misure.keys()) { await fa(G, 'posa', () => P.posa(l)); if (l < 2) await finita(gl) }
  await fa(G, 'chiude', () => P.chiude()); const t = new ExternalTexture(P.esce); t.dispose = () => { if (t.sourceTexture) gl.deleteTexture(t.sourceTexture); t.sourceTexture = null }; STOFFE.strette++; return t
}
