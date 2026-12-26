// Il boccale e la borraccia dei personaggi della storia, fatti per essere guardati a mezzo metro.
//   nuovoBoccale()   → { gruppo, versa(su, dt), sfrutta }  vetro con le lenti, fondo spesso, birra che resta in piano quando il boccale si inclina, schiuma, bollicine
//   nuovaBorraccia() → { gruppo, versa(su, dt) }  acciaio verniciato, vernice consumata, filetto, il tappo appeso al laccetto che pende sempre in giù
// Misure in metri, asse y, origine all'altezza della presa. Geometrie e tele si fanno una volta sola; ogni boccale ha i suoi materiali, perché ogni birra ha il suo livello.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { caso, nuvole, tornio, velo } from './scultura.js'
import { caratteri, logo, segno } from './marche.js'

const TAU = Math.PI * 2, mm = 0.001, liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const giro = (punti, lati = 64, storto) => tornio(punti, { lati, duro: true, storto }).scale(mm, mm, mm), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const tela = (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return t }
const trama = (t, colore) => { const q = new THREE.CanvasTexture(t); q.anisotropy = 8; q.wrapS = THREE.RepeatWrapping; if (colore) q.colorSpace = THREE.SRGBColorSpace; return q }

/** Per chi mette la cosa in scena senza chiamare versa() a ogni fotogramma: lo fa da sola appena viene disegnata. */
const INV = new THREE.Matrix4(), SU = V()
function daSola(o, maglia, prima) { let t = 0; maglia.onBeforeRender = () => { const ora = performance.now() / 1000, dt = Math.min(0.05, t ? ora - t : 0.016); t = ora; SU.set(0, 1, 0).transformDirection(INV.copy(o.gruppo.matrixWorld).invert()); prima?.(); o.versa(SU, dt) }; return o }

// ═════════ Il boccale
export const BOCCALE = { orlo: 0.078, r: 0.0405, fondo: -0.062, ansa: 0.0745 }
const DENTRO = [[-46, 38.1], [77, 38.0]] // la birra si vede fino quasi al bordo: il vetro spesso la ingrandisce
const muro = (y) => DENTRO[0][1] + (DENTRO[1][1] - DENTRO[0][1]) * (y - DENTRO[0][0]) / (DENTRO[1][0] - DENTRO[0][0]) // il raggio interno, in mm
const FB = {}
/** f: quanto è fitta la maglia. 1 per chi si guarda a mezzo metro, .5 per i molti boccali di una festa. */
function formeBoccale(f = 1) {
  if (FB[f]) return FB[f]
  const di = (n) => Math.max(4, Math.round(n * f))
  // fuori: due file di lenti scavate, sfalsate; in alto una fascia liscia per la bocca e per lo stemma
  const N = 8, fuori = velo((u, v) => {
    const y = -58 + 135.4 * v, a = -u * TAU; let r = 41.2 + 0.5 * liscio(-40, -58, y) - 0.5 * liscio(60, 77, y)
    for (const [y0, h, sf] of [[-29, 21, 0], [12, 21, 0.5]]) { const q = ((u * N + sf) % 1 + 1) % 1 - 0.5, d = Math.hypot(q / 0.47, (y - y0) / h); r -= 2.3 * (1 - liscio(0.35, 1.0, d)) * (1 - 0.25 * d) - 0.35 * Math.exp(-(((d - 1.02) / 0.1) ** 2)) }
    return [Math.cos(a) * r * mm, y * mm, Math.sin(a) * r * mm]
  }, di(128), di(72))
  const dentro = giro([[41.1, 77.4], [40.9, 78.3], [40.2, 78.9], [39.2, 78.8], [38.4, 78.1], [38, 76.5], [37.4, 45], [36.5, 0], [35.6, -42], [34.6, -46.6], [30, -48.4], [0.01, -47.6]], di(64)) // l'orlo tondo, la parete interna, il fondo bombato
  const sotto = giro([[0.01, -56], [20, -57], [29, -59.5], [33, -61.8], [36.5, -62.2], [39.6, -61.2], [41.7, -58]], di(64), (a, v, r) => r + (v < 0.4 ? 0 : 0)) // il fondo cavo col piede
  // l'ansa: un nastro spesso, più largo dove si salda al vetro, con lo sperone per il pollice
  const P = [[38.5, 57], [50, 59.5], [64, 55], [72.5, 42], [74.5, 22], [74, 0], [70, -20], [60, -35], [48, -41], [38.5, -41]].map(([x, y]) => V(x, y)), C = new THREE.CatmullRomCurve3(P, false, 'centripetal'), Q = V(), Tg = V()
  const ansa = velo((u, v) => { C.getPoint(v, Q); C.getTangent(v, Tg); const a = u * TAU, bocca = Math.exp(-((v / 0.055) ** 2)) + Math.exp(-(((1 - v) / 0.055) ** 2)), s = 5.4 + 3.4 * bocca, l = 7.2 + 4.6 * bocca, c = Math.cos(a), n = Math.sin(a), e = 0.82, k = Math.sign(c) * Math.abs(c) ** e * s, z = Math.sign(n) * Math.abs(n) ** e * l; return [(Q.x - Tg.y * k) * mm, (Q.y + Tg.x * k) * mm, z * mm] }, di(20), di(46))
  // la birra e la schiuma: `quota` 0 sul fondo, 1 in superficie; dove sta la superficie lo dice il vertex shader
  const colonna = (nl, nq, na, y0, y1) => { const R = 38 * mm; const p = [], q = [], id = [], r = (k) => k; for (let j = 0; j <= nq; j++) for (let i = 0; i <= nl; i++) { const a = -i / nl * TAU; p.push(Math.cos(a) * R, (y0 + (y1 - y0) * j / nq) * mm, Math.sin(a) * R); q.push(r(j / nq)) } for (let j = 1; j <= na; j++) for (let i = 0; i <= nl; i++) { const a = -i / nl * TAU, k = 1 - j / na; p.push(Math.cos(a) * k * R, y1 * mm, Math.sin(a) * k * R); q.push(1) }
    for (let j = 0; j < nq + na; j++) for (let i = 0; i < nl; i++) { const a = j * (nl + 1) + i, b = a + 1, c = a + nl + 1, d = c + 1; id.push(a, b, c, b, d, c) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((v, i) => i % 3 === 1 ? 0 : v / R), 3)); g.setAttribute('quota', new THREE.Float32BufferAttribute(q, 1)); g.setIndex(id); return g }
  const birra = colonna(di(64), di(14), di(10), -46.2, 40), schiuma = colonna(di(72), di(5), di(14), 39, 57)
  // lo stemma dorato: un pezzo di fascia, appena fuori dal vetro
  const w = 1.02, stemma = new THREE.CylinderGeometry(41.05 * mm, 41.3 * mm, 34 * mm, 28, 1, true, -w / 2, w).translate(0, 53 * mm, 0)
  return FB[f] = { fuori, dentro, sotto, ansa, birra, schiuma, stemma }
}
let ST = null
function stemma() {
  if (ST) return ST
  const t = tela(640, 512), T = ST = trama(t, true), dipingi = () => { const x = t.getContext('2d'); x.clearRect(0, 0, 640, 512); const oro = x.createLinearGradient(0, 40, 0, 470); oro.addColorStop(0, '#f3d98a'); oro.addColorStop(0.5, '#b98a2c'); oro.addColorStop(1, '#e8c768')
    x.translate(320, 250); x.fillStyle = '#143b2b'; x.strokeStyle = oro; x.lineWidth = 12; x.beginPath(); x.moveTo(-150, -190); x.quadraticCurveTo(0, -226, 150, -190); x.quadraticCurveTo(176, 40, 0, 200); x.quadraticCurveTo(-176, 40, -150, -190); x.fill(); x.stroke()
    x.fillStyle = oro; x.beginPath(); x.moveTo(-118, 10); x.lineTo(-52, -92); x.lineTo(-22, -52); x.lineTo(26, -140); x.lineTo(118, 10); x.fill(); x.fillStyle = '#f7f3e4'; x.beginPath(); x.moveTo(26, -140); x.lineTo(-2, -88); x.lineTo(14, -98); x.lineTo(28, -82); x.lineTo(44, -100); x.lineTo(57, -89); x.fill()
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { x.save(); x.scale(s, 1); x.translate(26 + i * 11, 172 - i * 21); x.rotate(-0.5); x.fillStyle = oro; x.beginPath(); x.ellipse(0, 0, 6, 13, 0, 0, 7); x.fill(); x.restore() } // due spighe
    x.fillStyle = '#143b2b'; x.beginPath(); x.roundRect(-252, 18, 504, 92, 14); x.fill(); x.lineWidth = 9; x.stroke(); x.fillStyle = '#f7f3e4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 74px "Barlow Condensed","Arial Narrow",sans-serif'; x.letterSpacing = '9px'; x.fillText('MALGA SPIGOLO', 4, 67, 470); x.resetTransform(); T.needsUpdate = true }
  dipingi(); caratteri()?.then?.(dipingi, () => {}); return T
}
const CASO = /* glsl */`
float bh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float bn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y); }
`
const PIANO = /* glsl */`
INCLINA uniform float uSchiuma; attribute float quota; varying vec3 vB; varying float vCima;
float muro(float y){ return ${(DENTRO[0][1] * mm).toFixed(5)}+(y-(${(DENTRO[0][0] * mm).toFixed(4)}))*${((DENTRO[1][1] - DENTRO[0][1]) / (DENTRO[1][0] - DENTRO[0][0])).toFixed(5)}; }
float pelo(vec2 p){ return clamp(uLivello+dot(uPende,p)*.0366, -.0462, .0762); }
`
// Un boccale solo riceve inclinazione e livello da versa(). Quando sono tanti in una maglia sola, ognuno li ricava dalla propria matrice:
// `abbassa` (calici-vicini.js) vi scrive quanta birra resta, accorciando l'asse y; qui si torna indietro e si mette il pelo in piano.
const DA_SOLO = 'uniform vec2 uPende; uniform float uLivello;', IN_TANTI = 'varying vec2 uPende; varying float uLivello;'
// Nella mano destra la matrice è specchiata (persone.js, presa): si specchia anche la forma, così normali e stemma tornano dritti.
const VERSO = 'float versoB=determinant(mat3(instanceMatrix))<0.?-1.:1.;'
const DALLA_MATRICE = (liquido) => /* glsl */`
  ${VERSO}
  vec3 sB=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); float kB=1., rrB=1.;
  ${liquido ? 'float qB=sB.y/max(sB.x,1e-6); kB=clamp(.95*qB/(1.-.05*qB),.04,1.); if(kB>.985) kB=1.; else rrB=.95+.05*kB;' : ''}
  vec3 suB=vec3(instanceMatrix[0].y,instanceMatrix[1].y,instanceMatrix[2].y)/max(sB,vec3(1e-6)); suB.z*=versoB; uPende=clamp(-suB.xz/max(.25,suB.y),vec2(-2.6),vec2(2.6)); uLivello=min(mix(-.0445,.040,kB),.0745-length(uPende)*.0366);
`
function materieBoccale(U, tanti = false) {
  const come = (testo) => testo.replaceAll('INCLINA', tanti ? IN_TANTI : DA_SOLO), prima0 = (liquido) => tanti ? DALLA_MATRICE(liquido) : ''
  // Vetro: quello che si vede è soprattutto riflesso; di taglio la parete è lunga e diventa verdina. Sopra, l'appannato con le goccioline.
  const vetro = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6, forceSinglePass: false })
  vetro.onBeforeCompile = (s) => { Object.assign(s.uniforms, U)
    s.vertexShader = (tanti ? IN_TANTI : '') + 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;' + (tanti ? 'transformed.z*=versoB;' : '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + prima0(false) + (tanti ? 'objectNormal.z*=versoB;' : ''))
    s.fragmentShader = come('varying vec3 vB; INCLINA uniform mat3 normalMatrix;\n') + CASO + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float rB=length(vB.xz), appanna=0., goccia=0.; { float ang=atan(vB.z,vB.x)*41.; vec2 g=vec2(ang,vB.y*1000.); float lontano=max(fwidth(g.x),fwidth(g.y));
        float freddo=smoothstep(.018,-.012,vB.y-(uLivello+dot(uPende,vB.xz)))*step(.0385,rB)*step(-.0585,vB.y)*step(rB,.0425); appanna=freddo*(.1+.9*smoothstep(.35,.8,bn(g*.09)));
        for(int k=0;k<2;k++){ float c=k==0?2.3:4.6; vec2 q=g/c+float(k)*17., i=floor(q), f=fract(q)-.5; float h=bh(i+3.), R=(.14+.26*h)*step(.42,h); vec2 o=(vec2(bh(i+9.),bh(i+21.))-.5)*.4; vec2 d=f-o; d.y*=.86; float l=length(d); float m=smoothstep(R,R*.72,l)*step(.01,R)*freddo*(1.-smoothstep(.5*c,1.2*c,lontano*2.)); if(m>0.){ goccia=max(goccia,m); vec3 tx=normalize(vec3(-vB.z,0.,vB.x)); normal=normalize(normal+faceDirection*(normalMatrix*(tx*d.x+vec3(0.,1.,0.)*d.y))*m*2.4/max(R,.1)); } } }`)
      .replace('#include <opaque_fragment>', `
      { float nv=abs(dot(normal,normalize(vViewPosition))), taglio=pow(1.-clamp(nv,0.,1.),2.2); vec3 rifl=max(outgoingLight-totalDiffuse,vec3(0.)); float lu=max(max(rifl.r,rifl.g),rifl.b);
        vec3 pasta=vec3(.27,.38,.36)*(.35+.65*luminanceB(totalDiffuse)); float spesso=smoothstep(-.046,-.052,vB.y); float a=clamp(.03+.64*taglio+.10*spesso,0.,.75);
        vec3 brina=vec3(.80,.87,.93)*(.4+.6*luminanceB(totalDiffuse)); float vela=appanna*.055; vec3 c=mix(pasta,brina,vela/(vela+a)); a=a+vela*(1.-a); a=mix(a,.10+.45*taglio,goccia);
        float al=clamp(a+lu*.72,0.,.97); outgoingLight=(c*a+rifl)/max(al,.02); diffuseColor.a=al; }
#include <opaque_fragment>`).replace('void main() {', 'float luminanceB(vec3 c){ return clamp(dot(c,vec3(.3,.59,.11)),0.,1.4); }\nvoid main() {') }
  vetro.customProgramCacheKey = () => 'boccale-vetro' + tanti
  const liquido = (chiave, prima, colore) => { const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: chiave === 'birra' ? 0.12 : 0.85, metalness: 0, envMapIntensity: chiave === 'birra' ? 0.5 : 0.8, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = come(PIANO) + CASO + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${prima0(true)}${prima}${tanti ? 'objectNormal=normalize(objectNormal*vec3(rrB,kB,rrB*versoB));' : ''}`).replace('#include <begin_vertex>', tanti ? 'vec3 transformed=vec3(pB.x/rrB,(pB.y+.050*(1.-kB))/kB,pB.z/rrB*versoB); vB=pB;' : 'vec3 transformed=pB; vB=pB;')
      s.fragmentShader = come('varying vec3 vB; varying float vCima; INCLINA uniform float uOra,uSchiuma;\n') + CASO + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + colore[0]).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + colore[1]) }
    m.customProgramCacheKey = () => 'boccale-' + chiave + tanti; return m }
  const birra = liquido('birra', `vec2 pB2=position.xz/.038; float su=pelo(pB2), yB=mix(-.0462,su,quota), rB=muro(yB)-.0003; vec3 pB=vec3(pB2.x*rB,yB,pB2.y*rB); vCima=length(pB2)<.999?1.:0.; if(vCima>.5) objectNormal=normalize(vec3(-uPende.x,1.,-uPende.y));`, [
    `float alto=clamp((vB.y+.046)/.10,0.,1.), nvB=abs(dot(normalize(vNormal),normalize(vViewPosition))); // il centro lascia passare più luce dei bordi
     float ang=atan(vB.z,vB.x), lenti=0., orloL=0.; // le lenti del vetro: ognuna fa vedere la birra capovolta, chiara in basso e scura in alto, col bordo scuro
     for(int k=0;k<2;k++){ vec2 q=vec2(fract(-ang/6.28318*8.+(k==0?0.:.5))-.5,(vB.y*1000.-(k==0?-29.:12.))/21.); float d=length(vec2(q.x/.47,q.y)); float in_=smoothstep(1.02,.86,d); lenti+=in_*(-q.y*.55+.12-q.x*.35); orloL+=smoothstep(.80,.96,d)*smoothstep(1.12,.98,d); }
     if(vCima>.5){ lenti=0.; orloL=0.; } vec3 ambra=mix(vec3(.30,.060,.002),vec3(.86,.34,.012),clamp(.18+.50*nvB*nvB+.30*alto+.42*lenti-.30*orloL,0.,1.));
     float perle=0.; vec2 g=vec2(ang*36.,vB.y*1000.); float lonB=max(fwidth(g.x),fwidth(g.y)); // le bollicine salgono in file
     for(int k=0;k<3;k++){ float c=k==0?1.7:k==1?2.6:4.2; float col=floor(g.x/c), vel=5.+9.*bh(vec2(col,k)), fila=step(k==2?.55:.62,bh(vec2(col*1.7,float(k)+5.))); vec2 q=vec2(g.x/c,g.y/(c*2.1)-uOra*vel/(c*2.1)); vec2 i=floor(q), f=fract(q)-.5; f.x+=.25*(bh(i)-.5); f.y*=2.1; float R=.12+.16*bh(i+7.), l=length(f); float m=smoothstep(R,R*.7,l)*fila*step(.35,bh(i+1.3)); perle+=m*(.35+.65*smoothstep(R*.2,R*.9,l)); }
     perle*=1.-smoothstep(.9,2.4,lonB); diffuseColor.rgb=mix(ambra,vec3(1.,.80,.36),clamp(perle,0.,1.)*.62);`,
    `{ vec3 nB=normalize(vNormal), vB2=normalize(vViewPosition); vec3 luce=vec3(.55,.62,.70); // la luce che attraversa: il paesaggio dietro, rovesciato come in una lente e tinto di birra
      #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
      vec3 rr=refract(-vB2,nB*sign(dot(nB,vB2)),.75); rr.y=-rr.y*.6+rr.y*.4; luce=textureLod(envMap,envMapRotation*normalize((vec4(rr,0.)*viewMatrix).xyz),.30*ENVMAP_MAX_LOD).rgb*envMapIntensity*2.; luce=min(luce,vec3(1.6));
      #endif
      totalEmissiveRadiance+=diffuseColor.rgb*luce*(.45+.55*nvB)*.30; }`])
  const schiuma = liquido('schiuma', `vec2 pB2=position.xz/.038; float su=pelo(pB2), tetto=min(su+uSchiuma,.0772); float cupola=(1.-dot(pB2,pB2)); float r0=length(pB2); vec2 gB=pB2*36.6; tetto+=cupola*.0045*step(.999,quota)*smoothstep(.10,.0,length(uPende)*.25)+(bn(gB*.55)-.5)*.0022*step(.999,quota)*smoothstep(1.,.86,r0);
    float yB=mix(su-.0016*bn(vec2(atan(pB2.y,pB2.x)*9.,3.)),tetto,quota), rB=muro(min(yB,.0762))-.0002; vec3 pB=vec3(pB2.x*rB,yB,pB2.y*rB); vCima=r0<.999?1.:0.; if(vCima>.5) objectNormal=normalize(vec3(-uPende.x+cupola*0.+pB2.x*.25,1.,-uPende.y+pB2.y*.25));`, [
    `vec2 gS=vCima>.5?vB.xz*1000.:vec2(atan(vB.z,vB.x)*37.,vB.y*1000.); float lonS=max(fwidth(gS.x),fwidth(gS.y)), bolle=0., orli=0.; // schiuma fitta, con qualche bolla grande contro il vetro
     for(int k=0;k<3;k++){ float c=k==0?.9:k==1?1.8:4.4; vec2 q=gS/c+float(k)*11.; vec2 i=floor(q); float d1=9.,d2=9.; for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ vec2 o=vec2(a,b),p=o+vec2(bh(i+o),bh(i+o+40.))-fract(q); float d=dot(p,p); if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d; } float e=sqrt(d2)-sqrt(d1), forza=(k==2?.55*step(.62,bn(gS*.16)):1.)*(1.-smoothstep(.35*c,.9*c,lonS)); orli+=smoothstep(.16,.02,e)*forza*.33; bolle+=smoothstep(.1,.6,e)*forza*.33; }
     vec3 panna=vec3(.96,.90,.76), ombraS=vec3(.80,.62,.36); float bassoS=vCima>.5?0.:smoothstep(.007,.0,vB.y-(uLivello+dot(uPende,vB.xz))); diffuseColor.rgb=mix(panna,ombraS,bassoS*.62)*(1.-.16*bolle+.05*orli);`,
    `totalEmissiveRadiance+=diffuseColor.rgb*.20;`])
  return { vetro, birra, schiuma }
}
const pezzo = (g, m, ordine = 0) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = ordine; return o }
const materiaStemma = () => new THREE.MeshStandardMaterial({ map: typeof document === 'undefined' ? null : stemma(), transparent: true, roughness: 0.35, metalness: 0.25, side: THREE.FrontSide, depthWrite: false })
export function nuovoBoccale() {
  const F = formeBoccale(), U = { uPende: { value: new THREE.Vector2() }, uLivello: { value: 0.040 }, uSchiuma: { value: 0.017 }, uOra: { value: 0 } }, M = materieBoccale(U), G = new THREE.Group()
  G.add(pezzo(F.birra, M.birra), pezzo(F.schiuma, M.schiuma)); for (const n of ['sotto', 'dentro', 'ansa', 'fuori']) { const o = pezzo(F[n], M.vetro, 3); o.castShadow = n === 'fuori' || n === 'ansa'; G.add(o) }
  { const o = pezzo(F.stemma, materiaStemma(), 4); o.castShadow = false; o.rotation.y = Math.PI + 0.35; G.add(o) }
  const p = [0, 0], w = [0, 0]; let pieno = 0.040
  /** su: il verso dell'alto nel sistema del boccale. La birra resta in piano, arriva in ritardo e dondola; inclinandolo arriva all'orlo e non oltre. */
  return { gruppo: G, /** v: 0..1, quanto è pieno. */ riempi(v) { pieno = -0.0445 + 0.0845 * v; U.uSchiuma.value = 0.017 * liscio(0.02, 0.5, v); for (const o of G.children.slice(0, 2)) o.visible = v > 0.015 }, versa(su, dt) { const y = Math.max(0.25, su.y), m = [-su.x / y, -su.z / y], passo = Math.min(dt, 0.05); for (let k = 0; k < 2; k++) { w[k] += ((m[k] - p[k]) * 190 - w[k] * 9) * passo; p[k] = Math.max(-2.6, Math.min(2.6, p[k] + w[k] * passo)) } U.uPende.value.set(p[0], p[1]); U.uOra.value += passo; const sale = Math.hypot(p[0], p[1]) * 0.0366; U.uLivello.value = Math.min(pieno, 0.0745 - sale); U.uSchiuma.value = 0.017 * (1 - 0.45 * liscio(0.02, 0.06, sale)) }, libera() { for (const q of Object.values(M)) q.dispose(); s.dispose() } }
}

let TANTI = null
const solo = (g) => { for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); return g }
/** Lo stesso boccale per le vasche di persone-cose.js, a istanze e con la maglia leggera: [forma, materia, quanto resta, forma intera].
 * Le forme sono nuove a ogni chiamata, perché ogni vasca butta le sue; le materie sono in comune. */
export function boccaliTanti() {
  const F = formeBoccale(0.5), M = (TANTI ??= (() => { const U = { uSchiuma: { value: 0.017 }, uOra: { get value() { return performance.now() / 1000 % 600 } } }, m = materieBoccale(U, true); m.stemma = materiaStemma()
    m.stemma.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + VERSO + 'objectNormal.z*=versoB;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z*=versoB;') }; m.stemma.customProgramCacheKey = () => 'boccale-stemma-tanti'; return m })())
  const vetro = mergeGeometries(['sotto', 'dentro', 'ansa', 'fuori'].map((n) => solo(F[n].clone()))), s = F.stemma.clone().rotateY(Math.PI + 0.35)
  return [[vetro, M.vetro, 0, true], [F.birra.clone(), M.birra, 1, true], [F.schiuma.clone(), M.schiuma, 1, true], [s, M.stemma, 0, true]]
}

// ═════════ La borraccia
export const BORRACCIA = { orlo: 0.1335, r: 0.0175, corpo: 0.0355 }
let FT = null
function pelleBorraccia() { // vernice a polvere col panorama e la marca; dove è caduta si vede l'acciaio
  const W = 1536, H = 1024, t = tela(W, H), r = tela(W, H), T = trama(t, true), R = trama(r), b = tela(512, 512), B = trama(b); B.wrapT = THREE.RepeatWrapping; B.repeat.set(7, 5)
  { const x = b.getContext('2d'), D = x.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const u = i % 512, v = i / 512 | 0, q = 128 + 70 * (nuvole(u * 0.12, v * 0.12, 2, 2) - 0.5) + 46 * (caso(i) - 0.5); D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = q; D.data[i * 4 + 3] = 255 } x.putImageData(D, 0, 0) }
  const dipingi = () => { const x = t.getContext('2d'), y = r.getContext('2d'), c = x.createLinearGradient(0, 0, 0, H); c.addColorStop(0, '#8e1a17'); c.addColorStop(0.55, '#a8221c'); c.addColorStop(1, '#6e1213'); x.fillStyle = c; x.fillRect(0, 0, W, H); y.fillStyle = 'rgb(0,132,0)'; y.fillRect(0, 0, W, H) // g ruvido, b metallo
    for (const [q, tinta] of [[0, '#7c1615'], [1, '#5c0f11'], [2, '#e9e2d2']]) { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 6) { const a = i / W * TAU; x.lineTo(i, 700 + q * 92 - (150 - 30 * q) * (0.5 * Math.abs(Math.sin(a * 2 + q)) + 0.34 * Math.abs(Math.sin(a * 5 + q * 2)) + 0.16 * Math.abs(Math.sin(a * 11 + q * 5)))) } x.lineTo(W, H); x.fillStyle = tinta; x.fill() }
    x.fillStyle = '#17191c'; x.fillRect(0, 948, W, 76); for (const cx of [W * 0.25, W * 0.75]) { logo(x, 'bufera', cx, 330, 430, { come: 'pila', colore: '#f3eee2', filo: '#f3eee2' }); x.fillStyle = '#f3eee2'; x.textAlign = 'center'; x.font = '700 25px "Barlow Condensed","Arial Narrow",sans-serif'; x.letterSpacing = '5px'; x.fillText('RIFUGIO TERMICO  ·  0,5 L', cx, 572) } x.letterSpacing = '0px'
    const scheggia = (cx, cy, g, k) => { const P = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = g * (0.55 + 0.7 * caso(k * 9 + i)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.8] }); for (const [z, s, u] of [[x, 1.22, '#e3d9cf'], [x, 1, '#aeb3b8'], [y, 1, 'rgb(0,84,255)']]) { z.fillStyle = u; z.beginPath(); P.forEach(([a, d], i) => z[i ? 'lineTo' : 'moveTo'](cx + (a - cx) * s, cy + (d - cy) * s)); z.fill() } }
    for (let i = 0; i < 46; i++) scheggia(caso(i * 1.3) * W, i % 3 ? 905 + 60 * caso(i + 3) : 30 + 40 * caso(i + 7), 3 + 11 * caso(i * 2.1) ** 2, i); for (let i = 0; i < 12; i++) scheggia(caso(i * 5.3) * W, 120 + 740 * caso(i * 3.7), 2 + 6 * caso(i * 4.1), i + 60)
    x.lineCap = y.lineCap = 'round'; for (let i = 0; i < 120; i++) { const a = caso(i * 2.9) * W, d = caso(i * 7.7) * H, l = 14 + 90 * caso(i), k = (caso(i * 1.9) - 0.5) * 1.5; x.strokeStyle = `rgba(255,240,228,${0.05 + 0.13 * caso(i * 3)})`; x.lineWidth = 0.8 + 1.3 * caso(i * 6); x.beginPath(); x.moveTo(a, d); x.quadraticCurveTo(a + l * 0.5, d + l * k * 0.3, a + l, d + l * k); x.stroke() }
    T.needsUpdate = R.needsUpdate = true }
  dipingi(); caratteri()?.then?.(dipingi, () => {}); return { T, R, B }
}
function formeBorraccia() {
  if (FT) return FT
  const { T, R, B } = pelleBorraccia(), S = (o) => new THREE.MeshStandardMaterial(o), vernice = S({ map: T, roughnessMap: R, metalnessMap: R, roughness: 1, metalness: 1, bumpMap: B, bumpScale: 0.5, envMapIntensity: 0.9 })
  const acciaio = S({ color: 0xc9ccd0, roughness: 0.27, metalness: 1, bumpMap: spazzolato(), bumpScale: 0.35, envMapIntensity: 1.25, side: THREE.DoubleSide }), gomma = S({ color: 0x1a1c1f, roughness: 0.82 }), buio = S({ color: 0x2b2d30, roughness: 0.4, metalness: 0.8, side: THREE.BackSide }), plastica = S({ color: 0x23262a, roughness: 0.5 }), inciso = S({ color: 0xd7dadd, roughness: 0.32, metalness: 1, map: tappo(), envMapIntensity: 1.2 })
  // il corpo: spalla morbida. La tela gira una volta sola, quindi le uv seguono l'altezza
  const profilo = new THREE.CatmullRomCurve3([[35.4, -104], [35.5, -98], [35.5, 40], [35.4, 58], [33.6, 72], [29, 84], [23.5, 92], [20.4, 97], [19.6, 101]].map(([a, b]) => V(a, b)), false, 'centripetal'), p = V()
  const corpo = velo((u, v) => { profilo.getPoint(v, p); const a = -u * TAU, am = 0.9 * Math.exp(-(((u - 0.62) / 0.03) ** 2) - ((v - 0.2) / 0.05) ** 2); const r = p.x - am; return [Math.cos(a) * r * mm, p.y * mm, Math.sin(a) * r * mm] }, 72, 44); { const q = corpo.attributes.position, uv = corpo.attributes.uv; for (let i = 0; i < q.count; i++) uv.setY(i, (q.getY(i) + 0.104) / 0.205) }
  const stivale = giro([[0.01, -109], [26, -109.5], [33, -110.4], [35.6, -109.4], [36.9, -106.5], [37.2, -101], [37.2, -88], [36.8, -86.4], [35.5, -86]], 64, (a, v, r) => v > 0.5 && v < 0.8 ? r + 0.28 * Math.cos(a * 60) : r)
  const anello = giro([[19.7, 100], [21.4, 100.4], [21.9, 101.6], [21.9, 105], [21.3, 106.3], [18.2, 106.6]], 56)
  const collo = velo((u, v) => { const y = 106 + 19 * v, a = -u * TAU, f = ((y - 106) / 5.2 - u) % 1, d = f < 0 ? f + 1 : f; const r = 17.6 + 1.25 * liscio(0.28, 0.5, d) * (1 - liscio(0.62, 0.86, d)) * liscio(0, 0.12, v) * (1 - liscio(0.88, 1, v)); return [Math.cos(a) * r * mm, y * mm, Math.sin(a) * r * mm] }, 64, 40) // il filetto vero, un'elica
  const labbro = giro([[17.6, 125], [18.1, 126.6], [18.5, 129.4], [18.4, 131.8], [17.6, 133.3], [16.6, 133.5], [15.8, 132.6], [15.5, 130]], 56), gola = giro([[15.6, 131], [15.4, 118], [15.4, 60], [0.01, 58]], 40)
  // il tappo pende: origine nel perno sull'anello
  const y0 = -31, cap = giro([[17.2, y0 - 22], [20.6, y0 - 22], [21.6, y0 - 20.8], [21.8, y0 - 18], [21.8, y0 - 3.4], [21, y0 - 1.4], [19.4, y0 - 0.6], [18.6, y0 - 0.6]], 96, (a, v, r) => v > 0.35 && v < 0.75 ? r + 0.5 * Math.abs(Math.sin(a * 24)) : r), disco = new THREE.CircleGeometry(18.7 * mm, 48).rotateX(-Math.PI / 2).translate(0, (y0 - 1) * mm, 0), cavo = giro([[17.2, y0 - 22], [16.8, y0 - 10], [0.01, y0 - 9]], 40)
  const manico = velo((u, v) => { const a = Math.PI * v, c = u * TAU, R = 14.5 + 2.6 * Math.cos(c), z = 4.6 * Math.sin(c); return [Math.cos(a) * R * mm, (y0 - 1 + Math.sin(a) * R * 0.92) * mm, z * mm] }, 14, 22), laccio = velo((u, v) => { const c = u * TAU, x = 4 * Math.sin(v * Math.PI) + 1.4 * Math.cos(c), z = 3.2 * Math.sin(c); return [x * mm, (-19.5 * v) * mm, z * mm] }, 12, 14), perno = new THREE.SphereGeometry(3.4 * mm, 16, 12).scale(1, 1, 1.1)
  return FT = { fermi: [[corpo, vernice], [stivale, gomma], [anello, plastica], [collo, acciaio], [labbro, acciaio], [gola, buio]], appesi: [[cap, plastica], [disco, inciso], [cavo, gomma], [manico, plastica], [laccio, gomma], [perno, gomma]] }
}
function spazzolato() { const t = tela(256, 256), x = t.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const g = 90 + 80 * caso(i * 3.3) | 0; x.fillStyle = `rgba(${g},${g},${g},.45)`; x.fillRect(caso(i) * 256 - 60, caso(i * 1.7) * 256, 40 + 160 * caso(i * 2.1), 1) } const T = trama(t); T.wrapT = THREE.RepeatWrapping; T.repeat.set(3, 2); return T }
function tappo() { const t = tela(256, 256), x = t.getContext('2d'); x.fillStyle = '#d2d5d8'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '90,95,100'},.10)`; x.lineWidth = 1.2; x.beginPath(); x.arc(128, 128, i * 1.5, 0, 7); x.stroke() } segno(x, 'bufera', 128, 128, 70, '#3a3f45', '#d2d5d8'); return trama(t, true) }
/** Il boccale coi piedi a y = 0, per il banco della locanda (cibi.js). Si riempie con userData.riempi(v). */
export function boccaleAlBanco() { const b = nuovoBoccale(), G = new THREE.Group(); daSola(b, b.gruppo.children[2]); b.gruppo.position.y = -BOCCALE.fondo; G.add(b.gruppo); G.userData.riempi = b.riempi; return G }
/** La borraccia col fondo a y = 0 e il tappo avvitato in userData.accanto: si toglie per bere e allora pende dal laccetto. */
export function borracciaDaZaino() { const b = nuovaBorraccia(true), G = new THREE.Group(), a = b.chiuso; daSola(b, b.gruppo.children[0], () => { b.appeso.visible = !a.visible }); b.appeso.visible = false; b.gruppo.position.y = 0.1104; G.add(b.gruppo, a); G.userData.accanto = a; return G }
/** tappo: anche il tappo avvitato, in `chiuso`; finché quello si vede l'altro non pende. */
export function nuovaBorraccia(tappo = false) {
  const F = formeBorraccia(), G = new THREE.Group(), T = new THREE.Group(); for (const [g, m] of F.fermi) G.add(pezzo(g, m)); for (const [g, m] of F.appesi) T.add(pezzo(g, m)); T.position.set(23.6 * mm, 103 * mm, 0); G.add(T)
  const chiuso = tappo ? new THREE.Group() : null; if (chiuso) { const C = new THREE.Group(); for (const i of [0, 1, 2, 3]) C.add(pezzo(...F.appesi[i])); C.scale.y = 1.3; C.position.y = (110.4 + 107.4 + 53 * 1.3) * mm; chiuso.add(C) } // avvitato copre tutto il filetto
  const giu = V(0, -1, 0), v = V(), a = V(), q = new THREE.Quaternion(), GIU = V(0, -1, 0)
  /** Il tappo cade verso il basso, con un po' di ritardo, e non entra nel corpo. */
  return { gruppo: G, chiuso, appeso: T, versa(su, dt) { const passo = Math.min(dt, 0.05); a.copy(su).negate(); a.x = Math.max(a.x, 0.02 - 0.0 * a.y); a.normalize(); v.addScaledVector(a.sub(giu), 130 * passo).multiplyScalar(Math.exp(-7 * passo)); giu.addScaledVector(v, passo).normalize(); T.quaternion.copy(q.setFromUnitVectors(GIU, giu)) }, libera() {} }
}
