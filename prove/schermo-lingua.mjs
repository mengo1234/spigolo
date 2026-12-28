// Il linguaggio dello schermo, senza aprire un browser: ogni elemento che il codice cerca esiste, le scritte si leggono anche sulla neve al sole, le comparse non si
// toccano sui formati veri, le precedenze reggono. Le misure si leggono da src/segnavia.css e si calcolano: se qualcuno cambia un numero, la prova se ne accorge.
// Uso: node prove/schermo-lingua.mjs [tutto]   (tutto: stampa anche le righe riuscite)
import { readFileSync, readdirSync } from 'node:fs'
import { Turno, GRADI, gradoDi, LEGGI, CODA } from '../src/turno.js'
const leggi = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), TUTTO = process.argv[2] === 'tutto'
let male = 0, n = 0; const ok = (cosa, si, dati = '') => { n++; if (!si) male++; if (!si || TUTTO) console.log(`${si ? 'ok ' : 'NO '} ${cosa} ${dati}`) }
const html = leggi('index.html'), css = leggi('src/segnavia.css').replace(/\/\*[\s\S]*?\*\//g, ''), js = Object.fromEntries(readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => [f, leggi(`src/${f}`)])), codice = Object.values(js).join('\n')

// ───── 1. gli elementi
const fatti = new Set([...`${html}\n${codice}`.matchAll(/\bid=\\?"([\w-]+)"/g), ...codice.matchAll(/\bid ?[:=] ?'([\w-]+)'/g), ...codice.matchAll(/\bmetti\('([\w-]+)'/g)].map((m) => m[1]))
for (const [f, t] of Object.entries(js)) {
  const soloMain = f === 'main.js' ? [...t.matchAll(/\$\('([\w-]+)'\)/g)] : []
  for (const id of new Set([...soloMain, ...t.matchAll(/getElementById\('([\w-]+)'\)/g), ...t.matchAll(/querySelector(?:All)?\('#([\w-]+)/g)].map((m) => m[1]))) ok(`${f}: #${id} esiste`, fatti.has(id))
}
const icone = new Set([...`${html}\n${codice}`.matchAll(/id=\\?"(i-[\w-]+)"/g)].map((m) => m[1]))
for (const i of new Set([...`${html}\n${codice}`.matchAll(/href=\\?"#(i-[\w-]+)"/g), ...codice.matchAll(/\bico\('([\w-]+)'/g)].map((m) => (m[1].startsWith('i-') ? m[1] : `i-${m[1]}`)))) ok(`icona ${i} esiste`, icone.has(i) || i.endsWith('-') || new RegExp(`['"\`]${i}['"\`]`).test(codice))
for (const id of new Set([...css.matchAll(/#([a-zA-Z][\w-]*)(?=[\s.,:)>{])/g)].map((m) => m[1]).filter((x) => !/^[0-9a-f]{3,8}$/i.test(x)))) ok(`segnavia.css: #${id} esiste`, fatti.has(id))
const tipi = new Set([...codice.matchAll(/avviso(?:\?\.)?\((?:[^()]|\([^()]*\))*?, ?'([a-z ]*)', ?\d/g)].flatMap((m) => m[1].split(' ')).filter(Boolean)); tipi.delete('su')
ok('i tipi di avviso si trovano nel codice', tipi.size >= 5, [...tipi].join(' ')); for (const t of tipi) ok(`avviso «${t}» ha un grado`, t in GRADI || t === 'brava')
for (const f of ['stile', 'spigolo', 'pulito', 'comandi', 'dialogo', 'blocchi', 'armi']) { const v = leggi(`src/${f}.css`).replace(/\/\*[\s\S]*?\*\//g, '').match(/(?:^|[};])\s*[^{};]*(?:#avviso|#impresa|\.cartello|#dialogo \.\w+|#garaBox|#compito\.|#trickCarta\.su|#trickOra|#ricercato i|#locanda \.carta|#sacca3)[^{}:]*\{[^}]*(?:font|padding|background|top|bottom|zoom):/g) ?? []; ok(`${f}.css non ridisegna le comparse`, !v.length, v.map((x) => x.trim().slice(0, 70)).join(' | ')) }

// ───── 2. i contrasti, sul caso peggiore: neve al sole o notte dietro la lastra
const VAR = {}; for (const m of css.slice(0, css.indexOf('body.leva {')).matchAll(/(--[\w-]+):\s*([^;}]+)/g)) VAR[m[1]] ??= m[2].trim()
const rgb = (c) => { c = c.trim(); if (c[0] === '#') { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) } return c.match(/[\d.]+/g).map(Number) }
const sopra = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])), luce = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }, contrasto = (a, b) => { const [x, y] = [luce(a), luce(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
let peggio = 99; const prova = (chi, colore, lastra, min) => { const c = Math.min(...[[255, 255, 255], [6, 9, 16]].map((f) => contrasto(rgb(colore), sopra(rgb(VAR[lastra]), f)))); peggio = Math.min(peggio, c); ok(`contrasto ${chi}`, c >= min, `${c.toFixed(1)} ≥ ${min}`) }
prova('scritta', VAR['--scritta'], '--lastra-s', 7); prova('scritta su rosso', VAR['--scritta'], '--lastra-rossa', 7); prova('scritta minore', VAR['--scritta2'], '--lastra-s', 7)
for (const c of ['--s-info', '--s-brace', '--s-bene', '--s-rosso', '--s-oro']) prova(c, VAR[c], '--lastra-s', 4.5); prova('segno su rosso', VAR['--s-rosso'], '--lastra-rossa', 3); ok('figura nel disco d’oro', contrasto(rgb('#161e2a'), rgb(VAR['--s-oro'])) >= 7)
// i sottotitoli sono scritte staccate, come li vuole Fabio: i nomi si leggono grazie all'ombra, che qui non si misura; la striscia della radio sì
VAR['--striscia'] = css.match(/\.radio:not\(\.scena\) \.riga span \{[^}]*background: (rgba\([^)]*\))/)[1]; prova('sottotitolo alla radio', '#ffffff', '--striscia', 4.5)

// ───── 3. le misure: le formule del foglio, calcolate per ogni schermo
const FORMATI = [
  ['corpo in piedi', 412, 915, 'corpo'], ['corpo piccolo', 375, 667, 'corpo'], ['corpo di traverso', 915, 412, 'corpo'], ['corpo tavoletta', 820, 1180, 'corpo'],
  ['levette in piedi', 412, 915, 'tocco'], ['levette iPhone', 393, 852, 'tocco', { su: 59, giu: 34 }], ['levette piccolo', 360, 640, 'tocco'], ['levette di traverso', 915, 412, 'tocco'], ['levette iPhone di traverso', 852, 393, 'tocco', { giu: 21, sx: 59, dx: 59 }],
  ['computer', 1280, 800, 'pc'], ['computer grande', 1920, 1080, 'pc'], ['schermo largo', 3440, 1440, 'pc'],
]
const blocchi = (() => { const L = []; let i = 0; const apri = (testo, media) => { let k = 0; while (k < testo.length) { const a = testo.indexOf('{', k); if (a < 0) break; let d = 1, b = a + 1; while (d) { const c = testo[b++]; if (c === '{') d++; else if (c === '}') d-- } const s = testo.slice(k, a).trim(), dentro = testo.slice(a + 1, b - 1); k = b; if (s.startsWith('@media')) apri(dentro, s); else if (!s.startsWith('@')) L.push({ s, dentro, media, i: i++ }) } }; apri(css); return L })()
/** Le variabili di body per un formato: `cose` sono gli elementi accesi. */
function variabili([, W, H, modo, sicure = {}], cose = [], grande = 1) {
  const V = { '--su': `${sicure.su ?? 0}px`, '--giu': `${sicure.giu ?? 0}px`, '--sx': `${sicure.sx ?? 0}px`, '--dx': `${sicure.dx ?? 0}px`, '--mappa': 'clamp(78px, 21vmin, 128px)' }, orient = W > H ? 'landscape' : 'portrait'
  const vale = ({ s, media }) => { if (media && (!media.includes('orientation') || !media.includes(orient) || H > +(media.match(/max-height: (\d+)px/)?.[1] ?? 1e9))) return -1; const q = s.split(',').map((x) => x.trim()).filter((x) => /^body(\.leva|:has|\[|:not|$)/.test(x) && !/ [#.\w]/.test(x.replace(/\([^)]*\)/g, ''))); let peso = -1
    for (const x of q) { if (x.includes(':not(.leva)') ? modo !== 'corpo' : x.includes('.leva') && modo === 'corpo') continue; if (/(?<!not\()\[data-leva=tocco\]/.test(x) && modo !== 'tocco') continue; if (x.includes(':not([data-leva=tocco])') && modo !== 'pc') continue; const h = x.match(/:has\(#([\w]+)/); if (h && !cose.includes(h[1])) continue; peso = Math.max(peso, (x.match(/#/g)?.length ?? 0) * 100 + (x.match(/\.leva|\.su|\.radio|\[/g)?.length ?? 0) * 10) } return peso }
  for (const b of blocchi.map((b) => ({ ...b, p: vale(b) })).filter((b) => b.p >= 0).sort((a, b) => a.p - b.p || a.i - b.i)) for (const m of b.dentro.matchAll(/(--[\w-]+):\s*((?:[^;"]|"[^"]*")+)/g)) V[m[1]] = m[2].trim()
  V['--grande'] = String(grande)
  const px = (e, base = W) => { let t = e; for (let k = 0; k < 30 && t.includes('var('); k++) t = t.replace(/var\((--[\w-]+)(?:, ([^()]*))?\)/g, (_, a, b) => (V[a] !== undefined ? `(${V[a]})` : b ?? '0px'))
    const m = Math.min(W, H); t = t.replace(/calc\(/g, '(').replace(/([\d.]+)(vmin|vw|vh|rem|px|%)/g, (_, v, u) => `(${v}*${{ vmin: m / 100, vw: W / 100, vh: H / 100, rem: 17, px: 1, '%': base / 100 }[u]})`).replace(/clamp\(/g, 'K(').replace(/max\(/g, 'Math.max(').replace(/min\(/g, 'Math.min(')
    return Function('K', `return ${t}`)((a, b, c) => Math.max(a, Math.min(b, c))) }
  return { V, px, W, H, ha: (k) => V[k] !== 'auto' }
}
const LARGO = JSON.parse(leggi('prove/larghezze-barlow.json')), lungo = (t, peso, corpo) => [...t].reduce((s, c) => s + (LARGO[peso][c] ?? 0.6), 0) * corpo
/** Quante righe fa un testo in tanti pixel, e la parola più larga. */
const righe = (t, peso, corpo, spazio) => { let r = 1, x = 0, p = 0; for (const w of t.split(' ')) { const l = lungo(w, peso, corpo); if (w.length <= 18) p = Math.max(p, l) /* oltre si spezza: overflow-wrap */; if (x && x + lungo(' ', peso, corpo) + l > spazio) { r++; x = l } else x += (x ? lungo(' ', peso, corpo) : 0) + l } return { r, p, x: r > 1 ? spazio : x } }
const AVVISI = [['bene', 'Una cioccolata calda. Per chi sarà?'], ['occhio', 'Ammortizza con le ginocchia'], ['', 'Torna sul segno di partenza'], ['bene', 'Achtung, Lawinenwarnung im Skigebiet'], ['occhio', 'Scorta non disponibile · Nessun addebito'], ['info', 'Gli gnomi ti regalano 5 monete']]
const RADIO = ['Sono Toni, insegno qui. Se passi dalla Saxner, ti faccio vedere una cosa.', 'Più piano, per favore. Così non le sto dietro.', 'Achtung! Hier beginnt die Geschwindigkeitskontrolle, bitte langsam.']
const tocca = (a, b) => a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1, dico = (r) => `[${[r.x0, r.y0, r.x1, r.y1].map(Math.round)}]`
for (const F of FORMATI) for (const grande of [1, 1.3]) {
  const [nome, W, H, modo] = F, titolo = `${nome}${grande > 1 ? ' testo +30%' : ''}`, lista = (cose) => {
    const q = variabili(F, cose, grande), u = q.px('var(--u)'), cx = W / 2, R = {}
    if (cose.includes('impresa') && !cose.includes('garaBox')) { const h = 0.95 * u * 2.1, w = Math.min(q.px('var(--ob-largo)'), 0.95 * u * (1.35 + 1.85 + 0.42 * 2 + 1.04) + lungo('Accompagna Fumagalli 120 m', 700, 0.95 * u)), y0 = q.ha('--ob-su') ? q.px('var(--ob-su)') : H - q.px('var(--ob-giu)') - h; R.obiettivo = { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h } }
    if (cose.includes('dialogo')) { let peggio = 0, largo = 0; const max = Math.min(q.px('var(--largo)'), 22 * u) - 1.95 * u; for (const t of RADIO) { const z = righe(t, 600, 0.92 * u, max); peggio = Math.max(peggio, z.r); largo = Math.max(largo, Math.min(max, z.x)); ok(`${titolo}: radio, la parola più lunga ci sta`, z.p <= max, `${Math.round(z.p)} ≤ ${Math.round(max)}`) } const y0 = q.px('calc(var(--r2) + var(--g-gara, 0px))', H), h = Math.max(0.74 * u, 13) * 1.15 + peggio * 0.92 * u * 1.16 + 0.72 * u; ok(`${titolo}: radio in tre righe`, peggio <= 3, `${peggio}`); R.radio = { x0: cx - largo / 2 - u, x1: cx + largo / 2 + u, y0, y1: y0 + h } }
    if (cose.includes('avviso')) { let h = 0, w = 0; for (const [t, testo] of AVVISI) { if (t === 'info' && cose.includes('dialogo')) continue; const c = u * +q.V['--av'] * (t === 'info' ? 0.85 : 1), max = q.px('var(--largo)'), z = righe(testo, 700, c, max - 2.8 * c); h = Math.max(h, (z.r * 1.04 + 0.58) * c); w = Math.max(w, Math.min(max, z.x + 2.8 * c)); ok(`${titolo}: avviso, la parola più lunga ci sta`, z.p <= max - 2.8 * c, `${Math.round(z.p)} ≤ ${Math.round(max - 2.8 * c)}`); ok(`${titolo}: avviso corto`, z.r <= (grande > 1 ? 4 : 3), `${z.r} righe: ${testo}`) } const y0 = q.px('var(--r3)', H); R.avviso = { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h } }
    if (cose.includes('garaBox')) { const c = 0.95 * u, dati = lungo('−12,4 s', 700, c) + 0.92 * c, w = Math.min(W - 24, 2.2 * c + lungo('148,3 s', 700, 1.55 * c) + lungo('17/18', 700, c) + dati + 1.2 * c), su = modo !== 'corpo' || W > H, y0 = su ? q.px('var(--r2)', H) : 0, h = (1.55 + 0.4 + (su ? 0 : 0.84)) * c, giu = H - Math.max(122, 0.135 * Math.min(W, H) + 8) - q.px('var(--giu)'); ok(`${titolo}: gara in una riga`, w < W - 24, `${Math.round(w)}`); R.gara = su ? { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h } : { x0: cx - w / 2, x1: cx + w / 2, y0: giu - h, y1: giu } }
    const mappa = modo === 'tocco' ? q.px('var(--mappa)') : modo === 'corpo' ? q.px('clamp(104px, 27vmin, 180px)') : 0, dx = q.px('var(--dx)'), su = q.px('var(--su)'); if (mappa) R.mappa = { x0: W - mappa - 12 - dx, x1: W - 10 - dx, y0: 10 + su, y1: 14 + su + mappa }
    if (cose.includes('ricercato') && mappa) { const largo = W > H; R.stelle = modo === 'corpo' ? { x0: W - mappa - 12 - dx, x1: W - 12 - dx, y0: mappa + 26 + su, y1: mappa + 26 + su + mappa / 4.4 } : largo ? { x0: W - 2 * mappa - 92 - dx, x1: W - mappa - 92 - dx, y0: 10 + su, y1: 10 + su + mappa / 4.4 } : { x0: W - mappa - 10 - dx, x1: W - 10 - dx, y0: mappa + 20 + su, y1: mappa + 20 + su + mappa / 4.4 } }
    return R
  }
  for (const cose of [['impresa', 'avviso'], ['impresa', 'dialogo', 'avviso'], ['impresa', 'dialogo', 'avviso', 'ricercato'], ['avviso', 'ricercato'], ['garaBox', 'avviso'], ['garaBox', 'avviso', 'impresa', 'dialogo', 'ricercato']]) {
    const R = lista(cose), k = Object.keys(R); if (process.env.MISURE) console.log(titolo, cose.join('+'), k.map((x) => `${x} ${dico(R[x])}`).join(' '))
    for (let i = 0; i < k.length; i++) { const a = R[k[i]]; ok(`${titolo}: ${k[i]} dentro lo schermo`, a.x0 >= 0 && a.x1 <= W && a.y0 >= 0 && a.y1 <= H, dico(a)); for (let j = i + 1; j < k.length; j++) ok(`${titolo}: ${k[i]} e ${k[j]} non si toccano (${cose.join('+')})`, !tocca(a, R[k[j]]), `${dico(a)} ${dico(R[k[j]])}`) }
  }
  // le scelte: tre cartelli, parole lunghe, dito
  const q = variabili(F, [], grande), u = q.px('var(--u)'), tre = Math.min(W - 24 - 2 * Math.max(q.px('var(--sx)'), q.px('var(--dx)')), 24 * u), corpo = (W > H ? 0.95 : 1) * u, uno = W > H ? (tre - u) / 3 - 1.5 * corpo : tre * 0.9 - (2.15 + 0.5 + 1.8) * u
  for (const t of ['Lascialo andare', 'Qui è pericoloso', 'Non dire niente', 'Entschuldigung']) ok(`${titolo}: scelta «${t}» ci sta`, righe(t, 700, corpo, uno).p <= uno, `${Math.round(righe(t, 700, corpo, uno).p)} ≤ ${Math.round(uno)}`)
  ok(`${titolo}: scritta più piccola leggibile`, Math.max(0.74 * u, 13) >= 13 && u * 0.92 >= (modo === 'corpo' ? 21 : 15), `${u.toFixed(1)}`)
}

// ───── 4. movimento e peso
ok('le parole lunghissime si spezzano', /overflow-wrap: anywhere/.test(css))
ok('niente sfocature sopra la scena', !/blur\(|backdrop-filter/.test(css))
for (const m of css.matchAll(/transition: ([^;}]+)/g)) ok('si muovono solo opacità e trasformazioni', m[1].split(/,(?![^(]*\))/).every((x) => /^\s*(opacity|transform|none)\b/.test(x)), m[1])
for (const m of css.matchAll(/@keyframes (\w+) \{((?:[^{}]*\{[^}]*\})*)/g)) ok(`animazione ${m[1]} leggera`, [...m[2].matchAll(/([a-z-]+):/g)].every((x) => ['opacity', 'transform'].includes(x[1])))
ok('movimento ridotto rispettato', /prefers-reduced-motion: reduce\) \{ \*, \*::before, \*::after \{ animation: none !important; transition: none !important/.test(leggi('src/stile.css'))); ok('il testo cresce con quello del telefono', /html \{ font-size: 106\.25% \}/.test(leggi('src/stile.css')) && /--u: (?:calc|min)\(clamp\([\d.]+rem/.test(css))

// ───── 5. precedenze e coda
{
  const visti = []; let su = null; const T = new Turno({ mostra: (q) => { su = q; visti.push(q.testo) }, togli: () => { su = null } }), vai = (a, b, occ) => { for (let t = a; t <= b; t += 16) T.passo(t, occ) }
  T.chiedi('Forse', 'info', 2000, {}, 0); T.chiedi('Ghiaccio', 'occhio', 1500, {}, 100); ok('il pericolo passa davanti', su.testo === 'Ghiaccio')
  T.chiedi('Bravo', 'bene', 1500, {}, 200); ok('chi vale meno aspetta', su.testo === 'Ghiaccio'); vai(200, 1700); ok('e poi arriva, se vale ancora', su?.testo === 'Bravo'); T.chiedi('Più peso', 'lieve', 2000, {}, 1800); ok('il consiglio non interrompe e non resta indietro', su.testo === 'Bravo' && !T.fila.length)
  T.svuota(); T.chiedi('Re di Racines', '', 3000, { premio: 'coppa' }, 0); T.chiedi('Caduto', 'caduta', 3000, {}, 500); ok('la caduta interrompe il premio', su.testo === 'Caduto'); vai(500, 3600); ok('il premio interrotto torna', su?.testo === 'Re di Racines')
  T.svuota(); T.chiedi('A', 'bene', 3000, {}, 0); T.chiedi('B', 'bene', 3000, {}, 100); ok('fra pari si finisce di leggere', su.testo === 'A'); vai(100, LEGGI + 40); ok('poi tocca al nuovo', su.testo === 'B')
  T.svuota(); visti.length = 0; T.chiedi('A', 'bene', 1000, {}, 0); T.chiedi('A', 'bene', 1000, {}, 500); vai(500, 1400); ok('la stessa frase non lampeggia', visti.length === 1 && su); vai(1400, 1600); ok('e finisce', !su)
  T.svuota(); T.chiedi('Uno', 'info', 9000, {}, 0); for (let i = 0; i < 9; i++) T.chiedi(`n${i}`, 'info', 1000, {}, 10 + i); ok('la coda è corta', T.fila.length <= CODA, T.fila.length); T.chiedi('Coppa', '', 3000, { medaglia: { nome: 'Oro' } }, 20); ok('la medaglia non aspetta le notizie', su.testo === 'Coppa')
  T.svuota(); for (let i = 0; i < 6; i++) T.chiedi(`p${i}`, '', 1000, { premio: 'stella' }, i); ok('nessun premio si perde', T.fila.length === 5); visti.length = 0; vai(10, 9000); ok('e si vedono tutti', visti.length === 5, visti.join(' '))
  T.svuota(); T.chiedi('Premio', '', 1000, { premio: 'stella' }, 0); T.chiedi('Altro', '', 1000, { premio: 'stella' }, 1); vai(1, 1200, true); ok('durante un dialogo i premi aspettano', !su && T.fila.length === 1); vai(1200, 1300, false); ok('e arrivano dopo', su?.testo === 'Altro')
  T.svuota(); T.chiedi('3', 'conta', 800, {}, 0); T.chiedi('2', 'conta', 800, {}, 1000); ok('il conto è sempre puntuale', su.testo === '2'); T.chiedi('2 su 3', 'bene', 800, {}, 1010); ok('niente copre il conto', su.testo === '2')
  ok('gradi letti dai tipi', gradoDi('lieve brava') === 'lieve' && gradoDi('') === 'attento' && gradoDi('caduta') === 'caduta' && gradoDi('', { premio: 'x' }) === 'premio')
}
console.log(`contrasto più basso ${peggio.toFixed(1)}`); console.log(male ? `${male} DA SISTEMARE su ${n}` : `tutto ok: ${n} controlli`); process.exit(male ? 1 : 0)
