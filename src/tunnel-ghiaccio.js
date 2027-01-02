// I tunnel di ghiaccio fuori pista: una duna portata dal vento con dentro una galleria azzurra. Il terreno non si buca: il fondo è costruito sopra, le pareti le tiene questo file.
// Qui la via, le forme, il ghiaccio e le regole (dove si scia, chi arriva di fianco, dove sta la telecamera). Quello che c'è dentro sta in src/tunnel-arredo.js.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { neveAttorno } from './appoggio.js'
import { nuvole, rumore } from './scultura.js'
import { vivo } from './vivo.js'
import { colpito, inVista, mazzetti } from './tunnel-colpi.js'
import { arreda } from './tunnel-arredo.js'

const { sin, cos, abs, max, min, hypot, PI, exp, sign, atan2, floor, round, sqrt } = Math
export const liscio = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lim = (x, a, b) => min(b, max(a, x))

/** I tunnel della montagna. linea: per dove si scende, da monte a valle; da, a: metri della linea coperti. */
/** Chi abita un tunnel, per nome: { riempi, passo, colpo, butta }. Si registra da solo (tunnel-cuccioli.js). */
export const OSPITI = {}
export const TUNNEL = [
  { id: 'organo', nome: 'L’Organo di Ghiaccio', linea: [[1910, 672], [1904, 659], [1899, 646], [1892, 634], [1884, 623], [1876, 611], [1868, 600]], da: 16, a: 68, sala: 42 },
]

/** Chi manda un numero rotto: si scrive nel registro con la strada che ha fatto, una volta per strada e poche in tutto. Il gioco va avanti. */
const rotte = new Set()
export function rotto(che, a, b) {
  const da = (new Error().stack ?? '').split('\n').slice(2, 9).map((r) => r.trim()).join(' < '); if (rotte.size >= 6 || rotte.has(da)) return; rotte.add(da); console.warn(`[numero rotto] tunnel ${che}(${a}, ${b}) da ${da}`)
}

/** La via al coperto: punti ogni metro, fondo liscio sopra la neve, larghezza e altezza della volta. l positivo = a sinistra di chi scende. */
export class Galleria {
  constructor(D, quota) {
    Object.assign(this, D); const c = new THREE.CatmullRomCurve3(D.linea.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 800
    const n = this.n = round(c.getLength()), v = new THREE.Vector3(); this.X = []; this.Z = []; this.T = []; this.Q = []; this.lunga = n
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, v); this.X.push(v.x); this.Z.push(v.z) }
    for (let i = 0; i <= n; i++) { const a = max(0, i - 1), b = min(n, i + 1), x = this.X[b] - this.X[a], z = this.Z[b] - this.Z[a], m = hypot(x, z) || 1; this.T.push([x / m, z / m]) }
    // il fondo passa sopra il punto più alto della neve che c'è sotto, da parete a parete, e poi si liscia
    for (let i = 0; i <= n; i++) { let q = -1e9; for (let l = -4.5; l <= 4.5; l += 1.5) { const p = this.posto(i, l); q = max(q, quota(p.x, p.z)) } this.Q.push(q + 0.16) }
    const alto = this.Q.slice(); for (let g = 0; g < 26; g++) { for (let i = 1; i < n; i++) this.Q[i] = max(alto[i] - 0.1, (this.Q[i - 1] + 2 * this.Q[i] + this.Q[i + 1]) / 4) }
    this.centro = [this.X[n >> 1], this.Z[n >> 1]]; this.raggio = n / 2 + 16
  }
  posto(s, l = 0) {
    if (!Number.isFinite(s) || !Number.isFinite(l)) { rotto('posto', s, l); s = Number.isFinite(s) ? s : 0; l = Number.isFinite(l) ? l : 0 }
    const u = lim(s, 0, this.n), i = min(this.n - 1, floor(u)), t = u - i, [ax, az] = this.T[i], [bx, bz] = this.T[i + 1]; let tx = ax + (bx - ax) * t, tz = az + (bz - az) * t; const m = hypot(tx, tz) || 1; tx /= m; tz /= m; const o = s - u
    return { x: this.X[i] + (this.X[i + 1] - this.X[i]) * t + tz * l + tx * o, z: this.Z[i] + (this.Z[i + 1] - this.Z[i]) * t - tx * l + tz * o, tx, tz }
  }
  /** Dov'è (x, z) lungo la via: { s, l } nell'oggetto dato, o null se è lontano. */
  dove(x, z, o = {}) {
    if (!(abs(x - this.centro[0]) <= this.raggio && abs(z - this.centro[1]) <= this.raggio)) { if (!Number.isFinite(x) || !Number.isFinite(z)) rotto('dove', x, z); return null }
    let D = 1e9, s = 0; for (let i = 0; i <= this.n; i += 3) { const a = x - this.X[i], b = z - this.Z[i], d = a * a + b * b; if (d < D) { D = d; s = i } }
    for (let k = 0; k < 4; k++) { const p = this.posto(s), a = x - p.x, b = z - p.z; s += a * p.tx + b * p.tz; o.l = a * p.tz - b * p.tx } if (abs(o.l) > 26) return null; o.s = s; return o
  }
  /** 1 in mezzo alla sala, 0 lontano. */
  ampio(s) { return exp(-(((s - this.sala) / 9) ** 2)) }
  mezza(s) { return 3.35 + 1.5 * this.ampio(s) + 0.22 * sin(s * 0.41 + 1) + 0.5 * (exp(-max(0, s - this.da) / 2.2) + exp(-max(0, this.a - s) / 2.2)) }
  volta(s) { return 4.35 + 1.9 * this.ampio(s) + 0.2 * sin(s * 0.33) + 0.35 * exp(-max(0, s - this.da) / 3) }
  /** Il punto della parete alto `su` metri dal fondo, dal lato k (1 sinistra, -1 destra). */
  muro(s, k, su) { let t = k > 0 ? 0.02 : 0.98, w, p; const y = this.fondo(s) + su; for (let j = 0; j < 70; j++) { p = w; w = this.parete(s, t); if (w[1] >= y) break; t += k * 0.007 } if (!p || w[1] < y || w[1] - p[1] < 1e-4) return w; const u = min(1, max(0, (y - p[1]) / (w[1] - p[1]))); return [0, 1, 2].map((i) => p[i] + (w[i] - p[i]) * u) }
  fondo(s) { const u = lim(s, 0, this.n), i = min(this.n - 1, floor(u)); return this.Q[i] + (this.Q[i + 1] - this.Q[i]) * (u - i) }
  /** Quanto il fondo costruito prende il posto della neve di sotto: sale dolce prima della bocca e muore dopo l'uscita. */
  peso(s, l) { return liscio(this.da - 9, this.da - 1, s) * (1 - liscio(this.a + 1, this.a + 10, s)) * (1 - liscio(this.mezza(s) + 0.4, this.mezza(s) + 2.6, abs(l))) }
  /** La neve che il vento ha ammucchiato ai lati delle bocche: due sponde che partono alte contro il ghiaccio e muoiono nel pendio. */
  ala(s, l, x, z) {
    const m = s < this.n / 2, fuori = max(0, m ? this.da - s : s - this.a), e = abs(l) - this.mezza(m ? this.da : this.a) - 0.15; if (e <= 0 || fuori > 11 || e > 14) return 0
    const k = (m ? 0 : 7) + (l > 0 ? 0 : 3.3), a = rumore(k + 0.3, 1.7, 4.1), n = rumore(x * 0.23 + k, 2.2, z * 0.23) - 0.5, n2 = rumore(x * 0.9, k, z * 0.9) - 0.5
    return max(0, (2.5 + 1.5 * a + 1.5 * n) * liscio(0, 2.1 + 0.9 * n, e) * (1 - liscio(1.6, 9.5 + 3.5 * a, e)) * (1 - liscio(-0.6, 6.2 + 4 * a + 3 * n, fuori)) ** 1.25 + 0.16 * n2 * liscio(0.4, 1.6, e) * (1 - liscio(5, 9, e)) * (1 - liscio(2, 7, fuori)))
  }
  dentro(s, l) { return s > this.da - 0.5 && s < this.a + 0.5 && abs(l) < this.mezza(s) + 0.6 }
  /** La volta: u lungo la via (metri), t da sinistra (0) a destra (1). Ghiaccio scavato dal vento: conche larghe, creste vive. */
  parete(s, t, fuori = 0) {
    const a = PI * t, W = this.mezza(s) + fuori, H = this.volta(s) + fuori, x = cos(a), y = max(0, sin(a)) ** 0.74, p = this.posto(s, x * W), conca = (q) => { const r = rumore(p.x * 0.42 * q, (y * 2.7 + 3) * q, p.z * 0.42 * q); return abs(r * 2 - 1) }
    const n = 0.62 * (conca(1) - 0.45) + 0.2 * (conca(2.6) - 0.45) + 0.05 * (rumore(p.x * 5, y * 14, p.z * 5) - 0.5), k = min(1, max(0.25, min(s - this.da, this.a - s) / 3)) * (fuori ? 0 : 1), q = this.posto(s, x * (W - n * k * (0.35 + 0.65 * y)))
    return [q.x, this.fondo(s) - 0.35 + y * (H + 0.35) - n * k * y * 0.75, q.z]
  }
}

// ───────── Il ghiaccio
let _trama
/** Una carta che si ripete: crepe (r), bolle (g), grana fine (b), nuvole larghe (a). */
function* trama() {
  if (_trama) return _trama
  const N = 512, D = new Uint8Array(N * N * 4), caso = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v) }, giro = (v, m) => ((v % m) + m) % m
  const val = (x, y, m, k) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), c = (a, b) => caso(giro(a, m) + k * 17, giro(b, m) + k * 31); return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v }
  const bordo = (x, y, m, k) => { const i = floor(x), j = floor(y); let a = 9, b = 9; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const u = giro(i + p, m), v = giro(j + q, m), d = hypot(i + p + caso(u + k, v) - x, j + q + caso(v, u + k + 9) - y); if (d < a) { b = a; a = d } else if (d < b) b = d } return [a, b - a] }
  for (let j = 0; j < N; j++) { if (j % 2) yield; for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, wx = 0.35 * (val(x * 8, y * 8, 8, 1) - 0.5), wy = 0.35 * (val(x * 8, y * 8, 8, 2) - 0.5), [, e1] = bordo(x * 4 + wx * 1.6, y * 4 + wy * 1.6, 4, 3), [, e2] = bordo(x * 9 + wx, y * 9 + wy, 9, 5), [b1] = bordo(x * 38, y * 38, 38, 7), [b2] = bordo(x * 71, y * 71, 71, 11), o = (j * N + i) * 4
    const viva = liscio(0.42, 0.62, val(x * 4, y * 4, 4, 4)), viva2 = liscio(0.5, 0.7, val(x * 6, y * 6, 6, 6)), bolle = liscio(0.45, 0.7, val(x * 5, y * 5, 5, 8))
    D[o] = 255 * min(1, exp(-e1 * 26) * (0.35 + 0.65 * viva) + 0.6 * exp(-e2 * 30) * viva2); D[o + 1] = 255 * min(1, (liscio(0.17, 0.02, b1) * val(x * 38, y * 38, 38, 21) + 0.6 * liscio(0.2, 0.04, b2) * val(x * 71, y * 71, 71, 22)) * bolle)
    D[o + 2] = 255 * (0.5 * val(x * 32, y * 32, 32, 9) + 0.3 * val(x * 64, y * 64, 64, 10) + 0.2 * val(x * 128, y * 128, 128, 12)); D[o + 3] = 255 * (0.55 * val(x * 4, y * 4, 4, 13) + 0.3 * val(x * 8, y * 8, 8, 14) + 0.15 * val(x * 16, y * 16, 16, 15))
  } }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return (_trama = t)
}
let _conche
/** Le conche che l'aria scava nel ghiaccio: pendenza (r, g), altezza (b), crepe che si aprono in superficie (a). */
function* conche() {
  if (_conche) return _conche
  const N = 256, C = 6, H = new Float32Array(N * N), K = new Float32Array(N * N), D = new Uint8Array(N * N * 4), caso = (a, b) => { const v = sin(a * 91.7 + b * 247.3) * 24634.6345; return v - floor(v) }, giro = (v, m) => ((v % m) + m) % m
  for (let j = 0; j < N; j++) { if (j % 4 === 0) yield; for (let i = 0; i < N; i++) { const x0 = i / N * C, y0 = j / N * C, x = x0 + 0.16 * sin(y0 * PI * 2 / 3 + 1), y = y0 + 0.16 * sin(x0 * PI * 2 / 3), a = floor(x), b = floor(y); let d1 = 9, d2 = 9; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const u = giro(a + p, C), v = giro(b + q, C), d = hypot(a + p + 0.15 + 0.7 * caso(u, v) - x, (b + q + 0.15 + 0.7 * caso(v + 13, u) - y) * 0.8) + 0.42 * caso(u + 5, v + 31); if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d } H[j * N + i] = min(1, d1 * d1 * 1.1) * (1 - 0.42 * exp(-(d2 - d1) * 8)); K[j * N + i] = exp(-(d2 - d1) * 42) * liscio(0.45, 0.7, 0.5 + 0.5 * sin(x0 * PI * 2 / 3 + 2) * sin(y0 * PI * 2 / 3)) } }
  const h = (i, j) => { const o = giro(j, N) * N + giro(i, N); return H[o] - 0.55 * K[o] }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4, k = N / C / 4; D[o] = 127.5 + 127.5 * max(-1, min(1, (h(i + 1, j) - h(i - 1, j)) * k)); D[o + 1] = 127.5 + 127.5 * max(-1, min(1, (h(i, j + 1) - h(i, j - 1)) * k)); D[o + 2] = 255 * H[j * N + i]; D[o + 3] = 255 * K[j * N + i] }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return (_conche = t)
}
/** dati: giorno che arriva fin lì, lume delle lanterne, spessore del ghiaccio (metri), brina. asse: verso della via, per i riflessi delle bocche. */
export function materialeGhiaccio(note, carta) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTr: { value: carta }, uCon: { value: _conche }, uGiorno: LUCE.uGiorno, uGrigio: LUCE.uGrigio, uSoleV: LUCE.uSoleV, uT: note.uT, uNote: note.uNote, uTu: note.uTu },
    vertexShader: 'attribute vec4 dati; attribute vec3 asse; varying vec4 vD; varying vec3 vA,vM,vN; invariant gl_Position; void main(){ vD=dati; vA=asse; vec4 w=modelMatrix*vec4(position,1.); vM=w.xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: /* glsl */`
      varying vec4 vD; varying vec3 vA,vM,vN; uniform sampler2D uTr, uCon; uniform vec4 uGiorno, uNote[8]; uniform vec3 uTu; uniform float uT,uGrigio; uniform vec3 uSoleV;
      vec3 gX,gY; // si legge solo il lato che si vede: quasi ovunque una lettura invece di tre
      vec4 lato(sampler2D t, vec3 p, vec3 w, float s, vec2 z){ vec4 c=vec4(0.); if(w.x>0.) c+=w.x*textureGrad(t,p.zy*s+z,gX.zy*s,gY.zy*s); if(w.y>0.) c+=w.y*textureGrad(t,p.xz*s+z,gX.xz*s,gY.xz*s); if(w.z>0.) c+=w.z*textureGrad(t,p.xy*s+z,gX.xy*s,gY.xy*s); return c; }
      vec4 tre(vec3 p, vec3 w, float s){ return lato(uTr,p,w,s,vec2(0.)); }
      void main(){
        vec3 n=normalize(vN), v=normalize(cameraPosition-vM), A=normalize(vec3(vA.x,0.,vA.z)); if(dot(n,v)<0.) n=-n; float dst=length(cameraPosition-vM), vic=1.-smoothstep(9.,30.,dst);
        gX=dFdx(vM); gY=dFdy(vM); vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; w=max(w-.14,0.); w/=w.x+w.y+w.z;
        vec4 lar=tre(vM,w,.052), med=tre(vM,w,.23), fin=vic>0.?tre(vM,w,.9):vec4(.05,.05,.5,.5); float brina=clamp(vD.w+(lar.a-.5)*.9+(med.b-.5)*.7,0.,1.); brina=smoothstep(.35,.85,brina);
        // la pelle: ondine fuse, più ruvida dov'è brinata
        vec3 gr=vec3(med.a-lar.a,fin.b-.5,med.b-.5); vec3 nn=normalize(n+(gr-n*dot(gr,n))*(.34+.5*brina)*mix(.45,1.,vic));
        // le conche: la parete è scavata davvero, il ghiaccio ha creste sottili e fondi scuri
        vec2 tz=vec2(lar.a-.5,lar.b-.5)*1.5; vec4 cx=vec4(.5,.5,.36,0.), cy=cx, cz=cx; if(dst<38.){ if(w.x>0.) cx=textureGrad(uCon,vM.zy*.29+tz,gX.zy*.29,gY.zy*.29); if(w.y>0.) cy=textureGrad(uCon,vM.xz*.29+tz,gX.xz*.29,gY.xz*.29); if(w.z>0.) cz=textureGrad(uCon,vM.xy*.29+tz,gX.xy*.29,gY.xy*.29); } vec4 con=cx*w.x+cy*w.y+cz*w.z; float cava=(1.-smoothstep(14.,38.,dst))*(1.-.55*brina)*(1.-.9*vA.y)*mix(.12,1.,smoothstep(.40,.60,.62*med.a+.38*lar.a));
        vec3 pend=vec3(0.,cx.g-.5,cx.r-.5)*w.x+vec3(cy.r-.5,0.,cy.g-.5)*w.y+vec3(cz.r-.5,cz.g-.5,0.)*w.z; pend-=n*dot(pend,n); nn=normalize(nn-pend*1.25*cava); if(dot(nn,v)<.02) nn=normalize(nn+v*(.04-dot(nn,v)));
        vec3 daDove=normalize(vec3(0.,.75,0.)+A*sign(dot(A,v)+1e-4)*-.8); float rilievo=(dot(nn,daDove)-dot(n,daDove))*cava, alto=(con.b-.36)*cava;
        // dentro: lo sguardo si piega ed entra nel ghiaccio; crepe d'argento e bolle a tre profondità
        vec3 rr=refract(-v,nn,.763); float giu=max(.25,-dot(rr,n)); vec3 p1=vM+rr*.10/giu, p2=vM+rr*.34/giu, p3=vM+rr*.95/giu;
        vec4 a1=vec4(.08,.05,.5,.5), a2=a1, a3=a1; if(brina<.99){ if(vic>0.) a1=tre(p1,w,.31); a2=tre(p2+3.1,w,.17); a3=tre(p3+7.7,w,.085); } // sotto la brina piena non si vede dentro
         a1.r*=a1.r; a2.r*=a2.r*1.2; a3.r*=a3.r;
        float spesso=max(.13,vD.z*(.55+.9*lar.a)-.30*alto+.25*(1.-dot(nn,v))*(1.-vA.y)); spesso*=mix(1.,.30+.95*pow(max(0.,dot(n,v)),1.3),vA.y); vec3 passa=exp(-spesso*vec3(1.95,.55,.22));
        float gio=vD.x/(1.+.55*max(0.,vD.x-.35))*uGiorno.x, sole=(1.-uGrigio)*(1.-uGiorno.w); vec3 cielo=mix(vec3(.95,.99,1.04),vec3(.40,.55,.95),uGiorno.w);
        float tremo=.88+.12*sin(uT*7.3+vM.x*.7)*sin(uT*4.1+vM.z*.6); vec3 lume=vec3(1.,.50,.17)*vD.y*tremo*mix(.62,1.5,uGiorno.w);
        vec3 luce=cielo*gio+lume*.8+vec3(.020,.045,.085);
        vec3 c=passa*luce*(.62+.7*a3.a);
        c+=luce*mix(vec3(.45,.8,1.),vec3(1.),passa.r)*(a1.r*.40*vic+a2.r*.42+a3.r*.26)*(1.-brina*.7);     // le crepe prendono la luce di taglio
        c*=max(.25,1.+1.15*rilievo+.55*alto); c=mix(c,c*vec3(.30,.42,.55),con.a*cava*.38); c+=luce*vec3(.7,.92,1.)*pow(max(0.,con.b-.55)*2.,2.)*.16*cava*max(0.,.4+rilievo*2.);
        c+=luce*vec3(.8,.95,1.)*(fin.g*.24*vic+a1.g*.30*vic+a2.g*.20)*(1.-brina*.8);                                     // bolle
        // quello che si specchia: le bocche chiare in fondo alla via, la volta azzurra, la neve sotto
        vec3 r=reflect(-v,nn); float fr=.03+.97*pow(1.-max(0.,dot(nn,v)),5.), lungo=pow(abs(dot(r,A)),5.);
        vec3 att=mix(vec3(.16,.40,.62)*(.35+gio),vec3(.92,.97,1.05)*uGiorno.x,lungo*.75)+lume*.5; att=mix(att,vec3(.70,.80,.92)*(gio+.05),smoothstep(-.1,-.7,r.y)*.6);
        c=mix(c,att,fr*(1.-.75*brina)*.85); c+=luce*pow(max(0.,dot(r,normalize(uSoleV+A*.4))),60.)*sole*1.5*(1.-brina);
        // la brina: aghi bianchi opachi, con qualche punta che brilla
        vec3 bianca=vec3(.80,.87,.95)*(luce*1.05+.02)*(.66+.5*fin.b+.12*dot(n,vec3(0.,1.,0.))+.5*rilievo+.2*alto); c=mix(c,bianca,brina*.86);
        float punta=step(.80,fin.b)*pow(max(0.,sin(dot(floor(vM*95.),vec3(12.9,78.2,37.7))+dot(v,vec3(31.,17.,23.)))),40.); c+=punta*vic*(.25+brina)*luce*2.2;
        // sotto chi scia l'ombra sta attaccata agli sci
        { vec3 q=vM-uTu; float o=exp(-dot(q.xz,q.xz)*1.7)*smoothstep(.9,.0,abs(q.y))*max(0.,n.y); c*=1.-.62*o; }
        // le note: chi suona manda un'onda di luce dentro il ghiaccio
        for(int i=0;i<8;i++){ float t=uT-uNote[i].w; if(t<0.||t>2.2) continue; float d=distance(vM,uNote[i].xyz), o=exp(-d*d*.55)*exp(-t*2.6)+.42*exp(-pow((d-t*7.)*.9,2.))*exp(-t*2.); c+=o*mix(vec3(.12,.85,1.),vec3(1.,.78,.36),.5+.5*sin(float(i)*2.4))*(.30+.9*a2.a+.8*a1.r); }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })
}

export const griglia = (nu, nv, P, verso = 1) => { const p = new Float32Array((nu + 1) * (nv + 1) * 3), I = [], W = nv + 1; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.set(P(i / nu, j / nv), (i * W + j) * 3); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (verso > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g }

/** Un campo di quote guarda in su: la neve ha una faccia sola, al rovescio da fuori non si vede. */
const insu = (g) => { const N = g.attributes.normal; let y = 0; for (let i = 0; i < N.count; i++) y += N.getY(i); if (y < 0) { const I = g.index.array; for (let t = 0; t < I.length; t += 3) { const a = I[t]; I[t] = I[t + 1]; I[t + 1] = a } g.computeVertexNormals() } g.userData.insu = true; return g }

/** Il ghiaccio a fette lungo la via, con gli stessi vertici: quelle dietro le spalle non si disegnano, e le vicine vanno per prime così coprono le altre. */
function fette(H, material, G, passo = 6) {
  const g = new THREE.Group(), P = H.attributes.position, I = H.index.array, A = G.posto(G.da), B = G.posto(G.a), L = hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, n = max(1, round(L / passo)), F = Array.from({ length: n }, () => []); g.material = material; g.matrixAutoUpdate = false
  for (let t = 0; t < I.length; t += 3) { let u = 0; for (let k = 0; k < 3; k++) u += (P.getX(I[t + k]) - A.x) * dx + (P.getZ(I[t + k]) - A.z) * dz; F[lim(floor(u / 3 / L * n), 0, n - 1)].push(I[t], I[t + 1], I[t + 2]) }
  for (const f of F) { if (!f.length) continue; const h = new THREE.BufferGeometry(), b = new THREE.Box3(), v = new THREE.Vector3(); for (const [k, a] of Object.entries(H.attributes)) h.setAttribute(k, a); h.setIndex(f); for (const i of f) b.expandByPoint(v.fromBufferAttribute(P, i)); h.boundingBox = b; h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(h, material); m.matrixAutoUpdate = false; g.add(m) }
  g.prima = -20; g.ordina = (c) => { for (const m of g.children) m.renderOrder = g.prima + min(0.9, 0.001 * m.geometry.boundingSphere.center.distanceTo(c)) } // dopo i solchi degli sci (da -31 a -26: se no bucano il pavimento), prima di bosco e pendii: quello che sta dietro il ghiaccio non si colora
  return g
}

/** Tutto un tunnel da costruire: guscio di neve, bocche, volta, fondo. */
export function* costruisci(G, M, note, quota = (x, z) => M.altezza(x, z)) { // quota: la neve com'è senza tunnel
  const g = new THREE.Group(), pezzi = [], { da, a } = G, o = {}; g.name = 'tunnel-' + G.id
  // la luce del giorno lungo la via: dalle bocche, dal ghiaccio sottile in alto, dal lucernario della sala
  const giorno = (s, y, l) => 0.92 * exp(-max(0, s - da) / 4.4) + 0.92 * exp(-max(0, a - s) / 5) + (0.10 + 0.13 * y * y) + 0.60 * exp(-(((s - G.sala) / 5.2) ** 2) - (l / 3.6) ** 2) * (0.35 + 0.65 * y) + 0.10 * G.ampio(s)
  /** Veste un pezzo di ghiaccio: la luce si calcola vertice per vertice. cosa = { spesso, brina, piu }, numeri o funzioni di (s, l, y). */
  const vesti = (h, { spesso = 1, brina = 0.15, piu = 1, lume = 0, luce, solo, tondo = 0 } = {}) => {
    const p = h.attributes.position, n = p.count, D = new Float32Array(n * 4), A = new Float32Array(n * 3), f = (q, ...x) => (typeof q === 'function' ? q(...x) : q)
    for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (!G.dove(x, z, o)) { o.s = da; o.l = 0 } const q = G.posto(o.s), alto = lim((y - G.fondo(o.s)) / G.volta(o.s), 0, 1.4); let cal = 0; for (const L of note.lumi) { const d2 = (x - L[0]) ** 2 + (y - L[1]) ** 2 + (z - L[2]) ** 2; cal += L[3] / (0.35 + d2 * 0.9) } D.set([(luce ? luce(o.s, alto, o.l) : giorno(o.s, alto, o.l)) * f(piu, o.s, o.l, alto), min(1.6, cal + f(lume, o.s, o.l, y)), f(spesso, o.s, o.l, alto), f(brina, o.s, o.l, alto)], i * 4); A.set([q.tx, tondo, q.tz], i * 3) }
    h.setAttribute('dati', new THREE.BufferAttribute(D, 4)); h.setAttribute('asse', new THREE.BufferAttribute(A, 3)); if (h.attributes.uv) h.deleteAttribute('uv'); if (!solo) pezzi.push(h); return h
  }
  const S = arreda.prepara(G, note); yield
  const nS = round((a - da) / 0.36), nT = 54, vicinoBocca = (s) => exp(-max(0, min(s - da, a - s)) / 2.4)
  { const t = griglia(nS, nT, (u, t) => G.parete(da + (a - da) * u, t)); yield; vesti(t, { spesso: (s, l, y) => 0.95 + 1.1 * (1 - y) + 0.5 * sin(s * 0.23) - 0.55 * exp(-(((s - G.sala) / 4.5) ** 2)) * y, brina: (s, l, y) => 0.03 + 0.5 * vicinoBocca(s) + 0.45 * liscio(0.22, 0.02, y) }) } yield
  // il fondo: neve portata dentro dal vento e pressata, che risale contro le pareti
  const s0 = da + 0.05, s1 = a - 0.05, nN = round((s1 - s0) / 0.42)
  { const h = griglia(nN, 22, (u, t) => { const s = s0 + (s1 - s0) * u, W = G.mezza(s) + 0.25, l = (0.5 - t) * 2 * W, p = G.posto(s, l), e = abs(l) / W, k = G.peso(s, 0), sotto = quota(p.x, p.z); return [p.x, max(sotto - (1 - k) * 0.12, G.fondo(s) * k + sotto * (1 - k) - (1 - k) * 0.12) - 0.012 + k * (0.5 * liscio(0.76, 1.02, e) ** 1.4 + 0.02 * (nuvole(p.x * 0.8, p.z * 0.8, 2, 3) - 0.5)), p.z] })
    vesti(h, { spesso: 0.2, brina: (s) => 1.25, luce: (s, y, l) => lim(giorno(s, 0.6, l) * 1.05, 0, 1.0) * (1 - 0.42 * liscio(0.62, 1, abs(l) / G.mezza(s))) }) } yield
  // ───── fuori: la duna. Un campo di quote sopra la via, che muore nella neve ai lati
  const colmo = (s) => G.volta(s) + 1.3 + 0.5 * sin(s * 0.17 + 0.6), viso = (s, l) => { const q = max(0, abs(l) - G.mezza(s) * 0.7); return 0.10 * q * q }
  const largo = (s, l = 0) => G.mezza(s) + 11.5 + 5 * (rumore(s * 0.09, l > 0 ? 1.3 : 8.6, 0.5) - 0.5) + 1.5 * liscio(0, 14, min(s - da, a - s))
  const duna = (s, l) => { const W = largo(s, l), e = abs(l) / W, K = G.mezza(s) + 0.75, p = G.posto(s, l), n = nuvole(p.x * 0.16, p.z * 0.16, 1, 4) - 0.5, spalla = abs(l) < K ? 1 - 0.13 * (abs(l) / K) ** 2.6 : 0.87 * (1 - lim((abs(l) - K) / (W - K), 0, 1)) ** (1.75 + 0.5 * n); 
    const cala = 1 - liscio(K + 0.4, K + 5.5 + 2 * n, abs(l)) * (1 - liscio(0.5, 9 + 3 * n, min(s - da, a - s))) // ai lati delle bocche la gobba scende fino al pendio, senza gradino
    return { p, h: e >= 1 ? 0 : cala * (spalla * (colmo(s) + n * 2.1) + 0.9 * n * (1 - e) * liscio(0, 0.5, e)), e } }
  const cima = (s, l) => { const { p, h, e } = duna(s, l), sotto = quota(p.x, p.z), base = min(G.fondo(s), sotto + 0.5); return [p.x, max(sotto, sotto * liscio(0.6, 1, e) + base * (1 - liscio(0.6, 1, e)) + h) - 0.12 * liscio(0.86, 1, e), p.z] }
  const lungo = (u, l) => { const i0 = da + viso(da, l), i1 = a - viso(a, l); return i0 + (i1 - i0) * u }
  // la neve vera: quella della montagna, con i bordi che sfumano. sfuma(i) = quanto si vede il vertice i
  const mat = M.materialeNeve ? neveAttorno(M) : (neveFinta ??= new THREE.MeshStandardMaterial({ color: '#e4ebf5', roughness: 0.8, vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, side: THREE.DoubleSide }))
  const nevica = (h, sfuma) => { const n = h.attributes.position.count, C = new Float32Array(n * 4), DT = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C.set([1, 1, 1, sfuma(i)], i * 4); DT.set([20, -6, 0], i * 3) } h.setAttribute('color', new THREE.BufferAttribute(C, 4)); h.setAttribute('dati', new THREE.BufferAttribute(DT, 3)); h.setAttribute('gobba', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = new THREE.Mesh(h, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m); return m }
  // davanti alle bocche: la rampa di neve muore ai lati nella montagna ed entra un poco nella galleria
  for (const [q0, q1] of [[da - 9.4, da + 3.2], [a - 2.6, a + 10.4]]) { const nU = 34, nV = 30, W = (s) => G.mezza(s) + 0.2 + 3 * (s < da ? liscio(da, da - 1.6, s) : s > a ? liscio(a, a + 1.6, s) : 0), S1 = (u) => q0 + (q1 - q0) * u
    nevica(insu(griglia(nU, nV, (u, t) => { const s = S1(u), w = W(s), l = (0.5 - t) * 2 * w, p = G.posto(s, l), k = G.peso(s, l), sotto = quota(p.x, p.z), e = abs(l) / G.mezza(s), dentro = s > da && s < a ? 1 : 0; return [p.x, sotto + max(0, G.fondo(s) - sotto) * k + 0.006 + dentro * 0.5 * liscio(0.76, 1.02, e) ** 1.4, p.z] })), (i) => { const u = floor(i / (nV + 1)) / nU, e = abs((0.5 - (i % (nV + 1)) / nV) * 2), s = S1(u), fuori = s < da + 0.3 || s > a - 0.3, n = nuvole(u * 7, e * 5, q0, 3) - 0.5; return (fuori ? 1 - liscio(0.72, 1, e + 0.25 * n) : 1) * liscio(0, 0.22, u + 0.1 * n) * liscio(1, 0.78, u + 0.1 * n) }); yield }
  // le sponde: la neve soffiata contro la bocca, un campo di quote che copre i piedi del ghiaccio
  for (const v of [-1, 1]) for (const k of [-1, 1]) { const nU = 40, nV = 34, s9 = v < 0 ? da : a, m0 = G.mezza(s9) - 0.35, q0 = v < 0 ? da - 11.5 : a - 6, q1 = v < 0 ? da + 6 : a + 11.5
    nevica(insu(griglia(nU, nV, (u, t) => { const s = q0 + (q1 - q0) * u, l = k * (m0 + 14.6 * t ** 1.35), p = G.posto(s, l), h = G.ala(s, l, p.x, p.z) * (v < 0 ? 1 - liscio(da + 0.6, da + 5.6, s) : liscio(a - 5.6, a - 0.6, s)), sotto = quota(p.x, p.z), w = G.peso(s, l); return [p.x, sotto + max(0, G.fondo(s) - sotto) * w + h - 0.10 * (1 - liscio(0, 0.12, h)), p.z] })), (i) => { const t = (i % (nV + 1)) / nV, u = floor(i / (nV + 1)) / nU; return liscio(0, 0.06, u) * liscio(1, 0.94, u) * liscio(1, 0.9, t) }); yield }
  { const nU = round((a - da) / 0.8), nV = 84, h = insu(griglia(nU, nV, (u, t) => { const x = (0.5 - t) * 2, l0 = sign(x) * abs(x) ** 1.15, W = largo(da + (a - da) * u, l0), l = l0 * W; return cima(lungo(u, l), l) }))
    g.userData.duna = nevica(h, (i) => 1 - liscio(0.88, 1, abs((0.5 - (i % (nV + 1)) / nV) * 2))) } yield
  // le bocche: ghiaccio vivo a strati fra la volta e la neve, più spesso in alto, con il labbro che sporge
  for (const [s, v] of [[da, -1], [a, 1]]) {
    const faccia = (k, t) => { const A = G.parete(s, t), x = cos(PI * t), l = sign(x) * abs(x) ** 0.8 * largo(s, x) * 0.985, B = cima(v < 0 ? s + viso(s, l) : s - viso(s, l), l), P = G.posto(s), n = nuvole(A[0] * 0.7 + k * 3, A[1] * 0.7, A[2] * 0.7, 4) - 0.5, y = sin(PI * t), gonfia = v * (sin(PI * min(1, k * 1.02)) * (0.34 + 0.5 * y + 1.1 * n) + 0.10 * sin(k * 26 + n * 7) * sin(PI * k)); return [A[0] + (B[0] - A[0]) * k + P.tx * gonfia, A[1] + (B[1] - A[1]) * k - (k > 0.99 ? 0.03 : 0), A[2] + (B[2] - A[2]) * k + P.tz * gonfia] }, h = griglia(14, 96, faccia, v); yield
    // la cornice: la neve della duna scavalca il ghiaccio e pende sulla bocca, a lingue; ai lati scende fino a terra
    const scende = (t) => { const y = sin(PI * t), n = nuvole(t * 9 + s, 3, v, 3) - 0.5; return lim(0.30 + 0.34 * liscio(0.62, 0.1, y) + 0.75 * n, 0.12, 0.66) }
    nevica(griglia(12, 110, (u, t) => { const c = faccia(1 - scende(t) * u, t), P = G.posto(s), n = nuvole(c[0] * 1.3, c[1] * 1.3, c[2] * 1.3, 3) - 0.5, o = v * (u < 0.02 ? 0 : (0.10 + 0.34 * sin(PI * min(1, u * 0.86 + 0.08)) + 0.22 * n) * (1 - liscio(0.86, 1, u) * 1.35)), giu = 0.16 * sin(PI * u) * sin(PI * t); return [c[0] + P.tx * o, c[1] - giu * liscio(0.6, 1, u) + 0.12 * sin(PI * u), c[2] + P.tz * o] }, -v), (i) => { const t = (i % 111) / 110, u = floor(i / 111) / 12; return liscio(0.015, 0.09, t) * liscio(0.985, 0.91, t) * (1 - 0.9 * liscio(0.86, 1, u)) }); yield
    vesti(h, { luce: (q, y) => 0.62 + 0.3 * y, spesso: (q, l, y) => 0.75 + 0.7 * (1 - y), brina: (q, l, y) => 1.1 * liscio(1.5, 0.1, y * G.volta(s) - G.ala(s, l, G.posto(s, l).x, G.posto(s, l).z)) + 0.14 + 0.5 * liscio(0.95, 1.22, y) + 0.6 * liscio(0.3, 0.02, y) + 0.5 * liscio(3.6, 6, abs(l)) }) } yield
  const fuori = new Set(g.children); yield* arreda.riempi({ G, g, vesti, S, note, giorno, quota }); if (OSPITI[G.id]) yield* OSPITI[G.id].riempi({ G, g, S, M })
  { const b = new THREE.Box3(), sf = new THREE.Sphere(), geodi = new Set(S.geodi.map((e) => e.m)); S.arredi = g.children.filter((m) => !fuori.has(m) && !geodi.has(m)).map((m) => { m.updateMatrixWorld(true); b.setFromObject(m).getBoundingSphere(sf); return { m, x: sf.center.x, y: sf.center.y, z: sf.center.z, r: hypot(sf.center.x - G.centro[0], sf.center.z - G.centro[1]) > G.raggio ? 99 /* le fiammelle si mettono al posto da sole */ : sf.radius } }); S.punti = []; for (let s = da + 1.5; s < a - 1; s += 6) { const p = G.posto(s); S.punti.push([p.x, G.fondo(s) + 1.6, p.z]) } }
  // un pezzo solo per tutto il ghiaccio
  const tot = pezzi.reduce((q, h) => q + h.attributes.position.count, 0), H = new THREE.BufferGeometry(), I = []; let base = 0; for (const [n, k] of [['position', 3], ['normal', 3], ['dati', 4], ['asse', 3]]) { const A = new Float32Array(tot * k); let i = 0; for (const h of pezzi) { A.set(h.attributes[n].array, i); i += h.attributes[n].array.length } H.setAttribute(n, new THREE.BufferAttribute(A, k)) }
  for (const h of pezzi) { const n = h.attributes.position.count; if (h.index) for (const i of h.index.array) I.push(i + base); else for (let i = 0; i < n; i++) I.push(i + base); base += n; h.dispose() } H.setIndex(I)
  yield* conche(); const m = fette(H, materialeGhiaccio(note, yield* trama()), G); g.add(m)
  yield; for (const f of m.children) { mazzetti(f.geometry); yield } mazzetti(g.userData.duna.geometry)
  g.userData.ghiaccio = m; for (const e of S.geodi) e.m.material = m.material; return Object.assign(S, { g })
}
let neveFinta = null

/** Tutti i tunnel della montagna, dentro la regia: si costruiscono un pezzo per fotogramma quando ci si avvicina. */
export class Tunnel {
  constructor(R, lista = TUNNEL) {
    this.R = R; const { M } = R, prima = this.prima = M.altezza.bind(M), urto = M.urto.bind(M), o = {}; this.uT = { value: 0 }; this.t = 0
    this.lista = lista.map((D) => ({ G: new Galleria(D, prima), stato: 'lontano', note: { uT: this.uT, uNote: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, -99)) }, uTu: { value: new THREE.Vector3(0, -999, 0) }, lumi: [], prossima: 0 } }))
    M.altezza = (x, z) => { const h = prima(x, z); for (const { G } of this.lista) { const q = G.dove(x, z, o); if (!q) continue; const k = G.peso(q.s, q.l), su = q.s < G.da + 0.4 || q.s > G.a - 0.4 ? G.ala(q.s, q.l, x, z) : 0; return k > 0 ? h + max(0, G.fondo(q.s) - h) * k + su : h + su } return h }
    this.zitto = vivo.su('sparo', (e) => { for (const T of this.lista) if (T.S && T.qui) { arreda.colpo(this, T, e); if (e.da === 'tu') OSPITI[T.G.id]?.colpo(this, T, e) } })
    // dentro la neve è pesta, un velo sul ghiaccio: non ci si affonda (il pavimento non si scava, e taglierebbe le gambe). Alle bocche passa piano alla fresca
    const battuto = M.battuto?.bind(M); M.battuto = (x, z) => { const h = battuto?.(x, z) ?? 0; for (const { G } of this.lista) { const q = G.dove(x, z, o); if (q && abs(q.l) < G.mezza(lim(q.s, G.da, G.a)) + 1) return max(h, liscio(G.da - 5, G.da - 1, q.s) * liscio(G.a + 5, G.a + 1, q.s)) } return h }
    // chi arriva di fianco trova una duna dura, non ci passa attraverso
    M.urto = (x, z) => { for (const { G, S } of this.lista) { const q = G.dove(x, z, o); if (!q || q.s < G.da + 0.4 || q.s > G.a - 0.4) continue; const C = S?.colonna; if (C && hypot(x - C.x, z - C.z) < C.r + 0.3) return [C.x, C.z]; const W = G.mezza(q.s), l = abs(q.l); if (l > W + 0.7 && l < W + 3.4) { const p = G.posto(q.s, sign(q.l) * (l - 1.5)); return [p.x, p.z] } } return urto(x, z) }
  }
  /** La neve riportata (manto.js) è la cima che si vede dall'alto: sotto la volta sarebbe il tetto, e solchi e impronte salirebbero fin lassù. */
  sottoIlTetto() {
    const N = this.R.M.nevicata; if (N?.sotto && this.nevica !== N) { this.nevica = N; const sotto = N.sotto.bind(N), o = {}; N.sotto = (x, z, ...a) => { for (const { G } of this.lista) { const q = G.dove(x, z, o); if (q && G.dentro(q.s, q.l)) return 0 } return sotto(x, z, ...a) } } // e la neve appena caduta resta fuori
    const M = this.R.M.manto; if (!M || this.manto === M) return; this.manto = M; const quota = M.quota.bind(M), o = {}
    M.quota = (x, z) => { for (const { G, S } of this.lista) { if (!S) continue; const q = G.dove(x, z, o); if (q && q.s > G.da - 11 && q.s < G.a + 11 && (abs(q.l) < G.mezza(q.s) + 1.2 || q.s < G.da + 0.4 || q.s > G.a - 0.4)) { M.tinta = 0; return -1e9 } } return quota(x, z) }
  }
  /** Quello che resta salvato: premi presi una volta sola. */
  preso(id, cosa) { return !!this.R.A?.record?.tunnel?.[id]?.[cosa] }
  segna(id, cosa) { const A = this.R.A; if (!A?.record) return; ((A.record.tunnel ??= {})[id] ??= {})[cosa] = 1; A.salva?.() }
  /** In che tunnel è (x, z), se è al coperto. */
  sotto(x, z) { const o = (this.q ??= {}); for (const T of this.lista) if (T.S && T.G.dove(x, z, o) && T.G.dentro(o.s, o.l)) return T; return null }
  passo(dt, k, camera) {
    const { R } = this, d = this.chi = k.d; this.t += this.dt = dt; this.uT.value = this.t; this.sottoIlTetto(); if (!d) return
    for (const T of this.lista) {
      const { G } = T, l = hypot(d.x - G.centro[0], d.z - G.centro[1])
      if (T.stato === 'lontano') { if (l < 420) { T.lavoro = costruisci(G, R.M, T.note, this.prima); T.stato = 'nasce' } continue }
      if (T.stato === 'nasce') { const da = performance.now(); let q; do q = T.lavoro.next(); while (!q.done && performance.now() - da < 2); if (q.done) { T.S = q.value; T.stato = 'pronto'; T.lavoro = null; R.scena.add(T.S.g); T.S.g.updateMatrixWorld(true) } continue }
      const S = T.S, vede = l < 380; S.g.visible = vede; if (!vede) { T.dentro = false; T.qui = null; OSPITI[T.G.id]?.passo(dt, this, T, k); continue }
      const I = S.g.userData.ghiaccio; if (I) { I.visible = l < 240; if (camera && l < 60) I.ordina(camera.position) }
      if (camera) this.sfoltisci(T, camera.position)
      T.note.uTu.value.set(d.x, d.y ?? R.M.altezza(d.x, d.z), d.z); this.scia(dt, d, T, k); arreda.passo(dt, this, T, k, camera); this.occhio = camera?.position; OSPITI[T.G.id]?.passo(dt, this, T, k)
    }
  }
  /** Baule, nido, polvere, fiammelle, geodi: da fuori, dietro la duna o lontani, non si disegnano. Un terzo per fotogramma. */
  sfoltisci(T, c) {
    const { G, S } = T, giro = S.giro = ((S.giro ?? -1) + 1) % 3, vedi = (e) => (e.r > 4 ? S.punti.some(([x, y, z]) => inVista(G, c, x, y, z, 1)) : inVista(G, c, e.x, e.y, e.z, e.r))
    S.arredi.forEach((e, i) => { if (i % 3 === giro) e.m.visible = vedi(e) }); S.geodi.forEach((e, i) => { if (i % 3 === giro) e.m.visible = !e.rotto && inVista(G, c, e.x, e.y, e.z, 0.45) })
  }
  /** Dove si ferma un colpo (armi.js): sul ghiaccio che si vede, o sulla neve della duna. */
  colpito(o, v, t) { return colpito(this.lista, o, v, t) }
  /** Le pareti ti fanno scivolare lungo, non ti buttano giù. */
  scia(dt, d, T, k) {
    const { G } = T, q = G.dove(d.x, d.z, T.o ??= {}), era = T.dentro; T.dentro = !!q && G.dentro(q.s, q.l); T.qui = q; T.graffio = max(0, (T.graffio ?? 0) - dt)
    if (T.dentro !== era) { if (T.dentro && !T.salutato && k.interagisce) { T.salutato = true; this.R.A?.avviso?.(G.nome, 'info', 2600) } vivo.manda('tunnel', { stato: T.dentro ? 'dentro' : 'fuori', id: G.id, x: d.x, z: d.z }) }
    if (!T.dentro || d.caduta || q.s < G.da + 0.3 || q.s > G.a - 0.3) return
    const B = T.S?.baule, W = G.mezza(q.s) - 0.75 - (B && q.l * B.l > 0 ? 0.55 * liscio(2.4, 1, abs(q.s - B.s)) : 0), alto = G.fondo(q.s) + G.volta(q.s) - 2.1; if (d.aria && d.y > alto) { d.y = alto; d.vy = min(d.vy ?? 0, -0.5) } // sotto la volta non si salta più in alto di così
    if (abs(q.l) > W) { const p = G.posto(q.s, sign(q.l) * W), R = atan2(p.tx, -p.tz), g = atan2(sin(R - d.rotta), cos(R - d.rotta)); d.x = p.x; d.z = p.z; if (d.s !== undefined) d.s = -d.z; if (abs(g) < 1.9) d.rotta += g * min(1, dt * 7); d.v = max(min(3, d.v), d.v * (1 - 0.8 * dt)); if (!T.graffio && d.v > 4) { T.graffio = 0.4; this.R.G?.soffio?.(2600, 1500, 0.22, 0.10, { tipo: 'bandpass' }); vivo.manda('tunnel', { stato: 'graffio', id: G.id, x: d.x, z: d.z, lato: sign(q.l) }) } }
  }
  /** La telecamera resta nella galleria: né oltre il ghiaccio né sotto il fondo. Mentre si mira la direzione non cambia (se no non si guarda dove va il colpo), e con gli occhi suoi l'occhio sta dov'è. */
  sguardo(pos, mira) {
    const T = this.lista.find((t) => t.dentro) ?? this.lista.find((t) => t.S && t.qui && t.qui.s > t.G.a && t.qui.s < t.G.a + 7 && abs(t.qui.l) < t.G.mezza(t.G.a)); if (!T) return; const { G } = T
    const armi = this.R.S?.R?.extra?.azione?.armi, k = lim(armi?.kk ?? 0, 0, 1), o = lim(max(armi?.occ ?? 0, armi?.ko ?? 0), 0, 1), dx = mira.x - pos.x, dy = mira.y - pos.y, dz = mira.z - pos.z
    const stringi = (p, bordo, tetto, piede = 0.75) => { const q = G.dove(p.x, p.z, this.w ??= {}); if (!q || q.s < G.da - 2.5 || q.s > G.a + 0.5) return; const s = lim(q.s, G.da, G.a), W = G.mezza(s) - bordo; if (abs(q.l) > W) { const c = G.posto(q.s, sign(q.l) * W); p.x = c.x; p.z = c.z; q.l = sign(q.l) * W } const e = min(0.95, abs(q.l) / G.mezza(s)), H = G.fondo(s) + G.volta(s) * sqrt(1 - e * e) - tetto; p.y = max(G.fondo(s) + piede, min(p.y, H)) }
    const spalla = k * (1 - o) > 0.01 && T.dentro && this.chi ? this.accorcia(G, this.chi, pos, dx, dy, dz) : null
    stringi(pos, 0.95 - 0.65 * o, 0.75 - 0.45 * o, 0.75 - 0.6 * o); stringi(mira, 0.5, 0.6)
    if (!spalla) this.corto = null; else { stringi(spalla, 0.45, 0.45); pos.lerp(spalla, k * (1 - o)) }
    if (k > 0) { mira.x += (pos.x + dx - mira.x) * k; mira.y += (pos.y + dy - mira.y) * k; mira.z += (pos.z + dz - mira.z) * k }
  }
  /** Mirando dalla spalla con la parete a destra o alle spalle: la camera si avvicina a lui invece di scivolare lungo il ghiaccio, e dove manca posto sale a guardare sopra il casco. */
  accorcia(G, d, pos, dx, dy, dz) {
    const n = hypot(dx, dz) || 1, fx = dx / n, fz = dz / n, px = pos.x - d.x, pz = pos.z - d.z, b = max(0.1, -(px * fx + pz * fz)), r = pz * fx - px * fz, w = {}
    const libero = (x, z) => { const q = G.dove(x, z, w); return !q || q.s < G.da || q.s > G.a || abs(q.l) < G.mezza(q.s) - 0.7 }
    const fino = (x, z, ux, uz, m) => { let a = 0, c = 0; for (let i = 1; i <= 8 && !c; i++) if (libero(x + ux * m * i / 8, z + uz * m * i / 8)) a = m * i / 8; else c = m * i / 8; if (!c) return m; for (let i = 0; i < 7; i++) { const h = (a + c) / 2; if (libero(x + ux * h, z + uz * h)) a = h; else c = h } return a }
    let r1 = fino(d.x, d.z, -fz * sign(r), fx * sign(r), abs(r)); const b1 = fino(d.x - fz * sign(r) * r1, d.z + fx * sign(r) * r1, -fx, -fz, b); r1 = min(r1, max(0.3, b1 * abs(r) / b)); const C = this.corto ??= [r1, b1, 1], e = 1 - exp(-(this.dt ?? 1) * 8); r1 = C[0] += (r1 - C[0]) * e; const b2 = C[1] += (b1 - C[1]) * e, manca = 1 - min(1, r1 / (abs(r) || 1), b2 / b)
    const P = new THREE.Vector3(d.x - fz * sign(r) * r1 - fx * b2, pos.y + dy / n * b * (1 - b2 / b) + 0.5 * liscio(0, 0.6, manca), d.z + fx * sign(r) * r1 - fz * b2), testa = new THREE.Vector3(d.x, (d.y ?? this.R.M.altezza(d.x, d.z)) + 1.6, d.z), v = P.clone().sub(testa), m = v.length() || 1, c = this.colpito(testa, v.multiplyScalar(1 / m), m + 0.25), u = c ? max(0.15, (c.t - 0.25) / m) : 1 // canne e colonna sporgono dalla parete: la camera non ci passa attraverso
    C[2] += (u - C[2]) * (u < C[2] ? 1 - exp(-(this.dt ?? 1) * 12) : e); return testa.addScaledVector(v, m * C[2])
  }
  butta() { this.zitto?.(); for (const T of this.lista) { T.S?.g.removeFromParent(); OSPITI[T.G.id]?.butta(T.S) } }
}
