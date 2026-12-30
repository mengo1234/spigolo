// node prove/prova-bagno.mjs <variante>: provvisorio, cerca che cosa della pelle bagnata non passa su Windows
import { readFileSync, writeFileSync } from 'node:fs'
const v = process.argv[2], P = 'src/pelle-nuda.js', C = 'src/persone-corpo.js'; let p = readFileSync(P, 'utf8').replace(/\r\n/g, '\n'), c = readFileSync(C, 'utf8').replace(/\r\n/g, '\n')
const fa = (s, a, b) => { if (!s.includes(a)) throw Error('non trovo ' + a.slice(0, 60)); return s.replace(a, () => b) }
const FIRMA = 'void bagnata(inout vec3 col, float lont, vec2 q, float giu, float stoffa){'
if (v === 'vuota') p = fa(p, FIRMA, FIRMA + ' }\nvoid mai_(inout vec3 col, float lont, vec2 q, float giu, float stoffa){')
if (v === 'una' || v === 'una-senza-rete') { p = fa(p, FIRMA, 'vec4 gBagno; float gMollo = 0.;\nvoid bagnata(inout vec3 col, float lont, vec2 q, float giu, float stoffa){ gBagno = vec4(q, giu, stoffa); gMollo = 1.; }\nvoid bagnaDavvero(inout vec3 col, float lont, vec2 q, float giu, float stoffa){')
  c = fa(c, '  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col', '  if (gMollo > .5) bagnaDavvero(col, lont, gBagno.xy, gBagno.z, gBagno.w);\n  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col') }
if (v === 'senza-ritorno') { p = fa(p, 'if (ac.g < .5 || grezza(54.).a < .5) return;', 'if (ac.g > .5 && grezza(54.).a > .5) {'); p = fa(p, "// la rete di luce rimandata dall'acqua\n}", "// la rete di luce rimandata dall'acqua\n}}") }
if (v === 'senza-rete' || v === 'una-senza-rete') p = fa(p, 'float ri = rete_(rq + 1.6 * vec2(onde(rq * .35 + ora * .3), onde(rq * .35 - ora * .26 + 5.)));', 'float ri = .3;')
if (v === 'senza-gocce') p = fa(p, 'if (vic > .01) { float alt = 0., om = 0.;', 'if (false) { float alt = 0., om = 0.;')
if (v === 'senza-viso') c = fa(c, 'bagnata(col, lont, vec2(atan(vRest.x, vRest.z) * .085, vRest.y), -1., clamp(rasa, 0., 1.));', '')
if (v === 'senza-capelli') c = fa(c, 'if (gru > .5 && gru < 2.5 && k < 3.5 && grezza(53.).g > .5', 'if (false && gru > .5 && gru < 2.5 && k < 3.5 && grezza(53.).g > .5')
writeFileSync(P, p); writeFileSync(C, c); console.log('variante', v)
