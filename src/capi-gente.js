// I particolari dei vestiti di chi non scia: camicie, gilet, felpa del dj, calzoni di cuoio, mimetica. Tutto nel disegno della stoffa e nello spazio di riposo
// (vRest, metri): alla festa non aggiunge un triangolo. Quale capo è sta nella casella sopra + 4: rgb il colore in più, l'ultimo numero il genere (CAPO).
import { POSTI_ATLANTE } from './marche.js'
import { V_COLLO, V_PASSO } from './colletto-camicia.js'
export const CAPO = { niente: 0, camicia: 1, gilet: 2, felpa: 3 }
const caso = (n) => { const x = Math.sin(n * 53.13 + 7.7) * 43758.5453; return x - Math.floor(x) }
const GILET = [0x24382c, 0x4a1a20, 0x1c2433, 0x3a2c20, 0x2b2d31]
/** Dopo vesti(): dà a giacche, calzoni, camicie e felpe un taglio loro. Usa solo il seme: chi c'era resta com'era, pelle, viso e colori compresi. */
export function rifinisciVestito({ tipo, seme, capi, num, tinte }, P, D) {
  const metti = (posto, hex, w) => num.push([posto, (hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255, w / 255]), colore = (p) => tinte.findLast(([s]) => s === p)?.[1] ?? 0xd8dce0
  const sopra = capi.find((c) => c.posto === P.sopra && /^(giacca|piumino|maglione)$/.test(c.n)), gambe = capi.find((c) => c.n === 'calzoni' && c.disegno === D.liscio), n = seme * 3.7 + tipo.length * 11
  if (sopra && sopra.n !== 'maglione' && (sopra.disegno === D.liscio || sopra.disegno === D.trapunta) && tipo !== 'maestro') { const m = num.find(([s]) => s === P.viso + 4); if (m) m[4] = (1 + Math.floor(caso(n) * (sopra.n === 'piumino' ? 4 : 14))) / 255 }
  if (gambe) metti(P.gambe + 4, sopra && sopra.n !== 'maglione' ? colore(P.sopra) : colore(P.sopra + 1), 1 + (tipo === 'maestro' ? 1 : Math.floor(caso(n + 5) * 7)))
  if (tipo === 'cameriere') { const g = caso(n + 2) < .6; metti(P.sopra + 4, GILET[Math.floor(caso(n + 3) * GILET.length)], g ? CAPO.gilet : CAPO.camicia); if (g) tinte.push([P.sopra + 3, 0, 0]) } // col gilet niente bretelle
  else if (tipo === 'dj') metti(P.sopra + 4, [0xff2f7a, 0x16d9ff, 0xffa51f, 0x7dff4a][Math.floor(caso(n + 4) * 4)], CAPO.felpa)
  else if (sopra?.disegno === D.quadri) metti(P.sopra + 4, 0xe9e2d2, CAPO.camicia)
  else metti(P.sopra + 4, 0, 0)
  const colletto = conColletto(num, P.sopra); if (colletto && sopra) capi.push({ n: colletto, come: sopra.n, posto: P.sopra, disegno: sopra.disegno })
}
/** Il colletto vero, per chi porta la camicia. */
const conColletto = (num, posto) => { const g = num.findLast(([s]) => s === posto + 4)?.[4] ?? 0; const q = Math.round(g * 255); return q === CAPO.camicia ? 'colletto' : q === CAPO.gilet ? 'collettoFiocco' : null }
export const DETTAGLI_CAPI = /* glsl */`
void bottoncino(inout vec3 col, vec2 q, float r, vec3 tinta, float vic){ // q metri dal centro: disco col bordo e quattro fori
  float l = length(q) / r; if (l > 1.6) return; float w = max(fwidth(l), .02), k = smoothstep(1. + w, 1. - w, l); vec2 f = abs(q) / r - .24;
  col = mix(col * (1. - .30 * smoothstep(1.6, 1., l)), tinta * (.80 + .35 * smoothstep(.62, .80, l)) * (1. - .75 * smoothstep(.16 + w, .16 - w, length(f))), k); gRuvido = mix(gRuvido, .34, k); gStoffa *= 1. - k; gAlt += .0011 * smoothstep(1.05, .85, l) * vic;
}
void collettoGente(inout vec3 col, bool fiocco, float pmm, float vic){ // colletto e farfallino veri: solo impuntura e tela
  if (fiocco) { float ax = abs(vRest.x), rigo = sin(vRest.x * 9000. + vRest.y * 5200.); col = vec3(.36, .020, .034) * (.86 + .20 * onde(vRest.xy * 190.)) * (1. - .35 * smoothstep(.016, .008, ax) * step(.0078, ax)); gAlt += .00004 * rigo * vic; gRuvido = .46; return; }
  float d = (vUvp.y - ${V_COLLO.toFixed(3)}) * ${(1000 / V_PASSO).toFixed(1)}; if (d < 14.) cuciCalzone(col, d, vRest.x + vRest.z, pmm, vic); col *= 1.04; gAlt += .00005 * sin((vRest.x + vRest.y + vRest.z) * 7000.) * vic * (1. - smoothstep(.2, .6, pmm));
}
void camiciaGente(inout vec3 col, vec3 acc, int capo, float pmm, float vic, bool bretelle){
  vec3 p = vRest; float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006), lm = (ax - .21) * .695 - (y - 1.428) * .703 + p.z * .149; bool man = vUvp.y > .645, dav = p.z > 0. && !man;
  if (capo == 3) { // felpa: tascone a marsupio, cordini, e sul petto le barre di un equalizzatore
    if (dav) { float d = max(max(ax - .125 + .10 * smoothstep(1.02, 1.135, y) * .55, y - 1.135), .985 - y); if (abs(d) < .014) cuciCalzone(col, -d * 1000., y + p.x, pmm, vic); if (d < 0.) gAlt += .0012 * vic;
      vec2 q = vec2(p.x / .0135, y - 1.245); float i = floor(q.x), h = .012 + .085 * pow(caso(vec2(i, 3.7)), 1.4) * exp(-i * i * .012); float seg = step(.24, fract((y - 1.245) * 110.)), k = step(abs(i + .5), 8.) * step(.18, fract(q.x)) * step(0., q.y) * step(q.y, h) * mix(seg, .76, smoothstep(2., 5., pmm)); col = mix(col, mix(acc, vec3(.85), .55 * smoothstep(.0, .09, q.y)), k * .92); gRuvido = mix(gRuvido, .48, k);
      float c = abs(ax - .028 - .010 * sin(y * 60. + p.x * 40.) * .4), kc = smoothstep(.0028 + px, .0028 - px, c) * step(1.335 + .02 * step(0., p.x), y) * step(y, 1.47); col = mix(col, vec3(.62) * (.6 + .4 * step(.5, fract(y * 260.))), kc); gAlt += .0014 * kc * vic; }
    return; }
  vec3 tela = col; bool g = capo == 2;
  float refe = sin((vUvp.x + vUvp.y) * 8000.); gAlt += .00005 * refe * vic * (1. - smoothstep(.2, .6, pmm));
  if (dav) {
    // colletto a punte, un gradino sopra la camicia
    float lontano = smoothstep(4., 7., pmm); // da vicino c'è quello vero (colletto-camicia.js)
    float c = max((1.392 + .62 * abs(ax - .052) * step(.052, ax) + 1.25 * max(0., .052 - ax)) - y, .004 - ax), kc = smoothstep(px, -px, c) * lontano;
    // abbottonatura
    if (kc < .5) { if (abs(ax - .016) < .009) cuciCalzone(col, (.016 - ax) * 1000. + 2., y, pmm, vic); gAlt += .0006 * smoothstep(.0165, .0150, ax) * vic; float by = (y - 1.355) / .078, bi = floor(by + .5); if (bi <= 0.) bottoncino(col, vec2(p.x, (by - bi) * .078), .0056, vec3(.74, .72, .66), vic); }
    // taschino con la patta: solo dove non passano le bretelle
    if (!g && !bretelle) { vec2 q = vec2(ax - .088, y - 1.262); float t = max(abs(q.x) - .046, max(q.y - .052, -.052 - q.y + .010 * abs(q.x) / .046)), f = y - (1.292 - .012 * (1. - abs(q.x) / .046)); if (abs(t) < .012) cuciCalzone(col, -t * 1000., q.x + q.y, pmm, vic); if (t < 0.) { gAlt += .0007 * vic; if (abs(f) < .010) cuciCalzone(col, f * 1000., q.x, pmm, vic); bottoncino(col, q - vec2(0., .037), .0050, vec3(.74, .72, .66), vic); } }
    col = mix(col * (1. - .42 * smoothstep(.013, 0., c) * (1. - kc) * lontano), tela * 1.06, kc);  gAlt += .0016 * kc * vic;
  } else if (!man && abs(y - 1.392) < .012) cuciCalzone(col, (1.392 - y) * 1000., p.x, pmm, vic); // sprone dietro
  if (man) { if (abs(lm - .425) < .012) cuciCalzone(col, (lm - .425) * 1000., p.z, pmm, vic); if (lm > .425) gAlt += .0009 * vic; } // polsino
  if (g && !man) { // gilet: scollo a V, giro manica, dietro raso con la martingala
    float v = ax - max(0., (y - 1.165) * .42), giro = mix(.178, .128, smoothstep(1.22, 1.44, y)) - ax, d = dav ? min(v + .0005 * step(y, 1.165) * 40., giro) : giro, k = smoothstep(-px, px, d); if (y < 1.165) { d = giro; k = smoothstep(-px, px, d); }
    float sp = abs(fract((ax + y) * 95.) - .5) * 2., nt = 1. - smoothstep(1.5, 4., pmm); vec3 panno = acc * (dav ? .86 + .22 * mix(.5, sp, nt) + .16 * onde(p.xy * 300.) : .72); col = mix(col * (1. - .28 * smoothstep(-.010, 0., d) * (1. - k)), panno, k); gAlt += (.0021 * k + (dav ? .00010 * sp * k : 0.)) * vic; gRuvido = mix(gRuvido, dav ? .90 : .50, k);
    if (k > .5) { if (d < .012) cuciCalzone(col, d * 1000., y, pmm, vic);
      if (dav) { if (y < 1.165 && p.x > -.004 && p.x < .012) cuciCalzone(col, (p.x - .002) * -1000., y, pmm, vic); float by = (y - 1.140) / .048, bi = floor(by + .5); if (bi <= 0.) bottoncino(col, vec2(p.x + .006, (by - bi) * .048), .0068, vec3(.46, .40, .30), vic);
        float ty = y - 1.075 - .16 * (ax - .09), tx = abs(ax - .092) - .036; float t = max(tx, abs(ty) - .0065); col = mix(col, acc * 1.7 + .012, smoothstep(px, -px, t)); col *= 1. - .5 * smoothstep(.0022 + px, .0008, abs(t)); gAlt += .0008 * smoothstep(px, -px, t) * vic; if (p.x > 0.) { vec2 f = vec2(ax - .094, y - 1.096) / vec2(.015, .014); float fz = max(abs(f.x) - 1. + .35 * f.y, max(-f.y, f.y - 1. + .5 * abs(sin(f.x * 5.)))); col = mix(col, vec3(.72, .70, .66), smoothstep(.06, -.06, fz)); } } // fazzoletto nel taschino
      else { float m = abs(y - 1.095); col = mix(col, acc * 1.05, smoothstep(.013 + px, .013 - px, m)); if (abs(m - .013) < .008) cuciCalzone(col, (.013 - m) * 1000., p.x, pmm, vic); float fb = max(abs(ax - .0) - .014, abs(m) - .017); col = mix(col, vec3(.40, .36, .28), smoothstep(px, -px, abs(fb) - .0022)); } }
    if (dav) { vec2 q = vec2(ax, y - 1.400); float f = max(ax - .050, abs(q.y) - .007 - .30 * ax), kf = smoothstep(px, -px, f) * smoothstep(4., 7., pmm); vec3 raso = vec3(.30, .022, .035) * (.75 + .5 * smoothstep(.0, .05, ax)); col = mix(col, mix(raso, raso * .55, smoothstep(.009, .006, ax)), kf); gAlt += .0032 * kf * vic; gRuvido = mix(gRuvido, .46, kf); } // il farfallino
  }
}
void cuoioGente(inout vec3 col, float pmm, float vic){ // calzoni di cuoio: pattina con quattro bottoni di corno, cuciture chiare, ricamo, lacci all'orlo, ginocchio e seduta lucidi
  vec3 p = vRest, ref = vec3(.50, .43, .25); float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006);
  float lat = p.z + .004, fuori = smoothstep(.13, .15, ax);
  if (p.z > 0.) { float d = max(ax - .072, .845 - y); if (abs(d) < .012 && y < .965) cuciCalzone(col, d * -1000., y + p.x, pmm, vic); if (d < 0. && y < .965) gAlt += .0012 * vic;
    bottoncino(col, vec2(ax - .060, y - .948), .0078, vec3(.36, .27, .17), vic); bottoncino(col, vec2(ax - .060, y - .862), .0078, vec3(.36, .27, .17), vic); // non in un ciclo: una derivata dentro un ciclo, su Windows, fa calcolare tutte le stoffe a ogni punto
    // ricamo: una stella alpina e due rami sulla pattina, uguali sulle cosce
    for (int i = 0; i < 2; i++) { vec2 q = i == 0 ? vec2(ax, y - .902) : vec2(ax - .108, y - .800); float r = length(q), a = atan(q.y, q.x), pe = r - .021 * (.52 + .48 * abs(cos(a * 3.))), k = smoothstep(px, -px, pe) * (.72 + .28 * step(.5, fract(r * 420.)) * (1. - smoothstep(1., 3., pmm))); vec2 b = vec2(abs(q.x) - .038, q.y + .10 * abs(q.x) - .004); float ram = min(abs(b.y) - .0012, length(vec2(mod(b.x + .006, .012) - .006, abs(b.y) - .0055)) - .0032); k = max(k, smoothstep(px, -px, max(ram, abs(b.x) - .017)) * float(i == 0)); col = mix(col, ref, k * .85); col = mix(col, vec3(.45, .28, .04), smoothstep(.0055 + px, .0055 - px, r)); gAlt += .0008 * k * vic; } }
  if (ax > .10) { float s = abs(lat); if (s < .012 && y > .56) cuciCalzone(col, lat * 1000., y, pmm, vic); float z = (y - .50) / .013, k = step(0., z) * step(z, 6.) * step(s, .011); float x1 = abs(abs(fract(z) - .5) * 2. * .011 - s); col = mix(col, ref * 1.1, k * smoothstep(.0014 + px, .0014 - px, x1)); gAlt += .0008 * k * smoothstep(.0020, .0008, x1) * vic; }
  float lucido = smoothstep(.45, .8, onde(p.xy * 14. + p.z * 9.)); gRuvido = clamp(gRuvido - .16 * lucido, .38, .95); col *= .93 + .16 * lucido;
}
vec3 mimeticaGente(vec3 col, vec3 scura){ // macchie da bosco disegnate qui: quattro toni, orlo frastagliato
  vec3 p = vRest; vec2 q = vec2(atan(p.x, p.z + .01) * .17 + p.x * .5, p.y); float f = onde(q * 90.) * .10, a = onde(q * vec2(13., 19.)) + f, b = onde(q * vec2(17., 24.) + 31.) + f, c = onde(q * vec2(24., 33.) + 73.) + f;
  vec3 o = col; o = mix(o, col * 1.75 + vec3(.030, .026, .006), smoothstep(.62, .635, b)); o = mix(o, vec3(.060, .042, .026), smoothstep(.66, .675, a)); return mix(o, scura * .45, smoothstep(.76, .775, c)); }
`
export const DETTAGLI_DIVISA = /* glsl */`
void divisaGente(inout vec3 col, int strato, float pmm, float vic){ // quel che fa la differenza su una divisa vera: gomiti e spalle trapuntati, mostrine sul collo, nastro col nome, strisce rifrangenti sui calzoni
  vec3 p = vRest, argento = vec3(.52, .55, .58); float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006), lm = (ax - .21) * .695 - (y - 1.428) * .703 + p.z * .149, vede = 1. - smoothstep(2., 6., pmm); bool man = vUvp.y > .645;
  if (strato == 0) {
    float go = max(abs(lm - .335) - .052, abs(p.z + .012) - .075), sp = max(abs(y - 1.405 + .25 * (ax - .10)) - .028, abs(ax - .105) - .050); float zona = man ? smoothstep(px, -px, go) * step(p.z, .02) : p.z > 0. ? 0. : smoothstep(px, -px, sp), n = man ? lm : y;
    float cz = abs(fract(n * 72.) - .5) * 2.; col *= 1. - zona * vede * .34 * smoothstep(.72, 1., cz); gAlt += zona * .0013 * (1. - cz * cz) * vic; if (man && abs(go) < .010 && p.z < .02) cuciCalzone(col, -go * 1000., lm, pmm, vic);
    if (!man && p.z > 0.) {
      float m = max(abs(ax - .046 - .30 * (y - 1.462)) - .0095, abs(y - 1.462) - .016), k = smoothstep(px, -px, m); col = mix(col, argento * (.72 + .4 * step(.5, fract((y + ax) * 420.)) * vede), k); gMetallo = mix(gMetallo, .5, k); gRuvido = mix(gRuvido, .35, k); gAlt += .0012 * k * vic; // mostrine
      vec2 q = vec2(p.x - .088, y - 1.319); float t = max(abs(q.x) - .046, abs(q.y) - .0085), kt = smoothstep(px, -px, t); col = mix(col, col * .45, kt); float le = step(.30, fract(q.x * 150.)) * step(.35, caso(vec2(floor(q.x * 150.), 2.))) * step(abs(q.y), .0042) * step(abs(q.x), .036); col = mix(col, vec3(.66), kt * le * .8 * vede); if (abs(t) < .006) cuciCalzone(col, -t * 1000., q.x + q.y, pmm, vic); } // nastro col nome, illeggibile apposta
  } else { float b = abs(y - .335), k = smoothstep(.0135 + px, .0135 - px, b); col = mix(col, argento * (.86 + .22 * step(.5, fract((ax + p.z + y) * 260.)) * vede), k); gRuvido = mix(gRuvido, .36, k); gStoffa *= 1. - k; if (abs(b - .0135) < .008) cuciCalzone(col, (.0135 - b) * 1000., p.x + p.z, pmm, vic); }
}
`
/** Il posto dell'esercito nell'atlante delle scritte: chi lo porta sul petto veste la mimetica. */
export const ESERCITO = POSTI_ATLANTE.indexOf('esercito') + 1
