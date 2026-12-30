// Il mirino, in un pezzo solo: quattro tacche che si aprono col movimento e col rinculo e si stringono sul bersaglio, il punto in mezzo, il cerchio che si
// riempie mentre l'arma è pronta di nuovo, le tacche in diagonale quando hai preso qualcuno. Sta nel punto dove arriva il colpo, grande uguale a ogni distanza.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { GLSL_FUOCO } from './spari.js'
import { FONDO, davanti } from './fumo-sopra.js'

const tinta = (c) => new THREE.Color(c).convertLinearToSRGB() // il colore com'è sullo schermo, uguale di giorno e di notte
const TINTE = { libero: tinta('#ffffff'), nemico: tinta('#ff4a30'), vietato: tinta('#aab4c2'), grave: tinta('#ff2f1c') }
export class Mirino extends THREE.Mesh {
  constructor() {
    const u = (value) => ({ value }), U = { uM: u(0.19), uApre: u(0.3), uTinta: u(new THREE.Color()), uA: u(0), uCarica: u(1), uModo: u(0), uPreso: u(1), uPresoT: u(new THREE.Color()), uFondoQui: FONDO.uFondoQui }
    super(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `uniform float uM,uA,uPreso; varying vec2 vU; void main(){ vU=position.xy; vec4 c=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.); if(c.w<=0.||(uA<=0.&&uPreso>=1.)){ gl_Position=vec4(2.,2.,2.,1.); return; } vec2 l=vec2(projectionMatrix[0][0],projectionMatrix[1][1]); gl_Position=vec4(c.xy/c.w+position.xy*uM*l/max(l.x,l.y),0.,1.); }`,
      fragmentShader: `${GLSL_ARIA} ${GLSL_FUOCO} varying vec2 vU; uniform vec3 uFondoQui; uniform float uApre,uA,uCarica,uModo,uPreso; uniform vec3 uTinta,uPresoT;
        float asta(vec2 q,float da,float a,float w){ return length(vec2(max(0.,max(da-q.x,q.x-a)),max(0.,abs(q.y)-w))); }
        void main(){ vec2 q=abs(vU); float r=length(vU), e=fwidth(vU.x), d=max(0.,r-.020);
          if(uModo<.5) d=min(d,min(asta(q,uApre,uApre+.17,.010),asta(q.yx,uApre,uApre+.17,.010))); else if(uModo<1.5){ float a=abs(atan(q.y,q.x)-.7854); d=min(d,a<.42?max(0.,abs(r-uApre-.10)-.011):9.); } else { vec2 k=vec2(vU.x+vU.y,vU.y-vU.x)*.7071; d=max(0.,min(abs(r-.20)-.013,r<.20?abs(k.y)-.013:9.)); }
          if(uCarica<1.) d=max(0.,r-.020); // mentre si ricarica resta il punto col cerchio, le tacche tornano quando è pronta
          float pieno=1.-smoothstep(0.,e*1.2,d), ombra=(1.-smoothstep(.012,.050,d))*.55; vec4 o=vec4(uTinta*pieno,max(pieno,ombra))*uA;
          if(uCarica<1.){ float g=atan(vU.x,vU.y)/6.28318; g=g<0.?g+1.:g; float c=max(0.,abs(r-.115)-.011), a=1.-smoothstep(0.,e*1.2,c), s=(1.-smoothstep(.008,.035,c))*.5; vec3 t=g<uCarica?vec3(1.,.69,.23):vec3(.25,.29,.35); o=mix(o,vec4(t*a,max(a,s)),max(a,s)*uA); }
          if(uPreso<1.){ vec2 k=abs(vec2(vU.x+vU.y,vU.y-vU.x)*.7071); if(k.x<k.y) k=k.yx; float su=.19+.12*(1.-smoothstep(0.,.25,uPreso)), c=asta(k,su,su+.21,.017), a=1.-smoothstep(0.,e*1.2,c), s=(1.-smoothstep(.012,.050,c))*.55, v=1.-smoothstep(.55,1.,uPreso); o=mix(o,vec4(uPresoT*a,max(a,s)),max(a,s)*v); }
          if(o.a<.01) discard; vec3 c=fuoco(o.rgb/max(o.a,.001)); if(uFondoQui.z>1.5) c=linearToOutputTexel(vec4(toneMapping(pow(max(c,vec3(0.)),vec3(2.2))/max(.05,uEspo)),1.)).rgb; gl_FragColor=vec4(c,o.a); }` /* dopo l'ultima passata lo sviluppo se lo fa da sé */ }))
    this.frustumCulled = false; this.renderOrder = 10; this.visible = false; this.U = U; this.apre = 0.3; this.t = 9; davanti(this)
  }
  /** Lo stato di adesso. k: quanto si vede; apre: quanto è largo; carica 0..1; modo: 0 fucile, 1 rosa di pallini, 2 non si spara; chi: 'libero' | 'nemico' | 'vietato'. */
  metti({ k, apre, carica, modo, chi }, dt) { const U = this.U; this.apre += (apre - this.apre) * (1 - Math.exp(-dt * (apre > this.apre ? 40 : 11))); U.uApre.value = this.apre; U.uA.value = k; U.uCarica.value = carica; U.uModo.value = modo; U.uTinta.value.lerp(TINTE[chi], 1 - Math.exp(-dt * 22)) }
  preso(grave) { this.t = 0; this.U.uPresoT.value.copy(grave ? TINTE.grave : TINTE.libero) }
  passo(dt) { this.t += dt; this.U.uPreso.value = Math.min(1, this.t / 0.34) }
}
