// Il sangue sulle cose in piedi: muri, travi, vetri e tronchi dietro a chi viene colpito. Ogni goccia segue la sua strada e si ferma dove batte;
// la macchia è ritagliata dalle facce vere (gira gli spigoli, segue le assi, si interrompe a una finestra), prende la luce del muro e poi cola.
//   .mondo e .tronco li mette azione.js; .getta(P, D, forza)   il colpo che esce da P nel verso D → metri dal muro, o null
//   .segue(q)      una goccia { x, y, z, vx, vy, vz, r }: se batte su un muro vicino lì resta la macchia, e q.muore dice fra quanto
//   .passo(t)      a ogni quadro, con l'orologio di sangue.js · .via() toglie tutto
// Se il muro cambia (una breccia, i pezzi fini che arrivano da vicino) le macchie si ritagliano da sole. Posti contati: le più vecchie lasciano il posto.
import * as THREE from 'three'
import { perLivello } from './qualita.js'

/** facce: quanti triangoli in tutto; gocce: quante di quelle che volano si seguono fino al muro, per colpo. */
export const MISURE = { facce: 16000, gocce: 22 }
perLivello(MISURE, { leggera: { facce: 6500, gocce: 10 }, media: { facce: 11000, gocce: 16 }, ultra: { facce: 16000, gocce: 22 } })
const MASSIMO = 16000, PASSO = 14, PORTATA = 3.4, COLA = 0.95, fra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), a = (l) => l[Math.random() * l.length | 0]
const SPRUZZO = [3, 4, 5], GOCCE = [9, 10, 10], NEBBIA = [12, 13], FILA = [15]

export const TESTA_V = 'attribute vec4 piano,come; varying vec4 vPiano; flat varying vec4 vCome;\n', TESTA_F = /* glsl */`
  varying vec4 vPiano; flat varying vec4 vCome; uniform sampler2D uF; uniform float uT; float rilievo, spesso, fresco;
  float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
  float campo(vec2 q,float l){ if(max(abs(q.x),abs(q.y))>=1.) return 0.; float k=mod(floor(vCome.x+.5),16.), y=floor(k*.25+.01); vec2 o=vec2(k-4.*y,3.-y); return textureLod(uF,(clamp(vec2(q.x,-q.y)*.5+.5,.006,.994)+o)*.25,l).r; }
  vec2 giro(vec2 p){ float c=cos(vCome.w), s=sin(vCome.w); return vec2(p.x*c+p.y*s,-p.x*s+p.y*c)/vPiano.zw; }
  // quanto sangue c'è in questo punto: la macchia e le colature che partono da dove è più densa
  float bagnato(vec2 p,float eta){
    vec2 q=giro(p), dx=dFdx(q), dy=dFdy(q); float l=max(0.,log2(max(length(dx),length(dy))*128.)), soglia=mix(.93,.40,1.-exp(-eta/.05))+(1.-min(1.,vCome.y))*.34, f=campo(q,l), largo=.035+.05*min(1.,l*.3);
    float corpo=smoothstep(soglia-largo,soglia+largo,f); spesso=smoothstep(soglia+.03,soglia+.42,f); rilievo=corpo*(.35+.65*spesso);
    float R=max(vPiano.z,vPiano.w); if(R<.09||eta<.25) return corpo;
    float passo=.026, c=floor(p.x/passo), pix=max(fwidth(p.x),.0004);
    for(float i=-1.;i<=1.;i++){ float n=c+i+vCome.z*7.13, x0=(c+i+.5+(h1(n)-.5)*.7)*passo, y0=(h1(n+.31)*1.25-.5)*R*.8, pieno=campo(giro(vec2(x0,y0)),1.5)-soglia; if(pieno<.06||h1(n+.77)>.86) continue;
      float lunga=min(.88,(.07+.85*pow(h1(n+.53),2.4))*(.35+2.2*min(.5,pieno))*(.5+R)), cola=lunga*(1.-exp(-max(0.,eta-.25-1.4*h1(n+.9))/(1.2+5.*h1(n+.17)))); if(cola<.004) continue;
      float u=(p.y-y0)/cola, x=x0+(sin(p.y*41.+n*9.)+.6*sin(p.y*97.+n*5.))*.0011*min(1.,u*3.), w=mix(.0056,.0030,clamp(u,0.,1.))*(.7+.7*h1(n+.61)), d=u<0.?1.:u<1.?abs(p.x-x)-w:1.; d=min(d,length(vec2(p.x-x,(p.y-y0-cola)*.62))-w*1.55);
      float k=(1.-smoothstep(-pix,pix,d))*min(1.,w/pix*1.3), tondo=clamp(-d/w,0.,1.); if(k>0.){ corpo=max(corpo,k); spesso=max(spesso,k*(.45+.4*u*u)); rilievo=max(rilievo,k*(.45+.7*sqrt(tondo))); } }
    return corpo; }
`
/** Un sangue che prende la luce del posto: sottile è rosso acceso, denso quasi nero; bagnato luccica, poi secca e scurisce. */
function materia(U) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.4, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uF = U.uF; s.uniforms.uT = U.uT
    s.vertexShader = TESTA_V + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vPiano=piano; vCome=come; { vec4 o_=mvPosition; o_.xyz*=1.-min(.2,.010/length(o_.xyz)); gl_Position=projectionMatrix*o_; }')
    s.fragmentShader = TESTA_F + s.fragmentShader
      .replace('#include <map_fragment>', `float eta_=max(0.,uT-vCome.z), c_=bagnato(vPiano.xy,eta_); fresco=exp(-eta_/70.); if(c_<.01) discard;
        diffuseColor=vec4(mix(vec3(.140,.0028,.0020),vec3(.038,.0012,.0010),spesso)*mix(vec3(.52,.50,.55),vec3(1.),fresco),c_*mix(.86,.985,spesso)*min(1.,vCome.y+.25)); if(vCome.x>15.5) diffuseColor.a*=smoothstep(1.8,2.6,length(vViewPosition)); /* un tronco a un passo dagli occhi diventa trasparente: il sangue con lui */`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.72,mix(.55,.27,spesso),fresco);')
      .replace('#include <normal_fragment_maps>', `{ vec3 a_=dFdx(-vViewPosition), b_=dFdy(-vViewPosition), r1_=cross(b_,normal), r2_=cross(normal,a_); float D_=dot(a_,r1_); vec3 g_=sign(D_)*(dFdx(rilievo)*r1_+dFdy(rilievo)*r2_)*.0016*smoothstep(.0040,.0008,fwidth(vPiano.x)+fwidth(vPiano.y)); normal=normalize(abs(D_)*normal-g_); }`)
  }
  m.customProgramCacheKey = () => 'sangue-muri'; return m
}

/** Taglia un poligono [x, y, z, nx, ny, nz, u, v, w] con ±asse ≤ d. */
function taglia(P, k, s, d) {
  const L = []; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], x = A[k] * s - d, y = B[k] * s - d; if (x <= 0) L.push(A); if (x * y < 0) { const t = x / (x - y); L.push(A.map((q, j) => q + (B[j] - q) * t)) } } return L
}

export class SangueMuri {
  constructor(scena, uF, materiale = materia) { // la vernice (vernice.js) usa le stesse facce con un materiale suo
    Object.assign(this, { scena, mondo: null, tronco: null, L: [], coda: [], attese: [], zona: null, k: 0, t: 0, poi: 0 })
    const g = this.g = new THREE.BufferGeometry(); this.s = new Float32Array(MASSIMO * 3 * PASSO); this.B = new THREE.InterleavedBuffer(this.s, PASSO); this.B.setUsage(THREE.DynamicDrawUsage)
    for (const [n, q, da] of [['position', 3, 0], ['normal', 3, 3], ['piano', 4, 6], ['come', 4, 10]]) g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.B, q, da)); g.setDrawRange(0, 0)
    this.U = { uF, uT: { value: 0 } }; const m = this.m = new THREE.Mesh(g, materiale(this.U)); m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 5; m.visible = false; scena.add(m)
  }
  get brecce() { return this.mondo?.brecce }
  scalda() { this.prova = 8; this.m.visible = true }

  /** Le facce ferme attorno a un punto che guardano contro D, nelle coordinate del mondo: quello che serve a un colpo e alle gocce dei secondi dopo. */
  raccogli(x, y, z, r, D) {
    const F = [], v = new THREE.Vector3(), E0 = []
    for (const E of this.brecce?.vicini(x, z, r) ?? []) { const M = E.R.matrixWorld, c = v.set(x, y, z).applyMatrix4(E.inv).clone(), e = M.elements, P3 = [0, 0, 0, 0, 0, 0, 0, 0, 0]; E0.push([E, this.brecce.firma(E)])
      this.brecce.facce(E, c, r, (o, i, j, k) => {
        const P = o.geometry.attributes.position; for (let q = 0, w = i; q < 9; q += 3, w = q === 3 ? j : k) { const a = P.getX(w), b = P.getY(w), d = P.getZ(w); P3[q] = e[0] * a + e[4] * b + e[8] * d + e[12]; P3[q + 1] = e[1] * a + e[5] * b + e[9] * d + e[13]; P3[q + 2] = e[2] * a + e[6] * b + e[10] * d + e[14] }
        const f = this.faccia(P3, E, D); if (f) { f.o = o; f.i = [i, j, k]; F.push(f) }
      }, Math.min(r, 1.75)) }
    return (this.zona = { x, y, z, r, D, F, E: E0, t: this.t })
  }
  faccia(P, E, D = null) {
    const ux = P[3] - P[0], uy = P[4] - P[1], uz = P[5] - P[2], vx = P[6] - P[0], vy = P[7] - P[1], vz = P[8] - P[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z); if (l < 1e-9 || (D && x * D.x + y * D.y + z * D.z > 0.12 * l)) return null
    const T = P.slice(), a = [0, 0, 0], b = [0, 0, 0]; for (let i = 0; i < 3; i++) { a[i] = Math.min(P[i], P[i + 3], P[i + 6]); b[i] = Math.max(P[i], P[i + 3], P[i + 6]) } return { T, n: [x / l, y / l, z / l], E, a, b }
  }
  /** Le normali vere dei tre vertici, solo per le facce che si macchiano. */
  lisce(f) { const T = f.T, N = f.o?.geometry.attributes.normal, e = f.E?.R.matrixWorld.elements; for (let q = 0; q < 3; q++) { if (!N) { T.push(...f.n); continue } const w = f.i[q], a = N.getX(w), b = N.getY(w), d = N.getZ(w), x = e[0] * a + e[4] * b + e[8] * d, y = e[1] * a + e[5] * b + e[9] * d, z = e[2] * a + e[6] * b + e[10] * d, l = Math.hypot(x, y, z) || 1; T.push(x / l, y / l, z / l) } return T }
  /** Un tronco: il fusto davanti a chi guarda, tondo, come una faccia qualunque. */
  fusto(q, P, D) {
    const alto = q.alto, r = (h) => alto * 0.0174 * (h < 0.045 ? 1.02 : 1.02 - 0.47 * (h - 0.045) / 0.455), verso = Math.atan2(-D.z, -D.x), F = [], p = (i, j) => { const a = verso + (i / 8 - 0.5) * 3.4, y = P.y - 1.5 + j * 0.5, R = r(Math.max(0.045, (y - q.base) / alto)); return [q.x + Math.cos(a) * R, y, q.z + Math.sin(a) * R, Math.cos(a), 0, Math.sin(a)] }
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const A = p(i, j), B = p(i + 1, j), C = p(i, j + 1), E = p(i + 1, j + 1); for (const [a, b, c] of [[A, C, B], [B, C, E]]) { const f = this.faccia([...a.slice(0, 3), ...b.slice(0, 3), ...c.slice(0, 3)], null); if (f) { f.T.push(...a.slice(3), ...b.slice(3), ...c.slice(3)); F.push(f) } } } return F
  }
  /** Dove il tratto da A (x, y, z) lungo d (non unitario) incontra la prima faccia che gli sta di fronte: { t (0…1), p, F }. */
  tocca(x, y, z, dx, dy, dz) {
    let t = 1, F = null; const x0 = Math.min(x, x + dx), x1 = Math.max(x, x + dx), y0 = Math.min(y, y + dy), y1 = Math.max(y, y + dy), z0 = Math.min(z, z + dz), z1 = Math.max(z, z + dz)
    for (const f of this.zona.F) { if (f.a[0] > x1 || f.b[0] < x0 || f.a[1] > y1 || f.b[1] < y0 || f.a[2] > z1 || f.b[2] < z0) continue; const { T, n } = f, g = n[0] * dx + n[1] * dy + n[2] * dz; if (g > -1e-6) continue; const k = (n[0] * (T[0] - x) + n[1] * (T[1] - y) + n[2] * (T[2] - z)) / g; if (k < 0 || k >= t) continue
      const px = x + dx * k, py = y + dy * k, pz = z + dz * k; let si = true; for (let i = 0; i < 3 && si; i++) { const a = i * 3, b = (i + 1) % 3 * 3, ex = T[b] - T[a], ey = T[b + 1] - T[a + 1], ez = T[b + 2] - T[a + 2], qx = px - T[a], qy = py - T[a + 1], qz = pz - T[a + 2]; si = (ey * qz - ez * qy) * n[0] + (ez * qx - ex * qz) * n[1] + (ex * qy - ey * qx) * n[2] >= -1e-7 } if (si) { t = k; F = f } }
    return F && { t, F, p: [x + dx * t, y + dy * t, z + dz * t] }
  }

  getta(P, D, forza = 1) {
    const cx = P.x + D.x * PORTATA * 0.5, cy = P.y, cz = P.z + D.z * PORTATA * 0.5, Y = this.zona, buona = Y?.D && Math.hypot(Y.x - cx, Y.y - cy, Y.z - cz) < 0.45 && Y.D.x * D.x + Y.D.z * D.z > 0.95 && Y.E.every(([E, f]) => !E.buttato && this.brecce.firma(E) === f) /* un altro colpo nello stesso posto */; if (buona) Y.t = this.t; const Z = buona ? Y : this.raccogli(cx, cy, cz, PORTATA * 0.5 + 0.9, D), tr = this.tronco?.(P, D, PORTATA); if (tr) { Z.F.push(...this.fusto(tr, P, D)); Z.D = null } if (!Z.F.length) { this.zona = null; return null }
    const q = this.tocca(P.x, P.y, P.z, D.x * PORTATA, D.y * PORTATA - 0.12, D.z * PORTATA); if (!q) return null; const d = Math.max(0, q.t * PORTATA - 0.25), k = limita(1.12 - d / PORTATA, 0.12, 1), R = (0.34 + 0.17 * d) * Math.sqrt(forza), t = d / 9
    this.metti(q, D, a(SPRUZZO), R, k, t); this.metti(q, D, a(NEBBIA), R * 1.5, 0.5 + 0.5 * k, t); if (d < 1.6) this.metti(q, D, a(SPRUZZO), R * 0.62, 1, t + 0.02); this.metti(q, D, 10, R * 1.35, 0.95, t + 0.03); return q.t * PORTATA
  }
  /** I muri attorno a chi cade, per cedimento.js: [{ x, y, z, nx, nz, largo }], o null se non ce n'è. Vale anche col sangue spento. */
  pareti(x, y, z, r = 2.4) {
    if (!this.brecce || this.brecce.vicini(x, z, r).next().done) return null; const prima = this.zona, L = []; if (this.raccogli(x, y + 1, z, r, null).F.length) for (const h of [0.45, 1.1]) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, q = this.tocca(x, y + h, z, Math.cos(a) * r, 0, Math.sin(a) * r); if (!q || Math.abs(q.F.n[1]) > 0.35) continue; const l = Math.hypot(q.F.n[0], q.F.n[2]), nx = q.F.n[0] / l, nz = q.F.n[2] / l, w = L.find((w) => w.nx * nx + w.nz * nz > 0.9 && Math.abs((q.p[0] - w.x) * w.nx + (q.p[2] - w.z) * w.nz) < 0.12)
      if (w) w.largo = Math.max(w.largo, Math.abs((q.p[0] - w.x) * -w.nz + (q.p[2] - w.z) * w.nx) + 0.4); else L.push({ x: q.p[0], y: q.p[1], z: q.p[2], nx, nz, largo: 0.4 }) } this.zona = prima; return L.length ? L : null
  }
  /** Una goccia, passo passo fino al muro o a terra. */
  segue(q) {
    const Z = this.zona; if (!Z || this.t - Z.t > 25 || Math.abs(q.x - Z.x) > Z.r || Math.abs(q.z - Z.z) > Z.r || Math.abs(q.y - Z.y) > Z.r) return; const h = 0.07; let { x, y, z, vy } = q
    for (let i = 0; i < 9; i++) { const dx = q.vx * h, dy = vy * h - 4.9 * h * h, dz = q.vz * h, C = this.tocca(x, y, z, dx, dy, dz); if (C) { const v = Math.hypot(q.vx, vy, q.vz), n = C.F.n; q.muore = (i + C.t) * h; if (q.segna !== false) { const u = { x: q.vx / v, y: vy / v, z: q.vz / v }, storto = 1 + n[0] * u.x + n[1] * u.y + n[2] * u.z /* 0 di faccia, 1 di striscio */, L = fra(0.035, 0.085) * (q.r ?? 1); this.metti(C, u, storto > 0.45 && v > 2 ? a(FILA) : a(GOCCE), L, 1, q.muore, 1 + 1.6 * storto) } return } x += dx; y += dy; z += dz; vy -= 9.81 * h }
  }
  /** Una macchia nel punto C (da tocca), arrivata nel verso D: riquadro del foglio, mezza misura in metri, forza, fra quanti secondi, quanto è allungata. */
  metti(C, D, quale, R, forza, fra_ = 0, lunga = 0) {
    const n = C.F.n, d = D.x * n[0] + D.y * n[1] + D.z * n[2], su = Math.abs(n[1]) > 0.96, u = su ? [1, 0, 0] : [n[2], 0, -n[0]], l = Math.hypot(...u); for (let i = 0; i < 3; i++) u[i] /= l; const v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]]; if (!su && v[1] > 0) for (let i = 0; i < 3; i++) v[i] = -v[i] // v scende lungo il muro
    const a1 = D.x * u[0] + D.y * u[1] + D.z * u[2], a2 = D.x * v[0] + D.y * v[1] + D.z * v[2], piatto = Math.hypot(a1, a2), tira = lunga || 1 + limita(piatto / Math.max(0.25, -d) - 0.25, 0, 1.3); this.attese.push({ quando: this.t + fra_, p: C.p, n, u, v, E: C.F.E, F: C.F.E ? null : this.zona.F.filter((f) => !f.E), quale, larga: R / Math.sqrt(tira), lunga: R * Math.sqrt(tira), forza, giro: piatto > 0.12 ? Math.atan2(-a1, a2) : Math.random() * 6.28, cola: !su })
  }
  /** Ritaglia la macchia Q dalle facce F e la scrive al suo posto. */
  scrivi(Q, F) {
    const { p, u, v, n } = Q, R = Math.max(Q.larga, Q.lunga), dietro = Math.min(0.14, 0.02 + R * 0.6), davanti = Math.min(0.34, 0.02 + R),  giu = Q.cola && R > 0.09 ? COLA * 0.5 + R : R, V = [], S = [Q.larga, Q.lunga, Q.quale + (Q.E ? 0 : 16), Q.forza, Q.nata, Q.giro], fuori = R * 1.45, L = (x, y, z, w) => (x - p[0]) * w[0] + (y - p[1]) * w[1] + (z - p[2]) * w[2]
    const m = [0, 1, 2].map((i) => Math.max(Math.abs(u[i]), 0) * fuori + Math.abs(v[i]) * Math.max(fuori, giu) + Math.abs(n[i]) * davanti)
    for (const f of F) { if (f.n[0] * n[0] + f.n[1] * n[1] + f.n[2] * n[2] < 0.22 || f.a[0] > p[0] + m[0] || f.b[0] < p[0] - m[0] || f.a[2] > p[2] + m[2] || f.b[2] < p[2] - m[2] || f.a[1] > p[1] + m[1] || f.b[1] < p[1] - m[1]) continue; const T = f.T.length > 9 ? f.T : this.lisce(f)
      let P = [0, 3, 6].map((i) => [T[i], T[i + 1], T[i + 2], T[i + 9], T[i + 10], T[i + 11], L(T[i], T[i + 1], T[i + 2], u), L(T[i], T[i + 1], T[i + 2], v), L(T[i], T[i + 1], T[i + 2], n)]); for (const [k, s, d] of [[6, 1, fuori], [6, -1, fuori], [7, 1, Math.max(fuori, giu)], [7, -1, fuori], [8, 1, davanti], [8, -1, dietro]]) if ((P = taglia(P, k, s, d)).length < 3) break
      for (let i = 1; i + 1 < P.length; i++) V.push(P[0], P[i], P[i + 1]) }
    const tanti = Math.min(MASSIMO, MISURE.facce); if (R < 0.12 && V.length > 150) { V.length = 0; const w = R * 0.7, q = (a, b) => [p[0] + u[0] * a + v[0] * b, p[1] + u[1] * a + v[1] * b, p[2] + u[2] * a + v[2] * b, ...n, a, b, 0], A = q(-w, -w), B = q(w, -w), C = q(w, w), D = q(-w, w); V.push(A, D, B, B, D, C) } /* una goccia piccola su una superficie minutissima: basta un quadretto */ const quanti = Math.min(V.length / 3, tanti / 5 | 0); if (!quanti) { Q.n = 0; return false } if (this.k + quanti > tanti) this.k = 0; const da = this.k; this.k += quanti
    this.L = this.L.filter((q) => { if (q === Q || q.da + q.n <= da || q.da >= da + quanti) return true; this.togli(q); return false }); Q.da = da; Q.n = quanti
    for (let i = 0; i < quanti * 3; i++) { const q = V[i], o = (da * 3 + i) * PASSO; this.s.set([q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], S[0], S[1], S[2], S[3], S[4], S[5]], o) }
    this.manda(da, quanti); this.alto = Math.max(this.alto ?? 0, da + quanti); this.g.setDrawRange(0, this.alto * 3); return true
  }
  togli(q) { if (!q.n) return; this.s.fill(0, q.da * 3 * PASSO, (q.da + q.n) * 3 * PASSO); this.manda(q.da, q.n); q.n = 0 }
  manda(da, n) { let a = da * 3 * PASSO, b = a + n * 3 * PASSO; for (const u of this.B.updateRanges) { a = Math.min(a, u.start); b = Math.max(b, u.start + u.count) } this.B.clearUpdateRanges(); this.B.addUpdateRange(a, b - a); this.B.needsUpdate = true } // un pezzo solo, con dentro quello che la scheda non ha ancora preso

  passo(dt, t) {
    this.t = t; this.U.uT.value = t; if (this.prova > 0) this.prova -= dt; this.m.visible = this.L.length > 0 || this.prova > 0
    for (let i = this.attese.length - 1, fatte = 0; i >= 0 && fatte < 5; i--) { const Q = this.attese[i]; if (Q.quando > t) continue; this.attese.splice(i, 1); fatte++; Q.nata = t; const F = Q.F ?? this.facceDi(Q); if (F && this.scrivi(Q, F)) { Q.firma = Q.E && this.brecce.firma(Q.E); this.L.push(Q) } }
    // il muro è cambiato (breccia, pezzi fini, casa crollata): si ritaglia una macchia per volta
    if (!this.L.length || t < this.poi) return; this.poi = t + 0.12; const visti = new Map(); for (const q of this.L) { if (!q.E) continue; let f = visti.get(q.E); if (f === undefined) visti.set(q.E, (f = q.E.buttato || !q.E.R.parent ? 0 : this.brecce.firma(q.E))); if (f === q.firma) continue; const F = f ? this.facceDi(q) : null; this.togli(q); q.firma = f; if (f) this.scrivi(q, F); break }
  }
  /** Le facce del muro attorno a una macchia: quelle già raccolte, se sono ancora buone. */
  facceDi(Q) { const f = this.brecce.firma(Q.E), Z = this.zona; if (Z?.E.some(([E, g]) => E === Q.E && g === f) && Math.hypot(Q.p[0] - Z.x, Q.p[1] - Z.y, Q.p[2] - Z.z) < Z.r - 0.4) return Z.F; const vecchia = this.zona, F = this.raccogli(Q.p[0], Q.p[1], Q.p[2], 1.6, { x: -Q.n[0], y: -Q.n[1], z: -Q.n[2] }).F; if (vecchia && this.t - vecchia.t < 2) this.zona = vecchia; return F }
  via() { this.L = []; this.attese.length = 0; this.zona = null; this.k = this.alto = 0; this.g.setDrawRange(0, 0); this.m.visible = false }
}
