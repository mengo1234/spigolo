// node prove/programma-gente.mjs   Il programma che disegna la gente non deve avere derivate o letture di fogli dentro un ciclo.
// Su Windows il traduttore di Chrome, se ne trova una, scrive [flatten] davanti a tutti i rami che la contengono: la scheda calcola ogni stoffa a ogni punto e il compilatore ci mette molto di più.
import * as THREE from 'three'
const K = await import('../src/persone-corpo.js'), { m } = K.materiale(), L = THREE.ShaderLib.standard
const s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; m.onBeforeCompile(s, null)
const testo = s.fragmentShader.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
export const chiudi = (t, i, a = '{', b = '}') => { let d = 0; for (; i < t.length; i++) { if (t[i] === a) d++; else if (t[i] === b && !--d) return i + 1 } return t.length }
const F = new Map(); for (const q of testo.matchAll(/\b(?:void|float|int|bool|[biu]?vec[234]|mat[34])\s+(\w+)\s*\([^()]*\)\s*\{/g)) { const i = q.index + q[0].length - 1; F.set(q[1], testo.slice(i, chiudi(testo, i))) }
const usa = new Map(), deriva = (n) => { if (!usa.has(n)) { usa.set(n, false); usa.set(n, sente(F.get(n))) } return usa.get(n) }, sente = (t) => /\b(fwidth|dFdx|dFdy|texture|texture2D|textureCube)\s*\(/.test(t) || [...t.matchAll(/\b(\w+)\s*\(/g)].some((q) => F.has(q[1]) && deriva(q[1]))
let no = 0, cicli = 0; for (const [n, t] of F) for (const q of t.matchAll(/\b(for|while)\s*\(/g)) { cicli++; const i = q.index + q[0].length - 1, j = chiudi(t, i, '(', ')'), k = t.slice(j).search(/\S/) + j, corpo = t[k] === '{' ? t.slice(k, chiudi(t, k)) : t.slice(k, t.indexOf(';', k)); if (sente(corpo)) { no++; console.log(`NO in ${n}: derivata o foglio dentro un ciclo: ${corpo.trim().slice(0, 90)}`) } }
// i pezzi di three.js restano fuori: i suoi cicli con derivate sono di funzioni che qui non si accendono
if (F.size < 40 || cicli < 5) { no++; console.log('NO la prova non legge più il programma', F.size, cicli) }
// il ripiego dell'inizio: c'è, è più corto, e tutti i materiali della gente cambiano stadio insieme
const [vero, svelto] = /#ifndef RIPIEGO\n([\s\S]*?)\n#else\n([\s\S]*?)\n#endif/.exec(s.fragmentShader)?.slice(1) ?? ['', '']; const ok = (n, v) => { if (!v) { no++; console.log('NO', n) } }
ok('il ripiego è molto più corto del programma vero', svelto.length > 2000 && svelto.length < vero.length * .45); ok('la giacca svelta ha il taglio vero e niente stampe', /void giaccaSvelta\([\s\S]*?\n}\n/.test(s.fragmentShader) && !/stampaNeve\(|fract\(lungo/.test(/void giaccaSvelta\([\s\S]*?\n}\n/.exec(s.fragmentShader)[0])); ok('graffe pari', svelto.split('{').length === svelto.split('}').length && svelto.split('(').length === svelto.split(')').length)
K.passaA({ RIPIEGO: '' }); const dopo = K.materiale().m; ok('chi nasce dopo parte dallo stesso stadio', 'RIPIEGO' in m.defines && 'RIPIEGO' in dopo.defines && !('CON_FERITE' in m.defines)); K.passaA({}); ok('poi il programma vero', !('RIPIEGO' in m.defines) && !('RIPIEGO' in dopo.defines)); K.passaA({ CON_FERITE: '' }); ok('e alla fine le ferite', 'CON_FERITE' in m.defines && 'CON_FERITE' in dopo.defines)
console.log(no ? `${no} NO` : `TUTTO BENE: ${F.size} funzioni, ${cicli} cicli, nessuna derivata dentro`); process.exit(no ? 1 : 0)
