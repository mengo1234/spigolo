// La finitura da macchina fotografica, solo dove la scheda grafica ha margine: ombra negli angoli e dove le cose toccano la neve,
// raggi sullo schermo (la luce che rimbalza da una cosa all'altra col suo colore, l'ombra sottile verso il sole), bagliore, raggi di sole e, in seggiovia, lo sfondo sfocato. Tutto nello stesso fotogramma: nessun ritardo fra il corpo e lo sciatore.
// La scena si disegna sempre con gli stessi programmi (alta gamma o no lo dice un numero, `uLineare`): passare da un livello all'altro non ricompila niente.
import { DETTAGLIO } from './contrasto-locale.js'
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { GLSL_SOPRA, SOPRA, disegnaDopo, spegniSopra } from './fumo-sopra.js'

const VERTICE = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }'
// Le carte delle passate non hanno versioni rimpicciolite: si legge sempre la prima e lo si dice (textureLod). Con texture2D il compilatore di Direct3D doveva sapere quanto cambia la posizione fra un punto e l'altro, e per saperlo
// eseguiva SEMPRE anche i rami spenti: mFine faceva in ogni punto i 29 passi della sfocatura delle scene filmate. Sulla Radeon 890M, 2560×1365: da 6,9 a 0,9 ms, immagine identica al bit (prove/passate-svelte.mjs).
const PRIMA = '#undef texture2D\n#define texture2D(t,p) textureLod(t,p,0.)\n'
const passata = (uniforms, fragmentShader, sano = SANO) => { const m = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTICE, fragmentShader: PRIMA + 'varying vec2 v;\n' + sano + fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }); m.userData.insieme = [0, 0]; return m }
const u = (value) => ({ value }), V2 = () => u(new THREE.Vector2())
const PROFONDITA = /* glsl */`uniform highp sampler2D tFondo; uniform vec4 uLente; // vicino, lontano, tangenti di mezzo campo
  float metri(vec2 p){ float z=texture2D(tFondo,p).r; return uLente.x*uLente.y/(uLente.y-z*(uLente.y-uLente.x)); }`
// un punto senza valore (una normale nulla, una radice di un numero negativo) non deve allargarsi in un quadrato nero
const SANO = 'vec3 sano(vec3 c,float m){ return any(isnan(c)) || any(isinf(c)) ? vec3(0.) : clamp(c,vec3(0.),vec3(m)); }\n'
// Lo stesso controllo, guardando i bit. Dove c'è isnan il Mac compila tutto il programma coi conti lenti, e una potenza costa molte volte tanto: l'ultima passata
// scende da 20 a 4 ms. Nelle altre passate resta isnan: lì non si guadagna niente di misurabile, e coi conti veloci qualche raggio del rimbalzo cambierebbe strada
const SVELTO = 'vec3 sano(vec3 c,float m){ return any(greaterThanEqual(floatBitsToUint(c)&0x7fffffffu,uvec3(0x7f800000u))) ? vec3(0.) : clamp(c,vec3(0.),vec3(m)); }\n'
const CASO = 'fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))'
const LISCIO = THREE.MathUtils.smoothstep

export class Finitura {
  constructor(r) {
    this.prima62 = false
    this.r = r; this.w = 0; this.pronta = false; this.campioni = 4 // campioni per punto della foto: due bastano quando si disegna già più fitto dello schermo
    this.tela = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null); this.tela.frustumCulled = false
    this.scena = new THREE.Scene(); this.scena.add(this.tela); this.occhio = new THREE.Camera(); this.A = new THREE.Vector3(); this.D = new THREE.Vector2()
    const nero = this.nero = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); nero.needsUpdate = true
    const lente = this.lente = u(new THREE.Vector4()), fondo = this.fondo = u(null), da = this.da = u(null)
    // ───── quanto cielo si vede da ogni punto, a mezza finezza; accanto al valore si tiene la distanza, così la sfocatura e l'ingrandimento non passano i bordi
    this.mAngoli = passata({ tFondo: fondo, uLente: lente, uPunto: V2(), uGiri: u(8), uVersoSole: u(new THREE.Vector4()) }, /* glsl */`${PROFONDITA} uniform vec2 uPunto; uniform float uGiri; uniform vec4 uVersoSole; // il sole visto dall'occhio, e quanti passi fa il raggio
      vec3 qui(vec2 q){ float d=metri(q); return vec3((q*2.-1.)*uLente.zw*d,-d); }
      void main(){
        vec3 p=qui(v); float d=-p.z; if(d>95.){ gl_FragColor=vec4(1.); return; }
        vec3 dx=qui(v+vec2(uPunto.x,0.))-p, sx=p-qui(v-vec2(uPunto.x,0.)), dy=qui(v+vec2(0.,uPunto.y))-p, sy=p-qui(v-vec2(0.,uPunto.y));
        vec3 n=normalize(cross(abs(dx.z)<abs(sx.z)?dx:sx, abs(dy.z)<abs(sy.z)?dy:sy));
        float R=mix(.7,2.4,smoothstep(8.,60.,d)), giro=${CASO}*6.283, chiuso=0.; vec2 raggio=min(vec2(.12),R/(d*uLente.zw*2.));
        for(int i=0;i<14;i++){ if(float(i)>=uGiri) break;
          float k=(float(i)+.6)/uGiri, a=giro+float(i)*2.39996; vec3 q=qui(v+vec2(cos(a),sin(a))*raggio*k)-p;
          float l=length(q)+1e-4; chiuso+=max(0.,dot(q/l,n)-.12-.0006*d)*smoothstep(R*1.6,R*.4,l); }
        // un raggio corto verso il sole: l'ombra sottile che la carta delle ombre non vede (scarponi, paletti, fili d'erba, sassi piccoli)
        float libero=1., su=dot(n,uVersoSole.xyz);
        if(uVersoSole.w>0. && d<34. && su>.04){ float L=mix(.30,1.3,smoothstep(2.,26.,d)), salta=${CASO}; vec3 da=p+n*(.010+.0035*d);
          for(int i=0;i<12;i++){ if(float(i)>=uVersoSole.w) break;
            vec3 q=da+uVersoSole.xyz*L*(float(i)+salta+.15)/uVersoSole.w; vec2 s=q.xy/(-q.z*uLente.zw)*.5+.5; if(q.z>-.05 || s.x<0. || s.x>1. || s.y<0. || s.y>1.) break;
            float dietro=-q.z-metri(s); if(dietro>.012+.0022*d && dietro<.10+.35*L){ libero=.75*(float(i)+salta)/uVersoSole.w; break; } }
          libero=mix(libero,1.,smoothstep(22.,34.,d)); }
        gl_FragColor=vec4(mix(clamp(1.-chiuso/uGiri*3.8,0.,1.),1.,smoothstep(55.,95.,d)), floor(d*2.)/255., fract(d*2.), libero); }`)
    // ───── un rimbalzo di luce, a un quarto di finezza: da ogni punto partono raggi verso le cose vicine e ne riportano il colore. In a c'è la distanza
    // le cose lontane da cui rimbalza si leggono da una copia piccola (colore e distanza insieme): pescare in punti sparsi della foto intera costava il doppio di tutto il resto
    this.piccola = true; this.mPiccola = passata({ tFondo: fondo, tFoto: u(null), uLente: lente, uPasso: V2() }, /* glsl */`${PROFONDITA} uniform sampler2D tFoto; uniform vec2 uPasso;
      vec3 c(vec2 o){ return sano(texture2D(tFoto,v+o*uPasso).rgb,4.); }
      void main(){ gl_FragColor=vec4((c(vec2(-1.,-1.))+c(vec2(1.,-1.))+c(vec2(-1.,1.))+c(vec2(1.,1.)))*.25,min(metri(v),400.)); }`)
    this.mRimbalzo = passata({ tPiccola: u(null), uPiccola: u(0), tFondo: fondo, tFoto: u(null), uLente: lente, uPunto: V2(), uGiri: u(8), uAlta: u(1) }, /* glsl */`${PROFONDITA} uniform sampler2D tFoto, tPiccola; uniform vec2 uPunto; uniform float uGiri, uAlta, uPiccola;
      vec3 qui(vec2 q){ float d=metri(q); return vec3((q*2.-1.)*uLente.zw*d,-d); }
      void main(){
        vec3 p=qui(v); float d=-p.z; if(d>70.){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
        vec3 dx=qui(v+vec2(uPunto.x,0.))-p, sx=p-qui(v-vec2(uPunto.x,0.)), dy=qui(v+vec2(0.,uPunto.y))-p, sy=p-qui(v-vec2(0.,uPunto.y));
        vec3 n=normalize(cross(abs(dx.z)<abs(sx.z)?dx:sx, abs(dy.z)<abs(sy.z)?dy:sy)), luce=vec3(0.);
        float R=mix(1.9,7.,smoothstep(3.,45.,d)), giro=${CASO}*6.283; vec2 raggio=min(vec2(.26),R/(d*uLente.zw*2.));
        for(int i=0;i<14;i++){ if(float(i)>=uGiri) break;
          float k=(float(i)+.5)/uGiri, a=giro+float(i)*2.39996; vec2 s=v+vec2(cos(a),sin(a))*raggio*k; if(s.x<0. || s.x>1. || s.y<0. || s.y>1.) continue;
          vec4 t=vec4(0.); if(uPiccola>.5){ s=(floor(s/uPunto)+.5)*uPunto; t=texture2D(tPiccola,s); }
          vec3 q=(uPiccola>.5 ? vec3((s*2.-1.)*uLente.zw*t.a,-t.a) : qui(s))-p; float l=length(q)+1e-4, w=max(0.,dot(q/l,n)-.06)*smoothstep(R*1.7,R*.3,l); if(!(w>0.)) continue;
          vec3 c=uPiccola>.5 ? t.rgb : sano(texture2D(tFoto,s).rgb,4.); luce+=(uAlta>.5?c:c*c)*w; }
        luce*=(1.-smoothstep(45.,70.,d))/uGiri; gl_FragColor=vec4(uAlta>.5?luce:sqrt(luce),min(d/80.,1.)); }`)
    // ───── specchi: dove una cosa è lucida (il quarto canale della foto dice quanto) un raggio cammina sullo schermo e riporta quello che incontra: gli alberi nel lago, lo sciatore nel ghiaccio, la neve sulle carrozzerie
    this.mSpecchi = passata({ tFondo: fondo, tFoto: u(null), uLente: lente, uPunto: V2(), uGiri: u(12), uSu: u(new THREE.Vector3()) }, /* glsl */`${PROFONDITA} uniform sampler2D tFoto; uniform vec2 uPunto; uniform float uGiri; uniform vec3 uSu;
      vec3 qui(vec2 q){ float d=metri(q); return vec3((q*2.-1.)*uLente.zw*d,-d); }
      void main(){ gl_FragColor=vec4(0.);
        if(texture2D(tFoto,v).a>.975) return; float z0=texture2D(tFondo,v).r; if(z0>.99999) return;   // quasi tutto lo schermo si ferma qui
        vec3 p=qui(v); float d=-p.z;
        vec3 dx=qui(v+vec2(uPunto.x,0.))-p, sx=p-qui(v-vec2(uPunto.x,0.)), dy=qui(v+vec2(0.,uPunto.y))-p, sy=p-qui(v-vec2(0.,uPunto.y));
        vec3 n=normalize(cross(abs(dx.z)<abs(sx.z)?dx:sx, abs(dy.z)<abs(sy.z)?dy:sy)); float piano=smoothstep(.96,.995,dot(n,uSu)); n=normalize(mix(n,uSu,piano));   // l'acqua è in piano per davvero
        float caso=${CASO}; vec3 o=normalize(p), r=reflect(o,n); r=normalize(r+uSu*(caso-.5)*.030*piano); if(dot(r,n)<.004) return;
        float T=6.+d*3.5; if(r.z>0.) T=min(T,(d-uLente.x*1.2)/r.z*.96); if(T<.05) return;
        vec3 a=p+n*(.012+.0015*d), b=a+r*T; vec2 s0=a.xy/(-a.z*uLente.zw)*.5+.5, s1=b.xy/(-b.z*uLente.zw)*.5+.5, ds=s1-s0;
        vec2 fin=mix(vec2(1.),((step(vec2(0.),ds)-s0)/(abs(ds)+1e-6))*sign(ds),step(1e-5,abs(ds))); float quanto=min(1.,min(abs(fin.x),abs(fin.y))); // il raggio si ferma al bordo dello schermo: i passi non si sprecano fuori
        float k0=1./-a.z, k1=1./-b.z, prima=0., t=0., preso=0.; vec2 s=s0;
        for(int i=0;i<32;i++){ if(float(i)>=uGiri) break; prima=t; t=quanto*pow((float(i)+.35+caso*.65)/uGiri,1.35); s=s0+ds*t; float zr=1./mix(k0,k1,t), zp=1./mix(k0,k1,prima), zq=metri(s), dietro=zr-zq;
          if(dietro>.004*zr && dietro<max(.25+.03*zq,abs(zr-zp)*1.6)){ preso=1.; break; } }
        if(preso<.5) return;
        for(int i=0;i<5;i++){ float m=(prima+t)*.5; vec2 q=s0+ds*m; if(1./mix(k0,k1,m)-metri(q)>.004*d) t=m; else prima=m; }   // si stringe sul punto giusto
        s=s0+ds*t; if(texture2D(tFondo,s).r>.99999) return;
        vec2 e=smoothstep(vec2(0.),vec2(.07),s)*smoothstep(vec2(0.),vec2(.07),1.-s); float sicuro=e.x*e.y*(1.-smoothstep(170.,250.,d));
        gl_FragColor=vec4(sano(texture2D(tFoto,s).rgb,6.)*sicuro,sicuro); }`)
    this.mVelo = passata({ tDa: da, tFoto: u(null), uVerso: V2() }, /* glsl */`uniform sampler2D tDa, tFoto; uniform vec2 uVerso; // stende di poco, soprattutto in verticale: riempie i buchi fra un raggio e l'altro
      void main(){ if(texture2D(tFoto,v).a>.985){ gl_FragColor=vec4(0.); return; } vec4 s=texture2D(tDa,v)*2.; float w=2.; for(int i=-2;i<=2;i++) for(int j=-1;j<=1;j+=2){ vec4 q=texture2D(tDa,v+uVerso*vec2(float(j)*.75,float(i)*1.5)); float k=1.-abs(float(i))*.28; s+=q*k; w+=k; } gl_FragColor=s/w; }`)
    this.mStendi = passata({ tDa: da, uVerso: V2() }, /* glsl */`uniform sampler2D tDa; uniform vec2 uVerso;
      void main(){ vec4 t=texture2D(tDa,v); float d=t.a*80., w=1.; vec3 s=t.rgb;
        for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(tDa,v+uVerso*float(i)); float k=max(0.,1.-abs(q.a*80.-d)/(.35+d*.05)); s+=q.rgb*k; w+=k; } gl_FragColor=vec4(s/w,t.a); }`)
    this.mLiscia = passata({ tDa: da, uVerso: V2() }, /* glsl */`uniform sampler2D tDa; uniform vec2 uVerso;
      float m(vec4 t){ return (t.g*255.+t.b)*.5; }
      void main(){ vec4 t=texture2D(tDa,v); float d=m(t), w=1.; vec2 s=t.ra;
        for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(tDa,v+uVerso*float(i)); float k=max(0.,1.-abs(m(q)-d)/(.12+d*.025)); s+=q.ra*k; w+=k; }
        s/=w; gl_FragColor=vec4(s.x,t.gb,s.y); }`)
    // ───── bagliore: solo quello che è più chiaro della neve al sole, allargato a mezze misure
    this.mGiu = passata({ tDa: da, uPasso: V2(), uSoglia: u(0) }, /* glsl */`uniform sampler2D tDa; uniform vec2 uPasso; uniform float uSoglia;
      vec3 l(vec2 o){ vec3 c=sano(texture2D(tDa,v+o*uPasso).rgb,60.);
        if(uSoglia>0.){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(uSoglia,uSoglia*2.4,m)/(1.+m*.12/uSoglia); } else if(uSoglia<0.) c*=3.*smoothstep(.945,1.,min(c.r,c.g)); return c; }
      void main(){ gl_FragColor=vec4(max(vec3(0.),(l(vec2(0.))*4.+l(vec2(1.,1.))+l(vec2(-1.,1.))+l(vec2(1.,-1.))+l(vec2(-1.,-1.)))/8.),1.); }`)
    this.mSu = passata({ tDa: da, tFine: u(null), uPasso: V2() }, /* glsl */`uniform sampler2D tDa,tFine; uniform vec2 uPasso;
      vec3 l(float x,float y){ return texture2D(tDa,v+vec2(x,y)*uPasso).rgb; }
      void main(){ vec3 c=(l(-1.,0.)+l(1.,0.)+l(0.,1.)+l(0.,-1.))*2.+l(-.7,-.7)+l(.7,-.7)+l(-.7,.7)+l(.7,.7); gl_FragColor=vec4(texture2D(tFine,v).rgb+c/12.*.85,1.); }`)
    // ───── raggi: la luce attorno al sole, stirata via dal sole e fermata da alberi e creste
    this.mRaggi = passata({ tFondo: fondo, tDa: da, uSoleQui: u(new THREE.Vector3()), uGiri: u(28) }, /* glsl */`uniform highp sampler2D tFondo; uniform sampler2D tDa; uniform vec3 uSoleQui; uniform float uGiri;
      void main(){ vec2 d=(uSoleQui.xy-v)/uGiri; float s=${CASO}; vec2 p=v+d*s; vec3 t=vec3(0.); float k=1.;
        float cala=exp(-1.289/uGiri); for(int i=0;i<28;i++){ if(float(i)>=uGiri) break; t+=step(.99999,texture2D(tFondo,p).r)*min(texture2D(tDa,p).rgb,vec3(5.))*k; k*=cala; p+=d; } gl_FragColor=vec4(t/uGiri*uSoleQui.z,1.); }`)
    // ───── tutto insieme
    this.mFine = passata({ ...SOPRA.u, uIncidi: u(0), uTratto: u(1), tFoto: u(null), tFondo: fondo, tAngoli: u(nero), tRimbalzo: u(nero), uRimbalza: u(new THREE.Vector4()) /* un punto della carta, quanta luce torna, quanta ombra sottile */, tBagliore: u(nero), tRaggi: u(nero), tSpecchi: u(nero), uSpecchi: u(0), uLente: lente, uQuanto: u(new THREE.Vector4()), uFuoco: u(new THREE.Vector2()), uPunto: V2(), uPasso: V2(), uGrigio: LUCE.uGrigio }, /* glsl */`uniform float uGrigio; uniform float uSpecchi; uniform sampler2D tFoto,tAngoli,tRimbalzo,tBagliore,tRaggi,tSpecchi; uniform vec4 uQuanto, uRimbalza; uniform vec2 uFuoco,uPunto,uPasso; ${PROFONDITA}
      ${DETTAGLIO}
      ${GLSL_SOPRA}
      float cerchio(float z){ return clamp(abs(1./uFuoco.x-1./z)*uFuoco.x*uFuoco.y,0.,1.); }
      float m(vec4 t){ return (t.g*255.+t.b)*.5; }
      void main(){ vec4 foto=texture2D(tFoto,v); vec3 c=sano(foto.rgb,60.); float d=metri(v);
        if(uIncidi>0.) c=incidi(c);
        if(uSpecchi>0. && foto.a<.975){ vec4 q=texture2D(tSpecchi,v); if(q.a>.004){ vec3 h=q.rgb/q.a; float k=(1.-foto.a)*min(1.,q.a)*uSpecchi; c=uQuanto.w>.5?mix(c,h,k):sqrt(mix(c*c,h*h,k)); } }
        if(uFuoco.x>0.){ float r=cerchio(d), w=1., g=${CASO}*6.2832;
          for(int k=1;k<30;k++){ float a=float(k)*2.39996+g, l=sqrt(float(k)/30.); vec2 p=v+vec2(cos(a),sin(a))*l*uPasso*11.; float zp=metri(p), rp=zp>d ? min(cerchio(zp),r) : cerchio(zp); float q=smoothstep(l-.12,l+.05,rp); c+=sano(texture2D(tFoto,p).rgb,12.)*q; w+=q; } c/=w; }
        if(uQuanto.x>0. && d<95.){ vec2 s=vec2(0.); float w=1e-4;                                  // fra i quattro vicini conta chi sta alla stessa distanza: niente aloni sui bordi
          for(int i=0;i<4;i++){ vec4 t=texture2D(tAngoli,v+uPunto*vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)); float k=1./(.02+abs(m(t)-d)/d*12.); s+=t.ra*k; w+=k; }
          s/=w; vec3 torna=vec3(0.);
          if(uRimbalza.z>0.){ float w2=1e-4; for(int i=0;i<4;i++){ vec4 t=texture2D(tRimbalzo,v+uRimbalza.xy*vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)); float k=1./(.02+abs(t.a*80.-d)/d*8.); torna+=t.rgb*k; w2+=k; } torna/=w2; if(uQuanto.w<.5) torna*=torna; }
          float o=mix(1.,s.x,uQuanto.x), l=dot(c,vec3(.3,.6,.1)); if(uQuanto.w>.5) l=sqrt(l);
          vec3 k=mix(vec3(1.),mix(mix(vec3(.50,.60,.80),vec3(.60,.63,.67),uGrigio),vec3(1.),o),1.-.25*smoothstep(.7,.95,l)); vec3 chiara=c;
          c*=uQuanto.w>.5?k*k:k;      // negli angoli resta un filo di azzurro
          if(uRimbalza.w>0.){ float al=smoothstep(.10,.55,l)*smoothstep(.46,.74,c.r/max(c.b,.001))*(1.-s.y)*uRimbalza.w; /* la neve già in ombra è azzurra: lì sole da togliere non ce n'è */ vec3 q=mix(vec3(1.),uQuanto.w>.5?vec3(.24,.31,.44):vec3(.50,.57,.68),al); c*=q; }   // l'ombra sottile toglie il sole solo dove il sole c'è
          if(uRimbalza.z>0.){ vec3 e=uQuanto.w>.5?chiara:chiara*chiara; float m=max(e.r,max(e.g,e.b)); vec3 di=e/(m+.05)*mix(.62,.26,smoothstep(.30,1.1,m)); torna=mix(vec3(dot(torna,vec3(.3,.6,.1))),torna,mix(1.,.45,smoothstep(.10,.40,min(e.r,min(e.g,e.b))))); torna*=di*uRimbalza.z;   /* sulla neve la tinta arriva appena */  c=uQuanto.w>.5?c+torna:sqrt(c*c+torna); } }   // chi riceve la rimanda col suo colore; quello che è già in pieno sole non se ne accorge
        if(uFumo.x>0.) c=fumoSopra(c,d);
        vec3 b=texture2D(tBagliore,v).rgb*uQuanto.y, g=texture2D(tRaggi,v).rgb*uQuanto.z;
        if(uQuanto.w>.5){ gl_FragColor=vec4(c+b+g,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        } else gl_FragColor=vec4(1.-(1.-c)*(1.-clamp(b+g,0.,1.))+(${CASO}-.5)/255.,1.);
      }`, SVELTO); this.mFine.toneMapped = true
    this.gamma = !!r.getContext().getExtension('EXT_color_buffer_float')
  }
  /** I programmi si preparano prima, a parte: finché non sono pronti si disegna senza passate. */
  prepara() {
    return (this.programmi ??= (async () => {
      const r = this.r, compila = (lista, dove) => { const p = r.getRenderTarget(); r.setRenderTarget(dove); const pr = r.compileAsync({ traverse: (f) => lista.forEach((m) => f(new THREE.Mesh(this.tela.geometry, m))), traverseVisible() {} }, this.occhio, this.scena); r.setRenderTarget(p); return pr }
      const rt = this.bersaglio(4, 4); await compila([this.mAngoli, this.mLiscia, this.mPiccola, this.mRimbalzo, this.mStendi, this.mSpecchi, this.mVelo, this.mGiu, this.mSu, this.mRaggi], rt); rt.dispose(); await compila([this.mFine], null); this.pronta = true
    })())
  }
  bersaglio(w, h, o = {}) { return new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { depthBuffer: false, ...o }) }
  /** Le immagini di lavoro, della misura giusta; si rifanno solo se cambia. alta: luce vera oltre il bianco (16 bit), se no 8 bit già pronti per lo schermo. */
  misura(alta, quanto) {
    const { x: w, y: h } = quanto ?? this.r.getDrawingBufferSize(this.D); if (this.foto && w === this.w && h === this.h && alta === this.alta && this.foto.samples === this.campioni) return
    this.libera(); this.w = w; this.h = h; this.alta = alta
    const f = this.foto = this.bersaglio(w, h, { depthBuffer: true, samples: this.campioni, type: alta ? THREE.HalfFloatType : THREE.UnsignedByteType }); f.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType)
    f.texture.colorSpace = THREE.SRGBColorSpace; if (!alta) f.texture.internalFormat = 'RGBA8'; f.isXRRenderTarget = true // three.js ci scrive come sullo schermo: stessi programmi
    const mezza = (k, o) => this.bersaglio(w >> k, h >> k, o), luce = { type: alta ? THREE.HalfFloatType : THREE.UnsignedByteType }, punti = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }
    this.angoli = [mezza(1, punti), mezza(1, punti)]; this.rimbalzi = [mezza(2, { ...punti, ...luce }), mezza(2, { ...punti, ...luce }), ...(alta ? [mezza(2, { ...punti, ...luce })] : [])]; this.raggi = mezza(2, luce); this.specchi = [mezza(1, luce), mezza(1, luce)]; this.giu = [1, 2, 3, 4, 5].map((k) => mezza(k, luce)); this.su = [1, 2, 3, 4].map((k) => mezza(k, luce))
  }
  libera() { if (!this.foto) return; this.foto.depthTexture.dispose(); for (const t of [this.foto, ...this.angoli, ...this.rimbalzi, ...this.specchi, this.raggi, ...this.giu, ...this.su]) t.dispose(); this.foto = null; this.w = 0 }
  /** Chi disegna dritto sullo schermo (i livelli bassi, lo zaino): lo schermo non ha campioni suoi, qui ne ha quattro in un foglio che esiste solo finché serve. velo: sopra quello che c'è già. */
  dritto(s, c, velo = false) {
    const r = this.r, { x: w, y: h } = r.getDrawingBufferSize(this.D), info = r.info.autoReset, auto = r.autoClear, alfa = r.getClearAlpha(), tinta = r.getClearColor(new THREE.Color()); let f = this.diretto; this.fermo = 0
    if (f?.width !== w || f.height !== h) { f?.dispose(); f = this.diretto = this.bersaglio(w, h, { depthBuffer: true, samples: 4 }); f.texture.colorSpace = THREE.SRGBColorSpace; f.texture.internalFormat = 'RGBA8'; f.isXRRenderTarget = true }
    this.mCopia ??= Object.assign(passata({ tDa: u(null) }, 'uniform sampler2D tDa; void main(){ gl_FragColor=texture2D(tDa,v); }'), { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })
    r.info.autoReset = false; if (info) r.info.reset(); r.setRenderTarget(f); if (velo) { r.setClearColor(0, 0); r.clear(); r.autoClear = false } r.render(s, c); r.setClearColor(tinta, alfa)
    this.mCopia.uniforms.tDa.value = f.texture; r.autoClear = false; const S = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.fai(this.mCopia, null); r.shadowMap.autoUpdate = S; r.autoClear = auto; r.info.autoReset = info
  }
  fai(m, dove) { this.tela.material = m; this.r.setRenderTarget(dove); this.r.render(this.scena, this.occhio) }

  /** Q: i numeri del livello (ao, bagliore, raggi, gamma, sfocato); aperto: siamo a Racines; fuoco: metri della cosa a fuoco, 0 = tutto nitido. */
  ritrae(scena, c, Q, aperto, fuoco = 0, dove = null) { if (this.diretto && ++this.fermo > 90) { this.diretto.dispose(); this.diretto = null } // dove: il quadro da ingrandire (src/nitidezza.js), se no lo schermo
    const r = this.r, alta = !!(Q.gamma && this.gamma && aperto), info = r.info.autoReset, S = r.shadowMap.autoUpdate, e = c.projectionMatrix.elements, F = this.mFine.uniforms
    this.misura(alta, dove && this.D.set(dove.width, dove.height)); const lucidi = Q.specchi && aperto ? Q.specchi : 0; LUCE.uLineare.value = alta ? 1 : 0; LUCE.uSpecchia.value = lucidi ? 1 : 0; r.setRenderTarget(this.foto); spegniSopra(); SOPRA.chi = SOPRA.permesso; r.render(scena, c); SOPRA.chi = false; LUCE.uLineare.value = LUCE.uSpecchia.value = 0
    r.info.autoReset = r.shadowMap.autoUpdate = false; this.lente.value.set(c.near, c.far, 1 / e[0], 1 / e[5]); this.fondo.value = this.foto.depthTexture
    const a = this.angoli[0]; F.tFoto.value = this.foto.texture; F.uPunto.value.set(1 / a.width, 1 / a.height); F.uQuanto.value.set(0, 0, 0, alta ? 1 : 0); F.uRimbalza.value.set(0, 0, 0, 0)
    F.uSpecchi.value = 0; if (lucidi) {
      const S = this.mSpecchi.uniforms, [x, y] = this.specchi; S.tFoto.value = this.foto.texture; S.uPunto.value.set(1 / x.width, 1 / x.height); S.uGiri.value = lucidi; S.uSu.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse); this.fai(this.mSpecchi, x)
      this.da.value = x.texture; this.mVelo.uniforms.tFoto.value = this.foto.texture; this.mVelo.uniforms.uVerso.value.set(1 / x.width, 1 / x.height); this.fai(this.mVelo, y); F.tSpecchi.value = y.texture; F.uSpecchi.value = 1
    }
    if (Q.ao) {
      const A = this.mAngoli.uniforms, L = this.mLiscia.uniforms; A.uPunto.value.copy(F.uPunto.value); A.uGiri.value = Q.ao > 1 ? 14 : 8
      const S = this.A.copy(LUCE.uSoleV.value).transformDirection(c.matrixWorldInverse), giorno = aperto && Q.contatto ? LISCIO(LUCE.uSoleV.value.y, 0.02, 0.10) * (1 - LUCE.uGiorno.value.w) * (1 - LISCIO(LUCE.uGrigio.value, 0.2, 0.8)) : 0; A.uVersoSole.value.set(S.x, S.y, S.z, giorno > 0 ? Q.contatto : 0); this.fai(this.mAngoli, a)
      this.da.value = a.texture; L.uVerso.value.set(1 / a.width, 0); this.fai(this.mLiscia, this.angoli[1]); this.da.value = this.angoli[1].texture; L.uVerso.value.set(0, 1 / a.height); this.fai(this.mLiscia, a)
      F.tAngoli.value = a.texture; F.uQuanto.value.x = 1; F.uRimbalza.value.w = giorno
      if (Q.rimbalzo && aperto) {
        const [x, y, z] = this.rimbalzi, B = this.mRimbalzo.uniforms, p = this.piccola && z ? 1 : 0; if (p) { const q = this.mPiccola.uniforms; q.tFoto.value = this.foto.texture; q.uPasso.value.set(1 / this.foto.width, 1 / this.foto.height); this.fai(this.mPiccola, z); B.tPiccola.value = z.texture } B.uPiccola.value = p; const Z = this.mStendi.uniforms.uVerso.value; B.tFoto.value = this.foto.texture; B.uPunto.value.set(1 / x.width, 1 / x.height); B.uGiri.value = Q.rimbalzo; B.uAlta.value = alta ? 1 : 0; this.fai(this.mRimbalzo, x)
        this.da.value = x.texture; Z.set(1 / x.width, 0); this.fai(this.mStendi, y); this.da.value = y.texture; Z.set(0, 1 / x.height); this.fai(this.mStendi, x); F.tRimbalzo.value = x.texture; F.uRimbalza.value.set(1 / x.width, 1 / x.height, 3.6, giorno)
      }
    }
    if (Q.bagliore || Q.raggi) {
      const g = this.mGiu.uniforms, s = this.mSu.uniforms; let da = this.foto
      for (const t of this.giu) { this.da.value = da.texture; g.uPasso.value.set(1 / da.width, 1 / da.height); g.uSoglia.value = da !== this.foto ? 0 : alta ? 1.05 / r.toneMappingExposure : -1; this.fai(this.mGiu, t); da = t }
      for (let k = 3; k >= 0; k--) { this.da.value = da.texture; s.tFine.value = this.giu[k].texture; s.uPasso.value.set(1 / da.width, 1 / da.height); this.fai(this.mSu, this.su[k]); da = this.su[k] }
      F.tBagliore.value = this.su[0].texture; F.uQuanto.value.y = Q.bagliore * 0.10
    }
    if (Q.raggi && aperto) { // il sole è nel quadro, o quasi?
      const A = this.A.copy(LUCE.uSoleV.value).transformDirection(c.matrixWorldInverse), z = -A.z, x = A.x / Math.max(z, 1e-3) * e[0], y = A.y / Math.max(z, 1e-3) * e[5], q = this.mRaggi.uniforms
      q.uGiri.value = Q.raggi < 1 ? 14 : 28; const forza = z > 0.1 ? 0.05 * Q.raggi * (1 - LISCIO(Math.max(Math.abs(x), Math.abs(y)), 0.9, 1.7)) : 0
      if (forza > 0) { q.uSoleQui.value.set(x * 0.5 + 0.5, y * 0.5 + 0.5, forza); this.da.value = this.giu[0].texture; this.fai(this.mRaggi, this.raggi); F.tRaggi.value = this.raggi.texture; F.uQuanto.value.z = 1 }
    }
    F.uTratto.value = this.prima62 ? 0 : 1
    F.uIncidi.value = dove || fuoco || !aperto ? 0 : (this.incidi ?? 0)
    F.uFuoco.value.set(Q.sfocato ? fuoco : 0, 0.9 * Q.sfocato); F.uPasso.value.set(this.h / this.w / 1000, 1 / 1000)
    this.fai(this.mFine, dove); disegnaDopo(r, scena, c, this.foto, dove, alta); r.shadowMap.autoUpdate = S; r.info.autoReset = info
  }
}
