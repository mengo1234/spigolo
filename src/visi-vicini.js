// La testa da vicino della gente comune. Entro pochi metri, e per poche persone insieme, il viso cucito nel corpo lascia il posto a una testa vera (pelle fotografata, occhi, denti, ciglia, mosse del viso).
// Stessa forma da vicino e da lontano: le due teste sommano le stesse basi (visi-forme.js). Capelli, barbe, sopracciglia e cappelli restano quelli del corpo.
// Le teste sono poche e fisse, e si riusano: una maglia per testa e un disegno solo; triangoli, mosse e foto sono una volta sola per tutti. Finché una testa non è pronta resta quella di prima.
//   propone(chi, { spec, posa, riga, maglia, dist }) a ogni quadro per chi è vicino · passoVisi(dt, livello) una volta per quadro
import * as THREE from 'three'
import * as K from './persone-corpo.js'
import { visoFuori } from './sarto-fuori.js'
import { ordina, senzaViso } from './ordine-triangoli.js'
import { ombraBarba, SEGNI } from './barbe-forme.js'
import { disegnabile } from './guardia.js'
import { passoChiome } from './chiome-vicine.js'
import { crudi, numeri, prende, dietroOrecchio } from './visi-cuce.js'
import { DI, FOTO_IN_PIU } from './visi-di.js'
import { grana, segni, PEZZI, RISPOSTA, VERTICE } from './pelle-dodici.js' // la pelle è quella dei dodici: un codice solo
import { conSole } from './luce-pelle.js'
import { strati } from './pellicole.js'
import * as AD from './visi-adulti.js' // donne e anziani: foto con gli anni, rilievo e colore da vicino
const ANNI = AD.FOTO_PRONTE ? { nomi: AD.FOTO_ANNI, medie: AD.MEDIE_ANNI } : { nomi: ['f001v', 'm002v'], medie: null }

/** Quante teste insieme, fin dove (m), lato delle foto. */
// fino: da qui in qua si vede. presto: da qui si cuce, in disparte: chi cammina incontro ci mette qualche secondo, chi scia meno di uno, e la testa deve essere già pronta quando arriva. subito: file e programma si preparano appena c'è gente nel mondo, dietro al sipario
export const VISI = { ultra: { quante: 6, fino: 4.4, presto: 11, foto: 2048, subito: true }, alta: { quante: 4, fino: 4, presto: 9, foto: 1024, subito: true }, media: { quante: 2, fino: 3.4, presto: 6, foto: 512 }, leggera: { quante: 1, fino: 2.6, presto: 4, foto: 512 } }
/** Per le prove: spenti = tutti col viso cucito; subito = niente sfumatura; foto = lato delle foto della pelle al posto di quello del livello. */
export const PROVA = { spenti: false, subito: false, foto: 0 }
/** Il programma della testa vera si prepara fra lo svelto e l'intero della gente (scena.js): è corto, mentre l'intero su Windows ci mette decine di secondi. Finché aspetta, ognuno tiene il viso cucito. */
export const CODA = { aspetta: false }
/** Tocca alla testa: la lascia partire e torna quando la scheda sa disegnarla. Dopo `tetto` ms torna comunque, e subito ai livelli che la preparano solo quando c'è qualcuno vicino. */
export async function primaLaTesta(livello = 'alta', { tetto = 12000, ogni = 100 } = {}) {
  CODA.aspetta = false; if (!(VISI[livello] ?? VISI.alta).subito || PROVA.spenti) return calda
  for (const t0 = performance.now(); !calda && performance.now() - t0 < tetto;) await new Promise((f) => setTimeout(f, ogni))
  return calda
}
/** Quanto deve scendere la palpebra della testa vera per aprire l'occhio come il viso cucito (prove/due-teste.mjs). Vale dove si passa dall'uno all'altra: venendo vicino l'occhio si apre piano. */
export const PARI = (capo, apre) => (capo === 'testa_maestro' ? .28 : .06) + .4 * Math.max(0, apre - 1.35) // le due teste cucite hanno palpebre diverse; gli occhi molto grandi dei bambini piccoli si chiudono un poco di più
let soglia = 4.4 // da quanti metri si vede la testa vera, al livello di adesso
const LARGA = 14, POSTI = 16, NM = 13, LM = 512, dati = new Float32Array(LARGA * POSTI * 4), vivi = new THREE.DataTexture(dati, LARGA, POSTI, THREE.RGBAFormat, THREE.FloatType)
/** Il colore medio della guancia in ogni foto: la foto si divide per questo e si moltiplica per la pelle di ciascuno. */
const MEDIE = [[0.578, 0.292, 0.175], [0.508, 0.251, 0.154], ...(ANNI.medie ?? [[0.513, 0.275, 0.18], [0.412, 0.234, 0.165]]), ...FOTO_IN_PIU.map((q) => q.media)], FOTO = ['f001', 'm002', ...ANNI.nomi, ...FOTO_IN_PIU.map((q) => q.nome)], IRIDI = ['nocciola', 'azzurro', 'verde']
const v3 = (a) => `vec3(${a.map((x) => x.toFixed(4)).join(',')})`, mix = (a, b, t) => a + (b - a) * t, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

const COMUNE = /* glsl */`
uniform highp sampler2D viviT;
flat varying float vP; varying vec4 vE; varying vec3 vB; varying vec2 vU; varying vec3 vNg, vR; varying vec4 vS; flat varying float vCh; flat varying float vVia;
vec4 suo(int i){ return texelFetch(viviT, ivec2(i, int(vP + .5)), 0); }
// Quanto scende il collo di questa persona. Un metro in meno vuol dire «infilato nella maglia»: allora la pelle finisce tre centimetri più giù (colloVero in persone-corpo.js)
float colloG(){ float g = suo(7).x; return g < -.5 ? g + 1. : g; }
float finisce(){ float g = suo(7).x; return g < -.5 ? g + .97 : g; }
`
const VERT = /* glsl */`
attribute vec4 ext; attribute vec4 ext2; attribute vec4 oi; attribute vec4 op; attribute float mv; attribute float posto; attribute vec4 segni;
uniform highp sampler2D ossaT; uniform highp sampler2DArray mosseT;
vec3 gP; vec3 gN;
void testa(){
  vP = posto; vS = segni; vE = ext; vCh = floor(ext2.w * 255. / 40. + .5); vB = ext2.xyz; vU = uv; gP = position; gN = normal; vR = position;
  vec4 a0 = suo(0); int y = int(a0.x + .5), id = int(mv * 65535. + .5); ivec2 q = ivec2(id % ${LM}, id / ${LM});
  if (vCh < .5 || vCh > 1.5) for (int i = 0; i < ${NM}; i++) { float w = suo(8 + i / 4)[i % 4]; if (abs(w) < .004) continue; gP += w * texelFetch(mosseT, ivec3(q, i), 0).xyz; if (vCh < .5) gN += w * texelFetch(mosseT, ivec3(q, i + ${NM}), 0).xyz; }
  if (vCh < .5) { float k = smoothstep(1.526, 1.507, vR.y - finisce()); gP.xz = mix(gP.xz, vec2(0., -.015), .075 * k); } // l'orlo di sotto s'infila nel collo del corpo: prima sfumava a puntini, e fuori dal maglione si vedevano
  vec4 a = vec4(0.), b = a, c = a; for (int k = 0; k < 4; k++) if (op[k] > .003) { int o = int(oi[k] * 255. + .5) * 3; a += op[k] * texelFetch(ossaT, ivec2(o, y), 0); b += op[k] * texelFetch(ossaT, ivec2(o + 1, y), 0); c += op[k] * texelFetch(ossaT, ivec2(o + 2, y), 0); }
  { mat4 A = mat4(texelFetch(ossaT, ivec2(0, y), 0), texelFetch(ossaT, ivec2(1, y), 0), texelFetch(ossaT, ivec2(2, y), 0), vec4(0., 0., 0., 1.)), B = mat4(texelFetch(ossaT, ivec2(39, y), 0), texelFetch(ossaT, ivec2(40, y), 0), texelFetch(ossaT, ivec2(41, y), 0), vec4(0., 0., 0., 1.)); vec3 pa = (modelMatrix * (vec4(0., .95, 0., 1.) * A)).xyz, u = (modelMatrix * (vec4(0., 1.70, .02, 1.) * B)).xyz - pa, q = cameraPosition - pa; vVia = distance(q, u * clamp(dot(q, u) / dot(u, u), 0., 1.)); } // a ridosso della camera si scioglie col corpo
  vec4 p = vec4(gP, 1.);
  if (vCh > .5 && vCh < 1.5) { // l'occhio gira attorno al suo centro, che si muove con la testa
    bool d = position.x < 0.; vec4 e = suo(d ? 5 : 4); int o = (d ? OCCHIO_D : OCCHIO_S) * 3; vec3 r = gP - e.xyz; vec4 ce = vec4(e.xyz, 1.); mat3 M = mat3(texelFetch(ossaT, ivec2(o, y), 0).xyz, texelFetch(ossaT, ivec2(o + 1, y), 0).xyz, texelFetch(ossaT, ivec2(o + 2, y), 0).xyz);
    vec3 g = r * M; gN = gN * M; gP = vec3(dot(a, ce), dot(b, ce), dot(c, ce)) + g;
  } else { gN = vec3(dot(a.xyz, gN), dot(b.xyz, gN), dot(c.xyz, gN)); gP = vec3(dot(a, p), dot(b, p), dot(c, p)); }
}
`
const FRAG = /* glsl */`
uniform highp sampler2DArray coloriT, normaliT, iridiT;
#ifndef USE_FOG
uniform float uInsieme; // luce.js lo dichiara solo con la nebbia: in una scena senza, la testa non compilava e spariva (il valore c'è sempre)
#endif
float mc(vec2 q, vec2 c, vec2 l){ q = (q - c) / l; return exp(-dot(q, q)); }
float cs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(cs(i), cs(i + vec2(1., 0.)), f.x), mix(cs(i + vec2(0., 1.)), cs(i + 1.), f.x), f.y); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 pelleFoto(vec2 u, float l, float e, float l2){ const vec3 M[${MEDIE.length}] = vec3[${MEDIE.length}](${MEDIE.map(v3).join(', ')}); int i = int(l + .5); vec3 c = texture(coloriT, vec3(u, l)).rgb / M[i]; if (e > .02) c = mix(c, texture(coloriT, vec3(u, l2)).rgb / M[int(l2 + .5)], e); return c; }
mat3 telaio(vec3 p, vec3 N, vec2 u){ vec3 q0 = dFdx(p), q1 = dFdy(p); vec2 a = dFdx(u), b = dFdy(u); vec3 x = cross(q1, N), y = cross(N, q0), T = x * a.x + y * b.x, B = x * a.y + y * b.y; float d = max(dot(T, T), dot(B, B)), s = d == 0. ? 0. : inversesqrt(d); return mat3(T * s, B * s, N); }
float gAO = 1., gDentro = 1., gLuc = 1., gRad = 0., gRuv = .5, gSpec = 1.; vec3 gAoc = vec3(1.); vec2 gSem = vec2(0.), gGiro = vec2(0.); float gFronte = 0.;
${PEZZI.testa.replace('varying vec4 vS;', '').replace('uniform vec4 uPelle, uPelle2;', 'vec4 uPelle = vec4(0.), uPelle2 = vec4(0.);')}
`
/** La grana comincia da un punto diverso per ognuno: macchie, lentiggini e pori non si ripetono da una persona all'altra. */
const sua = (t) => t.replace(/vU \* (17\.|11\.7)/g, '(vU + gSem) * $1').replace(/vU \* ([\d.]+)/g, '(gGiro + gSem) * $1') // le chiazze larghe girano attorno alla testa: sulle cuciture del disegno facevano una riga dritta su tempia e collo
const COLORE = /* glsl */`
{ vec4 a0 = suo(0), a1 = suo(1), a2 = suo(2), a3 = suo(3), eS = suo(4), eD = suo(5), a6 = suo(6), a7 = suo(7), a8 = suo(11);
  float grana = ign(gl_FragCoord.xy); if (a0.y < .995 && grana > a0.y || grana > smoothstep(.42, .74, vVia)) discard;
  float lont = length(vViewPosition), fine = 1. - smoothstep(1.6, 4.2, lont); gAO = vE.x; gLuc = a8.z;
  if (vCh < .5) {
    float giu = colloG(); if (vR.y < 1.507 + finisce() + (.002 + .012 * step(99.5, suo(12).w)) * grana) discard; // sotto c'è il collo del corpo
    vec2 u = vUv_(vU); vec3 c = pelleFoto(u, a0.z, a0.w, a8.y), pe = a1.rgb; diffuseColor.rgb = c * pe;
    vec2 q = vec2(abs(vR.x), vR.y - .5 * (eS.y + eD.y)); float av = smoothstep(.02, .07, vR.z);
    uPelle = suo(13); uPelle2 = vec4(a1.w, a8.z * .5, 0., 0.); gSem = fract(vec2(.137, .291) * a6.w); gGiro = vec2(atan(vR.x, vR.z - .012) * .09, vR.y) * 1.19; // freddo, pori, macchie, lentiggini e lucido sono quelli di pelle-dodici.js; qui sotto la scottatura intorno al segno della mascherina
    { float liscia = (1. - smoothstep(.5, .7, gLuc)) * fine; if (liscia > 0.) { float m1 = vn((gGiro + gSem) * 70.) + .5 * vn((gGiro + gSem) * 170.) - .75, m2 = vn((gGiro + gSem) * 620.) - .5; diffuseColor.rgb *= 1. + liscia * (m1 * vec3(.10, .15, .15) + m2 * vec3(.09, .11, .12)); } } // la pelle giovane non è di un colore solo: chiazze lievi e grana fine
    if (eS.w > .01) { float m = max(smoothstep(.054, .078, q.x), max(smoothstep(.020, .042, q.y), smoothstep(-.014, -.036, q.y + .010 * smoothstep(.016, .004, q.x)))); m *= smoothstep(-.02, .03, vR.z) * smoothstep(1.55, 1.59, vR.y - giu); diffuseColor.rgb *= mix(vec3(1.), vec3(.90, .77, .71), m * eS.w) ; diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, .74, .70), eS.w * .7 * mc(q, vec2(0., -.034), vec2(.02, .016)) * av); }
    float li = smoothstep(1.15, 1.5, c.r / max(.05, c.g)) * mc(q, vec2(0., -.066), vec2(.038, .015)) * av; diffuseColor.rgb = mix(diffuseColor.rgb, pe * vec3(1.02, .78, .74) * dot(c, vec3(.3, .5, .2)), li * (1. - a6.z)); { float ro = suo(7).y; diffuseColor.rgb *= mix(vec3(1.), ro < 1.5 ? vec3(.99, .74, .72) : ro < 2.5 ? vec3(1.02, .60, .66) : vec3(.92, .40, .42), li * a6.y * .8); } // lo stesso rossetto che ha da lontano. Labbra: quanto sono colorate cambia da persona a persona
    ${AD.COLORE_ADULTI}
    float labbro = smoothstep(.25, .6, mc(q, vec2(0., -.066), vec2(.028, .0115))), bar = max(vB.z * a3.z, a3.w * vE.y * step(q.y, -.01)) * (1. - labbro);
    diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * .72, mix(diffuseColor.rgb * .55, a2.rgb * 1.1, smoothstep(.15, .9, bar))), min(.9, bar * .95)); // sotto le ciocche la pelle è già scura
    diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * .78, mix(a2.rgb, diffuseColor.rgb * .5, .45)), vE.y * step(-.01, q.y) * a7.z); // l'ombra dei peli delle sopracciglia. È un'ombra: coi peli bianchi non schiarisce mai la pelle
    float capp = step(1.5, a2.w), cute = smoothstep(.45, 1., mix(vB.x, vB.y, a7.w)), fondo_ = eS.z - vR.z, sotto = max(capp * smoothstep(.045, .020, vR.z) * smoothstep(.018, .030, q.y + .9 * max(0., .010 - vR.z)), .85 * a7.w * step(.01, a2.w) * smoothstep(.060, .076, fondo_) * smoothstep(-.004, .008, q.y + .9 * max(0., fondo_ - .092))); /* agli uomini anche senza cappello: sopra e dietro l'orecchio le ciocche non arrivano, e restava un buco di pelle */ // col cappello la tempia e la nuca fra bordo e ciocche sono capelli, mai pelle nuda
    gFronte = step(.01, a2.w) * (1. - capp) * smoothstep(.034, .062, q.y + .016 * smoothstep(.030, .062, q.x)) * smoothstep(-.02, .03, vR.z); // l'ombra morbida dei capelli sulla fronte
    gRad = cute * max((a2.w - 2. * capp) * smoothstep(.030, .075, q.y + .5 * max(0., .02 - vR.z)), sotto * .95); // sulle tempie i tagli sono tanti: lì il bordo dipinto non c'è
     diffuseColor.rgb = mix(diffuseColor.rgb, a2.rgb * mix(.8, .50 + .50 * mix(.5, cs(vec2(floor(atan(vR.x, vR.z - .012) * 110.), 3.)), fine), sotto), gRad);
    diffuseColor.rgb = mix(diffuseColor.rgb, pe * vec3(.92, .62, .56), vE.z * .42); { float rad = gRad; ${sua(PEZZI.colore)} } // l'orlo umido della palpebra, non arrossato
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .018, .014), vE.w); gDentro = 1. - vE.w; gRuv = .5; }
  else if (vCh < 1.5) { vec3 c = texture(iridiT, vec3(vUv_(vU), a3.x)).rgb; float s = max(c.r, max(c.g, c.b)), sat = (s - min(c.r, min(c.g, c.b))) / max(.02, s); { vec3 ti = pow(mod(floor(vec3(a3.y / 65536., a3.y / 256., a3.y) + .001), 256.) / 255., vec3(2.2)); float l = dot(ti, vec3(.3, .55, .15)); ti = mix(vec3(l), ti, .74); c = mix(c, ti * clamp(l * .5, .045, .10) / max(l, .001) * dot(c, vec3(.3, .55, .15)) * (a3.x < .5 ? 5.8 : a3.x < 1.5 ? 4.6 : 5.2), smoothstep(.62, .40, s)); } /* il disegno è della foto, il colore è la tinta 57 della persona: la stessa che legge il viso cucito */ diffuseColor.rgb = c * mix(.26, 1., vE.x) * vec3(.57, .535, .505); gRuv = .12; gSpec = 1.; }
  else if (vCh < 2.5) { float f = smoothstep(eS.z - .035, eS.z - .006, vR.z); gAO = mix(.25, 1., f); diffuseColor.rgb = vec3(.70, .61, .47) * mix(.35, 1., gAO); gRuv = .22; }
  else if (vCh < 4.5) { float f = smoothstep(eS.z - .035, eS.z - .006, vR.z); gAO = mix(.2, 1., f); diffuseColor.rgb = vec3(.41, .115, .095) * mix(.35, 1., gAO); gRuv = .25; }
  else { diffuseColor.rgb = vec3(.014, .010, .008); gRuv = .8; gSpec = .2; } }
`
/** Gli stessi conti di insieme_ in luce.js per il resto della gente: niente tinte pure, niente nero assoluto. Senza, il viso cambierebbe tono rispetto al collo del corpo. */
const COLORI_VERI = /* glsl */`if (uInsieme > .5 && (vCh < .5 || vCh > 1.5)) { vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sa = (mx - mn) / max(mx, 1e-3); diffuseColor.rgb = min(mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))), .03 + .11 * smoothstep(.62, 1., sa) * smoothstep(.05, .4, mx)), vec3(1.)) * .86 + .014; if (roughnessFactor > .12) roughnessFactor = max(roughnessFactor, .34); }
`
function materiale() {
  const m = new THREE.MeshPhysicalMaterial({ roughness: .5, specularIntensity: 1 }); m.name = 'viso-vicino'; m.customProgramCacheKey = () => 'viso-vicino'; m.side = THREE.FrontSide; /* il dietro della faccia non si vede mai e si colorava lo stesso: ciglia e bocca hanno i triangoli dai due versi */ m.polygonOffset = false
  m.userData.insieme = [0, 0] // una scheda tiene 16 immagini e qui erano 17: la testa non si collegava (prove/gente-compila.mjs). Senza polvere, suolo e orme, che a un viso non servono, sono 14; i colori veri li mette COLORI_VERI
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uGrana: { value: grana() } }, { ossaT: K.comune.ossaT, viviT: { value: vivi } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + COMUNE + VERT.replace('OCCHIO_D', K.INDICE.OcchioD).replace('OCCHIO_S', K.INDICE.OcchioS)).replace('#include <beginnormal_vertex>', 'testa(); vec3 objectNormal = normalize(gN);').replace('#include <begin_vertex>', 'vec3 transformed = gP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ float k = mix(max(mix(.0065, .0005, suo(11).w), suo(7).x < -.5 && vR.z < .035 ? .004 : 0.), suo(0).y < .995 ? .005 : -.0016, smoothstep(1.550, 1.585, vR.y - colloG() - .035 * smoothstep(.0, -.04, vR.z))); /* senza il viso di prima, peli e capelli del corpo stanno davanti alla pelle; sotto, il collo vero copre quello del corpo, ma non sotto un colletto chiuso: lo bucava */ vec4 q = projectionMatrix * (mvPosition + vec4(0., 0., k, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; }').replace('#include <shadowmap_vertex>', VERTICE.ombra).replace('#include <fog_vertex>', '#include <fog_vertex>\nvNg = normalize(normalMatrix * objectNormal);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMUNE + '#define vUv_(x) (x)\n' + FRAG).replace('#include <map_fragment>', COLORE).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRuv; if (vCh < .5) ' + PEZZI.ruvido)
      .replace('#include <normal_fragment_maps>', `if (vCh < .5) { vec4 a0 = suo(0); vec3 t = texture(normaliT, vec3(vU, a0.z)).xyz * 2. - 1.; if (a0.w > .02) t = mix(t, texture(normaliT, vec3(vU, suo(11).y)).xyz * 2. - 1., a0.w); t.xy *= ${AD.RILIEVO_ADULTI} + .4 * suo(7).w; mat3 te_ = telaio(-vViewPosition, normal, vU); normal = normalize(te_ * t); normal = normalize(normal + te_ * vec3((gr_.rg - .5) * .62 * uPelle.z * (.35 + .65 * clamp(vS.x + vS.z, 0., 1.)) * (1. - vE.z) * (1. - vE.w) * (1. - gRad), 0.)); }
  else if (vCh < 1.5) { vec2 d_ = vU - .5; float r_ = length(d_); normal = normalize(normal + telaio(-vViewPosition, normal, vU) * vec3(d_ * 1.4 * (1. - smoothstep(.17, .215, r_)), 0.)); } // la cornea sporge: è lei che porta il puntino del sole dentro l'iride, come nei dodici`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void Mia(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight){
  if (vCh > .5) { RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); return; }
  ${RISPOSTA} }
#undef RE_Direct
#define RE_Direct Mia`)
      .replace('#include <lights_physical_fragment>', COLORI_VERI + '#include <lights_physical_fragment>')
      .replace('#include <aomap_fragment>', `{ float rad = gRad; if (vCh < .5) { ${PEZZI.passa} } }
float ao = mix(1., gAO, .66); vec3 aoc = pow(vec3(ao), vec3(.92, 1.0, 1.04)); reflectedLight.indirectDiffuse *= aoc * mix(.10, 1., gDentro); reflectedLight.indirectSpecular *= ao * ao * (1. - .8 * gRad) * gDentro * gSpec; reflectedLight.directSpecular *= (vCh > .5 && vCh < 1.5 ? 1. : smoothstep(.2, .7, gAO)) /* sull'occhio il puntino del sole resta pieno: l'ombra della palpebra la dà già la mappa delle ombre */ * (1. - .85 * gRad) * gDentro * gSpec; reflectedLight.directDiffuse *= mix(vec3(1.), aoc, .35);
if (vCh < .5) { vec3 om = mix(vec3(1.), vec3(.80, .75, .73), gFronte); reflectedLight.directDiffuse *= om; reflectedLight.indirectDiffuse *= om; reflectedLight.directSpecular *= 1. - .6 * gFronte; }
if (vCh > 1.5) { reflectedLight.indirectDiffuse *= vec3(1., .84, .73); reflectedLight.indirectSpecular *= .10; }
if (vCh > .5 && vCh < 1.5) reflectedLight.indirectSpecular *= .24 * smoothstep(.35, .8, gAO); // il cielo intero riflesso rendeva grigi anche gli occhi marroni; neve, cielo e lumi li dà la scena (luce.js): qui non si aggiunge luce, solo l'ombra delle palpebre sul velo umido`); s.fragmentShader = conSole(s.fragmentShader)
  }
  return m
}
const U = { mosseT: { value: null }, coloriT: { value: null }, normaliT: { value: null }, iridiT: { value: null } }
let F = null, promessa = null, mat = null, lato = 0
const TESTE = []
/** Il sorriso del modello allarga la bocca ma non alza gli angoli: qui salgono gli angoli, poi le guance (come in testa-nuova.js). */
function sorridi(M, nomi, P) {
  const g = (x, y, a, b, r) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r))
  for (const [nome, su, guance] of [['sorrisoS', .0050, .0030], ['sorrisoD', .0050, .0030], ['riso', .0050, .0036]]) { const D = M[nomi.indexOf(nome)]; for (let i = 0; i < 12532 * 3; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], l = x > 0 ? 1 : -1; if (z < .04 || Math.abs(y - .02) > .06 || nome === 'sorrisoS' && l < 0 || nome === 'sorrisoD' && l > 0) continue; const a = Math.abs(x), k = g(a, y, .0225, .0165, .0125), q = g(a, y, .036, .040, .017); D[i] += l * .0016 * k; D[i + 1] += su * k + guance * q - (y - .0165) * .42 * Math.exp(-(((y - .0165) / .012) ** 2) - (a / .026) ** 2) /* le labbra tirate si assottigliano */; D[i + 2] += -.0016 * k + .0016 * q } }
}
/** I pezzi in comune: attributi, triangoli, mosse, foto. */
export function caricaVisi(foto = 1024) {
  return promessa ??= (async () => {
    await K.caricaCorpi(); const [{ J, b }, { J: CJ, b: cb }] = await Promise.all([prende('gente'), prende('comune')])
    const ci = J.ciglia, da = crudi(b, ci.da); let NV = 0; for (const [, v] of J.pezzi) NV += v; const N = NV + ci.n * ci.q * 2, pel = CJ.pezzi.pelle0
    const uv = new Uint16Array(N * 2), ext = new Uint8Array(N * 4), ext2 = new Uint8Array(N * 4), oi = new Uint8Array(N * 4), op = new Uint8Array(N * 4), mv = new Uint16Array(N), OI = crudi(cb, pel.oi), OP = crudi(cb, pel.op), e2 = crudi(cb, pel.ext2), ao = crudi(b, J.ao), rD = crudi(b, J.radiceD), rU = crudi(b, J.radiceU), ba = crudi(b, J.barba), ossa = CJ.ossa.slice(0, 5).map((n) => K.INDICE[n]), testa = K.INDICE.Head
    uv.set(crudi(cb, pel.uv)); dietroOrecchio(numeri(b, J.base.tu).subarray(0, 12532 * 3), crudi(cb, pel.idx[0]), uv); for (let i = 0; i < 12532; i++) { ext[i * 4] = ao[i]; ext[i * 4 + 2] = e2[i * 2]; ext[i * 4 + 3] = e2[i * 2 + 1]; ext2[i * 4] = rD[i]; ext2[i * 4 + 1] = rU[i]; ext2[i * 4 + 2] = ba[i]; for (let k = 0; k < 4; k++) { oi[i * 4 + k] = ossa[OI[i * 4 + k]] ?? testa; op[i * 4 + k] = OP[i * 4 + k] } }
    const L = [[], [], []], dentro = [[], [], []], M = CJ.mosse.map(() => new Float32Array(N * 3)); let v0 = 0
    for (const [n, v] of J.pezzi) { const p = CJ.pezzi[n], che = n.slice(0, -1), k = +n.at(-1); for (const l of [0, 1, 2]) { const I = p.idx[l] && crudi(cb, p.idx[l]), q = che === 'bocca' ? dentro[l] : L[l]; if (I) for (const x of ordina(I, 0, I.length, p.v)) q.push(x + v0) } // in fila, coi vicini che si seguono: la scheda calcola un terzo dei punti
      if (che !== 'pelle') for (let i = v0; i < v0 + v; i++) { ext[i * 4] = 255; oi[i * 4] = testa; op[i * 4] = 255; ext2[i * 4 + 3] = (che === 'occhio' ? 1 : 2 + p.che) * 40 }
      if (che === 'occhio') { uv.set(crudi(b, J.occhioUv[k]), v0 * 2); const o = crudi(b, J.occhioOmbra[k]); for (let i = 0; i < v; i++) ext[(v0 + i) * 4] = o[i] }
      p.mosse?.forEach((q, j) => M[j].set(numeri(cb, q), v0 * 3)); v0 += v }
    for (let i = 0; i < N; i++) mv[i] = i; for (let i = 0; i < ci.n; i++) for (let k = 0; k < ci.q * 2; k++) { const v = NV + i * ci.q * 2 + k, r = da[i]; mv[v] = r; ext[v * 4] = 255; ext2[v * 4 + 3] = 200; oi[v * 4] = testa; op[v * 4] = 255; if (k < ci.q * 2 - 2 && k % 2 === 0) for (const l of [0, 1]) if (!l || i % 2) L[l].push(v, v + 1, v + 2, v + 1, v + 3, v + 2, v, v + 2, v + 1, v + 1, v + 2, v + 3) }
    const fuori = L.map((I) => I.length); L.forEach((I, l) => { const q = dentro[l]; for (let i = 0; i < q.length; i += 3) I.push(q[i], q[i + 1], q[i + 2], q[i], q[i + 2], q[i + 1]) }) // denti, lingua e gengive in coda: da lontano e a bocca chiusa non si disegnano
    // naso, guance, orecchie e palpebre sono gli stessi punti in tutte le teste: i segni si contano una volta sola, sulla testa media
    const sg = new Uint8Array(N * 4); { const P0 = numeri(b, J.base.tu).slice(0, 12532 * 3), O = [], k = J.occhio.base; for (const l of [1, -1]) O.push([k[0] * l, k[1] - 1.6, k[2]]); let i0 = 0, ra = []; for (const [n, v] of J.pezzi) { if (n === 'occhio0') { const Q = numeri(b, J.base.tu); for (let i = i0; i < i0 + v; i++) ra.push(Math.hypot(Math.abs(Q[i * 3]) - O[0][0], Q[i * 3 + 1] - O[0][1], Q[i * 3 + 2] - O[0][2])) } i0 += v } ra.sort((x, y) => x - y); sg.set(segni(P0, [0, .086, .012], O, ra[ra.length >> 1], null).array) }
    // l'ombra sotto sopracciglia e baffi sta dove nascono i peli (barbe.js), sulla testa di partenza: poi segue le forme insieme a loro. Un'altezza fissa dagli occhi le metteva più su
    { const Q = numeri(b, J.base.tu), s_ = (a, c, x) => { const k = lim((x - a) / (c - a)); return k * k * (3 - 2 * k) }; for (let i = 0; i < 12532; i++) { const x = Math.abs(Q[i * 3]), y = Q[i * 3 + 1] + 1.6, z = Q[i * 3 + 2]; if (z < .05) continue; const ar = 1.6952 + .0056 * Math.sin(lim((x - .010) / .048) * 2.3) - .004 * s_(.044, .062, x), al = .0042 * (1 - .72 * s_(.028, .060, x)), c = s_(al * 1.7, al * .4, Math.abs(y - ar)) * s_(.007, .014, x) * s_(.062, .053, x); ext[i * 4 + 1] = 255 * (y > 1.675 ? c : lim(ombraBarba([Q[i * 3], y, z], SEGNI.tu, 'soli_baffi') * 2)) } }
    sorridi(M, CJ.mosse, numeri(b, J.base.tu)); const alta = Math.ceil(NV / LM), T = new Uint16Array(LM * alta * NM * 2 * 4), h = THREE.DataUtils.toHalfFloat, Nn = pel.mosseN.map((q) => numeri(cb, q))
    for (let j = 0; j < NM; j++) { const a = j * LM * alta * 4, c = (j + NM) * LM * alta * 4; for (let i = 0; i < NV; i++) for (let k = 0; k < 3; k++) { T[a + i * 4 + k] = h(M[j][i * 3 + k]); if (i < 12532) T[c + i * 4 + k] = h(Nn[j][i * 3 + k]) } await new Promise((r) => setTimeout(r)) }
    const mo = new THREE.DataArrayTexture(T, LM, alta, NM * 2); mo.format = THREE.RGBAFormat; mo.type = THREE.HalfFloatType; mo.minFilter = mo.magFilter = THREE.NearestFilter; mo.needsUpdate = true
    lato = foto; const dove = (che) => FOTO.map((n) => K.cartella() + `teste/${n}_${che}.jpg`), pile = async (che, srgb, vuoto) => { const t = await strati(dove(che), srgb ? 'colore' : 'rilievo', foto).catch(() => null); if (t) return t; lato = Math.min(foto, 1024); return K.pila(FOTO.map((n) => `teste/${n}_${che}.jpg`), lato, srgb, vuoto) } // compresse la scheda ne tiene quattro volte tante: 2048 punti nello spazio di 1024
    const [co, no, ir] = await Promise.all([pile('c', true, 180), pile('n', false, 128), K.pila(IRIDI.map((n) => `teste/occhio_${n}.jpg`), Math.min(512, foto / 2), true, 128)]); U.mosseT.value = mo; U.coloriT.value = co; U.normaliT.value = no; U.iridiT.value = ir
    const B = (a, n, norm) => new THREE.BufferAttribute(a, n, norm); F = { N, fissi: { uv: B(uv, 2, true), ext: B(ext, 4, true), ext2: B(ext2, 4, true), oi: B(oi, 4, true), op: B(op, 4, true), mv: B(mv, 1, true), /* normalizzati anche i numeri interi: vedi interi() in persone-corpo.js */ segni: B(sg, 4, true) }, idx: L.map((I) => B(new Uint16Array(I), 1)), fuori, mosse: Object.fromEntries(CJ.mosse.map((n, i) => [n, i])) }; mat = materiale(); return F
  })().catch((e) => { console.warn('[visi]', e); return null })
}
/** MB sulla scheda: fissi, e per ogni testa. */
export const memoria = () => F ? { trame: ([U.coloriT, U.normaliT].reduce((s, u) => s + (u.value.mipmaps?.length ? u.value.mipmaps.reduce((k, m) => k + m.data.byteLength, 0) : lato * lato * 4 * FOTO.length * 4 / 3), 0) + Math.min(512, lato / 2) ** 2 * 16 + U.mosseT.value.image.data.byteLength) / 1048576, comuni: Object.values(F.fissi).concat(F.idx).reduce((s, a) => s + a.array.byteLength, 0) / 1048576, testa: F.N * 16 / 1048576, teste: TESTE.length } : null

const RIPOSI = ['sorriso', 'stretta', 'chiudi', 'stupore', 'storto', 'giu', 'apri', 'riso', 'tonda', 'ira']
class Testa {
  constructor(i) {
    this.i = i; const g = this.g = new THREE.InstancedBufferGeometry(); g.instanceCount = 1; this.P = new THREE.BufferAttribute(new Float32Array(F.N * 3), 3); this.N = new THREE.BufferAttribute(new Int8Array(F.N * 4), 4, true); g.setAttribute('position', this.P); g.setAttribute('normal', this.N)
    for (const n in F.fissi) g.setAttribute(n, F.fissi[n]); g.setAttribute('posto', new THREE.InstancedBufferAttribute(new Float32Array([i]), 1)); g.setIndex(F.idx[0]); this.L = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .3)
    const o = this.o = new THREE.Mesh(g, mat); o.name = 'viso-vicino'; o.receiveShadow = true; o.castShadow = false; o.userData.condivisa = true; o.visible = false; this.chi = null; this.mio = null; this.entra = 0; this.pronta = false; this.via = false
  }
  /** Quanti triangoli: fini fino a 2,3 m, medi fino a 4,8, radi oltre (lì la testa è alta meno di settanta punti). parla: la bocca è aperta. */
  livello(d, parla) {
    const l = d > (this.L > 0 ? 2.2 : 2.4) ? d > (this.L > 1 ? 4.6 : 5) ? 2 : 1 : 0; if (l !== this.L) { this.L = l; this.g.setIndex(F.idx[l]) } this.g.setDrawRange(0, l && !parla ? F.fuori[l] : Infinity)
    const D = K.datiOssa, W = K.comune.ossaT.value.image.width, c = this.g.boundingSphere.center, r = (k) => { const e = (this.q.riga * W + K.INDICE.Head * 3 + k) * 4; return D[e + 1] * 1.66 + D[e + 2] * .03 + D[e + 3] }; c.set(r(0), r(1), r(2)) // chi è alle spalle non si disegna
  }
  prende(q) {
    this.chi = q.chi; this.q = q; this.spec = q.spec; this.tempi = { chiesta: performance.now() }; this.pronta = false; this.via = false; this.entra = 0; this.o.visible = false; const { spec } = q, capo = spec.capi.find((c) => c.disegno === K.DISEGNO.testa); this.capo = capo.n; const sarta = AD.conCollo(spec, visoFuori({ ricetta: spec.forma.tratti.ricetta, testa: spec.forma.maestra ? 'maestro' : 'tu', forma: spec.forma, capo: { n: capo.n, lana: capo.lana, taglia: capo.taglia, entra: K.colloEntra(spec.forma, spec.capi) } })); this.sarta = sarta; this.ferma = false
  }
  /** Il lavoro del sarto, a pezzetti se l'operaio non c'è. */
  cuce(ms) {
    if (!this.sarta || this.ferma) return; const t0 = performance.now(), mia = this.sarta
    try { while (performance.now() - t0 < ms) { const r = mia.next(); if (r.done) { this.veste(r.value); this.sarta = null; return } if (r.value?.then) { this.ferma = true; r.value.then(() => { if (this.sarta === mia) this.ferma = false }); return } } } catch (e) { console.warn('[visi]', e); this.sarta = null; this.rotta = this.chi; this.lascia() }
  }
  veste({ pos, nor, occhi, apre }) {
    this.P.array.set(pos); this.P.needsUpdate = true; this.N.array.set(nor); this.N.needsUpdate = true; const { spec, maglia } = this.q, o = this.i * LARGA * 4, D = dati, donna = !!spec.donna, eta = spec.forma.tratti.ricetta.f.eta, T = (s) => spec.tinte.find((t) => t[0] === s)?.[1] ?? 0x888888, li = (h) => [h >> 16, h >> 8 & 255, h & 255].map((x) => { x /= 255; return x < .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 }), P = K.POSTO, num = (s) => spec.num.find((t) => t[0] === s), pe = li(T(P.pelle)), ca = li(T(P.capelli)), ir = T(P.viso + 2), [ir0, ir1, ir2] = li(ir), seme = Math.abs(Math.round(spec.forma.naso * 1e4)) % 97, scura = pe[1] < .17
    const v5 = num(P.viso + 5), bimbo = !!spec.bambino, br = ir0 > ir2 * 1.25, sci = /sciat|maestro|montanaro/.test(spec.tipo), R = spec.forma.tratti.ricetta // v5: lentiggini, trucco, labbra, età (persone-guardaroba.js)
    /** Come si vede questa persona da vicino. I gruppi (visi-di.js) lo cambiano nella loro `pelle`. */
    const a = {
      foto: donna || bimbo ? ['f001', ANNI.nomi[0]] : ['m002', ANNI.nomi[1]], eta: lim(eta ?? 0), // la foto della pelle, quella da vecchio e quanto vale (0..1)
      pelle: [pe[0] * .98, pe[1] * 1.06, pe[2] * 1.10], // il colore della guancia, lineare
      freddo: scura ? .15 : .25 + .6 * ((seme * 7 % 11) / 11), sole: scura || !sci || seme % 3 ? 0 : .45 + .4 * (seme % 7) / 7, // rosso su naso, guance e orecchie; scottatura col segno della mascherina
      orecchie: null, pori: bimbo ? .25 : donna ? .65 : 1.15, macchie: bimbo ? .5 : .7 + .7 * ((seme * 5 % 13) / 13), // come in pelle-dodici.js; orecchie: null = come il freddo
      lentiggini: scura ? 0 : v5?.[1] ?? 0, lucido: 1, // lucido: 0 opaca, 1 com'è, 2 lustra
      labbra: bimbo ? .05 : donna ? .28 + .45 * (seme % 5) / 5 : .05, trucco: donna && !bimbo ? v5?.[2] ?? 0 : 0, rossetto: (v5?.[3] ?? 0) * 4, // labbra: quanto rosso resta della foto; trucco 0..1 e quale rossetto (1, 2, 3)
      sopracciglia: .34, capelli: ca, radice: spec.chioma && spec.chioma !== 'corona' ? .75 : 0, uomo: donna || bimbo ? 0 : 1, // ombra sotto le sopracciglia, colore e forza dell'attaccatura dipinta, attaccatura da uomo
      iride: br ? 'nocciola' : ir1 > ir2 ? 'verde' : 'azzurro', barba: Math.max(num(P.viso)?.[2] ?? 0, 0), baffi: Math.max(num(P.viso)?.[3] ?? 0, 0),
      riposo: { sorriso: .30, stretta: -.10, chiudi: .07, stupore: 0 }, // il viso fermo: angoli della bocca su, labbra chiuse (stretta negativa), palpebre
    }
    DI[R.di]?.pelle?.(spec, a, seme); this.a = a; const foto = (n) => Math.max(0, FOTO.indexOf(n))
    D.set([foto(a.foto[0]), a.eta, ...a.pelle, a.lentiggini, ...a.capelli, a.radice + (spec.lana ? 2 : 0), Math.max(0, IRIDI.indexOf(a.iride)), ir, a.barba, a.baffi, occhi[0], occhi[1], occhi[2], a.sole, occhi[3], occhi[4], occhi[5], a.freddo, apre, a.trucco, a.labbra, seme, K.colloGiu(spec.forma) - (K.colloEntra(spec.forma, spec.capi) ? 1 : 0), a.rossetto, a.sopracciglia, a.uomo], o + 2)
    D[o + 45] = foto(a.foto[1]); D[o + 46] = a.lucido; D[o + 47] = spec.capi.some((c) => /^(giacca|piumino|tuta)/.test(c.n)) ? 1 : 0; D.fill(0, o + 48, o + 52); D.set([a.freddo * 1.35, (a.orecchie ?? a.freddo) * 1.3, a.pori, a.macchie], o + 52); AD.pelleAdulti(D, o + 48, spec); this.pronta = true; this.tempi.cucita = performance.now(); maglia.add(this.o)
  }
  /** Le mosse del viso, dalla posa. */
  muove(dt, t) {
    const { posa, riga, dist } = this.q, e = posa.faccia, o = this.i * LARGA * 4, D = dati, m = F.mosse; D[o] = riga; D[o + 1] = this.entra; this.livello(dist, !!e && (e[0] > .02 || e[1] > .5) || this.a.riposo.apri > 0 && dist < 3.5); D.fill(0, o + 32, o + 45); posa.cigliaSu = .0062 * this.entra; if (!e) return; const [bocca, so, occhi, st, br] = e, W = (n, x) => { D[o + 32 + m[n]] = x }
    const tetto = this.a.sorrisi /* solo i bambini: quanto al massimo sorridono */, b = lim(bocca, 0, 1.1), s = lim(so, 0, 1.2) * (tetto?.molla ?? 1), denti = lim((s - .92) / .5) + lim(b * 3) * s * .4, ira = lim(br - 1.6 * st, 0, 1.2), pena = lim(1.4 * Math.min(br, st)), on = Math.sin(t * 7.3 + this.i * 2) * .5 + .5
    const R0 = this.a.riposo, vic = lim((4.1 - dist) / 1.5), Z = this.Z ??= {}; for (const n of RIPOSI) Z[n] = mix(n === 'chiudi' ? .07 : 0, R0[n] ?? 0, vic) // dove prende il posto del viso cucito è ferma come lui: l'espressione di ognuno arriva avvicinandosi
    const calma = (1 - lim(ira * 2)) * (1 - lim(pena * 2)) * (1 - lim(b * 2)) * (1 - lim(s * 1.5)), pace = Z.sorriso * (1 - lim(ira * 2)) * (1 - lim(pena * 2)) * (1 - lim(b * 2)) /* a riposo gli angoli della bocca non pendono */; W('sorrisoS', Math.min(tetto?.sorriso ?? 9, pace * (1 + (Z.storto ?? 0)) + s * .62 * (1 - .4 * denti))); W('sorrisoD', Math.min(tetto?.sorriso ?? 9, pace * (1 - (Z.storto ?? 0)) + s * .57 * (1 - .4 * denti))); W('riso', lim(denti + (Z.riso ?? 0) * calma, 0, tetto?.riso ?? .62)); W('apri', Math.max(b * .92, (Z.apri ?? 0) * calma)); W('tonda', b * on * .45 * (1 - lim(s)) + (Z.tonda ?? 0) * calma); W('stretta', b * (1 - on) * .18 + Z.stretta * calma - lim(s) * .27 * (1 - lim(b * 4)) * (1 - denti)) /* al contrario tende le labbra e le chiude: sorridendo non si gonfiano */; W('stupore', lim(st + Z.stupore)); W('ira', ira * .75 + (Z.ira ?? 0) * calma); W('pena', pena); W('triste', lim(br * .55 + (Z.giu ?? 0) * calma) * (1 - lim(ira))); W('chiudi', lim(Z.chiudi + (PARI(this.capo, D[o + 24]) - Z.chiudi) * lim((dist / soglia - .45) / .45) * (1 - lim(occhi * 2)) + occhi * .95 + .06 * s + posa.sguardoY * .011 - .05 * st, -.1, 1) * D[o + 24]); AD.mosseAdulti(D, o + 32, m, this.q, t)
  }
  /** Il viso di prima si toglie da tutte e due le maglie del corpo, media e fine: quando una prende il posto dell'altra la testa non se ne accorge. */
  copre(si) { let fatto = false; for (const m of this.q.maglie ?? [this.q.maglia]) if (m) fatto = senzaViso(m.geometry, si) || fatto; this.sua = si && fatto }
  lascia() { if (this.q && this.sua) this.copre(false); if (this.q) this.q.posa.cigliaSu = 0; this.o.removeFromParent(); this.o.visible = false; this.chi = this.q = null; this.sarta = null; this.pronta = false; this.entra = 0 }
}
let proposte = [], tempo = 0
/** Chi è vicino si propone a ogni quadro. chi: una chiave che resta la stessa; q: { chi, spec, posa, riga, maglia, maglie, dist, qui }, sempre lo stesso oggetto. maglia: quella che si vede, maglie: la fine e la media. qui: false finché il corpo sta ancora comparendo (la testa intanto si cuce). Chi non ha la ricetta (file mancanti) resta com'è. */
export function propone(q) { if (q.spec?.forma?.tratti?.ricetta && q.maglia) proposte.push(q) }
const vicino = (a, b) => a.dist - b.dist
/** Una testa vera sta accesa solo sul corpo del suo padrone: la riga delle ossa scritta nella maglia deve essere la sua, e nessun'altra testa accesa può stare sulla stessa riga. Altrimenti si spegne nello stesso quadro e torna il viso cucito. */
export const sulSuo = (T, tutte = TESTE) => { const q = T.q, k = q?.maglia?.geometry?.attributes?.chi; return !!q && q.chi === T.chi && T.o.parent === q.maglia && (!k?.array?.length || k.getY(0) === q.riga) && !tutte.some((x) => x !== T && x.i < T.i && x.chi && x.entra > 0 && x.q.riga === q.riga) }
const puntiDi = (chi) => { const T = TESTE.find((x) => x.chi === chi && x.pronta); return T ? T.P.array.slice(0, 12532 * 3) : null }
/** Una volta per quadro, dopo che tutti si sono proposti. */
export function passoVisi(dt, livello = 'alta', ms = .8) {
  const L = proposte; proposte = PRIMA; PRIMA = L; proposte.length = 0; tempo += dt; const Q = VISI[livello] ?? VISI.alta; soglia = Q.fino
  if (!F) { if (!PROVA.spenti && (Q.subito || L.some((q) => q.dist < Q.presto * 2))) caricaVisi(PROVA.foto || Q.foto); return } // i file in comune: appena c'è qualcuno a portata, non quando è già in faccia
  if (CODA.aspetta) return // prima lo svelto di tutta la gente
  if (!calda) { if (!TESTE.length) TESTE.push(new Testa(0)); calda = disegnabile(TESTE[0].o) } // il programma della pelle si prepara appena tocca a lui, non quando la prima testa è già cucita: è l'attesa più lunga
  L.sort(vicino); let n = 0; for (const T of TESTE) { T.tiene = false; if (T.chi && T.q.spec !== T.spec) T.lascia() } // ha perso o rimesso il cappello: orecchie e cranio cambiano, si ricuce
  for (const q of L) { if (n >= Q.quante || PROVA.spenti) break; const T = TESTE.find((x) => x.chi === q.chi); if (q.dist > Q.presto * (T ? 1.12 : 1)) break; n++; if (T) { T.tiene = true; if (T.q !== q || T.maglia !== q.maglia) { if (T.maglia !== q.maglia && T.pronta) q.maglia.add(T.o); T.q = q } } else q.vuole = true }
  for (const T of TESTE) if (T.chi && !T.tiene) { // se ne va: torna il viso cucito, e questo svanisce sopra
    if (!T.pronta || !T.vista || !L.some((q) => q.chi === T.chi)) { T.lascia(); continue } if (T.sua) T.copre(false); T.entra -= PROVA.subito ? 1 : dt / .28; if (T.entra <= 0) T.lascia() }
  for (const q of L) if (q.vuole) { q.vuole = false; let T = TESTE.find((x) => !x.chi && x.rotta !== q.chi); if (!T && TESTE.length < Math.min(POSTI, Q.quante)) TESTE.push(T = new Testa(TESTE.length)); if (T) { T.prende(q); T.tiene = true; T.maglia = q.maglia } }
  let fette = 0; for (const T of TESTE) if (T.chi) {
    T.maglia = T.q.maglia; if (T.sarta) { if (!fette++) T.cuce(ms) } if (!T.pronta || !(T.vista ||= disegnabile(T.o))) continue; T.tempi.vista ??= performance.now() // finché la scheda non ha pronto il programma resta il viso di prima: mai una testa vuota
    if (T.tiene) { if (T.q.qui !== false && T.q.dist < Q.fino * (T.entra > 0 ? 1.12 : 1)) { if (T.entra < 1) T.entra = Math.min(1, T.entra + (PROVA.subito ? 1 : dt / .28)); if (T.entra >= 1) T.copre(true) } else if (T.entra > 0) { if (T.sua) T.copre(false); T.entra = Math.max(0, T.entra - dt / .28) } } // si allontana: svanisce ma resta cucita, se torna c'è subito
    if (T.o.parent !== T.q.maglia) T.q.maglia.add(T.o) // il corpo ha cambiato maglia mentre la testa sfumava: la segue
    if (T.entra > 0 && !sulSuo(T)) { if (!T.avvisata) { T.avvisata = true; console.warn('[visi] testa sul corpo di un altro, spenta', T.q.riga) } if (T.sua) T.copre(false); T.entra = 0 }
    T.o.visible = T.entra > 0; if (T.o.visible) T.muove(dt, tempo) }
  if (TESTE.some((T) => T.pronta)) vivi.needsUpdate = true
  passoChiome(L, dt, livello, puntiDi) // la chioma da vicino delle donne
}
let PRIMA = [], calda = false
export const teste = () => TESTE
export const pronte = () => !!F && TESTE.every((T) => !T.sarta && (!T.chi || T.pronta))
