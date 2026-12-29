// Più programmi della scheda grafica cuciti in uno solo: ognuno resta scritto com'era, coi nomi suoi, e un numero (`qualeProgramma`) dice quale gira. Quello che disegna è identico.
// Serve su Mac: Chrome (ANGLE, mtl_pipeline_cache.h) tiene pronte meno di 96 condutture; a un fotogramma che ne chiede di più le rifà tutte ogni volta (misurato: la stazione da 30 a 9 fotogrammi al secondo).
// Qui c'è solo il testo, senza scheda grafica: si prova con node prove/programmi-insieme.mjs. Chi lo usa mentre si gioca è src/fusione.js.
//   leggi(vertici, punti) → il programma senza i rami spenti, e che cosa dichiara · cuci([letti]) → { v, f, nomi } un programma solo
const PAROLE = new Set(`attribute const uniform varying layout centroid flat smooth break continue do for while switch case default if else in out inout float int void bool true false invariant discard return struct precision lowp mediump highp
mat2 mat3 mat4 mat2x2 mat2x3 mat2x4 mat3x2 mat3x3 mat3x4 mat4x2 mat4x3 mat4x4 vec2 vec3 vec4 ivec2 ivec3 ivec4 bvec2 bvec3 bvec4 uint uvec2 uvec3 uvec4 sampler2D sampler3D samplerCube sampler2DShadow samplerCubeShadow sampler2DArray sampler2DArrayShadow isampler2D isampler3D isamplerCube isampler2DArray usampler2D usampler3D usamplerCube usampler2DArray location std140
radians degrees sin cos tan asin acos atan sinh cosh tanh asinh acosh atanh pow exp log exp2 log2 sqrt inversesqrt abs sign floor trunc round roundEven ceil fract mod modf min max clamp mix step smoothstep isnan isinf floatBitsToInt floatBitsToUint intBitsToFloat uintBitsToFloat packSnorm2x16 unpackSnorm2x16 packUnorm2x16 unpackUnorm2x16 packHalf2x16 unpackHalf2x16
length distance dot cross normalize faceforward reflect refract matrixCompMult outerProduct transpose determinant inverse lessThan lessThanEqual greaterThan greaterThanEqual equal notEqual any all not
textureSize texture textureProj textureLod textureOffset texelFetch texelFetchOffset textureProjOffset textureLodOffset textureProjLod textureProjLodOffset textureGrad textureGradOffset textureProjGrad textureProjGradOffset dFdx dFdy fwidth
texture2D textureCube texture2DProj texture2DLodEXT texture2DProjLodEXT textureCubeLodEXT texture2DGradEXT texture2DProjGradEXT textureCubeGradEXT pc_fragColor define undef ifdef ifndef endif elif error pragma line version extension defined`.split(/\s+/))
const PEZZI = /\d+\.?\d*(?:[eE][+-]?\d+)?[uUfF]?|\.\d+(?:[eE][+-]?\d+)?[fF]?|[A-Za-z_]\w*|\s+|[^\w\s]/g, NOME = /^[A-Za-z_]/, fissa = (t) => PAROLE.has(t) || t.startsWith('gl_') || t.startsWith('GL_') || t.startsWith('__')

// Il conto di una condizione (#if), fatto a mano: la pagina non lascia eseguire testo (Content-Security-Policy in index.html), ed è giusto così.
const FORZA = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']], FAI = { '||': (a, b) => +(a !== 0 || b !== 0), '&&': (a, b) => +(a !== 0 && b !== 0), '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b), '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b), '%': (a, b) => a % b }
function conto(s, e) {
  const T = s.match(/\d+(?:\.\d+)?|\|\||&&|[=!<>]=|[^\s]/g) ?? []; let i = 0; const no = () => { throw new Error('condizione che non so leggere: ' + e) }
  const solo = () => { const t = T[i++]; if (t === '!') return +(solo() === 0); if (t === '-') return -solo(); if (t === '+') return solo(); if (t === '(') { const v = piano(0); if (T[i++] !== ')') no(); return v } return /^\d/.test(t ?? '') ? +t : no() }
  const piano = (n) => { if (n === FORZA.length) return solo(); let a = piano(n + 1); while (FORZA[n].includes(T[i])) { const o = T[i++]; a = FAI[o](a, piano(n + 1)) } return a }
  const v = piano(0); if (i !== T.length) no(); return v
}

/** Toglie commenti e rami spenti (#if, #ifdef): quello che resta è quello che la scheda compila davvero. I #define restano. */
export function accesi(testo) {
  const D = new Map([['GL_ES', '1'], ['__VERSION__', '300'], ['GL_FRAGMENT_PRECISION_HIGH', '1']]), out = [], pila = []
  const valore = (e) => {
    let s = e.replace(/\bdefined\s*(?:\(\s*(\w+)\s*\)|(\w+))/g, (_, a, b) => (D.has(a ?? b) ? ' 1 ' : ' 0 '))
    for (let i = 0; i < 12 && /[A-Za-z_]\w*/.test(s); i++) s = s.replace(/[A-Za-z_]\w*/g, (n) => { const v = D.get(n); return v === undefined ? '0' : v === '' ? '1' : `(${v})` })
    return !!conto(s, e)
  }
  for (const riga of testo.replace(/\r/g, '').replace(/\\\n/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, '').split('\n')) {
    const m = riga.match(/^\s*#\s*(\w+)\s*(.*?)\s*$/), vivo = pila.every((q) => q.ora)
    if (!m) { if (vivo && riga.trim()) out.push(riga); continue }
    const [, che, e] = m
    if (che === 'ifdef' || che === 'ifndef' || che === 'if') { const si = vivo && (che === 'if' ? valore(e) : D.has(e.split(/\s/)[0]) === (che === 'ifdef')); pila.push({ ora: si, fatto: si || !vivo }) }
    else if (che === 'elif') { const q = pila.at(-1); q.ora = false; if (!q.fatto && valore(e)) q.ora = q.fatto = true }
    else if (che === 'else') { const q = pila.at(-1); q.ora = !q.fatto; q.fatto = true }
    else if (che === 'endif') pila.pop()
    else if (vivo) { if (che === 'define') { const d = e.match(/^(\w+)(\([^)]*\))?\s*(.*)$/); if (!d[2]) D.set(d[1], d[3]); else D.set(d[1], '0') } else if (che === 'undef') D.delete(e); if (che !== 'line') out.push(`#${che} ${e}`) }
  }
  if (pila.length) throw new Error('#if senza fine'); return out.join('\n')
}

// Dichiarazioni in cima al programma che i cuciti possono avere in comune: attributi, quello che passa dai vertici ai punti, immagini.
const DICHIARA = (che) => new RegExp(`(^|[;}\\n])([ \\t]*)((?:(?:flat|smooth|centroid|highp|mediump|lowp)\\s+)*)${che}\\s+((?:(?:highp|mediump|lowp)\\s+)?)(\\w+)\\s+([^;(){}]+);`, 'g')
function dichiarati(testo, che, soloTipo) {
  const M = new Map(); let t = testo, m
  const re = DICHIARA(che), via = []
  while ((m = re.exec(t))) { const [tutto, prima, , qual, prec, tipo, nomi] = m; re.lastIndex = m.index + tutto.length - 1; if (soloTipo && !soloTipo.test(tipo)) continue; for (const n of nomi.split(',')) { const q = n.trim().match(/^(\w+)\s*(\[[^\]]*\])?$/); if (!q) throw new Error('dichiarazione che non so leggere: ' + tutto.trim()); M.set(q[1], `${qual.replace(/\s+/g, ' ')}@ ${prec}${tipo} ${q[1]}${(q[2] ?? '').replace(/\s/g, '')}`) } via.push([m.index + prima.length, m.index + tutto.length]) }
  for (const [a, b] of via.reverse()) t = t.slice(0, a) + t.slice(b); return [t, M]
}
/** Il gioco dà un senso suo a due nomi della lingua (src/luce.js: texture2D e fwidth più nitidi): da lì in poi quel nome diventa suo, così ogni cucito tiene il proprio. */
export function suoi(testo) {
  let t = testo
  for (let m; (m = t.match(/^#undef (\w+)[ \t]*$/m)) && fissa(m[1]);) t = t.slice(0, m.index) + t.slice(m.index + m[0].length).replace(new RegExp(`\\b${m[1]}\\b`, 'g'), m[1] + 'Suo')
  for (const m of [...t.matchAll(/^#define (\w+)\(.*$/gm)]) if (fissa(m[1])) { const i = t.indexOf(m[0]), dopo = i + m[0].length; t = t.slice(0, i) + m[0].replace(m[1], m[1] + 'Suo') + t.slice(dopo).replace(new RegExp(`\\b${m[1]}\\b`, 'g'), m[1] + 'Suo') }
  return t
}
/** Vertici e punti come li manda three.js. */
export function leggi(vertici, punti) {
  let v = suoi(accesi(vertici)), f = suoi(accesi(punti)); const est = new Set(), pulito = (t) => t.replace(/^#version[^\n]*\n?/gm, '').replace(/^#extension[^\n]*\n?/gm, (r) => { est.add(r.trim()); return '' }).replace(/^#define (?:attribute|varying)\s[^\n]*\n?/gm, '').replace(/layout\s*\(\s*location\s*=\s*0\s*\)\s*out\s+(?:highp\s+)?vec4\s+pc_fragColor\s*;/g, '')
  if (!/pc_fragColor/.test(f)) throw new Error('non scrive in pc_fragColor'); v = pulito(v); f = pulito(f); if (/\blayout\b/.test(v + f)) throw new Error('ha un layout suo')
  let A, V, W, S, Z;[v, A] = dichiarati(v, '(?:attribute|in)');[v, V] = dichiarati(v, '(?:varying|out)');[f, W] = dichiarati(f, '(?:varying|in)'); for (const [n, d] of W) if (!V.has(n)) V.set(n, d); else if (V.get(n).replace(/\b(highp|mediump|lowp)\s+/g, '') !== d.replace(/\b(highp|mediump|lowp)\s+/g, '')) throw new Error('passa in due modi: ' + n)
  ;[v, S] = dichiarati(v, 'uniform', /sampler/);[f, Z] = dichiarati(f, 'uniform', /sampler/)
  return { v, f, attributi: A, passa: V, immaginiV: S, immaginiF: Z, est, butta: /\bdiscard\b/.test(f), fondo: /\bgl_FragDepth\b/.test(f) }
}
/** Il testo diviso nelle cose dichiarate in cima (funzioni, strutture, costanti, #define…): `nomi` che cosa dichiara, `usa` che cosa nomina, `tieni` se non si può né togliere né spartire. */
export function pezzi(testo) {
  const out = []; let da = 0, graffe = 0, tonde = 0, tonda = false, dentro = false
  const chiudi = (a) => { const t = testo.slice(da, a); da = a; if (t.trim()) out.push(voce(t.trim(), dentro)); graffe = tonde = 0; tonda = dentro = false }
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i]
    if (c === '#') { const f = testo.indexOf('\n', i), fine = f < 0 ? testo.length : f; if (!graffe && !tonde && !testo.slice(da, i).trim()) { da = i; chiudi(fine) } else dentro = true; i = fine - 1; continue }
    if (c === '(') tonde++; else if (c === ')') { tonde--; tonda = true } else if (c === '{') { if (!graffe++) tonda &&= /\)\s*$/.test(testo.slice(da, i)) } else if (c === '}') { if (!--graffe && tonda) chiudi(i + 1) } else if (c === ';' && !graffe && !tonde) chiudi(i + 1)
  }
  chiudi(testo.length); return out
}
function voce(t, dentro) {
  const usa = new Set(); let prima = ''; for (const q of t.match(PEZZI)) { if (NOME.test(q) && prima !== '.' && !fissa(q)) usa.add(q); if (!/^\s/.test(q)) prima = q }
  const v = { t, nomi: [], usa, tieni: dentro, suo: dentro }; let m
  if ((m = t.match(/^#define (\w+)/))) v.nomi = [m[1]]
  else if (t[0] === '#' || /^precision\b/.test(t)) v.tieni = v.suo = true
  else if ((m = t.match(/^struct\s+(\w+)\s*\{[^{}]*\}\s*;$/))) v.nomi = [m[1]]
  else if ((m = t.match(/^(?:(?:const|highp|mediump|lowp)\s+)*\w+\s+(\w+)\s*\([^{}]*\)\s*(?:\{[\s\S]*\}|;)$/)) && !/^(?:uniform|const)\b/.test(t)) v.nomi = [m[1]]
  else if (/^[\w\s]+[^{}]*;$/.test(t)) { // variabili: anche più d'una, con o senza valore
    let g = 0, x = ''; const L = []; for (const c of t.slice(0, -1)) { if (c === '(' || c === '[') g++; if (c === ')' || c === ']') g--; if (c === ',' && !g) { L.push(x); x = '' } else x += c } L.push(x)
    v.nomi = L.map((q) => q.split('=')[0].replace(/\[[^\]]*\]/g, '').trim().match(/(\w+)$/)?.[1]); v.suo ||= !/^const\b/.test(t); if (v.nomi.some((n) => !n)) v.tieni = v.suo = true // solo le costanti si possono spartire: ogni programma ha i suoi valori
  } else v.tieni = v.suo = true
  if (v.nomi.some(fissa)) v.tieni = v.suo = true // un nome della lingua (gl_FragColor, texture2D) non prende il marchio e non si vede fra quelli usati: resta sempre
  return v
}
/** Quello che non si raggiunge da main si toglie: la scheda lo leggeva per buttarlo. `chiave(n)` dice che cos'è il nome n con tutto quello che usa, '' se è solo di questo programma. */
export function asciuga(testo, comuni) {
  const P = pezzi(testo), di = new Map(), vivi = new Set(), coda = ['main']; for (const v of P) { for (const n of v.nomi) { if (!di.has(n)) di.set(n, []); di.get(n).push(v) } if (v.tieni) coda.push(...v.usa) }
  for (const v of P) if (/^uniform\b/.test(v.t)) for (const n of v.usa) for (const x of di.get(n) ?? []) if (/^struct\b/.test(x.t)) x.suo = true // la struttura di un valore (le luci) deve chiamarsi uguale nei vertici e nei punti: resta di ogni programma
  while (coda.length) { const n = coda.pop(); if (vivi.has(n)) continue; vivi.add(n); for (const v of di.get(n) ?? []) for (const u of v.usa) if (!vivi.has(u)) coda.push(u) }
  const voci = P.filter((v) => v.tieni || v.nomi.some((n) => vivi.has(n))); for (const v of voci) for (const n of v.nomi) vivi.add(n)
  const giri = new Map(), chiusi = (n) => { if (giri.has(n)) return giri.get(n); const S = new Set(), Q = [n]; let suo = false; while (Q.length) { const x = Q.pop(); if (S.has(x)) continue; S.add(x); for (const v of di.get(x) ?? []) { if (v.suo) suo = true; Q.push(...v.usa) } } const k = suo || n === 'main' ? '' : [...S].filter((x) => di.has(x) || comuni.has(x)).sort().map((x) => `${x}${comuni.get(x) ?? ''}{${(di.get(x) ?? []).map((v) => v.t.replace(/\s+/g, ' ')).join('|')}}`).join('\n'); giri.set(n, k); return k }
  return { voci, chiave: (n) => (di.has(n) ? chiusi(n) : '') }
}
/** Tutti i nomi suoi prendono un marchio; quelli in comune no. `segno(n)`: il marchio di chi è spartito. */
export function marca(testo, k, comuni, segno = () => null, noto = testo) {
  const T = testo.match(PEZZI) ?? [], macro = new Set([...noto.matchAll(/^#define (\w+)/gm)].map((m) => m[1])), strutture = new Set([...noto.matchAll(/\bstruct\s+(\w+)/g)].map((m) => m[1])); let out = '', prima = '', dentro = 0, attesa = false
  for (const t of T) {
    if (NOME.test(t)) {
      if (attesa === 'nome') { strutture.add(t); attesa = 'graffa' }
      if (t === 'struct') attesa = 'nome'
      const campo = prima === '.' || (dentro && !strutture.has(t) && attesa === false && !macro.has(t)) // dentro una struttura restano com'erano i nomi dei campi, non le misure scritte coi #define
      out += fissa(t) || campo || comuni.has(t) ? t : `${t}zq${segno(t) ?? k}`
    } else { out += t; if (t === '{') { if (attesa) { dentro = 1; attesa = false } else if (dentro) dentro++ } else if (t === '}' && dentro) dentro-- }
    if (!/^\s/.test(t)) prima = t
  }
  return out
}
const messi = (L, che) => [...L].map((d) => d.replace('@', che) + ';').join('\n')
const LARGO = { mat2: 2, mat3: 3, mat4: 4 }, largo = (d) => { const m = d.match(/(\w+) \w+(?:\[(\d+)\])?$/); return (LARGO[m?.[1]] ?? 1) * +(m?.[2] ?? 1) }
/** Quanti posti occupano queste dichiarazioni (attributi, passaggi): la scheda ne ha un numero fisso. */
export const posti = (D) => { let n = 0; for (const d of D) n += largo(d); return n }
/** Si possono cucire? Quante immagini guardano i punti in tutto, o -1 se due cose diverse hanno lo stesso nome o non c'è posto. Non tocca i testi: costa niente. */
export function insieme(L, attributi = 16, passaggi = 28) {
  const I = new Map(); let n = 0
  for (const che of ['attributi', 'passa', 'immaginiV', 'immaginiF']) { const M = new Map(); for (const p of L) for (const [k, d] of p[che]) { if ((M.get(k) ?? d) !== d) return -1; if (che[0] === 'i') { if ((I.get(k) ?? d) !== d) return -1; I.set(k, d) } if (che === 'immaginiF' && !M.has(k)) n += +(d.match(/\[(\d+)\]/)?.[1] ?? 1); M.set(k, d) } if (che === 'attributi' && posti(M.values()) > attributi || che === 'passa' && posti(M.values()) > passaggi) return -1 }
  return n
}
const comuni = (p, che) => new Map([...p.passa, ...(che === 'v' ? [...p.attributi, ...p.immaginiV] : p.immaginiF)])
/** Il lavoro lungo della cucitura, che si può fare prima e poco per volta: che: 'v' i vertici, 'f' i punti. */
export function asciutto(p, che) { let q = (p.asciutti ??= {})[che]; if (!q) { q = p.asciutti[che] = asciuga(p[che], comuni(p, che)); for (const v of q.voci) for (const n of v.nomi) q.chiave(n) } return q }
/** Un programma solo da due o più letti. `nomi[k](n)` dice come si chiama nel cucito la variabile n del programma k. */
export function cuci(L) {
  const unisci = (che) => { const M = new Map(), storti = new Set(); for (const p of L) for (const [n, d] of p[che]) if (!M.has(n)) M.set(n, d); else if (M.get(n) !== d) storti.add(n); return [M, storti] }
  const [A, a0] = unisci('attributi'), [V, v0] = unisci('passa'), [IV, i0] = unisci('immaginiV'), [IF, i1] = unisci('immaginiF')
  if (a0.size) throw new Error('attributi diversi: ' + [...a0]); if (v0.size) throw new Error('passaggi diversi: ' + [...v0]); if (i0.size || i1.size) throw new Error('immagini diverse: ' + [...i0, ...i1])
  for (const [n, d] of IV) if (IF.has(n) && IF.get(n) !== d) throw new Error('immagini diverse: ' + n)
  const est = [...new Set(L.flatMap((p) => [...p.est]))].join('\n'), base = '#version 300 es\n' + est + '\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\nprecision highp samplerCube;\nprecision highp sampler3D;\nprecision highp sampler2DArray;\nprecision highp sampler2DShadow;\nprecision highp samplerCubeShadow;\nprecision highp sampler2DArrayShadow;\nprecision highp isampler2D;\nprecision highp usampler2D;\nuniform highp int qualeProgramma;\n'
  const fine = `\nvoid main() { ${L.map((_, k) => `${k ? 'else ' : ''}${k < L.length - 1 ? `if ( qualeProgramma == ${k} ) ` : ''}mainzq${k}();`).join(' ')} }\n`
  const corpo = (che) => { // le funzioni e le costanti identiche, con identico tutto quello che usano, si scrivono una volta sola: prima ogni programma portava la sua copia di mezzo three.js
    const V = che === 'v', C = L.map((p) => comuni(p, che)), Q = L.map((p) => asciutto(p, che)), quanti = new Map(), numeri = new Map(), fatti = new Set()
    for (const q of Q) for (const c of new Set(q.voci.flatMap((v) => v.nomi.map(q.chiave)))) if (c) quanti.set(c, (quanti.get(c) ?? 0) + 1)
    const numero = (c) => { if (!c || quanti.get(c) < 2) return null; if (!numeri.has(c)) numeri.set(c, numeri.size); return `c${numeri.get(c)}` }
    return L.map((p, k) => { const q = Q[k], miei = new Map(), segno = (n) => { if (!miei.has(n)) miei.set(n, numero(q.chiave(n))); return miei.get(n) }
      const T = q.voci.filter((v) => { const s = v.nomi.length ? v.nomi.map(segno) : [null]; if (s.includes(null)) return true; return !s.every((x) => fatti.has(x)) });
      const t = marca(T.map((v) => v.t).join('\n'), k, new Set(C[k].keys()), segno, p[che]); for (const v of T) for (const n of v.nomi) if (segno(n)) fatti.add(segno(n)); return t }).join('\n')
  }
  const v = `${base}${messi(A.values(), 'in')}\n${messi(V.values(), 'out')}\n${messi(IV.values(), 'uniform')}\n${corpo('v')}${fine}`, f = `${base}layout(location = 0) out highp vec4 pc_fragColor;\n${messi(V.values(), 'in')}\n${messi(IF.values(), 'uniform')}\n${corpo('f')}${fine}`
  return { v, f, attributi: A, immagini: new Map([...IV, ...IF]), quanteF: IF.size, quantiPassa: V.size, nome: (k, n) => { const b = n.match(/^\w+/)[0]; return L[k].immaginiF.has(b) || L[k].immaginiV.has(b) ? n : `${b}zq${k}${n.slice(b.length)}` } }
}
