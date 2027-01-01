// La stanza del negozio di sci: la costruisce e la illumina strumenti/negozio.py, qui si monta dietro ai vetri veri e si cammina dentro.
// La luce è già nei punti (Cycles); i riflessi di pavimento, metalli e specchi vengono da una foto della stanza stessa, fatta una volta dal suo centro e
// raddrizzata sulle pareti. Di giorno e di notte segue la luce del gioco, come le lampade di lumi.js. Muri e mobili fermano chi cammina: scatole semplici.
import * as THREE from 'three'
import { FRAMMENTO, STUBN, VERTICE, leggi, montaStanza } from './stubn-viva.js'
import { LUCE } from './luce.js'
import { smaltita } from './scheda-libera.js'
import { DENTRO } from './lumi.js'
import { POSTO, STANZA, DENTRO_NEGOZIO } from './negozio-misure.js'
import { urtoNegozio } from './negozio-urti.js'
import { TELEFONO } from './edifici-livelli.js'

const GENTE = 30, [CARICA, SPARISCE, LONTANO] = TELEFONO ? [40, 48, 75] : [85, 100, 150] /* sul telefono da lontano basta la scatola di negozio-casa.js: la stanza pesa 27 MB sulla scheda */, CENTRO = [0, 1.55, -1.95]
/** Quanto è chiara la stanza rispetto alla luce del cielo: da fuori un po' meno, che è giorno. */
export const NEGOZIO_LUCE = { fuori: 0.52, dentro: 0.7 }

const V = new THREE.Vector3(), cambia = (s, a, b) => { if (!s.includes(a)) throw new Error('negozio: manca nello shader ' + a.slice(0, 40)); return s.replace(a, () => b) }
function materiali({ materie, lampade, cubo }, comuni) {
  const N = materie.length, L = Math.max(1, lampade.length), v4 = (f) => ({ value: materie.map((m) => new THREE.Vector4(...f(m))) }), { W, D, H, piano } = STANZA
  const u = { matA: v4((m) => [...m.col, m.cl]), matB: v4((m) => [...m.col2, m.ru]), matC: v4((m) => [m.em, m.me, 0.035, 0]), lampade: { value: Array.from({ length: L }, (_, i) => new THREE.Vector4(...(lampade[i] ?? [0, 0, 0, 0]))) }, cubo: { value: cubo.map((c) => new THREE.Vector3(...c)) }, occhio: { value: new THREE.Vector3() }, tempo: { value: 0 }, notte: { value: 0 }, ...comuni }
  const vertice = VERTICE(N).split('\n').filter((r) => !r.includes('p.x-=sign')).join('\n').replace('vP=p;', 'vP=position*8.;').replace('vec4(p,1.)', 'vec4(position*8.,1.)')
  let f = cambia(FRAMMENTO(L), 'void main(){', `uniform samplerCube foto; uniform float fotoSi, forza; uniform vec4 piedi[3]; // chi sta in piedi: x, z, giro, quanto si vede
  // dove guarda il riflesso: si cerca la parete che incontra e la si legge nella foto fatta dal centro
  vec3 stanzaIn(vec3 p, vec3 r, float ruvido){ vec3 a=vec3(${(-W).toFixed(2)},${piano.toFixed(2)},${(-D).toFixed(2)}), b=vec3(${W.toFixed(2)},${H.toFixed(2)},0.), t=max((a-p)/(r+1e-5),(b-p)/(r+1e-5)); float k=max(min(min(t.x,t.y),t.z),0.); return textureLod(foto,p+r*k-vec3(${CENTRO.map((v) => v.toFixed(2)).join(',')}),ruvido*7.).rgb; }
  // la grana si vede da come piega il riflesso: h è l'altezza della superficie, in metri
  vec3 urta(vec3 N, float h, float k){ vec3 X=dFdx(vP), Y=dFdy(vP), a=cross(Y,N), b=cross(N,X); float t=dot(X,a); vec3 g=sign(t)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(t)*N-k*g); }
  void stanza(){`)
  f = cambia(f, 'riflesso=attorno(normalize(mix(R,N,liscio*liscio)));', 'riflesso=attorno(normalize(mix(R,N,liscio*liscio))); if(fotoSi>.5) riflesso=mix(stanzaIn(vP,R,sqrt(clamp(liscio-.02,0.,1.))),riflesso,smoothstep(.55,.9,liscio));')
  f = cambia(f, 'else if(cl==3.){', `else if(cl>=15.&&cl<20.){ // le cose fatte dall'uomo, viste da vicino: vernice a polvere, acciaio spazzolato, tessuto tecnico, gomma e cuoio, pietra e cartone
      vec3 N0=N; float px=length(fwidth(vP)), f1=1.-smoothstep(.0003,.0013,px), f2=1.-smoothstep(.0012,.005,px), m=ru(vQ*6.+vCaso*19.)*.6+ru(vQ*27.+vCaso*7.)*.4, curva=length(fwidth(vN))/max(px,1e-5);
      if(cl==15.){ float g=ru(vQ*1150.)*.6+ru(vQ*560.)*.4, riga=smoothstep(.80,.93,ru(vec3(vQ.x*23.,vQ.y*640.,vQ.z*23.)+vCaso*31.))*smoothstep(.45,.7,m), u=smoothstep(90.,240.,curva)*smoothstep(.50,.66,ru(vQ*70.+vCaso*5.)*.6+ru(vQ*230.)*.4)*f2;
        N=urta(N,g*.00009*f1-riga*.00004*f1,1.); liscio=clamp(liscio+.24*(m-.5)+.10*(g-.5)*f1+.12*riga*f2,.14,1.); col*=mix(.88,1.06,m)*(1.+.10*riga*f2); col=mix(col,vec3(.36,.35,.33),u*.75); metallo=mix(metallo,.65,u*.8);
        col=mix(col,vec3(.42,.40,.37),.09*smoothstep(.55,1.,vN.y)*m); }
      else if(cl==16.){ float s=ru(vec3(vQ.x*9.,vQ.yz*1700.)+vCaso*13.), s2=ru(vec3(vQ.x*4.,vQ.yz*330.)+vCaso*17.), dita=smoothstep(.55,.8,ru(vQ*13.+vCaso*3.));
        N=urta(N,(s*.00003+s2*.00004)*f1,1.); liscio=clamp(liscio+.22*(s2-.5)*f2+.16*(m-.5)+.10*dita,.10,1.); col*=mix(1.,.80+.34*s2,f2)*mix(.90,1.04,m); }
      else if(cl==17.){ vec2 w=vec2(vQ.x+vQ.y*.0,vQ.z+vQ.y); float trama=sin(w.x*5200.)*sin((vQ.y-vQ.z*.3)*5200.), rete=max(smoothstep(.90,1.,abs(cos(w.x*560.))),smoothstep(.90,1.,abs(cos((vQ.y-vQ.z*.3)*560.)))), piega=ru(vQ*vec3(46.,30.,46.))*.6+ru(vQ*vec3(120.,80.,120.))*.4;
        N=urta(N,piega*.0016*f2+trama*.00002*f1+rete*.00006*f1,1.); col*=mix(1.,.80+.40*piega,.7)*(1.+.10*trama*f1)*(1.-.10*rete*f1); liscio=clamp(liscio+.16*(piega-.5),.35,1.); float b=1.-max(dot(N,E),0.); piu=mix(col,vec3(.55),.30)*luceQui*b*b*b*.45; }
      else if(cl==18.){ float g=abs(ru(vQ*640.+vCaso*9.)-.5)*2., h=ru(vQ*210.); N=urta(N,(g*.00016+h*.00022)*f1,1.); liscio=clamp(liscio+.20*(m-.5)+.14*(.5-g)*f1,.25,1.); col*=mix(.82,1.12,m)*mix(1.,.86+.24*g,f1); col=mix(col,vec3(.30,.28,.26),.10*smoothstep(.6,.85,m)); }
      else { float g=ru(vQ*820.+vCaso*9.), h=ru(vQ*240.); N=urta(N,(g*.00022+h*.0003)*f1,1.); col=mix(vA.rgb,vB.rgb,h*.6+m*.4)*mix(1.,.80+.40*g,f1); }
      luceQui*=max(.25,1.+1.5*dot(N-N0,normalize(vec3(0.,.8,0.)+E*.45))); } // la luce è cotta nei punti: i rilievi la girano verso le lampade
    else if(cl==20.){ // rovere vero: un tronco per ogni asse, tagliato dov'è; gli anelli aprono le fiamme da soli. Poi i pori e il filo
      vec3 q=vQ; vec2 k=floor(q.yz/.185+.5), z=q.yz-k*.185; float h1=ca(vec3(k*7.3+3.,vCaso*91.)), h2=ca(vec3(k*3.1+11.,vCaso*57.)), h3=ca(vec3(k*5.7+29.,vCaso*23.)), px=length(fwidth(q));
      vec2 c=vec2((h1-.5)*.16,(.035+.13*h2)*(h3>.5?1.:-1.))+q.x*vec2(.03,.05)*(h3-.5)+(vec2(ru(vec3(q.x*1.7+h1*40.,h2*9.,1.)),ru(vec3(q.x*1.3+h2*40.,h1*9.,5.)))-.5)*.045, w=z-c;
      float d0=length(w)+.0060*ru(vec3(q.x*4.+h1*30.,z*38.)), r=d0*150.+2.6*ru(vec3(d0*31.+h1*20.,h2*8.,2.))+1.1*ru(vec3(d0*97.,h1*9.,q.x*.6)), s=fract(r), n0=floor(r), largo=fwidth(length(w))*235., forte=mix(ca(vec3(n0,h1*50.,4.)),ca(vec3(n0+1.,h1*50.,4.)),smoothstep(.55,1.,s)); // annate larghe e strette, segnate e pallide
      float tardi=mix(smoothstep(.10,.88,s)*(1.-smoothstep(.88,1.,s))*(.25+.75*forte),.30,smoothstep(.22,.75,largo));
      float f1=1.-smoothstep(.0004,.0018,px), f2=1.-smoothstep(.0015,.007,px), poro=smoothstep(.60,.80,ru(vec3(q.x*30.+h2*50.,z*760.)))*(1.-.65*tardi), filo=ru(vec3(q.x*9.+h1*50.,z*210.)), macchia=ru(vec3(q.x*1.6,z*9.)+h1*60.);
      col=mix(vA.rgb,vB.rgb,.50*tardi*(.45+.9*macchia)+.26*(macchia-.35))*mix(.80,1.13,h2)*mix(vec3(1.),vec3(1.04,.99,.93),h3); col*=1.+(filo-.5)*.20*f2; col*=mix(.93,1.-.42*poro,f1);
      vec2 b=(.0925-abs(z))/max(fwidth(q.yz),vec2(1e-5)); float fuga=1.-clamp(min(b.x,b.y)-.4,0.,1.); col*=1.-.55*fuga*f2;
      N=urta(N,((1.-poro)*.00010+filo*.00003)*f1,1.); liscio=clamp(liscio+.16*poro*f1+.12*(macchia-.5)-.07*tardi,.2,1.); }
    else if(cl==21.){ // il muro dato a rullo: buccia fine, velature larghe, in basso i segni delle scarpe
      float px=length(fwidth(vP)), f1=1.-smoothstep(.0006,.0025,px), g=ru(vP*330.)*.6+ru(vP*150.)*.4, l=ru(vP*vec3(1.1,1.7,1.1))*.6+ru(vP*vec3(4.3,3.1,4.3))*.4, basso=1.-smoothstep(.10,.62,vP.y-${piano.toFixed(2)});
      N=urta(N,g*.00030*f1,1.); col=mix(vA.rgb,vB.rgb,l)*(.965+.07*l); col*=1.-basso*(.05+.16*smoothstep(.62,.80,ru(vP*vec3(9.,46.,9.)))); }
    else if(cl==22.){ // il tappeto: ciuffi, pelo pettinato dai passi, il mezzo più consumato
      float px=length(fwidth(vP)), f1=1.-smoothstep(.0006,.0026,px), f2=1.-smoothstep(.003,.012,px); vec2 t=vP.xz*330.; float ciuffo=abs(sin(t.x+sin(t.y*.5)*.4)*sin(t.y)), pelo=ru(vP*760.), passo=ru(vec3(vP.x*4.5,1.,vP.z*3.1))*.6+ru(vec3(vP.x*13.,2.,vP.z*11.))*.4;
      col=mix(vA.rgb,vB.rgb,ru(vP*180.)*.5+passo*.5)*mix(.86,1.16,passo)*mix(1.,.58+.62*ciuffo,f1)*mix(1.,.86+.28*pelo,f2); N=urta(N,(ciuffo*.0011+pelo*.0005)*f1,1.); float b=1.-max(dot(N,E),0.); piu=col*luceQui*b*b*.35; }
    else if(cl==24.){ // feltro di lana pressato: fibre corte in ogni verso, qualche pelo più chiaro, il bordo che sfuma
      float px=length(fwidth(vP)), f1=1.-smoothstep(.0004,.0018,px), a=ru(vP*vec3(1900.,420.,1300.)), b2=ru(vP*vec3(420.,1700.,900.)+5.), m=ru(vP*31.)*.6+ru(vP*83.)*.4; col=mix(vA.rgb,vB.rgb,m)*(1.+f1*(.34*(a*.5+b2*.5)-.17))+f1*.05*smoothstep(.80,.92,max(a,b2)); N=urta(N,(a+b2)*.00010*f1+m*.0005,1.); float b=1.-max(dot(N,E),0.); piu=mix(col,vec3(.4),.2)*luceQui*b*b*b*.40; }
    else if(cl==23.){ // il piano di quarzo: grani di tre misure sotto una faccia liscia
      float px=length(fwidth(vP)), f1=1.-smoothstep(.0006,.003,px), a=ru(vP*690.), b=ru(vP*310.+7.), c=ru(vP*3.)*.6+ru(vP*11.)*.4; col=mix(vA.rgb,vB.rgb,c); col*=1.+f1*(.10*smoothstep(.70,.85,a)-.26*smoothstep(.74,.88,b)); liscio=clamp(liscio+.10*(c-.5)+.05*(a-.5)*f1,.1,1.); }
    else if(cl==12.){ float n=`+'ru(vP*vec3(2.3,1.,2.3)+vCaso*9.)*.6+ru(vP*vec3(9.,1.,9.))*.4, g=ru(vP*vec3(230.,1.,230.)); col=mix(vA.rgb,vB.rgb,n)*mix(.93,1.06,vCaso)*mix(1.,.86+.28*g,vicino); liscio=clamp(liscio+.16*(n-.5)+.08*(g-.5)*vicino,.12,1.); }\n    else if(cl==3.){')
  // la parete dei guanti dà le spalle ai faretti: due luci in più, solo lì
  // la luce è cotta senza le persone: l'ombra raccolta sotto le scarpe, un piede per parte, e quella larga del corpo
  f += '\n  void main(){ stanza(); if(vP.y<' + (piano + 0.03).toFixed(3) + ') for(int i=0;i<3;i++){ vec4 q=piedi[i]; vec2 d=vP.xz-q.xy; if(q.w>0.&&dot(d,d)<1.2){ float c=cos(q.z), s=sin(q.z); vec2 l=vec2(d.x*c-d.y*s,d.x*s+d.y*c); float a=length(vec2((abs(l.x)-.115)/.075,(l.y-.045)/.165)), b=length(l/vec2(.46,.40)); gl_FragColor.rgb*=1.-q.w*max(.74*(1.-smoothstep(.45,1.45,a)),.40*exp(-b*b*1.6)); } } { vec2 g=(vP.xy-vec2(-2.35,1.40))/vec2(1.25,.95); gl_FragColor.rgb*=1.+1.7*exp(-dot(g,g)*.9)*step(vP.z,-2.562)*smoothstep(-3.02,-2.82,vP.z); } gl_FragColor.rgb*=forza;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  const pieno = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertice, fragmentShader: f, side: THREE.DoubleSide }), vetro = pieno.clone(); vetro.uniforms = u
  Object.assign(vetro, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); return [pieno, vetro]
}

/** Chi c'è nel negozio: chi vende dietro al banco e chi chiede consiglio. Si parlano, coi tempi loro. */
const CHI = [
  { tipo: 'tirolese', seme: 4, camicia: '#2f5f92', energia: 0.5, x: 0.3, y: STANZA.piano, z: -5.02, giro: 0, fa: 'parla', vicino: 1 },
  { tipo: 'montanaro', seme: 23, x: 0.42, y: STANZA.piano, z: -3.62, giro: Math.PI - 0.1, fa: 'parla', vicino: 0 },
]
export class NegozioStanza {
  constructor(casa) {
    this.G = new THREE.Group(); this.G.name = 'Stanza del negozio'; this.G.position.set(POSTO.x, POSTO.y, POSTO.z); this.G.rotation.y = POSTO.giro; this.G.visible = false; casa.add(this.G); this.inv = new THREE.Matrix4(); this.casa = casa; this.G.updateMatrix(); this.posto = this.G.matrix.clone()
    const U = this.urto = new THREE.Mesh(urtoNegozio(), new THREE.MeshBasicMaterial({ visible: false })); U.position.copy(this.G.position); U.rotation.copy(this.G.rotation); U.userData.urto = true; U.userData.tipo = 'pietra'; U.visible = false; casa.add(U)
    this.comuni = { foto: { value: null }, fotoSi: { value: 0 }, forza: { value: 1 }, piedi: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uLineare: LUCE.uLineare, uPresa: LUCE.uPresa, uSchermo: LUCE.uSchermo, uScarto: LUCE.uScarto ?? { value: 0 } }
  }
  /** (x, z): chi guarda, nel mondo. Da dietro la casa le vetrine non si vedono: la stanza non si disegna. */
  distanza(d, x, z) {
    if (d < CARICA && !this.lavoro && !this.o && !this.rotta) this.lavoro = this.prepara().catch((e) => { console.warn('[negozio]', e); this.rotta = true }).finally(() => { this.lavoro = null })
    let dietro = false; if (x !== undefined) { this.casa.updateWorldMatrix(true, false); const v = V.set(x, 0, z); v.applyMatrix4(this.inv.copy(this.casa.matrixWorld).multiply(this.posto).invert()); dietro = v.z < -STANZA.D - 6 } this.dietro = dietro
    this.G.visible = !!this.o && d < SPARISCE && !dietro; if (d < GENTE) this.popola(); else if (d > GENTE * 2) this.vuota(); if (d > LONTANO && this.o) this.via()
  }
  async prepara() {
    const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}interni/negozio.bin`); if (!r.ok) throw new Error('manca la stanza del negozio'); let b = await r.arrayBuffer(); const t = new Uint8Array(b, 0, 2)
    if (t[0] === 0x1f && t[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() // chi serve i file a volte li apre da solo
    const q = await leggi(b), m = this.m = materiali(q.testa, this.comuni)
    const o = this.o = montaStanza(q, m, (R, c, occhio) => {
      const U = m[0].uniforms; if (!this.comuni.fotoSi.value && !this.scatta && !this.aspetta) this.fotografa(R); U.occhio.value.copy(occhio)
      const Q = this.comuni.piedi.value, io = DENTRO_NEGOZIO.io; Q.forEach((v, i) => { const c = !this.scatta && this.gruppo?.pronto && this.gruppo.gente[i]?.corpo; if (c) v.set(c.x, c.z, c.giro ?? 0, 1); else v.set(0, 0, 0, 0) }); if (io && !this.scatta) Q[2].set(io.x, io.z, io.giro, 1)
      const su = LUCE.uCubo.value[2], k = NEGOZIO_LUCE.fuori + (NEGOZIO_LUCE.dentro - NEGOZIO_LUCE.fuori) * DENTRO.k; this.comuni.forza.value = this.scatta ? 1 : Math.max(LUCE.uGiorno.value.w, (su.x + su.y + su.z) / 3 * k); m[0].uniformsNeedUpdate = m[1].uniformsNeedUpdate = true
    }); this.q = q; for (const p of o.children) p.userData.senzaUrto = p.userData.fatto = true
    this.G.add(o)
  }
  /** La foto della stanza vuota, dal centro, per i riflessi. Una volta sola, fuori dal disegno in corso, e solo coi programmi già pronti: sono piccoli, ma in fila dietro a quelli lunghi della terrazza fermavano il gioco undici secondi. */
  fotografa(R) {
    this.aspetta = true; queueMicrotask(() => {
      if (!this.o) { this.aspetta = false; return }
      const T = this.foto = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), K = new THREE.CubeCamera(0.05, 20, T), S = new THREE.Scene(), [a, b] = this.m, o = montaStanza(this.q, this.m, (r, c, occhio) => { a.uniforms.occhio.value.copy(occhio); this.comuni.forza.value = 1; a.uniformsNeedUpdate = b.uniformsNeedUpdate = true })
      S.add(o); K.position.set(...CENTRO); const mia = this.o, materie = this.m, dove = R.getRenderTarget(); R.setRenderTarget(T); R.compile(S, K.children[0]); R.setRenderTarget(dove)
      const via = () => this.o !== mia && (T.dispose(), true), scatta = (k) => { // una faccia per volta, e la prossima solo quando la scheda ha finito: tutte insieme, dietro alla coda della terrazza, fermavano il gioco otto secondi
        const ombre = R.shadowMap.autoUpdate, lin = LUCE.uLineare?.value, era = this.comuni.foto.value, dove = R.getRenderTarget(), mip = T.texture.generateMipmaps; this.scatta = true; R.shadowMap.autoUpdate = false; if (lin !== undefined) LUCE.uLineare.value = 1; this.comuni.foto.value = null
        T.texture.generateMipmaps = k === 5 && mip; R.setRenderTarget(T, k); R.render(S, K.children[k]); R.setRenderTarget(dove); T.texture.generateMipmaps = mip; this.comuni.foto.value = era; R.shadowMap.autoUpdate = ombre; if (lin !== undefined) LUCE.uLineare.value = lin; this.scatta = false
      }
      const prova = async () => {
        const L = () => materie.flatMap((m) => [...R.properties.get(m).programs?.values() ?? []])
        while (!L().every((w) => w.isReady())) { await new Promise((f) => setTimeout(f, 60)); if (via()) return } // nel frattempo si è andati via
        await smaltita(R); if (via()) return; for (const w of L()) { w.getUniforms(); w.getAttributes() }
        if (K.coordinateSystem !== R.coordinateSystem) { K.coordinateSystem = R.coordinateSystem; K.updateCoordinateSystem() } K.updateMatrixWorld()
        for (let k = 0; k < 6; k++) { await smaltita(R); if (via()) return; scatta(k) }
        this.aspetta = false; this.comuni.foto.value = T.texture; this.comuni.fotoSi.value = 1
      }
      prova()
    })
  }
  popola() { const P = STUBN.mondo?.persone; if (this.gruppo || !P || !this.o) return; this.capo = P; this.gruppo = P.gruppo({ G: this.G, nome: 'negozio', suolo: () => STANZA.piano, seme: 57, gente: CHI.map((q) => ({ ...q })) }); this.gruppo.ormaNelMondo = (o) => { o.x = 1e6 } } // sul gres non restano orme di neve: per chi le disegna stanno fuori portata
  vuota() { const g = this.gruppo, P = this.capo; if (!g) return; const i = P.gruppi.indexOf(g); if (i >= 0) P.gruppi.splice(i, 1); g.via = true; if (g.pronto) g.spegni(); this.gruppo = null }
  via() { this.vuota(); this.aspetta = false; for (const p of this.o.children) p.geometry.dispose(); this.q = null; for (const m of this.m) m.dispose(); this.o.removeFromParent(); this.o = null; this.foto?.dispose(); this.foto = null; this.comuni.foto.value = null; this.comuni.fotoSi.value = 0; this.G.visible = false }
}
