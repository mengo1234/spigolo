// Il fuoco che si vede: lingue di fiamma che salgono e si sfilacciano, fumo denso scuro sotto e chiaro dove lo prende il sole, il riverbero sulla neve,
// la neve sciolta e sporca attorno, la carrozzeria che brucia a chiazze (vernice che bolle, fuliggine, ferro nudo, ruggine, cenere, braci) e i pezzi che si staccano.
// Chi brucia e per quanto lo decide src/danni.js: qui si chiama `fiamma` a ogni fotogramma per ogni fuoco acceso.
import * as THREE from 'three'
import { trama } from './getto.js'
import { GLSL_ARIA } from './luce.js'
import { perLivello } from './qualita.js'
import { ARIA_VIVA } from './spruzzi.js'
import { Corpo } from './urti-conti.js'

export const INCENDIO = { lingue: 22, sbuffi: 130, fumo: 21, segni: 6 } // lingue: per fuoco; sbuffi: di fumo in tutto; fumo: quanti al secondo
perLivello(INCENDIO, { leggera: { lingue: 11, sbuffi: 44, fumo: 7 }, media: { lingue: 16, sbuffi: 74, fumo: 12 }, ultra: { lingue: 32, sbuffi: 190, fumo: 26 } })
const LINGUE = 260, SBUFFI = 200, V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b) => a + (b - a) * Math.random(), caso = (k, s) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v) }
const lama = (n, nomi) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; const A = nomi.map((k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a }); return [g, A] }
const PREMOLTO = { side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }

export class Incendio {
  constructor(scena, M) {
    Object.assign(this, { scena, M, t: 0, n: 0, staccati: [], segni: [] }); const mappa = this.mappa = trama(), uT = this.uT = { value: 0 }
    { const [g, A] = lama(LINGUE, ['piede', 'lingua', 'soffio']); this.A = A
      this.fuoco = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMOLTO, uniforms: { mappa: { value: mappa }, uT },
        vertexShader: /* glsl */`
        attribute vec4 piede, lingua, soffio; varying vec2 vU, vM; varying vec4 vL; varying float vT; // piede: dove, e quanto è alta. lingua: larga, seme, forza, tipo (1 = riverbero a terra, 0,3 = cortina larga con tante punte). soffio: vento
        void main(){
          vU=position.xy; vM=vec2(position.x*lingua.x,position.y*piede.w); vL=lingua; vT=soffio.w; vec3 c=piede.xyz, p;
          if(lingua.w>.5){ p=c+vec3(position.x*lingua.x,0.,(position.y*2.-1.)*lingua.x); p.y+=soffio.x*(p.x-c.x)+soffio.z*(p.z-c.z); vec3 a=cameraPosition-p; p+=a*min(.35,1.6/max(length(a),.1)); /* verso gli occhi lungo lo stesso raggio: sullo schermo non si sposta, ma le gobbe della neve non lo tagliano */ vU.y=position.y*2.-1.; }
          else { vec3 a=cameraPosition-c; vec3 d=normalize(vec3(-a.z,0.,a.x)); float y=position.y; p=c+d*position.x*lingua.x*(.8+.5*y)+vec3(0.,y*piede.w,0.)+vec3(soffio.x,0.,soffio.z)*y*y*piede.w*.32; p+=normalize(a)*(lingua.w>.1?soffio.w:.05); }
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
        fragmentShader: /* glsl */`
        ${GLSL_ARIA}
        vec3 ariaFuoco(vec3 c){ return uLineare>.5 ? pow(c,vec3(2.2))/max(.05,uEspo) : c; } // fa luce da sé: di notte non si scurisce
        uniform sampler2D mappa; uniform float uT; varying vec2 vU, vM; varying vec4 vL; varying float vT;
        void main(){
          if(vL.w>.5){ float r=length(vU); float k=exp(-r*r*3.2)*(1.-smoothstep(.7,1.,r))*vL.z; if(k<.004) discard; gl_FragColor=vec4(ariaFuoco(vec3(1.,.36,.07)*k),0.); return; }
          if(vL.w>.1){ // la cortina: i conti sono in metri, così grande o piccola ha la stessa grana
            float y=vU.y, s=vL.y*17., t=uT; vec2 m=vM; float o=texture2D(mappa,vec2(m.x*.22+s,m.y*.12-t*.20)).r-.5; m.x+=o*.95*y+(texture2D(mappa,vec2(m.x*.5+s,m.y*.34-t*.62)).r-.5)*.42*smoothstep(0.,.4,y);
            float cima=texture2D(mappa,vec2(m.x*.34+s*1.3,t*.13+s)).r, cima2=texture2D(mappa,vec2(m.x*.95+s*.7,t*.31+s)).r, H=clamp((cima*.62+cima2*.45-.17)*1.95,.16,1.); float lato=abs(vU.x+o*.9*(.35+y)+(cima2-.5)*.5); H*=1.-smoothstep(.25,.92,lato)*.93; // quanto è alta qui la fiamma
            float h=y/max(.06,H), a=texture2D(mappa,vec2(m.x*.42+s,m.y*.23-t*.55)).r, b=texture2D(mappa,vec2(m.x*1.05+s*1.7,m.y*.48-t*1.05)).g, c=texture2D(mappa,vec2(m.x*2.3+s,m.y*.95-t*1.7)).r;
            float d=1.12-h+(a-.5)*1.1*(.25+h)-(1.-b)*.80*smoothstep(.1,1.,h)-(c-.5)*.35, dens=smoothstep(.02,.30,d)*smoothstep(0.,.16,y+(c-.5)*.10+(a-.5)*.12)*(1.-smoothstep(.50,.92,lato))*(1.-smoothstep(.80,1.,abs(vU.x)))*(1.-smoothstep(.86,1.,y)), vivo=dens*vL.z; if(vivo<.012) discard;
            float caldo=clamp(d*1.02+.10+(c-.5)*.85-(1.-b)*.72+(a-.5)*.7-smoothstep(.3,.9,lato)*.35,0.,1.);
            vec3 col=mix(vec3(.42,.035,.006),vec3(.96,.19,.014),smoothstep(0.,.30,caldo)); col=mix(col,vec3(1.,.44,.055),smoothstep(.24,.56,caldo)); col=mix(col,vec3(1.,.80,.38),smoothstep(.56,.92,caldo));
            float copre=vivo*mix(.62,.95,smoothstep(.0,.45,caldo)); gl_FragColor=vec4(ariaFuoco(col)*copre,copre*mix(.80,.95,caldo)); return; }
          float y=vU.y, s=vL.y*17., corre=uT*(1.15+.5*fract(vL.y*7.));
          float a=texture2D(mappa,vec2(vU.x*.16+s,y*.30-corre*.42)).r, b=texture2D(mappa,vec2(vU.x*.42+s*1.7,y*.62-corre*.95)).g, c=texture2D(mappa,vec2(vU.x*.9+s*.3,y*1.25-corre*1.55)).r;
          float x=vU.x+(a-.5)*2.3*smoothstep(0.,.55,y)+(b-.62)*.8*y; // la lingua serpeggia: ferma al piede, libera in cima
          float largo=.62*pow(max(0.,1.-y),.62)*smoothstep(-.22,.24,y)+.02, d=1.-abs(x)/largo;
          float buchi=(1.-b)*1.15+(c-.5)*.9, dens=smoothstep(0.,.62,d*1.1-buchi*(.18+1.05*y)); dens*=1.-smoothstep(.52,1.,y+(a-.5)*.9); dens*=smoothstep(0.,.10,y+.02+(c-.5)*.08)*(1.-smoothstep(.82,1.,abs(vU.x)));
          float vivo=dens*vL.z; if(vivo<.012) discard;
          float filo=texture2D(mappa,vec2(vU.x*1.5+s+(a-.5),y*.8-corre*1.25)).g; float caldo=clamp(dens*1.02-y*.80+.04+(c-.5)*.75-(1.-filo)*.75,0.,1.); // dal rosso scuro dei bordi al giallo quasi bianco del cuore
          vec3 col=mix(vec3(.50,.045,.008),vec3(1.,.23,.018),smoothstep(0.,.34,caldo)); col=mix(col,vec3(1.,.46,.06),smoothstep(.26,.58,caldo)); col=mix(col,vec3(1.,.74,.30),smoothstep(.60,1.,caldo));
          float copre=smoothstep(.0,.75,vivo)*mix(.80,1.,caldo); gl_FragColor=vec4(ariaFuoco(col)*copre,copre*mix(.60,.92,caldo));
        }` })); this.fuoco.renderOrder = 7 }
    { const [g, A] = lama(SBUFFI, ['posto', 'come']); this.B = A; this.P = Array.from({ length: SBUFFI }, () => ({ t: 1, dura: 0 })); this.ordine = []
      this.fumo = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMOLTO, uniforms: { mappa: { value: mappa }, uSole: { value: M.volta?.material.uniforms?.uSole?.value ?? new THREE.Vector3(0.4, 0.6, 0.3).normalize() } },
        vertexShader: /* glsl */`
        attribute vec4 posto, come; uniform vec3 uSole; varying vec2 vU; varying vec4 vC; varying vec3 vL; varying float vVicino; // posto: dove, e il raggio. come: età 0..1, seme, tono, quanto copre
        void main(){ vU=vec2(position.x,position.y*2.-1.); vC=come; float g=come.y*6.283+come.x*(come.y-.5)*2.2, c=cos(g), s=sin(g); vec4 mv=viewMatrix*vec4(posto.xyz,1.); vVicino=smoothstep(.4,2.,-mv.z); mv.xy+=vec2(vU.x*c-vU.y*s,vU.x*s+vU.y*c)*posto.w; vec3 l=normalize(mat3(viewMatrix)*uSole); vL=vec3(l.x*c+l.y*s,-l.x*s+l.y*c,l.z); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: /* glsl */`
        ${GLSL_ARIA}
        uniform sampler2D mappa; varying vec2 vU; varying vec4 vC; varying vec3 vL; varying float vVicino;
        void main(){
          float r=length(vU); if(r>1.) discard; float e=vC.x; vec2 seme=vC.y*vec2(13.,7.), p=vU*(.20+.07*e)+seme+vec2(0.,-e*.16); vec2 storce=vec2(texture2D(mappa,p*.6+.3).r,texture2D(mappa,p*.6+.7).r)-.5; p+=storce*.22;
          float A=texture2D(mappa,p).r, B=texture2D(mappa,p*2.3+storce*.2+.21).r, C=texture2D(mappa,p*5.1+.47).r, f=A*.56+B*.29+C*.15; // tre misure di riccioli, una dentro l'altra
          float corpo=(1.-r*r)*1.05+(f-.5)*mix(2.7,3.6,e)-mix(.36,.62,e)-.75*(1.-smoothstep(0.,.13,e)), dens=smoothstep(0.,mix(.20,.62,e),corpo)*smoothstep(1.,.82,r), a=dens*vC.w*vVicino; if(a<.006) discard;
          const float o=.016; vec2 g=vec2(texture2D(mappa,p+vec2(o,0.)).r-A,texture2D(mappa,p+vec2(0.,o)).r-A)*4.2+vec2(texture2D(mappa,(p+vec2(o,0.))*2.3+storce*.2+.21).r-B,texture2D(mappa,(p+vec2(0.,o))*2.3+storce*.2+.21).r-B)*1.9;
          vec3 n=normalize(vec3(vU*.75-g*2.6,.55)); float luce=clamp(dot(n,vL)*.72+.34,0.,1.), buca=smoothstep(.30,.68,f); luce*=.30+.90*buca; luce+=(1.-smoothstep(.0,.5,corpo))*.22*e; // le pieghe fanno ombra, gli orli sfilacciati lasciano passare la luce
          vec3 col=vec3(abs(vC.z))*mix(vec3(.30,.34,.44),vec3(4.4,4.0,3.5),luce*luce*(1.6-.6*luce)); col+=vec3(1.,.27,.04)*(1.-smoothstep(.0,.12,e))*(.15+.85*max(0.,-n.y))*(1.-buca*.6)*.75*step(abs(vC.z-.1),.1); // appena nato è acceso da sotto, dentro le pieghe
          col=ariaNeve(min(col,vec3(1.)));
          if(vC.z<0.){ float arde=1.-smoothstep(0.,.46,e), t=arde*1.05-.28+(f-.5)*3.1-g.x*1.1+g.y*.8+.12*(1.-r)-(1.-buca)*.42; // sbuffo incandescente: giallo dentro le pieghe, poi rosso, poi solo fumo
            vec3 v=mix(vec3(.38,.03,.004),vec3(.97,.21,.015),smoothstep(0.,.32,t)); v=mix(v,vec3(1.,.48,.06),smoothstep(.28,.62,t)); v=mix(v,vec3(1.,.84,.46),smoothstep(.62,1.05,t)); if(uLineare>.5) v=pow(v,vec3(2.2))/max(.05,uEspo); col=mix(col,v,smoothstep(-.10,.16,t)); }
          gl_FragColor=vec4(col*a,a);
        }` })); this.fumo.renderOrder = 6 }
    for (const o of [this.fuoco, this.fumo]) { o.frustumCulled = false; o.visible = false; o.userData.senzaPiede = true; scena.add(o) }
  }
  vento(x, z, h) { const w = ARIA_VIVA.campo?.soffio(x, z, h); return w ? [limita(w.x ?? w[0] ?? 0, -9, 9), limita(w.z ?? w[2] ?? 0, -9, 9)] : [ARIA_VIVA.x * 0.6, ARIA_VIVA.z * 0.6] }
  una(x, y, z, alta, larga, seme, forza, tipo, vx, vz, avanti = 0) { if (this.n >= LINGUE) return; const i = this.n++, [P, L, S] = this.A; P.setXYZW(i, x, y, z, alta); L.setXYZW(i, larga, seme, forza, tipo); S.setXYZW(i, vx, 0, vz, avanti) }
  /**
   * Un fuoco, a ogni fotogramma. f: { x, y, z, r, forza 0..1 }; alto: da terra a dove brucia; lontano: metri da chi guarda; giro, lungo: la pianta (metà lunghezza) se non è tonda.
   */
  fiamma(f, alto, lontano, dt, giro = 0, lungo = f.r) {
    const k = f.forza, q = f.q_ ??= Math.random() * 100, n = Math.max(3, Math.round(INCENDIO.lingue * (0.45 + 0.55 * k) * limita(1.3 - lontano / 90, 0.35, 1) * limita(f.r / 0.6, 0.35, 1.5))), [vx, vz] = this.vento(f.x, f.z, 1.2), s = Math.sin(giro), c = Math.cos(giro)
    { const m = Math.max(3, Math.round(n / 4)); for (let i = 0; i < m; i++) { const u = m > 1 ? i / (m - 1) * 2 - 1 : 0, lz = u * lungo * 0.55, lx = (caso(i, q + 11) - 0.5) * f.r * 0.7, batte = 0.88 + 0.12 * Math.sin(this.t * (3.1 + i) + i * 2 + q); this.una(f.x + c * lx + s * lz, f.y + alto * (0.22 + 0.5 * caso(i, q + 12)), f.z + s * lx - c * lz, (0.9 + f.r * 2.3 + alto * 0.8) * (0.7 + 0.45 * caso(i, q + 14)) * (0.35 + 0.65 * k) * batte, (0.45 + f.r * 1.05) * (0.55 + 0.45 * k), caso(i, q + 13), limita(k * 1.5, 0, 1), 0.3, vx * 0.3, vz * 0.3, i % 3 ? f.r * (0.35 + 0.5 * caso(i, q + 15)) : 0) } }
    for (let i = 0; i < n; i++) {
      const u = caso(i, q), w = caso(i, q + 3), a = u * 6.283, r = Math.sqrt(w) * 0.8, lx = Math.cos(a) * r * f.r, lz = Math.sin(a) * r * lungo, centro = 1 - r * 0.55, batte = 0.72 + 0.28 * Math.sin(this.t * (5 + 4 * u) + i * 2.1) * Math.sin(this.t * (2.3 + 2 * w) + i), alta = (0.45 + f.r * 1.5 + alto * 0.45) * k * centro * batte * (0.4 + 0.45 * caso(i, q + 7)) + 0.12, su = alto * (0.5 + 0.5 * caso(i, q + 5) - 0.25 * r)
      this.una(f.x + c * lx + s * lz, f.y + su - 0.08, f.z + s * lx - c * lz, alta, alta * (0.24 + 0.14 * w) + 0.05, caso(i, q + 9), limita(k * 1.6, 0, 1), 0, vx * 0.3, vz * 0.3)
    }
    const h = (a, b) => this.M.altezza(a, b), y = h(f.x, f.z) + 0.10; if (!(f.pende > this.t)) { f.pende = this.t + 0.5; f.gx = (h(f.x + 1.5, f.z) - h(f.x - 1.5, f.z)) / 3; f.gz = (h(f.x, f.z + 1.5) - h(f.x, f.z - 1.5)) / 3 } this.una(f.x, y, f.z, 0, (1.2 + f.r * 2.4) * (0.6 + 0.4 * k), 0, (0.2 + 0.05 * Math.sin(this.t * 17 + q) + 0.035 * Math.sin(this.t * 29)) * k, 1, f.gx, f.gz)
    f.fuma = (f.fuma ?? 0) + dt * INCENDIO.fumo * (0.35 + 0.65 * k) * (lontano > 70 ? 0.5 : 1); while (f.fuma > 1) { f.fuma--; const a = Math.random() * 6.283, r = Math.random() * f.r * 0.7; this.sbuffo(f.x + Math.cos(a) * r, f.y + alto * 0.7 + (0.45 + f.r * 1.1) * k * tra(0.55, 1.25), f.z + Math.sin(a) * r, vx * 0.25 + tra(-0.3, 0.3), tra(1.9, 3.2) * (0.6 + 0.4 * k), vz * 0.25 + tra(-0.3, 0.3), 0.14 + f.r * tra(0.32, 0.5), 1.0 + f.r * tra(1.3, 2.1), tra(3.2, 6), tra(0.028, 0.07), 0.62 + 0.3 * k) }
  }
  /** Uno sbuffo di fumo: r0 → r1 il raggio, tono 0 (nero) … 0,5 (chiaro), copre 0..1. */
  sbuffo(x, y, z, vx, vy, vz, r0, r1, dura, tono, copre) { const p = this.P[this.i = ((this.i ?? -1) + 1) % Math.min(SBUFFI, INCENDIO.sbuffi)]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.r0 = r0; p.r1 = r1; p.dura = dura; p.t = 0; p.tono = tono; p.copre = copre; p.seme = Math.random() }
  /** Lo scoppio: una palla di fuoco che si arrotola e il fumo nero che la insegue in alto. */
  scoppio(x, y, z, r = 1) {
    const n = Math.round(limita(INCENDIO.sbuffi / 7, 8, 24) * Math.sqrt(r)); for (let i = 0; i < n; i++) { const a = i * 2.4 + Math.random(), u = (i + 0.5) / n, v = tra(1.5, 5) * Math.sqrt(1 - u * 0.6), su = 1.2 + 5.5 * u; this.sbuffo(x + Math.cos(a) * 0.35 * r, y + tra(0, 0.9) * r, z + Math.sin(a) * 0.35 * r, Math.cos(a) * v, su, Math.sin(a) * v, 0.45 * r, tra(1.7, 2.7) * r, tra(1.6, 3.4), -tra(0.03, 0.07), 1) }
    (this.lampi ??= []).push({ x, y, z, r, t: 0, q: Math.random() * 90 })
  }

  // ───────── La neve attorno
  /** La macchia che si allarga: neve sciolta, fuliggine a chiazze, schizzi. f tiene la sua. quanto: 0..1. */
  sporca(f, quanto, r) {
    let m = f.macchia; if (!m) {
      const N = 20, g = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2); this.matS ??= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { mappa: { value: this.mappa } },
        vertexShader: 'attribute float quanta; varying vec2 vU; varying float vQ; varying vec2 vS; void main(){ vU=uv*2.-1.; vQ=quanta; vS=modelMatrix[3].xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: /* glsl */`uniform sampler2D mappa; varying vec2 vU, vS; varying float vQ;
        void main(){ float r=length(vU); if(r>1.) discard; vec2 s=fract(vS*.137); float a=texture2D(mappa,vU*.21+s).r, b=texture2D(mappa,vU*.62+s.yx).r, c=texture2D(mappa,vU*2.1+s).r, d=texture2D(mappa,vU*4.7+s.yx).b, bordo=1.-smoothstep(.72,1.,r);
          float R=r/max(.05,vQ), pozza=1.-smoothstep(.36,.43,R+(a-.5)*.9+(b-.5)*.3); // sciolta: ghiaccio bagnato, più scuro e azzurro
          float nero=(1.-smoothstep(.10,.98,R+(a-.5)*1.3+(b-.5)*.7))*(.25+.95*smoothstep(.36,.58,b*.55+c*.45)); nero=clamp(nero,0.,1.)*bordo; float grani=step(.93-.10*nero,d)*(1.-smoothstep(.5,1.15,R+(b-.5)*.5))*.5*bordo; // cenere e granelli caduti
          vec3 f=mix(vec3(1.),vec3(.50,.58,.66),pozza*bordo*.8); f*=mix(vec3(1.),vec3(.085,.080,.078),nero*.93); f*=1.-grani; gl_FragColor=vec4(f,1.); }` })
      g.setAttribute('quanta', new THREE.BufferAttribute(new Float32Array((N + 1) * (N + 1)), 1)); m = f.macchia = new THREE.Mesh(g, this.matS); m.renderOrder = 2; m.userData.senzaPiede = true; m.frustumCulled = false; this.scena.add(m); this.segni.push(m); if (this.segni.length > INCENDIO.segni) { const v = this.segni.shift(); this.scena.remove(v); v.geometry.dispose() }
      
    }
    if (m.parent !== this.scena) return; const p = m.geometry.attributes.position, S = this.M.mossa, h = (a, b) => this.M.altezza(a, b) - Math.min(0, S?.quanto(a, b) ?? 0) /* sopra gli scavi il coperchio di neve-mossa.js nasconde quello che sta sotto */, y0 = h(f.x, f.z), n = Math.sqrt(p.count); m.position.set(f.x, y0, f.z); for (let i = 0; i < p.count; i++) { const a = -1 + 2 * (i % n) / (n - 1), b = -1 + 2 * Math.floor(i / n) / (n - 1); p.setXYZ(i, a * r, h(f.x + a * r, f.z + b * r) - y0 + 0.025, b * r) } p.needsUpdate = true; m.geometry.attributes.quanta.array.fill(quanto); m.geometry.attributes.quanta.needsUpdate = true
  }

  // ───────── I pezzi interi che si staccano: pattini, manubrio, fresa
  /** Stacca la maglia o dal mezzo e la lancia (vx, vy, vz): da qui in poi è un corpo vero. */
  stacca(o, vx, vy, vz, massa, altezza) {
    if (!o?.isMesh || !o.parent) return null; o.updateWorldMatrix(true, false); const g = o.geometry; g.boundingBox ?? g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), m = g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.46), P = c.clone().applyMatrix4(o.matrixWorld); o.matrixWorld.decompose(V, Q, W); o.removeFromParent(); this.scena.add(o); o.scale.copy(W)
    const p = { o, c, altezza, k: new Corpo({ p: P.toArray(), q: Q.toArray(), v: [vx, vy, vz], w: [tra(-5, 5), tra(-3, 3), tra(-5, 5)], mezzi: m.toArray().map((v) => Math.max(0.03, v)), massa, materia: 'metallo' }) }; this.staccati.push(p); this.posa(p); if (this.staccati.length > 10) this.scena.remove(this.staccati.shift().o); return p
  }
  posa({ o, c, k }) { o.quaternion.fromArray(k.q); o.position.copy(c).multiply(o.scale).applyQuaternion(o.quaternion).negate().add(V.fromArray(k.p)) }

  /** Prima si chiamano `fiamma` e `sbuffo` di questo fotogramma, poi questo. */
  passo(dt, occhio) {
    this.t += dt; this.uT.value = this.t; for (const p of this.staccati) if (!p.k.dorme) { p.k.passo(dt, p.altezza); this.posa(p) }
    if (this.lampi) for (let i = this.lampi.length - 1; i >= 0; i--) { const l = this.lampi[i]; l.t += dt; const u = l.t / 0.85; if (u >= 1) { this.lampi.splice(i, 1); continue } const f = (1 - u) ** 0.8; this.una(l.x, this.M.altezza(l.x, l.z) + 0.12, l.z, 0, 6.5 * l.r, 0, 0.5 * f, 1, l.gx ??= (this.M.altezza(l.x + 3, l.z) - this.M.altezza(l.x - 3, l.z)) / 6, l.gz ??= (this.M.altezza(l.x, l.z + 3) - this.M.altezza(l.x, l.z - 3)) / 6) }
    { const g = this.fuoco.geometry; g.instanceCount = this.n; this.fuoco.visible = this.n > 0; if (this.n) for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true } this.n = 0 }
    const L = this.ordine; let n = 0; for (const p of this.P) { if (p.t >= p.dura) continue; p.t += dt; if (p.t >= p.dura) continue; const e = p.t / p.dura; if (!(p.soffia > this.t)) { p.soffia = this.t + 0.3; const h = Math.max(0.5, p.y - this.M.altezza(p.x, p.z)), w = this.vento(p.x, p.z, h); p.wx = w[0]; p.wz = w[1] } const f = 1 - Math.exp(-dt * 1.1); p.vx += ((p.wx ?? 0) * 0.55 - p.vx) * f; p.vz += ((p.wz ?? 0) * 0.55 - p.vz) * f; p.vy += (0.9 - p.vy) * f * 0.7; const g = p.seme * 40 + this.t * 0.9, mu = Math.min(1, e * 4) * 0.55; p.x += (p.vx + Math.sin(g + p.y * 1.3) * mu) * dt; p.y += (p.vy + Math.sin(g * 1.7) * mu * 0.4) * dt; p.z += (p.vz + Math.cos(g * 0.8 + p.y * 1.1) * mu) * dt; /* i vortici */ p.d = occhio ? (p.x - occhio.x) ** 2 + (p.y - occhio.y) ** 2 + (p.z - occhio.z) ** 2 : 0; p.e = e; L[n++] = p }
    L.length = n; L.sort((a, b) => b.d - a.d); const [P, C] = this.B; for (let i = 0; i < n; i++) { const p = L[i], e = p.e; P.setXYZW(i, p.x, p.y, p.z, p.r0 + (p.r1 - p.r0) * Math.sqrt(e)); C.setXYZW(i, e, p.seme, p.tono * (1 + e * e * 3.2), p.copre * Math.min(1, e * 22) * (1 - e) ** 0.7) }
    this.fumo.geometry.instanceCount = n; this.fumo.visible = n > 0; if (n) for (const a of [P, C]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true }
  }
}

// ───────── La carrozzeria che brucia
const RUMORE = /* glsl */`
  float hB(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
  float rB(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hB(i),hB(i+vec3(1,0,0)),f.x),mix(hB(i+vec3(0,1,0)),hB(i+vec3(1,1,0)),f.x),f.y),mix(mix(hB(i+vec3(0,0,1)),hB(i+vec3(1,0,1)),f.x),mix(hB(i+vec3(0,1,1)),hB(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fB(vec3 p){ return rB(p)*.55+rB(p*2.3+7.)*.29+rB(p*5.1+3.)*.16; }`
/** Dal materiale di un mezzo, il suo gemello che brucia. u: { uBr: 0..1 quanto, uBrace: 0..1 le braci, uDa: da dove parte, uLargo: metri }. */
export function materiaBruciata(m, u) {
  const b = m.clone(), prima = m.onBeforeCompile; b.defines = { ...m.defines }; b.userData = { ...m.userData }
  b.onBeforeCompile = (s, r) => {
    prima.call(m, s, r); Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBr; uniform float uBr;').replace('#include <project_vertex>', `
      vBr=position; { float m_=smoothstep(.35,1.,uBr); vec3 q_=position; transformed.y-=m_*smoothstep(.45,1.25,q_.y)*(.07+.05*sin(q_.x*7.+q_.z*5.)); transformed+=m_*.016*vec3(sin(q_.y*19.+q_.z*13.),sin(q_.x*17.+q_.z*11.),sin(q_.x*15.+q_.y*21.)); } // la plastica cola, la lamiera si imbarca
      #include <project_vertex>`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vBr; uniform float uBr, uBrace, uLargo; uniform vec3 uDa; float aB=0., orB=0., gB=0.;${RUMORE}`)
      .replace('float a=vGr.w; nevosa=0.;', 'float a=vGr.w*(1.-clamp(uBr*5.,0.,1.)); nevosa=0.;') // la neve sul mezzo si scioglie subito
      .replace('#include <normal_fragment_begin>', `
      if(uBr>.001){ float n_=fB(vBr*4.2), f_=fB(vBr*15.+5.), z_=fB(vBr*46.), fr_=uBr*1.95-distance(vBr,uDa)/uLargo*.95+(n_-.5)*.95+(f_-.5)*.22-.12; bool ferro_=metalnessFactor>.35;
        aB=smoothstep(0.,.20,fr_); float bolle_=smoothstep(-.24,-.02,fr_)*(1.-aB); orB=smoothstep(-.012,.02,fr_)*(1.-smoothstep(.02,.075,fr_));
        if(!ferro_ && fr_>.42 && fB(vBr*6.3+11.)+(f_-.5)*.25>.735-.07*uBr) discard; // la plastica si buca
        vec3 sporca_=mix(diffuseColor.rgb*vec3(.42,.33,.26),vec3(.045,.032,.024),smoothstep(.3,.75,f_));
        vec3 nero_=mix(vec3(.016,.0145,.013),vec3(.062,.056,.051),z_); float nudo_=smoothstep(.50,.62,n_*.55+f_*.45)*smoothstep(.22,.55,fr_), rug_=smoothstep(.46,.66,fB(vBr*9.+21.))*(ferro_?1.:.55), cen_=smoothstep(.56,.74,fB(vBr*7.+vec3(3.,9.,1.)))*smoothstep(.3,.7,fr_);
        vec3 ferroC_=mix(vec3(.20,.185,.175),vec3(.20,.075,.028)*(.6+.9*z_),rug_); vec3 arso_=mix(nero_,ferroC_,nudo_*.85); arso_=mix(arso_,vec3(.33,.315,.30)*(.7+.6*z_),cen_*.62);
        diffuseColor.rgb=mix(mix(diffuseColor.rgb,sporca_,bolle_*.9),arso_,aB); roughnessFactor=mix(mix(roughnessFactor,.55,bolle_),mix(.93,mix(.48,.9,rug_),nudo_*(1.-cen_)),aB); metalnessFactor=mix(metalnessFactor*(1.-.7*bolle_),nudo_*(1.-rug_)*(1.-cen_)*.75,aB);
        gB=(f_*.012+z_*.0045)*aB+smoothstep(.42,.6,f_)*.010*bolle_; }
      #include <normal_fragment_begin>`)
      .replace('#include <clearcoat_normal_fragment_begin>', `
      if(aB+orB>.002 || gB>0.){ vec3 a_=dFdx(-vViewPosition), b_=dFdy(-vViewPosition), c_=cross(b_,normal), d_=cross(normal,a_); float e_=dot(a_,c_); vec3 g_=sign(e_)*(dFdx(gB)*c_+dFdy(gB)*d_); normal=normalize(max(abs(e_),1e-9)*normal-g_*.9); } // bolle, croste e scaglie
      #include <clearcoat_normal_fragment_begin>`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(uBr>.001){ float crepa_=1.-smoothstep(.0,.020,abs(fB(vBr*16.+2.)-.5)), zona_=smoothstep(.56,.72,fB(vBr*3.1+17.)), pulsa_=.35+.65*fB(vBr*8.+31.); totalEmissiveRadiance+=uBrace*pulsa_*(vec3(1.,.17,.015)*(orB*.55+crepa_*aB*zona_*.38)+vec3(1.,.42,.08)*orB*crepa_*.7); } // il fronte che avanza e le crepe accese`)
  }
  const k0 = m.customProgramCacheKey; b.customProgramCacheKey = () => `${k0.call(m)}+brucia`; return b
}
