// Il programma svelto della gente (RIPIEGO, persone-corpo.js) si vede a lungo prima di quello vero: qui prende le zone di colore che si riconoscono da lontano,
// camicetta e grembiule del dirndl, quadri della camicia, bretelle. Le righe sono quelle del programma vero, tagliate dal suo testo: chi le cambia là le ritrova qui.
const riga = (testo, inizio) => { const i = testo.indexOf(inizio), j = testo.indexOf('\n', i); if (i < 0) throw new Error('zone svelte: non trovo ' + inizio); return testo.slice(i, j) }
const senzaCommenti = (t) => t.replace(/\/\*.*?\*\//g, '').replace(/\/\/.*$/, '')
/** { funzioni: prima di main, uso: dentro il ramo delle stoffe, dove ci sono già col, t0, strato, tipo, mm e vic } */
export function zoneSvelte(COLORE, DIRNDL) {
  const d = (inizio) => senzaCommenti(riga(DIRNDL, inizio)), orlo = riga(DIRNDL, '  float o = smoothstep(').split(' h +=')[0]
  return {
    funzioni: `void dirndlSvelto(inout vec3 col, vec3 t1, vec3 t3) {
${d('  vec3 p = vRest;')}
${d('  float px = max(')}
${d('  float scollo =')}
${d('  float ca = smoothstep(')}
${orlo}
${d('  float gr = a - mix(')}
${d('  float pg = max(')}
  if (dav > .5 && y < 1.010) col = mix(col, t1, 1. - smoothstep(-pg, pg, dg));
}
`,
    uso: `
    if (strato == 5) { col = t0.rgb; dirndlSvelto(col, tinta(1.).rgb, tinta(3.).rgb); }
    if (tipo == 2) { col = t0.rgb; vec3 t1 = tinta(1.).rgb, t2 = tinta(2.).rgb;
${senzaCommenti(riga(COLORE, '    if (tipo == 2) { bool vela'))}
      vec4 cuoio = tinta(3.); float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004);
      if (strato == 2 && cuoio.a > .02 && vRest.y < 1.54 && ax < .17 && vUvp.y < .645) { col = mix(col, cuoio.rgb, smoothstep(.0175 + w, .0175 - w, abs(ax - asse))); if (vRest.z > .0) col = mix(col, cuoio.rgb, step(abs(vRest.y - 1.285), .019) * step(ax, .088)); } }
`,
  }
}
