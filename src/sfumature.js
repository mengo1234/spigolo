// I «se» degli shader che saltano davvero.
// Una carta con le versioni rimpicciolite, letta con texture2D dentro un «se», ha bisogno di sapere quanto il punto accanto è lontano:
// per saperlo il compilatore di Windows esegue il ramo dappertutto, anche dove è spento. Qui quella distanza si calcola una volta sola,
// fuori da ogni ramo (gX_ e gY_), e la si dà a ogni lettura: stessa immagine, e dove il «se» è falso non si legge niente.
// Il testo degli shader resta quello di sempre: è `sfuma` che riscrive le letture quando il materiale si prepara.

const SCELTA = /\.[xyzwrgba]{1,4}$/
/** L'indice della parentesi che chiude quella in i. */
function chiusa(t, i) { let n = 0; for (let k = i; k < t.length; k++) { if (t[k] === '(') n++; else if (t[k] === ')' && !--n) return k } throw new Error('sfumature: parentesi aperta in ' + t.slice(i, i + 80)) }
/** Taglia sui segni che stanno fuori da ogni parentesi: [segno, pezzo]… */
function taglia(t, segni) {
  const o = []; let n = 0, da = 0, s = segni[0]
  for (let k = 0; k < t.length; k++) {
    const c = t[k]; if (c === '(' || c === '[') n++; else if (c === ')' || c === ']') n--
    else if (!n && segni.includes(c) && !(c === '-' && (k === da || '*/(,+-'.includes(t.slice(da, k).trim().slice(-1) || '('))) && !(/[eE]/.test(t[k - 1] ?? '') && /[\d.]e?/i.test(t[k - 2] ?? '') && /\d/.test(t[k + 1] ?? ''))) { if (k > da) o.push([s, t.slice(da, k)]); s = c; da = k + 1 }
  }
  o.push([s, t.slice(da)]); return o
}
export function argomenti(t) { return taglia(t, ',').map(([, p]) => p.trim()) }

/** La parte che cambia da un punto all'altro di un'espressione che dipende in linea retta da `da` (di solito vM): i numeri aggiunti spariscono,
 *  quelli che moltiplicano restano. null = non dipende da `da`; undefined = non è una linea retta, e non si tocca. */
export function pendenza(t, da, a) {
  t = t.trim(); const c = new RegExp(`\\b${da}\\b`); if (!c.test(t)) return null
  if (taglia(t, '?').length > 1) return undefined
  const somma = taglia(t, '+-')
  if (somma.length > 1 || t[0] === '-') {
    let o = ''; for (let [s, p] of somma) { p = p.trim(); if (p[0] === '-') { s = s === '-' ? '+' : '-'; p = p.slice(1) } const d = pendenza(p, da, a); if (d === undefined) return undefined; if (d !== null) o += (o || s === '-' ? s : '') + d }
    return o || null
  }
  const per = taglia(t, '*/')
  if (per.length > 1) { let quanti = 0, o = ''; for (const [s, p] of per) { const d = pendenza(p, da, a); if (d === undefined || (d !== null && (s === '/' || quanti++))) return undefined; o += (o ? s : '') + (d ?? p.trim()) } return o }
  const coda = t.match(SCELTA)?.[0] ?? '', testa = coda ? t.slice(0, -coda.length) : t
  if (testa === da) return a + coda
  if (testa[0] === '(' && chiusa(testa, 0) === testa.length - 1) { const d = pendenza(testa.slice(1, -1), da, a); return d ? `(${d})${coda}` : d }
  const f = testa.match(/^vec([23])\(/)
  if (f && chiusa(testa, 4) === testa.length - 1) { const l = argomenti(testa.slice(5, -1)).map((q) => pendenza(q, da, a)); if (l.includes(undefined)) return undefined; return `vec${f[1]}(${l.map((q) => q ?? '0.').join(',')})${coda}` }
  return undefined
}

/** Le funzioni che hanno anche la versione con le due pendenze in fondo. */
export const CON_PENDENZE = ['ru3', 'sasso', 'strato', 'neveCruda', 'neveTrama', 'chiazze_', 'ventata_', 'gobbeLontane_', 'rilievo_', 'largo_']
/** Riscrive le letture di uno shader che dipendono da vM. fuori: raccoglie quelle che non si è saputo riscrivere (per la prova). */
export function sfuma(t, fuori = null, da = 'vM') {
  const cerca = new RegExp(`\\b(texture2D|${CON_PENDENZE.join('|')})\\(`, 'g'); let o = '', i = 0, m
  while ((m = cerca.exec(t))) {
    const apre = m.index + m[1].length, fine = chiusa(t, apre), A = argomenti(t.slice(apre + 1, fine)), carta = m[1] === 'texture2D', e = carta ? A[1] : A[0]
    if (!e || (carta && (A.length < 2 || A.length > 3))) continue
    const piu = carta && A[2] ? `*exp2(${A[2]})` : '' // chi chiede una versione più sfocata la chiede allargando la pendenza
    const x = pendenza(e, da, 'gX_'); if (x === null) continue
    if (x === undefined) { fuori?.push(t.slice(m.index, fine + 1)); continue }
    const y = pendenza(e, da, 'gY_'); o += t.slice(i, m.index) + (carta ? `textureGrad(${A[0]},${e},${x}${piu},${y}${piu})` : `${m[1]}(${A.join(',')},${x},${y})`); i = cerca.lastIndex = fine + 1
  }
  return o + t.slice(i)
}
/** Con l'ingrandimento le carte si leggono più fini (uScarto, src/luce.js): la pendenza si stringe allo stesso modo. Chi disegna senza sviluppo non ha uScarto. */
export const GLSL_SCARTO = '\n#ifndef SCARTO_\n#ifdef fwidth\n#define SCARTO_ exp2(uScarto)\n#else\n#define SCARTO_ 1.\n#endif\n#endif\n'
/** Da mettere fra le funzioni, prima di tutte le altre, e come prima riga dei conti: quanto cambia il punto del mondo fra un punto dello schermo e il vicino. */
export const GLSL_PENDENZE = GLSL_SCARTO + 'vec3 gX_, gY_;\n'
export const GLSL_PENDENZE_QUI = '\ngX_=dFdx(vM)*SCARTO_; gY_=dFdy(vM)*SCARTO_;\n'
/** La versione vecchia di una funzione, per chi la chiama fuori dai rami o non sa le pendenze. */
export const pari = (p) => `dFdx(${p})*SCARTO_,dFdy(${p})*SCARTO_`
