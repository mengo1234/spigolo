// Le impronte degli animali vicino a te, una per una: zoccoli a due unghie, zampe con i polpastrelli, il balzo della lepre, le dita degli
// uccelli, il solco di chi cade e le gocce di sangue. Ogni impronta è scavata nella luce della neve: scurisce la parte in ombra e accende
// l'orlo al sole. Un disegno solo per tutte; le più vecchie lasciano il posto alle nuove.
import * as THREE from 'three'
import { limita, liscio } from './animali-corpo.js'

export const IMPRONTA = { zoccolo: 0, zampa: 1, lepre: 2, uccello: 3, solco: 4, goccia: 5, schizzo: 5.3, pozza: 6, tana: 7, scarpone: 3.7 } // lo scarpone (orme-gente.js) sta prima delle gocce: sopra il 4,5 il disegno non è più scavato
const QUANTE = 900

/** L'ombra di contatto: sotto la pancia e attorno a ogni zampa la luce del cielo arriva meno. Senza, un animale all'ombra sembra sospeso. */
export class Ombre {
  constructor(scena, suolo, quante = 260) {
    this.suolo = suolo; this.max = quante; this.n = 0; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3])
    this.A = new THREE.InstancedBufferAttribute(new Float32Array(quante * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(quante * 4), 4); this.C = new THREE.InstancedBufferAttribute(new Float32Array(quante), 1); for (const a of [this.A, this.B, this.C]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('dove', this.A); g.setAttribute('modo', this.B); g.setAttribute('forza', this.C); g.instanceCount = 0
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -90, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
      vertexShader: `attribute vec4 dove, modo; attribute float forza; varying vec2 vQ; varying float vK;
        void main(){ float s=sin(dove.w), c=cos(dove.w); vec2 q=position.xz*modo.xy, p=vec2(c*q.x+s*q.y,-s*q.x+c*q.y); vQ=position.xz; vK=forza; gl_Position=projectionMatrix*viewMatrix*vec4(dove.x+p.x,dove.y+dot(modo.zw,p)+.02,dove.z+p.y,1.); }`,
      fragmentShader: 'varying vec2 vQ; varying float vK; void main(){ float r=dot(vQ,vQ), k=vK*exp(-r*3.2)*(1.-smoothstep(.6,1.,r)); if(k<.004) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.16,.24,.40),k),1.); }' })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.userData.senzaPiede = true; this.m.name = 'ombre'; scena.add(this.m)
  }
  comincia() { this.n = 0 }
  metti(x, z, verso, largo, lungo, forza) { if (this.n >= this.max || forza < 0.02) return; const i = this.n++, S = this.suolo, e = Math.max(0.15, lungo * 0.6), y = S(x, z); this.A.setXYZW(i, x, y, z, verso); this.B.setXYZW(i, largo, lungo, (S(x + e, z) - S(x - e, z)) / (2 * e), (S(x, z + e) - S(x, z - e)) / (2 * e)); this.C.setX(i, forza) }
  /** Stessa proiezione in partita e nella sala di posa, in coordinate mondo. */
  animale(C, d, vivo = true, inAria = false) {
    const f = 1 - liscio(38, 75, d)
    if (f <= 0) return
    const h = (C.O.anca || .2) * C.k
    if (!C.O.gambe.length) {
      if (!inAria) this.metti(C.x, C.z, C.rotta, 1.08 * h, 1.67 * h, .75 * f)
      return
    }
    const P = C.P, x = (P[0] + P[6]) / 2, z = (P[2] + P[8]) / 2
    const alto = vivo ? limita(C.volo ?? 0, 0, .5) : 0, L = Math.hypot(P[6] - P[0], P[8] - P[2]) || .5 * h
    const giuso = vivo && C.siede < .5 ? .62 : .9
    this.metti(x, z, Math.atan2(P[6] - P[0], P[8] - P[2]), h * .46, L * .5 + h * .62, giuso * f * (1 - alto))
    if (!vivo || d > 34) return
    for (let i = 0; i < 4; i++) {
      const p = C.piedi[i], q = 1 - limita(p.alto / (.25 * h), 0, 1)
      if (q > .05) this.metti(p.x, p.z, C.rotta, .13 * h, .17 * h, .72 * f * q)
    }
  }
  finisci() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) for (const [a, k] of [[this.A, 4], [this.B, 4], [this.C, 1]]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true } }
}

export class Tracce {
  constructor(scena, sole, suolo, quante = QUANTE) {
    this.suolo = suolo; this.quante = quante; this.i = 0; this.n = 0; this.da = 1e9; this.a = -1
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3])
    this.A = new THREE.InstancedBufferAttribute(new Float32Array(quante * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(quante * 4), 4); this.C = new THREE.InstancedBufferAttribute(new Float32Array(quante * 2), 2)
    for (const a of [this.A, this.B, this.C]) a.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('dove', this.A); g.setAttribute('cosa', this.B); g.setAttribute('pende', this.C); g.instanceCount = 0
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -60,
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, // il doppio prodotto: scurisce e schiarisce la neve che c'è già, con la sua luce
      uniforms: { uSole: { value: sole.clone() } },
      vertexShader: /* glsl */`
        attribute vec4 dove, cosa; attribute vec2 pende; varying vec2 vQ; varying vec4 vC; varying vec3 vN, vF, vLa; varying float vLontano;
        void main(){ float s=sin(dove.w), c=cos(dove.w), R=cosa.x*(cosa.y>4.5?1.3:cosa.y>3.9?1.5:2.1); vec2 q=position.xz; vQ=q*R/cosa.x; vC=cosa;
          vec2 p=vec2(c*q.x+s*q.y,-s*q.x+c*q.y)*R; vec3 w=vec3(dove.x+p.x,dove.y+dot(pende,p)+.014,dove.z+p.y);
          vN=normalize(vec3(-pende.x,1.,-pende.y)); vF=normalize(vec3(s,dot(pende,vec2(s,c)),c)); vLa=normalize(cross(vN,vF));
          vec4 v=viewMatrix*vec4(w,1.); vLontano=-v.z; gl_Position=projectionMatrix*v; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uSole; varying vec2 vQ; varying vec4 vC; varying vec3 vN, vF, vLa; varying float vLontano;
        float hh(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x); }
        float nn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float ov(vec2 p,vec2 c,vec2 r){ vec2 d=(p-c)/r; return 1.-smoothstep(.62,1.12,length(d)); }
        float forma(vec2 q){ float t=vC.y, h=0.; vec2 w=q+(vec2(nn(q*4.+vC.w*37.),nn(q*4.+9.+vC.w*37.))-.5)*.16;
          if(t<.5){ float a=.16-.05*w.y; h=max(ov(vec2(abs(w.x)-a-.12,w.y),vec2(0.),vec2(.27-.10*w.y,.74)), .75*max(ov(vec2(abs(w.x)-.24,w.y+.98),vec2(0.),vec2(.13,.13)),0.)); }
          else if(t<1.5){ h=ov(w,vec2(0.,-.34),vec2(.50,.36)); float x=abs(w.x); h=max(h,ov(vec2(x,w.y),vec2(.22,.50),vec2(.19,.27))); h=max(h,ov(vec2(x,w.y),vec2(.60,.12),vec2(.18,.26))); h=max(h,.8*ov(vec2(x,w.y),vec2(.23,.86),vec2(.05,.10))); }
          else if(t<2.5) h=ov(w,vec2(0.,0.),vec2(.42,.98));
          else if(t<3.5){ float l=0.; for(int i=-1;i<2;i++){ float a=float(i)*.52; vec2 d=vec2(sin(a),cos(a)); float s=clamp(dot(w,d),0.,.95); l=max(l,1.-smoothstep(.05,.13,length(w-d*s))); } l=max(l,1.-smoothstep(.05,.13,length(w-vec2(0.,clamp(w.y,-.7,0.))))); h=l; }
          else if(t<3.9){ vec2 p=q+(w-q)*.22; float l=mix(.27,.345,smoothstep(-.35,.35,p.y)), // la conca di un piede: punta tonda, il tacco appena più giù. Nessun disegno della suola: la neve non lo tiene
            d=length(vec2(p.x,max(0.,abs(p.y)-.98+l)))-l; h=(1.-smoothstep(-.26,.14,d+(nn(q*1.5+vC.w*23.)-.5)*.16))*(1.-.16*smoothstep(.30,.04,abs(p.y+.24)))*.60; }
          else h=ov(w,vec2(0.),vec2(.62,1.));
          float buca=1.-smoothstep(.55,1.45,length(w*vec2(1.25,1.))), eo=(length(w*vec2(1.2,1.))-1.42)*2.9, orlo=exp(-eo*eo); // nella neve alta la zampa scava un pozzetto con l'orlo smosso
          if(t>3.5&&t<3.9){ buca=1.-smoothstep(.62,1.12,length(w*vec2(1.7,.92))); eo=(length(w*vec2(1.6,.9))-1.22)*3.4; orlo=exp(-eo*eo)*1.2; return -h*(.26+.16*vC.z)-buca*vC.z*.42+orlo*(.006+vC.z*.10)*(.6+.6*nn(q*2.2+vC.w*11.)); } // lo scarpone: il buco segue il piede, l'orlo è neve smossa
          return -h*(.35+.35*vC.z)-buca*vC.z*1.05+orlo*vC.z*.16*(.5+.8*nn(q*2.)); }
        void main(){
          float lontano=1.-smoothstep(38.,60.,vLontano), fitto=max(fwidth(vQ.x),fwidth(vQ.y)); if(lontano<=0.) discard;
          if(vC.y>6.5){ float r=length(vQ)+(nn(vQ*3.+vC.w*20.)-.5)*.28, b=(r-.98)*5., k=mix(.10,1.,smoothstep(.34,.92,r))*(1.+.07*exp(-b*b)); gl_FragColor=vec4(vec3(mix(1.,k,lontano*(1.-smoothstep(1.1,1.28,length(vQ)))))*.5,1.); return; } // la bocca della tana
          if(vC.y>5.5){ // la pozza sotto chi è a terra: quattro forme, ognuna girata, schiacciata e sfrangiata a modo suo; il bordo si beve nella neve
            float w=fract(vC.w), fo=floor(w*4.), s=fract(w*4.); vec2 q=vQ*vec2(1.08+.5*s,1.08), m=vec2(nn(q*1.7+w*61.),nn(q*1.7+w*61.+7.))-.5; q+=m*.75+(vec2(nn(q*5.+w*23.),nn(q*5.+w*23.+5.))-.5)*.26; float d;
            if(fo<.5) d=length(q); // tonda, a lobi
            else if(fo<1.5) d=min(length(q-vec2(-.18,-.24))*1.35,length((q-vec2(.30,.42))*vec2(1.,1.25))*2.); // due che si toccano
            else if(fo<2.5) d=length(vec2(q.x*1.75+.75*q.y*q.y-.25,q.y*.98)); // una lingua curva
            else d=min(length(q-vec2(.1,-.1))*1.45,min(length(q-vec2(-.55,.36))*2.7,length(q-vec2(.34,.62))*3.4)); // una grande e due piccole
            float g=nn(vQ*22.+w*40.)*.6+nn(vQ*47.+w*11.)*.4, k=(1.-smoothstep(.42,1.02,d+(g-.5)*.62))*(1.-smoothstep(1.12,1.28,length(vQ))), denso=smoothstep(.72,.08,d+(g-.5)*.16); k*=mix(.62,1.,denso)*vC.z*lontano; if(k<.01) discard;
            gl_FragColor=vec4(mix(vec3(.5),mix(vec3(.90,.36,.31),vec3(.40,.018,.016),denso)*.5,k),1.); return; }
          if(vC.y>5.15){ // la goccia tirata nel verso del colpo: coda sottile, testa piena, uno spruzzo davanti
            float w=vC.w*50., y=vQ.y, x=vQ.x+(nn(vec2(y*2.6,w))-.5)*.22, l=mix(.035,.27,smoothstep(-1.05,.45,y))*sqrt(max(0.,1.-pow(max(0.,(y-.30)/.42),2.))), g=(nn(vQ*9.+w)-.5)*.10;
            float k=(1.-smoothstep(l*.45,l*1.2+.03,abs(x)+g))*smoothstep(-1.15,-.55,y)*(1.-smoothstep(.62,.72,y)); k=max(k,1.-smoothstep(.03,.10,length((vQ-vec2((fract(w)-.5)*.3,.98))*vec2(1.3,.8)))); k*=vC.z*lontano; if(k<.01) discard;
            gl_FragColor=vec4(mix(vec3(.5),mix(vec3(.80,.17,.13),vec3(.42,.02,.018),smoothstep(.0,.5,y+.4))*.5,k),1.); return; }
          if(vC.y>4.5){ // il sangue: gocce tonde con gli schizzi, o la macchia che si allarga
            float r=length(vQ), a=atan(vQ.y,vQ.x), n=nn(vQ*(vC.y>5.5?2.6:3.4)+vC.w*50.), k; k=1.-smoothstep(.55,.72,r+(n-.5)*.75+(vC.y>5.5?0.:.12*sin(a*7.+vC.w*40.)));
            vec2 c=floor(vQ*5.5), f=fract(vQ*5.5)-.5; float g=step(.80,hh(c+vC.w*91.))*(1.-smoothstep(.14,.30,length(f)))*step(r,1.25); k=max(k,g*.9)*vC.z*lontano; if(k<.01) discard;
            float denso=smoothstep(.75,.1,r+(n-.5)*.5); vec3 s=mix(vec3(.80,.17,.13),vec3(.40,.018,.016),denso); gl_FragColor=vec4(mix(vec3(.5),s*.5,k),1.); return; }
          float e=.05, h=forma(vQ), dx=(forma(vQ+vec2(e,0.))-h)/e, dz=(forma(vQ+vec2(0.,e))-h)/e; vec3 n=normalize(vN-(vLa*dx+vF*dz)*(vC.y>3.5&&vC.y<3.9?.23:.42));
          float piano=max(dot(vN,uSole),.16), k=mix(1.,.34*(1.+.72*clamp(h,-1.,.3))+.66*clamp(dot(n,uSole)/piano,0.,1.55),lontano*(1.-smoothstep(1.7,2.05,length(vQ))));
          k=clamp(k,.52,1.16);
          { float medio=1.-(.16+.20*vC.z)*(1.-smoothstep(.35,1.35,length(vQ*vec2(1.2,1.)))); k=mix(k,mix(1.,medio,lontano),smoothstep(.10,.42,fitto)); } // da lontano resta una fossetta morbida, non un anello di puntini
          if(vC.y>3.5&&vC.y<3.9) k=mix(1.,k,.8); // i passi della gente si devono intuire, non leggere come un timbro
          vec3 tinta=mix(vec3(k),vec3(k*.93,k*.97,k*1.05),smoothstep(1.,.6,k)); gl_FragColor=vec4(tinta*.5,1.);
        }`,
    })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.userData.senzaPiede = true; this.m.name = 'tracce'; scena.add(this.m)
  }
  /** r: mezza lunghezza in metri; verso: rotta (0 = +z); fondo 0–1: quanto è alta la neve (per il sangue: quanto copre). Torna il posto. */
  metti(tipo, x, z, r, verso = 0, fondo = 0.2) {
    const i = this.i; this.i = (i + 1) % this.quante; this.n = Math.max(this.n, i + 1); const e = Math.max(0.12, r), S = this.suolo, y = S(x, z)
    this.A.setXYZW(i, x, y, z, verso); this.B.setXYZW(i, r, tipo, fondo, (Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1); this.C.setXY(i, (S(x + e, z) - S(x - e, z)) / (2 * e), (S(x, z + e) - S(x, z - e)) / (2 * e)); this.segna(i); return i
  }
  /** Una macchia che cresce. */
  allarga(i, r) { this.B.setX(i, r); this.segna(i) }
  segna(i) { if (i < this.da) this.da = i; if (i > this.a) this.a = i }
  aggiorna() {
    if (this.a < 0) return
    for (const [q, k] of [[this.A, 4], [this.B, 4], [this.C, 2]]) { q.clearUpdateRanges(); q.addUpdateRange(this.da * k, (this.a - this.da + 1) * k); q.needsUpdate = true }
    this.da = 1e9; this.a = -1; this.g.instanceCount = this.n
  }
  /** Con il sangue spento spariscono anche le macchie che c'erano. */
  pulisci() { for (let i = 0; i < this.n; i++) if (this.B.getY(i) > 4.5) { this.B.setZ(i, 0); this.segna(i) } }
}
