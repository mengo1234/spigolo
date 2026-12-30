// Il fucile di precisione, tutto quello che non è la mano: il fiato che muove il reticolo, il colpo che viaggia e scende, la vista dentro l'ottica.
// La vista è la scena di sempre con la camera davanti alla bocca e il campo stretto, più un foglio solo sopra: nessuna seconda scena. Prova: node prove/ottica.mjs
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { GLSL_FUOCO } from './spari.js'

export const G = 9.81, ZERO = 100 // l'ottica è tarata a cento metri: oltre si mira più alto, le tacche sotto il centro sono i 300, 500 e 700
export const TACCHE = [300, 500, 700]
/** Di quanto è sceso il colpo dopo `d` metri. */
export const caduta = (d, veloce) => G * (d / veloce) ** 2 / 2
/** L'angolo in su che fa passare il colpo dal centro a `ZERO` metri. */
export const alzo = (veloce) => caduta(ZERO, veloce) / ZERO
/** Di quanto sta sotto il centro un colpo a `d` metri, in radianti. */
export const sotto = (d, veloce) => caduta(d, veloce) / d - alzo(veloce)

/** Il fiato dietro il mirino. fermezza: 1 in piedi, .5 in ginocchio, .2 sdraiato. passo() torna { x, y } in radianti, dove va il reticolo. */
export class Fiato {
  constructor() { this.t = 0; this.aria = 1; this.trattiene = false; this.k = 0; this.stanco = 0; this.o = { x: 0, y: 0 }; this.dentro = false }
  passo(dt, vuole, fermezza = 1) {
    if (this.trattiene) { this.aria = Math.max(0, this.aria - dt / 4.5); if (!vuole || !this.aria) { this.trattiene = false; this.stanco = 1 - this.aria } }
    else { this.aria = Math.min(1, this.aria + dt / 5); if (vuole && !this.eraVuole && this.aria > .3) this.trattiene = true } // finito il fiato bisogna lasciare e riprendere
    this.eraVuole = vuole; this.stanco = Math.max(0, this.stanco - dt / 3.2); this.k += ((this.trattiene ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 7))
    this.t += dt * (1 + 1.1 * this.stanco) * (1 - .8 * this.k); const f = this.t * 1.7, forte = .0042 * fermezza * (1 + 1.5 * this.stanco) * (1 - .9 * this.k)
    const era = this.dentro; this.dentro = Math.cos(f) > 0; this.cambia = era !== this.dentro
    this.o.y = forte * (Math.sin(f) + .16 * Math.sin(this.t * 7.3)); this.o.x = forte * (.55 * Math.sin(f * .5 + 1) + .13 * Math.sin(this.t * 6.1 + 2)); return this.o
  }
}

/** Un colpo in volo: parte da `o` verso `v` (già con l'alzo). avanza() percorre dt secondi a pezzi e chiede a `raggio(o, v, max)` che cosa c'è in ognuno. */
export class Volo {
  constructor(o, v, veloce, lontano) { this.p = { x: o.x, y: o.y, z: o.z }; this.v = { x: v.x * veloce, y: v.y * veloce, z: v.z * veloce }; this.lontano = lontano; this.s = 0; this.w = { x: v.x, y: v.y, z: v.z } }
  /** null: vola ancora · { fine: true }: si è perso · altrimenti quello che ha trovato. */
  avanza(dt, raggio, pezzo = 45) {
    let resta = dt
    while (resta > 1e-6) {
      const l0 = Math.hypot(this.v.x, this.v.y, this.v.z), h = Math.min(resta, pezzo / l0); resta -= h; this.v.y -= G * h / 2
      const l = Math.hypot(this.v.x, this.v.y, this.v.z), L = l * h, w = this.w; w.x = this.v.x / l; w.y = this.v.y / l; w.z = this.v.z / l
      const q = raggio(this.p, w, L); if (q?.fermo) return { fine: true, fermo: true }; if (q?.tipo) { this.da = { ...this.p }; return { ...q, fatti: this.s + q.t } }
      this.p.x += w.x * L; this.p.y += w.y * L; this.p.z += w.z * L; this.v.y -= G * h / 2; this.s += L; if (this.s >= this.lontano) return { fine: true }
    }
    return null
  }
}
/** Prima di sparare: la strada vera del colpo incontra qualcuno che non si tocca? */
export function vietata(o, v, veloce, lontano, raggio) { return !!new Volo(o, v, veloce, lontano).avanza(9, raggio)?.fermo }

/** Il foglio davanti agli occhi. */
export class Ottica extends THREE.Mesh {
  constructor() {
    const u = (value) => ({ value }), c = globalThis.document?.createElement?.('canvas'); if (c) { c.width = 160; c.height = 40 }
    const T = c?.getContext ? new THREE.CanvasTexture(c) : new THREE.DataTexture(new Uint8Array(4), 1, 1); T.needsUpdate = true
    const U = { uK: u(0), uLato: u(1.7), uC: u(new THREE.Vector2()), uTac: u(new THREE.Vector3()), uAria: u(1), uTieni: u(0), uNumeri: u(T), uPx: u(.002), uSole: u(new THREE.Vector3()) }
    super(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vU; void main(){ vU=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `${GLSL_ARIA} ${GLSL_FUOCO} varying vec2 vU; uniform float uK,uLato,uAria,uTieni,uPx; uniform vec2 uC; uniform vec3 uTac,uSole; uniform sampler2D uNumeri;
        float riga(float d,float w){ return 1.-smoothstep(w,w+uPx*1.3,abs(d)); }
        void main(){
          vec2 p=vU*(uLato>1.?vec2(uLato,1.):vec2(1.,1./uLato)); // il lato corto va da -1 a 1
          if(uK<.5){ float a=smoothstep(.1,.46,uK)*smoothstep(1.9-3.6*uK,2.3-3.6*uK,length(p)+.5*uK); a=max(a,smoothstep(.38,.5,uK)); gl_FragColor=vec4(0.,0.,0.,a); return; }
          float apre=smoothstep(.5,1.,uK), R=.93*mix(.25,1.,apre); vec2 o=p-uC*.9; float r=length(o);
          // il tubo: nero fuori, un filo di metallo sul bordo, l'ombra che stringe dalla parte dove l'occhio non è in centro
          float fuori=smoothstep(R-uPx,R+uPx*2.,r), bordo=smoothstep(R*.70,R*1.01,length(p-uC*3.2)); vec3 c=vec3(0.); float a=max(fuori,bordo*bordo*.96);
          float anello=smoothstep(R+.004,R+.012,r)*(1.-smoothstep(R+.026,R+.05,r)); c+=vec3(.030,.033,.038)*anello*(.4+.6*clamp(dot(normalize(o+1e-4),normalize(vec2(-.4,.9))),0.,1.));
          // il velo delle lenti: un'ombra viola in alto, e il sole che ci entra quando gli si va incontro
          float velo=smoothstep(R*.55,R*.98,r)*(1.-fuori); c+=vec3(.045,.028,.075)*velo*clamp(o.y*.8+.2,0.,1.)*(1.-a*.7);
          float s=uSole.z*(1.-fuori); c+=vec3(1.,.86,.62)*s*(.10+.45*exp(-7.*length(o-uSole.xy))); a=max(a,s*.10);
          // il reticolo: quattro aste che si assottigliano, il punto in mezzo, le tacche per i 300, 500 e 700 metri
          vec2 q=p-uC; float f=uPx*.55, aste=max(max(riga(q.y,f)*step(abs(q.x),R)*step(.022,abs(q.x)),riga(q.x,f)*step(abs(q.y),R)*step(.022,abs(q.y))),max(riga(q.y,.0075)*step(.40,abs(q.x)),riga(q.x,.0075)*step(.40,-q.y)));
          aste=max(aste,1.-smoothstep(.0042,.0042+uPx*1.3,length(q)));
          for(int i=0;i<3;i++){ float y=i==0?uTac.x:i==1?uTac.y:uTac.z, l=i==0?.052:i==1?.038:.026; aste=max(aste,riga(q.y+y,f*1.25)*step(abs(q.x),l)); }
          for(int i=1;i<4;i++){ float x=float(i)*.1; aste=max(aste,riga(abs(q.x)-x,f*1.2)*step(abs(q.y),.012)); }
          aste*=1.-fuori; float centro=1.-smoothstep(.0042,.0042+uPx*1.3,length(q)); c=mix(c,vec3(.95,.13,.07)*centro,max(aste,0.)); a=max(a,aste*.94);
          // la distanza letta dal telemetro, e il fiato che resta: un arco in basso
          vec2 n=(q-vec2(.30,-.30))/vec2(.24,.06)+.5; if(n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){ float t=texture2D(uNumeri,n).a*(1.-fuori); c=mix(c,vec3(.98,.24,.10),t); a=max(a,t*.95); }
          float g=atan(o.x,-o.y); if(uTieni>.01&&abs(g)<.42){ float arco=riga(r-R*.90,.0055), pieno=step(abs(g),.42*uAria); c=mix(c,mix(vec3(.20,.22,.25),mix(vec3(1.,.35,.16),vec3(.92,.95,.98),smoothstep(.15,.5,uAria)),pieno),arco*uTieni); a=max(a,arco*uTieni*.9); }
          a=max(a,1.-smoothstep(.5,.62,uK)); gl_FragColor=vec4(fuoco(c/max(a,.02)),a); }` }))
    this.frustumCulled = false; this.renderOrder = 12; this.visible = false; this.U = U; this.tela = c; this.letti = -1; this.T = T
  }
  /** metri: quanto è lontano quello che si guarda (null: cielo). */
  leggi(metri) {
    const n = metri == null ? 0 : metri < 100 ? Math.round(metri) : Math.round(metri / 5) * 5; if (n === this.letti || !this.tela?.getContext) return; this.letti = n
    const x = this.tela.getContext('2d'); x.clearRect(0, 0, 160, 40); x.fillStyle = '#fff'; x.font = '600 30px ui-monospace, Consolas, monospace'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(n ? `${n} m` : '– – –', 6, 21); this.T.needsUpdate = true
  }
  /** k 0..1 (oltre .5 si è dentro) · fov in gradi · scarto {x,y} in radianti · veloce m/s · aria 0..1 · sole: [x, y, quanto] sullo schermo. */
  metti({ k, fov, lato, alto = 1080, scarto, veloce, aria, tieni, sole }) {
    const U = this.U, m = Math.tan(fov * Math.PI / 360) * Math.min(1, lato); this.visible = k > .01; if (!this.visible) return
    U.uK.value = k; U.uLato.value = lato; U.uPx.value = 2 / Math.min(alto, alto * lato); U.uC.value.set(scarto.x / m, scarto.y / m); U.uTac.value.set(...TACCHE.map((d) => sotto(d, veloce) / m)); U.uAria.value = aria; U.uTieni.value = tieni; U.uSole.value.set(...(sole ?? [0, 0, 0]))
  }
}
