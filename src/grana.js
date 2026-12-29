// La grana della neve in un'immagine: valore e pendenza del rumore, calcolati una volta dalla scheda grafica.
// Prima ogni punto della neve rifaceva questi conti una quarantina di volte; adesso li legge, e da lontano non sfarfalla.
import * as THREE from 'three'

const P = 32, L = 1024
let fatta = null
/** Da mettere negli uniform come `uGrana`. R valore, GB pendenza nei due versi, A solo l'ottava grossa. */
export function grana(renderer) {
  if (fatta) return fatta
  const rt = new THREE.WebGLRenderTarget(L, L, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 })
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: /* glsl */`
    varying vec2 v;
    float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
    vec3 nd(vec2 p, float giro){ vec2 i=floor(p), f=p-i, u=f*f*(3.-2.*f), du=6.*f*(1.-f), j=mod(i+1.,giro); i=mod(i,giro);
      float a=hh(i), b=hh(vec2(j.x,i.y)), c=hh(vec2(i.x,j.y)), d=hh(j), k=a-b-c+d;
      return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y, du*vec2(b-a+k*u.y, c-a+k*u.x)); }
    void main(){ vec2 p=v*${P}.; vec3 a=nd(p,${P}.), b=nd(p*2.25+7.,${P * 2.25}.), c=nd(p*5.125+3.,${P * 5.125}.);
      vec2 g=a.yz*.6+b.yz*.28*2.25+c.yz*.12*5.125;
      gl_FragColor=vec4(a.x*.6+b.x*.28+c.x*.12, g/6.+.5, a.x); }` })
  const s = new THREE.Scene(), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; s.add(o)
  const prima = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(prima)
  m.dispose(); o.geometry.dispose()
  return (fatta = { value: rt.texture })
}

/** gb = rumore a tre ottave (0-1), gd = la sua pendenza, nn1 = la sola ottava grossa. */
export const GLSL_GRANA = /* glsl */`
  uniform sampler2D uGrana;
  float gb(vec2 p){ return texture2D(uGrana,p*${1 / P}).r; }
  vec2 gd(vec2 p){ return (texture2D(uGrana,p*${1 / P}).gb-.5)*6.; }
  float nn1(vec2 p){ return texture2D(uGrana,p*${1 / P}).a; }`
