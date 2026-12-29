// Il bordo delle strade da vicino: la poltiglia, il bagnato, la ghiaia e la neve sporca le disegna lo shader (CIGLIO_COLORE,
// CIGLIO_RILIEVO, usati da strade.js), i grumi che lo spazzaneve lascia ai piedi del mucchio sono pezzi veri (`Grumi`, attorno a chi guarda).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { qualita } from './qualita.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** `zolle_`: la neve rotta della lama, a gobbe tonde di tre misure (0-1, basso nei solchi). Vuole `ng` e `hg` (strade.js). */
export const GRUMI_GLSL = `float zolle_(vec3 p,float fini){ vec2 q=p.xz+vec2(p.y*.8,p.y*.6); vec2 w=q+(vec2(ng(q*1.7),ng(q.yx*1.7+9.))-.5)*.5; float a=ng(w*4.3), b=ng(w*9.7+5.), c=fini>.01?ng(w*23.):.5; a=smoothstep(.18,.72,a); b=smoothstep(.15,.8,b); return a*.52+b*.33+c*.15; }
  // ghiaino sparso: 0 niente, altrimenti quanto è chiaro il sassolino
  float ghiaia_(vec2 p,float quanta){ vec2 i=floor(p),f=fract(p); float k=hg(i+31.7); if(k>quanta) return 0.; vec2 o=vec2(hg(i+3.1),hg(i+8.7))*.5+.25-f; o.x*=.7+.7*hg(i+2.2); float r=.16+.2*hg(i+12.9); return (1.-smoothstep(r*.75,r,length(o)))*(.35+.65*hg(i+21.4)); }`

/** Dopo il colore dell'asfalto e della neve: `vMapUv.x` dice dove si è sul foglio di strade.js. Lascia `cgBagnato` alla rugosità e `cgAlto` al rilievo. */
export const CIGLIO_COLORE = `
  float cgBagnato=0., cgNeve=0.;
  { float dc=length(vViewPosition), u=vMapUv.x, w=u<.5?7.:4.5, sx=u<.5?(u-.015625)/.4375*7.:(u-.515625)/.21875*4.5; vec2 q=vPg.xz;
    if(u<.77){ float b=min(sx,w-sx); if(b<1.35){
      float lon=1.-smoothstep(30.,90.,dc), g1=ng(q*.55), g2=ng(q*2.3+7.), g3=ng(q*9.), g4=dc<14.?ng(q*31.):.5; vec4 pulita=texture2D(map,vec2(u<.5?.015625+(sx<3.5?1.0:6.0)/7.*.4375:.515625+(sx<2.25?.95:3.55)/4.5*.21875,vMapUv.y));
      vec3 asf=pulita.rgb*vColor.rgb*(1.+(g3-.5)*.12);
      if(u<.5){ float riga=(1.-smoothstep(.055,.075,abs(b-.42)))*smoothstep(.3,.62,g2*.5+g3*.35+.25); asf=mix(asf,vec3(.74,.75,.76),riga*.8); }
      float umido=(1.-smoothstep(.35,1.25,b+(g1-.5)*.9+(g2-.5)*.3)); asf*=mix(1.,.6,umido); cgBagnato=umido;
      // l'acqua che cola dal mucchio, in rivoli
      float rivo=(1.-smoothstep(.0,.16,abs(ng(q*vec2(.9,.9)+3.)-.5)))*umido*step(b,.95); asf*=1.-.22*rivo; cgBagnato=max(cgBagnato,rivo);
      // la poltiglia: grumi grigi e marroni fra le ruote e il mucchio
      float pol=smoothstep(.5,.6,g2*.42+g3*.3+g4*.12+(.62-b)*.55); vec3 cp=mix(vec3(.23,.215,.2),vec3(.56,.57,.59),smoothstep(.35,.8,g3*.6+g4*.4)); 
      float gh=dc<18.?ghiaia_(q*24.,(.03+.3*(1.-smoothstep(.1,.9,b))*g1*g1)*(1.-smoothstep(.9,1.3,b)))*(1.-smoothstep(9.,18.,dc)):0.;
      asf=mix(asf,mix(vec3(.2,.18,.16),vec3(.5,.47,.43),gh),step(.01,gh)*.85);
      asf=mix(asf,cp,pol*.85*lon); cgBagnato*=1.-.6*pol;
      // la neve, con l'orlo mangiato: netto da vicino, non un velo
      float largo=.10+.52*g1*g1+.16*(g2-.5)+.09*(g3-.5)+.035*(g4-.5), ns=smoothstep(-.012-dc*.0012,.012+dc*.0012,largo-b); float sporca=(1.-smoothstep(.0,.3,largo-b))*.55+.35*smoothstep(.45,.75,g2);
      vec3 cn=mix(vec3(.80,.835,.88),vec3(.40,.375,.35),clamp(sporca,0.,1.)*(.55+.45*g3)); cn=mix(cn,vec3(.3,.27,.24),step(.01,gh)*.5*gh); asf=mix(asf,cn,ns); cgBagnato*=1.-ns; cgNeve=ns;
      diffuseColor.rgb=mix(diffuseColor.rgb,asf,1.-smoothstep(1.,1.35,b)); } }
    else { float d=(u-.785)/.175*3.4, vic=1.-smoothstep(10.,26.,dc), t1=ng(q*1.1+vPg.y*2.), t2=ng(q*6.+vPg.y*7.), str=ng(vec2(vPg.y*26.+t1*3.,dot(q,vec2(.31,.27)))); cgNeve=1.;
      // il taglio della lama: strati scuri e chiari in basso, schizzi delle ruote, neve pulita in cima
      float basso=1.-smoothstep(.05,.55,d+(t1-.5)*.5), schizzo=smoothstep(.62,.85,t2*.5+t1*.5)*(1.-smoothstep(.4,1.8,d)); float sp=clamp(basso*(.12+.62*smoothstep(.35,.75,str))+schizzo*.3,0.,.75);
      vec3 pulita=mix(diffuseColor.rgb,vec3(.84,.87,.915)*vColor.rgb,.5); diffuseColor.rgb=mix(pulita,vec3(.43,.405,.38)*vColor.rgb,sp*.8);
      if(vic>.01){ float zo=zolle_(vPg,vic), rotta=1.-smoothstep(.5,1.9,d+(t1-.5)*.8); diffuseColor.rgb*=1.-vic*rotta*.34*(1.-smoothstep(.12,.55,zo)); float gh=ghiaia_(q*19.+vPg.y*9.,.07*basso)*(1.-smoothstep(5.,12.,dc)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.21,.18)*(1.+gh),step(.01,gh)*.8); } } }`
/** I piazzali d'inverno (senza foglio: il colore dei vertici dice solo quanta neve c'è): asfalto bagnato e salato, chiazze di neve pressata dall'orlo mangiato, ghiaino. */
export const PIAZZALE_COLORE = `
  { float dc=length(vViewPosition), quanta=clamp((diffuseColor.g-.24)/.34,0.,1.); vec2 q=vPg.xz; float da=1.-smoothstep(12.,45.,dc);
    float a1=ng(q*.21+5.), a2=ng(q*.9+11.), a3=mix(.5,ng(q*4.1),da), a4=dc<16.?ng(q*17.):.5;
    vec3 asf=vec3(.2,.203,.21)*(.82+.36*a1+(a3-.5)*.16); float umido=smoothstep(.46,.62,a1*.45+a2*.4+a3*.15); asf*=1.-.42*umido; asf=mix(asf,vec3(.43,.44,.455),(1.-umido)*smoothstep(.5,.85,a2*.6+a3*.4)*.45);
    // dove hanno raschiato resta un velo a strisce, poi le chiazze vere
    float neve=quanta*1.05+(a2-.5)*.75+(a1-.5)*.7+(a3-.5)*.4+(a4-.5)*.14, lama=ng(vec2(dot(q,vec2(.8,.6))*.35,dot(q,vec2(-.6,.8))*5.)); asf=mix(asf,vec3(.5,.52,.55),smoothstep(.32,.62,neve)*smoothstep(.45,.75,lama)*.6*da);
    float largo=.02+dc*.0016, ns=smoothstep(.62-largo,.62+largo,neve), sporca=smoothstep(.4,.8,a3*.5+a2*.5)*(1.-smoothstep(.7,1.1,neve)*.6);
    float gh=dc<18.?ghiaia_(q*22.,.05+.13*(1.-a1))*(1.-smoothstep(8.,18.,dc)):0.; asf=mix(asf,mix(vec3(.2,.18,.16),vec3(.5,.47,.43),gh),step(.01,gh)*.8);
    vec3 cn=mix(vec3(.78,.81,.855),vec3(.46,.44,.425),sporca*.8); cn=mix(cn,vec3(.3,.27,.24),step(.01,gh)*.35); pzBagnato=umido*(1.-ns); diffuseColor.rgb=mix(asf,cn,ns); }`
/** Nel rilievo della neve (l'altezza `hn` di strade.js): i grumi della lama, che si perdono salendo. */
export const CIGLIO_RILIEVO = `if(vMapUv.x>.77&&dg<26.){ float d=(vMapUv.x-.785)/.175*3.4; hn+=zolle_(vPg,1.-smoothstep(6.,14.,dg))*.13*(1.-smoothstep(.5,1.9,d+(ng(vPg.xz*1.1+vPg.y*2.)-.5)*.8))*(1.-smoothstep(12.,26.,dg)); }`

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

const QUANTI = 900, RAGGIO = 42
/** I grumi ai piedi dei mucchi, solo attorno a chi guarda. `passo` li riceve da strade.js un tratto per volta. */
export class Grumi {
  constructor(gruppo, materiale) { this.gruppo = gruppo; this.celle = new Map(); this.da = [1e9, 1e9]; this.materiale = materiale; this.n = 0 }
  /** Un punto del ciglio: P = profilo [[metri dal ciglio, altezza]…], n = verso fuori. `prima` è il punto accanto. */
  passo(a, b) { const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, k = Math.floor(x / 16) * 8192 + Math.floor(z / 16); let c = this.celle.get(k); if (!c) this.celle.set(k, (c = [])); c.push([a, b, this.n++]) }
  monta() {
    this.maglie = [1, 2, 3].map((s) => { const g = blocco(s, { leggera: 1, media: 2, alta: 2 }[qualita.nome] ?? 3); const n = g.attributes.position.count, u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { u[i * 2] = 0.86; u[i * 2 + 1] = 0.3 + 0.1 * caso(i, s) } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3))
      const m = new THREE.InstancedMesh(g, this.materiale, QUANTI / 3); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(QUANTI), 3); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; this.gruppo.add(m); return m })
  }
  aggiorna(x, z) {
    if (Math.hypot(x - this.da[0], z - this.da[1]) < 7 && this.come === qualita.livello) return; this.da = [x, z]; this.come = qualita.livello
    const quanti = Math.min(1.3, (qualita.ora.paese ?? 15) / 22); if (!this.maglie) { let c = false; for (let i = -3; i <= 3 && !c; i++) for (let j = -3; j <= 3 && !c; j++) c = this.celle.has((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j); if (!c) return; this.monta() }
    const R = RAGGIO * Math.min(1, 0.6 + quanti * 0.4), L = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const [a, b, n] of this.celle.get((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j) ?? []) {
      const lungo = Math.hypot(b.x - a.x, b.z - a.z), quant = Math.round(lungo * 3.4 * quanti)
      for (let k = 0; k < quant; k++) {
        const s = n * 13.7 + k, t = caso(s, 1), r = caso(s, 2), fitto = caso(Math.floor(n / 2), 9); if (caso(s, 3) > 0.35 + 0.65 * fitto) continue
        const d = a.da + (r < 0.6 ? 0.02 + 0.42 * r : -0.1 + 1.3 * (r - 0.55) ** 1.4 * 2)
        // Sul lato asfalto il banco termina 5 mm sotto il manto. Ripiega
        // gli sconfinamenti sul banco, senza accumularli tutti sulla cucitura.
        appoggio(a, b, t, Math.abs(d), V)
        const q = Math.hypot(V.x-x,V.z-z)
        if (q > R) continue
        const g = 0.025 + 0.12 * caso(s, 4) ** 3 + (r > 0.6 ? 0.02 : 0); if (q > R * 0.55 && g < 0.07) continue
        L.push([q, V.x, V.y + g * 0.12, V.z, g, s, Math.max(0, 1 - (d - a.da) / 0.9)])
      }
    }
    if (L.length > QUANTI) { L.sort((a, b) => a[0] - b[0]); L.length = QUANTI }
    const conta = [0, 0, 0]; for (const [, X, Y, Z, g, s, basso] of L) { const m = Math.floor(caso(s, 5) * 3); if (conta[m] >= QUANTI / 3) continue; const o = this.maglie[m], i = conta[m]++; E.set((caso(s, 6) - 0.5) * 0.9, caso(s, 7) * 6.28, (caso(s, 8) - 0.5) * 0.9); o.setMatrixAt(i, T.compose(V.set(X, Y, Z), K.setFromEuler(E), W.set(g * (0.8 + 0.6 * caso(s, 10)), g * (0.7 + 0.4 * caso(s, 11)), g))); const l = 1 - basso * 0.5 * caso(s, 12) ** 1.5; o.setColorAt(i, C.setRGB(l, l * 0.985, l * 0.96)) }
    this.maglie.forEach((o, i) => { o.count = conta[i]; o.visible = conta[i] > 0; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true })
  }
}
const E = new THREE.Euler(), T = new THREE.Matrix4(), V = new THREE.Vector3(), W = new THREE.Vector3(), K = new THREE.Quaternion(), C = new THREE.Color()

// Tela.faccia in strade.js divide la fascia sulla diagonale A[i] → B[i+1].
// Alla sezione t, prima di quella diagonale sale soltanto B, dopo sale A.
// Usare gli stessi pesi anche in pianta tiene il grumo sulla curva.
function appoggio(a, b, t, d, punto) {
  const A = a.P, B = b.P, u = 1-t
  // Anche sul profilo corto a valle, prima del parapetto, evita una fila
  // di grumi tutti coincidenti con l’ultimo vertice della sezione.
  const fine = u*A[A.length-1][0] + t*B[B.length-1][0]
  const limite = fine-.10 // il cappello del parapetto sporge fino a 0,52 m
  if (d>limite) d = 2*limite-d
  let i = 0
  while (i+2<A.length && d>u*A[i+1][0]+t*B[i+1][0]) i++
  const [ax,ay] = A[i], [bx,by] = B[i]
  const [cx,cy] = A[i+1], [dx,dy] = B[i+1]
  const scarto = d-(u*ax+t*dx)
  const fa = Math.min(u,Math.max(0,scarto/(cx-ax)))
  const fb = Math.max(0,Math.min(t,t+scarto/(dx-bx)))
  const da = u*ax + fa*(cx-ax), db = t*bx + fb*(dx-bx)
  punto.set(
    u*a.x + t*b.x + da*a.nx + db*b.nx,
    u*(a.y+ay) + t*(b.y+by) + fa*(cy-ay) + fb*(dy-by),
    u*a.z + t*b.z + da*a.nz + db*b.nz
  )
}
