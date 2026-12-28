// Un materiale solo per sci, tavole, attacchi, scarponi e bastoni: di che cosa è fatto ogni pezzo lo dice `strato.x` (COSA in attrezzi-forme.js).
// Così un attrezzo intero è una chiamata di disegno sola, e da vicino ha vernice con lo smalto, carbonio, acciaio spazzolato, soletta strutturata,
// fianco a strati, cuciture, graffi e neve attaccata. I particolari fini svaniscono con la distanza: da lontano costa come un materiale semplice.
import * as THREE from 'three'
import { BORDI } from './paesaggio-misure.js'
import { sottraiMarca, materialeAttacco, finituraAttacco, neveAttacco } from './attacchi-materia.js'

let usura = null
/** La trama comune (512², si ripete): R graffi, G chiazze per la neve, B righe fini della spazzolatura, A grana. */
export function tramaUsura() {
  if (usura) return usura
  const n = 512, D = new Uint8Array(n * n * 4), G = new Float32Array(n * n); let s = 7; const c = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const rum = (k) => { const g = Float32Array.from({ length: k * k }, c); return (x, y) => { const u = x / n * k, v = y / n * k, i = u | 0, j = v | 0, f = u - i, h = v - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h), q = (p, r) => g[(r % k) * k + p % k]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b } }
  // graffi: lunghi e sottili, a mazzetti, quasi sempre di traverso (l'altro sci che ci passa sopra)
  for (let m = 0; m < 90; m++) { const x0 = c() * n, y0 = c() * n, a0 = (c() - 0.5) * 1.5; for (let q = 0, k = 1 + (c() * 5 | 0); q < k; q++) { const L = 14 + 120 * c() ** 2, a = a0 + (c() - 0.5) * 0.3, f = 0.25 + 0.75 * c(), x1 = x0 + (c() - 0.5) * 30, y1 = y0 + (c() - 0.5) * 30, pieg = (c() - 0.5) * 0.004; for (let t = 0; t < L; t += 0.5) { const an = a + pieg * t, i = Math.round(x1 + Math.cos(an) * t) & (n - 1), j = Math.round(y1 + Math.sin(an) * t) & (n - 1), v = f * Math.sin(Math.PI * t / L) ** 0.4; G[j * n + i] = Math.max(G[j * n + i], v) } } }
  const a = rum(9), b = rum(23), d = rum(61), e = rum(170), riga = Float32Array.from({ length: n }, c)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4; D[o] = 255 * G[j * n + i]; D[o + 1] = 255 * Math.min(1, Math.max(0, (0.42 * a(i, j) + 0.28 * b(i, j) + 0.18 * d(i, j) + 0.12 * e(i, j) - 0.2) / 0.6)); D[o + 2] = 255 * (0.65 * riga[i] + 0.35 * e(i, j)); D[o + 3] = 255 * c() }
  usura = new THREE.DataTexture(D, n, n); usura.wrapS = usura.wrapT = THREE.RepeatWrapping; usura.magFilter = THREE.LinearFilter; usura.minFilter = THREE.LinearMipmapLinearFilter; usura.generateMipmaps = true; usura.anisotropy = 4; usura.needsUpdate = true
  return usura
}

const sost = (s, dove, che) => { if (!s.includes(dove)) throw new Error('[attrezzi] manca ' + dove); return s.replace(dove, () => che) }
/** Con le scritte il foglio non può stare in `map`: per le ombre three taglierebbe lo scarpone dove il foglio è trasparente. Sta in userData.U.uScritte. */
let pieno = null
const foglioPieno = () => { if (!pieno) { pieno = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); pieno.needsUpdate = true } return pieno }
/** map: la grafica (metà sinistra dorso, metà destra soletta; dove è trasparente si vede il carbonio). neve e consumo: 0..1, si cambiano al volo in userData. */
export function materiaAttrezzi(map, { neve = 0.12, consumo = 0.5, scritte = false } = {}) { // scritte: ha stampe ritagliate, coi bordi sfumati (scarponi)
  const m = new THREE.MeshPhysicalMaterial({ map: scritte ? foglioPieno() : map, vertexColors: true, roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.07, side: THREE.DoubleSide, shadowSide: THREE.BackSide, ...(scritte ? BORDI : null) }), U = m.userData.U = { uUsura: { value: tramaUsura() }, uNeve: { value: neve }, uConsumo: { value: consumo }, uSciolta: { value: 0 }, uSnodo: { value: new THREE.Vector3() }, uPieghe: { value: 0.25 }, uScritte: { value: scritte ? map : null } } // pieghe: quanto è flessa la caviglia dello scarpone morbido (0..1)
  m.userData.alleggerisci = true // sciatore.js: ai telefoni deboli toglie smalto e particolari (define LEGGERA)
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = sost(sost(s.vertexShader, '#include <common>', '#include <common>\nattribute vec2 strato; varying vec2 vStr; varying vec3 vO, vNo;'), '#include <begin_vertex>', '#include <begin_vertex>\nvStr=strato; vO=position; vNo=normal;')
    let f = sost(s.fragmentShader, '#include <common>', `#include <common>
      varying vec2 vStr; varying vec3 vO, vNo; uniform sampler2D uUsura, uScritte; uniform float uPassoStampa; uniform vec3 uSnodo; uniform float uNeve, uConsumo, uPieghe, uSciolta; float casoG(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5); } float grumoN(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.); return mix(mix(mix(casoG(i),casoG(i+e.yxx),f.x),mix(casoG(i+e.xyx),casoG(i+e.yyx),f.x),f.y),mix(mix(casoG(i+e.xxy),casoG(i+e.yxy),f.x),mix(casoG(i+e.xyy),casoG(i+e.yyy),f.x),f.y),f.z); } // sciolta: quant'è bagnato, dopo che la neve si è sciolta
      float gRuv=.4, gMet=0., gSma=0., gNeve=0.; vec2 gPende=vec2(0.); // pende: quanto la superficie si inclina di lato (x) e per lungo (z)`)
    f = sost(f, '#include <map_fragment>', '')
    f = sost(f, '#include <color_fragment>', `
      float copre=1.; int cosa=int(vStr.x+.5); float dst=length(vViewPosition), q=vStr.y; vec3 an=abs(vNo), base=vColor.rgb;
      ${sottraiMarca}
      vec2 p=an.y>.55?vO.xz:an.x>.6?vec2(vO.y,vO.z):vec2(vO.x,vO.y); // la faccia più piatta, in metri
      
      #ifdef ATTREZZI_OPACHI
      // Solo dorso e soletta usano l'atlante. Il resto usa il colore
      // del vertice. Le derivate restano fuori dal ramo divergente.
      vec2 uvDx=dFdx(vMapUv)*(1.-uPassoStampa), uvDy=dFdy(vMapUv)*(1.-uPassoStampa);
      vec4 disegno=vec4(1.);
      if(cosa==0||cosa==3) disegno=textureGrad(map,vMapUv,uvDx,uvDy);
      #elif defined(ALPHA_TO_COVERAGE)
      vec4 disegno=texture2D(uScritte,vMapUv);
      #else
      vec4 disegno=texture2D(map,vMapUv);
      #endif
      float netto=max(fwidth(disegno.a),.02); if(cosa==0||cosa==3) base*=disegno.rgb;
      #ifdef LEGGERA
        float vic=0.; vec4 us=vec4(0.,.5,.5,.5);
      #else
        float vic=1.-smoothstep(1.6,5.,dst); vec4 us=texture2D(uUsura,p*(cosa==4 || cosa==5 ? 7.5 : cosa==10 ? 6.3 : 2.7));
      #endif
      if(cosa==0){ // dorso: stampa sotto lo smalto
        gRuv=.34; gSma=1.;
        #ifndef LEGGERA
        if(vic>0.){ // la stampa è a strati: fondo satinato, inchiostro lucido sopra con il suo gradino, e sotto lo smalto si intravede la fibra
          vec2 pt=1.4/vec2(textureSize(map,0)); vec3 lm=vec3(.3,.55,.15); float l0=dot(disegno.rgb,lm), inch=smoothstep(.05,.30,l0);
          gPende+=vec2(dot(texture2D(map,vMapUv+vec2(pt.x,0.)).rgb,lm)-l0,l0-dot(texture2D(map,vMapUv+vec2(0.,pt.y)).rgb,lm))*.55*vic; gRuv=mix(gRuv,mix(.52,.27,inch),vic); gSma=mix(gSma,mix(.42,1.,inch),vic);
          vec2 fb=vec2(vO.x+vO.z,vO.x-vO.z)*620., fq=fwidth(fb); base*=1.+.075*(1.-smoothstep(.3,.9,max(fq.x,fq.y)))*sin(fb.x*6.2832)*sin(fb.y*6.2832)*(1.-inch*.6); }
        if(disegno.a<.9){ // carbonio a spina: i fili di traverso e quelli lunghi prendono la luce in due momenti diversi
          vec2 c=vO.xz*vec2(430.), w=fwidth(c); float fa=1.-smoothstep(.25,.7,max(w.x,w.y)), sp=mod(floor(c.x)+floor(c.y),4.)<2.?1.:0.; vec2 u=fract(c)-.5;
          base=mix(vec3(.035,.037,.041),mix(vec3(.02),vec3(.075,.08,.088),sp)*(1.15-.9*abs(sp>.5?u.x:u.y)),fa); gRuv=.36; gMet=.35; gPende=(sp>.5?vec2(u.x*.55,0.):vec2(0.,u.y*.55))*fa; }
        float orlo=smoothstep(.55,1.,q), estremi=smoothstep(.35,.9,abs(vO.z)), lungo=texture2D(uUsura,vec2(vO.x*2.3+.41,vO.z*.23+.3)).r, gr=min(1.,max(us.r*(.35+.65*max(orlo,estremi)),lungo*.55*smoothstep(.2,.8,q))*vic*uConsumo*1.35); // di traverso l'altro sci, per lungo la neve ghiacciata
        base=mix(base,base*.45+.16,gr); gRuv+=.3*gr; gSma-=.75*gr;
        float gu=texture2D(uUsura,vec2(vO.z*3.1,vO.x*9.)).g*.62+us.g*.38, sc=smoothstep(.020,.001,abs(vO.x)*(1.-q)/max(q,.2))*smoothstep(.3,.5,q)*(.55+.45*estremi)*uConsumo*vic, manca=smoothstep(.60,.63,gu*.72+sc*.62), sotto=smoothstep(.68,.71,gu*.72+sc*.62); // il bordo sbeccato: prima salta lo smalto, poi la stampa, e si vede il foglio di alluminio
        base=mix(base,base*.55+.22,manca*.8); base=mix(base,vec3(.55,.56,.58)*(.85+.3*us.b),sotto); gMet=max(gMet,sotto*.7); gRuv=mix(gRuv,.42,max(manca*.5,sotto)); gSma-=manca*.75;
        #endif
      } else if(cosa==1){ // fianco: ABS chiuso fra due fogli di metallo e la gomma sopra la lamina
        gRuv=.4; gSma=.55; float aa=fwidth(q)+.02;
        vec3 fogli=mix(vec3(.05),vec3(.55,.57,.6),smoothstep(.10-aa,.10,q)); base=mix(fogli,base,smoothstep(.17-aa,.17,q)); base=mix(base,vec3(.6,.62,.65),smoothstep(.80-aa,.80,q)*(1.-smoothstep(.87,.87+aa,q))); base=mix(base,base*.72,smoothstep(.87,.87+aa,q)); base*=.94+.12*us.b*vic; base=mix(base,base*.6+.12,us.r*vic*uConsumo);
      } else if(cosa==2){ // lamina d'acciaio, passata con la lima
        gMet=1.; gRuv=.17+.2*us.b*vic; base=vec3(.80,.82,.85)*(1.-.22*us.r*vic); gPende=vec2(us.b-.5,(us.a-.5)*.35)*.22*vic;
      } else if(cosa==3){ // soletta: sinterizzata, strutturata e sciolinata
        gRuv=.33; gSma=.25;
        #ifndef LEGGERA
        float bordi=smoothstep(.70,1.,q), c=(vO.x+vO.z*.035)*950., fa=1.-smoothstep(.3,1.2,fwidth(c)); gPende.x=sin(c*6.2832)*.16*fa; vec4 lu=texture2D(uUsura,vec2(vO.x*7.,vO.z*.5)); gRuv+=.22*(lu.b-.4)*vic; base=mix(base,base*.8+.05,(lu.r*.7+lu.g*.16)*vic*uConsumo);
        float cera=smoothstep(.42,.72,texture2D(uUsura,vec2(vO.x*2.1,vO.z*.36+.17)).g+.22*(lu.b-.5)); float passa=smoothstep(.35,.8,texture2D(uUsura,vec2(vO.x*13.,vO.z*.21)).b); base=mix(base,base*.80+vec3(.115,.12,.128),cera*(.45+.55*passa)*vic); gRuv+=.24*cera*vic; gSma+=.45*(1.-cera)*vic; // sciolina: velata dov'è rimasta, lucida dove la neve l'ha tirata
        base=mix(base,base*.62+.20,bordi*smoothstep(.25,.7,lu.g*.6+us.a*.4)*uConsumo*vic*1.3); // lungo le lamine la soletta è secca e grigia
        #endif
      } else if(attacco&&((cosa>=4&&cosa<=7)||cosa==11)){
        ${materialeAttacco}
      } else if(cosa==4){ gRuv=.56+.12*(us.a-.5)*vic; gSma=.06; base*=.95+.1*us.g*vic; base=mix(base,base+.10,us.r*vic*uConsumo*.42); // plastica caricata vetro
      } else if(cosa==5){ gRuv=.3; gMet=.3; gSma=.8; float gr=us.r*vic*uConsumo; base=mix(base,vec3(.6),gr*.27); gRuv+=.2*gr;
      } else if(cosa==6){ gRuv=.92; base*=.86+.28*us.g*vic+.0;
      } else if(cosa==7){ gMet=1.; gRuv=.2+.22*us.b*vic; base*=1.-.25*us.r*vic; gPende=vec2(us.b-.5)*.12*vic;
      } else if(cosa==8){ // nastro e imbottitura: trama e cuciture lungo i bordi
        gRuv=.92;
        #ifndef LEGGERA
        vec2 t=vMapUv*vec2(620.); float fa=vic*(1.-smoothstep(.4,1.2,max(fwidth(t.x),fwidth(t.y)))); base*=1.-.22*fa*(mod(floor(t.x)+floor(t.y),2.));
        float cu=smoothstep(.05,.02,abs(abs(q)-.74)), pt=smoothstep(.12,.2,abs(fract((vMapUv.x+vMapUv.y)*190.)-.5)*1.2); base=mix(base,mix(base*.5,base*1.7+.13,pt),cu*vic*.8); gPende.x-=sign(q)*cu*.25*vic;
        #endif
      } else if(cosa==9){ gRuv=.66; float g=us.g*.6+us.a*.4; base*=mix(1.,.8+.4*g,vic); gPende=(vec2(us.a,us.g)-.5)*.30*vic; base=mix(base,base*1.5+.03,us.r*vic*uConsumo*.8); // pelle: grana, graffi chiari, impuntura vicino al bordo
        #ifndef LEGGERA
        float cu=smoothstep(.05,.02,abs(abs(q)-.74)), pt=smoothstep(.12,.2,abs(fract((vMapUv.x+vMapUv.y)*190.)-.5)*1.2); base=mix(base,mix(base*.45,base*1.6+.16,pt),cu*vic*.85); gPende.x+=cu*.2*vic;
        #endif
      } else if(cosa==10){ // guscio dello scarpone: plastica lucida, segnata in punta, sul tallone e in basso
        gRuv=.31; gSma=.6; float basso=1.-smoothstep(.06,.15,vO.y), urti=clamp(basso+smoothstep(.10,.17,abs(vO.z)),0.,1.), gr=us.r*vic*uConsumo*(.3+1.*urti); float lu=dot(base,vec3(.3,.6,.1)); base=mix(base,lu>.4?base*.42:base*.7+.2,gr); base*=1.-.16*basso*us.g*vic; gRuv+=.3*gr; gSma*=1.-.7*gr;
      #ifndef ATTREZZI_OPACHI
      } else if(cosa==12){ copre=clamp((disegno.a-.5)/netto+.5,0.,1.); // il bordo è largo un pixel sullo schermo, a qualunque distanza
        #ifdef ALPHA_TO_COVERAGE
        if(copre<.02) discard;
        #else
        if(copre<.5) discard;
        #endif
        if(vColor.r+vColor.g+vColor.b>2.99) base=disegno.rgb/max(disegno.a,.5); // l'inchiostro è il colore del pezzo; se manca, quello del foglio
         gRuv=.45; gSma=.3; base=mix(base,base*.6+.1,us.r*vic*uConsumo);
      #endif
      } else if(cosa==13){ gRuv=.85; float h=vMapUv.x*7.+vMapUv.y*2.; base*=.72+.28*mix(1.,abs(sin(h*22.))*.6+.4*abs(cos(vMapUv.x*160.-vMapUv.y*6.283)),vic); // laccio intrecciato
      } else { gRuv=.12; gSma=1.; float t=fract(vO.z*420.); base*=.82+.18*step(.35,t); }
      ${finituraAttacco}
      if(!attacco&&(cosa==8||cosa==9||cosa==4)&&uPieghe>.0){ float s=vO.y+.47*vO.z, g=exp(-pow((s-.166)/.032,2.))*(.4+.6*smoothstep(.07,-.01,vO.z))*uPieghe, f=(s+.012*sin(vO.x*55.+vO.z*30.))*265.; gPende.y+=g*.85*cos(f); base*=1.-g*.34*smoothstep(.1,1.,-sin(f)); } // la caviglia che si piega
      #ifndef LEGGERA
      if(uNeve>.01&&cosa!=2&&cosa!=3){ // la neve resta sui piani: attorno agli attacchi, sul dorso, nelle gole
        float su=smoothstep(.35,.8,vNo.y), dove=cosa==0?(.5+.5*smoothstep(.62,.25,abs(vO.z)))*(.72+.28*smoothstep(1.,.4,q)):cosa==1?.0:.62, ch=us.g*.72+texture2D(uUsura,p*8.3).g*.28; float serve=1.-min(uNeve,.8)*dove*mix(.25,1.,su);
        ${neveAttacco}
        if(uSnodo.z>0.){ // pressata nello snodo, nella fessura fra guscio e gambale e sotto le leve
          float rs=length(vO.yz-uSnodo.xy), fe=vO.y-(uSnodo.x-.022+.30*(uSnodo.y-vO.z)); serve-=min(.62,.25+1.1*uNeve)*max(exp(-pow((rs-.0195)/.0042,2.))*step(.03,abs(vO.x)),exp(-pow(fe/.0065,2.))*smoothstep(-.09,.0,vO.z)*.85); } gNeve=smoothstep(serve,serve+.13,ch)*step(.001,uNeve);
        if(vic>0.&&uSciolta+uNeve>.02&&su>0.){ // si scioglie: orlo bagnato attorno alle chiazze, e gocce sul resto
          float bagna=max(smoothstep(serve-.16,serve,ch)*step(.01,uNeve)*.8,uSciolta*smoothstep(.25,.6,us.g))*su*(1.-gNeve)*vic; vec2 gc=p*190., gi=floor(gc); float h1=fract(sin(dot(gi,vec2(127.1,311.7)))*43758.5453), h2=fract(h1*57.31), r=.10+.32*h2*h2; vec2 gd=fract(gc)-.5-(vec2(h2,fract(h1*91.7))-.5)*(.9-2.*r)*.9;
          float gg=(1.-smoothstep(r*.82,r,length(gd)))*step(h1,(uSciolta*.62+bagna*.35)*su)*(1.-gNeve)*(1.-smoothstep(.25,.7,max(fwidth(gc.x),fwidth(gc.y))));
          base*=1.-.28*bagna; gRuv=mix(gRuv,.16,bagna); gSma=max(gSma,bagna); gPende+=gd/r*.75*gg; base=mix(base,base*.78+.03,gg); gRuv=mix(gRuv,.06,gg); gSma=max(gSma,gg); gMet*=1.-gg; }
        base=mix(base,vec3(.80,.85,.94)*(.92+.14*us.a),gNeve); gRuv=mix(gRuv,.9,gNeve); gMet*=1.-gNeve; gSma*=1.-gNeve; gPende=mix(gPende,(vec2(us.a,us.g)-.5)*.5*vic,gNeve); }
      #else
        base=mix(base,vec3(.80,.85,.94),smoothstep(.35,.8,vNo.y)*uNeve*.45*(cosa==2||cosa==3?0.:1.));
      #endif
      if(uNeve>.81&&cosa!=3){ // oltre 0,8: lo scarpone è affondato nella fresca, e la neve gli resta pressata addosso a grumi, su tutti i lati
        vec3 o=vO*31.; float g1=grumoN(o), g2=grumoN(o*3.3+5.), g3=grumoN(o*9.7+9.), k=(uNeve-.8)*2.38, n=smoothstep(-.08,.1,.4*g1+.34*g2+.26*g3-(.86-(.42+.12*smoothstep(-.2,.7,vNo.y))*k)); n=max(n,.5*k*smoothstep(.35,.8,.5*g2+.5*g3));
        base=mix(base,vec3(.80,.85,.94)*(.84+.12*g2+.1*g3),n); gRuv=mix(gRuv,.95,n); gMet*=1.-n; gSma*=1.-n; gPende*=1.-n; }
      gSma=clamp(gSma,0.,1.); diffuseColor=vec4(base,opacity*copre);`)
    f = sost(f, '#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gRuv,.08,1.);'); f = sost(f, '#include <metalnessmap_fragment>', 'float metalnessFactor=gMet;')
    f = sost(f, '#include <normal_fragment_maps>', `#ifndef LEGGERA
      if(dot(gPende,gPende)>1e-6){ // si inclina nel verso di x e z dell'attrezzo, qualunque sia la posa
        vec3 e0=dFdx(-vViewPosition), e1=dFdy(-vViewPosition), a=cross(e1,normal), b=cross(normal,e0); vec2 s0=dFdx(vO.xz), s1=dFdy(vO.xz); if(an.y<=.55){ s0=dFdx(p); s1=dFdy(p); }
        vec3 T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float dd=max(dot(T,T),dot(B,B)); if(dd>0.){ dd=inversesqrt(dd); normal=normalize(normal+(T*gPende.x+B*gPende.y)*dd); } }
      #endif`)
    f = sost(f, '#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      #ifdef USE_CLEARCOAT
        material.clearcoat*=gSma; material.clearcoatRoughness=min(1.,material.clearcoatRoughness+.25*(1.-gSma));
      #endif`)
    s.fragmentShader = f
  }
  m.customProgramCacheKey = () => 'attrezzi'; return m
}
