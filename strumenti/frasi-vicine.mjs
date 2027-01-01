// Tutte le frasi che una persona qualunque può dire quando le passi vicino, con chi le dice. La storia, i passanti con un nome e le prove in pista
// stanno in battute-da-incidere.mjs: qui c'è il resto. Lo usano prove/voci-tutte.mjs (che boccia una frase senza voce) e il copione da incidere.
import { readFileSync, readdirSync } from 'node:fs'
const qui = new URL('../src/', import.meta.url), leggi = (f) => readFileSync(new URL(f + '.js', qui), 'utf8')
const FRASE = /^[«A-ZÀÈÉÌÒÙ…]/, FINE = /[.!?…»]$/
export const nudo = (t) => t.replace(/[«»“”]/g, '')
/** Le frasi intere scritte fra apici in un file, senza i commenti. */
export function scritte(f) {
  const s = leggi(f).replace(/^\s*\/\/.*$/gm, '').replace(/ \/\/ .*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''), L = new Set()
  for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) { const t = (m[1] ?? m[2]).replace(/\\'/g, "'"); if (FRASE.test(t) && FINE.test(t) && /[a-zàèéìòù]{2}/.test(t) && !/[<{=]/.test(t)) L.add(t) }
  return [...L]
}

/** Chi può dire una frase: le dieci persone di chiParla (parlata.js). `adulti` sono tutti quelli che si possono urtare, spaventare o far arrabbiare. */
export const ADULTI = ['gente', 'principiante', 'sbruffone', 'anziano', 'turista', 'padre'], TUTTI = [...ADULTI, 'maestro', 'bimbo', 'carabiniere', 'soccorso']
/** I file dove le frasi sono scritte sul posto: chi le dice, e che cosa lì dentro è una scritta e non una voce. */
export const FILE = {
  'lago-gente': { chi: ['anziano'] }, 'hockey-lago': { chi: ['gente', 'anziano'] }, 'birilli-ghiaccio': { chi: ['gente', 'anziano'] },
  cubi: { chi: ADULTI, scritte: ['Tira!', 'Lancialo!', 'Bevi!', 'Braccia larghe, su!', 'Ruggisci!'] }, 'in-giro': { chi: ADULTI }, lotta: { chi: ADULTI }, 'corpi-lama': { chi: ADULTI }, 'gente-lama': { chi: ADULTI }, gatto: { chi: ADULTI }, investire: { chi: ADULTI },
  panico: { chi: ADULTI }, carabinieri: { chi: ['carabiniere'], scritte: ['Seminati!'] }, 'scansa-gente': { chi: ADULTI }, 'riparte-auto': { chi: ['autista'] }, 'occupanti-auto': { chi: ['autista'] }, autisti: { chi: ['gattista'] }, 'mezze-frasi': { chi: ['ospite'] }, 'inseguimento-auto': { chi: ['carabiniere'] }, 'fermo-scena': { chi: ['carabiniere'] },
}
/** Frasi scritte sullo schermo, messaggi e insegne: si leggono, nessuno le dice. Un file nuovo con frasi va messo in un elenco o nell'altro, e la prova lo chiede. */
export const SOLO_SCRITTE = ['krampus-musica', 'scheda-persa', 'impostazioni', 'segreti', 'main', 'maestro', 'maestro-tavola', 'telefono', 'telefono-messaggi', 'telefono-vista', 'marche', 'peso', 'sull-acqua', 'disegni', 'percorsi-segreti', 'primi-passi', 'prova-ritardo', 'scorte-monte', 'sopravvivi', 'danni', 'passi-leva', 'regia-montagna', 'giochi', 'avventura', 'stranezze', 'imprese', 'imprese-storie', 'parapendio']
/** Qui le voci passano da `voce.di` e hanno già la loro prova (voci, voci-fuori, regia-voci, krampus-voci, battute-da-incidere). Palle di neve, vernice e carne: qui sotto, frasiVicine e dialoghiVicini. */
export const ALTROVE = ['palle-corpo', 'vernice-gioco', 'selvaggina', 'krampus', 'krampus-guardie', 'krampus-lite', 'krampus-lite-battute', 'krampus-nuovi', 'fermo-dialoghi', 'festa', 'frasi', 'incontri', 'spacciatori', 'strade-missioni', 'risposte-bomba', 'bomba-risposte', 'trama', 'trama-storie', 'trama-firma', 'trama-valquieta', 'storia', 'finale', 'palco', 'voce', 'caduta', 'lezioni', 'tavola', 'chiosco', 'dispensa', 'rinforzi', 'sfide', 'sfide-gente', 'valanga-scena', 'locanda', 'voci-banco', 'personaggi']

/** [{ chi, testo, motivo, da, voci }] senza doppioni per la stessa persona. voci: solo quelle, se la frase non la dicono tutte (voci-gente.js, meta). */
export async function frasiVicine() {
  const L = new Map(), u = (chi, testo, motivo, da) => { for (const c of [chi].flat()) { const k = c + '/' + nudo(testo); if (!L.has(k)) L.set(k, { chi: c, testo: nudo(testo), motivo, da }) } }
  const { FRASI, NOTIZIE, POSTI, SCAMBI, CHIACCHIERE } = await import('../src/frasi.js')
  // chi non ha parole sue per quel motivo dice quelle di tutti (Parlata.frase)
  for (const [m, F] of Object.entries(FRASI)) for (const P of F[1] ? Object.values(F) : [F]) for (const c of TUTTI) for (const t of P[c] ?? (c === 'bimbo' ? [] : P.gente) ?? []) u(c, t, m, 'frasi')
  // chiacchiere a due o tre: a amici, c coppia, n nonni, f famiglia. In famiglia comincia il grande e risponde il piccolo; se il piccolo non c'è, sono due grandi (gruppi-pista.js, conversano)
  const CHI = { a: ['gente'], c: ['gente'], n: ['anziano'] }, scambio = (g, s, dove) => s.slice(1).forEach((t, i) => u(g === 'f' ? (i % 2 ? 'bimbo' : 'padre') : [...g].flatMap((k) => CHI[k] ?? []), t, dove, 'frasi'))
  for (const s of NOTIZIE) scambio('a', s, 'notizie')
  for (const [p, S] of Object.entries(POSTI)) for (const s of S) { if (s[0].includes('f')) scambio('f', s, 'posto ' + p); scambio(s[0].replace('f', ''), s, 'posto ' + p) }
  for (const [p, S] of Object.entries(SCAMBI)) for (const s of S) { if (p === 'famiglia') scambio('f', s, 'scambio ' + p); else for (const t of s.slice(1)) u({ pattuglia: 'carabiniere', tedeschi: 'turista' }[p] ?? (p === 'coppia' ? ['gente', 'padre'] : 'gente'), t, 'scambio ' + p, 'frasi') }
  for (const [p, S] of Object.entries(CHIACCHIERE)) for (const s of S) scambio(s[0], s, 'cammino ' + p)
  for (const [f, q] of Object.entries(FILE)) for (const t of scritte(f)) if (!q.scritte?.includes(t)) u(q.chi, t, f, f)
  u(ADULTI, 'Con me?', 'sfide', 'sfide') // sfide.js, chiama
  { // palle di neve e vernice: uomini e donne si dividono le frasi, e la vernice dipende dal carattere
    const { VOCI } = await import('../src/palle-corpo.js'), { REAZIONI, PRESO, MASCHERA, BASTA, CARATTERE } = await import('../src/vernice-gioco.js'), { VOCI_PER, meta } = await import('../src/voci-gente.js'), { chiParla } = await import('../src/parlata.js')
    const parte = (c, T, motivo, da) => { for (const v of VOCI_PER[c]) for (const t of c === 'bimbo' ? T : meta(T, c !== 'carabiniere' && v.endsWith('f'))) { const k = c + '/' + nudo(t), q = L.get(k); if (!q) L.set(k, { chi: c, testo: nudo(t), motivo, da, voci: [v] }); else if (q.voci && !q.voci.includes(v)) q.voci.push(v) } }
    for (const [m, T] of Object.entries(VOCI)) for (const c of m === 'bimbo' ? ['bimbo'] : [...ADULTI, 'carabiniere', ...(/ride|vendetta|mancato/.test(m) ? ['maestro'] : [])]) parte(c, T, 'palla ' + m, 'palle-corpo')
    const tipi = Object.entries(CARATTERE).flatMap(([tipo, che]) => [[chiParla({ tipo, i: 0 }), che], ['padre', che], ['turista', che]]); tipi.push(['carabiniere', CARATTERE.esperto])
    for (const [c, che] of tipi) { for (const T of [REAZIONI[che].dice, BASTA]) parte(c, T, 'vernice ' + che, 'vernice-gioco'); parte(c, MASCHERA, 'vernice maschera', 'vernice-gioco'); if (REAZIONI[che].insegue) parte(c, PRESO, 'vernice preso', 'vernice-gioco') }
  }
  { const s = leggi('festa').match(/\nconst FRASI = \{(.*?)\}\n/)[1]; for (const m of s.matchAll(/(\w+): \[(.*?)\]/g)) for (const t of m[2].matchAll(/'([^']+)'/g)) u('ospite', t[1], m[1], 'festa') }
  return [...L.values()]
}

/** I dialoghi fuori dalla storia: fermo dei carabinieri, lavori in auto, i due venditori, incontri. E le risposte che scegli tu: le dice Bomba. */
export async function dialoghiVicini() {
  const L = new Map(), u = (chi, testo, da) => { const k = chi + '/' + nudo(testo); if (!L.has(k)) L.set(k, { chi, testo: nudo(testo), da }) }, apici = "'((?:[^'\\\\\\n]|\\\\.)+)'"
  const { TESTI } = await import('../src/fermo-dialoghi.js'), { AGENTI } = await import('../src/fermo.js') // p, r, i: il carattere dell'agente; t vale per tutti
  for (const B of Object.values(TESTI)) for (const [c, T] of Object.entries(B)) for (const t of T) for (const a of AGENTI) if (c === 't' || a.carattere[0] === c) u(a.id, t, 'fermo')
  const tu = leggi('fermo-dialoghi').split('const TU = {')[1].split('\n}')[0]; for (const m of tu.matchAll(new RegExp("\\['\\w+', " + apici + '\\]', 'g'))) u('bomba', m[1], 'fermo')
  for (const f of ['strade-missioni', 'spacciatori']) { const s = leggi(f); for (const m of s.matchAll(new RegExp("\\['(\\w+)', " + apici + '(?:, \\{|\\])', 'g'))) if (['greta', 'toni', 'luis', 'agnes', 'milo', 'nora', 'p3', 'bomba', 'larice', 'mirte', 'ilse', 'kassian', 'sepp'].includes(m[1])) u(m[1], m[2], f) }
  { const { VOCI } = await import('../src/spacciatori.js').catch(() => ({})); for (const [chi, V] of Object.entries(VOCI ?? {})) for (const t of Object.values(V).flat()) u(chi, t, 'spacciatori') }
  for (const f of readdirSync(qui).filter((f) => /^(incontri|strade-missioni|spacciatori|trama.*|fermo-dialoghi)\.js$/.test(f))) for (const b of leggi(f.slice(0, -3)).matchAll(/scelte: \[(\[.*?\])\]/g)) for (const m of b[1].matchAll(new RegExp("\\['\\w+', " + apici, 'g'))) u('bomba', m[1], 'scelte di ' + f.slice(0, -3))
  { const { OSTE } = await import('../src/selvaggina.js'); for (let k = 0; k < 5; k++) for (const [m, T] of Object.entries(OSTE)) for (const t of Object.values(T)) u('banco-' + k, t, 'banco carne ' + m) }
  // un incontro qualunque può capitare con tutti e sei i passanti: ognuno dice le frasi con la sua voce
  { const scelte = new Set([...L.values()].filter((q) => q.da === 'scelte di incontri').map((q) => q.testo)), s = leggi('incontri').replace(/scelte: \[(\[.*?\])\]/g, ''); for (const r of s.matchAll(/\['p', ((?:[^{}]|\{ ?\w+: \[[^{}]*\} ?)*)/g)) for (const m of r[1].matchAll(new RegExp(apici, 'g'))) if (FRASE.test(m[1]) && FINE.test(m[1]) && !scelte.has(m[1])) for (let k = 0; k < 6; k++) u('p' + k, m[1], 'incontri') }
  // imprese.js: alla radio parla chi ti ha dato il lavoro
  for (const p of ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']) for (const t of ['Perché ti sei fermato?', 'Dove corri?', 'Perché mi stai alla larga?', 'Si muove. Togli spigolo, adesso.']) u(p, t, 'incontri')
  return [...L.values()]
}
