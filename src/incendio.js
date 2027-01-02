// Il fuoco che si vede: lingue di fiamma che salgono e si sfilacciano, fumo denso scuro sotto e chiaro dove lo prende il sole, il riverbero sulla neve,
// la neve sciolta e sporca attorno, la carrozzeria che brucia a chiazze (vernice che bolle, fuliggine, ferro nudo, ruggine, cenere, braci) e i pezzi che si staccano.
// Chi brucia e per quanto lo decide src/danni.js: qui si chiama `fiamma` a ogni fotogramma per ogni fuoco acceso.
import * as THREE from 'three'
import { trama } from './getto.js'
import { GLSL_ARIA } from './luce.js'
import { perLivello } from './qualita.js'
import { ARIA_VIVA } from './spruzzi.js'
import { Corpo } from './urti-conti.js'

const BIANCO = [1, 1, 1], FANGO = [1, 0.9, 0.78]
export const INCENDIO = { lingue: 22, sbuffi: 130, fumo: 21, segni: 8, ciuffi: 40, giro: 200, rivoli: 9 } // giro: punti attorno al ciglio; ciuffi: d'erba per macchia; lingue: per fuoco; sbuffi: di fumo in tutto; fumo: quanti al secondo
const CIUFFI = INCENDIO.ciuffi // il posto si prepara per il livello più ricco: la qualità può salire a partita cominciata, e la scheda grafica rifiutava il disegno
perLivello(INCENDIO, { leggera: { rivoli: 5, giro: 110, ciuffi: 18, lingue: 11, sbuffi: 44, fumo: 7 }, media: { rivoli: 7, giro: 150, ciuffi: 28, lingue: 16, sbuffi: 74, fumo: 12 }, ultra: { rivoli: 13, giro: 260, lingue: 32, sbuffi: 190, fumo: 26 } })
const VELATO = { transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } // fra le cose piene, ma velato: deve stare fra la neve mossa e il suo coperchio
const W4 = new THREE.Matrix4(), SU = new THREE.Vector3(0, 1, 0), PASSO = 0.5 /* CELLA di neve-mossa.js: stessi punti, stessa superficie */, LINGUE = 260, SBUFFI = 200, V = new THREE.Vector3(), W = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b) => a + (b - a) * Math.random(), caso = (k, s) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v) }
const lama = (n, nomi) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; const A = nomi.map((k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a }); return [g, A] }
const PREMOLTO = { side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }

/** Il prato d'alta quota quando la neve se ne va, un paio di metri che si ripetono: terra bagnata, sassolini, radici e l'erba secca coricata, filo per filo. */
function suolo(L = 512) {
  const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d', { willReadFrequently: true }), k = L / 512; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, giro = (x, y, m, fa) => { for (const a of x < m ? [0, L] : x > L - m ? [0, -L] : [0]) for (const b of y < m ? [0, L] : y > L - m ? [0, -L] : [0]) { g.save(); g.translate(x + a, y + b); fa(); g.restore() } }
  g.fillStyle = '#5a4634'; g.fillRect(0, 0, L, L)
  for (let i = 0; i < 1500; i++) { const R = (2 + 13 * r() ** 3) * k, v = r(); giro(r() * L, r() * L, 16 * k, () => { g.globalAlpha = 0.35; g.fillStyle = v < 0.45 ? '#3a2b1f' : v < 0.8 ? '#75604a' : '#8c7558'; g.beginPath(); g.ellipse(0, 0, R, R * 0.7, v * 9, 0, 7); g.fill() }) } // zolle
  for (let i = 0; i < 420; i++) { const R = (1.2 + 5 * r() ** 4) * k, v = r(), w = r() * 3; giro(r() * L, r() * L, 10 * k, () => { g.rotate(w); g.globalAlpha = 0.75; g.fillStyle = '#231a13'; g.beginPath(); g.ellipse(R * 0.25, R * 0.4, R * 1.15, R * 0.85, 0, 0, 7); g.fill(); g.globalAlpha = 1; const t = 95 + v * 75; g.fillStyle = `rgb(${t},${t * 0.96},${t * 0.88})`; g.beginPath(); g.ellipse(0, 0, R, R * 0.72, 0, 0, 7); g.fill(); g.globalAlpha = 0.5; g.fillStyle = '#cfc8bb'; g.beginPath(); g.ellipse(-R * 0.25, -R * 0.22, R * 0.45, R * 0.28, 0, 0, 7); g.fill() }) } // ghiaia
  g.lineCap = 'round'; for (let i = 0; i < 5200; i++) { const x = r() * L, y = r() * L, m = Math.sin(x / L * 6.283 * 2 + 1) * Math.cos(y / L * 6.283 * 2) + 0.5 * Math.sin((x + y) / L * 6.283 * 3); if (r() > 0.42 + 0.5 * m) continue; const a = 0.9 + m * 0.8 + (r() - 0.5) * 1.5, l = (12 + 26 * r()) * k, q = (r() - 0.5) * 12 * k, v = 0.55 + 0.75 * r(), verde = r() < 0.16
    giro(x, y, 40 * k, () => { g.rotate(a); g.globalAlpha = 0.45; g.strokeStyle = '#1e160e'; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(0, 1.3 * k); g.quadraticCurveTo(l / 2, q + 1.3 * k, l, 1.3 * k); g.stroke(); g.globalAlpha = 0.95; g.strokeStyle = verde ? `rgb(${118 * v},${122 * v},${62 * v})` : `rgb(${196 * v},${168 * v},${112 * v})`; g.lineWidth = (0.7 + 0.8 * v) * k; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, q, l, 0); g.stroke() }) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}

export class Incendio {
  constructor(scena, M) {
    Object.assign(this, { scena, M, t: 0, n: 0, staccati: [], segni: [], conche: [] }); const mappa = this.mappa = trama(), uT = this.uT = { value: 0 }
    { const [g, A] = lama(LINGUE, ['piede', 'lingua', 'soffio']); this.A = A
      this.fuoco = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMOLTO, uniforms: { mappa: { value: mappa }, uT },
        vertexShader: /* glsl */`
        attribute vec4 piede, lingua, soffio; varying vec2 vU, vM; varying vec4 vL; varying float vT; // piede: dove, e quanto è alta. lingua: larga, seme, forza, tipo (1 = riverbero a terra, 0,3 = cortina larga con tante punte). soffio: vento; y: metri verso gli occhi senza spostarsi sullo schermo, per chi brucia dentro una conca (il coperchio della neve la taglierebbe)
        void main(){
          vU=position.xy; vM=vec2(position.x*lingua.x,position.y*piede.w); vL=lingua; vT=soffio.w; vec3 c=piede.xyz, p;
          if(lingua.w>.5){ p=c+vec3(position.x*lingua.x,0.,(position.y*2.-1.)*lingua.x); p.y+=soffio.x*(p.x-c.x)+soffio.z*(p.z-c.z); vec3 a=cameraPosition-p; p+=a*min(.45,(1.2+.5*lingua.x)/max(length(a),.1)); /* un alone largo scavalca gobbe più alte: senza, durante lo scoppio aveva un bordo netto */ /* verso gli occhi lungo lo stesso raggio: sullo schermo non si sposta, ma le gobbe della neve non lo tagliano */ vU.y=position.y*2.-1.; }
          else { vec3 a=cameraPosition-c; vec3 d=normalize(vec3(-a.z,0.,a.x)); float y=position.y; p=c+d*position.x*lingua.x*(.8+.5*y)+vec3(0.,(lingua.w>.1?y*1.14-.10:y)*piede.w,0.)+vec3(soffio.x,0.,soffio.z)*y*y*piede.w*.32; p+=normalize(a)*(lingua.w>.1?soffio.w:.05); vec3 o=cameraPosition-p; p+=o*min(.45,soffio.y/max(length(o),.1)); }
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
        fragmentShader: /* glsl */`
        ${GLSL_ARIA}
        vec3 ariaFuoco(vec3 c){ return uLineare>.5 ? pow(c,vec3(2.2))/max(.05,uEspo) : c; } // fa luce da sé: di notte non si scurisce
        uniform sampler2D mappa; uniform float uT; varying vec2 vU, vM; varying vec4 vL; varying float vT;
        void main(){
          if(vL.w>.5){ float r=length(vU); float k=exp(-r*r*3.2)*(1.-smoothstep(.7,1.,r))*vL.z; if(k<.004) discard; gl_FragColor=vec4(ariaFuoco(vec3(1.,.60,.20))*k,k*.95); return; } // tinge la neve d'arancione: il blu va tolto quasi tutto, o sul bianco diventa rosa
          if(vL.w>.1){ // la cortina: i conti sono in metri, così grande o piccola ha la stessa grana
            float y=vU.y, s=vL.y*17., t=uT; vec2 m=vM; float o=texture2D(mappa,vec2(m.x*.22+s,m.y*.12-t*.20)).r-.5; m.x+=o*.95*y+(texture2D(mappa,vec2(m.x*.5+s,m.y*.34-t*.62)).r-.5)*.42*smoothstep(0.,.4,y);
            float cima=texture2D(mappa,vec2(m.x*.34+s*1.3,t*.13+s)).r, cima2=texture2D(mappa,vec2(m.x*.95+s*.7,t*.31+s)).r, H=clamp((cima*.62+cima2*.45-.17)*1.95,.16,1.); float lato=abs(vU.x+o*.9*(.35+y)+(cima2-.5)*.5); H*=1.-smoothstep(.25,.92,lato)*.93; // quanto è alta qui la fiamma
            float h=y/max(.06,H), a=texture2D(mappa,vec2(m.x*.42+s,m.y*.23-t*.55)).r, b=texture2D(mappa,vec2(m.x*1.05+s*1.7,m.y*.48-t*1.05)).g, c=texture2D(mappa,vec2(m.x*2.3+s,m.y*.95-t*1.7)).r;
            float piedeF=.11*vU.x*vU.x+.16*texture2D(mappa,vec2(m.x*.55+s*2.1,t*.17+s)).r+.07*c; // il piede è mosso e gira attorno alla macchia: tagliato in fondo al foglio era una riga dritta sospesa sul buco
            float d=1.12-h+(a-.5)*1.1*(.25+h)-(1.-b)*.80*smoothstep(.1,1.,h)-(c-.5)*.35, dens=smoothstep(.02,.30,d)*smoothstep(0.,.13,y-piedeF)*(1.-smoothstep(.50,.92,lato))*(1.-smoothstep(.80,1.,abs(vU.x)))*(1.-smoothstep(.86,1.,y)), vivo=dens*vL.z; if(vivo<.012) discard;
            float caldo=clamp(d*1.02+.16+(c-.5)*.85-(1.-b)*.72+(a-.5)*.7-smoothstep(.3,.9,lato)*.35-.42*smoothstep(.10,.75,y),0.,1.); // il giallo sta alla base
            vec3 col=mix(vec3(.34,.045,.012),vec3(.82,.20,.028),smoothstep(0.,.30,caldo)); col=mix(col,vec3(.97,.43,.065),smoothstep(.24,.56,caldo)); col=mix(col,vec3(1.,.80,.38),smoothstep(.56,.92,caldo));
            float copre=vivo*mix(.62,.95,smoothstep(.0,.45,caldo)); gl_FragColor=vec4(ariaFuoco(col)*copre,copre*mix(.80,.95,caldo)); return; }
          float y=vU.y, s=vL.y*17., corre=uT*(1.15+.5*fract(vL.y*7.));
          float a=texture2D(mappa,vec2(vU.x*.16+s,y*.30-corre*.42)).r, b=texture2D(mappa,vec2(vU.x*.42+s*1.7,y*.62-corre*.95)).g, c=texture2D(mappa,vec2(vU.x*.9+s*.3,y*1.25-corre*1.55)).r;
          float x=vU.x+(a-.5)*2.3*smoothstep(0.,.55,y)+(b-.62)*.8*y; // la lingua serpeggia: ferma al piede, libera in cima
          float largo=.62*pow(max(0.,1.-y),.62)*smoothstep(-.05,.30,y)+.01, d=1.-abs(x)/largo;
          float buchi=(1.-b)*1.15+(c-.5)*.9, dens=smoothstep(0.,.62,d*1.1-buchi*(.18+1.05*y)); dens*=1.-smoothstep(.52,1.,y+(a-.5)*.9); dens*=smoothstep(0.,.20,y-.05*c)*(1.-smoothstep(.82,1.,abs(vU.x)));
          float vivo=dens*vL.z; if(vivo<.012) discard;
          float filo=texture2D(mappa,vec2(vU.x*1.5+s+(a-.5),y*.8-corre*1.25)).g; float caldo=clamp(dens*1.02-y*.80+.04+(c-.5)*.75-(1.-filo)*.75,0.,1.); // dal rosso scuro dei bordi al giallo quasi bianco del cuore
          vec3 col=mix(vec3(.40,.05,.012),vec3(.86,.23,.03),smoothstep(0.,.34,caldo)); col=mix(col,vec3(1.,.46,.06),smoothstep(.26,.58,caldo)); col=mix(col,vec3(1.,.74,.30),smoothstep(.60,1.,caldo));
          float copre=smoothstep(.0,.95,vivo)*mix(.42,.95,smoothstep(0.,.55,caldo)); gl_FragColor=vec4(ariaFuoco(col)*copre,copre*mix(.10,.72,smoothstep(.05,.7,caldo))); // il bordo rosso si somma a quello che c'è dietro: se lo coprisse, ogni lingua avrebbe il contorno
        }` })); this.fuoco.renderOrder = 7 }
    { const [g, A] = lama(SBUFFI, ['posto', 'come', 'tinta']); this.B = A; this.P = Array.from({ length: SBUFFI }, () => ({ t: 1, dura: 0 })); this.ordine = []
      this.fumo = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMOLTO, uniforms: { mappa: { value: mappa }, uSole: { value: M.volta?.material.uniforms?.uSole?.value ?? new THREE.Vector3(0.4, 0.6, 0.3).normalize() } },
        vertexShader: /* glsl */`
        attribute vec4 posto, come, tinta; uniform vec3 uSole; varying vec3 vT; varying vec2 vU; varying vec4 vC; varying vec3 vL; varying float vVicino; // posto: dove, e il raggio. come: età 0..1, seme, tono, quanto copre
        void main(){ vT=tinta.rgb; vU=vec2(position.x,position.y*2.-1.); vC=come; float g=come.y*6.283+come.x*(come.y-.5)*2.2, c=cos(g), s=sin(g); vec4 mv=viewMatrix*vec4(posto.xyz,1.); vVicino=smoothstep(.4,2.,-mv.z); mv.xy+=vec2(vU.x*c-vU.y*s,vU.x*s+vU.y*c)*posto.w; vec3 l=normalize(mat3(viewMatrix)*uSole); vL=vec3(l.x*c+l.y*s,-l.x*s+l.y*c,l.z); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: /* glsl */`
        ${GLSL_ARIA}
        uniform sampler2D mappa; varying vec2 vU; varying vec4 vC; varying vec3 vL, vT; varying float vVicino;
        void main(){
          float r=length(vU); if(r>1.) discard; float e=vC.x; vec2 seme=vC.y*vec2(13.,7.), p=vU*(.20+.07*e)+seme+vec2(0.,-e*.16); vec2 storce=vec2(texture2D(mappa,p*.6+.3).r,texture2D(mappa,p*.6+.7).r)-.5; p+=storce*.22;
          float A=texture2D(mappa,p).r, B=texture2D(mappa,p*2.3+storce*.2+.21).r, C=texture2D(mappa,p*5.1+.47).r, f=A*.56+B*.29+C*.15; // tre misure di riccioli, una dentro l'altra
          float corpo=(1.-r*r)*1.05+(f-.5)*mix(2.7,3.6,e)-mix(.36,.62,e)-.75*(1.-smoothstep(0.,.13,e)), dens=smoothstep(0.,mix(.20,.62,e),corpo)*smoothstep(1.,.82,r), a=dens*vC.w*vVicino; if(a<.006) discard;
          const float o=.016; vec2 g=vec2(texture2D(mappa,p+vec2(o,0.)).r-A,texture2D(mappa,p+vec2(0.,o)).r-A)*4.2+vec2(texture2D(mappa,(p+vec2(o,0.))*2.3+storce*.2+.21).r-B,texture2D(mappa,(p+vec2(0.,o))*2.3+storce*.2+.21).r-B)*1.9;
          vec3 n=normalize(vec3(vU*.75-g*2.6,.55)); float luce=clamp(dot(n,vL)*.72+.34,0.,1.), buca=smoothstep(.30,.68,f); luce*=.30+.90*buca; luce+=(1.-smoothstep(.0,.5,corpo))*.22*e; // le pieghe fanno ombra, gli orli sfilacciati lasciano passare la luce
          vec3 col=vec3(abs(vC.z))*mix(vec3(.30,.34,.44),vec3(4.4,4.0,3.5),luce*luce*(1.6-.6*luce)); col+=vec3(1.,.27,.04)*(1.-smoothstep(.0,.12,e))*(.15+.85*max(0.,-n.y))*(1.-buca*.6)*.75*step(abs(vC.z-.1),.1); // appena nato è acceso da sotto, dentro le pieghe
          col=ariaNeve(min(col*vT,vec3(1.)));
          if(vC.z<0.){ float arde=1.-smoothstep(0.,.46,e), t=arde*1.05-.28+(f-.5)*3.1-g.x*1.1+g.y*.8+.12*(1.-r)-(1.-buca)*.42; // sbuffo incandescente: giallo dentro le pieghe, poi rosso, poi solo fumo
            vec3 v=mix(vec3(.38,.03,.004),vec3(.97,.21,.015),smoothstep(0.,.32,t)); v=mix(v,vec3(1.,.48,.06),smoothstep(.28,.62,t)); v=mix(v,vec3(1.,.84,.46),smoothstep(.62,1.05,t)); if(uLineare>.5) v=pow(v,vec3(2.2))/max(.05,uEspo); col=mix(col,v,smoothstep(-.10,.16,t)); }
          gl_FragColor=vec4(col*a,a);
        }` })); this.fumo.renderOrder = 6 }
    for (const o of [this.fuoco, this.fumo]) { o.frustumCulled = false; o.visible = false; o.userData.senzaPiede = true; scena.add(o) }
  }
  vento(x, z, h) { const w = ARIA_VIVA.campo?.soffio(x, z, h); return w ? [limita(w.x ?? w[0] ?? 0, -9, 9), limita(w.z ?? w[2] ?? 0, -9, 9)] : [ARIA_VIVA.x * 0.6, ARIA_VIVA.z * 0.6] }
  una(x, y, z, alta, larga, seme, forza, tipo, vx, vz, avanti = 0) { if (this.n >= LINGUE) return; const i = this.n++, [P, L, S] = this.A; P.setXYZW(i, x, y, z, alta); L.setXYZW(i, larga, seme, forza, tipo); S.setXYZW(i, vx, this.dentro ?? 0, vz, avanti) }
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
  sbuffo(x, y, z, vx, vy, vz, r0, r1, dura, tono, copre, tinta = BIANCO, sale = 1) { const p = this.P[this.i = ((this.i ?? -1) + 1) % Math.min(SBUFFI, INCENDIO.sbuffi)]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.r0 = r0; p.r1 = r1; p.dura = dura; p.t = 0; p.tono = tono; p.copre = copre; p.tinta = tinta; p.sale = sale; p.seme = Math.random() }
  /** Lo scoppio: una palla di fuoco che si arrotola e il fumo nero che la insegue in alto. */
  scoppio(x, y, z, r = 1) {
    const n = Math.round(limita(INCENDIO.sbuffi / 7, 8, 24) * Math.sqrt(r)); for (let i = 0; i < n; i++) { const a = i * 2.4 + Math.random(), u = (i + 0.5) / n, v = tra(1.5, 5) * Math.sqrt(1 - u * 0.6), su = 1.2 + 5.5 * u; this.sbuffo(x + Math.cos(a) * 0.35 * r, y + tra(0, 0.9) * r, z + Math.sin(a) * 0.35 * r, Math.cos(a) * v, su, Math.sin(a) * v, 0.45 * r, tra(1.7, 2.7) * r, tra(1.6, 3.4), -tra(0.03, 0.07), 1) }
    // la nuvola che resta: una colonna lenta che si allarga e una gonna di polvere bassa che corre via dal botto
    const m = Math.round(n * 0.55); for (let i = 0; i < m; i++) { const a = i * 2.4, u = i / m; this.sbuffo(x + Math.cos(a) * 0.5 * r, y + (0.4 + 1.8 * u) * r, z + Math.sin(a) * 0.5 * r, Math.cos(a) * tra(0.3, 1.1), tra(1.1, 2.6), Math.sin(a) * tra(0.3, 1.1), 0.5 * r, tra(2.2, 3.6) * r, tra(5, 9), tra(0.05, 0.11), tra(0.42, 0.66)) }
    for (let i = 0; i < m; i++) { const a = (i + Math.random()) / m * 6.283, v = tra(4, 8); this.sbuffo(x + Math.cos(a) * 0.4 * r, y + 0.15, z + Math.sin(a) * 0.4 * r, Math.cos(a) * v, tra(0.1, 0.8), Math.sin(a) * v, 0.25 * r, tra(1.1, 1.9) * r, tra(2.5, 4.8), tra(0.1, 0.16), 0.5, FANGO, 0.15) }
    (this.lampi ??= []).push({ x, y, z, r, t: 0, q: Math.random() * 90 })
  }

  // ───────── La neve attorno
  /**
   * Il ciglio della conca: neve fradicia rigelata a croste, con il labbro sfrangiato e i grumi caduti dentro. Un anello fitto (punti ogni 5–6 cm) sopra la neve mossa,
   * fatto della stessa neve e dipinto con lo stesso sporco; ai due bordi si infila sotto la superficie, e così non ha un contorno.
   */
  ciglio(m, r, quanto) {
    const NA = INCENDIO.giro, NR = 18, T = m.userData, S = this.M.mossa; if (!S?.m || !S.vista) return
    if (!T.ciglio) {
      const g = T.ciglio = new THREE.BufferGeometry(), n = (NA + 1) * NR, idx = []; for (const [k, l] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * l), l)); g.setAttribute('dati', new THREE.BufferAttribute(new Float32Array(n * 4), 4))
      for (let i = 0; i < NA; i++) for (let j = 0; j < NR - 1; j++) { const a = i * NR + j, b = a + NR; idx.push(a, a + 1, b, b, a + 1, b + 1) } g.setIndex(idx)
      const neve = T.neveG = new THREE.BufferGeometry(); neve.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); neve.setAttribute('normal', g.attributes.normal); neve.setIndex(g.index); const D = new Float32Array(n * 3); for (let i = 0; i < n; i++) { D[i * 3] = 0.013; D[i * 3 + 1] = 6 } neve.setAttribute('dati', new THREE.BufferAttribute(D, 3))
      for (const [G, q, o] of [[neve, S.m.material, -26.9], [g, this.matS[3], -26.45], [g, this.matS[2], -26.35]]) { const M = new THREE.Mesh(G, q); M.renderOrder = o; M.frustumCulled = false; M.receiveShadow = true; M.castShadow = G === neve; M.userData.senzaPiede = true; if (G === neve) { T.neve = M; this.scena.add(M) } else m.add(M) } } // la materia della neve vuole i punti nel mondo, non rispetto al fuoco
    const g = T.ciglio, p = g.attributes.position, w = T.neveG.attributes.position, u = g.attributes.uv, D = g.attributes.dati, x0 = m.position.x, y0 = m.position.y, z0 = m.position.z, rum = (x, z, f) => { x *= f; z *= f; const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, q = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b); return (caso(i, j) * (1 - q) + caso(i + 1, j) * q) * (1 - w) + (caso(i, j + 1) * (1 - q) + caso(i + 1, j + 1) * q) * w }
    const F = [], I = []; for (let i = 0; i < NA; i++) { const a = i / NA * 6.2832, ca = Math.cos(a), sa = Math.sin(a), prof = (R) => -S.quanto(T.x + ca * R, T.z + sa * R); let fuori = r, dentro; while (fuori > 0.3 && prof(fuori) < 0.03) fuori -= 0.06; dentro = fuori; while (dentro > 0.15 && prof(dentro) < 0.31) dentro -= 0.06; F.push(fuori); I.push(dentro) }
    const liscio = (L, i, w) => { let q = 0; for (let k = -w; k <= w; k++) q += L[(i + k + NA) % NA]; return q / (2 * w + 1) }
    for (let i = 0; i <= NA; i++) { const a = (i % NA) / NA * 6.2832, ca = Math.cos(a), sa = Math.sin(a), fuori = liscio(F, i % NA, 3), dentro = liscio(I, i % NA, 3) + 0.09 * (rum(ca * 9 + 30, sa * 9 + 30, 1.3) - 0.5)
      const A = fuori + 0.42 + 0.25 * rum(ca * 3 + 9, sa * 3 + 9, 1.7), B = dentro - 0.1, labbro = (A - fuori + 0.05) / (A - B)
      for (let j = 0; j < NR; j++) { const t = j / (NR - 1), R = A + (B - A) * t, X = T.x + ca * R, Z = T.z + sa * R, q = S.quanto(X, Z), k = i * NR + j, su = t < labbro ? (t / labbro) ** 2 * (3 - 2 * t / labbro) : 1 - 0.75 * Math.min(1, (t - labbro) / 0.35), fine = Math.min(1, t * 9, (1 - t) * 7)
        const n1 = rum(X, Z, 3.1), n2 = rum(X + 5, Z, 8.3), n3 = rum(X, Z + 7, 19), croste = Math.max(0, n1 - 0.32) * 1.4, y = fine * (su * (0.022 + 0.085 * croste) + 0.035 * (n2 - 0.4) * (0.3 + su) + 0.022 * (n3 - 0.45)) - 0.022 * (1 - fine) - 0.004
        const Y = S.vista(X, Z) + q + y; p.setXYZ(k, X - x0, Y - y0, Z - z0); w.setXYZ(k, X, Y, Z); u.setXY(k, (X - T.x) / r, (Z - T.z) / r); D.setXYZW(k, quanto, Math.max(0, -q - Math.max(0, y) * 0.8), 0, 0) } }
    p.needsUpdate = w.needsUpdate = u.needsUpdate = D.needsUpdate = true; g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j < NR; j++) { const a = j, b = NA * NR + j; for (let c = 0; c < 3; c++) { const v = (n.array[a * 3 + c] + n.array[b * 3 + c]) / 2; n.array[a * 3 + c] = n.array[b * 3 + c] = v } } n.needsUpdate = true } T.fatto = quanto
  }
  pitture() { if (this.matS) return; const fa = (dentro, ciglio) => new THREE.ShaderMaterial({ transparent: !dentro, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, defines: { ...(dentro && { DENTRO: 1 }), ...(ciglio && { CIGLIO: 1 }) }, uniforms: { mappa: { value: this.mappa }, suolo: { value: this.suolo ??= suolo() }, uSole: this.M.volta?.material?.uniforms?.uSole ?? { value: new THREE.Vector3(0.5, 0.6, 0.4) } },
        vertexShader: /* glsl */`attribute vec4 dati; varying vec2 vU, vS; varying float vQ, vC; void main(){ vU=uv; vQ=dati.x; vC=dati.y; vS=(modelMatrix*vec4(position,1.)).xz; vec3 p=position;
          #ifndef DENTRO
          p.y+=dati.y;
          #endif
          #ifdef CIGLIO
          p.y+=.006;
          #endif
          vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; }`,
        fragmentShader: /* glsl */`uniform sampler2D mappa, suolo; uniform vec3 uSole; varying vec2 vU, vS; varying float vQ, vC;
        float zolle(vec2 s){ return texture2D(mappa,s*.43).r*.40+texture2D(mappa,s*1.37+.4).g*.32+texture2D(mappa,s*3.9+.7).g*.28; }
        void main(){ float r=length(vU), dove=smoothstep(.012,.035,vC);
          #ifndef DENTRO
          dove=1.-dove;
          #endif
          #ifdef CIGLIO
          dove=1.;
          #endif
          if(r>1.||dove<.01) discard; float a=texture2D(mappa,vS*.071).r, b=texture2D(mappa,vS*.21+.3).r, c=texture2D(mappa,vS*.72+.6).r, d=texture2D(mappa,vS*1.63).b, e=texture2D(mappa,vS*.47).b, bordo=1.-smoothstep(.72,1.,r);
          float R=r/max(.05,vQ), bagna=smoothstep(.02,.22,vC+(b-.5)*.10), acqua=smoothstep(.16,.34,vC+(a-.5)*.16+(c-.5)*.05);              // più è sciolta, più è fradicia: in fondo acqua e ghiaccio grigio
          vec2 u=vU/max(r,.001); float raggi=texture2D(mappa,u*.23+.5+r*.045).r*.6+texture2D(mappa,u*.61+r*.07).r*.4, fine=texture2D(mappa,vS*2.9+.1).g, fine2=texture2D(mappa,vS*6.3).r, trama=fine*.55+fine2*.45;
          float quanta=(1.-smoothstep(.12,1.02,R+(a-.5)*.9+(raggi-.5)*1.5)); float nero=quanta*.34*smoothstep(.30,.62,b*.5+trama*.5)+.95*smoothstep(.665-.25*quanta,.80-.25*quanta,b*.22+c*.28+trama*.5)*smoothstep(.02,.25,quanta); // un velo che sfuma, e sopra i granelli di fuliggine a mazzi, coi raggi verso fuori
          nero=clamp(nero,0.,1.)*bordo; float schizzi=smoothstep(.0,.035,texture2D(mappa,vS*1.27+.44).r*.62+raggi*.38-mix(.72,.575,1.-smoothstep(.35,1.05,R)))*bordo; // il fango schizzato fuori
          float orlo=smoothstep(.01,.05,vC)*(1.-smoothstep(.05,.13,vC))*smoothstep(.35,.62,c*.6+trama*.4);
          float vicino=1.-smoothstep(.35,1.25,R+(b-.5)*.5), grani=step(.965-.10*vicino,d)*vicino*bordo*.7, pezzi=step(.965-.04*vicino,e)*vicino*bordo*.85; // cenere e briciole di carbone
          vec3 f=mix(vec3(1.),vec3(.60,.67,.74),bagna*bordo); f=mix(f,vec3(.30,.35,.40),acqua*bordo*.85); 
          #ifdef DENTRO
          float terra=smoothstep(.0,.035,vC-.27+(c-.5)*.11+(b-.5)*.09+(d-.5)*.05); // la neve è finita: il prato sotto, fradicio, con l'erba dell'autunno schiacciata
          if(terra>.01){ float h=zolle(vS); vec2 g=vec2(zolle(vS+vec2(.018,0.))-h,zolle(vS+vec2(0.,.018))-h); float luce=clamp(1.-dot(g,normalize(uSole.xz+1e-4))*4.2,.42,1.65);
            float an=floor(a*9.)*1.1; vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*vS; vec4 p1=texture2D(suolo,vS*.52), p2=texture2D(suolo,vS.yx*.83+.37); vec3 t=mix(p1.rgb,p2.rgb,smoothstep(.42,.58,b))*1.45; t=mix(t,vec3(dot(t,vec3(.34,.5,.16)))*vec3(1.06,1.,.86),.38); // due posature della stessa terra: la ripetizione non si legge
            t*=(.80+1.0*smoothstep(.34,.62,h))*mix(1.,luce,.8); t=mix(t,t*vec3(1.18,1.02,.70),smoothstep(.45,.62,c)*.6); float poz=smoothstep(.43,.38,h)*smoothstep(.47,.55,a); t=mix(t,vec3(.17,.205,.25),poz*.8); // pozzanghere: ci si vede il cielo
            f=mix(f*mix(1.,.72,smoothstep(.0,.5,terra)*(1.-terra)),t,terra); nero*=1.-.62*terra; }
          #endif
          f*=mix(vec3(1.),vec3(.085,.080,.078),nero*.90); f=mix(f,vec3(.36,.27,.185)*(.7+.6*trama),schizzi*.88*(1.-smoothstep(.2,.3,vC))); f*=1.-orlo*.38; f*=1.-max(grani,pezzi); gl_FragColor=vec4(mix(vec3(1.),f,dove),1.); }` })
    this.matS = [fa(true), fa(false), this.vetro(), fa(true, true)]
  }
  erba() { if (this.ciuffi) return; 
      const pos = [], col = [], idx = [], nor = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, R = 0.10 * Math.sqrt((i + 0.5) / 34), L = 0.10 + 0.13 * caso(i, 1), pende = 0.5 + 0.9 * caso(i, 2), b = a + (caso(i, 3) - 0.5) * 1.6, w = 0.0042 + 0.0025 * caso(i, 4), v = 0.7 + 0.6 * caso(i, 5), k = pos.length / 3, dx = Math.cos(b), dz = Math.sin(b)
        for (let j = 0; j < 4; j++) { const t = j / 3, x = Math.cos(a) * R + dx * L * pende * t * t, z = Math.sin(a) * R + dz * L * pende * t * t, y = L * (t - 0.42 * pende * t * t), q = w * (1 - t * 0.85); pos.push(x - dz * q, y, z + dx * q, x + dz * q, y, z - dx * q); for (let l = 0; l < 2; l++) { nor.push(dx * 0.35, 0.93, dz * 0.35); col.push((0.20 + 0.62 * t) * v, (0.16 + 0.50 * t) * v, (0.07 + 0.25 * t) * v) } if (j) { const a = k + j * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3) } } } // le due facce con la stessa normale: l'erba prende luce da sopra, mai nera
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const q = new THREE.MeshLambertMaterial({ vertexColors: true }); q.userData.insieme = [1, 0]
      const o = this.ciuffi = new THREE.InstancedMesh(g, q, INCENDIO.segni * CIUFFI); o.count = 0; o.renderOrder = -29; o.frustumCulled = false; o.receiveShadow = true; o.userData.senzaPiede = true; this.scena.add(o); this.posto = 0 }
  vetrini() { if (this.lastre) return; 
      const lastra = (n, s) => { const pos = [], idx = [], R = Array.from({ length: n }, (_, i) => 0.6 + 0.4 * caso(i, s)); for (const y of [0.5, -0.5]) { const b = pos.length / 3; pos.push(0, y * 1.1, 0); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.4 * caso(i, s + 1), k = R[i] * (y > 0 ? 0.93 : 1); pos.push(Math.cos(a) * k, y, Math.sin(a) * k * 0.72) } for (let i = 0; i < n; i++) { const c = b + 1 + i, d = b + 1 + (i + 1) % n; y > 0 ? idx.push(b, d, c) : idx.push(b, c, d) } } for (let i = 0; i < n; i++) { const a = 1 + i, b = 1 + (i + 1) % n, c = a + n + 1, d = b + n + 1; idx.push(a, b, c, b, d, c) }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); return f }
      const q = new THREE.MeshPhysicalMaterial({ color: '#8aa9bb', roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5, emissive: '#2a3a44', emissiveIntensity: 0.3 }); Object.assign(q, VELATO); q.opacity = 0.5; q.userData.insieme = [0, 0]
      this.lastre = [lastra(7, 3), lastra(5, 8)].map((g) => { const o = new THREE.InstancedMesh(g, q, INCENDIO.segni * 26); o.count = 0; o.renderOrder = -26.2; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData.senzaPiede = true; this.scena.add(o); return o }); this.lastra = [0, 0] }
  /** Tutto quello che il fuoco disegna, pronto per la scheda grafica prima che serva: senza, le prime fiamme si vedono in ritardo. */
  scalda(sc) {
    if (this.caldo || !sc?.guardia) return; this.caldo = true; this.pitture(); this.erba(); this.vetrini(); const n = 3, g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.setAttribute('dati', new THREE.BufferAttribute(new Float32Array(16), 4)); const G = new THREE.Group()
    this.matS.forEach((q, k) => { const o = new THREE.Mesh(g, q); o.receiveShadow = k === 2; G.add(o) }); { const c = g.clone(); c.setAttribute('color', new THREE.BufferAttribute(new Float32Array(16), 4)); const o = new THREE.Mesh(c, this.acquaGelata()); o.receiveShadow = true; G.add(o) } sc.guardia.prepara([...G.children, this.fuoco, this.fumo, this.ciuffi, ...this.lastre], this.scena, sc.c)
  }
  /** I ciuffi si alzano dalla neve dove è diventata sottile: attorno a ognuno se ne scioglie un po' di più. */
  spunta(m) { const S = this.M.mossa; for (const [i, x, z, k, h, g] of m.userData.ciuffi) { const q = -(S?.quanto(x, z) ?? 0), su = limita((q - 0.24) / 0.12, 0, 1); this.ciuffi.setMatrixAt(i, W4.compose(V.set(x, this.M.altezza(x, z) - 0.02 - 0.3 * (1 - su), z), Q.setFromAxisAngle(SU, g), W.set(k, h, k))) } this.ciuffi.instanceMatrix.needsUpdate = true }
  /** Attorno alla conca l'acqua rigela: lastre spezzate sul ciglio, a mazzi. */
  gelo(m, r) {
    this.vetrini()
    m.userData.gelo = true; const { x, z } = m.userData, S = this.M.mossa, h = (a, b) => this.M.altezza(a, b), q = (a, b) => -(S?.quanto(a, b) ?? 0), metti = (k, M) => { const o = this.lastre[k], i = this.lastra[k]; o.setMatrixAt(i, M); this.lastra[k] = (i + 1) % (INCENDIO.segni * 26); o.count = Math.max(o.count, i + 1); o.instanceMatrix.needsUpdate = true }
    const mazzi = [Math.random() * 6.283, Math.random() * 6.283, Math.random() * 6.283]
    for (let i = 0; i < 26; i++) { const a = mazzi[i % 3] + tra(-0.55, 0.55); let R = r; while (R > 0.3 && q(x + Math.cos(a) * R, z + Math.sin(a) * R) < tra(0.05, 0.16)) R -= 0.05; const X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, y = h(X, Z)
      { const k = tra(0.03, 0.11), e = 0.12, p = (h(X - e, Z) - h(X + e, Z)) / (2 * e), s = (h(X, Z - e) - h(X, Z + e)) / (2 * e), storta = i % 6 ? 0.14 : 0.42 /* stese sulla neve com'è lì, ogni tanto una alzata */; metti(i % 2, W4.compose(V.set(X, y + (i % 6 ? 0.002 : k * 0.12), Z), Q.setFromUnitVectors(SU, V2.set(p + tra(-storta, storta), 1, s + tra(-storta, storta)).normalize()).multiply(Q2.setFromAxisAngle(SU, Math.random() * 6.283)), W.set(k, tra(0.008, 0.018), k))) } }
  }
  /** L'acqua che trabocca dalla conca corre a valle e rigela: veli di ghiaccio storti, sottili e sfumati ai bordi, un po' più gonfi dove si è fermata; altri colano lungo la parete, dentro. */
  rivoli(m, r) {
    const { x, z } = m.userData, S = this.M.mossa, vista = S?.vista ? (a, b) => S.vista(a, b) + S.quanto(a, b) : (a, b) => this.M.altezza(a, b), h = (a, b) => this.M.altezza(a, b), q = (a, b) => -(S?.quanto(a, b) ?? 0), pos = [], col = [], idx = [], e = 0.3, K = 9
    const g0 = [h(x - r * 1.7, z) - h(x + r * 1.7, z), h(x, z - r * 1.7) - h(x, z + r * 1.7)], l0 = Math.hypot(...g0) || 1, vx = g0[0] / l0, vz = g0[1] / l0, valle = Math.atan2(vz, vx), n = INCENDIO.rivoli
    for (let i = 0; i < n; i++) {
      const fuori = i < Math.ceil(n * 0.65), a = valle + (fuori ? tra(-0.8, 0.8) : tra(-Math.PI, Math.PI)), seme = Math.random() * 40; let R = r; while (R > 0.3 && q(x + Math.cos(a) * R, z + Math.sin(a) * R) < (fuori ? 0.06 : 0.1)) R -= 0.05
      let X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, dx = Math.cos(a) * (fuori ? 1 : -1), dz = Math.sin(a) * (fuori ? 1 : -1); const X0 = X, Z0 = Z, lungo = fuori ? tra(0.8, 2.4) : tra(0.25, 0.5), passi = Math.min(60, Math.ceil(lungo / 0.04)), w0 = fuori ? tra(0.022, 0.06) : tra(0.025, 0.05), da = pos.length / 3
      for (let j = 0; j <= passi; j++) {
        const t = j / passi; if (fuori) { let gx = (h(X - e, Z) - h(X + e, Z)) / (2 * e), gz = (h(X, Z - e) - h(X, Z + e)) / (2 * e); if (gx * vx + gz * vz < 0) { gx = vx * 0.1; gz = vz * 0.1 } /* sul labbro la pendenza guarda dentro: si va a valle lo stesso */ dx += gx * 0.12 + vx * 0.02; dz += gz * 0.12 + vz * 0.02 }
        const o = 0.075 * Math.sin(j * 0.21 + seme) + 0.05 * Math.sin(j * 0.47 + seme * 2), l = Math.hypot(dx, dz) || 1, c = Math.cos(o), s = Math.sin(o); [dx, dz] = [(dx * c - dz * s) / l, (dx * s + dz * c) / l]
        const punta = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.8) / 0.2) ** 2)), w = w0 * (0.75 + 0.3 * Math.sin(j * 0.33 + seme * 3) * Math.sin(j * 0.13 + seme) + 0.55 * Math.exp(-(((t - 0.82) / 0.12) ** 2))) * (0.25 + 0.75 * punta) * Math.min(1, 0.5 + t * 4), orlo = 0.055 * Math.exp(-(((X - X0) ** 2 + (Z - Z0) ** 2) / 0.12))
        for (let u = 0; u < K; u++) { const v = u / (K - 1) * 2 - 1, k = 1 - v * v, A = X - dz * v * w, B = Z + dx * v * w, bolle = caso((A * 24) | 0, (B * 24) | 0), bianco = 0.62 + 0.38 * limita(bolle * 1.5 - 0.55 + (1 - k) * 0.5, 0, 1); pos.push(A, vista(A, B) + orlo + 0.004 + w * 0.17 * k * (0.8 + 0.35 * Math.sin(j * 0.6 + seme)), B); col.push(0.70 * bianco, 0.84 * bianco, 0.95 * bianco, Math.min(1, k * 2.4) * Math.min(1, t * 9) * Math.min(1, punta * 1.8) * (0.55 + 0.35 * bianco)) }
        if (j) for (let u = 0; u < K - 1; u++) { const b = da + (j - 1) * K + u, d = b + K; idx.push(b, b + 1, d, b + 1, d + 1, d) }
        X += dx * 0.04; Z += dz * 0.04
      }
    }
    const g = m.userData.rivoliG = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(4) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); g.computeVertexNormals() }
    const o = m.userData.rivoli = new THREE.Mesh(g, this.acquaGelata()); o.renderOrder = -26.15; o.frustumCulled = false; o.receiveShadow = true; o.userData.senzaPiede = true; this.scena.add(o)
  }
  acquaGelata() { if (this.matR) return this.matR; const q = this.matR = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }); Object.assign(q, VELATO); q.userData.insieme = [0, 0]; return q }
  /** Il vetro sull'acqua: pozzanghere fra le zolle che specchiano il cielo, il velo che ci gela sopra, e il ciglio fradicio che rigela lucido. */
  vetro() {
    const q = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.06, metalness: 0, envMapIntensity: 1.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); Object.assign(q, VELATO); q.userData.insieme = [0, 0]
    q.onBeforeCompile = (s) => { s.uniforms.mappaG = { value: this.mappa }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 dati; varying vec4 vG; varying vec2 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=vec4((modelMatrix*vec4(position,1.)).xz,dati.y,dati.x); vR=uv;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D mappaG; varying vec4 vG; varying vec2 vR; vec4 gelo_;
        float zolle(vec2 s){ return texture2D(mappaG,s*.43).r*.40+texture2D(mappaG,s*1.37+.4).g*.32+texture2D(mappaG,s*3.9+.7).g*.28; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 s=vG.xy; float a=texture2D(mappaG,s*.071).r, b=texture2D(mappaG,s*.21+.3).r, c=texture2D(mappaG,s*.72+.6).r, d=texture2D(mappaG,s*1.63).b, h=zolle(s), sotto=smoothstep(.27,.31,vG.z+(c-.5)*.11+(b-.5)*.09+(d-.5)*.05);
          float acqua=smoothstep(.43,.385,h)*smoothstep(.44,.54,a)*sotto, pelle=smoothstep(.375,.42,h)*acqua;                                           // l'acqua nei bassi, gelata dai bordi
          float cre=min(abs(texture2D(mappaG,s*1.1+.2).r-.5),abs(texture2D(mappaG,s*1.9+.7).r-.47)), crepe=1.-smoothstep(.002,.010,cre);              // crepe sottili
          float lastra=smoothstep(.05,.10,vG.z)*(1.-smoothstep(.24,.31,vG.z))*smoothstep(.47,.56,b*.55+c*.45), bolle=smoothstep(.60,.70,texture2D(mappaG,s*2.7).r);
          float al=max(acqua*.62,max(pelle*.80,lastra*.62)); al=max(al,crepe*max(pelle,lastra)*.9); if(al<.02) discard;
          vec3 ghiaccio=mix(vec3(.36,.50,.60),vec3(.70,.80,.87),bolle*.7+crepe*.6); diffuseColor=vec4(mix(vec3(.018,.026,.030),ghiaccio,max(pelle,lastra)),al); gelo_=vec4(acqua,lastra,crepe,bolle); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.05,.16,gelo_.y)+.4*gelo_.z+.18*gelo_.w;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 s=vG.xy; float e=.03, k=texture2D(mappaG,s*.9).r; vec2 g=vec2(texture2D(mappaG,(s+vec2(e,0.))*.9).r-k,texture2D(mappaG,(s+vec2(0.,e))*.9).r-k)*mix(.25,2.6,gelo_.y); vec3 su=normalize((viewMatrix*vec4(-g.x,1.,-g.y,0.)).xyz); normal=normalize(mix(normal+su*.0,su,mix(.55,1.,gelo_.x))); }`) }
    q.customProgramCacheKey = () => 'vetro-conca'; return q
  }
  /** Quello che stava sotto la neve: ciuffi d'erba secca e sassi, posati sul terreno. Li scopre la neve che cala. */
  prato(m, r) {
    this.erba()
    m.userData.prato = true; const { x, z } = m.userData, S = this.M.mossa, n = INCENDIO.ciuffi, U = this.M.urti, giu = 0.5, terra = (a, b) => this.M.altezza(a, b) - (S?.quanto(a, b) ?? 0) - giu
    const L = m.userData.ciuffi = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, R = r * 0.6 * Math.sqrt(Math.random()), k = tra(0.75, 1.5); L.push([this.posto, x + Math.cos(a) * R, z + Math.sin(a) * R, k, k * tra(0.95, 1.6), Math.random() * 6.283]); this.posto = (this.posto + 1) % (INCENDIO.segni * n); this.ciuffi.count = Math.max(this.ciuffi.count, L[i][0] + 1) }
    if (U?.minuzie) for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, R = r * 0.62 * Math.sqrt(Math.random()), X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, k = i < 5 ? tra(0.12, 0.26) : tra(0.03, 0.08); U.minuzie.lancia(i < 5 ? 'sasso' : i % 2 ? 'ghiaia' : 'ghiaia2', X, terra(X, Z) + k * 0.12, Z, 0, 0, 0, k, 0.6, 1) }
    for (let i = 0; i < 34; i++) { const a = Math.random() * 6.283, R = r * tra(0.55, 1.25), X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, k = i % 2 ? tra(0.012, 0.04) : tra(0.015, 0.05); if (i % 2) U?.minuzie?.lancia(i % 4 === 1 ? 'ghiaia' : 'ghiaia2', X, this.M.altezza(X, Z) + 0.3, Z, Math.cos(a), 1, Math.sin(a), k, 0.6); else this.M.fx?.zolle?.lancia(X, this.M.altezza(X, Z) + 0.3, Z, Math.cos(a) * 0.8, 0.8, Math.sin(a) * 0.8, k, 90) } // zolle di fango e di neve buttate fuori
  }
  /**
   * Il fuoco sulla neve: la scioglie davvero (neve-mossa.js: una conca dove si affonda), con il fondo bagnato, la fuliggine a chiazze e la cenere intorno.
   * La macchia è una maglia sui punti della neve mossa, disegnata due volte: nella conca subito prima del coperchio che apre il buco, fuori sopra il pendio.
   */
  sporca(f, quanto, r, giu = 0, calore = 0.03) {
    const S = this.M.mossa; if (giu > 0) S?.scioglie?.(f.x, f.z, r * (0.34 + 0.42 * quanto), giu * Math.min(1, 0.25 + quanto), calore)
    let m = f.macchia; if (m && Math.hypot(m.userData.x - f.x, m.userData.z - f.z) > 1.1) { m = f.macchia = null; quanto = f.largo = 0.15 } // si è spostato: la vecchia resta lì
    if (!m) {
      const n = Math.ceil(r / PASSO) * 2, g = new THREE.PlaneGeometry(1, 1, n, n); this.pitture(); g.setAttribute('dati', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); m = f.macchia = new THREE.Group(); m.userData = { x: f.x, z: f.z, n, g }
      this.matS.slice(0, 3).forEach((q, k) => { const o = new THREE.Mesh(g, q); o.renderOrder = k === 1 ? 2 : k ? -26.93 : -26.95; /* fra la neve mossa (−27) e il suo coperchio (−26) */ o.userData.senzaPiede = true; o.frustumCulled = false; if (k === 2) o.receiveShadow = true; m.add(o) }); this.scena.add(m); this.segni.push(m); if (this.segni.length > INCENDIO.segni) { const v = this.segni.shift(); this.scena.remove(v); v.userData.g.dispose(); v.userData.ciglio?.dispose(); if (v.userData.neve) this.scena.remove(v.userData.neve); v.userData.neveG?.dispose(); if (v.userData.rivoli) this.scena.remove(v.userData.rivoli); v.userData.rivoliG?.dispose() }
    }
    if (m.parent !== this.scena) return; if (giu > 0.3 && !m.userData.prato && quanto > 0.2) this.prato(m, r)
    const { n, g } = m.userData, p = g.attributes.position, u = g.attributes.uv, D = g.attributes.dati, x0 = Math.round(m.userData.x / PASSO) * PASSO, z0 = Math.round(m.userData.z / PASSO) * PASSO, vista = S?.vista ?? ((a, b) => this.M.altezza(a, b) - (S?.quanto(a, b) ?? 0)), y0 = vista(x0, z0); m.position.set(x0, y0, z0)
    for (let i = 0; i < p.count; i++) { const a = (i % (n + 1) - n / 2) * PASSO, b = (Math.floor(i / (n + 1)) - n / 2) * PASSO, X = x0 + a, Z = z0 + b, q = S?.quanto(X, Z) ?? 0; p.setXYZ(i, a, vista(X, Z) - y0 + q + 0.02, b); u.setXY(i, (X - m.userData.x) / r, (Z - m.userData.z) / r); D.setXYZW(i, quanto, Math.max(0, -q), 0, 0) }
    p.needsUpdate = u.needsUpdate = D.needsUpdate = true; g.computeVertexNormals(); if (m.userData.ciuffi) this.spunta(m); if (giu > 0.3 && quanto > 0.2 && Math.abs(quanto - (m.userData.fatto ?? 0)) + (quanto === 1 && !m.userData.ultimo ? 1 : 0) > 0.1) { m.userData.ultimo = quanto === 1; this.ciglio(m, r, quanto) } if (giu > 0.3 && quanto > 0.62 && !m.userData.gelo) this.gelo(m, r); if (giu > 0.3 && quanto > 0.97 && !m.userData.rivoliG) this.rivoli(m, r) // solo a conca finita: prima il ciglio si sposta ancora
  }

  /** Un botto forte apre la neve fino al terreno: la conca si scava in un lampo, poi il calore la allarga ancora per qualche secondo e il ciglio fuma. forza 1 = una granata. */
  scopre(x, y, z, forza = 1) {
    const alto = Math.abs(y - this.M.altezza(x, z)); forza *= 1 - Math.max(0, alto - 0.6) / 2.4; if (alto > 2.2 || (this.M.brecce?.attorno?.(x, y, z) ?? 1) < 0.2) return null // su una strada, un pavimento o a mezz'aria non c'è neve da sciogliere
    const vicina = this.conche.find((c) => Math.hypot(c.x - x, c.z - z) < c.r * 0.45); if (vicina) { vicina.t = Math.min(vicina.t, 0.4); vicina.r = Math.min(4.6, vicina.r + 0.5 * forza); vicina.macchia = null; return vicina } // due botti nello stesso posto: una buca più larga
    const c = { x, z, r: limita(2.5 * Math.sqrt(forza), 1.2, 4.6), forza, t: 0, poi: 0, giri: 0 }; this.conche.push(c); this.affonda(c); if (this.conche.length > INCENDIO.segni) this.conche.shift(); return c
  }
  /** La neve ammucchiata attorno alle case è una maglia a parte (appoggio.js): dove è scoppiato qualcosa scende sotto quella del pendio, che si scioglie. */
  affonda(c) {
    const v = new THREE.Vector3(), inv = new THREE.Matrix4()
    for (const h of this.M.case ?? []) { if (Math.hypot(h.p[0] - c.x, h.p[1] - c.z) > 60) continue; h.neve?.traverse((o) => { if (!o.isMesh) return; o.updateWorldMatrix(true, false); inv.copy(o.matrixWorld).invert(); const P = o.geometry.attributes.position; let n = 0
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const q = Math.hypot(v.x - c.x, v.z - c.z) / (c.r * 1.05) + (Math.sin(v.x * 5.1 + v.z * 3.7) + Math.sin(v.z * 8.3 - v.x * 6.1)) * 0.045; if (q >= 1) continue; const t = Math.min(1, (1 - q) / 0.45), k = t * t * (3 - 2 * t), sotto = this.M.altezza(v.x, v.z) - 0.75; if (v.y > sotto) { v.y += (sotto - v.y) * k; v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); n++ } }
      if (n) P.needsUpdate = true }) }
  }
  sciogli(dt) {
    for (const c of this.conche) {
      if (c.t > 5) continue; c.t += dt; if (c.t < 3.4 && Math.random() < dt * 9) { const a = Math.random() * 6.283, R = c.r * tra(0.35, 0.8), X = c.x + Math.cos(a) * R, Z = c.z + Math.sin(a) * R; this.sbuffo(X, this.M.altezza(X, Z) + 0.15, Z, 0, tra(0.5, 1.1), 0, 0.15, tra(0.7, 1.3), tra(1.6, 3), 0.42, 0.24 * (1 - c.t / 3.4)) } // vapore
      if ((c.poi -= dt) > 0) continue; c.poi = c.giri < 3 ? 0.05 : 0.45; c.giri++; this.sporca(c, Math.min(1, 0.55 + 0.11 * c.t), c.r, 0.56, c.giri < 4 ? 0.2 : 0.05)
    }
  }

  // ───────── I pezzi interi che si staccano: pattini, manubrio, fresa
  /** Stacca la maglia o dal mezzo e la lancia (vx, vy, vz): da qui in poi è un corpo vero. */
  stacca(o, vx, vy, vz, massa, altezza) {
    if (!o?.isMesh || !o.parent) return null; o.updateWorldMatrix(true, false); const g = o.geometry; g.boundingBox ?? g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), m = g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.46), P = c.clone().applyMatrix4(o.matrixWorld); o.matrixWorld.decompose(V, Q, W); o.removeFromParent(); this.scena.add(o); o.scale.copy(W); if (!o.material?.transparent) o.renderOrder = -29 /* prima dei coperchi: dentro un solco si vede */
    const p = { o, c, altezza, k: new Corpo({ p: P.toArray(), q: Q.toArray(), v: [vx, vy, vz], w: [tra(-5, 5), tra(-3, 3), tra(-5, 5)], mezzi: m.toArray().map((v) => Math.max(0.03, v)), massa, materia: 'metallo' }), segno: { penna: {} }, caldo: 9 }; p.segno.c = p.k; this.staccati.push(p); this.posa(p); if (this.staccati.length > 10) this.scena.remove(this.staccati.shift().o); return p
  }
  posa({ o, c, k }) { o.quaternion.fromArray(k.q); o.position.copy(c).multiply(o.scale).applyQuaternion(o.quaternion).negate().add(V.fromArray(k.p)) }

  /** Prima si chiamano `fiamma` e `sbuffo` di questo fotogramma, poi questo. */
  passo(dt, occhio) {
    this.t += dt; this.uT.value = this.t; if (this.conche.length) this.sciogli(dt); const U = this.M.urti; for (const p of this.staccati) {
      if (!p.k.dorme) { p.k.passo(dt, p.altezza, U?.neve); this.posa(p); U?.segno(p.segno, dt) } // cade, striscia, e lascia il suo solco
      else if (p.caldo > 0) { // rovente: si scava il posto nella neve, e fuma
        p.caldo -= dt; p.k.p[1] -= dt * 0.011; this.posa(p); if ((p.poi = (p.poi ?? 0) - dt) < 0) { p.poi = 0.7; const { r, a } = p.k.asse(), c = p.k.p, k = 1 - p.caldo / 9, R = Math.min(0.32, r + 0.05); this.M.fx?.impronta?.premi(c[0] - a[0], c[1] - a[1], c[2] - a[2], c[0] + a[0], c[1] + a[1], c[2] + a[2], R, 0.03 + 0.05 * k, 0.26); if (U) U.premuto = true; this.sbuffo(c[0], c[1] + 0.1, c[2], tra(-0.2, 0.2), 0.7, tra(-0.2, 0.2), 0.1, tra(0.4, 0.7), tra(1, 1.8), 0.5, 0.2 * (1 - k)) } } }
    if (this.lampi) for (let i = this.lampi.length - 1; i >= 0; i--) { const l = this.lampi[i]; l.t += dt; const u = l.t / 0.85; if (u >= 1) { this.lampi.splice(i, 1); continue } const f = (1 - u) ** 0.8; this.una(l.x, this.M.altezza(l.x, l.z) + 0.12, l.z, 0, 6.5 * l.r, 0, 0.5 * f, 1, l.gx ??= (this.M.altezza(l.x + 3, l.z) - this.M.altezza(l.x - 3, l.z)) / 6, l.gz ??= (this.M.altezza(l.x, l.z + 3) - this.M.altezza(l.x, l.z - 3)) / 6) }
    { const g = this.fuoco.geometry; g.instanceCount = this.n; this.fuoco.visible = this.n > 0; if (this.n) for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true } this.n = 0 }
    const L = this.ordine; let n = 0; for (const p of this.P) { if (p.t >= p.dura) continue; p.t += dt; if (p.t >= p.dura) continue; const e = p.t / p.dura; if (!(p.soffia > this.t)) { p.soffia = this.t + 0.3; const h = Math.max(0.5, p.y - this.M.altezza(p.x, p.z)), w = this.vento(p.x, p.z, h); p.wx = w[0]; p.wz = w[1] } const f = 1 - Math.exp(-dt * 1.1); p.vx += ((p.wx ?? 0) * 0.55 - p.vx) * f; p.vz += ((p.wz ?? 0) * 0.55 - p.vz) * f; p.vy += (0.9 * (p.sale ?? 1) - p.vy) * f * 0.7; const g = p.seme * 40 + this.t * 0.9, mu = Math.min(1, e * 4) * 0.55; p.x += (p.vx + Math.sin(g + p.y * 1.3) * mu) * dt; p.y += (p.vy + Math.sin(g * 1.7) * mu * 0.4) * dt; p.z += (p.vz + Math.cos(g * 0.8 + p.y * 1.1) * mu) * dt; /* i vortici */ p.d = occhio ? (p.x - occhio.x) ** 2 + (p.y - occhio.y) ** 2 + (p.z - occhio.z) ** 2 : 0; p.e = e; L[n++] = p }
    L.length = n; L.sort((a, b) => b.d - a.d); const [P, C, T] = this.B; for (let i = 0; i < n; i++) { const p = L[i], e = p.e; P.setXYZW(i, p.x, p.y, p.z, p.r0 + (p.r1 - p.r0) * Math.sqrt(e)); T.setXYZW(i, ...p.tinta, 1); C.setXYZW(i, e, p.seme, p.tono * (1 + e * e * 3.2), p.copre * Math.min(1, e * 22) * (1 - e) ** 0.7) }
    this.fumo.geometry.instanceCount = n; this.fumo.visible = n > 0; if (n) for (const a of [P, C, T]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true }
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
