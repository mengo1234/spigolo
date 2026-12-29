// Le impronte dei mezzi sulla neve: la motoslitta (due pattini con la chiglia e il cingolo in mezzo, a tacche) e il gatto (i due cingoli larghi, o la pista
// battuta a righe se dietro ha la fresa giù). Come le tracce degli sci non coprono la neve: la scuriscono e la schiariscono (colore × 2 × tinta).
// La forma è una quota calcolata nel disegno, metri di traverso e metri lungo la traccia: da lì vengono luce, ombra e fondo azzurrino, senza immagini.
import * as THREE from 'three'
import { Tracce } from './tracce.js'

export const TIPI = { slitta: 0, montagna: 1, cingoli: 2, battuta: 3 }
const PASSO = 0.55, C = 11, SALTO = 6 // metri fra due sezioni; punti per sezione
const SEZIONE = [[0.215, 0.24, 0.43, 0.66, 0.8], [0.215, 0.24, 0.43, 0.66, 0.8], [0.84, 0.88, 2.06, 2.10, 2.3], [0.53, 1.06, 1.6, 2.13, 2.66]].map((L) => [...L.map((v) => -v).reverse(), 0, ...L]) // i punti di traverso: fitti dove comincia il fondo del solco
const FONDO = [(a) => a < 0.22, (a) => a < 0.22, (a) => a > 0.86 && a < 2.08, () => false], NULLA = { fondo: 0, corre: -1e4 }

const VERT = /* glsl */`
attribute vec4 dove, luce; attribute vec3 giu; uniform vec2 uCorre; varying vec4 D4; varying vec3 L; varying float D, Sc, Gi, Et; // giu: metri di solco sotto questo punto, strada fatta quando è passato, 1 dove c'è il fondo
void main(){ D4=dove; L=luce.xyz; Sc=luce.w; Gi=giu.z; Et=giu.x>.001?uCorre.x-giu.y:1e4; vec3 P=position;
  #ifdef SUL_FONDO
  P.y-=giu.x*giu.z*.97;
  #endif
  vec4 p=modelViewMatrix*vec4(P,1.); D=-p.z; p.xyz*=1.-.004*smoothstep(50.,220.,D); gl_Position=projectionMatrix*p; }`
const FRAG = /* glsl */`
varying vec4 D4; varying vec3 L; varying float D, Sc, Gi, Et; uniform vec2 uCorre; // Sc: 1 dove la neve è scavata · D4: u in metri, s in metri, tipo, forza · L: sole di traverso, sole lungo, seme
float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
float solco(float x,float w,float b){ return 1.-smoothstep(w-b,w+b,abs(x)); }          // 1 dentro, 0 fuori
float orlo(float x,float w,float b){ float d=(abs(x)-w)/b; return exp(-d*d); }           // la neve spinta sul bordo
float tacca(float s,float p,float l){ float d=abs(fract(s/p)-.5)*p; return smoothstep(l*.5+.012,l*.5-.004,p*.5-d); }
float quota(vec2 q){ // metri
  float u=q.x,s=q.y,t=D4.z,r=nn(q*7.+L.z)-.5,g=nn(q*23.+L.z)-.5,h=0.;
  #ifdef SUL_FONDO
  if(t<1.5){ float P=t<.5?.144:.18,F=t<.5?.034:.055,c=1.-smoothstep(.185,.205,abs(u)),col=abs(u)<.068?0.:1.; // il fondo della trincea: tre file di tasselli, il gradino di ognuno e la neve che lascia dietro
    float k=tacca(s+col*P*.5,P,.034)*(1.-solco(abs(u)-.076,.007,.006)); return (-F*k+F*.45*tacca(s+col*P*.5-.04,P,.05)+g*.012+r*.006)*c; }
  { float a=abs(u)-1.47,c=1.-smoothstep(.57,.60,abs(a)),q=s+(u>0.?.07:0.),k=tacca(q,.186,.026),n=0.; for(int i=0;i<5;i++) n+=solco(a-(float(i)-2.)*.25,.08,.012); // le costole d'alluminio e, fra l'una e l'altra, i cinque nastri
    return (-.07*k+.028*tacca(q-.05,.186,.07)-.012*n*(1.-k)+g*.014)*c; }
  #endif
  if(t<1.5){ // motoslitta: t 0 cingolo corto, 1 cingolo lungo coi palettoni
    float a=abs(u)-.56,W=t<.5?.085:.102,P=t<.5?.144:.18,F=t<.5?.022:.045;
    h-=.034*solco(a+r*.012,W,.02); h-=.018*solco(a-.04,.010,.008)+.018*solco(a+.04,.010,.008); h+=.018*orlo(a,W+.03,.028)*(.7+r*1.6);
    float c=solco(u+r*.02,.20,.022); h-=.030*c;
    float col=abs(u)<.068?0.:1.,k=tacca(s+col*P*.5,P,.03)*(1.-solco(abs(u)-.076,.006,.006)); h-=F*k*c; h+=F*.35*tacca(s+col*P*.5-.035,P,.05)*c; h+=.026*orlo(u,.235,.03)*(.6+r*2.); h+=g*.010*(c*.6+.4*solco(u,.75,.05));
  } else { float a=abs(u)-1.47;
    if(t<2.5){ // i cingoli del gatto: tagli netti dei coltelli, l'impronta dei nastri fra l'uno e l'altro
      float c=solco(a+r*.03,.61,.03),k=tacca(s+(u>0.?.07:0.),.186,.022); h-=.045*c; h-=.055*k*c; h+=.018*tacca(s+(u>0.?.07:0.)-.05,.186,.07)*c; float n=0.; for(int i=0;i<5;i++) n+=solco(a-(float(i)-2.)*.25,.08,.012); h-=.010*n*c*(1.-k); h+=.045*orlo(a,.66,.055)*(.6+r*1.8); h+=g*.012*c;
    } else { // la pista battuta: righe fitte, i lembi delle bandelle ogni 42 cm, il cordolo ai lati
      float c=solco(u+r*.05,2.32,.03),x=u+.006*sin(s*1.3+L.z)+(nn(vec2(s*.6,L.z))-.5)*.02; h+=.013*(.5+.5*cos(x*6.28318/.052))*c*(1.-.55*smoothstep(.62,.8,nn(q*vec2(3.,1.1)+L.z))); h-=.010*solco(abs(fract(x/.4182)-.5)*.4182-.2091,.006,.006)*c; h+=.040*orlo(u,2.40,.06)*(.55+r*1.7); h+=g*.004*c-.014*c;
    } }
  return h;
}
void main(){
  float via=1.-smoothstep(D4.z>2.5?260.:130.,D4.z>2.5?520.:300.,D), f=D4.w*via;
  #ifdef SCAVO
  f*=smoothstep(.15,.6,Sc);
  #endif
  float scavata=smoothstep(uCorre.y,uCorre.y-6.,Et); // qui c'è ancora il solco vero (src/solchi-mezzi.js)
  #ifdef SUL_FONDO
  f*=scavata*smoothstep(.9,.97,Gi);
  #else
  f*=1.-scavata;
  #endif
  if(f<.004) discard;
  vec2 q=D4.xy; float px=max(fwidth(q.x),fwidth(q.y)), e=max(.006,px*.8), fine=D4.z>2.5?.052:.10, netto=1.-smoothstep(fine*.28,fine*.85,px); // da lontano le tacche più fitte di un punto si spengono piano, senza sfarfallio
  vec2 k=vec2(fwidth(D4.x)); float h=quota(q), hx=(quota(q+vec2(e,0.))-h)/e, hs=(quota(q+vec2(0.,e))-h)/e;
  float l=clamp(-(hx*L.x+hs*L.y)*1.15,-1.,1.); float t=D4.z,a=abs(q.x)-(t<1.5?.56:1.47),dentro=t<1.5?max(solco(a,.09,.03),solco(q.x,.2,.03)):t<2.5?solco(a,.61,.05):solco(q.x,2.32,.05);
  float fondo=clamp(-h*(t>2.5?4.:7.),-.25,.8)*mix(.35,1.,netto);
  vec3 c=vec3(.5); c+=l*mix(.25,1.,netto)*(l>0.?vec3(.05,.045,.036):vec3(.125,.098,.058)); c-=fondo*vec3(.085,.064,.030); c-=dentro*(t>2.5?vec3(.012,.009,.004):vec3(.020,.015,.007));
  gl_FragColor=vec4(mix(vec3(.5),clamp(c,.12,.62),f),1.);
}`

class Orme {
  constructor(mondo) {
    const sole = mondo.volta?.material?.uniforms?.uSole?.value ?? new THREE.Vector3(-0.56, 0.47, 0.68), h = Math.hypot(sole.x, sole.z), alto = Math.max(0.25, sole.y / Math.hypot(sole.x, sole.y, sole.z)); this.sx = sole.x / h / alto * 0.62; this.sz = sole.z / h / alto * 0.62
    this.mondo = mondo; this.neve = Object.assign(Object.create(Tracce.prototype), { mondo, quote: new Map() }); this.fisse = []
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: VERT, fragmentShader: FRAG })
    // dentro uno scavo (neve-mossa.js) il coperchio di sola profondità nasconde tutto quello che arriva dopo: lì le stesse impronte si disegnano prima, sul fondo
    this.m.uniforms = { uCorre: { value: new THREE.Vector2(0, 76) } }; this.mF = this.m.clone(); this.mF.uniforms = this.m.uniforms; this.mF.transparent = false; this.mF.defines = { SUL_FONDO: 1 }
    this.mS = this.m.clone(); this.mS.uniforms = this.m.uniforms; this.mS.transparent = false; this.mS.defines = { SCAVO: 1 }
    this.n = 900; this.k = 0; this.viva = this.nastro(this.n); this.viva.frustumCulled = false; this.viva.visible = false
    const s = this.scavo = new THREE.Mesh(this.viva.geometry, this.mS); s.renderOrder = -26.9; s.frustumCulled = false; s.userData.senzaPiede = true; this.viva.add(s)
    const k = this.fondo = new THREE.Mesh(this.viva.geometry, this.mF); k.renderOrder = -29.5; k.frustumCulled = false; k.userData.senzaPiede = true; this.viva.add(k) // le tacche sul fondo dei solchi: dopo il canale (−30), prima del mezzo (−29) e del coperchio (−28)
  }
  nastro(n) {
    const g = new THREE.BufferGeometry(), V = n * 2 * C, idx = new Uint32Array(n * (C - 1) * 6); for (let s = 0, q = 0; s < n; s++) for (let j = 0; j < C - 1; j++) { const a = s * 2 * C + j, b = a + C; idx.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6 }
    for (const [nome, m] of [['position', 3], ['dove', 4], ['luce', 4], ['giu', 3]]) g.setAttribute(nome, new THREE.BufferAttribute(new Float32Array(V * m), m).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0)
    const o = new THREE.Mesh(g, this.m); o.renderOrder = 2; o.userData.senzaPiede = true; this.mondo.scena.add(o); return o
  }
  /** La neve com'è disegnata; attorno ai rifugi c'è un velo di neve in più, sopra la maglia grossa. */
  suolo(x, z) { const q = this.neve.quota(x, z), d = this.mondo.altezza(x, z) - q; return q + Math.min(0.045, Math.max(0, d)) }
  scavato(x, z) { return (this.mondo.mossa?.quanto(x, z) ?? 0) < -0.004 ? 1 : 0 }
  /** Una riga di punti di traverso, scritta nel posto v. */
  riga(g, v, tipo, x, z, dx, dz, s, forza, seme, scavo = NULLA) {
    const P = g.attributes.position.array, D = g.attributes.dove.array, L = g.attributes.luce.array, G = g.attributes.giu.array, W = SEZIONE[tipo], F = FONDO[tipo], ax = -dz, az = dx, lx = ax * this.sx + az * this.sz, ls = dx * this.sx + dz * this.sz
    for (let i = 0; i < C; i++, v++) { const u = W[i], X = x + ax * u, Z = z + az * u; P[v * 3] = X; P[v * 3 + 1] = this.suolo(X, Z) + 0.014; P[v * 3 + 2] = Z; D[v * 4] = u; D[v * 4 + 1] = s; D[v * 4 + 2] = tipo; D[v * 4 + 3] = forza; L[v * 4] = lx; L[v * 4 + 1] = ls; L[v * 4 + 2] = seme; L[v * 4 + 3] = this.scavato(X, Z); G[v * 3] = scavo.fondo; G[v * 3 + 1] = scavo.corre; G[v * 3 + 2] = scavo.fondo > 0 && F(Math.abs(u)) ? 1 : 0 }
  }
  /** Chi passa. penna: un oggetto di chi guida, ci si tiene l'ultima sezione; dx, dz: il verso del mezzo; forza 0 … 1; `alza`: il mezzo è in aria. */
  passa(penna, tipo, x, z, dx, dz, forza = 1, alza = false, scavo = NULLA) {
    let u = penna.orma; if (alza) { penna.orma = null; return } const d = u ? Math.hypot(x - u.x, z - u.z) : 0
    if (!u || d > SALTO || u.tipo !== tipo || this.k - u.slot >= this.n) { penna.orma = { x, z, dx, dz, s: u && u.tipo === tipo && d < SALTO ? u.s : 0, tipo, forza: 0, seme: (u?.seme ?? Math.random() * 60), slot: this.k++, scavo }; return } if (d < 0.05) return
    const g = this.viva.geometry, slot = u.slot % this.n, v = slot * 2 * C; this.riga(g, v, tipo, u.x, u.z, u.dx, u.dz, u.s, u.forza, u.seme, u.scavo); this.riga(g, v + C, tipo, x, z, dx, dz, u.s + d, forza, u.seme, scavo); if (this.viva.visible === false) this.viva.visible = true
    for (const a of Object.values(g.attributes)) { const l = 2 * C * a.itemSize; a.addUpdateRange(slot * l, l); a.needsUpdate = true } g.setDrawRange(0, Math.min(this.k, this.n) * (C - 1) * 6)
    if (d >= PASSO || Math.abs(dx * u.dz - dz * u.dx) > 0.06) { u.x = x; u.z = z; u.dx = dx; u.dz = dz; u.s += d; u.forza = forza; u.scavo = scavo; u.slot = this.k++ }
  }
  /** La neve si è mossa dopo il passaggio (neve-mossa.js): le impronte in quei quadretti seguono la quota nuova. */
  rialza() {
    const N = this.mondo.mossa, R = N?.cambiati; if (!R?.size) return; const u = this.viva.geometry, P = u.attributes.position, a = P.array, Lu = u.attributes.luce, n = Math.min(this.k, this.n); let tocchi = 0
    for (let s = 0; s < n; s++) { const o = s * 2 * C * 3; if (!R.has(N.dove(a[o + 3 * (C >> 1)], a[o + 3 * (C >> 1) + 2]))) continue; for (let i = 0; i < 2 * C; i++) { a[o + i * 3 + 1] = this.suolo(a[o + i * 3], a[o + i * 3 + 2]) + 0.014; Lu.array[(s * 2 * C + i) * 4 + 3] = this.scavato(a[o + i * 3], a[o + i * 3 + 2]) } P.addUpdateRange(o, 2 * C * 3); Lu.addUpdateRange(s * 2 * C * 4, 2 * C * 4); tocchi++ }
    if (tocchi) P.needsUpdate = Lu.needsUpdate = true; R.clear()
  }
  /** Una traccia ferma, di chi è passato prima: punti [x, z] dal più vecchio al più nuovo. */
  fissa(tipo, punti, { sfuma = 10, forza = 1 } = {}) {
    const n = punti.length; if (n < 3) return null; const o = this.nastro(n - 1), g = o.geometry, seme = (punti[0][0] * 1.7 + punti[0][1]) % 60; sfuma = Math.min(sfuma, n * 0.7); let s = 0
    for (let i = 0; i < n; i++) { const a = punti[Math.max(0, i - 1)], b = punti[Math.min(n - 1, i + 1)], p = punti[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(p[0] - punti[i - 1][0], p[1] - punti[i - 1][1]); const f = forza * Math.min(1, i / sfuma); for (const v of [i * 2 * C, i * 2 * C - C]) if (v >= 0 && v < (n - 1) * 2 * C) this.riga(g, v, tipo, p[0], p[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, s, f, seme) }
    for (const a of Object.values(g.attributes)) a.setUsage(THREE.StaticDrawUsage); g.setDrawRange(0, (n - 1) * (C - 1) * 6); g.computeBoundingSphere(); this.fisse.push(o); return o
  }
  /** Da dove è venuto un mezzo parcheggiato in x, z col davanti verso (dx, dz): si torna indietro piano piano finché il terreno e gli ostacoli lo permettono. */
  arrivo(tipo, x, z, dx, dz, { dietro = 1.2, lungo = 60, curva = 0, buono = () => true, forza = 1 } = {}) {
    const P = [], h = (a, b) => this.mondo.altezza(a, b); let a = Math.atan2(dx, dz), X = x - dx * dietro, Z = z - dz * dietro, k = 0
    for (let s = 0; s < lungo; s += 0.8) { P.push([X, Z]); k += (curva + 0.022 * Math.sin(s * 0.11 + x) - k) * 0.06; a += k * 0.8; const nx = X - Math.sin(a) * 0.8, nz = Z - Math.cos(a) * 0.8; if (Math.abs(h(nx, nz) - h(X, Z)) > 0.42 || !buono(nx, nz, s)) break; X = nx; Z = nz }
    P.reverse(); return this.fissa(tipo, P, { forza })
  }
}
const tutte = new WeakMap()
export const orme = (mondo) => { let o = tutte.get(mondo); if (!o) tutte.set(mondo, o = new Orme(mondo)); return o }
