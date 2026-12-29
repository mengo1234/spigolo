// Il campo dei Krampus per chi scia: i salti alzano la neve, i muri fermano, e nel villaggio non nasce niente che non sia suo.
// Solo conti, niente grafica: vale anche prima che le capanne siano montate. A piedi i muri veri li sente calpestio.js dalle maglie di `mondo.krampus`.
import { POSTI, CENTRO, quotaPark, versoLocale, nelVillaggio } from './krampus-posti.js'
import { CartelloKrampus } from './krampus-cartello.js'
export { nelVillaggio }

const SALTI = POSTI.rampe.filter((r) => r.tipo === 'salto'), { sin, cos, hypot, abs, min, max, atan2 } = Math
/** Rettangoli { x, z, giro, w, d } a metà misura; `salto` è la faccia sotto un ciglio: ferma chi arriva dal basso, non chi ci vola sopra. */
const CORPI = [
  ...POSTI.capanne.map((c) => ({ x: c.x, z: c.z, giro: c.giro, w: c.w / 2 + 0.15, d: c.d / 2 + 0.15 })),
  ...POSTI.altre.filter((c) => !c.vuoto).map((c) => ({ x: c.x, z: c.z, giro: c.giro, w: c.w ? c.w / 2 + 0.15 : c.r * 0.86, d: c.d ? c.d / 2 + 0.15 : c.r * 0.86 })),
  { ...POSTI.fuoco, w: 0.8, d: 0.8 }, { x: POSTI.tavolo.x, z: POSTI.tavolo.z, giro: POSTI.tavolo.giro, w: POSTI.tavolo.w / 2, d: 0.95 },
  { x: POSTI.attrezzi.x, z: POSTI.attrezzi.z, giro: POSTI.attrezzi.giro, w: 1.6, d: 0.3 },
  ...[0, 2].map((k) => { const [a, b] = POSTI.spalti.slice(k, k + 2); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, giro: a.giro, w: 1.6, d: 0.5 } }),
  ...SALTI.map((r) => ({ x: r.x + sin(r.giro) * 0.9, z: r.z + cos(r.giro) * 0.9, giro: r.giro, w: r.largo / 2 - 0.1, d: 0.25, salto: true })),
]
/** Contro che cosa si va in (x, z): il punto da cui allontanarsi, o null. `sopra`: quanti metri sta sopra la neve chi passa. */
export function urtoCampo(x, z, sopra = 0) {
  if (abs(x - CENTRO.x) > 100 || abs(z - CENTRO.z) > 75) return null
  for (const c of CORPI) {
    if (abs(x - c.x) > 6 || abs(z - c.z) > 6 || c.salto && sopra > 0.5) continue; const [u, v] = versoLocale(c, x, z); if (abs(u) > c.w + 0.45 || abs(v) > c.d + 0.45) continue
    const a = c.w > c.d ? max(c.d - c.w, min(c.w - c.d, u)) : 0, b = c.w > c.d ? 0 : max(c.w - c.d, min(c.d - c.w, v)), s = sin(c.giro), k = cos(c.giro); return [c.x + a * k + b * s, c.z - a * s + b * k]
  }
  return null
}
/** I posti da tenere sgombri dai massi: [x, z, raggio]. */
export const SGOMBRI = [-75, -38, 0, 38, 75].map((d) => [CENTRO.x + d, CENTRO.z - 6, abs(d) > 60 ? 40 : 56]).concat([[209, 1252, 9], [184, 1358, 14], [300, 1290, 22], [322, 1268, 14], [209, 1361, 12], [248, 1342, 16], [241, 1355, 13], [229, 1353, 8]])

/** Chi va verso il ciglio di un salto: [salto, metri al ciglio, quanto è di lato]. */
const verso = (x, z, rotta, prima, largo) => { if (abs(x - CENTRO.x) > 100 || abs(z - CENTRO.z) > 75) return null; for (const r of SALTI) { const tx = sin(r.giro), tz = cos(r.giro), dx = r.x - x, dz = r.z - z, a = dx * tx + dz * tz, l = dx * tz - dz * tx; if (a > -2 && a < prima && abs(l) < largo && sin(rotta) * tx - cos(rotta) * tz > 0.6) return [r, a, l] } return null }
/** Aggancia il campo alle sorprese e agli urti del mondo aperto. Si chiama una volta sola, appena nascono le sorprese (avventura.js). */
export function campoKrampus(mondo, S) {
  const quota = S.quota.bind(S), mira = S.mira.bind(S), davanti = S.davanti.bind(S), corridoio = S.corridoio.bind(S), urto = mondo.urto.bind(mondo)
  S.quota = (x, z) => quotaPark(x, z) || quota(x, z)
  S.mira = (x, z, rotta) => { const v = verso(x, z, rotta, 34, 4); if (!v) return mira(x, z, rotta); const [r] = v, a = v[1] - 7; return atan2(r.x - sin(r.giro) * a - x, z - r.z + cos(r.giro) * a) } // sette metri più avanti, sull'asse
  S.davanti = (x, z, rotta) => verso(x, z, rotta, 45, 4)?.[1] ?? davanti(x, z, rotta)
  S.corridoio = (x, z, largo, rampe) => (!rampe && nelVillaggio(x, z)) || corridoio(x, z, largo, rampe)
  mondo.urto = (x, z) => { const d = mondo.tu; return (mondo.aPiedi ? null : urtoCampo(x, z, d?.y != null ? d.y - mondo.altezza(x, z) : 0)) ?? urto(x, z) }
  const passo = S.passo?.bind(S), targa = S.targaKrampus = new CartelloKrampus(); if (passo) S.passo = (dt, d) => { targa.passo(dt, d.x, d.z); return passo(dt, d) } // la scritta in alto quando arrivi
  return S
}
