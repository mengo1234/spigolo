// I volti di chi incontri: le due teste vere del gioco (Rocketbox, licenza MIT) diventano persone diverse, e parlano.
// Si cambiano la forma (vertici), il colore (nel pixel, senza immagini nuove) e quello che cresce: barba, baffi, trecce, cappelli.
// Bocca, palpebre, sguardo e sopracciglia sono deformazioni della stessa maglia: costano come una testa ferma.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const gob = (d, w) => Math.exp(-((d / w) ** 2)), misto = (a, b, t) => a + (b - a) * t
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

/** Le mosse del viso, nell'ordine dei bersagli. */
export const MOSSE = { apri: 0, stretta: 1, sorriso: 2, broncio: 3, palpebre: 4, sopracciglia: 5, rabbia: 6, guardaX: 7, guardaY: 8 }
const BOCCA = 1.6141, OCCHIO = [0.0325, 1.6862, 0.0945], RAGGIO = 0.0178, CARDINE = [1.655, 0.012]

/** Quanto un punto della testa segue la mandibola. u, v: i pixel della foto, che dicono a quale pezzo della bocca appartiene. */
function mandibola(x, y, z, u, v, base) {
  const a = Math.abs(x), dolce = 1 - liscio(1.594, 1.634, y), k = liscio(0.015, 0.0275, a); let secca = y < BOCCA ? 1 : 0
  if (u < 215 && v > 614) {
    const centro = v > 749 && v < 914
    if (centro && u > 75 && u < 141 && !(v > 800 && v < 863 && u < 100)) return 0 // denti di sopra
    if (centro && u < 100) return 1 // denti di sotto e lingua
    if (u > 130 && v > 840) return 1 - liscio(1.604, 1.624, y) // la gola
    if (u > 60 && u < 85) return 1
    return misto(u < 58 ? 0 : 1, dolce, k) // l'interno delle labbra
  }
  const d = Math.abs(u - 512); if (d < 45 && Math.abs(v - 414) < 3) secca = v > (base === 'tu' ? 414.3 : 413.3) + (base === 'tu' ? 0.2 : 1.1) * liscio(16, 31, d) ? 1 : 0
  const davanti = liscio(-0.02, 0.05, z), collo = liscio(1.545, 1.578, y + 0.35 * Math.max(0, z - 0.07))
  return misto(z > 0.095 ? secca : dolce, dolce, k) * davanti * collo
}

/** La forma di una persona: { largo, mento, mascella, naso, guance, occhi, labbra, fronte }, tutto attorno a zero. */
function sagoma(p, F) {
  const a = Math.abs(p.x), s = Math.sign(p.x), viso = liscio(0.02, 0.08, p.z), y = p.y
  const giu = 1 - liscio(1.575, 1.65, y), su = liscio(1.555, 1.585, y)
  p.x *= 1 + (F.largo ?? 0) * su
  p.x *= 1 + (F.mascella ?? 0) * giu * su * liscio(-0.01, 0.04, p.z)
  p.y -= (F.mento ?? 0) * gob(y - 1.577, 0.022) * viso; p.z += (F.mento ?? 0) * 0.6 * gob(y - 1.582, 0.016) * viso
  const n = gob(p.x, 0.016) * liscio(0.108, 0.13, p.z) * gob(y - 1.648, 0.022)
  p.z += (F.naso ?? 0) * n; p.x += s * (F.narici ?? 0) * gob(a - 0.013, 0.007) * gob(y - 1.638, 0.009) * viso; p.y -= (F.gobba ?? 0) * 0.4 * n; p.z += (F.gobba ?? 0) * gob(p.x, 0.012) * gob(y - 1.668, 0.012) * viso
  const g = gob(a - 0.052, 0.022) * gob(y - 1.638, 0.024) * viso
  p.x += s * (F.guance ?? 0) * g; p.z += (F.guance ?? 0) * 0.7 * g
  p.z += (F.fronte ?? 0) * gob(y - 1.712, 0.016) * viso * (1 - liscio(0.05, 0.075, a))
  const l = gob(p.x, 0.024) * gob(y - BOCCA, 0.0125) * liscio(0.108, 0.122, p.z); p.z += (F.labbra ?? 0) * l; p.y += Math.sign(y - BOCCA) * (F.labbra ?? 0) * 0.55 * l * liscio(0, 0.004, Math.abs(y - BOCCA))
  p.y -= (F.borse ?? 0) * gob(a - 0.033, 0.016) * gob(y - 1.668, 0.008) * viso; p.y -= (F.cala ?? 0) * gob(a - 0.055, 0.02) * gob(y - 1.61, 0.022) * viso // le guance di chi ha i suoi anni
}

const GEO = new Map()
/** La testa con le sue mosse, una volta per persona. `da` = la geometria già pronta di Atleta (con l'attributo `mano`). */
function testa(chi, da) {
  let g = GEO.get(chi.id); if (g) return g
  g = da.clone(); const P = g.attributes.position, U = g.attributes.uv, n = P.count, F = chi.forma ?? {}, T = Array.from({ length: 9 }, () => new Float32Array(n * 3)), p = V(), q = V()
  const occhio = (i) => U.getX(i) < 0.36 && U.getY(i) > 0.82 && U.getX(i) > 0.19, dentro = (i) => U.getX(i) < 0.21 && U.getY(i) > 0.6
  const sposta = (k, i, x, y, z) => { T[k][i * 3] += x; T[k][i * 3 + 1] += y; T[k][i * 3 + 2] += z }
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(P, i)
    if (P.getY(i) < 1.5) continue
    const s = Math.sign(p.x) || 1, a = Math.abs(p.x), { x, y, z } = p
    if (occhio(i)) { // il bulbo gira attorno al suo centro; per angoli piccoli basta una retta
      const cx = s * OCCHIO[0], dx = x - cx, dy = y - OCCHIO[1], dz = z - OCCHIO[2], c = Math.cos(0.4) - 1, d = Math.sin(0.4)
      sposta(MOSSE.guardaX, i, dx * c * 0.4 + dz * d, 0, -dx * d * 0.6); sposta(MOSSE.guardaY, i, 0, dy * c * 0.4 + dz * d * 0.8, -dy * d * 0.5)
      if (F.occhi) { p.set(cx + dx * (1 + F.occhi), OCCHIO[1] + dy * (1 + F.occhi), z + F.occhi * 0.004); P.setXYZ(i, p.x, p.y, p.z) }
      continue
    }
    const d = dentro(i), w = mandibola(x, y, z, U.getX(i) * 1024, U.getY(i) * 1024, chi.base)
    if (w > 0) { const t = 0.27 * w, c = Math.cos(t), m = Math.sin(t), dy = y - CARDINE[0], dz = z - CARDINE[1]; sposta(MOSSE.apri, i, 0, dy * c - dz * m - dy, dy * m + dz * c - dz) }
    if (!d) {
      const viso = liscio(0.02, 0.08, z), bocca = gob(y - BOCCA, 0.017) * gob(x, 0.034) * liscio(0.09, 0.115, z), angolo = gob(a - 0.027, 0.013) * gob(y - BOCCA, 0.015) * viso
      sposta(MOSSE.stretta, i, -x * 0.42 * bocca, (y - BOCCA) * 0.25 * bocca, 0.009 * bocca)
      const zigomo = gob(a - 0.045, 0.018) * gob(y - 1.643, 0.018) * viso
      sposta(MOSSE.sorriso, i, s * (0.0085 * angolo + 0.002 * zigomo), 0.0075 * angolo + 0.0045 * zigomo, -0.004 * angolo + 0.0035 * zigomo)
      const labbro = y > BOCCA - 0.0012 && w < 0.5 ? gob(y - BOCCA - 0.002, 0.012) * gob(x, 0.026) * liscio(0.1, 0.118, z) : 0 // chi ride scopre i denti di sopra
      sposta(MOSSE.sorriso, i, 0, 0.0052 * labbro, 0.0008 * labbro); sposta(MOSSE.apri, i, 0, 0.0022 * labbro, 0)
      sposta(MOSSE.broncio, i, -s * 0.001 * angolo, -0.0075 * angolo + 0.002 * gob(x, 0.02) * gob(y - 1.606, 0.008) * viso, 0.0025 * gob(x, 0.018) * gob(y - 1.606, 0.008) * viso)
      const cigli = gob(y - 1.708, 0.013) * liscio(0.07, 0.1, z)
      sposta(MOSSE.sopracciglia, i, 0, 0.0075 * cigli * gob(a - 0.035, 0.03), 0.001 * cigli)
      sposta(MOSSE.rabbia, i, -s * 0.004 * cigli * gob(a - 0.016, 0.013), -0.0085 * cigli * gob(a - 0.017, 0.018) + 0.0025 * cigli * gob(a - 0.05, 0.012), 0.0035 * cigli * gob(a - 0.013, 0.012))
      // le palpebre scendono seguendo il bulbo
      const ex = a - OCCHIO[0], ey = y - OCCHIO[1]
      if (Math.abs(ex) < 0.024 && ey > -0.014 && ey < 0.024 && z > 0.088) {
        const k = gob(ex, 0.021), su = ey > -0.0008
        const dy = su ? -liscio(0.0135, 0.0045, ey) * (ey + 0.0052) * k : 0.0022 * k * liscio(-0.014, -0.005, ey), y1 = ey + dy, r = RAGGIO + 0.0016, zz = OCCHIO[2] + Math.sqrt(Math.max(0, r * r - ex * ex - y1 * y1))
        sposta(MOSSE.palpebre, i, 0, dy, su ? Math.max(0, zz - z) * liscio(0.0135, 0.0045, ey) * k : 0)
      }
    }
    q.copy(p); sagoma(q, F); if (F.occhi && !d) { const w2 = gob(a - OCCHIO[0], 0.02) * gob(y - OCCHIO[1], 0.012) * liscio(0.085, 0.1, z); q.y += (y - OCCHIO[1]) * F.occhi * w2; q.x += s * (a - OCCHIO[0]) * F.occhi * w2 }
    P.setXYZ(i, q.x, q.y, q.z)
  }
  g.computeBoundingSphere(); g.morphTargetsRelative = true; g.morphAttributes = { position: T.map((t) => new THREE.BufferAttribute(t, 3)) }
  GEO.set(chi.id, g); return g
}

// ───────── Il disegno del viso nel pixel: capelli, pelle, barba, rughe, trucco. Le coordinate sono i pixel della foto (1024).
const NEVE = { barba: (x, y) => { // la stessa funzione in GLSL qui sotto: dove cresce la barba
  const d = Math.abs(x - 512), alto = d < 46 ? 440 : d < 100 ? 440 - (d - 46) * 1.0 : d < 190 ? 386 - (d - 100) * 0.62 : 330 - (d - 190) * 0.3
  return Math.min(liscio(alto - 14, alto + 14, y), 1 - liscio(520, 575, y)) * (1 - liscio(150, 232, d))
}, baffi: (x, y) => { const d = Math.abs(x - 512), c = 391 + d * d * 0.0036, t = 8 - d * 0.07; return (1 - liscio(t, t + 9, Math.abs(y - c))) * (1 - liscio(48, 74, d)) * liscio(0, 5, d + 1.5) } }
const DISEGNO = /* glsl */`
uniform vec3 uPelle,uCapelli,uBarba,uTrucco,uIride; uniform vec4 uSegni; // uSegni: rughe, barba dipinta, baffi dipinti, trucco
float vg(float d,float w){ d/=w; return exp(-d*d); }
float vh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y); }
float doveBarba(vec2 q){ float d=abs(q.x-512.), a=d<46.?440.:d<100.?440.-(d-46.):d<190.?386.-(d-100.)*.62:330.-(d-190.)*.3;
  return min(smoothstep(a-14.,a+14.,q.y),1.-smoothstep(520.,575.,q.y))*(1.-smoothstep(150.,232.,d)); }
float doveBaffi(vec2 q){ float d=abs(q.x-512.), c=391.+d*d*.0036, t=8.-d*.07; return (1.-smoothstep(t,t+9.,abs(q.y-c)))*(1.-smoothstep(48.,74.,d)); }
vec3 dipingi(vec3 c, vec2 q){
  if(q.y>640. && q.x<370.){ // occhio: iride del suo colore; il resto (denti, lingua) resta com'è
    float r=distance(q,vec2(268.5,953.)); if(r<120. && q.x>205.){ float i=smoothstep(20.,16.,r)*smoothstep(5.5,8.,r); c=mix(c*1.08,uIride*(.35+3.2*dot(c,vec3(.33))),i); c*=mix(1.,.5,smoothstep(26.,70.,r)); }
    return c; }
  float l=dot(c,vec3(.3,.59,.11)), d=abs(q.x-512.);
  float ovale=length(vec2(d/172.,(q.y-345.)/(q.y<345.?205.:240.)));
  float peli=smoothstep(.86,1.06,ovale)*smoothstep(.27,.13,l)*(1.-smoothstep(440.,520.,q.y));
  float cigli=vg(q.y-258.+(d-70.)*(d-70.)*-.0022,13.)*smoothstep(14.,30.,d)*(1.-smoothstep(118.,132.,d)), scuri=cigli*smoothstep(.34,.16,l);
  // la pelle: tinta, e meno ombra di barba per chi non ce l'ha
  float liscia=max(0.,-uSegni.y); if(liscia>0.){ float w=doveBarba(q+vec2(0.,20.))*liscia+doveBaffi(q)*liscia; vec3 media=vec3(.52,.27,.185)*mix(1.,.72,smoothstep(470.,560.,q.y)); c=mix(c,media*(.8+.4*l/.33),clamp(w,0.,1.)*.75); }
  vec3 p=c*uPelle;
  float dp=abs(d-128.); p=mix(p,p*vec3(1.12,.8,.76),.5*vg(d-118.,46.)*vg(q.y-368.,36.)+.45*vg(d,20.)*vg(q.y-345.,20.)); // guance e naso arrossati dal freddo
  float R=uSegni.x; if(R>0.){ float o=4.*sin(q.x*.03); float s=vg(q.y-188.-o,3.4)+vg(q.y-210.+o,3.6)+vg(q.y-231.-o*.6,3.2); s*=1.-smoothstep(70.,118.,d);
    s+=.9*vg(d-13.-(q.y-262.)*.06,3.)*vg(q.y-258.,17.); // fra le sopracciglia
    for(int i=0;i<3;i++){ float k=float(i)-1.; s+=.7*vg((q.y-292.)-k*(d-128.)*.42-k*3.,2.2)*smoothstep(118.,128.,d)*(1.-smoothstep(150.,172.,d)); } // zampe di gallina
    float nl=d-(48.+(q.y-372.)*.62); s+=1.15*vg(nl,4.5)*smoothstep(362.,382.,q.y)*(1.-smoothstep(428.,452.,q.y)); // dal naso alla bocca
    s+=.7*vg(q.y-314.-abs(d-71.)*-.14,3.4)*(1.-smoothstep(28.,44.,abs(d-71.))); p*=1.-clamp(s,0.,1.2)*.42*R; p=mix(p,vec3(dot(p,vec3(.33))),.12*R); p*=1.-.1*R*vn(q*.09); }
  float T=uSegni.w; if(T>0.){ float bocca=smoothstep(1.,.72,length(vec2(d/53.,(q.y-411.)/(q.y<411.?15.:17.)))); p=mix(p,uTrucco*(.6+1.5*l),bocca*.72*T);
    float oc=length(vec2((d-71.)/33.,(q.y-289.)/15.)); p*=1.-.55*T*vg(oc-1.,.16)*step(q.y,292.); }
  vec3 h=uCapelli*(.42+l*8.5);
  p=mix(p,h,peli); p=mix(p,uCapelli*(.5+l*2.2),clamp(scuri*1.15,0.,1.)*.92);
  float g=.55+.45*vn(q*vec2(.9,.16)), b=clamp(doveBarba(q)*max(0.,uSegni.y),0.,1.), m=clamp(doveBaffi(q)*uSegni.z,0.,1.);
  p=mix(p,uBarba*g*(.55+l),clamp(b*(.65+.5*g),0.,1.)); p=mix(p,uBarba*g*(.5+l),clamp(m*(.7+.5*g),0.,1.));
  return p; }
`
const colore = (c) => new THREE.Color(c)

function unisciVolto(m, chi, taglio) {
  const U = { uPelle: { value: V(...(chi.pelle ?? [1, 1, 1])) }, uCapelli: { value: colore(chi.capelli ?? '#3a2a1e') }, uBarba: { value: colore(chi.barba?.colore ?? chi.baffi?.colore ?? chi.capelli ?? '#3a2a1e') }, uTrucco: { value: colore(chi.trucco ?? '#b0434a') }, uIride: { value: colore(chi.iride ?? '#6d8a93') },
    uSegni: { value: new THREE.Vector4(chi.rughe ?? 0, chi.barba ? chi.barba.fitta ?? 1 : -(chi.liscia ?? 0), chi.baffi ? 1 : chi.barba ? 0.9 * (chi.barba.fitta ?? 1) : 0, chi.trucco ? 1 : 0) }, uTaglio: { value: V(...(taglio ?? [9, 0, 0])) } }
  const prima = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    prima(s, r); Object.assign(s.uniforms, U)
    const giu = (q) => q.replaceAll('1.592+.108*', '1.545+.075*') // lo scaldacollo sta sotto il mento: chi parla ha la bocca e la mandibola libere
    s.vertexShader = giu(s.vertexShader); s.fragmentShader = giu(s.fragmentShader).replace('#include <common>', '#include <common>\nuniform vec3 uTaglio;' + DISEGNO)
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=dipingi(diffuseColor.rgb,vMapUv*1024.); float cute=1.;\nif(vMapUv.x<.196&&vMapUv.y>.6&&vB.z>.03&&vB.y>1.575&&vB.y<1.65) discard;\nif(vB.y>uTaglio.x-uTaglio.y*(vB.z+.02)-uTaglio.z*smoothstep(.02,-.05,vB.z)) discard;') // sotto il cappello i capelli non si disegnano: non possono bucarlo
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{ vec2 q=vMapUv*1024.; if(distance(q,vec2(268.5,953.))<60.) roughnessFactor=.09; else if(q.y<640.) roughnessFactor=mix(max(roughnessFactor,.46),.4,vg(abs(q.x-512.),60.)*vg(q.y-412.,14.)); }')
  }
  m.customProgramCacheKey = () => 'volto'; m.needsUpdate = true
}

// ───────── Quello che cresce: gusci sottili di peli attorno alla pelle
const GUSCI = new Map()
function guscio(chi, tipo, geo, n, lungo) {
  const k = `${chi.id}:${tipo}`; let g = GUSCI.get(k); if (g) return g
  const I = geo.index, U = geo.attributes.uv, P = geo.attributes.position, dove = NEVE[tipo], w = new Float32Array(U.count)
  for (let i = 0; i < U.count; i++) { const x = U.getX(i) * 1024, y = U.getY(i) * 1024; w[i] = y < 640 && P.getY(i) > 1.55 ? dove(x, y) : 0 }
  const buoni = []; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (Math.max(w[a], w[b], w[c]) > 0.02) buoni.push(a, b, c) }
  const capi = [...new Set(buoni)], nuovo = new Map(capi.map((v, i) => [v, i])), m = capi.length
  g = new THREE.BufferGeometry()
  for (const nome of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight', 'mano']) { const A = geo.attributes[nome]; if (!A) continue; const s = A.itemSize, T = new A.array.constructor(m * n * s); for (let q = 0; q < n; q++) capi.forEach((v, i) => { for (let j = 0; j < s; j++) T[(q * m + i) * s + j] = A.array[v * s + j] }); g.setAttribute(nome, new THREE.BufferAttribute(T, s, A.normalized)) }
  const h = new Float32Array(m * n * 2); for (let q = 0; q < n; q++) capi.forEach((v, i) => { h[(q * m + i) * 2] = (q + 1) / n; h[(q * m + i) * 2 + 1] = w[v] }); g.setAttribute('guscio', new THREE.BufferAttribute(h, 2))
  g.morphTargetsRelative = true; g.morphAttributes = { position: geo.morphAttributes.position.map((A) => { const T = new Float32Array(m * n * 3); for (let q = 0; q < n; q++) capi.forEach((v, i) => { for (let j = 0; j < 3; j++) T[(q * m + i) * 3 + j] = A.array[v * 3 + j] }); return new THREE.BufferAttribute(T, 3) }) }
  const idx = []; for (let q = 0; q < n; q++) for (const v of buoni) idx.push(q * m + nuovo.get(v)); g.setIndex(idx); g.userData.lungo = lungo
  GUSCI.set(k, g); return g
}
function pelo(tinta, lungo, tipo) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, side: THREE.DoubleSide }), U = { uTinta: { value: colore(tinta) }, uLungo: { value: lungo } }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 guscio; uniform float uLungo; varying vec2 vG; varying vec2 vQ;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vG=guscio; vQ=uv*1024.; float cr=uLungo*smoothstep(0.,.9,guscio.y)*guscio.x; transformed+=normal*cr*.55; transformed.y-=cr*${tipo === 'baffi' ? '.35' : '.75'}; transformed.z+=cr*.12; ${tipo === 'baffi' ? 'transformed.x+=sign(position.x)*cr*.8;' : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uTinta; varying vec2 vG,vQ;
float ph(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }`)
      .replace('#include <color_fragment>', `
        vec2 q=vQ*vec2(.62,.4)+vec2(sin(vQ.y*.07+vG.x*1.4)*1.6,0.), c=floor(q); float r=ph(c), d=length(fract(q)-.5);
        if(r*.75+.25<vG.x*1.02 || d>.62-.42*vG.x || vG.y<.1+.55*r*vG.x) discard;
        diffuseColor.rgb=uTinta*(.42+.62*vG.x)*(.72+.5*ph(c+7.));`)
  }
  m.customProgramCacheKey = () => `pelo${tipo}`; return m
}

// ───────── I cappelli e i capelli lunghi: stanno nel gruppo della testa, come il casco
const dipinta = (g, tinta) => { g = g.index ? g.toNonIndexed() : g; const c = colore(tinta), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
/** Una calotta a coste sul cranio: `giu` = fin dove scende, davanti e dietro. */
function calotta({ alto = 0.108, tinta, orlo, coste = 0.014, davanti = 0.02, dietro = -0.052, largo = 0, pompon = null, gonfio = 0 }) {
  const N = 96, M = 22, P = [], C = [], I = [], a1 = colore(tinta), a2 = colore(orlo ?? tinta), w = new THREE.Color()
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const a = Math.PI + i / N * Math.PI * 2, fuori = Math.cos(a), basso = misto(dietro, davanti, liscio(-0.7, 0.75, fuori)), t = j / M, ph = t * Math.PI / 2, risvolto = t < 0.24 ? 1 : 0
    const y = misto(basso, alto, Math.sin(ph)), larg = Math.cos(ph) ** 0.62, c = 1 + coste * (Math.cos(a * 40) > 0 ? 1 : -0.4) * larg, f = (1 + gonfio * Math.sin(Math.PI * t)) * c * (risvolto ? 1.045 + 0.018 * Math.sin(t / 0.24 * Math.PI) : 1) * (1 + largo)
    P.push(Math.sin(a) * 0.0895 * larg * f, y, -fuori * 0.1135 * larg * f + 0.006 * larg); w.copy(risvolto ? a2 : a1).multiplyScalar(0.86 + 0.14 * (Math.cos(a * 40) > 0 ? 1 : 0)); C.push(w.r, w.g, w.b)
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; I.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal, a = V(), b = V(); for (let j = 0; j <= M; j++) { const p = j * (N + 1); a.fromBufferAttribute(n, p).add(b.fromBufferAttribute(n, p + N)).normalize(); n.setXYZ(p, a.x, a.y, a.z); n.setXYZ(p + N, a.x, a.y, a.z) } } // senza cucitura
  const out = [g.toNonIndexed()]
  if (pompon) for (let i = 0; i < 60; i++) { const y = 1 - 2 * (i + 0.5) / 60, r = Math.sqrt(1 - y * y), a = i * 2.39996, k = 0.027 + 0.006 * caso(i); out.push(dipinta(new THREE.IcosahedronGeometry(0.0115, 1).translate(k * r * Math.cos(a), alto + 0.022 + k * y, k * r * Math.sin(a) - 0.004), pompon)) }
  return out.map((q) => { q.deleteAttribute('uv'); return q })
}
const pezzo = (g, tinta, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => dipinta(g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))), tinta)
/** Il berretto con la visiera: divisa (rigido, con la fascia) o da lavoro. */
function visiera({ tinta, fascia, falda = '#15181d', rigido = false, stella = null }) {
  const P = []
  const prof = rigido ? [[1, -0.012], [1.01, 0.03], [1.02, 0.034], [1.17, 0.06], [1.19, 0.066], [1.06, 0.076], [0.4, 0.08], [0.001, 0.08]] : [[1.0, -0.02], [1.025, 0], [1.03, 0.025], [1.0, 0.045], [0.92, 0.063], [0.78, 0.078], [0.55, 0.089], [0.28, 0.094], [0.001, 0.095]]
  const L = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * 0.1, y + 0.012)), 48).scale(1, 1, 1.2)
  if (rigido) { const p = L.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.05) p.setY(i, p.getY(i) + 0.13 * -p.getZ(i)) ; L.computeVertexNormals() }
  P.push(dipinta(L, tinta)); if (fascia) P.push(dipinta(new THREE.LatheGeometry([[1.025, 0.004], [1.04, 0.01], [1.04, 0.032], [1.025, 0.038]].map(([r, y]) => new THREE.Vector2(r * 0.1, y)), 48).scale(1, 1, 1.2), fascia))
  const F = new THREE.CylinderGeometry(1, 1, 0.004, 40, 1, false, Math.PI - 1.12, 2.24), p = F.attributes.position // la falda: uno spicchio che scende in avanti
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, -z), k = r < 0.5 ? 0.9 : 1, l = 0.046 * Math.cos(a * 1.3); p.setXYZ(i, Math.sin(a) * (0.1 * k + (r < 0.5 ? 0 : l * 0.35)), p.getY(i) + 0.002 - (r < 0.5 ? 0 : l * 0.5), -Math.cos(a) * (0.118 * k) - (r < 0.5 ? 0 : l)) } F.computeVertexNormals()
  P.push(dipinta(F, falda)); if (stella) P.push(pezzo(new THREE.CircleGeometry(0.0115, 20), stella, 0, 0.058, -0.131, -0.35, Math.PI, 0))
  const M = new THREE.Matrix4().compose(V(0, 0.012, 0.004), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0, 0)), V(0.905, 1, 0.93)); return P.map((g) => g.applyMatrix4(M)) // un filo indietro: gli occhi si vedono
}
/** Capelli lunghi sciolti sulla nuca, a ciocche. */
function chioma({ tinta, lunga = 0.26, ampia = 1.9 }) {
  const N = 150, M = 16, P = [], C = [], I = [], c0 = colore(tinta), w = new THREE.Color()
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const t = j / M, u = i / N * 2 - 1, a = u * ampia, ciocca = Math.sin(i * 0.52 + t * 1.6) * 0.5 + Math.sin(i * 0.21 + 2 - t) * 0.5, filo = caso(i), orlo = liscio(0.72, 1, Math.abs(u)), r = 1 + 0.1 * liscio(0.1, 0.55, t) - 0.07 * liscio(0.7, 1, t) + 0.055 * ciocca * (0.35 + t) + 0.02 * (filo - 0.5) - 0.13 * orlo * (0.4 + 0.6 * t) - 0.15 * liscio(-0.018, 0.012, 0.03 - lunga * t + 0.02 * Math.cos(a) - misto(-0.052, 0.02, liscio(-0.7, 0.75, -Math.cos(a)))), giu = lunga * (1 - 0.3 * u * u - 0.09 * Math.abs(ciocca) - 0.07 * filo)
    P.push(Math.sin(a) * 0.098 * r, 0.03 - giu * t + 0.02 * Math.cos(a), Math.cos(a) * 0.112 * r * (1 - 0.14 * t) + 0.012 * Math.sin(t * 3)); w.copy(c0).multiplyScalar((0.42 + 0.55 * (0.5 + 0.5 * ciocca) + 0.5 * filo) * (0.7 + 0.3 * liscio(0, 0.3, t))); C.push(w.r, w.g, w.b)
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; I.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return [g.toNonIndexed()]
}
/** La treccia, da dietro l'orecchio fin sul petto. */
function treccia({ tinta, lato = 1, nodi = 13, elastico = '#b3161d' }) {
  const c = new THREE.CatmullRomCurve3([V(lato * 0.074, -0.03, 0.05), V(lato * 0.1, -0.09, 0.02), V(lato * 0.108, -0.17, -0.045), V(lato * 0.1, -0.27, -0.1), V(lato * 0.094, -0.37, -0.115)]), out = []
  for (let i = 0; i < nodi; i++) for (const s of [-1, 1]) { const t = (i + (s > 0 ? 0.5 : 0)) / nodi, p = c.getPointAt(Math.min(1, t)), d = c.getTangentAt(Math.min(1, t)), r = 0.0205 * (1 - 0.35 * t), g = new THREE.SphereGeometry(1, 10, 8).scale(r * 0.72, r * 1.25, r * 0.7), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), s * 0.62))
    out.push(dipinta(g.applyMatrix4(new THREE.Matrix4().compose(p.addScaledVector(V(1, 0, 0.3).normalize(), s * r * 0.42), q, V(1, 1, 1))), colore(tinta).multiplyScalar(0.86 + 0.28 * caso(i * 2 + s)))) }
  const f = c.getPointAt(1); out.push(dipinta(new THREE.SphereGeometry(0.0135, 10, 8).scale(1, 0.6, 1).translate(f.x, f.y, f.z), elastico), dipinta(new THREE.ConeGeometry(0.014, 0.05, 10).rotateX(Math.PI).translate(f.x, f.y - 0.03, f.z), tinta)); return out
}
/** Occhiali da sole a specchio, o da vista; in fronte o sul naso. */
function occhiali({ lente = '#1a1d22', montatura = '#15181d', su = false, tondi = false }) {
  const y = su ? 0.05 : -0.033, z = su ? -0.127 : -0.13, out = [], r = tondi ? 0.0215 : 0.0245
  for (const s of [-1, 1]) {
    out.push(dipinta(new THREE.TorusGeometry(r, 0.0019, 8, 26).scale(1.05, tondi ? 1 : 0.76, 1).translate(s * 0.0335, y, z), montatura)); if (lente) out.push(dipinta(new THREE.SphereGeometry(r * 1.9, 18, 10, 0, Math.PI * 2, 0, 0.55).rotateX(-Math.PI / 2).scale(1.05, tondi ? 1 : 0.76, 0.5).translate(s * 0.0335, y, z + r * 0.93), lente))
    out.push(dipinta(new THREE.CylinderGeometry(0.0019, 0.0019, 0.115, 6).rotateX(Math.PI / 2).rotateY(s * 0.1).translate(s * 0.0655, y + 0.006, z + 0.058), montatura))
  }
  out.push(dipinta(new THREE.CylinderGeometry(0.0018, 0.0018, 0.02, 6).rotateZ(Math.PI / 2).translate(0, y + 0.004, z - 0.002), montatura)); return out
}
let ARCATE = null
/** I denti: due arcate basse, nelle coordinate della testa. Quella di sotto segue la mandibola. */
function denti(da) {
  if (ARCATE) return ARCATE
  const N = 96, P = [], C = [], I = [], sotto = [], w = new THREE.Color(), smalto = colore('#efe6d6'), gengiva = colore('#8a3b3c')
  for (const giu of [0, 1]) { const inizio = P.length / 3
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= N; i++) {
      const u = i / N * 2 - 1, a = u * 1.25, dente = Math.abs(((u * 5.5 + 50 + (giu ? 0.5 : 0)) % 1) * 2 - 1), solco = dente > 0.86 ? (dente - 0.86) / 0.14 : 0, t = j / 4, r = giu ? 0.94 : 1
      const lungo = (giu ? 0.0075 : 0.0095) * (1 - 0.22 * u * u) - solco * 0.0011, y = giu ? BOCCA - 0.0105 + t * lungo : BOCCA + 0.0072 - t * lungo
      P.push(Math.sin(a) * 0.0235 * r, y, 0.0945 + Math.cos(a) * 0.0272 * r - solco * 0.0006 - (t > 0.8 ? 0.0009 : 0)); sotto.push(giu)
      w.copy(gengiva).lerp(smalto, liscio(0, 0.24, t)).multiplyScalar((1 - 0.4 * solco) * (1 - 0.5 * u * u)); C.push(w.r, w.g, w.b)
    }
    for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) { const p = inizio + j * (N + 1) + i; I.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1) }
  }
  { const S = new THREE.SphereGeometry(1, 28, 18), p = S.attributes.position, inizio = P.length / 3, buio = colore('#4a1416'), lingua = colore('#a34a4c') // il cavo della bocca, con la lingua sul fondo
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), su = y > -0.25 ? 0 : 1, l = su * liscio(0.8, 0.3, Math.abs(x)) * liscio(0.9, 0.3, z)
      P.push(x * 0.034, BOCCA - 0.001 + y * 0.0125 + l * 0.0035, 0.092 + z * 0.024); sotto.push(liscio(0.5, -0.5, y)); w.copy(buio).multiplyScalar(0.35 + 0.65 * liscio(-0.6, 0.7, z)).lerp(lingua, l * 0.8); C.push(w.r, w.g, w.b)
    }
    for (let i = 0; i < S.index.count; i += 3) { const t = [0, 1, 2].map((j) => S.index.getX(i + j)); if (t.every((v) => p.getZ(v) < 0.5 || (p.getY(v) < -0.3 && p.getZ(v) < 0.9))) I.push(...t.map((v) => v + inizio)) }
  }
  const g = new THREE.BufferGeometry(), n = sotto.length, q = da.attributes, U = q.uv, k = Array.from({ length: U.count }, (_, i) => i).find((i) => { const x = U.getX(i) * 1024, y = U.getY(i) * 1024; return x > 105 && x < 141 && y > 760 && y < 900 })
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals()
  for (const nome of ['skinIndex', 'skinWeight']) { const A = q[nome], T = new A.array.constructor(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) T[i * 4 + j] = A.array[k * 4 + j]; g.setAttribute(nome, new THREE.BufferAttribute(T, 4, A.normalized)) }
  const c = Math.cos(0.27), m = Math.sin(0.27), T = Array.from({ length: 9 }, () => new Float32Array(n * 3))
  for (let i = 0; i < n; i++) if (sotto[i]) { const dy = P[i * 3 + 1] - CARDINE[0], dz = P[i * 3 + 2] - CARDINE[1]; T[MOSSE.apri][i * 3 + 1] = (dy * c - dz * m - dy) * sotto[i]; T[MOSSE.apri][i * 3 + 2] = (dy * m + dz * c - dz) * sotto[i] }
  g.morphTargetsRelative = true; g.morphAttributes = { position: T.map((t) => new THREE.BufferAttribute(t, 3)) }; return ARCATE = g
}
const FATTI = { calotta, visiera, chioma, treccia, occhiali }
const LUCIDI = new Set(['occhiali'])

/** Dove si taglia la testa sotto il cappello: [quota davanti, pendenza, quanto scende in più dietro]. */
const TAGLIO = { calotta: [1.71, -0.34, 0], visiera: [1.727, -0.1, 0] }

/** Mette a `sciatore` (quando è pronto) la faccia di `chi`. Restituisce { mosse: Float32Array, teste: [mesh] }. */
export function daiVolto(sciatore, chi) {
  const A = sciatore.atleta; let testaM = null; A.gruppo.traverse((o) => { if (o.isSkinnedMesh && o.material.name === 'testa') testaM = o })
  const g = testa(chi, testaM.geometry); testaM.geometry = g; testaM.updateMorphTargets()
  const coperto = Object.keys(TAGLIO).find((k) => chi.addosso?.some((q) => q[0] === k)); unisciVolto(testaM.material, chi, coperto && TAGLIO[coperto])
  const teste = [testaM]
  { const m = new THREE.SkinnedMesh(denti(g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, side: THREE.DoubleSide })); m.frustumCulled = false; testaM.parent.add(m); m.bind(testaM.skeleton, testaM.bindMatrix); m.updateMorphTargets(); teste.push(m) }
  const cresce = (tipo, q, n) => { const G = guscio(chi, tipo, g, n, q.lunga), m = new THREE.SkinnedMesh(G, pelo(q.colore ?? chi.capelli, q.lunga, tipo)); m.frustumCulled = false; m.castShadow = false; testaM.parent.add(m); m.bind(testaM.skeleton, testaM.bindMatrix); m.updateMorphTargets(); teste.push(m) }
  if (chi.barba?.lunga) cresce('barba', chi.barba, 14); if (chi.baffi?.lunga) cresce('baffi', chi.baffi, 11); if (chi.barba?.lunga && !chi.baffi) cresce('baffi', { ...chi.barba, lunga: Math.min(0.012, chi.barba.lunga) }, 8)
  if (chi.addosso) {
    for (const o of [...sciatore.testa.children]) if (!chi.casco) o.visible = false
    const opachi = [], vetri = []; for (const [tipo, q] of chi.addosso) (LUCIDI.has(tipo) ? vetri : opachi).push(...FATTI[tipo](q))
    for (const [L, r, k] of [[opachi, 0.86, 0], [vetri, 0.12, 0.55]]) if (L.length) { const o = new THREE.Mesh(mergeGeometries(L.map((q) => { q.deleteAttribute('uv'); return q.index ? q.toNonIndexed() : q })), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: k, side: THREE.DoubleSide })); o.castShadow = true; sciatore.testa.add(o) }
  }
  return teste
}
