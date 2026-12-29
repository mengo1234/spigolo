// Il registro dei segreti: vie nascoste, percorsi, sorprese, rivali, yeti. Solo dati, niente schermo e niente 3D da creare.
// Si legge da `io` (il salvataggio), quindi funziona anche dal menù, prima di entrare in pista.
//   segreti(io)     → { trovati, tutti, nuovi, gruppi: [{ id, nome, trovati, tutti, completo, premio, voci }] }
//   ogni voce       → { id, trovato, nuovo, nome (null se manca), indizio, colore, meglio (testo breve o null), figura }
//   figura          → interno di un <svg viewBox="0 0 48 48"> in currentColor: per la sagoma basta un colore scuro
//   guardati(io)    → da chiamare quando la schermata si chiude: toglie il segno «nuovo». Poi salvare.
import { VIE } from './percorsi-segreti.js'
import { SORPRESE } from './stranezze.js'
import { RIVALI } from './sfide-gente.js'

const T = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"', P = 'fill="currentColor" fill-rule="evenodd"'
const FIGURE = {
  bivio: `<path ${T} d="M24 44V30C24 20 12 22 11 10M24 30c0-10 12-8 13-20M6 15l5-7 5 7M32 15l5-7 5 7"/>`,
  slavina: `<path ${P} d="M4 42L22 8l10 14 12 20z"/>`, sassi: `<path ${P} d="M5 41c-2-12 4-20 11-20s10 8 9 20zM27 41c-1-18 4-31 10-31s8 14 7 31z"/>`,
  grotta: `<path ${P} d="M4 42C4 18 14 7 24 7s20 11 20 35zM15 42h18c0-12-4-20-9-20s-9 8-9 20z"/>`, gnomi: `<path ${P} d="M24 4l11 21H13zM15 28h18c1 9-3 16-9 16s-10-7-9-16z"/>`,
  capriolo: `<path ${T} d="M17 20c-6-3-7-8-6-14M12 13l-6-2M31 20c6-3 7-8 6-14M36 13l6-2"/><path ${P} d="M15 20h18l-4 18c-1 6-9 6-10 0z"/>`, serpentina: `<path ${T} d="M12 6c26 4 26 12 12 17s-12 14 14 19"/>`,
  lume: `<path ${P} d="M5 25C6 13 14 7 24 7s18 6 19 18zM19 28h10l2 14H17z"/>`, aurora: `<path ${T} d="M7 34c7-9 10 3 17-6s10 3 17-7M9 20c6-8 9 2 15-5s9 2 15-6"/>`,
  tunnel: `<path ${P} d="M24 5a19 19 0 1 0 .1 0zM24 14a11 11 0 1 1-.1 0z"/>`, cascata: `<path ${P} d="M6 6h36v9l-4 22-4-20-5 26-5-24-5 18-4-19-5 14z"/>`, vecchia: `<path ${T} d="M13 43V9M35 43V9"/><path ${P} d="M13 9h22v13H13z"/>`,
  telefono: `<path ${P} d="M8 14C12 5 36 5 40 14l-1 6h-7l-2-5H18l-2 5H9zM15 21h18l5 20H10zM24 26a6 6 0 1 0 .1 0z"/>`, marmotta: `<path ${P} d="M16 13a8 8 0 0 1 16 0c0 4 5 9 5 18 0 6-2 9-4 11H15c-2-2-4-5-4-11 0-9 5-14 5-18z"/>`,
  capovolto: `<path ${T} d="M20 36l-3-12 3-13M28 36l3-12-3-13M8 13l19-5M23 13l19-5"/><path ${P} d="M8 43c2-9 30-9 32 0z"/>`, xilofono: `<path ${P} d="M6 42V8l6 4v30zM17 42V15l6 4v23zM28 42V22l6 4v16zM39 42V29l5 4v9z"/>`,
  lanterne: `<path ${P} d="M12 24C9 11 17 5 24 5s15 6 12 19l-4 13H16zM18 40h12v4H18z"/>`, porta: `<path ${P} d="M10 4h28v40H10zM15 9v35h18V9zM17 11l12 4v27l-12 2zM26 27a2 2 0 1 0 .1 0z"/>`,
  disco: `<path ${P} d="M15 18c0-13 18-13 18 0 9 1 13 4 13 6 0 9-44 9-44 0 0-2 4-5 13-6zM17 33h14l6 12H11z"/>`, mammut: `<path ${P} d="M3 42V24C3 12 14 7 23 10c5-6 17-4 18 6 1 9 0 16 4 22l-4 3c-5-4-6-10-6-16l-4 3v14h-7V32h-9v10z"/><path ${T} d="M32 29c1 7 6 8 9 2"/>`,
  gigante: `<path ${P} d="M6 42C4 18 12 6 24 6s20 12 18 36zM13 23a4 4 0 1 0 8 0zM27 23a4 4 0 1 0 8 0z"/>`, cometa: `<path ${P} d="M16 21l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z"/><path ${T} d="M25 22L42 5M31 28l11-10"/>`,
  pupazzo: `<path ${P} d="M24 5a8 8 0 0 1 6 13 13 13 0 1 1-12 0A8 8 0 0 1 24 5z"/><path ${T} d="M12 26L4 19M36 26l8-7"/>`, cioccolata: `<path ${P} d="M8 18h26v4c12-2 12 16 0 14-1 4-4 6-8 6H16c-5 0-8-3-8-8zM34 26v6c5 0 5-6 0-6z"/><path ${T} d="M16 12c-3-4 3-4 0-8M26 12c-3-4 3-4 0-8"/>`,
  yeti: `<path ${P} d="M4 42c0-9 4-15 9-18C13 11 18 5 24 5s11 6 11 19c5 3 9 9 9 18zM18 17a2.5 2.5 0 1 0 .1 0zM30 17a2.5 2.5 0 1 0 .1 0zM18 26h12v4H18z"/>`,
  rivale: `<path ${P} d="M24 5a9 9 0 0 1 9 9v3a9 9 0 0 1-18 0v-3a9 9 0 0 1 9-9zM18 13v4h12v-4zM7 43c0-11 7-15 17-15s17 4 17 15z"/>`,
}
/** Dove cercare: per chi non ha ancora trovato la via. Le altre sei hanno la porta con l'insegna. */
const DOVE = {
  lume: 'Un fungo che fa luce, dove il bosco è più fitto.', aurora: 'Solo di notte: guarda dove il verde del cielo tocca la neve.', tunnel: 'Un occhio azzurro nel ghiaccio. Ci si entra.',
  cascata: 'La cascata gelata non è piena.', vecchia: 'Vecchie porte di legno, storte, che nessuno usa più.',
}
const TINTE = { telefono: '#f2b705', marmotta: '#a8641a', capovolto: '#2f7fd0', xilofono: '#3aa7d8', lanterne: '#ee6a1f', porta: '#1f6f8b', disco: '#19b79a', mammut: '#7a4a2b', gigante: '#6b7280', cometa: '#4a7df0', pupazzo: '#d8344a', cioccolata: '#b3382c' }
const PREMI = { vie: 150, percorsi: 100, sorprese: 200, incontri: 150 }, tempo = (t) => `${t.toFixed(1).replace('.', ',')} s`

export function segreti(io) {
  const R = io?.record ?? {}, visti = new Set(io?.segretiVisti ?? []), gente = io?.sfide?.gente ?? {}
  const voce = (id, trovato, nome, indizio, colore, meglio, figura) => ({ id, trovato, nuovo: trovato && !visti.has(id), nome: trovato ? nome : null, indizio, colore, meglio: trovato ? meglio ?? null : null, figura })
  const via = (V) => { const t = R[`segreto:${V.id}`]; return voce(V.id, !!t, V.nome, DOVE[V.id] ?? V.invito, V.colore, t && tempo(t), FIGURE[V.id]) }
  const gruppo = (id, nome, voci) => { const trovati = voci.filter((v) => v.trovato).length; return { id, nome, trovati, tutti: voci.length, completo: trovati === voci.length, premio: PREMI[id], voci } }
  const gruppi = [
    gruppo('vie', 'Vie nascoste', VIE.filter((V) => V.nascosta).map(via)),
    gruppo('percorsi', 'Percorsi segreti', VIE.filter((V) => !V.nascosta).map(via)),
    gruppo('sorprese', 'Sorprese', SORPRESE.map((s) => voce(s.id, !!R[`uovo:${s.id}`], s.nome, s.indizio, TINTE[s.id], null, FIGURE[s.id]))),
    gruppo('incontri', 'Incontri', [voce('yeti', !!R.yeti, 'Lo yeti', 'Orme enormi dal bordo della pista fino a un mucchio di neve che russa.', '#7fa8d8', R.yeti && `seminato ${R.yeti}×`, FIGURE.yeti),
      ...RIVALI.map((c) => { const g = gente[c.id] ?? {}, v = g.v || 0, p = g.p || 0; return voce(c.id, v > 0, c.nome, c.dopo ? 'Arriva solo quando li hai battuti tutti.' : v + p ? `${c.nome} vuole ancora batterti.` : 'Qualcuno ti si affianca e ti guarda. Accetta e vinci.', c.tinta, `${v}-${p}`, FIGURE.rivale) })]),
  ]
  const somma = (k) => gruppi.reduce((a, g) => a + g[k], 0)
  return { trovati: somma('trovati'), tutti: somma('tutti'), nuovi: gruppi.reduce((a, g) => a + g.voci.filter((v) => v.nuovo).length, 0), gruppi }
}

export function guardati(io) { io.segretiVisti = segreti(io).gruppi.flatMap((g) => g.voci.filter((v) => v.trovato).map((v) => v.id)) }

/** I gruppi appena completati, una volta sola: segna il premio come dato (poi va salvato). */
export function completati(io) { const R = io.record ??= {}; return segreti(io).gruppi.filter((g) => g.completo && !R[`tutti:${g.id}`]).map((g) => { R[`tutti:${g.id}`] = 1; return g }) }
