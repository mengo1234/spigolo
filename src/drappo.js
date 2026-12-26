// Come cade la stoffa quando nessuno la piega: le pieghe larghe dei calzoni (accasciati sullo scarpone, di sbieco sullo stinco e sulla coscia, strette sulla ginocchiera)
// e, per chi è a media distanza, quelle di busto e maniche che da vicino sono scolpite nella maglia (sartoria.js).
// Si calcola sul corpo a riposo, punto per punto: la stessa altezza a ogni distanza, quindi la piega non cambia posto quando ci si avvicina. Vuole cresta() e storto() di pieghe.js.
export const DRAPPO = /* glsl */`
float cadeCalzone(vec3 p){
  float y = p.y, t = clamp((.895 - y) / .8, 0., 1.), s = p.x < 0. ? -1. : 1., an = atan(abs(p.x) - (.088 + .029 * t), p.z), st = storto(p * .8) + .35 * s;
  float h = .0080 * smoothstep(.135, .175, y) * smoothstep(.35, .22, y) * cresta(y / .054 + .42 * sin(an + .8 * s) + .34 * st);
  h += .0062 * smoothstep(.22, .31, y) * smoothstep(.47, .38, y) * cresta((y + .060 * sin(an + .4 * s)) / .088 + .42 * st);
  h += .0034 * exp(-pow((y - .497) / .062, 2.)) * smoothstep(.1, .9, cos(an)) * cresta((y - .030 * abs(sin(an))) / .047 + .30 * st);
  h += .0092 * smoothstep(.54, .62, y) * smoothstep(.86, .76, y) * (.62 + .38 * cos(an)) * cresta((y + .105 * sin(an + .5)) / .098 + .50 * st);
  return h; }
float cadeGiacca(vec3 p){
  float x = abs(p.x), s = p.x < 0. ? -1. : 1., st = storto(p * .8) + .35 * s; vec3 q = vec3(x, p.yz) - vec3(.21, 1.428, 0.); float l = dot(q, vec3(.695, -.703, .149)), man = smoothstep(.165, .235, x - max(0., p.y - 1.4) * .5);
  float b = .0070 * smoothstep(.85, .90, p.y) * smoothstep(1.24, 1.08, p.y) * (.35 + .65 * smoothstep(.02, .14, x)) * cresta((p.y + .18 * x * (p.z > 0. ? 1. : -.7)) / .072 + .45 * st);
  float m = .0068 * smoothstep(.06, .16, l) * smoothstep(.50, .44, l) * cresta((l + .030 * sin(atan(q.z, q.x + q.y) + s)) / .066 + .40 * st);
  return mix(b, m, man); }
`
