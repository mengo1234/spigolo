// Chi cuce i programmi insieme (src/programmi-insieme.js), senza scheda grafica: rami spenti, nomi, cose in comune. node prove/programmi-insieme.mjs
import { accesi, leggi, cuci, marca, insieme } from '../src/programmi-insieme.js'
let no = 0; const v = (che, si) => { console.log(si ? 'sì ' : 'NO ', che); if (!si) no++ }
const a = accesi('#define A 2\n#if A > 1 && defined( B )\nuno;\n#elif A == 2\ndue;\n#else\ntre;\n#endif\n#ifndef B\nquattro; // nota\n#endif'); v('i rami spenti vanno via', !/uno|tre|nota/.test(a) && /due/.test(a) && /quattro/.test(a))
v('i numeri e i campi non cambiano nome', marca('x = 1e5 * q.xy + 2.0f;', 0, new Set()).replace(/\s/g, '') === 'xzq0=1e5*qzq0.xy+2.0f;')
v('i campi di una struttura restano', /vec3 lato;/.test(marca('struct L { vec3 lato; }; L u;', 1, new Set())))
const V = (extra = '', corpo = '') => `#version 300 es\n#define attribute in\n#define varying out\nattribute vec3 position;\nuniform mat4 m; varying vec2 vU;\n${extra}\nvoid main(){ vU = position.xy; ${corpo} gl_Position = m * vec4(position, 1.); }`
const F = (corpo, extra = '') => `#version 300 es\n#define varying in\nlayout(location = 0) out highp vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\nvarying vec2 vU; uniform sampler2D map; ${extra}\nvoid main(){ ${corpo} }`
const p = leggi(V(), F('gl_FragColor = texture(map, vU);')), q = leggi(V('varying float vK;', 'vK = 1.;'), F('if (vU.x > t) discard; gl_FragColor = vec4(t);', 'uniform float t;')), c = cuci([p, q])
v('due programmi, due main e un interruttore', /mainzq0\(\)/.test(c.f) && /mainzq1\(\)/.test(c.f) && /qualeProgramma == 0/.test(c.f)); v('l\'immagine in comune si dichiara una volta', c.f.match(/uniform sampler2D map;/g)?.length === 1); v('le variabili restano separate', c.nome(1, 't') === 'tzq1' && c.nome(0, 'map') === 'map' && c.nome(0, 'L[2].lato') === 'Lzq0[2].lato'); v('chi buca è segnato', !p.butta && q.butta)
let male = false; try { cuci([p, leggi(V().replaceAll('vec2 vU', 'vec3 vU').replace('vU = position.xy', 'vU = position'), F('gl_FragColor = vec4(vU, 1.);').replace('vec2 vU', 'vec3 vU'))]) } catch { male = true } v('due cose diverse con lo stesso nome non si cuciono', male)
const vale = (e) => /si;/.test(accesi(`#define N 3\n#define VUOTO\n#if ${e}\nsi;\n#endif`)); v('le condizioni tornano', vale('N > 2') && !vale('N < 3') && vale('!defined(M) && (N == 3 || M > 1)') && !vale('defined VUOTO && N % 3 != 0') && vale('N - 1 * 2 >= 1') && !vale('!N') && vale('-N < 0'))
v('si sa prima se vanno insieme', insieme([p, q]) === 1 && insieme([p, { ...q, passa: new Map([['vU', 'altro']]) }]) === -1)
{ const { readFileSync } = await import('node:fs'); v('nessun testo eseguito', !/\bFunction\(|\beval\(/.test(readFileSync(new URL('../src/programmi-insieme.js', import.meta.url), 'utf8'))) }
console.log(no ? `${no} NO` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
