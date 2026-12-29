// Tronchi con la corteccia, tavole e sassi per gli oggetti di gioco (portali, ponticelli, lanterne): un attributo, «scorza», dice di che pelle è il pezzo
// e la corteccia, gli anelli della testa segata, la vena e la neve posata li disegna il materiale. Nessuna immagine, un materiale solo.
import * as THREE from 'three'
import { fusto } from './legno-tondo.js'
import { masso } from './pietra.js'

const caso = (n) => { const v = Math.sin(n * 127.1 + 74.7) * 43758.5453; return v - Math.floor(v) }
// genere: 0 niente, 1 corteccia, 2 testa segata, 3 sasso, 4 tavola piallata; + 0.5 se ci si posa la neve
let mat = null
export function scorzato() {
  if (mat) return mat
  mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 })
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 scorza; varying vec3 vSc; flat varying float vGe; varying vec3 vNs, vPs;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSc=scorza.xyz; vGe=scorza.w; vNs=mat3(modelMatrix)*objectNormal; vPs=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSc; flat varying float vGe; varying vec3 vNs, vPs; float sRuv=0., sAlto=0.;
      float sh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float sn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(vGe>.4){ float ge=floor(vGe+.01), lon=length(vViewPosition), fine=1.-smoothstep(6.,26.,lon); vec2 q=vSc.xy+vec2(vSc.z*7.,vSc.z*3.); vec3 c=diffuseColor.rgb;
        if(ge<1.5){ // corteccia: placche allungate, fessure che si biforcano, licheni
          float w=(sn(q*vec2(5.,16.))-.5)*.05; vec2 a=vec2(q.x*3.2,(q.y+w)*21.); float r1=abs(sn(a)*2.-1.), r2=abs(sn(a*vec2(2.1,1.7)+9.)*2.-1.), fessura=smoothstep(.34,.02,r1)*.75+smoothstep(.26,.02,r2)*.45*fine, scaglia=sn(q*vec2(26.,60.));
          c*=(.74+.5*sn(q*vec2(1.3,7.)))*(1.-.62*min(1.,fessura))*(.86+.28*scaglia*fine); c=mix(c,vec3(.34,.37,.29),.35*smoothstep(.62,.85,sn(q*vec2(2.2,5.)+31.))); sAlto=-.010*min(1.,fessura)+.0022*scaglia*fine; sRuv=.34; }
        else if(ge<2.5){ float r=vSc.x*(1.+.05*sin(vSc.y*3.)), an=.5+.5*sin(r*420.+2.*sn(vec2(r*30.,vSc.y))); c*=.80+.24*mix(.5,an,fine); c=mix(c,c*.55,smoothstep(.93,.985,sn(vec2(vSc.y*5.,2.))*.4+.6)*step(.02,r)); sRuv=.26; }
        else if(ge<3.5){ float g=sn(vPs.xz*7.+vPs.y*5.), g2=sn(vPs.xy*38.+vPs.z*21.); c*=.72+.42*g+.22*(g2-.5)*fine; c=mix(c,vec3(.42,.42,.30),.4*smoothstep(.62,.8,sn(vPs.xz*4.+vPs.y*9.+3.))); sAlto=.006*g2*fine+.012*g; sRuv=.32; }
        else { float v=sn(vec2(q.x*1.6,q.y*46.))*.6+sn(vec2(q.x*5.,q.y*130.))*.4*fine+.2*(1.-fine); c*=.72+.5*v; sAlto=.0022*v*fine; sRuv=.22; }
        float posata=fract(vGe+.01)>.3?smoothstep(.40,.66,normalize(vNs).y+.38*(sn(vPs.xz*5.)-.5)+.16*(sn(vPs.xz*19.)-.5)*fine):0.; c=mix(c,vec3(.90,.935,.98),posata); sAlto=mix(sAlto,.012+.003*sn(vPs.xz*40.)*fine,posata); sRuv=mix(sRuv,.24,posata); diffuseColor.rgb=c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=min(1.,roughnessFactor+sRuv);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(vGe>.4){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float d=dot(sx,r1); vec3 g=sign(d)*(dFdx(sAlto)*r1+dFdy(sAlto)*r2); normal=normalize(abs(d)*normal-g); }`)
  }
  mat.customProgramCacheKey = () => 'scorza'; return mat
}
/** A chi non ha la pelle se ne mette una vuota: tutti i pezzi di una maglia devono avere gli stessi attributi. */
export const conScorza = (pezzi) => { for (const g of pezzi) if (!g.attributes.scorza) g.setAttribute('scorza', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); return pezzi }
const colora = (g, f) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) f(c, i).toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }

/** Un tronco con la corteccia da a a b: storto, nodoso, le teste segate cogli anelli. */
export function tronco(a, b, r, seme = 0, neve = false, lati = 10, sbieco = 0.1) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), N = r < 0.06 ? 8 : Math.max(16, lati + 4), g = fusto(a, b, r, r * 0.92, { seme: seme * 1.7 + 3, lati: N, giri: Math.min(14, Math.max(3, Math.round(L / 0.55))), storto: Math.min(0.06, r * 0.16), sbieco })
  const u = g.attributes.uv, n = u.count, teste = n - N * 6, S = new Float32Array(n * 4), base = new THREE.Color('#6b472b').lerp(new THREE.Color('#57483c'), caso(seme + 2)), chiaro = new THREE.Color('#c9a06c'), k = 0.9 + 0.25 * caso(seme + 5), z = caso(seme * 3 + 1) * 9
  for (let i = 0; i < n; i++) { const t = i >= teste; S.set(t ? [(i - teste) % 3 ? r : 0, i % 7, z, 2] : [u.getX(i), u.getY(i) * Math.PI * r, z, neve || r > 0.12 ? 1.5 : 1], i * 4) }
  g.setAttribute('scorza', new THREE.BufferAttribute(S, 4)); return colora(g, (c, i) => (i >= teste ? c.copy(chiaro) : c.copy(base)).multiplyScalar(k))
}
/** Una tavola col suo smusso, lunga sulla x: dove = centro. */
export function tavola(w, h, d, colore, [x, y, z], seme = 1, neve = true) {
  const s = Math.min(0.02, d * 0.3), f = new THREE.Shape(), a = w / 2 - s, b = h / 2 - s, m = (i) => 0.012 * (caso(seme + i) - 0.5); f.moveTo(-a + m(1), -b); f.lineTo(a + m(2), -b); f.lineTo(a + m(3), b); f.lineTo(-a + m(4), b); f.closePath()
  let g = new THREE.ExtrudeGeometry(f, { depth: d - 2 * s, bevelEnabled: true, bevelSize: s, bevelThickness: s, bevelSegments: 2, steps: 1 }).translate(0, 0, -d / 2 + s); if (g.index) g = g.toNonIndexed()
  const p = g.attributes.position, S = new Float32Array(p.count * 4), c0 = new THREE.Color(colore).multiplyScalar(0.88 + 0.26 * caso(seme + 9)); for (let i = 0; i < p.count; i++) S.set([p.getX(i), p.getY(i) + p.getZ(i), caso(seme) * 9, neve ? 4.5 : 4], i * 4)
  g.setAttribute('scorza', new THREE.BufferAttribute(S, 4)); g.translate(x, y, z); return colora(g, (c) => c.copy(c0))
}
/** Un sasso scheggiato con la neve sopra. */
export function sasso(r, [x, y, z], seme = 1, colore = '#7d8088') {
  let g = masso(seme, 4, 0.8); g.deleteAttribute('cappa'); g = g.toNonIndexed(); g.scale(r, r, r); g.rotateY(seme * 2.1); g.translate(x, y, z)
  const n = g.attributes.position.count, S = new Float32Array(n * 4); for (let i = 0; i < n; i++) S[i * 4 + 3] = 3.5
  g.setAttribute('scorza', new THREE.BufferAttribute(S, 4)); const c0 = new THREE.Color(colore); return colora(g, (c) => c.copy(c0))
}
