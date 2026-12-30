// La luce del faro dei Krampus: due fasci che girano piano, il bagliore della lente che si vede da mezza montagna e la chiazza che corre sulla neve.
// Un disegno solo e nessuna luce di three.js: tutto sta nello shader, e di giorno non si disegna. La torre è in krampus-faro.js.
import * as THREE from 'three'
import { TEMPO } from './disegni.js'
import { LUCE } from './luce.js'
import { FARO } from './krampus-faro.js'

/** Un giro ogni dodici secondi; divide 3600, dove TEMPO ricomincia. */
export const GIRO = 12
const LUNGO = 230, VICINO = 4.5, LONTANO = 88, SETTORI = 112, ANELLI = 20

/** `p`: il pezzo (x, y, z) nel mondo; `neve(x, z)`: la quota della neve, rampe comprese. */
export function fascio(p, neve) {
  const P = [], Q = [], I = [], quad = (v, che) => { const b = P.length / 3; for (const [a, c, d] of v) { P.push(a, c, d); Q.push(che[0], che[1]) } I.push(b, b + 1, b + 2, b, b + 2, b + 3) }
  // 0: i fasci, a tratti (x lungo 0–1, y di lato ±1); 1: il bagliore; 2: la neve
  for (const k of [0, 1]) for (let i = 0; i < 10; i++) { const a = (i / 10) ** 1.7, b = ((i + 1) / 10) ** 1.7; quad([[a, -1, 0], [b, -1, 0], [b, 1, 0], [a, 1, 0]], [0, k]) } quad([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], [1, 0])
  const b0 = P.length / 3; for (let j = 0; j <= ANELLI; j++) { const r = VICINO + (LONTANO - VICINO) * (j / ANELLI) ** 1.35; for (let i = 0; i <= SETTORI; i++) { const g = i / SETTORI * 2 * Math.PI, x = Math.sin(g) * r, z = Math.cos(g) * r; P.push(x, neve(p.x + x, p.z + z) - p.y + 0.07 + 0.0025 * r, z); Q.push(2, r) } }
  for (let j = 0; j < ANELLI; j++) for (let i = 0; i < SETTORI; i++) { const a = b0 + j * (SETTORI + 1) + i, c = a + SETTORI + 1; I.push(a, c, a + 1, a + 1, c, c + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('che', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, FARO.lente, 0), LUNGO + 5)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, uniforms: { tempo: TEMPO, uGiorno: LUCE.uGiorno, uEspo: LUCE.uEspo, uRay: LUCE.uRay },
    vertexShader: /* glsl */`attribute vec2 che; uniform float tempo; uniform vec4 uGiorno; varying vec4 vA; varying vec3 vP; varying float vK;
      const float GIRO=${(2 * Math.PI / GIRO).toFixed(7)};
      void main(){
        float acceso=smoothstep(.03,.45,uGiorno.w), g=tempo*GIRO; vec3 L=(modelMatrix*vec4(0.,${FARO.lente.toFixed(2)},0.,1.)).xyz; vec3 w; vK=acceso; vA=vec4(che.x,position.xy,che.y);
        if(che.x<.5){ // un nastro lungo l'asse del fascio, sempre girato verso chi guarda
          float a=g+che.y*3.14159265; vec3 d=normalize(vec3(sin(a),.012,cos(a))), q=L+d*(.35+position.x*${LUNGO.toFixed(1)}), v=cameraPosition-q; vec3 lato=cross(d,v); float l=length(lato), D=max(length(v),.01); lato/=max(l,.001);
          float largo=.80+position.x*${LUNGO.toFixed(1)}*.074; w=q+lato*position.y*largo; vA.zw=vec2(position.y*largo,largo); // si divide nel punto: se no la sfumatura si piega a ogni tratto e il bordo va a zig-zag
          float verso=dot(normalize(cameraPosition-L),d); // più forte quando ci viene incontro, come la polvere controluce
          vK*=smoothstep(.02,.16,l/D)*smoothstep(1.5,9.,D)*(.55+.9*pow(max(0.,verso),6.)); }
        else if(che.x<1.5){ vec3 v=cameraPosition-L; float D=length(v); v/=D; vec3 s=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.)), u=cross(v,s); float a=atan(v.x,v.z)-g, dritto=pow(abs(cos(a)),60.); // il lampo di quando la lente guarda proprio noi
          float r=max(3.6,D*.044)*(1.+.55*dritto); w=L+v*min(1.35,D*.5)+(s*position.x+u*position.y)*r; vK*=(.62+1.25*dritto)*smoothstep(1.2,6.,D); vA.w=dritto; }
        else { w=(modelMatrix*vec4(position,1.)).xyz; vec2 h=w.xz-L.xz; float a=atan(h.x,h.y)-g; a=abs(mod(a+1.5707963,3.14159265)-1.5707963); float r=che.y; vA.y=a; vK*=smoothstep(${VICINO.toFixed(1)},22.,r)*(1.-smoothstep(38.,${LONTANO.toFixed(1)},r)); }
        vP=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); if(acceso<.002) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: /* glsl */`uniform float tempo,uEspo; uniform vec3 uRay; varying vec4 vA; varying vec3 vP; varying float vK;
      float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
      float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 c; float D=length(cameraPosition-vP);
        if(vA.x<.5){ float s=vA.z/max(vA.w,.01), k=exp(-s*s*3.4)*(1.-smoothstep(.55,1.,abs(s))), l=vA.y; vec3 q=vP+vec3(tempo*.55,-tempo*.32,tempo*.21); float aria=.74+.38*n3(q*.13)+.14*n3(q*.55); // la foschia che passa: larga, se no il fascio sembra tremare
          float cuore=exp(-s*s*13.)*exp(-l*4.2); c=(vec3(1.,.60,.26)*k*.44*(exp(-l*2.6)*.88+.12)+vec3(1.,.82,.54)*cuore*.34)*aria*pow(1.-l,1.2); }
        else if(vA.x<1.5){ vec2 p=vA.yz; float r=length(p); if(r>1.) discard; float o=1.-smoothstep(.55,1.,r), a=.030/(r*r+.030)*o, b=exp(-r*5.5)*o, raggi=exp(-abs(p.y)*34.)*exp(-abs(p.x)*3.4)*o*vA.w; c=vec3(1.,.80,.50)*a*.95+vec3(1.,.42,.13)*b*.62+vec3(1.,.66,.34)*raggi*.8; }
        else { float a=vA.y, k=exp(-a*a*46.)*.85+exp(-a*a*7.)*.15; c=vec3(1.,.66,.36)*k*.34*(.86+.28*n3(vP*1.3)); }
        c*=vK*exp(-D*.00030); c+=(h3(vec3(gl_FragCoord.xy,1.))-.5)/255.*step(.001,c.r); c=max(c,vec3(0.));
        gl_FragColor=vec4(uLineare>.5 ? pow(c,vec3(2.2))/max(.05,uEspo) : c, 1.); }` }))
  m.name = 'krampus-fascio'; m.renderOrder = 6; m.position.set(p.x, p.y, p.z); m.userData = { breccia: false, senzaUrto: true, fino: true }; m.onBeforeRender = () => { TEMPO.value = (performance.now() / 1000) % 3600 }; return m
}
