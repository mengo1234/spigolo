// Gli steccati dei prati e le paline da neve della statale, in paese. Da lontano restano i listelli fusi nella maglia della zona (paese.js), apposta più
// sottili di questi: da vicino ci cresce attorno il legno vero, tre maglie istanziate e nient'altro.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { corpo, vesti } from './materia.js'
import { bordi } from './spigoli.js'
import { qualita } from './qualita.js'
import { fusto, berretto, filoDiNeve } from './legno-tondo.js'
import { serieNelCampo } from './fuori-dal-campo.js'

export const STANGHE = [0.42, 0.78], LATO = 0.079 // quota delle stanghe e quanto stanno di fianco al palo
const PASSO = 2, caso = (n) => { const v = Math.sin(n * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v) }
function pezzo(g, classe, tinta, asse) {
  if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new THREE.Color(tinta), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); bordi(g, 'PlaneGeometry'); return vesti(g, classe, asse)
}
const NEVE = 0xeff4fa
const palo = () => mergeGeometries([pezzo(fusto([0, -0.4, 0], [0.016, 1.1, 0.008], 0.08, 0.069, { seme: 4, lati: 18, giri: 9, storto: 0.007, sbieco: 0.2 }), 'asse', 0x81705c, 1), pezzo(berretto(0.067, 0.085, 3, 18).translate(0.016, 1.1, 0.008), 'opacoD', NEVE, 1)])
/** Due mezze stanghe che arrivano a metà palo, testa contro testa con quelle della campata dopo, con due chiodi per capo. `v`: le due campate alterne non hanno gli stessi tronchi. */
const stanghe = (v = 0) => mergeGeometries(STANGHE.flatMap((h, i) => {
  const A = [0.004, h, LATO], B = [PASSO - 0.004, h, LATO], n = 9 + i * 5 + v * 17, k = { seme: n, lati: 14, giri: 12, storto: 0.009, freccia: 0.012 + 0.006 * caso(n), spacco: [0, 0, -1], sbieco: 0.03 }
  return [pezzo(fusto(A, B, i ? 0.048 : 0.056, i ? 0.055 : 0.049, k), 'asse', [0x84715b, 0x8e7a62, 0x7c6d5b, 0x93806a][i + v * 2], 0), ...filoDiNeve(A, B, 0.05, { seme: 5 + i * 3 + v * 7, alto: i ? 0.036 : 0.022, tratto: 0.08, freccia: k.freccia }).map((g) => pezzo(g, 'opacoD', NEVE, 0)),
    ...[[0.026, 0.013], [0.041, -0.015], [PASSO - 0.027, 0.014], [PASSO - 0.043, -0.012]].map(([x, y]) => pezzo(new THREE.CylinderGeometry(0.0045, 0.0068, 0.005, 9).rotateX(Math.PI / 2).translate(x, h + y, LATO + 0.0505), 'metalloD', 0x3d3835, 2))]
}))
const LEGNO = /* glsl */`
  if(gen==3){ // il palo a portata di mano: fibre, crepe del secco, resti di corteccia, anelli sulle teste, umido e spruzzi di neve al piede
    float presso=1.-smoothstep(4.,16.,lontan); vec3 fL=normalize(vFl+1e-4), qL=vPl-fL*dot(vPl,fL), d=vec3(vCaso*37.,vCaso*61.,vCaso*17.); float al=dot(vPl,fL), palo=step(.5,fL.y);
    float fib=mix(.5,in3(qL*210.+fL*al*5.+d),presso), fas=in3(qL*62.+fL*al*1.7+d.yzx), dove=smoothstep(.46,.62,in3(qL*9.+fL*al*2.3+d+11.));
    float testa=smoothstep(.72,.9,abs(dot(normalize(vNl),fL))), crepa=(1.-smoothstep(0.,.055,abs(in3(qL*38.+fL*al*1.1+d+3.)-.5)))*dove*(1.-testa)*(1.-smoothstep(6.,20.,lontan));
    float fine2=mix(.5,in3(qL*540.+fL*al*11.+d+5.),1.-smoothstep(1.,4.,lontan)), solco=(smoothstep(.56,.24,fib)*.62+smoothstep(.50,.22,fine2)*.38)*(1.-testa); // i solchi fra una fibra e l'altra: il legno dolce se ne va per primo
    float scorza=smoothstep(.62,.70,in3(qL*24.+fL*al*1.5+d+23.)*.62+fib*.20+in3(qL*70.+fL*al*24.+d)*.18)*smoothstep(.35,.60,in3(fL*al*1.3+d+41.))*(1.-testa);
    diffuseColor.rgb*=(.66+.46*fas+.26*fib)*(.86+.26*vCaso)*(1.-.52*solco*presso); float g=dot(diffuseColor.rgb,vec3(.3,.5,.2)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.05,1.03,.98)*g*1.12,.25+.5*fract(vCaso*7.3)); // l'argento che dà il sole, più o meno da palo a palo
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.070,.050,.036)*(.35+1.3*fib),scorza*.92); diffuseColor.rgb*=1.-.74*crepa;
    vec2 cu=palo>.5?vPl.xz-vec2(.016,.008):vec2(vPl.y-(vPl.y>.6?${STANGHE[1].toFixed(2)}:${STANGHE[0].toFixed(2)}),vPl.z-${LATO.toFixed(3)}+.012); float R=length(cu)+.0035*in3(vPl*40.+d), giri=.5+.5*sin(R*1500.), spacco=1.-smoothstep(.0,.0016+.02*R,abs(cu.x*.8+cu.y*.6));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.31,.21)*(.62+.34*mix(.5,giri,presso))*(1.-.6*spacco),testa*.85);
    float piede=palo*(1.-smoothstep(.02,.34,vPl.y+.16*(in3(vPl*vec3(38.,6.,38.)+d)-.5))); diffuseColor.rgb*=1.-.42*piede; ruvida-=.14*piede;
    float schizzi=palo*smoothstep(.0,.05,in3(vPl*64.+d)*.55+in3(vPl*21.+d)*.45-.40-vPl.y*1.35); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90),schizzi*.92);
    ruvida+=.10*(fib-.5)-.05*scorza; altoL=(-solco*.0009+fas*.0011-crepa*.0022+scorza*.0016+schizzi*.0022+testa*giri*.0002)*presso; storta*=0.;
  } else if(gen==0){ // la palina: sale e fanghiglia che la strada le butta addosso, più fitti in basso
    float s=in3(vPl*46.+vCaso*30.)*.5+in3(vPl*vec3(150.,90.,150.)+vCaso*9.)*.5, fango=smoothstep(.0,.16,s-.30-vPl.y*.42), righe=smoothstep(.62,.8,in3(vPl*vec3(70.,2.6,70.)+vCaso*20.))*(1.-smoothstep(.2,1.3,vPl.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.35,.33),clamp(fango*.75+righe*.35,0.,.85)); ruvida+=.4*fango+.15*righe;
    float schizzi=smoothstep(.0,.05,s-.44-vPl.y*1.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90),schizzi*.95); altoL=schizzi*.002+fango*.0003;
  }
  `
let mio = null
/** La materia comune delle stazioni (materia.js) con la pelle da vicino di pali, stanghe e paline: un programma in più, nessuna immagine. */
function materiaSteccati() {
  if (mio) return mio; const base = corpo(), m = new THREE.MeshStandardMaterial({ vertexColors: true })
  m.onBeforeCompile = (s, r) => {
    base.onBeforeCompile(s, r)
    const metti = (dove, prima, dopo) => { if (!s[dove].includes(prima)) { console.warn('steccati: materia.js è cambiata, manca', prima); return false } s[dove] = s[dove].replace(prima, dopo); return true }
    metti('vertexShader', 'attribute vec4 mat, fibra, bordo;', 'attribute vec4 mat, fibra, bordo; varying vec3 vPl, vNl, vFl; flat varying float vCaso;')
    metti('vertexShader', 'vMat=mat;', 'vPl=transformed; vNl=objectNormal; vFl=fibra.xyz; vCaso=fract(sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9898,78.233)))*43758.5453); vMat=mat;')
    metti('fragmentShader', 'flat varying vec4 vMat;', 'flat varying vec4 vMat; varying vec3 vPl, vNl, vFl; flat varying float vCaso; float altoL=0.;')
    metti('fragmentShader', 'diffuseColor.rgb*=1.-.45*incava;', LEGNO + 'diffuseColor.rgb*=1.-.45*incava;')
    metti('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition), R1=cross(dy,normal), R2=cross(normal,dx); float D=dot(dx,R1); vec3 G=(dFdx(altoL)*R1+dFdy(altoL)*R2)/(abs(D)>1e-12?D:1.); float g=length(G); normal=normalize(normal-G*min(1.,.9/max(g,1e-5))); }`)
  }
  m.customProgramCacheKey = () => 'steccati'; return (mio = m)
}
/** La palina della statale: legno verniciato d'arancio, fascia bianca rifrangente, testa nera. */
const palina = () => { const giro = (P) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 16); return mergeGeometries([
  pezzo(giro([[0.047, -0.4], [0.045, 0.5], [0.0435, 1.08]]), 'lucidoD', 0xd9601f, 1), pezzo(giro([[0.0435, 1.08], [0.0452, 1.082], [0.0452, 1.278], [0.0435, 1.28]]), 'lucidoD', 0xe9ebe8, 1), pezzo(giro([[0.0435, 1.28], [0.043, 1.41]]), 'lucidoD', 0xd9601f, 1),
  pezzo(giro([[0.043, 1.41], [0.0465, 1.413], [0.0465, 1.6], [0.041, 1.622], [0, 1.626]]), 'lucidoD', 0x1b1c1e, 1), pezzo(berretto(0.043, 0.06, 7).translate(0, 1.624, 0), 'opacoD', NEVE, 1)]) }

/** `campate` = [[ax, ya, az, bx, yb, bz]…], `paline` = [[x, y, z]…]. */
export class SteccatiPaese {
  constructor(gruppo, campate, paline) {
    const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3()
    const dritto = (x, y, z, n) => M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, caso(n) * 6.283), S.set(0.98 + 0.1 * caso(n * 3), 0.97 + 0.07 * caso(n * 5), 0.98 + 0.1 * caso(n * 7))).clone(), visti = new Set(), pali = [], rette = []
    campate.forEach(([ax, ya, az, bx, yb, bz], i) => {
      for (const [x, y, z] of [[ax, ya, az], [bx, yb, bz]]) { const k = Math.round(x * 5) * 1e6 + Math.round(z * 5); if (visti.has(k)) continue; visti.add(k); pali.push({ x, z, m: dritto(x, y, z, x * 3 + z) }) }
      const L = Math.hypot(bx - ax, bz - az), gira = i % 2; X.set(bx - ax, yb - ya, bz - az).divideScalar(PASSO); Z.set(-(bz - az) / L, 0, (bx - ax) / L)
      rette.push({ x: (ax + bx) / 2, z: (az + bz) / 2, m: (gira ? M.makeBasis(X.clone().negate(), Y, Z).setPosition(bx, yb, bz) : M.makeBasis(X, Y, Z).setPosition(ax, ya, az)).clone(), specchio: gira })
    })
    this.serie = [[palo, pali], [stanghe, rette.filter((q) => !q.specchio)], [() => this.rovescia(stanghe(1)), rette.filter((q) => q.specchio)], [palina, paline.map(([x, y, z]) => ({ x, z, m: dritto(x, y, z, x + z * 3) }))]].map(([fa, L]) => ({ fa, L, o: null })); this.gruppo = gruppo
  }
  /** Le campate prese dall'altro capo sono specchiate: si rigirano i triangoli, se no si vedrebbe il di dentro. */
  rovescia(g) { for (const a of Object.values(g.attributes)) { const n = a.itemSize, v = a.array; for (let i = 0; i < a.count; i += 3) for (let k = 0; k < n; k++) { const p = (i + 1) * n + k, q = (i + 2) * n + k, t = v[p]; v[p] = v[q]; v[q] = t } } return g }
  aggiorna(x, z) {
    if (Math.hypot(x - (this.x ?? 1e9), z - this.z) < 3) return; this.x = x; this.z = z; const R = 18 + 9 * (qualita.ora.dettaglio ?? 1)
    for (const s of this.serie) {
      let n = 0; for (const q of s.L) { if (Math.abs(q.x - x) > R || Math.abs(q.z - z) > R) continue
        if (!s.o) { s.o = new THREE.InstancedMesh(s.fa(), materiaSteccati(), Math.min(s.L.length, 90)); s.o.castShadow = s.o.receiveShadow = true; s.o.userData.senzaPiede = s.o.userData.paese = true; this.gruppo.add(serieNelCampo([s.o], { ordina: true, poche: 2 })[0]) }
        if (n < s.o.instanceMatrix.count) s.o.setMatrixAt(n++, q.m) }
      if (s.o) { s.o.count = n; s.o.visible = n > 0; s.o.instanceMatrix.needsUpdate = true }
    }
  }
}
