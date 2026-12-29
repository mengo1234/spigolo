// Le pieghe vive: gomiti, ginocchia, spalle, anche e vita dicono quanto sono piegati, e la stoffa risponde.
// Due cose diverse: `snodo` tiene pieno il gomito che piega (mediando due ossa si strozza come un tubo di gomma), le altre alzano e abbassano
// la stoffa. La stessa altezza sposta i vertici e fa l'ombra punto per punto, quindi le pieghe restano nette anche dove la maglia è rada.
// La usano la gente (persone-corpo.js) e lo sciatore (atleta.js): cambia solo da dove arrivano i numeri.
//
// Le caselle nella riga delle ossa (le scrive Posa._stoffa in persone-ossa.js). Pari = sinistra, dispari = destra:
//   192-193 gomito, 194-195 ginocchio: dove sta a riposo, e di quanto piega (radianti)
//   208-209 gomito, 210-211 ginocchio: da che parte si chiude, a riposo; in w quanto è torto l'avambraccio
//   196-197 spalla: dove sta, e quanto è alto il braccio (-1 lungo il fianco, 1 in cielo)
//   212-213 anca: dove sta, e quanto è alzata la coscia (radianti)
//   214 vita: piega avanti, di lato, torsione (radianti), altezza della vita
export const CASELLE = { snodi: 192, spalle: 196, dentro: 208, anche: 212, vita: 214 }

/** Le altezze della stoffa, in metri. p e tutti i punti sono a riposo; mor = morbidezza (1 giacca, 1.5 lana, 1.8 piumino: pieghe più larghe e più basse). */
export const STOFFA = /* glsl */`
float cresta(float x){ float c = .5 - .5 * cos(6.28318 * (x + .055 * sin(6.28318 * x))); return c * c * (1.45 - .45 * c) - .36; } // tela: crinali stretti, stoffa distesa fra l'uno e l'altro (il contrario è l'imbottitura)
float storto(vec3 p){ return .5 * sin(p.x * 31. + p.y * 19. + 1.) + .5 * sin(p.y * 43. - p.z * 37. + p.x * 11.); } // nessuna piega è uguale all'altra
// Gomito o ginocchio: le pieghe partono a stella dal punto dove la stoffa si chiude e muoiono girando verso la punta, che invece si tira
float pSnodo(vec3 p, vec3 c, vec3 asse, vec3 dentro, float b, float raggio, float mor){
  vec3 q = p - c; float t = dot(q, asse); if (b < .06 || abs(t) > raggio * 3.2) return 0.;
  float in_ = dot(normalize(q - asse * t + 1e-5), dentro), k = smoothstep(.10, 1.5, b), giro = (1. - in_) * raggio, rag = length(vec2(t, giro)) / raggio, st = storto(p);
  // Ginocchio. Le pieghe di coscia e polpaccio terminano su lati diversi.
  // Il rilievo ampio nel cavo raccorda i due lembi senza incidere un solco
  // sulla tela già compressa. Il verso di x resta quello della stoffa.
  if (raggio > .07) {
    float x = q.x / raggio, u = t / (raggio * mor);
    float sopra = 1. - smoothstep(0., .72, abs(u + .67 + .29*x + .13*st));
    float sotto = 1. - smoothstep(0., .78, abs(u - .50 - .18*x + .12*st));
    float cavo = 1. - smoothstep(0., .92, abs(u + .19*x - .13*st));
    float piega = .046*sopra*(1. - smoothstep(-.36, .74, x))
                + .066*sotto*smoothstep(-.67, .43, x) + .046*cavo;
    // Rilascia più gradualmente il lembo interno verso la rotula.
    // La sfumatura segue il perno e si annulla prima del cavo.
    float interno = smoothstep(.32, .90, -x * sign(c.x));
    float fianco = interno * smoothstep(-.40, -.20, q.z / raggio);
    return k * raggio * smoothstep(.08 - .40*fianco, .85, in_) * piega;
  }
  float a = atan(t, giro + raggio * .62) / 3.14159, f = cresta(a * 5.4 / mor + .30 + .34 * st + .12 * rag), e = smoothstep(-.95, .45, in_) * exp(-rag * rag * .30) * (.72 + .55 * st);
  return k * smoothstep(3.2, 2.3, abs(t) / raggio) * raggio * (.30 * e * f + .035 * smoothstep(.2, 1., in_) * exp(-rag * rag * 1.4)); }
// La spalla: col braccio in alto la stoffa si ammucchia fra collo e braccio e tira a raggi dal fianco
float pSpalla(vec3 p, vec4 s, float mor){
  float u = smoothstep(-.45, .75, s.w); if (u < .02) return 0.; float l = p.x < 0. ? -1. : 1.; vec3 q = p - s.xyz; q.x *= l; float st = storto(p);
  float sopra = exp(-dot(q - vec3(-.045, .060, 0.), q - vec3(-.045, .060, 0.)) / .0060);
  float h = .0150 * sopra * cresta((q.x + .22 * abs(q.z) + .012 * st) / (.046 * mor));
  // i tiranti: tre o quattro, larghi, dall'ascella verso il petto e il fianco; uno lungo e uno corto, mai a raggiera piena
  vec2 g = vec2(-q.x - .015, -q.y - .035); float r = length(g), an = atan(g.y, g.x), lungo = .10 + .07 * st; h += .0120 * smoothstep(.035, .10, r) * exp(-r * r / (lungo * lungo + .012)) * smoothstep(-.9, -.1, an) * smoothstep(1.9, 1.2, an) * cresta(an * 1.55 / mor + r * 2.2 + .45 * st + .2);
  return u * h; }
// La vita: chinandosi la pancia fa pieghe di traverso, di lato le fa il fianco che si chiude; girandosi vanno in diagonale
float pVita(vec3 p, vec4 v, float mor){
  float an = atan(p.x, p.z + .01), y = p.y - v.w, st = storto(p * vec3(.6, .8, .6)), z = exp(-y * y / .017); if (z < .03) return 0.;
  float av = v.x * cos(an), la = -v.y * sin(an), chiuso = smoothstep(.10, .85, av + la), d = y + .022 * cos(an * 2.) + .012 * st;
  return z * (.0230 * chiuso * cresta(d / (.047 * mor) + .4) + .0075 * smoothstep(.12, .7, abs(v.z)) * cresta((y + sign(v.z) * an * .10) / (.052 * mor) + .3 * st)); }
// L'inguine: alzando la coscia le pieghe partono dall'anca e scendono verso l'interno
float pAnca(vec3 p, vec4 a, float mor){
  float k = smoothstep(.25, 1.5, a.w);
  vec2 q = vec2(abs(p.x) - abs(a.x), p.y - a.y);
  float d = q.y + .092 - .48 * q.x;
  float h = .009 * (1. - smoothstep(.0,.054 * mor,abs(d)))
          - .003 * (1. - smoothstep(.0,.033 * mor,abs(d + .054)));
  return k * h * smoothstep(-.03,.05,p.z) * (1. - smoothstep(.04,.12,abs(q.x))); }
`

const N1 = (x) => 1 / (Math.sqrt(x) || 1)
/** Le stesse caselle calcolate dallo scheletro: r riposo (xyz per osso), R rotazioni nel mondo (xyzw per osso), D dove scrivere, o = inizio della riga, I = nomi delle ossa. */
export function misura(r, R, D, o, I) {
  const X = misura.X ??= { br: ['L', 'R'].map((l) => [I[l + '_UpperArm'], I[l + '_Forearm'], I[l + '_Hand']]), ga: ['L', 'R'].map((l) => [I[l + '_Thigh'], I[l + '_Calf'], I[l + '_Foot']]), sp: I.Spine2, ba: I.Pelvis, v: [0, 0, 0], q: [0, 0, 0, 1] }
  for (let i = 0; i < 2; i++) { snodo(X.br[i], CASELLE.snodi + i, CASELLE.dentro + i); snodo(X.ga[i], CASELLE.snodi + 2 + i, CASELLE.dentro + 2 + i)
    verso(X.sp, X.br[i][0], X.br[i][1]); posto(CASELLE.spalle + i, X.br[i][0], X.v[1])
    verso(X.ba, X.ga[i][0], X.ga[i][1]); posto(CASELLE.anche + i, X.ga[i][0], Math.max(0, Math.atan2(X.v[2], -X.v[1]))) }
  relativa(X.ba, X.sp); const q = X.q, c = o + CASELLE.vita * 4, s = q[3] < 0 ? -2 : 2; D[c] = q[0] * s; D[c + 1] = q[2] * s; D[c + 2] = q[1] * s; D[c + 3] = r[X.ba * 3 + 1] + .155

  function posto(cas, i, w) { const c = o + cas * 4; D[c] = r[i * 3]; D[c + 1] = r[i * 3 + 1]; D[c + 2] = r[i * 3 + 2]; D[c + 3] = w }
  /** X.q = la rotazione di b vista da a. */
  function relativa(a, b) { a *= 4; b *= 4; const x = -R[a], y = -R[a + 1], z = -R[a + 2], w = R[a + 3], X1 = R[b], Y = R[b + 1], Z = R[b + 2], W = R[b + 3], q = X.q; q[0] = w * X1 + x * W + y * Z - z * Y; q[1] = w * Y - x * Z + y * W + z * X1; q[2] = w * Z + x * Y - y * X1 + z * W; q[3] = w * W - x * X1 - y * Y - z * Z }
  /** X.v = dove punta l'osso da f a g (che gira con f), visto da a. */
  function verso(a, f, g) { relativa(a, f); let x = r[g * 3] - r[f * 3], y = r[g * 3 + 1] - r[f * 3 + 1], z = r[g * 3 + 2] - r[f * 3 + 2]; const l = N1(x * x + y * y + z * z), [a1, b1, c1, w] = X.q; x *= l; y *= l; z *= l; const tx = 2 * (b1 * z - c1 * y), ty = 2 * (c1 * x - a1 * z), tz = 2 * (a1 * y - b1 * x); X.v[0] = x + w * tx + b1 * tz - c1 * ty; X.v[1] = y + w * ty + c1 * tx - a1 * tz; X.v[2] = z + w * tz + a1 * ty - b1 * tx }
  function snodo([a, b, c], c1, c2) {
    verso(a, b, c); const v = X.v; let x = r[b * 3] - r[a * 3], y = r[b * 3 + 1] - r[a * 3 + 1], z = r[b * 3 + 2] - r[a * 3 + 2]; const l = N1(x * x + y * y + z * z); x *= l; y *= l; z *= l
    const co = Math.max(-1, Math.min(1, x * v[0] + y * v[1] + z * v[2])), dx = v[0] - co * x, dy = v[1] - co * y, dz = v[2] - co * z, d = Math.hypot(dx, dy, dz) || 1, k = o + c2 * 4
    posto(c1, b, Math.acos(co)); D[k] = dx / d; D[k + 1] = dy / d; D[k + 2] = dz / d; const q = X.q; D[k + 3] = 2 * Math.atan2(q[0] * x + q[1] * y + q[2] * z, q[3]) }
}
