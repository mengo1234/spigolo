// La striscia di vernice sui muri: tenendo premuto, i colpi vicini diventano una fascia sola. Ogni colpo è un ritaglio di muro (sangue-muri.js) che conosce i colpi attorno:
// l'altezza è la somma di tutti, uguale da qualunque ritaglio la si guardi, quindi il bordo sta solo fuori. Ogni punto lo disegna il colpo più vicino. Ogni tanto una colatura, che esce dalla fascia.
//   .batte(C, D, c, r)   un colpo del getto nel punto C (da tocca) · .via()
import * as THREE from 'three'

const RIGHE = 220, VICINI = 14, LARGA = VICINI + 2, FASCIA = 512, GOCCIA = 1024, fra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), resto = (v) => v - Math.floor(v / 64) * 64

export const FASCIA_GLSL = /* glsl */`uniform highp sampler2D uV;
  float fascia(vec2 p,inout float eta){ // -1: lontano da quello che tocca a questo ritaglio, si butta subito senza altri conti
    float orlo=.006+3.*max(fwidth(p.x),fwidth(p.y)); int y=int(vCome.w+.5); vec4 o=texelFetch(uV,ivec2(0,y),0), g=texelFetch(uV,ivec2(1,y),0); int n=int(o.z+.5); bool goccia=vCome.x>${GOCCIA - 1}.;
    if(goccia&&(abs(p.x)>.034+orlo||p.y<-.03-orlo||p.y>g.x+.03+orlo)) return -1.;
    vec2 s=p+o.xy, m=p+vec2(sin(s.y*37.+1.3*sin(s.x*23.)),sin(s.x*31.+1.7*sin(s.y*29.)))*.0050+vec2(sin(s.y*97.+s.x*41.),sin(s.x*89.-s.y*37.))*.0016;
    float f=0., e=0., mio=9., altro=9.;
    for(int i=0;i<${VICINI};i++){ if(i>=n) break; vec4 q=texelFetch(uV,ivec2(2+i,y),0); float t=max(0.,uT-q.w), r=q.z*(1.-.45*exp(-t/.06)), d=length(m-q.xy), w=max(0.,1.-d*d/(2.25*r*r)); w*=w; f+=w; e+=w*t; float v=length(p-q.xy); if(i==0) mio=v; else { altro=min(altro,v); if(!goccia&&v<mio-orlo) return -1.; } }
    float c=0.; // la colatura: parte in mezzo alla fascia, ondeggia, si assottiglia e finisce con una goccia
    if(goccia){ float t=max(0.,uT-g.z), L=g.x*(1.-exp(-t/g.w)), u=clamp(p.y/max(L,.001),0.,1.), x=p.x-(sin(p.y*19.+o.w)+.45*sin(p.y*47.+o.w*3.)-sin(o.w)-.45*sin(o.w*3.))*.0035, w=g.y*mix(1.15,.55,u), d=length(vec2(x,p.y-clamp(p.y,0.,L)))/(1.5*w), b=length(vec2(x,(p.y-L)*.7))/(1.5*g.y*1.12); c=max(0.,1.-d*d); b=max(0.,1.-b*b); c=max(c*c*(.75+.2*u),b*b); e+=c*t; }
    bool via=goccia?c<=0.:altro<mio-.005; // si esce solo in fondo: chi sta accanto ha bisogno dell'altezza anche qui, se no restano cuciture
    f+=c; if(f<.02) return -1.; eta=e/max(f,.001); float a=clamp(fwidth(f)*.8,.03,.29), k=smoothstep(.30-a,.30+a,f), su=max(0.,f-.30), onda=.5+.5*sin(s.x*17.+2.*sin(s.y*13.))*sin(s.y*21.+1.4*sin(s.x*9.));
    float alta=1.-exp(-su*mix(.55,1.25,onda)); spesso=smoothstep(0.,.55,alta+.12*k); rilievo=k*(.55*sqrt(min(1.,su/.28))+1.1*alta); return via?0.:k; }
`

export class Fascia {
  constructor(muri, U) {
    this.muri = muri; this.d = new Float32Array(RIGHE * LARGA * 4); this.T = new THREE.DataTexture(this.d, LARGA, RIGHE, THREE.RGBAFormat, THREE.FloatType); this.T.needsUpdate = true; (U.uV ??= { value: null }).value = this.T; this.via()
  }
  via() { this.R = new Array(RIGHE).fill(null); this.i = 0; this.strada = 0; this.poi = 0.12; this.ultimo = null }
  batte(C, D, c, r) {
    const M = this.muri, n = C.F.n, p = C.p, su = Math.abs(n[1]) > 0.96, t = M.t; let v = null, dv = 9; const L = []
    for (const o of this.R) { if (!o || o.goccia || o.c !== c || o.Q.n === 0 || t - o.nata > 90) continue; const x = p[0] - o.p[0], y = p[1] - o.p[1], z = p[2] - o.p[2], d = Math.hypot(x, y, z); if (d > 1.4 * r + 1.6 * o.max || Math.abs(x * n[0] + y * n[1] + z * n[2]) > 0.05 || n[0] * o.n[0] + n[1] * o.n[1] + n[2] * o.n[2] < 0.85) continue; L.push(o); if (d / o.r < dv) { dv = d / o.r; v = o } }
    if (this.ultimo) this.strada += Math.min(0.12, Math.hypot(p[0] - this.ultimo[0], p[1] - this.ultimo[1], p[2] - this.ultimo[2])); this.ultimo = p; let q = v
    if (v && dv < 0.5) { v.r = Math.min(v.max, Math.sqrt(v.r * v.r + 0.22 * r * r)); this.scrivi(v); for (const o of v.vic) this.scrivi(o); this.strada += 0.012 } // si insiste nello stesso punto: si allarga e cola di più
    else {
      let ux = n[2], uz = -n[0]; const l = Math.hypot(ux, uz); const u = su ? [1, 0, 0] : [ux / l, 0, uz / l], w = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]]; if (!su && w[1] > 0) for (let i = 0; i < 3; i++) w[i] = -w[i]
      q = this.nuovo({ p, n, u, v: w, c, r, max: r * 1.32, nata: t, E: C.F.E, F: C.F.E ? null : M.zona.F.filter((f) => !f.E) }, L, r * 1.32 * 0.95, FASCIA, false, 0)
    }
    if (!su && this.strada > this.poi) { this.strada = 0; this.poi = fra(0.10, 0.42); const lunga = 0.05 + 0.40 * Math.random() ** 2.4, fine = fra(0.0065, 0.0125), dopo = fra(0.25, 1.3); this.nuovo({ ...q, goccia: [lunga, fine, t + dopo, fra(1.2, 6)], seme: fra(0, 6.28) }, [q, ...q.vic].filter((o) => !o.goccia), 0.0905, GOCCIA, true, dopo) }
  }
  nuovo(o, vicini, R, segno, cola, dopo) {
    const M = this.muri, i = this.i, era = this.R[i]; this.i = (i + 1) % RIGHE; if (era) { for (const q of era.vic) q.vic.delete(era); M.togli(era.Q); M.L = M.L.filter((q) => q !== era.Q); const k = M.attese.indexOf(era.Q); if (k >= 0) M.attese.splice(k, 1) }
    o.i = i; o.vic = new Set(vicini); this.R[i] = o; for (const q of vicini) { q.vic.add(o); if (!o.goccia) this.scrivi(q) } this.scrivi(o)
    M.attese.push(o.Q = { quando: M.t + dopo, p: o.p, n: o.n, u: o.u, v: o.v, E: o.E, F: o.F, quale: o.c * 32 + segno, larga: R, lunga: R, forza: 1, giro: i, cola }); return o
  }
  /** La riga di un colpo: dov'è nel disegno della parete, poi sé stesso e i più vicini, visti dal suo piano. */
  scrivi(o) {
    const d = this.d, k = o.i * LARGA * 4, P = (q, w) => (q.p[0] - o.p[0]) * w[0] + (q.p[1] - o.p[1]) * w[1] + (q.p[2] - o.p[2]) * w[2], s = (w) => resto(o.p[0] * w[0] + o.p[1] * w[1] + o.p[2] * w[2])
    const L = [...o.vic].filter((q) => !q.goccia).map((q) => [P(q, o.u), P(q, o.v), q.r, q.nata]); if (!o.goccia) L.unshift([0, 0, o.r, o.nata]); L.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])); L.length = Math.min(L.length, VICINI)
    d.set([s(o.u), s(o.v), L.length, o.seme ?? 0, ...(o.goccia ?? [0, 0, 0, 1])], k); L.forEach((q, j) => d.set(q, k + 8 + j * 4)); this.T.needsUpdate = true
  }
}
