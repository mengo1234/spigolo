// La stoffa sotto l'ascella. Col braccio in alto i punti fra fianco e manica restavano tesi a ponte dal costato al gomito, come un'ala di pipistrello.
// Qui si guarda dove sono davvero, in questa posa, il busto (un ovale) e il braccio (un tubo dalla spalla al gomito): la stoffa che sta fuori da
// tutti e due più di quanto ci stesse a riposo rientra, con una curva morbida nell'incavo. Vale per giacche, maglioni, piumini e maglie, in ogni posa.
// Le stesse righe due volte: TESI per il disegno (persone-corpo.js), inJS per la prova senza browser (prove/vestiti-pose.mjs).
export const NUMERI = { largo: -.026, fondo: .128, manica: .066, gomito: .056, raccordo: .085 }
const N = NUMERI, f = (x) => x.toFixed(4)

export const TESI = /* glsl */`
// distanza dal busto o dal braccio, quello più vicino, col raccordo; g è la direzione in cui cresce
float tCampo(vec3 p, vec3 s, vec3 e, float largo, out vec3 g){
  vec2 r = vec2(largo, ${f(N.fondo)}), q = vec2(p.x, p.z - .005); float m = length(q / r) + 1e-5; vec2 n = normalize(q / (r * r) + 1e-6); float a = (m - 1.) * min(largo, dot(abs(n), r));
  vec3 u = e - s; float t = clamp(dot(p - s, u) / dot(u, u), 0., 1.1); vec3 d = p - s - u * t; float b = length(d) + 1e-5, k = ${f(N.raccordo)}; vec3 gb = d / b; b -= mix(${f(N.manica)}, ${f(N.gomito)}, min(t, 1.));
  float h = max(k - abs(a - b), 0.) / k, w = a < b ? 1. - .5 * h : .5 * h; g = normalize(vec3(n.x, 0., n.y) * w + gb * (1. - w)); return min(a, b) - h * h * k * .25; }
void tesi(int is, inout vec3 t, inout vec3 nn){
  if (abs(position.x) > .44 || position.y < .95) return; vec4 sp = cella(196 + is); if (sp.w < -.92) return; int y = int(chi.y + .5), o = (15 + 19 * is) * 3; vec3 s0 = sp.xyz, e0 = cella(192 + is).xyz;
  vec4 b0 = texelFetch(ossaT, ivec2(33, y), 0), b1 = texelFetch(ossaT, ivec2(34, y), 0), b2 = texelFetch(ossaT, ivec2(35, y), 0); mat3 B = mat3(b0.xyz, b1.xyz, b2.xyz); vec3 bt = vec3(b0.w, b1.w, b2.w); float k2 = max(dot(b0.xyz, b0.xyz), 1e-6);
  // tutto nello spazio del petto: B ha le righe dell'osso come colonne, quindi B * v torna indietro e v * B va avanti
  vec3 s = B * (osso(o / 3, y, s0) - bt) / k2, e = B * (osso(o / 3, y, e0) - bt) / k2, q = B * (t - bt) / k2, g; float largo = abs(sp.x) + ${f(N.largo)}, ris = max(-.045, tCampo(position, s0, e0, largo, g));
  float u = smoothstep(-.92, -.45, sp.w) * smoothstep(.98, 1.10, position.y) * smoothstep(.05, .13, abs(position.x)) * (1. - smoothstep(.36, .44, abs(position.x))) * (1. - smoothstep(-.01, .05, q.y - max(s.y, e.y))); if (u < .01) return; float mosso = 0.;
  for (int k = 0; k < 3; k++) { float v = max(0., tCampo(q, s, e, largo, g) - ris) * u * .9; q -= g * v; mosso += v; }
  if (mosso > .0005) { t = q * B + bt; float l = length(nn); nn = normalize(mix(nn / max(l, 1e-6), normalize(g * B), .55 * smoothstep(.0, .05, mosso))) * l; } }
`
const li = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
function campo(p, s, e, largo, g) {
  const fo = N.fondo, qx = p.x, qz = p.z - .005, m = Math.hypot(qx / largo, qz / fo) + 1e-5; let nx = qx / largo ** 2 + 1e-6, nz = qz / fo ** 2 + 1e-6; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl; const a = (m - 1) * Math.min(largo, Math.abs(nx) * largo + Math.abs(nz) * fo)
  const u = e.clone().sub(s), t = Math.min(1.1, Math.max(0, p.clone().sub(s).dot(u) / u.dot(u))), d = p.clone().sub(s).addScaledVector(u, -t); let b = d.length() + 1e-5; const k = N.raccordo; d.divideScalar(b); b -= N.manica + (N.gomito - N.manica) * Math.min(1, t)
  const h = Math.max(k - Math.abs(a - b), 0) / k, w = a < b ? 1 - .5 * h : .5 * h; g.set(nx * w, 0, nz * w).addScaledVector(d, 1 - w).normalize(); return Math.min(a, b) - h * h * k * .25
}
/** Il punto a riposo e in posa visto dal petto: { q, s, e, s0, e0, largo, B, k2 }. */
function dalPetto({ p, t, riga, cella, ap, is }) {
  const sp = cella(196 + is), go = cella(192 + is), B = riga(11), A = riga(15 + 19 * is), k2 = B[0] ** 2 + B[1] ** 2 + B[2] ** 2, V = p.constructor
  const nel = (q) => { const x = q.x - B[3], y = q.y - B[7], z = q.z - B[11]; return new V((B[0] * x + B[4] * y + B[8] * z) / k2, (B[1] * x + B[5] * y + B[9] * z) / k2, (B[2] * x + B[6] * y + B[10] * z) / k2) }
  const s0 = new V(sp[0], sp[1], sp[2]), e0 = new V(go[0], go[1], go[2]); return { B, s0, e0, s: nel(ap(A, s0)), e: nel(ap(A, e0)), q: nel(t), g: new V(), largo: Math.abs(sp[0]) + N.largo, w: sp[3] }
}
/** t = il punto già in posa. Torna il punto corretto. */
export function inJS(o) {
  const { p, t, ap } = o; if (Math.abs(p.x) > .44 || p.y < .95) return t
  const { B, s0, e0, s, e, q, g, largo, w } = dalPetto(o), ris = Math.max(-.045, campo(p, s0, e0, largo, g)), u = li(-.92, -.45, w) * li(.98, 1.10, p.y) * li(.05, .13, Math.abs(p.x)) * (1 - li(.36, .44, Math.abs(p.x))) * (1 - li(-.01, .05, q.y - Math.max(s.y, e.y)))
  if (u < .01) return t
  for (let k = 0; k < 3; k++) q.addScaledVector(g, -Math.max(0, campo(q, s, e, largo, g) - ris) * u * .9)
  return ap(B, q)
}
/** Quanta stoffa resta a ponte fra fianco e braccio in un punto, in metri. */
export function ponte(o) { const { p } = o, D = dalPetto(o); if (Math.abs(p.x) > .36 || Math.abs(p.x) < .13 || p.y < 1.2 || D.q.y > Math.max(D.s.y, D.e.y) - .01) return 0; return campo(D.q, D.s, D.e, D.largo, D.g) - Math.max(0, campo(p, D.s0, D.e0, D.largo, D.g)) }

/** Ridistribuisce a quale osso ubbidisce la stoffa sotto il braccio: il passaggio dal busto alla manica era tutto in due centimetri (lì si strappava),
 *  ora prende il fianco e mezza manica. Lavora sulla maglia vera, camminando da un punto ai vicini. Torna {oss, pes} o niente. Fatto una volta per capo e livello. */
const FATTI = new WeakMap()
export const VESTE = /^(giacca|piumino|maglione)$/
export function distendi(...a) { const g = distendiPiano(...a); let q; do q = g.next(); while (!q.done); return q.value }
/** Lo stesso a fettine di pochi millesimi: chi cuce mentre si gioca non deve fermare niente. */
export function* distendiPiano(z, sc, riposo, I) {
  if (FATTI.has(z)) return FATTI.get(z)
  const { v0, n, i0, m } = z, oss = new Uint8Array(n * 4), pes = new Uint8Array(n * 4); for (let k = 0; k < n; k++) for (let a = 0; a < 4; a++) { oss[k * 4 + a] = z.u8[(v0 + k) * 22 + 14 + a]; pes[k * 4 + a] = z.u8[(v0 + k) * 22 + 18 + a] }
  const q = { oss, pes }; if (!n) return q
  // i punti doppi delle cuciture valgono uno
  const nome = (x, y, w) => ((x >> 2) + 16384) * 1073741824 + ((y >> 2) + 16384) * 32768 + (w >> 2) + 16384, posto = new Map(), di = new Int32Array(n), P = []; for (let k = 0; k < n; k++) { if (k % 800 === 799) yield; const h = (v0 + k) * 11, x = z.i16[h], y = z.i16[h + 1], w = z.i16[h + 2]; let i = -1
    cerca: for (const a of [x + 1, x - 2]) for (const b of [y + 1, y - 2]) for (const e of [w + 1, w - 2]) { const j = posto.get(nome(a, b, e)); if (j !== undefined) { i = j; break cerca } } // due unità = un decimo di millimetro: i gemelli non cadono mai in due caselle diverse
    if (i < 0) { i = P.length; P.push([x * sc, y * sc, w * sc]); posto.set(nome(x, y, w), i) } di[k] = i }
  const N0 = P.length, lati = new Map(), lega = (a, b) => { if (a === b) return; const c = a < b ? a * N0 + b : b * N0 + a; lati.set(c, (lati.get(c) ?? 0) + 1) }
  for (let k = 0; k < m; k += 3) { if (k % 4500 === 4497) yield; const a = di[z.i[i0 + k]], b = di[z.i[i0 + k + 1]], c = di[z.i[i0 + k + 2]]; lega(a, b); lega(b, c); lega(c, a) }
  // i pannelli si toccano sulle cuciture senza avere gli stessi punti: chi sta su un orlo si lega ai tre più vicini degli altri orli, se no lì la stoffa si apre
  const orlo = new Set(); for (const [c, q] of lati) if (q === 1) { orlo.add(Math.floor(c / N0)); orlo.add(c % N0) }
  const G = .012, cas = new Map(), dove = (p, a = 0, b = 0, c = 0) => (Math.floor(p[0] / G) + a + 500) * 1e6 + (Math.floor(p[1] / G) + b + 100) * 1e3 + Math.floor(p[2] / G) + c + 500; for (const i of orlo) { const c = dove(P[i]); cas.has(c) ? cas.get(c).push(i) : cas.set(c, [i]) }
  yield; let conta = 0; const gemelli = []; for (const i of orlo) { if (++conta % 300 === 0) yield; const V = [], p = P[i]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of cas.get(dove(p, a, b, c)) ?? []) { if (j === i || lati.has(i < j ? i * N0 + j : j * N0 + i)) continue; const e = Math.hypot(P[j][0] - p[0], P[j][1] - p[1], P[j][2] - p[2]); if (e < .009) V.push([e, j]) } V.sort((a, b) => a[0] - b[0]); if (V.length) gemelli.push([i, V.slice(0, 2)]) }
  for (const [i, V] of gemelli) for (const [, j] of V) lega(i, j)
  yield
  const quanti = new Int32Array(N0 + 1); for (const c of lati.keys()) { quanti[Math.floor(c / N0) + 1]++; quanti[c % N0 + 1]++ } for (let i = 0; i < N0; i++) quanti[i + 1] += quanti[i]
  const tira = new Float32Array(quanti[N0]), vic = new Int32Array(quanti[N0]), pos = quanti.slice(); yield; for (const c of lati.keys()) { if (++conta % 8000 === 0) yield; const a = Math.floor(c / N0), b = c % N0; const t = 1 / Math.max(.0015, Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2])); tira[pos[a]] = tira[pos[b]] = t; vic[pos[a]++] = b; vic[pos[b]++] = a } // chi è vicino tira di più: contano i centimetri, non quanti punti ci sono
  for (const [s, l] of [[1, 'L'], [-1, 'R']]) {
    const br = I[l + '_UpperArm'], av = I[l + '_Forearm'], cl = I[l + '_Clavicle'], ai = Object.keys(I).length + (s > 0 ? 0 : 1), S = riposo[br], E = riposo[av], L = Math.hypot(E[0] - S[0], E[1] - S[1], E[2] - S[2]), u = [0, 1, 2].map((a) => (E[a] - S[a]) / L)
    // quanto un punto segue il braccio (0 busto, 1 braccio) e quanto si può cambiare: solo sotto e ai lati della spalla, mai sopra, mai al gomito, mai alla vita
    const w = new Float32Array(N0), mo = new Float32Array(N0), sua = new Uint8Array(N0)
    for (let k = 0; k < n; k++) { let b = 0, f = 0; for (let a = k * 4; a < k * 4 + 4; a++) { if (oss[a] === br) b += pes[a]; else if (oss[a] === ai) b += pes[a] / 2; else if (oss[a] === av || oss[a] === av + 1) f += pes[a] } w[di[k]] = b / 255; if (f > 2) sua[di[k]] = 1 }
    for (let i = 0; i < N0; i++) { const p = P[i], x = p[0] - S[0], y = p[1] - S[1], c = p[2] - S[2], t = x * u[0] + y * u[1] + c * u[2], giu = -(y - u[1] * t); if (p[0] * s < .02 || sua[i]) continue
      mo[i] = li(-.045, .02, giu + Math.max(0, -y - .06) * .8) * li(.21, .15, t) * li(1.03, 1.13, p[1]) * li(.02, .17, p[0] * s) }
    const mossi = []; for (let i = 0; i < N0; i++) if (mo[i] >= .002) mossi.push(i)
    const v = w.slice(), giri = Math.min(220, 60 + Math.round(N0 / 30))
    for (let g = 0; g < giri; g++) { if (g % 4 === 3) yield; for (const i of mossi) { let q = 0, c = 0; for (let j = quanti[i]; j < quanti[i + 1]; j++) { q += v[vic[j]] * tira[j]; c += tira[j] } const m = mo[i]; v[i] += 1.75 * ((1 - m) * w[i] + m * q / c - v[i]) } } // sovrarilassato: arriva in fondo in pochi giri
    for (const i of mossi) v[i] = Math.min(1, Math.max(0, v[i]))
    for (let g = 0; g < 6; g++) for (const [i, V] of gemelli) if (mo[i] >= .002) { let q = 0, c = 0; for (const [e, j] of V) { const x = 1 / (e + .0004); q += v[j] * x; c += x } v[i] = (v[i] + q / c) / 2 } // ai due lati di una cucitura lo stesso valore
    // si scrive: busto, osso d'aiuto (a metà strada) e braccio. Al bordo della zona si sfuma con i pesi di prima; oltre quattro ossa si toglie a tutte la quinta, così nessun punto salta rispetto al vicino
    for (let k = 0; k < n; k++) { if (k % 1500 === 1499) yield; const i = di[k]; if (mo[i] < .002) continue; const f = v[i], j = k * 4, en = li(0, .25, mo[i]), Q = new Map(), piu = (o, x) => { if (x > 0) Q.set(o, (Q.get(o) ?? 0) + x) }; let tot = 0
      for (let a = j; a < j + 4; a++) { piu(oss[a], pes[a] / 255 * (1 - en)); if (oss[a] !== br && oss[a] !== ai) tot += pes[a] }
      const busto = Math.max(0, 1 - 2 * f) * en; if (tot) { for (let a = j; a < j + 4; a++) if (oss[a] !== br && oss[a] !== ai) piu(oss[a], pes[a] / tot * busto) } else piu(I.Spine2, busto)
      piu(ai, (f < .5 ? 2 * f : 2 - 2 * f) * en); piu(br, Math.max(0, 2 * f - 1) * en)
      const M = [...Q].sort((a, b) => b[1] - a[1]), quinta = M[4]?.[1] ?? 0, so = M.slice(0, 4).reduce((q, x) => q + x[1] - quinta, 0); let c = 0
      for (let a = 0; a < 4; a++) { const x = M[a], h = x ? Math.round((x[1] - quinta) / so * 255) : 0; oss[j + a] = h ? x[0] : M[0][0]; pes[j + a] = h; c += h } pes[j] += 255 - c }
  }
  FATTI.set(z, q); return q
}
