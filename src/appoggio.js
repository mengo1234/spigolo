// Come gli edifici poggiano a terra: la neve attorno ai muri (piatta sotto, ammucchiata contro le pareti, scavata davanti
// alle porte), la scarpata che scende dove il pendio cala, i vialetti pestati e l'ombra morbida al piede dei muri.
import * as THREE from 'three'
import { cadutaAPassi } from './caduta-tetti.js'
import { materiale } from './fabbrica.js'
import { perLivello } from './qualita.js'
import { blocco } from './ciglio.js'

const PI = Math.PI, liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Quanto è fine la neve ai piedi delle cose: `fine` = metri fra due punti a ridosso dei muri, `volte` = in quante parti si può dividere al massimo un quadro; `lati` e `giri` = i cumuli attorno a pali e massi. */
export const MANTO = { fine: 0.14, volte: 4, lati: 36, giri: 9 }
perLivello(MANTO, { leggera: { fine: 0.21, volte: 2, lati: 24, giri: 7 }, media: { fine: 0.18, volte: 3, lati: 30, giri: 8 }, ultra: { fine: 0.105, volte: 5, lati: 48, giri: 12 } })
const dado = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
/** Rumore liscio da 0 a 1: le gobbe della neve, senza il passo regolare dei seni. */
const zolle = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (dado(i, j) * (1 - a) + dado(i + 1, j) * a) * (1 - b) + (dado(i, j + 1) * (1 - a) + dado(i + 1, j + 1) * a) * b }
/** Distanza (negativa dentro) da un rettangolo girato { x, z, w, d, g }: w e d sono i mezzi lati. */
export function dalMuro(r, x, z) {
  const c = Math.cos(r.g), s = Math.sin(r.g), dx = x - r.x, dz = z - r.z, u = Math.abs(dx * c - dz * s) - r.w, v = Math.abs(dx * s + dz * c) - r.d
  return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v)
}
function dalSegmento(p, x, z) {
  let m = 1e9
  for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], ux = bx - ax, uz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t)) }
  return m
}
/** La quota del terreno com'è disegnato (la maglia fine dei tasselli, 2,5 m, tagliata lungo la stessa diagonale). */
export function disegnato(ap, passo = 2.5) { // 1,25 = la maglia di quando ci si è accanto
  const noti = new Map(), nodo = (i, j) => { const k = i * 65536 + j; let h = noti.get(k); if (h === undefined) noti.set(k, (h = ap.altezza(ap.min[0] + i * passo, ap.min[1] + j * passo))); return h }
  return (x, z) => { const u = (x - ap.min[0]) / passo, v = (z - ap.min[1]) / passo, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return a + b < 1 ? nodo(i, j) * (1 - a - b) + nodo(i + 1, j) * a + nodo(i, j + 1) * b : nodo(i + 1, j + 1) * (a + b - 1) + nodo(i, j + 1) * (1 - a) + nodo(i + 1, j) * (1 - b) }
}
/** Lo stesso manto del terreno, con l'ombra ai piedi dei muri nei vertici e i bordi che sfumano. */
export function neveAttorno(ap) {
  if (ap.matAttorno) return ap.matAttorno
  const m = ap.materialeNeve(); m.vertexColors = true; m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2
  // nella neve portata dal vento non spuntano né sassi né erba: solo dove il manto sfuma in quello del pendio
  const prima = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { prima?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '{ float ap_=diffuseColor.a, sf_=texture2D(uRumore,vM.xz/1.9).g*.6+texture2D(uRumore,vM.zx/.47).r*.4; diffuseColor.a=clamp(ap_+(sf_-.5)*4.4*ap_*(1.-ap_),0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.86,.89),uFresca.x*.45); }\n#include <roughnessmap_fragment>') // il bordo si sfrangia, non segue i triangoli
    s.fragmentShader = s.fragmentShader.replace('float dosso=', 'float dosso=(1.-smoothstep(.3,.85,vColor.a))*').replace('float campo=', 'float campo=(1.-smoothstep(.3,.85,vColor.a))*') // e nemmeno ciuffi e pietrisco
    s.fragmentShader = s.fragmentShader.replace('if(aspro>.075){', 'aspro=0.; if(aspro>.075){') } // neve riportata: per quanto ripida, sotto non affiora roccia
  m.customProgramCacheKey = () => 'neveAttorno'; return (ap.matAttorno = m)
}

/** Il vialetto spalato: lo stesso manto, e sopra il fondo vero. Cubetti di porfido bagnati dove la pala ha raschiato, neve pestata e gelata altrove, ghiaino,
 *  orlo netto; sulle sponde i tagli della pala e le zolle. `passo` = metri di traverso, metri di lungo, mezza larghezza. */
function neveSpalata(ap) {
  if (ap.matSpalata) return ap.matSpalata
  const m = neveAttorno(ap).clone(), prima = neveAttorno(ap).onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    prima.call(m, s, r)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 passo; varying vec3 vVia;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvVia=passo;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vVia; float vh_(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float vn_(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(vh_(i),vh_(i+vec2(1,0)),f.x),mix(vh_(i+vec2(0,1)),vh_(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <lights_physical_fragment>', `{ vec2 q=vM.xz; float dv=length(vViewPosition), t=vVia.x, l=vVia.y, m=vVia.z, vic=1.-smoothstep(10.,24.,dv), n1=vn_(q*.62+3.), n2=vn_(q*2.7), n3=vn_(q*9.5), n4=vn_(q*27.);
        float giu=1.-smoothstep(-.025,.02,abs(t)-m-.02+(n2-.5)*.22+(n3-.5)*.09); // dove si cammina, con l'orlo mangiato
        // i cubetti: file sfalsate, ognuno del suo colore
        vec2 c=vec2(l,t)/.108; c.y+=.5*mod(floor(c.x),2.); c+=(vec2(vn_(c*.7),vn_(c.yx*.7+4.))-.5)*.13; vec2 ic=floor(c), fc=abs(fract(c)-.5); float fuga=smoothstep(.36,.48,max(fc.x,fc.y)+.25*fc.x*fc.y), tono=vh_(ic+1.7);
        vec3 porf=mix(mix(vec3(.115,.085,.08),vec3(.235,.165,.15),tono),vec3(.17,.165,.17),step(.7,vh_(ic+9.3)))*(.85+.3*n4); porf=mix(porf,vec3(.5,.52,.55),fuga*smoothstep(.35,.7,n2)*.8); porf*=1.-.5*fuga*vic;
        vec3 pesta=mix(vec3(.60,.625,.66),vec3(.74,.77,.815),smoothstep(.3,.7,n2*.55+n3*.45))*(.94+.12*n4);
        float raschiato=smoothstep(.5,.56,n1*.52+n2*.24+n3*.1+.24*(1.-abs(t)/m)); vec3 fondo=mix(pesta,porf,raschiato);
        vec2 gq=q*26.; float gk=vh_(floor(gq)+31.7), gr=0.; if(gk<.05+.22*smoothstep(.45,.75,vn_(q*1.4+8.))){ vec2 o=vec2(vh_(floor(gq)+3.1),vh_(floor(gq)+8.7))*.5+.25-fract(gq); gr=(1.-smoothstep(.15,.24,length(o)))*vic; } fondo=mix(fondo,mix(vec3(.2,.17,.14),vec3(.42,.38,.33),gk*5.),gr*.85);
        diffuseColor.rgb=mix(diffuseColor.rgb,fondo,giu); float ghiaccio=(1.-raschiato)*smoothstep(.6,.72,vn_(q*1.1+20.)); roughnessFactor=mix(roughnessFactor,mix(mix(.8,.3,ghiaccio),.42+.3*fuga,raschiato),giu);
        // le sponde: tagli dritti della pala, zolle, e in basso lo sporco
        float su=1.-giu, d=abs(t)-m, taglio=vn_(vec2(l*3.1,sign(t)*7.+d*1.2)), filo=1.-abs(taglio*2.-1.), zo=vn_(q*4.4+vM.y*3.)*.55+vn_(q*10.+vM.y*8.)*.3+n4*.15, rotta=1.-smoothstep(.45,1.1,d);
        diffuseColor.rgb*=1.-su*rotta*vic*(.26*(1.-smoothstep(.22,.55,zo))+.08*smoothstep(.75,1.,filo)*(1.-smoothstep(.15,.5,d))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.47,.43),su*.4*(1.-smoothstep(.0,.16,d+(n2-.5)*.15)));
        float alto=giu*(raschiato*(-.010*fuga-.006)+(1.-raschiato)*(.02*n2+.006*n3)+gr*.006)+su*rotta*(zo*.09+.07*smoothstep(.35,.65,taglio)*(1.-smoothstep(.25,.75,d)));
        if(dv<30.){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); normal=normalize(abs(det)*normal-(1.-smoothstep(14.,30.,dv))*sign(det)*(dFdx(alto)*r1+dFdy(alto)*r2)); } }
      #include <lights_physical_fragment>`)
  }
  m.customProgramCacheKey = () => 'neveSpalata'; return (ap.matSpalata = m)
}
let ZOLLE = null
/** Tutta in una volta. */
export function appoggia(...a) { const g = appoggiaAPassi(...a); let q = g.next(); while (!q.done) q = g.next(); return q.value }
/** A passi di pochi millesimi, uno per fotogramma. La neve attorno a un edificio, già nelle coordinate del mondo. `o` = { x, y, z, rot }; terra = { muri, piani, sentieri, bordo, pend }. */
export function* appoggiaAPassi(ap, o, { muri, piani = [], sentieri = [], gocce = [], soglie = [], battuti = [], bordo = 1.1, pend = 0.62, taglio = false }, { passo = 0.42, orlo = 9, cumulo = 0.42, piano = 0.0, spalati = false } = {}) {
  const G = new THREE.Group(), tutti = [...muri, ...piani], ck = Math.cos(o.rot), sk = Math.sin(o.rot), terreno = disegnato(ap), via = ap.paese?.asfalto, p = {}
  const mondo = (x, z) => [o.x + x * ck + z * sk, o.z - x * sk + z * ck]
  const sopra = 0.035 + 0.1 * Math.max(0, passo - 0.42) // fra due punti radi il terreno buca il manto: si sta un dito più su (non dov'è battuta: lì gradini e scarponi sono già alla quota giusta)
  const vx = 0.8 * ck + 0.6 * sk, vz = 0.8 * sk - 0.6 * ck // il vento di qui (lo stesso di contatti.js), nelle coordinate dell'edificio
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
  for (const r of tutti) { const c = Math.abs(Math.cos(r.g)), s = Math.abs(Math.sin(r.g)), a = r.w * c + r.d * s, b = r.w * s + r.d * c; x0 = Math.min(x0, r.x - a); x1 = Math.max(x1, r.x + a); z0 = Math.min(z0, r.z - b); z1 = Math.max(z1, r.z + b) }
  x0 -= orlo; x1 += orlo; z0 -= orlo; z1 += orlo
  const nx = Math.ceil((x1 - x0) / passo), nz = Math.ceil((z1 - z0) / passo), N = (nx + 1) * (nz + 1), P = new Float32Array(N * 3), C = new Float32Array(N * 4), D = new Float32Array(N * 3), tolto = new Uint8Array(N), I = [], Q = new Float32Array(N * 3) // Q: x e z della casa e distanza dal muro, per infittire
  const davanti = (x, z) => { let m = 0; for (const [a, b, u, v, l] of soglie) { const dx = x - a, dz = z - b, f = dx * u + dz * v; if (f < -0.7 || f > 3) continue; m = Math.max(m, (1 - liscio(l + 0.15, l + 1.7, Math.abs(dx * v - dz * u))) * (1 - liscio(1.7, 3, f))) } return m } // spalato davanti alle porte
  const inPiano = (x, z) => { let m = 0; for (const [a, b, r] of battuti) m = Math.max(m, 1 - liscio(r, r + 1.1, Math.hypot(x - a, z - b))); return m } // dove si sta fermi o è posato qualcosa
  // quanto un punto è chiuso fra i corpi: sul bordo di un muro vero metà attorno è libera; dove due corpi si toccano (il portico e la sua terrazza) no, e lì la neve non si ammucchia
  const chiuso = (x, z) => {
    const V = muri.filter((r) => dalMuro(r, x, z) < 0.9); let e = 0
    for (let k = 0; k < 12; k++) { const X = x + 0.8 * Math.cos(k * PI / 6), Z = z + 0.8 * Math.sin(k * PI / 6); let q = 1; for (const r of V) q = Math.min(q, dalMuro(r, X, Z)); e += 1 - liscio(-0.2, 0.2, q) }
    return e / 12
  }
  const forma = (x, z) => {
    const [X, Z] = mondo(x, z), h = terreno(X, Z) - o.y; let dm = 1e9, dp = 1e9; for (const r of muri) dm = Math.min(dm, dalMuro(r, x, z)); for (const r of piani) dp = Math.min(dp, dalMuro(r, x, z)); const dt = Math.min(dm, dp), dentro = liscio(-1.3, -0.45, dp) // sulle pedane la neve entra dal bordo e finisce in niente
    let ds = 1e9; for (const s of sentieri) ds = Math.min(ds, dalSegmento(s.p, x, z) - s.largo / 2)
    const vicino = dm < 4.5, grande = vicino ? zolle(X * 0.42, Z * 0.42) * 0.7 + zolle(X * 1.15 + 9, Z * 1.15) * 0.3 : 0.5, media = vicino ? zolle(X * 1.9, Z * 1.9 + 5) : 0.5, onda = 0.3 + 1.45 * liscio(0.2, 0.82, grande), pulito = Math.max(dt < 3.4 ? davanti(x, z) : 0, inPiano(x, z)), pestata = Math.max(1 - liscio(-0.1, 0.9, ds), pulito)
    let spiazzo = -1e9; for (const r of tutti) { const q = Math.max(0, dalMuro(r, x, z) - bordo); spiazzo = Math.max(spiazzo, piano + r.y - q * (r.pend ?? pend) * liscio(0, 1.4, q)) }
    // il piano dello spiazzo, poi una scarpata che raggiunge il terreno
    const base = Math.max(h, spiazzo)
    // la neve portata dal vento: dietro la casa una duna lunga che sale sul muro, davanti il vento scava un fosso e lascia una cresta più in là
    let riparo = 0; if (dm < 4.5 && dm > -0.6) { let su = 1e9; for (const r of muri) su = Math.min(su, dalMuro(r, x - vx * 1.3, z - vz * 1.3)); riparo = Math.max(-1, Math.min(1, (dm - su) / 1.3)) }
    // la spalla è tonda in alto e si spegne lunga; alta e larga cambiano lungo il muro, e contro il muro resta il dito di vuoto lasciato dal calore
    const a = Math.max(0, dm - 0.05), piega = 0.78 + 0.5 * media, duna = riparo > 0 ? (0.95 + 1.15 * riparo) * Math.exp(-((a / ((0.72 + 1.0 * riparo) * piega)) ** 1.55)) : (0.95 + 0.42 * riparo) * Math.exp(-((a / (0.62 * piega)) ** 1.45)) - 0.2 * riparo * Math.exp(-(((a - 1.5) / 0.5) ** 2))
    const colma = 2 * cumulo, monte = vicino ? colma * (1 - Math.exp(-Math.max(0, cumulo * onda * duna) / colma)) : 0, grana = vicino ? Math.max(-0.35 * monte, ((0.11 * (media - 0.5) + 0.04 * (zolle(X * 5.3, Z * 5.3) - 0.5)) * Math.exp(-a / 1.1) + 0.12 * liscio(0.7, 0.93, zolle(X * 2.7 + 31, Z * 2.7)) * Math.exp(-(((a - 0.75) / 0.6) ** 2)) /* i pezzi cascati dal tetto */) * Math.min(1, monte * 9)) - Math.min(0.055, monte * 0.4) * Math.exp(-((Math.max(0, dm) / 0.1) ** 2)) : 0
    // ai lati di chi passa resta la neve spalata, a blocchi
    const spalata = ds > 0 && ds < 1.6 && dt > -0.2 ? 0.36 * Math.exp(-(((ds - 0.55) / 0.36) ** 2)) * (0.55 + 0.45 * Math.sin(x * 2.9 + z * 1.7) * Math.sin(z * 3.3 - x * 1.1)) : 0
    const mucchio = (dm < 4.5 ? (monte + grana) * (1 - pestata) * dentro * (dm < 0.4 ? liscio(-1.2, -0.12, dm) * (1 - liscio(0.6, 0.9, chiuso(x, z))) : 1) : 0) + spalata * (1 - pulito), suStrada = dt > 0 && via?.has(Math.floor(X / 4) * 8192 + Math.floor(Z / 4)), strada = suStrada && dt > 1.5 // sulla pedana e contro il muro comanda la casa, non la strada
    const vale = Math.max(liscio(0.0, 0.07, base + mucchio - h), 1 - liscio(1.5, 3.1, dm), pestata * 0.7) * (1 - liscio(orlo - 2.2, orlo - 0.6, dt)) * dentro * liscio(-1.4, -0.35, dt)
    // dove il manto sfuma torna alla quota del terreno: rialzato ma trasparente non si vedeva, però l'ombra di contatto (occlusione dello schermo) ci tirava una riga scura
    const alza = sopra * (1 - liscio(3, 5, dt)) * (1 - pestata) * liscio(0.1, 0.75, vale)
    // sull'asfalto il mucchio cala e finisce sotto con un orlo morbido, non a denti
    return { X, Z, y: strada ? h - 0.8 : suStrada ? h + 0.12 + 0.75 * mucchio - 0.55 * liscio(0.05, 1.3, dt) - 0.3 * pestata : base + 0.02 + alza + mucchio - 0.05 * pestata, dm, dt, pestata, strada, vale }
  }
  const punto = (f, P, C, D, k) => {
    P[k * 3] = f.X; P[k * 3 + 1] = f.y + o.y - (spalati ? 0.12 * f.pestata : 0); P[k * 3 + 2] = f.Z; ap.piste.vicina(f.X, f.Z, p); D[k * 3] = p.lat; D[k * 3 + 1] = Math.max(-4, Math.min(4, p.margine)); D[k * 3 + 2] = 0
    const d = Math.max(0, f.dm), b = 1 - 0.15 * Math.exp(-d / 0.4) - 0.1 * Math.exp(-d / 0.09), q = f.pestata * 0.12; C[k * 4] = b * (1 - q); C[k * 4 + 1] = b * (1 - q * 0.93); C[k * 4 + 2] = (b * 0.98 + 0.02) * (1 - q * 0.78); C[k * 4 + 3] = Math.min(1, f.vale)
  }
  let ora = performance.now(); const basta = () => performance.now() - ora > 3
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    if (!(i % 16) && basta()) { yield; ora = performance.now() }
    let x = x0 + i * passo, z = z0 + j * passo
    if (taglio) for (const r of piani) { const q = dalMuro(r, x, z); if (q > 0 && q < passo * 1.02) { const c = Math.cos(r.g), s = Math.sin(r.g), dx = x - r.x, dz = z - r.z, u = Math.max(-r.w, Math.min(r.w, dx * c - dz * s)), v = Math.max(-r.d, Math.min(r.d, dx * s + dz * c)); x = r.x + u * c + v * s; z = r.z - u * s + v * c } } // sul ciglio di un muro la neve finisce netta
    const f = forma(x, z); punto(f, P, C, D, k); tolto[k] = f.strada || f.vale < 0.01 || f.dt < -1.4 ? 1 : 0; Q[k * 3] = x; Q[k * 3 + 1] = z; Q[k * 3 + 2] = f.strada ? 99 : f.dm
  }
  // A ridosso dei muri ogni quadro si divide in K × K: lì la neve si guarda da un metro. Sul lato di un quadro intero i punti nuovi stanno sulla sua riga: nessuna fessura.
  const K = Math.min(MANTO.volte, Math.max(1, Math.round(passo / MANTO.fine))), largo = passo > 0.8 ? 0.5 : 1.05, p1 = [], c1 = [], d1 = [], nuovi = new Map(), fitto = new Uint8Array(N), salta = new Uint8Array(N)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + nx + 1, c = b + 1, d = a + 1; if (tolto[a] && tolto[b] && tolto[c] && tolto[d]) { salta[a] = 1; continue }
    if (taglio && Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) - Math.min(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) > 1.1) { salta[a] = 1; continue }
    if (K > 1) { const m = [a, b, c, d].map((q) => Q[q * 3 + 2]), giu = Math.min(...m), su = Math.max(...m); if (giu < largo && su > -0.3 && su < 90) fitto[a] = 1 }
  }
  const pieno = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && fitto[j * (nx + 1) + i], T1 = { P: new Float32Array(3), C: new Float32Array(4), D: new Float32Array(3) }
  const nodo = (i, j, u, v) => { // u, v: 0 … K dentro il quadro i, j
    if (u === K) { i++; u = 0 } if (v === K) { j++; v = 0 } const a = j * (nx + 1) + i; if (!u && !v) return a
    const k = (j * K + v) * (nx * K + 1) + i * K + u; let n = nuovi.get(k); if (n !== undefined) return n; nuovi.set(k, (n = N + p1.length / 3))
    const s = u / K, t = v / K, d = u ? a + 1 : a, b = v ? a + nx + 1 : a, e = b + (u ? 1 : 0), W = [(1 - s) * (1 - t), s * (1 - t), (1 - s) * t, s * t], V = [a, d, b, e], mescola = (A, l, q) => A[V[0] * l + q] * W[0] + A[V[1] * l + q] * W[1] + A[V[2] * l + q] * W[2] + A[V[3] * l + q] * W[3]
    if ((!v && !(pieno(i, j) && pieno(i, j - 1))) || (!u && !(pieno(i, j) && pieno(i - 1, j)))) { for (let q = 0; q < 3; q++) { p1.push(mescola(P, 3, q)); d1.push(mescola(D, 3, q)) } for (let q = 0; q < 4; q++) c1.push(mescola(C, 4, q)) } else { punto(forma(mescola(Q, 3, 0), mescola(Q, 3, 1)), T1.P, T1.C, T1.D, 0); p1.push(...T1.P); c1.push(...T1.C); d1.push(...T1.D) }
    return n
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + nx + 1; if (salta[a]) continue; if (basta()) { yield; ora = performance.now() }
    if (!fitto[a]) { I.push(a, b, a + 1, a + 1, b, b + 1); continue }
    for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) { const A = nodo(i, j, u, v), B = nodo(i, j, u, v + 1), E = nodo(i, j, u + 1, v + 1), F = nodo(i, j, u + 1, v); I.push(A, B, F, F, B, E) }
  }
  // la riga sotto la gronda: un solco bagnato con gli orli rialzati e gelati, mai dritto
  const posata = (x, z) => { // la forma, ma alla quota della maglia com'è disegnata: dove è rada il solco sbucava a scaglie
    const f = forma(x, z), u = (x - x0) / passo, v = (z - z0) / passo, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= nx || j >= nz) return f; const a = j * (nx + 1) + i; if (fitto[a]) return f
    const s = u - i, t = v - j, A = P[a * 3 + 1], B = P[(a + nx + 1) * 3 + 1], E = P[(a + nx + 2) * 3 + 1], F = P[(a + 1) * 3 + 1]; f.y = (s + t < 1 ? A * (1 - s - t) + F * s + B * t : E * (s + t - 1) + B * (1 - s) + F * (1 - t)) - o.y; return f
  }
  const p2 = p1, c2 = c1, d2 = d1 // in coda ai punti fini
  for (const [a, b] of gocce) {
    if (b[2]) continue // quello che è venuto giù dal tetto: sotto, con cadutaAPassi
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.22)), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L; let prima = -1
    for (let i = 0; i <= n; i++) {
      if (basta()) { yield; ora = performance.now() }
      const s = L * i / n, sb = 0.07 * Math.sin(s * 1.9 + a[0]) + 0.035 * Math.sin(s * 5.3), f0 = forma(a[0] + tx * s - tz * sb, a[1] + tz * s + tx * sb), vale = f0.dt > 0.5 && !f0.strada ? Math.min(1, i / 3, (n - i) / 3) * (0.72 + 0.28 * Math.sin(s * 3.7 + a[1])) : 0
      if (vale <= 0.02) { prima = -1; continue }
      const q = N + p2.length / 3; for (const [o_, h, l, al] of [[-0.34, 0.02, 1, 0], [-0.15, 0.075, 0.97, 0.95], [-0.05, 0.028, 0.6, 1], [0.05, 0.026, 0.56, 1], [0.15, 0.07, 0.97, 0.95], [0.34, 0.02, 1, 0]]) { const u = o_ * (0.85 + 0.3 * Math.sin(s * 7.1 + o_ * 9)) + sb, f = posata(a[0] + tx * s - tz * u, a[1] + tz * s + tx * u), k = l + (1 - l) * 0.5 * (0.5 + 0.5 * Math.sin(s * 23.1)); p2.push(f.X, f.y + o.y + h, f.Z); c2.push(k * 0.97, k * 0.985, Math.min(1, k * 1.06), al * vale); ap.piste.vicina(f.X, f.Z, p); d2.push(p.lat, Math.max(-4, Math.min(4, p.margine)), 0) }
      if (prima >= 0) for (let k = 0; k < 5; k++) I.push(prima + k, prima + k + 1, q + k, prima + k + 1, q + k + 1, q + k) /* a faccia in su */; prima = q
    }
  }
  const caduta = yield* cadutaAPassi(o, gocce, forma); if (caduta) G.add(caduta)
  yield; const unisci = (A, b) => { if (!b.length) return A; const r = new Float32Array(A.length + b.length); r.set(A); r.set(b, A.length); return r }
  const g = new THREE.BufferGeometry(), pos = unisci(P, p2), nor = new Float32Array(pos.length), idx = pos.length < 196608 ? new Uint16Array(I) : new Uint32Array(I); g.setAttribute('color', new THREE.BufferAttribute(unisci(C, c2), 4)); g.setAttribute('dati', new THREE.BufferAttribute(unisci(D, d2), 3)); yield; ora = performance.now()
  for (let i = 0; i < idx.length; i += 3) { // le normali, anche loro a fettine
    if (!(i % 1536) && basta()) { yield; ora = performance.now() }
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[c] - pos[b], uy = pos[c + 1] - pos[b + 1], uz = pos[c + 2] - pos[b + 2], vx_ = pos[a] - pos[b], vy_ = pos[a + 1] - pos[b + 1], vz_ = pos[a + 2] - pos[b + 2], X = uy * vz_ - uz * vy_, Y = uz * vx_ - ux * vz_, Z = ux * vy_ - uy * vx_
    for (const q of [a, b, c]) { nor[q] += X; nor[q + 1] += Y; nor[q + 2] += Z }
  }
  for (let i = 0; i < nor.length; i += 3) { if (!(i % 3072) && basta()) { yield; ora = performance.now() } const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1))
  yield; const M = new THREE.Mesh(g, neveAttorno(ap)); M.receiveShadow = true; M.renderOrder = -1; G.add(M)
  if (sentieri.length) { const s = yield* vialettiAPassi(sentieri, (x, z) => forma(x, z).y); s.position.set(o.x, o.y, o.z); s.rotation.y = o.rot; G.add(s)
    if (spalati) { const t = yield* spalatiAPassi(ap, sentieri.filter((q) => !q.gomme), forma, o.y); if (t) G.add(t) } }
  return G
}
/** Un dosso di neve ad anelli attorno a una cosa in (x, z) di raggio r: aggiunge punti, tinte e dati di pista a P, C, D. `vento` (0–0,4) = quanta neve c'è comunque anche dalla parte riparata; `dolce` = da che punto (0–1) comincia a morire nel terreno; `orlo` = quota del bordo sul terreno: sotto zero, se no le ombre fini vedono il gradino e disegnano un arco. */
export function dosso(ap, terreno, { x, z, r, alto = 0.4, largo = 1.6, zoccolo, vento = 0, dolce = 0.7, orlo = -0.012 }, LATI, GIRI, P, C, D, p = {}) {
  const centro = terreno(x, z), giro = x * 0.7 + z * 1.3
  GIRI.forEach((t, j) => { for (let i = 0; i < LATI; i++) {
    const a = i / LATI * 6.2832, c = Math.cos(a), s = Math.sin(a), contro = 0.5 + 0.5 * (c * -0.8 + s * 0.6) // il vento da ponente ammucchia da una parte e scava dall'altra
    const R = r * 0.8 + t * largo * (0.72 + 0.5 * contro + 0.16 * Math.sin(a * 2 + giro) + 0.36 * (zolle(c * 1.7 + giro, s * 1.7 - giro) - 0.3)), X = x + c * R, Z = z + s * R
    const h = alto * (0.45 + vento + (0.75 - vento) * contro + 0.42 * (zolle(X * 1.6, Z * 1.6) - 0.5)) * Math.exp(-((t / 0.46) ** 1.7)) * (1 - liscio(dolce, 1, t)) * (1 - 0.3 * (1 - liscio(0, 0.13, t))) + (0.05 * (zolle(X * 3.1, Z * 3.1) - 0.5) + 0.022 * (zolle(X * 7.3, Z * 7.3) - 0.5)) * Math.min(1, alto * 4) * (1 - liscio(0.35, 0.9, t))
    const T = terreno(X, Z), piena = zoccolo ? centro + zoccolo[1] - Math.max(0, R - zoccolo[0]) * 0.95 - T : 0, Y = Math.max(h, piena * (1 - liscio(0.9, 1, t)))
    P.push(X, T + 0.012 + (orlo - 0.012) * t + Y, Z); const b = 1 - 0.22 * (1 - liscio(0, 0.2, t)); C.push(b, b, 0.97 * b + 0.03, Math.max(1 - liscio(0.42, 0.97, t), liscio(0.02, 0.10, Y)) * (1 - liscio(0.9, 1, t)))
    ap.piste.vicina(X, Z, p); D.push(p.lat, Math.max(-4, Math.min(4, p.margine)), 0)
  } })
}
export const anelli = (n) => Array.from({ length: n }, (_, j) => (j / (n - 1)) ** 1.35) // più fitti contro l'oggetto
/** Le due facce di ogni quadro fra gli anelli, a partire dal vertice b0. */
export function maglieDosso(I, b0, LATI, n) { for (let j = 0; j + 1 < n; j++) for (let i = 0; i < LATI; i++) { const a = b0 + j * LATI + i, b = b0 + j * LATI + (i + 1) % LATI, c = a + LATI, d = b + LATI; I.push(a, b, c, b, d, c) } }

/** Neve ammucchiata al piede delle cose: è lo stesso manto del terreno (stesso materiale, stessa trama, stessa quota), solo più alto
 *  vicino all'oggetto, e verso fuori sfuma fino a sparire. Così non c'è un bordo che lo stacca.
 *  posti: [{ x, z, r (raggio dell'oggetto), alto = .4, largo = 1.6, zoccolo: [raggio, altezza] di un basamento da coprire anche a valle, chiuso: copre il centro anche se il profilo si stringe }]. Torna una maglia per ogni zona di 200 m, da aggiungere alla scena. */
export function cumuli(ap, posti) {
  const zone = new Map(), terreno = disegnato(ap), LATI = MANTO.lati, GIRI = anelli(MANTO.giri), p = {}
  for (const q of posti) { const k = Math.floor(q.x / 200) + ',' + Math.floor(q.z / 200); if (!zone.has(k)) zone.set(k, []); zone.get(k).push(q) }
  return [...zone.values()].map((L) => {
    const P = [], C = [], D = [], I = []
    for (const q of L) {
      const { chiuso } = q, b0 = P.length / 3; dosso(ap, terreno, q, LATI, GIRI, P, C, D, p)
      // Ai piedi dei massi anche il cerchio interno può sbucare dalla roccia.
      // Chiudilo a ventaglio verso l'alto usando gli stessi vertici.
      if (chiuso) for (let i = 1; i < LATI - 1; i++) I.push(b0, b0 + i + 1, b0 + i)
      maglieDosso(I, b0, LATI, GIRI.length)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('dati', new THREE.Float32BufferAttribute(D, 3)); g.setIndex(I); g.computeVertexNormals()
    const m = new THREE.Mesh(g, neveAttorno(ap)); m.receiveShadow = true; m.renderOrder = -1; m.matrixAutoUpdate = false; g.computeBoundingSphere(); const s = g.boundingSphere; m.userData.centro = [s.center.x, s.center.z, s.radius]; return m
  })
}
/** I mucchi disegnati da chi costruisce una stazione (forma sua), rifatti col manto del terreno: stessa trama, stessa luce, bordi che sfumano. */
export function mucchi(ap, S) {
  const L = S.userData.mucchi; if (!L) return null
  const P = [], C = [], D = [], I = [], terreno = disegnato(ap, 1.25), c = Math.cos(S.rotation.y), s = Math.sin(S.rotation.y), p = {}
  for (const { n, m, punto, pieno } of L) {
    const b0 = P.length / 3, giu = [punto(0, 0), punto(0, 1), punto(1, 0)], gira = (giu[1][2] - giu[0][2]) * (giu[2][0] - giu[0][0]) - (giu[1][0] - giu[0][0]) * (giu[2][2] - giu[0][2]), g2 = [punto(n - 1, 1), punto(n - 1, 2), punto(n, 1)], verso = gira || (g2[1][2] - g2[0][2]) * (g2[2][0] - g2[0][0]) - (g2[1][0] - g2[0][0]) * (g2[2][2] - g2[0][2])
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const [x, y, z] = punto(i, j), X = S.position.x + x * c + z * s, Z = S.position.z - x * s + z * c, Y = S.position.y + y, T = terreno(X, Z), su = Y - ap.altezza(X, Z), k = pieno(i, j) // su: quanto sta sopra la neve; si riporta sul terreno disegnato, se no fra un nodo e l'altro sprofonda e si vede il taglio
      P.push(X, T + (k > 0 ? Math.max(su, 0.004) : Math.min(su, -0.012)), Z); C.push(1, 1, 1, Math.max(liscio(0.02, 0.6, k) * liscio(-0.03, 0.05, su), liscio(0, 0.13, su))); ap.piste.vicina(X, Z, p); D.push(p.lat, Math.max(-4, Math.min(4, p.margine)), 0)
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b0 + i * (m + 1) + j, b = a + 1, d = a + m + 1, e = d + 1; if (verso > 0) I.push(a, b, d, b, e, d); else I.push(a, d, b, b, d, e) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('dati', new THREE.Float32BufferAttribute(D, 3)); g.setIndex(I); g.computeVertexNormals()
  const M = new THREE.Mesh(g, neveAttorno(ap)); M.receiveShadow = true; M.renderOrder = -1; M.matrixAutoUpdate = false; delete S.userData.mucchi; return M
}
/** Scarpate sotto un muro lungo (i sostegni della strada): il terreno lì è a denti, perché fra due tornanti la maglia non ha posto per
 *  scendere. La neve li riempie: lungo il muro la quota è quella dei denti più alti, lisciata, e verso fuori torna al terreno.
 *  file: [[{ x, z, nx, nz (verso fuori), y (la strada sopra), posto (metri liberi) }]]. */
export function scarpate(ap, file) {
  const terreno = disegnato(ap), RIGHE = [-0.12, 0.35, 0.9, 1.6, 2.5, 3.6, 4.9, 6.2], p = {}
  return file.map((fila) => {
    const col = []; fila.forEach((a, k) => { const b = fila[k + 1]; for (let j = 0; j < (b ? 4 : 1); j++) { const t = j / 4, o = {}; for (const c of ['x', 'z', 'nx', 'nz', 'y', 'posto']) o[c] = b ? a[c] + (b[c] - a[c]) * t : a[c]; col.push(o) } })
    const n = col.length, P = [], C = [], D = [], I = [], quote = RIGHE.map((d) => col.map((c) => terreno(c.x + c.nx * d, c.z + c.nz * d)))
    const colma = quote.map((q) => { const alto = q.map((_, k) => { let m = -1e9; for (let j = Math.max(0, k - 3); j <= Math.min(n - 1, k + 3); j++) m = Math.max(m, q[j]); return m }); return alto.map((_, k) => { let t = 0, w = 0; for (let j = Math.max(0, k - 5); j <= Math.min(n - 1, k + 5); j++) { const g = 6 - Math.abs(j - k); t += alto[j] * g; w += g } return t / w }) })
    RIGHE.forEach((d, r) => col.forEach((c, k) => {
      const largo = Math.min(RIGHE.at(-1), c.posto), u = Math.min(1, Math.max(0, d) / largo), capo = liscio(0, 3, Math.min(k, n - 1 - k)), T = quote[r][k], X = c.x + c.nx * d, Z = c.z + c.nz * d
      const su = Math.max(0, Math.min(colma[r][k] + 0.16, c.y + 0.3) - T) * (1 - liscio(0.35, 1, u)) * capo, b = 1 - 0.16 * (1 - liscio(0, 0.9, d))
      P.push(X, T + 0.012 + su, Z); C.push(b, b, 0.86 * b + 0.14, (1 - liscio(0.7, 0.98, u)) * capo); ap.piste.vicina(X, Z, p); D.push(p.lat, Math.max(-4, Math.min(4, p.margine)), 0)
    }))
    for (let r = 0; r + 1 < RIGHE.length; r++) for (let k = 0; k + 1 < n; k++) { const a = r * n + k, b = a + 1, c = a + n, d = c + 1, v = col[k], w = col[k + 1]; if ((w.x - v.x) * v.nz - (w.z - v.z) * v.nx > 0) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('dati', new THREE.Float32BufferAttribute(D, 3)); g.setIndex(I); g.computeVertexNormals()
    let su = 0; const N = g.attributes.normal; for (let k = 0; k < N.count; k++) su += N.getY(k); if (su < 0) { for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; g.setIndex(I); g.computeVertexNormals() }
    const m = new THREE.Mesh(g, neveAttorno(ap)); m.receiveShadow = true; m.renderOrder = -1; m.matrixAutoUpdate = false; g.computeBoundingSphere(); const s = g.boundingSphere; m.userData.centro = [s.center.x, s.center.z, s.radius]; return m
  })
}
/** Il vialetto spalato: fondo battuto e grigio di ghiaia, in piano di traverso, e ai due lati la neve buttata con la pala, a mucchi. È lo stesso manto del terreno. */
/** Un vialetto spalato da solo, senza casa: `punti` del mondo, `quota(x, z)` il terreno. */
export function viottolo(ap, punti, largo, quota) { const g = spalatiAPassi(ap, [{ p: punti, largo }], (x, z) => ({ X: x, Z: z, y: quota(x, z), strada: false, dt: 9 }), 0, 0.045); let q = g.next(); while (!q.done) q = g.next(); return q.value }
function* spalatiAPassi(ap, sentieri, forma, oy, alza = 0.09) {
  const P = [], C = [], D = [], I = [], F = [], pr = {}; ZOLLE ??= [1, 2, 3].map((q) => { const g = blocco(q, 2); return [g.attributes.position.array, g.index.array] }); let ora = performance.now()
  const LUMI = [], frazione = (v) => { const n = Math.sin(v * 127.1) * 43758.5453; return n - Math.floor(n) }, bocche = sentieri.map((q) => q.p.at(-1)) // dove un vialetto entra in un altro il mucchio si apre
  for (const { p: punti, largo } of sentieri) {
    const Q = []; for (let i = 1; i < punti.length; i++) { const [a, b] = [punti[i - 1], punti[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.55)); for (let k = i === 1 ? 0 : 1; k <= n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
    for (let g = 0; g < 4; g++) for (let i = 1; i + 1 < Q.length; i++) for (const k of [0, 1]) Q[i][k] = (Q[i - 1][k] + 2 * Q[i][k] + Q[i + 1][k]) / 4
    const m = largo / 2, n = Q.length, N = Q.map((_, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] })
    let H = []; for (let i = 0; i < n; i++) { if (performance.now() - ora > 3) { yield; ora = performance.now() } let h = -1e9; for (const t of [-m, 0, m]) h = Math.max(h, forma(Q[i][0] + N[i][0] * t, Q[i][1] + N[i][1] * t).y); H.push(h) }
    for (let g = 0; g < 2; g++) H = H.map((h, i) => Math.max(h, ((H[i - 1] ?? h) + h + (H[i + 1] ?? h)) / 3))
    const b0 = P.length / 3; for (let i = 0; i < n; i++) {
      if (performance.now() - ora > 3) { yield; ora = performance.now() }
      const [x, z] = Q[i], s = i * 0.55, capo = Math.min(1, i / 2, (n - 1 - i) / 3), mosso = (l) => 0.62 + 0.24 * Math.sin(s * 1.7 + l * 2.1 + x) + 0.2 * Math.sin(s * 4.1 - l + z)
      const riga = []; for (const l of [-1, 1]) { let apre = 1; for (const b of bocche) if (b !== punti.at(-1)) apre = Math.min(apre, liscio(0.7, 1.7, Math.hypot(b[0] - x - N[i][0] * l * (m + 0.4), b[1] - z - N[i][1] * l * (m + 0.4)))); const alto = 0.4 * mosso(l) * capo * apre, e = 0.16 * Math.sin(s * 2.6 + l * 3); const L = [[m + 1.15 + e, -0.03, 0, 1], [m + 0.8 + e, alto * 0.45, 0.9, 1], [m + 0.46 + e * 0.6, alto, 1, 1], [m + 0.2 + e * 0.3, alto * 0.86, 1, 0.985], [m + 0.03, alza + 0.01, 1, 0.62], [m * 0.5, alza, 0.99, 0.5 + 0.13 * Math.sin(s * 2.3 + l * 4) * Math.sin(s * 0.9 + x)]]; riga.push(...(l < 0 ? L : L.reverse()).map((q) => [q[0] * l, ...q.slice(1)])) }
      for (const [t, dy, al, lu] of riga) {
        const f = forma(x + N[i][0] * t, z + N[i][1] * t), dentro = Math.abs(t) <= m + 0.04, k = Math.min(1, Math.max(0, (Math.abs(t) - m) / 1.1)); P.push(f.X, oy + (dentro ? H[i] : Math.max(f.y, H[i] * (1 - k) + f.y * k)) + dy, f.Z); F.push(t, s, m)
        const sasso = dentro ? 1 : 0; C.push(lu, lu * (1 - 0.035 * sasso), lu * (1 - 0.1 * sasso), al * (f.strada ? 0 : 1) * (f.dt < -0.3 ? 0 : 1) * Math.min(1, dentro ? 0.25 + capo : capo * 1.4)); ap.piste.vicina(f.X, f.Z, pr); D.push(pr.lat, Math.max(-4, Math.min(4, pr.margine)), 0)
      }
      if (i) for (let k = 0; k < 11; k++) { const a = b0 + (i - 1) * 12 + k, b = a + 12; I.push(a, a + 1, b, b, a + 1, b + 1) }
    }
    // le zolle cadute dalla pala, ai piedi delle due sponde
    const fine = P.length / 3; for (let i = 1; i + 1 < n; i++) for (const l of [-1, 1]) for (let k = 0; k < 2; k++) {
      const s = i * 7.3 + k * 31.1 + l * 5 + punti[0][0], c1 = frazione(s), c2 = frazione(s * 1.7 + 3), c3 = frazione(s * 2.9 + 1); if (c1 > 0.62) continue
      const v = b0 + i * 12 + (l < 0 ? [4, 3, 2][Math.floor(c2 * 3)] : [7, 8, 9][Math.floor(c2 * 3)]), g = 0.03 + 0.085 * c3 * c3, a = C[v * 4 + 3]; if (a < 0.75 || v >= fine) continue
      const [Z, J] = ZOLLE[Math.floor(c1 * 4.8) % 3], q0 = P.length / 3, co = Math.cos(s), se = Math.sin(s), [x, y, z] = [P[v * 3] + N[i][0] * (c1 - 0.3) * 0.2, P[v * 3 + 1] + g * 0.15, P[v * 3 + 2] + N[i][1] * (c1 - 0.3) * 0.2]
      for (let j = 0; j < Z.length; j += 3) { P.push(x + (Z[j] * co + Z[j + 2] * se) * g * 1.2, y + Z[j + 1] * g, z + (Z[j + 2] * co - Z[j] * se) * g); C.push(1, 1, 1, 1); D.push(D[v * 3], D[v * 3 + 1], 0); F.push(l * (m + 0.5), i * 0.55, m) } for (let j = 0; j < J.length; j += 3) LUMI.push([J[j] + q0, J[j + 1] + q0, J[j + 2] + q0])
    }
  }
  if (!I.length) return null
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('dati', new THREE.Float32BufferAttribute(D, 3)); g.setAttribute('passo', new THREE.Float32BufferAttribute(F, 3)); g.setIndex(I); g.computeVertexNormals(); yield
  let su = 0; const V = g.attributes.normal; for (let k = 0; k < V.count; k++) su += V.getY(k); if (su < 0) { for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; g.setIndex(I) }
  for (const q of LUMI) I.push(...q); g.setIndex(I); g.computeVertexNormals()
  const M = new THREE.Mesh(g, neveSpalata(ap)); M.receiveShadow = true; M.renderOrder = 0; return M
}
/** Nastri con le impronte, stesi sulla neve; con `gomme` sono i due solchi lisci di una macchina. */
export function vialetti(...a) { const g = vialettiAPassi(...a); let q = g.next(); while (!q.done) q = g.next(); return q.value }
function* vialettiAPassi(sentieri, quota) {
  const p = [], u = [], c = [], I = []; let ora = performance.now()
  for (const { p: punti, largo, gomme } of sentieri) {
    const Q = []
    for (let i = 1; i < punti.length; i++) { const [a, b] = [punti[i - 1], punti[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.7)); for (let k = i === 1 ? 0 : 1; k <= n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
    if (gomme) for (let giro = 0; giro < 3; giro++) for (let i = 1; i + 1 < Q.length; i++) for (const k of [0, 1]) Q[i][k] = (Q[i - 1][k] + 2 * Q[i][k] + Q[i + 1][k]) / 4 // una macchina non gira ad angolo
    for (const [fuori, w, passo] of gomme ? [[-0.74, 0.44, 90], [0.74, 0.44, 90]] : [[0, largo * 1.15, 2.4]]) {
      const b0 = p.length / 3; let s = 0
      for (const [i, [x, z]] of Q.entries()) {
        if (!(i % 6) && performance.now() - ora > 3) { yield; ora = performance.now() }
        const [ax, az] = Q[Math.max(0, i - 1)], [bx, bz] = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l; if (i) s += Math.hypot(x - Q[i - 1][0], z - Q[i - 1][1])
        for (let k = 0; k < 4; k++) { const t = (k / 3 - 0.5) * w + fuori, X = x + nx * t, Z = z + nz * t; p.push(X, quota(X, Z) + 0.03, Z); u.push(k / 3, s / passo); c.push(1, 1, 1, Math.min(1, i / 3, (Q.length - 1 - i) / 3)) }
        if (i) for (let k = 0; k < 3; k++) { const a = b0 + (i - 1) * 4 + k; I.push(a, a + 1, a + 5, a, a + 5, a + 4) }
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(I); g.computeVertexNormals()
  if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals() }
  const m = new THREE.Mesh(g, materiale('orme')); m.receiveShadow = true; m.renderOrder = 2; return m
}
/** Il punto da cui allontanarsi se (x, z) del mondo sta dentro i muri del rifugio `c` ({ p, rot, terra }). */
export function urtoMuri(c, x, z, sopra = false) { // sopra: chi è già salito sulla terrazza a piedi
  const dx = x - c.p[0], dz = z - c.p[1]; if (Math.abs(dx) > 55 || Math.abs(dz) > 55) return null
  if (!c.terra) return Math.hypot(dx, dz) < 7.5 ? c.p : null
  const k = Math.cos(c.rot), s = Math.sin(c.rot), u = dx * k - dz * s, v = dx * s + dz * k
  for (const r of c.terra.muri) {
    if ((sopra && r.terrazza) || dalMuro(r, u, v) > 0.6) continue
    const g = Math.cos(r.g), h = Math.sin(r.g), a = (u - r.x) * g - (v - r.z) * h, b = (u - r.x) * h + (v - r.z) * g, A = Math.max(0, r.w - 1.5), B = Math.max(0, r.d - 1.5), ca = Math.max(-A, Math.min(A, a)), cb = Math.max(-B, Math.min(B, b))
    const U = r.x + ca * g + cb * h, W = r.z - ca * h + cb * g; return [c.p[0] + U * k + W * s, c.p[1] - U * s + W * k]
  }
  return null
}
