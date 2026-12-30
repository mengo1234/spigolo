// La scia del lanciavernice: le palle di uno stesso getto che cadono in fila sulla neve diventano una striscia sola, con lo spessore, i bordi storti e le
// gocce attorno. Più si va forte più è stretta e bucata; oltre un certo passo si spezza. Gli sci che ci passano sopra se la portano via e la tirano per
// qualche metro; la neve nuova e il gatto la coprono. Quello che esce dall'anello lo tiene memoria-neve.js, come tracce e canali.
//   .cade(q, y, t)  una palla del getto tocca terra · .passa(S, x, z, dt)  uno sci (S: dove si ricorda che cosa porta) · .riempi(scesa)  nevica
import * as THREE from 'three'
import { MEMORIA, Memoria } from './memoria-neve.js'
import { perLivello } from './qualita.js'

MEMORIA.vernice = [24, 70, 500]
perLivello(MEMORIA, { leggera: { vernice: [10, 40, 200] }, media: { vernice: [16, 55, 350] }, ultra: { vernice: [30, 90, 700] } })
const C = 9, N = 900, PASSO = 0.11, STACCO = 1.25, CELLA = 1.5, fra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), chiave = (x, z) => Math.floor(x / CELLA) * 65536 + Math.floor(z / CELLA)

function materia(U, pelle, rumore) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = U.uT
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 dati,tinta; varying vec4 vD,vT; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=dati; vT=tinta; vW=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vD,vT; varying vec3 vW; uniform float uT; float vAlta, vEta;\n' + rumore + pelle + `
      // quanto è alta la vernice: x da -1 a 1 di traverso, s metri lungo la striscia. Lobi larghi, dita, e gocce staccate fuori dal bordo
      float striscia(vec2 p,float quanto){ float f=0.; if(vT.a<0.) f=(1.-abs(p.x)*1.15)*.5+(vn(vec2(p.x*5.+2.,p.y*1.7))-.5)*.9+(vn(vec2(p.x*11.,p.y*7.))-.5)*.35-(1.-quanto)*.62; // tirata dagli sci: fili lunghi, non macchie
        else { float l=p.x<0.?0.:7.7, largo=.50+.30*(vn(vec2(p.y*2.1+l,1.3))-.35)+.26*(vn(vec2(p.y*7.3+l,4.1))-.5)+.12*(vn(vec2(p.y*21.+l,8.6))-.5); f=1.-abs(p.x)/max(.12,largo);
        f=min(f*1.9,1.); f+=(vn(vec2(p.x*2.6+3.,p.y*6.))-.5)*.34*smoothstep(0.,.5,f); f-=(1.-quanto)*(.35+1.15*vn(vec2(p.x*3.1+9.,p.y*5.2)));
        vec2 g=vec2(p.x*7.,p.y*9.), c=floor(g); float k=vh(c+5.); vec2 o=fract(g)-.5-.5*(vec2(vh(c+1.),vh(c+2.))-.5); float r=.10+.24*vh(c+8.); if(k>.72&&abs(p.x)<.93) f=max(f,(1.-length(o)/r)*.8*min(1.,quanto*2.)); } return f; }`)
      .replace('#include <map_fragment>', `vEta=max(0.,uT-vD.w); if(vD.z<.02) discard; float lon=length(vViewPosition), vic=1.-smoothstep(5.,18.,lon), f_=striscia(vD.xy,vD.z), grani=(vn(vW.xz*95.)-.5)*.6+(vn(vW.xz*230.+9.)-.5)*.4, so=.06+grani*.20*vic, pix=max(.03,fwidth(f_)*.8), corpo=smoothstep(so-pix,so+pix,f_); vAlta=smoothstep(so,so+.75,f_);
        float buca=(1.-corpo)*smoothstep(so-.16,so-.02,f_+grani*.10), beve=(1.-corpo)*smoothstep(so-.34,so,f_+grani*.15)*(1.-exp(-vEta/9.)); diffuseColor.rgb=mix(mix(vec3(.30,.40,.58),mix(vec3(.8),vT.rgb,.55),beve),vernColore(vT.rgb,vAlta,vEta),corpo); diffuseColor.a=max(corpo,max(buca*.30,beve*.5))*(1.-smoothstep(170.,320.,lon))*min(1.,vD.z*6.); if(diffuseColor.a<.01) discard;
        float preso=smoothstep(.70,.80,vn(vW.xz*150.+3.))*corpo*vic*(1.-smoothstep(.1,.6,vAlta))*(.35+.65*(1.-exp(-vEta/40.))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.94),preso*.85);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,vernRuvida(vEta,vAlta),corpo*(1.-preso));')
      .replace('#include <normal_fragment_maps>', `{ float e=.012, w=max(.01,abs(vT.a)), q=vD.z; vec2 p=vD.xy; float gx=(striscia(p+vec2(e/w,0.),q)-striscia(p-vec2(e/w,0.),q))/(2.*e), gs=(striscia(p+vec2(0.,e),q)-striscia(p-vec2(0.,e),q))/(2.*e); vec2 g=clamp(vec2(gx,gs)*.017,-1.4,1.4)*corpo;
        vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); vec2 tx=dFdx(vD.xy), ty=dFdy(vD.xy); float dt=tx.x*ty.y-ty.x*tx.y; if(abs(dt)>1e-9){ vec3 X=normalize((px*ty.y-py*tx.y)/dt), S=normalize((py*tx.x-px*ty.x)/dt); normal=normalize(normal-X*g.x-S*g.y); }
        vec2 n=vW.xz*17.; vec3 v=vec3(vn(n+vec2(.2,0.))-vn(n-vec2(.2,0.)),0.,vn(n+vec2(0.,.2))-vn(n-vec2(0.,.2)))*.16*vic*corpo; normal=normalize(normal-mat3(viewMatrix)*v); }`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nvernLuce(reflectedLight,corpo*(1.-preso),vEta);')
  }
  m.customProgramCacheKey = () => 'vernice-scia'; return m
}

export class Scia {
  constructor(scena, { quota, U, pelle, rumore, tinta, vietato = () => false }) {
    Object.assign(this, { quota, tinta, vietato, testa: 0, getti: new Map(), celle: new Map(), scesa: 0, giro: 0, visto: new Float32Array(N), s: 0, piena: false })
    const g = this.g = new THREE.BufferGeometry(), attr = (n, l) => { const q = new THREE.BufferAttribute(new Float32Array(N * C * l), l); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q); return q }, I = []
    this.P = attr('position', 3); this.M = attr('normal', 3); this.D = attr('dati', 4); this.T = attr('tinta', 4) // dati: di traverso, metri, quanta ne resta, nascita · tinta: colore, mezza larghezza (sotto zero: tirata dagli sci)
    for (let i = 1; i < this.M.array.length; i += 3) this.M.array[i] = 1; const pezzo = (k, q, L) => { for (let j = 0; j < C - 1; j++) { const a = k * C + j, b = q * C + j; L.push(a, a + 1, b, a + 1, b + 1, b) } }
    for (let k = 0; k < N; k++) pezzo(k, (k + 1) % N, I); g.setIndex(I); this.m = new THREE.Mesh(g, materia(U, pelle, rumore)); this.m.frustumCulled = false; this.m.visible = false; this.m.receiveShadow = true; this.m.renderOrder = 3.3; this.m.userData.senzaPiede = true; scena.add(this.m)
    this.memoria = new Memoria({ quale: 'vernice', lungo: 20, giunta: 1, margine: 30, quota, maglie: [this.m], attributi: [[this.P, C * 3, 0, 'position'], [this.M, C * 3, 0, 'normal'], [this.D, C * 4, 0, 'dati'], [this.T, C * 4, 0, 'tinta']], indici: [(k, L) => pezzo(k, k + 1, L)] })
    this.memoria.riempi = (q, A, resta) => { if (q === 2) for (let i = 2; i < A.length; i += 4) A[i] *= resta }
  }
  /** Una sezione: centro, verso, mezza larghezza, altezza, quanta vernice (0 = qui la striscia è interrotta). */
  sezione(x, z, dx, dz, largo, alta, quanto, c, t, tirata = false) {
    if (quanto && this.vietato(x, this.quota(x, z) + 0.2, z)) quanto = 0 // attorno ai bambini, alla scuola e ai maestri la striscia non c'è, neanche tirata dagli sci
    const k = this.testa, { P, M, D, T } = this, col = this.tinta(c); this.memoria.salva(k, N, this.visto); this.visto[k] = this.scesa; const e = 0.15, y0 = this.quota(x, z), nx = -(this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), nz = -(this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), nl = Math.hypot(nx, 1, nz)
    for (let j = 0; j < C; j++) { const u = j / (C - 1) * 2 - 1, i = k * C + j, X = x - dz * u * largo, Z = z + dx * u * largo; P.setXYZ(i, X, this.quota(X, Z) + alta * Math.max(0, 1 - 2.2 * u * u) - 0.002, Z); M.setXYZ(i, nx / nl, 1 / nl, nz / nl); D.setXYZW(i, u, this.s, quanto, t); T.setXYZW(i, col[0], col[1], col[2], tirata ? -largo : largo) }
    for (const q of [P, M, D, T]) { q.addUpdateRange(k * C * q.itemSize, C * q.itemSize); q.needsUpdate = true } this.testa = (k + 1) % N; if (!this.testa) this.piena = true; this.g.setDrawRange(0, (this.piena ? N : Math.max(0, this.testa - 1)) * (C - 1) * 6); this.m.visible = true; if (y0 === undefined) return
    if (quanto && !tirata) { /* quella tirata è un velo: non sporca un'altra volta gli sci che la lasciano */ const q = chiave(x, z); let L = this.celle.get(q); if (!L) { if (this.celle.size > 1500) this.celle.clear(); this.celle.set(q, (L = [])) } if (L.length > 60) L.splice(0, 30); L.push([k, x, z, largo, c]) }
  }
  /** Una palla del getto q.getto tocca terra. Vero: è entrata nella striscia; falso: è troppo lontana dalla precedente, fa macchia da sola. */
  cade(q, y, t) {
    const daCapo = { x: q.x, z: q.z, t, v: 0, prima: true, corre: false, fila: 0, dx: undefined, w: undefined, a: undefined, q: undefined }
    let G = this.getti.get(q.getto); if (!G) { for (const [k, g] of this.getti) if (t - g.t > 3) this.getti.delete(k); this.getti.set(q.getto, daCapo); return false }
    const px = q.x - G.x, pz = q.z - G.z, l = Math.hypot(px, pz), dritto = G.dx === undefined ? 0 : (px * G.dx + pz * G.dz) / (l * Math.hypot(G.dx, G.dz) || 1); G.v += q.r ** 3 * 4.19; if (l > STACCO || t - G.t > 0.5) { this.chiudi(G, t); Object.assign(G, daCapo); return false }
    G.t = t
    if (!G.corre) { // la striscia comincia solo quando le palle cadono davvero in fila: chi spruzza da fermo fa macchie, non un nastro attorcigliato
      if (l < 0.14) return false; G.fila = dritto > 0.88 ? G.fila + 1 : 0; if (G.fila < 2) { Object.assign(G, { x: q.x, z: q.z, v: 0, dx: px / l, dz: pz / l }); return false } G.corre = true
    } else if (l < Math.max(PASSO, 0.8 * G.w)) { G.w = Math.min(0.24, G.w + 0.004); return true }
    else if (Math.acos(limita(dritto, -1, 1)) * G.w > 0.9 * l) { this.chiudi(G, t); Object.assign(G, daCapo); return false } // gira più stretto di quanto è larga: il lato dentro tornerebbe indietro
    const sez = G.v / l, w1 = limita(6.4 * Math.sqrt(sez), 0.085, 0.27) * fra(0.88, 1.12), a1 = limita(sez / w1 * 2.6, 0.006, 0.030), q1 = limita(1.25 - l * 0.62, 0.42, 1), dx1 = px / l, dz1 = pz / l; G.v = 0; const X0 = G.x, Z0 = G.z, dx0 = G.dx ?? dx1, dz0 = G.dz ?? dz1, w0 = G.w ?? w1 * 0.5, a0 = G.a ?? a1 * 0.5, q0 = G.q ?? 0.5, m = Math.max(1, Math.floor(l / PASSO))
    if (G.prima) { G.prima = false; this.sezione(X0 - dx1 * 0.05, Z0 - dz1 * 0.05, dx1, dz1, w0 * 0.6, 0, 0, q.c, t); this.s += 0.05 }
    const h0 = l * 0.9, vv = [dx0 * h0, dz0 * h0, dx1 * h0, dz1 * h0]; let x = X0, z = Z0
    for (let i = 1; i <= m; i++) { const u = i / m, u2 = u * u, u3 = u2 * u, H = (p0, v0, p1, v1) => (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * v0 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * v1, X = H(X0, vv[0], q.x, vv[2]), Z = H(Z0, vv[1], q.z, vv[3]), ex = X - x, ez = Z - z, el = Math.hypot(ex, ez) || 1; this.s += el
      this.sezione(X, Z, ex / el, ez / el, w0 + (w1 - w0) * u, a0 + (a1 - a0) * u, q0 + (q1 - q0) * u, q.c, t); x = X; z = Z; G.ex = ex / el; G.ez = ez / el }
    Object.assign(G, { x: q.x, z: q.z, dx: dx1 * 0.6 + dx0 * 0.4, dz: dz1 * 0.6 + dz0 * 0.4, w: w1, a: a1, q: q1, c: q.c }); return true
  }
  /** La striscia finisce: una sezione vuota, così non si lega a quella che comincia altrove. */
  chiudi(G, t) { if (G.prima || G.ex === undefined) return; this.s += 0.06; this.sezione(G.x + G.ex * 0.07, G.z + G.ez * 0.07, G.ex, G.ez, G.w * 0.5, 0, 0, G.c ?? 0, t); this.sezione(G.x + G.ex * 0.07, G.z + G.ez * 0.07, G.ex, G.ez, 0, 0, 0, G.c ?? 0, t); G.ex = undefined }

  /** Uno sci (o uno scarpone) che passa in (x, z): toglie, spinge ai lati e si porta dietro il colore. S si tiene per ogni sci: { x, z, c, ha }. Chi è protetto non la chiama mai. */
  passa(S, x, z, t, largo = 0.05) {
    if (S.x === undefined) { S.x = x; S.z = z; S.ha = 0; return } const mx = x - S.x, mz = z - S.z, l = Math.hypot(mx, mz); if (l < 0.10) return; if (l > 4) { S.x = x; S.z = z; this.posa_(S, t); return }
    const dx = mx / l, dz = mz / l, n = Math.ceil(l / 0.10); let tolta = 0
    for (let i = 1; i <= n; i++) { const X = S.x + mx * i / n, Z = S.z + mz * i / n; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [k, sx, sz, w, c] of this.celle.get((Math.floor(X / CELLA) + a) * 65536 + Math.floor(Z / CELLA) + b) ?? []) { if ((sx - X) ** 2 + (sz - Z) ** 2 > (w + 0.12) ** 2) continue
        for (let j = 0; j < C; j++) { const o = k * C + j, d = Math.hypot(this.P.getX(o) - X, this.P.getZ(o) - Z); if (d > largo + 0.05) continue; const q = this.D.getZ(o), p = d < largo ? 0.30 : 0.85; if (q > 0.31) { this.D.setZ(o, Math.max(0.30, q * p)); tolta += q * (1 - p); S.c = c; this.D.addUpdateRange(o * 4, 4); this.D.needsUpdate = true } } } }
    if (tolta > 0) S.ha = Math.min(1, S.ha + tolta * 0.35)
    if (S.ha > 0.06 && !(tolta > 0)) { // fuori dalla striscia: la tira, sempre meno
      if (!S.tira) { S.tira = true; this.sezione(S.x, S.z, dx, dz, largo, 0, 0, S.c, t, true) } for (let i = 1, m = Math.ceil(l / 0.16); i <= m; i++) { this.s += l / m; S.ha *= Math.exp(-l / m / 2.6); this.sezione(S.x + mx * i / m, S.z + mz * i / m, dx, dz, largo * fra(1.0, 1.35), 0.0025, 0.30 + 0.45 * S.ha, S.c, t, true) } S.dx = dx; S.dz = dz; S.x = x; S.z = z; if (S.ha <= 0.06) this.posa_(S, t) } else { this.posa_(S, t); S.x = x; S.z = z }
  }
  posa_(S, t) { if (S.tira) { S.tira = false; this.sezione(S.x, S.z, S.dx ?? 1, S.dz ?? 0, 0.02, 0, 0, S.c, t, true) } }
  /** Nevica (metri caduti in tutto): due sezioni per quadro. Il gatto ha rifatto la neve: quella sezione non c'è più. */
  riempi(scesa) {
    this.scesa = scesa; if (!this.m.visible) return; for (let g = 0; g < 3; g++) { const k = this.giro = (this.giro + 1) % N, i = k * C, da = scesa - this.visto[k], x = this.P.getX(i + 4), z = this.P.getZ(i + 4); if (!x && !z) continue; const via = Math.abs(this.quota(x, z) - this.P.getY(i + 4)) > 0.06; if (!via && da < 0.003) continue
      const r = via ? 0 : Math.exp(-da / 0.09); this.visto[k] = scesa; for (let j = 0; j < C; j++) this.D.setZ(i + j, this.D.getZ(i + j) * r); this.D.addUpdateRange(i * 4, C * 4); this.D.needsUpdate = true }
  }
  passo(dt, t) { for (const [k, G] of this.getti) if (t - G.t > 0.6) { this.chiudi(G, t); this.getti.delete(k) } }
  aggiorna(x, z) { this.memoria.aggiorna(x, z, this.scesa) }
  /** Vuota ma presente: la scheda la prepara prima che serva. */
  scalda() { this.m.visible = true }
  via() { this.memoria.scorda(); this.P.array.fill(0); this.D.array.fill(0); this.P.needsUpdate = this.D.needsUpdate = true; this.testa = 0; this.piena = false; this.getti.clear(); this.celle.clear(); this.g.setDrawRange(0, 0); this.m.visible = false }
}
