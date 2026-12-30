// Il lavoratore dei Krampus: monta i pezzi del villaggio e ne prepara le copie leggere, che chiedono qualche secondo l'una. Sta a parte per non far aspettare rifugi e case.
import { costruisci, rifinisci } from './officina-case.js'
import { snelle, pronta } from './krampus-snelle.js'
onmessage = ({ data: d }) => pronta.then(() => {
  const { maglie: grezze, commesse, voxel, suolo, ...resto } = costruisci(d.lavoro), { maglie, vol } = rifinisci({ maglie: grezze, voxel, suolo }); snelle(maglie, d.lavoro.id)
  const L = maglie.flatMap((m) => [m.p, m.n, m.u, m.c, m.s, m.i, ...(m.parti ?? []).map((q) => q.T), ...(m.lontana ? [m.lontana.T] : [])]); postMessage({ che: 'monta', id: d.id, dati: { ...resto, maglie, box: vol.box } }, [...new Set(L.map((a) => a.buffer))])
}).catch((e) => postMessage({ che: 'errore', id: d.id, testo: 'krampus: ' + (e.stack ?? e) }))
