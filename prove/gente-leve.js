// Leve di misura sul programma della gente: ognuna riscrive un pezzo del testo. Servono a sapere quanto tempo di preparazione costa ogni pezzo, senza toccare il gioco. Le usa prove/gente-programmi.mjs.
const corpo = (t, firma, nuovo) => { const i = t.indexOf(firma); if (i < 0) throw Error('non trovo ' + firma); let k = t.indexOf('{', i), d = 0, j = k; for (; j < t.length; j++) { if (t[j] === '{') d++; else if (t[j] === '}' && !--d) break } return t.slice(0, k) + '{ ' + nuovo + ' }' + t.slice(j + 1) }
const U = (t, r) => t.replace('#include <common>', '#include <common>\n' + r)
export const tabella2 = (s) => { let f = s.fragmentShader; f = corpo(f, 'float caso(vec2 p){', 'return texelFetch(casoT, ivec2(floor(p)) & 1023, 0).r;'); f = corpo(f, 'float onde(vec2 p){', 'vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return textureLod(casoT, (i + f + .5) / 1024., 0.).r;'); s.fragmentShader = U(f, 'uniform sampler2D casoT;'); s.uniforms.casoT = { value: null } }
// quella buona per il gioco: un punto della tabella porta già i quattro angoli, il miscuglio resta quello di prima; caso() non si tocca (i capelli gli danno numeri con la virgola)
export const angoli = (s) => { s.fragmentShader = U(corpo(s.fragmentShader, 'float onde(vec2 p){', 'vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec4 a = texelFetch(casoT, ivec2(i) & 511, 0); a.xy = mix(a.xz, a.yw, f.x); return mix(a.x, a.y, f.y);'), 'uniform sampler2D casoT;'); s.uniforms.casoT = { value: null } }
export const tabella3 = (s) => { let f = s.fragmentShader; const N = 'vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return textureLod(rumoreT, (i + f + .5) / 32., 0.).r;'
  if (f.includes('float fN(vec3 x){')) { f = corpo(f, 'float fN(vec3 x){', N); f = corpo(f, 'float tN(vec3 x){', N); f = corpo(f, 'float tH(vec3 p){', 'return 0.;') }
  if (/float grumi\(vec3 \w+\)/.test(f)) f = corpo(f, /float grumi\(vec3 \w+\)/.exec(f)[0], `vec3 x = ${/float grumi\(vec3 (\w+)\)/.exec(f)[1]};` + N)
  s.fragmentShader = U(f, 'uniform lowp sampler3D rumoreT;'); s.uniforms.rumoreT = { value: null } }
const derivate = (s) => { s.fragmentShader = s.fragmentShader.replace('max(fwidth(l), .02)', '.05') }
const vuota = (firma, nuovo = '') => (s) => { s.fragmentShader = corpo(s.fragmentShader, firma, nuovo) }
const ramo = (cerca) => (s) => { if (!s.fragmentShader.includes(cerca)) throw Error('non trovo ' + cerca); s.fragmentShader = s.fragmentShader.replace(cerca, cerca.replace(/\((.*)\) \{$/, '(false && ($1)) {')) }
export const LEVE = {
  base: [], pelle: [vuota('void pelleNuda(', 'col *= lont;')], dirndl: [vuota('float dirndl(', 'return 0.;')], camicia: [vuota('void camiciaGente(')], rifinitura: [vuota('vec3 rifinituraTuta(', 'return vec3(.5);'), vuota('vec3 tessutoCucito(', 'return vec3(.5);')], giacca: [vuota('void giaccaNeve(')], calzoni: [vuota('void calzoniNeve(')],
  strato13: [ramo('if (strato == 13) {')], testa: [ramo('else if (tipo == 8) {')], guanti: [ramo('else if (strato == 12) {')], scarpe: [ramo('else if (tipo == 10) {')], ciocche: [ramo('else if (tipo == 20) {')], viva: [vuota('float viva(int strato', 'return 0.;')], copre: [vuota('void copreVia(')],
}
