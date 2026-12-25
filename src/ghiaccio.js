// Il cubo di ghiaccio col pacco dentro, com'è un blocco vero: segato storto e scheggiato, sciolto dal sole, con le fratture d'argento, la neve che trabocca e i ghiaccioli fusi in una colata sola.
// Il pacco non è una maglia: lo disegna lo shader lungo il raggio già piegato dal ghiaccio, così si deforma e si raddoppia agli spigoli come dietro un vetro grosso.
import * as THREE from 'three'
import { Banco, caso } from './banco.js'
import { FUORI, RUMORE, SOLE } from './caschi.js'

const PI = Math.PI, PI2 = PI * 2, LATO = 1.15
const onde = (x, y, z, s = 0) => 0.5 * Math.sin(x * 4.1 + s) * Math.sin(y * 3.3 + z * 2.2 + s * 2) + 0.3 * Math.sin(x * 9.7 + y * 6.1 + s) * Math.sin(z * 8.3 - y * 4.7) + 0.2 * Math.sin(z * 19 + x * 15 + s) * Math.sin(y * 17 + s)

class Ghiaccio {
  constructor() { this.P = []; this.N = []; this.K = []; this.I = [] }
  /** Superficie p(u, v) → [x, y, z]; le normali dalla pendenza vera, a passo corto, così le schegge restano nette. */
  stendi(nu, nv, p, tipo, giro = false) {
    const da = this.P.length / 3, e = 0.004, a = new THREE.Vector3(), b = new THREE.Vector3()
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, q = p(u, v), u0 = giro ? u - e : Math.max(0, u - e), u1 = giro ? u + e : Math.min(1, u + e), l = p(u0, Math.min(0.99, v)), r = p(u1, Math.min(0.99, v)), g = p(u, Math.max(0, v - e)), h = p(u, Math.min(1, v + e))
      a.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]).cross(b.set(h[0] - g[0], h[1] - g[1], h[2] - g[2])).normalize(); this.P.push(...q); this.N.push(a.x, a.y, a.z); this.K.push(tipo)
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = da + j * (nu + 1) + i; this.I.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1) }
  }
  forma() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('pezzo', new THREE.Float32BufferAttribute(this.K, 1)); g.setIndex(this.I); return g }
}
const FACCE = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]]]
/** Un blocco: cubo storto, spigoli sciolti, n schegge staccate (piani che tagliano angoli e bordi). */
function blocco(G, h, n, seme, tipo, tagli = 11, forte = 1) {
  const r = h * 0.13, piani = Array.from({ length: tagli }, (_, i) => { const c = (k) => caso(i, seme + k), d = new THREE.Vector3(c(1) < 0.5 ? -1 : 1, c(2) < 0.5 ? -1 : 1, c(3) < 0.5 ? -1 : 1), q = i % 3; if (q) d.setComponent(Math.floor(c(4) * 3), 0); const pieno = Math.abs(d.x) + Math.abs(d.y) + Math.abs(d.z); d.x *= 0.7 + 0.7 * c(5); d.y *= 0.7 + 0.7 * c(6); d.z *= 0.7 + 0.7 * c(7); const orlo = (Math.abs(d.x) + Math.abs(d.y) + Math.abs(d.z)) * h; const l = d.length(); return { d: d.divideScalar(l), k: orlo / l - h * forte * (0.07 + 0.13 * c(8) * c(8)) * Math.sqrt(pieno) * (q ? 0.75 : 1.25) } })
  const S = (t) => Math.sin((t - 0.5) * PI * 0.93) / Math.sin(PI * 0.465), lim = (x) => Math.max(-h + r, Math.min(h - r, x))
  const p = (F) => (u, v) => {
    const a = S(u) * h, b = S(v) * h, q = [0, 1, 2].map((k) => F[0][k] * a + F[1][k] * b + F[2][k] * h), c = q.map(lim), d = q.map((x, k) => x - c[k]), l = Math.hypot(...d) || 1
    let [x, y, z] = c.map((o, k) => o + d[k] / l * r); const s = 0.965 + 0.035 * Math.cos(y / h * 1.2 + 0.5), m = h * 0.022 * onde(x / h * 0.6, y / h * 0.35, z / h * 0.6, seme) + h * 0.010 * Math.sin(x / h * 11 + z / h * 7 + seme) * Math.cos(y / h * 2.3); x *= s; z *= s; x += d[0] / l * m + 0.02 * h * (y / h); y += d[1] / l * m; z += d[2] / l * m
    for (const { d: g, k } of piani) { const o = x * g.x + y * g.y + z * g.z - k - h * 0.006 * Math.sin((x * g.y - y * g.x + z * g.x) / h * 21); if (o > 0) { x -= g.x * o; y -= g.y * o; z -= g.z * o } } // concoide: la faccia della scheggia ha onde fini
    return [x, y, z]
  }
  for (const F of FACCE) G.stendi(n, n, p(F), tipo)
}
/** Lungo il bordo: s 0–4 (un lato per unità) → punto sulla faccia, a distanza e fuori, e la sua normale. */
function orlo(s, y, e, h) { const q = ((s % 4) + 4) % 4, l = Math.floor(q), t = (q - l) * 2 - 1, a = 0.86, w = Math.abs(t) > a ? (Math.abs(t) - a) / (1 - a) * PI / 4 * Math.sign(t) : 0, r = (1 - a) * h, x = Math.max(-a, Math.min(a, t)) * h + Math.sin(w) * (r + e), z = (h - r) + Math.cos(w) * (r + e), g = l * PI / 2, c = Math.cos(g), d = Math.sin(g); return [x * c + z * d, y, z * c - x * d] }

/** Il guscio: blocco, colata sotto la neve, ghiaccioli. dettaglio 0 da vicino, 1 da lontano. pezzo: 0 blocco, 1 ghiacciolo o scheggia. */
export function formaGhiaccio(dettaglio = 0, lato = LATO) {
  const G = new Ghiaccio(), h = lato / 2, B = G, n = dettaglio ? 7 : 24; blocco(B, h, n, 3, 0)
  // i ghiaccioli nascono a mucchietti, pochi lunghi e tanti corti; la colata li tiene insieme
  const gocce = []; for (let i = 0; i < 34; i++) { const m = Math.floor(i / 3.4), s = m * 0.41 + 0.13 + (caso(m, 5) - 0.5) * 0.22 + (caso(i, 1) - 0.5) * 0.21, L = 0.03 + 0.33 * caso(i, 2) ** 3 + 0.05 * caso(m, 6); gocce.push({ s, L, r: 0.0065 + 0.052 * L + 0.004 * caso(i, 3), i }) }
  const giu = (s) => { let y = 0.022 + 0.028 * (0.5 + 0.5 * Math.sin(s * 5.3 + 1) * Math.sin(s * 11.7)) + 0.008 * Math.sin(s * 37); for (const g of gocce) { let d = Math.abs(((s - g.s) % 4 + 4) % 4); d = Math.min(d, 4 - d); y += (0.018 + 0.16 * g.L) * Math.exp(-((d / (0.030 + g.r * 1.6)) ** 2)) } return y }
  const cima = h + 0.004; G.stendi(dettaglio ? 64 : 260, dettaglio ? 2 : 5, (u, v) => { const s = -u * 4, k = giu(s) * v, e = 0.019 * (1 - v ** 2.4) - 0.012 * v + 0.004 * Math.sin(s * 23 + v * 3); return orlo(s, cima - k, e - 0.014, h) }, 1, true)
  for (const g of gocce) {
    if (dettaglio && g.L < 0.07) continue
    const y0 = cima - 0.012, [bx, , bz] = orlo(g.s, 0, -0.008 + g.r * 0.4, h), f = g.i * 2.1, L = g.L + 0.05, storto = (caso(g.i, 8) - 0.5) * 0.05, tozzo = 0.5 + 0.35 * caso(g.i, 9)
    G.stendi(dettaglio ? 5 : 10, dettaglio ? 4 : 16, (u, v) => { const a = u * PI2, t = v ** 0.85, r = (g.r * (1 - t) ** tozzo * (1 + 0.10 * Math.sin(t * 13 + f) + 0.06 * Math.sin(t * 31 + f * 2)) + g.r * 0.8 * Math.exp(-t * L * 26) + 0.0016 * (1 - t) + 0.0011) * (v > 0.999 ? 0.02 : 1), k = 1 + 0.13 * Math.sin(a * 2 + f) + 0.06 * Math.sin(a * 3 + t * 5 + f); return [bx + Math.cos(a) * r * k + storto * L * t * t + 0.0035 * Math.sin(t * 7 + f) * t, y0 - t * L, bz + Math.sin(a) * r * k + 0.0035 * Math.cos(t * 6 + f) * t] }, 1, true)
  }
  return G.forma()
}
/** I cocci di quando si rompe: schegge vere, non tetraedri. */
export function formaScheggia() { const G = new Ghiaccio(); blocco(G, 0.13, 6, 11, 1, 16, 2.6); const g = G.forma(); g.scale(1.25, 0.8, 1); return g }

/** La neve in cima: gonfia, più spessa da una parte, che trabocca a lobi e si arrotola sotto. */
export function formaPacco(dettaglio = 0, lato = LATO) {
  const B = new Banco(2), h = lato / 2; B.con('#eef2f9', 'neve')
  const nu = dettaglio ? 28 : 112, nv = dettaglio ? 8 : 30, lobo = (a) => Math.max(0, 0.5 + 0.28 * Math.sin(a * 3 + 0.7) + 0.22 * Math.sin(a * 7 + 2.1) * Math.sin(a * 2) + 0.12 * Math.sin(a * 13 + 1))
  // un mucchio caduto lì, non una lastra: colmo spostato, spalle che calano verso gli angoli, un angolo già franato
  const frana = (a) => { const q = (a - 5.62 + PI2) % PI2, d = Math.min(q, PI2 - q) / 0.30; return Math.exp(-d * d) }
  B.griglia(nu, nv, (u, v) => {
    const a = u * PI2, c = Math.cos(a), s = Math.sin(a), pn = 7, R0 = h / (Math.abs(c) ** pn + Math.abs(s) ** pn) ** (1 / pn), l = lobo(a), fr = frana(a), ang = R0 / h - 1, R = R0 * (1 - 0.23 * fr + 0.018 * Math.sin(a * 5 + 1) + 0.010 * Math.sin(a * 17)), sporge = (0.016 + 0.040 * l) * (1 - fr), sp = (0.030 + 0.060 * l ** 1.6) * (1 - 0.6 * fr)
    const sopra = (r) => { const x = c * r * R, z = s * r * R, q = Math.hypot(x - 0.06, z + 0.05) / h; return 0.040 + 0.205 * Math.exp(-((q / 0.80) ** 2.2)) + 0.030 * (1 - r ** 6) - 0.030 * ang * r * r + 0.022 * onde(x * 1.6, 0.3, z * 1.6, 5) + 0.006 * onde(x * 5, 1.3, z * 5, 2) + 0.0032 * Math.sin(x * 43 + z * 17) * Math.sin(z * 39 - x * 11) }
    if (v < 0.62) { const r = Math.sin(v / 0.62 * PI / 2) * 0.93 + 0.0005, y = sopra(r); return [c * r * R, h - 0.012 + y, s * r * R] }
    const g = (v - 0.62) / 0.38, w = PI / 2 - g * PI * 1.12, bordo = sopra(0.93), alto = bordo * 0.62 + 0.006 * l, y0 = h - 0.012 + bordo - alto, r = R * 0.93 + (R * 0.07 + sporge) * Math.cos(w) * (1 + 0.10 * Math.sin(a * 19 + w * 3) + 0.05 * Math.sin(a * 41 - w * 5)), giu = w < 0 ? alto + sp * (0.35 + 0.65 * l) : alto
    return [c * r, y0 + giu * Math.sin(w), s * r]
  }, { giro: true, metri: [lato * 3, lato * 0.9] })
  if (!dettaglio) for (let i = 0; i < 9; i++) { const q = (k) => caso(i, k + 40), a = 5.62 + (q(1) - 0.5) * 0.7, r = h * (0.98 + 0.30 * q(2)), g = 0.010 + 0.026 * q(3) ** 2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) > h * 0.93) continue; B.griglia(10, 7, (u, v) => { const t = u * PI2, n = v * PI, k = g * (1 + 0.22 * Math.sin(t * 2 + i) * Math.sin(n * 2 + i) + 0.1 * Math.sin(t * 5 + n * 4)); return [x + Math.cos(t) * Math.sin(n) * k, h - 0.018 + g * 0.6 + Math.cos(n) * k * 0.75, z + Math.sin(t) * Math.sin(n) * k] }, { giro: true, metri: [g * 6, g * 3] }) }
  return B.forma()
}

/** Ghiaccio vero: il raggio entra piegato, trova fratture, bolle e pacco, esce (o rimbalza dentro) e solo allora guarda fuori. passi: quanti per cercare il pacco. */
export const materialeGhiaccio = (passi = 26) => new THREE.ShaderMaterial({ uniforms: { uSoleL: { value: SOLE } }, defines: { PASSI: passi },
  vertexShader: `attribute float pezzo; varying vec3 vP,vNo,vL; varying float vK; flat varying mat3 vM; void main(){ vP=position; vNo=normal; vK=pezzo; mat3 m=mat3(modelMatrix)*mat3(instanceMatrix); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); float q=dot(m[0],m[0]); vL=(cameraPosition-w.xyz)*m/q; vM=m/sqrt(q); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`
    varying vec3 vP,vNo,vL; varying float vK; flat varying mat3 vM; uniform vec3 uSoleL; ${RUMORE} ${FUORI}
    const float H=.548;
    float sc(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
    vec3 rampa(vec3 p){ return vec3(rc(p),rc(p+17.3),rc(p+41.7))-.5; }
    float grana(vec3 p){ mat3 G=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6); p=G*p; float a=rc(p); p=G*p*2.13; a=a*.55+rc(p)*.3; return a+rc(G*p*2.07)*.15; }
    vec2 pacco(vec3 p){ // distanza, che cosa (1 carta, 2 nastro)
      vec3 a=p-vec3(0.,-.07,0.), b=p-vec3(0.,.185,0.); float c=min(sc(a,vec3(.26,.21,.26),.014),sc(b,vec3(.285,.065,.285),.016));
      float n=min(min(sc(a,vec3(.045,.2,.2645),.004),sc(a,vec3(.2645,.2,.045),.004)),min(sc(b,vec3(.046,.0695,.2895),.006),sc(b,vec3(.2895,.0695,.046),.006)));
      vec3 q=p-vec3(0.,.262,0.); q.xz=mat2(.77,.64,-.64,.77)*q.xz; if(abs(q.x)<abs(q.z)) q=q.zyx; q.x=abs(q.x); vec2 e=vec2((q.x-.108)/.112,(q.y-.048)/.058); float w=.036*(.35+.65*smoothstep(0.,.2,q.x)); float f=max(abs(length(e)-1.)*.05-.0035,abs(q.z)-w)*.75; f=min(f,length(q-vec3(0.,.022,0.))-.036);
      n=min(n,f); return n<c?vec2(n,2.):vec2(c,1.); }
    float cristallo(vec2 u){ vec2 i=floor(u), f=fract(u)-.5; float k=hc(vec3(i,3.)); f+=(vec2(hc(vec3(i,7.)),hc(vec3(i,9.)))-.5)*.3; float r=length(f), a=atan(f.y,f.x)+k*3.; a=abs(mod(a+.5236,1.0472)-.5236); vec2 p=r*vec2(cos(a),sin(a)); float R=.22+.12*k, d=p.x<R?p.y:length(p-vec2(R,0.)); vec2 g=p-vec2(R*.55,0.); g=vec2(dot(g,vec2(.5,.866)),dot(g,vec2(-.866,.5))); d=min(d,g.x>0.&&g.x<R*.42?abs(g.y):1.); return smoothstep(.034,.016,d); }
    vec3 luceIn(vec3 n){ float s=max(0.,dot(n,uSoleL)); return vec3(1.08,1.0,.88)*s*1.15+mix(vec3(.46,.52,.62),vec3(.52,.66,.92),.5+.5*n.y)*.72; }
    float esce(vec3 p,vec3 d){ vec3 t=(sign(d)*H-p)/d; return max(0.,min(t.x,min(t.y,t.z))); }
    vec3 parete(vec3 p){ vec3 q=max(abs(p)-H+.085,0.); return normalize(sign(p)*q*q*q+1e-9+rampa(p*7.)*2e-5); }
    void main(){
      vec3 l=normalize(vL), n0=normalize(vNo); float d0=length(vL);
      if(vK>.5){ // ghiaccioli, colata, schegge: lenti piccole che rovesciano il mondo, con gli anelli e il cuore bianco
        vec3 n=normalize(n0+vec3(0.,.07*sin(vP.y*520.+3.*rc(vP*60.))*smoothstep(3.5,1.,d0),0.)+rampa(vP*46.)*.5); float c=clamp(dot(n,l),0.,1.), f=.03+.97*pow(1.-c,4.5);
        vec3 r=refract(-l,n,1./1.31); r=normalize(r-n*.75*(1.-c)); r=refract(r,normalize(r+n*.35),1.12); vec3 dentro=fuori(normalize(vM*r)); vec3 R=vM*reflect(-l,n), nw=vM*n;
        float bianco=smoothstep(.45,.85,rc(vec3(vP.xz*95.,vP.y*17.))*.6+rc(vP*38.)*.4)*smoothstep(.35,.95,c)*.5; float attr=max(0.,dot(-vM*l,uSoleL));
        vec3 k=dentro*mix(vec3(.62,.84,.95),vec3(.93,.98,1.),c)*(.72+.28*c); k=mix(k,vec3(.86,.92,.98)*luceIn(nw),bianco); k=mix(k,fuori(R),f); float s=max(0.,dot(R,uSoleL)); k+=vec3(1.,.96,.88)*(pow(s,420.)*9.+pow(s,40.)*.25)+vec3(.6,.75,.85)*pow(attr,4.)*(1.-c)*.7;
        gl_FragColor=vec4(k,1.);
      } else {
        float vicino=smoothstep(9.,2.,d0); vec3 n=normalize(n0+rampa(vP*vec3(8.,3.5,8.))*.20+rampa(vP*31.)*.07*vicino);
        float cs=clamp(dot(n,l),0.,1.), f=.025+.975*pow(1.-cs,5.); vec3 rd=refract(-l,n,1./1.31), p=vP-n0*.004; float L=esce(p,rd);
        // il pacco lungo il raggio piegato
        float t=.0, preso=0., che=0.; { vec3 m=p-vec3(0.,.03,0.); float b=dot(m,rd), c=dot(m,m)-.235; float h=b*b-c; if(h>0.){ h=sqrt(h); t=max(0.,-b-h); float fine=min(L,-b+h); for(int i=0;i<PASSI;i++){ vec2 q=pacco(p+rd*t); if(q.x<.0025){ preso=1.; che=q.y; break; } t+=q.x; if(t>fine) break; } } }
        vec3 col; float strada=L;
        if(preso>.5){ vec3 q=p+rd*t; vec2 e=vec2(.0018,-.0018); vec3 m=normalize(e.xyy*pacco(q+e.xyy).x+e.yyx*pacco(q+e.yyx).x+e.yxy*pacco(q+e.yxy).x+e.xxx*pacco(q+e.xxx).x); strada=t; vec3 a=abs(m); vec2 u=a.y>.6?q.xz:a.x>.6?q.zy:q.xy;
          vec3 carta=mix(vec3(.50,.010,.028),vec3(.93,.80,.58),cristallo(u*9.+3.)*step(che,1.5)); vec3 base=che>1.5?vec3(.86,.62,.26)*(.95+.05*sin(dot(u,vec2(1.,1.))*900.)*vicino):carta; vec3 mw=vM*m; float ao=clamp(.45+pacco(q+m*.05).x*11.,0.,1.); col=base*luceIn(mw)*ao; float s=max(0.,dot(reflect(vM*rd,mw),uSoleL)); col+=(che>1.5?.55:.16)*pow(s,26.); }
        else { // esce dal fondo; se è troppo radente rimbalza dentro e riprova
          vec3 q=p+rd*L, g=parete(q), o=refract(rd,-g,1.31); if(dot(o,o)<.01){ vec3 r2=reflect(rd,-g); q-=g*.004; float L2=esce(q,r2); strada+=L2; q+=r2*L2; g=parete(q); o=refract(r2,-g,1.31); if(dot(o,o)<.01) o=reflect(r2,-g); } col=fuori(normalize(vM*o)); float s=max(0.,dot(normalize(vM*o),uSoleL)); col+=vec3(1.,.95,.86)*pow(s,60.)*2.2; float br=smoothstep(.40,.52,length(max(abs(q)-.12,0.)))*.35; col=mix(col,vec3(.80,.88,.96),br*(.5+.8*rc(q*16.))); }
        vec3 qui=vM*n; float alone=.62+.5*max(0.,dot(-vM*l,uSoleL)); 
        // fratture: lastre d'aria storte che brillano, tagliate a conchiglia
        float lastre=0.; for(int i=0;i<5;i++){ float k=float(i)+2.; vec3 a=normalize(vec3(hc(vec3(k,1.,2.)),hc(vec3(k,5.,3.)),hc(vec3(k,8.,4.)))*2.-1.); float dn=dot(rd,a); float tt=(.30*(hc(vec3(k,2.,9.))*2.-1.)-dot(p,a))/(abs(dn)<.06?.06*sign(dn+1e-5):dn); if(tt>0.&&tt<strada){ vec3 q=p+rd*tt; tt+=(rc(q*5.+k*7.)-.5)*.13; q=p+rd*tt; vec3 c0=(vec3(hc(vec3(k,3.,1.)),hc(vec3(k,4.,7.)),hc(vec3(k,6.,5.)))-.5)*.9; float r=length(q-c0)+.22*(rc(q*7.+k)-.5)+.05*rc(q*29.), m=smoothstep(.36,.20,r); float anelli=.5+.5*sin(r*150.+rc(q*9.)*7.); lastre+=m*(.10+.34*anelli*rc(q*13.)+.75*smoothstep(.024,.0,abs(r-.30))*rc(q*21.)+.5*pow(1.-abs(dn),6.)); } }
        // bolle: collane sottili in verticale, più fitte in basso
        float bolle=0.; for(int i=0;i<3;i++){ float k=float(i); vec3 q=p+rd*min(strada,.05+.15*k); vec3 g=q*vec3(24.,9.,24.), c=floor(g), o=vec3(hc(c+k),hc(c+k+9.),hc(c+k+23.)); float z=length((fract(g)-.3-.4*o)*vec3(1.,.62,1.)), r=.05+.13*o.x; float ci=step(.80+.18*smoothstep(-.5,.45,q.y),o.z); bolle+=ci*(smoothstep(r,r*.72,z)*.35+.8*smoothstep(r*.32,0.,length((fract(g)-.3-.4*o)*vec3(1.,.62,1.)-vec3(-.3,.3,.3)*r))); }
        vec3 T=exp(-strada*vec3(.62,.20,.10)); float torbido=1.-exp(-strada*(.16+1.5*smoothstep(-.15,-.55,(p+rd*strada*.5).y)*rc((p+rd*strada*.4)*6.))); vec3 latte=vec3(.64,.80,.92)*alone;
        col=col*T; col=mix(col,latte,torbido); col=mix(col,vec3(.88,.95,1.)*alone*1.25,clamp(lastre,0.,.85)); col+=vec3(.8,.92,1.)*bolle*.5*vicino;
        // la pelle: brina sugli spigoli e sulle schegge, granelli di neve, il velo d'acqua che riflette
        vec3 b=abs(vP)/H; float m1=max(b.x,max(b.y,b.z)), m3=min(b.x,min(b.y,b.z)), m2=b.x+b.y+b.z-m1-m3, gr=grana(vP*17.), fi=grana(vP*74.); float piano=max(abs(n0.x),max(abs(n0.y),abs(n0.z))); float brina=smoothstep(.80,1.02,m2+.16*(gr-.5)+.05*(fi-.5))*.55+smoothstep(.985,.80,piano)*.42*(.4+gr)+smoothstep(-.34,-.60,vP.y+.16*(gr-.5))*.5+smoothstep(.40,.56,vP.y+.10*(gr-.5))*.35; brina+=smoothstep(.58,.76,grana(vP*2.9+4.)*.75+fi*.25)*.34; brina=clamp(brina*(.55+.75*fi),0.,.93);
        vec3 R=vM*reflect(-l,n); col=mix(col,fuori(R),f*(1.-brina*.8)); col=mix(col,vec3(.90,.94,1.)*luceIn(normalize(qui+(vec3(fi,gr,grana(vP*61.))-.5)*.5)),brina);
        float s=max(0.,dot(R,uSoleL)); col+=vec3(1.,.96,.88)*(pow(s,700.)*10.+pow(s,50.)*.28)*(1.-brina*.7); float sc_=hc(floor(vP*620.)); col+=step(.9975,sc_)*brina*vicino*pow(max(0.,sin(sc_*4e4+dot(l,vec3(40.)))),8.)*1.6;
        gl_FragColor=vec4(col,1.); }
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })
