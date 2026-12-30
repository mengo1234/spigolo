// Il programma svelto della gente (RIPIEGO, persone-corpo.js) si vede a lungo prima di quello vero: qui prende le zone di colore che si riconoscono da lontano,
// camicetta e grembiule del dirndl, quadri della camicia, bretelle, fasce dei maglioni e delle tute, sprone e bande delle divise, la cerniera col suo spessore vero. Le righe sono quelle del programma vero, tagliate dal suo testo: chi le cambia là le ritrova qui.
import { DIRNDL } from './dirndl.js'
const riga = (testo, inizio) => { const i = testo.indexOf(inizio), j = testo.indexOf('\n', i); if (i < 0) throw new Error('zone svelte: non trovo ' + inizio); return testo.slice(i, j) }
const senzaCommenti = (t) => t.replace(/\/\*.*?\*\//g, '').replace(/\/\/.*$/, '')
const d = (inizio) => senzaCommenti(riga(DIRNDL, inizio)), orlo = riga(DIRNDL, '  float o = smoothstep(').split(' h +=')[0]
/** Prima di main, solo nel programma svelto. */
export const DIRNDL_SVELTO = /* glsl */`
#ifdef RIPIEGO
// davantiPista (tute-tessuto.js) in una riga: quale tinta ha la giacca a quell'altezza, 0 tela, 1 spalle, 3 filo; k = taglio + 1. Due bit per taglio, tre fasce. La gemella coi rami costava 0,44 s al compilatore di Windows.
float zonaGiacca(float y, int k) { if (k > 7) k -= 7; bool bassa = k == 3 || k == 5 || k == 6; int z = (y > (bassa ? 1.304 : k == 0 ? 1.318 : 1.383) ? 401 : y > (bassa ? 1.178 : 1.353) ? 42080 : 5120) >> (k * 2) & 3; return z == 2 ? 3. : float(z); }
void dirndlSvelto(inout vec3 col, vec3 t1, vec3 t3) {
${['  vec3 p = vRest;', '  float px = max(', '  float scollo =', '  float ca = smoothstep('].map(d).join('\n')}
${orlo}
${['  float gr = a - mix(', '  float pg = max('].map(d).join('\n')}
  if (dav > .5 && y < 1.010) col = mix(col, t1, 1. - smoothstep(-pg, pg, dg));
}
#endif
`
/** Quello che la sartoria cuce sopra: di una cerniera si vede la fila dei denti, il nastro resta del colore che la giacca ha lì. Il resto com'era, col colore del capo. */
export const CUCITO_SVELTO = /* glsl */`
  if (strato == 13) { float che = floor(vUvp.x * 8.), a = abs(clamp((fract(vUvp.x * 8.) - .02) / .96, 0., 1.) - .5); vec3 t2 = tinta(2.).rgb; float q = 0.; gStoffa = 1.; gRuvido = .8;
    if (vChi.x == 15.) q = zonaGiacca(vRest.y, int(grezza(59.).w * 255. + .5)); col = tinta(q).rgb;
    if (che < .5 || che > 1.5 && che < 2.5 && vUvp.y < .1) { if (che < .5) { col = mix(col * .96, t2 * .55, smoothstep(.17, .155, a)); col = mix(col, t2 * .44, smoothstep(.135, .125, a)); } else col *= .8; }
    else if (che < 1.5) { col = mix(t2, vec3(.16), .55); gRuvido = .36; gMetallo = .55; gStoffa = 0.; } }
`
/** Dentro il ramo delle stoffe, dove ci sono già col, t0, strato, tipo, mm e vic. */
export const zoneSvelte = (COLORE) => `
    if (strato == 5) { col = t0.rgb; dirndlSvelto(col, tinta(1.).rgb, tinta(3.).rgb); }
    if (tipo == 2) { col = t0.rgb; vec3 t1 = tinta(1.).rgb, t2 = tinta(2.).rgb;
${senzaCommenti(riga(COLORE, '    if (tipo == 2) { bool vela'))}
      vec4 cuoio = tinta(3.); float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004);
      if (strato == 2 && cuoio.a > .02 && vRest.y < 1.54 && ax < .17 && vUvp.y < .645) { col = mix(col, cuoio.rgb, smoothstep(.0175 + w, .0175 - w, abs(ax - asse))); if (vRest.z > .0) col = mix(col, cuoio.rgb, step(abs(vRest.y - 1.285), .019) * step(ax, .088)); } }
    if (tipo == 3 || tipo == 4 || tipo == 13 || tipo == 16) { vec3 t2 = tinta(2.).rgb, t3 = tinta(3.).rgb; if (tipo == 3) col = t0.rgb;
${['    else if (tipo == 3) {', '    else if (tipo == 4) {', '    else if (tipo == 13) {', '    else if (tipo == 16) '].map((i) => senzaCommenti(riga(COLORE, i))).join('\n').replace('else if', 'if')} }
    if (tipo == 19 && (strato == 0 || strato == 3) && vCav < 1.02) { vec3 ro = tinta(2.).rgb; float ax = abs(vRest.x), y = vRest.y; bool man = vUvp.y > .645; float lm = (ax - .21) * .695 - (y - 1.428) * .703 + vRest.z * .149, sp = strato == 3 ? -1. : man ? .075 - lm : -1., b = strato == 3 ? abs(vRest.z + .012) : man ? abs(lm - .205) : abs(y - 1.275), pb = max(fwidth(b), .0003);
      if (strato == 3) col = mix(col, ro, smoothstep(.021 + pb, .021 - pb, b) * step(.13, ax));
      else { if (man) col = mix(col, t1.rgb, step(0., sp)); else if (y < 1.24) col = mix(col, t1.rgb, step(abs(vRest.z + .01), .040) * step(.10, ax)); col = mix(col, ro, step(abs(sp), .0032)); col = mix(col, ro, smoothstep(.020 + pb, .020 - pb, b)); col = mix(col, vec3(.47, .50, .53), smoothstep(.0050 + pb, .0050 - pb, abs(b - .0275))); } }
`
