// I volti di chi incontri: le due teste vere del gioco (Rocketbox, licenza MIT) diventano persone diverse, e parlano.
// Si cambiano la forma (vertici), il colore (nel pixel, senza immagini nuove) e quello che cresce: barba, baffi, trecce, cappelli.
// Bocca, palpebre, sguardo e sopracciglia sono deformazioni della stessa maglia: costano come una testa ferma.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { raccordaCommissure } from './commissure.js'
import { arrotondaLabbra } from './bordo-labbra.js'
import { chiusuraPalpebre } from './palpebre.js'
import { profiloViso } from './profilo-viso.js'
import { arcate } from './arcate.js'
import { cappelloDialogo } from './berretti.js'
import { calzaSciatore, lana, premi } from './mascherine.js'
import { occhiali as maschera } from './caschi.js'
import { BORDI } from './paesaggio-misure.js'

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
export function sagoma(p, F) {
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
function testa(chi, da, dialogo = false) {
  let g = GEO.get(chi.id); if (g) return g
  g = da.clone(); const P = g.attributes.position, U = g.attributes.uv, n = P.count, F = chi.forma ?? {}, T = Array.from({ length: 9 }, () => new Float32Array(n * 3)), p = V(), q = V()
  // Tre punti della gola cadono nella stessa zona UV degli occhi.
  const occhio = (i) => P.getY(i) > 1.65 && U.getX(i) < 0.36 && U.getY(i) > 0.82 && U.getX(i) > 0.19, dentro = (i) => U.getX(i) < 0.21 && U.getY(i) > 0.6
  const sposta = (k, i, x, y, z) => { T[k][i * 3] += x; T[k][i * 3 + 1] += y; T[k][i * 3 + 2] += z }
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(P, i)
    if (P.getY(i) < 1.5) continue
    const s = Math.sign(p.x) || 1, a = Math.abs(p.x), { x, y, z } = p
    if (occhio(i)) { // il bulbo gira attorno al suo centro; per angoli piccoli basta una retta
      const cx = s * OCCHIO[0], dx = x - cx, dy = y - OCCHIO[1], dz = z - OCCHIO[2], d = Math.sin(0.4)
      const scala = 1 + (F.occhi ?? 0), largo = 1 + (F.largo ?? 0)
      P.setXYZ(i, (cx + dx * scala) * largo, OCCHIO[1] + dy * scala, z)
      sposta(MOSSE.guardaX, i, dz * d * .86 * largo, 0, -dx * d * .83)
      sposta(MOSSE.guardaY, i, 0, dz * d * .76, -dy * d * .74)
      // La rotazione interpolata allunga il bulbo quando lo sguardo è laterale.
      // Al battito si riporta la cornea sotto il margine delle palpebre.
      sposta(MOSSE.palpebre, i, 0, 0, -.0024)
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
      // Nel sorriso spontaneo il muscolo orbitale solleva la guancia
      // e il margine della palpebra inferiore, con le labbra già in moto.
      const riso = gob(a - .037, .019) * gob(y - 1.678, .008) * viso * (1 - liscio(1.681, 1.686, y))
      sposta(MOSSE.sorriso, i, s * .00048 * riso, .00165 * riso, .00084 * riso)
      const cigli = gob(y - 1.708, 0.013) * liscio(0.07, 0.1, z)
      sposta(MOSSE.sopracciglia, i, 0, 0.0075 * cigli * gob(a - 0.035, 0.03), 0.001 * cigli)
      sposta(MOSSE.rabbia, i, -s * 0.004 * cigli * gob(a - 0.016, 0.013), -0.0085 * cigli * gob(a - 0.017, 0.018) + 0.0025 * cigli * gob(a - 0.05, 0.012), 0.0035 * cigli * gob(a - 0.013, 0.012))
      // le palpebre scendono seguendo il bulbo
      const ex = a - OCCHIO[0], ey = y - OCCHIO[1]
      if (Math.abs(ex) < 0.024 && ey > -0.014 && ey < 0.024 && z > 0.088) {
        // Il bordo esterno della palpebra superiore scende sotto l'asse
        // dell'occhio. Le coordinate della trama distinguono i due lembi.
        const k = gob(ex, 0.021), su = U.getY(i) * 1024 < 291.5
        const dy = su ? -liscio(0.0135, 0.0045, ey) * (ey + 0.0052) * k : 0.0022 * k * liscio(-0.014, -0.005, ey), y1 = ey + dy, r = RAGGIO + 0.0016, zz = OCCHIO[2] + Math.sqrt(Math.max(0, r * r - ex * ex - y1 * y1))
        sposta(MOSSE.palpebre, i, 0, dy * (1 + (F.occhi ?? 0)), su ? Math.max(0, zz - z) * liscio(0.0135, 0.0045, ey) * k : 0)
      }
    }
    q.copy(p); sagoma(q, F); if (F.occhi && !d) { const w2 = gob(a - OCCHIO[0], 0.02) * gob(y - OCCHIO[1], 0.012) * liscio(0.085, 0.1, z); q.y += (y - OCCHIO[1]) * F.occhi * w2; q.x += s * (a - OCCHIO[0]) * F.occhi * w2 }
    // A riposo i lembi delle labbra si toccano anche contro luce.
    if (dialogo && !d && z > .115 && a < .022) {
      const bordo = 1 - liscio(.9, 2.4, Math.abs(U.getY(i) * 1024 - (chi.base === 'tu' ? 414.3 : 413.4)))
      q.y += .00032 * (w * 2 - 1) * bordo * (1 - liscio(.017, .022, a))
    }
    if (chi.addosso && !d && z < 0.07) { const k = liscio(1.672, 1.7, y - 0.3 * Math.max(0, z)) * liscio(0.07, 0.03, z); q.x *= 1 - 0.065 * k; q.z -= (q.z - 0.005) * 0.06 * k } // il berretto schiaccia i capelli
    P.setXYZ(i, q.x, q.y, q.z)
  }
  g.morphTargetsRelative = true; g.morphAttributes = { position: T.map((t) => new THREE.BufferAttribute(t, 3)) }
  if (chi.id === 'gioca:tu' || chi.id === 'gioca:maestro') chiusuraPalpebre(g, MOSSE.palpebre)
  if (dialogo) profiloViso(g)
  // Lo stesso contorno continuo e la parete orale servono anche a tavola.
  // La testa giocabile conserva il proprio profilo e i pesi delle palpebre.
  raccordaCommissure(g, MOSSE.apri)
  arrotondaLabbra(g)
  g.computeBoundingSphere()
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
float doveBarba(vec2 q){ float d=abs(q.x-512.), a=d<46.?440.:d<100.?440.-(d-46.):d<190.?386.-(d-100.)*.62:330.-(d-190.)*.3; float sf=22.*(vn(q*vec2(.42,.07))-.5); // il bordo è fatto di peli, non di una riga
  return min(smoothstep(a-16.+sf,a+34.+sf,q.y),1.-smoothstep(520.,575.,q.y))*(1.-smoothstep(150.,232.,d)); }
float doveBaffi(vec2 q){ float d=abs(q.x-512.), c=391.+d*d*.0036, t=8.-d*.07; return (1.-smoothstep(t,t+9.,abs(q.y-c)))*(1.-smoothstep(48.,74.,d)); }
vec3 dipingi(vec3 c, vec2 q, float vGrana){
  if(q.y>640. && q.x<370.){ // occhio: iride del suo colore; il resto (denti, lingua) resta com'è
    vec2 o=q-vec2(269.3,954.8); float r=length(o); if(r<120. && q.x>205.){
      float g=atan(o.y,o.x+.0001), fibra=vn(vec2(g*9.+20.,r*.19))*.6+vn(vec2(g*23.+60.,r*.35))*.4;
      vec3 bianco=mix(c*.94,vec3(dot(c,vec3(.33)))*vec3(1.03,.95,.9),.45); bianco=mix(bianco,bianco*vec3(1.05,.72,.66),smoothstep(26.,62.,r)*.7); // caldo e un po' rosso verso gli angoli: è freddo
      vec3 tono=mix(vec3(dot(uIride,vec3(.3,.59,.11))),uIride,.72), iride=tono*(.29+.55*fibra)*mix(1.12,.8,smoothstep(8.,16.,r)); iride=mix(iride,tono*vec3(1.35,1.05,.66)*.42,.5*(1.-smoothstep(7.5,11.5,r))); iride*=1.-.78*smoothstep(14.5,19.5,r); // il bordo scuro dell'iride
      // Il bordo scuro e la corona attorno alla pupilla restano morbidi di profilo.
      iride+=vec3(.036,.024,.012)*vg(r-9.-fibra,1.6)*fibra;
      c=mix(iride,bianco,smoothstep(17.,20.5,r)); c=mix(vec3(.004,.005,.007),c,smoothstep(6.7,8.,r)); }
    return c; }
  float l=dot(c,vec3(.3,.59,.11)), d=abs(q.x-512.);
  float ovale=length(vec2(d/172.,(q.y-345.)/(q.y<345.?205.:240.)));
  float peli=smoothstep(.86,1.06,ovale)*smoothstep(.27,.13,l)*(1.-smoothstep(440.,520.,q.y))*smoothstep(.86,1.12,length(vec2((d-262.)/36.,(q.y-366.)/60.))); // l'orecchio è pelle, anche dove è in ombra
  float cigli=vg(q.y-258.+(d-70.)*(d-70.)*-.0022,13.)*smoothstep(14.,30.,d)*(1.-smoothstep(118.,132.,d)), scuri=cigli*smoothstep(.34,.16,l);
  // la pelle: tinta, e meno ombra di barba per chi non ce l'ha
  float liscia=max(0.,-uSegni.y); if(liscia>0.){ float w=doveBarba(q+vec2(0.,20.))*liscia+doveBaffi(q)*liscia; vec3 media=vec3(.52,.27,.185)*mix(1.,.72,smoothstep(470.,560.,q.y)); c=mix(c,media*(.8+.4*l/.33),clamp(w,0.,1.)*.75); }
  vec3 p=c*uPelle;
  p=mix(p,p*vec3(1.12,.8,.76),.5*vg(d-118.,46.)*vg(q.y-368.,36.)+.45*vg(d,20.)*vg(q.y-345.,20.)); // guance e naso arrossati dal freddo
  // Espressioni: piccole compressioni della pelle solo al contrarsi del muscolo.
  float riso=vMimica.x, arco=vMimica.y, fronte=vMimica.z;
  float piega=d-48.-(q.y-372.)*.62;
  float sorriso=vg(q.y-390.,36.)*riso;
  p*=1.+sorriso*(.067*vg(piega-5.,5.)-.15*vg(piega,3.8));
  p*=1.-.12*fronte*vg(d-12.,3.2)*vg(q.y-255.,16.);
  p*=1.-.085*arco*vg(q.y-227.+4.*sin(q.x*.033),2.6)*vg(d,98.);
  p*=1.-.11*riso*vg(q.y-312.+abs(d-73.)*.18,2.4)*vg(d-80.,37.);
  float R=uSegni.x; if(R>0.){ float o=4.*sin(q.x*.03); float s=vg(q.y-188.-o,3.4)+vg(q.y-210.+o,3.6)+vg(q.y-231.-o*.6,3.2); s*=1.-smoothstep(70.,118.,d);
    s+=.9*vg(d-13.-(q.y-262.)*.06,3.)*vg(q.y-258.,17.); // fra le sopracciglia
    for(int i=0;i<3;i++){ float k=float(i)-1.; s+=.7*vg((q.y-292.)-k*(d-128.)*.42-k*3.,2.2)*smoothstep(118.,128.,d)*(1.-smoothstep(150.,172.,d)); } // zampe di gallina
    float nl=d-(48.+(q.y-372.)*.62); s+=1.15*vg(nl,4.5)*smoothstep(362.,382.,q.y)*(1.-smoothstep(428.,452.,q.y)); // dal naso alla bocca
    s+=.7*vg(q.y-314.-abs(d-71.)*-.14,3.4)*(1.-smoothstep(28.,44.,abs(d-71.))); p*=1.-clamp(s,0.,1.2)*.31*R; p=mix(p,vec3(dot(p,vec3(.33))),.12*R); p*=1.-.1*R*vn(q*.09); }
  float T=uSegni.w; if(T>0.){ float bocca=smoothstep(1.,.72,length(vec2(d/53.,(q.y-411.)/(q.y<411.?15.:17.)))); p=mix(p,uTrucco*(.6+1.5*l),bocca*.72*T);
    float oc=length(vec2((d-71.)/33.,(q.y-289.)/15.)); p*=1.-.55*T*vg(oc-1.,.16)*step(q.y,292.); }
  vec3 h=uCapelli*(.3+8.*l/(1.+l*7.));
  { float oc=length(vec2((d-71.)/44.,(q.y-306.)/22.)), w=smoothstep(1.25,.45,oc)*.55; p=mix(p,vec3(dot(p,vec3(.3,.59,.11)))*vec3(1.75,1.0,.78)*uPelle*1.12/clamp(dot(uPelle,vec3(.3,.59,.11))*1.2,.1,1.),w); } // occhiaie: ombra, non rosso

  p=mix(p,h,peli); float ciglio=vn(vec2((q.x-512.)*.16+sign(q.x-512.)*-(q.y-258.)*.32,(q.y-258.)*.5+d*.1)*2.2); p=mix(p,uCapelli*(.2+.75*ciglio),clamp(scuri*(.55+.83*ciglio),0.,1.)*.76);
  float g=.4+.7*vn(q*vec2(.8,.1)), b=clamp(doveBarba(q)*max(0.,uSegni.y),0.,1.), m=clamp(doveBaffi(q)*uSegni.z,0.,1.);
  p=mix(p,uBarba*g*(.32+l),clamp(b*(.45+.7*g),0.,1.)); p=mix(p,uBarba*g*(.5+l),clamp(m*(.7+.5*g),0.,1.));
  // Grana della pelle e solchi del vermiglio. Spariscono quando la loro
  // impronta diventa più piccola di un pixel. Nessuna trama aggiuntiva.
  float vicino=1.-smoothstep(.85,2.5,vGrana);
  if(vicino>0. && q.y<540. && d<183.){
    float r=vn(q*1.1), pori=(r-.5)*.084;
    float labbra=vg(d,43.)*vg(q.y-416.,12.);
    float solco=vn(vec2(.72*(q.x+(q.y-414.)*(q.x-512.)*.008),q.y*.105));
    p*=1.+vicino*mix(pori,(solco-.5)*.21,labbra);
    p*=mix(vec3(1.),vec3(1.04,.96,.96),labbra);
  }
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
    s.vertexShader = giu(s.vertexShader).replace('#include <common>', '#include <common>\nvarying vec3 vOcc; varying vec3 vMimica;').replace('#include <morphtarget_vertex>', `#include <morphtarget_vertex>
#ifdef USE_MORPHTARGETS
 vOcc=vec3(transformed.xy,morphTargetInfluences[4]);
 vMimica=clamp(vec3(morphTargetInfluences[2],morphTargetInfluences[5],morphTargetInfluences[6]),0.,1.);
#else
 vOcc=vec3(position.xy,0.); vMimica=vec3(0.);
#endif`); s.fragmentShader = giu(s.fragmentShader).replace('#include <common>', '#include <common>\nuniform vec3 uTaglio; varying vec3 vOcc; varying vec3 vMimica;' + DISEGNO)
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=dipingi(diffuseColor.rgb,vMapUv*1024.,length(fwidth(vMapUv))*1024.);\nif(vMapUv.x<.196&&vMapUv.y>.6&&vB.z>.03&&vB.y>1.575&&vB.y<1.65) discard;\nif(vB.y>uTaglio.x-uTaglio.y*smoothstep(.1,.012,vB.z)-uTaglio.z*smoothstep(-.02,-.1,vB.z)) discard;') // sotto il cappello i capelli non si disegnano: non possono bucarlo
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{ vec2 q=vMapUv*1024.; if(distance(q,vec2(269.3,954.8))<60.) roughnessFactor=.31; else if(q.y<640.){ float d=abs(q.x-512.); float umido=max(vg(d,47.)*vg(q.y-416.,12.),.62*vg(d,31.)*vg(q.y-344.,40.)); roughnessFactor=mix(.59,.36,umido); } }')
      // l'ombra della palpebra sul bulbo e i due riflessi (il cielo sopra, la neve sotto): seguono la camera, non l'iride, come su una cosa bagnata
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 q=vMapUv*1024.; if(q.y>640.&&distance(q,vec2(269.3,954.8))<90.){ float y=vOcc.y-1.6862+.0105*vOcc.z, x=abs(vOcc.x)-.0325;
          diffuseColor.rgb*=mix(1.,.39,smoothstep(.0008,.0068,y+x*x*22.))*mix(.7,1.,smoothstep(-.0078,-.0048,y-x*x*14.));
          // La cornea sporge dal bulbo. Una calotta più curva raccoglie il
          // riflesso del cielo anche guardando la persona di tre quarti.
          vec3 v=normalize(vViewPosition), n=normalize(normal*1.54-v*.54);
          vec3 r=reflect(-v,n);
          float cielo=dot(r,normalize(vec3(-.28,.22,.93)));
          float neve=dot(r,normalize(vec3(.25,-.35,.90)));
          float visibile=1.-smoothstep(.52,.92,vOcc.z);
          float luceOcchio=dot(ambientLightColor,vec3(.21,.72,.07));
          #if NUM_DIR_LIGHTS > 0
            luceOcchio+=.22*dot(directionalLights[0].color,vec3(.21,.72,.07));
          #endif
          #if NUM_HEMI_LIGHTS > 0
            luceOcchio+=.38*dot(hemisphereLights[0].skyColor,vec3(.21,.72,.07));
          #endif
          totalEmissiveRadiance+=visibile*clamp(luceOcchio,0.,1.)*(vec3(1.5,1.65,1.8)*smoothstep(.976,.997,cielo)
            +vec3(.056,.076,.1)*smoothstep(.88,.995,neve)); } }`)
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
        vec2 q=vec2(vQ.x*.6+sin(vQ.y*.06)*1.4,vQ.y*.07); q.y+=ph(vec2(floor(q.x),3.))*7.; vec2 c=floor(q); float r=ph(c);
        if(r*.8+.2<vG.x*1.05 || abs(fract(q.x)-.5)>.56-.3*vG.x || vG.y<.12+.6*r) discard;
        diffuseColor.rgb=uTinta*(.26+.4*vG.x)*(.7+.5*ph(c+7.));`)
  }
  m.customProgramCacheKey = () => `pelo${tipo}`; return m
}

// ───────── I cappelli e i capelli lunghi: stanno nel gruppo della testa, come il casco
const dipinta = (g, tinta) => { g = g.index ? g.toNonIndexed() : g; const c = colore(tinta), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
const pezzo = (g, tinta, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => dipinta(g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))), tinta)
/** Il berretto rigido della divisa. Quelli di maglia e i cappellini sono di src/berretti.js. */
function divisa({ tinta, fascia, falda = '#15181d', rigido = true, stella = null }) {
  const P = []
  const prof = rigido ? [[1, -0.012], [1.01, 0.03], [1.02, 0.034], [1.17, 0.06], [1.19, 0.066], [1.06, 0.076], [0.4, 0.08], [0.001, 0.08]] : [[1.0, -0.02], [1.025, 0], [1.03, 0.025], [1.0, 0.045], [0.92, 0.063], [0.78, 0.078], [0.55, 0.089], [0.28, 0.094], [0.001, 0.095]]
  const L = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * 0.1, y + 0.012)), 48).scale(1, 1, 1.2)
  if (rigido) { const p = L.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.05) p.setY(i, p.getY(i) + 0.13 * -p.getZ(i)) ; L.computeVertexNormals() }
  P.push(dipinta(L, tinta)); if (fascia) P.push(dipinta(new THREE.LatheGeometry([[1.025, 0.004], [1.04, 0.01], [1.04, 0.032], [1.025, 0.038]].map(([r, y]) => new THREE.Vector2(r * 0.1, y)), 48).scale(1, 1, 1.2), fascia))
  const F = new THREE.PlaneGeometry(1, 1, 44, 14), p = F.attributes.position // la falda: attaccata alla fascia per tutto l'arco, scende in avanti e torna indietro da sotto, così ha uno spessore
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2.5, t = Math.min(1, (0.5 - p.getY(i)) * 2.1), sotto = p.getY(i) < 0, u = sotto ? Math.min(1, (p.getY(i) + 0.5) * 2.1) : t, l = 0.05 * Math.pow(Math.max(0, Math.cos(a * 1.2)), 0.7) * u; p.setXYZ(i, Math.sin(a) * (0.0985 + l * 0.4), 0.007 - l * 0.5 - (sotto ? 0.0028 : 0), -Math.cos(a) * (0.118 + l)) } F.computeVertexNormals()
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
  for (let i = 0; i < nodi; i++) for (const s of [-1, 1]) { const t = (i + (s > 0 ? 0.5 : 0)) / nodi, p = c.getPointAt(Math.min(1, t)), d = c.getTangentAt(Math.min(1, t)), r = 0.0205 * (1 - 0.35 * t), g = new THREE.SphereGeometry(1, 22, 9).scale(r * 0.72, r * 1.32, r * 0.7), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), s * 0.62))
    const fili = g.index ? g.toNonIndexed() : g, u = fili.attributes.uv, luci = Array.from({ length: u.count }, (_, j) => (0.42 + 0.75 * caso(Math.round(u.getX(j) * 22) % 22 + i * 3)) * (0.62 + 0.5 * Math.sin(Math.PI * u.getY(j)))) // i capelli corrono lungo la ciocca
      const o = dipinta(fili.applyMatrix4(new THREE.Matrix4().compose(p.addScaledVector(V(1, 0, 0.3).normalize(), s * r * 0.42), q, V(1, 1, 1))), colore(tinta).multiplyScalar(0.9 + 0.2 * caso(i * 2 + s))), a = o.attributes.color; luci.forEach((k, j) => a.setXYZ(j, a.getX(j) * k, a.getY(j) * k, a.getZ(j) * k)); out.push(o) }
  const f = c.getPointAt(1); out.push(dipinta(new THREE.SphereGeometry(0.0135, 10, 8).scale(1, 0.6, 1).translate(f.x, f.y, f.z), elastico), dipinta(new THREE.ConeGeometry(0.014, 0.05, 10).rotateX(Math.PI).translate(f.x, f.y - 0.03, f.z), tinta)); return out
}
/** Occhiali da sole a specchio, o da vista; in fronte o sul naso. */
function occhiali({ lente = '#1a1d22', montatura = '#15181d', su = false, tondi = false }) {
  const y = su ? 0.056 : -0.033, z = su ? -0.121 : -0.13, out = [], r = tondi ? 0.0215 : 0.0245
  for (const s of [-1, 1]) {
    out.push(dipinta(new THREE.TorusGeometry(r, 0.0019, 8, 26).scale(1.05, tondi ? 1 : 0.76, 1).translate(s * 0.0335, y, z), montatura)); if (lente) out.push(dipinta(new THREE.SphereGeometry(r * 1.9, 18, 10, 0, Math.PI * 2, 0, 0.55).rotateX(-Math.PI / 2).scale(1.05, tondi ? 1 : 0.76, 0.5).translate(s * 0.0335, y, z + r * 0.93), lente))
    const x0 = s * (0.0335 + r * 1.05), P = [[x0, y + 0.006, z + 0.001], [x0 + s * 0.010, y + 0.0075, z + 0.004], [s * 0.0735, y + 0.0085, z + 0.026], [s * 0.0805, y + 0.0095, z + 0.070], [s * 0.0835, y + 0.0085, z + 0.112], [s * 0.0830, y - 0.002, z + 0.128], [s * 0.0805, y - 0.017, z + 0.136]].map((q) => V(...q)) // la stanghetta: cerniera, tempia, giro dietro l'orecchio
    out.push(dipinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 34, 0.0017, 8), montatura), dipinta(new THREE.SphereGeometry(0.0019, 8, 6).translate(...P[6].toArray()), montatura), dipinta(new THREE.BoxGeometry(0.0062, 0.0042, 0.0034).translate(x0 + s * 0.003, y + 0.006, z + 0.0015), montatura))
  }
  out.push(dipinta(new THREE.CylinderGeometry(0.0018, 0.0018, 0.02, 6).rotateZ(Math.PI / 2).translate(0, y + 0.004, z - 0.002), montatura)); return out
}
// Le due teste hanno lo stesso scheletro, ma contorni e deformazioni
// differenti. Segui i lati liberi della pelle senza modificarne la griglia.
function bordoOrale(g) {
  const { position: p, uv } = g.attributes, indici = g.index.array
  const zona = i => p.getZ(i) > .105 && Math.abs(p.getX(i)) < .030 && Math.abs(uv.getY(i)*1024 - 414) < 6
  const lati = new Map(), n = p.count
  for (let k = 0; k < indici.length; k++) {
    const a = indici[k], b = indici[k%3 === 2 ? k-2 : k+1]
    if (!zona(a) || !zona(b)) continue
    if (!lati.delete(b*n+a)) lati.set(a*n+b, b)
  }
  const dopo = new Map()
  for (const [k,b] of lati) dopo.set(Math.floor(k/n),b)
  let i = [...dopo.keys()].sort((a,b) => p.getX(b)-p.getX(a))[0]
  const bordo = []
  while (dopo.has(i)) {
    bordo.push(i)
    const j = dopo.get(i)
    dopo.delete(i)
    i = j
  }
  return bordo.length >= 12 && i === bordo[0] ? bordo : []
}

const ARCATE = new WeakMap()
/** I denti: due arcate basse, nelle coordinate della testa. Quella di sotto segue la mandibola. */
function denti(da, giocatore = null) {
  if (ARCATE.has(da)) return ARCATE.get(da)
  const P = [], C = [], I = [], sotto = [], w = new THREE.Color()
  arcate(P, C, I, sotto, BOCCA, giocatore)
  // Dall'apertura alla gola con un'unica superficie. Le sezioni si
  // stringono dietro i premolari e risalgono a coprire le basi dei denti.
  // Profondità, semilarghezza, volta, pavimento (mm), quota di moto labiale.
  const imbocco = bordoOrale(da), labbro = da.attributes.position
  const anelli = [
    [120,21,1.3,3.8,.52], [115,21.5,3.1,5.9,.26], [110,22.5,5.8,8.5,.08],
    [104,22,7.8,10.8,0], [98,20.5,9,12.5,0], [91,18,10,13,0],
    [84,15,9,11.5,0], [78,11,7,9,0], [74,6,4,5,0]
  ]
  const cnt = imbocco.length || 32, inizio = sotto.length
  const buio = colore('#682431'), parete = colore('#a14a52')
  for (let j = imbocco.length ? -1 : 0; j < anelli.length; j++) {
    for (let h=0; h<cnt; h++) {
      const i = imbocco[h], a = h*2*Math.PI/cnt, x = Math.cos(a), y = -Math.sin(a)
      if (j < 0) {
        P.push(labbro.getX(i), labbro.getY(i), labbro.getZ(i))
        sotto.push(0)
      } else {
        const [z, r, su, giu] = anelli[j]
        const quota = y*(y>0 ? su : giu) - 1
        P.push(.001*r*x, BOCCA+.001*quota, .001*(z - Math.max(0,z-102)*.55*x*x))
        sotto.push(liscio(.72,-.72,y))
      }
      w.copy(buio).lerp(parete,liscio(8,-1,j)).multiplyScalar(.69 + .31*liscio(7,1,j))
      // Ombra graduale della guancia sul risvolto della mucosa.
      w.multiplyScalar(1 - .54*x**4*liscio(5,0,j))
      C.push(w.r,w.g,w.b)
      if (sotto.length > inizio+cnt) {
        const u = sotto.length-1, v = u + (h+1===cnt ? 1-cnt : 1)
        I.push(u-cnt,u,v-cnt,v-cnt,u,v)
      }
    }
  }
  const fondo = sotto.length
  P.push(0,BOCCA-.001,.072); sotto.push(.5); C.push(buio.r*.55,buio.g*.55,buio.b*.55)
  for (let h=0; h<cnt; h++) I.push(fondo-cnt+h,fondo,fondo-cnt+(h+1)%cnt)

  // Sezioni chiuse dalla radice alla punta. Il solco sfuma prima del bordo
  // arrotondato, dietro agli incisivi inferiori anche durante il morso.
  const dorso = [], rosa = colore('#ce6871'), bordo = colore('#a53d50')
  const radice = sotto.length, file = 14, lati = 24
  for (let j = 0; j <= file; j++) {
    const a = Math.PI*j/file, lungo = -Math.cos(a), sezione = Math.sin(a)
    for (let h = 0; h < (j === 0 || j === file ? 1 : lati); h++) {
      // Dorso largo e appiattito, radice nella gola e punta più stretta.
      // Il solco sfuma sulla punta. I due margini non si alzano all'unisono.
      const b = h*2*Math.PI/lati, x = Math.sin(b), y = Math.cos(b)
      const largo = sezione*(1 + .26*lungo*lungo)
      const alto = Math.max(0,y), solco = gob(x + .055*lungo,.18)*alto*sezione
      const spalla = gob(Math.abs(x)-.54,.28)*alto*sezione
      const rilievo = sezione*alto*(1-.38*lungo + .1*x) - .16*solco
      dorso.push([sotto.length, rilievo])
      const quota = .0046*y*largo - .00125*solco + .0007*spalla + .00038*x*sezione
      P.push(.0164*x*largo*(1-.22*lungo), BOCCA-.0083 + quota + .0013*lungo*lungo,
        .0935 + .0205*lungo)
      sotto.push(1)
      w.copy(bordo).lerp(rosa, .18 + .49*alto*sezione + .19*spalla - .2*solco)
        .multiplyScalar(.39 + .61*liscio(-.84,.6,lungo))
      C.push(w.r, w.g, w.b)
    }
  }
  const anello = (j,h) => radice + 1 + (j-1)*lati + h%lati
  for (let h = 0; h < lati; h++) {
    I.push(radice, anello(1,h), anello(1,h+1))
    for (let j = 1; j < file-1; j++) {
      const a = anello(j,h), b = anello(j,h+1)
      I.push(a, a+lati, b, b, a+lati, b+lati)
    }
    I.push(sotto.length-1, anello(file-1,h+1), anello(file-1,h))
  }
  const g = new THREE.BufferGeometry(), n = sotto.length, q = da.attributes, U = q.uv, k = Array.from({ length: U.count }, (_, i) => i).find((i) => { const x = U.getX(i) * 1024, y = U.getY(i) * 1024; return x > 105 && x < 141 && y > 760 && y < 900 })
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals()
  for (const nome of ['skinIndex', 'skinWeight']) { const A = q[nome], T = new A.array.constructor(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) T[i * 4 + j] = A.array[k * 4 + j]; g.setAttribute(nome, new THREE.BufferAttribute(T, 4, A.normalized)) }
  const c = Math.cos(0.27), m = Math.sin(0.27), T = Array.from({ length: 9 }, () => new Float32Array(n * 3))
  for (let i = 0; i < n; i++) if (sotto[i]) { const dy = P[i * 3 + 1] - CARDINE[0], dz = P[i * 3 + 2] - CARDINE[1]; T[MOSSE.apri][i * 3 + 1] = (dy * c - dz * m - dy) * sotto[i]; T[MOSSE.apri][i * 3 + 2] = (dy * m + dz * c - dz) * sotto[i] }
  // Il primo anello coincide con la pelle in ogni espressione. Poi la
  // mandibola prende gradualmente il posto del movimento del labbro.
  const volta = [1.10, .78, .35], laterale = [1.10, .88, .53]
  const guancia = [.0025, .00132, .00008]
  for (let h=0; h<imbocco.length; h++) {
    // La volta segue anche il canino, sfumando prima di passare al
    // labbro inferiore. Il centro conserva il profilo degli incisivi.
    const a = h*2*Math.PI/cnt, fianco = Math.cos(a)
    const centro = liscio(.02,.38,-Math.sin(a)), lato = liscio(.55,.88,Math.abs(fianco))
    for (let j=-1; j<anelli.length; j++) {
      const peso = j<0 ? 1 : anelli[j][4]
      if (!peso) break
      const k = 3*(inizio+(j+1)*cnt+h)
      for (let m=0; m<T.length; m++) {
        const A = da.morphAttributes.position[m].array
        const alzata = j>=0 && m===MOSSE.sorriso ? misto(peso,misto(volta[j],laterale[j],lato),centro) : peso
        for (let d=0; d<3; d++) T[m][k+d] = misto(T[m][k+d], A[3*imbocco[h]+d], d===1 ? alzata : peso)
      }
      // In apertura la guancia si tende tra commissura e premolari.
      // Lascia fermo il contorno comune con la pelle.
      if (j>=0) T[MOSSE.apri][k] += guancia[j] * fianco**5
    }
  }
  // Nelle vocali arrotondate il dorso della lingua si alza e arretra.
  for (const [i, k] of dorso) {
    T[MOSSE.stretta][i * 3 + 1] = k * .0018
    T[MOSSE.stretta][i * 3 + 2] = -k * .0025
  }
  // Anche il riflesso segue la rotazione della mandibola e il dorso che
  // si solleva. Si calcola una volta, solo per le tre mosse della bocca.
  const ferme = new THREE.BufferAttribute(new Float32Array(n*3), 3)
  const normali = T.map((delta, indice) => {
    if (indice !== MOSSE.apri && indice !== MOSSE.stretta && indice !== MOSSE.sorriso) return ferme
    const posa = new THREE.BufferGeometry().setIndex(g.index)
    const punti = g.attributes.position.clone()
    for (let j = 0; j < delta.length; j++) punti.array[j] += delta[j]
    posa.setAttribute('position', punti)
    posa.computeVertexNormals()
    const N = posa.attributes.normal
    for (let j = 0; j < delta.length; j++) N.array[j] -= g.attributes.normal.array[j]
    return N
  })
  g.morphTargetsRelative = true
  g.morphAttributes = { position: T.map(t => new THREE.BufferAttribute(t, 3)), normal: normali }
  ARCATE.set(da,g)
  return g
}
const FATTI = { divisa, chioma, treccia, occhiali }
/** Ciocche vere: nastrini sottili che partono dalla pelle, scendono e si assottigliano. Danno la direzione e il bordo; sotto, pochi gusci fanno il fitto. */
const DOVE = { ...NEVE, ciglia: (x, y) => { const d = Math.abs(x - 512); return liscio(16, 32, d) * (1 - liscio(88, 112, d)) * gob(y - 258 - (d - 70) ** 2 * 0.0022, 8) } }
function ciocche(chi, tipo, geo, quante, lungo, largo = 0.0032) {
  const k = `${chi.id}:c:${tipo}`; let g = GUSCI.get(k); if (g) return g
  const I = geo.index, U = geo.attributes.uv, P = geo.attributes.position, N = geo.attributes.normal, dove = DOVE[tipo], T = [], a = V(), b = V(), c = V(), w = (i) => { const y = U.getY(i) * 1024; return y < 640 && P.getY(i) > 1.55 ? dove(U.getX(i) * 1024, y) : 0 }
  let somma = 0; for (let i = 0; i < I.count; i += 3) { const v = [0, 1, 2].map((j) => I.getX(i + j)), m = Math.max(...v.map(w)); if (m < 0.03) continue; a.fromBufferAttribute(P, v[0]); b.fromBufferAttribute(P, v[1]).sub(a); c.fromBufferAttribute(P, v[2]).sub(a); somma += b.cross(c).length() * (0.3 + m); T.push([v, somma]) }
  const G = 5, pos = [], nor = [], fil = [], capi = [], idx = [], p = V(), n = V(), giu = V(), d = V(), l = V(), M = geo.morphAttributes.position, mosse = M.map(() => []); let s = 11
  const dado = () => caso(s++ * 1.37 + 0.5)
  for (let q = 0, fatte = 0; q < quante * 3 && fatte < quante; q++) {
    const t = dado() * somma; let lo = 0, hi = T.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; T[m][1] < t ? lo = m + 1 : hi = m }
    const v = T[lo][0]; let e = dado(), f = dado(); if (e + f > 1) { e = 1 - e; f = 1 - f } const B = [1 - e - f, e, f]; let x = 0, y = 0; p.set(0, 0, 0); n.set(0, 0, 0)
    v.forEach((i, j) => { x += U.getX(i) * 1024 * B[j]; y += U.getY(i) * 1024 * B[j]; p.addScaledVector(a.fromBufferAttribute(P, i), B[j]); n.addScaledVector(a.fromBufferAttribute(N, i), B[j]) }); n.normalize()
    const fitto = dove(x, y); if (fitto < 0.06 + 0.5 * dado()) continue
    fatte++; const lato = Math.sign(p.x) || 1, ciuffo = caso(Math.floor(x / 17) * 7.1 + Math.floor(y / 30) * 3.3) - 0.5, L = lungo * (0.35 + 0.65 * fitto) * (0.62 + 0.5 * dado())
    if (tipo === 'baffi') giu.set(lato * (0.55 + 0.5 * liscio(0, 0.03, Math.abs(p.x))), -0.75, 0.1); else if (tipo === 'ciglia') giu.set(lato, 0.35 - 0.9 * liscio(0.03, 0.055, Math.abs(p.x)), 0); else giu.set(-lato * 0.1 + ciuffo * 0.35, -1, 0.12)
    giu.x += (dado() - 0.5) * 0.3; giu.addScaledVector(n, -giu.dot(n)).normalize(); l.crossVectors(giu, n).applyAxisAngle(giu, (dado() - 0.5) * 1.5).normalize()
    const sciolto = tipo === 'barba' ? 0.34 + 0.2 * dado() : tipo === 'ciglia' ? 0.3 : 0.3 + 0.15 * dado(), largh = largo * (0.7 + 0.6 * dado()), seme = dado(), capo = v[B.indexOf(Math.max(...B))], qui = pos.length / 3
    for (let j = 0; j < G; j++) for (const z of [-1, 1]) {
      const h = j / (G - 1), r = L * h; d.copy(p).addScaledVector(n, -0.0006 + r * sciolto * (1 - 0.55 * h)).addScaledVector(giu, r).addScaledVector(l, z * largh * 0.5 * (1 - 0.55 * h * h)); if (tipo === 'barba') d.y -= r * h * 0.22
      pos.push(d.x, d.y, d.z); a.copy(n).addScaledVector(l, z * 0.35).normalize(); nor.push(a.x, a.y, a.z); fil.push(z, h, seme, fitto); capi.push(capo)
      M.forEach((A, m) => { for (let o = 0; o < 3; o++) mosse[m].push(A.array[v[0] * 3 + o] * B[0] + A.array[v[1] * 3 + o] * B[1] + A.array[v[2] * 3 + o] * B[2]) })
    }
    for (let j = 0; j < G - 1; j++) { const o = qui + j * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
  }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('filo', new THREE.Float32BufferAttribute(fil, 4)); g.setIndex(idx)
  for (const nome of ['skinIndex', 'skinWeight']) { const A = geo.attributes[nome], O = new A.array.constructor(capi.length * 4); capi.forEach((v, i) => { for (let j = 0; j < 4; j++) O[i * 4 + j] = A.array[v * 4 + j] }); g.setAttribute(nome, new THREE.BufferAttribute(O, 4, A.normalized)) }
  g.morphTargetsRelative = true; g.morphAttributes = { position: mosse.map((q) => new THREE.Float32BufferAttribute(q, 3)) }; GUSCI.set(k, g); return g
}
function ciocca(tinta) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, side: THREE.DoubleSide, ...BORDI }), U = { uTinta: { value: colore(tinta) } }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 filo; varying vec4 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=filo;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTinta; varying vec4 vF; float fh(float x){ return fract(sin(x*91.7+vF.z*317.)*4375.5); }').replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;')
      .replace('#include <color_fragment>', `
        float x=(vF.x*.5+.5)*5.+.35*sin(vF.y*5.+vF.z*6.), n=floor(x), u=abs(fract(x)-.5)*2., px=fwidth(x), punta=.62+.38*fh(n);
        float a=smoothstep(.82+px,.82-px-.25*vF.y,u); a=mix(a,.72,smoothstep(.6,1.6,px)); a*=smoothstep(punta,punta-.16,vF.y)*smoothstep(1.02,.86,abs(vF.x));
        if(a<.06) discard; diffuseColor.a=a; // da lontano i peli si fondono in un nastro morbido, senza grana
        diffuseColor.rgb=uTinta*(.34+.72*smoothstep(0.,.65,vF.y))*(.68+.5*fh(n+3.))*(.85+.3*vF.z);`)
  }
  m.customProgramCacheKey = () => 'ciocca'; return m
}

const LUCIDI = new Set(['occhiali'])

/** Dove si taglia la testa sotto il cappello: [quota davanti, quanto scende ai lati, quanto scende ancora sulla nuca]. */
const TAGLIO = { marinaio: [1.764, 0.045, 0.010], maglia: [1.75, 0.05, 0.016], cappellino: [1.752, 0.026, 0], divisa: [1.74, 0.02, 0.004] }
const chiCopre = (chi) => { for (const [t, q] of chi.addosso ?? []) if (t === 'divisa' || q.cappello) return t === 'divisa' || q.cappello === 'cappellino' ? (t === 'divisa' ? t : 'cappellino') : q.cappello === 'marinaio' ? 'marinaio' : 'maglia' }

// Un solo materiale per la cavità, con riflesso più largo sulle mucose.
// L'illuminazione indiretta delle corone non va tinta due volte di bruno.
function materialeBocca() {
  const M = new THREE.MeshStandardMaterial({
    vertexColors: true, color: 0xffffff, metalness: 0, roughness: .69,
    side: THREE.DoubleSide, envMapIntensity: .68
  })
  M.onBeforeCompile = q => {
    const comune = '#include <common>\nvarying float vIngresso; varying vec3 vArcata;'
    q.vertexShader = q.vertexShader.replace('#include <common>', comune)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvIngresso=smoothstep(.068,.121,position.z); vArcata=position;')
    q.fragmentShader = q.fragmentShader.replace('#include <common>', comune)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float smalto = smoothstep(.44,.74,diffuseColor.g/max(.001,diffuseColor.r));
        roughnessFactor = mix(roughnessFactor, .40, smalto);
        { // un dente alla volta: il solco scuro fra due corone, il colletto caldo, il bordo quasi trasparente. Le misure sono quelle di arcate.js
          float y = (vArcata.y-${BOCCA.toFixed(5)})*1000., su = step(-2.6,y), a = abs(atan(vArcata.x/.0235,(vArcata.z-.0945)/.0272));
          vec4 k = mix(vec4(.25,.48,.74,1.),vec4(.34,.61,.86,1.07),su); vec4 d4 = abs(vec4(a)-k); float d = min(min(a,min(d4.x,d4.y)),min(d4.z,d4.w))*25., px = max(.06,fwidth(a)*25.);
          float t = clamp(mix((y+10.6)/7.4,(7.-y)/9.2,su),0.,1.), solco = exp(-pow(d/max(.24,px),2.))*(.5+.5*smoothstep(1.,.35,t))*min(1.,.24/px+.25), nd = floor(a*5.3)+7.*su+3.*step(0.,vArcata.x);
          vec3 dente = mix(vec3(.90,.78,.62),vec3(.97,.94,.90),smoothstep(.05,.7,t)); dente = mix(dente,vec3(.80,.84,.90),.55*smoothstep(.82,1.,t));
          dente *= .93+.07*sin(nd*4.7); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*dente*mix(vec3(1.),vec3(.34,.20,.17),solco), smalto);
          // la lingua: papille fitte sul dorso, solco in mezzo, bordi più scuri e umidi
          float carne = (1.-smalto)*smoothstep(-13.,-11.,y)*smoothstep(-1.,-4.,y)*smoothstep(.0175,.0150,abs(vArcata.x))*smoothstep(.074,.084,vArcata.z);
          vec2 g = vArcata.xz*vec2(1500.,1250.); float pap = sin(g.x+1.7*sin(g.y*.31))*sin(g.y+1.3*sin(g.x*.27)), vic = 1.-smoothstep(.35,1.2,max(fwidth(g.x),fwidth(g.y))), lar = abs(vArcata.x)/.0164;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.98,1.12,1.08)*(1.+.16*pap*vic)*(1.-.34*exp(-pow(vArcata.x/.0013,2.)))*mix(1.05,.66,smoothstep(.45,1.,lar)), carne);
          roughnessFactor = mix(roughnessFactor, .42+.12*pap*vic, carne);
        }`)
      .replace('#include <opaque_fragment>', `
        // Luce rimbalzata dalle pareti, proporzionale alla luce di scena.
        float luceBocca = 0.;
        #if NUM_DIR_LIGHTS > 0
          luceBocca = dot(directionalLights[0].color, vec3(.2126,.7152,.0722));
        #endif
        float luceRiflessa = luceBocca/(2.+luceBocca);
        vec3 diffusa = totalDiffuse*.76 + diffuseColor.rgb*luceRiflessa*mix(.24,.30,smalto);
        vec3 velo = totalSpecular / (vec3(1.) + totalSpecular*mix(65.,24.,smalto));
        outgoingLight = (diffusa + velo)*mix(.36,.86,vIngresso);
        #include <opaque_fragment>`)
  }
  return M
}

/** Solo la bocca che si apre, coi suoi denti, sulla faccia che c'è già: per chi gioca (src/viso-mio.js). Restituisce le maglie da muovere. */
export function conBocca(sciatore, base) {
  let o = null; sciatore.atleta.gruppo.traverse((q) => { if (q.isSkinnedMesh && q.material.name === 'testa') o = q }); const g = o.geometry = testa({ id: `gioca:${base}`, base }, o.geometry); o.updateMorphTargets()
  const M = materialeBocca()
  const m = new THREE.SkinnedMesh(denti(g, base), M); m.frustumCulled = false; o.parent.add(m); m.bind(o.skeleton, o.bindMatrix); m.updateMorphTargets(); return [o, m]
}

/** Mette a `sciatore` (quando è pronto) la faccia di `chi`. Restituisce { mosse: Float32Array, teste: [mesh] }. */
export function daiVolto(sciatore, chi) {
  const A = sciatore.atleta; let testaM = null; A.gruppo.traverse((o) => { if (o.isSkinnedMesh && o.material.name === 'testa') testaM = o })
  const g = testa(chi, testaM.geometry, true); testaM.geometry = g; testaM.updateMorphTargets()
  const coperto = chiCopre(chi); unisciVolto(testaM.material, chi, coperto && TAGLIO[coperto])
  const teste = [testaM]
  { const m = new THREE.SkinnedMesh(denti(g), materialeBocca()); m.frustumCulled = false; testaM.parent.add(m); m.bind(testaM.skeleton, testaM.bindMatrix); m.updateMorphTargets(); teste.push(m) }
  const vecchi = teste.vecchi = [] // barba, baffi e chiome di prima: restano solo se i corpi comuni non ci sono (corpo-attore.js li spegne)
  const cresce = (tipo, q, n) => { const G = guscio(chi, tipo, g, n, q.lunga), m = new THREE.SkinnedMesh(G, pelo(q.colore ?? chi.capelli, q.lunga, tipo)); m.frustumCulled = false; m.castShadow = false; testaM.parent.add(m); m.bind(testaM.skeleton, testaM.bindMatrix); m.updateMorphTargets(); teste.push(m) }
  const peli = (tipo, q, quante, largo) => { const m = new THREE.SkinnedMesh(ciocche(chi, tipo, g, quante, q.lunga, largo), ciocca(q.colore ?? chi.capelli)); m.frustumCulled = false; m.receiveShadow = true; testaM.parent.add(m); m.bind(testaM.skeleton, testaM.bindMatrix); m.updateMorphTargets(); teste.push(m) }
  const cresceTutto = (tipo, q) => { const n = teste.length; cresce(tipo, { ...q, lunga: q.lunga * 0.5 }, 5); peli(tipo, q, tipo === 'barba' ? 1500 : 420); vecchi.push(...teste.slice(n)) }
  if (chi.barba?.lunga) cresceTutto('barba', chi.barba); if (chi.baffi?.lunga) cresceTutto('baffi', chi.baffi); if (chi.barba?.lunga && !chi.baffi) cresceTutto('baffi', { ...chi.barba, lunga: Math.min(0.012, chi.barba.lunga) })
  if (chi.rughe >= 0.5 && !chi.donna) peli('ciglia', { lunga: 0.0095, colore: '#' + colore(chi.capelli).multiplyScalar(0.8).getHexString() }, 130, 0.0022)
  calzaSciatore(sciatore) // il casco e la mascherina che aveva, sulla faccia nuova
  if (chi.addosso) {
    for (const o of [...sciatore.testa.children]) if (!chi.casco) o.visible = false
    const sotto = chi.addosso.find(([t, q]) => t === 'testa' && chi.addosso.some(([u]) => u === 'mascherina') && q.cappello)?.[1]; let berretto = null, sopra = null
    const opachi = [], vetri = [], pelosi = []; for (const [tipo, q] of chi.addosso) if (tipo === 'testa') { const c = cappelloDialogo(q), k = 1 + (chi.forma?.largo ?? 0); c.scale.set(k, 1, 1); c.traverse((o) => { o.castShadow = o.isMesh }); sciatore.testa.add(c); berretto = c } else if (tipo === 'mascherina') { const c = maschera(q.modello ?? 'sfera', q, 0, { dove: 'casco', ...(sotto ? { lana: lana(sotto.cappello, sotto.seme ?? 1) } : { casco: 'monte' }) }), k = 1 + (chi.forma?.largo ?? 0); c.scale.set(k, 1, 1); sciatore.testa.add(c); sopra = c } // sulla fronte, sopra la lana: l'elastico gira attorno al berretto
      else (LUCIDI.has(tipo) ? vetri : tipo === 'chioma' || tipo === 'treccia' ? pelosi : opachi).push(...FATTI[tipo](q))
    if (berretto && sopra) premi(berretto, sopra)
    for (const [L, r, k] of [[opachi, 0.86, 0], [vetri, 0.12, 0.55], [pelosi, 0.86, 0]]) if (L.length) { const o = new THREE.Mesh(mergeGeometries(L.map((q) => { q.deleteAttribute('uv'); return q.index ? q.toNonIndexed() : q })), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: k, side: THREE.DoubleSide })); o.castShadow = true; if (L === vetri) o.name = 'occhiali'; sciatore.testa.add(o); if (L === pelosi) vecchi.push(o) }
  }
  return teste
}
