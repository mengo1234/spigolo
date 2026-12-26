// Le Folate: pedane di vento caldo posate sulla pista. Ci passi sopra e il föhn ti spinge per un paio di secondi.
// Un tappeto di gomma consumata con quattro frecce di LED fluorescenti, dal verde acqua al viola, che si accendono una dopo l'altra sotto
// una crosta di ghiaccio crepato;
// due turbine di lamiera che soffiano a valle la neve della pedana. Quando sei spinto (o vai forte) la neve portata dal vento ti corre
// attorno in strisce sottili, alla partenza se ne alza uno sbuffo, e i bordi dello schermo corrono.
import * as THREE from 'three'
import { VENTO } from './oggetti.js'
import { formaManica, formaPale, formaTelaio, TURBINE } from './premi.js'
import { sostanza } from './sostanze.js'
import { frenando } from './frenata.js'
import { LUCE } from './luce.js'

export const LARGA = 3.6, LUNGA = 5.6
const caso = (a) => { const v = Math.sin(a * 91.7) * 43758.5; return v - Math.floor(v) }

/** Sceglie i posti: tratti larghi, in discesa ma non ripidi, lontani da partenze, trampolini e porte segrete. */
export function posti({ percorsi, pendenza, buono, quanti, ogni, primo, scarto = 0.3, lontane = 0, seme = 1, pendii = [0.07, 0.3] }) {
  const out = []
  percorsi.forEach((P, k) => {
    for (let s = primo + 60 * caso(k + seme), n = 0; s < P.lunga - 60 && out.length < quanti; s += ogni * (0.8 + 0.5 * caso(k * 7 + n + seme)), n++) for (const d of [0, 14, -14, 28, -28, 42]) {
      const [ax, az] = P.p(s + d - 2), [bx, bz] = P.p(s + d + 2), L = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / L, tz = (bz - az) / L, l = (caso(k * 3 + n * 5 + seme) - 0.5) * 2 * scarto * P.w * 0.5
      const x = (ax + bx) / 2 + tz * l, z = (az + bz) / 2 - tx * l, g = pendenza(x, z, tx, tz)
      if (g < pendii[0] || g > pendii[1] || !buono(x, z, tx, tz) || out.some((o) => Math.hypot(o.x - x, o.z - z) < lontane)) continue
      out.push({ x, z, tx, tz, w: P.w }); break
    }
  })
  return out
}
/** L'assetto di una cosa posata sulla neve, rivolta verso (tx, tz). */
export function posata(o, altezza, su = 0) {
  const e = 1.8, { x, z, tx, tz } = o, avanti = new THREE.Vector3(tx, (altezza(x + tx * e, z + tz * e) - altezza(x - tx * e, z - tz * e)) / (2 * e), tz).normalize()
  const lato = new THREE.Vector3(tz, (altezza(x + tz * e, z - tx * e) - altezza(x - tz * e, z + tx * e)) / (2 * e), -tx).normalize(), alto = new THREE.Vector3().crossVectors(avanti, lato).normalize(); lato.crossVectors(alto, avanti)
  return new THREE.Matrix4().makeBasis(lato, alto, avanti).setPosition(x, altezza(x, z) + su, z)
}

// ───────── Le luci: il vetro, le due strisce sui longheroni, l'anello delle turbine. `parte`: 0 vetro, 1 striscia, 2 anello
function formaLuci(turbine) {
  const P = [], N = [], I = [], quad = (n, m, f, parte) => { const b = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { P.push(...f(i / n, j / m)); N.push(parte, i / n) } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) } }, w = LARGA / 2, l = LUNGA / 2
  quad(1, 1, (u, v) => [(u - 0.5) * LARGA, 0.075, (v - 0.5) * LUNGA], 0)
  for (const q of [-1, 1]) quad(1, 1, (u, v) => [q * (w + 0.12) + (u - 0.5) * 0.094, 0.132, (v - 0.5) * (LUNGA + 0.1)], 1)
  for (const t of turbine) quad(40, 1, (u, v) => { const a = u * 6.28318, r = 0.331 + 0.009 * v, z = 0.247, x = Math.cos(a) * r; return [t.x + x * Math.cos(t.giro) + z * Math.sin(t.giro), t.y + Math.sin(a) * r, t.z - x * Math.sin(t.giro) + z * Math.cos(t.giro)] }, 2)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('parte', new THREE.Float32BufferAttribute(N, 2)); g.setIndex(I); return g
}
const VERT_LUCI = /* glsl */`attribute float calda; attribute vec2 parte; varying vec2 vP,vQ; varying float vC; varying vec3 vV;
  void main(){ vP=position.xz; vQ=parte; vC=calda; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vV=(cameraPosition-w.xyz)*mat3(instanceMatrix); gl_Position=projectionMatrix*viewMatrix*w; }`
const FRAG_LUCI = /* glsl */`varying vec2 vP,vQ; varying float vC; varying vec3 vV; uniform float uT; uniform vec4 uGiorno; uniform vec3 uCielo;
  float casoP(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float rumore(vec2 p){ p+=40.; vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(casoP(i),casoP(i+vec2(1,0)),f.x),mix(casoP(i+vec2(0,1)),casoP(i+vec2(1,1)),f.x),f.y); }
  vec3 fluo(float y){ return mix(vec3(.0,.95,.80),vec3(.46,.10,1.),smoothstep(-2.3,2.3,y)); }
  // le crepe del ghiaccio: quanto si è vicini al confine fra una lastra e l'altra, e il numero della lastra
  vec2 crepe(vec2 p){ vec2 i=floor(p),f=fract(p); float d1=9.,d2=9.,id=0.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(float(x),float(y)), o=vec2(casoP(i+g+51.),casoP(i+g+87.)), q=g+o-f; float d=dot(q,q); if(d<d1){ d2=d1; d1=d; id=casoP(i+g+13.); } else if(d<d2) d2=d; } return vec2(sqrt(d2)-sqrt(d1),id); }
  // quattro frecce che puntano a valle: x quanto si è dentro, y quanto è accesa adesso
  vec2 frecce(vec2 p){ float y=p.y+.62*abs(p.x)+2.35, n=floor(y/1.32), f=fract(y/1.32); if(n<0.||n>3.) return vec2(-1.,0.); float k=fract(uT*.95-n*.21); return vec2(min(min(f-.12,.56-f)*1.12,1.48-abs(p.x)),.34+.80*smoothstep(0.,.06,k)*(1.-smoothstep(.30,.62,k))); }
  void main(){
    if(vQ.x>.5){ float g=vQ.x>1.5?fract(vQ.y*2.-uT*.6):fract(vP.y*.45-uT*1.5), o=smoothstep(0.,.08,g)*pow(1.-g,2.), x=vQ.x>1.5?vQ.y*96.:vP.y/.028, d=mix(1.,.35+1.1*smoothstep(.48,.12,abs(fract(x)-.5)),1.-smoothstep(.3,.9,fwidth(x))); vec3 F=fluo(vQ.x>1.5?0.:vP.y); float br=smoothstep(.56,.74,rumore(vP*vec2(9.,5.))); vec3 l=mix(F,vec3(1.),o*.45)*(.40+1.4*o)*d+vC*F*d; gl_FragColor=vec4(mix(l,l*.55+vec3(.42,.50,.60)*uGiorno.x,br*.7)+vec3(.04,.045,.05)*uGiorno.x,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return; }
    vec2 p=vP; vec3 v=normalize(vV); float fw=max(length(fwidth(p)),.0012), orlo=min(1.8-abs(p.x),2.8-abs(p.y)), vic=1.-smoothstep(.15,.7,fw/.02);
    // tre teli di gomma a bottoni, giuntati con una piattina d'alluminio avvitata
    float uso=rumore(p*vec2(2.6,.9))*.6+rumore(p*vec2(11.,3.))*.4, corsia=exp(-pow((abs(p.x)-.34)/.30,2.)); vec2 g=p/.034; g.x+=.5*mod(floor(g.y),2.); vec2 q=fract(g)-.5; float bott=smoothstep(.36,.26,length(q)), luceB=dot(normalize(vec3(q*2.2*bott,1.)),normalize(vec3(.45,-.5,.75)));
    vec3 c=mix(vec3(.030,.031,.033),vec3(.092,.094,.098),uso*.75+corsia*.30); c*=mix(1.,mix(.60,1.25,bott)*(.45+.8*luceB),vic); c=mix(c,vec3(.17,.17,.175),.45*corsia*smoothstep(.62,.80,rumore(vec2(p.x*70.,p.y*1.6)))*(1.-smoothstep(.008,.05,fw))); // lucidata e graffiata dove passano gli sci
    float gi=min(abs(p.y-.93),abs(p.y+.93)), pia=smoothstep(.026+fw,.026-fw,gi); vec2 vi=vec2(mod(p.x+.15,.30)-.15,gi); c=mix(c,vec3(.36,.38,.40)*(.7+.5*rumore(vec2(p.x*8.,p.y*220.)))*(1.-.75*smoothstep(.011,.008,length(vi))*smoothstep(.004,.006,length(vi))*vic),pia);
    // le frecce: binari neri con dentro le file di LED, ognuno con la sua lente; qualcuno è fulminato
    // la crosta di ghiaccio: a chiazze, più spessa ai lati; sposta e sfuma quello che c'è sotto
    float nG=rumore(p*vec2(1.5,.8)+20.)*.6+rumore(p*vec2(5.,3.)+3.)*.4, ghiaccio=smoothstep(.40,.56,nG+.10*smoothstep(1.2,.2,orlo)-.08*corsia); vec2 cr=crepe(p*vec2(2.3,1.7)+.35*vec2(rumore(p*4.),rumore(p*4.+9.))), piano=(vec2(rumore(p*7.),rumore(p*7.+31.))-.5)*1.1+(cr.y-.5)*.35;
    vec3 F=fluo(p.y); vec2 pG=p-(v.xz/max(.3,v.y)*.035+piano*.045)*ghiaccio; vec2 a=frecce(pG); float dentro=smoothstep(-fw,fw,a.x); vec2 L=vec2(pG.x,pG.y+.62*abs(pG.x))/vec2(.052,.0484); vec2 ci=floor(L), l=fract(L)-.5; float fwL=length(fwidth(L)), vivo=step(.035,casoP(ci+7.))*(.80+.20*casoP(ci)), r=length(l), diodo=smoothstep(.20,.10,r), lente=smoothstep(.40,.33,r), luce=a.y+vC*vC*1.3, vL=1.-smoothstep(.30,1.1,fwL);
    vec3 spento=mix(vec3(.018),mix(vec3(.10),F,.35)*.16*(.7+.9*smoothstep(.1,.0,length(l+vec2(.13,-.13)))),lente)*max(.12,uGiorno.x), acceso=F*(lente*1.05+diodo*1.8)+mix(F,vec3(1.),.65)*diodo*1.7+F*.42;
    vec3 pann=mix(mix(spento,acceso,clamp(luce,0.,1.3)*vivo),mix(vec3(.030)+F*.022,F*1.55+vec3(.16),clamp(luce,0.,1.25)),1.-vL);
    c*=max(.10,uGiorno.x); c=mix(c,pann,dentro); c+=F*luce*(.20+.30*ghiaccio)*exp(-max(0.,-a.x)*mix(13.,6.,ghiaccio))*(1.-dentro)*step(-.9,a.x);
    { float G=max(.10,uGiorno.x), dentroG=smoothstep(.40,.95,nG+.25), filoC=smoothstep(.055+fw*2.,.0,cr.x), bolle=smoothstep(.80,.93,rumore(p*60.))*vic; vec3 lat=vec3(.34,.47,.60)*G;
      c=mix(c,mix(c*vec3(.80,.95,1.02),lat,.05+.13*cr.y*dentroG+.10*bolle),ghiaccio); c+=(vec3(.55,.66,.76)*G*.62+F*luce*.55)*filoC*ghiaccio*(.35+.65*rumore(p*11.)); // latte, bolle, crepe che prendono la luce di sotto
      vec3 nn=normalize(vec3(piano.x*.55,1.,piano.y*.55)), rr=reflect(-v,nn); float fr=.03+.75*pow(1.-clamp(dot(v,nn),0.,1.),4.); c+=mix(vec3(.80,.87,.95),vec3(.20,.36,.70),smoothstep(.05,.8,rr.y))*G*fr*ghiaccio+vec3(.55,.62,.72)*G*(.012+.14*pow(1.-clamp(v.y,0.,1.),4.))*(1.-ghiaccio);
      float ago=abs(rumore(p*vec2(38.,60.)+rumore(p*9.)*7.)-.5)*2., brina=smoothstep(.55,.05,orlo+.35*(rumore(p*5.)-.4)); c=mix(c,vec3(.72,.80,.90)*uCielo,brina*smoothstep(.62,.12,ago)*.75); } // aghi di brina dai bordi verso il centro
    // la neve: pressata fra i bottoni, a mucchi negli angoli e contro i bordi, strisce del vento; dove passano gli sci è pulito
    float n=rumore(p*vec2(3.4,1.3))*.46+rumore(p*vec2(9.,4.))*.28+rumore(p*34.)*.16+rumore(p*110.)*.10*vic+.05, ang=smoothstep(1.7,.2,length(vec2(1.8-abs(p.x),(2.8-abs(p.y))*.7))), neve=n+.45*smoothstep(.20,.0,orlo)+.24*ang-.31-.20*corsia-.10*bott*vic;
    float ne=smoothstep(.40,.50,neve), farina=smoothstep(.10,.44,neve)*(.20+.35*(1.-bott)*vic), orloN=ne*(1.-smoothstep(.50,.64,neve)); vec3 bianca=vec3(.76,.82,.92)*uCielo*(.84+.16*smoothstep(.45,.8,neve))*(1.-.22*orloN); c=mix(c,bianca,max(ne*.98,farina*(1.-dentro*.8))); c+=F*luce*dentro*ne*.16;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
// La neve che le turbine soffiano a valle, rasente al tappeto: due veli bassi che scorrono a filamenti.
function formaSoffio() {
  const P = [], S = [], I = []; for (let k = 0; k < 3; k++) { const b = P.length / 3; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 6; i++) { P.push(i / 3 - 1, 0, j / 10); S.push(k) } for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++) { const a = b + j * 7 + i; I.push(a, a + 7, a + 1, a + 1, a + 7, a + 8) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('seme', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); return g
}
const VERT_SOFFIO = /* glsl */`attribute float calda, seme; varying vec3 vU; varying float vA; uniform float uT;
  void main(){ float x=position.x, v=position.z; vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,.5,0.,1.); vA=(1.+1.6*calda)*smoothstep(1.,3.,-c.z)*smoothstep(110.,60.,-c.z); vU=vec3(x,v,seme);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(x*(2.35-.45*sin(v*3.1)+.7*v),.13+.17*seme+(.30+.10*seme)*v*sin(v*2.6)+.05*sin(v*9.-uT*7.+x*3.+seme*2.),-2.6+v*8.2,1.); }`
const FRAG_SOFFIO = /* glsl */`varying vec3 vU; varying float vA; uniform float uT; uniform vec3 uCielo;
  float casoP(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float rumore(vec2 p){ p=mod(p+256.,512.)+40.; vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(casoP(i),casoP(i+vec2(1,0)),f.x),mix(casoP(i+vec2(0,1)),casoP(i+vec2(1,1)),f.x),f.y); }
  void main(){ float t=uT*(2.6+.5*vU.z), s=vU.z*17., x=vU.x+.10*sin(vU.y*7.-uT*3.+s); float n=rumore(vec2(x*5.+s,vU.y*3.2-t))*.5+rumore(vec2(x*15.+s,vU.y*6.-t*2.1))*.32+rumore(vec2(x*44.,vU.y*15.-t*4.))*.18;
    float a=smoothstep(.47,.80,n)*smoothstep(1.,.55,abs(vU.x))*smoothstep(0.,.10,vU.y)*smoothstep(1.,.45,vU.y); a*=.34*vA; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(.70,.78,.90),vec3(.97,.98,1.),smoothstep(.55,.8,n))*uCielo,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

export class Pedane {
  constructor({ scena, altezza, posti: P }) {
    this.lista = P.map((p) => ({ ...p, calda: 0 })); this.t = 0; this.tempo = 0; this.meta = 0
    const pezzo = (g, n) => { const o = new THREE.InstancedMesh(g, sostanza(), n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.senzaPiede = true; return o }
    this.telai = pezzo(formaTelaio(LARGA, LUNGA), P.length); this.telaiLontani = pezzo(formaTelaio(LARGA, LUNGA, false), P.length); this.maniche = pezzo(formaManica(), P.length * 2) // le maniche a vento stanno dritte anche se la pista pende
    this.turbine = TURBINE(LARGA, LUNGA); this.pale = pezzo(formaPale(), P.length * 2); this.pale.castShadow = false; this.giroPale = 0
    this.onde = new THREE.InstancedMesh(formaLuci(this.turbine), new THREE.ShaderMaterial({ uniforms: { uT: VENTO, uGiorno: LUCE.uGiorno, uCielo: LUCE.uNeveLuce }, vertexShader: VERT_LUCI, fragmentShader: FRAG_LUCI }), P.length); this.onde.frustumCulled = false
    this.onde.geometry.setAttribute('calda', this.calde = new THREE.InstancedBufferAttribute(new Float32Array(P.length), 1))
    const soffio = formaSoffio(); soffio.setAttribute('calda', this.calde); this.aria = new THREE.InstancedMesh(soffio, new THREE.ShaderMaterial({ uniforms: { uT: VENTO, uCielo: LUCE.uNeveLuce }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VERT_SOFFIO, fragmentShader: FRAG_SOFFIO }), P.length); this.aria.frustumCulled = false; this.aria.renderOrder = 4
    this.M = this.lista.map((o) => posata(o, altezza))
    this.V = this.lista.map((o) => [-1, 1].map((q) => { const l = q * (LARGA / 2 + 1.35), a = LUNGA / 2 - 0.4, x = o.x + o.tz * l + o.tx * a, z = o.z - o.tx * l + o.tz * a; return new THREE.Matrix4().makeRotationY(Math.atan2(o.tx, o.tz)).setPosition(x, altezza(x, z), z) }))
    scena.add(this.telai, this.telaiLontani, this.pale, this.onde, this.maniche, this.aria); this.vedi({ x: 1e9, z: 0 })
    this.scie(scena)
  }
  vedi(d) { let k = 0, v = 0, n = 0; this.lista.forEach((o, i) => { o.k = -1; const l = Math.hypot(d.x - o.x, d.z - o.z); if (l > 260) return; if (l < 24) this.telai.setMatrixAt(v++, this.M[i]); else this.telaiLontani.setMatrixAt(n++, this.M[i]); this.onde.setMatrixAt(k, this.M[i]); this.aria.setMatrixAt(k, this.M[i]); this.maniche.setMatrixAt(k * 2, this.V[i][0]); this.maniche.setMatrixAt(k * 2 + 1, this.V[i][1]); this.calde.setX(k, Math.min(1, o.calda)); o.k = k++ }); this.telai.count = v; this.telaiLontani.count = n; this.telaiLontani.instanceMatrix.needsUpdate = true; this.onde.count = this.aria.count = k; this.pale.count = k * 2; this.aria.instanceMatrix.needsUpdate = true; this.gira(d); this.maniche.count = k * 2; this.maniche.instanceMatrix.needsUpdate = true; this.calde.needsUpdate = this.telai.instanceMatrix.needsUpdate = this.onde.instanceMatrix.needsUpdate = true }

  /** Le ventole girano piano, e forte quando ci sei appena passato. */
  gira(d) {
    const A = this.p ??= new THREE.Object3D(), Q = this.q ??= new THREE.Matrix4(); let mosse = false
    this.lista.forEach((o, i) => { if (o.k < 0) return; if (o.girata && Math.hypot(d.x - o.x, d.z - o.z) > 70 && o.girata === o.k + 1) return; o.girata = o.k + 1; mosse = true; this.turbine.forEach((t, j) => { A.position.set(t.x, t.y, t.z); A.rotation.set(0, t.giro, this.giroPale * t.q, 'YXZ'); A.scale.setScalar(1); A.updateMatrix(); this.pale.setMatrixAt(o.k * 2 + j, Q.multiplyMatrices(this.M[i], A.matrix)) }) }); if (mosse) this.pale.instanceMatrix.needsUpdate = true
  }

  /** Il vento attorno a te: nastri d'aria che si avvitano, le onde d'urto, i bordi dello schermo. Tutto mosso dalla scheda grafica. */
  scie(scena) {
    const n = 72, passi = 10, U = this.U = { k: { value: 0 }, t: { value: 0 }, dove: { value: new THREE.Vector3() }, av: { value: new THREE.Vector3(0, 0, -1) }, urto: { value: 9 } }
    const g = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let i = 0; i <= passi; i++) { p.push(-1, 0, i / passi, 1, 0, i / passi); if (i < passi) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.instanceCount = n; g.setAttribute('seme', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => [caso(i), caso(i + 50), caso(i + 99), caso(i + 7)]).flat()), 4))
    const M = (v, f, altro) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: U, vertexShader: v, fragmentShader: f, ...altro }), base = 'vec3 la=normalize(cross(av,vec3(0.,1.,0.))), al=cross(la,av);'
    this.linee = new THREE.Mesh(g, M(`attribute vec4 seme; uniform float k,t; uniform vec3 dove,av; varying vec2 vU; varying float vA; varying vec3 vC;
      void main(){ ${base} float giro=t*(1.05+.7*seme.z)+seme.w, u=fract(giro), n=floor(giro), a=6.2832*fract(seme.x+n*.618), r=1.5+2.9*seme.y*seme.y, lungo=(1.2+3.2*seme.z)*(.45+.75*k), s=15.-21.*u+(position.z-.5)*lungo;
        a+=.10*s*(seme.w-.5)*k; r+=.14*sin(s*.8+seme.x*20.); vec2 d=vec2(cos(a),max(-.42,sin(a)*.8)); vec3 lar=la*-sin(a)+al*cos(a);
        vec3 p=dove+av*s+(la*d.x+al*d.y)*r+lar*position.x*(.005+.012*seme.z)*(1.+.8*k); vU=vec2(position.x,position.z); vA=smoothstep(0.,.18,u)*smoothstep(1.,.80,u)*k;
        vC=mix(vec3(.96,.98,1.),vec3(.44,.56,.74),step(.55,seme.w)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      `varying vec2 vU; varying float vA; varying vec3 vC; void main(){ float a=(1.-vU.x*vU.x)*smoothstep(0.,.75,vU.y)*smoothstep(1.,.93,vU.y); gl_FragColor=vec4(mix(vC,vec3(1.),smoothstep(.55,1.,vU.y)*.6),a*vA*.62);
        #include <colorspace_fragment>
      }`))
    // lo sbuffo: la neve che si alza attorno a te quando parti, e resta indietro
    const o = new THREE.InstancedBufferGeometry(), nS = 40; o.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); o.setIndex([0, 1, 2, 0, 2, 3]); o.instanceCount = nS; o.setAttribute('seme', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: nS }, (_, i) => [caso(i + 200), caso(i + 260), caso(i + 320), caso(i + 380)]).flat()), 4)); U.uCielo = LUCE.uNeveLuce
    this.sbuffo = new THREE.Mesh(o, M(`attribute vec4 seme; uniform float urto; uniform vec3 dove,av; varying vec2 vU; varying float vA,vS;
      void main(){ ${base} float q=clamp((urto-seme.w*.10)/(.55+.55*seme.z),0.,1.), e=1.-pow(1.-q,2.2), a=6.2832*seme.x, R=.55+(.9+1.3*seme.y)*e; vU=position.xy; vS=seme.x*37.+seme.y*11.; vA=urto<seme.w*.10?0.:(1.-q)*(1.-q)*smoothstep(0.,.12,q);
        vec3 p=dove+av*(1.6-(3.4+2.6*seme.y)*e)+(la*cos(a)+al*max(-.42,sin(a)*.62-.25))*R; float gi=seme.y*6.+q*(seme.x-.5)*2., c=cos(gi), s=sin(gi); vec4 m=viewMatrix*vec4(p,1.); m.xy+=mat2(c,-s,s,c)*position.xy*(.16+(.55+.55*seme.z)*e); vA*=smoothstep(.6,1.8,-m.z); gl_Position=projectionMatrix*m; }`,
      `varying vec2 vU; varying float vA,vS; uniform vec3 uCielo; float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float ru(vec2 p){ p+=50.; vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float n=ru(vU*2.2+vS)*.55+ru(vU*5.+vS)*.30+ru(vU*13.+vS)*.15, r=length(vU), a=smoothstep(1.,.15,r+(.5-n)*.9)*smoothstep(1.,.8,r); a*=vA*.62; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(.62,.71,.86),vec3(.98,.99,1.),smoothstep(-.5,.6,vU.y+n-.4))*uCielo,a);
        #include <colorspace_fragment>
      }`))
    // i bordi dello schermo: una cornice, il centro resta libero (e non costa)
    const c = new THREE.BufferGeometry(), cp = [], ci = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.28318; cp.push(Math.cos(a), Math.sin(a), 0, Math.cos(a), Math.sin(a), 1); if (i < 32) ci.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) } c.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); c.setIndex(ci)
    this.bordi = new THREE.Mesh(c, M('varying vec2 vP; void main(){ vP=position.xy*mix(.74,1.50,position.z); gl_Position=vec4(vP,0.,1.); }',
      `varying vec2 vP; uniform float k,t; float h(float x){ return fract(sin(x*91.7)*43758.5); }
      void main(){ float r=length(vP), a=atan(vP.y,vP.x)/6.28318+.5, s=0.; for(int j=0;j<2;j++){ float f=float(j), n=mix(90.,150.,f), i=floor(a*n), x=abs(fract(a*n)-.5)*2., q=h(i+f*37.), u=fract(q*7.+t*(1.1+1.4*q)), dentro=.80+.40*h(i*3.1+floor(q*7.+t*(1.1+1.4*q))); s+=step(.60,q)*smoothstep(1.,.0,x/max(.05,smoothstep(dentro,1.5,r)))*smoothstep(dentro,dentro+.35,r)*sin(u*3.1416); }
        float al=s*.34*k; if(al<.004) discard; gl_FragColor=vec4(.90,.95,1.,al);
        #include <colorspace_fragment>
      }`, { depthTest: false }))
    for (const [i, q] of [this.linee, this.sbuffo, this.bordi].entries()) { q.frustumCulled = false; q.visible = false; q.renderOrder = 5 + i * 20; q.userData.inAria = true; scena.add(q) }
  }

  /** Dà la spinta: dal cioccolato caldo come dalle pedane. */
  spingi(d, secondi = 2.2, metri = 7) { this.tempo = secondi; this.meta = Math.min(27, Math.max(d.v + metri, 16)); this.U.urto.value = 0 }

  /** Restituisce la pedana appena toccata, se c'è. */
  passo(dt, d) {
    this.t += dt; let presa = null
    if ((this.t * 3 | 0) !== this.giro) { this.giro = this.t * 3 | 0; this.vedi(d) }
    this.lista.forEach((o) => {
      if (o.calda > 0) { o.calda = Math.max(0, o.calda - dt); if (o.k >= 0) this.calde.setX(o.k, Math.min(1, o.calda)); this.calde.needsUpdate = true }
      const dx = d.x - o.x, dz = d.z - o.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4 || o.calda > 0.4 || d.aria || d.caduta) return
      const u = dx * o.tx + dz * o.tz, l = dx * o.tz - dz * o.tx
      if (Math.abs(u) < LUNGA / 2 + 0.3 && Math.abs(l) < LARGA / 2 + 0.25 && Math.sin(d.rotta) * o.tx - Math.cos(d.rotta) * o.tz > 0.2) { o.calda = 1.2; this.spingi(d); presa = o }
    })
    // la spinta: accelera fino alla sua velocità, mai oltre il massimo degli sci; se freni o cadi finisce subito
    if (d.caduta || frenando(d)) this.tempo = 0
    if (this.tempo > 0) { this.tempo -= dt; if (!d.aria && d.v < this.meta) d.v = Math.min(this.meta, d.v + 13 * dt) }
    const k = this.tempo > 0 ? 1 : 0; d.turbo = (d.turbo ?? 0) + (k - (d.turbo ?? 0)) * (1 - Math.exp(-dt * (k ? 9 : 2.6))); if (d.turbo < 0.01) d.turbo = 0
    this.giroPale += dt * (7 + 26 * d.turbo); this.gira(d)
    // il vento: pieno con la spinta, appena accennato quando vai forte di tuo (dai 55 km/h in su)
    const U = this.U, corre = d.caduta ? 0 : 0.42 * THREE.MathUtils.smoothstep(d.v ?? 0, 15, 26), vento = this.vento = (this.vento ?? 0) + (Math.max(d.turbo, corre) - (this.vento ?? 0)) * Math.min(1, dt * 7)
    U.urto.value += dt; this.linee.visible = this.bordi.visible = vento > 0.03; this.sbuffo.visible = U.urto.value < 1.25
    if (this.linee.visible || this.sbuffo.visible) { const giu = this.pend = (this.pend ?? 0) + ((d.gradi ?? 10) * -0.0174 - (this.pend ?? 0)) * Math.min(1, dt * 4), rotta = d.corsa ?? d.rotta; U.k.value = vento; U.t.value = (U.t.value + dt * (0.55 + (d.v ?? 0) / 24)) % 1000; U.dove.value.set(d.x, (d.y ?? 0) + 1.15, d.z); U.av.value.set(Math.sin(rotta) * Math.cos(giu), Math.sin(giu), -Math.cos(rotta) * Math.cos(giu)) }
    return presa
  }
}
