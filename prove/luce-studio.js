// La luce delle pagine di prova che mostrano un oggetto da solo: sole, cielo e riflessi fissi, senza la montagna attorno (il cielo del gioco,
// src/cielo.js, ha bisogno di tutto il paesaggio). `A` è { r, scena }: riceve `sole` e `volta`.
import * as THREE from 'three'
export const SOLE = new THREE.Vector3(-0.56, 0.47, 0.68).normalize()
export function luceStudio(A) { luci.call(A); cielo.call(A); return A }
function luci() {
  this.sole = new THREE.DirectionalLight(new THREE.Color(1, 0.86, 0.66), 4.5)
  this.sole.castShadow = true; this.sole.shadow.mapSize.set(2048, 2048)
  Object.assign(this.sole.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 })
  this.sole.shadow.bias = -0.00006; this.sole.shadow.normalBias = 0.035; this.sole.shadow.radius = 2
  this.scena.add(this.sole, this.sole.target, new THREE.HemisphereLight(new THREE.Color(0.36, 0.56, 1), new THREE.Color(0.66, 0.68, 0.78), 0.85))
}
function cielo() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { uSole: { value: SOLE }, uTempo: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`
    varying vec3 d; uniform vec3 uSole; uniform float uTempo;
    float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
    float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int k=0;k<5;k++){ s+=a*nn(p); p=p*2.13+vec2(7.3,3.1); a*=.5; } return s; }
    void main(){ vec3 r=normalize(d); float y=max(r.y,0.), s=max(dot(r,uSole),0.);
      vec3 c=mix(vec3(.45,.63,.90),vec3(.028,.13,.44),pow(y,.5));
      c+=vec3(1.,.72,.42)*(pow(s,5.)*.16+pow(s,60.)*.4)+vec3(1.,.93,.8)*smoothstep(.9992,.99965,s)*9.;
      vec2 p=r.xz/(y+.13)*1.25+vec2(uTempo*.003,0.);
      float n=fbm(p*vec2(1.,1.35)), velo=fbm(p*vec2(.6,3.4)+21.);
      c=mix(c,vec3(.72,.82,.98),smoothstep(.5,.85,velo)*.38*smoothstep(.05,.3,y));
      float nube=smoothstep(.55,.8,n)*smoothstep(.015,.14,y);
      float ombra=smoothstep(.45,.8,fbm(p*vec2(1.,1.35)+uSole.xz*.16));
      c=mix(c,mix(vec3(1.06,1.02,.98),vec3(.40,.50,.70),ombra)*(1.+pow(s,4.)*.3),nube*.93);
      c=mix(vec3(.36,.53,.83),c,smoothstep(-.02,.09,r.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  this.volta = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), m); this.volta.renderOrder = -10; this.volta.frustumCulled = false; this.scena.add(this.volta)
  const s = new THREE.Scene(), c = this.volta.clone(); c.renderOrder = 0
  const terra = new THREE.Mesh(new THREE.CircleGeometry(55, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.78, 0.92) }))
  terra.rotation.x = -Math.PI / 2; terra.position.y = -2; s.add(c, terra)
  const p = new THREE.PMREMGenerator(this.r); this.scena.environment = p.fromScene(s, 0.03).texture; this.scena.environmentIntensity = 0.4; p.dispose()
}
