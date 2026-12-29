// La gamba dentro il calzone. La tela da sola faceva un tubo: qui si leggono coscia, rotula e polpaccio, il fondo si ammucchia sullo scarpone
// e il cavo del ginocchio si chiude a pieghe quando la gamba piega. La stessa altezza sposta i vertici e fa l'ombra punto per punto, come in pieghe.js,
// quindi nessun triangolo in più. Segue il carico da sola: la gamba esterna in curva è tesa e si distende, quella interna piega e fa le pieghe.
/** Quella che serve anche a chi gioca (atleta.js). */
export const FORMA = /* glsl */`// la forma: il quadricipite davanti, il polpaccio dietro, la stretta sopra e sotto la rotula. u = quota dal ginocchio
float formaGamba(float u, float av, float di){
  float a = (u - .175) / .105, b = (u + .125) / .062, d = (u + .052) / .034, e = (u - .078) / .032, o = u / .036;
  return .0080 * av * av * exp(-a * a) + .0100 * di * di * exp(-b * b) - .0060 * (.35 + .65 * di) * exp(-d * d) - .0045 * av * exp(-e * e) + .0075 * av * av * av * exp(-o * o); }
`
/** Altezza in metri, a raggio dal centro della gamba. p a riposo, g = dove sta il ginocchio e quanto piega (rad), mor = morbidezza della stoffa. Vuole cresta() e storto(). */
export const GAMBA = /* glsl */`
${FORMA}// Da lontano la maglia è rada: solo la forma, più l'orlo raccolto sullo scarpone e la stoffa che ci si gonfia sopra, com'è da vicino. Le pieghe le fa il pixel.
float pGambaLontana(vec3 p, vec4 g){
  if (p.y > .82) return 0.; vec2 q = vec2(abs(p.x) - .109, p.z - .004); vec2 c = q / max(length(q), .01); float f = (p.y - .205) / .060;
  return formaGamba(p.y - g.y, max(c.y, 0.), max(-c.y, 0.)) - .010 * smoothstep(.165, .105, p.y) + .009 * exp(-f * f); }
float pGamba(vec3 p, vec4 g, float mor){
  if (p.y > .82 || p.y < .13) return 0.;
  float s = p.x < 0. ? -1. : 1., u = p.y - g.y, k = smoothstep(.15, 1.35, g.w), st = storto(p * vec3(1., .7, 1.)), h = 0.;
  vec2 q = vec2(abs(p.x) - .109, p.z - .004); float r = length(q); vec2 c = q / max(r, .01); float av = max(c.y, 0.), di = max(-c.y, 0.); // davanti, dietro
  if (r < .02) return 0.;
  h += formaGamba(u, av, di);
  // il fondo: la stoffa in più si posa sullo scarpone in tre pieghe, mai un anello intero; davanti si schiacciano quando la tibia va avanti
  float fondo = smoothstep(.150, .190, p.y) * smoothstep(.435, .285, p.y);
  if (fondo > .01) { float f = (p.y + .013 * sin(c.x * 1.7 + s * 1.3) * c.y + .011 * st) / (.054 * mor), giro = .58 + .42 * sin(c.x * 2.3 + c.y * 1.6 * s + p.y * 41.);
    h += .0150 * fondo * giro * (.80 + .45 * k * av) * cresta(f); }
  // dietro il ginocchio: a gamba dritta la tela è liscia, piegando si chiude in due o tre pieghe che muoiono sui fianchi
  if (k > .01 && abs(u) < .15) { float cavo = smoothstep(.10, .85, di) * smoothstep(.145, .055, abs(u)); h += k * .0110 * cavo * cresta((u + .020 * c.x * s + .008 * st) / (.050 * mor) + .5);
    // e dalla rotula partono due tiranti che scendono di lato verso il cavo
    float la = abs(c.x) * smoothstep(.02, .40, c.y) * smoothstep(.90, .55, c.y); h += k * .0035 * la * smoothstep(.13, .04, abs(u)) * cresta((abs(u) - .034 * c.y + .006 * st) / (.044 * mor) + .3); }
  return h; }
`
/** Quanto è largo il calzone lungo la gamba, a seconda di chi lo porta. taglio: -1 aderente, 0 dritto, 1 largo da tavola; donna 0..1. Torna per quanto si moltiplica la distanza dall'asse. */
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export function larghezzaGamba(y, taglio, donna) {
  const g = S(.285, .40, y) * (1 - S(.70, .81, y)); if (!g) return 1 // il fondo resta della misura dello scarpone, il cavallo di quella del bacino
  const ginocchio = Math.exp(-(((y - .50) / .11) ** 2)), polpaccio = Math.exp(-(((y - .375) / .06) ** 2))
  return 1 + g * (.075 * taglio * (taglio < 0 ? .85 : 1) - donna * (.065 * ginocchio + .030 * polpaccio))
}
