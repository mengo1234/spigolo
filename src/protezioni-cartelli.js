// Protezioni apribili della segnaletica. Le misure sono in metri e la faccia di lettura guarda +Z.
// Corpo, cinghie e ferramenta condividono la stessa sezione, anche sui piedi che seguono il pendio.
import { TINTA } from './sostanze.js'

const giro = 2 * Math.PI
const { sin, cos } = Math
const inviluppo = (a, forma) => (1 - 2 * forma * (sin(a) * cos(a)) ** 2) ** -0.25

export function piede(B, {
  r = 0.03, alto = 1.45, x = 0, z = 0, largo = r + 0.07, quadro = false,
  colore = '#ffffff', segni = TINTA, terra = 0
} = {}) {
  const fine = B.grado > 1, n = [8, 12, 16][B.grado], ampio = largo > 0.14
  const forma = ampio ? 1 : 0.64, fase = x * 1.7 + alto, presa = ampio ? 0.009 : 0.006
  const su = { segni: terra }, lato = (a) => inviluppo(a, forma)
  const collo = (a) => quadro ? r * 0.97 * inviluppo(a, 1) : r * [0.85, 0.90, 0.95][B.grado]
  const punto = (a, y, d) => [x + sin(a) * d, y, z + cos(a) * d]
  const sezione = (a, h, dr, piega = 0) => {
    const s = sin(a * 3 + fase + h * 6), t = sin(a * 5 + h * 11)
    const d = largo + dr + piega * (0.004 * s + 0.003 * t)
    return punto(a, h + 0.006 * cos(a + fase) + piega * 0.011 * s, d * lato(a))
  }
  // Sotto le fibbie si stringe la schiuma. Fra una cinghia e l'altra rimane un bordino saldato.
  const spalla = alto - 0.034, mezzo = alto / 2, fasce = [alto * 0.22, alto * 0.78]
  const pelle = [[-0.3, -0.004]]
  for (const [i, h] of fasce.entries()) {
    if (fine) pelle.push([h - 0.065, 0.003, 1], [h - 0.032, 0.001, 0.35])
    if (B.grado) pelle.push([h - 0.019, -presa], [h + 0.019, -presa])
    if (fine) pelle.push([h + 0.032, 0.002, 0.5], [h + 0.075, 0.004, 1])
    if (!i) {
      if (fine) pelle.push([mezzo - 0.027, 0.002, 1], [mezzo - 0.007, -0.005], [mezzo, -0.001], [mezzo + 0.007, -0.005])
      pelle.push([mezzo + 0.03, 0.003, 0.8])
    }
  }
  pelle.push([spalla, -0.002, 0.35], [alto - 0.007, -0.017])
  const tessuto = () => B.con(colore, 'materasso', 0.3, { segni: segni | terra })
  tessuto().griglia(n, pelle.length, (u, v) => {
    const a = u * giro, anello = pelle[Math.round(v * pelle.length)]
    return anello ? sezione(a, ...anello) : punto(a, alto - 0.012, collo(a))
  }, { giro: true, uv: (u, v) => [u * giro * largo, pelle[Math.round(v * pelle.length)]?.[0] ?? alto] })
  if (!B.grado) return

  for (const h of fasce) {
    const strati = fine ? [[-0.022, -0.001], [-0.019, 0.005], [0.019, 0.005], [0.022, -0.001]] : [[-0.022, 0.005], [0.022, 0.005]]
    B.con('#252831', 'tessuto', 0, su).griglia(n, strati.length - 1, (u, v) => {
      const [dh, dr] = strati[Math.round(v * (strati.length - 1))]
      return sezione(u * giro, h + dh, dr - presa)
    }, { giro: true, metri: [giro * largo, 0.044] })
    if (!fine) continue
    // Fibbia a scorrimento sul dorso, al riparo dal lato pista.
    const [cx, cy, cz] = sezione(Math.PI, h, 0.005 - presa)
    B.qui([cx, cy, cz], [], () => {
      B.con('#939ba1', 'zinco', 0.15, su)
      for (const s of [-1, 1]) {
        B.scatola([0.065, 0.006, 0.008], [0, s * 0.021, -0.006], null, 0)
        B.scatola([0.006, 0.041, 0.009], [s * 0.029, 0, -0.005], null, 0)
      }
      B.scatola([0.009, 0.042, 0.01], [0, 0, -0.005], null, 0)
      // Il nastro risale sopra il traversino e si ripiega sotto il passante.
      B.con('#3c4148', 'tessuto', 0, su).scatola([0.045, 0.035, 0.005], [0.012, 0, -0.01], [0, 0.18, 0], 0.001)
      B.con('#151923', 'gomma', 0.06, su).scatola([0.012, 0.044, 0.015], [0.039, 0, -0.004], null, 0.002)
    })
  }
  if (fine) {
    // Sormonto verticale della fodera. Si ferma sotto le due cinghie.
    const righe = pelle.slice(0, -1), a = Math.PI + giro / n
    tessuto().griglia(2, righe.length - 1, (u, v) => {
      const [y, dr, piega] = righe[Math.round(v * (righe.length - 1))]
      return sezione(a + (u - 0.5) * 0.017 / largo, y, dr + (u === 0.5 ? 0.004 : -0.003), piega)
    }, { metri: [0.017, alto + 0.3] })
  }

  // La neve arriva sotto il palo, poi si gonfia sul lato riparato e ricade oltre lo spigolo.
  B.con('#eef2f9', 'neve', 0, su).griglia(n, fine ? 5 : 3, (u, v) => {
    const a = u * giro, d = largo * lato(a), inizio = collo(a)
    const carico = 0.028 + 0.012 * cos(a + fase) + 0.006 * sin(3 * a) + 0.003 * sin(7 * a + fase)
    if (!v) return sezione(a, spalla - carico * 0.42, -0.018)
    if (v < 0.4) return punto(a, alto - carico * 0.73, d + 0.004)
    if (v === 1) return punto(a, alto + carico * 0.45, inizio)
    const q = (v - 0.4) / 0.6
    return punto(a, alto + carico * (0.56 + 0.44 * sin(q * Math.PI)), d - 0.006 - (d - inizio - 0.006) * q)
  }, { giro: true, metri: [giro * largo, largo] })
}

/** Guida di lamiera piegata. Le ali dell'omega poggiano sul cartello, il dorso sul collare. */
export function guida(B, y, w, z, r, pali = [0]) {
  if (!B.grado) return
  const grande = pali.length === 2, t = grande ? 0.032 : 0.018
  const davanti = z - 0.0055, dorso = r + 0.003, d = davanti - dorso
  B.con('#b4babf', 'zinco', 0.25)
  if (B.grado > 1) {
    // Le due pelli sono sfalsate di 2 mm. Le sezioni di taglio restano aperte al centro.
    const costa = [[d - 0.002, -t, d, -t], [d - 0.002, -0.65 * t, d, -0.53 * t],
      [0.002, -0.55 * t, 0.004, -0.43 * t], [0, -0.4 * t, 0.002, -0.32 * t]]
    const profilo = [...costa, ...costa.slice().reverse().map(([a,b,c,e]) => [a,-b,c,-e])]
    const estremi = (i, faccia) => profilo[i].slice(2 * faccia)
    for (const faccia of [0, 1]) {
      // Una normale distinta su ciascuna piega, anche sul profilo lungo quattro metri.
      for (let i = 0; i < profilo.length - 1; i++) {
        const [a,b] = estremi(i, faccia), [c,e] = estremi(i + 1, faccia)
        B.griglia(1, 1, (u, v) => [w * (u - 0.5), y + (v ? e : b), dorso + (v ? c : a)],
          { rovescia: !faccia, metri: [w, Math.hypot(e - b, c - a)] })
      }
      B.griglia(1, profilo.length - 1, (u, v) => {
        const [a,b] = estremi(Math.round(v * (profilo.length - 1)), u)
        return [w * (faccia - 0.5), y + b, dorso + a]
      }, { rovescia: !!faccia, metri: [0.002, 2 * t] })
      B.griglia(1, 1, (u, v) => [w * (u - 0.5), y + (faccia ? t : -t), davanti - 0.002 * (1 - v)],
        { rovescia: !!faccia, metri: [w, 0.002] })
    }
  } else B.scatola([w, 1.4 * t, d], [0, y, dorso + d / 2], null, 0)
  // Le due alette di ogni collare raggiungono il dorso, anche sui pannelli a due montanti.
  for (const x of pali) {
    for (const l of [-1, 1]) B.scatola([0.021, 0.024, dorso - 0.016], [x + l * (r + 0.012), y, (dorso + 0.02) / 2], null, 0)
    B.fascetta(y, r, x, 0)
  }
  if (!grande && B.grado > 1) for (const l of [-1, 1]) {
    B.con('#d5d8da', 'alluminio').tornio([[0.0085, 0], [0.007, 0.0055], [0, 0.0065]], 8, [l * w * 0.42, y, z + 0.0055], [Math.PI / 2, 0, 0])
  }
}
