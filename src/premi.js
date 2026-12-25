// Le sorprese viste da vicino: la stella alpina d'oro, il pacchetto nel cubo di ghiaccio, il telaio delle Folate con le maniche a vento, il pupazzo di neve.
// Tutto con le sostanze di pista (oro, lana, neve, gomma, carta), costruito una volta sola.
import * as THREE from 'three'
import { Banco, caso } from './banco.js'
import { VENTO } from './oggetti.js'
import { T } from './archi.js'
import { zolla } from './parco-neve.js'

const PI = Math.PI, PI2 = PI * 2, NEVE = '#eef2f9'
/** Una palla o un uovo irregolare: raggi [rx, ry, rz], ruvido 0–1. */
export function uovo(B, [x, y, z], [a, b, c], ruvido = 0, seme = 0, nu = 24, nv = 14) { return B.griglia(B.tondo(nu), B.tondo(nv), (u, v) => { const g = u * PI2, t = v * PI, X = Math.cos(g) * Math.sin(t), Y = Math.cos(t), Z = Math.sin(g) * Math.sin(t), k = 1 + ruvido * (0.5 * Math.sin(X * 4 + seme) * Math.sin(Y * 5 + Z * 3 + seme * 2) + 0.3 * Math.sin(X * 11 + Y * 7 + seme) * Math.sin(Z * 9 - Y * 4) + 0.2 * Math.sin(Z * 21 + X * 17 + seme) * Math.sin(Y * 19)); return [x + X * a * k, y + Y * b * k, z + Z * c * k] }, { giro: true, metri: [PI2 * a, PI * b] }) }

/** La stella alpina: brattee di lana bianca sopra una corona d'oro, i capolini a grappolo in mezzo. Guarda in su (y). */
export function formaStella() {
  const B = new Banco(2), petalo = (L, W, y, alza, k, n, sfasa, spesso, oro) => B.qui([0, y, 0], [0, (k + sfasa) / n * PI2, 0], () => B.qui([0, 0, 0], [-alza, 0, 0], () => {
    const larga = (v) => W * Math.sin(PI * Math.min(1, 0.10 + 0.90 * v ** 0.82)) ** 0.8 + 0.004, l = L * (1 + 0.07 * Math.sin(k * 5.1))
    B.griglia(14, 12, (u, v) => { const a = u * PI2, w = larga(v), s = Math.cos(a), t = Math.sin(a); return [s * w, t * spesso * (0.35 + 0.65 * (1 - v)) + 0.10 * W * s * s - 0.05 * L * v * v + (oro ? 0.012 * Math.abs(s) ** 3 : 0.006 * Math.cos(s * 9) * (1 - v)), 0.05 + v * l] }, { giro: true, metri: [W * 3, L] })
  }))
  B.con('#ffc02e', 'oro'); for (let k = 0; k < 9; k++) petalo(0.80, 0.15, -0.03, 0.06, k, 9, 0, 0.022, true)
  B.con('#fbf6e6', 'tessuto'); for (let k = 0; k < 9; k++) petalo(k % 2 ? 0.55 : 0.67, 0.105, 0.03, 0.13, k, 9, 0.5, 0.034); for (let k = 0; k < 7; k++) petalo(0.40, 0.078, 0.075, 0.30, k, 7, 0.2, 0.028)
  for (let k = 0; k < 7; k++) { const a = k / 6 * PI2, r = k === 6 ? 0 : 0.105, x = r * Math.cos(a), z = r * Math.sin(a), y = 0.11 + (k === 6 ? 0.035 : 0); B.con('#e9c24a', 'tessuto'); uovo(B, [x, y, z], [0.062, 0.05, 0.062], 0.1, k, 12, 8); B.con('#ffb51c', 'oro'); for (let j = 0; j < 9; j++) { const g = j * 2.399, q = 0.05 * Math.sqrt(j / 9); uovo(B, [x + Math.cos(g) * q, y + 0.044 - q * 0.35, z + Math.sin(g) * q], [0.0125, 0.0125, 0.0125], 0, 0, 7, 5) } }
  return B.forma()
}

/** Il pacchetto: carta rossa coi cristalli, nastro di raso, fiocco a quattro anse, e la neve sul coperchio del cubo. */
export function formaPacco(lato = 1.15) {
  const B = new Banco(2), h = lato / 2, carta = T('cartaRegalo', 256, 128, (x) => { x.fillStyle = '#b01c2e'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#f3d9b0'; x.lineCap = 'round'; for (let k = 0; k < 14; k++) { const a = (k * 37 + 14) % 256, b = 16 + (k * 53) % 104, r = 7 + (k % 3) * 2.5; x.lineWidth = 1.7; for (let j = 0; j < 6; j++) { const g = j * PI / 3 + k, c = Math.cos(g), s = Math.sin(g); x.beginPath(); x.moveTo(a, b); x.lineTo(a + c * r, b + s * r); x.moveTo(a + c * r * 0.6 - s * r * 0.26, b + s * r * 0.6 + c * r * 0.26); x.lineTo(a + c * r * 0.78, b + s * r * 0.78); x.lineTo(a + c * r * 0.6 + s * r * 0.26, b + s * r * 0.6 - c * r * 0.26); x.stroke() } } })
  const z = { davanti: carta, dietro: carta, destra: carta, sinistra: carta, sopra: carta }
  B.con('#ffffff', 'vernice').scatola([0.52, 0.42, 0.52], [0, -0.07, 0], null, 0.018, z); B.scatola([0.57, 0.13, 0.57], [0, 0.185, 0], null, 0.018, z)
  B.con('#f2d9a0', 'gonfiato'); for (const g of [0, PI / 2]) B.qui([0, 0, 0], [0, g, 0], () => { B.scatola([0.09, 0.42, 0.53], [0, -0.07, 0], null, 0.004); B.scatola([0.092, 0.139, 0.58], [0, 0.185, 0], null, 0.004) })
  for (let k = 0; k < 4; k++) B.qui([0, 0.255, 0], [0, k * PI / 2 + PI / 4 * (k % 2 ? 1 : 0.8), 0], () => B.griglia(18, 3, (u, v) => { const a = u * PI2 * 0.93 + 0.22, r = 0.105, w = (v - 0.5) * 0.075 * (0.35 + 0.65 * Math.sin(a / 2)); return [0.115 - Math.cos(a) * r * 1.05, 0.052 + Math.sin(a) * r * 0.62 + 0.03, w * (1 + 0.1 * Math.sin(a * 5))] }, { metri: [0.5, 0.08] }))
  uovo(B, [0, 0.285, 0], [0.036, 0.03, 0.036], 0.1, 2, 12, 8); for (const s of [1, -1]) B.griglia(2, 8, (u, v) => [s * (0.05 + v * 0.24), 0.262 + 0.02 * Math.sin(v * 7) - Math.max(0, v - 0.85) * 0.5, 0.16 * v * s + (u - 0.5) * 0.07], { metri: [0.07, 0.3] })
  // sopra il cubo: la neve gonfia, che cola in ghiaccioli
  B.cappello([lato * 1.05, lato * 1.05], [0, h - 0.012, 0], null, 0.16, 4); B.con('#d6e8f8', 'ghiaccio')
  for (let k = 0; k < 14; k++) { const l = k % 4, t = (caso(k, 3) - 0.5) * lato * 0.86, d = h - 0.004, L = 0.10 + 0.20 * caso(k, 7), [x, zz] = l === 0 ? [t, d] : l === 1 ? [d, t] : l === 2 ? [t, -d] : [-d, t]; B.tornio([[0, -L], [0.007, -L * 0.8], [0.015, -L * 0.35], [0.026, 0], [0.034, 0.03]], 8, [x, h - 0.01, zz]) }
  // e sotto, un piede di neve ghiacciata
  B.con('#ffffff', 'neve'); return B.forma()
}
/** Il ghiaccio: spigoli tondi e un po' sbeccati. */
export function formaGhiaccio(lato = 1.15) {
  const n = 9, g = new THREE.BoxGeometry(lato, lato, lato, n, n, n), p = g.attributes.position, h = lato / 2, r = 0.085, c = new THREE.Vector3(), q = new THREE.Vector3(), N = g.attributes.normal
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); c.set(...['x', 'y', 'z'].map((k) => Math.max(-h + r, Math.min(h - r, q[k])))); q.sub(c); const l = q.length() || 1; q.divideScalar(l); const s = Math.min(l, r) - 0.010 * Math.max(0, Math.sin(c.x * 9 + c.y * 13) * Math.sin(c.z * 11 + c.y * 7)); N.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i, c.x + q.x * s, c.y + q.y * s, c.z + q.z * s) } return g
}
/** Ghiaccio vero: riflette cielo e neve, dentro si vedono crepe e bolle a due profondità, i bordi sono brinati. */
export const materialeGhiaccio = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: VENTO },
  vertexShader: 'varying vec3 vN,vV,vP,vL; void main(){ vP=position; mat3 m=mat3(modelMatrix)*mat3(instanceMatrix); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vN=m*normal; vV=cameraPosition-w.xyz; vL=vV*m/dot(m[0],m[0]); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: /* glsl */`
    varying vec3 vN,vV,vP,vL; uniform float uT; const vec3 SOLE=vec3(-.561,.471,.681);
    vec3 h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
    float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z); return a; }
    void main(){
      vec3 v=normalize(vV), l=normalize(vL), n=normalize(vN); float grana=n3(vP*9.); n=normalize(n+(vec3(n3(vP*13.),n3(vP*13.+7.),n3(vP*13.+19.))-.5)*.22);
      float f=.04+.96*pow(1.-clamp(dot(n,v),0.,1.),4.); vec3 r=reflect(-v,n);
      vec3 cielo=r.y>0.?mix(vec3(.62,.76,.93),vec3(.13,.33,.72),pow(r.y,.6)):mix(vec3(.72,.79,.90),vec3(.55,.64,.80),-r.y);
      // crepe: piani storti dentro il blocco, visti con la parallasse
      float crepa=0., bolle=0.; for(int i=0;i<3;i++){ float k=float(i); vec3 q=vP-l*(.05+.15*k); vec3 a=normalize(h3(vec3(k*3.+1.,5.,9.))-.5); float d=dot(q,a)+.16*(n3(q*3.+k*5.)-.5)+(k-1.)*.17; float w=fwidth(d)*1.4+.0025; crepa=max(crepa,smoothstep(w+.010,w*.4,abs(d))*(.35+.65*n3(q*6.+k))*(1.-.22*k)*step(max(abs(q.x),max(abs(q.y),abs(q.z))),.56)); crepa=max(crepa,.35*smoothstep(.10,.0,abs(d))*smoothstep(.45,.75,n3(q*5.+k*3.)));
        vec3 g=q*11., c=floor(g); vec3 o=h3(c+k*17.); float e=length(fract(g)-.25-.5*o); bolle=max(bolle,step(.80,o.z)*smoothstep(.17*o.x+.07,.02,e)*(1.-.25*k)); }
      vec3 b=abs(vP); float m1=max(b.x,max(b.y,b.z)), m3=min(b.x,min(b.y,b.z)), m2=b.x+b.y+b.z-m1-m3; float brina=smoothstep(.36,.565,m2+.09*(grana-.5))+.5*smoothstep(-.18,-.58,vP.y+.14*(grana-.5)); brina=clamp(brina*(.55+.6*n3(vP*27.)),0.,1.);
      float sole=pow(max(0.,dot(r,SOLE)),190.)*2.6+pow(max(0.,dot(r,SOLE)),16.)*.16, dietro=pow(max(0.,dot(-v,SOLE)),3.)*.35;
      float lampo=pow(max(0.,1.-abs(fract((vP.x+vP.y+vP.z)*.35-uT*.28)-.5)*10.),2.);
      vec3 dentro=mix(vec3(.10,.42,.78),vec3(.42,.80,.98),clamp(.5+vP.y*.8+dietro,0.,1.));
      vec3 c=mix(dentro,cielo,f); c=mix(c,vec3(.86,.94,1.),crepa*.75+bolle*.55); c=mix(c,vec3(.90,.95,1.),brina*.85)+sole+lampo*.38;
      gl_FragColor=vec4(c,clamp(.30+f*.62+crepa*.42+bolle*.35+brina*.62+sole+lampo*.3,0.,.97));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })
/** Il piede di neve pressata sotto una cosa posata sulla pista (segue la pendenza da sé). */
export function formaPiede(r = 0.75) { const B = new Banco(1); B.cumulo(0, 0, r, 0.09, 0.3, 2); return B.forma() }

/** Il telaio delle Folate: salsicciotti di gomma imbullonati agli angoli, picchetti, neve che ci si è accumulata. */
export function formaTelaio(largo, lungo) {
  const B = new Banco(2), w = largo / 2, l = lungo / 2, giallo = '#d9a21c'
  for (const q of [-1, 1]) {
    B.con('#1a2430', 'gomma', 0.4); for (const [a, b] of [[[q * w, 0.075, -l + 0.12], [q * w, 0.075, l - 0.12]], [[-w + 0.12, 0.075, q * l], [w - 0.12, 0.075, q * l]]]) { B.tubo([a, b], 0.085, 14); const n = 5; for (let k = 1; k < n; k++) { const t = k / n, p = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); B.con(k % 2 ? '#e9e7df' : giallo, 'rifrangente', 0.3).qui(p, a[0] === b[0] ? [PI / 2, 0, 0] : [0, 0, PI / 2], () => B.tornio([[0.0862, -0.055], [0.0885, -0.05], [0.0885, 0.05], [0.0862, 0.055]], 14)); B.con('#1a2430', 'gomma', 0.4) } }
    for (const r of [-1, 1]) { const x = q * w, z = r * l; B.con(giallo, 'vernice', 0.5).scatola([0.30, 0.16, 0.30], [x, 0.085, z], null, 0.05); B.con('#8b9297', 'zinco', 0.3).tornio([[0.045, 0], [0.045, 0.012], [0.022, 0.016], [0.022, 0.035], [0, 0.038]], 10, [x, 0.165, z]); B.con('#e4eaf4', 'neve').griglia(16, 6, (u, v) => { const a = u * PI2, k = 0.02 + 0.98 * v, R = 0.40 * k * (1 + 0.16 * Math.sin(a * 3 + q + r * 2)); return [x + q * 0.13 + Math.cos(a) * R, 0.115 * (1 - k * k) * (0.85 + 0.2 * Math.sin(a * 2 + q)) - 0.02 * k, z + r * 0.13 + Math.sin(a) * R] }, { giro: true, metri: [0.8, 0.4] }) }
  }
  // la neve soffiata contro i lati
  B.con('#e4eaf4', 'neve'); for (const q of [-1, 1]) B.griglia(4, 26, (u, v) => { const z = (v - 0.5) * (lungo + 0.2), k = 0.55 + 0.45 * Math.sin(v * 17 + q * 2) * Math.sin(v * 7); return [q * (w + 0.06 + u * (0.22 + 0.10 * k)), (0.10 * k) * (1 - u) ** 1.6 - 0.02 * u, z] }, { rovescia: q > 0, metri: [0.4, lungo] })
  return B.forma()
}
/** La manica a vento, dritta sul suo palo: cinque anelli di stoffa che sbattono, soffia verso +z. */
export function formaManica() {
  const B = new Banco(2), alto = 2.75; B.con('#cdd3d8', 'alluminio', 0.15).tubo([[0, -0.4, 0], [0, 1.45, 0], [0, alto + 0.12, 0]], (t) => 0.027 - 0.006 * t, 10); B.con('#8b9297', 'zinco').tornio([[0.03, 1.3], [0.034, 1.305], [0.034, 1.36], [0.024, 1.365]], 12); B.con('#23262a', 'gomma').tornio([[0.024, 0], [0.03, 0.01], [0.02, 0.05], [0, 0.055]], 10, [0, alto + 0.12, 0])
  B.con('#23262a', 'zinco'); B.anello(0.205, 0.011, [0, alto, 0.10], null, 26, 7); for (const a of [0.6, 2.54, 4.71]) B.tubo([[0.02 * Math.cos(a), alto + 0.02 * Math.sin(a), 0], [0.205 * Math.cos(a), alto + 0.205 * Math.sin(a), 0.10]], 0.006, 5)
  const L = 1.5, vento = (x, y, z) => { const k = Math.max(0, (z - 0.1) / L); return [0.17 * k * k, 0.09 * k * k, 0, 0.6 - k * 0.24] }
  for (let j = 0; j < 5; j++) B.con(j % 2 ? '#ece9e0' : '#6a35d8', 'tessuto', 0, { vento }).griglia(22, 5, (u, v) => { const a = u * PI2, t = (j + v) / 5, r = 0.205 - 0.115 * t - 0.006 * Math.cos(v * PI2) * (1 - t) + 0.006 * Math.sin(a * 5 + t * 9) * t; return [Math.cos(a) * r, alto - 0.20 * t * t + Math.sin(a) * r * (1 - 0.12 * t), 0.10 + t * L] }, { giro: true, metri: [1.2, 0.3] })
  B.con('#d9541a', 'tessuto', 0, { vento: (x, y) => { const k = Math.max(0, 1.33 - y) / 0.42; return [0.05 * k, 0, 0.1 * k, 0.4] } }).griglia(2, 5, (u, v) => [0.028 + 0.02 * Math.sin(v * 5), 1.33 - v * 0.42, (u - 0.5) * 0.05], { metri: [0.05, 0.4] }); B.cumulo(0, 0, 0.36, 0.09, 0.03, 5); return B.forma()
}

/** I pezzi del pupazzo di neve, ognuno col suo posto: quando ci vai dentro volano via separati. Guarda verso +z. */
export function formaPupazzo() {
  const fa = (f) => { const B = new Banco(2); f(B); return B.forma() }, carbone = (B, x, y, z, r) => { B.con('#1a1b1e', 'gomma'); uovo(B, [x, y, z], [r, r * 0.92, r * 0.8], 0.5, x * 40 + y * 31, 9, 7) }
  const palla = (B, r, s) => { B.con('#e9eef7', 'neve'); uovo(B, [0, 0, 0], [r, r * 0.95, r], 0.085, s, 40, 26) }
  const lana = (B, c, R, r, y, g, z = 0) => { B.con(c, 'tessuto'); B.qui([0, y, z], [PI / 2 + g, 0, 0], () => B.tubo(Array.from({ length: 33 }, (_, i) => [Math.cos(i / 32 * PI2) * R, Math.sin(i / 32 * PI2) * R, 0.012 * Math.sin(i / 32 * PI2 * 3)]), (t) => r * (1 + 0.05 * Math.sin(t * PI2 * 26)), 12, { tappi: false })) }
  const base = fa((B) => { palla(B, 0.52, 1); B.con('#e4eaf4', 'neve').griglia(26, 5, (u, v) => { const a = u * PI2, R = 0.30 + v * (0.42 + 0.09 * Math.sin(a * 3)); return [Math.cos(a) * R, -0.38 + 0.13 * (1 - v) ** 1.5 - 0.09 * v, Math.sin(a) * R] }, { giro: true, metri: [2, 0.5] }) })
  const petto = fa((B) => { palla(B, 0.37, 2); carbone(B, 0.01, 0.16, 0.335, 0.034); carbone(B, -0.006, 0.02, 0.372, 0.036); carbone(B, 0.006, -0.12, 0.35, 0.034) })
  const testa = fa((B) => {
    palla(B, 0.26, 3); carbone(B, -0.088, 0.055, 0.236, 0.034); carbone(B, 0.09, 0.062, 0.234, 0.032); for (const k of [-2, -1, 0, 1, 2]) carbone(B, k * 0.044, -0.1 + k * k * 0.012, 0.236 - k * k * 0.007, 0.0165)
    B.con('#d8621c', 'liscio').tubo(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [0.02 * t * t, -0.005 - 0.03 * t * t, 0.22 + 0.32 * t] }), (t) => 0.043 * (1 - t) ** 0.75 * (1 + 0.05 * Math.sin(t * 41)) + 0.003, 14)
    // il berretto di lana a coste, il risvolto e il pon pon
    B.qui([0, 0.10, -0.02], [-0.16, 0, 0.09], () => {
      B.con('#1d4f9c', 'tessuto').griglia(72, 12, (u, v) => { const a = u * PI2, t = v * PI / 2, r = 0.247 * Math.cos(t) ** 0.8 * (1 + 0.022 * Math.sin(a * 24)); return [Math.cos(a) * r, 0.05 + 0.27 * Math.sin(t), Math.sin(a) * r] }, { giro: true, rovescia: true, metri: [1.5, 0.4] })
      B.con('#ece9e0', 'tessuto').griglia(72, 8, (u, v) => { const a = u * PI2, t = v * PI2, r = 0.252 + 0.028 * Math.cos(t) + 0.006 * Math.sin(a * 24); return [Math.cos(a) * r, 0.045 + 0.05 * Math.sin(t), Math.sin(a) * r] }, { giro: true, metri: [1.5, 0.2] })
      B.con('#ece9e0', 'tessuto'); uovo(B, [0, 0.36, 0], [0.078, 0.074, 0.078], 0.35, 6, 20, 14); for (let k = 0; k < 60; k++) { const a = k * 2.399, t = Math.acos(1 - 2 * (k + 0.5) / 60), d = [Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)]; B.tubo([[d[0] * 0.06, 0.36 + d[1] * 0.06, d[2] * 0.06], [d[0] * 0.103, 0.36 + d[1] * 0.1, d[2] * 0.103]], (q) => 0.010 - 0.006 * q, 4) }
      B.con(NEVE, 'neve').griglia(14, 5, (u, v) => { const a = u * PI2, r = 0.17 * v; return [Math.cos(a) * r - 0.05, 0.05 + 0.27 * Math.sqrt(Math.max(0, 1 - ((Math.hypot(Math.cos(a) * r - 0.05, Math.sin(a) * r)) / 0.25) ** 2)) + 0.022 * (1 - v * v) - 0.008 * v, Math.sin(a) * r] }, { giro: true, metri: [0.4, 0.2] })
    })
  })
  const sciarpa = fa((B) => { lana(B, '#a81d2a', 0.215, 0.062, 0, 0.06); const lembo = (x, L, g) => B.qui([x, -0.01, 0.245], [-0.52, 0.2 * g, 0.1 * g], () => { for (const [c, a, b] of [['#a81d2a', 0, 0.62], ['#ece9e0', 0.62, 0.70], ['#a81d2a', 0.70, 0.80], ['#ece9e0', 0.80, 0.88], ['#a81d2a', 0.88, 1]]) B.con(c, 'tessuto').griglia(12, 4, (u, v) => { const t = u * PI2, w = 0.068 * (1 + 0.12 * Math.sin((a + v) * 6)); return [Math.cos(t) * w, -(a + (b - a) * v) * L, Math.sin(t) * 0.022 + 0.012 * Math.sin((a + (b - a) * v) * 7)] }, { giro: true, metri: [0.3, (b - a) * L] }); for (let k = 0; k < 8; k++) B.tubo([[-0.058 + k * 0.0166, -L + 0.005, 0], [-0.062 + k * 0.0176, -L - 0.055, 0.008 * Math.sin(k * 3)]], 0.005, 4) }); lembo(0.12, 0.42, 1); })
  const braccio = (l) => fa((B) => {
    B.con('#5b4632', 'legno').curvo([[-l * 0.08, -0.03, 0], [l * 0.18, 0.08, 0.02], [l * 0.36, 0.14, -0.01], [l * 0.62, 0.26, 0.03]], (t) => 0.027 - 0.012 * t, 8, 4); B.curvo([[l * 0.34, 0.135, 0], [l * 0.42, 0.27, 0.03], [l * 0.45, 0.38, 0.02]], (t) => 0.014 - 0.007 * t, 6, 3); B.curvo([[l * 0.46, 0.185, 0], [l * 0.55, 0.15, 0.05], [l * 0.63, 0.10, 0.06]], (t) => 0.011 - 0.006 * t, 6, 3); B.con(NEVE, 'neve'); uovo(B, [l * 0.27, 0.133, 0.008], [0.075, 0.014, 0.022], 0.3, 3, 12, 7)
    B.con('#a81d2a', 'tessuto'); B.qui([l * 0.65, 0.28, 0.03], [0, 0, l * 0.4 - 0.2 * l], () => { uovo(B, [0, 0.03, 0], [0.078, 0.10, 0.045], 0.08, 4, 18, 12); uovo(B, [-l * 0.07, 0.0, 0.01], [0.03, 0.055, 0.03], 0.05, 2, 12, 8); B.con('#ece9e0', 'tessuto').tornio([[0.045, -0.105], [0.058, -0.10], [0.06, -0.06], [0.05, -0.05]], 16) })
  })
  return [[base, [0, 0.44, 0]], [petto, [0, 1.1, 0]], [testa, [0, 1.57, 0]], [braccio(-1), [-0.3, 1.14, 0]], [braccio(1), [0.3, 1.14, 0]], [sciarpa, [0, 1.37, 0]]]
}
