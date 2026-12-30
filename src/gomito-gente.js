// L'incavo del gomito della gente: braccio e avambraccio si appoggiano l'uno all'altro sul piano a metà della piega, come fa la carne.
// Prima le due metà si attraversavano e fuori restava una punta. Sta nel vertice, dentro snoda() di persone-corpo.js: vale per pelle e maniche.
// ia, ib: dove cominciano le ossa nella riga; g: gomito a riposo e quanto piega; de: da che parte si chiude; q: il punto visto dal gomito.
export const GOMITO = /* glsl */`
// Fuori: dietro il braccio e sotto l'avambraccio i due profili restano dritti fino alla punta, che è d'osso. Senza, il gomito usciva tondo come un pollice, col collo sopra.
void dritti(vec3 a0, vec3 a1, vec3 a2, vec3 b0, vec3 b1, vec3 b2, float quanto, vec3 de, vec3 asse, vec3 q, float fuori, float mezzo, inout vec3 d){
  float k = smoothstep(.05, .35, fuori) * smoothstep(.45, 1.1, quanto) * smoothstep(0., .35, mezzo); if (k < .001) return; float gr = length(a0), molle = .003 * smoothstep(.35, 1.3, quanto);
  vec3 xa = normalize(vec3(dot(a0, asse), dot(a1, asse), dot(a2, asse))), xd = normalize(vec3(dot(a0, de), dot(a1, de), dot(a2, de))), o = -xd; float x = dot(d, o) + dot(q, de) * gr; d -= o * (k * .5 * (x + sqrt(x * x + molle * molle)));
  o = xa * sin(quanto) - xd * cos(quanto); x = dot(d, o) - dot(q, b0 * o.x + b1 * o.y + b2 * o.z); d -= o * (k * .5 * (x + sqrt(x * x + molle * molle))); }
vec3 appoggiaPiano(vec3 y, vec3 lungo, vec3 piano, float s, float molle){ float D = dot(piano, y) * s; return y + lungo * (s * (.5 * (D - sqrt(D * D + molle * molle)) - D) / max(dot(lungo, piano), .1)); }
void incavo(int ia, int ib, vec4 g, vec3 de, vec3 q, vec3 asse, vec3 n, float suo, inout vec3 t, inout vec3 nn){
  float l = dot(q, asse), dentro = dot(normalize(q - asse * l + 1e-5), de), k = smoothstep(-.15, .45, dentro) * smoothstep(.45, 1.1, g.w) * suo; if (k < .001) return;
  int y = int(chi.y + .5); vec4 a0 = texelFetch(ossaT, ivec2(ia, y), 0), a1 = texelFetch(ossaT, ivec2(ia + 1, y), 0), a2 = texelFetch(ossaT, ivec2(ia + 2, y), 0), b0 = texelFetch(ossaT, ivec2(ib, y), 0), b1 = texelFetch(ossaT, ivec2(ib + 1, y), 0), b2 = texelFetch(ossaT, ivec2(ib + 2, y), 0);
  vec3 xa = normalize(vec3(dot(a0.xyz, asse), dot(a1.xyz, asse), dot(a2.xyz, asse))), xd = normalize(vec3(dot(a0.xyz, de), dot(a1.xyz, de), dot(a2.xyz, de))), xb = xa * cos(g.w) + xd * sin(g.w), piano = normalize(xa + xb);
  vec3 lb = normalize(b0.xyz * xb.x + b1.xyz * xb.y + b2.xyz * xb.z); float d0 = dot(normalize(asse + lb), q), v = smoothstep(-.010, .010, d0), molle = .008 * smoothstep(.35, 1.3, g.w);
  vec4 pc = vec4(g.xyz, 1.); vec3 ya = appoggiaPiano(vec3(dot(a0.xyz, q), dot(a1.xyz, q), dot(a2.xyz, q)), xa, piano, 1., molle), yb = appoggiaPiano(vec3(dot(b0.xyz, q), dot(b1.xyz, q), dot(b2.xyz, q)), xb, piano, -1., molle);
  t = mix(t, vec3(dot(a0, pc), dot(a1, pc), dot(a2, pc)) + mix(ya, yb, v), k); nn = mix(nn, mix(vec3(dot(a0.xyz, n), dot(a1.xyz, n), dot(a2.xyz, n)), vec3(dot(b0.xyz, n), dot(b1.xyz, n), dot(b2.xyz, n)), v), k); }
`
