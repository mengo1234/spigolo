// Le armi e i mezzi del mondo vivo: scolpiti in Blender (strumenti/armi.py), qui prendono i materiali. Nessuna marca vera.
// Assi: la canna guarda −z, y in su, l'origine è nel pugno destro. Unità: metri. Una maglia per materiale, ombre delle fessure sui vertici.
import * as THREE from 'three'
import { intervalli, legaGradini } from './gradini-armi.js'
import { Banco } from './attrezzi.js'
import { FATTE, fatta, mobili } from './armi-fatte.js'
import { cruscotto, manometro, pelleElicottero, pelleMotoslitta, similpelle } from './pelli-mezzi.js'
import { GLSL_FUOCO, grana as tramaViva } from './spari.js'
import { GLSL_ARIA } from './luce.js'
import { GOCCE, lente, superficie } from './superfici-armi.js'

const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); f(x, w, h); return c }
const trama = (c, colore = false, u = 1, v = u) => { const t = new THREE.CanvasTexture(c); if (colore) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); t.anisotropy = 8; return t }
/** Da un'altezza (grigi) alla mappa delle normali. */
function rilievo(c, forza) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, H = (x, y) => d[(((y + h) % h) * w + (x + w) % w) * 4] / 255
  return tela(w, h, (x) => { const I = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = (H(i - 1, j) - H(i + 1, j)) * forza, b = (H(i, j + 1) - H(i, j - 1)) * forza, l = Math.hypot(a, b, 1), k = (j * w + i) * 4; I.data[k] = (a / l * 0.5 + 0.5) * 255; I.data[k + 1] = (-b / l * 0.5 + 0.5) * 255; I.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; I.data[k + 3] = 255 } x.putImageData(I, 0, 0) })
}

// ───────── Le trame, disegnate una volta: noce fiammato, betulla, zigrinatura a rombi, incisioni, neve, cuoio
function legno(fondo, vena, chiaro, fiamma, seme) {
  return tela(1024, 512, (x, W, H) => {
    x.fillStyle = fondo; x.fillRect(0, 0, W, H); const s = (n) => caso(n + seme * 97)
    const riga = (y0, k, col, alfa, largo) => { x.strokeStyle = col; x.globalAlpha = alfa; x.lineWidth = largo; x.beginPath(); for (let u = 0; u <= W; u += 8) { const a = u / W * 6.2832, n1 = 46 * Math.exp(-(((u - 330) / 95) ** 2)) * Math.exp(-(((y0 - 210) / 90) ** 2)) * Math.sign(y0 - 210), y = y0 + 9 * Math.sin(a + k) + 5 * Math.sin(2 * a + k * 1.7) + n1; x[u ? 'lineTo' : 'moveTo'](u, y) } x.stroke() }
    for (let i = 0; i < 26; i++) riga(s(i) * H, s(i + 7) * 6, i % 2 ? vena : chiaro, 0.1 + 0.16 * s(i + 3), 10 + 34 * s(i + 5)) // le bande larghe
    for (let i = 0; i < 230; i++) riga(s(i + 50) * H, s(i + 9) * 6, i % 4 ? vena : chiaro, 0.07 + 0.22 * s(i + 70), 0.5 + 1.7 * s(i + 90))
    if (fiamma) for (let i = 0; i < 46; i++) { const u = s(i + 200) * W, l = 20 + 46 * s(i + 210), g = x.createLinearGradient(u, 0, u + l, 0); g.addColorStop(0, 'rgba(255,214,150,0)'); g.addColorStop(0.5, `rgba(255,214,150,${fiamma * (0.4 + s(i + 220))})`); g.addColorStop(1, 'rgba(255,214,150,0)'); x.globalAlpha = 1; x.fillStyle = g; x.save(); x.transform(1, 0, 0.35 * (s(i) - 0.5), 1, 0, 0); x.fillRect(u - 20, 0, l + 40, H); x.restore() } // il marezzo che cambia con la luce
    x.fillStyle = vena; for (let i = 0; i < 4200; i++) { x.globalAlpha = 0.12 + 0.3 * s(i + 11); x.fillRect(s(i + 300) * W, s(i + 4600) * H, 4 + 15 * s(i + 5), 0.7 + 0.5 * s(i)) } x.globalAlpha = 1 // i pori
  })
}
const rombi = () => tela(256, 256, (x, W) => { const I = x.createImageData(W, W), n = 8; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const u = Math.abs((((i / W * n + j / W * n) % 1) + 1) % 1 - 0.5) * 2, v = Math.abs((((i / W * n - j / W * n) % 1) + 1) % 1 - 0.5) * 2, h = Math.min(1 - u, 1 - v), k = (j * W + i) * 4, g = 255 * Math.min(1, h * 1.7) * 0.85; I.data[k] = I.data[k + 1] = I.data[k + 2] = g; I.data[k + 3] = 255 } x.putImageData(I, 0, 0) })
const riccioli = () => tela(512, 512, (x, W) => { // girali d'acanto incisi, inventati
  x.fillStyle = '#b8b8b8'; x.fillRect(0, 0, W, W); x.lineCap = 'round'; const voluta = (cx, cy, r, v, f) => { for (const [c, w] of [['#303030', 5], ['#f4f4f4', 1.6]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let t = 0; t < 4.4 * Math.PI; t += 0.12) { const q = r * (1 - t / (4.6 * Math.PI)); x[t ? 'lineTo' : 'moveTo'](cx + Math.cos(t * v + f) * q + (c === '#f4f4f4' ? 1.5 : 0), cy + Math.sin(t * v + f) * q + (c === '#f4f4f4' ? 1.5 : 0)) } x.stroke() } for (let k = 0; k < 7; k++) { const a = f + k * 0.75 * v, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; x.strokeStyle = '#3a3a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * r * 0.5, py + Math.sin(a) * r * 0.2, px + Math.cos(a + 0.5 * v) * r * 0.55, py + Math.sin(a + 0.5 * v) * r * 0.55); x.stroke() } }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) voluta(64 + i * 128, 64 + j * 128, 44, (i + j) % 2 ? 1 : -1, i * 1.3 + j)
  for (let i = 0; i < 1600; i++) { x.fillStyle = caso(i) > 0.5 ? '#8c8c8c' : '#dedede'; x.fillRect(caso(i + 1) * W, caso(i + 2) * W, 1.4, 1.4) }
})
const grana = (n, a, b, w = 256, lungo = 1) => tela(w, w, (x) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) { const g = 128 + (caso(i) - 0.5) * a; x.fillStyle = `rgb(${g},${g},${g})`; const r = b * (0.4 + caso(i + 3)); x.beginPath(); x.ellipse(caso(i + 5) * w, caso(i + 9) * w, r * lungo, r, 0, 0, 7); x.fill() } })
const tessuto = () => tela(128, 128, (x) => { x.fillStyle = '#777'; x.fillRect(0, 0, 128, 128); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { x.fillStyle = (i + j) % 2 ? '#aaa' : '#555'; x.fillRect(i * 4, j * 4, 3, 3) } })

/** Gli spigoli vivi si lucidano con l'uso: dove la superficie gira stretta (la curvatura, dal pezzo che si sta disegnando) il colore va verso il metallo nudo, a chiazze. L'ombra delle fessure si stringe: era una macchia larga. */
function consumato(m, nudo, forza = 1, lucido = 0.3) {
  const c = new THREE.Color(nudo); m.onBeforeCompile = (s) => {
    s.uniforms.uNudo = { value: new THREE.Vector4(c.r, c.g, c.b, forza) }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPu=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPu; uniform vec4 uNudo; float vivoS;
      float hU(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float nU(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hU(i),hU(i+vec3(1,0,0)),f.x),mix(hU(i+vec3(0,1,0)),hU(i+vec3(1,1,0)),f.x),f.y),mix(mix(hU(i+vec3(0,0,1)),hU(i+vec3(1,0,1)),f.x),mix(hU(i+vec3(0,1,1)),hU(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#ifdef USE_COLOR_ALPHA\n diffuseColor.rgb*=mix(1.,pow(vColor.r,1.3),.62);\n#elif defined(USE_COLOR)\n diffuseColor.rgb*=mix(1.,pow(vColor.r,1.3),.62);\n#endif
      { vec3 a=dFdx(vNormal), b=dFdy(vNormal), p=dFdx(vPu), q=dFdy(vPu); float k=sqrt((dot(a,a)+dot(b,b))/max(1e-12,dot(p,p)+dot(q,q))), px=sqrt(max(dot(p,p),dot(q,q)));
        vivoS=smoothstep(70.,380.,k)*smoothstep(.0030,.0007,px)*smoothstep(.22,.55,nU(vPu*85.)*.6+nU(vPu*310.)*.4)*uNudo.w; diffuseColor.rgb=mix(diffuseColor.rgb,uNudo.rgb,vivoS*.75);
        diffuseColor.rgb*=.93+.14*nU(vPu*42.); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n roughnessFactor=mix(clamp(roughnessFactor+(nU(vPu*60.)-.5)*.14,.04,1.),${lucido.toFixed(2)},vivoS*.7);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,max(metalnessFactor,.8),vivoS);')
  }
  m.customProgramCacheKey = () => 'consumato' + lucido; return m
}

/** Il freddo addosso alle armi: x = brina 0–1, y = neve posata sopra 0–1. Una manopola sola per tutte. */
export const GELO = { value: new THREE.Vector2(0, 0) }
/** Quanta brina e quanta neve vuole il tempo che fa. ora 0–24, addosso: la neve sulle persone (nevicata.js). Di notte e all'alba gela, a mezzogiorno resta solo nelle fessure in ombra. */
export function geloDi(ora = 12, addosso = 0, caldo = false) { if (caldo) return [0, 0]; const sole = Math.max(0, Math.sin((ora - 6.5) / 11 * Math.PI)) * (ora > 6.5 && ora < 17.5 ? 1 : 0); return [Math.min(1, 0.72 - 0.60 * sole + 0.2 * addosso), Math.min(0.8, addosso * 0.85)] }
/** A ogni quadro: la brina cresce in un paio di minuti, al caldo se ne va in venti secondi. mosso: quanto scuoti l'arma, che fa cadere la neve. Quella che si scioglie resta a gocce (GOCCE). */
export function gela(dt, ora, addosso, caldo = false, mosso = 0) { const g = GELO.value, [b, posa] = geloDi(ora, addosso, caldo), n = posa * (1 - 0.6 * Math.min(1, mosso)); g.x += (b - g.x) * (1 - Math.exp(-dt / (b > g.x ? 45 : 7))); g.y += (n - g.y) * (1 - Math.exp(-dt / (n > g.y ? 25 : 4))); if (b < g.x && g.x < 0.004) g.x = 0; if (n < g.y && g.y < 0.004) g.y = 0; const w = caldo ? Math.min(1, (g.x + g.y) * 2.5) : Math.min(0.7, addosso * 0.7); GOCCE.value += (w - GOCCE.value) * (1 - Math.exp(-dt / (w > GOCCE.value ? 6 : 25))); if (w < 0.004 && GOCCE.value < 0.004) GOCCE.value = 0; return g }
/** La brina cresce a cristalli dalle fessure e sulle facce in alto; la neve si posa solo dove l'arma guarda in su. Con GELO a zero il ramo si salta. */
function gelata(m) {
  const prima = m.onBeforeCompile, chiave = m.customProgramCacheKey?.() ?? ''
  m.onBeforeCompile = (s, r) => {
    prima?.call(m, s, r); s.uniforms.uGelo = GELO
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp,vGn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp=position; vGn=normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGp,vGn; uniform vec2 uGelo; float geloS;
      float hG(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float nG(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hG(i),hG(i+vec3(1,0,0)),f.x),mix(hG(i+vec3(0,1,0)),hG(i+vec3(1,1,0)),f.x),f.y),mix(mix(hG(i+vec3(0,0,1)),hG(i+vec3(1,0,1)),f.x),mix(hG(i+vec3(0,1,1)),hG(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <roughnessmap_fragment>', `geloS=0.; if(uGelo.x+uGelo.y>0.){ vec3 gn=normalize(vGn); float g=nG(vGp*90.)*.5+nG(vGp*260.)*.3+nG(vGp*900.)*.2, su=gn.y*.5+.5, om=1.;
        #if defined(USE_COLOR_ALPHA)||defined(USE_COLOR)
        om=vColor.r;
        #endif
        float b=smoothstep(.95,.35,om)*.35+su*.55, br=smoothstep(1.02-uGelo.x*.75,1.32-uGelo.x*.75,b+g*.75)*(.75+.25*nG(vGp*1500.)), ne=smoothstep(.62,.86,gn.y+(g-.5)*.9)*smoothstep(1.-uGelo.y,1.25-uGelo.y,g+.25);
        geloS=max(br*.55,ne); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),geloS); }
        #include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.82,geloS);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor*=1.-geloS;')
  }
  m.userData.gelata = true; m.customProgramCacheKey = () => chiave + 'gelo'; return m
}
/** Il legno che ha lavorato: unto e scuro dove si impugna, righe chiare, botte sugli spigoli. */
function vissuto(base, seme) {
  return tela(1024, 512, (x, W, H) => {
    x.drawImage(base, 0, 0); const s = (n) => caso(n + seme * 53)
    for (let i = 0; i < 16; i++) { const a = s(i) * W, b = s(i + 20) * H, q = 40 + 90 * s(i + 40), g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, 'rgba(24,11,4,.30)'); g.addColorStop(1, 'rgba(24,11,4,0)'); x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2) }
    x.lineCap = 'round'; for (let i = 0; i < 90; i++) { const a = s(i + 100) * W, b = s(i + 200) * H, l = 8 + 46 * s(i + 300) ** 2, d = (s(i + 400) - 0.5) * 1.3; x.strokeStyle = i % 3 ? `rgba(206,160,108,${0.10 + 0.22 * s(i + 500)})` : 'rgba(20,9,3,.35)'; x.lineWidth = 0.5 + 0.9 * s(i + 600); x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(d) * l, b + Math.sin(d) * l); x.stroke() }
  })
}

/** La vernice nel serbatoio: sopra il pelo si taglia, dentro si vede la superficie (le facce di dietro fanno da pelo), sul vetro resta il velo che cola. */
function vernicePiena() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xff2f7a, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2, side: THREE.DoubleSide })
  const U = (m.userData.U = { uPelo: { value: new THREE.Vector4(0.13, 0, 0, 0) }, uOnda: { value: new THREE.Vector2(0, 0) } }) // quota, pendenza x, pendenza z, velo · ampiezza e fase dell'increspatura
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLp; uniform vec4 uPelo; uniform vec2 uOnda; uniform mat3 normalMatrix; float peloS;
      float hL(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float nL(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(hL(i),hL(i+vec2(1,0)),f.x),mix(hL(i+vec2(0,1)),hL(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float su=vLp.y-(uPelo.x+dot(vLp.xz,uPelo.yz)+uOnda.x*sin(vLp.x*95.+uOnda.y)*cos(vLp.z*80.-uOnda.y*.7)), an=atan(vLp.z,vLp.x), cola=.42+.24*sin(an*3.+1.)+.18*sin(an*5.+2.6)+.10*sin(an*9.+.7);  peloS=0.;
        if(su>0.){ float qu=su/max(1e-4,uPelo.w*(.06+.40*cola)); if(!gl_FrontFacing||qu>1.) discard; peloS=.3+.4*qu; } else if(!gl_FrontFacing) peloS=1.;`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        if(peloS>.75) normal=normalize(normalMatrix*vec3(-uPelo.y-uOnda.x*95.*cos(vLp.x*95.+uOnda.y),1.,-uPelo.z)); `)
      .replace('#include <color_fragment>', '#include <color_fragment>\n if(peloS>.75) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.10); else if(peloS>.25) diffuseColor.rgb=mix(diffuseColor.rgb*.94,vec3(1.),(peloS-.3)*.55); else { float ve=nL(vec2(atan(vLp.z,vLp.x)*5.+nL(vLp.xy*60.)*1.6,vLp.y*34.)); diffuseColor.rgb*=.70+.42*ve; }\n { float bo=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.); if(peloS<.75) diffuseColor.rgb*=1.-.45*bo; }')
  }
  m.customProgramCacheKey = () => 'verniceL'; return m
}

let M = null
/** I materiali, per nome come escono dal modellatore. `vertexColors` porta l'ombra delle fessure. */
export function materiali() {
  if (M) return M
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), fis = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o }), N = (t, k) => ({ normalMap: t, normalScale: new THREE.Vector2(k, k) })
  const noce = trama(legno('#5d3216', '#1f0f06', '#8f5628', 0.045, 1), true, 1.15, 1), betulla = trama(legno('#d2a56a', '#91602f', '#f0d6a4', 0.05, 2), true, 1.15, 1), R = trama(rilievo(rombi(), 3.2), false, 16, 11), fine = trama(rilievo(grana(5200, 90, 1.1, 256, 9), 0.7), false, 5, 9)
  const cuoio = trama(rilievo(grana(2600, 120, 3), 1.2), false, 10, 8), buccia = trama(rilievo(grana(5200, 90, 1.5), 0.8), false, 7, 7), cristalli = trama(rilievo(grana(5200, 160, 2.2), 1.6), false, 8, 6), inciso = trama(rilievo(riccioli(), 2.6), false, 2.2, 2.2)
  M = {
    noce: fis({ map: noce, roughness: 0.44, clearcoat: 0.42, clearcoatRoughness: 0.34, ...N(fine, 0.25) }), ebano: fis({ color: 0x17100c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    noce_v: consumato(fis({ map: trama(vissuto(noce.image, 3), true, 1.15, 1), roughness: 0.55, clearcoat: 0.22, clearcoatRoughness: 0.45, ...N(fine, 0.35) }), 0xb98552, 0.85, 0.6), vetro_t: fis({ color: 0xe8eef0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.2, depthWrite: false, vertexColors: false }), vernice_l: vernicePiena(), vernice_c: fis({ color: 0xff2f7a, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }), plastica: fis({ color: 0xa81a14, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
    zigrino: std({ map: noce, color: 0xb59a88, roughness: 0.7, ...N(R, 1.1) }), zigrino_b: std({ map: betulla, color: 0xbfae98, roughness: 0.7, ...N(R, 1) }), zigrino_n: std({ color: 0x17191c, roughness: 0.72, ...N(R, 1.1) }), zigrino_f: std({ color: 0xaab0b6, metalness: 0.9, roughness: 0.4, ...N(R, 0.9) }),
    betulla: fis({ map: betulla, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.24, ...N(fine, 0.2) }),
    brunito: consumato(std({ color: 0x4b4f56, metalness: 0.86, roughness: 0.36, ...N(fine, 0.22) }), 0xaeb6bd), scuro: consumato(std({ color: 0x15171a, metalness: 0.55, roughness: 0.46, ...N(buccia, 0.18) }), 0x8d9399, 0.8), acciaio: consumato(std({ color: 0xbfc5cb, metalness: 0.96, roughness: 0.24, ...N(fine, 0.2) }), 0xf2f5f7, 0.6, 0.18), argento: std({ color: 0xc9c5b8, metalness: 0.92, roughness: 0.3 }), inciso: std({ color: 0xc6c1b2, metalness: 0.9, roughness: 0.33, ...N(inciso, 0.9) }), ottone: std({ color: 0xc9973f, metalness: 0.95, roughness: 0.24 }), rame: std({ color: 0xb8653a, metalness: 0.95, roughness: 0.3 }),
    nero: std({ color: 0x0f1113, roughness: 0.55 }), polimero: consumato(std({ color: 0x2f3338, roughness: 0.55, ...N(buccia, 0.5) }), 0x4a4e54, 0.5, 0.5), gomma: std({ color: 0x17181a, roughness: 0.88, ...N(buccia, 0.6) }), cuoio: std({ color: 0x5b3216, roughness: 0.66, ...N(cuoio, 0.6) }), tessuto: std({ color: 0x16181c, roughness: 0.95, ...N(trama(rilievo(tessuto(), 1.4), false, 20, 14), 0.8) }), corda: std({ color: 0x1b1c1f, roughness: 0.95 }), cartone: std({ color: 0xb98a55, roughness: 0.92 }), carta: std({ color: 0xc31f2c, roughness: 0.62 }),
    lente: fis({ color: 0x081022, roughness: 0.03, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.9, iridescenceIOR: 1.7, emissive: 0x1a0f3c, emissiveIntensity: 0.35, vertexColors: false }), lente_r: fis({ color: 0x07140f, roughness: 0.03, metalness: 0.35, clearcoat: 1, iridescence: 0.7, vertexColors: false }), buio: new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 1, side: THREE.DoubleSide }),
    rosso: fis({ color: 0xc4161f, roughness: 0.3, clearcoat: 0.7 }), azzurro: fis({ color: 0x1597aa, roughness: 0.3, clearcoat: 0.7, side: THREE.DoubleSide }), vernice: consumato(fis({ color: 0x1596a8, roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.12, ...N(buccia, 0.05), side: THREE.DoubleSide }), 0xc9ced2, 0.8), giallo: consumato(fis({ color: 0xf5b51c, roughness: 0.34, clearcoat: 0.6 }), 0xd8d2c0, 0.6), bianco_v: consumato(fis({ color: 0xe9edf0, roughness: 0.34, clearcoat: 0.7 }), 0xb7bcc0, 0.5),
    neve: std({ color: 0xf5f9ff, roughness: 0.96, emissive: 0x2c4468, emissiveIntensity: 0.25, ...N(cristalli, 0.7) }), verde: std({ color: 0x3f4c2b, roughness: 0.56, metalness: 0.3, ...N(buccia, 0.35) }), quadrante: std({ map: trama(manometro(), true), roughness: 0.4 }), scintilla: new THREE.MeshBasicMaterial({ color: 0xffc050, toneMapped: false }),
    // i mezzi: blu con la banda rossa, vetri, fari e lampeggianti
    blu: fis({ color: 0x14285a, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.08 }), rosso_v: fis({ color: 0xc01824, roughness: 0.34, clearcoat: 0.8, side: THREE.DoubleSide }), vetro: fis({ color: 0x0b1218, roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    faro: std({ color: 0xf4f7ff, roughness: 0.15, emissive: 0xdfeaff, emissiveIntensity: 0.9 }), luce_r: std({ color: 0xd01a1a, roughness: 0.25, emissive: 0xff1a10, emissiveIntensity: 0.7 }), lampeggiante: std({ color: 0x1c4cff, roughness: 0.18, emissive: 0x1f55ff, emissiveIntensity: 1.2 }),
    vetro_c: fis({ color: 0xdfe8f0, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, vertexColors: false }), arancio: std({ color: 0xff7a12, roughness: 0.25, emissive: 0xff5a00, emissiveIntensity: 0.25 }), luce_v: std({ color: 0x18b34a, roughness: 0.25, emissive: 0x10ff50, emissiveIntensity: 0.6 }), bianco_l: std({ color: 0xffffff, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.8 }),
    specchio: std({ color: 0xe6edf4, metalness: 1, roughness: 0.03, vertexColors: false }), scarico: std({ color: 0x7a6654, metalness: 0.9, roughness: 0.42, ...N(fine, 0.4) }), pala: std({ color: 0x2a2d31, roughness: 0.5, metalness: 0.15, ...N(buccia, 0.12) }), tuta_p: std({ color: 0x1c2c52, roughness: 0.92 }),
  }
  for (const n of ['noce', 'noce_v', 'ebano', 'zigrino', 'zigrino_b', 'zigrino_n', 'zigrino_f', 'betulla', 'brunito', 'scuro', 'acciaio', 'argento', 'inciso', 'ottone', 'rame', 'polimero', 'gomma', 'cuoio', 'plastica']) gelata(M[n])
  // le pelli dei mezzi sono tele grandi: si disegnano solo quando il primo mezzo arriva davvero
  const dopo = (nome, f) => Object.defineProperty(M, nome, { configurable: true, enumerable: true, get() { const v = f(); Object.defineProperty(M, nome, { value: v, enumerable: true }); return v } })
  const verniciata = (f, k) => () => { const { colore, rilievo: r } = f(); return fis({ map: trama(colore, true), roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.09, ...N(trama(rilievo(r, 1.6)), k) }) }
  dopo('pelle_m', verniciata(pelleMotoslitta, 0.6)); dopo('pelle_e', verniciata(pelleElicottero, 0.7)); dopo('sella', () => std({ color: 0x15171a, roughness: 0.62, ...N(trama(rilievo(similpelle(), 1.5)), 0.7) }))
  dopo('cruscotto', () => { const t = trama(cruscotto(), true); return std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.25, vertexColors: false }) })
  return M
}

/** Il foglio delle scritte, sedici righe: punzonature sul metallo e mascherine sulla vernice, consumate. Nomi e numeri inventati. In che punto stanno lo dice strumenti/armi.py (scritta). */
const scritte = () => tela(1024, 1024, (x, W) => {
  x.textBaseline = 'middle'; const riga = (r, t, da, a, font, col, punzone) => { const y = r * 64 + 33, m = (a - da) * W - 16; x.font = font; const k = Math.min(1, m / Math.max(1, x.measureText(t).width)); x.save(); x.translate(da * W + 8, y); x.scale(k, 1); if (punzone) { x.fillStyle = 'rgba(214,210,200,.75)'; x.fillText(t, 1.5, 2) } x.fillStyle = col; x.fillText(t, 0, 0); x.restore() }
  const P = '600 40px "Arial Narrow", Arial, sans-serif', M = '700 46px "Courier New", monospace', T = '800 46px Arial, sans-serif', nero = 'rgba(8,7,6,.92)', bianco = 'rgba(222,220,212,.88)'
  riga(0, 'SPG 3 · CAL. 12 / 70', 0, 0.66, P, nero, 1); riga(0, 'N. 04817', 0.7, 1, M, nero, 1); riga(1, 'OFFICINE DI VALQUIETA', 0, 0.8, P, nero, 1); riga(1, '◊ 7 ◊', 0.82, 1, P, nero, 1)
  riga(2, 'PRESSIONE MAX 12 BAR', 0, 0.72, T, nero); riga(3, "AGITARE PRIMA DELL'USO", 0, 0.86, T, nero); riga(5, 'CAL. 7 × 64   N. 21390', 0, 0.62, P, nero, 1); riga(6, 'CAL. 12 / 70   N. 1187', 0, 0.62, P, nero, 1); riga(7, 'PISTA 22   N. 0362', 0, 0.62, P, bianco)
  riga(8, 'TENERE LONTANO DAL VISO', 0, 0.8, T, nero); riga(9, 'SPG 9 · CAL. 9', 0, 0.62, P, bianco); riga(9, 'A 55012', 0.66, 1, M, bianco); riga(10, 'V-9 · GUARDIE', 0, 0.62, P, bianco); riga(10, 'N. 7730', 0.66, 1, M, bianco); riga(11, 'S   1   R', 0, 0.3, T, bianco); riga(12, 'ARIA 200 BAR', 0, 0.5, T, bianco)
  riga(13, 'QUOTA 3200 · ALPINA', 0, 0.66, P, nero); riga(13, 'N. 0043', 0.7, 1, M, nero); riga(14, 'CAL. 8 × 68   N. 0043', 0, 0.6, P, nero, 1)
  x.save(); x.beginPath(); x.rect(4, 260, 627, 56); x.clip(); x.fillStyle = nero; for (let i = -1; i < 16; i++) { x.beginPath(); x.moveTo(i * 44, 316); x.lineTo(i * 44 + 22, 316); x.lineTo(i * 44 + 66, 260); x.lineTo(i * 44 + 44, 260); x.fill() } x.restore()
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { const q = caso(i + 40) ** 4 * 5 + 0.5; x.globalAlpha = 0.4 + 0.6 * caso(i + 9); x.beginPath(); x.ellipse(caso(i + 1) * W, caso(i + 5000) * W, q * 2, q, 0, 0, 7); x.fill() } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over' // si sono consumate
})
let MA = null
/** I materiali delle armi: gli stessi nomi, ma con la superficie vissuta di src/superfici-armi.js. I mezzi tengono i loro. */
export function materialiArmi() {
  if (MA) return MA
  const M = materiali(), std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), fis = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o })
  const N = (m, k) => ({ normalMap: m.normalMap, normalScale: new THREE.Vector2(k, k) }), S = superficie, noce = { nudo: 0xa07a54, fondo: 0x2a1910 }, betulla = { nudo: 0xe0c08c, fondo: 0x7d5630 }, ferro = 0xb4b1ab, D = THREE.DoubleSide, fogl = scritte(), solco = (c) => tela(c.width, c.height, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.filter = 'brightness(0) blur(1.2px)'; x.drawImage(c, 0, 0); x.filter = 'none' }) // dove c'è inchiostro il metallo è scavato
  MA = Object.assign(Object.create(M), {
    scritte: std({ map: trama(fogl, true), normalMap: trama(rilievo(solco(fogl), 2.4)), normalScale: new THREE.Vector2(1, 1), roughness: 0.62, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    brunito: S(std({ color: 0x5e5b57, metalness: 0.78, roughness: 0.40 }), 'metallo', { fondo: 0xffffff, nudo: ferro, uso: [0.7, 0.8, 0.8, 0.6] }), scuro: S(std({ color: 0x353331, metalness: 0.45, roughness: 0.55 }), 'metallo', { fondo: 0x808080, nudo: 0x8b8883, uso: [0.6, 0.8, 0.65, 0.4] }),
    acciaio: S(std({ color: 0xa5a39f, metalness: 0.95, roughness: 0.43 }), 'metallo', { fondo: 0, nudo: 0xdedcd6, uso: [0.8, 1, 0.5, 1] }), argento: S(std({ color: 0xaba696, metalness: 0.92, roughness: 0.36 }), 'metallo', { fondo: 0, nudo: 0xdcd8ca, uso: [0.5, 1, 0.5, 0.3] }),
    inciso: S(std({ color: 0xaaa595, metalness: 0.9, roughness: 0.38, ...N(M.inciso, 1) }), 'metallo', { fondo: 0, nudo: 0xdcd8ca, uso: [0.5, 1, 0.5, 0.2] }), ottone: S(std({ color: 0xa87d38, metalness: 0.93, roughness: 0.34 }), 'metallo', { fondo: 0, nudo: 0xdab766, uso: [0.6, 1, 0.7, 0.7] }), rame: S(std({ color: 0x9c5836, metalness: 0.93, roughness: 0.36 }), 'metallo', { fondo: 0, nudo: 0xd08a62, uso: [0.5, 0.8, 0.6, 0.5] }),
    zigrino_f: S(std({ color: 0x8f918f, metalness: 0.9, roughness: 0.44, ...N(M.zigrino_f, 0.9) }), 'metallo', { fondo: 0, nudo: 0xd6d4ce, uso: [0.3, 1, 0.5, 0] }),
    noce: S(fis({ color: 0x744a2e, roughness: 0.46, clearcoat: 0.22, clearcoatRoughness: 0.42 }), 'legno', { ...noce, uso: [0.4, 0.6, 0.35, 0] }), noce_v: S(fis({ color: 0x64432e, roughness: 0.58, clearcoat: 0.10, clearcoatRoughness: 0.5 }), 'legno', { ...noce, uso: [0.9, 0.9, 0.9, 0] }), betulla: S(fis({ color: 0xc09461, roughness: 0.48, clearcoat: 0.2, clearcoatRoughness: 0.4 }), 'legno', { ...betulla, uso: [0.5, 0.7, 0.5, 0] }),
    zigrino: S(std({ color: 0x533626, roughness: 0.72, ...N(M.zigrino, 1.1) }), 'legno', { ...noce, uso: [0.3, 1, 0.5, 0] }), zigrino_b: S(std({ color: 0xa88256, roughness: 0.72, ...N(M.zigrino_b, 1) }), 'legno', { ...betulla, uso: [0.3, 1, 0.5, 0] }), ebano: S(fis({ color: 0x1b1310, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.35 }), 'legno', { nudo: 0x4a382c, fondo: 0x0b0706, uso: [0.6, 0.6, 0.5, 0] }),
    polimero: S(std({ color: 0x303234, roughness: 0.62, ...N(M.polimero, 0.4) }), 'stampo', { nudo: 0x5b5d5f, uso: [0.7, 0.8, 0.7, 1] }), nero: S(std({ color: 0x1b1c1d, roughness: 0.6 }), 'stampo', { nudo: 0x46484a, uso: [0.6, 0.7, 0.6, 0.7] }), gomma: S(std({ color: 0x18191a, roughness: 0.88, ...N(M.gomma, 0.5) }), 'stampo', { nudo: 0x55534f, uso: [0.5, 1, 0.8, 1] }), zigrino_n: S(std({ color: 0x17191b, roughness: 0.74, ...N(M.zigrino_n, 1.1) }), 'stampo', { nudo: 0x4b4d4f, uso: [0.3, 1, 0.7, 0] }),
    cuoio: S(std({ color: 0x54301a, roughness: 0.68, ...N(M.cuoio, 0.7) }), 'stampo', { nudo: 0xa3764c, uso: [0.8, 1, 0.9, 0.8] }), plastica: S(fis({ color: 0x74160f, roughness: 0.46, clearcoat: 0.15, clearcoatRoughness: 0.4 }), 'stampo', { nudo: 0xc4665a, uso: [0.6, 0.5, 0.5, 0.4] }),
    giallo: S(fis({ color: 0xdb9b14, roughness: 0.46, clearcoat: 0.2, clearcoatRoughness: 0.35 }), 'vernice', { nudo: 0x8e8b85, uso: [0.8, 1, 0.9, 0] }), vernice: S(fis({ color: 0x137b8a, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3, side: D }), 'vernice', { nudo: 0x8e8b85, uso: [0.8, 0.9, 0.85, 0] }), bianco_v: S(fis({ color: 0xcfd1d0, roughness: 0.44, clearcoat: 0.25, clearcoatRoughness: 0.3 }), 'vernice', { nudo: 0x8e8b85, fondo: 0x7b4a3a, uso: [0.8, 1, 0.8, 0] }),
    verde: S(std({ color: 0x3b4529, roughness: 0.62 }), 'vernice', { nudo: 0x8e8b85, fondo: 0x7b4a3a, uso: [0.8, 1, 0.9, 0] }), rosso: S(fis({ color: 0xa8161c, roughness: 0.42, clearcoat: 0.25 }), 'vernice', { nudo: 0x8e8b85, uso: [0.6, 0.8, 0.6, 0] }), azzurro: S(fis({ color: 0x147f90, roughness: 0.42, clearcoat: 0.25, side: D }), 'vernice', { nudo: 0x8e8b85, uso: [0.6, 0.8, 0.6, 0] }),
  })
  for (const n of ['brunito', 'scuro', 'acciaio', 'argento', 'inciso', 'ottone', 'rame', 'zigrino_f', 'noce', 'noce_v', 'betulla', 'zigrino', 'zigrino_b', 'ebano', 'polimero', 'nero', 'gomma', 'zigrino_n', 'cuoio', 'plastica', 'giallo', 'vernice', 'bianco_v', 'verde']) gelata(MA[n])
  return MA
}

/** Dove si consuma ogni arma: [x, y, z, raggio] in metri, nello spazio dell'arma. Le mani, la cinghia, la bocca di caricamento, il fodero: da un'arma all'altra cambia. */
const MANI = {
  cecchino: [[0, -0.018, 0.012, 0.060], [0, 0.030, -0.300, 0.075], [0, 0.070, 0.170, 0.060], [0.050, 0.024, 0.038, 0.040]],
  pompa: [[0, -0.012, 0.026, 0.062], [0, 0.018, -0.385, 0.088], [0, 0.012, -0.135, 0.060], [0.012, 0.060, -0.012, 0.045]],
}
const PER_ARMA = new Map()
/** Il materiale di un pezzo di un'arma: quello comune, con le sue zone consumate spostate nello spazio del pezzo. */
function materialeArma(nome, id, sposta, g) {
  if (nome === 'lente' || nome === 'lente_r') { const k = `${id}/${nome}`; if (!PER_ARMA.has(k)) PER_ARMA.set(k, lente(materiali()[nome].clone(), g, nome === 'lente' ? {} : { fondo: 6, tinta: 0x9a86d8 })); return PER_ARMA.get(k) }
  const M = materialiArmi(), base = M[nome] ?? M.nero, q = base.userData.superficie; if (!q || !MANI[id]) return base
  const k = `${id}/${nome}/${sposta.map((v) => v.toFixed(4))}`; if (PER_ARMA.has(k)) return PER_ARMA.get(k)
  const m = superficie(base.clone(), q[0], { ...q[1], mani: MANI[id].map(([x, y, z, r]) => [x - sposta[0], y - sposta[1], z - sposta[2], r]) }); if (base.userData.gelata) gelata(m); PER_ARMA.set(k, m); return m
}

// ───────── Dal file alla scena
const FILE = new Map(), radice = () => import.meta.env?.BASE_URL ?? '/'
const STACCA = ['caricatore', 'serbatoio'], NOMI = { vernice: 'lanciavernice' } // i pezzi che la mano porta via · nel gioco si chiama «vernice», il file no
/**
 * Il patto con la mano (src/arma-in-mano.js): i pezzi che si staccano hanno l'origine al loro centro, dove si stringono; ogni mossa ha `p` e `r` d'arrivo anche quando va a tempi;
 * quello che entra nell'arma dice da dove arriva (`da`) e dove sta infilato (`porta`), in coordinate dell'arma.
 */
export function patto({ parti, dati }) {
  const M = dati.mosse ??= {}, perni = dati.pezzi ?? {}, scosta = {}
  for (const n of STACCA) if (perni[n]) {
    const B = new THREE.Box3(); for (const [, g, p] of parti) if (p === n) { g.computeBoundingBox(); B.union(g.boundingBox) } if (B.isEmpty()) continue
    const c = B.getCenter(new THREE.Vector3()).toArray(); scosta[n] = c.map((v) => -v); perni[n] = perni[n].map((v, i) => v + c[i]); const m = M[n] ??= {}; m.porta = perni[n]; m.da = perni[n].map((v, i) => v + (m.p?.[i] ?? 0))
  }
  for (const n in M) { const m = M[n], a = m.fasi?.[0], b = m.fasi?.at(-1); if (n === 'munizione') { if (a) { m.da = a.slice(1, 4); m.porta = b.slice(1, 4) } else if (m.da) m.porta = m.da.map((v, i) => v + m.p[i]) } else if (b) { m.p = b.slice(1, 4); m.r = b.slice(4, 7) } }
  return (dati.scosta = scosta)
}
/** Scarica e scompone un modello (una volta sola). Parti: [materiale, geometria]. */
export function scarica(id, dove = 'armi') {
  if (dove === 'armi') id = NOMI[id] ?? id
  if (!FILE.has(id)) FILE.set(id, Promise.all([fetch(`${radice()}${dove}/${id}.json`).then((r) => { if (!r.ok) throw new Error(`${id}: ${r.status}`); return r.json() }), fetch(`${radice()}${dove}/${id}.bin`).then((r) => r.arrayBuffer())]).then(([T, b]) => {
    let o = 0; const leggi = (Q, n) => { const a = new Q(b, o, n); o += a.byteLength; return a }
    const parti = T.parti.map(({ m, p, v, i, g: quanti }) => {
      const q = leggi(Uint16Array, v * 4), n = leggi(Int8Array, v * 4), u = leggi(Float32Array, v * 2), I = v < 65536 ? leggi(Uint16Array, i) : leggi(Uint32Array, i); o = Math.ceil(o / 4) * 4
      const P = new Float32Array(v * 3), C = new Uint8Array(v * 4); for (let k = 0; k < v; k++) { for (let j = 0; j < 3; j++) P[k * 3 + j] = T.min[j] + q[k * 4 + j] / 65535 * T.passo[j]; C[k * 4] = C[k * 4 + 1] = C[k * 4 + 2] = q[k * 4 + 3] >> 8; C[k * 4 + 3] = 255 }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); if (quanti) { g.userData.gradini = intervalli(quanti); g.setDrawRange(0, quanti[0]) } return [m, g, p]
    })
    const punti = {}; for (const k of ['bocca', 'calcio', 'avanti', 'espelle', 'sella', 'dietro', 'mani', 'piedi', 'lampo', 'rotore', 'coda', 'faro', 'espulsione', 'manoD', 'manoS', 'presaCaricatore', 'occhio']) if (T[k]) punti[k] = new THREE.Vector3(...T[k]); for (const k of ['doppia', 'grossa', 'raggio']) punti[k] = T[k]; punti.mosse = T.mosse; punti.livello = T.livello
    patto({ parti, dati: T }); return { parti, punti, dati: T }
  }).catch((e) => { FILE.delete(id); throw e })) // senza rete si riprova la volta dopo
  return FILE.get(id)
}
/** Un triangolino per ogni materiale delle armi, con gli stessi attributi dei modelli: serve a preparare i programmi prima che un'arma arrivi in mano (armi.js). */
export const DELLE_ARMI = 'brunito acciaio buio scuro polimero zigrino_n bianco_l ottone rame ebano zigrino noce nero gomma rosso zigrino_f lente lente_r cuoio inciso argento plastica zigrino_b betulla azzurro giallo tessuto vernice bianco_v neve vetro_c quadrante scritte noce_v corda luce_r vernice_c verde vetro_t vernice_l'.split(' ')
export function provino() {
  const M = materialiArmi(), g = new THREE.BufferGeometry(), G = new THREE.Group(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(12), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(6), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(12), 4, true)); g.setIndex([0, 1, 2])
  for (const n of DELLE_ARMI) if (M[n]) { const o = new THREE.Mesh(g, materialeArma(n, 'pompa', [0, 0, 0], g)); o.receiveShadow = o.castShadow = true; G.add(o) } return G
}
/** Il gruppo pronto: compare appena il file è arrivato; in `userData` i punti che servono (bocca, calcio, avanti, espelle). */
export function modello(id, dove = 'armi') {
  if (dove === 'armi' && FATTE[id]) { const g = new THREE.Group(); g.add(fatta(id)); const pezzi = mobili(id); g.add(...Object.values(pezzi)); g.userData = { id, pezzi, raggio: FATTE[id][1], pronto: Promise.resolve(g) }; return g } // queste nascono al banco, senza file: src/armi-fatte.js
  const g = new THREE.Group(); g.userData = { id, pronto: scarica(id, dove).then(({ parti, punti, dati }) => { Object.assign(g.userData, punti); const m = dove === 'armi' ? materialiArmi() : materiali(), P = (g.userData.pezzi = { corpo: g })
    for (const [k, c] of Object.entries(dati.pezzi ?? {})) { const o = (P[k] = new THREE.Group()); o.name = k; o.position.set(...c); o.userData.casa = o.position.clone(); if (k === 'munizione') o.visible = false; g.add(o) }
    for (const [n, q, p] of parti) { const o = new THREE.Mesh(q, dove === 'armi' ? materialeArma(n, id, (dati.pezzi?.[p] ?? [0, 0, 0]).map((v, i) => v + (dati.scosta[p]?.[i] ?? 0)), q) : m[n] ?? m.nero); o.castShadow = o.receiveShadow = true; if (n === 'scritte') { o.castShadow = false; o.renderOrder = 1 } o.name = n; o.userData.condivisa = true; legaGradini(o); if (dati.scosta[p]) o.position.set(...dati.scosta[p]); (P[p] ?? g).add(o) } return g }) }
  g.userData.pronto.catch((e) => console.warn('[armi]', e)); return g
}

const _zero = new THREE.Vector3()
/**
 * Muove un pezzo del modello lungo la sua corsa: u = 0 al suo posto, 1 in fondo. Le corse (metri e radianti) escono da strumenti/armi.py con il modello, qui non si copia niente.
 * munizione: 0 = appena presentata alla bocca di caricamento, 1 = sparita dentro; si mostra e si nasconde da sé.
 */
export function muovi(g, nome, u) {
  const o = g.userData.pezzi?.[nome], q = g.userData.mosse?.[nome]; if (!o || !q) return false
  if (q.fasi) { // più tempi: [u, x, y, z, rx, ry, rz], la munizione parte da zero, gli altri dal loro posto
    const F = q.fasi; let i = 1; while (i < F.length - 1 && F[i][0] < u) i++
    const a = F[i - 1], b = F[i], k = Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))), m = (j) => a[j] + (b[j] - a[j]) * k, c = nome === 'munizione' ? _zero : o.userData.casa
    o.position.set(c.x + m(1), c.y + m(2), c.z + m(3)); o.rotation.set(m(4), m(5), m(6)); if (nome === 'munizione') o.visible = u < 1; return true
  }
  const da = (nome === 'munizione' && q.da) || o.userData.casa.toArray(), p = q.p ?? [0, 0, 0], r0 = q.r0 ?? [0, 0, 0], r = q.r ?? r0
  o.position.set(da[0] + p[0] * u, da[1] + p[1] * u, da[2] + p[2] * u); if (q.r0) o.rotation.set(r0[0] * (1 - u), r0[1] * (1 - u), r0[2] * (1 - u)); else o.rotation.set(r[0] * u, r[1] * u, r[2] * u)
  if (nome === 'munizione') o.visible = u < 1; return true
}

const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _g = new THREE.Vector3()
/**
 * La vernice di un lanciavernice: pieno 0–1 e colore; a ogni quadro il pelo cerca l'orizzonte in ritardo, come una cosa densa, e le scosse lo fanno ondeggiare.
 * Ogni arma ha la sua tinta e il suo livello: i due materiali si copiano la prima volta.
 */
export function vernicia(g, { pieno, colore, dt = 0 } = {}) {
  const S = g.userData.pezzi?.serbatoio, L = g.userData.livello; if (!S || !L) return false
  let V = g.userData.vernice
  if (!V) { V = g.userData.vernice = { pieno: 1, x: 0, z: 0, vx: 0, vz: 0, onda: 0, fase: 0, prima: null, v: new THREE.Vector3(), M: [] }; g.traverse((o) => { if (o.name === 'vernice_l' || o.name === 'vernice_c') { const m = o.material.clone(); if (o.name === 'vernice_l') { const P = o.material.userData.U; m.dispose(); const n = vernicePiena(); n.userData.U.uPelo.value.copy(P.uPelo.value); V.U = n.userData.U; o.material = n; V.M.push(n); return } else { m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey } o.material = m; V.M.push(m) } }) }
  if (colore !== undefined) for (const m of V.M) m.color.set(colore)
  if (pieno !== undefined) V.pieno = Math.min(1, Math.max(0, pieno))
  if (dt > 0) {
    S.updateWorldMatrix(true, false); _p.setFromMatrixPosition(S.matrixWorld); const a = _g.set(0, 9.8, 0)
    if (V.prima) { const vx = (_p.x - V.prima.x) / dt, vy = (_p.y - V.prima.y) / dt, vz = (_p.z - V.prima.z) / dt, k = (q) => Math.max(-14, Math.min(14, q / dt)); if (V.mossa) a.add(_v.set(k(vx - V.v.x), k(vy - V.v.y) * 0.5, k(vz - V.v.z))); V.v.set(vx, vy, vz); V.mossa = true } else V.prima = new THREE.Vector3()
    V.prima.copy(_p); a.applyQuaternion(S.getWorldQuaternion(_q).invert()); const giu = Math.max(2.5, Math.abs(a.y)), tx = Math.max(-1.6, Math.min(1.6, -a.x / giu)), tz = Math.max(-1.6, Math.min(1.6, -a.z / giu))
    for (let t = dt; t > 1e-5; t -= 1 / 120) { const h = Math.min(t, 1 / 120); V.vx += ((tx - V.x) * 95 - V.vx * 6.5) * h; V.vz += ((tz - V.z) * 95 - V.vz * 6.5) * h; V.x += V.vx * h; V.z += V.vz * h }
    V.onda += (Math.min(1, (Math.abs(V.vx) + Math.abs(V.vz)) * 0.22) - V.onda) * Math.min(1, dt * 5); V.fase += dt * 9
  }
  V.U.uPelo.value.set(L[0] + (L[1] - L[0]) * V.pieno, V.x, V.z, V.pieno > 0.001 ? 0.05 : 0.02); V.U.uOnda.value.set(0.0011 * V.onda, V.fase); return true
}
const _v = new THREE.Vector3()

// ───────── I bossoli e la vampa
/** Bossolo: d = 'cartuccia' (plastica rossa e fondello) o 'bossolo' d'ottone. Centrato, lungo y. */
export function bossolo(d) {
  const m = materiali(), B = new Banco()
  if (d === 'cartuccia') { B.metti(new THREE.CylinderGeometry(0.0095, 0.0095, 0.048, 12, 1, true), m.rosso, 0, 0.008, 0); B.metti(new THREE.CylinderGeometry(0.0102, 0.0102, 0.018, 12), m.ottone, 0, -0.024, 0) } else B.metti(new THREE.LatheGeometry([[0, -0.028], [0.0062, -0.028], [0.0062, -0.024], [0.0058, 0.012], [0.0042, 0.018], [0.0042, 0.028]].map(([r, y]) => new THREE.Vector2(r, y)), 12), m.ottone)
  const g = B.monta(new THREE.Group()); g.traverse((o) => { if (o.isMesh) o.geometry.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(o.geometry.attributes.position.count * 3).fill(255), 3, true)) }); return g
}
/**
 * La vampa: una stella di fronte e tre getti di fianco, mossi dalla stessa grana, diversi a ogni colpo; dura tre fotogrammi e copre, così si vede
 * anche sulla neve al sole. userData.accendi(misura) e passo(dt); chi la mostra e basta (i carabinieri) la vede ripartire da sola.
 */
export function vampa() {
  const Q = [], D = [], A = []; for (const [tipo, x, z, l, w] of [[0, 0, 0, 0, 0.52], [1, 0, -1, 1.15, 0.21], [1, 0.62, -0.78, 0.58, 0.14], [1, -0.62, -0.78, 0.58, 0.14]]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { Q.push(a, b, 0); D.push(x * l, 0.04 * l, z * l, w); A.push(tipo, Q.length * 0.37) }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', Q, 3], ['getto', D, 4], ['quale', A, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k))
  const U = { uN: { value: tramaViva() }, uEta: { value: 1 }, uSeme: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `attribute vec4 getto; attribute vec2 quale; uniform float uEta; varying vec3 vU; void main(){ vU=vec3(position.xy,quale.x); if(uEta>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; } vec4 o=modelViewMatrix*vec4(0.,0.,0.,1.); float k=length(modelViewMatrix[0].xyz), apre=.72+.4*sqrt(uEta);
      if(quale.x<.5){ o.xy+=position.xy*getto.w*k*apre; o.xyz*=1.-min(.3,.05/length(o.xyz)); } else { vec3 b=(modelViewMatrix*vec4(getto.xyz*apre,1.)).xyz, a=o.xyz, c=mix(a,b,position.x*.5+.5), l=cross(b-a,-c); float q=length(l); o.xyz=c+(q>1e-5?l/q:vec3(0.,1.,0.))*position.y*getto.w*k; } gl_Position=projectionMatrix*o; }`,
    fragmentShader: `${GLSL_ARIA} ${GLSL_FUOCO} varying vec3 vU; uniform sampler2D uN; uniform float uEta,uSeme; void main(){ float i, n;
      if(vU.z<.5){ float r=length(vU.xy), an=atan(vU.y,vU.x)/6.28318; float p=texture2D(uN,vec2(an*.5+uSeme,.2+uSeme*3.)).a; p=smoothstep(.30,.85,p); n=texture2D(uN,vec2(an+uSeme,r*.35-uEta*.2)).g; float R=mix(.30,1.,p*p); i=max(1.-r/R,0.)*(.35+.75*n)+1.1*exp(-r*r*30.)+.22*exp(-r*r*5.)*(1.-r); }
      else { float x=vU.x*.5+.5, w=mix(.35,1.,sin(3.14159*pow(x,.6))); n=texture2D(uN,vec2(x*.55-uEta*.35+uSeme,vU.y*.16+uSeme*2.)).r; float f=texture2D(uN,vec2(vU.y*.12+uSeme,x*.4)).a; float n2=texture2D(uN,vec2(x*1.3-uEta*.6+uSeme*4.,vU.y*.34+uSeme)).g; i=pow(max(0.,1.-abs(vU.y)/w),1.35)*(1.35-1.25*x)*(.35+.9*n+.55*n2)+(f-.5)*.35*(1.-x); i*=smoothstep(0.,.05,x+.03); }
      i=clamp(i*(1.-uEta*.75),0.,1.4); float a=smoothstep(0.,.80,i); a*=a*.35+.65; if(a<.01) discard; vec3 c=mix(vec3(1.,.50,.17),vec3(1.,.74,.36),smoothstep(.10,.48,i)); c=mix(c,vec3(1.,.95,.82),smoothstep(.38,.92,i)); gl_FragColor=vec4(fuoco(c*(1.+1.1*smoothstep(.5,1.1,i)))*a,a*mix(.45,.95,smoothstep(.1,.7,i))); /* il gas è trasparente e sfuma: niente contorno */ }` })
  const G = new THREE.Mesh(g, m); G.frustumCulled = false; G.renderOrder = 6; let mano = false, visto = -1e9, nato = 0; const nuova = () => { U.uSeme.value = Math.random() }
  G.userData.accendi = (misura, lungo = 1) => { mano = true; G.scale.set(misura, misura, misura * lungo); G.rotation.z = Math.random() * 6.28; nuova(); U.uEta.value = 0 }; G.userData.passo = (dt) => { mano = true; if (U.uEta.value < 1) U.uEta.value += dt / 0.052 }
  G.onBeforeRender = () => { if (mano) return; const t = performance.now(); if (t - visto > 120) { nato = t; nuova() } visto = t; U.uEta.value = Math.min(0.9, (t - nato) / 60) }
  G.visible = false; return G
}
