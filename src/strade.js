// Le strade del paese e la statale del Passo Giovo, come viste su Street View: asfalto con le righe consumate e la
// poltiglia ai lati, la neve spalata tonda, a valle il parapetto di pietra, a monte il muretto e la scarpata,
// le paline da neve e, in paese, gli steccati di legno. Tutto disegnato qui: nessuna immagine copiata.
import * as THREE from 'three'
import { GRUMI_GLSL, CIGLIO_COLORE, CIGLIO_RILIEVO, PIAZZALE_COLORE } from './ciglio.js'
import { FONDO, FONDO_COLORE } from './fondo-strada.js'
import { ASFALTO_GLSL, uniAsfalto } from './asfalto.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** Triangoli a vertici condivisi (le normali vengono lisce) con punto del disegno e colore. */
export class Tela {
  constructor() { this.p = []; this.c = []; this.u = []; this.i = [] }
  punto(x, y, z, u, v, c) { this.p.push(x, y, z); this.u.push(u, v); this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1 }
  faccia(a, b, c, d) { this.i.push(a, b, c, a, c, d) }
  /** Quattro angoli propri: la faccia resta a spigolo vivo. */
  quad(a, b, c, d, ua, ub, uc, ud, col) { this.faccia(this.punto(...a, ...ua, col), this.punto(...b, ...ub, col), this.punto(...c, ...uc, col), this.punto(...d, ...ud, col)) }
  /** Tutti i triangoli guardano in su: chi li spacca (breccia.js) deve sapere da che parte sta il cielo. */
  insu() { const { p, i: I } = this; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; if ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]) < 0) { const q = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = q } } }
  maglia(m) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere()
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; return o
  }
}

/** Un foglio solo per tutte le strade: statale (con le righe), stradina, neve. Le v si ripetono ogni 12 m. Dipinto punto per punto. */
function foglio() {
  const W = 512, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'), I = k.createImageData(W, H), D = I.data
  const G = new Float32Array(65536); for (let i = 0; i < 65536; i++) G[i] = caso(i * 0.731, i >> 7)
  const n = (x, y, fx, fy) => { const u = x * fx, v = y * fy, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, N = Math.round(H * fy), A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), g = (p, q) => G[((p & 255) + (q % N) * 97 * 256 + (q % N) * 31) & 65535]; return (g(i, j) * (1 - A) + g(i + 1, j) * A) * (1 - B) + (g(i, j + 1) * (1 - A) + g(i + 1, j + 1) * A) * B }
  const passo = (p, q, v) => { const t = Math.min(1, Math.max(0, (v - p) / (q - p))); return t * t * (3 - 2 * t) }, col = [0, 0, 0]
  const via = (x, y, x0, w, metri, righe) => {
    const s = (x - x0) / w * metri, bordo = Math.min(s, metri - s), lento = n(x, y, 1 / 48, 1 / 128), medio = n(x + 40, y, 1 / 14, 1 / 32), fino = G[(x * 131 + y * 977) & 65535]
    // l'asfalto: grigio, più scuro dove passano le gomme, con rattoppi e macchie di bagnato
    let l = 139 + 8 * (lento - 0.5) + 9 * (medio - 0.5) + 11 * (fino - 0.5)
    let gomme = 0; for (const u of righe ? [1.35, 2.75, 4.25, 5.65] : [1.35, 3.15]) gomme = Math.max(gomme, Math.exp(-(((s - u) / (righe ? 0.34 : 0.4)) ** 2)))
    l -= 17 * gomme * (0.85 + 0.3 * lento)
    col[0] = l; col[1] = l + 1; col[2] = l + 2
    const mista = (r, g, b, a) => { col[0] += (r - col[0]) * a; col[1] += (g - col[1]) * a; col[2] += (b - col[2]) * a }
    if (righe) { const usura = 0.55 + 0.4 * passo(0.25, 0.6, medio), riga = (q, m) => 1 - passo(m, m + 0.045, Math.abs(s - q)); mista(226, 228, 230, usura * Math.max(riga(0.42, 0.06), riga(metri - 0.42, 0.06), y % 512 < 256 ? riga(metri / 2, 0.06) : 0)) }
    // la neve: poltiglia grigia ai lati, un velo al centro; sulla stradina resta battuta fra le due carreggiate
    const orlo = (righe ? 0.16 : 0.34) + (righe ? 0.34 : 0.55) * n(x * 0.3, y + 200, 1 / 12, 1 / 64) + 0.16 * (medio - 0.5) + 0.05 * fino
    mista(140, 137, 131, 0.55 * (1 - passo(orlo, orlo + 0.3, bordo)))
    if (!righe) { const v = (1 - passo(0.2, 0.8, gomme + 0.5 * (medio - 0.5))) * (0.55 + 0.45 * lento); mista(196, 202, 211, 0.88 * v) } else mista(190, 196, 206, 0.16 * passo(0.3, 0.9, lento) * (1 - gomme) * (0.4 + 0.6 * medio))
    mista(222 + 8 * fino, 228 + 8 * fino, 237 + 8 * fino, 1 - passo(orlo - 0.14, orlo + 0.06, bordo))
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < 248) via(x, y, 8, 224, 7, true); else if (x < 388) via(x, y, 264, 112, 4.5, false)
    else { const q = 247 - 13 * n(x, y, 1 / 9, 1 / 16) - 9 * n(x, y, 1 / 3, 1 / 4) - 5 * G[(x * 57 + y * 331) & 65535], sporco = passo(0.74, 0.95, n(x + 9, y, 1 / 6, 1 / 8)) * 14; col[0] = q - 4 - sporco; col[1] = q - 1 - sporco * 1.05; col[2] = q + 4 - sporco * 1.2 }
    const i = (y * W + x) * 4; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255
  }
  k.putImageData(I, 0, 0)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}
/** Da vicino il foglio si sgrana: il pietrisco dell'asfalto e i granelli della neve li aggiunge lo shader, e spariscono con la distanza. */
export function granito(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPg;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 pg_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npg_=instanceMatrix*pg_;\n#endif\nvPg=(modelMatrix*pg_).xyz;')
    const ciglio = !!m.map // solo la strada, che ha il foglio con i bordi: src/ciglio.js
    if (ciglio) Object.assign(s.uniforms, FONDO); if (ciglio || m.transparent) Object.assign(s.uniforms, uniAsfalto()) // ghiaccio, neve e strada spalata: src/fondo-strada.js
    const orlo = m.transparent ? 'diffuseColor.a=smoothstep(.34,.6,diffuseColor.a+(ng(vPg.xz*1.3)-.5)*.42+(ng(vPg.xz*5.)-.5)*.2);' : '' // il bordo dove la neve si ritira è netto e frastagliato, non sfumato
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${ciglio ? 'uniform sampler2D uCarta; uniform vec4 uCartaDove; ' : ''}varying vec3 vPg; float hg(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float ng(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hg(i),hg(i+vec2(1,0)),f.x),mix(hg(i+vec2(0,1)),hg(i+vec2(1,1)),f.x),f.y); }${GRUMI_GLSL}${ciglio || m.transparent ? '\n' + ASFALTO_GLSL : ''}${m.transparent ? '\nfloat pzBagnato=0.;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>${m.transparent ? PIAZZALE_COLORE : ''}
        { float dg=length(vViewPosition), chiaro=smoothstep(.2,.6,diffuseColor.g); if(dg<16.){ float q=(1.-smoothstep(4.,16.,dg)); diffuseColor.rgb*=1.+q*((ng(vPg.xz*70.)-.5)*.3+(ng(vPg.xz*21.)-.5)*.16)*(1.-.75*chiaro); }
          // i rappezzi di tono diverso e le crepe lunghe sigillate col catrame: in metri veri, così non si ripetono col foglio
          ${orlo}
          float grigio=(1.-smoothstep(.02,.06,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))))*(1.-smoothstep(.34,.5,diffuseColor.g));
          if(${ciglio || m.transparent ? 'false' : 'dg<130.&&grigio>.01'}){ // strade e piazzali: src/asfalto.js
            float via=grigio*(1.-smoothstep(70.,130.,dg)); vec2 w=vPg.xz+(ng(vPg.xz*.6)-.5)*.5, r=vec2(w.x*.86+w.y*.5,w.y*.86-w.x*.5), c=floor(r/vec2(5.2,3.1)), f=abs(fract(r/vec2(5.2,3.1))-.5);
            float t=hg(c+3.7), bordo=.5-.32*hg(c+9.1); float dentro=max(f.x,f.y*1.02)+(ng(vPg.xz*2.1)-.5)*.05; diffuseColor.rgb*=1.+via*(1.-smoothstep(bordo-.02-dg*.0015,bordo+.02+dg*.0015,dentro))*(t>.8?-.1:t>.7?.06:0.)*(.6+.8*ng(vPg.xz*.8+2.));
            diffuseColor.rgb*=1.+via*(ng(vPg.xz*.11)-.5)*.3;
            // le crepe vere: ragnatele di pezzetti dove l'asfalto è stanco, sfilacciate e con dentro neve e ghiaino; il resto è sano
            float vicino=via*(1.-smoothstep(9.,24.,dg)); if(vicino>.01){ float stanco=smoothstep(.62,.8,ng(vPg.xz*.17+4.)*.7+ng(vPg.xz*.9)*.3); if(stanco>.01){
              vec2 p=vPg.xz*2.6+(vec2(ng(vPg.xz*5.),ng(vPg.zx*5.+3.))-.5)*.9, i=floor(p), f2=fract(p); float d1=9., d2=9.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 g=vec2(a,b), o=vec2(hg(i+g),hg(i+g+17.))-f2+g; float q=dot(o,o); if(q<d1){ d2=d1; d1=q; } else d2=min(d2,q); }
              float largo=length(fwidth(vPg.xz))*1.4+.012+.05*ng(vPg.xz*9.), orlo2=sqrt(d2)-sqrt(d1), cr=(1.-smoothstep(largo*.4,largo*1.6,orlo2))*smoothstep(.3,.62,ng(vPg.xz*3.3+11.));
              diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.12*stanco*vicino),mix(diffuseColor.rgb*.52,vec3(.55,.57,.6),smoothstep(.55,.75,ng(vPg.xz*1.7+2.))),cr*stanco*vicino*.75); } } } }${ciglio ? CIGLIO_COLORE + FONDO_COLORE : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + (ciglio ? '\nroughnessFactor=mix(mix(roughnessFactor,.16,cgBagnato),.13,fsGhiaccio*.9);' : m.transparent ? '\nroughnessFactor=mix(roughnessFactor,.18,pzBagnato*.95);' : ''))
      // la neve spalata è a grumi, non liscia: il rilievo piega la luce
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${ciglio || m.transparent ? 'normal=normalize(normal-mat3(viewMatrix)*asPiega*1.5);' : ''}
        { float dg=length(vViewPosition), quanto=smoothstep(.62,.8,diffuseColor.g)*(1.-smoothstep(16.,36.,dg)); if(dg<36.){ // mai una condizione sul colore: le derivate qui sotto si romperebbero in puntini neri

          float hn=ng(vPg.xz*2.3+vPg.y)*.09+ng(vPg.xz*6.+vPg.y*3.)*.028*(1.-smoothstep(5.,14.,dg));
          ${ciglio ? CIGLIO_RILIEVO : ''}
          vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); normal=normalize(abs(det)*normal-quanto*sign(det)*(dFdx(hn)*r1+dFdy(hn)*r2)); } }`)
  }
  m.customProgramCacheKey = () => 'granito' + m.transparent + !!m.map; return m
}

/** Muro di pietra a spacco, 3,2 × 1,6 m per ripetizione: nei tre colori la pietra senza luci disegnate, nel quarto canale quanto sporge. */
export function sassi(LX = 1024, LY = 512) {
  const D = new Uint8Array(LX * LY * 4), liscia = (t) => t * t * (3 - 2 * t), lim = (v) => Math.max(0, Math.min(1, v))
  const n = (x, y, fx, fy, q) => { // rumore che si richiude ai bordi della ripetizione (x e y fra 0 e 1)
    const X = x * fx, Y = y * fy, i = X | 0, j = Y | 0, a = X - i, b = Y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), i0 = (i % fx) * 57 + q * 977, i1 = ((i + 1) % fx) * 57 + q * 977, j0 = (j % fy) * 131, j1 = ((j + 1) % fy) * 131
    return (G[(i0 + j0) & 4095] * (1 - u) + G[(i1 + j0) & 4095] * u) * (1 - v) + (G[(i0 + j1) & 4095] * (1 - u) + G[(i1 + j1) & 4095] * u) * v }
  const G = Float32Array.from({ length: 4096 }, (_, i) => caso(i * 0.37, i % 7)), giro = (d, L) => (d > L / 2 ? d - L : d < -L / 2 ? d + L : d)
  // il pietrame: pochi massi grandi come una testa, tante pietre da una mano, scaglie nei vuoti; ognuna finisce dove comincia la vicina, a spigolo vivo.
  // Ogni pietra ha la sua sagoma (quanto è lunga e quanto pende) e la sua roccia: niente file di sassi gemelli
  const ROCCE = [[127, 126, 122], [115, 117, 120], [136, 130, 120], [119, 111, 103], [150, 148, 142], [100, 100, 99]]
  const S = [], lontano = (o, x, y) => { const X = giro(o.x - x, 3.2), Y = giro(o.y - y, 1.6); return Math.sqrt(o.a * X * X + 2 * o.b * X * Y + o.c * Y * Y) }
  for (const [r0, r1, prove, basta] of [[0.125, 0.092, 60, 9], [0.082, 0.056, 420, 60], [0.054, 0.034, 1500, 999], [0.030, 0.019, 1600, 999]]) for (let k = 0, messe = 0; k < prove && messe < basta; k++) {
    const s = S.length + k * 1.37 + r0 * 900, r = r1 + (r0 - r1) * caso(s, 1), x = caso(s, 2) * 3.2, y = caso(s, 3) * 1.6, lunga = 0.36 + 0.50 * caso(s, 4), g = (caso(s, 5) - 0.5) * (r > 0.055 ? 0.35 : 1.1), co = Math.cos(g), se = Math.sin(g), l2 = lunga * lunga
    const o = { x, y, r, s: S.length * 3.7 + 1, a: l2 * co * co + se * se, b: (l2 - 1) * co * se, c: l2 * se * se + co * co }
    if (S.every((q) => Math.min(lontano(q, x, y), lontano(o, q.x, q.y)) > (q.r + r) * (r > 0.055 ? 0.72 : 0.78))) { S.push(o); messe++ }
  }
  for (const o of S) { // le facce: piani tagliati ognuno per conto suo, che s'incontrano in spigoli
    o.alta = 0.58 + 0.36 * caso(o.s, 1) - (o.r < 0.032 ? 0.26 : o.r < 0.05 ? 0.10 : 0); o.tono = 0.70 + 0.52 * caso(o.s, 6); o.caldo = caso(o.s, 5) > 0.82 ? 1 : 0; o.piega = (caso(o.s, 9) - 0.5) * 0.9; o.roccia = ROCCE[Math.floor(caso(o.s, 11) * 5.999)]
    o.piani = Array.from({ length: 6 }, (_, i) => { const a = (i + caso(o.s, 20 + i)) * Math.PI / 3, q = 0.12 + 0.75 * caso(o.s, 30 + i) ** 1.6; return [Math.cos(a) * q / o.r * 0.5, Math.sin(a) * q / o.r * 0.5, -0.02 + 0.20 * caso(o.s, 40 + i)] })
  }
  const CX = 32, CY = 16, celle = Array.from({ length: CX * CY }, (_, c) => { const x = (c % CX + 0.5) * 0.1, y = (Math.floor(c / CX) + 0.5) * 0.1; return S.map((o) => [lontano(o, x, y) - o.r, o]).filter((v) => v[0] < 0.2).sort((v, w) => v[0] - w[0]).slice(0, 16).map((v) => v[1]) }).map((L) => ({ L, N: Float64Array.from(L.flatMap((o) => [o.x, o.y, o.r * o.r, o.a, o.b, o.c])) }))
  for (let j = 0, o = 0; j < LY; j++) for (let i = 0; i < LX; i++, o += 4) {
    const fx = i / LX, fy = j / LY, f = n(fx, fy, 64, 32, 3), g = n(fx, fy, 210, 105, 4), k = n(fx, fy, 30, 15, 5), w = n(fx, fy, 90, 45, 8), sale = G[(i * 131 + j * 977 + ((i * j) & 63)) & 4095]
    const x = fx * 3.2 + (k - 0.5) * 0.020 + (w - 0.5) * 0.009, y = fy * 1.6 + (n(fx, fy, 34, 17, 11) - 0.5) * 0.018 + (f - 0.5) * 0.008, L = celle[Math.min(CY - 1, j * CY / LY | 0) * CX + Math.min(CX - 1, i * CX / LX | 0)]
    const { N } = L, M = N.length; let m = 1e9, z0 = 0; for (let z = 0; z < M; z += 6) { const dx = giro(x - N[z], 3.2), dy = giro(y - N[z + 1], 1.6), d = N[z + 3] * dx * dx + 2 * N[z + 4] * dx * dy + N[z + 5] * dy * dy - N[z + 2]; if (d < m) { m = d; z0 = z } }
    const P = L.L[z0 / 6], ux = giro(x - N[z0], 3.2), uy = giro(y - N[z0 + 1], 1.6), g0x = N[z0 + 3] * ux + N[z0 + 4] * uy, g0y = N[z0 + 4] * ux + N[z0 + 5] * uy
    let bordo = 1; for (let z = 0; z < M; z += 6) if (z !== z0) { const dx = giro(x - N[z], 3.2), dy = giro(y - N[z + 1], 1.6), v = N[z + 3] * dx * dx + 2 * N[z + 4] * dx * dy + N[z + 5] * dy * dy - N[z + 2] - m; if (v < bordo * 0.6) { const ex = N[z + 3] * dx + N[z + 4] * dy - g0x, ey = N[z + 4] * dx + N[z + 5] * dy - g0y, e = v / (2 * Math.sqrt(ex * ex + ey * ey) + 1e-6); if (e < bordo) bordo = e } }
    const px = giro(x - P.x, 3.2), py = giro(y - P.y, 1.6), fuga = 0.0008 + 0.0035 * caso(P.s, 7) * k * 2, su = lim((bordo - fuga) / (0.009 + 0.008 * caso(P.s, 8)))
    let taglio = 0.12; for (const [u, v, h] of P.piani) taglio = Math.min(taglio, h - u * px - v * py)
    const rotta = 0.5 * n(fx, fy, 46, 23, 9) + 0.5 * w, strati = n(fx, (((fy + px * P.piega * 0.2) % 1) + 1) % 1, 10, 140, 6), faccia = P.alta + taglio * 0.95 + 0.06 * (strati - 0.5) + 0.16 * (rotta - 0.5) + 0.04 * Math.floor(rotta * 7 + strati * 0.8) / 3 + 0.05 * (g - 0.5)
    const fondo = 0.20 + 0.16 * f + 0.08 * g, alto = lim(fondo * (1 - su) + faccia * su)
    const sporco = lim((n(fx, fy, 14, 7, 7) - 0.48) * 3), ruggine = P.caldo * lim((f * 0.5 + k * 0.6 - 0.42) * 2.4), luce = P.tono * (0.80 + 0.20 * strati + 0.12 * g + 0.10 * f + 0.10 * (sale - 0.5)) * (1 - 0.20 * sporco) * (0.80 + 0.20 * lim(bordo / 0.03))
    for (let z = 0; z < 3; z++) { const pietra = (P.roccia[z] * (1 - 0.5 * ruggine) + [140, 116, 90][z] * 0.5 * ruggine) * luce, malta = [118, 114, 106][z] * (0.70 + 0.35 * f + 0.2 * g); D[o + z] = Math.max(0, Math.min(255, malta * (1 - su) + pietra * su)) }
    D[o + 3] = alto * 255
  }
  const t = new THREE.DataTexture(D, LX, LY, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}

const GIUNTO_FONDO = 0.055 // metri fra il fondo dei giunti e la pietra che sporge di più
const MURO_PRIMA = /* glsl */`
varying vec3 vPmu; vec3 muStorta=vec3(0.); float muNeve=0., muSole=1.;
float muh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float mun(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(muh(i),muh(i+vec3(1,0,0)),f.x),mix(muh(i+vec3(0,1,0)),muh(i+vec3(1,1,0)),f.x),f.y),mix(mix(muh(i+vec3(0,0,1)),muh(i+vec3(1,0,1)),f.x),mix(muh(i+vec3(0,1,1)),muh(i+vec3(1,1,1)),f.x),f.y),f.z); }`
/** Le pietre hanno spessore: lo sguardo entra nei giunti, le facce prendono luce ognuna per conto suo, quella che sporge fa ombra alla vicina. Le lastre sopra (v oltre 20) sono pezzi veri e qui prendono solo la grana. */
const MURO_COLORE = /* glsl */`
{ vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition), gN=normalize(cross(q0,q1)), a=cross(q1,gN), b=cross(gN,q0); float det=dot(q0,a); vec2 u=vMapUv, d0=dFdx(u), d1=dFdy(u); det=abs(det)<1e-9?1e-9:det;
  vec3 gu=(a*d0.x+b*d1.x)/det, gv=(a*d0.y+b*d1.y)/det, V=normalize(vViewPosition); float lon=length(vViewPosition), presso=1.-smoothstep(16.,30.,lon), vicino=1.-smoothstep(3.,8.,lon); bool lastra=u.y>20.;
  vec4 t=vec4(.24,.23,.21,.5); float larga=mun(vPmu*.55), media=mun(vPmu*3.1+7.);
  if(!lastra){
    if(presso>.0){ float co=max(dot(gN,V),.16), passi=mix(28.,10.,co); vec3 W=(gN*dot(gN,V)-V)/co*${GIUNTO_FONDO}*presso; vec2 giu=vec2(dot(gu,W),dot(gv,W))/passi; float s=1., h=textureGrad(map,u,d0,d1).a;
      for(int i=0;i<28;i++){ if(h>=s||float(i)>=passi) break; s-=1./passi; u+=giu; h=textureGrad(map,u,d0,d1).a; }
      if(h>=s&&s<1.){ vec2 m=giu*.5; float q=.5/passi; u-=m; s+=q; for(int i=0;i<4;i++){ m*=.5; q*=.5; if(textureGrad(map,u,d0,d1).a>=s){ u-=m; s+=q; } else { u+=m; s-=q; } } } }
    t=textureGrad(map,u,d0,d1); vec2 e=max(vec2(1.6/1024.,1.6/512.),.7*vec2(length(vec2(d0.x,d1.x)),length(vec2(d0.y,d1.y))));
    float hx=textureGrad(map,u+vec2(e.x,0.),d0,d1).a-textureGrad(map,u-vec2(e.x,0.),d0,d1).a, hy=textureGrad(map,u+vec2(0.,e.y),d0,d1).a-textureGrad(map,u-vec2(0.,e.y),d0,d1).a;
    muStorta=(gu*hx/(2.*e.x)+gv*hy/(2.*e.y))*${GIUNTO_FONDO};
    t.rgb*=mix(.62,1.45,smoothstep(.16,.56,t.a)); // in fondo ai giunti arriva poca luce
    #if NUM_DIR_LIGHTS > 0
      if(presso>.0){ vec3 L=directionalLights[0].direction; float su=dot(gN,L); if(su>.03){ vec3 W=(L-gN*su)/max(su,.22)*${GIUNTO_FONDO}; vec2 v=vec2(dot(gu,W),dot(gv,W)); float om=0.; for(int i=1;i<=7;i++){ float k=float(i)/7.*(1.-t.a); om=max(om,(textureGrad(map,u+v*k,d0,d1).a-t.a-k)*(1.2-float(i)/14.)); } muSole=1.-presso*smoothstep(.02,.16,om)*.9; } }
    #endif
  } else { float pezzo=muh(vec3(floor(u.y),7.,3.)), fine=mun(vPmu*31.), spacco=mun(vPmu*vec3(14.,46.,14.)); // le lastre: roccia a strati, ognuna del suo grigio, col filo scheggiato e i licheni
    t.rgb=mix(vec3(.30,.295,.28),vec3(.37,.345,.30),pezzo)*(.72+.42*spacco+.30*(fine-.5)+.25*larga); float lichene=smoothstep(.62,.74,mun(vPmu*17.)*.6+media*.4); t.rgb=mix(t.rgb,vec3(.42,.41,.33),lichene*.55);
    vec3 dl=vec3(mun(vPmu*31.+vec3(.3,0.,0.))-fine,mun(vPmu*31.+vec3(0.,.3,0.))-fine,mun(vPmu*31.+vec3(0.,0.,.3))-fine); muStorta+=mat3(viewMatrix)*(dl*.9+vec3(0.,(spacco-.5)*.35,0.))*presso; }
  if(vicino>0.){ // da vicino la grana della pietra, che la mappa non può tenere
    vec3 pg=vPmu*190.; float g1=mun(pg), g2=mun(vPmu*430.); t.rgb*=1.+vicino*((g1-.5)*.20+(g2-.5)*.24); vec3 dg=vec3(mun(pg+vec3(.35,0.,0.))-g1,mun(pg+vec3(0.,.35,0.))-g1,mun(pg+vec3(0.,0.,.35))-g1); muStorta+=mat3(viewMatrix)*dg*vicino*.26; }
  t.rgb*=mix(vec3(.80,.79,.78),vec3(1.12,1.10,1.06),larga)*(.90+.2*media); // le ripetizioni non si riconoscono più
  float cola=smoothstep(.56,.82,mun(vec3(vPmu.xz*3.4,vPmu.y*.5)))*(lastra?0.:1.); t.rgb*=1.-.30*cola*smoothstep(.2,.7,larga); // l'acqua che cola dalla copertina
  vec3 nW=normalize(inverseTransformDirection(normalize(gN-muStorta),viewMatrix)); if(!lastra) muNeve=smoothstep(.40,.68,nW.y+.30*(mun(vPmu*23.)-.5))*smoothstep(.44,.66,mun(vPmu*1.7+3.)*.65+media*.35)*(1.-smoothstep(26.,60.,lon)*.6);
  else muNeve=smoothstep(.7,.95,nW.y)*smoothstep(.40,.56,mun(vPmu*5.3)*.6+media*.4);
  diffuseColor.rgb*=t.rgb; }`
function muraglia(m) {
  const prima = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    prima?.call(m, s, r)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPmu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPmu=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('void main() {', MURO_PRIMA + '\nvoid main() {').replace('#include <map_fragment>', MURO_COLORE)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90),muNeve);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal-muStorta*(1.-.6*muNeve));')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=muSole; reflectedLight.directSpecular*=muSole;')
  }
  m.customProgramCacheKey = () => 'muraglia'; return m
}

export function materialiStrade() {
  const foglioT = foglio(), pietra = sassi(), asfalto = (m) => { m.userData.insieme = [1, 1, 0]; return m } // la neve che si posa la disegna fondo-strada.js: dove passa la lama non resta
  return {
    via: asfalto(granito(new THREE.MeshStandardMaterial({ map: foglioT, vertexColors: true, roughness: 0.86, envMapIntensity: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, side: THREE.DoubleSide }))),
    muro: muraglia(new THREE.MeshStandardMaterial({ map: pietra, vertexColors: true, roughness: 0.92, side: THREE.DoubleSide })),
  }
}

const GRUMOSI = { piano: 0, monte: 0, valle: 0, marciapiede: 1.72 } // dove la lama lascia i grumi, e a quanti metri dal ciglio comincia il mucchio
const tinta = (h) => new THREE.Color(h)
const BIANCO = tinta(0xffffff), NEVE = tinta(0xf1f5fc), ORLO = tinta(0xc6c8cc), SCURO = tinta(0xb9b4ad)
const alzato = (d) => Math.min(2.6, Math.max(0.5, d * 0.5)) // quanto è alto il muretto a monte

/** Tutte le strade insieme, così agli incroci i bordi di una non tagliano l'asfalto dell'altra.
 *  `q`: { suolo(x,z), grezza(x,z), margine(x,z), zona(x,z) → { A, W }, occupa(x,z,r), casa(x,z) → c'è un muro, palo(...), steccato(...) } */
export function strade(tracciati, q) {
  // dove passa l'asfalto di ciascuna
  const celle = new Map()
  tracciati.forEach(({ p, largo }, id) => p.forEach(([x, z], j) => { const k = Math.floor(x / 8) * 8192 + Math.floor(z / 8); let c = celle.get(k); if (!c) celle.set(k, (c = [])); c.push([x, z, largo / 2, id, j]) }))
  const altra = (x, z, id) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, m, o] of celle.get((Math.floor(x / 8) + i) * 8192 + Math.floor(z / 8) + j) ?? []) if (o !== id && Math.hypot(x - a, z - b) < m + 0.8) return true
    return false
  }
  q.posto = (x, z, id, k) => { // metri liberi fino all'asfalto più vicino che non sia questo pezzo di strada
    let d = 9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const [a, b, m, o, l] of celle.get((Math.floor(x / 8) + i) * 8192 + Math.floor(z / 8) + j) ?? []) if (o !== id || Math.abs(l - k) > 5) d = Math.min(d, Math.hypot(x - a, z - b) - m - 1)
    return Math.max(0.6, d)
  }
  // agli incroci la strada che arriva prende la quota di quella che c'è già, e la perde piano in una quarantina di metri
  const fatte = [], aggancia = (p, y, m) => {
    for (const [k0, passo] of [[0, 1], [p.length - 1, -1]]) {
      let b = null; for (const f of fatte) f.p.forEach(([x, z], k) => { const d = Math.hypot(x - p[k0][0], z - p[k0][1]); if (d < m + f.m + 1 && (!b || d < b.d)) b = { d, y: f.y[k] } })
      const salto = b ? b.y - y[k0] : 0; if (b && Math.abs(salto) < 4) for (let j = 0; j < 11 && y[k0 + j * passo] !== undefined; j++) { const t = j / 11; y[k0 + j * passo] += (salto - 0.02) * (1 - t * t * (3 - 2 * t)) }
    }
    // e dove due strade corrono una sull'altra restano alla stessa quota, non solo in punta
    const S = p.map(([x, z], k) => {
      let b = null; for (const f of fatte) for (let j = 1; j < f.p.length; j++) {
        const [ax, az] = f.p[j - 1], ex = f.p[j][0] - ax, ez = f.p[j][1] - az; if (Math.abs(x - ax) > 30 || Math.abs(z - az) > 30) continue
        const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(x - ax - ex * t, z - az - ez * t) - f.m - m * 0.8
        if (d < 0 && (!b || d < b.d)) b = { d, y: f.y[j - 1] + (f.y[j] - f.y[j - 1]) * t }
      }
      return b && Math.abs(b.y - y[k]) < 1.6 ? b.y - 0.02 - y[k] : null
    })
    raccorda(y, S, 9)
    fatte.push({ p, y, m })
  }
  tracciati.forEach((t, id) => una(t, id, q, altra, aggancia))
}

/** Sposta il profilo `y` di quanto dice `S` (null: libero) e lo riporta al suo posto in `passi` punti. */
function raccorda(y, S, passi) {
  const fissi = []; S.forEach((v, k) => { if (v !== null) fissi.push(k) }); if (!fissi.length) return
  for (let k = 0; k < y.length; k++) { let j = fissi[0]; for (const f of fissi) if (Math.abs(f - k) < Math.abs(j - k)) j = f; const t = Math.min(1, Math.abs(j - k) / passi); y[k] += S[j] * (1 - t * t * (3 - 2 * t)) }
}

function una({ p, largo }, id, q, altra, aggancia) {
  const m = largo / 2, n = p.length, main = largo >= 6
  const ok = p.map(([x, z]) => q.margine(x, z) <= -1.5 - m) // dove passa una pista, la strada si interrompe
  // il profilo: la mezzeria sul terreno livellato, poi lisciata
  let h = p.map(([x, z]) => q.grezza(x, z))
  for (let g = 0; g < 2; g++) h = h.map((v, k) => { let t = 0, c = 0; for (let j = Math.max(0, k - 3); j <= Math.min(n - 1, k + 3); j++) { t += h[j]; c++ } return t / c })
  const y0 = h.map((v) => v + 0.3 + id * 0.004 + (main ? 0.03 : 0))
  const N = p.map((_, k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] })
  const su = (k, s, d) => [p[k][0] + N[k][0] * s * d, p[k][1] + N[k][1] * s * d]
  raccorda(y0, p.map(([x, z], k) => ([-0.95, 0, 0.95].some((d) => q.piazza(...su(k, 1, d * m))) ? q.suolo(x, z) + 0.14 - y0[k] : null)), 6) // sul piazzale la strada è alla sua altezza, senza gradino
  aggancia(p, y0, m)
  // dove il terreno spunterebbe dall'asfalto (i tornanti uno sopra l'altro) la strada si alza di un palmo, con garbo
  const alza = p.map((_, k) => { let t = 0; for (const s of [-0.95, -0.5, 0, 0.5, 0.95]) t = Math.max(t, q.suolo(...su(k, 1, s * m)) + 0.09 - y0[k]); return t > 1.3 ? 0 : t })
  for (let k = 0; k < n; k++) y0[k] += Math.max(alza[k], 0.7 * Math.max(alza[k - 1] ?? 0, alza[k + 1] ?? 0), 0.35 * Math.max(alza[k - 2] ?? 0, alza[k + 2] ?? 0))
  // agli attacchi e sui dossi la pendenza cambia con garbo: si alza e basta, così il terreno non spunta
  const prima0 = [...y0], su_ = (k, d) => { if (ok[k] && !q.piazza(...p[k])) y0[k] = Math.min(prima0[k] + 0.4, y0[k] + d) }
  for (let g = 0; g < 12; g++) for (let k = 1; k + 1 < n; k++) { const d = y0[k + 1] - 2 * y0[k] + y0[k - 1]; if (d > 0.3) su_(k, (d - 0.3) * 0.5); else if (d < -0.3) { su_(k - 1, (-0.3 - d) * 0.4); su_(k + 1, (-0.3 - d) * 0.4) } }
  q.profilo?.({ p, largo, y: y0, ok }) // per chi ci deve guidare sopra (traffico.js)
  const largoLi = (k) => (q.fianco?.(id, p[k][0], -1) === 'marciapiede' ? 0.95 : 0) // il marciapiede allarga la strada da una parte sola
  if (q.passa) for (let k = 0; k < n; k++) if (ok[k]) q.passa(...su(k, -1, largoLi(k)), ...N[k], m + largoLi(k), y0[k])
  // che cosa c'è ai due lati: a valle (parapetto), a monte (muretto e scarpata), in piano (neve spalata)
  const lati = [-1, 1].map((s) => {
    const diff = p.map((_, k) => q.suolo(...su(k, s, m + 7.5)) - y0[k]) // oltre la fascia spianata
    const liscio = diff.map((_, k) => { let t = 0, c = 0; for (let j = Math.max(0, k - 2); j <= Math.min(n - 1, k + 2); j++) { t += diff[j]; c++ } return t / c })
    const tipo = liscio.map((d, k) => q.fianco?.(id, p[k][0], s, p[k][1]) ?? (q.varco?.(...su(k, s, m + 0.3)) && Math.abs(d) < 2 ? 'aperto' : q.piazza(...su(k, s, m + 0.8)) ? 'piazza' : altra(...su(k, s, m + 0.7), id) ? 'aperto' : q.casa(...su(k, s, m + 1.2)) ? 'aperto' : d < -1.6 ? 'valle' : d > 2 ? 'monte' : 'piano'))
    for (let k = 1; k + 1 < n; k++) if ((tipo[k] === 'valle' || tipo[k] === 'monte') && tipo[k - 1] !== tipo[k] && tipo[k + 1] !== tipo[k]) tipo[k] = 'piano' // niente muri lunghi un passo
    for (let k = 0, da = 0; k <= n; k++) if (k === n || tipo[k] !== tipo[da]) { if (tipo[da] === 'monte' && k - da < 5 && da && k < n) for (let j = da; j < k; j++) if (liscio[j] < 3.4) tipo[j] = 'piano'; da = k } // un moncone di muro a monte in mezzo al prato non lo fa nessuno: lì basta la neve
    return { s, tipo, diff: liscio }
  })
  // agli incroci, ai vialetti e ai piazzali il mucchio cala fino a terra in tre o quattro passi: tagliato di netto faceva una punta a spigoli
  const MUCCHIO = { piano: 1, monte: 1, marciapiede: 1 }, cala = (tipo, k) => { let d = 0; while (d < 4 && MUCCHIO[tipo[k - d]] && MUCCHIO[tipo[k + d]] && ok[k - d] && ok[k + d]) d++; return [0, 0.1, 0.45, 0.8, 1][d] }
  const quanto = (tipo, k) => { let d = 0; while (d < 4 && tipo[k - d] === tipo[k] && tipo[k + d] === tipo[k] && ok[k - d] && ok[k + d]) d++; return Math.min(1, d * 0.3) } // l'argine davanti al parapetto muore dove il parapetto finisce
  const col = main ? [8 / 512, 232 / 512] : [264 / 512, 376 / 512]
  // i vertici del passo prima, ricopiati se si è cambiato quartiere (e quindi foglio)
  const porta = (da, a, ids) => ids.map((i) => a.punto(da.p[i * 3], da.p[i * 3 + 1], da.p[i * 3 + 2], da.u[i * 2], da.u[i * 2 + 1], { r: da.c[i * 3], g: da.c[i * 3 + 1], b: da.c[i * 3 + 2] }))
  // sotto i muri di sostegno la neve fa una scarpata sola, cucita al terreno (src/appoggio.js): qui si dice dove passa e quanto posto ha prima della strada di sotto
  if (q.scarpata) for (const { s, tipo } of lati) for (let k = 0, giro = []; k <= n; k++) {
    if (k < n && ok[k] && tipo[k] === 'valle') { const [x, z] = su(k, s, m + 0.98); giro.push({ x, z, nx: N[k][0] * s, nz: N[k][1] * s, y: y0[k], posto: q.posto(x, z, id, k) }) } else { if (giro.length > 1) q.scarpata(giro); giro = [] }
  }
  let prima = null, lungo = 0
  for (let k = 0; k < n; k++) {
    if (k) lungo += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])
    if (!ok[k]) { prima = null; continue }
    const [x, z] = p[k], y = y0[k], v = lungo / 12, valle = z < -700
    q.occupa(x, z, m + 1.5)
    const { A, W } = q.zona(x, z)
    // l'asfalto, appena colmo al centro
    const dentro = q.piazza(x, z) ? 0.16 * (col[1] - col[0]) : 0 // sul piazzale niente neve ai cigli
    const apre = (l) => (lati[l].tipo[k] === 'aperto' || lati[l].tipo[k] === 'piazza' ? 0.3 * (col[1] - col[0]) : dentro) // e dove si apre un vialetto o un incrocio la lama ha pulito
    const asf = [[-m, 0, col[0] + apre(0)], [0, 0.05, (col[0] + col[1]) / 2], [m, 0, col[1] - apre(1)]].map(([s, dy, u]) => { const [a, b] = su(k, 1, s); return A.punto(a, q.piazza(a, b) ? q.suolo(a, b) + 0.12 : y + dy, b, u, v, BIANCO) }) // sul piazzale si posa come l'asfalto intorno
    // i due bordi: cinque punti di neve, sempre quanti bastano a cucirli al passo prima
    const bordi = lati.map(({ s, tipo, diff }) => {
      const t = tipo[k], onda = 0.5 + 0.5 * Math.sin(k * 0.83 + id * 2 + s) * Math.sin(k * 0.31 + s * 1.7), mosso = 0.35 + 0.75 * onda + 0.45 * caso(k * 1.3, id + s), giu = cala(tipo, k), alto = (valle ? 0.27 : 0.5) * mosso * giu, largo2 = (valle ? 1.9 : 2.5) + 0.9 * caso(k * 2.1, id - s)
      const g = (d) => q.suolo(...su(k, s, m + d))
      let P
      if (t === 'aperto') P = [[0, -0.005, BIANCO], [0.2, -0.03, ORLO], [0.4, -0.06, ORLO], [0.6, -0.1, ORLO], [0.7, -0.15, ORLO], [0.8, -0.2, ORLO]]
      else if (t === 'piazza' && (MUCCHIO[tipo[k - 1]] || MUCCHIO[tipo[k + 1]])) P = [0, 0.24, 0.62, 1.08, 1.5, largo2].map((d) => [d, g(d) + (d ? -0.05 - 0.1 * Math.min(1, d) : 0.11) - y, d ? NEVE : ORLO]) // dove il mucchio finisce sul piazzale si stende e scende sotto l'asfalto: stretto faceva un ventaglio di spigoli, sopra un tappeto tagliato
      else if (t === 'piazza') { const e = q.suolo(...su(k, s, m)) + 0.12 - y; P = [0, 0.02, 0.04, 0.06, 0.08, 0.1].map((d, i) => [d, e - 0.02 * i, ORLO]) } // sul piazzale l'asfalto continua
      else if (t === 'piano') P = [[0, -0.005, ORLO], [0.24 + 0.16 * caso(k, 5), alto * 0.42, NEVE], [0.62 + 0.22 * caso(k, 6), alto * (0.78 + 0.2 * caso(k, 7)), NEVE], [1.08 + 0.2 * onda, alto * (0.74 + 0.22 * caso(k, 8)), NEVE], [1.5, alto * 0.36 + 0.55 * Math.max(-0.1, Math.min(0.9, g(1.5) - y)), NEVE], [largo2, Math.min(0.9, g(largo2) - y - 0.12), NEVE]]
      else if (t === 'marciapiede' && q.pulito?.(...su(k, s, m + 2.6))) P = [[0, -0.005, ORLO], [0.05, -0.05, ORLO], [1.6, -0.05, ORLO], [1.72, -0.04, ORLO], [2.3, g(2.3) - 0.1 - y, ORLO], [2.9, g(2.9) - 0.3 - y, ORLO]] // fermata e parcheggi: niente neve in mezzo, il lembo scende sotto il piazzale (a filo ne bucava l'asfalto con schegge a triangolo)
      else if (t === 'marciapiede') P = [[0, -0.005, ORLO], [0.05, -0.05, ORLO], [1.6, -0.05, ORLO], [1.8, -0.03, ORLO], [2.35, 0.16 * giu + alto * 1.1, NEVE], [3.5, Math.min(0.9, g(3.5) - y - 0.1), NEVE]] // sotto le lastre (marciapiedi.js) e poi la neve spalata dietro
      else if (t === 'varco') { const e = g(2.6) - y; P = [[0, -0.005, ORLO], [0.3, -0.07, ORLO], ...[0.6, 0.9, 1.4, 2].map((d) => [d, Math.min(e + 0.6, g(d) - y) - 0.09, NEVE])] } // sotto la rampa (marciapiedi.js)
      else if (t === 'valle') P = [[0, -0.005, ORLO], [0.2, 0.12, ORLO], [0.34, 0.17, NEVE], [0.45, 0.175, NEVE], [0.5, 0.18, NEVE], [0.58, 0.185, ORLO]] // piana fino al muro: la faccia che scendeva dietro il colmo, vista di taglio, bucava l'argine in una riga scura (lo scarto di profondità cresce con la pendenza)
      else { const wh = alzato(diff[k]); P = [[0, -0.005, ORLO], [0.35, 0.16 * mosso * giu, NEVE], [0.84, 0.02 + 0.16 * mosso * giu, ORLO], [1.3, wh + 0.04, NEVE], [2.2, Math.max(wh, wh * 0.5 + (g(2.2) - y) * 0.5 + 0.1), NEVE], [3.6, g(3.6) - y - 0.12, NEVE]] }
      const ids = P.map(([d, dy, c], i) => { const [a, b] = su(k, s, m + d); return A.punto(a, y + dy, b, 0.785 + 0.175 * Math.min(1, d / 3.4), v * 2, c) })
      const grumi = q.grumo && GRUMOSI[t] !== undefined ? { x: x + N[k][0] * s * m, z: z + N[k][1] * s * m, y, nx: N[k][0] * s, nz: N[k][1] * s, P, da: GRUMOSI[t], t, vivo: t === 'valle' ? quanto(tipo, k) : giu } : null; if (grumi && prima?.bordi[(s + 1) / 2].t === t && prima.bordi[(s + 1) / 2].grumi) q.grumo(prima.bordi[(s + 1) / 2].grumi, grumi)
      return { t, ids, grumi }
    })
    const neve = []
    if (prima) {
      if (prima.A !== A) { prima.asf = porta(prima.A, A, prima.asf); for (const b of prima.bordi) b.ids = porta(prima.A, A, b.ids); prima.A = A }
      A.faccia(prima.asf[0], asf[0], asf[1], prima.asf[1]); A.faccia(prima.asf[1], asf[1], asf[2], prima.asf[2])
      bordi.forEach((b, l) => { const a = prima.bordi[l].ids; for (let i = 0; i < 5; i++) if (lati[l].s > 0) A.faccia(a[i], b.ids[i], b.ids[i + 1], a[i + 1]); else A.faccia(a[i], a[i + 1], b.ids[i + 1], b.ids[i]) })
      // i muri di pietra: fra due passi dello stesso tipo
      let da = W.i.length; const volta = (s) => { if (s > 0) for (let i = da; i < W.i.length; i += 3) [W.i[i + 1], W.i[i + 2]] = [W.i[i + 2], W.i[i + 1]]; da = W.i.length } // da un lato le facce nascono al rovescio: senza girarle il muro si fa ombra da solo e resta nero al sole
      for (const [l, { s, tipo, diff }] of lati.entries()) {
        const t = tipo[k]; if (t !== tipo[k - 1]) continue
        const u0 = prima.lungo / 3.2, u1 = lungo / 3.2, py = y0[k - 1]
        const P = (j, d, dy) => { const [a, b] = su(j, s, m + d); return [a, (j === k ? y : py) + dy, b] }
        const Q = (a, b, c, d, va, vb, tinta = BIANCO, M = W) => M.quad(a, b, c, d, [u0, va], [u1, va], [u1, vb], [u0, vb], tinta)
        // le lastre della copertina: pezzi veri da mezzo metro abbondante, ognuno col suo sbalzo, il filo smussato e la fuga
        const lastre = (h0, h1, da, a, dietro) => {
          const A0 = P(k - 1, da, h0), A1 = P(k, da, h1), B0 = P(k - 1, a, h0), B1 = P(k, a, h1), n = Math.max(1, Math.round(Math.hypot(A1[0] - A0[0], A1[2] - A0[2]) / 0.72)), tagli = Array.from({ length: n + 1 }, (_, i) => (i + (i && i < n ? 0.36 * (caso(k * 3.1 + i, id + s) - 0.5) : 0)) / n), L = Math.hypot(A1[0] - A0[0], A1[2] - A0[2]) || 1
          for (let i = 0; i < n; i++) {
            const c = caso(k * 7.3 + i, id * 5 + s), e = 0.007 / L, t0 = tagli[i] + e, t1 = tagli[i + 1] - e, esce = 0.03 * (c - 0.4), alza = 0.014 * (caso(c, 3) - 0.5), v = 40 + Math.floor(c * 50), K = SCURO.clone().multiplyScalar(0.84 + 0.36 * caso(c, 9)), larga = a - da
            const X = (t, d, dy) => { const f = (d - da) / larga; return [0, 1, 2].map((q) => (A0[q] + (A1[q] - A0[q]) * t) * (1 - f) + (B0[q] + (B1[q] - B0[q]) * t) * f + (q === 1 ? dy + alza : 0)) }
            const F = [[da - esce + 0.012, -0.085], [da - esce, -0.070], [da - esce + 0.002, 0.0], [da - esce + 0.018, 0.018], ...(dietro ? [[a - 0.015, 0.018], [a, 0.002], [a, -0.085]] : [[a, 0.024]])], uv = (t, j) => [(prima.lungo + (lungo - prima.lungo) * t) / 3.2, v + j * 0.06]
            for (let j = 0; j + 1 < F.length; j++) W.quad(X(t0, ...F[j]), X(t1, ...F[j]), X(t1, ...F[j + 1]), X(t0, ...F[j + 1]), uv(t0, j), uv(t1, j), uv(t1, j + 1), uv(t0, j + 1), K)
            const f0 = F[1], f1 = F[2], g0 = [a, F.at(-1)[1] > 0 ? -0.06 : -0.07], g1 = [a, 0.01]; for (const t of [t0, t1]) W.quad(X(t, ...f0), X(t, ...g0), X(t, ...g1), X(t, ...f1), [0, v], [larga / 3.2, v], [larga / 3.2, v + 0.06], [0, v + 0.06], K) // i fianchi, dentro la fuga
            W.quad(X(t0, ...F[0]), X(t1, ...F[0]), X(t1, da + 0.09, -0.085), X(t0, da + 0.09, -0.085), uv(t0, 0), uv(t1, 0), uv(t1, 1), uv(t0, 1), K) // il sotto dello sbalzo
          }
        }
        // la neve sulla copertina: mucchi portati dal vento, alti dove si sono fermati e pietra nuda dove ha soffiato; i due orli vanno per conto loro
        const cuscino = (h0, h1, da, a, dietro) => {
          const L = lungo - prima.lungo, n = Math.max(1, Math.round(L / 0.45)), seme = id * 41 + s * 13, onda = (x, q) => { const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return caso(i, seme + q) * (1 - w) + caso(i + 1, seme + q) * w }
          const testa = (j) => (tipo[j - 1] === t && tipo[j + 1] === t && ok[j - 1] && ok[j + 1] ? 1 : 0), m0 = testa(k - 1), m1 = testa(k), A0 = P(k - 1, 0, h0), A1 = P(k, 0, h1), B0 = P(k - 1, 1, h0), B1 = P(k, 1, h1)
          const fila = (i) => { const q = i / n, l = prima.lungo + L * q, colma = (0.62 * onda(l * 0.31, 1) + 0.38 * onda(l * 0.93, 2) - 0.30) * 2, fine = 0.10 * (onda(l * 3.1, 3) - 0.5), capo = m0 + (m1 - m0) * q, alta = Math.max(-0.03, Math.min(0.23, 0.17 * colma + fine) * Math.min(1, capo * 1.6) - 0.03 * (1 - capo)), pieno = Math.sqrt(Math.max(0, Math.min(1, alta / 0.12)))
            const x0 = da + 0.02 + 0.15 * onda(l * 0.7, 4) * (1.25 - pieno) + 0.07 * onda(l * 2.3, 5), x1 = a - (dietro ? 0 : 0.02 + 0.16 * onda(l * 0.6, 6) * (1.25 - pieno) + 0.06 * onda(l * 2.7, 7)), cima = 0.30 + 0.3 * onda(l * 0.8, 8)
            return [[0, 0], [0.02, 0.34], [0.09, 0.70], [cima * 0.6, 0.94], [cima, 1], [0.76, 0.82], [0.93, 0.42], [1, 0]].map(([u, f], j) => { const d = x0 + (x1 - x0) * u, y = 0.004 + (alta > 0 ? f * alta * (1 + 0.22 * (onda(l * 4.3 + j * 7.7, 9) - 0.5)) : alta) + dietro * u * u, c = 0.93 + 0.07 * f; return A.punto(...[0, 1, 2].map((z) => (A0[z] + (A1[z] - A0[z]) * q) * (1 - d) + (B0[z] + (B1[z] - B0[z]) * q) * d + (z === 1 ? y : 0)), 0.8 + 0.15 * u, l / 6, { r: NEVE.r * c, g: NEVE.g * c, b: NEVE.b }) }) }
          let era = prima.neve?.[l]?.A === A && prima.neve[l].t === t ? prima.neve[l].ids : fila(0); for (let i = 1; i <= n; i++) { const ora = fila(i); for (let j = 0; j + 1 < ora.length; j++) if (s > 0) A.faccia(era[j], ora[j], ora[j + 1], era[j + 1]); else A.faccia(era[j], era[j + 1], ora[j + 1], ora[j]); era = ora } neve[l] = { A, t, ids: era }
        }
        if (t === 'valle') {
          const giu = [k - 1, k].map((j) => Math.max(-9, Math.min(-0.4, q.suolo(...su(j, s, m + 1.3)) - y0[j] - 0.5)))
          const cala = (j) => { let d = 0; while (d < 4 && tipo[j - d] === t && tipo[j + d] === t && ok[j - d] && ok[j + d]) d++; return 0.62 * Math.min(1, 0.12 + d * 0.22) }, H0 = cala(k - 1), H = cala(k) // in testa il parapetto scende e muore, non si interrompe
          Q(P(k - 1, 0.55, -0.2), P(k, 0.55, -0.2), P(k, 0.55, H), P(k - 1, 0.55, H0), 0, 0.5) // verso la strada
          Q(P(k - 1, 0.55, H0 - 0.04), P(k, 0.55, H - 0.04), P(k, 1.0, H - 0.04), P(k - 1, 1.0, H0 - 0.04), 0.62, 0.94, SCURO); lastre(H0, H, 0.485, 1.035, true) // il letto di malta e la copertina
          W.quad(P(k - 1, 1.0, H0), P(k, 1.0, H), P(k, 1.0, giu[1]), P(k - 1, 1.0, giu[0]), [u0, H0 / 1.6], [u1, H / 1.6], [u1, giu[1] / 1.6], [u0, giu[0] / 1.6], BIANCO) // il muro di sostegno
          cuscino(H0, H, 0.47, 1.05, 0)
        } else if (t === 'monte') {
          const wh = [k - 1, k].map((j) => alzato(diff[j]))
          Q(P(k - 1, 0.66, -0.08), P(k, 0.66, -0.08), P(k, 0.88, wh[1]), P(k - 1, 0.88, wh[0]), 0, (wh[1] + 0.08) / 1.6)
          Q(P(k - 1, 0.86, wh[0] - 0.04), P(k, 0.86, wh[1] - 0.04), P(k, 1.3, wh[1] + 0.05), P(k - 1, 1.3, wh[0] + 0.05), 0.02, 0.3, SCURO); lastre(wh[0], wh[1], 0.81, 1.12, false) // il letto di malta e la copertina
          cuscino(wh[0], wh[1], 0.80, 1.34, 0.09)
        }
        // alle estremità il muro si chiude
        const prima2 = tipo[k - 2] !== t || !ok[k - 2]
        if ((t === 'valle' || t === 'monte') && (prima2 || tipo[k + 1] !== t || !ok[k + 1])) {
          const j = prima2 ? k - 1 : k, H = t === 'valle' ? 0.62 * 0.34 : alzato(diff[j]), d0 = t === 'valle' ? 0.5 : 0.7, B0 = t === 'valle' ? Math.max(-9, Math.min(-0.4, q.suolo(...su(j, s, m + 1)) - y0[j] - 0.5)) : -0.2
          W.quad(P(j, d0, B0), P(j, d0 + 0.5, B0), P(j, d0 + 0.5, H), P(j, d0, H), [0, B0 / 1.6], [0.16, B0 / 1.6], [0.16, H / 1.6], [0, H / 1.6], SCURO)
        }
        volta(s)
      }
    }
    // le paline da neve sulla statale, gli steccati in paese
    for (const [l, { s, tipo }] of lati.entries()) {
      if (['aperto', 'piazza', 'marciapiede', 'varco'].includes(tipo[k])) continue
      if (main && k % 6 === l * 3) q.palo(...su(k, s, m + (tipo[k] === 'valle' ? 0.75 : tipo[k] === 'monte' ? 0.6 : 0.95)), y - 0.1)
      else if (!main && valle && tipo[k] === 'piano' && tipo[k - 1] === 'piano' && ok[k - 1] && caso(Math.floor(k / 9), id * 3 + s) > 0.55 && ![0, 0.25, 0.5, 0.75, 1].some((t) => { const [a, b] = su(k - 1, s, m + 1.75), [c, d] = su(k, s, m + 1.75); return q.varco?.(a + (c - a) * t, b + (d - b) * t) })) q.steccato(su(k - 1, s, m + 1.75), su(k, s, m + 1.75))
    }
    prima = { asf, bordi, lungo, A, neve }
  }
}
