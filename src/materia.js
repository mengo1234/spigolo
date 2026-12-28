// Una materia sola per tutto il corpo di una stazione: metallo, ruvidezza e genere stanno sui vertici («mat»), la direzione del pezzo e la sua
// tinta a caso pure («fibra»). Così vernice, zinco, cemento, legno e sasso si disegnano in una volta e ognuno è vissuto a modo suo:
// venature lungo l'asse e un tono per ogni tavola, calcestruzzo con i segni dei casseri e le colature, zinco a fiori, vernice con lo sporco che cola.
import { GLSL_NEVE_SOPRA, conNeveSopra, luccica } from './neve-sopra.js'
import * as THREE from 'three'
import { brucia, GLSL_ARSO, GLSL_ARSO_COLORE } from './arso.js'

export const GENERE = { vernice: 0, zinco: 1, cemento: 2, legno: 3, sasso: 4, luce: 5, liscio: 6, stoffa: 7, intonaco: 8 }
/** Per ogni classe: [metallo, ruvidezza, genere, quanta neve ci si posa, si vede da due lati]. */
export const CLASSE = {
  lucido: [0.15, 0.34, 0, 1, true], metallo: [0.6, 0.42, 1, 1], opaco: [0, 0.88, 6, 1], cemento: [0, 0.9, 2, 1], intonaco: [0, 0.92, 8, 1], legno: [0, 0.86, 3, 1], asse: [0, 0.86, 3, 0],
  lucidoD: [0.15, 0.34, 0, 0, true], metalloD: [0.6, 0.42, 1, 0], opacoD: [0, 0.88, 6, 0], cementoD: [0, 0.9, 2, 0], // al chiuso: la neve non ci arriva
  sasso: [0, 1, 4, 1], roccia: [0, 1, 4, 1], manto: [0, 0.93, 9, 0], luce: [0, 0.6, 5, 0], acqua: [0.3, 0.14, 6, 0], stoffa: [0, 0.75, 7, 1, true],
}
// le stesse cose in una stanza con la luce accesa: di giorno uguali, di sera si rischiarano da sole (il quarto in più nel genere)
for (const k of ['lucido', 'metallo', 'opaco', 'cemento', 'legno', 'intonaco', 'stoffa']) { const [m, r, g, , due] = CLASSE[k]; CLASSE[k + 'S'] = [m, r, g + 0.25, 0, due] }
CLASSE.lucidoL = [0.15, 0.34, 0.375, 1, true] // le lettere scatolate delle insegne: di sera accese da dentro
const lungo = new THREE.Vector3(), caso = (n) => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v) }
let pezzo = 0
/** Scrive classe e direzione su un pezzo già posato; `asse` = 0, 1, 2 (la x, y o z del pezzo prima di girarlo), `giro` la sua rotazione. */
export function vesti(g, classe, asse = 1, giro = null) {
  const [m, r, k, neve] = CLASSE[classe], n = g.attributes.position.count, M = new Uint8Array(n * 4), F = new Int8Array(n * 4), seme = Math.round((caso(++pezzo) * 2 - 1) * 127)
  lungo.set(+(asse === 0), +(asse === 1), +(asse === 2)); if (giro) lungo.applyQuaternion(giro)
  for (let i = 0; i < n * 4; i += 4) { M[i] = m * 255; M[i + 1] = r * 255; M[i + 2] = k * 16; M[i + 3] = neve * 255; F[i] = lungo.x * 127; F[i + 1] = lungo.y * 127; F[i + 2] = lungo.z * 127; F[i + 3] = seme }
  g.setAttribute('mat', new THREE.BufferAttribute(M, 4, true)); g.setAttribute('fibra', new THREE.BufferAttribute(F, 4, true)); if (classe === 'sasso') g.computeVertexNormals(); return g
}

const fatti = new Map()
/** `due`: si vede anche il rovescio (gusci, teli). `ao`: ha già l'ombra negli angoli calcolata sui vertici (ombre.js). */
let prima = true
export function provaMateria(vecchia) {
  const era = prima
  if (prima !== vecchia) { prima = vecchia; for (const m of fatti.values()) m.needsUpdate = true }
  return () => provaMateria(era)
}
export function misuraMateria() { return { prima, n: fatti.size } }
export function corpo(due = false, ao = false) {
  const chiave = `${due}${ao}`; if (fatti.has(chiave)) return fatti.get(chiave)
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: due ? THREE.DoubleSide : THREE.FrontSide, shadowSide: due ? THREE.BackSide : null })
  m.onBeforeCompile = (s) => {
    conNeveSopra(s)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 mat, fibra, bordo; flat varying vec4 vMat; varying vec4 vFib, vBor; varying vec3 vNm, vPm;${ao ? ' attribute float ao; varying float vAO;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vMat=mat; vBor=bordo${ao ? '*64.' : ''}; vFib=vec4(mat3(modelMatrix)*fibra.xyz,fibra.w); vNm=normalize(mat3(modelMatrix)*objectNormal); vPm=(modelMatrix*vec4(transformed,1.)).xyz;${ao ? ' vAO=ao;' : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      flat varying vec4 vMat; varying vec4 vFib, vBor; varying vec3 vNm, vPm;${ao ? ' varying float vAO;' : ''}
${prima ? `      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }` : `      float ihP(vec3 p){ p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float ih(vec3 p){ return ihP(fract(p*.1031)); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        vec3 a=fract(i*.1031), b=fract((i+1.)*.1031);
        return mix(mix(mix(ihP(a),ihP(vec3(b.x,a.yz)),f.x),mix(ihP(vec3(a.x,b.y,a.z)),ihP(vec3(b.xy,a.z)),f.x),f.y),
                   mix(mix(ihP(vec3(a.xy,b.z)),ihP(vec3(b.x,a.y,b.z)),f.x),mix(ihP(vec3(a.x,b.yz)),ihP(b),f.x),f.y),f.z); }`}
      #define DI_LEGNO (gen==3)${GLSL_NEVE_SOPRA}${GLSL_ARSO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // ogni genere sceglie dove leggere le stesse poche macchie (A colature, B grana fine, C chiazze, T storture): un programma corto si prepara in fretta
        int gen=int(vMat.z*255./16.+.5); float su=dot(vNm,cameraPosition-vPm)<0.?-vNm.y:vNm.y, lontan=length(vViewPosition), fine=1.-smoothstep(9.,34.,lontan), ruvida=0., muro=1.-smoothstep(.35,.8,abs(vNm.y)), incava=0., storce=0.;
        vec3 f=normalize(vFib.xyz+1e-4), q=vPm-f*dot(vPm,f)*.955, pA=vPm*vec3(5.,1.1,5.), pB=vPm*21., pC=vPm*.42+5., pT=vPm*1.15, storta=vec3(0.);
        if(gen==0){ pA=vPm*vec3(6.3,.55,6.3); storce=.05*step(lontan,60.); }
        else if(gen==2||gen==8){ pA=vPm*vec3(3.4,.22,3.4); pB=vPm*58.; pT=vPm*19.; storce=(gen==2?.2:.34)*fine; }
        else if(gen==3){ pA=q*9.+vFib.w*17.; pB=q*34.+vFib.w*40.; pC=q*2.+vFib.w*9.; pT=q*31.+vFib.w*23.; storce=.34*fine; }
        else if(gen==4){ pB=vPm*vec3(9.,31.,9.); pC=vPm*3.3; pT=vPm*9.; storce=.9*fine; } else if(gen==9){ pA=vPm*2.1; pB=vPm*95.; pC=vPm*.33+3.; pT=vPm*85.; storce=.5*fine; } else if(gen==7){ pA=vPm*vec3(5.,1.6,5.); pT=vPm*3.; storce=.3; }
${prima ? `        float macchia=in3(vPm*.9), grana=in3(vPm*6.), nA=in3(pA), nB=in3(pB), nC=in3(pC), posata=smoothstep(.8,.95,su+.22*(in3(vPm*2.4)-.5))*vMat.w;
        if(storce>.004) storta=(vec3(in3(pT),in3(pT.zxy+7.),in3(pT.yzx+13.))-.5)*storce;
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        // gli spigoli vivi (spigoli.js): smussati nella luce, e consumati a morsi dove si toccano. Da lontano lo smusso resta largo un punto dello schermo.
        float haBordo=step(1e-4,vBor.x+vBor.y+vBor.z), vicinoB=min(min(vBor.x,vBor.y),min(vBor.z,vBor.w)), raggio=(gen==3?.009:gen==2||gen==8?.014:gen==4?.02:.0055)+.0011*lontan, consumo=0., graffio=0.;
        vec4 smussa=haBordo*(1.-smoothstep(vec4(0.),vec4(raggio),vBor))*(1.-smoothstep(22.,46.,lontan));
        if(haBordo>.5&&fine>.01){ float morso=.35*nB+.65*in3(vPm*47.); consumo=(1.-smoothstep(0.,.003+.022*morso*morso*smoothstep(.35,.75,grana*.5+macchia*.5),vicinoB))*fine*smoothstep(.36,.62,morso+.22*macchia)*smoothstep(.025,.07,min(vBor.x+vBor.z,vBor.y+vBor.w)); }
` : `        float macchia=in3(vPm*.9), grana=in3(vPm*6.), nA=.5, nB=.5, nC=.5, posata=0.;
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        float haBordo=step(1e-4,vBor.x+vBor.y+vBor.z), vicinoB=min(min(vBor.x,vBor.y),min(vBor.z,vBor.w)), raggio=(gen==3?.009:gen==2||gen==8?.014:gen==4?.02:.0055)+.0011*lontan, consumo=0., graffio=0.;
        vec4 smussa=haBordo*(1.-smoothstep(vec4(0.),vec4(raggio),vBor))*(1.-smoothstep(22.,46.,lontan));
        bool usoBordo=haBordo>.5 && fine>.01 && vicinoB<.026 && min(vBor.x+vBor.z,vBor.y+vBor.w)>.024;
        if(gen<=3 || gen>=7) nA=in3(pA);
        if(usoBordo || ((gen==1 || gen==3 || gen==4) && fine>0.) || ((gen==2 || gen==8) && lontan<8.) || (gen==9 && lontan<14.)) nB=in3(pB);
        if((gen>=2&&gen<=4) || gen>=8) nC=in3(pC);
        if(su>.68 && vMat.w>0.) posata=smoothstep(.8,.95,su+.22*(in3(vPm*2.4)-.5))*vMat.w;
        if(storce>.004) { storta.x=(in3(pT)-.5)*storce; if(gen!=3) storta.yz=(vec2(in3(pT.zxy+7.),in3(pT.yzx+13.))-.5)*storce; }
        if(usoBordo){ float morso=.35*nB+.65*in3(vPm*47.); consumo=(1.-smoothstep(0.,.003+.022*morso*morso*smoothstep(.35,.75,grana*.5+macchia*.5),vicinoB))*fine*smoothstep(.36,.62,morso+.22*macchia)*smoothstep(.025,.07,min(vBor.x+vBor.z,vBor.y+vBor.w)); }
`}        if(gen==0){ // vernice: lo sporco cola dagli spigoli, le lamiere non sono mai tese del tutto
          float velo=smoothstep(.35,.95,macchia)*.5+smoothstep(.56,.92,nA)*muro; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6+vec3(.075,.07,.062),velo*.05)*(1.+.05*vFib.w); ruvida=velo*.10+(grana-.5)*.06;
          if(lontan<9.){ // da vicino: graffi sottili in tutti i versi, aloni di mani e guanti, buccia d'arancia
            vec3 g1=vec3(dot(vPm,vec3(.62,.31,.72)),dot(vPm,vec3(-.55,.83,.12)),dot(vPm,vec3(-.56,-.47,.68))); float presso=1.-smoothstep(4.,9.,lontan);
            graffio=smoothstep(.80,.90,in3(g1*vec3(11.,420.,11.)))*smoothstep(.62,.8,in3(g1*2.7))*presso; graffio=max(graffio,smoothstep(.82,.92,in3(g1.yzx*vec3(15.,15.,380.)))*smoothstep(.62,.8,in3(g1*2.1+4.))*presso);
            float mani=smoothstep(.5,.8,in3(vPm*13.))*smoothstep(.45,.75,macchia); ruvida+=mani*.14*presso+graffio*.22; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.84+.06,graffio*.5);
            storta+=(vec3(in3(vPm*160.),in3(vPm*160.+9.),in3(vPm*160.+17.))-.5)*.035*presso; }
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.29,.28),vec3(.52,.54,.56),grana),consumo*.8); ruvida+=consumo*.12;
        } else if(gen==1){ // zinco: i fiori della zincatura e un po' di ossido bianco
          vec3 sb=vPm*74.+.9*nB; float fiore=.6*ih(floor(vec3(dot(sb,vec3(.8,.36,.48)),dot(sb,vec3(-.52,.81,.27)),dot(sb,vec3(-.29,-.46,.84)))))+.4*ih(floor(vec3(dot(sb,vec3(.33,.9,-.28)),dot(sb,vec3(.71,-.05,.7)),dot(sb,vec3(.62,-.43,-.66)))*.8)+9.), oss=smoothstep(.6,.86,nA); fiore=mix(fiore,nB,.45); diffuseColor.rgb*=1.+(fiore-.5)*.10*fine+.05*vFib.w; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.75,.78),consumo*.6); ruvida=-consumo*.16; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.72+vec3(.1,.098,.09),oss*.20); ruvida+=(fiore-.5)*.16*fine+oss*.22;
        } else if(gen==2||gen==8){ // calcestruzzo (con le tavole del cassero) e intonaco
${prima ? `          float tav=vPm.y*5.4, asse=ih(vec3(floor(tav),7.,3.)), giunto=smoothstep(.93,1.,abs(fract(tav)*2.-1.)), cola=smoothstep(.55,.95,nA)*muro, cls=gen==2?1.:.35, pori=smoothstep(.80,.88,in3(vPm*132.))*smoothstep(.45,.7,nB)*(1.-smoothstep(2.5,8.,lontan))*.7*cls, vena=(in3(vec3(vPm.x*5.,vPm.y*76.,vPm.z*5.)+asse*31.)-.5)*fine*muro; // bolle piccole e rade, e la vena delle tavole rimasta stampata
` : `          float tav=vPm.y*5.4, asse=ih(vec3(floor(tav),7.,3.)), giunto=smoothstep(.93,1.,abs(fract(tav)*2.-1.)), cola=smoothstep(.55,.95,nA)*muro, cls=gen==2?1.:.35, pori=lontan>=8.?0.:smoothstep(.80,.88,in3(vPm*132.))*smoothstep(.45,.7,nB)*(1.-smoothstep(2.5,8.,lontan))*.7*cls, vena=(in3(vec3(vPm.x*5.,vPm.y*76.,vPm.z*5.)+asse*31.)-.5)*fine*muro; // bolle piccole e rade, e la vena delle tavole rimasta stampata
`}          diffuseColor.rgb*=1.+cls*(muro*((asse-.5)*.17-giunto*.24*fine+vena*.13)+(nC-.5)*.18)-.16*pori; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.49,.47),cola*(gen==2?.26:.08)); ruvida=-.08*cola; incava=max(pori,consumo*.55);
        } else if(gen==3){ // legno: venature lungo la tavola, un tono per ognuna, ingrigito dal sole
          float vena=mix(.5,nB,fine)*.6+nA*.4, sole=smoothstep(.25,.95,nC); diffuseColor.rgb*=(1.+.24*vFib.w)*(.62+.76*vena); float l=dot(diffuseColor.rgb,vec3(.3,.5,.2));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*1.08,l*1.04,l*.98),sole*.36); ruvida=(.5-vena)*.2; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+vec3(.05,.04,.03),consumo*.7); incava=smoothstep(.42,.2,vena)*fine*.6; storta=cross(f,vNm)*storta.x;
        } else if(gen==4){ // roccia: strati, crepe scure, licheni, e il piede bagnato dal torrente
          float strato=mix(.5,nB,fine), crepa=1.-smoothstep(.0,.07,abs(nC-.5)), da_=1.-smoothstep(1.5,7.,lontan), cristalli=da_>.01?mix(.5,in3(vPm*88.)*.55+in3(vPm*231.)*.45,da_):.5, lichene=smoothstep(.62,.72,nC*.6+in3(vPm*17.)*.4+(cristalli-.5)*.42)*smoothstep(-.2,.5,vNm.y);
          diffuseColor.rgb*=.52+.96*cristalli; diffuseColor.rgb+=.16*smoothstep(.70,.80,cristalli)*da_; // la grana del granito e la mica che luccica: solo a portata di mano
          diffuseColor.rgb*=(.55+.5*grana+.35*strato)*(1.+.25*vFib.w); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.34),lichene*.5); incava=max(crepa*smoothstep(.45,.7,grana)*.6*fine,smoothstep(.34,.24,cristalli)*.7); ruvida=-.32*smoothstep(.45,.75,macchia)*(1.-lichene);
        } else if(gen==9){ // asfalto spazzato: la ghiaia nel bitume, le chiazze bagnate dal sale, i rattoppi, un velo di neve nei bassi
          float sasso=mix(.5,nB,1.-smoothstep(2.,14.,lontan)), bagna=smoothstep(.50,.62,nA*.45+nC*.55), velo=smoothstep(.60,.80,nC*.4+nA*.3+in3(vPm*7.)*.3)*(1.-bagna);
          diffuseColor.rgb*=(.62+.62*sasso)*(1.-.36*bagna); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.70,.76),velo*.42); ruvida=-.70*bagna*(.6+.4*(1.-sasso)); storta*=1.-.85*bagna;
        }
        else if(gen==7) diffuseColor.rgb*=.86+.28*nA;
        else if(gen==6){ ruvida=(grana-.5)*.14; diffuseColor.rgb+=.05*consumo; diffuseColor.rgb+=.025*smoothstep(.5,.9,macchia); }
        diffuseColor.rgb*=1.-.45*incava; vec3 nPosata=vNm; if(posata>.01){ vec3 tinta_; nPosata=neveSopra(vPm,su*vNm.y<0.?-vNm:vNm,lontan,tinta_); diffuseColor.rgb=mix(diffuseColor.rgb,tinta_,posata); }
        ${ao ? `if(gen!=5){ // negli angoli chiusi si ferma lo sporco che nessuno arriva a pulire
          float chiuso=smoothstep(.82,.42,vAO+.24*(grana-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.58,.55,.50),chiuso*(1.-posata)*.20); ruvida+=chiuso*.08; diffuseColor.rgb*=vAO; }` : ''}
        ${GLSL_ARSO_COLORE}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(vMat.y+ruvida+.16*(macchia-.5),.05,1.),.93,posata);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=vMat.x*(1.-posata);')
      .replace('#include <opaque_fragment>', luccica('posata', 'vPm', 'length(vViewPosition)') + `
        #ifdef USE_FOG
        if(uGiorno.w>.01){ float acceso=fract(vMat.z*255./16.+.01); if(acceso>.32) outgoingLight+=mix(vec3(.46,.42,.35),diffuseColor.rgb*.62,smoothstep(.09,.14,dot(diffuseColor.rgb,vec3(.21,.72,.07))))*(1.-posata)*uGiorno.w; /* le lettere scure di sera diventano bianche, come le insegne giorno-notte */ else if(acceso>.15) outgoingLight+=diffuseColor.rgb*vec3(1.,.76,.47)*(.30+.16*su)*uGiorno.w; } // la stanza accesa: più chiaro quello che guarda le lampade
        #endif
        #include <opaque_fragment>`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal=normalize(normal+(viewMatrix*vec4(storta*(1.-posata),0.)).xyz); if(posata>.01) normal=normalize(mix(normal,(viewMatrix*vec4(nPosata,0.)).xyz,posata));
        { float s=dot(smussa,vec4(1.)); if(s>.002){ // verso il bordo la normale si apre: è il filo di luce che hanno tutti gli spigoli veri
          vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition), Nf=normalize(cross(dx,dy)), R1=cross(dy,Nf), R2=cross(Nf,dx); float D=dot(dx,R1);
          vec3 G=(dot(smussa,dFdx(vBor))*R1+dot(smussa,dFdy(vBor))*R2)/(abs(D)>1e-12?D:1.); float g=length(G); normal=normalize(normal-G/max(1.,g)*.95*min(1.,s)); } }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(gen==5) totalEmissiveRadiance+=vec3(1.,.76,.42)*1.5;')
    brucia(s)
  }
  m.customProgramCacheKey = () => 'corpo' + ao + (prima ? '' : 'rapida'); m.userData.inverno = (a) => corpo(due, a); fatti.set(chiave, m); return m
}

/** Le versioni che compaiono solo più tardi (quando l'occlusione è pronta): in scena fin dall'inizio ma invisibili, così il programma si prepara al caricamento. */
export function provini() {
  const G = new THREE.Group(); G.visible = false
  for (const due of [false, true]) for (const ao of [false, true]) { const o = new THREE.Mesh(vesti(new THREE.BoxGeometry(0.01, 0.01, 0.01), 'opaco'), corpo(due, ao)); o.geometry.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(96).fill(255), ao ? 4 : 3, true)); o.receiveShadow = true; G.add(o) }
  return G
}
