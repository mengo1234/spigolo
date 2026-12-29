// Come si muovono i rami. (Il posto 63 vuol dire: questo è un fusto caduto.) Ogni ramo maestro ha un numero e un attacco sul tronco (attributo `perno`, src/alberi.js) e gira tutto intero attorno a quello, più in punta che alla base.
// Il vento lo fa lo shader, dall'aria vera del posto (src/flusso.js): il fusto ondeggia lento, i rami più svelti e ognuno col suo passo, le punte tremano; la neve appesantisce e smorza.
// Chi passa lo fanno i conti qui sotto: ogni ramo toccato è una molla, il corpo lo porta avanti finché scivola via dalla punta o sopra le spalle, poi torna oltrepassando e si calma.
// corpo(chi, x, y, z, raggio, alto): lo chiama a ogni fotogramma chiunque passi (chi scia, gli altri, motoslitta, gatto).
import { profilo } from './bosco-specie.js'
import * as THREE from 'three'
import { perLivello } from './qualita.js'
import { ARIA_VIVA } from './spruzzi.js'
import { nudo, potato } from './boschetto.js'
import { branche } from './latifoglia.js'

/** alberi: quanti si muovono coi conti veri nello stesso momento; altri: metri entro cui contano anche gli altri che passano. */
export const PALCHI = { alberi: 14, altri: 45 }
perLivello(PALCHI, { leggera: { alberi: 6, altri: 0 }, media: { alberi: 9, altri: 25 }, ultra: { alberi: 24, altri: 60 } })
const TANTI = 128, POSTI = 25, LATO = 16, MAGLIA = 7, PASSO = 24, limita = (v, a, b) => Math.min(b, Math.max(a, v)), G2 = Math.PI * 2, U = [0.32, 0.5, 0.68, 0.84, 1]
const trama = (l, a, tipo, filtro) => { const n = l * a * 4, t = new THREE.DataTexture(tipo === THREE.HalfFloatType ? new Uint16Array(n) : new Float32Array(n), l, a, THREE.RGBAFormat, tipo); t.minFilter = t.magFilter = filtro; t.needsUpdate = true; return t }

/** Quello che lo shader del bosco legge. uBrezza: il vento attorno alla macchina da presa, metri al secondo; uPalchi: di quanto è girato ogni ramo toccato (di lato, in su), una riga per albero. */
export const VENTO_ALBERI = { uBrezza: { value: trama(LATO, LATO, THREE.HalfFloatType, THREE.LinearFilter) }, uBrezzaDove: { value: new THREE.Vector3(0, 0, 1 / (LATO * MAGLIA)) }, uPalchi: { value: trama(TANTI, POSTI, THREE.FloatType, THREE.NearestFilter) } }
/** Un ramo appeso pende di tanto, dal punto dove si è strappato. */
const APPESO = 1.12
export const SCUOTE = /* glsl */`
      uniform highp sampler2D uBrezza, uPalchi; uniform vec3 uBrezzaDove;
      // i rami che si sono strappati ma restano appesi alle fibre: un bit ciascuno sopra ai numeri della neve (src/neve-rami.js)
      bool pende(int k){ int b=int((k<=12 ? spoglio.y : spoglio.z)/4096.); return ((b>>((k-1)%12))&1)==1; }
      vec3 vento(vec3 p, vec3 pie, float grande, float lontananza, bool appeso){
        vec2 ax=instanceMatrix[0].xz, az=instanceMatrix[2].xz; float largo=length(instanceMatrix[0].xyz), dritto=smoothstep(.75,.92,instanceMatrix[1].y/grande), k=uVento*(1.-smoothstep(60.,95.,lontananza))*dritto; int posto_=int(spoglio.x/4096.);
        vec2 l=vec2(0.); float f=0., seme=fract(sin(dot(pie.xz,vec2(.129898,.78233)))*437.585); if(k>0.){ vec2 w=texture2D(uBrezza,(pie.xz-uBrezzaDove.xy)*uBrezzaDove.z+.5).xy*k; l=vec2(dot(w,ax),dot(w,az))/largo; f=length(l); }
        if(perno.y>=1.){ // il ramo gira attorno al suo attacco: g di lato, s in su
          float a=fract(perno.y)*6.2831853, n=floor(perno.y), q=clamp(dot(p.xz,vec2(cos(a),sin(a)))/perno.z,0.,1.2), curva=.45+.55*q, g=0., s=0., libero=vManca; vec2 d=vec2(cos(a),sin(a));
          s+=.20*vManca; // scarico, il ramo si rialza
          if(f>.05){ float c=fract(n*.61803+seme*7.), lungo=perno.z*largo, om=6.2831853*(.75+.75*c)*clamp(1.5/sqrt(max(lungo,.1)),.7,2.4), va=mix(.42,1.,libero), osc=min(.12,.024*f/(1.+.08*f))*va, tira=min(.30,.006*f+.0030*f*f)*va, fase=n*2.39996+seme*6.2831853;
            g+=dot(l,vec2(-d.y,d.x))/f*tira+osc*.75*sin(uTempo*om+fase-q*1.3)+osc*.3*sin(uTempo*om*2.3+fase*3.-q*2.); s+=-dot(l,d)/f*tira*.55+osc*sin(uTempo*om*1.13+fase*1.7-q*1.5); }
          if(posto_>0 && posto_<60){ vec4 t=texelFetch(uPalchi,ivec2(int(n),posto_),0); g+=t.x; s+=t.y; }
          if(appeso){ float r0=perno.z*.11; vec2 b=d*r0; float h=${APPESO.toFixed(2)}-s, c=cos(h), z=sin(h); vec2 o=p.xz-b; float r=dot(o,d); vec2 fuori=o-d*r; float y=p.y-perno.x; // strappato: pende dalle fibre, di piatto contro il fusto
            if(q>.09){ p.y=perno.x+y*c-r*z; p.xz=b+fuori+d*(r*c+y*z)+vec2(-d.y,d.x)*g*r; } }
          else { g*=curva; s*=curva; float r=dot(p.xz,d), y=p.y-perno.x, c=cos(s), z=sin(s); vec2 fuori=p.xz-d*r; p.y=perno.x+r*z+y*c; p.xz=fuori+d*(r*c-y*z); c=cos(g); z=sin(g); p.xz=vec2(p.x*c-p.z*z,p.x*z+p.z*c); }
          if(perno.w>0. && f>.05){ float m=perno.w*min(.035,.0045*f)/grande; p+=m*vec3(sin(uTempo*23.+p.y*310.+seme*40.),sin(uTempo*29.+p.x*350.+n),sin(uTempo*26.+p.z*330.)); } } // le punte tremano
        if(f>.05){ float cede=mix(4.2,1.,smoothstep(1.5,7.,grande)), piega=min(.08*grande,grande*.00024*f*f*cede), om=6.2831853*(3.4/grande+.12)*(.88+.24*seme), osc=piega*.42+grande*.0011*f*cede, su=p.y*max(p.y,0.); vec2 d=l/f;
          vec2 m=d*(piega+osc*sin(uTempo*om+seme*6.2831853))+vec2(-d.y,d.x)*osc*.55*sin(uTempo*om*.83+seme*17.); p.xz+=m*su/largo; p.y-=dot(m,m)*su*.6/(grande*grande); }
        return p; }`

let adesso = null
/** Un'altra persona che passa in (x, z), a `dist` metri da chi gioca: i rami si aprono anche per lei. */
export function passaFraIRami(chi, x, y, z, dist) { if (adesso && dist < PALCHI.altri) adesso.corpo(chi, x, y, z) }

export class Palchi {
  constructor(carico) { adesso = this; this.C = carico; this.posti = Array.from({ length: POSTI }, () => null); this.corpi = new Map(); this.celle = new Map(); this.t = 0; this.fila = 0; this.forme = [] }
  /** I rami di una specie, coi punti già pronti: raggio, angolo, altezza (in altezze d'albero). */
  forma(tipo, scheletro = 0) {
    const quale = tipo + 100 * scheletro; if (this.forme[quale]) return this.forme[quale]; const C = this.C, st = tipo === C.TIPI ? C.stampi[C.TIPI * 2] : C.stampi[tipo], P = st?.geometry.userData.palchi; if (!P?.length) return null
    return this.forme[quale] = (scheletro ? branche(scheletro, P) : P).map((p) => p && { i: p.i, num: p.num ?? 0, a: p.a, L: p.L, y: p.y, punti: U.map((u) => { const [x, y, z] = p.P(u); return [Math.hypot(x, z), Math.atan2(z, x), y, Math.min(1.2, (x * Math.cos(p.a) + z * Math.sin(p.a)) / p.L)] }) }).filter(Boolean)
  }
  /** Qualcuno è qui adesso. alto: fin dove arriva sopra i piedi. Il verso e la velocità li trova da solo. */
  corpo(chi, x, y, z, raggio = 0.30, alto = 1.75) { let b = this.corpi.get(chi); if (!b) this.corpi.set(chi, b = { x, y, z, px: x, pz: z, vx: 0, vz: 0, chi }); b.x = x; b.y = y; b.z = z; b.R = raggio; b.alto = alto; b.visto = this.t; return b }
  /** Un mezzo in (x, z): la motoslitta è un corpo solo, il gatto tre, larghi quanto la cabina e i cingoli. */
  mezzo(chi, f, gatto) { if (!gatto) { this.corpo(chi, f.x, f.y, f.z, 0.62, 1.55); return } const s = Math.sin(f.rotta), c = Math.cos(f.rotta); for (const [i, a] of [[0, 2.4], [1, 0], [2, -2.2]]) this.corpo(chi + i, f.x + s * a, f.y, f.z - c * a, 1.75, i === 1 ? 2.9 : 2) }
  /** Dopo che il bosco ha raccolto i vicini: chi sta in quale casella. */
  raccolti(b, n) { this.celle.clear(); for (let i = 0; i < n; i++) { const o = i * PASSO; if (b[o + 16] > this.C.TIPI || b[o + 13] < -9e3) continue; const k = Math.floor(b[o + 17] / 6) * 65536 + Math.floor(b[o + 18] / 6), q = this.celle.get(k); q ? q.push(o) : this.celle.set(k, [o]) } }

  /** Dà un posto all'albero s: da lì in poi i suoi rami sono molle vere. */
  prendi(s) {
    if (s.posto) return s.posto; let k = 0, calmo = 1e9; for (let i = 1; i <= Math.min(PALCHI.alberi, POSTI - 1); i++) { const q = this.posti[i]; if (!q) { k = i; break } if (!q.dentro && q.moto < calmo) { calmo = q.moto; k = i } } if (!k || (this.posti[k] && calmo > 0.25)) return 0
    if (this.posti[k]) this.lascia(k); const b = this.C.B.vicini[0], o = s.io * PASSO, F = this.forma(s.tipo, Math.max(0, Math.floor((b[o + 23] + 4) / 8) - 1)); if (!F) return 0; const largo = Math.hypot(b[o], b[o + 2]) || s.h
    const h = [[0.129898, 0.78233], [0.39346, 0.11135], [0.73156, 0.52235]].map(([u, v]) => { const n = Math.sin(s.x * u + s.z * v) * 437.585; return (n - Math.floor(n)) * G2 }), sua = s.h > 5 // la sagoma di quest'albero: gli stessi conti dello shader (src/alberi.js)
    const n = nudo(b[o + 22]), rami = F.filter((f) => !potato(f.y * s.h, f.a, n)).map((f) => ({ f, g: 0, s: 0, vg: 0, vs: 0, libero: 0, tocco: 0, P: f.punti.map(([r, a, y, q]) => { const m = sua ? 1 + profilo(y, h[0]) + 0.07 * Math.sin(y * 13 + h[1]) : 1, w = sua ? 0.045 * y * y : 0, x = Math.cos(a) * r * m + Math.cos(h[1]) * w, z = Math.sin(a) * r * m + Math.sin(h[1]) * w; return [Math.hypot(x, z) * largo, Math.atan2(z, x) - s.giro, (y + (sua ? y * 0.055 * Math.sin(y * 6 + h[2]) : 0)) * s.h, 0.45 + 0.55 * q] }), om: G2 * (1.0 + 0.6 * ((f.i * 0.618) % 1)) * limita(1.5 / Math.sqrt(Math.max(0.1, f.L * largo)), 0.8, 2.4), L: f.L * largo }))
    this.posti[k] = { s, rami, k, moto: 1, dentro: true, q: s.q.slice(), quieto: 0 }; s.posto = k; s.cambiato = true; return k
  }
  lascia(k) { const p = this.posti[k]; if (!p) return; p.s.posto = 0; p.s.cambiato = true; this.posti[k] = null; VENTO_ALBERI.uPalchi.value.image.data.fill(0, k * TANTI * 4, (k + 1) * TANTI * 4); VENTO_ALBERI.uPalchi.value.needsUpdate = true }
  /** Il ramo `num` si è appena strappato ma resta appeso: parte da com'era e cade dondolando. */
  strappa(s, num, spinta = 0) { if (!this.prendi(s)) return; const r = this.posti[s.posto].rami.find((q) => q.f.num === num); if (r) { r.s += APPESO; r.g *= 0.6; r.vg = spinta; r.vs = 0; r.appeso = true } this.posti[s.posto].quieto = 0 }
  /** Un colpo d'aria o al tronco: tutti i rami frustano. */
  frusta(s, dx, dz, forza) { if (!this.prendi(s)) return; const p = this.posti[s.posto]; p.quieto = 0; for (const r of p.rami) { const a = r.P[4][1]; r.vg += (-Math.sin(a) * dx + Math.cos(a) * dz) * forza * (0.7 + 0.6 * Math.random()); r.vs += forza * (Math.random() - 0.35) * 0.6 } }

  /** I conti di un fotogramma. */
  passo(t, dt, camera) {
    this.t = t; if (camera) this.soffia(t, camera.position.x, camera.position.z)
    for (const p of this.posti) if (p) p.dentro = false
    for (const [k, b] of this.corpi) {
      if (b.visto < t - 0.3 || b.visto > t + 1) { this.corpi.delete(k); continue }
      const mx = b.x - b.px, mz = b.z - b.pz, m = Math.hypot(mx, mz), v = dt > 0 ? m / dt : 0; b.vx = v < 45 ? mx / (dt || 1) : 0; b.vz = v < 45 ? mz / (dt || 1) : 0; b.v = v < 45 ? v : 0; b.daX = v < 45 ? b.px : b.x; b.daZ = v < 45 ? b.pz : b.z; b.px = b.x; b.pz = b.z
      const I = Math.floor(b.x / 6), J = Math.floor(b.z / 6), a = this.C.B.vicini[0]; for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (const o of this.celle.get(i * 65536 + j) ?? []) {
        const h = a[o + 5], su = (b.y + b.alto * 0.5 - a[o + 13]) / h; if (su > 1.05 || su < -0.4) continue; const tipo = a[o + 16], dx = a[o + 17] - b.x, dz = a[o + 18] - b.z, R = Math.min(5.5, h * (tipo === this.C.TIPI ? 0.42 : tipo === 4 ? 0.31 : tipo === 3 ? 0.23 : tipo === 5 ? 0.38 : 0.30)) + b.R; if (dx * dx + dz * dz > R * R) continue
        const io = o / PASSO; if (this.C.conStato[io]?.c) continue; const s = this.C.scheda(o); if (s.rotto) continue; const k = this.prendi(s); if (k) { const p = this.posti[k]; p.dentro = true; (p.chi ??= []).push(b) } }
    }
    let scritto = false
    for (const p of this.posti) if (p) { this.conta(p, dt); scritto = true; if (p.chi) p.chi.length = 0; if (p.dentro) p.quieto = 0; else if ((p.quieto += dt) > 0.6 && p.moto < 0.006 || p.s.rotto || p.quieto > 14) this.lascia(p.k) }
    if (scritto) VENTO_ALBERI.uPalchi.value.needsUpdate = true
  }
  conta(p, dt) {
    const { s, rami, chi } = p, D = VENTO_ALBERI.uPalchi.value.image.data, n = Math.max(1, Math.min(6, Math.ceil(dt * Math.max(60, ...(chi ?? []).map((b) => b.v / 0.10))))), h = dt / n; p.moto = 0; let botta = 0
    for (let i = 0; i < 12; i++) if (p.q[i] !== s.q[i]) { const da = Math.round((1 - p.q[i]) * 7) / 7, a = Math.round((1 - s.q[i]) * 7) / 7; p.q[i] = s.q[i]; if (da !== a) for (const r of rami) if (this.settore(r.f) === i) { r.s -= 0.20 * (a - da); r.vs += 0.9 * (a - da) } } // la neve se n'è andata: non salta su, ci arriva con la molla
    for (const r of rami) {
      const via = r.f.num && ((s.via ?? 0) >> (r.f.num - 1)) & 1; if (via) { r.appeso = r.f.num && ((s.appesi ?? 0) >> (r.f.num - 1)) & 1 } const manca = 1 - s.q[this.settore(r.f)], om = r.appeso ? 4.2 : r.om * (0.72 + 0.28 * manca), smorza = r.appeso ? 0.9 : 2 * om * (0.17 - 0.05 * manca); let toccato = false
      if (!via || r.appeso) for (let c = 0; c < n; c++) {
        const w2 = om * om, aria = 1 / (1 + (Math.abs(r.vg) + Math.abs(r.vs)) * r.L * 0.55 * h); r.vg *= aria; r.vs *= aria /* gli aghi fanno vela */; r.vg += (-w2 * r.g - smorza * r.vg) * h; r.vs += (-w2 * r.s - smorza * r.vs) * h; r.g += r.vg * h; r.s += r.vs * h
        if (chi && !r.appeso) for (const b of chi) { if (this.spinge(p, r, b, (c + 1) / n, h)) toccato = true } }
      if (toccato) { if (!r.tocco) botta++; r.tocco = 0.12 } else { r.tocco = Math.max(0, r.tocco - dt) }
      r.g = limita(r.g, -1.35, 1.35); r.s = limita(r.s, -0.9, 1.3); p.moto = Math.max(p.moto, Math.abs(r.g) + Math.abs(r.s), (Math.abs(r.vg) + Math.abs(r.vs)) * 0.12); const o = (p.k * TANTI + r.f.i) * 4; D[o] = r.g; D[o + 1] = r.s
    }
    if (botta) this.C.sfrega?.(s, botta, chi)
  }
  settore(f) { const u = f.y < 0.33 ? 0 : f.y < 0.62 ? 1 : 2; return u * 4 + Math.floor(((f.a / G2) % 1 + 1) % 1 * 4) }
  /** Il corpo b (a metà strada `m` del fotogramma) contro il ramo r: lo porta avanti di lato, lo fa salire sulle spalle, finché scappa. */
  spinge(p, r, b, m, h) {
    const { s } = p, andato = r.libero === b.chi, bx = b.daX + (b.x - b.daX) * m - s.x, bz = b.daZ + (b.z - b.daZ) * m - s.z, R = b.R + 0.07; const mano = r.g, corsa = (2.5 + b.v * 1.7) * h / r.L; let preso = false, vicino = false // corsa: la punta non va mai più svelta di così, anche se lo prendi vicino al tronco
    for (let i = 0; i < 5; i++) {
      const q = r.P[i], a = q[1] + r.g * q[3], w = q[0] * Math.cos(r.s * q[3]), y = s.y + q[2] + q[0] * Math.sin(r.s * q[3]) - b.y; if (y < 0.05 || y > b.alto + 0.10) continue
      const c = Math.cos(a), z = Math.sin(a), dx = c * w - bx, dz = z * w - bz, d = Math.hypot(dx, dz); if (andato) { vicino ||= d < R + 0.12; continue } if (d > R) continue
      const lato = -z * dx + c * dz, va = -z * b.vx + c * b.vz, verso = Math.abs(va) > 0.4 ? Math.sign(va) : Math.sign(lato) || 1 // nel verso in cui va il corpo: il ramo gli resta davanti
      const serve = Math.max(0, R - lato * verso) * 0.9, leva = Math.max(0.25, w) * q[3], sulle = limita((y - (b.alto - 0.55)) / 0.5, 0, 1), giro = Math.min(serve, (1.4 + Math.abs(va) * 1.35) * h) / leva // lo raggiunge appena più svelto di come passa: niente scatti
      const fondo = sulle > 0.3 ? 0.55 : 0.95; if (lato * verso < -0.25 * R || r.s > 0.6) { r.libero = b.chi; return preso } // è già passato: gli scivola dietro e torna, e finché gli è addosso non lo riprende
      if (r.g * verso > fondo) { r.vg = 0; preso = true; continue } // non si piega di più: resta premuto finché l'altro non è passato
      r.g += verso * Math.min(giro, 0.05 + fondo - r.g * verso) * (1 - 0.65 * sulle); r.g = limita(r.g, mano - corsa, mano + corsa); r.vg = limita(va / leva, -5, 5) * (1 - 0.5 * sulle); if (sulle > 0) { const su = Math.min(b.alto + 0.10 - y, (1.4 + b.v * 0.5) * h) / leva * sulle; r.s += su; r.vs = Math.max(r.vs, 0.6 * sulle) } else if (y < 0.45) r.s -= Math.min(0.05, h * 1.5); preso = true
    }
    if (andato && !vicino) r.libero = 0; return preso
  }

  /** Il vento di qui, letto su una griglia di sedici per sedici: un quarto per volta, basta e avanza. */
  soffia(t, cx, cz) {
    const T = VENTO_ALBERI.uBrezza.value, D = T.image.data, W = ARIA_VIVA.campo, x0 = (Math.round(cx / MAGLIA) - LATO / 2) * MAGLIA, z0 = (Math.round(cz / MAGLIA) - LATO / 2) * MAGLIA, spostato = x0 !== this.x0 || z0 !== this.z0, H = THREE.DataUtils.toHalfFloat, sopra = this.B0 ??= new Float32Array(LATO * LATO * 2)
    if (spostato) { if (this.x0 !== undefined) { const i0 = (x0 - this.x0) / MAGLIA, j0 = (z0 - this.z0) / MAGLIA, V = sopra.slice(); for (let j = 0; j < LATO; j++) for (let i = 0; i < LATO; i++) { const a = limita(i + i0, 0, LATO - 1), b = limita(j + j0, 0, LATO - 1), k = (j * LATO + i) * 2, q = (b * LATO + a) * 2; sopra[k] = V[q]; sopra[k + 1] = V[q + 1] } } this.x0 = x0; this.z0 = z0; VENTO_ALBERI.uBrezzaDove.value.set(x0 + LATO * MAGLIA / 2 - MAGLIA / 2, z0 + LATO * MAGLIA / 2 - MAGLIA / 2, 1 / (LATO * MAGLIA)) }
    const giri = this.pieno ? 1 : 4; this.pieno = true
    for (let g = 0; g < giri; g++) { const f = this.fila = (this.fila + 1) % 4; for (let j = 0; j < LATO; j++) for (let i = (j + f) % 4; i < LATO; i += 4) {
      const x = x0 + i * MAGLIA, z = z0 + j * MAGLIA, k = (j * LATO + i) * 2; let ax, az; if (W) { const o = W.soffio(x, z, 5); ax = o[0]; az = o[2] } else { const u = 2.6 + 1.1 * Math.sin(t * 0.31 + x * 0.05) + 0.8 * Math.sin(t * 0.83 + z * 0.06 + 2); ax = 0.8 * u; az = -0.6 * u } // senza il campo d'aria (le prove, la scuola): una brezza
      const m = giri > 1 ? 1 : 0.28; sopra[k] += (limita(ax, -24, 24) - sopra[k]) * m; sopra[k + 1] += (limita(az, -24, 24) - sopra[k + 1]) * m } }
    for (let k = 0; k < LATO * LATO; k++) { D[k * 4] = H(sopra[k * 2]); D[k * 4 + 1] = H(sopra[k * 2 + 1]) } T.needsUpdate = true
  }
}
