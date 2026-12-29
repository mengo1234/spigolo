// Com'è la strada sotto le gomme: lastre di ghiaccio, neve fresca quando nevica, asfalto pulito e salato dove è passato lo spazzaneve.
// Una carta sola, a un metro per punto, che la fisica legge e lo shader dell'asfalto disegna: dove si vede ghiaccio si scivola, e da nessun'altra parte.
//   rosso: ghiaccio 0…1 · verde: pulita dallo spazzaneve 0…1
import * as THREE from 'three'
const N = 512, caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }, liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const onda = (s, k) => { const i = Math.floor(s), u = s - i, w = u * u * (3 - 2 * u); return caso(i, k) * (1 - w) + caso(i + 1, k) * w }
export const FONDO = { uCarta: { value: null }, uCartaDove: { value: new THREE.Vector4(0, 0, 1 / N, 0) } } // x, z dell'angolo, scala, accesa
const DURA = 420 // secondi perché la strada pulita torni come prima, mentre nevica; col sereno resta

/** Quanto ghiaccio c'è lì: a pezzi lungo la strada, quasi sempre su una corsia sola, lontano dagli incroci e dalle strisce. s metri lungo il tratto, l di lato (+ a destra), m mezza larghezza. */
export function lastra(t, s, l, m) {
  const c = Math.floor(s / 46), da = caso(t * 17 + 3, c); if (da > 0.44) return 0; const mezzo = (c + 0.3 + 0.4 * caso(c, t + 5)) * 46, lungo = 6 + 9 * caso(c + 9, t), largo = m * (0.45 + 0.4 * caso(c + 2, t + 8)), centro = (caso(c + 4, t) - 0.5) * m * 1.1
  const u = Math.abs(s - mezzo) / lungo, v = Math.abs(l - centro) / largo; return 1 - liscio(0.72, 1.02, Math.hypot(u, v) + 0.36 * (onda(s * 0.55 + l * 0.7, t + 21) - 0.5) + 0.2 * (onda(l * 1.4 - s * 0.3, t + 33) - 0.5))
}
export class FondoStrada {
  /** tratti di traffico.js; salva(x, z): vero dove il ghiaccio non ci va (fermata, strisce, piazzali). */
  constructor(tratti, salva = () => false) { this.tratti = tratti; this.salva = salva; this.D = new Uint8Array(N * N * 2); this.x0 = this.z0 = NaN; this.pulite = new Map(); this.t = 0; this.scritte = 0; const v = FONDO.uCarta; this.T = new THREE.DataTexture(this.D, N, N, THREE.RGFormat); this.T.magFilter = this.T.minFilter = THREE.LinearFilter; this.T.needsUpdate = true; v.value = this.T; this.posata = 0 }
  /** Prepara la carta attorno a (x, z): solo quando ci si è allontanati dal centro, un tratto per volta. */
  *rifai(x, z) {
    this.x0 = Math.round(x - N / 2); this.z0 = Math.round(z - N / 2); const D = this.D; D.fill(0); let n = 0
    for (let i = 0; i < this.tratti.length; i++) { const T = this.tratti[i], P = T.P; let s = 0; for (let k = 0; k < P.length; k++) {
      if (k) s += Math.hypot(P[k][0] - P[k - 1][0], P[k][2] - P[k - 1][2]); if (P[k][0] < this.x0 - 6 || P[k][0] > this.x0 + N + 6 || P[k][2] < this.z0 - 6 || P[k][2] > this.z0 + N + 6) continue
      const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / L, tz = (b[2] - a[2]) / L
      if (k > 14 && k < P.length - 15 && !this.salva(P[k][0], P[k][2])) for (let l = -T.m; l <= T.m; l += 0.5) { const g = lastra(i, s, l, T.m); if (g > 0.01) this.segna(P[k][0] - tz * l, P[k][2] + tx * l, 0, g) }
      const q = this.pulite.get(i * 65536 + k); if (q) this.riga(P[k], tx, tz, T.m, q); if (++n % 160 === 0) yield
    } }
    this.scritte = 1; FONDO.uCartaDove.value.set(this.x0, this.z0, 1 / N, 1)
  }
  segna(x, z, canale, v) { const i = Math.floor(x - this.x0), j = Math.floor(z - this.z0); if (i < 0 || j < 0 || i >= N || j >= N) return; const h = (j * N + i) * 2 + canale; this.D[h] = canale ? Math.round(v * 255) : Math.max(this.D[h], Math.round(v * 255)) }
  riga(p, tx, tz, m, q) { const v = this.quanto(q); for (let l = -m; l <= m; l += 0.5) { if (l > 0.3 ? !(q.lato & 1) : l < -0.3 ? !(q.lato & 2) : false) continue; this.segna(p[0] - tz * l, p[2] + tx * l, 1, v); if (q.g > 0) { const i = Math.floor(p[0] - tz * l - this.x0), j = Math.floor(p[2] + tx * l - this.z0); if (i >= 0 && j >= 0 && i < N && j < N) this.D[(j * N + i) * 2] *= 0.25 } } }
  quanto(q) { return Math.max(0, 1 - q.neve / DURA) }
  /** Lo spazzaneve è passato di qui: strada pulita, sale sul ghiaccio. */
  pulisci(i, k, verso = 0) {
    const T = this.tratti[i], P = T?.P; if (!P || !P[k]) return; const h = i * 65536 + k, era = this.pulite.get(h); this.pulite.set(h, { neve: 0, g: 1, lato: (era?.lato ?? 0) | (T.stretta || !verso ? 3 : verso > 0 ? 1 : 2) }); if (!(this.x0 === this.x0)) return
    const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; this.riga(P[k], (b[0] - a[0]) / L, (b[2] - a[2]) / L, T.m, this.pulite.get(h)); this.scritte++
  }
  passo(dt, x, z, posata = 0, cade = 0) {
    this.posata = posata; this.t += dt; if (cade > 0.02) for (const q of this.pulite.values()) q.neve += dt * cade
    if (!this.lavoro && !(Math.max(Math.abs(x - this.x0 - N / 2), Math.abs(z - this.z0 - N / 2)) < 110)) this.lavoro = this.rifai(x, z); if (this.lavoro) { for (let n = 0; n < 6; n++) if (this.lavoro.next().done) { this.lavoro = null; break } }
    if (cade > 0.02 && !this.lavoro && (this.ogni = (this.ogni ?? 0) - dt) < 0) { this.ogni = 25; if (this.pulite.size) this.lavoro = this.rifai(x, z) }
    if (this.scritte && !this.lavoro && (this.manda = (this.manda ?? 0) - dt) < 0) { this.manda = 0.5; this.scritte = 0; this.T.needsUpdate = true } // alla scheda al massimo due volte al secondo
  }
  legge(x, z) { const i = Math.floor(x - this.x0), j = Math.floor(z - this.z0); if (!(i >= 0 && j >= 0 && i < N && j < N)) return [0, 0]; const h = (j * N + i) * 2; return [this.D[h] / 255, this.D[h + 1] / 255] }
  /** 'ghiaccio', 'battuta' (neve sull'asfalto) o 'asfalto'. */
  che(x, z) { const [g, p] = this.legge(x, z); return g > 0.5 ? 'ghiaccio' : this.posata * (1 - p) > 0.35 ? 'battuta' : 'asfalto' }
}
/** Nel colore dell'asfalto (strade.js, granito): il ghiaccio è un velo grigio-azzurro lucido, la neve posata copre dove la lama non è passata. */
export const FONDO_COLORE = `
  float fsGhiaccio=0.; if(uCartaDove.w>.5 && vMapUv.x<.77){ vec2 uvF=(vPg.xz-uCartaDove.xy)*uCartaDove.z; if(uvF.x>0.&&uvF.y>0.&&uvF.x<1.&&uvF.y<1.){ vec4 fs=texture2D(uCarta,uvF); float g1=ng(vPg.xz*2.6), g2=ng(vPg.xz*11.);
    fsGhiaccio=smoothstep(.34,.60,fs.r+(g1-.5)*.24); float vene=1.-smoothstep(.0,.05,abs(ng(vPg.xz*1.7+5.)-.5)); vec3 lastra=mix(vec3(.30,.36,.42),vec3(.62,.70,.78),.25+.45*g1+.25*vene); diffuseColor.rgb=mix(diffuseColor.rgb,lastra*(.93+.14*g2),fsGhiaccio*.74);
    float netta=smoothstep(.25,.7,fs.g+(g1-.5)*.3), sale=step(.82,hg(floor(vPg.xz*70.)))*(1.-smoothstep(.16,.36,length(fract(vPg.xz*70.)-.5)))*netta*(1.-smoothstep(1.5,5.,length(vViewPosition))); diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.20*netta),vec3(.86),sale*.5);
    float strato=uFresca.x*(1.-netta); if(strato>.01){ float corsie=1.-smoothstep(.0,.30,abs(abs(vMapUv.x<.5?(vMapUv.x-.015625)/.4375*7.-3.5:(vMapUv.x-.515625)/.21875*4.5-2.25)-(vMapUv.x<.5?1.45:.9))-.18); float n=smoothstep(.42,.62,strato*1.25+(g1-.5)*.3-corsie*.16); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.835,.88)*(.94+.1*g2),n*.94); fsGhiaccio*=1.-n; } } }`
