// Il campo dei Krampus per chi scia: i salti alzano la neve, i muri fermano, e nel villaggio non nasce niente che non sia suo.
// Solo conti, niente grafica: vale anche prima che le capanne siano montate. A piedi i muri veri li sente calpestio.js dalle maglie di `mondo.krampus`.
import { POSTI, SCALA, CENTRO, quotaPark, versoLocale, nelVillaggio, nelPark, nellaScala, sullaScala } from './krampus-posti.js'
import { CartelloKrampus } from './krampus-cartello.js'
export { nelVillaggio }

const SALTI = POSTI.rampe.filter((r) => r.tipo === 'salto'), { sin, cos, hypot, abs, min, max, atan2 } = Math
/** Rettangoli { x, z, giro, w, d } a metà misura; `salto` è la faccia sotto un ciglio: ferma chi arriva dal basso, non chi ci vola sopra. */
const CORPI = [
  ...POSTI.capanne.map((c) => ({ x: c.x, z: c.z, giro: c.giro, w: c.w / 2 + 0.15, d: c.d / 2 + 0.15 })),
  ...POSTI.altre.filter((c) => !c.vuoto).map((c) => ({ x: c.x, z: c.z, giro: c.giro, w: c.w ? c.w / 2 + 0.15 : c.r * 0.86, d: c.d ? c.d / 2 + 0.15 : c.r * 0.86 })),
  ...POSTI.villone.corpi,
  { ...POSTI.fuoco, w: 0.8, d: 0.8 }, { x: POSTI.tavolo.x, z: POSTI.tavolo.z, giro: POSTI.tavolo.giro, w: POSTI.tavolo.w / 2, d: 0.95 },
  { x: POSTI.attrezzi.x, z: POSTI.attrezzi.z, giro: POSTI.attrezzi.giro, w: 1.6, d: 0.3 },
  ...[0, 2].map((k) => { const [a, b] = POSTI.spalti.slice(k, k + 2); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, giro: a.giro, w: 1.6, d: 0.5 } }),
  ...SALTI.map((r) => ({ x: r.x + sin(r.giro) * 0.9, z: r.z + cos(r.giro) * 0.9, giro: r.giro, w: r.largo / 2 - 0.1, d: 0.25, salto: true })),
]
/** Gli stessi corpi sulla Scala dei Diavoli; `alto`: chi ci passa sopra non li sente. */
const CORPI_SCALA = [...SCALA.salti.map((r) => ({ ...sullaScala(r.s + 0.9), w: r.largo / 2 - 0.1, d: 0.25, salto: true })), ...SCALA.corpi.map(([s, l, w, d, alto]) => ({ ...sullaScala(s, l), w, d, alto }))]
/** Contro che cosa si va in (x, z): il punto da cui allontanarsi, o null. `sopra`: quanti metri sta sopra la neve chi passa. */
export function urtoCampo(x, z, sopra = 0) {
  if (!nelPark(x, z)) return null
  for (const c of nellaScala(x, z) ? CORPI_SCALA : CORPI) {
    if (abs(x - c.x) > 6 || abs(z - c.z) > 6 || c.salto && sopra > 0.5 || sopra > c.alto) continue; const [u, v] = versoLocale(c, x, z); if (abs(u) > c.w + 0.45 || abs(v) > c.d + 0.45) continue
    const a = c.w > c.d ? max(c.d - c.w, min(c.w - c.d, u)) : 0, b = c.w > c.d ? 0 : max(c.w - c.d, min(c.d - c.w, v)), s = sin(c.giro), k = cos(c.giro); return [c.x + a * k + b * s, c.z - a * s + b * k]
  }
  return null
}
/** I posti da tenere sgombri dai massi: [x, z, raggio]. */
export const SGOMBRI = [-75, -38, 0, 38, 75].map((d) => [CENTRO.x + d, CENTRO.z - 6, abs(d) > 60 ? 40 : 56]).concat([[209, 1252, 9], [184, 1358, 14], [300, 1290, 22], [322, 1268, 14], [209, 1361, 12], [248, 1342, 16], [241, 1355, 13], [229, 1353, 8]], Array.from({ length: 14 }, (_, k) => { const p = sullaScala(SCALA.da + 6 + k * 13.5); return [p.x, p.z, 13] }))

/** Chi va verso il ciglio di un salto: [salto, metri al ciglio, quanto è di lato]. */
const verso = (x, z, rotta, prima, largo) => { if (!nelPark(x, z)) return null; const alta = nellaScala(x, z); let m = null; for (const r of alta ? SCALA.salti : SALTI) { const tx = sin(r.giro), tz = cos(r.giro), dx = r.x - x, dz = r.z - z, a = dx * tx + dz * tz, l = dx * tz - dz * tx; if (a > -2 && a < (alta && prima < 45 ? 60 : prima) && abs(l) < (alta ? 7 : largo) && sin(rotta) * tx - cos(rotta) * tz > 0.6 && !(m?.[1] <= a)) { m = [r, a, l]; if (!alta) return m } } return m } // sulla Scala conta il ciglio più vicino
/** Passato l'ultimo ciglio della Scala il pendio porterebbe di lato: gli sci piatti vanno alla pista di sotto. */
const versoPista = (x, z, rotta) => { if (!nellaScala(x, z, 48, 16)) return null; const U = SCALA.uscita, dx = U.x - x, dz = U.z - z, L = hypot(dx, dz); return L < U.s - SCALA.salti.at(-1).s + 8 && L > 6 && (sin(rotta) * dx - cos(rotta) * dz) / L > 0.5 ? atan2(dx, -dz) : null }
/** Aggancia il campo alle sorprese e agli urti del mondo aperto. Si chiama una volta sola, appena nascono le sorprese (avventura.js). */
export function campoKrampus(mondo, S) {
  const quota = S.quota.bind(S), mira = S.mira.bind(S), davanti = S.davanti.bind(S), corridoio = S.corridoio.bind(S), urto = mondo.urto.bind(mondo)
  S.quota = (x, z) => quotaPark(x, z) || quota(x, z)
  S.mira = (x, z, rotta) => { const v = verso(x, z, rotta, 34, 4); if (!v) return versoPista(x, z, rotta) ?? mira(x, z, rotta); const [r] = v, a = v[1] - (nellaScala(x, z) ? 14 : 7); return atan2(r.x - sin(r.giro) * a - x, z - r.z + cos(r.giro) * a) } // sette metri più avanti (il doppio sulla Scala, che si fa forte), sull'asse
  S.davanti = (x, z, rotta) => verso(x, z, rotta, 45, 4)?.[1] ?? davanti(x, z, rotta)
  S.corridoio = (x, z, largo, rampe) => (!rampe && nelVillaggio(x, z)) || corridoio(x, z, largo, rampe)
  mondo.urto = (x, z) => { const d = mondo.tu; return (mondo.aPiedi ? null : urtoCampo(x, z, d?.y != null ? d.y - mondo.altezza(x, z) : 0)) ?? urto(x, z) }
  const battuto = mondo.battuto?.bind(mondo); mondo.battuto = (x, z) => (nellaScala(x, z) ? 1 : battuto?.(x, z) ?? 0) // la Scala è neve lavorata: niente farina fra un salto e l'altro
  const passo = S.passo?.bind(S), targa = S.targaKrampus = new CartelloKrampus(); if (passo) S.passo = (dt, d) => { if (!nellaScala(d.x, d.z)) targa.passo(dt, d.x, d.z) /* lassù non è il villaggio */; return passo(dt, d) } // la scritta in alto quando arrivi
  return S
}
