// Una materia sola per tutto il corpo di una stazione: metallo, ruvidezza e genere stanno sui vertici («mat»), la direzione del pezzo e la sua
// tinta a caso pure («fibra»). Così vernice, zinco, cemento, legno e sasso si disegnano in una volta e ognuno è vissuto a modo suo:
// venature lungo l'asse e un tono per ogni tavola, calcestruzzo con i segni dei casseri e le colature, zinco a fiori, vernice con lo sporco che cola.
import * as THREE from 'three'
import { brucia, GLSL_ARSO, GLSL_ARSO_COLORE } from './arso.js'

export const GENERE = { vernice: 0, zinco: 1, cemento: 2, legno: 3, sasso: 4, luce: 5, liscio: 6, stoffa: 7, intonaco: 8 }
/** Per ogni classe: [metallo, ruvidezza, genere, quanta neve ci si posa, si vede da due lati]. */
export const CLASSE = {
  lucido: [0.15, 0.34, 0, 1, true], metallo: [0.6, 0.42, 1, 1], opaco: [0, 0.88, 6, 1], cemento: [0, 0.9, 2, 1], intonaco: [0, 0.92, 8, 1], legno: [0, 0.86, 3, 1], asse: [0, 0.86, 3, 0],
  lucidoD: [0.15, 0.34, 0, 0, true], metalloD: [0.6, 0.42, 1, 0], opacoD: [0, 0.88, 6, 0], // al chiuso: la neve non ci arriva
  sasso: [0, 1, 4, 1], luce: [0, 0.6, 5, 0], acqua: [0.3, 0.14, 6, 0], stoffa: [0, 0.75, 7, 1, true],
}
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
export function corpo(due = false, ao = false) {
  const chiave = `${due}${ao}`; if (fatti.has(chiave)) return fatti.get(chiave)
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: due ? THREE.DoubleSide : THREE.FrontSide, shadowSide: due ? THREE.BackSide : null })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 mat, fibra; flat varying vec4 vMat; varying vec4 vFib; varying vec3 vNm, vPm;${ao ? ' attribute float ao; varying float vAO;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vMat=mat; vFib=vec4(mat3(modelMatrix)*fibra.xyz,fibra.w); vNm=normalize(mat3(modelMatrix)*objectNormal); vPm=(modelMatrix*vec4(transformed,1.)).xyz;${ao ? ' vAO=ao;' : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      flat varying vec4 vMat; varying vec4 vFib; varying vec3 vNm, vPm;${ao ? ' varying float vAO;' : ''}
      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }
      #define DI_LEGNO (gen==3)${GLSL_ARSO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // ogni genere sceglie dove leggere le stesse poche macchie (A colature, B grana fine, C chiazze, T storture): un programma corto si prepara in fretta
        int gen=int(vMat.z*255./16.+.5); float su=dot(vNm,cameraPosition-vPm)<0.?-vNm.y:vNm.y, lontan=length(vViewPosition), fine=1.-smoothstep(9.,34.,lontan), ruvida=0., muro=1.-smoothstep(.35,.8,abs(vNm.y)), incava=0., storce=0.;
        vec3 f=normalize(vFib.xyz+1e-4), q=vPm-f*dot(vPm,f)*.955, pA=vPm*vec3(5.,1.1,5.), pB=vPm*21., pC=vPm*.42+5., pT=vPm*1.15, storta=vec3(0.);
        if(gen==0){ pA=vPm*vec3(6.3,.55,6.3); storce=.05*step(lontan,60.); }
        else if(gen==2||gen==8){ pA=vPm*vec3(3.4,.22,3.4); pB=vPm*58.; pT=vPm*19.; storce=(gen==2?.2:.34)*fine; }
        else if(gen==3){ pA=q*9.+vFib.w*17.; pB=q*34.+vFib.w*40.; pC=q*2.+vFib.w*9.; pT=q*31.+vFib.w*23.; storce=.34*fine; }
        else if(gen==4){ pT=vPm*9.; storce=.7*fine; } else if(gen==7){ pA=vPm*vec3(5.,1.6,5.); pT=vPm*3.; storce=.3; }
        float macchia=in3(vPm*.9), grana=in3(vPm*6.), nA=in3(pA), nB=in3(pB), nC=in3(pC), posata=smoothstep(.8,.95,su+.22*(in3(vPm*2.4)-.5))*vMat.w;
        if(storce>.004) storta=(vec3(in3(pT),in3(pT.zxy+7.),in3(pT.yzx+13.))-.5)*storce;
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        if(gen==0){ // vernice: lo sporco cola dagli spigoli, le lamiere non sono mai tese del tutto
          float velo=smoothstep(.35,.95,macchia)*.5+smoothstep(.56,.92,nA)*muro; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6+vec3(.075,.07,.062),velo*.34)*(1.+.05*vFib.w); ruvida=velo*.26+(grana-.5)*.08;
        } else if(gen==1){ // zinco: i fiori della zincatura e un po' di ossido bianco
          vec3 sb=vPm*31.+.45*nB; float fiore=.6*ih(floor(vec3(dot(sb,vec3(.8,.36,.48)),dot(sb,vec3(-.52,.81,.27)),dot(sb,vec3(-.29,-.46,.84)))))+.4*ih(floor(vec3(dot(sb,vec3(.33,.9,-.28)),dot(sb,vec3(.71,-.05,.7)),dot(sb,vec3(.62,-.43,-.66)))*.8)+9.), oss=smoothstep(.6,.86,nA); diffuseColor.rgb*=1.+(fiore-.5)*.15*fine+.05*vFib.w; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.72+vec3(.1,.098,.09),oss*.45); ruvida=(fiore-.5)*.16*fine+oss*.22;
        } else if(gen==2||gen==8){ // calcestruzzo (con le tavole del cassero) e intonaco
          float tav=vPm.y*5.4, asse=ih(vec3(floor(tav),7.,3.)), giunto=smoothstep(.93,1.,abs(fract(tav)*2.-1.)), cola=smoothstep(.55,.95,nA)*muro, cls=gen==2?1.:.35, pori=smoothstep(.8,.9,nB)*(1.-smoothstep(4.,13.,lontan))*.8*cls;
          diffuseColor.rgb*=1.+cls*(muro*((asse-.5)*.17-giunto*.24*fine)+(nC-.5)*.34)-.16*pori; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.49,.47),cola*(gen==2?.6:.3)); ruvida=-.18*cola; incava=pori;
        } else if(gen==3){ // legno: venature lungo la tavola, un tono per ognuna, ingrigito dal sole
          float vena=mix(.5,nB,fine)*.6+nA*.4, sole=smoothstep(.25,.95,nC); diffuseColor.rgb*=(1.+.24*vFib.w)*(.62+.76*vena); float l=dot(diffuseColor.rgb,vec3(.3,.5,.2));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*1.08,l*1.04,l*.98),sole*.36); ruvida=(.5-vena)*.2; incava=smoothstep(.42,.2,vena)*fine*.6; storta=cross(f,vNm)*storta.x;
        } else if(gen==4) diffuseColor.rgb*=.72+.5*grana+.2*vFib.w;
        else if(gen==7) diffuseColor.rgb*=.86+.28*nA;
        else if(gen==6){ ruvida=(grana-.5)*.14; diffuseColor.rgb+=.025*smoothstep(.5,.9,macchia); }
        diffuseColor.rgb*=1.-.45*incava; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.88,.95)*(.95+.08*grana),posata);
        ${ao ? 'if(gen!=5) diffuseColor.rgb*=vAO;' : ''}
        ${GLSL_ARSO_COLORE}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(vMat.y+ruvida+.16*(macchia-.5),.05,1.),.93,posata);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=vMat.x*(1.-posata);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(storta*(1.-posata),0.)).xyz);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(gen==5) totalEmissiveRadiance+=vec3(1.,.76,.42)*1.5;')
    brucia(s)
  }
  m.customProgramCacheKey = () => 'corpo' + ao; m.userData.inverno = (a) => corpo(due, a); fatti.set(chiave, m); return m
}

/** Le versioni che compaiono solo più tardi (quando l'occlusione è pronta): in scena fin dall'inizio ma invisibili, così il programma si prepara al caricamento. */
export function provini() {
  const G = new THREE.Group(); G.visible = false
  for (const due of [false, true]) for (const ao of [false, true]) { const o = new THREE.Mesh(vesti(new THREE.BoxGeometry(0.01, 0.01, 0.01), 'opaco'), corpo(due, ao)); o.geometry.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(96).fill(255), ao ? 4 : 3, true)); o.receiveShadow = true; G.add(o) }
  return G
}
