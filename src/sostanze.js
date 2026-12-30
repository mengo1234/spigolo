// Di che cosa sono fatte le cose di pista: tela gonfiata, telone, zinco, legno, gomma, pellicola rifrangente, ghiaccio…
// Un materiale solo per tutto: ogni vertice dice di che sostanza è, che colore ha, che stampa porta, quanta neve ci si ferma e quanto lo muove il vento.
// Così un arco intero, con corde, cuciture, bulloni e scritte, costa una chiamata di disegno. Le trame le calcola strumenti/sostanze.py.
import { rumore, VISSUTO, RILIEVO_VISSUTO } from './vissuto.js'
import { perLivello } from './qualita.js'
import * as THREE from 'three'
import { SOFFIO, VENTO } from './oggetti.js'

/** I numeri della qualità per gli oggetti di pista: si cambiano con regolaArredo({ … }), anche mentre si scia. */
export const ARREDO = {
  trame: 1,           // 0–1: quanto si vedono le trame (0 = non si leggono nemmeno: vale per i telefoni lenti)
  puntiTrame: 512,    // lato di ogni trama (256 costa un quarto di memoria): si legge all'avvio
  stampe: 1,          // 1 o 0,5: finezza delle scritte (a metà la tela costa un quarto): si legge all'avvio
  vento: 1,           // 0–1: quanto si muovono teli, bandiere e nastri
  archiVicini: 46, archiMedi: 150, archiLontani: 1500, // metri: pezzo per pezzo, senza minuterie, sagoma
  pezziVicini: 26, pezziMedi: 85, pezziLontani: 340,   // cartelli, panchine, cestini, slitte
  macchineVicine: 34, macchineMedie: 120, macchineLontane: 620, // gatti, cannoni, motoslitte
  porteVicine: 34, porteMedie: 110, porteLontane: 900,
  reti: 300, corde: 190,
  sfuma: true,        // la neve riportata si perde a granelli in quella attorno (false: orlo netto, un filo più leggero): si legge all'avvio
  nitide: true,       // le scritte viste da vicinissimo si ricalcano nitide: si legge all'avvio
  attesa: 210,        // metri: da qui si comincia a costruire, un poco per volta, quello che si vedrà da vicino
  fetta: 2.2,         // millisecondi per fotogramma per costruire
  fettaCorsa: 5, corsa: 1500, // dopo un salto in un altro posto: millisecondi per fotogramma, e per quanto
  primo: 60,          // il primo fotogramma, dietro la schermata d'attesa
}
const quanto = (k) => Object.fromEntries(['archiVicini', 'archiMedi', 'pezziVicini', 'pezziMedi', 'pezziLontani', 'macchineVicine', 'macchineMedie', 'macchineLontane', 'porteVicine', 'porteMedie', 'reti', 'corde'].map((n) => [n, ARREDO[n] * k]))
perLivello(ARREDO, { leggera: quanto(0.65), media: quanto(0.9), ultra: quanto(1.4) }) // src/qualita.js: alta sono i numeri qui sopra
const uTrame = { value: 1 }, uVento = { value: 1 }, uTempo = { value: 0 }
export function regolaArredo(valori = {}) { Object.assign(ARREDO, valori); uTrame.value = ARREDO.trame; uVento.value = ARREDO.vento }

/** nome: [riquadro, metri coperti da una trama, metallo, forza del rilievo, quanta luce passa attraverso] */
const TAVOLA = {
  liscio: [0, 0.5, 0, 0.5, 0], pvc: [1, 0.5, 0, 0.8, 0.12], gonfiato: [2, 1.1, 0, 1.0, 0.10], zinco: [3, 0.55, 0.62, 0.5, 0], alluminio: [4, 0.4, 0.55, 0.2, 0], legno: [5, 0.62, 0, 1.0, 0],
  neve: [6, 0.8, 0, 0.75, 0], materasso: [7, 0.9, 0, 1.0, 0], gomma: [8, 0.3, 0, 0.9, 0], tessuto: [9, 0.7, 0, 0.9, 0.55], rifrangente: [10, 0.22, 0, 0.35, 0], corda: [11, 0.05, 0, 1.2, 0],
  vernice: [12, 0.9, 0.08, 0.8, 0], vetro: [13, 1.3, 0, 0.4, 0], oro: [14, 0.3, 0.92, 0.5, 0], ghiaccio: [15, 1.2, 0, 1.0, 0.35],
}
export const SOSTANZE = Object.fromEntries(Object.entries(TAVOLA).map(([k, v]) => [k, v[0]]))
export const TAGLIA = Object.values(TAVOLA).map((v) => v[1])
/** Segni sui vertici: tinta e stampa di ogni esemplare di una serie, piede che segue la pendenza, scritta incisa, punta arancione. */
export const TINTA = 1, STAMPA = 2, SUOLO = 4, INCISO = 8, CIMA = 16
/** Una stampa sola tinta in tre colori diversi per ogni persona: la tela dice dove va il fondo (rosso), la scritta (verde) e il filo (blu), e nell'alfa la trama della stoffa. I colori stanno sui vertici, scritti da Banco.con({ tre }) in posti che lì non servono:
 *  fondo in color, scritta in grana.w, filo in vento. Così una fascia di colore nuovo non chiede un'altra stampa. */
export const TRE = 32, FILATO = 0.86
/** Disegna una stampa a tre tinte: disegna(x, w, h) usa i colori fondo, segno, filo; poi la trama: strisce verticali larghe un punto, ogni `passo` punti, scure e chiare a turno. */
export const treTinte = (chiave, w, h, disegna, { passo = 2, scuro = 0.13, chiaro = 0.05 } = {}) => tipografia().zona(chiave, w, h, (x) => {
  disegna(x, w, h, { fondo: '#ff0000', segno: '#00ff00', filo: '#0000ff' })
  x.globalCompositeOperation = 'destination-out'; const via = (a) => { x.fillStyle = `rgba(0,0,0,${1 - a})` }
  for (let i = 0, k = 0; i < w; i += passo, k++) { via(k % 2 ? FILATO * (1 - scuro) : FILATO + (1 - FILATO) * chiaro / 0.12); x.fillRect(i, 0, 1, h); if (passo > 1) { via(FILATO); x.fillRect(i + 1, 0, passo - 1, h) } }
  x.globalCompositeOperation = 'source-over'
})
const V2 = (k, n) => `const ${n}[16]=float[16](${Object.values(TAVOLA).map((v) => v[k].toFixed(3)).join(',')});`

let _trame = null
/** Le trame: finché il file non arriva valgono grigio piatto. */
export function trame() {
  if (_trame) return _trame
  const piatto = new Uint8Array(16 * 4); for (let i = 0; i < 16; i++) piatto.set([128, 128, 128, 120], i * 4)
  const t = (_trame = new THREE.DataArrayTexture(piatto, 1, 1, 16)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  t.userData.pronto = (async () => {
    const f = await fetch(`${import.meta.env.BASE_URL}attrezzi/sostanze.webp`).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })), n = Math.min(ARREDO.puntiTrame, f.width / 4)
    const c = document.createElement('canvas'); c.width = n * 4; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(n * n * 16 * 4), s = f.width / 4
    const riga = (r) => { x.drawImage(f, 0, r * s, s * 4, s, 0, 0, n * 4, n); return x.getImageData(0, 0, n * 4, n).data }
    for (let r = 0; r < 4; r++) { // una riga di quattro trame per volta, con una pausa: mai un blocco lungo
      const a = riga(r), b = riga(r + 4); for (let q = 0; q < 4; q++) { let o = (r * 4 + q) * n * n * 4; for (let y = 0; y < n; y++) for (let k = (y * 4 + q) * n * 4, e = k + n * 4; k < e; k += 4, o += 4) { d[o] = a[k]; d[o + 1] = a[k + 1]; d[o + 2] = a[k + 2]; d[o + 3] = b[k] } }
      await new Promise((r) => setTimeout(r))
    }
    f.close(); t.dispose(); t.image = { data: d, width: n, height: n, depth: 16 }; t.needsUpdate = true
  })().catch((e) => console.warn('[sostanze]', e))
  return t
}

let _tipo = null
/** La tela di tutte le stampe degli oggetti di pista: tipografia().zona(chiave, w, h, disegna). Si disegna all'avvio, non mentre si scia. */
export function tipografia() {
  if (_tipo) return _tipo
  const q = ARREDO.stampe, L = 2048 * q, A = 4608 * q, tela = document.createElement('canvas'), alti = new Uint16Array(L / 8), zone = new Map(); tela.width = L; tela.height = A // alti: fin dove è occupata ogni striscia di otto punti
  const mappa = new THREE.CanvasTexture(tela), x = tela.getContext('2d'); mappa.colorSpace = THREE.SRGBColorSpace; mappa.anisotropy = 8
  _tipo = { mappa, zone, get libero() { return 1 - alti.reduce((s, a) => s + a, 0) / alti.length / A }, zona(chiave, w0, h0, disegna) {
    const gia = zone.get(chiave); if (gia) return gia
    const w = Math.ceil(w0 * q), h = Math.ceil(h0 * q), n = Math.ceil((w + 4) / 8), s = { x: 0, y: 1e9 }; let spreco = 1e9
    for (let i = 0; i + n <= alti.length; i++) { let y = 0; for (let k = i; k < i + n; k++) y = Math.max(y, alti[k]); if (y > s.y) continue; let v = 0; for (let k = i; k < i + n; k++) v += y - alti[k]; if (y < s.y || v < spreco) { s.y = y; s.x = i * 8; spreco = v } } // il posto più in alto, e a parità quello che spreca meno
    for (let k = s.x / 8; k < s.x / 8 + n; k++) alti[k] = s.y + h + 4; if (s.y + h > A) console.warn('[sostanze] tela delle stampe piena', chiave)
    x.save(); x.translate(s.x, s.y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.scale(w / w0, h / h0); disegna(x, w0, h0); x.restore()
    const r = { u0: (s.x + 1) / L, u1: (s.x + w - 1) / L, v0: 1 - (s.y + h - 1) / A, v1: 1 - (s.y + 1) / A }; zone.set(chiave, r); mappa.needsUpdate = true; return r
  } }
  _tipo.bianco = _tipo.zona('bianco', 16, 16, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 16, 16) }); return _tipo
}

/** La plastica dei pali vissuta: tagli di lamine, strisciate di gomma e di vernice altrui, il velo opaco del ghiaccio. Bianca: prende la tinta del palo; gira attorno, va dal piede alla punta. */
export const graffi = () => tipografia().zona('graffi', 128, 512, (x, w, h) => {
  const c = (n) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v) }; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h)
  const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(120,120,125,.42)'); g.addColorStop(0.22, 'rgba(150,150,155,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${i % 2 ? '60,60,66' : '200,200,205'},${0.05 + 0.07 * c(i)})`; x.beginPath(); x.ellipse(c(i + 50) * w, c(i + 90) * h, 4 + 16 * c(i + 7), 10 + 40 * c(i + 8), 0, 0, 7); x.fill() }
  for (let i = 0; i < 150; i++) { const y = h * (1 - c(i + 200) ** 1.5), a = c(i + 300) * w, l = 6 + 44 * c(i + 400) ** 2, p = (c(i + 500) - 0.5) * 12, scuro = c(i + 600); x.strokeStyle = scuro < 0.62 ? `rgba(28,28,32,${0.16 + 0.42 * c(i + 700)})` : `rgba(120,120,125,${0.2 + 0.3 * c(i + 700)})`; x.lineWidth = 0.7 + 1.6 * c(i + 800) ** 3; for (const o of [0, -w]) { x.beginPath(); x.moveTo(a + o, y); x.quadraticCurveTo(a + o + l / 2, y + p * 0.2, a + o + l, y + p); x.stroke() } }
  for (let i = 0; i < 7; i++) { const y = h * (0.3 + 0.65 * c(i + 900)), a = c(i + 910) * w; x.fillStyle = 'rgba(22,22,26,.34)'; for (let k = 0; k < 9; k++) x.fillRect(a - 10 + 20 * c(i * 9 + k), y + (c(i * 9 + k + 40) - 0.5) * 9, 5 + 12 * c(i * 9 + k + 80), 1 + 1.6 * c(i * 9 + k + 120)) }
})

const SOLE = { value: new THREE.Vector3(-0.56, 0.47, 0.68).normalize() }
const materiali = new Map()
/** serie: esemplari uguali in una maglia sola (tinta, stampa e pendenza di ognuno). pieghe: i pali delle porte che si piegano. */
/** `addosso`: la neve che si attacca a un mezzo che cammina. Vec4: quanta (0 … 1), fin dove sale, dove comincia la coda, dove comincia il muso. Il materiale non è condiviso: ogni mezzo ha la sua. */
export function sostanza({ serie = false, pieghe = false, forte = 1, addosso = null, mio = false } = {}) {
  const chiave = `${serie}${pieghe}${forte}${!!addosso}${mio ? 'mio' : ''}`, gia = addosso ? null : materiali.get(chiave); if (gia) return gia
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: tipografia().mappa, roughness: 1, metalness: 1, side: THREE.DoubleSide, shadowSide: THREE.BackSide }); if (serie) m.defines = { ...m.defines, SERIE: 1 }; if (pieghe) m.defines = { ...m.defines, PIEGHE: 1 }
  if (mio) m.userData.insieme = [1, 0] // le parti di chi gioca: un materiale solo suo, se no la neve e le plafoniere che ha addosso finivano anche sugli arredi
  if (addosso) m.defines = { ...m.defines, ADDOSSO: 1 }
  if (ARREDO.sfuma) m.defines = { ...m.defines, SFUMA: 1 }; if (ARREDO.nitide) m.defines = { ...m.defines, NITIDE: 1 }
  // Banco.v assegna il centro della zona bianca a ogni vertice senza stampa. Con UV costanti
  // alcuni filtri anisotropi restituiscono punti neri. Il bit 16 di vSo evita la lettura del bianco.
  const bianco = tipografia().bianco
  const senzaStampa = `vec2(${(bianco.u0 + bianco.u1) / 2},${(bianco.v0 + bianco.v1) / 2})`
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTrame, uVento, uTempo: VENTO, uSoffio: SOFFIO, uGrana: { value: trame() }, uSoleM: SOLE, uForte: { value: forte } }); if (addosso) { s.uniforms.uIncrosta = { value: addosso }; s.uniforms.tRumV = { value: rumore() } }
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 grana, vento; uniform float uTempo, uVento; uniform vec2 uSoffio;
      #ifdef SERIE
        attribute vec4 tintaI, stampaI; attribute vec4 pianoI; varying vec4 vTaglio; varying float vFibra; // pianoI: pendenza, e dove è spezzato (src/urti.js): 2 resta sotto, 3 sopra, 4 intero ma strappato, 5 e 6 i due lati; virgola 25 = legno, si rompe a fibre
      #endif
      #if defined(SERIE) && !defined(PIEGHE)
        attribute vec4 dannoI; // dove ha preso il colpo, e quanto: intero = da che parte (64 giri, 64 = in giù), virgola = metri di ammaccatura, +.5 = larga (src/urti.js)
        float ammacco(vec3 p, out vec3 verso, out vec3 da){ float g=floor(dannoI.w), f=dannoI.w-g; bool larga=f>=.5; if(larga) f-=.5; float R=larga?.95:.30; verso=g>63.5?vec3(0.,-1.,0.):vec3(sin(g*.0981748),0.,cos(g*.0981748)); da=(p-dannoI.xyz)/R;
          float k=f*exp(-dot(da,da)*1.6); k*=1.+(larga?.30:.22)*sin(p.x*23.+p.y*17.)*sin(p.y*29.-p.z*21.); da*=3.2/R; return k; } // il fondo della bolla è grinzoso, non liscio
      #endif
      #ifdef PIEGHE
        attribute vec4 piegaI, frustaI; // quanto pende ognuno dei due pali, e quanto si inarca (src/palo.js)
        vec2 inarca(vec2 a, vec2 f, float y){ return a*(1.-.55*exp(-max(0.,y-.05)*11.))+f*y*y*.45; } // si piega allo snodo; sopra il palo è dritto, e quando frusta fa l'arco
        vec3 curva(vec3 p, vec2 a, vec2 f){ if(p.y<.05) return p; float y=p.y-.05; a=inarca(a,f,p.y); float g=length(a); if(g<.001) return p; vec2 d=a/g; return vec3(p.x+d.x*sin(g)*y,.05+cos(g)*y,p.z+d.y*sin(g)*y); }
      #endif
      varying vec3 vNm, vPm; varying vec4 vGr; flat varying float vSo; varying vec2 vOnda;
      flat varying vec3 vTre; float unito_(vec3 c){ c=floor(c*255.+.5); return dot(c,vec3(65536.,256.,1.)); }
      #ifdef ADDOSSO
        varying vec3 vLoc, vLn;
      #endif`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
      float so=mod(grana.z,16.), seg=floor(grana.z/16.); vSo=so+(all(equal(uv,${senzaStampa}))?16.:0.); vGr=vec4(grana.xy,step(8.,mod(seg,16.)),color.a);
      vTre=seg>31.5?vec3(unito_(color.rgb),grana.w,unito_((vento.xyz*127.+127.)/254.)):vec3(-1.);`)
      .replace('#include <color_vertex>', `#include <color_vertex>
      vColor=vec4(seg>31.5?vec3(1.):color.rgb,1.);
      #ifdef SERIE
        if(mod(seg,2.)>.5) vColor.rgb*=(mod(seg,32.)>15.5&&tintaI.a>.5)?vec3(.93,.16,.012):tintaI.rgb;
        if(mod(seg,4.)>1.5){ vSo=so; vMapUv=stampaI.xy+uv*stampaI.zw; }
      #endif`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #if defined(SERIE) && !defined(PIEGHE)
        if(dannoI.w>.001){ vec3 vd_, da_; float k_=ammacco(position,vd_,da_); objectNormal=normalize(objectNormal+da_*k_*dot(vd_,objectNormal)); }
      #endif
      #ifdef PIEGHE
        { vec2 a=inarca(mix(piegaI.xy,piegaI.zw,grana.w),mix(frustaI.xy,frustaI.zw,grana.w)*2.,position.y); float l=length(a); if(l>.001){ vec2 d=a/l; float c=cos(l), z=sin(l), k=dot(objectNormal.xz,d), h=objectNormal.y; objectNormal+=vec3(d.x,0.,d.y)*(k*(c-1.)+h*z)+vec3(0.,1.,0.)*(h*(c-1.)-k*z); } }
      #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef PIEGHE
        transformed=mix(curva(transformed,piegaI.xy,frustaI.xy),curva(transformed,piegaI.zw,frustaI.zw),grana.w);
      #endif
      #if defined(SERIE) && !defined(PIEGHE)
        if(dannoI.w>.001){ vec3 vd_, da_; float k_=ammacco(position,vd_,da_); transformed+=vd_*k_; }
      #endif
      #ifdef SERIE
        if(mod(seg,8.)>3.5) transformed.y+=dot(pianoI.xy,position.xz);
        vTaglio=vec4(position,pianoI.w); if(pianoI.w>2.5 && mod(seg,8.)>3.5) transformed=vec3(0.); // la neve attorno al piede non vola via col palo
        if(pianoI.w>1.5) vTaglio.xyz=vec3(pianoI.w>4.5 ? position.x-pianoI.z : position.y-pianoI.z, position.x+position.z*1.7, position.y);
        vFibra=position.z; if(pianoI.w>4.5 && fract(pianoI.w)>.1) vTaglio.y=position.z;
      #endif
      vOnda=vec2(0.);
      { float am=dot(vento.xyz,vento.xyz); if(am>.00001&&seg<31.5){ vec3 dove=(modelMatrix*vec4(position,1.)).xyz; float f=uTempo*(so>8.5&&so<9.5?5.4:1.1)+vento.w*12.566+dot(dove,vec3(.31,.0,.27)); float so2=.45+.9*uSoffio.x+.9*uSoffio.y; transformed+=vento.xyz*.5*uVento*(so2*(sin(f)+.38*sin(f*2.17+1.3))+uSoffio.y*(.7+.45*sin(f*4.3+.7))); vOnda=vec2(cos(f)+.8*cos(f*2.17+1.3)+uSoffio.y*cos(f*4.3+.7),min(1.,sqrt(am)*3.))*uVento*so2; } }
      { mat3 mm=mat3(modelMatrix); vec4 pm=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        mm=mm*mat3(instanceMatrix); pm=instanceMatrix*pm;
      #endif
      vNm=mm*objectNormal; vPm=(modelMatrix*pm).xyz;
      #ifdef ADDOSSO
        vLoc=position; vLn=normal;
      #endif
      }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray;
      uniform sampler2DArray uGrana; uniform float uTrame, uForte; const float uSbuccia=.25; uniform vec3 uSoleM; varying vec3 vNm, vPm; varying vec4 vGr; flat varying float vSo; varying vec2 vOnda;
      flat varying vec3 vTre; vec3 tinta_(float p){ vec3 c=vec3(floor(p/65536.),mod(floor(p/256.),256.),mod(p,256.))/255.; return mix(pow(c*.9478672986+.0521327014,vec3(2.4)),c*.0773993808,step(c,vec3(.04045))); }
      vec4 treTinte_(vec4 q){ // quanto c'è di ognuno dei tre colori, poi la trama, scura o chiara (treTinte)
        vec3 c=(tinta_(vTre.x)*q.r+tinta_(vTre.y)*q.g+tinta_(vTre.z)*q.b)/max(.001,q.r+q.g+q.b); c=mix(1.055*pow(c,vec3(.41666))-.055,c*12.92,step(c,vec3(.0031308)));
        c=q.a<${FILATO}?c*q.a/${FILATO}:mix(c,vec3(1.),(q.a-${FILATO})/${(1 - FILATO).toFixed(3)}*.12); return vec4(mix(pow(c*.9478672986+.0521327014,vec3(2.4)),c*.0773993808,step(c,vec3(.04045))),1.); }
      ${V2(2, 'float METALLO')} ${V2(3, 'float RILIEVO')} ${V2(4, 'float PASSA')}
      #ifdef ADDOSSO
        float cab_=0., vicC_=0., rvC_=0., altC_=0.;
        ${VISSUTO}
      #endif
      #ifdef SERIE
        varying vec4 vTaglio; varying float vFibra; float rotto_=0., dentro_=0.; float fibra_(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      #endif
      vec4 gr; float nevosa; vec2 incisa; int so; vec3 schermo_=vec3(0.);
      #define SCHERMO schermo_
      #ifdef ADDOSSO
        uniform vec4 uIncrosta; varying vec3 vLoc, vLn; float crosta_=0., alta_=0.;
      #endif`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      #ifdef SERIE
        if(vTaglio.w>1.5 && (vTaglio.w<3.5 || vTaglio.w>4.5)){ float d_=vTaglio.x, u_=vTaglio.y*(vTaglio.w>4.5 ? 0. : 1.)+vTaglio.z*(vTaglio.w>4.5 ? 1. : 0.); d_+=.05*sin(u_*61.)+.035*abs(fract(u_*23.)-.5)-.02+.02*sin(u_*190.); bool sotto_=vTaglio.w<2.5||(vTaglio.w>4.5&&vTaglio.w<5.5);
          if(fract(vTaglio.w)>.1){ // legno: si strappa a fibre, lunghe e corte, a ciuffi
            vec2 f_=vTaglio.w>4.5?vTaglio.yz*vec2(1.,1.):vec2(vTaglio.y,vFibra); float g_=fibra_(floor(f_*vec2(26.,31.))), h_=fibra_(floor(f_*vec2(105.,118.))+7.), i_=fibra_(floor(f_*vec2(330.,310.))+3.);
            d_=vTaglio.x+(g_-.5)*.10+(h_*h_-.35)*.13+(i_-.5)*.03; }
          if(sotto_ ? d_>0. : d_<0.) discard; rotto_=1.-smoothstep(.0,.07,abs(d_)); dentro_=gl_FrontFacing?0.:1.-smoothstep(.02,.34,abs(d_)); }
      #endif`)
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
      // la stampa più vicina della sua grana: si cerca il bordo del colore e lo si ricalca netto, come se fosse tagliata nella pellicola
      vec4 stampaVicina(vec2 uv, vec4 c){
        vec2 N=vec2(textureSize(map,0)), a=dFdx(uv)*N, b=dFdy(uv)*N; float px=sqrt(max(dot(a,a),dot(b,b))); if(px>.75||px<.0005) return c;
        const vec3 L=vec3(.35,.5,.15); vec2 e=1./N; vec2 g=vec2(dot(textureLod(map,uv+vec2(e.x,0.),0.).rgb-textureLod(map,uv-vec2(e.x,0.),0.).rgb,L),dot(textureLod(map,uv+vec2(0.,e.y),0.).rgb-textureLod(map,uv-vec2(0.,e.y),0.).rgb,L));
        float l=length(g); if(l<.03) return c; g*=e/l*1.15; vec4 p=textureLod(map,uv-g,0.), q=textureLod(map,uv+g,0.); vec3 d=q.rgb-p.rgb; float dd=dot(d,d); if(dd<.004) return c;
        float t=dot(c.rgb-p.rgb,d)/dd, w=clamp(px*.42,.16,.5), dentro=smoothstep(-.12,.02,t)*smoothstep(1.12,.98,t); return mix(c,vec4(mix(p.rgb,q.rgb,smoothstep(.5-w,.5+w,t)),c.a),dentro*smoothstep(.004,.03,dd)*smoothstep(.75,.5,px)); }`)
      .replace('#include <map_fragment>', `
      vec4 sampledDiffuseColor=vec4(1.);
      if(vSo<16.){
        sampledDiffuseColor=texture2D(map,vMapUv);
        #ifdef NITIDE
          sampledDiffuseColor=stampaVicina(vMapUv,sampledDiffuseColor);
        #endif
        if(vTre.x>-.5) sampledDiffuseColor=treTinte_(sampledDiffuseColor);
        diffuseColor*=sampledDiffuseColor;
      }
      so=int(mod(vSo,16.)+.5); gr=uTrame>0.?mix(vec4(.50196,.50196,.50196,.45),texture(uGrana,vec3(vGr.xy,float(so))),uTrame):vec4(.50196,.50196,.50196,.45);
      incisa=vec2(0.); if(vGr.z>.5){ const vec3 L=vec3(.3,.6,.1); float q=dot(sampledDiffuseColor.rgb,L); incisa=vec2(dFdx(q),dFdy(q)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=so==15?1.:gr.b*2.; if(so==12&&gr.b<uSbuccia) diffuseColor.rgb=vec3(.42,.43,.45);
      #ifdef SERIE
        if(rotto_+dentro_>.001 && so!=6) diffuseColor.rgb=mix(diffuseColor.rgb,fract(vTaglio.w)>.1?vec3(.60,.41,.22)*(.62+.38*gr.b*2.):mix(diffuseColor.rgb,vec3(.78),.45),max(rotto_*.85,dentro_)); // il legno vivo è chiaro; la plastica sbianca dove cede
      #endif
      { vec3 nm=normalize(vNm)*(gl_FrontFacing?1.:-1.); float a=vGr.w; nevosa=0.;
        #ifdef ADDOSSO
          vec3 pn_=vLoc;
        #else
          vec3 pn_=vPm;
        #endif
        #ifdef ADDOSSO
          if(uIncrosta.y>1.){ vec3 qL=vLoc-vec3(0.,1.9,.7), nL=normalize(vLn)*(gl_FrontFacing?1.:-1.); // dentro la cabina del gatto: né neve né croste
            bool nel=abs(vLoc.x)<.86&&vLoc.y>1.215&&vLoc.y<2.56&&vLoc.z>-.31&&vLoc.z<1.72, orlo=abs(vLoc.x)<.985&&vLoc.y>1.2&&vLoc.y<2.70&&vLoc.z>-.42&&vLoc.z<2.02&&dot(nL,qL)<0.; cab_=nel||orlo?1.:0.; if(cab_>.5) a=0.; }
        #endif
        if(a>.004){ vec2 dove=vec2(dot(pn_,vec3(1.,.5,.3)),dot(pn_,vec3(-.3,.75,1.))); vec4 g1=texture(uGrana,vec3(dove*.9,6.)), g2=texture(uGrana,vec3(dove.yx*3.1,6.)); float n=(g1.r-.50196)*1.35+(g2.g-.50196)*.5;
          #ifdef SFUMA
            if(so==6){ // granelli: grandi quanto un punto dello schermo, mai meno di tre millimetri, fermi sul mondo
              float s=exp2(ceil(log2(max(length(fwidth(vPm))*.8,.003)))); vec3 q=fract(floor(vPm/s)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); if(fract((q.x+q.y)*q.z)*.42+clamp(.5+n*1.9,0.,1.)*.58<a*1.04-.02) discard; }
          #endif
          if(so==6) a=0.; if(a>0.){
          nevosa=smoothstep(-.05,.17,nm.y+n*.8-mix(1.25,.50,a)); float brina=a*smoothstep(.02,.42,n+nm.y*.22+dot(nm.xz,vec2(-.8,.6))*.12)*.34;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.955),max(nevosa,brina)); nevosa=max(nevosa,brina*.6); } }
        #ifdef ADDOSSO
          { // La neve buttata su dai pattini e dal cingolo: si pianta in basso, sulla coda e contro il muso, si posa dove è piano. Prima spruzzi, poi croste che si uniscono.
            vec3 ln=normalize(vLn)*(gl_FrontFacing?1.:-1.); float basso=smoothstep(uIncrosta.y,uIncrosta.y*.25,vLoc.y), coda=smoothstep(uIncrosta.z+.35,uIncrosta.z-.25,vLoc.z), muso=smoothstep(uIncrosta.w-.2,uIncrosta.w+.4,vLoc.z)*smoothstep(-.2,.7,ln.z);
            float m=clamp(basso*.85+coda*(.55-.25*ln.z)+muso*.30*smoothstep(uIncrosta.y*1.6,uIncrosta.y*.7,vLoc.y)+max(0.,ln.y)*(.12+.40*basso)-.30*smoothstep(.0,.8,-ln.y),0.,1.);
            vec2 d1=vec2(dot(vLoc,vec3(1.,.55,.32)),dot(vLoc,vec3(-.3,.8,1.))); vec4 k1=texture(uGrana,vec3(d1*.55,6.)), k2=texture(uGrana,vec3(d1.yx*2.3,6.)), k3=texture(uGrana,vec3(d1*7.1,6.));
            float n=(k1.r-.50196)*1.5+(k2.g-.50196)*1.1+(k3.r-.50196)*.8, macchia=(texture(uGrana,vec3(d1*.16,6.)).r-.50196)*2.2, q_=sqrt(uIncrosta.x), w=q_*m*1.02+n*.62+macchia*.5;
            crosta_=smoothstep(.46,.60,w); float spruzzi=smoothstep(.10,.34,q_*(m*.75+.3*basso)+(k3.g-.50196)*1.6+(k2.r-.50196)*.8-.10)*.75; alta_=smoothstep(.40,.95,w)*(.6+k2.r*.8);
            float t_=max(crosta_,spruzzi*q_); vec3 bianca=mix(vec3(.87,.905,.955),vec3(.60,.585,.56),smoothstep(.35,.0,vLoc.y/uIncrosta.y)*(.18+.35*coda)*clamp(.5+n,0.,1.)); // in fondo e dietro è pestata e un po' sporca
            if(cab_<.5){ diffuseColor.rgb=mix(diffuseColor.rgb,bianca,t_); nevosa=max(nevosa,t_); } else { crosta_=0.; alta_=0.; } }
          vicC_=cab_*(1.-smoothstep(1.6,4.5,length(vViewPosition))); rvC_=gr.a; float pxC=length(fwidth(vLoc)); if(vicC_>0.&&so!=10&&so!=14){ // la cabina di chi ci lavora dieci ore (vissuto.js)
            vec3 ln=normalize(vLn)*(gl_FrontFacing?1.:-1.), cC=diffuseColor.rgb; float qC=so==9?(vLoc.y>2.5?7.:1.):so==13?2.:so==8&&vLoc.y<1.235&&abs(ln.y)>.7?5.:0.; altC_=vissutoV(cC,rvC_,qC,vLoc,ln,max(0.,ln.y),smoothstep(1.56,1.28,vLoc.y),vicC_,pxC); diffuseColor.rgb=mix(diffuseColor.rgb,cC,vicC_); }
        #endif
      }`)
      .replace('#include <roughnessmap_fragment>', `
      #ifdef ADDOSSO
        float roughnessFactor=mix(mix(gr.a,rvC_,vicC_),.82,nevosa);
      #else
        float roughnessFactor=mix(gr.a,.82,nevosa);
      #endif`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=METALLO[so]*(1.-nevosa); if(so==12&&gr.b<uSbuccia) metalnessFactor=.6*(1.-nevosa); if(so==14&&vSo<15.5){ metalnessFactor=0.; roughnessFactor=max(roughnessFactor,.55); }')
      .replace('#include <normal_fragment_maps>', `
      #ifdef ADDOSSO
      { vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition), a0=cross(q1,normal), a1=cross(normal,q0); float det=dot(q0,a0), lontano=length(q0)+length(q1); // la crosta ha uno spessore: due centimetri che prendono luce sull'orlo
        normal=normalize(abs(det)*normal-sign(det)*(dFdx(alta_)*a0+dFdy(alta_)*a1)*.020*smoothstep(.02,.004,lontano)); }
      ${RILIEVO_VISSUTO('altC_', 'vicC_')}
      #endif
      { vec2 pend=(gr.rg-.50196)*2.4*RILIEVO[so]*(1.-nevosa); if(so==9) pend.x+=vOnda.x*vOnda.y*.34;
        vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 s0=dFdx(vGr.xy), s1=dFdy(vGr.xy);
        vec3 a1=cross(q1,normal), a0=cross(normal,q0); vec3 T=a1*s0.x+a0*s1.x, B=a1*s0.y+a0*s1.y; float d=max(dot(T,T),dot(B,B)); if(d>0.) normal=normalize(normal-(T*pend.x+B*pend.y)*inversesqrt(d));
        if(vGr.z>.5){ float det=dot(q0,a1); normal=normalize(abs(det)*normal-sign(det)*(incisa.x*a1+incisa.y*a0)*.010); } }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #ifdef ADDOSSO
        if(cab_>.5){ float giu_=smoothstep(1.15,2.05,vLoc.y); reflectedLight.indirectDiffuse*=mix(vec3(.92,.80,.66),vec3(1.12,.98,.80),giu_); reflectedLight.indirectSpecular*=mix(.35,.85,giu_); } // il cielo entra solo dai vetri: in basso è più scuro, e non è azzurro
      #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 V=normalize(cameraPosition-vPm), nm=normalize(vNm)*(gl_FrontFacing?1.:-1.); float sole=dot(nm,uSoleM);
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.9,.75)*PASSA[so]*(1.-nevosa)*max(0.,-sole)*1.5;                         // il telo in controluce si accende
        if(so==10) totalEmissiveRadiance+=diffuseColor.rgb*(.06+.75*pow(max(0.,dot(V,uSoleM)),5.)*step(0.,sole))*(1.-nevosa);     // la pellicola rimanda il sole a chi ce l'ha alle spalle
        if(so==14){ totalEmissiveRadiance+=diffuseColor.rgb*.22*uForte; if(vSo<15.5) schermo_=diffuseColor.rgb*(1.-nevosa)*.85; } }   // l'oro stampato è un tabellone a led`)
  }
  m.customProgramCacheKey = () => `sostanza${chiave}${ARREDO.sfuma}${ARREDO.nitide}`; if (!addosso) materiali.set(chiave, m); return m
}
