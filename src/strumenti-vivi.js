// Gli strumenti che si muovono, visti da dentro: giri, velocità, ora, gradi, spie. Le lancette le disegna lo shader su un fondo stampato una volta; le scritte si ristampano solo quando cambiano.
// Auto: sopra il quadro e lo schermo del modello (abitacolo.js), sulle loro stesse forme. Gatto e motoslitte: una lastra dove stanno quadro e schermo in cabina-gatto.js e carena-moto.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { GLSL_ARIA, LUCE } from './luce.js'
import { posa, SCHERMO as VETRO } from './interni-veri.js'

const W = 1024, H = 360, F = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif', PI = Math.PI
/** Da che angolo parte la scala e quanto è lunga (y in giù, come sulla tela): in basso a sinistra, poi su e a destra. */
export const SCALA = { da: 0.78 * PI, lunga: 1.44 * PI }
/** Le due facce di ogni mezzo: [centro x, fino a, tacche grosse, che numeri]; la prima è il motore, la seconda la strada (km/h). */
export const QUADRI = {
  auto: { giri: [7, 7, 1], strada: [240, 6, 40], minimo: 0.8, massimo: 6.4, unita: '×1000/min' },
  lavoro: { giri: [6, 6, 1], strada: [180, 9, 20], minimo: 0.8, massimo: 5.1, unita: '×1000/min', lancette: true },
  gatto: { giri: [24, 6, 4], strada: [30, 6, 5], minimo: 8, massimo: 19, unita: '×100/min' },
  slitta: { giri: [10, 5, 2], strada: [140, 7, 20], minimo: 1.4, massimo: 8.6, unita: '×1000/min' },
}
/** Chi ha ancora il quadro a lancette e l'autoradio al posto dello schermo. */
export const DA_LAVORO = new Set(['furgoncino', 'fuoristrada'])
const R = 158, CX = [186, W - 186], CY = 184
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const trama = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t }
const scrivi = (g, t, x, y, px, col, peso = 600, dove = 'center') => { g.fillStyle = col; g.font = `${peso} ${px}px ${F}`; g.textAlign = dove; g.textBaseline = 'middle'; g.fillText(t, x, y) }
function fondo(g, D) {
  if (D.lancette) { // plastica opaca, anello cromato sottile, numeri color crema: niente cristalli liquidi
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H); for (const [i, [fino, n, passo]] of [D.giri, D.strada].entries()) { const x = CX[i], f = g.createLinearGradient(x - R, CY - R, x + R, CY + R); f.addColorStop(0, '#c9cbcc'); f.addColorStop(0.35, '#5c5f61'); f.addColorStop(0.7, '#25272a'); f.addColorStop(1, '#8d9092'); g.fillStyle = f; g.beginPath(); g.arc(x, CY, R, 0, 7); g.fill(); g.fillStyle = '#141414'; g.beginPath(); g.arc(x, CY, R - 7, 0, 7); g.fill()
      const giro = (da, a, l, c, r) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(x, CY, r, da, a); g.stroke() }; giro(SCALA.da, SCALA.da + SCALA.lunga, 2, '#e9dfc4', R * 0.89); if (!i) giro(SCALA.da + SCALA.lunga * 0.78, SCALA.da + SCALA.lunga, 9, '#c8281c', R * 0.86)
      for (let k = 0; k <= n * 4; k++) { const a = SCALA.da + SCALA.lunga * k / (n * 4), grossa = k % 4 === 0, r1 = R * (grossa ? 0.74 : k % 2 ? 0.84 : 0.80); g.strokeStyle = '#e9dfc4'; g.lineWidth = grossa ? 6 : 2.4; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.89, CY + Math.sin(a) * R * 0.89); g.lineTo(x + Math.cos(a) * r1, CY + Math.sin(a) * r1); g.stroke(); if (grossa) scrivi(g, String(k / 4 * passo), x + Math.cos(a) * R * 0.57, CY + Math.sin(a) * R * 0.57, fino > 99 ? 21 : 30, '#e9dfc4', 700) }
      scrivi(g, i ? 'km/h' : D.unita, x, CY + R * 0.62, 19, '#a89f88', 600) } return
  }
  g.fillStyle = '#07080a'; g.fillRect(0, 0, W, H)
  for (const [i, [fino, n, passo]] of [D.giri, D.strada].entries()) {
    const x = CX[i], f = g.createRadialGradient(x, CY, R * 0.1, x, CY, R); f.addColorStop(0, '#1a1e24'); f.addColorStop(0.86, '#0a0c0f'); f.addColorStop(0.93, '#3d434a'); f.addColorStop(1, '#0a0b0d'); g.fillStyle = f; g.beginPath(); g.arc(x, CY, R, 0, 7); g.fill()
    for (let k = 0; k <= n * 5; k++) { const a = SCALA.da + SCALA.lunga * k / (n * 5), grossa = k % 5 === 0, rossa = i === 0 && k / (n * 5) > 0.84; g.strokeStyle = rossa ? '#ff3b2e' : '#f1f5f8'; g.lineWidth = grossa ? 5 : 2; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.88, CY + Math.sin(a) * R * 0.88); g.lineTo(x + Math.cos(a) * R * (grossa ? 0.75 : 0.82), CY + Math.sin(a) * R * (grossa ? 0.75 : 0.82)); g.stroke(); if (grossa) scrivi(g, String(k / 5 * passo), x + Math.cos(a) * R * 0.58, CY + Math.sin(a) * R * 0.58, fino > 99 ? 23 : 27, '#f1f5f8', 600) }
    scrivi(g, i ? 'km/h' : D.unita, x, CY + R * 0.62, 19, '#a9b2ba', 500)
  }
}
/** Il display fra i due quadranti e la fila delle spie. */
function display(g, D, s) {
  if (D.lancette) { // acqua e gasolio con le loro lancette, sotto l'orologio e il contachilometri a rulli
    g.fillStyle = '#0b0b0c'; g.fillRect(364, 62, W - 728, 240); for (const [x, da, a, q, rosso] of [[438, 'C', 'H', 0.52, 1], [586, 'E', 'F', 0.68, 0]]) {
      const A = (k) => PI * (1.12 + 0.76 * k), y = 156; g.fillStyle = '#55585a'; g.beginPath(); g.arc(x, y, 66, 0, 7); g.fill(); g.fillStyle = '#141414'; g.beginPath(); g.arc(x, y, 62, 0, 7); g.fill(); for (let k = 0; k <= 4; k++) { const b = A(k / 4); g.strokeStyle = k === (rosso ? 4 : 0) ? '#c8281c' : '#e9dfc4'; g.lineWidth = k % 2 ? 2.5 : 5; g.beginPath(); g.moveTo(x + Math.cos(b) * 54, y + Math.sin(b) * 54); g.lineTo(x + Math.cos(b) * (k % 2 ? 46 : 42), y + Math.sin(b) * (k % 2 ? 46 : 42)); g.stroke() }
      scrivi(g, da, x - 32, y + 16, 18, '#e9dfc4', 700); scrivi(g, a, x + 32, y + 16, 18, '#e9dfc4', 700); const b = A(q); g.strokeStyle = '#f2532d'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * 46, y + Math.sin(b) * 46); g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#26282a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill()
      if (rosso) { g.strokeStyle = '#a89f88'; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 44, 5, 0, 7); g.moveTo(x, y + 39); g.lineTo(x, y + 25); g.stroke() } else { g.fillStyle = '#a89f88'; g.fillRect(x - 8, y + 28, 12, 20); g.fillStyle = '#141414'; g.fillRect(x - 5, y + 31, 6, 6); g.strokeStyle = '#a89f88'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 4, y + 34); g.lineTo(x + 10, y + 38); g.lineTo(x + 10, y + 46); g.stroke() } }
    const cifre = s.sotto.replace(/\D/g, '').padStart(6, '0'); for (let i = 0; i < 6; i++) { const x = 436 + i * 26, f = g.createLinearGradient(0, 252, 0, 290); f.addColorStop(0, '#050505'); f.addColorStop(0.5, '#2c2c2c'); f.addColorStop(1, '#050505'); g.fillStyle = f; g.fillRect(x, 252, 24, 38); scrivi(g, cifre[i], x + 12, 272, 28, '#f1ead8', 600) } return
  }
  const x0 = 366, w = W - 732; g.fillStyle = '#0c141b'; g.beginPath(); g.roundRect(x0, 70, w, 226, 12); g.fill(); g.strokeStyle = '#26323c'; g.lineWidth = 2; g.stroke()
  scrivi(g, String(s.kmh), W / 2, 128, 82, '#f4fbff', 600); scrivi(g, 'km/h', W / 2, 180, 20, '#9fb0bc', 500); scrivi(g, s.ora, x0 + 18, 222, 30, '#dff1ff', 600, 'left'); scrivi(g, s.gradi, x0 + w - 18, 222, 30, s.gelo ? '#8fd0ff' : '#dff1ff', 600, 'right'); scrivi(g, s.sotto, W / 2, 268, 21, '#c0ccd4', 500)
}
const VERT = 'varying vec2 vU; void main(){ vU=quale; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'
const LUCI = /* glsl */`varying vec2 vU; uniform sampler2D tFondo; uniform vec4 uGiorno;
  // la stampa: al sole si legge per la luce che entra, al buio è retroilluminata. Esce già del colore giusto per lo schermo.
  vec4 fuori(vec3 c){ return vec4(uLineare>.5 ? pow(max(c,vec3(0.)),vec3(2.2))/max(.05,uEspo) : c,1.); }`
const QUADRO = GLSL_ARIA + LUCI + /* glsl */`uniform vec4 uAghi; uniform vec4 uSpie; uniform float uVelo, uPieno;
  float ago(vec2 p,vec2 c,float a){ vec2 d=p-c; float u=dot(d,vec2(cos(a),sin(a))), v=abs(dot(d,vec2(-sin(a),cos(a)))), l=mix(6.,2.2,clamp(u/${R}.,0.,1.)), z=fwidth(p.x)+.6; return smoothstep(l+z,l,v)*step(-26.,u)*smoothstep(${(R * 0.84).toFixed(1)}+z,${(R * 0.84).toFixed(1)},u); }
  void main(){ vec2 p=vec2(vU.x*${W}.,vU.y*${H}.); vec3 c=texture2D(tFondo,vec2(vU.x,1.-vU.y)).rgb; float luce=mix(.86,.30,uGiorno.w)*(1.-uAghi.z)+uAghi.z*mix(.96,.72,uGiorno.w); c*=luce; float dentro=step(366.,p.x)*step(p.x,${W - 366}.)*(1.-uPieno);
    c=mix(c,c*vec3(1.05,.93,.80),uAghi.z*uGiorno.w*(1.-dentro));
    vec2 A=vec2(${CX[0]}.,${CY}.), B=vec2(${CX[1]}.,${CY}.); float a=${SCALA.da.toFixed(4)}+${SCALA.lunga.toFixed(4)}*uAghi.x, b=${SCALA.da.toFixed(4)}+${SCALA.lunga.toFixed(4)}*uAghi.y;
    c*=1.-.55*max(ago(p-vec2(5.,8.),A,a),ago(p-vec2(5.,8.),B,b)); c=mix(c,vec3(1.,.27,.10)*mix(.98,.86,uGiorno.w),max(ago(p,A,a),ago(p,B,b))); // la lancetta e la sua ombra
    float m=min(length(p-A),length(p-B)); c=mix(c,vec3(.10,.11,.125)*(1.+.8*smoothstep(20.,4.,length(vec2(min(abs(p.x-A.x),abs(p.x-B.x))-3.,p.y-${CY - 5}.)))),smoothstep(23.,21.,m));
    for(int i=0;i<4;i++){ float d=length(p-vec2(${W / 2 - 78}.+52.*float(i),38.)); vec3 k=i==0?vec3(.18,.85,.36):i==1?vec3(.95,.66,.10):i==2?vec3(.96,.16,.12):vec3(.26,.56,1.); c=mix(c,mix(k*.10,k,uSpie[i]),smoothstep(13.,11.,d)); c+=k*uSpie[i]*.16*exp(-d*d/900.); }
    c+=vec3(.50,.58,.66)*uVelo*smoothstep(.0,.9,vU.y*0.7+vU.x*.35)*.05; gl_FragColor=fuori(c); }`
const SCHERMO = GLSL_ARIA + LUCI + /* glsl */`uniform float uAcceso; void main(){ vec3 c=texture2D(tFondo,vec2(vU.x,1.-vU.y)).rgb; gl_FragColor=fuori(mix(vec3(.02),c*mix(.88,.56,uGiorno.w),uAcceso)); }`
/** In vertexShader si usa `quale`: x da sinistra di chi guarda, y in giù, tutti e due 0–1. */
const materia = (uniforms, frag) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'attribute vec2 quale; ' + VERT, fragmentShader: frag, side: THREE.DoubleSide })

/** I triangoli del modello stampati con una zona del foglio (abitacolo.js), un millimetro più in fuori. */
export function pezzoDi(g, dentro) {
  const P = g.attributes.position, U = g.attributes.uv, K = g.attributes.che, N = g.attributes.normal, I = g.index.array, p = [], q = []; for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (!t.every((v) => K.getX(v) === 6)) continue; const u = t.map((v) => dentro(U.getX(v), U.getY(v))); if (u.some((v) => !v)) continue; t.forEach((v, j) => { p.push(P.getX(v) * 1e-4 + N.getX(v) * 0.0012, P.getY(v) * 1e-4 + N.getY(v) * 0.0012, P.getZ(v) * 1e-4 + N.getZ(v) * 0.0012); q.push(...u[j]) }) }
  if (!p.length) return null; const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('quale', new THREE.Float32BufferAttribute(q, 2)); return o
}
/** Una lastra w × h: posizione, giro YXZ, e di quanto sta davanti alla sua faccia. verso: 1 guarda +z, −1 guarda −z. */
function lastra(w, h, [x, y, z], [a, b, c], avanti, verso) {
  const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv, q = []; for (let i = 0; i < U.count; i++) q.push(U.getX(i), 1 - U.getY(i)); g.setAttribute('quale', new THREE.Float32BufferAttribute(q, 2)); if (verso < 0) g.rotateY(PI); g.translate(0, 0, avanti * verso); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c, 'YXZ')), new THREE.Vector3(1, 1, 1))); return g
}
/** Nelle auto e nel gatto il quadro del modello sta basso e il mozzo del volante lo copre. Quello vivo sta a sbalzo, dove l'occhio passa fra la corona e il mozzo: { o, y, z, a } centro e inclinazione. */
export function cruscotto(M, d, occhio) {
  const { o, y, z, r, pende } = M.volante, [, ey, ez] = occhio, su = Math.atan2(ey - (y + (r - 0.014) * Math.cos(pende)), z + r * Math.sin(pende) - ez), giu = Math.atan2(ey - (y + 0.056), z + 0.028 - ez), a = (su + giu) / 2, zc = Math.max(z + r * Math.sin(pende) + 0.05, quadroZ(d) - 0.075); return { o, y: ey - Math.tan(a) * (zc - ez), z: zc, a, su, giu }
}
const quadroZ = (d) => { let z = 9; const g = d.g, K = g.attributes.che, U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < K.count; i++) if (K.getX(i) === 6 && U.getX(i) < 0.501 && U.getY(i) < 0.197) z = Math.min(z, P.getZ(i) * 1e-4); return z }
const ZONA = (x0, x1, y1) => (u, v) => (u >= x0 - 0.002 && u <= x1 + 0.002 && v <= y1 + 0.002 ? [(u - x0) / (x1 - x0), v / y1] : null)
export class Strumenti {
  constructor(q, casa, G, occhio) {
    this.q = q; this.G = G; const di = this.di = q.auto ? 'auto' : q.T.di, D = this.D = QUADRI[di === 'auto' && DA_LAVORO.has(q.m.nome) ? 'lavoro' : di]; this.giri = D.minimo; this.v = 0; this.t = 0; this.scritto = ''; this.maglie = []
    const metti = (g, u, f) => { if (!g) return null; const o = new THREE.Mesh(g, materia({ uGiorno: LUCE.uGiorno, ...u }, f)); o.name = 'strumenti'; o.frustumCulled = false; o.userData.senzaPiede = true; casa.add(o); this.maglie.push(o); return o }
    this.c = tela(W, H); this.x = this.c.getContext('2d'); fondo(this.x, D); this.stampa = trama(this.c); this.u = { tFondo: { value: this.stampa }, uAghi: { value: new THREE.Vector4(0, 0, 1, 0) }, uSpie: { value: new THREE.Vector4() }, uVelo: { value: 1 }, uPieno: { value: D.lancette ? 1 : 0 } }
    if (di === 'slitta') metti(lastra(0.186, 0.072, [0, 1.072, 0.205], [0.75, 0, 0], 0.0175, -1), this.u, QUADRO)
    else { // il quadro a sbalzo col suo guscio e il piede che scende nella plancia
      const k = di === 'auto' ? cruscotto(q.M, q.m.dentro, occhio) : { o: 0, y: 1.778, z: 1.4, a: 0.5 }, gira = [-k.a, PI, 0]; metti(lastra(0.300, 0.1055, [k.o, k.y, k.z], gira, 0.0125, 1), this.u, QUADRO)
      const s = new THREE.Shape(), w = 0.158, h = 0.060, r = 0.016; s.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h)
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -0.010), piede = new THREE.BoxGeometry(0.11, 0.09, 0.05).translate(0, -0.085, -0.028)
      for (const p of [g, piede]) { p.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(k.o, k.y, k.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...gira, 'YXZ')), new THREE.Vector3(1, 1, 1))); const o = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.62, metalness: 0.05, userData: { insieme: [1, 0, 0] } })); o.name = 'guscio-strumenti'; o.frustumCulled = false; o.userData.senzaPiede = true; casa.add(o); this.maglie.push(o) }
    }
    if (di !== 'slitta') { this.s = di === 'auto' ? tela(960, 547) : tela(480, 300); this.sx = this.s.getContext('2d'); this.schermo = trama(this.s); this.uS = { tFondo: { value: this.schermo }, uAcceso: { value: 1 } }; const M = di === 'auto' && posa(q.m.dentro, 'schermo'); metti(M ? lastra(VETRO.w, VETRO.h, [0, 0, 0], [0, 0, 0], VETRO.avanti, -1).applyMatrix4(M) : di === 'auto' ? pezzoDi(q.m.dentro.g, ZONA(0.5, 0.8125, 0.1953)) : lastra(0.296, 0.186, [-0.545, 1.815, 1.285], [0.18, PI + 0.5, 0], 0.0085, 1), this.uS, SCHERMO) }
  }
  passo(dt, f, luci, cielo) {
    const D = this.D, q = this.q, v = Math.hypot(f.vx, f.vz), c = this.G.c, gas = Math.abs(limita(c.gas ?? 0, -1, 1)), vivo = q.motore ? 1 : 0, k = typeof f.giri === 'number' ? limita((f.giri - 0.1) / 0.9, 0, 1) : limita(0.62 * v / (q.T.di === 'gatto' ? 5.6 : 27) + 0.34 * gas, 0, 1)
    const mira = vivo * (D.minimo + (D.massimo - D.minimo) * k); this.giri += (mira - this.giri) * (1 - Math.exp(-dt * 6)); this.v += (v * 3.6 - this.v) * (1 - Math.exp(-dt * 7)); this.t += dt
    const lampo = this.t < 1.1 ? 1 : 0; this.u.uAghi.value.set(limita(this.giri / D.giri[0], 0, 1), limita(this.v / D.strada[0], 0, 1), vivo ? (luci ? 1 : 0.55) : 0.12, 0); this.u.uSpie.value.set(luci ? 1 : lampo, f.pattina > 0.25 && Math.sin(this.t * 22) > 0 ? 1 : lampo, q.vita < 0.45 || c.freno && q.auto ? 1 : lampo, luci ? 1 : lampo)
    if (this.uS) this.uS.uAcceso.value = vivo; const h = cielo?.h ?? 12, gradi = Math.round(-3 - 5 * (cielo?.nevicata?.cade ?? 0) - 6 * LUCE.uGiorno.value.w + 4 * Math.max(0, LUCE.uSoleV.value.y) * (1 - LUCE.uGrigio.value)), ora = `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`, kmh = Math.round(this.v)
    this.attesa = (this.attesa ?? 0) - dt; if (this.attesa > 0) return; this.attesa = 0.2 // cinque volte al secondo bastano: è una cifra, le lancette corrono da sole
    const o = { kmh, ora, gradi: `${gradi} °C`, gelo: gradi < 3, sotto: this.di === 'auto' ? `${(87342 + (q.id ?? 0) % 90).toLocaleString('it-IT')} km` : this.di === 'gatto' ? '4128 h' : '1906 km' }, chi = JSON.stringify(o); if (chi !== this.scritto) { this.scritto = chi; display(this.x, D, o); this.stampa.needsUpdate = true }
    if (this.uS && (this.giroS = ((this.giroS ?? 2) + 1) % 3) === 0) { this.D.lancette ? this.radio(o) : this.di === 'auto' ? this.strada(o) : this.lavoro(f, o); this.schermo.needsUpdate = true }
  }
  /** Lo schermo dell'auto: la cartina vera del posto, quella in piccolo che il gioco disegna già, con la freccia al centro. */
  strada(o) {
    const g = this.sx, m = document.getElementById('minimappa'), L = 960, A = 547, tondo = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }, linea = (P, l, c) => { g.strokeStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke() }
    g.fillStyle = '#05070a'; g.fillRect(0, 0, L, A); const mx = 96, my = 58, mw = 584, mh = 400; g.save(); g.beginPath(); g.roundRect(mx, my, mw, mh, 22); g.clip(); g.fillStyle = '#e3ebee'; g.fillRect(mx, my, mw, mh)
    if (m?.width > 8) { const l = m.width, w = l * 0.80, h = w * mh / mw; g.drawImage(m, l * 0.10, l * 0.5 - h / 2, w, h, mx, my, mw, mh) }
    else { for (const [x, y, a, b] of [[180, 140, 130, 70], [560, 330, 150, 90], [300, 400, 140, 60]]) { g.fillStyle = '#cfe0cf'; g.beginPath(); g.ellipse(x, y, a, b, 0.4, 0, 7); g.fill() } const via = [[90, 420], [220, 380], [330, 270], [430, 250], [520, 160], [690, 90]]; linea(via, 24, '#93a0aa'); linea(via, 17, '#fff'); g.fillStyle = '#e8641b'; g.beginPath(); g.moveTo(388, 226); g.lineTo(410, 274); g.lineTo(388, 262); g.lineTo(366, 274); g.fill() } g.restore()
    // in alto l'ora e i gradi, a sinistra la fila dei tasti, a destra radio e marcia
    scrivi(g, o.ora, 104, 31, 32, '#fff', 600, 'left'); scrivi(g, 'Racines', 388, 31, 25, '#aeb9c2', 500); scrivi(g, o.gradi, 676, 31, 30, o.gelo ? '#9fd8ff' : '#fff', 600, 'right'); for (let i = 0; i < 4; i++) tondo(880 + i * 12, 38 - i * 5, 8, 8 + i * 5, 2, i < 3 ? '#e8eef2' : '#46525c')
    tondo(18, 58, 60, 60, 16, '#1d7fd6'); const X = 48; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X, 70); g.lineTo(X + 16, 106); g.lineTo(X, 98); g.lineTo(X - 16, 106); g.fill() // cartina
    for (const [i, y] of [158, 228, 298, 368].entries()) { tondo(18, y - 30, 60, 60, 16, '#141a20'); const c = '#c9d3da'; if (i === 0) { linea([[X - 10, y + 12], [X - 10, y - 14], [X + 14, y - 18], [X + 14, y + 8]], 4, c); for (const [x, k] of [[X - 15, 13], [X + 9, 9]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y + k, 6, 0, 7); g.fill() } } else if (i === 1) { g.strokeStyle = c; g.lineWidth = 10; g.beginPath(); g.arc(X + 10, y - 10, 24, PI * 0.56, PI * 0.94); g.stroke() } else if (i === 2) { linea([[X - 18, y + 12], [X - 14, y - 2], [X - 6, y - 12], [X + 8, y - 12], [X + 15, y - 2], [X + 18, y + 12], [X - 18, y + 12]], 4, c) } else for (const [a, b] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) tondo(X + a - 6, y + b - 6, 12, 12, 4, c) }
    tondo(698, 58, 244, 236, 22, '#11171d'); const f = g.createLinearGradient(716, 76, 806, 166); f.addColorStop(0, '#e2662b'); f.addColorStop(1, '#5b2a66'); tondo(716, 76, 90, 90, 14, f); linea([[728, 148], [750, 112], [764, 130], [778, 104], [796, 148]], 5, 'rgba(255,255,255,.9)'); scrivi(g, 'Radio Cima', 820, 102, 22, '#fff', 600, 'left'); scrivi(g, '98,4 FM', 820, 134, 20, '#8f9ba5', 500, 'left')
    tondo(716, 188, 208, 6, 3, '#2a333b'); tondo(716, 188, 124, 6, 3, '#e2662b'); for (const [x, s] of [[754, -1], [886, 1]]) { g.fillStyle = '#e8eef2'; for (const k of [0, 15]) { g.beginPath(); g.moveTo(x + s * (k - 12), 224); g.lineTo(x + s * (k + 3), 238); g.lineTo(x + s * (k - 12), 252); g.fill() } } tondo(809, 222, 8, 32, 3, '#e8eef2'); tondo(824, 222, 8, 32, 3, '#e8eef2')
    tondo(698, 310, 244, 148, 22, '#11171d'); scrivi(g, String(o.kmh), 716, 366, 62, '#fff', 600, 'left'); scrivi(g, 'km/h', 718, 414, 20, '#8f9ba5', 500, 'left'); if (o.gelo) { g.save(); g.translate(890, 372); for (let k = 0; k < 6; k++) { g.rotate(PI / 3); linea([[0, 0], [0, -26]], 4, '#9fd8ff'); linea([[-7, -23], [0, -15], [7, -23]], 3, '#9fd8ff') } g.restore(); scrivi(g, 'Gelo', 890, 424, 18, '#9fd8ff', 600) }
    // sotto il clima
    tondo(96, 474, 846, 56, 18, '#11171d'); scrivi(g, '21,5°', 160, 503, 28, '#ffb27a', 600); scrivi(g, '20,0°', 878, 503, 28, '#9fd8ff', 600); for (let i = 0; i < 7; i++) tondo(454 + i * 20, 511 - i * 3, 12, 8 + i * 3, 3, i < 3 ? '#e8eef2' : '#333e47'); scrivi(g, 'AUTO', 330, 503, 20, '#e8eef2', 600); scrivi(g, 'A/C', 704, 503, 20, '#e8eef2', 600)
  }
  /** L'autoradio dei mezzi da lavoro: una lastra di cristalli ambrati, senza cartina. */
  radio(o) {
    const g = this.sx, L = 960, A = 547, T = '#ff9d3a', spento = '#35200c', caselle = (x, y, w, h, c, l = 3) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.roundRect(x, y, w, h, 8); g.stroke() }
    g.fillStyle = '#0d0703'; g.fillRect(0, 0, L, A); const f = g.createRadialGradient(480, 240, 60, 480, 240, 560); f.addColorStop(0, 'rgba(255,140,40,.13)'); f.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = f; g.fillRect(0, 0, L, A)
    scrivi(g, o.ora, 60, 62, 62, T, 700, 'left'); scrivi(g, o.gradi, 900, 62, 54, T, 700, 'right'); if (o.gelo) scrivi(g, 'GELO', 480, 62, 34, T, 700); g.fillStyle = spento; g.fillRect(56, 112, 848, 4)
    scrivi(g, 'FM 1', 60, 168, 34, T, 700, 'left'); scrivi(g, 'STEREO', 60, 216, 26, T, 600, 'left'); scrivi(g, '98,4', 520, 212, 172, T, 700); scrivi(g, 'MHz', 772, 264, 38, T, 600, 'left'); scrivi(g, 'RADIO CIMA', 480, 336, 50, T, 700)
    for (let i = 0; i < 16; i++) { g.fillStyle = i < 7 ? T : spento; g.fillRect(792 + (i % 8) * 14, 210 - (i % 8) * 6, 9, 10 + (i % 8) * 6); if (i === 7) break }
    for (let i = 0; i < 6; i++) { const x = 60 + i * 142; caselle(x, 402, 128, 92, i === 2 ? T : '#7a4a1b', i === 2 ? 6 : 3); scrivi(g, String(i + 1), x + 64, 450, 46, i === 2 ? T : '#b06d2a', 700) }
  }
  /** Lo schermo del gatto: quanto è alta la lama, quanta neve c'è sotto e quanta ne porta. */
  lavoro(f, o) {
    const g = this.sx, L = this.G.lama, b = this.q.visto?.lama ?? 0, neve = Math.round(28 + 62 * (f.T?.fresca?.(f.x, f.z) ?? 0.2)), M = this.G.M, S = Math.sin(f.rotta), C = Math.cos(f.rotta), y0 = M.altezza(f.x, f.z); g.fillStyle = '#081015'; g.fillRect(0, 0, 480, 300); g.fillStyle = '#14222b'; g.fillRect(12, 12, 306, 196)
    const Y = (d) => limita(150 - (M.altezza(f.x + S * d, f.z - C * d) - y0) * 26, 40, 204); g.fillStyle = '#2f7fb4'; g.beginPath(); g.moveTo(12, 208); for (let i = 0; i <= 16; i++) g.lineTo(12 + i * 19.1, Y(-3 + i * 0.9)); g.lineTo(318, 208); g.fill(); g.strokeStyle = '#e9f4fa'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 16; i++) g[i ? 'lineTo' : 'moveTo'](12 + i * 19.1, Y(-3 + i * 0.9)); g.stroke()
    g.fillStyle = '#e2a52c'; g.fillRect(12 + 19.1 * 6.9, Y(3.2) - 6 - b * 26, 12, -34); g.fillRect(70, Y(0) - 44, 74, 30); scrivi(g, String(neve), 334, 52, 58, '#8fe6b2', 700, 'left'); scrivi(g, 'cm neve', 336, 90, 22, '#93a3ac', 600, 'left'); scrivi(g, `${b >= 0 ? '+' : '−'}${Math.abs(b).toFixed(2).replace('.', ',')}`, 334, 138, 44, '#f2f6f8', 700, 'left'); scrivi(g, 'm lama', 336, 170, 22, '#93a3ac', 600, 'left'); scrivi(g, `${(L?.inPala ?? 0).toFixed(1).replace('.', ',')} m³`, 336, 200, 24, '#e2a52c', 600, 'left')
    for (const [i, [n, si]] of [['LAMA', b > 0.05], ['FRESA', !L?.fresaSu && Math.abs(f.v) > 0.3], ['LUCI', LUCE.uGiorno.value.w > 0.3], [o.ora, false]].entries()) { g.fillStyle = si ? '#d9831f' : '#24343e'; g.beginPath(); g.roundRect(12 + i * 116, 226, 106, 58, 9); g.fill(); scrivi(g, n, 65 + i * 116, 256, 27, '#f2f6f8', 700) }
  }
  togli() { for (const o of this.maglie) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose() } this.stampa.dispose(); this.schermo?.dispose() }
}
