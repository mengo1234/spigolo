// Calzoni a media distanza, con gli stessi assi di taglio di sartoria.js.
// Sul modello scolpito resta solo una traccia di rilievo nel tessuto.
export const DRAPPO = /* glsl */`
float cadeCalzone(vec3 p){
  float dx = abs(p.x) - (.088 + .029 * (.895 - p.y) / .8);
  float fondo = p.y - .29 * dx + .16 * p.z * sign(p.x);
  float fianco = p.y - .44 * dx + .15 * p.z;
  float piega = .005 * (1. - smoothstep(.0,.049,abs(fondo - .225)))
              - .0017 * (1. - smoothstep(.0,.031,abs(fondo - .259)));
  float lato = smoothstep(-.06,.08,dx);
  return smoothstep(.14,.18,p.y) * piega
    + .0022 * lato * (1. - smoothstep(.0,.082,abs(fianco - .604)))
    + .0018 * (.3 + .7 * lato) * (1. - smoothstep(.0,.095,abs(p.y + .43 * dx - .355)));
}
float cadeGiacca(vec3 p){
  float x = abs(p.x), s = p.x < 0. ? -1. : 1., st = storto(p * .8) + .35 * s; vec3 q = vec3(x, p.yz) - vec3(.21, 1.428, 0.); float l = dot(q, vec3(.695, -.703, .149)), man = smoothstep(.165, .235, x - max(0., p.y - 1.4) * .5);
  float b = .0070 * smoothstep(.85, .90, p.y) * smoothstep(1.24, 1.08, p.y) * (.35 + .65 * smoothstep(.02, .14, x)) * cresta((p.y + .18 * x * (p.z > 0. ? 1. : -.7)) / .072 + .45 * st);
  float m = .0068 * smoothstep(.06, .16, l) * smoothstep(.50, .44, l) * cresta((l + .030 * sin(atan(q.z, q.x + q.y) + s)) / .066 + .40 * st);
  return mix(b, m, man); }
`
