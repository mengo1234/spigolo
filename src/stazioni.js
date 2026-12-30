// Le stazioni degli impianti di Racines, una per una: gusci, tetti, imbarchi, casotti e recinti ripresi dalle foto
// pubbliche, dalle panoramiche a 360° e dal satellite (solo guardate: qui è tutto geometria nostra).
// Coordinate di stazione: le funi corrono lungo z, la linea parte verso z negativa, il giro dei veicoli sta a z positiva;
// a valle si sale a x = −2,5, a monte si arriva a x = +2,5.
import { lettere3D, misura, sagoma3D } from './lettere.js'
import { GLSL_NEVE_SOPRA, conNeveSopra, luccica } from './neve-sopra.js'
import * as THREE from 'three'
import { massa } from './biglietteria.js'
import { massaTettoia, TAPPETI } from './tettoia-valle.js'
import { muriAttorno } from './attorno-valle.js'
import { pianoTerra, tettoCurvo, pelleFacciata, salaAlta, torrente } from './facciata-valle.js'
import { scrittaVetrata } from './segno-racines.js'
import { garittaRinneralm } from './garitta-rinneralm.js'
import { ponteValle } from './ponte-valle.js'
import { finisciCassa, varchiOvovia, varchiSeggiovia } from './varchi-skipass.js'
import { cancelliNastro } from './cancelli-nastro.js'
import { fiancoCalice, rivestiRimessa } from './facciate-impianti.js'
import { depositoCalice, terrapieno } from './depositi-veri.js'
import { colonne, condotta, corsie as corsieVere, nomeFianchi, portaleLarice, scarichiCasetta, scarichiCasotto, traviUscita, vera, pedana, cartelliFila, casettaVissuta, casottoVissuto } from './stazione-saxner.js'
import { bilancieri, cisterna, coltre, ghiaccioli, gronda, ipe, liscio, montaGuscio, officina, parcheggio, pavimento, portale as portaleDiFerro, rivesti } from './finiture.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { folla, gruppoDiGente, materialeGente } from './folla.js'
import { aspetta } from './chi-aspetta.js'
import { staccionata, fusto, berretto, filoDiNeve } from './legno-tondo.js'
import { vele } from './striscione.js'
import { gomiti, asta, griglia, vetrata, cabina, materialiVeicoli, sgrossata, morsa, vetroCabina } from './veicoli.js'
import { MISURE } from './misure.js'
import { rete, portale, marchio, quadretti } from './arredo.js'
import { occludi, inverno } from './ombre.js'
import { piantato, lasciati, posati } from './attrezzi-gente.js'
import { corpo, vesti, CLASSE } from './materia.js'
import { bordi } from './spigoli.js'
import { accendi } from './lumi.js'
import { Giranti, puleggia, sottoPiano, salaMacchine, rotaia, rulli, motoreABasso, armadio } from './meccanica.js'

const PI = Math.PI, DIST = 2.5
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
// gli spigoli tondi si vedono solo sui pezzi grossi: i sottili restano scatole da 12 triangoli
const scatola = (w, h, d, r = 0.03) => (Math.min(w, h, d) < 0.3 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.2, h / 2.2, d / 2.2)))
const cil = (r1, r2, h, k = 10) => new THREE.CylinderGeometry(r1, r2, h, k)
const anello = (R, r, a = 8, b = 32, arco = 2 * PI) => new THREE.TorusGeometry(R, r, a, b, arco)

/** A che punto della stazione i veicoli girano (z del centro del giro): serve anche al movimento. */
const GIRO = { 'Racines-Giovo': 6.4, 'Malga Calice': { valle: -0.6, monte: 2.6 }, Blosegg: -3.4, Saxner: 2.2 }
export const giroDi = (nome, capo) => { const g = GIRO[nome] ?? 2.6; return typeof g === 'number' ? g : g[capo] ?? 2.6 }

// ───────── Materiali: pochi e in comune, il colore sta sui vertici. Una stazione intera sono pochissime maglie
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
const CLASSI = {
  vetro: std({ metalness: 0.85, roughness: 0.08, envMapIntensity: 1.7, side: THREE.DoubleSide }),
  cristallo: std({ metalness: 0.4, roughness: 0.05, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
}
// le cupole: vetro vero, si vedono le macchine e la luce che passa; di taglio riflette il cielo
CLASSI.fume = vetrata({ vertexColors: true, metalness: 0.4, roughness: 0.05, opacity: 0.66, envMapIntensity: 1.5 }) // i vetri scuri della facciata in paese
CLASSI.cupola = vetrata({ vertexColors: true, metalness: 0.55, roughness: 0.06, opacity: 0.4, envMapIntensity: 1.6 })
// I pannelli del salone hanno già uno spessore. Una sola superficie
// per attraversamento, anche dal piazzale davanti alle due file di vetri.
CLASSI.salone = vetrata({ vertexColors: true, side: THREE.FrontSide, metalness: .48, roughness: .085, opacity: .31, envMapIntensity: 1.35 })
/** Le finestre degli edifici: non si entra, ma dietro si indovina una stanza (soffitto chiaro, qualche lampada accesa, il buio in fondo) e davanti il cielo. */
CLASSI.vetro.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPst, vNst;').replace('#include <project_vertex>', '#include <project_vertex>\nvPst=(modelMatrix*vec4(transformed,1.)).xyz; vNst=normalize(mat3(modelMatrix)*objectNormal);')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPst, vNst; float hW(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }')
    .replace('#include <opaque_fragment>', `{ vec3 vv=normalize(vPst-cameraPosition), nn=normalize(vNst); if(dot(nn,vv)>0.) nn=-nn; vec3 rr=reflect(vv,nn), tg=normalize(cross(vec3(0.,1.,.001),nn));
      float u=dot(vPst,tg), dentroU=u+dot(vv,tg)/max(.15,-dot(vv,nn))*2.4, dentroY=vPst.y+vv.y/max(.15,-dot(vv,nn))*2.4; vec2 stanza=vec2(floor(dentroU/3.1),floor(dentroY/2.9)), q=vec2(fract(dentroU/3.1),fract(dentroY/2.9));
      vec3 fondo=mix(vec3(.018,.024,.032),vec3(.075,.08,.085),smoothstep(.1,.9,q.y)); fondo+=vec3(.5,.36,.2)*step(.45,hW(stanza))*smoothstep(.32,.0,length((q-vec2(.5,.93))*vec2(1.,2.4)))*.9; fondo*=.75+.5*smoothstep(.47,.5,abs(q.x-.5));
      vec3 cielo=rr.y>0.?mix(vec3(.72,.8,.9),vec3(.2,.4,.72),smoothstep(0.,.6,rr.y)):vec3(.62,.69,.8); float fr=.13+.87*pow(1.-max(0.,-dot(vv,nn)),4.);
      float ora_=1.;
      #ifdef USE_FOG
      ora_=uGiorno.x; { float acc=step(.28,hW(vec2(stanza.x*.5-.25*mod(stanza.x,2.),stanza.y)+3.)), lamp=smoothstep(.34,.0,length((q-vec2(.5,.95))*vec2(1.,2.6))), banda=smoothstep(.02,.0,abs(q.y-.12))*.5; // di sera: soffitto chiaro, la lampada, la parete che si spegne verso il basso, le sagome dei mobili
        vec3 notte=vec3(.30,.205,.105)*(.30+.55*smoothstep(0.,1.,q.y))+vec3(.55,.42,.26)*lamp; notte*=1.-.62*step(q.y,.30+.10*hW(stanza+9.))*step(.12,q.x)*step(q.x,.20+.7*hW(stanza+5.)); notte+=banda*vec3(.05,.035,.02); notte*=.8+.35*smoothstep(.485,.5,abs(q.x-.5));
        fondo=mix(fondo,notte*mix(.07,1.,acc),uGiorno.w); } // di giorno riflette il cielo, di sera dentro c'è la luce accesa
      #endif
      outgoingLight=mix(fondo*(.6+diffuseColor.rgb*2.),cielo*.85*ora_,fr)+reflectedLight.directSpecular*.6; }
#include <opaque_fragment>`)
}
CLASSI.vetro.customProgramCacheKey = () => 'finestra'
let SAGOMA = null
/** La neve ammucchiata: stesso bianco e stesse ombre azzurre di quella del terreno, con un po' di grana. */
export function neveSmossa() {
  const m = std({ metalness: 0, roughness: 0.85, envMapIntensity: 0.55 })
  m.onBeforeCompile = (s) => { conNeveSopra(s)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMondo;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w=instanceMatrix*w;
      #endif
      vMondo=(modelMatrix*w).xyz; }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMondo;
      ${GLSL_NEVE_SOPRA}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 tinta_, nn_=neveSopra(vMondo,inverseTransformDirection(normal,viewMatrix),length(vViewPosition),tinta_); normal=normalize((viewMatrix*vec4(nn_,0.)).xyz); diffuseColor.rgb*=tinta_/vec3(.86,.875,.90); }`)
      .replace('#include <opaque_fragment>', luccica('1.', 'vMondo', 'length(vViewPosition)') + '#ifdef USE_FOG\nif(uInsieme<.5)\n#endif\noutgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(0.,.45,dot(reflectedLight.directDiffuse,vec3(.33))));\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'neve-smossa'; return m
}
CLASSI.neve = neveSmossa()
const T = (k, c) => ({ k, c })
const TINTE = {
  bianco: T('lucido', 0xe9edf1), avorio: T('lucido', 0xd0d5d9), blu: T('lucido', 0x14499c), celeste: T('lucido', 0x2f74c9), turchese: T('lucido', 0x1b8c96), antracite: T('lucido', 0x2d3238), pannello: T('lucido', 0x8b9196), pannello2: T('lucido', 0x7d8388),
  rosso: T('lucido', 0xcf241d), arancio: T('opaco', 0xdb4a1c), giallo: T('lucido', 0xe3b01a), verde: T('lucido', 0x1d4a34), vetro: T('vetro', 0x2c3d4e), cupola: T('cupola', 0x567083), limpido: T('cupola', 0x8aa3b6), volta: T('cupola', 0x3d5262), specchio: T('vetro', 0x24506e), cristallo: T('cristallo', 0xc4dbe9),
  grigio: T('metallo', 0x9aa3ab), chiaro: T('metallo', 0xc5ccd2), scuro: T('metallo', 0x20262d), nero: T('opaco', 0x15181c), cemento: T('cemento', 0x9a9992), cemento2: T('cemento', 0x85847e), intonaco: T('intonaco', 0xe7e5df),
  neve: T('neve', 0xeff4fa), asse: T('asse', 0x9a7046), asse2: T('asse', 0x82593a), asse3: T('asse', 0xab8258), legno: T('legno', 0x8a5f38), legno2: T('legno', 0x74502f), vecchio: T('legno', 0x5b4a3c), larice: T('legno', 0xb48250), larice2: T('legno', 0xa27243), larice3: T('legno', 0xc08f5c), tetto: T('legno', 0x6b4a38),
  luce: T('luce', 0xfff3d6), sasso: T('sasso', 0x7b786f), acqua: T('acqua', 0x2f6f8c), olio: T('opacoD', 0x17140f), asfalto: T('manto', 0x808183),
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _b = new THREE.Vector3()
/** Un pezzo della materia comune (materia.js): sa di che classe è e da che parte corre. */
const pezzoDi = (geo, m, p) => {
  geo.boundingBox ?? geo.computeBoundingBox(); geo.boundingBox.getSize(_b); const g = posa(geo, ...p), asse = geo.userData.asse ?? (_b.x > _b.y && _b.x > _b.z ? 0 : _b.y >= _b.z ? 1 : 2)
  if (!g.attributes.color) tinta(g, m.c); if (m.k !== 'luce' && m.k !== 'acqua') bordi(g, geo.type); else bordi(g, 'PlaneGeometry'); return vesti(g, m.k, asse, _q.setFromEuler(_e.set(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0)))
}
function posa(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const q = geo.index ? geo.toNonIndexed() : geo.clone()
  if (x || y || z || rx || ry || rz) q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
  for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color' && k !== 'mat' && k !== 'fibra') q.deleteAttribute(k)
  return q
}
const tinta = (g, c) => { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
function insegna(testo, sotto, { fondo = null, tinta = '#14336b', sotto: tenue = '#3a5f9e', monte = null, vetrata = false } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d')
  if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, 1024, 200) }
  if (vetrata) scrittaVetrata(x, testo, sotto)
  else {
    x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 ${monte ? 140 : 122}px "Barlow Condensed", sans-serif`
    const T0 = monte ? testo : testo.toUpperCase(), largo = Math.min(780, x.measureText(T0).width); x.fillText(T0, 580, sotto ? 78 : 100, 780)
    const mx = 580 - largo / 2 - 150, my = sotto ? 26 : 48
    if (monte) { // il segno del Jaufen Lift: due cime e il sole
      x.fillStyle = monte; x.beginPath(); x.moveTo(mx - 40, my + 100); x.lineTo(mx + 34, my + 14); x.lineTo(mx + 60, my + 50); x.lineTo(mx + 80, my + 28); x.lineTo(mx + 130, my + 100); x.fill(); x.fillStyle = '#e8a31c'; x.beginPath(); x.arc(mx - 8, my + 4, 17, 0, 7); x.fill()
    } else marchio(x, mx, my, 98)
    if (sotto) { x.font = '600 48px "Barlow Condensed", sans-serif'; x.fillStyle = tenue; x.fillText(sotto, 540, 164, 960) }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

const CIME = [['#d3222a', [[0, 1], [0.3, 0.1], [0.52, 0.1], [0.56, 1], [0.38, 1], [0.39, 0.45], [0.2, 1]]], ['#2076c8', [[0.58, 1], [0.6, 0.38], [0.82, 0.05], [1.1, 1], [0.88, 1], [0.76, 0.6], [0.74, 1]]]]
/** Le insegne delle stazioni a lettere scatolate, col marchio in rilievo e i distanziali: stessi posti e misure del disegno di insegna(). Sui vetri e sotto i 2 metri restano adesive. */
function scatolata(C, testo, sotto, w, x, y, z, ry, { fondo = null, tinta: t = '#14336b', sotto: tenue = '#3a5f9e', monte = null, vetrata = false } = {}) {
  if (vetrata || w < 2) return false
  const T0 = monte ? testo : testo.toUpperCase(), k = w / 1024, X = (u) => (u - 512) * k, Y = (v) => (100 - v) * k, aria = 0.045, L = misura(T0, 'marca', aria); if (!L || (sotto && !misura(sotto, 'dritta'))) return false
  const px = Math.min(monte ? 140 : 122, 780 / L), largo = L * px, mx = 580 - largo / 2 - 150, my = sotto ? 26 : 48, d = Math.min(0.09, Math.max(0.018, px * k * 0.075)), pezzo = (g, c, dz = 0.03) => C.add([[g.translate(0, 0, dz), x, y, z, 0, ry, 0]], T('lucidoL', c), false)
  pezzo(lettere3D(T0, 'marca', px * k, X(580), Y(sotto ? 78 : 100), d, undefined, aria), t); if (sotto) pezzo(lettere3D(sotto, 'dritta', Math.min(48, 960 / misura(sotto, 'dritta')) * k, X(540), Y(164), d * 0.5, 0.003), tenue)
  if (monte) { pezzo(sagoma3D([[[-40, -100], [34, -14], [60, -50], [80, -28], [130, -100]]], k, X(mx), Y(my), d), monte); pezzo(sagoma3D([Array.from({ length: 22 }, (_, i) => [-8 + 17 * Math.cos(i / 11 * PI), -4 + 17 * Math.sin(i / 11 * PI)])], k, X(mx), Y(my), d), '#e8a31c') }
  else for (const [c, p] of CIME) pezzo(sagoma3D([p.map(([a, b]) => [a, -b])], 98 * k, X(mx), Y(my), d), c)
  if (fondo) C.add([[scatola(w, w * 200 / 1024, 0.045, 0.02), x + 0.005 * Math.sin(ry), y, z + 0.005 * Math.cos(ry), 0, ry, 0]], T('lucido', fondo), false)
  return true
}

// ───────── Il cantiere: si aggiungono pezzi, alla fine si fondono per materiale
export function cantiere(sito = {}) {
  const G = new THREE.Group(), casse = new Map(), appoggi = [], giranti = new Giranti(), targhe = [], tratti = [], lumi = [], muri = (G.userData.muri = []), stazione = (G.userData.stazione = true), C = {
    G, appoggi, corda: sito.corda ?? (() => 3.7), suolo: sito.suolo ?? (() => 0), fune: sito.fune ?? sito.corda ?? (() => 3.7), passo: sito.passo ?? (() => 1), vFune: sito.vFune ?? 4.6, rampa: sito.rampa ?? 8.4, ...TINTE,
    /** Pezzi che girano (meccanica.js): attorno a `dove`, sull'asse `asse`, a `giri` radianti al secondo di linea. */
    gira(...q) { giranti.metti(...q) }, cinghia(...q) { giranti.cinghia(...q) },
    /** pezzi = [geometria, x, y, z, rx, ry, rz]; m = una tinta (o un materiale suo). fine: solo da vicino. */
    add(pezzi, m, ombra = true, fine = false) {
      if (!pezzi.length) return
      const suo = m.isMaterial, K = !suo && CLASSE[m.k], chiave = (suo ? m.uuid : K ? 'corpo' + !!K[4] : m.k) + ombra + fine
      let q = casse.get(chiave); if (!q) casse.set(chiave, (q = { m: suo ? m : K ? corpo(!!K[4]) : CLASSI[m.k], ombra, fine, g: [] }))
      for (const [geo, ...p] of pezzi) { if (K) { q.g.push(pezzoDi(geo, m, p)); continue } const g = posa(geo, ...p); q.g.push(g.attributes.color ? g : tinta(g, suo ? 0xffffff : m.c)) }
    },
    minuto(pezzi, m, ombra = false) { C.add(pezzi, m, ombra, true) },
    /** Un tratto lungo (le rive del torrente) col dettaglio suo: `fini` finché si è entro `fin` metri da (x, z), poi `magri`. Tutti e due = [[pezzi, tinta]…]. */
    tratto(x, z, fin, fini, magri) { tratti.push({ x, z, fin, fini, magri }) },
    /** Fonde tutto: i pezzi grossi prendono l'occlusione, le minuterie spariscono oltre una certa distanza. */
    /** Una lampada che di notte schiarisce quello che ha attorno (lumi.js); stesse voci di C.lume nei rifugi. */
    lume(x, y, z, raggio = 1.6, colore = '#ffe2bd', come = {}) { lumi.push([x, y, z, raggio, colore, come]) },
    chiudi(fin = MISURE.minuterie, lato = 0.9) {
      if (C.vera) { const m = C.vera.chiudi(targhe); if (m) G.add(m) } // cartelli e tubi veri: prima di fondere, i loro ferri vanno nella materia comune
      if (lumi.length) accendi(G, lumi)
      const vicino = new THREE.Group(), neve = new THREE.Group(); G.add(neve) // la neve e i vetri stanno a parte: l'occlusione dei muri li sporcherebbe
      for (const { m, ombra, fine, g } of casse.values()) {
        const o = new THREE.Mesh(mergeGeometries(g), fine ? inverno(m) : m); o.castShadow = ombra && m !== CLASSI.cristallo; o.receiveShadow = true; o.userData.lato = lato; if (m === CLASSI.cupola) o.castShadow = false; (m === CLASSI.neve || m === CLASSI.vetro || m === CLASSI.cupola ? neve : fine ? vicino : G).add(o)
      }
      if (targhe.length) G.add(quadretti(targhe)); casse.clear();
      if (vicino.children.length) { const L = new THREE.LOD(); L.addLevel(vicino, 0); L.addLevel(new THREE.Group(), fin); G.add(L) }
      if (appoggi.length) G.add(orme(C))
      // l'ombra di tutta la costruzione la fa una sagoma sola, che non si vede: un disegno invece di otto, e uno per ogni cascata
      const fanno = []; for (const o of [...G.children, ...neve.children]) if (o.isMesh && o.castShadow && !o.material.map) { const g = new THREE.BufferGeometry(); g.setAttribute('position', o.geometry.attributes.position); if (o.geometry.index) g.setIndex(o.geometry.index); fanno.push(g.index ? g.toNonIndexed() : g); o.castShadow = false }
      for (const { x, z, fin, fini, magri } of tratti) {
        const L = new THREE.LOD(), livello = (lista, ombre) => { const Q = new THREE.Group(); for (const [pezzi, m] of lista) { if (!pezzi.length) continue; const K = CLASSE[m.k], g = mergeGeometries(pezzi.map(([geo, ...p]) => { if (K) return pezzoDi(geo, m, p); const q = posa(geo, ...p); return q.attributes.color ? q : tinta(q, m.c) })), o = new THREE.Mesh(g.translate(-x, 0, -z), K ? inverno(corpo(!!K[4])) : CLASSI[m.k]); o.receiveShadow = true; Q.add(o); if (ombre) { const s = new THREE.BufferGeometry(); s.setAttribute('position', g.attributes.position.clone()); fanno.push(s.translate(x, 0, z)) } } return Q }
        L.position.set(x, 0, z); L.addLevel(livello(fini, false), 0); L.addLevel(livello(magri, true), fin); neve.add(L)
      }
      occludi(G); const gira = giranti.maglia(); if (gira) { const qui = gira.geometry.boundingSphere ?? (gira.geometry.computeBoundingSphere(), gira.geometry.boundingSphere), p = new THREE.Vector3(), sfoltita = gira.onBeforeRender; gira.onBeforeRender = (r, s, cam) => { gira.material.userData.tempo.value = G.userData.tempo?.() ?? 0; gira.userData.vicino = Math.max(0, p.copy(qui.center).applyMatrix4(gira.matrixWorld).distanceTo(cam.position) - qui.radius * 0.7) / Math.min(1.6, MISURE.minuterie / 90); sfoltita() }; G.add(gira) } // dopo l'occlusione: ha il suo materiale, e l'ombra negli angoli girerebbe con lei
      if (fanno.length) { const o = new THREE.Mesh(mergeGeometries(fanno), (SAGOMA ??= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))); o.castShadow = true; o.renderOrder = 5; neve.add(o) }
      if (C.ante) vicino.add(C.ante)
      return G
    },
    scritta(testo, sotto, w, x, y, z, ry, stile) {
      if (scatolata(C, testo, sotto, w, x, y, z, ry, stile)) return
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 200 / 1024), new THREE.MeshStandardMaterial({ map: insegna(testo, sotto, stile), roughness: 0.4, transparent: !stile?.fondo }))
      o.position.set(x, y, z); o.rotation.y = ry; G.add(o)
    },

    // ── cose che stanno a terra: seguono il suolo vero e lasciano il segno nella neve
    piede(x, z, w, d) { appoggi.push([x, z, w / 2, d / 2]) },
    /** Un blocco contro cui ci si ferma (barriere.js). */
    blocco(x, z, w, d) { const a = w / 2, b = d / 2; muri.push({ p: [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]], tipo: 'ferro', alto: 2.4, chiuso: true }); C.piede(x, z, w, d) },
    /** Il punto più basso del terreno sotto un'impronta: fin lì devono arrivare gli zoccoli. */
    fondo(x, z, w, d) { let b = 1e9; for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) b = Math.min(b, C.suolo(x + u * w, z + v * d)); return b - 0.35 },
    /** Plinto di cemento: scende sotto la neve, quindi non resta mai sospeso; attorno la neve ci si appoggia. */
    plinto(x, z, w, d, h = 0.35, neve = 0.22) { const s = C.suolo(x, z); C.add([[scatola(w, h + 1.6, d, 0.07), x, s + h / 2 - 0.8, z]], C.cemento); C.cumulo(x, z, w + 1.9, d + 1.9, neve + 0.14); C.blocco(x, z, w, d) },
    /** Neve accumulata: un dosso irregolare che muore sul terreno. */
    /** Un mucchio di neve: nel mondo aperto è fatto dello stesso manto del terreno e sfuma ai bordi (mucchi() in appoggio.js); altrove è una maglia sua. */
    mucchio(n, m, punto, pieno) { if (sito.manto) (G.userData.mucchi ??= []).push({ n, m, punto, pieno }); else C.add([[griglia(n, m, punto)]], C.neve, false) },
    cumulo(x, z, w, d, h, seme = x * 3.1 + z) {
      // a raggiera: gli anelli stanno fitti sul bordo, dove si vede, e l'orlo muore tondo nella neve invece che a spigoli
      const n = w + d > 7 ? 40 : 30, R = [0, 0.3, 0.5, 0.66, 0.82, 1, 1.24, 1.6], H = [1, 1, 0.9, 0.68, 0.41, 0.18, 0.05, 0], ultimo = R.length - 1
      if (C.vera) C.vera.dossi.push((px, pz) => { const a = Math.atan2((pz - z) / d, (px - x) / w), c = Math.cos(a), s = Math.sin(a), u = Math.hypot((px - x) / w, (pz - z) / d) * 2 * (Math.abs(c) ** 2.8 + Math.abs(s) ** 2.8) ** (1 / 2.8); if (u >= 1.6) return 0; let i = 1; while (R[i] < u) i++; return h * (H[i - 1] + (H[i] - H[i - 1]) * (u - R[i - 1]) / (R[i] - R[i - 1])) * C.vera.varco(px, pz) })
      C.mucchio(R.length - 1, n, (i, j) => {
        const a = -(j % n) / n * 2 * PI, c = Math.cos(a), s = Math.sin(a), r = R[i] / (Math.abs(c) ** 2.8 + Math.abs(s) ** 2.8) ** (1 / 2.8) * (1 + 0.09 * Math.sin(a * 3 + seme) + 0.055 * Math.sin(a * 7 + seme * 2) + 0.03 * Math.sin(a * 13 + seme * 5))
        const px = x + c * r * w / 2, pz = z + s * r * d / 2
        const vento = 0.8 + 0.2 * Math.sin(a + seme), onda = 0.82 + 0.16 * Math.sin(px * 3.1 + seme) * Math.cos(pz * 2.7) + 0.09 * Math.sin(px * 6.7 + pz * 5.3 + seme) // da una parte ne porta di più il vento
        return [px, C.suolo(px, pz) - (i === ultimo && !sito.manto ? 0.06 : 0) + h * H[i] * onda * (i > 1 ? vento : 1) * (C.vera?.varco(px, pz) ?? 1), pz]
      }, (i) => H[i])
    },
    /** La neve spinta dal gatto lungo un bordo. */
    banco(punti, w = 1.3, h = 0.4) { // un argine solo, irregolare, che muore ai capi e sui fianchi
      const Q = []; punti.forEach(([bx, bz], i) => { if (!i) return Q.push([bx, bz]); const [ax, az] = punti[i - 1], n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 0.55)); for (let k = 1; k <= n; k++) Q.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]) })
      const N = Q.length - 1, seme = punti[0][0] * 1.7 + punti[0][1]
      C.mucchio(N, 8, (i, j) => {
        const [ax, az] = Q[Math.max(0, i - 1)], [bx, bz] = Q[Math.min(N, i + 1)], L = Math.hypot(bx - ax, bz - az), v = j / 8 * 2 - 1, onda = 0.72 + 0.2 * Math.sin(i * 0.7 + seme) + 0.16 * Math.sin(i * 1.9 + seme * 2) + 0.08 * Math.sin(i * 3.7 + j)
        const capo = smooth(0, 3, i) * smooth(0, 3, N - i), l = v * w * (0.75 + 0.2 * Math.sin(i * 0.45 + seme * 3)) + 0.12 * Math.sin(i * 1.1), x = Q[i][0] + (bz - az) / L * l, z = Q[i][1] - (bx - ax) / L * l
        return [x, C.suolo(x, z) - 0.14 + (h * onda * capo + 0.14) * smooth(1, 0.15, Math.abs(v)) ** 0.9, z]
      }, (i, j) => (1 - Math.abs(j / 4 - 1)) * 2)
    },
    steccato(punti, righe = 3, m = C.legno) {
      muri.push({ p: punti, tipo: 'legno', alto: 1.15 }); const S = staccionata(punti, C.suolo, { righe, seme: punti[0][0] + punti[0][1] * 1.7, lati: MISURE.minuterie >= 90 ? 12 : 9 }), pezzi = (L) => L.map((g) => [g])
      for (let i = 0; i + 1 < punti.length; i++) { const [ax, az] = punti[i], [bx, bz] = punti[i + 1]; C.piede((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) + 0.1, Math.abs(bz - az) + 0.1) }
      // larice all'aria da qualche inverno: ogni pezzo ingrigito a modo suo
      const grigio = new THREE.Color(0x8d857a), base = new THREE.Color(m.c); for (const [L, chiaro] of [[S.pali, 0.92], [S.stanghe, 1.08]]) for (let t = 0; t < 3; t++) C.minuto(pezzi(L.filter((_, i) => i * 7 % 3 === t)), T(m.k, base.clone().lerp(grigio, 0.3 + 0.17 * t).multiplyScalar(chiaro * (0.9 + 0.09 * t)).getHex()), true)
      C.minuto(pezzi(S.neve), C.neve); C.minuto(pezzi(S.chiodi), C.scuro)
    },
    /** Il paravento di tavole orizzontali che si vede in cima (Saxner, Rinneralm). */
    paravento(punti, alto = 2.3) {
      const pali = [], assi = []; muri.push({ p: punti, tipo: 'legno', alto })
      for (let i = 0; i + 1 < punti.length; i++) {
        const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.7)), ang = Math.atan2(bx - ax, bz - az)
        for (let j = i ? 1 : 0; j <= n; j++) { const x = ax + (bx - ax) * j / n, z = az + (bz - az) * j / n; pali.push([scatola(0.16, alto + 0.9, 0.16), x, C.suolo(x, z) + alto / 2 - 0.35, z, 0, ang]) }
        for (let j = 0; j < n; j++) { const x = ax + (bx - ax) * (j + 0.5) / n, z = az + (bz - az) * (j + 0.5) / n, y = C.suolo(x, z); for (let h = 0.25; h < alto; h += 0.23) assi.push([scatola(0.035, 0.17, L / n - 0.06), x, y + h, z, 0, ang, 0.02 * (caso(h * 9 + j) - 0.5)]) }
        C.piede((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) + 0.2, Math.abs(bz - az) + 0.2); C.banco([punti[i], punti[i + 1]], 1.2, 0.35)
      }
      C.add(pali, C.legno2); C.add(assi, C.vecchio)
    },
    transenne(punti, m = C.chiaro) { // quelle di ferro zincato, a sbarre
      const p = [], neve = [], larghe = []; muri.push({ p: punti, tipo: 'ferro', alto: 1.1 })
      for (let i = 0; i + 1 < punti.length; i++) { const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(L / 2.2)), nx = (az - bz) / L, nz = (bx - ax) / L
        for (let j = 0; j < k; j++) { // ogni pannello sta un po' per conto suo: storto, spostato, coi piedi piatti e gli occhielli
          const e = 0.05 * (caso(i * 9 + j * 3.7) - 0.5), e2 = 0.05 * (caso(i * 5 + j * 7.1) - 0.5), pende = 0.03 * (caso(j * 2.3 + i) - 0.5)
          const q = (t) => { const w = e + (e2 - e) * t, x = ax + (bx - ax) * t + nx * w, z = az + (bz - az) * t + nz * w; return [x, C.suolo(x, z), z] }, a = q((j + 0.03) / k), b = q((j + 0.97) / k), su = ([x, y, z], h) => [x + nx * pende * h, y + h, z + nz * pende * h]
          p.push([gomiti([su(a, 0.16), su(a, 1.08), su(b, 1.08), su(b, 0.16)], 0.021, 0.12, 12)], [asta(su(a, 0.2), su(b, 0.2), 0.016, 8)]); for (let s = 1; s < 13; s++) { const t = q((j + 0.03 + 0.94 * s / 13) / k); p.push([asta(su(t, 0.2), su(t, 1.07), 0.0078, 6)]) }
          for (const [c, t] of [[a, 0.12], [b, 0.88]]) { const o = q((j + t) / k), g = Math.atan2(nx, nz); larghe.push([scatola(0.05, 0.012, 0.6), o[0], o[1] + 0.015, o[2], 0, g]); p.push([asta([o[0] - nx * 0.2, o[1] + 0.02, o[2] - nz * 0.2], su(o, 0.2), 0.012, 8)], [asta([o[0] + nx * 0.2, o[1] + 0.02, o[2] + nz * 0.2], su(o, 0.2), 0.012, 8)]) }
          for (const h of [0.35, 0.86]) { const c = su(b, h); p.push([anello(0.032, 0.0065, 6, 14), c[0] + (bx - ax) / L * 0.045, c[1], c[2] + (bz - az) / L * 0.045, PI / 2]) }
          neve.push(...filoDiNeve(su(a, 1.08), su(b, 1.08), 0.022, { seme: i * 17 + j * 5 + ax, alto: 0.022 }).map((g) => [g]))
        } }
      C.minuto([...p, ...larghe], m, true); C.minuto(neve, C.neve)
    },
    reti(punti, colore = '#e8581c', alto = 1.2) { G.add(rete(punti, colore, alto, C.suolo)) },
    scala(x, z, da, a, m = C.scuro) { const p = []; for (let y = da; y < a; y += 0.3) p.push([scatola(0.42, 0.03, 0.035), x, y, z]); for (const d of [-0.22, 0.22]) p.push([scatola(0.04, a - da + 0.3, 0.05), x + d, (a + da) / 2, z]); C.minuto(p, m) },
    cartelli(lista) { targhe.push(...lista.map(([tipo, x, y, z, ry, lato = 0.6]) => ({ tipo, x, y: y + C.suolo(x, z), z, ry, lato }))) }, // tutti in una maglia sola
    /** Gli avvisi sulle macchine, a quota di stazione: 55 corrente, 56 organi in moto, 57 vietato entrare, 58 comando d'emergenza. */
    avvisi(lista) { targhe.push(...lista.map(([tipo, x, y, z, ry, lato = 0.22]) => ({ tipo, x, y, z, ry, lato }))) },
    /** La stessa tinta per i pezzi al coperto: senza neve sopra. */
    dentro: (m) => (CLASSE[m.k + 'D'] ? { k: m.k + 'D', c: m.c } : m),
    /** Al chiuso e con la luce accesa: di sera la stanza si vede da fuori. */
    stanza: (m) => (CLASSE[m.k + 'S'] ? { k: m.k + 'S', c: m.c } : m),
    paletto(x, z, h = 2.3, m = C.legno2) { // di legno è un palo vero; di ferro un tubo col tappo e il manicotto a terra
      const y = C.suolo(x, z), legno = m.k === 'legno'; C.minuto(legno ? [[fusto([x, y - 0.4, z], [x + 0.015, y + h, z], 0.057, 0.049, { seme: x * 3 + z, lati: 14, storto: 0.008 })]] : [[cil(0.045, 0.045, h + 0.5, 18), x, y + h / 2 - 0.25, z], [cil(0.047, 0.05, 0.03, 18), x, y + h + 0.012, z], [cil(0.066, 0.07, 0.16, 18), x, y + 0.06, z]], m, true)
      C.minuto([[berretto(legno ? 0.05 : 0.048, 0.06, x + z), x + (legno ? 0.015 : 0), y + h + (legno ? 0 : 0.026), z]], C.neve); C.piede(x, z, 0.15, 0.15) },
  }
  return C
}

// ───────── La neve calpestata e l'ombra morbida dove le cose toccano terra: un velo steso sul terreno vero
let _orme = null
function materialeOrme() {
  if (_orme) return _orme
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.lineCap = 'round'
  for (let k = 0; k < 74; k++) { // solchi di sci, a coppie
    const a = Math.round((caso(k) - 0.5) * 2.4) * 512 * (k % 3 ? 0 : 1), px = caso(k + 50) * 512, curva = (caso(k + 90) - 0.5) * 160; x.strokeStyle = `rgba(255,255,255,${0.1 + 0.24 * caso(k + 7)})`; x.lineWidth = 3.4 + 2 * caso(k + 3)
    for (const d of [0, 14]) for (const ox of [-512, 0, 512]) { x.beginPath(); x.moveTo(ox + px + d, -20); x.quadraticCurveTo(ox + px + d + curva + a / 2, 256, ox + px + d + a, 532); x.stroke() }
  }
  for (let k = 0; k < 330; k++) { x.fillStyle = `rgba(255,255,255,${0.2 + 0.4 * caso(k * 3)})`; x.beginPath(); x.ellipse(8 + caso(k * 7) * 496, 10 + caso(k * 11) * 492, 3.6, 7.5, (caso(k * 13) - 0.5) * 1.6, 0, 7); x.fill() }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
  _orme = new THREE.MeshBasicMaterial({ color: 0x24385a, map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  _orme.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 orma; varying vec2 vOrma;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrma=orma;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vOrma;').replace('#include <map_fragment>', 'diffuseColor.a=min(.62, vOrma.x + vOrma.y*texture2D(map,vMapUv).a);')
  }
  _orme.customProgramCacheKey = () => 'orme'; return _orme
}
function orme(C) {
  const A = C.appoggi, m = 3.2, Z = C.zona ?? [0, 0, 0, 0] // zona calpestata: [mezza larghezza, da z, a z, forza]
  const x0 = Math.min(-Z[0], ...A.map((a) => a[0] - a[2])) - m, x1 = Math.max(Z[0], ...A.map((a) => a[0] + a[2])) + m, z0 = Math.min(Z[1], ...A.map((a) => a[1] - a[3])) - m, z1 = Math.max(Z[2], ...A.map((a) => a[1] + a[3])) + m
  const passo = Math.max(C.vera ? 0.42 : 0.5, Math.sqrt((x1 - x0) * (z1 - z0) / 5200)), ni = Math.ceil((x1 - x0) / passo), nj = Math.ceil((z1 - z0) / passo), pos = [], uv = [], orma = [], idx = []
  for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) {
    const x = x0 + (x1 - x0) * i / ni, z = z0 + (z1 - z0) * j / nj; let buio = 0
    for (const [ax, az, w, d] of A) { const dx = Math.max(0, Math.abs(x - ax) - w), dz = Math.max(0, Math.abs(z - az) - d), q = dx * dx + dz * dz; if (q < 9) buio = 1 - (1 - buio) * (1 - 0.4 * Math.exp(-Math.sqrt(q) / 0.62)) }
    const orlo = Math.min(1, i / 3, j / 3, (ni - i) / 3, (nj - j) / 3), dentro = Z[3] && Z[3] * (1 - smooth(Z[0] * 0.6, Z[0], Math.abs(x))) * smooth(Z[1], Z[1] + 4, z) * (1 - smooth(Z[2] - 5, Z[2], z))
    const nudo = C.vera?.scoperto(x, z) ?? 1 // dove c'è neve riportata le orme svaniscono piano: tagliate di netto facevano sembrare il mucchio un foglio
    pos.push(x, C.suolo(x, z) + 0.035, z); uv.push(x / 7, z / 7); orma.push(buio * orlo * nudo, dentro * orlo * nudo)
  }
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const q = i * (nj + 1) + j, w = q + nj + 1; let v = 0; for (const k of [q, q + 1, w, w + 1]) v += orma[k * 2] + orma[k * 2 + 1]; if (v > 0.02) idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('orma', new THREE.Float32BufferAttribute(orma, 2)); g.setIndex(idx)
  const o = new THREE.Mesh(g, materialeOrme()); o.renderOrder = 1; return o
}

// ───────── La carena: un guscio tirato su una pianta, a righe [rientro, quota]
function contorno(V, passo = 1) {
  const P = [[0, V[0][1], 0], ...V, ...[...V].reverse().map(([x, z, r]) => [-x, z, r])], Q = []
  P.forEach(([x, z, r = 0], k) => {
    if (r < 0.05) return Q.push([x, z])
    const [ax, az] = P[(k + P.length - 1) % P.length], [bx, bz] = P[(k + 1) % P.length], la = Math.hypot(ax - x, az - z), lb = Math.hypot(bx - x, bz - z), ux = (ax - x) / la, uz = (az - z) / la, vx = (bx - x) / lb, vz = (bz - z) / lb
    const ang = Math.acos(Math.max(-1, Math.min(1, ux * vx + uz * vz))), t = Math.min(r / Math.tan(ang / 2), la * 0.499, lb * 0.499), n = Math.max(2, Math.ceil((PI - ang) / 0.22))
    for (let i = 0; i <= n; i++) { const s = i / n, a = (1 - s) ** 2, c = s * s; Q.push([x + ux * t * a + vx * t * c, z + uz * t * a + vz * t * c]) }
  })
  Q.push(Q[0]); const R = [Q[0]]
  for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; const n = Math.ceil(L / passo); for (let k = 1; k <= n; k++) R.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
  return R
}
/** Le nervature seguono già un guscio campionato. Sui tratti quasi diritti
 * i gomiti aggiungono molti anelli sovrapposti. Conserva una sezione se
 * anche un solo punto del suo perimetro si discosta di oltre 1 mm dalla
 * corda corrispondente. Normali, raggi e sezioni di estremità restano quelli
 * del tubo originale. Al momento della fusione posa() copia solo gli indici usati. */
export function profiloCarena(punti, r, raggio, lati) {
  const g = gomiti(punti, r, raggio, lati), p = g.attributes.position
  const passo = lati + 1, indici = []
  const a = new THREE.Vector3(), d = new THREE.Vector3(), v = new THREE.Vector3()
  function tratto(i, j) {
    let limite = .001 ** 2, taglio = -1
    for (let k = 0; k < lati && j > i + 1; k++) {
      a.fromBufferAttribute(p, i * passo + k)
      d.fromBufferAttribute(p, j * passo + k).sub(a)
      const l2 = d.lengthSq()
      for (let t = i + 1; t < j; t++) {
        v.fromBufferAttribute(p, t * passo + k).sub(a)
        const f = l2 ? Math.min(1, Math.max(0, v.dot(d) / l2)) : 0
        const scarto = v.addScaledVector(d, -f).lengthSq()
        if (scarto > limite) { taglio = t; limite = scarto }
      }
    }
    if (taglio !== -1) { tratto(i, taglio); tratto(taglio, j); return }
    for (let k = 0; k < lati; k++) {
      const u = i * passo + k, w = j * passo + k
      indici.push(u, u + 1, w, w, u + 1, w + 1)
    }
  }
  tratto(0, p.count / passo - 1)
  return g.setIndex(indici)
}

/** V = mezza pianta [x, z, raggio] dalla bocca (z negativa) al fondo. bocca = [z dove il labbro comincia ad alzarsi, di quanto, fin dove in quota]. */
function carena(C, V, { bocca = [-5.4, 1.15, 5.1], piatto = false } = {}) {
  const P = contorno(V), W = Math.max(...V.map((v) => v[0])), a = V[0][1], b = V.at(-1)[1], zc = (a + b) / 2, H = (b - a) / 2, [zb, su, ym] = bocca, yb = 3.25
  const lungo = [0]; for (let i = 1; i < P.length; i++) lungo.push(lungo[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  const punto = ([x, z], i, y, f = 0) => { // f = quanto sporge
    const q = i - f, k = smooth(zb, zb - 2.6, z) * su / (ym - yb)
    return [x * (W - q) / W, y < ym ? ym - (ym - y) * (1 - k) : y, zc + (z - zc) * (H - q) / H]
  }
  const presso = (d) => { let i = 1; while (i < P.length - 1 && lungo[i] < d) i++; const t = (d - lungo[i - 1]) / (lungo[i] - lungo[i - 1] || 1), A = P[i - 1], B = P[i]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t] }
  const stendi = (g, righe, testo, sotto, stile, n, specchio) => {
    const y = [0], uv = []; for (let j = 1; j < righe.length; j++) y.push(y[j - 1] + Math.hypot(righe[j][0] - righe[j - 1][0], righe[j][1] - righe[j - 1][1]))
    for (let i = 0; i <= n; i++) for (let j = 0; j < righe.length; j++) uv.push(specchio ? 1 - i / n : i / n, y[j] / y.at(-1))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    C.G.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: insegna(testo, sotto, stile), roughness: 0.35, metalness: 0.1, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 })))
  }
  const K = {
    P, W, H, zc, a, b, punto,
    /** I punti della pianta dove cadono i giunti di `costole`, spostati di `fuori` lungo il giro. */
    giunti(ogni, fuori = 0) { const L = lungo.at(-1), n = Math.round(L / ogni); return Array.from({ length: n }, (_, k) => presso(Math.max(0, Math.min(L, (k + 0.5) * L / n + fuori)))) },
    fascia(righe, m, f = 0, ombra = true) { const sporca = m.k === 'lucido', T0 = new THREE.Color(m.c), T1 = new THREE.Color(); let g = griglia(P.length - 1, righe.length - 1, (i, j) => { const p = punto(P[P.length - 1 - i], ...righe[j], f); if (sporca) p.push(T1.copy(T0).multiplyScalar(1 - (0.01 + 0.04 * caso(i * 7.3 + a) ** 2) * (1 - j / righe.length)).getHex()); return p }) /* le colature di neve sciolta e sale */; if (piatto) { g = g.toNonIndexed(); g.computeVertexNormals() } C.add([[g]], m, ombra); return K },
    tappo(i, y, m) {
      const q = P.map((p) => punto(p, i, y)), z0 = a + i + 0.01, z1 = b - i - 0.01, asse = (z) => Math.max(z0, Math.min(z1, z)), pos = []
      for (let k = 0; k + 1 < q.length; k++) { const A = q[k], B = q[k + 1], za = asse(A[2]), zb2 = asse(B[2]); pos.push(0, A[1], za, ...A, ...B); if (Math.abs(za - zb2) > 1e-3) pos.push(0, A[1], za, ...B, 0, B[1], zb2) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); C.add([[g]], m); return K
    },
    /** Nervature e giunti: tubicini lungo le righe, a passo costante sul giro. */
    costole(righe, ogni, r, m, f = 0.01) { const p = [], L = lungo.at(-1), n = Math.round(L / ogni); for (let k = 0; k < n; k++) { const q = presso((k + 0.5) * L / n); p.push([profiloCarena(righe.map(([i, y]) => punto(q, i, y, f)), r, 0.02, 4)]) } C.minuto(p, m); return K },
    filo(i, y, r, m, f = 0) { C.minuto([[profiloCarena(P.map((p) => punto(p, i, y, f)), r, 0.01, 5)]], m); return K },
    /** Una scritta stesa sul fianco del guscio (lato ±1), o sulla testata di fondo (lato 0: da x a x). */
    nome(lato, da, al, righe, testo, sotto, stile) {
      const n = 10
      stendi(griglia(n, righe.length - 1, (i, j) => { const v = da + (al - da) * i / n; return punto(lato ? [lato * W, v] : [v, b], ...righe[j], 0.03) }), righe, testo, sotto, stile, n, lato > 0); return K
    },
  }
  return K
}

// ───────── La meccanica in comune
/** Il cassone sotto il guscio: tamburo chiaro in mezzo al giro, soffitto scuro, luci, travi sopra la puleggia. */
function interno(C, K, zT, i = 0.78, yS = 4.62) {
  K.fascia([[0.5, 3.25], [i - 0.03, 3.27], [i, 3.35], [i, yS]], C.avorio, 0, false).tappo(i, yS, C.antracite)
  const tondo = []; for (let k = 0; k <= 14; k++) { const a = k * PI / 14; tondo.push([1.72 * Math.cos(a), zT + 1.72 * Math.sin(a)]) }
  const f = new THREE.Shape([[1.72, -0.55], ...tondo, [-1.72, -0.55]].map(([x, z]) => new THREE.Vector2(x, -z)))
  C.add([[new THREE.ExtrudeGeometry(f, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }), 0, 3.48, 0, -PI / 2]], C.avorio)
  C.add([[scatola(0.3, 0.3, 8), 0.95, 4.35, -4.4], [scatola(0.3, 0.3, 8), -0.95, 4.35, -4.4], [scatola(2.2, 0.26, 0.3), 0, 4.32, -3.4]], C.grigio)
  sottoPiano(C, C.motrice, yS)
  for (const l of [-1, 1]) C.avvisi([[56, l * 1.8, 4.0, Math.min(0.4, zT - 1), l * PI / 2, 0.34], [57, l * 1.8, 4.0, Math.min(0.4, zT - 1) - 0.42, l * PI / 2, 0.3]]); C.avvisi([[58, 0.45, 4.05, zT + 1.8, 0, 0.3]])
  if (zT > 1) C.minuto([[scatola(0.14, 0.05, 2.6), 1.35, 3.41, 1.2], [scatola(0.14, 0.05, 2.6), -1.35, 3.41, 1.2]], C.luce)
  C.lume(0, 3.2, zT > 1 ? 1.4 : -1, 3.4, '#f3f1e6', { giu: 1, forza: 1.35 }); C.lume(0, 3.2, K.a + 3.4, 3.0, '#f3f1e6', { giu: 1, forza: 1.1 }) // di sera il piano d'imbarco è illuminato
}
/** Quello che si vede attraverso la cupola: motore, riduttore, quadri elettrici, passerella, archi con le lampade. yS è il piano. */
function macchine(C, K, zT, yS, alta) {
  const z0 = K.a + 3.2, z1 = Math.min(K.b - 1.6, zT + 3), zc = (z0 + z1) / 2, L = z1 - z0, w = K.W - 1.75
  C.add([[scatola(2 * w, 0.05, L), 0, yS + 0.03, zc]], C.dentro(C.pannello), false) // il piano di lamiera, chiaro: la luce che entra rimbalza
  salaMacchine(C, yS, { lato: Math.min(w - 0.5, 1.45) })
  const ferri = [], luci = []; for (const [z, p, h] of [[0.2, 1.9, 1.25], [2.0, 1.1, 1.05]]) armadio(C, w - 0.35, yS + 0.05, z, 0.55, h, p, -1); armadio(C, -w + 0.4, yS + 0.05, 0.6, 0.6, 0.75, 1.4, 1)
  for (const l of [-1, 1]) { for (const h of [0.55, 1.05]) ferri.push([asta([l * 0.95, yS + h, z0 + 0.6], [l * 0.95, yS + h, z1 - 0.4], 0.02, 4)]); for (let z = z0 + 0.6; z < z1; z += 1.5) ferri.push([asta([l * 0.95, yS, z], [l * 0.95, yS + 1.05, z], 0.02, 4)]); }
  C.minuto(ferri, C.dentro(C.giallo))
  const archi = []; for (let z = z0 + 0.4; z < z1; z += 2.1) { archi.push([gomiti([[-w - 0.1, yS + 0.1, z], [-w * 0.86, yS + (alta - yS) * 0.62, z], [-w * 0.42, alta - 0.1, z], [w * 0.42, alta - 0.1, z], [w * 0.86, yS + (alta - yS) * 0.62, z], [w + 0.1, yS + 0.1, z]], 0.05, 0.3, 5)]); luci.push([scatola(1.3, 0.05, 0.14), 0, alta - 0.22, z + 1.0]) }
  C.add(archi, C.dentro(C.chiaro), false); C.add(luci, C.luce, false); C.lume(0, alta - 0.7, zc, 3.2, '#ffeccb', { forza: 1.7 })
}
/** Dove la fune esce: rulliere che la tengono giù, passerella in mezzo, e il palo centrale che regge tutto. */
function uscita(C, { da = -8.2, a = -12.4, tinta = C.grigio, fascia = C.arancio } = {}) {
  const travi = [], ferri = []; rulli(C, da, Math.floor((da - a) / 0.42))
  for (const l of [-1, 1]) {
    const n = 4; for (let k = 0; k < n; k++) { const z1 = da + (a - da) * k / n, z2 = da + (a - da) * (k + 1) / n, q = (z, h) => [l * (DIST - 0.2), C.corda(z) + h, z]; travi.push([asta(q(z1 + 0.05, 0.42), q(z2 - 0.05, 0.42), 0.085, 6)], [asta(q(z1 - 0.1, 0.24), q(z2 + 0.1, 0.24), 0.04, 4)]) }
  }
  if (C.vera) traviUscita(C, da, a, tinta); else C.add(travi, tinta)
  // il palo: sta in mezzo ai due versi di marcia, dove i veicoli non passano
  const z = a + 1.3, y = C.corda(z) + 0.62, s = C.suolo(0, z)
  C.add([[cil(0.17, 0.25, y - s, 16), 0, (y + s) / 2, z], [scatola(2 * DIST - 0.1, 0.24, 0.26), 0, y, z], ...(C.vera ? [] : [[cil(0.33, 0.33, 0.06, 16), 0, s + 0.38, z]])], tinta); C.add([[cil(0.29, 0.31, 1.7, 14), 0, s + 1.25, z]], fascia); C.plinto(0, z, 1.3, 1.3)
  for (const l of [-1, 1]) ferri.push([asta([0, y - 0.9, z], [l * 1.5, y - 0.1, z], 0.05, 6)])
  for (let v = da + 0.2; v > a; v -= 0.2) ferri.push([scatola(0.9, 0.03, 0.12), 0, C.corda(v) + 0.72, v]) // la passerella fra le due funi
  for (const l of [-1, 1]) { const q = (v, h) => [l * 0.48, C.corda(v) + h, v]; for (const h of [1.25, 1.75]) ferri.push([gomiti([q(da, h), q((da + a) / 2, h), q(a, h)], 0.02, 0.2, 5)]); for (let v = da; v >= a; v -= 1.05) ferri.push([asta(q(v, 0.7), q(v, 1.75), 0.02, 5)]) }
  C.minuto(ferri, tinta, true)
}
/** I piloni a lama di cemento: sottili, in asse, perché i veicoli passano ai due lati. */
function lama(C, z0, z1, alto = 3.45, testa = 1.5, m = C.cemento) {
  const zc = (z0 + z1) / 2, d = z1 - z0, s = new THREE.Shape([[-0.26, -1.4], [0.26, -1.4], [0.24, 2.7], [testa, alto - 0.12], [testa, alto], [-testa, alto], [-testa, alto - 0.12], [-0.24, 2.7]].map(([x, y]) => new THREE.Vector2(x, y)))
  C.add([[new THREE.ExtrudeGeometry(s, { depth: d - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 }), 0, 0, z0 + 0.06]], m)
  const giunti = []; for (const y of [0.95, 1.95]) for (const l of [-1, 1]) giunti.push([scatola(0.006, 0.02, d), l * 0.302, y, zc]); for (const y of [0.5, 1.45, 2.4]) for (const l of [-1, 1]) for (let z = z0 + 0.4; z < z1; z += 0.8) giunti.push([cil(0.028, 0.028, 0.01, 8), l * 0.3, y, z, 0, 0, PI / 2])
  C.minuto(giunti, C.cemento2); C.cumulo(0, zc, 1.9, d + 1.5, 0.2); C.blocco(0, zc, 0.55, d)
}

// ───────── L'imbarco a valle, lo sbarco a monte
/** Cancelletti a tubo curvo, uno per posto, davanti al nastro bianco con le righe rosse. */
function imbarco(C, posti, { zN = 7.4, zC = 9.4, xc = -DIST } = {}) {
  const w = Math.max(2.6, Math.min(4.4, posti * 0.56)), z0 = 0.4, L = zN - z0, z1 = z0 + L / 2; C.G.userData.nastro = zN // figuranti.js: dove si sta sulla gomma e non sulla neve
  C.add([[scatola(w + 0.7, 0.24, L + 0.5), xc, -0.02, z1]], C.nero, false); C.add([[scatola(w, 0.03, L), xc, 0.112, z1]], T('opacoD', 0x3b4147), false)
  { const coste = []; for (let z = z0 + 0.13; z < zN; z += 0.13) coste.push([scatola(w - 0.02, 0.003, 0.028), xc, 0.128, z]); C.minuto(coste, T('opacoD', 0x23282d)); C.minuto([-1, 1].map((l) => [scatola(0.09, 0.05, L + 0.3), xc + l * (w / 2 + 0.05), 0.125, z1]), C.chiaro) } // gomma a coste, spazzata, fra due profili di ferro
  const righe = [], rulli = []; for (let k = 0; k <= posti; k++) for (let z = z0 + 0.15; z < zN - 0.2; z += 0.52) righe.push([scatola(0.045, 0.006, 0.3), xc - w / 2 + 0.06 + k * (w - 0.12) / posti, 0.13, z])
  const linea = [[scatola(w, 0.006, 0.12), xc, 0.131, 1.7], [scatola(w, 0.006, 0.06), xc, 0.131, 1.95]]; if (C.vera) C.minuto(linea, T('opacoD', 0xc2241d)); else righe.push(...linea); for (const z of [z0 - 0.12, zN + 0.12]) rulli.push([cil(0.07, 0.07, w + 0.2, 10), xc, 0.07, z, 0, 0, PI / 2])
  C.minuto(righe, T('opacoD', 0xd8dde0)); C.minuto(rulli, C.grigio); C.piede(xc, z1, w + 0.7, L + 0.5)
  C.add([[scatola(w + 1.2, 0.2, 1.6), xc, -0.04, zN + 1.05]], C.nero, false) // il tappeto di gomma prima del nastro
  varchiSeggiovia(C, xc, zC, Math.max(3, Math.min(8, posti)))
  totem(C, xc + (w + 0.8) / 2 + 0.8, zC + 0.4)
  if (C.vera) { pedana(C, { xc, w, z0, zN }); corsieVere(C, [xc - (w + 0.8) / 2, xc, xc + (w + 0.8) / 2], zC + 2, zC + 2 + C.vera.coda) }
  const corsie = []; if (!C.vera) for (const x of [xc - (w + 0.8) / 2, xc, xc + (w + 0.8) / 2]) { const q = (z, h) => [x, C.suolo(x, z) + h, z]; corsie.push([gomiti([q(zC + 2.0, 0.95), q(zC + 4, 0.95), q(zC + 6, 0.95)], 0.024, 0.1, 6)]); for (const z of [zC + 2.0, zC + 4, zC + 6]) { corsie.push([asta(q(z, -0.3), q(z, 0.95), 0.024, 6)]); C.piede(x, z, 0.1, 0.1) } }
  if (corsie.length) C.minuto(corsie, C.rosso, true)
  C.coda = [[xc - w * 0.32, zC + 1.0], [xc + w * 0.1, zC + 0.9], [xc - w * 0.12, zC + 2.9], [xc + w * 0.33, zC + 2.6], [xc - w * 0.35, zC + 4.6], [xc + w * 0.2, zC + 4.9]]
}
/** La colonna accanto ai varchi: schermo con la cartina, fessura per ricaricare la tessera, pulsante per chiamare, tettuccio. */
function totem(C, x, z) {
  const s = C.suolo(x, z), P = (u, y, v, ...r) => [x + u, s + y, z + v, ...r]
  C.minuto([[scatola(0.74, 0.4, 0.44), ...P(0, -0.12, 0)]], C.cemento); C.minuto([[new RoundedBoxGeometry(0.58, 1.72, 0.24, 2, 0.05), ...P(0, 0.94, 0)]], C.antracite, true); C.minuto([[scatola(0.72, 0.045, 0.46), ...P(0, 1.86, 0.06, 0.12)], [scatola(0.5, 0.62, 0.012), ...P(0, 1.28, 0.121)]], C.chiaro, true)
  C.minuto([[scatola(0.46, 0.44, 0.012), ...P(0, 1.34, 0.127)]], C.dentro(T('lucido', 0x1f5f9e))); C.minuto([[scatola(0.16, 0.02, 0.012), ...P(0.12, 0.86, 0.124)], [scatola(0.2, 0.14, 0.02), ...P(-0.1, 0.83, 0.122)]], C.dentro(C.scuro)); C.minuto([[cil(0.022, 0.022, 0.03, 12), ...P(0.16, 0.76, 0.13, PI / 2)], [scatola(0.16, 0.012, 0.014), ...P(0.12, 0.885, 0.124)]], C.dentro(T('lucido', 0x2cf07a)))
  const tasti = []; for (let i = 0; i < 12; i++) tasti.push([scatola(0.034, 0.022, 0.012), ...P(-0.148 + (i % 4) * 0.032 * 1.02, 0.875 - Math.floor(i / 4) * 0.034, 0.134)]); C.minuto(tasti, C.chiaro)
  finisciCassa(C, x, s, z)
  if (C.vera) C.vera.K.metti('cassa', x, s + 1.34, z + 0.1342, 0, { w: 0.45, h: 0.43, muro: 0.0008 }); else C.scritta('Skipass', 'ricarica · info', 0.45, x, s + 1.42, z + 0.136, 0, { tinta: '#ffffff', sotto: '#dcecff', monte: '#ffffff' });
  C.blocco(x, z, 0.6, 0.3)
}
/** A monte: la rampa di neve su cui si scende, i cartelli e lo spazio per andare via. */
function sbarco(C, x = DIST) {
  const s = C.suolo(x, -2); C.add([[scatola(4.2, 0.22, 2.4), x, s - 0.07, -2.0]], C.nero, false); C.minuto([[scatola(4.2, 0.008, 0.14), x, s + 0.045, -1.6]], C.rosso); C.piede(x, -2, 4.2, 2.4)
  for (const [px, tipo] of [[x + 2.9, 61], [x - 2.45, 62]]) { C.paletto(px, -4.8, 2.4); C.cartelli([[tipo, px, 2.1, -4.88, PI, 0.62], [tipo === 61 ? 60 : 59, px, 1.45, -4.88, PI, 0.5]]) }
}
/** Una porta com'è una porta: telaio, anta con lo specchio di vetro in alto, maniglia, zerbino. Guarda verso +z. */
function porta(C, x, y, z, w, h, m) {
  // anta a telaio: montanti, traverse e specchi incassati, col vetro in fondo alla battuta; cerniere, maniglia a leva, zoccolo in acciaio, soglia a grata
  const y1 = y + h * 0.52, y2 = y + h * 0.88, cima = y + h - 0.03, L = w - 0.1, s = 0.13, p = [], f = []
  for (const l of [-1, 1]) { p.push([scatola(s, h - 0.06, 0.06), x + l * (L - s) / 2, y + h / 2, z + 0.03]); f.push([scatola(0.07, h + 0.06, 0.11), x + l * w / 2, y + h / 2, z + 0.025]) }
  for (const [a, b] of [[y, y + 0.2], [y1 - 0.1, y1], [y2, cima]]) p.push([scatola(L - 2 * s, b - a, 0.06), x, (a + b) / 2, z + 0.03])
  p.push([scatola(L - 2 * s, y1 - y - 0.3, 0.02), x, (y + 0.2 + y1 - 0.1) / 2, z + 0.02])
  f.push([scatola(w + 0.07, 0.07, 0.11), x, y + h + 0.02, z + 0.025], [scatola(L - 0.02, 0.16, 0.008), x, y + 0.1, z + 0.064], [scatola(0.045, 0.2, 0.012), x + L / 2 - s / 2, y + h * 0.48, z + 0.066], [cil(0.011, 0.011, 0.05, 8), x + L / 2 - s / 2, y + h * 0.5, z + 0.09, PI / 2], [scatola(0.13, 0.022, 0.018), x + L / 2 - s / 2 - 0.05, y + h * 0.5, z + 0.115])
  for (const q of [0.14, 0.5, 0.86]) f.push([cil(0.014, 0.014, 0.11, 8), x - w / 2 + 0.045, y + h * q, z + 0.075])
  C.minuto(p, m); C.minuto(f, C.chiaro); C.minuto([[scatola(L - 2 * s, y2 - y1, 0.012), x, (y1 + y2) / 2, z + 0.012]], T('lucido', 0x5f7485)); C.minuto([[new THREE.PlaneGeometry(L - 2 * s, y2 - y1), x, (y1 + y2) / 2, z + 0.03]], C.cristallo)
  C.minuto([[scatola(w + 0.1, 0.03, 0.5), x, y - 0.02, z + 0.35]], C.scuro)
}
/** Panchina: doghe di larice avvitate su due fianchi di ferro piegato. Guarda verso `giro` (0 = +z). */
function panchina(C, x, z, giro = 0, L = 1.6) {
  const s = C.suolo(x, z), c = Math.cos(giro), n = Math.sin(giro), P = (u, y, v) => [x + u * c + v * n, s + y, z - u * n + v * c], assi = [], ferro = []
  for (let k = 0; k < 4; k++) assi.push([asta(P(-L / 2, 0.45 - (k ? 0 : 0.012), 0.17 - k * 0.1), P(L / 2, 0.45 - (k ? 0 : 0.012), 0.17 - k * 0.1), 0.04, 4)]); for (const [y, v] of [[0.62, -0.215], [0.75, -0.245], [0.87, -0.27]]) assi.push([asta(P(-L / 2, y, v), P(L / 2, y, v), 0.045, 4)])
  for (const l of [-1, 1]) { const u = l * (L / 2 - 0.22); ferro.push([gomiti([P(u, -0.1, 0.2), P(u, 0.41, 0.17), P(u, 0.41, -0.17), P(u, 0.92, -0.31)], 0.02, 0.07, 6)], [gomiti([P(u, -0.1, -0.22), P(u, 0.41, -0.1)], 0.02, 0.05, 6)]) } C.minuto(assi, C.larice, true); C.minuto(ferro, C.scuro, true); C.piede(x, z, 0.6 + Math.abs(c) * 1.1, 0.6 + Math.abs(n) * 1.1)
}
/** Cestino: secchio di lamiera forata su un palo, col cappello che tiene fuori la neve. */
function cestino(C, x, z) {
  const s = C.suolo(x, z), f = []; for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; f.push([scatola(0.02, 0.4, 0.006), x + Math.sin(a) * 0.172, s + 0.66, z + Math.cos(a) * 0.172, 0, a]) }
  C.minuto([[cil(0.17, 0.15, 0.5, 18), x, s + 0.66, z], [cil(0.02, 0.21, 0.07, 18), x, s + 1.1, z]], C.verde, true); C.minuto([[cil(0.176, 0.176, 0.025, 18), x, s + 0.915, z], [cil(0.022, 0.022, 1.2, 8), x, s + 0.45, z]], C.chiaro); C.minuto([[cil(0.155, 0.155, 0.01, 18), x, s + 0.918, z], ...f], C.scuro); C.piede(x, z, 0.3, 0.3)
}
/** Il casotto del manovratore. stile: pannelli grigi, bianco a doghe col filo blu, legno. */
function casotto(C, x, z, { stile = 'pannelli', w = 2.5, d = 3.4, h = 2.75, fascia = C.blu, sopralzo } = {}) {
  const s = C.suolo(x, z), P = (u, y, v, r = 0) => [x + u, s + y, z + v, 0, r], muro = stile === 'legno' ? C.larice2 : stile === 'bianco' ? C.bianco : C.pannello, l0 = x > 0 ? -1 : 1 // il vetro grande guarda la linea
  const zoc = Math.max(0.6, s + 0.12 - C.fondo(x, z, w + 0.3, d + 0.3)); C.add([[scatola(w + 0.3, zoc, d + 0.3), ...P(0, 0.12 - zoc / 2, 0)]], C.cemento)
  C.add([[scatola(w, 1.0, d), ...P(0, 0.62, 0)], [scatola(w, 0.34, d), ...P(0, h - 0.17, 0)], [scatola(0.1, h - 0.2, d), ...P(-l0 * (w / 2 - 0.05), h / 2 + 0.05, 0)]], stile === 'legno' ? C.vecchio : muro)
  if (stile === 'legno') { // tavole vere una per una, ognuna col suo tono e un filo fuori squadra; i cantonali chiudono gli spigoli
    const T0 = [C.larice2, T('legno', 0x987350), T('legno', 0x8d7458), T('legno', 0xa87d4e)], mazzi = [[], [], [], []]; let n = Math.abs(x * 7 + z * 3)
    for (let y = 0.21; y < h - 0.05; y += 0.172) for (const [lx, lz, L] of [[0, 1, w], [0, -1, w], [l0, 0, d], [-l0, 0, d]]) {
      if (lx !== -l0 && y > 1.1 && y < h - 0.32) continue; const e = 0.012 + 0.005 * caso(++n), g = 0.006 * (caso(n * 3) - 0.5)
      mazzi[Math.floor(caso(n * 5) * 4)].push([scatola(L - 0.01, 0.166, 0.028, 0.006), ...P(lx * (w / 2 + e), y, lz * (d / 2 + e), lx * PI / 2), g])
    }
    mazzi.forEach((L, i) => C.minuto(L, T0[i])); C.add([-1, 1].flatMap((a) => [-1, 1].map((b) => [scatola(0.1, h - 0.14, 0.1, 0.01), ...P(a * (w / 2 + 0.005), h / 2 + 0.05, b * (d / 2 + 0.005))])), C.larice3, false)
  }
  { // vetri sottili sui tre lati e dentro la cabina di comando: pavimento, banco coi quadri accesi, sedia, armadio, lampada
    const y = h / 2 + 0.36, hv = h - 1.3
    C.add([[scatola(0.03, hv, d - 0.1), ...P(l0 * (w / 2 - 0.05), y, 0)], [scatola(w - 0.2, hv, 0.03), ...P(0, y, d / 2 - 0.05)], [scatola(w - 0.2, hv, 0.03), ...P(0, y, -d / 2 + 0.05)]], C.limpido, false)
    C.add([[scatola(w - 0.2, 0.04, d - 0.2), ...P(0, 1.094, 0)], [scatola(0.03, hv, d - 0.2), ...P(-l0 * (w / 2 - 0.12), y, 0)], [scatola(w - 0.2, 0.03, d - 0.2), ...P(0, h - 0.36, 0)]], stile === 'legno' ? C.larice3 : C.intonaco, false)
    // dentro ci si lavora: banco d'angolo col pulpito inclinato, due schermi, tasti a fungo, telefono, sedia girevole, armadio elettrico, giacca al gancio
    const D = C.dentro, bx = l0 * (w / 2 - 0.42), Q = (u, v, yy, ...g) => [x + u, s + yy, z + v, ...g], nero = [], legno = [], chiari = [], sf = []
    legno.push([scatola(0.56, 0.045, d * 0.72), ...Q(bx, 0, 1.33)], [scatola(0.03, 0.2, d * 0.7), ...Q(bx - l0 * 0.26, 0, 1.22)])
    nero.push([scatola(0.34, 0.1, 0.8), ...Q(bx + l0 * 0.02, 0.28, 1.42, 0, 0, l0 * 0.32)]); for (const v of [-0.62, -0.14]) { const g = l0 * PI / 2 + l0 * v * 0.35; nero.push([scatola(0.42, 0.27, 0.025), ...Q(bx + l0 * 0.1, v, 1.64, 0, g)], [cil(0.014, 0.014, 0.2, 6), ...Q(bx + l0 * 0.12, v, 1.44)], [cil(0.09, 0.09, 0.012, 12), ...Q(bx + l0 * 0.12, v, 1.36)]); sf.push([scatola(0.39, 0.24, 0.008), ...Q(bx + l0 * 0.084, v, 1.64, 0, g)]) }
    chiari.push([scatola(0.4, hv * 0.92, 0.62), ...Q(-l0 * (w / 2 - 0.36), -d * 0.32, 1.12 + hv * 0.46)]); nero.push([scatola(0.008, hv * 0.84, 0.01), ...Q(-l0 * (w / 2 - 0.565), -d * 0.32, 1.12 + hv * 0.46)], [scatola(0.02, 0.12, 0.03), ...Q(-l0 * (w / 2 - 0.57), -d * 0.32 + 0.07, 1.12 + hv * 0.5)])
    nero.push([scatola(0.44, 0.07, 0.44, 0.03), ...Q(l0 * 0.06, d * 0.03, 1.34)], [scatola(0.06, 0.5, 0.4, 0.02), ...Q(-l0 * 0.17, d * 0.03, 1.68, 0, 0, l0 * 0.12)], [cil(0.03, 0.03, 0.2, 8), ...Q(l0 * 0.06, d * 0.03, 1.22)])
    C.minuto(legno, D(C.larice3)); C.minuto(nero, D(C.antracite)); C.minuto(chiari, D(C.avorio)); C.minuto(sf, T('luce', 0x3f8fd0)); C.minuto([[scatola(0.1, 0.62, 0.36, 0.04), ...Q(-l0 * (w / 2 - 0.19), d * 0.22, 1.68)]], D(C.rosso))
    C.minuto([0, 1, 2, 3].map((k) => [cil(0.022, 0.022, 0.03, 10), ...Q(bx + l0 * 0.0, 0.05 + k * 0.15, 1.485, 0, 0, l0 * 0.32)]), T('luce', 0x35e06a)); C.minuto([[cil(0.035, 0.028, 0.05, 12), ...Q(bx - l0 * 0.06, 0.6, 1.47, 0, 0, l0 * 0.32)]], D(C.rosso)); C.minuto([-0.28, 0.28].map((k) => [scatola(w * 0.62, 0.02, 0.2), ...Q(0, k * d, h - 0.385)]), C.luce)
  }
  const mont = [], giunti = []
  for (let k = 0; k <= 3; k++) mont.push([scatola(0.09, h - 1.3, 0.09), ...P(l0 * (w / 2 - 0.045), h / 2 + 0.36, -d / 2 + 0.045 + k * (d - 0.09) / 3)]); for (const l of [-1, 1]) for (let k = 0; k <= 2; k++) mont.push([scatola(0.08, h - 1.3, 0.08), ...P(-w / 2 + 0.04 + k * (w - 0.08) / 2, h / 2 + 0.36, l * (d / 2 - 0.04))])
  C.add(mont, muro, false)
  if (stile !== 'legno') { const n = Math.round(d / 0.34); for (let k = 1; k < n; k++) giunti.push([scatola(0.012, 0.98, 0.016), ...P(l0 * (w / 2 + 0.002), 0.62, -d / 2 + k * d / n)], [scatola(0.012, h - 0.3, 0.016), ...P(-l0 * (w / 2 + 0.002), h / 2 + 0.05, -d / 2 + k * d / n)]) }
  const colmo = sopralzo ? sopralzo(C, { x, z, s, w, d, h }) : h
  C.minuto(giunti, C.grigio); porta(C, x + w * 0.1, s + 0.15, z + d / 2 + 0.01, 0.9, 2.05, stile === 'legno' ? C.legno : C.pannello2); C.minuto([[scatola(0.16, 0.04, 0.06), ...P(w * 0.1 + 0.3, 1.15, d / 2 + 0.06)], [cil(0.012, 0.02, 1.5, 5), ...P(-w / 2 + 0.3, colmo + 0.95, -d / 2 + 0.3)], [scatola(0.9, 0.05, 0.36), ...P(w * 0.1, 0.1, d / 2 + 0.3)]], C.chiaro)
  C.minuto([[scatola(0.4, 0.05, 0.05), ...P(w * 0.1, h - 0.36, d / 2 + 0.04)]], C.luce); C.lume(x, s + h - 0.62, z, 2.3, '#ffdfb2', { forza: 1.15 }) // la stanza accesa si spande dai vetri sulla neve
if (!C.vera) panchina(C, x - l0 * (w / 2 + 0.42), z - d * 0.02, -l0 * PI / 2); if (!C.vera) cestino(C, x - l0 * (w / 2 + 0.36), z - d * 0.02 - 1.15)
  if (!sopralzo) {
    C.add([[scatola(w + 0.5, 0.2, d + 0.5), ...P(0, h + 0.1, 0)]], stile === 'legno' ? C.scuro : fascia); coltre(C, x, s + h + 0.2, z, w + 0.5, d + 0.5, 0.3, { seme: Math.abs(x + z) }); const my = s + h + 0.02; C.minuto([-1, 1].flatMap((q) => [[scatola(w + 0.54, 0.028, 0.03), x, my, z + q * (d / 2 + 0.26)], [scatola(0.03, 0.028, d + 0.54), x + q * (w / 2 + 0.26), my, z]]), C.grigio); ghiaccioli(C, [x + l0 * (w / 2 + 0.27), my - 0.01, z - d / 2], [x + l0 * (w / 2 + 0.27), my - 0.01, z + d / 2], Math.abs(x * 3 + z), 0.4)
  }
  { // quello che si appoggia o si avvita a un casotto: griglia, quadro con la guaina, pluviale, pala e scopa, estintore
    const k = -l0 * (w / 2), lam = [], f = d / 2 + 0.06, ux = w * 0.1; for (let q = 0; q < 6; q++) lam.push([scatola(0.02, 0.012, 0.52), ...P(k - l0 * 0.03, h - 0.95 + q * 0.055, d * 0.24)])
    C.minuto([[scatola(0.03, 0.4, 0.6), ...P(k - l0 * 0.012, h - 0.81, d * 0.24)], [scatola(0.14, 0.5, 0.38), ...P(k - l0 * 0.07, 1.45, -d * 0.3)], ...(C.vera ? [] : [[cil(0.018, 0.018, 1.2, 6), ...P(k - l0 * 0.05, 0.62, -d * 0.3)], [cil(0.035, 0.035, h - 0.1, 8), ...P(k - l0 * 0.06, h / 2 + 0.05, d / 2 - 0.12)], ...[0.7, h - 0.5].map((y) => [scatola(0.09, 0.03, 0.1), ...P(k - l0 * 0.04, y, d / 2 - 0.12)])])], C.grigio); if (C.vera) { scarichiCasotto(C, { x, z, w, d, s, h, l0 }); casottoVissuto(C, { x, z, w, d, s, h, l0, muro }) }
    C.minuto(lam, C.scuro); C.avvisi([[55, x + k - l0 * 0.145, s + 1.52, z - d * 0.3, -l0 * PI / 2, 0.16]])
    C.minuto([[cil(0.016, 0.016, 1.35, 7), ...P(ux - 0.72, 0.86, f + 0.1, -0.12)], [cil(0.014, 0.014, 1.3, 7), ...P(ux - 0.95, 0.84, f + 0.1, -0.1, 0, 0.04)]], C.larice); C.minuto([[scatola(0.34, 0.4, 0.02), ...P(ux - 0.72, 0.28, f + 0.2, -0.2)]], C.blu); C.minuto([[scatola(0.3, 0.12, 0.07), ...P(ux - 0.97, 0.2, f + 0.17, -0.1)]], C.verde)
    C.minuto([[cil(0.065, 0.065, 0.4, 12), ...P(ux + 0.66, 0.82, f + 0.03)], [cil(0.03, 0.062, 0.07, 12), ...P(ux + 0.66, 1.05, f + 0.03)]], C.rosso); C.minuto([[scatola(0.05, 0.05, 0.1), ...P(ux + 0.66, 1.11, f + 0.04)], [scatola(0.16, 0.025, 0.04), ...P(ux + 0.66, 0.9, f)]], C.scuro)
  }
  C.cumulo(x, z, w + 1.9, d + 1.9, 0.3); C.blocco(x, z, w, d); C.addetto ??= [x + l0 * (w / 2 + 0.8), z + 1.2]
}
/** Una casetta a tetto piano, vetrata su un fianco. parapetto: il tetto ha il bordo rialzato e la neve dentro. */
function casetta(C, x, z, w, d, h, { muro = { k: 'intonaco', c: 0xe4e7ea }, tetto = C.pannello2, verso = 1, parapetto = false } = {}) {
  const s = C.suolo(x, z) - 0.05
  const zoc = Math.max(0.5, s + 0.1 - C.fondo(x, z, w, d)); C.add([[scatola(w, h, d), x, s + h / 2, z]], muro); C.add([[scatola(w + 0.1, zoc, d + 0.1), x, s + 0.1 - zoc / 2, z]], C.cemento)
  if (parapetto) { for (const l of [-1, 1]) C.add([[scatola(0.24, 0.5, d), x + l * (w / 2 - 0.12), s + h + 0.25, z], [scatola(w, 0.5, 0.24), x, s + h + 0.25, z + l * (d / 2 - 0.12)]], muro); coltre(C, x, s + h + 0.02, z, w - 0.46, d - 0.46, 0.34, { seme: x + z, sporge: 0 }); C.add([-1, 1].flatMap((l) => [[scatola(0.32, 0.03, d + 0.08), x + l * (w / 2 - 0.12), s + h + 0.515, z], [scatola(w + 0.08, 0.03, 0.32), x, s + h + 0.515, z + l * (d / 2 - 0.12)]]), C.grigio) } else { C.add([[scatola(w + 0.7, 0.24, d + 0.7), x, s + h + 0.12, z]], tetto); coltre(C, x, s + h + 0.24, z, w + 0.7, d + 0.7, 0.36, { seme: x + z }) }
  rivesti(C, { x, z, w, d, s, h, u: -w * 0.18, tetto: !parapetto, verso })
  const v = [], t = [], g = [], n = Math.max(2, Math.round(d / 1.25)); for (let k = 0; k < n; k++) v.push([scatola(0.08, h - 1.4, d / n - 0.14), x + verso * (w / 2 + 0.01), s + h / 2 + 0.3, z - d / 2 + (k + 0.5) * d / n]); for (let k = 0; k <= n; k++) t.push([scatola(0.12, h - 1.2, 0.08), x + verso * (w / 2 + 0.02), s + h / 2 + 0.3, z - d / 2 + k * d / n * 0.999])
  for (let k = 1; k < d / 0.4; k++) g.push([scatola(0.014, h, 0.02), x - verso * (w / 2 + 0.003), s + h / 2, z - d / 2 + k * 0.4]); for (let k = 1; k < w / 0.4; k++) g.push([scatola(0.02, h, 0.014), x - w / 2 + k * 0.4, s + h / 2, z - d / 2 - 0.003])
  C.add(v, C.vetro, false); C.minuto(t, C.chiaro); C.minuto(g, C.avorio); porta(C, x - w * 0.18, s + 0.08, z + d / 2 + 0.01, 1.0, 2.1, C.antracite); C.minuto([[scatola(0.3, 0.12, 0.14), x - w * 0.18, s + 2.4, z + d / 2 + 0.08]], C.luce); C.lume(x - w * 0.18, s + 2.25, z + d / 2 + 0.4, 1.7, '#ffdcae', { giu: 1, forza: 1.3 }); C.add([[scatola(w + 0.03, 0.5, d + 0.03), x, s + 0.32, z]], C.pannello2, false); if (C.vera) { scarichiCasetta(C, { x, z, w, d, s, h, verso }); casettaVissuta(C, { x, z, w, d, s, h, muro }) } else C.minuto([[cil(0.04, 0.04, h, 8), x + w / 2 + 0.05, s + h / 2, z + d / 2 - 0.12]], C.chiaro)
  { // il retro: porta di servizio di lamiera, finestrella alta, griglia dell'aria, lampada, quadro con la guaina
    const zr = z - d / 2, u = x + w * 0.2, q = (dx, y, sp, ...a) => [x + dx, s + y, zr - sp, ...a], lam = []; for (let k = 0; k < 7; k++) lam.push([scatola(0.5, 0.012, 0.03), ...q(-w * 0.27, h - 0.72 + k * 0.055, 0.03)])
    C.minuto([[scatola(0.94, 2.05, 0.05), u, s + 1.1, zr - 0.02]], C.pannello); C.minuto([[scatola(0.07, 2.14, 0.09), u - 0.5, s + 1.12, zr - 0.03], [scatola(0.07, 2.14, 0.09), u + 0.5, s + 1.12, zr - 0.03], [scatola(1.07, 0.07, 0.09), u, s + 2.18, zr - 0.03], [scatola(0.62, 0.46, 0.03), ...q(-w * 0.27, h - 0.55, 0.01)], ...[0.5, 1.7].map((y) => [cil(0.016, 0.016, 0.14, 6), u + 0.46, s + y, zr - 0.07])], C.grigio)
    C.minuto(lam, C.scuro); C.minuto([[scatola(0.13, 0.03, 0.06), u - 0.34, s + 1.08, zr - 0.07], [scatola(0.36, 0.5, 0.14), ...q(-w * 0.3, 1.35, 0.07)], ...(C.vera ? [] : [[cil(0.018, 0.018, 1.1, 6), ...q(-w * 0.3, 0.6, 0.05)]]), [scatola(0.26, 0.05, 0.16), u, s + 2.42, zr - 0.09]], C.chiaro); C.minuto([[scatola(0.22, 0.05, 0.1), u, s + 2.37, zr - 0.09]], C.luce); C.minuto([[scatola(1.1, 0.06, 0.6), u, s + 0.06, zr - 0.32]], C.scuro)
    C.avvisi([[57, u, s + 1.6, zr - 0.05, PI, 0.26], [55, x - w * 0.3, s + 1.4, zr - 0.145, PI, 0.18]])
  }
  C.cumulo(x, z, w + 2, d + 2, 0.32); C.blocco(x, z, w, d)
}

// ───────── I gusci moderni (Enzian, Rinneralm, Calice a monte, cabinovia): fascia bombata, filo colorato, volta di vetro coi montanti
const LABBRO = [[0.5, 3.25], [0.2, 3.32], [0.05, 3.6], [0, 4.05], [0.03, 4.5], [0.14, 4.92], [0.26, 5.1]], LATO = [[0.05, 3.62], [0, 4.05], [0.03, 4.5], [0.12, 4.86]]
const VOLTA = { alta: [[0.36, 5.3], [0.42, 5.72], [0.56, 6.2], [0.8, 6.62], [1.1, 6.92], [1.4, 7.08]], bassa: [[0.36, 5.3], [0.48, 5.62], [0.72, 5.98], [1.04, 6.27], [1.4, 6.44]], lunga: [[0.36, 5.3], [0.42, 5.75], [0.58, 6.35], [0.86, 6.88], [1.2, 7.22], [1.55, 7.38]] }
function guscio(C, V, zT, { fascia = C.bianco, filo = C.blu, volta = VOLTA.alta, neve = 1, giunti = 1.35, costola = C.pannello, bocca = [-5.2, 1.1, 5.1] } = {}) {
  const K = carena(C, V, { bocca })
  K.fascia(liscio(LABBRO, 2), fascia).fascia([[0.26, 5.1], [0.23, 5.13], [0.23, 5.27], [0.36, 5.3]], filo).fascia(volta, C.volta, 0, false); montaGuscio(C, K, LABBRO, { ogni: giunti * 1.6, scuro: fascia === C.antracite, sportelli: [[1, zT + 2, 0.9], [-1, zT + 2, 0.9], [1, K.a + 6.2, 0.6]] }); K.costole(volta, giunti, 0.032, costola, 0.012).filo(volta[2][0], volta[2][1], 0.02, costola, 0.01)
  // in cima il colmo di lamiera grecata, con la neve che ci resta sopra
  const [i, y] = volta.at(-1); K.fascia([[i - 0.1, y - 0.03], [i - 0.12, y + 0.1], [i, y + 0.13]], C.pannello2).tappo(i, y + 0.13, C.pannello2)
  tettoGuscio(C, K, i, y + 0.13, neve)
  const aste = []; for (const z of [K.zc - 2, K.zc + 2.4]) aste.push([cil(0.02, 0.03, 1.5, 5), 0.3, y + 0.8, z]); C.minuto(aste, C.scuro) // anemometro e parafulmine
  interno(C, K, zT); macchine(C, K, zT, 4.66, y); return K
}
/** La pianta vista dal satellite: un rettangolo lungo con gli angoli tondi, da `a` (verso la linea) a `b`. */
const pianta = (a, b, W = 4.15, r = 2.1) => [[W, a, r], [W, b, r]]
/** In cima: lamiera grecata chiara e la neve a chiazze, che il vento porta via in mezzo. */
function tettoGuscio(C, K, i, y, neve) {
  const w = 2 * (K.W - i) - 0.3, z0 = K.a + i + 0.25, z1 = K.b - i - 0.25, L = z1 - z0, coste = []
  for (let z = z0 + 0.9; z < z1 - 0.8; z += 0.42) coste.push([scatola(w, 0.045, 0.12), 0, y + 0.02, z]); C.add(coste, C.pannello2, false)
  if (!neve) return; const s = 0.1 + 0.09 * neve, t = caso(L * 3.7 + y + neve) * 0.12
  coltre(C, 0, y, z0 + L * (0.21 + t / 2), w, L * (0.42 + t), s, { seme: L + neve, sporge: 0.03 }); coltre(C, w * 0.06, y, z1 - L * 0.2, w * 0.88, L * 0.38, s * 0.8, { seme: L * 2 + neve, sporge: 0.02 })
}
/** Il passaggio coperto dei seggiolini: esce dalla coda del guscio, gira ed entra nella rimessa di fianco. */
function passaggio(C, x1, { z = 7.4, m = C.bianco } = {}) {
  const l = Math.sign(x1), P = [[l * 2.6, 4.3, z - 1.4], [l * 3.6, 4.3, z + 1.1], [l * 5.2, 4.3, z + 1.9], [x1, 4.3, z + 1.4]], r = 0.82
  C.add([[gomiti(P, r, 1.3, 16)]], m); const q = P[2], s = C.suolo(q[0], q[2]); C.add([[cil(0.13, 0.15, 3.6 - s + 0.4, 14), q[0], (3.6 + s - 0.4) / 2, q[2]]], C.grigio); C.plinto(q[0], q[2], 0.8, 0.8, 0.25, 0.12)
  coltre(C, (q[0] + x1) / 2, 4.3 + r * 0.93, z + 1.65, Math.abs(x1 - q[0]) + 0.5, r * 1.1, 0.2, { seme: x1, ry: 0 })
}

const STAZIONI = {
  Enzian: {
    valle(C) {
      const K = guscio(C, pianta(-10.4, 10.4), 2.6); for (const l of [-1, 1]) K.nome(l, -3.4, 3.2, LATO, 'Enzian', `Seggiovia 8 posti${C.quote}`)
      puleggia(C, 0xc8ced4); rotaia(C, 2.6); lama(C, -0.4, 2.5); lama(C, -8.6, -7.0, 4.3, 1.3); uscita(C); imbarco(C, 8)
      casotto(C, 6.9, 0.6, { w: 2.5, d: 7.4 }); passaggio(C, 9.2, { z: 9.6 }); C.scala(0, 2.72, 0.4, 3.4); C.steccato([[5.4, -13], [5.4, -4.6]]); C.steccato([[-6.2, 4.8], [-6.2, 9]]); C.banco([[6.6, -12], [6.6, -5]], 1.5, 0.45)
    },
    monte(C) {
      const K = guscio(C, pianta(-10.6, 10.6), 2.6, { neve: 1.6 }); for (const l of [-1, 1]) K.nome(l, -3.6, 2.6, LATO, 'Enzian', `Seggiovia 8 posti${C.quote}`)
      puleggia(C, 0xc8ced4); rotaia(C, 2.6); lama(C, -1.2, 2.6, 3.45, 1.7); lama(C, -8.7, -7.4, 4.3, 1.3); uscita(C); sbarco(C)
      casotto(C, -8.6, 2.6, { w: 3.0, d: 5.4 }); C.scala(0, 2.82, 0.4, 3.4); C.steccato([[-5.4, -10], [-5.4, -2]], 4); C.steccato([[8.2, -11], [8.2, -5]], 4); C.banco([[-6.6, -10], [-6.6, -2]], 1.8, 0.6)
    },
  },
  Rinneralm: {
    valle(C) {
      vera(C, [[7.34, 4.2, 1.5]], { zT: 2.6, portale: portaleLarice, tinta: C.blu, coda: 3.2 })
      const K = guscio(C, pianta(-9.6, 7.6), 2.6); for (const l of [-1, 1]) K.nome(l, -4.2, 3.6, LATO, 'Rinneralm', `Seggiovia 6 posti${C.quote}`)
      puleggia(C, 0xcf3a22); rotaia(C, 2.6); lama(C, -0.4, 2.5); lama(C, -8.6, -7.0, 4.3, 1.3); uscita(C); imbarco(C, 6)
      cartelliFila(C); casotto(C, 7.1, 0.2, { stile: 'bianco', w: 2.4, d: 6.8 }); passaggio(C, 9.4); C.scala(0, 2.72, 0.4, 3.4); C.steccato([[-6.2, -9], [-6.2, 0], [-6.2, 10]]); C.steccato([[1.4, 9], [1.4, 15]])
    },
    monte(C) { // la panoramica dalla cima: nome sulla testata, casotto bianco a sinistra, paravento di tavole a destra, telai grigi sotto
      const K = guscio(C, pianta(-9.6, 7.9), 2.6, { neve: 0.6 }); for (const l of [-1, 1]) K.nome(l, -4, 3.4, LATO, 'Rinneralm', `Seggiovia 6 posti${C.quote}`); K.nome(0, -1.9, 1.9, LATO, 'Rinneralm', '', { tinta: '#1b2430' })
      puleggia(C, 0xcf3a22); rotaia(C, 2.6); lama(C, -2.2, 2.6, 3.45, 1.7); C.add([[cil(0.27, 0.3, 5.6, 18), 0, 1.4, -8]], C.grigio); C.plinto(0, -8, 1.5, 1.5); uscita(C); sbarco(C)
      const arco = []; for (const l of [-1, 1]) { arco.push([scatola(0.22, 4.4, 0.22), l * 4.5, 1.2, 6.2]); C.plinto(l * 4.5, 6.2, 0.7, 0.7, 0.25, 0.12) } arco.push([scatola(9.2, 0.24, 0.22), 0, 3.32, 6.2]); C.add(arco, C.grigio)
      casotto(C, -8.2, 3.0, { stile: 'bianco', w: 2.9, d: 3.2, h: 3, sopralzo: garittaRinneralm }); C.paravento([[7.2, -8], [7.2, 1], [8.8, 8]], 2.5); C.banco([[8.4, -8], [8.4, 0]], 1.8, 0.55)
    },
  },
  Saxner: { valle(C) { sax(C, 'valle') }, monte(C) { sax(C, 'monte') } },
  Wasserfalleralm: { valle(C) { was(C, 'valle') }, monte(C) { was(C, 'monte') } },
  'Malga Calice': {
    // Jaufen Lift: casa di larice chiaro a doghe orizzontali, bordo del tetto in lamiera grigia, vani aperti
    valle(C) {
      const X = 5.5, z0 = -9.4, z1 = 3.4, H = 6.1, L = z1 - z0, zc = (z0 + z1) / 2, doghe = [[], [], []], giunti = []
      const parete = (ax, az, bx, bz, y0, y1) => { const l = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az), n = Math.round((y1 - y0) / 0.21); for (let k = 0; k < n; k++) doghe[Math.floor(caso(k * 3.7 + ax + bz) * 3)].push([scatola(0.13, (y1 - y0) / n - 0.018, l), (ax + bx) / 2, y0 + (k + 0.5) * (y1 - y0) / n, (az + bz) / 2, 0, ang]); giunti.push([scatola(0.08, y1 - y0, l), (ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2, 0, ang]) }
      for (const l of [-1, 1]) { fiancoCalice(C, l * X, z0, z1, H, doghe, giunti, caso); for (const z of [z0, z1]) parete(l * X, z, l * 4.9, z, -0.3, H) }
      parete(-4.9, z0, 4.9, z0, 5.3, H); parete(-4.9, z1, 4.9, z1, 4.25, H)
      doghe.forEach((d, i) => C.add(d, [C.larice, C.larice2, C.larice3][i])); C.add(giunti, C.legno2, false)
      C.add([[scatola(0.5, 1.2, L), X, -0.35, zc], [scatola(0.5, 1.2, L), -X, -0.35, zc]], C.cemento)
      const falda = 0.06 // tetto a una falda appena inclinata, con le aggraffature e la neve sopra
      C.add([[scatola(2 * X + 1.7, 0.42, L + 1.9), 0, H + 0.28, zc, falda]], C.pannello2); C.add([[scatola(2 * X + 1.3, 0.4, L + 1.5, 0.17), 0, H + 0.62, zc, falda]], C.neve); C.add([[scatola(2 * X - 0.3, 0.08, L - 0.3), 0, H - 0.02, zc, falda]], C.larice2, false)
      const cuneo = new THREE.ExtrudeGeometry(new THREE.Shape([[-z1, H - 0.1], [-z0, H - 0.1], [-z0, H + 0.52]].map(([u, v]) => new THREE.Vector2(u, v))), { depth: 0.13, bevelEnabled: false }); C.add([[cuneo, X - 0.065, 0, 0, 0, PI / 2], [cuneo, -X - 0.065, 0, 0, 0, PI / 2], [scatola(2 * X, 0.56, 0.13), 0, H + 0.18, z0]], C.larice2)
      const agg = []; for (let u = -X - 0.6; u <= X + 0.6; u += 0.55) for (const l of [-1, 1]) agg.push([scatola(0.03, 0.44, 0.04), u, H + 0.28 - l * (L / 2 + 0.95) * falda, zc + l * (L / 2 + 0.96)]); C.minuto(agg, C.scuro)
      C.add([-7, -3.4, 0.2].map((z) => [scatola(2 * X - 0.3, 0.32, 0.22), 0, 5.55, z]), C.larice2)
      puleggia(C, 0xe0a91a); rotaia(C, -0.6); C.add([[scatola(0.32, 0.3, 11), 0.9, 4.75, -4], [scatola(0.32, 0.3, 11), -0.9, 4.75, -4], [scatola(1.5, 0.12, 2.6), 0, 4.95, -3.4]], C.giallo); sottoPiano(C, C.motrice, 4.9); for (const [z, r] of [[-5.2, 3], [1.4, 3.4]]) { C.minuto([[scatola(2.4, 0.05, 0.14), 0, 5.36, z]], C.luce); C.lume(0, 5.2, z, r + 0.8, '#ffeccb', { giu: 1, forza: 1.4 }) } lama(C, -7.6, -6.2, 4.5, 1.2); lama(C, -0.4, 0.5, 4.5, 1.2)
      uscita(C, { da: -8.6, a: -12.8 }); imbarco(C, 4, { zN: 5.4, zC: 7.4 })
      const stile = { tinta: '#f3f1ea', monte: '#2ba5ae' }; C.scritta('Jaufen Lift', '', 7.4, 0, 5.2, z1 + 0.09, 0, stile); C.scritta('Jaufen Lift', '', 4, 0, 5.72, z0 - 0.09, PI, stile)
      casotto(C, 7.9, 1.6, { stile: 'legno' }); C.steccato([[-6.6, 4], [-6.6, 11]]); C.banco([[-6.7, -9], [-6.7, 2]], 1.8, 0.55); C.blocco(X, zc, 0.4, L); C.blocco(-X, zc, 0.4, L)
    },
    monte(C) { // fascia antracite, filo azzurro, volta bassa e scura; sotto il casotto di larice e una colonna sola verso la linea
      const K = guscio(C, pianta(-11, 7), 2.6, { fascia: C.antracite, filo: C.celeste, costola: C.scuro, volta: VOLTA.bassa, neve: 0.4 }); for (const l of [-1, 1]) K.nome(l, -3.2, 4.2, LATO, `Jaufen Lift  ${C.cima ?? ''}`.trim(), '', { tinta: '#f3f6f9', monte: '#2a9fd4' })
      puleggia(C, 0xe0a91a); rotaia(C, 2.6); lama(C, -0.6, 2.4, 3.45, 1.7); C.add([[cil(0.29, 0.31, 5.6, 20), 0, 1.4, -8]], C.grigio); C.plinto(0, -8, 1.6, 1.6); C.scala(0, -7.5, 0.4, 4.2); uscita(C); sbarco(C)
      C.steccato([[8.4, -9], [8.4, -1]]); C.banco([[-6.6, 6], [-6.4, 9], [-2, 12]], 1.8, 0.5); C.reti([[6.4, 2], [10.6, 7.4], [14.2, 10.4]], '#d8261c', 1.5); C.paletto(-7.2, 10.5, 2.2); C.cartelli([[61, -7.2, 1.7, 10.58, 0, 0.8]])
    },
  },
  'Racines-Giovo': {
    valle(C) {
      const K = guscio(C, pianta(-13, 12.6, 4.6, 2.3), 6.4, { bocca: [-8.2, 1.15, 5.1], giunti: 1.5, volta: VOLTA.lunga })
      for (const l of [-1, 1]) { K.nome(l, -6, 2, LATO, 'Ratschings-Jaufen', `Cabinovia 8 posti${C.quote}`); K.nome(l, 4.2, 9.2, LATO, 'Racines-Giovo', '') }
      cab(C); varchiCabinovia(C); massaTettoia(C, scatola, cil); C.steccato([[6.1, -11], [6.1, 15]]); C.steccato([[-6.3, -11], [-6.3, 2]]); C.reti([[5.98, -9], [5.98, 14]], '#d8261c', 1.9); casotto(C, -8.35, 5.4, { stile: 'bianco' }); C.scala(0, 7.0, 0.4, 3.4); C.banco([[7.1, -10], [7.1, 14]], 1.6, 0.45)
    },
    monte(C) { // dalla panoramica col drone: fianchi di vetro blu notte, colmo di lamiera, staccionate lungo l'uscita, tetto piano a L
      const K = guscio(C, pianta(-13, 11.6, 4.6, 2.3), 6.4, { bocca: [-8.2, 1.15, 5.1], giunti: 1.5, neve: 0.8, volta: VOLTA.lunga })
      for (const l of [-1, 1]) K.nome(l, -6, 2, LATO, 'Ratschings-Jaufen', `Racines-Giovo${C.quote}`)
      cab(C); padiglione(C); C.steccato([[6.0, -24], [6.0, -11], [6.0, 0.5]], 4); C.steccato([[-6.0, -24], [-6.0, -15]], 4)
      C.G.add(vele(['#f0b323', '#c8262c', '#2f86c5', '#f0b323', '#c8262c'].map((c, k) => { const z = -6 + k * 4.4; return { p: [12.6, C.suolo(12.6, z), z], c, g: 0.3 + 0.12 * k } }))) // le vele colorate sulla pista
    },
  },
  Blosegg: { valle(C) { blo(C, 'valle') }, monte(C) { blo(C, 'monte') } },
}

/** Saxner: cupola scura con due strisce bianche che salgono dalla testata, fascia bianca gonfia, filo turchese. */
function sax(C, capo) {
  const zT = 2.2, monte = capo === 'monte'; if (!monte) vera(C, [[7.45, 5.3, 1.5], [8.82, -2.5, 1.5], [-6.55, 2.7, 1.3]])
  const V = pianta(-9.8, monte ? 9.4 : 7.6, 4.3, 2.4), K = carena(C, V, { bocca: [-5, 1.1, 5.0] })
  const tubo = [[0.62, 3.25], [0.24, 3.3], [0.03, 3.6], [0, 4.0], [0.06, 4.42], [0.3, 4.78], [0.62, 4.92]], volta = [[0.5, 5.12], [0.56, 5.55], [0.72, 6.15], [1.0, 6.72], [1.35, 7.12], [1.75, 7.3]]
  K.fascia(liscio(tubo, 2), C.bianco).fascia([[0.62, 4.92], [0.5, 4.95], [0.46, 5.1], [0.5, 5.12]], C.turchese).fascia(volta, C.volta, 0, false); montaGuscio(C, K, tubo, { ogni: 2.6, sportelli: [[1, 2.9, 0.8], [-1, 2.9, 0.8]] }); K.costole(volta, 1.6, 0.022, C.scuro, 0.01)
  const [i, y] = volta.at(-1); K.fascia([[i - 0.06, y - 0.02], [i - 0.05, y + 0.1], [i + 0.08, y + 0.14]], C.pannello2).tappo(i + 0.08, y + 0.14, C.pannello2); tettoGuscio(C, K, i + 0.08, y + 0.14, monte ? 1.3 : 0.7)
  for (const x of [-1.25, 1.25]) C.add([[griglia(volta.length, 1, (k, j) => { const [a, b] = volta[Math.min(k, volta.length - 1)], p = K.punto([(x + (j - 0.5) * 0.72) * K.W / (K.W - a), K.b], a, b, 0.05); if (k === volta.length) { p[1] += 0.2; p[2] -= 0.5 } return p })]], C.bianco, false)
  if (!monte) nomeFianchi(C, K.W); else for (const l of [-1, 1]) K.nome(l, -4.2, 1.4, [[0.06, 3.55], [0, 4.0], [0.05, 4.42], [0.18, 4.66]], 'Saxner', `Seggiovia 6 posti${C.quote}`)
  interno(C, K, zT, 0.8, 4.6); macchine(C, K, zT, 4.64, 7.3); puleggia(C, 0xd8dde1); rotaia(C, zT); uscita(C, { da: -8.2, a: -12.2 })
  C.add([[cil(0.28, 0.28, 4.9, 20), 0, 1.0, 1.4], [cil(1.55, 0.28, 0.7, 24), 0, 3.12, 1.4]], C.bianco); C.add([[cil(0.27, 0.27, 5.6, 20), 0, 1.4, -7.2]], C.scuro); C.plinto(0, 1.4, 1.7, 1.7, 0.3, 0.2); C.plinto(0, -7.2, 1.5, 1.5, 0.3, 0.2)
  if (monte) { sbarco(C); casotto(C, 8.2, 7.4, { stile: 'bianco', w: 3.0, d: 4.4 }); C.paravento([[-6.2, 0], [-6.8, 9]], 2.4); C.reti([[-5.6, -9], [-5.6, -1]], '#e8581c', 1.2); C.banco([[-6.8, -8], [-6.6, -1]], 1.8, 0.55) } else {
    // il tubo bianco prosegue ad arco fino alla casetta bianca di fianco
    casetta(C, 8.1, 1.4, 3.6, 7, 2.9, { verso: -1 }); condotta(C, { x: 8.1, z: 1.4, w: 3.6, h: 2.9 }); colonne(C); cartelliFila(C)
    imbarco(C, 6); casotto(C, -6.8, 0.6, { stile: 'bianco', fascia: C.turchese }); C.transenne([[-6, 3.6], [-6, 9.5]]); C.reti([[4.9, 6], [4.9, 13]], '#e8581c', 1.2)
  }
}
/** Una pedana di assi su travetti, con la ringhiera di tubo dal lato di fuori: scende fino al terreno, niente resta sospeso. */
function tavolato(C, x, z, w, d) {
  const y = Math.max(...[-0.5, 0, 0.5].map((v) => C.suolo(x, z + v * d))) + 0.16, assi = [[], []], sotto = [], ferri = [], l = Math.sign(x)
  for (let k = 0, v = -d / 2 + 0.08; v < d / 2; v += 0.17, k++) assi[k % 3 ? 0 : 1].push([scatola(w, 0.045, 0.15), x + 0.02 * (caso(k) - 0.5), y, z + v])
  C.add(assi[0], C.asse, false); C.add(assi[1], C.asse3, false)
  for (const u of [-0.42, 0.42]) sotto.push([scatola(0.12, 0.16, d), x + u * w, y - 0.1, z]); for (const u of [-0.42, 0.42]) for (let v = -d / 2 + 0.3; v <= d / 2; v += (d - 0.6) / 3) { const g = C.suolo(x + u * w, z + v); sotto.push([scatola(0.14, y - g + 0.5, 0.14), x + u * w, (y + g) / 2 - 0.3, z + v]) }
  C.add(sotto, C.legno2)
  const q = x + l * (w / 2 - 0.05); for (const h of [0.55, 1.05]) ferri.push([asta([q, y + h, z - d / 2], [q, y + h, z + d / 2], 0.022, 5)]); for (let v = -d / 2; v <= d / 2 + 0.01; v += d / 4) ferri.push([asta([q, y, z + v], [q, y + 1.05, z + v], 0.022, 5)]); C.minuto(ferri, C.chiaro, true)
  C.add([[scatola(w * 0.4, 0.09, d * 0.96, 0.04), x + l * w * 0.24, y + 0.06, z]], C.neve, false); C.piede(x, z, w, d)
}
/** Wasserfalleralm: guscio bianco a U smussato in fondo e tagliato dritto verso la linea, finestre a nastro, tetto aperto con le macchine in vista. */
function was(C, capo) {
  const zT = 2.6, monte = capo === 'monte', V = [[4.25, -9.8, 0], [4.25, 4.4, 0], [2.0, 7.8, 0]], K = carena(C, V, { bocca: [-6.6, 1.1, 4.9], piatto: true }), yT = 5.2
  K.fascia([[0.55, 3.25], [0, 3.62], [0, 4.62]], C.bianco).fascia([[-0.02, 4.62], [-0.02, 4.82]], C.turchese).fascia([[0, 4.82], [0.12, 5.02]], C.bianco).fascia([[0.12, 5.02], [0.42, 5.62]], C.volta, 0, false).fascia([[0.42, 5.62], [0.5, 5.98], [1.02, 6.04], [1.06, yT]], C.bianco)
  K.tappo(1.06, yT, C.pannello2); montaGuscio(C, K, [[0.55, 3.25], [0.28, 3.43], [0, 3.62], [0, 3.95], [0, 4.29], [0, 4.62]], { ogni: 2.1 }); K.costole([[0.12, 5.02], [0.42, 5.62]], 2.1, 0.03, C.chiaro, 0.01)
  for (const l of [-1, 1]) K.nome(l, -4.6, 2.4, [[0, 3.64], [0, 4.6]], 'Wasserfalleralm', `Seggiovia 4 posti${C.quote}`)
  interno(C, K, zT, 0.8, 4.6)
  // sul tetto, dentro la vasca: passerella col parapetto, motore, riduttore, quadri e i pezzi blu
  salaMacchine(C, yT + 0.08, { lato: 1.7 }); C.add([[scatola(1.3, 0.9, 1.5), 0.2, yT + 0.45, 1.6]], C.bianco); C.add([[scatola(0.7, 0.7, 1.2), -1.2, yT + 0.35, 1.4], [cil(0.3, 0.3, 1.4, 14), 1.4, yT + 0.5, 3.4, PI / 2], [cil(0.3, 0.3, 1.4, 14), 0.5, yT + 0.5, 3.4, PI / 2]], C.celeste); { const assi = [[], [], []]; for (let k = 0, z = -9.3; z < 5.6; z += 0.235, k++) { const q = 4.25 - 1.12 - Math.max(0, z - 4.0) * 0.66; assi[Math.floor(caso(k * 5.1) * 3)].push([scatola(2 * q, 0.06, 0.215), 0, yT + 0.05 + 0.006 * caso(k), z]) } assi.forEach((a, i) => C.add(a, [C.asse, C.asse2, C.asse3][i], false)); C.add([[scatola(1.5, 0.12, 3.2, 0.05), -2.1, yT + 0.1, -7.4], [scatola(1.0, 0.1, 5, 0.04), 2.5, yT + 0.1, -5.6]], C.neve, false) } // le assi del piano di servizio, da un bordo all'altro, e la neve rimasta negli angoli
  const ferri = []; for (const l of [-1, 1]) { for (let z = -9.2; z <= 4.4; z += 1.36) ferri.push([asta([l * 2.1, yT, z], [l * 2.1, yT + 1.35, z], 0.022, 5)]); for (const h of [0.7, 1.35]) ferri.push([asta([l * 2.1, yT + h, -9.2], [l * 2.1, yT + h, 4.4], 0.022, 5)]) } C.minuto(ferri, C.chiaro, true)
  puleggia(C, 0xe0a91a); rotaia(C, zT); uscita(C, { fascia: monte ? C.arancio : C.rosso })
  // un solo pilone di cemento, coi bracci d'acciaio a Y, e le travi gialle sotto
  lama(C, -0.9, 1.7, 2.9, 0.5); const bracci = []; for (const z of [-0.5, 1.3]) for (const l of [-1, 1]) bracci.push([asta([l * 0.3, 2.5, z], [l * 1.6, 3.5, z], 0.11, 8)]); C.add(bracci, C.grigio); C.add([[scatola(0.24, 0.3, 9), 1.15, 3.95, -4.6], [scatola(0.24, 0.3, 9), -1.15, 3.95, -4.6], [scatola(2.5, 0.24, 0.24), 0, 3.95, -7.9]], C.giallo)
  C.add([[cil(0.24, 0.27, 5.4, 16), 0, 1.3, -8.4]], C.grigio); C.plinto(0, -8.4, 1.4, 1.4)
  if (monte) { // la casetta col parapetto da un lato, quella coi pannelli solari e il camino dall'altro
    sbarco(C); casetta(C, 8.0, 4.6, 3.4, 5.6, 2.9, { verso: -1, parapetto: true }); tavolato(C, 5.35, -7.6, 1.9, 5.4); tavolato(C, -5.0, -3.4, 1.3, 9.4)
    const x = -8.3, z = 4.8, s = C.suolo(x, z) - 0.05; C.add([[scatola(4.4, 4.6, 6), x, s + 0.85, z]], { k: 'intonaco', c: 0xe4e7ea }); C.add([[scatola(5, 0.2, 6.6), x, s + 3.3, z, 0, 0, 0.1]], C.pannello2); coltre(C, x + 0.95, s + 3.5, z, 2.9, 6.5, 0.24, { seme: 4, rz: 0.1 }); gronda(C, [x - 2.6, s + 2.95, z - 3.3], [x - 2.6, s + 2.95, z + 3.3], s, [1, 0]); ghiaccioli(C, [x - 2.66, s + 2.9, z - 3.2], [x - 2.66, s + 2.9, z + 3.2], 11, 0.5)
    const p = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) p.push([scatola(1.0, 0.05, 1.1), x - 1.3 + i * 1.08, s + 3.62 - 0.13 + i * 0.11, z - 1.8 + j * 1.18, 0, 0, 0.1]); C.add(p, C.vetro, false); C.add([[cil(0.2, 0.2, 4.6, 14), x + 2.5, s + 2.2, z - 2.6], [cil(0.3, 0.3, 0.12, 14), x + 2.5, s + 4.6, z - 2.6]], C.chiaro)
    const v = []; for (let k = 0; k < 3; k++) v.push([scatola(0.08, 0.8, 0.8), x + 2.21, s + 1.7, z - 1.4 + k * 1.3]); C.add(v, C.vetro, false); C.add([[scatola(4.46, 0.5, 6.06), x, s + 0.32, z]], C.pannello2, false); porta(C, x - 0.7, s + 0.08, z + 3.01, 1.0, 2.1, C.antracite); C.minuto([[scatola(0.3, 0.12, 0.14), x - 0.7, s + 2.42, z + 3.08]], C.luce); rivesti(C, { x, z, w: 4.4, d: 6, s, h: 3.05, u: -0.7, tetto: false }); C.cumulo(x, z, 6.4, 8, 0.4); C.blocco(x, z, 4.4, 6)
    C.steccato([[-5.4, -11], [-5.4, 0.6]], 3); C.steccato([[5.4, -11], [5.4, -5.6]], 3); C.banco([[-6.5, -10], [-6.5, 0]], 2.2, 0.75)
  } else {
    imbarco(C, 4); casotto(C, -6.6, 1, { stile: 'bianco', fascia: C.turchese }); casetta(C, 8.4, 1.5, 4.4, 7.5, 3, { verso: -1 }); C.add([[scatola(1.4, 0.2, 6), 5.3, -0.05, 1.5]], C.arancio, false)
    C.transenne([[-5.6, 4], [-5.6, 14]]); C.transenne([[0.6, 9], [0.6, 15]]); C.add([[scatola(0.05, 0.85, 4), -5.66, C.suolo(-5.66, 8) + 0.72, 8]], C.blu, false); C.scritta('Wasserfalleralm', 'Ratschings-Jaufen', 3.8, -5.72, C.suolo(-5.66, 8) + 0.75, 8, -PI / 2, { tinta: '#fff', sotto: '#9fd8ff' })
  }
}
/** La baracca di servizio di Blosegg a monte: assi scure, tetto verde a due falde con la neve, serbatoio bianco e legna accatastata. */
function baracca(C, x, z) {
  const s = C.suolo(x, z), w = 2.8, d = 3.6, h = 2.3, zoc = s + 0.15 - C.fondo(x, z, w, d), assi = [], p = 0.5
  C.add([[scatola(w + 0.1, zoc, d + 0.1), x, s + 0.15 - zoc / 2, z]], C.cemento); C.add([[scatola(w, h, d), x, s + 0.1 + h / 2, z]], C.legno2)
  for (let k = -5; k <= 5; k++) for (const l of [-1, 1]) assi.push([scatola(0.05, h, 0.03), x + k * w / 11, s + 0.1 + h / 2, z + l * (d / 2 + 0.01)]); C.minuto(assi, C.vecchio)
  const t = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, w / 2 * Math.tan(p)]].map(([a, b]) => new THREE.Vector2(a, b))); C.add([[new THREE.ExtrudeGeometry(t, { depth: d, bevelEnabled: false }), x, s + 0.1 + h, z - d / 2]], C.legno2)
  const f = (w / 2 + 0.35) / Math.cos(p), cy = s + h + 0.18 + (w / 4 - 0.18) * Math.tan(p); for (const l of [-1, 1]) { C.add([[scatola(f, 0.08, d + 0.8), x + l * (w / 4 + 0.17), cy, z, 0, 0, -l * p]], C.verde); C.add([[scatola(f * 0.86, 0.2, d + 0.6, 0.08), x + l * (w / 4 + 0.08), cy + 0.16, z, 0, 0, -l * p]], C.neve) }
  porta(C, x + 0.3, s + 0.15, z + d / 2 + 0.02, 0.85, 1.95, C.legno); C.cumulo(x, z, w + 2, d + 2, 0.35); C.blocco(x, z, w, d)
  const qx = x + 0.2, qz = z - 4.1, q = C.suolo(qx, qz); cisterna(C, qx, q, qz)
  const ceppi = [[], []], lx = x - w / 2 - 0.45; for (let r = 0; r < 6; r++) for (let k = 0; k < 14; k++) ceppi[(r * 3 + k * 5) % 2].push([cil(0.105, 0.105, 0.7, 6), lx, C.suolo(lx, z) + 0.12 + r * 0.19, z - 1.5 + k * 0.21 + (r % 2) * 0.1, 0, 0, PI / 2]); C.minuto(ceppi[0], C.larice, true); C.minuto(ceppi[1], C.legno, true); C.add([[scatola(0.9, 0.16, 3.2, 0.06), lx, C.suolo(lx, z) + 1.3, z]], C.neve)
}
/** Blosegg, la vecchia biposto ad ammorsamento fisso: ferro verde scuro, disco tondo sulla puleggia, casotto di legno. */
function blo(C, capo) {
  const y = C.corda(-3.4)
  puleggia(C, 0xb8281f)
  if (capo === 'valle') {
    C.add([[cil(0.42, 0.5, y + 1.0, 20), 0, (y + 0.6) / 2 - 0.4, -3.4], [cil(0.6, 0.6, 0.2, 20), 0, 0.42, -3.4]], C.verde); C.add([[cil(0.505, 0.51, 0.9, 20), 0, 1.6, -3.4]], C.bianco); C.plinto(0, -3.4, 2.2, 2.2, 0.35, 0.25)
    const disco = [[0.3, 0.32], [3.0, 0.3], [3.25, 0.36], [3.32, 0.52], [3.22, 0.72], [2.6, 0.95], [0, 1.15]].map(([a, b]) => new THREE.Vector2(a, b)); C.add([[new THREE.LatheGeometry(disco, 40), 0, y, -3.4]], C.verde); C.add([[cil(1.9, 2.75, 0.2, 32), 0, y + 1.06, -3.4]], C.neve)
    const costole = []; for (let k = 0; k < 12; k++) costole.push([scatola(2.8, 0.12, 0.05), Math.cos(k * PI / 6) * 1.7, y + 0.27, -3.4 - Math.sin(k * PI / 6) * 1.7, 0, k * PI / 6]); C.minuto(costole, C.scuro)
    motoreABasso(C); casotto(C, -6.1, -2, { stile: 'legno', w: 2.4, d: 2.8 }); C.steccato([[-4.8, -9.6], [-4.8, -4]]); C.steccato([[-4.8, 0], [-4.8, 4]]); C.steccato([[4.6, 1.5], [4.6, 8]]); C.add([[scatola(2.0, 0.2, 2.6), -DIST - 0.1, -0.04, -2.2]], C.nero, false); C.coda = [[-2.9, 2.4], [-2.0, 2.7], [-2.8, 4.6]]
    C.paletto(-4.2, -5.2); C.cartelli([[60, -4.2, 2.0, -5.12, 0], [62, -4.2, 1.4, -5.12, 0, 0.5]]); C.paletto(-4.9, 5.5, 3.4, C.verde); C.paletto(-0.9, 5.5, 3.4, C.verde); C.scritta('Blosegg', 'Seggiovia biposto', 4.2, -2.9, C.suolo(-2.9, 5.5) + 2.95, 5.56, 0, { fondo: '#f4f6f4', tinta: '#1d4a34', sotto: '#1d4a34' })
  } else {
    // davanti alla puleggia il portale quadrato di trave (la sua ombra si vede dall'alto), di fianco la baracca col tetto verde, il serbatoio e la legnaia
    for (const l of [-1, 1]) { C.plinto(l * 3.6, 0.6, 0.9, 0.9, 0.3, 0.15) } portaleDiFerro(C, 3.6, 0.6, y + 1.35); C.add([[ipe(6.96, 0.16, 0.2, 0.012), 0, y + 0.75, 0.6, 0, 0, PI / 2]], C.verde); C.minuto([-2.4, -1.2, 0, 1.2, 2.4].map((u) => [scatola(0.1, 0.5, 0.1), u, y + 1.05, 0.6]), C.verde)
    baracca(C, -7.6, 1.5)
    C.add([[cil(0.3, 0.34, y + 1.2, 16), 0, (y + 0.4) / 2 - 0.4, -3.4]], C.verde); C.plinto(0, -3.4, 1.9, 1.9)
    C.add([[ipe(6.4, 0.18, 0.26), 0.7, y + 0.45, -3.8, PI / 2, 0, 0], [ipe(6.4, 0.18, 0.26), -0.7, y + 0.45, -3.8, PI / 2, 0, 0], [ipe(1.38, 0.2, 0.22), 0, y + 0.45, -0.8, 0, 0, PI / 2], [ipe(1.38, 0.2, 0.22), 0, y + 0.45, -6.8, 0, 0, PI / 2]], C.verde); C.add([[cil(0.16, 0.18, y + 1.6, 12), 0, y / 2 - 0.2, -6.8]], C.verde); C.plinto(0, -6.8, 1.0, 1.0, 0.25, 0.15) // slitta del contrappeso
    casotto(C, 6.2, -3, { stile: 'bianco', fascia: C.verde, w: 2.4, d: 2.8 }); C.reti([[-4.8, -9], [-4.8, 0], [-3, 6]], '#e8581c', 1.3); C.reti([[4.8, 0.5], [6.5, 5]], '#e8581c', 1.3); sbarco(C)
  }
  // il portale verde con le ruote che tengono giù la fune
  const z = -10.2, h = C.corda(z), t = []; rulli(C, z - 0.66, 4, 0.44)
  for (const l of [-1, 1]) { C.plinto(l * 4.1, z, 0.9, 0.9, 0.3, 0.15) } portaleDiFerro(C, 4.1, z, h + 0.95); t.push([cil(0.05, 0.05, 1.5, 6), 0, h + 1.8, z]); C.add(t, C.verde)
  const ruote = [0, 1, 2, 3].map((k) => { const q = z - 0.66 + k * 0.44; return [q, C.fune(q) + 0.197] }); for (const l of [-1, 1]) bilancieri(C, l * DIST, ruote, h + 0.8, z)
}
/** La parte bassa della cabinovia: colonne tonde d'acciaio a coppie, puleggia, rotaia, uscita e marciapiede d'imbarco. */
function cab(C) {
  puleggia(C, 0xc8ced4); rotaia(C, 6.4); uscita(C, { da: -11.4, a: -15.6 })
  const col = [], tr = []
  for (const z of [-8.6, -0.2, 6.4]) { col.push([cil(0.3, 0.32, 5.8, 22), 0, 1.5, z], [cil(0.42, 0.42, 0.08, 22), 0, 3.3, z], [cil(0.46, 0.46, 0.07, 22), 0, 0.4, z]); tr.push([scatola(3.4, 0.26, 0.4), 0, 3.42, z]); C.plinto(0, z, 1.4, 1.4, 0.36, 0.1) }
  for (const z of [-5.5, 3, 10.4]) for (const l of [-1, 1]) { col.push([cil(0.17, 0.17, 4.6, 16), l * 4.55, 1.1, z], [cil(0.27, 0.27, 0.06, 16), l * 4.55, 0.36, z]); C.plinto(l * 4.55, z, 0.8, 0.8, 0.3, 0.12) }
  C.add([...col, ...tr], C.grigio)
  C.add([[scatola(2.0, 0.6, 13), 0, -0.1, 0.4], [cil(1.0, 1.0, 0.6, 24), 0, -0.1, 6.9], [scatola(0.9, 0.5, 9), -4.55, -0.1, 1.2], [scatola(0.9, 0.5, 9), 4.55, -0.1, 1.2]], C.cemento2, false)
  C.minuto([[scatola(0.1, 0.02, 13), -0.94, 0.21, 0.4], [scatola(0.1, 0.02, 13), 0.94, 0.21, 0.4], [scatola(0.09, 0.02, 9), -4.16, 0.16, 1.2], [scatola(0.09, 0.02, 9), 4.16, 0.16, 1.2]], C.giallo)
}
/** Il passaggio coperto verso il marciapiede. Nell'ultima corsia passano i figuranti con gli sci in spalla. */
function varchiCabinovia(C) {
  const x = -6.72, z = 10.4, metallo = C.dentro(C.chiaro), gomma = C.dentro(C.nero)
  // La pensilina poggia sulla colonna esistente a destra e sul tubo protetto a sinistra.
  C.add([[scatola(4.68, 0.22, 5.8), -6.99, 3.48, z], [cil(0.115, 0.115, 3.65, 12), -8.89, 1.55, z]], C.grigio)
  C.add([[scatola(4.56, 0.2, 5.68), -6.99, 3.66, z]], C.neve, false)
  C.add([[cil(0.18, 0.18, 1.75, 12), -8.89, 1.02, z]], C.giallo)
  for (let k = 0; k < 18; k++) C.minuto([[scatola(4.56, 0.055, 0.31), -6.99, 3.345, z + (k - 8.5) * 0.316]], k % 3 ? C.asse : C.asse3)
  for (const q of [-1, 1]) {
    C.minuto([[scatola(0.8, 0.035, 0.13), x, 3.3, z + q * 1.8]], C.luce); C.lume(x, 3.1, z + q * 1.8, 2.2, '#ffecd4', { giu: 1, forza: 1.2 })
    C.minuto([[cil(0.187, 0.187, 0.043, 12), -8.89, 1.02 + q * 0.79, z]], gomma)
  }
  varchiOvovia(C, x, z)
  // Il tappeto continua oltre il casotto. A distanza resta solo lo spessore scuro.
  const zone = [[-9.08, -4.75, 7.42, 13.16], [-6.04, -4.75, -1.08, 7.42], ...TAPPETI], piani = []
  for (const [a, b, d, e] of zone) {
    C.add([[scatola(b - a, 0.42, e - d), (a + b) / 2, -0.074, (d + e) / 2]], T('opacoD', 0x33373e), false)
    const g = new THREE.PlaneGeometry(b - a, e - d).rotateX(-PI / 2).translate((a + b) / 2, 0.14, (d + e) / 2)
    const { position, uv } = g.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 0.48, position.getZ(i) / 0.48)
    piani.push(g)
  }
  const tela = document.createElement('canvas'); tela.width = tela.height = 128
  const t = tela.getContext('2d'); t.fillStyle = '#282c32'; t.fillRect(0, 0, 128, 128)
  t.fillStyle = '#454951'; t.fillRect(1, 1, 126, 126)
  for (let i = 8; i < 128; i += 16) for (let j = 8; j < 128; j += 16) {
    t.fillStyle = '#6e737a'; t.beginPath(); t.arc(i, j + 1, 5.5, 0, 2 * PI); t.fill()
    t.fillStyle = '#15181b'; t.beginPath(); t.arc(i, j, 5.4, 0, 2 * PI); t.fill()
  }
  const trama = new THREE.CanvasTexture(tela); trama.colorSpace = THREE.SRGBColorSpace; trama.wrapS = trama.wrapT = THREE.RepeatWrapping; trama.anisotropy = 4
  const tappeto = new THREE.Mesh(mergeGeometries(piani), new THREE.MeshStandardMaterial({ map: trama, roughness: 0.72 }))
  tappeto.receiveShadow = true
  const y = 2.91
  C.add([[scatola(4.06, 0.78, 0.16), x, y, z]], metallo)
  C.minuto([[scatola(4, 0.73, 0.025), x, y, z + 0.09]], gomma)
  C.minuto([[anello(0.303, 0.014, 5, 36), x - 1.628, y, z + 0.116]], metallo)
  for (const l of [-1, 1]) C.minuto([[scatola(0.08, 0.13, 0.09), x + l * 1.58, 3.33, z]], metallo)
  const insegna = tabelloneCabinovia(); insegna.position.set(x, y, z + 0.109)
  const vicino = new THREE.Group(), L = new THREE.LOD()
  vicino.add(insegna, tappeto); L.addLevel(vicino, 0); L.addLevel(new THREE.Group(), MISURE.minuterie); C.G.add(L)
}

/** Un unico pannello per le indicazioni e l'orologio. Il quadrante si ridisegna al cambio di minuto, solo se in vista. */
function tabelloneCabinovia() {
  const tela = document.createElement('canvas'); tela.width = 990; tela.height = 175
  const c = tela.getContext('2d'), mappa = new THREE.CanvasTexture(tela)
  mappa.colorSpace = THREE.SRGBColorSpace; mappa.anisotropy = 4
  c.fillStyle = '#ebf2ed'; c.fillRect(0, 0, 990, 175)
  c.fillStyle = '#a4d5e8'; c.fillRect(177, 0, 459, 175)
  c.fillStyle = '#123862'; c.fillRect(639, 0, 351, 175)
  c.font = 'bold 52px sans-serif'; c.fillText('Cabinovia', 208, 77)
  c.font = 'bold 32px sans-serif'; c.fillText('Kabinenbahn', 211, 125)
  c.fillStyle = '#f6f9fa'; c.font = 'bold 40px sans-serif'; c.fillText('Salita', 679, 79)
  c.font = '28px sans-serif'; c.fillText('Bergfahrt', 681, 120)
  c.strokeStyle = '#f6f9fa'; c.lineWidth = 12; c.beginPath(); c.moveTo(871, 82); c.lineTo(908, 45); c.lineTo(945, 82); c.moveTo(908, 45); c.lineTo(908, 132); c.stroke()
  const o = new THREE.Mesh(new THREE.PlaneGeometry(3.96, 0.7), new THREE.MeshStandardMaterial({ map: mappa, roughness: 0.39, emissive: 0x52565c, emissiveMap: mappa }))
  let ultimo = -1
  o.onBeforeRender = () => {
    const minuto = Math.floor(Date.now() / 60000)
    if (ultimo === minuto) return
    ultimo = minuto
    const ora = new Date(minuto * 60000), m = ora.getMinutes()
    c.save(); c.translate(88, 87)
    c.fillStyle = '#fdfbf4'; c.strokeStyle = '#303d46'; c.lineWidth = 6
    c.beginPath(); c.arc(0, 0, 74, 0, 2 * PI); c.fill(); c.stroke()
    c.fillStyle = '#142333'
    for (let i = 0; i < 60; i++) { if (i % 5) c.fillRect(-1, -68, 2, 5); else c.fillRect(-3, -68, 6, 14); c.rotate(PI / 30) }
    for (const [a, l, w] of [[(ora.getHours() + m / 60) * PI / 6, 43, 9], [m * PI / 30, 58, 6]]) { c.save(); c.rotate(a); c.fillRect(-w / 2, -l, w, l + 9); c.restore() }
    c.fillStyle = '#ba301e'; c.beginPath(); c.arc(0, 0, 6, 0, 2 * PI); c.fill()
    c.restore(); mappa.needsUpdate = true
  }
  return o
}

// Il rivestimento lascia a vista l'anima portante e non entra nel vano.
function vetroPorta(C,x,z) {
  const coste = [], guarnizioni = []
  for (const s of [-1,1]) {
    coste.push([scatola(.037,3.42,.091), x+s*.149,1.97,z+.014])
    guarnizioni.push([scatola(.012,3.39,.026),x+s*.124,1.97,z+.032])
  }
  for(const y of [.35,1.24,2.18,3.18,3.71]) coste.push([scatola(.30,.041,.083),x,y,z+.014])
  for(const y of [.43,3.1]) for(const s of [-1,1]) guarnizioni.push([scatola(.021,.021,.022),x+s*.149,y,z+.063])
  C.add([[scatola(.276,3.34,.036),x,2.01,z+.011]],C.cupola,false)
  C.minuto(coste,C.chiaro)
  C.minuto(guarnizioni,C.nero)
}

/** L'ingresso a monte della cabinovia: vetro e acciaio, tre porte con le serrande, insegna scura, tetto piano innevato a L. */
function padiglione(C) {
  const z0 = 12.8, z1 = 18, W = 11, x0 = 1.2, vetri = [], tel = [], s = Math.min(0, C.suolo(x0, z1), C.suolo(x0 + W / 2, z1), C.suolo(x0 - W / 2, z1)), zc = (z0 + z1) / 2
  C.add([[scatola(W, 0.7 - s, z1 - z0), x0, (s - 0.66) / 2, zc]], C.cemento)
  for (const l of [-1, 1]) {
    const x = x0 + l * (W / 2 - 0.1)
    C.add([[scatola(0.24, 0.29, z1 - z0), x, 0.12, zc]], C.cemento)
    vetri.push([scatola(0.08, 3.54, z1 - z0 - 0.2), x, 1.97, zc])
    for (let k = 0; k <= 3; k++) tel.push([scatola(0.14, 3.6, 0.12), x, 1.95, z0 + 0.1 + k * (z1 - z0 - 0.2) / 3])
    for (const y of [0.3, 1.4, 2.5, 3.71]) tel.push([scatola(0.13, 0.09, z1 - z0), x, y, zc])
  }
  // Panorama 75. Sopra le tre aperture la luce passa fra la serranda e la scossalina.
  // Il tappeto emerge di due centimetri sulla platea e si raccorda ai masselli esterni.
  const guide = [], stecche = [], gomma = [], masselli = [[], [], []]
  C.add([[scatola(W - 0.4, 0.034, z1 - z0 - 0.06), x0, 0.021, zc]], C.dentro(C.asfalto), false)
  for (let k = 0; k < 3; k++) {
    const x = x0 + (k - 1) * 3.5
    C.add([[scatola(3.16, 0.5, 0.4), x, 2.95, z1 - 0.24]], C.chiaro)
    for (let y = 2.76; y < 3.16; y += 0.09) stecche.push([scatola(3.1, 0.012, 0.03), x, y, z1 - 0.03])
    for (const l of [-1, 1]) {
      guide.push([scatola(0.074, 3.12, 0.14), x + l * 1.57, 1.64, z1 - 0.09])
      gomma.push([scatola(0.012, 2.68, 0.076), x + l * 1.53, 1.38, z1 - 0.08])
    }
    gomma.push([scatola(3.1, 0.046, 0.06), x, 2.69, z1 - 0.083])
    guide.push([scatola(3.08, 0.018, 0.12), x, 0.036, z1 - 0.024], [scatola(1.26, 0.2, 0.18), x, 3.65, zc])
    C.minuto([[scatola(1.2, 0.05, 0.16), x, 3.53, zc]], C.luce); C.lume(x, 3.3, zc, 2.2, '#ffecd4', { giu: 1, forza: 1.2 })
    // Solo la faccia superiore. Il pavé segue la neve anche se la piazzola scende.
    for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) {
      const u = x + (i - 4.5) * 0.31, z = z1 + 0.167 + j * 0.26, g = new THREE.PlaneGeometry(0.303, 0.253).rotateX(-PI / 2)
      const p = g.attributes.position
      for (let v = 0; v < 4; v++) p.setY(v, 0.036 + (C.suolo(u + p.getX(v), z + p.getZ(v)) - 0.024) * (z + p.getZ(v) - z1) / 1.34)
      g.computeVertexNormals(); masselli[Math.floor(caso(k * 50 + j * 10 + i) * 3)].push([g, u, 0, z])
    }
  }
  C.minuto(stecche, C.pannello2); C.minuto(guide, C.dentro(C.chiaro)); C.minuto(gomma, C.dentro(C.nero))
  ;[0x696662, 0x7d7770, 0x74716a].forEach((col, i) => C.minuto(masselli[i], T('cemento', col)))
  C.transenne([[x0 - 1.75, z0 + 0.4], [x0 - 1.75, z1 - 1.2]]); C.transenne([[x0 + 1.75, z0 + 0.4], [x0 + 1.75, z1 - 1.2]])
  { // la rastrelliera a cavalletto con gli sci, e il cartello di legno sulla neve battuta
    const rx = x0 - 4.6, rz = z1 + 2.6, y = C.suolo(rx, rz), L = []; for (const q of [-1.3, 1.3]) for (const l of [-1, 1]) L.push([asta([rx + q, y - 0.1, rz + l * 0.55], [rx + q, y + 1.35, rz], 0.045, 6)]); L.push([asta([rx - 1.5, y + 1.32, rz], [rx + 1.5, y + 1.32, rz], 0.05, 6)], [asta([rx - 1.4, y + 0.5, rz + 0.38], [rx + 1.4, y + 0.5, rz + 0.38], 0.03, 5)], [asta([rx - 1.4, y + 0.5, rz - 0.38], [rx + 1.4, y + 0.5, rz - 0.38], 0.03, 5)]); C.minuto(L, C.legno, true)
    C.G.add(posati(Array.from({ length: 9 }, (_, k) => { const q = lasciati(k * 5 + 1), l = k % 2 ? 1 : -1; return { ...q, m: piantato(q.id, rx - 1.15 + k * 0.29, y - 0.02, rz + l * 0.52, { indietro: l * 0.33 }) } })))
    const cx = x0 + 5.4, cz = z1 + 2.2, cy = C.suolo(cx, cz); C.minuto([[scatola(0.09, 2.0, 0.09), cx - 0.5, cy + 0.8, cz], [scatola(0.09, 2.0, 0.09), cx + 0.5, cy + 0.8, cz], [scatola(1.3, 0.85, 0.05), cx, cy + 1.35, cz + 0.06]], C.larice2, true); C.cartelli([[59, cx - 0.3, 1.35, cz + 0.1, 0, 0.5], [62, cx + 0.3, 1.35, cz + 0.1, 0, 0.5]]); C.piede(rx, rz, 3, 1); C.piede(cx, cz, 1.2, 0.2)
  }
  for (let k = 0; k <= 3; k++) { const x = x0 + (k - 1.5) * 3.5; tel.push([scatola(0.3, 3.6, 0.3), x, 1.9, z1 - 0.2]); C.plinto(x, z1 + 0.05, 0.6, 0.6, 0.45, 0.1) }
  // La corsia di sbarco del giocatore (x = 8,6) rimane aperta fino alla neve.
  // La copertura la segue fino allo spigolo vetrato, senza scatole sovrapposte al gomito.
  const fianco = 9.72, sinistra = x0 - W / 2, mezzo = (fianco + sinistra) / 2, largo = fianco - sinistra
  vetri.push([scatola(largo, 0.53, 0.05), mezzo, 3.48, z1 - 0.12])
  tel.push([scatola(largo, 0.08, 0.18), mezzo, 3.2, z1 - 0.12], [scatola(0.18, 4.2, 0.18), fianco, 1.65, z1 - 0.2])
  for (let k = 0; k < 4; k++) tel.push([scatola(0.06, 0.5, 0.12), x0 + (k - 1) * 3.5, 3.48, z1 - 0.12])
  C.add(vetri, C.cupola, false); C.add(tel, C.chiaro)
  C.add([[scatola(largo + 0.56, 0.27, 5.94), mezzo, 3.885, 15.37], [scatola(4.6, 0.27, 11.2), 7.7, 3.885, 6.8]], C.avorio)
  C.add([[scatola(largo + 0.3, 0.38, 5.84, 0.15), mezzo, 4.17, 15.32], [scatola(4.34, 0.38, 11.1, 0.15), 7.7, 4.17, 6.85]], C.neve)
  C.minuto([[scatola(largo + 0.58, 0.05, 0.06), mezzo, 3.766, z1 + 0.328], [scatola(0.06, 0.05, 17.14), 9.989, 3.766, 9.77]], C.grigio)
  C.minuto([[scatola(0.22, 0.11, 5.6), fianco, 3.7, 15.1], [scatola(0.23, 0.09, 0.23), fianco, 0.05, z1 - 0.2]], C.grigio)
  // Panorama 76. I due campi al centro hanno il retro opalino. Sopra, la luce
  // attraversa il sopraluce e il controvento incrociato all'estremità verso valle.
  const m = [], passo = 11 / 7
  C.add([[scatola(0.05, 3.48, 11), 9.7, 1.94, 6.9]], C.cupola, false)
  C.add([[scatola(0.045, 3.42, 2 * passo), 9.645, 1.94, 1.4 + 4 * passo]], T('lucido', 0x94b0ad), false)
  for (let j = 0; j <= 7; j++) m.push([scatola(0.2, 3.7, 0.14), fianco, 1.9, 1.4 + j * passo])
  for (const y of [0.24, 1.1, 1.96, 2.82, 3.68]) m.push([scatola(0.19, 0.078, 11), fianco, y, 6.9])
  for (const l of [-1, 1]) {
    const u = 9.641 + l * 0.018, z = 1.4 + 1.5 * passo
    C.minuto([[asta([u, 2.82, z - l * passo / 2], [u, 3.68, z + l * passo / 2], 0.018, 6)]], C.chiaro)
  }
  C.add(m, C.chiaro, false); C.add([[scatola(0.5, 1.32, 11.2), 9.7, -0.44, 6.9]], C.cemento); C.cumulo(10.6, 6.9, 2.2, 12, 0.4); C.blocco(9.7, 6.9, 0.4, 11)
  // Panorama 75. Il nome è su due righe direttamente sul vetro. I profili
  // racchiudono la vetrata fra le guide della serranda.
  for (const l of [-1,1]) {
    const x = x0 + l * 1.75
    vetroPorta(C,x,z1)
  }
  C.minuto([[scatola(3.21,.034,.054),x0,3.713,z1+.019],[scatola(3.21,.034,.054),x0,3.181,z1+.019]], C.grigio)
  C.scritta('Ratschings-Jaufen', 'Racines-Giovo', 2.96, x0, 3.448, z1 + 0.06, 0, { vetrata:true })
  C.piede(x0, zc, W, z1 - z0)
}

/** `sito` dice alla stazione com'è fatto il posto: `suolo(x, z)` (neve, rispetto alla base) e `corda(z)` (quota della fune). */
export function stazione(imp, capo, sito = {}) {
  const C = cantiere(sito), fissa = imp.posti <= 2; C.motrice = capo === 'valle'; C.quote = imp.quote ? ` · ${imp.quote[0]} – ${imp.quote[1]} m` : ''; C.cima = imp.quote ? `${imp.quote[1]} m` : ''
  C.zona = capo === 'monte' ? [9, -9, 17, 0.4] : [8.5, -9, 18, 0.46]
  ;(STAZIONI[imp.nome] ?? STAZIONI.Enzian)[capo](C)
  if (C.vera) C.vera.portale()
  else if (capo === 'valle' && imp.tipo !== 'cabinovia' && !fissa && imp.nome !== 'Malga Calice') { const P = portale(imp.nome, `Seggiovia ${imp.posti} posti${C.quote}`), y = Math.min(C.suolo(-6.6, 16.4), C.suolo(1.7, 16.4)); P.position.set(-DIST, y, 16.4); C.G.add(P); C.piede(-6.7, 16.4, 0.2, 0.2); C.piede(1.7, 16.4, 0.2, 0.2)
    for (const u of [-2.2, 2.2]) { const a = -DIST + u; C.minuto([[gomiti([[a, y + 3.86, 16.4], [a, y + 4.22, 16.5], [a, y + 4.3, 17.0], [a, y + 4.16, 17.2]], 0.018, 0.12, 6)], [scatola(0.62, 0.05, 0.15, 0.01), a, y + 4.13, 17.22, -0.35]], C.scuro); C.minuto([[scatola(0.54, 0.012, 0.09), a, y + 4.1, 17.205, -0.35]], C.luce); C.lume(a, y + 4.05, 17.2, 2.1, '#fff0d6', { giu: 1, forza: 1.7 }) } } // i faretti che di sera fanno leggere il nome
  // Le ante mobili seguono la stessa distanza di disegno dei lettori.
  if (C.battenti) C.ante = cancelliNastro(C.battenti, imp)
  C.chiudi()
  vita(C, imp, capo); return C.G
}

/** Chi c'è in stazione: la coda ai cancelletti, l'addetto, e in cima chi si sistema prima di partire. */
function vita(C, imp, capo) {
  const n = imp.nome.length, gente = [], y = (x, z) => C.suolo(x, z) + 0.05
  if (imp.tipo === 'cabinovia') (C.coda ?? []).forEach(([x, z], i) => { if ((i + n) % 5) gente.push({ posa: 'spalla', giacca: i * 3 + n, x, y: y(x, z), z, giro: PI + ((i * 7 + n) % 5 - 2) * 0.07, scala: 0.96 + ((i + n) % 3) * 0.03 }) })
  if (capo === 'monte' && imp.tipo !== 'cabinovia') [[8.4, 9, 0.5], [9.7, 10.2, -0.6]].forEach(([x, z, giro], i) => gente.push({ posa: 'riposo', giacca: n + i * 5, x, y: y(x, z), z, giro, scala: 0.98 }))
  if (!gente.length) return // la fila, chi scende e l'addetto si muovono: figuranti.js
  folla().then((F) => { const q = new THREE.Mesh(gruppoDiGente(F, gente), materialeGente); q.castShadow = q.receiveShadow = true; C.G.add(q); aspetta({ nome: 'stazione', seme: n + (capo === 'monte' ? 40 : 0), G: C.G, suolo: y, gente, ripiego: q }) }).catch((e) => console.warn('[folla]', e)) // da vicino i corpi veri: gente-scena.js
}

/* Gli edifici accanto alle stazioni, con lato e misure presi dalle foto dal satellite e da Street View.
 * Le coordinate sono quelle della stazione: z negativa verso la linea. */
export const ANNESSI = {
  Enzian: { valle: { tipo: 'deposito', fermo: true, vetrataAlta: true, x: 16.1, z: -0.6, w: 14.8, d: 34, h: 5.2 } },
  'Malga Calice': { monte: { tipo: 'calice', fermo: true, x: -17.7, z: -5.6, w: 25.5, d: 10, h: 3.7 } },
  'Racines-Giovo': { monte: { tipo: 'vetrata', x: -27, z: -12, w: 16, d: 19, h: 5.9 }, valle: { tipo: 'partenza', x: 0, z: 27, w: 84, d: 18, h: 9 } },
  Rinneralm: { valle: { tipo: 'deposito', fermo: true, nome: 'Rinneralm', x: 15.6, z: -5, w: 13.6, d: 39.6, h: 4.6 } },
  Saxner: { valle: { tipo: 'terrapieno', fermo: true, x: -16.1, z: -7.1, w: 8, d: 32, h: 3.6, giro: -9 * PI / 180 } },
}
/** I capannoni: pannelli grigi orizzontali, finestre a nastro, tetto piano con la neve. «vetrata» è il salone a monte della cabinovia. */
export function annesso(D, sito) {
  const C = cantiere(sito); if (D.tipo === 'partenza') return partenza(C, D); if (D.tipo === 'vetrata') return salone(C, D); if (D.tipo === 'calice') return depositoCalice(C, D, porta); if (D.tipo === 'terrapieno') return terrapieno(C, D, porta)
  const { w, d, h, x, z } = D
  let basso = 0; for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) basso = Math.min(basso, C.suolo(x + u * w, z + v * d)) // lo zoccolo scende fino al terreno più basso
  C.add([[scatola(w + 0.16, 1.4 - basso, d + 0.16), x, (basso - 0.7) / 2, z]], C.cemento)
  const y0 = h * (D.vetrataAlta ? 0.47 : 0.6), y1 = h * (D.vetrataAlta ? 0.96 : 0.84)
  rivestiRimessa(C, D, y0, y1, scatola); officina(C, D, y0); for (const l of [-1, 1]) C.lume(x, h - 1.3, z + l * d * 0.26, 3.9, '#eef0ee', { forza: 1.9 }) // di sera l'officina è accesa e si vede dai vetri
  C.add([[scatola(w + 0.5, 0.42, d + 0.5, 0.05), x, h + 0.2, z]], C.pannello2); coltre(C, x, h + 0.41, z, w + 0.5, d + 0.5, 0.42, { seme: x + d })
  const sfiati = [], n = Math.max(2, Math.round(d / 9)); for (let i = 0; i < n; i++) { const q = z - d / 2 + (i + 0.5) * d / n, u = x + w * 0.3 * (i % 2 ? 1 : -1); sfiati.push([cil(0.28, 0.28, 0.9, 14), u, h + 1.0, q], [cil(0.42, 0.42, 0.1, 14), u, h + 1.5, q]) } C.add(sfiati, C.grigio)
  if (D.nome) for (const l of [-1, 1]) {
    const p = z - d / 6.8 * l
    C.add([[scatola(0.11, 0.98, 4.42), x + l * (w / 2 + 0.066), y0 - 0.75, p]], C.avorio, false)
    C.scritta(D.nome, '', 4.25, x + l * (w / 2 + 0.125), y0 - 0.75, p, l * PI / 2, { tinta: '#1b2430' })
  }
  C.banco([[x - w / 2 - 0.5, z - d / 2], [x - w / 2 - 0.5, z + d / 2]], 1.7, 0.6); C.banco([[x - w / 2, z - d / 2 - 0.5], [x + w / 2, z - d / 2 - 0.5]], 1.7, 0.6); C.piede(x, z, w, d)
  return C.chiudi()
}

/** Il salone a monte della cabinovia, dove dormono le cabine: telaio d'acciaio chiaro su uno zoccolo, vetro su tutti i lati a cinque
 *  file di lastre, tetto piano col parapetto bianco. Si vede attraverso: binari blu, cabine in fila, travi e lampade. */
let FERME = null // la cabina ferma in deposito: forme e materiali una volta sola
function salone(C, D) {
  const { w, d, h, x, z } = D, X = w / 2, Z = d / 2, lato = D.lato ?? -1
  const yP = pavimento(C, { x, z, w: w + 0.08, d: d + 0.08 }, 0.62)
  const y0 = Math.max(0.74, yP + 0.4), y1 = h - 0.42
  // Platea sotto il piano di calpestio. Il bordo scende sotto la neve anche
  // dove il piazzale spianato si raccorda al pendio, sullo spigolo a valle.
  let fondo = -0.5
  for (const l of [-1, 1]) for (let k = -10; k <= 10; k++) {
    fondo = Math.min(fondo, C.suolo(x + l * X, z + Z * k / 10) - 0.35, C.suolo(x + X * k / 10, z + l * Z) - 0.35)
  }
  C.add([[scatola(w + 0.12, yP - 0.04 - fondo, d + 0.12), x, (fondo + yP - 0.04) / 2, z]], C.cemento2)
  const telaio = [], alluminio = [], guarnizioni = [], fini = [], vetri = [], scuri = [], bianchi = [], blu = [], zoccolo = []
  // Stesso sistema di facciata su quattro lati. Il vetro arretra dietro ai
  // pressori di alluminio. La seconda fila più alta libera la visuale sulle vetture.
  const nz = 4, montanti = [-X, -6, -3, 0, 3, 6, X]
  function facciata(fianco, l) {
    const r = fianco ? X : Z, L = fianco ? d : w
    const campi = fianco ? Array.from({ length: nz + 1 }, (_, i) => -Z + i * d / nz) : montanti
    const p = (u, y, a) => fianco ? [x + l * (r + a), y, z + u] : [x + u, y, z + l * (r + a)]
    const barra = (lista, u, y, a, b, m, s) => lista.push([fianco ? scatola(s, m, b) : scatola(b, m, s), ...p(u, y, a)])
    const fila = (lista, y, a, m, s) => barra(lista, 0, y, a, L, m, s)
    const portone = !fianco && l === 1
    // Il davanzale si ferma ai due stipiti della serranda. In mezzo, la
    // piastra battipiede si abbassa fino alla soglia a filo del pavimento.
    for (const [a,b] of portone ? [[-X,3.16],[5.84,X]] : [[-L/2,L/2]]) {
      const m = (a+b)/2
      barra(zoccolo, m, (fondo + y0) / 2, 0, b-a, y0 - fondo, 0.26)
      barra(scuri, m, y0 - 0.06, 0.135, b-a, 0.07, 0.032)
      barra(alluminio, m, y0, 0.045, b-a, 0.07, 0.32)
    }
    fila(vetri, (y1 + y0) / 2, -0.045, y1 - y0, 0.024)
    for (const t of [0, 0.153, 0.51, 0.695, 0.85, 1]) {
      const y = y0 + t * (y1 - y0)
      fila(telaio, y, -0.03, t === 0 || t === 1 ? 0.118 : 0.052, 0.13)
      fila(guarnizioni, y, 0.041, 0.078, 0.016)
      fila(fini, y, 0.058, 0.046, 0.022)
    }
    for (let k = 0; k < campi.length; k++) {
      const a = campi[k]
      if (fianco || k && k < campi.length - 1) {
        barra(telaio, a, h / 2, -0.03, 0.19, h, 0.27)
        barra(alluminio, a, (y1 + y0) / 2, 0.123, 0.123, y1 - y0, 0.047)
        barra(scuri, a, y0 + 0.097, 0.12, 0.24, 0.18, 0.084)
        barra(guarnizioni, a, y0 / 2, 0.128, 0.022, y0 - 0.09, 0.014)
      }
      if (!k) continue
      const b = campi[k - 1], m = (a + b) / 2, n = fianco ? 3 : 2
      // Portone sezionale vetrato sul binario esterno, guide a vista.
      if (portone && a === 6) {
        for (const v of [b + 0.16, a - 0.16]) {
          barra(scuri, v, (yP + y1) / 2, 0.10, 0.086, y1 - yP, 0.11)
          barra(alluminio, v, (yP + y1) / 2, 0.17, 0.053, y1 - yP, 0.044)
        }
        barra(zoccolo, m, (yP + fondo) / 2, 0.15, a - b - 0.32, yP - fondo, 0.36)
        barra(scuri, m, yP + 0.025, 0.067, a - b - 0.35, 0.05, 0.12)
        barra(alluminio, m, (yP + y0) / 2 + 0.01, 0.09, a - b - 0.38, y0 - yP - 0.062, 0.07)
        barra(fini, m, yP + 0.17, 0.13, a - b - 0.39, 0.043, 0.021)
        barra(blu, m, y1 - 0.14, 0.14, a - b, 0.27, 0.28)
        barra(alluminio, m, y0 + 0.17, 0.09, a - b - 0.38, 0.31, 0.07)
        continue
      }
      for (let i = 1; i < n; i++) {
        const u = b + (a - b) * i / n
        barra(guarnizioni, u, (y1 + y0) / 2, -0.002, 0.066, y1 - y0, 0.09)
        barra(fini, u, (y1 + y0) / 2, 0.06, 0.043, y1 - y0, 0.04)
      }
      if (fianco && (k === 1 || k === nz)) {
        const i = k === 1 ? a : b, j = k === 1 ? b : a
        alluminio.push([asta(p(i, y0 + 0.14, -0.18), p(j, y1 - 0.13, -0.18), 0.036, 8)])
        for (const [u, y] of [[i, y0 + 0.14], [j, y1 - 0.13]]) barra(scuri, u, y, -0.166, 0.22, 0.25, 0.064)
      }
    }
    // La veletta aggetta sopra le vetrate. Il canale in ombra e il bordo
    // verniciato restano visibili dal basso, anche senza la minuteria.
    fila(scuri, y1 + 0.064, 0.016, 0.15, 0.24)
    fila(blu, h - 0.32, 0.209, 0.088, 0.24)
    fila(bianchi, h + 0.15, 0.12, 0.86, 0.28)
    fila(alluminio, h + 0.567, 0.135, 0.059, 0.371)
    for (let k = 1; k < campi.length - 1; k++) barra(fini, campi[k], h + 0.12, 0.26, 0.025, 0.807, 0.023)
  }
  for (const l of [-1, 1]) {
    facciata(true, l); facciata(false, l)
    for (const s of [-1, 1]) {
      bianchi.push([scatola(0.265, 0.86, 0.265), x + l * (X + 0.125), h + 0.15, z + s * (Z + 0.125)])
      alluminio.push([scatola(0.21, y1 - y0, 0.21), x + l * (X + 0.02), (y0 + y1) / 2, z + s * (Z + 0.02)])
    }
  }
  C.add(zoccolo, C.cemento); C.add(telaio, C.grigio); C.add(alluminio, C.chiaro)
  C.add(scuri, C.antracite); C.add(bianchi, C.bianco); C.add(blu, C.blu)
  C.minuto(guarnizioni, C.scuro); C.minuto(fini, C.chiaro); C.add(vetri, T('salone', 0x7394a9), false)
  C.minuto([-1, 1].flatMap((l) => [[scatola(0.1, 0.006, d - 3), x + l * (X - 1.2), yP + 0.004, z], [scatola(w - 2.4, 0.006, 0.1), x, yP + 0.004, z + l * (Z - 1.5)]]), C.dentro(C.giallo))
  // Travi portanti fra i pilastri, corpi illuminanti e parapetto innevato.
  const travi = [], lampade = []
  for (let k = 0; k <= nz; k++) {
    const v = z - Z + k * d / nz
    travi.push([scatola(w, 0.31, 0.18), x, h - 0.45, v])
    if (k === nz) continue
    for (const u of [-3, 0, 3]) lampade.push([scatola(0.16, 0.08, 2.6), x + u, h - 0.334, v + d / nz / 2])
    C.lume(x, h - 1.6, v + d / nz / 2, 6.6, '#fbf3e6', { forza: 3.4 })
  }
  C.add(travi, C.chiaro, false); C.add(lampade, C.luce, false)
  C.add([[scatola(w + 0.45, 0.3, d + 0.45), x, h - 0.15, z]], C.pannello2)
  C.add([[scatola(w - 0.1, 0.3, d - 0.1, 0.1), x, h + 0.14, z]], C.neve)
  C.add([[cil(0.35, 0.35, 0.8, 12), x - 6, h + 0.6, z - 7], [cil(0.35, 0.35, 0.8, 12), x + 5, h + 0.6, z + 8], [scatola(2.2, 0.9, 1.6), x + 3, h + 0.65, z - 6]], C.grigio)
  depositoCabine(C, D, yP)
  // Panorama 75. Panche di larice con schienale, lungo il vetro rivolto alla stazione.
  for (let k = 0; k < 4; k++) panchina(C, x - lato * (X + 0.75), z - 6 + k * 3.4, -lato * PI / 2, 2.4)
  C.scritta('Racines-Giovo', 'Ratschings-Jaufen', 4.65, x, h + 0.145, z + Z + 0.29, 0, { tinta: '#1b2430' })
  C.banco([[x - X - 0.6, z - Z], [x - X - 0.6, z + Z]], 1.7, 0.6)
  C.banco([[x - X, z - Z - 0.6], [x + X, z - Z - 0.6]], 1.7, 0.6)
  C.blocco(x, z, w, d)
  return C.chiudi(MISURE.minuterie, 1.6)
}

/** Quattro binari a doppio T. Le rotelle dei carrelli corrono sull'ala
 * inferiore e il tirante raggiunge la piastra sopra la morsa della cabina. */
function depositoCabine(C, D, yP) {
  const { x, z, d, h } = D
  const guide = [], cabine = [], bielle = [], rotelle = [], sostegni = []
  const gr = h - 0.82, q = yP + 3.86 // il pattino più basso sta 3,732 m sotto la fune
  for (let k = 0; k < 4; k++) {
    const u = x + (k - 1.5) * 3 + 0.1
    guide.push([scatola(0.05, 0.24, d - 5), u, gr, z])
    for (const l of [-1, 1]) guide.push([scatola(0.24, 0.028, d - 5), u, gr + l * 0.116, z])
    for (const j of [-1, 0, 1]) sostegni.push([scatola(0.17, 0.1, 0.17), u, gr + 0.17, z + j * d / 4])
    for (let j = 0; j < 5; j++) if ((3 * k + 5 * j) % 7 !== 0) cabine.push([u - 0.18, q, z + (j - 2) * (d - 8.4) / 4])
  }
  for (const l of [-1, 1]) {
    const v = z + l * (d / 2 - 2.5)
    guide.push([scatola(9.26, 0.26, 0.16), x + 0.1, gr, v])
    for (const u of [-4.4, 4.6]) sostegni.push([scatola(0.16, 0.41, 0.16), x + u, gr + 0.334, v])
  }
  for (const [u0, , v] of cabine) {
    const u = u0 + 0.18, base = q + 0.33, cima = gr - 0.2
    bielle.push([scatola(0.09, cima - base, 0.1), u, (base + cima) / 2, v], [scatola(0.31, 0.04, 0.34), u, cima, v])
    for (const l of [-1, 1]) {
      bielle.push([scatola(0.022, 0.17, 0.34), u + l * 0.14, cima + 0.10, v])
      for (const s of [-1, 1]) rotelle.push([cil(0.05, 0.05, 0.068, 10), u + l * 0.097, gr - 0.052, v + s * 0.1, 0, 0, PI / 2])
    }
  }
  C.add(guide, C.blu, false); C.add(sostegni, C.grigio, false)
  C.add(bielle, C.dentro(C.grigio), false); C.minuto(rotelle, C.dentro(C.nero))
  FERME ??= { F: { ...sgrossata(cabina), morsa: sgrossata(morsa) }, m: { ...materialiVeicoli(), vetro: vetroCabina() } }
  parcheggio(C.G, cabine, FERME.F, FERME.m, 8, 4, D)
}

/** La partenza della cabinovia come nelle foto: zoccolo bianco, terrazza col parapetto di vetro, piano tutto vetrato,
 *  grande tetto piatto foderato di legno e il chiosco a otto lati. Il davanti (+z) guarda la strada. */
function partenza(C, D) {
  // misure dal satellite: circa 85 m di fronte in tutto; a ovest (+x) l'ala col tetto a falde, il corpo vetrato a est
  const { d, z } = D, ala = 22, w = D.w - ala, x = D.x - ala / 2, davanti = z + d / 2, su = 2.6 // il piano vetrato sta al livello della neve dietro, dove si sale in cabinovia: un piano intero sopra la strada
  const intonaco = T('intonaco', 0xe9e7e2), antracite = T('lucido', 0x2a2e33)
  const larice = [0xa9713f, 0x8f5f35, 0xba8550].map((c) => T('legno', c))
  // zoccolo: intonaco, portoni scuri, finestre a nastro e le bacheche delle piste
  const da = x - 14.6, fino = x + w / 2 // il vetro scuro va da qui fino alle scale, come nella strada vera; a est resta il muro coi portoni
  pianoTerra(C, { x, z, w, d, davanti, su, a: da, b: fino }, scatola, intonaco); C.add([[scatola(w + 1.2, 0.45, d + 3.4, 0.08), x, 3.82 + su, z + 1.6]], intonaco)
  const buio = []
  for (const [u, lu] of [[-26, 4.6], [-19, 4.2]]) buio.push([scatola(lu, 2.7, 0.14), x + u, 1.35, davanti + 0.03])
  const liste = [], telai = []; for (const [g, bx0] of buio) { const lu = g.parameters.width; for (let y = 0.42; y < 2.6; y += 0.3) liste.push([scatola(lu - 0.1, 0.025, 0.03), bx0, y, davanti + 0.115]); for (let k = 1; k < 4; k++) liste.push([scatola(0.02, 2.6, 0.025), bx0 - lu / 2 + k * lu / 4, 1.35, davanti + 0.112]); for (const l of [-1, 1]) telai.push([scatola(0.12, 2.86, 0.2), bx0 + l * (lu / 2 + 0.05), 1.42, davanti + 0.06]); telai.push([scatola(lu + 0.24, 0.12, 0.2), bx0, 2.78, davanti + 0.06], [scatola(0.5, 0.05, 0.06), bx0, 1.05, davanti + 0.14]) }
  C.minuto(liste, C.pannello2); C.minuto(telai, C.grigio)
  pelleFacciata(C, { x, w, davanti, su, buchi: [...buio.map(([g, c]) => [c - g.parameters.width / 2 - 0.1, c + g.parameters.width / 2 + 0.1]), [da, fino]], vetro: [da, fino] })
  C.add(buio, antracite)
  // piano alto, arretrato: tutto vetro con i montanti scuri; a un capo il rivestimento di larice
  const zc = z - 1.1, pd = d - 2.2, pw = w * 0.82, px = x - w * 0.09
  salaAlta(C, { px, pw, zc, pd, su }, scatola)
  const montanti = []
  for (let u = -pw / 2; u <= pw / 2 + 0.01; u += pw / 24) for (const l of [-1, 1]) montanti.push([scatola(0.11, 3.3, 0.14), px + u, 5.7 + su, zc + l * pd / 2])
  for (const y of [4.1 + su, 6.5 + su, 7.35 + su]) for (const l of [-1, 1]) montanti.push([scatola(pw + 0.15, 0.12, 0.16), px, y, zc + l * pd / 2])
  C.add(montanti, antracite, false)
  const doghe = [[], [], []]
  for (let k = 0, u = x + w * 0.32; u < x + w / 2; u += 0.26, k++) doghe[(k * 7) % 3].push([scatola(0.22, 3.3, pd + 0.1), u + 0.12, 5.7 + su, zc])
  doghe.forEach((q, i) => C.add(q, larice[i]))
  // parapetto della terrazza: lastre di vetro e corrimano d'acciaio
  const zp = davanti + 3.0, lastre = [], ferri = []
  for (let u = -w / 2 - 0.3; u < w / 2 + 0.2; u += 2.3) { lastre.push([new THREE.BoxGeometry(2.2, 0.95, 0.04), x + u + 1.1, 4.6 + su, zp]); ferri.push([scatola(0.06, 1.1, 0.08), x + u, 4.6 + su, zp]) }
  ferri.push([scatola(w + 1.2, 0.09, 0.12), x, 5.14 + su, zp])
  C.add(ferri, C.grigio, false); C.add(lastre, C.cristallo, false)
  // il tetto: lastra che sporge, bordo scuro, sotto le doghe di legno, sopra poca neve; davanti le colonne sottili
  const ta = x - w * 0.51, tb = x + w / 2 + 6.4, tw = tb - ta, tx = (ta + tb) / 2, zt = z + 0.7, tr = 7.5
  tettoCurvo(C, { a: ta, b: tb, z0: zt - d / 2 - 1.8, z1: zt + d / 2 + 1.8, r: tr, y: 7.95 + su }, scatola, antracite, larice)
  const colonne = []; for (let u = -tw / 2 + 1; u <= tw / 2 - tr + 0.1; u += (tw - 1 - tr) / 5) colonne.push([cil(0.11, 0.11, 3.7, 12), tx + u, 5.85 + su, zt + (d + 3.6) / 2 - 0.5])
  C.add(colonne, C.grigio)
  // il lucernario tondo sul tetto
  const cupola = new THREE.SphereGeometry(2.3, 24, 10, 0, PI * 2, 0, PI / 2).scale(1, 0.55, 1)
  C.add([[cupola, x + w * 0.16, 8.35 + su, z - 0.5]], C.vetro, false); C.add([[cil(2.42, 2.55, 0.35, 24), x + w * 0.16, 8.45 + su, z - 0.5]], C.grigio)
  // la scala per la terrazza, a est
  const gradini = []; for (let k = 0; k < 28; k++) gradini.push([scatola(3.4, 0.24, 0.4), x - w / 2 - 2.4, 0.12 + k * 0.235, davanti + 12.8 - k * 0.4])
  C.add(gradini, C.cemento); C.add([[scatola(3.6, 0.3, 3.4, 0.05), x - w / 2 - 2.3, 3.9 + su, davanti + 0.5]], intonaco)
  // a ovest la biglietteria con la scalinata, come in Street View (i particolari li monta biglietteria.js); la casa col tetto a falde lì accanto è la Ratschingser Stub'n vera
  const sala = massa(scatola), ax = x + w / 2 + ala / 2, sposta = (q) => q.map(([g, a, b, c, ...o]) => [g, ax + a, b, z + c, ...o])
  C.add(sposta(sala.bianco), intonaco); C.add(sposta(sala.grigio), C.cemento); C.add(sposta(sala.neve), C.neve)
  // davanti: il piazzale pulito, il torrente fra i sassi e il ponte con la ringhiera
  const zf = davanti + 11, lungo = D.w - 4 // il torrente finisce dove finisce lo spiazzo, in due bocche di cemento: più lungo restava per aria
  C.add([-1, 1].map((l) => [scatola(0.7, 1.9, 5.4, 0.05), D.x + l * (lungo / 2 + 0.2), -0.2, zf]), C.cemento)
  const bx = ponteValle(C, D, ax, zf, scatola); muriAttorno(C.G.userData.muri, ax, z)
  torrente(C, { x: D.x, lungo, zf, bx })
  C.scritta('Deposito sci · Skidepot', '', 4.2, x - 0.42, 3.23, davanti - 0.05, 0, { tinta: '#f4f6fa' })
  C.scritta('Ratschings-Jaufen', 'Cabinovia · Scuola sci · Biglietti', 10.5, x + w * 0.22, 4.5 + su, davanti + 3.36, 0) // il nome davanti alla ringhiera, la riga piccola sulla soletta
  C.add([-0.2, 0.2].map((l) => [scatola(8.6, 0.05, 0.05), x + w * 0.22, 4.74 + su + l, davanti + 3.34]), C.scuro, false)
  C.scritta('Ski School · Ratschings Racines', 'Scuola sci e snowboard', 8, px, 5.6 + su, zc - pd / 2 - 0.12, PI, { tinta: '#f4f6fa', sotto: '#dfe8f4' }) // bianca: dietro c'è il vetro scuro
  // il totem col nome all'ingresso del piazzale
  const tx0 = x - w * 0.3 + 6 // resta all’ingresso originario del piazzale
  C.add([[scatola(0.5, 6.2, 0.5, 0.05), tx0, 3.1, davanti + 7]], C.grigio); C.add([[scatola(3.6, 2.1, 0.3, 0.12), tx0, 6.4, davanti + 7]], intonaco)
  for (const l of [-1, 1]) C.scritta('Racines-Giovo', 'Ratschings · 1.300 – 2.150 m', 3.4, tx0, 6.4, davanti + 7 + l * 0.17, l > 0 ? 0 : PI)
  C.piede(D.x, z, D.w, d); return C.chiudi(MISURE.minuterie * 1.8, 1.5)
}
