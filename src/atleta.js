import { TELEFONO } from './edifici-livelli.js'
import { SOPRA_COSCE, SOTTO_ORLO } from './giacca-cosce.js'
import { gomitoSegue, portata, ricorda } from './gomito.js'
import { FORMA } from './gamba-viva.js'
import { sopraNeve } from './contatto-arto.js'
import { orloAtleta } from './orlo-atleta.js'
import { caricaPezze, foderaAtleta } from './tute-dettagli.js'
// Lo sciatore è una persona vera (modelli Microsoft Rocketbox, licenza MIT) vestita da sci.
// Si muove sulle articolazioni calcolate dal tuo corpo: caviglie e mani arrivano esattamente lì.
import * as THREE from 'three'
import { seMosso } from './luce.js'
import { LUCE_STOFFA, TUTA_RUVIDA } from './luce-stoffa.js'
import { IMPUNTURE } from './tute-tessuto.js'
import { infittisci } from './infittisci.js'
import { giunti, ombraSnodata, snoda, torsione } from './giunti.js'
import { insanguinabile, nuoveFerite } from './ferite.js'
import { nuovaVernice, verniciabile } from './vernice-pelle.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { limita } from './corpo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), M4 = new THREE.Matrix4()
const terna = (x, y) => { const a = x.clone().normalize(), z = V().crossVectors(a, y).normalize(), u = V().crossVectors(z, a); return Q().setFromRotationMatrix(M4.makeBasis(a, u, z)) }
const ternaY = (y, x) => { const b = y.clone().normalize(), z = V().crossVectors(x, b).normalize(), a = V().crossVectors(b, z); return Q().setFromRotationMatrix(M4.makeBasis(a, b, z)) }
const MODELLI = {}, TUTE = {}
/** La tuta modellata in Blender (strumenti/tuta.py): posizioni, normali, coordinate per il disegno, pesi, triangoli. */
async function tuta() { // la stessa per tutti e due: stesso corpo, colori diversi
  const base = `${import.meta.env.BASE_URL}atleti/tuta`, car = new THREE.TextureLoader()
  const [t, b, rilievo, pezze] = await Promise.all([fetch(base + '.json').then((r) => r.json()), fetch(base + '.bin').then((r) => r.arrayBuffer()), car.loadAsync(base + '_n.jpg'), caricaPezze(`${import.meta.env.BASE_URL}atleti/`)])
  if (TELEFONO) { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = k.height = 1024; x.imageSmoothingQuality = 'high'; x.drawImage(rilievo.image, 0, 0, 1024, 1024); rilievo.image = k } // un punto per 2 mm di stoffa: lo schermo del telefono non ne mostra di più, e sono 16 MB in meno sulla scheda
  rilievo.anisotropy = 8
  let o = 0; const leggi = (T, k) => { const a = new T(b, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a }, V = t.vertici, g = new THREE.BufferGeometry()
  for (const [nome, T, k] of [['position', Float32Array, 3], ['normal', Float32Array, 3], ['disegno', Float32Array, 4], ['skinWeight', Float32Array, 4], ['skinIndex', Uint16Array, 4], ['uv', Float32Array, 2]]) g.setAttribute(nome, new THREE.BufferAttribute(leggi(T, V * k), k))
  g.setIndex(new THREE.BufferAttribute(leggi(Uint16Array, t.indici), 1))
  foderaAtleta(g, pezze?.atleta)
  orloAtleta(g)
  infittisci(g) // spalle e maniche tonde anche da vicino
  return { g, ossa: t.ossa, misure: t.misure, rilievo }
}
export const atletiPronti = Promise.all(['tu', 'maestro'].map(async (n) => { MODELLI[n] = (await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}atleti/${n}.gltf`)).scene; TUTE[n] = await (TUTE.una ??= tuta()) }))

const SCRITTE = new Map()
/** La scritta sulla schiena della giacca, disegnata una volta per colore. */
function scritta(C) {
  const chiave = `${C.scritta}|${C.filo}`
  if (!SCRITTE.has(chiave)) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'), colore = `#${new THREE.Color(C.filo).getHexString()}`
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = colore; x.font = 'italic 800 104px "Barlow Condensed", sans-serif'; x.fillText(C.scritta, 256, 70, 480)
    x.beginPath(); x.moveTo(70, 132); x.lineTo(470, 132); x.lineTo(458, 148); x.lineTo(58, 148); x.fill()
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; SCRITTE.set(chiave, t)
  }
  return SCRITTE.get(chiave)
}

// Le pieghe che nascono dal movimento: quanto è alta la stoffa in un punto, dai gomiti, dalle ginocchia, dalle anche e
// dal busto di adesso. La stessa funzione sposta i vertici (il profilo) e inclina la luce nei pixel (il dettaglio).
const PIEGHE = `
uniform vec2 uFletti,uGom,uGin,uIncavo; uniform vec4 uAlza; uniform vec3 uBusto,uFondo; // uFondo: dove passano le ossa di polpaccio e avambraccio (z), e l'orlo dei pantaloni (y)
// l'asse vero della manica nelle coordinate del disegno, misurato sulla tuta: il braccio lì è disegnato in avanti, non dove sta l'osso
float asseF(float t){ return .022+.245*t+.30*max(0.,t-.285); } float asseV(float t){ return -.003-.13*max(0.,t-.24); }
float gob(float d,float w){ d/=w; return exp(-d*d); }
float cresta(float a){ float s=sin(a); return s*(1.35-.35*abs(s)); }
${FORMA}float piega(vec3 d,float tipo){
  if(tipo>1.5) return 0.;
  float ax=abs(d.x), l=step(0.,d.x), s=l*2.-1., n=1.7*sin(d.x*27.+d.z*19.)*sin(d.y*17.+d.z*11.+1.3), h=0.;
  if(tipo<.5){
    float g=mix(uGin.y,uGin.x,l), u=mix(uFletti.y,uFletti.x,l), dietro=1.-smoothstep(-.03,.035,d.z-uFondo.x);
    { vec2 q=vec2(ax-.112,d.z-uFondo.x); q/=max(length(q),.02); h+=.8*formaGamba(d.y-mis2.x,max(q.y,0.),max(-q.y,0.)); } // la stessa gamba degli altri: coscia, rotula, polpaccio
    h+=g*(.0088*dietro*cresta(d.y*172.+n)*gob(d.y-mis2.x,.055)-.004*(1.-dietro)*gob(d.y-mis2.x,.05)*cresta((d.y+ax*.5)*96.+n));
    h+=u*.0065*smoothstep(-.02,.05,d.z)*cresta((d.y+ax*.75)*118.+n)*gob(d.y-mis.z+.075,.06);
    h+=(.35+.65*g)*.0042*cresta((d.y-s*d.z*.35)*128.+n)*gob(d.y-mis2.y-.2,.05);
    // l'orlo si posa sullo scarpone: davanti rompe in due pieghe sul collo del piede, dietro si accascia, e il bordo ondeggia
    float o=d.y-uFondo.z+.005*sin(d.x*61.+1.1*s)+.004*sin(d.z*47.+s), dv=smoothstep(-.03,.06,d.z-uFondo.x), lato=ax-.112;
    h+=dv*(.62+.5*u+.25*g)*(.0095*gob(o-.088,.018)-.0072*gob(o-.056,.013)+.0082*gob(o-.030,.014)-.004*gob(o-.008,.010));
    h+=(1.-dv)*.0058*cresta(o*96.+1.4*n+ax*30.)*gob(o-.055,.045);
    h+=.0042*sin(atan(d.z-uFondo.x-.01,lato)*5.+2.*s)*(1.-smoothstep(.0,.055,o));
    return h;
  }
  float t=(ax-mis.w)*.72+(mis.y-d.y)*.69, m=smoothstep(mis.w-.02,mis.w+.035,ax), g=mix(uGom.y,uGom.x,l), dentro=smoothstep(-.03,.03,d.z-asseF(t));
  h+=m*g*(.0045*dentro*cresta((t-.285)*150.+n)*gob(t-.285,.062)+.0016*cresta((t+.45*d.z)*92.+n)*gob(t-.17,.07));
  float b=1.-m, av=smoothstep(-.02,.05,d.z), giu=smoothstep(mis.x+.02,mis.x+.07,d.y)*(1.-smoothstep(mis.y-.2,mis.y-.1,d.y));
  h+=b*max(uBusto.x,0.)*av*.0085*cresta(d.y*112.+n)*gob(d.y-mis.x-.15,.085);
  float rado=.5+.5*sin(d.x*23.+d.y*9.+2.*sin(d.y*13.-d.x*8.)); // mai tutte uguali: nascono e muoiono
  h+=b*giu*abs(uBusto.y)*.0056*rado*cresta((d.y+d.x*sign(uBusto.y)*(av*2.-1.)*.85)*58.+1.6*n+1.4*sin(d.x*15.-d.y*7.));
  h+=b*giu*max(0.,uBusto.z*s)*smoothstep(.05,.14,ax)*.0075*(.4+.6*rado)*cresta(d.y*88.+1.5*n);
  return h;
}`

// Quanta neve c'è addosso in un punto (0..1): dal lato che ha toccato, e sulle gambe fin dove si affonda, col bordo frastagliato. g: grana 0..1.
const COPERTA = `
float lato(vec3 n, vec4 L){ return max(max(L.x*smoothstep(-.3,.5,n.z),L.y*smoothstep(-.3,.5,-n.z)),max(L.z*smoothstep(-.1,.7,n.x),L.w*smoothstep(-.1,.7,-n.x))); }
float coperta(vec4 d, vec3 n, float g, vec4 m, vec2 m2){
  float braccio=smoothstep(m.w-.02,m.w+.03,abs(d.x))*step(.5,d.w), b=lato(n,uNeveB), c=lato(n,uNeveC), corpo=mix(c,b,smoothstep(m.x-.05,m.x+.2,d.y));
  corpo*=.72+.56*g; // il bordo non è mai una sfumatura: chiazze
  float fin=uNeveG.x+.05*smoothstep(-.2,.6,n.z)+.13*(g-.5), gamba=uNeve.y*(1.-smoothstep(fin-.12,fin+.04,d.y))*(1.-braccio)*(.86+.14*smoothstep(-.5,.5,n.z))*mix(1.3,.72,smoothstep(m2.y-.02,max(fin,m2.y+.08),d.y)); // fitta sull'orlo, rada salendo
  return max(corpo,gamba);
}`

// Fin dove sale lo scaldacollo sulla testa: sotto il mento davanti, fin dentro il casco dietro.
// uGiu: tirato sotto il mento, per bere e mangiare.
const SCIARPA = '\nuniform float uGiu; float sciarpa(vec3 p){ float d=1.-smoothstep(-.045,.075,p.z); return mix(1.592+.108*(d), 1.545+.075*(d), uGiu); }\n'

export class Atleta {
  /** colori: { giacca, spalle, pantaloni, guanti, filo, scritta } */
  constructor(tipo, colori) {
    this.tipo = tipo; this.sciarpaGiu = { value: 0 }; this.gola = { value: 0 }; this.bocca = { value: 0 } // il viso che beve e mangia: src/viso-mio.js
    const g = this.gruppo = new THREE.Group(), m = clone(MODELLI[tipo]); g.add(m); g.updateMatrixWorld(true)
    const B = this.B = {}; m.traverse((o) => { if (o.isBone) B[o.name] = o })
    this.tinta = { value: new THREE.Vector4(1, 0.05, 0.03, 0) }; this.scelta = { value: 0 }; this.fletti = { value: new THREE.Vector2() }; this.vento = { value: new THREE.Vector2() }
    this.alza = { value: new THREE.Vector4() }; this.gom = { value: new THREE.Vector2() }; this.gin = { value: new THREE.Vector2() }; this.busto = { value: new THREE.Vector3() }; this.neve = { value: new THREE.Vector2() }; this.neveB = { value: new THREE.Vector4() }; this.neveC = { value: new THREE.Vector4() }; this.neveG = { value: new THREE.Vector2() }; this.brina = { value: 0 }; /* neve addosso: busto e cosce [davanti, dietro, sinistra, destra], gambe [fin dove, quanto è farina] */ this.molle = { value: new THREE.Vector2() }; this.cosce = { value: [V(), V(), V(), V()] }; this.coperto = { value: 1 }; this.taglio = { value: 1.548 } // coperto: casco e mascherina in testa; taglio: fin dove scende lo scaldacollo
    // pieghe vive e neve addosso
    this.completo(m, TUTE[tipo], colori) // va cucito sullo scheletro a riposo, prima di girarlo e scalarlo
    m.rotation.y = Math.PI; g.updateMatrixWorld(true)
    // Stessa lunghezza di gamba dello sciatore che calcola la fisica.
    const dist = (a, b) => B[a].getWorldPosition(V()).distanceTo(B[b].getWorldPosition(V()))
    const scala = 0.87 / (dist('L_Thigh', 'L_Calf') + dist('L_Calf', 'L_Foot')); m.scale.multiplyScalar(scala); g.updateMatrixWorld(true)
    this.scala = scala
    m.traverse((o) => { if (o.isSkinnedMesh && !o.userData.tuta) this.vesti(o, colori) })
    const L = this.legame = {}; for (const [n, b] of Object.entries(B)) L[n] = { q: b.getWorldQuaternion(Q()), p: b.getWorldPosition(V()), l: b.quaternion.clone() }
    const dir = (a, b) => L[b].p.clone().sub(L[a].p).normalize(); this.radice = B.Pelvis.parent; this.rq = this.radice.getWorldQuaternion(Q()).invert()
    const X = V(1, 0, 0), R = this.riposo = {}
    for (const s of ['L', 'R']) {
      R[s + 'cos'] = ternaY(dir(`${s}_Thigh`, `${s}_Calf`), X).invert(); R[s + 'tib'] = ternaY(dir(`${s}_Calf`, `${s}_Foot`), X).invert()
      const om = dir(`${s}_UpperArm`, `${s}_Forearm`), av = dir(`${s}_Forearm`, `${s}_Hand`), cer = V().crossVectors(om, av).normalize(); R[s + 'om'] = ternaY(om, cer).invert(); R[s + 'av'] = ternaY(av, cer).invert(); R[s + 'cer'] = cer
    }
    this.lun = { cos: L.L_Thigh.p.distanceTo(L.L_Calf.p), tib: L.L_Calf.p.distanceTo(L.L_Foot.p), om: L.L_UpperArm.p.distanceTo(L.L_Forearm.p), av: L.L_Forearm.p.distanceTo(L.L_Hand.p) }
    this.cima = V(); this.gambe = []; this.braccia = [] // le mani vere restano nascoste: ci sono i guanti di attrezzi.js
  }

  completo(m, T, C) {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, side: THREE.DoubleSide, normalMap: T.rilievo, normalScale: new THREE.Vector2(0.9, 0.9) }); mat.userData.tuta = true; const ferite = mat.userData.sangue = nuoveFerite(), vernice = mat.userData.schizzi = nuovaVernice(); const col = (c) => ({ value: new THREE.Color(c) }), Mi = T.misure, fondo = new THREE.Vector3(this.B.L_Calf.getWorldPosition(V()).z, this.B.L_Forearm.getWorldPosition(V()).z, 0); { const D = T.g.attributes.disegno; let y = 9; for (let i = 0; i < D.count; i++) if (D.getW(i) < 0.5) y = Math.min(y, D.getY(i)); fondo.z = y }
    const tinte = { cG: col(C.giacca), cS: col(C.spalle), cP: col(C.pantaloni), cL: col(C.filo) } // colora(): l'armadio cambia questi quattro colori
    this.colora = (c) => { const n = { ...C, ...c }; tinte.cG.value.set(n.giacca); tinte.cS.value.set(n.spalle); tinte.cP.value.set(n.pantaloni); tinte.cL.value.set(n.filo); this.tinteCollo.cS.value.set(n.pantaloni).multiplyScalar(0.5); this.tinteCollo.cL.value.set(n.filo) }
    this.tinteCollo = { cS: { value: new THREE.Color(C.pantaloni).multiplyScalar(0.5) }, cL: col(C.filo) } // lo scaldacollo segue la tuta
    const incavo = new THREE.Vector2(0, 1)
    // Il banco può togliere i guanti prima del primo disegno o durante un cambio di materiale.
    this.lungaManica = { value: .457 }
    mat.onBeforeCompile = (q) => {
      snoda(q, this.snodi); insanguinabile(q, ferite, 'vD.xyz'); verniciabile(q, vernice, 'vD.xyz') // gomiti e ginocchia: src/giunti.js; le macchie di sangue: src/ferite.js; di vernice: src/vernice-pelle.js
      Object.assign(q.uniforms, { uIncavo: { value: incavo }, uAlza: this.alza, uFletti: this.fletti, uVento: this.vento, uGom: this.gom, uGin: this.gin, uBusto: this.busto, uNeve: this.neve, uNeveB: this.neveB, uNeveC: this.neveC, uNeveG: this.neveG, uBrina: this.brina, uMolle: this.molle, uCosce: this.cosce, uFondo: { value: fondo }, ...tinte, uManica: this.lungaManica, tinta: this.tinta, scelta: this.scelta, scritta: { value: scritta(C) },
        mis: { value: new THREE.Vector4(Mi.orlo, Mi.spalla, Mi.anca, Mi.sx) }, mis2: { value: new THREE.Vector2(Mi.ginocchio, Mi.caviglia) } })
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 disegno; attribute vec2 paramento; varying vec2 vPezza; varying vec4 vD; varying vec3 vNr; uniform vec2 uNeve,uNeveG; uniform vec4 uNeveB,uNeveC; uniform vec2 uVento; uniform vec2 uMolle; uniform vec3 uCosce[4]; uniform vec4 mis; uniform vec2 mis2;' + PIEGHE + COPERTA).replace('#include <project_vertex>', '#include <project_vertex>\nif(disegno.w<.5 && paramento.x+paramento.y>0.){ vec4 q=projectionMatrix*(mvPosition+vec4(0.,0.,.009,0.)); gl_Position.z=q.z/q.w*gl_Position.w; } // le pezze cucite sui calzoni hanno la maglia più rada della tela: stanno davanti, se no la tela le buca').replace('#include <begin_vertex>', `#include <begin_vertex>
vD=disegno; vPezza=paramento; vNr=normal; transformed+=normal*piega(disegno.xyz,disegno.w);
if(uNeve.x+uNeve.y>.003){ float c=coperta(disegno,normal,.5,mis,mis2); transformed+=normal*c*c*(.003+.011*uNeveG.y)*(.55+.45*sin(disegno.x*61.+disegno.y*47.)*sin(disegno.z*53.-disegno.y*71.)); } // la neve fa spessore
if(disegno.w<.5){ float giu=1.-smoothstep(.0,.11,disegno.y-uFondo.z); transformed.y+=giu*mix(-.017,.005,smoothstep(-.05,.07,disegno.z-uFondo.x)); } // dietro scende sul tallone, davanti si appoggia sui ganci
if(disegno.w>.5 && disegno.w<1.5) transformed+=normal*.009*max(uFletti.x,uFletti.y)*smoothstep(-.02,-.09,disegno.z)*(1.-smoothstep(mis.x+.14,mis.x+.24,disegno.y))*(1.-smoothstep(mis.w-.03,mis.w+.01,abs(disegno.x))); // dietro la giacca si scosta di un dito dal sedere che si tende
// e la vita dei pantaloni, nascosta sotto la giacca, rientra invece di sbucarle dal davanti
if(disegno.w<.5) transformed.z-=.05*max(uFletti.x,uFletti.y)*smoothstep(mis.x-.025,mis.x+.03,disegno.y)*smoothstep(-.02,.06,disegno.z);
${SOTTO_ORLO}
if(disegno.w>.5 && disegno.w<1.5){ // il fondo della giacca pende: resta indietro quando il corpo cambia inclinazione
  float g=1.-smoothstep(mis.x+.03,mis.x+.3,disegno.y); transformed.xz+=uMolle*g*(1.-smoothstep(mis.w-.02,mis.w+.02,abs(disegno.x)));
}
if(uVento.x>0. && disegno.w<1.5){
  float dietro=1.-smoothstep(-.07,.03,disegno.z), onda=.5+.3*sin(uVento.y*23.+disegno.y*41.+disegno.x*27.)+.2*sin(uVento.y*37.-disegno.y*67.+disegno.z*44.);
  float molle=disegno.w>.5 ? dietro*smoothstep(mis.x-.02,mis.x+.05,disegno.y)*(1.-smoothstep(mis.x+.12,mis.x+.42,disegno.y))
    : dietro*smoothstep(mis2.y+.14,mis2.y+.24,disegno.y)*(1.-smoothstep(mis2.x+.02,mis2.x+.2,disegno.y));
  float schiena=disegno.w>.5 ? dietro*smoothstep(mis.x+.08,mis.x+.24,disegno.y)*(1.-smoothstep(mis.y-.16,mis.y-.02,disegno.y))*(1.-smoothstep(mis.w-.07,mis.w,abs(disegno.x))) : 0.;
  transformed+=normal*uVento.x*(.018*molle*onda+schiena*(.012+.008*onda));
}`).replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + SOPRA_COSCE).replace('// giacca', `
// la giacca sta sopra le cosce, sempre: src/giacca-cosce.js
if(disegno.w>.5 && disegno.w<1.5){ vec4 stesa=sopraCosce(riposo_,transformed,mis.w,0.); if(stesa.w>0.) vNormal=normalize(mix(vNormal,normalMatrix*stesa.xyz,.85*stesa.w)); 
}`)
      q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 cG,cS,cP,cL; uniform float uManica; varying float vRil; uniform vec4 tinta,mis; uniform vec2 mis2; uniform float scelta; uniform sampler2D scritta; uniform float uPassoStampa; uniform float uBrina; uniform vec2 uNeve,uNeveG; uniform vec4 uNeveB,uNeveC; varying vec4 vD; varying vec3 vNr; varying vec2 vPezza;${PIEGHE}${COPERTA}
${IMPUNTURE}
float caso(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5); }
float nuvola(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.);
  return mix(mix(mix(caso(i),caso(i+e.yxx),f.x),mix(caso(i+e.xyx),caso(i+e.yyx),f.x),f.y),mix(mix(caso(i+e.xxy),caso(i+e.yxy),f.x),mix(caso(i+e.xyy),caso(i+e.yyy),f.x),f.y),f.z); }
float riga(float d, float w){ float f=fwidth(d)+1e-6; return 1.-smoothstep(w-f, w+f, abs(d)); }
float sopra(float a, float b){ float f=fwidth(b)+1e-6; return smoothstep(a-f, a+f, b); }
// Le grinze fini, solo nei pixel: creste tonde e valli nette, come la stoffa vera quando si comprime. Fitte nell'incavo della piega,
// a ventaglio sui fianchi, tese e quasi lisce sulla punta. s: lungo l'arto da dove si piega; u: 0 nell'incavo, 1 sulla punta.
float attornoAlBraccio(float v,float f){ return abs(atan(v*uIncavo.y-f*uIncavo.x,v*uIncavo.x+f*uIncavo.y))/3.1416; } // 0 nell'incavo del gomito, 1 sulla punta
float grinza(float a){ return pow(abs(sin(a)),.62)-.72; }
float ventaglio(float s,float u,float g,float seme,vec3 d){
  float w=nuvola(d*24.+seme)*2.-1., w2=nuvola(d*61.+seme*1.7)*2.-1., vivo=.35+.9*nuvola(d*37.+seme*2.3), h=0.;
  h+=g*.0170*vivo*grinza(s*(70.-34.*u)+1.7*w+.5*w2)*gob(s,.034+.05*u)*(1.-smoothstep(.34,.72,u));
  float a=s*38.+1.3*w; h+=(.0012+.0110*g)*vivo*max(grinza(a+u*4.6),grinza(a-u*4.6+1.1))*gob(s,.075+.05*g)*smoothstep(.12,.34,u)*(1.-smoothstep(.62,.92,u));
  h+=(.0009+.0006*g)*(.3+w*w)*grinza(s*31.+u*3.1+2.1*w)*gob(s,.19);
  return h;
}
float altezza_(vec3 d,float tipo){
  float h=piega(d,tipo); if(tipo>1.5) return h; float l=step(0.,d.x), ax=abs(d.x);
  if(tipo<.5) return h+ventaglio((d.y-mis2.x)*.8,abs(atan(ax-.105,uFondo.x-d.z))/3.1416,mix(uGin.y,uGin.x,l),3.+l*5.,d);
  float t=(ax-mis.w)*.72+(mis.y-d.y)*.69, m=smoothstep(.05,.13,t)*smoothstep(mis.w-.02,mis.w+.02,ax);
  { // la spalla: braccio giù, pieghe a V che cadono dal colmo; braccio su, la stoffa si ammucchia in alto e tira dall'ascella
    float al=mix(uAlza.y,uAlza.x,l), te=mix(uAlza.w,uAlza.z,l), v=(ax-mis.w)*.69-(mis.y-d.y)*.72, dz=d.z-asseF(max(t,-.03)), r=length(vec3(t,v,dz)), qui=1.-smoothstep(.10,.19,r);
    if(qui>.01){ float w=nuvola(d*22.+l*9.)*2.-1., w2=nuvola(d*57.+l*5.)*2.-1., vivo=.35+.9*nuvola(d*33.+l*3.), k=0.;
      k+=al*al*.0130*vivo*grinza(t*72.+1.8*w+.5*w2)*gob(t-.004,.05)*smoothstep(-.02,.045,v);
      vec2 q=vec2(t-.035,v+.062); k+=(.35*te+.8*al)*.0105*vivo*grinza(atan(q.y,q.x)*4.6+1.6*w)*smoothstep(.012,.05,length(q))*gob(length(q),.13);
      k+=(1.-al)*.0045*vivo*grinza((t+.85*abs(dz))*56.+1.9*w)*gob(t-.075,.055)*smoothstep(-.05,.02,v);
      k+=te*(1.-al)*.0085*vivo*grinza((t-.35*v)*96.+1.4*w)*gob(t-.006,.035)*smoothstep(.0,.035,dz);
      h+=k*qui-.0013*gob(t-.012,.0024)*step(.12,ax)*qui; } }
  return m<.01?h:h+m*ventaglio(t-.285,attornoAlBraccio((ax-mis.w)*.69-(mis.y-d.y)*.72-asseV(t),d.z-asseF(t)),mix(uGom.y,uGom.x,l),l*7.,d);
}`)
        .replace('#include <map_fragment>', `
          float x=vD.x, z=vD.y, f=vD.z, ax=abs(x), tipo=vD.w;
          vec4 nMappa=texture2D(normalMap,vNormalMapUv); 
          #ifdef LEGGERA
          float alta=0.;
          #else
          vec3 dpx_=dFdx(vD.xyz), dpy_=dFdy(vD.xyz); float alta=0.; vec2 pende=vec2(0.); for(int j=0;j<3;j++){ float q=altezza_(vD.xyz+(j==1?dpx_:j==2?dpy_:vec3(0.)),tipo); if(j==0) alta=q; else if(j==1) pende.x=q; else pende.y=q; } pende-=alta; float alta0=alta; // la pendenza si calcola, non si legge dai pixel vicini: niente quadretti. In un ciclo: scritto tre volte, il programma ci metteva il doppio a prepararsi
          #endif
          { float gi=step(tipo,.5)*gob(z-mis2.x-.01,.085)*smoothstep(-.075,-.02,-abs(f-.004)); nMappa=mix(nMappa,vec4(.5,.5,1.,nMappa.a),.72*gi); } // sul fianco del ginocchio la mappa ha un ricciolo di stoffa che non segue la piega: lì parlano le pieghe vive
          float incavo=smoothstep(.45,1.,nMappa.b), neve=0.;
          float pant=step(tipo,.5), giac=step(.5,tipo)*step(tipo,1.5), collo=step(1.5,tipo)*step(tipo,2.5);
          float fodera=collo*smoothstep(2.12,2.3,tipo), liscio=0.;
          // lungo il braccio: 0 alla spalla, .285 al gomito, .537 al polso
          float t=(ax-mis.w)*.72+(mis.y-z)*.69, manica=sopra(mis.w-.004,ax)*step(-.03,t)*(1.-sopra(.1,abs((ax-mis.w)*.69-(mis.y-z)*.72))), busto=1.-manica;
          float davanti=step(-.012,f);
          if(manica>.5 && t>uManica) discard;                                                         // la punta della manica sta dentro il manicotto del guanto
          if(tipo<.5 && z>mis.x+.05) discard;                                                      // la vita dei pantaloni sta sempre sotto la giacca: non si disegna
          // ── giacca: carre' scuro su petto, spalle e attacco delle maniche, con il filetto chiaro
          float yl=mis.y-mix(.074,.108,davanti)+max(0.,ax-.05)*.34-max(0.,ax-.095)*.5;
          // un solo contorno: il carre' gira tondo sulla spalla e scende sotto l'ascella fino al fianco; niente punte chiare contro la manica
          float sm=.04, da=z-yl, db=(ax-(mis.w-.055+mix(.16,1.1,davanti)*max(0.,mis.y-.13-z)))*.95; db=mix(-.2,db,smoothstep(mis.y-.27,mis.y-.2,z));
          float dc=max(da,db)+max(0.,sm-abs(da-db))*max(0.,sm-abs(da-db))/(4.*sm);
          float carre=busto*sopra(0.,dc)+manica*(1.-sopra(.13,t));
          vec3 g=mix(cG,cS,carre);
          float filetto=busto*riga(dc+.006,.0042*smoothstep(mis.y-.215,mis.y-.15,z))*step(mis.y-.21,z)+manica*riga(t-.138,.0042);
          g=mix(g,cL,clamp(filetto,0.,1.));
          float vita=gob(z-mis.y+.40,.13), dietro=1.-davanti;
          float fianco=busto*(1.-sopra(mis.y-.06,z))*max(sopra(mis.w-.068,ax)*(1.-sopra(.034+.05*max(0.,mis.y-.125-z),abs(f+.004))),
            dietro*sopra(.158-.044*vita+.035*smoothstep(mis.y-.24,mis.y-.1,z),ax));                  // dietro il telo scuro gira attorno e segna la vita
          float te=.092-.03*vita+.045*smoothstep(mis.y-.3,mis.y-.08,z), tono=busto*(1.-sopra(yl,z))*sopra(te,ax);
          g*=1.-.17*tono*(1.-carre); g*=1.-.5*busto*(1.-sopra(yl-.004,z))*riga(ax-te,.0016);             // teli laterali un tono sotto, con la cucitura
          g*=1.-.1*busto*dietro*(1.-tono)*(1.-sopra(mis.x+.12+1.6*x*x,z));                             // telo basso delle reni
          g=mix(g,cS*.95,fianco);
          g=mix(g,cS,manica*sopra(.478,t));                                                        // polsino
          { float ug=1.-attornoAlBraccio((ax-mis.w)*.69-(mis.y-z)*.72-asseV(t),f-asseF(t)), eg=length(vec2((t-.288)/.066,ug/.36)); // la toppa antistrappo sul gomito, con la sua cucitura
            g=mix(g,cS*1.08,manica*(1.-sopra(1.,eg))); g=mix(g,cL*.7,manica*riga(eg-.9,.018)*step(.42,fract(atan(ug*4.,t-.288)*9.))*.8); g*=1.-.35*manica*riga(eg-1.,.03); }
          { float sg=(ax-mis.w)*.69-(mis.y-z)*.72, vicina=busto+manica>0.&&ax>.125&&abs(sg)<.1&&abs(f-.02)<.12?1.:0.; // la cucitura del giro manica
            g*=1.-.45*vicina*riga(t-.012,.0011); g=mix(g,cS*2.4+.02,vicina*riga(t-.018,.0008)*step(.38,fract(atan(sg,f-.022)*16.))*.8); }
          float zip=davanti*step(x,.0046)*step(-.0046,x);
          g=mix(g,cS*.45,zip*step(z,mis.y+.06)); liscio+=zip;
          g=mix(g,cL,davanti*riga(x,.0036)*step(abs(z-(mis.y-.05)),.016));                          // tiretto
          float tasca=davanti*busto*riga((z-(mis.y-.185))-(x-.09)*.6,.0028)*step(.045,x)*step(x,.135);
          g=mix(g,cS*.5,tasca); g=mix(g,cL,davanti*step(abs(x-.048),.004)*step(abs(z-(mis.y-.219)),.012));
          float basse=davanti*busto*riga(ax-.102-.25*(z-mis.x-.06),.0024)*step(mis.x+.055,z)*step(z,mis.x+.19);
          g=mix(g,cS*.5,basse);
          g=mix(g,cS*.85,busto*step(z,mis.x+.03));                                                  // elastico in fondo
          { float lf=abs(f-asseF(t)), lt=t-.205; vec2 lq=abs(vec2(lf,lt))-vec2(.016,.013); // sul braccio, in fuori: la targhetta con la cima innevata
            float bordo=length(max(lq,0.))-.004, fuori_=manica*step(0.,x)*step(0.,(ax-mis.w)*.69-(mis.y-z)*.72), cima=lf-(lt+.0115)*.62;
            g=mix(g,cL,fuori_*(1.-sopra(0.,bordo))); g=mix(g,cS,fuori_*(1.-sopra(0.,cima))*step(-.0115,lt)*(1.-sopra(.0105,lt))*sopra(-.0035-.0016*abs(sin(lf*900.)),lt)); g=mix(g,cG,fuori_*riga(lt-.0128,.0012)*step(lf,.0155)); }
          // scritta sulla schiena
          vec2 us=vec2((.098-x)/.196,(z-(mis.y-.172))/.0624);
          // Fuori dalla toppa le coordinate bloccate a un angolo possono generare
          // valori non finiti nel filtro anisotropico. Derivate prima del ramo.
          vec2 scrDx=dFdx(us)*(1.-uPassoStampa), scrDy=dFdy(us)*(1.-uPassoStampa);
          if(giac>.5 && f<=-.02 && us.x>=.015 && us.x<=.985 && us.y>=.03 && us.y<=.97)
            g=mix(g,cL,textureGrad(scritta,us,scrDx,scrDy).a);
          // ── pantaloni
          vec3 p=cP;
          float gx=.105+.012*clamp((z-mis2.x)/.4,-1.,1.);                                           // asse della gamba
          p=mix(p,cP*.78,riga(z-mis2.x,.075)*sopra(.02,f)*step(z,mis2.x+.075));                     // rinforzo sul ginocchio
          p=mix(p,cP*1.5,(riga(abs(z-mis2.x)-.078,.0022))*sopra(.02,f));
          float est=step(gx+.035,ax);
          p=mix(p,cG,riga(f+.006,.0042)*est*step(mis2.x+.03,z)*step(z,mis.z-.06));                  // banda laterale
          p=mix(p,cP*.45,riga(f-.022,.0026)*est*step(mis.z-.3,z)*step(z,mis.z-.09));                // cerniera di ventilazione
          p=mix(p,cL,est*step(abs(f-.022),.004)*step(abs(z-(mis.z-.1)),.012));
          p=mix(p,cP*.6,sopra(mis.z+.072,z));                                                       // cintura
          float para=1.-sopra(mis2.y+.134+.07*(1.-sopra(gx-.028,ax)),z);                            // paracolpi contro le lamine
          p=mix(p,vec3(.028,.03,.033),para);
          p=mix(p,cL*.8,riga(z-(mis2.y+.144),.003)*sopra(gx-.028,ax));
          // ── colletto
          vec3 orlo=mix(cP*.5,vec3(.02),riga(x,.0045)*step(0.,f)); orlo*=1.-.4*riga(z-mis.y-.125,.0016);
          vec3 cc=pant*p+giac*g+collo*mix(orlo,cP*.36,fodera);
          float ruvidoPezza=0.;
          if(vPezza.x>=.375) cc=tessutoCucito(vPezza,pant>.5?cP:cG,cS,cL,alta,ruvidoPezza);
          else if(vPezza.x>.0) {
            if(vPezza.x<.125){
              // Le due file di denti si incastrano a mezzo passo, il nastro resta opaco.
              float trasv=vPezza.x*8.-.5, lungo=vPezza.y*2000.;
              float nitido=1.-smoothstep(.72,1.8,fwidth(lungo));
              float denti=1.-smoothstep(.11,.18,abs(trasv));
              float fase=abs(fract(lungo/2.65 + step(0.,trasv)*.5)-.5);
              float dentino=(1.-smoothstep(.26,.41,fase))*nitido;
              float filoZip=(1.-smoothstep(.014,.04,abs(abs(trasv)-.32)))*nitido*step(.4,fract(lungo/3.55));
              cc=mix(cS*.71,cS*.26+vec3(.035+.105*dentino),denti);
              cc=mix(cc,cL,.35*filoZip);
              alta+=.00058*denti*dentino+.00031*filoZip;
              ruvidoPezza=mix(.78,.42,denti);
            } else if(vPezza.x<.25) {
              cc=mix(cL,vec3(.44,.48,.51),.6);
              ruvidoPezza=.29;
            } else { cc=cL; ruvidoPezza=.69; }
          }
          #ifndef LEGGERA
          vec2 tela=vec2(x+f,z)*190.; float fuoco=1.-smoothstep(.12,.5,fwidth(tela.x)+fwidth(tela.y)); vec2 filo2=smoothstep(.86,.97,abs(fract(tela)*2.-1.));
          cc*=1.-.1*fuoco*max(filo2.x,filo2.y)*(1.-fodera);                                         // la quadrettatura del tessuto antistrappo
          cc*=mix(1.,.9,pant*riga(z-mis2.x,.06)*sopra(.02,f)*nuvola(vD.xyz*60.));                  // ginocchia appena consumate
          cc*=mix(.5,1.,incavo)*(1.-clamp(-alta*70.,0.,.42))*(1.+clamp(alta*24.,0.,.13));          // dentro le pieghe la luce non arriva
          if(uNeve.x+uNeve.y>.003){ // neve attaccata alla stoffa: a chiazze, più fitta in basso, più rada mentre se ne va
            float quanta=coperta(vD,vNr,.6*nuvola(vD.xyz*13.)+.4*nuvola(vD.xyz*41.),mis,mis2)*(1.-fodera);
            float q=.36*nuvola(vD.xyz*19.)+.3*nuvola(vD.xyz*58.)+.22*nuvola(vD.xyz*160.)+.12*nuvola(vD.xyz*380.)-.12*incavo+.12-9.*min(alta,0.); // si ferma dentro le pieghe
            neve=smoothstep(-.06,.11,q-(.86-.54*quanta))*smoothstep(0.,.08,quanta); neve=max(neve,min(.62,quanta*.75)*smoothstep(.35,.8,.5*nuvola(vD.xyz*120.)+.5*nuvola(vD.xyz*300.))); // fra un grumo e l'altro, un velo di farina
            cc=mix(cc,vec3(.86,.9,.96)*(.9+.1*nuvola(vD.xyz*420.)),neve*(.86+.1*uNeveG.y)); alta+=neve*(.0022+uNeveG.y*(.0035+.006*nuvola(vD.xyz*70.)));
          }
          #else
          cc*=mix(.5,1.,incavo); if(uNeve.x+uNeve.y>.003){ // la stessa neve a grumi con tre sole grane
            float g1=nuvola(vD.xyz*24.), g2=nuvola(vD.xyz*83.+3.), g3=nuvola(vD.xyz*260.+7.), quanta=coperta(vD,vNr,.6*g1+.4*g2,mis,mis2)*(1.-fodera); neve=smoothstep(-.09,.1,.34*g1+.36*g2+.3*g3+.1-.1*incavo-(.86-.54*quanta))*smoothstep(0.,.08,quanta); neve=max(neve,min(.62,quanta*.75)*smoothstep(.3,.8,.45*g3+.55*g2)); cc=mix(cc,vec3(.86,.9,.96)*(.8+.14*g2+.1*g3),neve*(.86+.1*uNeveG.y)); }
          #endif
          if(uBrina>.003){ // la brina di chi è uscito dall'acqua: un velo che sfuma, più fitto sui rilievi e sulle cuciture, coi cristalli che si vedono solo da vicino
            float larga=.6*nuvola(vD.xyz*5.)+.4*nuvola(vD.xyz*14.), fine=.5*nuvola(vD.xyz*170.)+.5*nuvola(vD.xyz*430.);
            float velo=uBrina*(.05+.55*smoothstep(.40,.72,larga+.22*(fine-.5)))*(.72+.56*fine) /* fitta dove l'acqua si è fermata, appena un'ombra altrove: il colore della giacca resta */*(1.-.45*clamp(-alta*70.,0.,1.))*(1.-fodera);
            cc=mix(cc,vec3(.70,.78,.86)*(.92+.16*fine),clamp(velo,0.,.62)); }
          vec2 tr=floor(vec2(x+f,z)*520.); float grana=fract(sin(dot(tr,vec2(12.9,78.2)))*437.5);
          float tramaVicino=1.-clamp(max(fwidth(x+f),fwidth(z))*400.,0.,1.);
          cc*=1.+.09*(grana-.5)*tramaVicino;
          cc+=vec3(.013,.017,.024)*(1.-smoothstep(.012,.11,dot(cc,vec3(.33)))); diffuseColor.rgb=gl_FrontFacing||collo>.5?cc:cP*.35; /* nessuna stoffa è nera come la notte: senza questo minimo la spalla scura non mostra la forma */ // il rovescio e' la fodera scura`)
        .replace('#include <normal_fragment_maps>', `
          { float tesa=1.-.55*clamp(uBusto.x,0.,1.)*giac*(1.-davanti)*busto; vec2 nxy=(nMappa.xy*2.-1.)*normalScale*tesa*(1.-.6*neve); // la schiena piegata tende la stoffa
            normal=normalize(tbn*vec3(nxy,sqrt(max(.05,1.-dot(nxy,nxy)))));
            #ifndef LEGGERA
            vec3 pX=dFdx(-vViewPosition),pY=dFdy(-vViewPosition),r1=cross(pY,normal),r2=cross(normal,pX); float D=dot(pX,r1)*faceDirection;
            vec3 nD=abs(D)*normal-sign(D)*((pende.x+dFdx(alta-alta0))*r1+(pende.y+dFdy(alta-alta0))*r2); if(dot(nD,nD)>1e-24) normal=normalize(nD);
            #endif
          }`)
        .replace('#include <common>', '#include <common>\n' + LUCE_STOFFA)
        .replace('#include <roughnessmap_fragment>', TUTA_RUVIDA)
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
          luceStoffa(reflectedLight,normal,vViewPosition,stoffa,roughnessFactor,mix(.32,.23,giac));`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(vPezza.x>=.125 && vPezza.x<.25) metalnessFactor=.67*(1.-neve);')
        .replace('#include <opaque_fragment>', `{ float acc = scelta<.5?0.: scelta<1.5?pant: scelta<2.5?giac+collo: scelta<3.5?0.: scelta<5.5?1.: scelta<6.5?pant*step(0.,x):pant*step(x,0.);
          float w=acc*tinta.a, b=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.); outgoingLight=mix(outgoingLight,tinta.rgb*(.35+dot(outgoingLight,vec3(.6))),w*.62)+tinta.rgb*b*w*1.3; }
          // Le pieghe profonde trattengono meno luce. Il resto segue
          // la stessa esposizione del paesaggio, anche di notte.
          outgoingLight*=mix(1.,mix(.89,1.,incavo),stoffa)*mix(1.,clamp(1.+vRil*62.,.58,1.22),giac);
          { float bordo=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.2); outgoingLight+=stoffa*bordo*(1.+vRil*50.)*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.6)/max(diffuseColor.rgb,vec3(.012))*vec3(.050,.058,.070); } // il nylon di taglio prende il cielo: così si legge il tondo anche sul blu scuro
          #include <opaque_fragment>`)
    }
    const G = this.snodi = Object.assign(giunti(this.B, T.ossa), { uGom: this.gom, uAlza: this.alza }); { const [S_, E_, W_] = G.uSnodi.value, e = E_.clone().sub(S_).normalize(), c = W_.clone().sub(E_).normalize(); c.addScaledVector(e, -c.dot(e)); const l = Math.sign(S_.x) || 1; incavo.set(c.x * l * 0.69 + c.y * 0.72, c.z).normalize() } // da che parte si piega il gomito, a riposo
    const o = new THREE.SkinnedMesh(T.g, mat); o.customDepthMaterial = ombraSnodata(G, (q) => { // anche l'ombra della giacca si stende sulle cosce; e i calzoni che ci stanno sotto rientrano, se no da piegati le macchiano la schiena
      Object.assign(q.uniforms, { uCosce: this.cosce, uFletti: this.fletti, mis: { value: new THREE.Vector4(Mi.orlo, Mi.spalla, Mi.anca, Mi.sx) } })
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 disegno; uniform vec3 uCosce[4]; uniform vec2 uFletti; uniform vec4 mis;').replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + SOPRA_COSCE)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nif(disegno.w<.5) transformed.xz*=1.-.20*max(uFletti.x,uFletti.y)*smoothstep(mis.x-.01,mis.x+.05,disegno.y);\n' + SOTTO_ORLO)
        .replace('// giacca', 'if(disegno.w>.5 && disegno.w<1.5) sopraCosce(riposo_,transformed,mis.w,0.);')
    }); o.userData.tuta = true; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; m.add(o); m.updateMatrixWorld(true)
    const ossa = T.ossa.map((n) => this.B[n])
    o.bind(new THREE.Skeleton(ossa, ossa.map((b) => b.matrixWorld.clone().invert())), o.matrixWorld.clone()); this.maglia = o
  }

  vesti(o, C) {
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false
    o.material = o.material.clone(); o.geometry = o.geometry.clone()
    const m = o.material; m.metalness = 0; if (m.map) m.map.anisotropy = 8
    if (m.name === 'capelli') { o.visible = false; return } // stanno sotto il casco
    // del corpo resta solo la testa: il resto è sotto la tuta, le mani sotto i guanti
    const S = o.skeleton.bones, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, a = new Float32Array(si.count)
    for (let i = 0; i < si.count; i++) for (let j = 0; j < 4; j++) if (/Hand|Finger/.test(S[si.getComponent(i, j)].name)) a[i] += sw.getComponent(i, j)
    o.geometry.setAttribute('mano', new THREE.BufferAttribute(a, 1))
    m.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, { uGiu: this.sciarpaGiu, uGola: this.gola, uBocca: this.bocca, uCasco: this.coperto, uFondoCollo: this.taglio, tinta: this.tinta, scelta: this.scelta, ...this.tinteCollo })
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float mano; uniform float uCasco,uGola; varying float vM; varying vec3 vB;' + SCIARPA)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vM=mano; vB=position; transformed+=normal*.007*(1.-smoothstep(-.012,.004,position.y-sciarpa(position)));
          { float su=(position.y-1.552-.02*uGola)/.014; transformed.z+=.0075*uGola*exp(-su*su-position.x*position.x*2600.)*step(.02,position.z); } // il pomo sale mentre manda giù
          { float dentro=uCasco*smoothstep(1.585,1.64,position.y)*(1.-smoothstep(.012,.05,position.z)); // nuca e orecchie stanno dentro il casco: non devono bucarlo
            transformed.x=mix(transformed.x,clamp(transformed.x*.86,-.06,.06),dentro); transformed.z=mix(transformed.z,transformed.z*.82+.004,dentro); }`)
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 tinta; uniform float scelta,uCasco,uFondoCollo,uBocca; uniform vec3 cS,cL; varying float vM; varying vec3 vB;' + SCIARPA)
        .replace('#include <map_fragment>', `#include <map_fragment>
          if(uBocca>.5&&vMapUv.x<.196&&vMapUv.y>.6&&vB.z>.03&&vB.y>1.575&&vB.y<1.65) discard; // dentro ci sono i denti veri
          if(vM>.5 || vB.y<uFondoCollo) discard; // sotto il colletto non si vede pelle
          float su=vB.y-sciarpa(vB), panno=1.-smoothstep(-.0012,.0012,su); // lo scaldacollo: maglina a coste, con il bordo ribattuto
          if(panno>0.){ float coste=.5+.5*sin(atan(vB.x,vB.z-.01)*150.), fine=1.-smoothstep(.3,1.,fwidth(vB.y)*900.);
            vec3 m=cS*1.25*mix(1.,.72+.4*coste,fine)*(1.-.45*(1.-smoothstep(0.,.0016,abs(su+.011)))); m=mix(m,cL*.85,(1.-smoothstep(.0012,.0022,abs(su+.017)))*.8*(1.-smoothstep(0.,.25,uGiu))*smoothstep(.02,.05,vB.z));
            diffuseColor.rgb=mix(diffuseColor.rgb,m,panno); }
          else if(uCasco>.5){ float naso=exp(-vB.x*vB.x*3000.), guance=exp(-pow((abs(vB.x)-.036)/.02,2.)-pow((vB.y-1.624)/.018,2.)); // freddo sulle guance e sul naso, ombra sotto la mascherina
            diffuseColor.rgb*=mix(vec3(1.),vec3(1.1,.8,.76),clamp(guance*.7+naso*smoothstep(1.612,1.63,vB.y)*.8,0.,1.));
            diffuseColor.rgb*=1.-.55*smoothstep(1.615+.02*naso,1.648+.02*naso,vB.y); diffuseColor.rgb*=1.-.35*(1.-smoothstep(0.,.012,su)); }`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(min(roughnessFactor,.56),.95,panno);')
        .replace('#include <opaque_fragment>', `{ float acc = scelta<4.5?0.: scelta<5.5?1.: 0.;
          float w=acc*tinta.a, b=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.); outgoingLight=mix(outgoingLight,tinta.rgb*(.35+dot(outgoingLight,vec3(.6))),w*.62)+tinta.rgb*b*w*1.3; }
          outgoingLight+=diffuseColor.rgb*(.1+.22*max(0.,dot(normal,normalize(vViewPosition))));
          #include <opaque_fragment>`)
    }
    const dopo = m.onBeforeCompile, ferite = m.userData.sangue = nuoveFerite(); m.userData.viso = m.name === 'testa'; m.onBeforeCompile = (q) => { dopo(q); insanguinabile(q, ferite, 'vB') } // il naso che sanguina: src/male-scena.js
    m.customProgramCacheKey = () => 'testa' + seMosso(m)
  }

  /** Fin dove arriva la manica lungo il braccio: 0,457 dentro il guanto, 0,528 al polso nudo. */
  manica(t) { this.lungaManica.value = t }

  /** Accende la parte da correggere. */
  evidenzia(parte, forza, bene) { this.scelta.value = { gambe: 1, busto: 2, mani: 3, tutto: 5, gambaS: 6, gambaD: 7 }[parte] ?? 0; const t = this.tinta.value; bene ? t.set(0.06, 0.85, 0.3, forza) : t.set(1, 0.06, 0.03, forza) }

  osso(n, D) {
    const b = this.B[n], pa = this.W[b.parent.name], q = D.clone().multiply(this.legame[n].q), pq = pa ? pa.q : this.rq.clone().invert()
    b.quaternion.copy(pq.clone().invert().multiply(q)); this.W[n] = { q, D, p: pa ? this.posto(n, b.parent.name) : this.W0 }; return this.W[n]
  }
  posto(n, padre) { const P = this.W[padre], L = this.legame; return L[n].p.clone().sub(L[padre].p).applyQuaternion(P.D).add(P.p) }
  piega(a, c, l1, l2, polo, minimo = 0, tiro = null, segue = null) {
    const d = c.clone().sub(a), D = limita(d.length(), tiro?.[0] ?? 0.08, tiro?.[1] ?? (l1 + l2) * 0.9992); d.normalize(); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
    const v = polo.clone().sub(a), n = v.addScaledVector(d, -v.dot(d)); if (n.lengthSq() < 1e-8) n.set(0, 0, -1); n.normalize()
    sopraNeve(d, n, a.y + d.y*x, h, minimo)
    if (segue) { if (gomitoSegue(segue.M, n, d, segue.q, segue.t, a.y + d.y*x, h, minimo)) sopraNeve(d, n, a.y + d.y*x, h, minimo); ricorda(segue.M, n, segue.q) }
    return { mezzo: a.clone().addScaledVector(d, x).addScaledVector(n, h), fine: a.clone().addScaledVector(d, D), n, d }
  }
  locale(p, padre) { const P = this.W[padre], b = this.radice.getWorldScale(V()).x / (this.gruppo.getWorldScale(V()).y || 1); return p.clone().sub(P.p).applyQuaternion(P.q.clone().invert()).divideScalar(Math.abs(b) || 1) }

  /** J, nelle coordinate dello sciatore: anche, petto, assB, assS, cav[2], ginocchia[2], gomiti[2], manine[2], testa (rotazione). */
  applica(J) {
    this.vento.value.set(J.vento ?? 0, J.tempo ?? 0)
    const R = this.riposo, W = this.W = {}, L = this.legame, U = V(0, 1, 0), X = V(1, 0, 0)
    this.gruppo.updateMatrixWorld(true)
    const su = J.petto.clone().sub(J.anche).normalize(), qB = terna(J.assB, U.clone().lerp(su, (J.piedi ? 0.35 + 0.6 * J.k : 0.35) + 0.06 * (J.uovo ?? 0)).lerp(J.bacino ?? su, J.bacino ? J.k : 0).normalize()), qS = terna(J.assS, su), an = J.anche.clone().addScaledVector(su, 0.02)
    this.W0 = an.clone(); this.B.Pelvis.position.copy(this.radice.worldToLocal(this.gruppo.localToWorld(an.clone())))
    this.osso('Pelvis', qB); this.osso('Spine', qB.clone().slerp(qS, 0.25)); this.osso('Spine1', qB.clone().slerp(qS, 0.65)); this.osso('Spine2', qS)
    const sB = qB.clone().invert().multiply(qS), grado = 2 * Math.sign(sB.w || 1); this.busto.value.set(limita(-sB.x * grado / 0.75, 0, 1), limita(sB.y * grado / 0.45, -1, 1), limita(-sB.z * grado / 0.4, -1, 1)) // quanto si piega, si avvita, si inclina
    this.busto.value.z = limita(this.busto.value.z + (J.pende ?? 0), -1, 1); this.molle.value.set(-(J.molle?.x ?? 0) * 0.11, -(J.molle?.z ?? 0) * 0.07) // la maglia guarda all'indietro: x e z sono rovesciate
    this.brina.value = J.coperta?.brina ?? 0; { const N = J.coperta, dura = N ? Math.max(0.55 * N.bagnato, 0.85 * N.brina) : 0; if (dura > 0.01) this.molle.value.multiplyScalar(1 - dura) } // fradicia pesa, gelata è rigida: la giacca non molleggia più
    { const N = J.coperta, n = J.neve?.[0] ?? 0, g = J.neve?.[1] ?? 0; this.neve.value.set(n, g); if (N) { this.neveB.value.fromArray(N.busto); this.neveC.value.fromArray(N.cosce); this.neveG.value.set(N.alta / this.scala, N.farina) } else { this.neveB.value.setScalar(n); this.neveC.value.setScalar(n); this.neveG.value.set(0.42, 0.5) } }
    const qT = Q().setFromEuler(J.testa)
    this.osso('Neck', qS.clone().slerp(qT, 0.5)); this.osso('Head', qT)
    for (const [i, s] of ['L', 'R'].entries()) {
      const H = L[s + '_Thigh'].p.clone().sub(L.Pelvis.p).applyQuaternion(qB).add(an)
      const k = this.piega(H, J.cav[i], this.lun.cos, this.lun.tib, J.ginocchia[i].clone().add(J.avantiG?.[i] ?? V(0, 0, -0.25)), J.inCaduta ? .085 : 0), cer = V().crossVectors(k.d, k.n).normalize()
      this.osso(s + '_Thigh', ternaY(k.mezzo.clone().sub(H), cer).multiply(R[s + 'cos'])); this.B[s + '_Thigh'].position.copy(this.locale(H, this.B[s + '_Thigh'].parent.name)); W[s + '_Thigh'].p = H
      this.osso(s + '_Calf', ternaY(k.fine.clone().sub(k.mezzo), cer).multiply(R[s + 'tib'])); W[s + '_Calf'].p = k.mezzo
      // quanto la coscia è salita verso la pancia (0 in piedi, 1 a uovo pieno)
      const flesso = Math.acos(limita(-k.mezzo.clone().sub(H).normalize().dot(V(0, 1, 0).applyQuaternion(qB)), -1, 1))
      this.fletti.value.setComponent(i, limita((flesso - 0.75) / 0.85, 0, 1))
      const fw = V(0, 0, -1).applyQuaternion(qB).setY(0).normalize(), qp = terna(V().crossVectors(fw, U), U)
      this.gin.value.setComponent(i, limita((k.mezzo.clone().sub(H).angleTo(k.fine.clone().sub(k.mezzo)) - 0.2) / 1.1, 0, 1))
      this.gambe[i] = { anca: H, ginocchio: k.mezzo, caviglia: k.fine, petto: W.Spine2.p.clone().addScaledVector(H.clone().sub(an), .5), fuori: H.clone().sub(an).normalize() }
      if (J.piedi) qp.slerp(J.piedi[i], J.k) // a terra il piede sta nello scarpone, non girato col bacino
      this.osso(s + '_Foot', qp); W[s + '_Foot'].p = k.fine; this.osso(s + '_Toe0', qp)
      // Braccio
      const c0 = L[s + '_Clavicle'].p.clone().sub(L.Spine2.p).applyQuaternion(qS).add(W.Spine2.p)
      this.osso(s + '_Clavicle', qS); W[s + '_Clavicle'].p = c0
      // La spalla segue il braccio, come quella vera: scende quando pende, sale quando lo alzi (se no la giacca fa la palla).
      const riposo = L[s + '_Forearm'].p.clone().sub(L[s + '_UpperArm'].p).normalize().applyQuaternion(qS)
      const polo = (S) => (J.poli?.[i] ? J.gomiti[i].clone().lerp(S.clone().addScaledVector(J.poli[i], 0.3), J.k) : J.gomiti[i]) // il gomito va dalla parte chiesta, anche se la spalla vera è un po' più in là
      const tiro = this.tiro ??= portata(this.lun.om, this.lun.av), S0 = this.posto(s + '_UpperArm', s + '_Clavicle'), prima = this.piega(S0, J.manine[i], this.lun.om, this.lun.av, polo(S0), 0, tiro)
      const voluto = prima.mezzo.clone().sub(this.posto(s + '_UpperArm', s + '_Clavicle')).normalize(); if (J.versi?.[i]) voluto.lerp(J.versi[i].sopra, J.versi[i].w).normalize()
      const alzato = voluto.dot(su) - riposo.dot(su), giro = Q().setFromUnitVectors(riposo, voluto)
      this.osso(s + '_Clavicle', Q().slerp(giro, 0.24 + 0.16 * limita(alzato, 0, 1.2) ** 2 / 1.2).multiply(qS)); W[s + '_Clavicle'].p = c0
      const S = this.posto(s + '_UpperArm', s + '_Clavicle'), b = this.piega(S, J.manine[i], this.lun.om, this.lun.av, polo(S), J.inCaduta ? .075 : 0, tiro, J.inCaduta && J.tempo !== undefined ? { M: (this.memo ??= [{}, {}])[i], q: qS, t: J.tempo } : null)
      // Le braccia tengono gli angoli misurati sulle tue: gomito e polso stanno dove li hai tu, non dove li metterebbe una mira.
      const w = J.versi?.[i]
      if (w) {
        const g = S.clone().addScaledVector(w.sopra, this.lun.om), f = g.clone().addScaledVector(w.sotto, this.lun.av)
        if (w.w >= 0.999) { if (f.distanceTo(S) < tiro[2]) { const q = this.piega(S, f, this.lun.om, this.lun.av, g, 0, [tiro[2], tiro[1]]); g.copy(q.mezzo); f.copy(q.fine) } b.mezzo = g; b.fine = f } else { const q = this.piega(S, b.fine.lerp(f, w.w), this.lun.om, this.lun.av, b.mezzo.lerp(g, w.w)); b.mezzo = q.mezzo; b.fine = q.fine }
      }
      this.gom.value.setComponent(i, limita((b.mezzo.clone().sub(S).angleTo(b.fine.clone().sub(b.mezzo)) - 0.25) / 1.2, 0, 1))
      // Il braccio alla spalla non si attorciglia: va dritto dove deve, e della rotazione attorno al suo asse prende
      // solo una parte (il resto la fa il gomito). Con la torsione intera la spalla si strozzava.
      const om = b.mezzo.clone().sub(S).normalize(), petto = W[s + '_Clavicle'].D, riposoOm = L[s + '_Forearm'].p.clone().sub(L[s + '_UpperArm'].p).normalize().applyQuaternion(petto)
      { const A = this.alza.value; A.setComponent(i, limita((om.dot(su) + 0.7) / 1.5, 0, 1)); A.setComponent(2 + i, limita(om.clone().addScaledVector(su, -om.dot(su)).length() - 0.25, 0, 1)) } // quanto è alzato, quanto è teso in fuori
      const dritto = Q().setFromUnitVectors(riposoOm, om).multiply(petto)
      // A braccio teso il piano del gomito è indeterminato. La manica
      // segue la clavicola e ritrova la cerniera a mano a mano che si piega.
      const av = b.fine.clone().sub(b.mezzo)
      const cb = V().crossVectors(om, av)
      if (this.tipo === 'tu') {
        const neutro = R[s + 'cer'].clone().applyQuaternion(dritto)
        const peso = limita(cb.length() / (this.lun.av * .58), 0, 1)
        const rot = Math.atan2(om.dot(V().crossVectors(neutro, cb)), Math.max(.04 * (1 - peso), neutro.dot(cb)))
        cb.copy(neutro).applyAxisAngle(om, rot * peso * (2 - peso))
      } else if (cb.length() * this.lun.om < .004) cb.copy(R[s + 'cer'])
      cb.normalize()
      const qa = ternaY(av, cb).multiply(R[s + 'av'])
      const pieno = ternaY(om, cb).multiply(R[s + 'om']); this.osso(s + '_UpperArm', pieno)
      // l'osso gira come vuole il gomito; la spalla resta quasi dritta, e in mezzo la manica si torce poco alla volta
      const T = this.snodi.uTorci.value; this.giri ??= [0, 0]; this.giri[i] = torsione(pieno, dritto, L[s + '_Forearm'].p.clone().sub(L[s + '_UpperArm'].p).normalize(), this.giri[i]); T.setComponent(i, this.giri[i] * 0.7); this.osso(s + '_Forearm', qa); this.osso(s + '_Hand', qa); W[s + '_Hand'].p = b.fine
      this.braccia[i] = { spalla: S, gomito: b.mezzo, polso: b.fine }
    }
    this.dentro ??= this.maglia.matrixWorld.clone().invert().multiply(this.gruppo.matrixWorld)
    this.gambe.forEach((g, i) => { this.cosce.value[i * 2].copy(g.anca).applyMatrix4(this.dentro); this.cosce.value[i * 2 + 1].copy(g.ginocchio).applyMatrix4(this.dentro) })
    this.cima.copy(this.posto('Head', 'Neck'))
  }
}
