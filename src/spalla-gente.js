// La spalla della gente: quanto ogni punto segue il braccio e come gira, perché alzando le braccia resti tonda e l'ascella non faccia la vela.
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const PERNO = [.2104, 1.4281, -.0254], ASSE = [.7035, -.6777, .0213] // la spalla a riposo e la direzione del braccio nel modello
export const NOMI = ['Spine2', 'L_Clavicle', 'R_Clavicle', 'L_UpperArm', 'R_UpperArm']
const FATTI = new Map()
/** I pesi attorno alla spalla di un pezzo: una fascia larga e morbida al posto del taglio netto fra busto e braccio. Si calcolano una volta per pezzo e valgono per tutti quelli che lo indossano. z = il pezzo grezzo, sc = la sua scala, J = i numeri di NOMI. Torna { o, w } (quattro a punto) o niente se il pezzo non arriva alle spalle. */
/** Lo stesso tutto di seguito, per le prove. */
export function pesiSpallaSubito(...a) { const g = pesiSpalla(...a); let q; do q = g.next(); while (!q.done); return q.value }
export function* pesiSpalla(z, sc, J, sotto = false, tesi = null) {
  let per = FATTI.get(z.i16); if (!per) FATTI.set(z.i16, per = new Map()); let r = per.get(z.v0); if (r === undefined) per.set(z.v0, r = yield* calcola(z, sc, J, sotto, tesi)); return r
}
function* calcola(z, sc, J, sotto, tesi) {
  const { v0, n, i0, m } = z, o = new Uint8Array(n * 4), w = new Uint8Array(n * 4), wu = new Float32Array(n), P = (k, a) => z.i16[(v0 + k) * 11 + a] * sc
  for (let k = 0; k < n; k++) { const q = (v0 + k) * 22; let t = 0, u = 0; for (let a = 0; a < 4; a++) { const O = o[k * 4 + a] = tesi ? tesi.oss[k * 4 + a] : z.u8[q + 14 + a], W = w[k * 4 + a] = tesi ? tesi.pes[k * 4 + a] : z.u8[q + 18 + a]; t += W; u += O === J[3] || O === J[4] || O === J[3] + 1 || O === J[4] + 1 ? W : O === 62 || O === 63 ? W * .5 : 0 } wu[k] = t ? u / t : 0 }
  // l'incavo dell'ascella, dove il busto finisce e comincia la manica: i punti dove il peso passa la metà, sotto la spalla
  const bordo = [[], []]; for (let k = 0; k < m; k++) { const a = z.i[i0 + k], b = z.i[i0 + (k % 3 === 2 ? k - 2 : k + 1)], A = wu[a], C = wu[b]; if ((A - .5) * (C - .5) >= 0) continue; const f = (.5 - A) / (C - A), x = P(a, 0) + (P(b, 0) - P(a, 0)) * f, y = P(a, 1) + (P(b, 1) - P(a, 1)) * f; if (Math.abs(x) < .34 && y > 1.12 && -(Math.abs(x) - PERNO[0]) * ASSE[1] + (y - PERNO[1]) * ASSE[0] < 0) bordo[x < 0 ? 1 : 0].push(x, y, P(a, 2) + (P(b, 2) - P(a, 2)) * f) }
  if (!bordo[0].length && !bordo[1].length) return null
  const basso = bordo.map((L) => { if (sotto) return 1.24; /* la pelle sotto il corpetto si muove come il corpetto, se no spunta */ let y = 2; for (let k = 1; k < L.length; k += 3) y = Math.min(y, L[k]); return y }) // la stoffa ha l'incavo più basso della pelle: la fascia è più larga
  for (let k = 0; k < n; k++) { if (k % 400 === 399) yield; pesa(P(k, 0), P(k, 1), P(k, 2), wu[k], bordo, basso, o, w, k * 4, J, tesi) } return { o, w } // a fettine: chi cuce mentre si gioca non ferma niente
}
function pesa(x, y, z, wu, bordo, basso, ossa, pesi, i, J, tesi) {
  const ax = Math.abs(x); if (y < 1.10 || y > 1.60 || ax < .06 || ax > .46) return
  const s = x < 0 ? 1 : 0, B = J[3 + s], C = J[1 + s], T = J[0], AI = 62 + s, qx = ax - PERNO[0], qy = y - PERNO[1], qz = z - PERNO[2], dist = Math.hypot(qx, qy, qz)
  let tot = 0, altro = 0; for (let k = 0; k < 4; k++) { tot += pesi[i + k]; if (ossa[i + k] === B + 1) altro += pesi[i + k] } if (!tot || altro > tot * .02) return
  // sopra e davanti la fascia segue il braccio; sotto conta quanto si è lontani dall'incavo, di qua sul fianco o di là sul braccio
  const l = qx * ASSE[0] + qy * ASSE[1] + qz * ASSE[2], alto = -qx * ASSE[1] + qy * ASSE[0], L0 = bordo[s]; let d = 1; for (let k = 0; k < L0.length; k += 3) { const a = L0[k] - x, b = L0[k + 1] - y, c = L0[k + 2] - z, e = a * a + b * b + c * c; if (e < d) d = e } d = Math.sqrt(d)
  const largo = 1 + .7 * S(1.33, 1.27, basso[s]), sotto = S(-.03, -.075, alto), v = (l + .002) * (1 - sotto) + (-.012 + (wu > .5 ? d : -d)) * sotto, vicino = 1 - S(.12 * largo, .20 * largo, Math.min(dist, d + .02)), fascia = (e) => S(-.072 * largo, .096 * largo, e), w = wu + ((tesi ? fascia(l + .002) * (1 - sotto) + wu * sotto /* sotto il braccio la stoffa è già stata distesa punto per punto (vestiti-tesi.js) */ : fascia(v)) - wu) * vicino; if (vicino <= 0) return
  // il resto del peso: fra clavicola e petto com'era, e dove c'era solo il braccio la clavicola sopra e il petto sotto
  const F = new Map(), R = []; let resto = 0; for (let k = 0; k < 4; k++) { const O = ossa[i + k], p = pesi[i + k] / tot; if (O !== B && O !== AI && p > .004) { R.push([O, p]); resto += p } }
  const manca = Math.max(0, .35 - resto) / .35, cl = .75 * S(-.07, .02, alto); for (const [O, p] of R) F.set(O, (F.get(O) ?? 0) + p / Math.max(resto, 1e-4) * (1 - manca))
  F.set(C, (F.get(C) ?? 0) + manca * cl); F.set(T, (F.get(T) ?? 0) + manca * (1 - cl))
  const L = [...F].sort((a, b) => b[1] - a[1]).slice(0, 3), somma = L.reduce((t, e) => t + e[1], 0) || 1, br = Math.round(255 * w); let avanza = 255 - br
  ossa[i] = B; pesi[i] = br; for (let k = 0; k < 3; k++) { const e = L[k], p = e ? k === L.length - 1 ? avanza : Math.min(avanza, Math.round((255 - br) * e[1] / somma)) : 0; ossa[i + 1 + k] = e ? e[0] : 0; pesi[i + 1 + k] = p; avanza -= p }
}
/** Nel disegno: fra busto e braccio si gira attorno alla spalla tenendo la distanza, come fanno già gomiti e ginocchia. a, b, c = le ossa già mescolate. */
export const SPALLA = /* glsl */`
vec3 giro(vec3 v, vec3 h, float a) { float c = cos(a); return v * c + cross(h, v) * sin(a) + h * dot(h, v) * (1. - c); }
float pesoOsso(float o) { return dot(vec4(lessThan(abs(ossa4 - vec4(o)), vec4(.5))), pesi4); }
void giraSpalla(vec4 a, vec4 b, vec4 c, vec3 n, inout vec3 t, inout vec3 nn) {
  if (position.y < 1.1 || position.y > 1.62) return; float s = position.x < 0. ? 1. : 0., o = 15. + 19. * s, w = pesoOsso(o);
  if (w < .006 || w > .994 && (position.y < 1.30 || abs(position.x) > .40) || pesoOsso(o + 1.) > .002) return; // più giù comanda il gomito
  vec4 g = cella(196 + int(s)); if (w > .994 && g.w < .1) return; // braccia giù: dove comanda solo il braccio non c'è niente da appiattire
  int y = int(chi.y + .5), i = int(o) * 3; vec4 b0 = texelFetch(ossaT, ivec2(i, y), 0), b1 = texelFetch(ossaT, ivec2(i + 1, y), 0), b2 = texelFetch(ossaT, ivec2(i + 2, y), 0);
  // A braccio alto il lato di sopra si accorcia: il deltoide si appiattisce contro il collo, e lo fa anche dove comanda solo il braccio, se no lì resta un labbro con la tacca sotto.
  vec3 q = position - g.xyz, asse = normalize(cella(192 + int(s)).xyz - g.xyz); float l = dot(q, asse); q -= asse * l;
  vec3 su3 = normalize(vec3(0., 1., 0.) - asse * asse.y); float quota = dot(q, su3), sopra = smoothstep(-.01, .05, quota); su3 *= .40 * quota * smoothstep(.02, .06, quota) * smoothstep(.1, .95, g.w) * smoothstep(.125, .04, l) * smoothstep(-.05, .02, l);
  if (w > .994) { t -= vec3(dot(b0.xyz, su3), dot(b1.xyz, su3), dot(b2.xyz, su3)); return; }
  float r = 1. / (1. - w), k2 = dot(b0.xyz, b0.xyz); vec4 a0 = (a - w * b0) * r, a1 = (b - w * b1) * r, a2 = (c - w * b2) * r, pc = vec4(g.xyz, 1.);
  vec3 h = vec3(dot(b2.xyz, a1.xyz) - dot(b1.xyz, a2.xyz), dot(b0.xyz, a2.xyz) - dot(b2.xyz, a0.xyz), dot(b1.xyz, a0.xyz) - dot(b0.xyz, a1.xyz)) / k2; float sn = length(h); if (sn < .02) return; h /= sn;
  // La parte lungo il braccio gira presto (l'osso è diritto, la spalla non è un tubo che si curva), quella attorno gira piano: la massa resta tonda e non fa la gobba.
  float an = atan(.5 * sn, .5 * ((dot(b0.xyz, a0.xyz) + dot(b1.xyz, a1.xyz) + dot(b2.xyz, a2.xyz)) / k2 - 1.)); float fuo = .5 * (l + sqrt(l * l + .0008)), den = l - fuo;
  // La conca fra deltoide e trapezio si riempie.
  float su = sopra * smoothstep(.45, 1.9, an); q -= su3;
  vec3 x = vec3(dot(a0.xyz, asse), dot(a1.xyz, asse), dot(a2.xyz, asse)), d = vec3(dot(a0.xyz, q), dot(a1.xyz, q), dot(a2.xyz, q)), e = vec3(dot(a0.xyz, n), dot(a1.xyz, n), dot(a2.xyz, n));
  t = vec3(dot(a, pc), dot(b, pc), dot(c, pc)) + giro(d, h, an * mix(w, smoothstep(.05, .85, w), su)) + fuo * giro(x, h, an * smoothstep(0., .8, w)) + den * giro(x, h, an * smoothstep(.5, 1., w)) + vec3(0., .09, 0.) * su * w * (1. - w); nn = giro(e, h, an * mix(w, smoothstep(0., .6, w), smoothstep(.02, -.06, q.y))); // sotto la stoffa si tende e la luce segue la tela tesa
}// Con le braccia in alto il capo di sopra sale: l'orlo di quattro centimetri, e la manica scopre un po' il polso.
void saleCapo(vec4 a, vec4 b, vec4 c, float strato, inout vec3 t) {
  if ((chi.x < 14.5 || chi.x > 19.5) && (chi.x < 63.5 || chi.x > 68.5) || strato == 3. || strato == 5. || position.y < .6) return;
  float s = position.x < 0. ? 1. : 0., su = cella(196 + int(s)).w, giu = cella(197 - int(s)).w; if (max(su, giu) < .05) return; float al = smoothstep(.05, .95, su), av = pesoOsso(16. + 19. * s);
  if (av > .5) { vec3 v = vec3(.60 - 1.2 * s, -.645, .35) * -.018 * al * smoothstep(.5, .95, av); t += vec3(dot(a.xyz, v), dot(b.xyz, v), dot(c.xyz, v)); return; }
  float altra = smoothstep(.05, .95, giu), k = mix(altra, al, smoothstep(-.12, .12, abs(position.x))) * .040 * smoothstep(1.40, 1.06, position.y) * (1. - smoothstep(0., .5, pesoOsso(15. + 19. * s)));
  t += vec3(a.y, b.y, c.y) * k;
}`
