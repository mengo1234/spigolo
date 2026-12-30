// I colori del dirndl misurati sul corpo a riposo invece che letti da una mappa: camicetta, corpetto col filetto, stringhe negli occhielli, cintura col fiocco, grembiule con l'orlo.
// Così i confini restano netti da vicino e uguali a ogni distanza. t0 corpetto e gonna, t1 grembiule e filetti, t3 camicetta. Torna quanto la stoffa si alza (m).
export const DIRNDL = /* glsl */`
float dirndl(inout vec3 col, vec3 t1, vec3 t3, float vic){
  vec3 p = vRest; float x = abs(p.x), a = abs(atan(p.x, p.z + .005)) / 1.5708, dav = step(0., p.z), y = p.y, h = 0.; if (p.z < 0.) a = 2. - a; // 0 al centro, davanti o dietro; 1 sul fianco
  float px = max(fwidth(y), max(fwidth(x), .0002)), fi = 1. - smoothstep(.0004, .0016, px);
  float scollo = 1.291 + .044 * (1. - exp(-pow(a / .34, 2.))), giro = mix(.182, .167, smoothstep(1.235, 1.300, y)) + .2 * smoothstep(1.15, 1.10, y) /* alla vita non c'è manica: su chi è largo di fianchi lì usciva una macchia di camicetta */, d = y > 1.02 ? max(y - scollo, x - giro) : -1.;  // sopra zero è camicetta
  float ca = smoothstep(-px, px, d); col = mix(col, t3, ca);
  float o = smoothstep(.0034 + px, .0034 - px, abs(d + .0034)); col = mix(col, t1 * .92, o); h += .0011 * smoothstep(.0044, .0010, abs(d + .0034)) - .0006 * smoothstep(.004, .0, d) * ca; col *= 1. - .30 * smoothstep(.0050, .0, d) * ca * (1. - o);
  float gi = smoothstep(.0045, .0, abs(d - .012)) * ca; h += gi * .0008 * (.5 + .5 * sin(p.x * 900.)) * fi * step(x, giro - .012);  // il volantino della camicetta, arricciato
  float corp = (1. - ca) * (1. - o) * step(1.036, y);
  if (corp > .0) { float st = x - (.066 + .035 * smoothstep(1.06, 1.27, y)); h -= .0007 * smoothstep(.0016, .0, abs(st)) * corp; col *= 1. - .22 * smoothstep(.0014, .0, abs(st)) * corp * (.4 + .6 * fi); // le pince
    if (dav > .5 && x < .05) { float pan = smoothstep(.0205 + px, .0205 - px, x); col = mix(col, col * .62, pan * corp); float b = smoothstep(.0024 + px, .0024 - px, abs(x - .0225)); col = mix(col, t1 * .92, b * corp); h += .0009 * smoothstep(.0032, .0008, abs(x - .0225)) * corp;
      float k = (y - 1.052) / .0345, i = floor(k), f = fract(k), su = step(0., k) * step(k, 6.); if (su > .5) { float v = abs(p.x - mix(-.027, .027, f)), w = abs(p.x - mix(.027, -.027, f)), r = min(v, w) * .82, c = smoothstep(.0017 + px, .0017 - px, r) * step(x, .027); float trec = .80 + .28 * sin((p.y + (v < w ? p.x : -p.x)) * 3400.) * fi; col *= 1. - .40 * smoothstep(.0042, .0015, r) * (1. - c) * step(x, .028); col = mix(col, t1 * 1.25 * trec + .02, c); h += .0014 * sqrt(max(0., 1. - r * r / 2.9e-6)) * c; }
      float e = length(vec2(x - .0275, (f - step(.5, f)) * .0345)), oc = step(-.3, k) * step(k, 6.3), an = smoothstep(.0036 + px, .0036 - px, e) * oc; col = mix(col, vec3(.62, .58, .50), an); col = mix(col, vec3(.03), smoothstep(.0015 + px, .0015 - px, e) * oc); h += .0010 * smoothstep(.0012, .0, abs(e - .0026)) * oc; gRuvido = mix(gRuvido, .35, an); } }
  float gr = a - mix(.235, .515, clamp((1.035 - y) / .505, 0., 1.)), rg = .150 + .215 * pow(clamp((1.03 - y) / .53, 0., 1.), .72), dg = max(gr * 1.5708 * rg, .528 - y); // il grembiule, in metri dal suo bordo
  float pg = max(fwidth(dg), .0003);
  if (dav > .5 && y < 1.010) {
    vec3 gonna = col;
    float g = 1. - smoothstep(-pg, pg, dg); col = mix(col * (1. - .30 * (1. - smoothstep(.0, .010, dg))), t1, g); h += .0012 * (1. - smoothstep(-.0015, .0015, dg)); float vg = 1. - smoothstep(.0005, .0018, pg); col *= 1. - .22 * (1. - smoothstep(.0, .0012, abs(dg + .011))) * vg; col = mix(col, min(vec3(1.), col * 1.5 + .04), (1. - smoothstep(.0004, .0009, abs(dg + .0092))) * step(.4, fract((p.x + y) * 210.)) * vg * .7);
    // Risvolto sul lato interno del grembiule. L'ombra esterna è già sulla gonna.
    float risvolto = g * (1. - smoothstep(.001, .005 + pg, abs(dg + .005)))
                   * (1. - smoothstep(.005, .012, pg));
    col *= 1. + .14 * risvolto;
    h += .00055 * risvolto;
    // Passamaneria del grembiule. Losanghe a passo 28 mm dentro due
    // cimose. Le coordinate a riposo restano solidali con la gonna.
    if (y > .54 && y < .62) {
      float distanza = abs(y - .578);
      float scalaFilo = 1. - smoothstep(.0012, .0045, px);
      float scalaNastro = 1. - smoothstep(.0045, .011, px);
      float orlato = g * smoothstep(.013, .024, -dg) * scalaNastro;
      float nastro = orlato * (1. - smoothstep(.013 - px, .013 + px, distanza));
      float cimosa = 1. - smoothstep(.00045, .00115 + px, abs(distanza - .011));
      float passo = abs(fract(p.x / .028 + .5) - .5) * .028;
      float rombo = passo * .64 + distanza;
      float ricamo = 1. - smoothstep(.00048, .00135 + px, abs(rombo - .0076));
      float nodo = 1. - smoothstep(.001, .002 + px, rombo);
      float filo = nastro * scalaFilo * max(cimosa, max(ricamo, nodo));
      col *= 1. - .18 * nastro;
      col = mix(col, t3, .64 * filo);
      // Quando il filo diventa subpixel, integra il ricamo in un centro
      // chiaro sul fondo del corpetto. Stessa passamaneria, stessi margini.
      float fondo = nastro * (1. - scalaFilo);
      float centro = fondo * (1. - smoothstep(.005 - px, .005 + px, distanza));
      col = mix(col, gonna, .34 * fondo);
      col = mix(col, t3, .40 * centro);
      h += .00032 * nastro + .00048 * filo;
    }
    float arr = smoothstep(.945, 1.0, y) * g; h += arr * .0016 * sin(p.x * 420. + 2. * sin(p.x * 90.)); col *= 1. - .12 * arr * (.5 + .5 * sin(p.x * 420. + 2. * sin(p.x * 90.))) * fi; } // arricciato sotto la cintura
  float ci = abs(y - 1.018) - .0185, cc = x < .20 ? smoothstep(px, -px, ci) : 0.; col *= 1. - .30 * smoothstep(.007, .0, ci) * step(0., ci) * step(x, .2); col = mix(col, t1 * .90, cc); h += .0018 * smoothstep(.0012, -.0016, ci) * step(x, .2); col = mix(col, min(vec3(1.), t1 * 1.35 + .03), cc * smoothstep(.0009, .0004, abs(ci + .0035)) * step(.4, fract(atan(p.x, p.z) * 32.)) * fi * .7);
  return h * vic; }
`
