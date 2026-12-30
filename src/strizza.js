// Le trame a colori pesano un quarto, con gli stessi punti: la scheda le riscrive da sola nel formato dei telefoni (ASTC, riquadri di 4×4 punti), un pezzetto per fotogramma.
// I dati non tornano mai nella memoria del gioco. three.js continua a tenere la sua immagine: al momento di usarla la scheda riceve quella stretta (`stretta`, scritta sull'immagine vecchia).
// Solo colori: nelle mappe dei rilievi ogni canale va per conto suo, e in un riquadro solo si rovinerebbero. All'avvio si collauda su un'immagine di prova: se quello che torna non è quello che era, non si usa.
//   const S = new Strizza(r) · S.ok · S.metti(t) in fila · S.passo() un pezzetto · S.svuota() finisce la fila (solo per le prove)
import { LinearFilter, LinearMipmapLinearFilter, NearestFilter, RepeatWrapping, ClampToEdgeWrapping, MirroredRepeatWrapping, SRGBColorSpace } from 'three'

const PEZZO = 512, FILTRI = { [LinearFilter]: 0x2601, [LinearMipmapLinearFilter]: 0x2703, [NearestFilter]: 0x2600 }, BORDI = { [RepeatWrapping]: 0x2901, [ClampToEdgeWrapping]: 0x812F, [MirroredRepeatWrapping]: 0x8370 }
const VERTICI = '#version 300 es\nvoid main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0.,1.); }'
/** Un riquadro: la retta che passa meglio per i sedici colori, i due capi a 8 bit e per ogni punto quanto sta fra l'uno e l'altro (8 gradini se è opaco, 4 se ha trasparenza). */
const FRAMMENTI = (pila) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
uniform ${pila ? 'sampler2DArray' : 'sampler2D'} src; uniform ivec4 dove; uniform bool srgb; out uvec4 esce;
void scrivi(inout uvec4 v,int pos,uint q,int n){ int k=pos>>5, s=pos&31; v[k]|=q<<uint(s); if(s+n>32) v[k+1]|=q>>uint(32-s); }
uint capovolto(uint q,int n){ uint r=0u; for(int i=0;i<n;i++) r|=((q>>uint(i))&1u)<<uint(n-1-i); return r; }
void main(){
  ivec2 b=(ivec2(gl_FragCoord.xy)+dove.xy)*4; vec4 c[16]; vec4 m=vec4(0.); float a0=1.; ivec2 dim=textureSize(src,dove.z).xy-1;
  for(int i=0;i<16;i++){ ivec2 p=min(b+ivec2(i&3,i>>2),dim); vec4 q=texelFetch(src,${pila ? 'ivec3(p,dove.w)' : 'p'},dove.z);
    if(srgb) q.rgb=mix(q.rgb*12.92,1.055*pow(max(q.rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,q.rgb)); c[i]=q; m+=q; a0=min(a0,q.a); }
  m/=16.; bool opaco=a0>.998; if(opaco) m.a=1.;
  vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.),r3=vec4(0.); for(int i=0;i<16;i++){ vec4 d=c[i]-m; r0+=d*d.x; r1+=d*d.y; r2+=d*d.z; r3+=d*d.w; }
  vec4 v=vec4(r0.x,r1.y,r2.z,r3.w); v=v.x>=max(v.y,max(v.z,v.w))?r0:v.y>=max(v.z,v.w)?r1:v.z>=v.w?r2:r3;
  for(int k=0;k<5;k++){ v=vec4(dot(r0,v),dot(r1,v),dot(r2,v),dot(r3,v)); float l=max(abs(v.x),max(abs(v.y),max(abs(v.z),abs(v.w)))); v=l>1e-12?v/l:vec4(0.); } float l=length(v); v=l>1e-6?v/l:vec4(0.);
  float lo=0.,hi=0.; for(int i=0;i<16;i++){ float t=dot(c[i]-m,v); lo=min(lo,t); hi=max(hi,t); }
  float N=opaco?7.:3.; vec4 A=clamp(m+v*lo,0.,1.),B=clamp(m+v*hi,0.,1.);
  { vec4 d=B-A; float dd=dot(d,d); if(dd>1e-7){ float aa=0.,ab=0.,bb=0.; vec4 x=vec4(0.),y=vec4(0.); // i due capi si aggiustano sui gradini scelti
    for(int i=0;i<16;i++){ float t=floor(clamp(dot(c[i]-A,d)/dd,0.,1.)*N+.5)/N, s=1.-t; aa+=s*s; ab+=s*t; bb+=t*t; x+=c[i]*s; y+=c[i]*t; }
    float D=aa*bb-ab*ab; if(D>1e-4){ A=clamp((x*bb-y*ab)/D,0.,1.); B=clamp((y*aa-x*ab)/D,0.,1.); } } }
  uvec4 e0=uvec4(A*255.+.5),e1=uvec4(B*255.+.5); if(e1.r+e1.g+e1.b<e0.r+e0.g+e0.b){ uvec4 q=e0; e0=e1; e1=q; } // col primo capo più chiaro il formato leggerebbe altri colori
  A=vec4(e0)/255.; B=vec4(e1)/255.; vec4 d=B-A; if(opaco) d.a=0.; float dd=dot(d,d);
  uvec4 o=uvec4(0u); scrivi(o,0,opaco?0x53u:0x42u,11); scrivi(o,13,opaco?8u:12u,4);
  for(int k=0;k<(opaco?3:4);k++){ scrivi(o,17+16*k,e0[k],8); scrivi(o,25+16*k,e1[k],8); }
  int n=opaco?3:2; for(int i=0;i<16;i++){ vec4 q=c[i]-A; uint w=dd>0.?uint(clamp(dot(q,d)/dd,0.,1.)*N+.5):0u; scrivi(o,128-n*(i+1),capovolto(w,n),n); }
  esce=o;
}`

export class Strizza {
  constructor(r) {
    this.r = r; this.fila = []; this.ora = null; this.fatte = this.mb = 0; this.ok = false; const gl = this.gl = r.getContext(), X = gl.getExtension('WEBGL_compressed_texture_astc'); if (!X) return
    this.vera = gl.bindTexture.bind(gl); const butta = gl.deleteTexture.bind(gl); this.butta = butta; this.liscio = gl.getExtension('EXT_texture_filter_anisotropic')
    gl.bindTexture = (dove, t) => this.vera(dove, t?.stretta ?? t); gl.deleteTexture = (t) => { if (t?.stretta) { butta(t.stretta); t.stretta = null } butta(t) }
    r.domElement?.addEventListener?.('webglcontextlost', () => { this.ok = false; this.fila.length = 0; this.ora = null }) // se la scheda cade, le trame tornano intere
    try { this.ok = this.collauda() } catch (e) { console.warn('[strizza]', e) } r.resetState(); if (!this.ok) console.warn('[strizza] questa scheda non la vuole: le trame restano com’erano')
  }
  programma(pila) {
    const gl = this.gl, k = pila ? 'pila' : 'una'; if (this[k]) return this[k]; const p = gl.createProgram()
    for (const [tipo, testo] of [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, FRAMMENTI(pila)]]) { const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s) } gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) ?? 'programma'); return (this[k] = { p, dove: gl.getUniformLocation(p, 'dove'), srgb: gl.getUniformLocation(p, 'srgb'), src: gl.getUniformLocation(p, 'src') })
  }
  apre({ da, w, h, d = 1, pila = false, livelli, srgb, filtri }) {
    const gl = this.gl, T = pila ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, F = srgb ? 0x93D0 : 0x93B0, a = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); this.vera(T, a); if (pila) gl.texStorage3D(T, livelli, F, w, h, d); else gl.texStorage2D(T, livelli, F, w, h)
    for (const [k, v] of filtri) if (v !== undefined) gl.texParameteri(T, k, v)
    if (!this.tela) { this.tela = gl.createTexture(); this.vera(gl.TEXTURE_2D, this.tela); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, PEZZO / 4, PEZZO / 4); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); this.quadro = gl.createFramebuffer(); this.posto = gl.createBuffer(); this.vao = gl.createVertexArray(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.posto); gl.bufferData(gl.PIXEL_PACK_BUFFER, PEZZO * PEZZO, gl.STREAM_COPY); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null) }
    return { da, a, T, F, w, h, d, pila, livelli, srgb, lv: 0, z: 0, x: 0, y: 0 }
  }
  /** Un pezzetto. Torna vero se l'immagine è finita. */
  pezzo(q) {
    const gl = this.gl, P = this.programma(q.pila); let resta = PEZZO * PEZZO
    gl.bindVertexArray(this.vao); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, this.quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tela, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.colorMask(true, true, true, true)
    for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.STENCIL_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.RASTERIZER_DISCARD]) gl.disable(k); gl.uniform1i(P.src, 0); gl.uniform1i(P.srgb, q.srgb ? 1 : 0); gl.activeTexture(gl.TEXTURE0)
    gl.pixelStorei(gl.PACK_ALIGNMENT, 4); for (const k of [gl.PACK_ROW_LENGTH, gl.PACK_SKIP_PIXELS, gl.PACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH, gl.UNPACK_IMAGE_HEIGHT, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_SKIP_IMAGES]) gl.pixelStorei(k, 0)
    let fine = false; while (resta > 0 && !fine) {
      const W = Math.max(1, q.w >> q.lv), H = Math.max(1, q.h >> q.lv), w = Math.min(PEZZO, W - q.x), h = Math.min(PEZZO, H - q.y), bw = Math.ceil(w / 4), bh = Math.ceil(h / 4), n = bw * bh * 16
      this.vera(q.T, q.da); gl.viewport(0, 0, bw, bh); gl.uniform4i(P.dove, q.x / 4, q.y / 4, q.lv, q.z); gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.posto); gl.readPixels(0, 0, bw, bh, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
      this.vera(q.T, q.a); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, this.posto); if (q.pila) gl.compressedTexSubImage3D(q.T, q.lv, q.x, q.y, q.z, w, h, 1, q.F, n, 0); else gl.compressedTexSubImage2D(q.T, q.lv, q.x, q.y, w, h, q.F, n, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null)
      resta -= Math.max(4096, w * h); q.x += PEZZO; if (q.x >= W) { q.x = 0; q.y += PEZZO } if (q.y >= H) { q.y = 0; if (++q.z >= q.d) { q.z = 0; fine = ++q.lv >= q.livelli } }
    }
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return fine
  }
  /** Si può? Solo colori fermi e grandi. */
  adatta(t) { const I = t.image; return this.ok && t.colorSpace === SRGBColorSpace && !t.userData.viva && I.width >= 512 && I.height >= 256 && FILTRI[t.minFilter] !== undefined && BORDI[t.wrapS] !== undefined && BORDI[t.wrapT] !== undefined }
  stretta(t) { return !!this.r.properties.get(t).__webglTexture?.stretta }
  metti(t) { if (this.ok && !this.stretta(t) && this.ora?.t !== t && !this.fila.includes(t)) this.fila.push(t) }
  passo() {
    if (!this.ok || !this.ora && !this.fila.length || this.gl.isContextLost()) return false; const gl = this.gl, P = this.r.properties
    if (!this.ora) { const t = this.fila.shift(), da = P.get(t).__webglTexture; if (!da || da.stretta || !t.image?.width) return true; const I = t.image, pila = !!t.isDataArrayTexture, mini = t.minFilter === LinearMipmapLinearFilter
      this.ora = { t, versione: t.version, q: this.apre({ da, w: I.width, h: I.height, d: pila ? I.depth : 1, pila, livelli: mini ? Math.floor(Math.log2(Math.max(I.width, I.height))) + 1 : 1, srgb: true, filtri: [[gl.TEXTURE_MIN_FILTER, FILTRI[t.minFilter]], [gl.TEXTURE_MAG_FILTER, FILTRI[t.magFilter]], [gl.TEXTURE_WRAP_S, BORDI[t.wrapS]], [gl.TEXTURE_WRAP_T, BORDI[t.wrapT]], [this.liscio?.TEXTURE_MAX_ANISOTROPY_EXT, this.liscio && t.anisotropy > 1 ? t.anisotropy : undefined]] }) } }
    const { t, q, versione } = this.ora; if (P.get(t).__webglTexture !== q.da || t.version !== versione) { this.butta(q.a); this.ora = null; this.r.resetState(); return true } // nel frattempo è cambiata o è scesa
    if (this.pezzo(q)) { this.butta(q.da); q.da.stretta = q.a; q.da.versioneStretta = versione; this.ora = null; this.fatte++; this.mb += q.w * q.h * q.d * 3 / 1048576 }
    const dove = this.r.getRenderTarget(); this.r.resetState(); this.r.setRenderTarget(dove); return true
  }
  svuota() { while (this.passo()); }
  /** Un'immagine di prova coi colori, i bordi e le trasparenze che si trovano davvero: va e torna, e si guarda la differenza. */
  collauda() {
    const gl = this.gl, L = 16, D = new Uint8Array(L * L * 4); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) D.set(y < 8 ? [40 + x * 12, 30 + x * 9 + y * 2, 200 - x * 10, 255] : x < 8 ? [220, 90, 30, x & 1 ? 255 : 20] : [x > 11 ? 250 : 10, x > 11 ? 240 : 20, 30, 255], (y * L + x) * 4)
    while (gl.getError()); const da = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); this.vera(gl.TEXTURE_2D, da); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.SRGB8_ALPHA8, L, L); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, L, L, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    const q = this.apre({ da, w: L, h: L, livelli: 1, srgb: true, filtri: [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]] }); this.pezzo(q); const guai = gl.getError(); let peggio = 999
    if (!guai) { // si rilegge ridisegnandola su un'immagine normale
      const p = gl.createProgram(); for (const [k, s_] of [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform sampler2D src; out vec4 o; void main(){ vec4 q=texelFetch(src,ivec2(gl_FragCoord.xy),0); o=vec4(mix(q.rgb*12.92,1.055*pow(max(q.rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,q.rgb)),q.a); }']]) { const s = gl.createShader(k); gl.shaderSource(s, s_); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s) } gl.linkProgram(p)
      const f = gl.createTexture(); this.vera(gl.TEXTURE_2D, f); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, L, L); gl.bindFramebuffer(gl.FRAMEBUFFER, this.quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f, 0); this.vera(gl.TEXTURE_2D, q.a); gl.bindVertexArray(this.vao); gl.useProgram(p); gl.viewport(0, 0, L, L); gl.drawArrays(gl.TRIANGLES, 0, 3)
      const R = new Uint8Array(L * L * 4); gl.readPixels(0, 0, L, L, gl.RGBA, gl.UNSIGNED_BYTE, R); peggio = 0; for (let i = 0; i < R.length; i++) peggio = Math.max(peggio, Math.abs(R[i] - D[i])); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteProgram(p); this.butta(f)
    }
    this.butta(da); this.butta(q.a); this.scarto = peggio; return !gl.getError() && !guai && peggio <= 14
  }
}
