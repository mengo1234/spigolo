// Le stesse svolte di tecnica.js, lo stesso tratto saldato davanti al corpo.
// Si sceglie quanto spazio prendere solo quando manca la prossima curva.
// Così posa, occhi di chi segue e previsione degli incroci vedono la stessa linea.
import { lato, tecnica } from './tecnica.js'

function solo(n) {
  return n.ruolo === 'scia' && n.stato === 'scia' && !n.tavola && !n.bimbo &&
    !n.gruppo && !n.classe && !n.serve && !n.soccorso && !n.aiuta && !n.recita &&
    !n.attore && !n.azione && !n.diverbio && !n.giu && !n.finito && !n.posto &&
    !(n.conTe > 0 || n.fuga > 0 || n.blend > 0)
}

// Si controlla il nastro da attraversare anche alla prima apparizione,
// quando il cervello non ha ancora esaminato la scuola e i caduti.
// Una volta che una svolta è prevista, se arriva qualcuno si frena e si
// schiva normalmente. Ridisegnarla a metà sposterebbe gli sci di colpo.
function spazio(n, G, s) {
  if (n.scolari || n.aLargo || n.davanti?.vivo || n.prudente > 0 ||
      n.tieni > 0 || n.sbilancia > 0 || n.ferma_ > 0 || n.contatto > 0) return 0
  const Q = n.q, fine = Math.max(s, n.s) + (n.liv ? 56 : 40)
  if (fine > Q.lunga || n.meta && n.meta.s < fine) return 0
  let m = Q.mezza(fine)
  for (let t = n.s; t < fine; t += 8) m = Math.min(m, Q.mezza(t))
  const utile = m - 2 - Math.max(Math.abs(n.linea || 0), Math.abs(n.scarto || 0))
  if (utile < 5) return 0
  const [x, z, tx, tz] = Q.qui(n.s, []), L = G.lista, T = G.perTerra
  for (let i = -1; i < L.length + (T?.length || 0); i++) {
    const o = i < 0 ? G.d : i < L.length ? L[i] : T[i - L.length]
    if (!o || o === n || (i >= 0 && !o.vivo)) continue
    const dx = o.x - x, dz = o.z - z, a = dx * tx + dz * tz
    if (a < (i < 0 ? -10 : -4) || a > fine - n.s) continue
    if (Math.abs(dx * tz - dz * tx) < (o.classe ? Math.max(m + 3, 22) : m + 3)) return 0
  }
  return utile
}

export function latoSolitario(n, G, s) {
  const L = n.svolte
  if (L && L.q === n.q && s >= L[0].a - 90 && s < L[L.length - 1].a) return lato(n, G, s)
  const { tipo, liv, amp, onda } = n
  const largo = liv === 0 && tipo === 'imbranato', taglia = liv === 2 && tipo === 'velocista'
  if (!(largo || taglia || liv === 0 && tipo === 'prudente' || liv === 2 && tipo === 'esperto') ||
      !solo(n) || !amp || !onda) return lato(n, G, s)
  const m = largo || taglia ? spazio(n, G, s) : 0
  if ((largo || taglia) && !m) return lato(n, G, s)

  const T = tecnica(n)
  // Variare il passo della singola tecnica conserva il piede preferito,
  // l'estro e il seme individuale di ogni svolta. Restano i limiti di
  // accelerazione laterale, pendenza e larghezza di nuova() in tecnica.js.
  try {
    if (largo) {
      n.amp = Math.min(m * .88, 12, amp * 1.85) / T.amp
      n.onda = onda * 1.38
      n.tec = { ...T, diag: .24 + T.diag * .4, tondo: T.tondo - .14 }
    } else if (taglia) {
      n.amp = Math.min(m * .8, 10, amp * 4.5) / T.amp
      n.onda = onda * .66
      n.tec = { ...T, diag: .76 + .2 * T.nervi, tondo: T.tondo - .38 }
    } else if (liv === 2) { // esperto, serie serrate di cortoraggio
      n.amp = amp * .48
      n.onda = onda * .62
      n.tec = { ...T, diag: T.diag * .1 }
    } else { // prudente, frena alla chiusura mantenendo il proprio corridoio
      n.amp = amp * .41
      n.onda = onda * .77
      n.tec = { ...T, diag: T.diag * .12, frena: .55 + .3 * T.frena }
    }
    return lato(n, G, s)
  } finally {
    n.amp = amp
    n.onda = onda
    n.tec = T
  }
}

// Solo un tetto al desiderio di velocità, a monte di terreno, frenata,
// previsione di Cervello e raccordo dell'accelerazione.
export function passoSolitario(n, G, d, dt, cede) {
  if ((n.tipo !== 'imbranato' && n.tipo !== 'velocista') || !solo(n)) return cede
  if (n.tipo === 'imbranato' && n.liv === 0) return Math.min(cede, 2.15 + .63 * tecnica(n).nervi)
  if (n.liv !== 2) return cede
  if (n.scolari || n.aLargo || n.prudente > 0 || n.davanti?.giu) return Math.min(cede, 6)
  if (n.davanti?.vivo || d && (d.x - n.x) ** 2 + (d.z - n.z) ** 2 < 18 ** 2) return Math.min(cede, 9)
  return cede
}
