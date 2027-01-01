// Il lavoratore degli edifici: apre le trame dei muri, monta rifugi e isolati, calcola l'ombra negli angoli e, quando ci si
// avvicina, i pezzi fini. Alla pagina arrivano solo numeri pronti per la scheda grafica: lì non si calcola più niente.
import { costruisci, rifinisci } from './officina-case.js'
import { pezzi } from './pezzi.js'
import { FOGLI } from './disegni-misure.js'
import { magrezza, perOmbra, pronta, TELEFONO } from './magrezza.js'

const fatti = new Map() // quello che serve per i pezzi fini: commesse e volume, finché l'edificio è in giro
const manda = (o, liste) => postMessage(o, [...new Set(liste.map((a) => a.buffer))])
/** Il foglio grande, o quello piccolo se non c'è (senza rete i fogli da PC possono mancare). */
async function prendi(dove, n) {
  try { const r = await fetch(`${dove}${n}.webp`); if (r.ok) return await r.blob() } catch (e) { if (!dove.endsWith('2k/')) throw e }
  if (dove.endsWith('2k/')) return prendi(dove.slice(0, -3), n); throw new Error('manca ' + n)
}
async function trame(dove, lato) {
  const punti = async (n) => { // la prima riga di una texture è in basso
    const b = await createImageBitmap(await prendi(dove, n), { resizeWidth: lato, resizeHeight: lato, imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
    const c = new OffscreenCanvas(lato, lato), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close(); return new Uint8Array(x.getImageData(0, 0, lato, lato).data.buffer)
  }
  for (let k = 0; k < FOGLI.length; k++) { const [c, r] = await Promise.all([punti(FOGLI[k] + '_c'), punti(FOGLI[k] + '_r')]); manda({ che: 'trama', k, c, r }, [c, r]) }
}
/** Da lontano dell'edificio resta il corpo (gruppo 0): di quello si preparano gli elenchi corti. I Krampus hanno già la loro copia. */
const magra = (d) => (m) => { if (m.tipo === 'muratura' && !m.g && d.lavoro.tipo !== 'krampus') m.magri = magrezza(m.p, [[m.n, 4, 3, 127, 0.2], [m.c, 4, 4, 255, 0.3]], m.i); if (TELEFONO && !m.g) m.elencoOmbra = perOmbra(m.p, m.i); return m }
onmessage = async ({ data: d }) => {
  if (d.che === 'trame') return void trame(d.dove, d.lato).catch((e) => postMessage({ che: 'errore', testo: 'trame: ' + e.message }))
  if (d.che === 'butta') return void fatti.delete(d.id)
  try {
    if (d.che === 'monta') {
      const { maglie: grezze, commesse, voxel, suolo, ...resto } = costruisci(d.lavoro), { maglie, vol } = rifinisci({ maglie: grezze, voxel, suolo })
      fatti.set(d.id, { commesse, vol }); await pronta.catch(() => {}); maglie.forEach(magra(d)); manda({ che: 'monta', id: d.id, dati: { ...resto, maglie, box: vol.box } }, maglie.flatMap((m) => [m.p, m.n, m.u, m.c, m.s, m.i, ...(m.magri ?? []).map((q) => q[1]), ...(m.elencoOmbra ? [m.elencoOmbra] : [])]))
    } else if (d.che === 'fini') {
      const f = fatti.get(d.id), celle = f ? pezzi(f.commesse, f.vol.cielo, d.suolo) : []
      manda({ che: 'fini', id: d.id, celle }, celle.flatMap((m) => [m.p, m.n, m.u, m.c, m.s, m.i]))
    }
  } catch (e) { postMessage({ che: 'errore', id: d.id, testo: e.stack ?? String(e) }) }
}
