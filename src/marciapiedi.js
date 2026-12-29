// Il marciapiede del paese e quello che sta sulla strada: cordolo di pietra e lastre, strisce pedonali, righe d'arresto, fermata, tombini, bagnato e
// sale, cartelli e lampioni. Le parti in rilievo le monta il lavoratore degli edifici (officina-case.js) coi suoi materiali; i segni a terra sono una
// maglia sola, qui sotto. Dove passa lo dice passeggio.js, che serve anche a chi ci cammina.
import * as THREE from 'three'
import { materiali } from './edile.js'
import { MARCIAPIEDE, STRISCE, VIOTTOLO, cordolo } from './passeggio.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** La strada della valle, un punto al metro: { x, z, y, nx, nz (verso il torrente), tx, tz, s }. */
export function passoPasso({ p, y }, x0, x1, passo = 1) {
  const L = []; let resto = 0, s = 0
  for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], l = Math.hypot(bx - ax, bz - az); if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1) continue
    for (let d = resto; d < l; d += passo) { const t = d / l, x = ax + (bx - ax) * t; s += passo; resto = d + passo - l; if (x < x0 || x > x1) continue; L.push({ x, z: az + (bz - az) * t, y: y[k] + (y[k + 1] - y[k]) * t, tx: (bx - ax) / l, tz: (bz - az) / l, nx: -(bz - az) / l, nz: (bx - ax) / l, s }) } }
  // le spezzate si raccordano: la direzione è la media di quattro metri
  return L.map((q, i) => { let a = 0, b = 0; for (let j = Math.max(0, i - 2); j <= Math.min(L.length - 1, i + 2); j++) { a += L[j].tx; b += L[j].tz } const l = Math.hypot(a, b); return { ...q, tx: a / l, tz: b / l, nx: -b / l, nz: a / l } })
}

/** La rampa di neve battuta che dal bordo della strada, un metro sopra il prato, scende al ponte: alza il terreno solo lì. `stendi` la disegna. */
export function rampa(via, m) {
  const P = passoPasso(via, 230, 262), cx = 245.3, LARGA = 9, LUNGA = 10
  const c = P.reduce((a, q) => (Math.abs(q.x - cx) < Math.abs(a.x - cx) ? q : a)), x0 = c.x - 13, x1 = c.x + 13, z0 = c.z - 4, z1 = c.z + 19
  const scosto = (x, z) => { let m2 = 1e9; for (let i = 1; i < VIOTTOLO.length; i++) { const [a, b] = VIOTTOLO[i - 1], u = VIOTTOLO[i][0] - a, w = VIOTTOLO[i][1] - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * w) / (u * u + w * w))); m2 = Math.min(m2, (x - a - u * t) ** 2 + (z - b - w * t) ** 2) } return Math.sqrt(m2) } // quanto si è lontani dal sentiero
  const quota = (x, z, d0 = -0.6) => { // quanto è alta lì, o -1e9
    let q = null, b = 1e9; for (const o of P) { const l = (o.x - x) ** 2 + (o.z - z) ** 2; if (l < b) { b = l; q = o } }
    const d = (x - q.x) * q.nx + (z - q.z) * q.nz - m, a = scosto(x, z); if (d < d0 || d > LUNGA || a > LARGA) return -1e9
    return q.y - 0.025 - 0.27 * Math.max(0, d) - 0.44 * Math.max(0, a - 1.7 + 0.35 * Math.sin(x * 1.1 + z * 0.8) * Math.min(1, Math.max(0, a - 1.7))) * Math.min(1, Math.max(0, d) / 1.6) - 0.12 * Math.max(0, d - 7.5) ** 2
  }
  const f = (x, z, h) => { if (!(x >= x0 && x <= x1 && z >= z0 && z <= z1)) return h /* anche per chi arriva senza numeri */; const q = quota(x, z, 0); return q > h ? q : h }
  f.stendi = (W, suolo) => {
    const T = P.filter((q) => Math.abs(q.x - c.x) < LARGA + 1), N = 24, bianca = new THREE.Color(0xf1f5fc), righe = T.map((q) => Array.from({ length: N + 1 }, (_, i) => { const d = m + 0.04 + (LUNGA + 0.4) * i / N, x = q.x + q.nx * d, z = q.z + q.nz * d, h = quota(x, z), s = suolo(x, z); return W.punto(x, h >= s - 0.004 ? h + 0.012 : s - 0.07, z, 0.8 + 0.16 * (0.5 + 0.5 * Math.sin(x * 0.7)), z / 3, bianca) }))
    for (let k = 0; k + 1 < righe.length; k++) for (let i = 0; i < N; i++) W.faccia(righe[k][i], righe[k][i + 1], righe[k + 1][i + 1], righe[k + 1][i])
  }
  return f
}

/** I pezzi da dare a Quartiere.aggiungi: il marciapiede a tratti di 24 m e gli arredi. */
export function pezzi(via, m, suolo) {
  const P = passoPasso(via, MARCIAPIEDE.x0, MARCIAPIEDE.x1), fuori = [], S = MARCIAPIEDE.lato
  for (let i = 0; i + 1 < P.length; i += 24) {
    const T = P.slice(i, i + 25), c = T[T.length >> 1], y = c.y
    fuori.push({ x: c.x, y, z: c.z, w: 25, d: 5, giro: 0, che: 'marciapiede', dato: { capo: i === 0, coda: i + 25 >= P.length, m, seme: i, punti: T.map((q) => [q.x - c.x, q.y - y, q.z - c.z, q.nx * S, q.nz * S, cordolo(q.x)]) } })
  }
  const vicino = (x) => P.reduce((a, q) => (Math.abs(q.x - x) < Math.abs(a.x - x) ? q : a)), arredo = (x, d, tipo, verso, o = {}) => { const q = o.via ?? vicino(x), a = q.x + q.nx * d, b = q.z + q.nz * d, y = Math.abs(d) < m + MARCIAPIEDE.largo + 0.1 && d < 0 ? q.y + cordolo(q.x) : suolo(a, b); fuori.push({ x: a, y, z: b, w: 1.5, d: 1.5, giro: Math.atan2(q.tx * verso, q.tz * verso), che: 'cartello', dato: { tipo, ...o.dato } }) }
  const [[sx]] = STRISCE, dietro = -(m + MARCIAPIEDE.largo + 0.12)
  arredo(sx - 2.9, dietro, 'strisce', -1); arredo(sx + 2.9, m + 0.75, 'strisce', 1)
  arredo(288, dietro, 'parcheggio', 1); arredo(240, dietro, 'trenta', -1)
  arredo(271, dietro - 0.2, 'sale', 0.0001); for (const x of [252, 277, 302, 326]) arredo(x, dietro - 0.1, 'lampione', -1)
  return fuori
}

/** Gli altri lampioni del paese: uno ogni `passo` metri dove ci sono case, ora da una parte ora dall'altra, mai in mezzo a un'altra via o contro un muro.
 *  case_: [{ x, z }] · libero(x, z): lì non c'è niente. Torna i pezzi per Quartiere.aggiungi. */
export function lampioni(vie, case_, suolo, libero, passo = 31) {
  const messi = [], fuori = []; for (const x of [252, 277, 302, 326]) { const P = passoPasso(vie[0], x - 3, x + 3); if (P.length) messi.push([P[P.length >> 1].x, P[P.length >> 1].z]) } // quelli del marciapiede
  const strade = vie.map((v) => ({ m: v.largo / 2, P: passoPasso(v, -1e9, 1e9, 2) }))
  strade.forEach(({ m, P }, n) => P.forEach((q, i) => {
    if (i % 2 || i < 3 || i > P.length - 4 || messi.some(([a, b]) => Math.hypot(q.x - a, q.z - b) < passo) || !case_.some((c) => Math.hypot(c.x - q.x, c.z - q.z) < 23)) return
    for (const l of messi.length % 2 ? [1, -1] : [-1, 1]) {
      const x = q.x + q.nx * l * (m + 0.95), z = q.z + q.nz * l * (m + 0.95); if (!libero(x, z) || strade.some((s, k) => s.P.some((o) => (k !== n || Math.abs(o.s - q.s) > 12) && Math.hypot(o.x - x, o.z - z) < s.m + 0.7))) continue
      messi.push([x, z]); fuori.push({ x, y: suolo(x, z), z, w: 1.5, d: 1.5, giro: Math.atan2(q.nz * l, -q.nx * l), che: 'cartello', dato: { tipo: 'lampione' } }); return // il braccio (+x) guarda la strada
    }
  }))
  return fuori
}

export function* marciapiede(C, { punti, m, seme, capo, coda }) {
  const M = materiali(), W = MARCIAPIEDE.largo, granito = M.T('conci', 0xb9b6b0, { neve: 0.12, mosso: 0.07 }), lastra = M.T('intonaco', 0x9b9a97, { neve: 0.1, mosso: 0.09 }), malta = M.T('intonaco', 0x6d6c6a, { neve: 0.2 })
  const Q = (i, d, h) => { const [x, y, z, nx, nz, a] = punti[i]; return [x + nx * (m + d), y + a + h, z + nz * (m + d)] }, su = [0, 1, 0]
  const mezzo = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t)
  for (let i = 0; i + 1 < punti.length; i++) {
    const a = (d, h) => Q(i, d, h), b = (d, h) => Q(i + 1, d, h)
    // il cordolo: un masso al metro, con lo spigolo smussato e un filo di fuga
    C.smussa(mezzo(a(0.075, -0.13), b(0.075, -0.13), 0.006), mezzo(a(0.075, -0.13), b(0.075, -0.13), 0.994), 0.15, 0.26, granito, 0.014, su)
    C.quad(malta, a(0.14, -0.018), a(W, -0.018), b(W, -0.018), b(0.14, -0.018)); C.quad(malta, a(W, -0.018), a(W, -0.4), b(W, -0.4), b(W, -0.018))
    // le lastre, tre per fila a giunti sfalsati; qualcuna ha ceduto un filo
    for (let r = 0; r < 3; r++) { const d0 = 0.158 + r * 0.514, n = 2; for (let k = 0; k < n; k++) { const t0 = k / n + 0.006, t1 = (k + 1) / n - 0.006, h = -0.004 * caso(seme + i * 6 + r * 2 + k, 3), c = d0 + 0.253; C.asta(mezzo(a(c, h - 0.02), b(c, h - 0.02), t0), mezzo(a(c, h - 0.02), b(c, h - 0.02), t1), 0.503, 0.04, lastra, su) } }
    if (i % 6 === 5) yield
  }
  for (const [i, si] of [[0, capo], [punti.length - 1, coda]]) if (si) C.quad(malta, Q(i, 0, 0), Q(i, W, 0), Q(i, W, -0.4), Q(i, 0, -0.4))
}

export function* cartello(C, { tipo }) {
  const M = materiali(), palo = M.zinco, retro = M.T('metallo', 0x9aa0a4, { neve: 0 }), t = (h) => M.T('tinta', h, { neve: 0 }), bianco = t(0xf2f3f1), blu = t(0x1f56a6), rosso = t(0xc4242a), nero = t(0x16181a)
  if (tipo === 'sale') { // la cassetta gialla del sale, col coperchio a spiovente
    const g = M.T('tinta', 0xe2b12c, { neve: 0.9 }); C.scatola(1.02, 0.62, 0.62, g, 0, 0.33, 0, 0); C.scatola(1.1, 0.06, 0.72, g, 0, 0.68, 0, 0.12); for (const x of [-0.36, 0, 0.36]) C.asta([x, 0.05, 0.318], [x, 0.6, 0.318], 0.06, 0.02, g); C.in(1, () => { C.scatola(0.2, 0.03, 0.04, nero, 0, 0.62, 0.35); C.scritta('SALZ · SALE', 0.62, 0, 0.36, 0.335, { colore: '#2b2416', alto: 0.11 }) }); return
  }
  if (tipo === 'lampione') { // palo rastremato zincato, braccio curvo, testa piatta a led verso la strada
    C.tondo([0, -0.4, 0], [0, 0.95, 0], 0.085, palo, 16); C.tondo([0, 0.95, 0], [0, 6.3, 0], 0.068, palo, 14, 0.045); C.tondo([0, 0.93, 0], [0, 0.98, 0], 0.095, palo, 16); C.in(1, () => { C.scatola(0.075, 0.34, 0.02, nero, 0, 0.55, 0.08); for (const y of [0.42, 0.68]) C.tondo([0, y, 0.088], [0, y, 0.095], 0.008, palo, 6) })
    const A = [[0, 6.3], [0.04, 6.62], [0.2, 6.86], [0.5, 6.98], [1.15, 7.02]]; for (let k = 1; k < A.length; k++) C.tondo([A[k - 1][0], A[k - 1][1], 0], [A[k][0], A[k][1], 0], 0.042, palo, 10, 0.038)
    C.lume(1.46, 6.6, 0, 6.5, '#ffdcae', { giu: 1, forza: 3 }); C.scatola(0.72, 0.07, 0.28, M.antracite, 1.42, 7.03, 0); C.scatola(0.5, 0.012, 0.2, M.luce, 1.46, 6.992, 0); C.scatola(0.66, 0.08, 0.24, M.neve, 1.42, 7.09, 0); return
  }
  const h = tipo === 'parcheggio' ? 2.35 : 2.3; C.tondo([0, -0.5, 0], [0, h + 0.72, 0], 0.03, palo, 12); C.tondo([0, h + 0.72, 0], [0, h + 0.735, 0], 0.033, nero, 12)
  C.in(1, () => { for (const y of [h + 0.12, h + 0.48]) { C.scatola(0.09, 0.035, 0.09, retro, 0, y, 0); C.scatola(0.42, 0.03, 0.02, retro, 0, y, 0.035) } })
  if (tipo === 'trenta') { C.tondo([0, h + 0.3, 0.045], [0, h + 0.3, 0.052], 0.3, retro, 40); C.tondo([0, h + 0.3, 0.052], [0, h + 0.3, 0.055], 0.3, rosso, 40); C.tondo([0, h + 0.3, 0.055], [0, h + 0.3, 0.058], 0.225, bianco, 40); C.scritta('30', 0.36, 0, h + 0.3, 0.061, { colore: '#141517', alto: 0.7 }) }
  else { C.scatola(0.6, 0.6, 0.012, retro, 0, h + 0.3, 0.048); C.scatola(0.6, 0.6, 0.004, bianco, 0, h + 0.3, 0.056); C.scatola(0.565, 0.565, 0.004, blu, 0, h + 0.3, 0.059)
    if (tipo === 'parcheggio') C.scritta('P', 0.46, 0, h + 0.3, 0.064, { colore: '#ffffff', alto: 1 })
    else { const z = 0.063, y = h + 0.3; C.quad(bianco, [-0.235, y - 0.205, z], [0.235, y - 0.205, z], [0, y + 0.215, z], [0, y + 0.215, z]) // il triangolo con l'omino sulle strisce
      C.in(1, () => { const q = z + 0.003, o = [[0.0, 0.085], [-0.012, -0.03]], as = (a, b, w) => C.lista([a[0], y + a[1], q], [b[0], y + b[1], q], w, 0.003, nero); C.tondo([0.008, y + 0.108, q - 0.001], [0.008, y + 0.108, q + 0.002], 0.02, nero, 14); as(o[0], o[1], 0.036); as([-0.012, -0.03], [-0.062, -0.13], 0.02); as([-0.012, -0.03], [0.045, -0.13], 0.02); as([0, 0.06], [-0.055, 0.0], 0.014); as([0, 0.06], [0.05, 0.012], 0.014); for (let k = -2; k <= 2; k++) C.lista([k * 0.07 - 0.022, y - 0.172, q], [k * 0.07 + 0.022, y - 0.172, q], 0.03, 0.003, nero) }) } }
  C.scatola(0.6, 0.05, 0.05, M.neve, 0, h + (tipo === 'trenta' ? 0.62 : 0.625), 0.045)
}

// ───────── I segni a terra
/** Che cos'è ogni pezzo: 0 vernice bianca, 1 vernice gialla, 2 bagnato, 3 sale, 4 ghisa, 5 battuto del sentiero. */
function materiale() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, transparent: true, depthWrite: false, envMapIntensity: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -14 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 che; varying vec3 vChe; varying vec3 vPs;').replace('#include <project_vertex>', '#include <project_vertex>\nvChe=che; vPs=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vChe, vPs; float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `float t=floor(vChe.x+.5), rug=.8; vec2 q=vChe.yz; float a1=ns(vPs.xz*1.7), a2=ns(vPs.xz*7.), a3=ns(vPs.xz*38.), orlo=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
        if(t<1.5){ float usura=smoothstep(.30,.62,a1*.35+a2*.35+a3*.3); diffuseColor.rgb=(t<.5?vec3(.80,.81,.80):vec3(.86,.60,.08))*(.84+.16*a3); diffuseColor.a=mix(.28,.93,usura); rug=.62; }
        else if(t<2.5){ float d=length(q*2.-1.), k=smoothstep(1.,.35,d+(a1-.5)*.9+(a2-.5)*.35); diffuseColor.rgb=vec3(.045,.05,.056); diffuseColor.a=k*.62; rug=mix(.55,.07,smoothstep(.25,.8,k)); }
        else if(t<3.5){ float d=length(q*2.-1.), k=smoothstep(1.,.2,d+(a1-.5)*.8); float g=step(.80-.12*k,ns(vPs.xz*85.)); diffuseColor.rgb=vec3(.86,.87,.88); diffuseColor.a=k*(g*.85+.13*a2); rug=.9; }
        else if(t<4.5){ vec2 c=q*2.-1.; float r=length(c), g=abs(fract(c.x*5.)-.5)*abs(fract(c.y*5.)-.5); if(r>1.) discard; diffuseColor.rgb=mix(vec3(.12,.115,.11),vec3(.23,.22,.21),step(.05,g))*(.8+.4*a3)*(r>.88?.55:1.); diffuseColor.a=1.; rug=.5; }
        else { float k=smoothstep(.0,.26,orlo2(q)+(a1-.5)*.24+(a2-.5)*.1); diffuseColor.rgb=mix(vec3(.40,.39,.375),vec3(.80,.83,.87),smoothstep(.42,.68,a1*.6+a2*.4))*(.86+.28*a3); diffuseColor.a=k*.94; rug=.9; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rug;').replace('void main() {', 'float orlo2(vec2 q){ return min(q.x,1.-q.x); }\nvoid main() {')
  }
  m.customProgramCacheKey = () => 'segni-a-terra'; return m
}

/** Strisce, arresto, fermata, tombini, bagnato e sale sulla strada della valle. Il sentiero fino al ponte è un vialetto spalato come gli altri (`viottolo` in appoggio.js). */
export function segniATerra(via, m, suolo, fermata) {
  const p = [], c = [], P = passoPasso(via, 150, 420), colmo = (d) => 0.05 * (1 - Math.min(1, Math.abs(d) / m))
  const a = (x) => { let k = 0; while (k < P.length - 2 && P[k + 1].x < x) k++; const q = P[k], r = P[k + 1], t = Math.max(0, Math.min(1, (x - q.x) / (r.x - q.x || 1))); return { ...q, x: q.x + (r.x - q.x) * t, y: q.y + (r.y - q.y) * t, z: q.z + (r.z - q.z) * t } }
  const quad = (t, A, B, C, D) => { for (const [v, u, w] of [[A, 0, 0], [B, 1, 0], [C, 1, 1], [A, 0, 0], [C, 1, 1], [D, 0, 1]]) { p.push(...v); c.push(t, u, w) } }
  /** Un rettangolo sulla strada: s metri lungo la strada da q, d metri di traverso (verso il torrente). Si spezza dove l'asfalto piega. */
  const riga = (t, q, s0, s1, d0, d1, su = 0.008) => { const T = [d0, ...(d0 < 0 && d1 > 0 ? [0] : []), d1], at = (s, d) => { const o = a(q.x + q.tx * s); return [q.x + q.tx * s + q.nx * d, o.y + colmo(d) + su, q.z + q.tz * s + q.nz * d] }; for (let k = 1; k < T.length; k++) quad(t, at(s0, T[k - 1]), at(s0, T[k]), at(s1, T[k]), at(s1, T[k - 1])) }
  for (const [x, , r] of STRISCE) { const q = a(x); for (let d = -m + 0.25; d < m - 0.3; d += 1) riga(0, q, -r, r, d, d + 0.5); riga(0, q, -r - 1.9, -r - 1.5, 0.12, m - 0.3); riga(0, q, r + 1.5, r + 1.9, -m + 0.3, -0.12) }
  if (fermata) { const q = a(fermata.x), l = fermata.verso * Math.sign(q.tx) > 0 ? 1 : -1; const d0 = l * (m - 0.35), d1 = l * 0.55; for (const [u, v] of [[-7, -6.85], [6.85, 7]]) riga(1, q, u, v, Math.min(d0, d1), Math.max(d0, d1)); for (let k = -7; k < 7; k += 2) riga(1, q, k, k + 1.3, d1 - 0.07, d1 + 0.07) }
  for (const [x, d] of [[251.5, 1.9], [268, -1.6], [289, 1.7], [311, -1.8], [222, 1.6], [352, -1.7]]) riga(4, a(x), -0.32, 0.32, d - 0.32, d + 0.32, 0.01)
  for (let k = 0; k < 74; k++) { const x = 156 + 258 * caso(k, 1), q = a(x), ruota = [-2.15, -0.75, 0.75, 2.15][k % 4], l = 0.8 + 2.6 * caso(k, 2); if (k % 3) riga(2, q, -l, l, ruota - 0.3 - 0.35 * caso(k, 4), ruota + 0.3 + 0.35 * caso(k, 5), 0.005); else { const s = k % 2 ? 1 : -1, d = s * (m - 0.9); riga(3, q, -l, l, d - 0.7, d + 0.7, 0.006) } }
  // tutte le facce in su
  for (let i = 0; i < p.length; i += 9) if ((p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) < 0) for (const A of [p, c]) for (let k = 0; k < 3; k++) { const t = A[i + 3 + k]; A[i + 3 + k] = A[i + 6 + k]; A[i + 6 + k] = t }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('che', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); g.computeBoundingSphere()
  const o = new THREE.Mesh(g, materiale()); o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = 1; return o
}
