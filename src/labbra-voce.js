// La bocca segue l'istante vero della voce. La chiave è la singola battuta della comparsa: il testo resta intatto per i sottotitoli.
// Nessun dato del giocatore o del microfono. I suoni coi loro tempi arrivano già pronti da visemi-dati.js, preparati da strumenti/allinea-parlato.mjs.
//   labbra(detto) → null se non sta suonando niente, altrimenti { fase, apertura, pronunciato, forma, forza, traccia }
import { FORMA, apertura, fonemi, forma, leggi, stima } from './visemi.js'
import { accento } from './cast-voci.js'
const inCorso = new WeakMap()
const DATI = new Map(); let chiesti = null
/** I tempi preparati: si scaricano alla prima voce, una volta sola. Finché mancano la bocca segue il testo e la forza del suono. */
export const datiPronti = () => (chiesti ??= import('./visemi-dati.js').then((m) => { for (const [pacco, riga] of Object.entries(m.default)) DATI.set(pacco, riga) }).catch(() => {}))
/** I tempi delle voci della gente comune: arrivano con il loro indice (voci-intorno.js). */
export const altriDati = (dati) => { for (const [pacco, riga] of Object.entries(dati)) DATI.set(pacco, riga) }
/** I suoni di un taglio del pacchetto, o null. `dura` controlla che i dati siano di questa incisione e non di una vecchia. */
export function suoniDi(pacco, da, dura) {
  let M = DATI.get(pacco); if (!M) return null
  if (typeof M === 'string') { M = new Map(M.split(' ').map((r) => { const i = r.indexOf(':'); return [parseInt(r.slice(0, i), 36), r.slice(i + 1)] })); DATI.set(pacco, M) }
  const k = Math.round(da * 1000); let L = M.get(k); if (typeof L === 'string') M.set(k, (L = leggi(L)))
  return L && Math.abs(L.at(-1).b - dura) < 0.03 ? L : null
}

export function legaLabbra(detto, c, buffer, taglio, pronunciato) {
  return legaSequenza(detto, c, [{ buffer, taglio, quando: c.currentTime }], [pronunciato])
}

// Anche durante un numero composto si usa lo stesso istante di partenza di
// AudioBufferSource. La bocca si chiude nella pausa fra due tagli.
export function legaSequenza(detto, c, tratti, parole) {
  const stacca = collega(detto, c, tratti, parole)
  if (!stacca) return
  const ultimo = tratti.at(-1)
  detto.dura = detto.t + (ultimo.quando - c.currentTime) + ultimo.taglio[2] / (ultimo.ritmo ?? 1) + .35
  return () => { if (stacca()) detto.dura = detto.t + .2 }
}

// Gruppi e sciatori hanno tempi propri. Non si altera il loro orologio.
export function legaBocca(detto, c, buffer, taglio, pronunciato, ritmo = 1) {
  return collega(detto, c, [{ buffer, taglio, ritmo, quando: c.currentTime }], [pronunciato])
}

const PASSO = .01, INCISI = new WeakSet(), ATTESA = .35
/** Quanto è forte la voce ogni centesimo di secondo, rispetto alla sua media: si calcola una volta, quando la battuta parte. */
function volumi(onda, fs, da, dura) {
  const n = Math.max(1, Math.ceil(dura / PASSO)), E = new Float32Array(n); let somma = 0, vivi = 0
  for (let i = 0; i < n; i++) {
    const a = Math.floor(Math.max(da, da + i * PASSO - .012) * fs), b = Math.min(onda.length, a + Math.floor(.036 * fs)); let e = 0, k = 0
    for (let j = Math.max(0, a); j < b; j += 4) { e += onda[j] ** 2; k++ } E[i] = Math.sqrt(e / Math.max(1, k)); if (E[i] > .02) { somma += E[i]; vivi++ }
  }
  E.media = vivi ? somma / vivi : .1; return E
}

function collega(detto, c, tratti, parole) {
  if (!detto || !tratti.length || tratti.some(t => !t.buffer?.getChannelData)) return
  datiPronti()
  const parti = tratti.map(({ buffer, quando, taglio, ritmo = 1 }, i) => {
    const o = taglio.orologio, onda = buffer.getChannelData(0), q = { nome: taglio[0], inizio: quando, durata: taglio[2], ritmo, pronunciato: parole[i], da: o?.da ?? taglio[1], dura: o?.dura ?? taglio[2], passo: o?.passo ?? 1, sorgente: o?.sorgente, scarto: 0, E: volumi(onda, buffer.sampleRate, taglio[1], taglio[2]) }
    // La cadenza della frase accelera e rallenta di pochi centesimi: si rifà la stessa curva e si somma.
    if (o?.parte !== undefined) { const { curva } = accento(buffer, taglio, o.testo ?? '', o.parte), S = q.curva = new Float32Array(curva.length); for (let j = 1; j < S.length; j++) S[j] = S[j - 1] + (2 ** (curva[j - 1] / 1200) + 2 ** (curva[j] / 1200)) / 2; const tot = S.at(-1); for (let j = 0; j < S.length; j++) S[j] /= tot }
    return q
  })
  const traccia = { c, parti, F: FORMA(), G: FORMA(), prima: -1, reale: 0, T: null, esito: { traccia: null, pronunciato: undefined, fase: 0, apertura: 0, forma: null, forza: 1 } }
  traccia.esito.traccia = traccia; inCorso.set(detto, traccia); INCISI.add(detto)
  return () => { if (inCorso.get(detto) !== traccia) return; inCorso.delete(detto); return true }
}

/** L'ora di ciò che si sente: il contesto audio avanza a scatti e l'uscita (cuffie senza filo) arriva dopo. */
function adesso(traccia) {
  const { c } = traccia, o = globalThis.performance?.now() ?? 0; let t = c.currentTime
  if (t === traccia.prima && c.state === 'running') { const fa = o - traccia.reale; if (fa > 4) t += Math.min(.04, fa / 1000) } else { traccia.prima = t; traccia.reale = o }
  const ritardo = c.outputLatency > 0 && c.outputLatency < .5 ? c.outputLatency : 0
  return (traccia.ora = Math.max(traccia.ora ?? 0, t - ritardo))
}
/** Dove siamo dentro la registrazione d'origine, in secondi dall'inizio del suo taglio. */
function punto(q, t) {
  const v = q.sorgente?.playbackRate?.value ?? 1, k = Math.max(0, t - (q.visto ?? q.inizio)); q.visto = Math.max(t, q.inizio); q.scarto += k * (v - 1) // chi ti passa vicino in corsa ha la voce un filo più svelta o più lenta
  let s = (t - q.inizio + q.scarto) * q.ritmo; if (q.curva && s > 0 && s < q.durata) { const u = s / q.durata * 48, i = Math.min(47, u | 0); s = q.durata * (q.curva[i] + (q.curva[i + 1] - q.curva[i]) * (u - i)) }
  return s
}
function suoni(q) {
  if (q.suoni === undefined || q.suoni === null && DATI.size && !q.cercati) {
    q.cercati = DATI.size > 0; q.suoni = suoniDi(q.nome, q.da, q.dura)
    if (!q.suoni && q.cercati && q.pronunciato) { // incisione nuova, non ancora preparata: tempi stimati, stesi dove la voce si sente
      const E = q.E, lim = E.media * .16; let a = 0, b = E.length - 1; while (a < b && E[a] < lim) a++; while (b > a && E[b] < lim) b--
      q.suoni = stima(q.pronunciato, 'it', (b - a + 1) * PASSO * q.passo + .13); const giu = a * PASSO * q.passo - .05; q.suoni = q.suoni.map((x) => ({ ...x, a: x.a + giu, b: x.b + giu })); q.stimati = true
    }
  } return q.suoni
}

export function labbra(detto) {
  const traccia = inCorso.get(detto)
  if (!traccia) return null
  const { c, parti, esito, F, G } = traccia, t = adesso(traccia)
  let i = parti.length - 1
  while (i > 0 && t < parti[i].inizio) i--
  const q = parti[i], s = punto(q, t), dentro = s >= 0 && s < q.durata, vivo = c.state === 'running'
  esito.fase = 0; esito.apertura = 0; esito.pronunciato = undefined; esito.forma = null; esito.forza = 1
  if (!vivo) return esito
  const e = dentro ? q.E[Math.min(q.E.length - 1, s / PASSO | 0)] : 0
  if (dentro) { esito.pronunciato = q.pronunciato; esito.fase = s / q.durata }
  const L = suoni(q)
  if (!L) { esito.apertura = dentro ? Math.min(1, Math.max(0, (e - .004) * 9)) : 0; return esito }
  forma(L, s * q.passo, F)
  // Nella pausa fra due tagli la bocca si prepara già al suono che viene.
  const p = parti[i + 1], L2 = p && t > p.inizio - .16 && suoni(p); if (L2) { forma(L2, (t - p.inizio) * p.ritmo * p.passo, G); for (const k in F) F[k] = Math.max(F[k], G[k]) }
  // La forza cambia piano, sillaba per sillaba: chi alza la voce apre di più.
  let m = 0, n = 0; if (dentro) for (let j = Math.max(0, (s / PASSO | 0) - 12), z = Math.min(q.E.length, j + 25); j < z; j++) { m += q.E[j]; n++ }
  esito.forza = Math.min(1.28, Math.max(.72, .62 + .4 * (n ? m / n / q.E.media : 1))); esito.forma = F; esito.apertura = Math.min(1, 1.75 * apertura(F) * esito.forza)
  return esito
}

const MUTI = new WeakMap()
function muto(detto) {
  const testo = detto?.suona ?? detto?.testo; if (!testo || detto.attendiAudio || INCISI.has(detto) || detto.t < ATTESA) return null
  let q = MUTI.get(detto); if (!q) MUTI.set(detto, (q = { suoni: null, F: FORMA(), traccia: detto })); if (q.testo !== testo) { q.testo = testo; q.suoni = stima(testo, detto.lingua ?? detto.voce?.lingua, Math.max(.4, detto.dura - .35 - ATTESA), 1.12) /* se il testo resta più a lungo, chi ha finito tace: niente bocca al rallentatore */ } return q
}
/** Quando non c'è una registrazione (voce del telefono, o Bomba che ancora non ha la sua): la bocca dice il testo nel tempo della battuta.
 *  Prima si aspetta un attimo, perché l'incisione può ancora arrivare; e chi l'ha avuta, quando finisce, tace. */
export function labbraMute(detto) {
  const q = muto(detto); if (!q) return null
  const F = forma(q.suoni, detto.t - ATTESA, q.F); return { traccia: detto, pronunciato: detto.testo, fase: Math.min(1, detto.t / detto.dura), forma: F, forza: 1, apertura: Math.min(1, 1.75 * apertura(F)) }
}

/** L'inverso di punto(): a che ora si sente il secondo x della registrazione d'origine. */
function quando(q, x) {
  let s = Math.min(q.durata, Math.max(0, x / q.passo))
  if (q.curva) { const u = s / q.durata; let i = 0; while (i < 47 && q.curva[i + 1] < u) i++; s = q.durata * (i + (u - q.curva[i]) / Math.max(1e-9, q.curva[i + 1] - q.curva[i])) / 48 }
  return q.inizio + s / q.ritmo - q.scarto
}
/** Le vocali accentate di un elenco di suoni, ognuna con la sua parola. Se testo e suoni non hanno gli stessi accenti la parola è null: meglio niente che sbagliata. */
function forti(L, testo, lingua, ora, parte) {
  const V = L.filter((x) => x.forte), conta = (l) => fonemi(testo ?? '', l).flatMap((w, i) => w.some(([, f]) => f) ? [i] : []); let P = conta(lingua ?? 'it'); if (P.length !== V.length) P = conta(lingua === 'de' ? 'it' : 'de')
  return V.map((x, i) => { const t = ora(x.a); return { t, dura: ora(x.b) - t, parola: P.length === V.length ? P[i] : null, parte } })
}
/** Gli accenti della battuta, per chi muove mani e testa: null se non si sa ancora niente, altrimenti { ora, fine, lista: [{ t, dura, parola, parte }] } in secondi.
 *  `ora` è l'istante che si sente adesso, sullo stesso orologio di t. parola: posto della parola nel testo pronunciato di quella parte (i tagli di una battuta composta, da 0); l'apostrofo non divide. */
export function accenti(detto) {
  const traccia = inCorso.get(detto)
  if (!traccia) { const q = muto(detto); if (!q) return null; const o = (x) => x + ATTESA; return { ora: detto.t, fine: o(q.suoni.at(-1).b), lista: (q.accenti ??= {})[q.testo] ??= forti(q.suoni, q.testo, detto.lingua ?? detto.voce?.lingua, o, 0) } }
  const S = traccia.parti.map(suoni); if (S.some((L) => !L)) return null
  const ora = adesso(traccia), ultima = traccia.parti.at(-1), corsa = traccia.parti.reduce((n, q) => n + q.scarto, 0) // la lista si rifà solo se la voce ha cambiato passo
  if (!traccia.accenti || Math.abs(corsa - traccia.corsa) > .02) { traccia.corsa = corsa; traccia.accenti = traccia.parti.flatMap((q, i) => forti(S[i], q.pronunciato, detto.lingua, (x) => quando(q, x), i)) }
  return { ora, fine: quando(ultima, Infinity), lista: traccia.accenti }
}
