// La gonna del dirndl quando le gambe si piegano. Con le sole ossa si apriva come una conchiglia dietro alle cosce e lasciava fuori le gambe.
// Qui la stoffa è un tubo solo attorno alle due cosce: le segue fino al ginocchio, gira e cade giù dritta; ai lati quella che avanza scende di suo.
// In piedi non cambia niente. Va nel vertice, dopo snoda() e prima di orla(): vuole osso() e chi. Le misure sono quelle a riposo di persone.bin, in metri.
export const GONNA = /* glsl */`
struct Gambe { vec3 h0, h1, d0, d1, X; float l0, l1, D, terra, sc, orlo; };
vec3 filoGonna(vec3 h, vec3 d, float l, float s, out vec3 T){ // lungo la coscia, poi giù: lo spigolo del ginocchio è smussato
  vec3 giu = normalize(vec3(0., -1., 0.) + d * .10); float x = s - l, o = .5 * (x + sqrt(x * x + .0009)); T = normalize(mix(d, giu, smoothstep(-.05, .05, x))); return h + d * (s - o) + giu * o; }
vec3 stendi(Gambe G, float an, float s){
  float si = sin(an), co = cos(an), k = clamp(s / .40, 0., 1.2), r = mix(.108, .090, min(k, 1.)) * G.sc + .032 * G.sc * exp(-pow((s - .40 * G.sc) / .07, 2.)), w = G.D + r, x = w * sign(si) * pow(abs(si) + 1e-5, .85), m = clamp(.5 + .5 * x / G.D, 0., 1.);
  vec3 T0, T1, p0 = filoGonna(G.h0, G.d0, G.l0, s, T0), p1 = filoGonna(G.h1, G.d1, G.l1, s, T1), T = normalize(mix(T0, T1, m)), U = normalize(cross(T, G.X));
  float su = sign(co) * pow(abs(co) + 1e-5, .70), fra = 1. - min(1., x * x / (G.D * G.D)), lato = smoothstep(.80, 1., abs(si));
  float piega = (.004 + .013 * k) * (.55 + .7 * sin(an * 13. + 1.3) + .35 * sin(an * 21. + s * 5.)) * (1. - .45 * lato) * smoothstep(0., .14, s) + G.orlo * (1. - .6 * lato);
  vec3 p = mix(p0, p1, m) + G.X * (x - clamp(x, -G.D, G.D)) + U * (su * r + step(0., co) * -.30 * max(0., G.D - r * .8) * fra * min(k, 1.)) + (U * su + G.X * si) * piega;
  p.y -= (.035 + .055 * k) * G.sc * lato * lato * k * (1. - smoothstep(.3, .9, -T.y)); p.y = max(p.y, G.terra + .012 + .4 * abs(piega)); return p; }
void drappeggia(vec4 a, vec3 n0, inout vec3 nn, inout vec3 t){
  if (chi.w > 63.5 || dot(a, a) < 1e-9 || position.y > .985 || abs(position.x) > .40) return; float z = floor(chi.z + .5); if (z > 254.5 || abs(mod(z, 16.) - 5.) > .5) return;
  int y = int(chi.y + .5); Gambe G; G.h0 = osso(6, y, vec3(-.091, .895, 0.)); G.h1 = osso(2, y, vec3(.091, .895, 0.)); vec3 k0 = osso(6, y, vec3(-.109, .497, .015)), k1 = osso(2, y, vec3(.109, .497, .015)), su = normalize(osso(0, y, vec3(0., 1.2, 0.)) - osso(0, y, vec3(0., .9, 0.)));
  G.d0 = k0 - G.h0; G.d1 = k1 - G.h1; G.l0 = length(G.d0); G.l1 = length(G.d1); G.d0 /= G.l0; G.d1 /= G.l1; float f = smoothstep(.88, .50, min(dot(G.d0, -su), dot(G.d1, -su))); if (f < .004) return;
  G.X = G.h1 - G.h0; G.sc = length(G.X) / .182; G.X = normalize(G.X); float s = (.895 - position.y) * 1.16 * G.sc, an = atan(position.x, (position.z + .012) * 1.08), k = f * smoothstep(.985, .84, position.y);
  G.D = .5 * mix(length(G.h1 - G.h0), max(.11 * G.sc, dot(k1 - k0, G.X)), clamp(s / .4, 0., 1.)); G.terra = min(osso(7, y, vec3(-.117, .102, -.015)).y, osso(3, y, vec3(.117, .102, -.015)).y) - .10 * G.sc;
  { float g = clamp((.90 - position.y) / .45, 0., 1.), o = length(position.xz); G.orlo = clamp(o - 1. / length(vec2(sin(an) / mix(.25, .34, g), cos(an) / mix(.205, .30, g))), -.012, .016); } // le pieghe cucite e lo spessore dell'orlo restano
  vec3 p = stendi(G, an, s), da = stendi(G, an + .02, s) - p, ds = stendi(G, an, s + .008) - p, q = normalize(cross(ds, da)), fi = vec3(cos(an), 0., -sin(an));
  q = normalize(q + normalize(da) * dot(n0, fi) * .55); t = mix(t, p, k); nn = normalize(mix(normalize(nn), q, k)); }
`
