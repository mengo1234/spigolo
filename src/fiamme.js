// Le fiamme dei focolari all'aperto: tre veli girati verso chi guarda, lingue di rumore che salgono e si strappano, qualche favilla. Un disegno solo.
import * as THREE from 'three'
import { TEMPO } from './disegni.js'

let mat = null
/** punti = [[x, y, z, altezza]…], alla base della fiamma. */
export function fiamme(punti) {
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })
    mat.onBeforeCompile = (s) => {
      s.uniforms.tempo = TEMPO
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 vampa; varying vec4 vFi;')
        .replace('#include <project_vertex>', `vec3 cen=(modelMatrix*vec4(position,1.)).xyz, dir=cameraPosition-cen; dir.y=0.; dir=normalize(dir+1e-5); vec3 lato=vec3(dir.z,0.,-dir.x);
          float hh=vampa.w; cen+=lato*(vampa.x*hh*.42+(vampa.z-1.)*hh*.16)+vec3(0.,vampa.y*hh*(1.-.18*abs(vampa.z-1.)),0.)+dir*(vampa.z-1.)*hh*.12; vFi=vampa;
          vec4 mvPosition=viewMatrix*vec4(cen,1.); gl_Position=projectionMatrix*mvPosition;`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vFi; uniform float tempo; float ah(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float an(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float y=vFi.y, s=vFi.z*17.3, t=tempo*(1.7+.2*vFi.z); vec2 q=vec2(vFi.x*2.1+s,y*2.4-t); float storta=(an(q*vec2(.8,1.)+3.)-.5)*(.25+1.1*y), x=vFi.x+storta;
          float n=an(vec2(x*3.1+s,y*3.4-t*1.5))*.6+an(vec2(x*7.+s,y*7.5-t*2.6))*.4, alta=.52+.42*an(vec2(s,tempo*1.1))+.25*an(vec2(x*2.+s,tempo*2.));
          float lar=(.72-.30*y)*smoothstep(0.,.10,y+.05)*(1.-.75*pow(min(1.,y/alta),2.2)), corpo=1.-smoothstep(lar*.35,lar,abs(x)); corpo*=1.-smoothstep(alta*.55,alta,y); float k=corpo*1.38-(1.-n)*(.86+1.0*y);
          float v=smoothstep(.02,.30,k), cuore=smoothstep(.50,1.05,k+.25*(1.-y)-.15);
          vec3 c=mix(vec3(.80,.085,.004),vec3(1.05,.27,.012),smoothstep(.05,.50,k)); c=mix(c,vec3(1.25,.60,.07),cuore); diffuseColor.a=v*(.42+.40*cuore)*smoothstep(0.,.05,y);
          vec2 g=vec2(vFi.x*9.+s,y*9.-t*2.2), ig=floor(g); float f=step(.94,ah(ig+5.)), d=length(fract(g)-.5-(vec2(ah(ig),ah(ig+9.))-.5)*.6); f*=smoothstep(.16,.05,d)*step(.25,y)*(1.-y); c=mix(c,vec3(1.5,.42,.04),f); diffuseColor.a=max(diffuseColor.a,f*.9);
          diffuseColor.rgb=c; if(diffuseColor.a<.01) discard; }`)
    }
    mat.customProgramCacheKey = () => 'fiamme'
  }
  const p = [], v = [], I = []
  for (const [x, y, z, h] of punti) for (let k = 0; k < 3; k++) { const b = p.length / 3; for (const [u, w] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(x, y, z); v.push(u, w, k, h) } I.push(b, b + 1, b + 2, b, b + 2, b + 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('vampa', new THREE.Float32BufferAttribute(v, 4)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 2
  const m = new THREE.Mesh(g, mat); m.renderOrder = 5; m.onBeforeRender = () => { TEMPO.value = (performance.now() / 1000) % 3600 }; return m
}
