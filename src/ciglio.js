// Il bordo delle strade da vicino: la poltiglia, il bagnato, la ghiaia e la neve sporca le disegna lo shader (CIGLIO_COLORE,
// CIGLIO_RILIEVO, usati da strade.js), i grumi che lo spazzaneve lascia ai piedi del mucchio sono pezzi veri (`Grumi`, attorno a chi guarda).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { qualita } from './qualita.js'
import { Argini, sullArgine } from './argine-strada.js'
import { serieNelCampo } from './fuori-dal-campo.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** `zolle_`: la neve rotta della lama, a gobbe tonde di tre misure (0-1, basso nei solchi). Vuole `ng` e `hg` (strade.js). */
export const GRUMI_GLSL = `float zolle_(vec3 p,float fini){ vec2 q=p.xz+vec2(p.y*.8,p.y*.6); vec2 w=q+(vec2(ng(q*1.7),ng(q.yx*1.7+9.))-.5)*.5; float a=ng(w*4.3), b=ng(w*9.7+5.), c=fini>.01?ng(w*23.):.5; a=smoothstep(.18,.72,a); b=smoothstep(.15,.8,b); return a*.52+b*.33+c*.15; }
  // ghiaino sparso: 0 niente, altrimenti quanto è chiaro il sassolino
  float ghiaia_(vec2 p,float quanta){ vec2 i=floor(p),f=fract(p); float k=hg(i+31.7); if(k>quanta) return 0.; vec2 o=vec2(hg(i+3.1),hg(i+8.7))*.5+.25-f; float a=hg(i+2.2)*6.283, h=hg(i+12.9), r=.07+.19*h*h, k1=hg(i+5.5); vec3 l=vec3(dot(o,vec2(cos(a),sin(a))),dot(o,vec2(cos(a+1.1),sin(a+1.1)))*(.75+.5*k1),dot(o,vec2(cos(a+2.2),sin(a+2.2)))*(1.3-.5*k1)); // scheggia a sei facce, mai un tondino
    return (1.-smoothstep(r*.86,r,max(abs(l.x),max(abs(l.y),abs(l.z)))))*(.35+.5*hg(i+21.4)+.5*clamp(.3+l.x/r*.5,0.,1.)); }`

/** Dopo il colore dell'asfalto e della neve: `vMapUv.x` dice dove si è sul foglio di strade.js. Lascia `cgBagnato` alla rugosità e `cgAlto` al rilievo. */
export const CIGLIO_COLORE = `
  float cgBagnato=0., cgNeve=0.;
  { float dc=length(vViewPosition), u=vMapUv.x, w=u<.5?7.:4.5, sx=u<.5?(u-.015625)/.4375*7.:(u-.515625)/.21875*4.5; vec2 q=vPg.xz;
    if(u<.77){ float b=min(sx,w-sx), lon=vMapUv.y*12.; vec3 asf=asfalto_(q,sx,w,lon,dc); vec4 mm=texture2D(uMacchie,q/2.9+.6), ml=texture2D(uMacchie,q/13.);
      if(w>5.){ float o=.008+.0016*dc, r1=1.-smoothstep(.06-o,.06+o,abs(b-.42)), r2=(1.-smoothstep(.06-o,.06+o,abs(sx-3.5)))*step(fract(vMapUv.y*2.),.5), riga=max(r1,r2)*confine_(.42-1.1*(mm.b-.42)-.35*asRuota,asAlto,.12); asf=mix(asf,vec3(.60,.61,.62)*(.8+.3*asAlto),riga*.88); asLucido*=1.-.5*riga; }
      // quel che la lama non ha portato via: una striscia al piede dell'argine, avanzi fra le ruote
      float orlo=1.-smoothstep(.02,.62,b+(ml.g-.5)*.55+(mm.r-.5)*.3), mezzo=(1.-asRuota)*smoothstep(.36,.72,ml.r)*(w>5.?.40:.74);
      asf=avanzo_(asf,q,max(orlo*1.02,mezzo),.35+.55*orlo,dc);
      // il ghiaino sparso, più fitto ai lati e in mezzo alla carreggiata
      if(dc<20.){ float gh=ghiaia_(q*34.,.03+.30*(1.-asRuota)*smoothstep(.5,.78,mm.g)*(1.-orlo)+.10*orlo)*(1.-smoothstep(10.,20.,dc)); asf=mix(asf,mix(vec3(.10,.095,.09),vec3(.36,.34,.31),gh),step(.01,gh)*.9); }
      cgBagnato=asLucido; cgNeve=asNeve; diffuseColor.rgb=asf*vColor.rgb; }
    else { float d=(u-.785)/.175*3.4, vic=1.-smoothstep(10.,26.,dc), t1=ng(q*1.1+vPg.y*2.), t2=ng(q*6.+vPg.y*7.), str=ng(vec2(vPg.y*15.+t1*5.+t2*1.6,dot(q,vec2(.9,.8))))*.6+t2*.4; vec2 br=dc<22.?mix(vec2(.45),briciole_(vPg),1.-smoothstep(9.,22.,dc)):vec2(.45); cgNeve=1.;
      // il taglio della lama: strati scuri e chiari in basso, schizzi delle ruote, neve pulita in cima
      float basso=1.-smoothstep(.05,.55,d+(t1-.5)*.5), schizzo=smoothstep(.62,.85,t2*.5+t1*.5)*(1.-smoothstep(.4,1.8,d)); float sp=clamp((basso*(.10+.60*smoothstep(.34,.72,str))+schizzo*.35)*(1.35-.9*br.x)+(basso*.5+.1)*smoothstep(.70,.82,br.y)*.35,0.,.72);
      vec3 pulita=mix(diffuseColor.rgb,vec3(.84,.87,.915)*vColor.rgb,.5); diffuseColor.rgb=mix(pulita,vec3(.43,.405,.38)*vColor.rgb,sp*.8);
      if(vic>.01){ float zo=zolle_(vPg,vic), rotta=1.-smoothstep(.5,1.9,d+(t1-.5)*.8); diffuseColor.rgb*=1.-vic*rotta*.22*(1.-smoothstep(.12,.55,zo)); diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.745,.79)+vec3(.42,.385,.32)*br.x*1.3,vic*(.35+.65*rotta)); } } }`
/** I piazzali d'inverno (senza foglio: il colore dei vertici dice solo quanta neve c'è): asfalto bagnato e salato, chiazze di neve pressata dall'orlo mangiato, ghiaino. */
export const PIAZZALE_COLORE = `
  { float dc=length(vViewPosition), quanta=clamp((diffuseColor.g-.24)/.34,0.,1.); vec2 q=vPg.xz; vec4 a1=texture2D(uMacchie,q/23.+.2), a2=texture2D(uMacchie,q/5.3); vec3 asf=asfalto_(q,0.,0.,0.,dc);
    // la lama lascia strisce, poi le chiazze vere; mai un colore piatto
    float lama=texture2D(uMacchie,vec2(dot(q,vec2(.8,.6))/27.,dot(q,vec2(-.6,.8))/2.1)).r; asf=avanzo_(asf,q,quanta*.95+(a1.r-.5)*.6+(lama-.5)*.55+(a2.g-.5)*.2,.3+.5*a2.b,dc);
    if(dc<18.){ float gh=ghiaia_(q*32.,.03+.22*smoothstep(.45,.75,a1.g))*(1.-smoothstep(8.,18.,dc)); asf=mix(asf,mix(vec3(.10,.095,.09),vec3(.36,.34,.31),gh),step(.01,gh)*.9); }
    pzBagnato=asLucido; diffuseColor.rgb=asf; }`
/** Nel rilievo della neve (l'altezza `hn` di strade.js): i grumi della lama, che si perdono salendo. */
export const CIGLIO_RILIEVO = `if(vMapUv.x>.77&&dg<26.){ float d=(vMapUv.x-.785)/.175*3.4; float fi=1.-smoothstep(9.,22.,dg); if(fi>0.){ vec3 pe=pendio_(vPg,1.-smoothstep(2.,6.,dg))*fi*(1.-.7*smoothstep(.6,2.2,d))*quanto; pe=mat3(viewMatrix)*pe; normal=normalize(normal-(pe-normal*dot(pe,normal))); } hn+=zolle_(vPg,1.-smoothstep(6.,14.,dg))*.09*(1.-smoothstep(.5,1.9,d+(ng(vPg.xz*1.1+vPg.y*2.)-.5)*.8))*(1.-smoothstep(12.,26.,dg)); }`

/** Rumore morbido a tre dimensioni, da -0,5 a 0,5. */
const gobba = (x, y, z, s) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), c = (a, b, d) => caso(i + a + (k + d) * 17.3 + s * 3.1, j + b + s * 5.7), m = (a, b, t) => a + (b - a) * t
  return m(m(m(c(0, 0, 0), c(1, 0, 0), u), m(c(0, 1, 0), c(1, 1, 0), u), v), m(m(c(0, 0, 1), c(1, 0, 1), u), m(c(0, 1, 1), c(1, 1, 1), u), v), w) - 0.5 }
/** Un pezzo di neve rotta: basso, storto, coi grumi saldati e senza spigoli vivi, mai uguale; sotto è piatto e sta nel manto. Usato anche dai vialetti (appoggio.js). */
export function blocco(seme, giri = 1) {
  const nudo = new THREE.IcosahedronGeometry(1, giri); nudo.deleteAttribute('uv'); nudo.deleteAttribute('normal'); const g = mergeVertices(nudo, 1e-3), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], r = 0.94 + 0.62 * gobba(x * 1.25 + 7, y * 1.25 + 7, z * 1.25 + 7, seme) + 0.34 * gobba(x * 2.9 + 5, y * 2.9 + 5, z * 2.9 + 5, seme + 4) + (giri > 2 ? 0.14 * gobba(x * 6.1 + 5, y * 6.1 + 5, z * 6.1 + 5, seme + 9) : 0), h = y * r
    p.setXYZ(i, x * r * (1.12 + 0.12 * Math.sin(seme * 2)), h < -0.2 ? -0.2 - (h + 0.2) * 0.15 : h * 0.66 - 0.068 * (h + 0.2) / 1.2, z * r * 0.94)
  }
  g.computeVertexNormals(); return g
}

/** Una zolla spaccata: facce tagliate a caso con gli spigoli già sbriciolati, come la crosta che la lama rovescia. */
export function zolla(seme) {
  const nudo = new THREE.IcosahedronGeometry(1, 3); nudo.deleteAttribute('uv'); nudo.deleteAttribute('normal'); const g = mergeVertices(nudo, 1e-3), p = g.attributes.position, piani = Array.from({ length: 9 }, (_, i) => { const a = caso(seme, i) * 6.283, y = caso(seme, i + 20) * 2 - 1, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a), 0.42 + 0.34 * caso(seme, i + 40)] })
  for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); let k = 1; for (const [x, y, z, h] of piani) { const d = V.x * x + V.y * y + V.z * z; if (d > h) k = Math.min(k, h / d) } const m = 1 + 0.15 * (caso(i, seme) - 0.5) + 0.10 * Math.sin(V.x * 5 + seme) * Math.sin(V.z * 6 + V.y * 4); V.multiplyScalar(k * m); p.setXYZ(i, V.x * 1.15, V.y * 0.8, V.z * 0.95) }
  g.computeVertexNormals(); return g
}

const QUANTI = 1500, RAGGIO = 34
/** I pezzi caduti ai piedi degli argini, solo attorno a chi guarda, e l'argine stesso (argine-strada.js). `passo` li riceve da strade.js un tratto per volta. */
export class Grumi {
  constructor(gruppo, materiale) { this.gruppo = gruppo; this.celle = new Map(); this.da = [1e9, 1e9]; this.materiale = materiale; this.n = 0; this.argini = new Argini(gruppo, materiale) }
  /** Un punto del ciglio: P = profilo [[metri dal ciglio, altezza]…], n = verso fuori. `prima` è il punto accanto. */
  passo(a, b) { const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, k = Math.floor(x / 16) * 8192 + Math.floor(z / 16); let c = this.celle.get(k); if (!c) this.celle.set(k, (c = [])); c.push([a, b, this.n++]) }
  monta() {
    this.maglie = [1, 2, 3].map((s) => { const g = zolla(s * 5.3); const n = g.attributes.position.count, u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { u[i * 2] = 0.86; u[i * 2 + 1] = 0.3 } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3))
      const m = new THREE.InstancedMesh(g, this.materiale, QUANTI / 3); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(QUANTI), 3); m.count = 0; m.receiveShadow = m.castShadow = m.userData.paese = true; this.gruppo.add(serieNelCampo([m], { ordina: true })[0]); return m })
  }
  aggiorna(x, z) {
    this.argini.aggiorna(x, z, this.celle)
    if (Math.hypot(x - this.da[0], z - this.da[1]) < 6 && this.come === qualita.livello) return; this.da = [x, z]; this.come = qualita.livello
    const quanti = Math.min(1.3, (qualita.ora.paese ?? 15) / 22); if (!this.maglie) { let c = false; for (let i = -3; i <= 3 && !c; i++) for (let j = -3; j <= 3 && !c; j++) c = this.celle.has((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j); if (!c) return; this.monta() }
    const L = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const [a, b, n] of this.celle.get((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j) ?? []) {
      const lon = Math.hypot((a.x + b.x) / 2 - x, (a.z + b.z) / 2 - z); if (lon > RAGGIO) continue
      const quant = Math.round(Math.hypot(b.x - a.x, b.z - a.z) * 26 * quanti * (1 - 0.75 * lon / RAGGIO)), vivo = Math.min(a.vivo ?? 1, b.vivo ?? 1)
      for (let k = 0; k < quant; k++) {
        const s = n * 13.7 + k, r = caso(s, 2), fitto = caso(Math.floor(n * 1.7 + caso(s, 1) * 1.7), 9); if (caso(s, 3) > (0.18 + 0.82 * fitto) * vivo) continue
        // un pezzo su due sta al piede della parete, gli altri sono rotolati sull'asfalto o rimasti in cima; più lontano è rotolato, più è piccolo
        const giu = r < 0.5, via = r > 0.84, u = giu ? -0.05 + 0.13 * caso(s, 13) : via ? 0.25 + 0.5 * caso(s, 13) : -0.06 - 0.75 * caso(s, 13) ** 2.2, g = giu ? 0.014 + 0.095 * caso(s, 4) ** 4 : via ? 0.02 + 0.05 * caso(s, 4) ** 2 : 0.008 + 0.045 * caso(s, 4) ** 5 * (1 + u)
        if (g < lon * 0.0016 || (FERMI[a.t] && u > FERMI[a.t])) continue
        sullArgine(a, b, caso(s, 1), u, V); L.push([lon - g * 60, V.x, V.y + g * (u < 0 ? 0.42 : 0.22), V.z, g, s, giu ? 0.7 : via ? 0.15 : 0.9])
      }
    }
    if (L.length > QUANTI) { L.sort((a, b) => a[0] - b[0]); L.length = QUANTI }
    const conta = [0, 0, 0]; for (const [, X, Y, Z, g, s, sporco] of L) { const m = Math.floor(caso(s, 5) * 3); if (conta[m] >= QUANTI / 3) continue; const o = this.maglie[m], i = conta[m]++; E.set((caso(s, 6) - 0.5) * 0.9, caso(s, 7) * 6.28, (caso(s, 8) - 0.5) * 0.9); o.setMatrixAt(i, T.compose(V.set(X, Y, Z), K.setFromEuler(E), W.set(g * (0.8 + 0.7 * caso(s, 10)), g * (0.6 + 0.4 * caso(s, 11)), g))); const l = 1 - sporco * 0.42 * caso(s, 12); o.setColorAt(i, C.setRGB(l, l * 0.985, l * 0.96)) }
    this.maglie.forEach((o, i) => { o.count = conta[i]; o.visible = conta[i] > 0; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true })
  }
}
const FERMI = { valle: 0.42, monte: 0.55 } // davanti ai muri non c'è altro posto
const E = new THREE.Euler(), T = new THREE.Matrix4(), V = new THREE.Vector3(), W = new THREE.Vector3(), K = new THREE.Quaternion(), C = new THREE.Color()
