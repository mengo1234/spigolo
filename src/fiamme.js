// Le fiamme dei focolari all'aperto: cinque veli girati verso chi guarda, lingue di rumore che salgono e si strappano, qualche favilla. Un disegno solo.
import * as THREE from 'three'
import { TEMPO } from './disegni.js'
import { LUCE } from './luce.js'

let mat = null
/** punti = [[x, y, z, altezza]…], alla base della fiamma. */
export function fiamme(punti) {
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false /* fa luce sua: con la foschia di luce.js di notte si spegneva coi cartelli e usciva verde */ })
    mat.onBeforeCompile = (s) => {
      s.uniforms.tempo = TEMPO; s.uniforms.uEspo = LUCE.uEspo
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 vampa; varying vec4 vFi;')
        .replace('#include <project_vertex>', `vec3 cen=(modelMatrix*vec4(position,1.)).xyz, dir=cameraPosition-cen; dir.y=0.; dir=normalize(dir+1e-5); vec3 lato=vec3(dir.z,0.,-dir.x);
          float hh=vampa.w; float vz=vampa.z-2., sc=1.-.22*abs(vz)+.10*mod(vampa.z,2.); cen+=lato*(vampa.x*hh*.46*sc+vz*hh*.115)+vec3(0.,vampa.y*hh*sc,0.)+dir*(mod(vampa.z*2.,5.)-2.)*hh*.07; vFi=vampa;
          vec4 mvPosition=viewMatrix*vec4(cen,1.); gl_Position=projectionMatrix*mvPosition;`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vFi; uniform float tempo, uEspo; float ah(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float an(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float y=vFi.y, s=vFi.z*17.3+3., t=tempo*(1.15+.13*vFi.z); vec2 q=vec2(vFi.x*.62,y*1.12-.20); // ogni velo è una lingua: una goccia che il rumore in salita sfilaccia e strappa in cima
          q.x+=(an(vec2(s,y*1.9-t*1.3))-.5)*.55*y+(an(vec2(s+q.x*4.,y*6.-t*3.1))-.5)*.16*y;
          vec2 r=vec2(q.x*4.2+s,q.y*2.6-t*2.3); float n=an(r)*.5+an(r*2.03+vec2(0.,-t*.7))*.27+an(r*4.1+vec2(0.,-t*1.6))*.15+an(r*8.3)*.08;
          float c1=1.-9.*pow(max(0.,length(q*vec2(1.9+q.y*1.7,.72))-n*.92*max(0.,q.y+.25)),1.15); c1=clamp(n*2.1*c1*(1.25-pow(y*1.04,4.)),0.,1.35);
          float v=smoothstep(.10,.62,c1), cuore=smoothstep(.72,1.18,c1);
          vec3 c=vec3(1.5*c1,.62*c1*c1*c1,.055*pow(c1,6.))*vec3(1.1,1.,1.); c=mix(c,c*1.35,cuore); c+=vec3(.02,.05,.22)*smoothstep(.16,.02,y)*v; diffuseColor.a=v*(.55+.35*cuore)*smoothstep(0.,.05,y)*smoothstep(1.,.85,abs(vFi.x));
          vec2 g=vec2(vFi.x*9.+s,y*9.-t*2.2), ig=floor(g); float f=step(.94,ah(ig+5.)), d=length(fract(g)-.5-(vec2(ah(ig),ah(ig+9.))-.5)*.6); f*=smoothstep(.16,.05,d)*step(.25,y)*(1.-y); c=mix(c,vec3(1.5,.42,.04),f); diffuseColor.a=max(diffuseColor.a,f*.9);
          diffuseColor.rgb=c*min(1.,.95/max(.3,uEspo)); if(diffuseColor.a<.01) discard; /* la stessa forza di giorno e con l'occhio aperto della notte */ }`)
    }
    mat.customProgramCacheKey = () => 'fiamme'
  }
  const p = [], v = [], I = []
  for (const [x, y, z, h] of punti) for (let k = 0; k < 5; k++) { const b = p.length / 3; for (const [u, w] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(x, y, z); v.push(u, w, k, h) } I.push(b, b + 1, b + 2, b, b + 2, b + 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('vampa', new THREE.Float32BufferAttribute(v, 4)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 2
  const m = new THREE.Mesh(g, mat); m.renderOrder = 5; m.onBeforeRender = () => { TEMPO.value = (performance.now() / 1000) % 3600 }; return m
}
