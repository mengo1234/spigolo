// La posa di base (palmo, abbraccio, faccia buffa) resta quella di AZIONI.
// Le due persone usano lo stesso istante per lo scatto e due tempi per la reazione.
import { AZIONI, B, liscio, vaga } from './movimenti.js'

const lente = {}, partner = {}
const fase = (t, a, b, d, e) => liscio(a, b, t) * (1 - liscio(d, e, t))

export function fotoRicordo(c, ora, m) {
  const chi = m.tiene ? c : m.vicino
  if (!chi || !m.vicino) return AZIONI.selfie(c, ora, m)
  // Una sequenza lunga e una corta. Lo sguardo anticipa il braccio.
  // Fra una foto e l'altra passa del tempo: il telefono sta giù, si guardano e chiacchierano. L'orologio degli scatti è di chi tiene il telefono.
  const F = chi.mente && (chi.mente.foto ??= { t: chi.s * 3, ora, ferma: 0 })
  if (F && F.ora !== ora) {
    const dt = Math.min(.2, Math.max(0, ora - F.ora)); F.ora = ora
    if (F.ferma > 0) F.ferma -= dt
    else { const a = F.t % 46, b = a + dt; F.t += dt; for (const k of [12, 22, 35, 46]) if (a < k && b >= k) { F.t -= b - k + .02; F.ferma = chi.mente.dado(9, 34); F.salta = true } }
    if (F.ferma <= 0 && F.salta) { F.salta = false; F.t += .04 }
  }
  const orologio = F ? F.t : ora + chi.s * 3, tempo = orologio % 46
  const giro = tempo < 12 ? 0 : tempo < 22 ? 1 : tempo < 35 ? 2 : 3
  const t = tempo - (giro === 0 ? 0 : giro === 1 ? 12 : giro === 2 ? 22 : 35)
  const tipo = (Math.floor(orologio / 46) + giro) % 3
  const tx = t - (m.tiene ? 0 : .19 + .08 * Math.cos(c.s))
  const su = fase(t, 1.03, 2.49, 4.65, 5.94)
  const posa = fase(tx, 1.8, 2.81, 4.52, 5.51)
  const mostra = fase(t, 5.28, 6.6, 8.32, 9.69)
  const sorriso = fase(tx, 2.25, 2.96, 4.4, 5.1)
  const risata = fase(tx, 6.74, 7.14, 7.91, 8.68)
  const cenno = fase(tx, .28, .58, .68, 1.1)
  // Prendiamo una sola posa della sequenza originale per tutto lo scatto.
  AZIONI.selfie(c, (tipo + .5 + .32 * Math.sin(ora * .81 + c.s)) / .26, m)
  const T = c.T, lato = m.tiene ? 1 : -1, j = m.tiene ? 0 : 1, braccio = j ? B.R : B.L
  if (F && F.ferma > 0) {
    const w = liscio(0, 1.2, F.ferma), turno = vaga(ora * .55, chi.s) * (m.tiene ? 1 : -1), parla = liscio(.08, .35, turno) * w
    T[B.ty] += 9 * w * vaga(ora * .4, c.s + 3); T[B.tz] += 4 * w * vaga(ora * .5, c.s); T[B.sy] += 6 * w * vaga(ora * .23, c.s + 1)
    if (c.mente) c.mente.voce = parla
  } else if (c.mente) c.mente.voce = 0
  const vicino = Math.hypot(m.vicino.x - c.x, m.vicino.z - c.z) < .85
  const gesto = vicino ? posa : 0
  // Il braccio libero si posa tra due scatti, la spalla segue il gomito.
  T[braccio] = .235 * lato * (1 - gesto) + T[braccio] * gesto
  T[braccio + 1] = (.94 + .04 * cenno) * (1 - gesto) + T[braccio + 1] * gesto
  T[braccio + 2] = .115 * (1 - gesto) + T[braccio + 2] * gesto + .115 * Math.sin(Math.PI * gesto)
  T[j ? B.mR : B.mL] *= gesto
  if (tipo === 0) {
    // Il palmo si gira verso la lente mentre la mano sale.
    const a = Math.PI * gesto
    c.palmo(j, lato * .35 * Math.sin(tx * 7) * gesto, -Math.cos(a), Math.sin(a) + .08, -lato * (1 - gesto), -.1, gesto)
    c.dita(j, .3 * (1 - gesto), .3 + .4 * gesto)
  }
  if (m.tiene) {
    const cerca = vaga(ora * 1.31, c.s) * (1 - posa)
    const scatto = fase(t, 3.64, 3.79, 3.83, 4.02)
    c.mano(1, -.175 - .125 * su + .245 * mostra + .035 * cerca, 1.18 + .52 * su + .195 * mostra - .035 * cenno, .302 + .218 * su + .073 * mostra + .032 * cerca)
    c.palmo(1, .08 + .07 * su, .95, .44 - .29 * su, .16 + .34 * su + .25 * mostra, .43 - .68 * su, -1)
    c.gomito(1, -1, -.9, .1 - .5 * (1 - su))
    c.dita(1, .55, .50 + .28 * scatto)
    T[B.spR] = 15 * su + 2 * mostra
    T[B.sy] = 9 * su + 5 * mostra
  }
  const peso = .012 * Math.sin(ora * 1.66 + c.s) + lato * (.03 * posa + .04 * mostra)
  T[B.bx] += peso
  T[B.sz] -= peso * 66
  T[B.sx] += (m.tiene ? 3 : 11) * mostra + 3.5 * cenno
  T[B.tz] = lato * (2 + 7 * posa + 5 * mostra)
  T[B.sorriso] = .18 + .79 * sorriso + .74 * risata
  T[B.stupore] *= posa
  T[B.bocca] = .03 + (tipo === 2 ? .56 : .14) * sorriso + (.28 + .15 * Math.sin(tx * 23)) * risata
  T[B.tx] += 3 * risata * Math.sin(tx * 17)
  if (F && c.mente?.voce > .02) { T[B.bocca] = Math.max(T[B.bocca], .42 * c.mente.voce * Math.abs(Math.sin(ora * 8.3 + c.s) * Math.sin(ora * 5.1))); T[B.tx] += 2.5 * c.mente.voce * Math.sin(ora * 3.1) }
  // La persona a fianco segue la mano che tiene davvero il telefono.
  chi.posa.punto(lente, 'R_Hand')
  m.vicino.posa.punto(partner, 'Head')
  const guarda = fase(tx, .77, 1.52, 8.1, 9.43)
  // Un solo bersaglio per occhi e testa. Una seconda chiamata a peso zero
  // azzerava la direzione degli occhi appena il compagno tornava a guardarti.
  const y = lente.y + .125 * chi.k
  if (!vicino) c.guarda(lente.x, y, lente.z, .75)
  else c.guarda(partner.x + (lente.x - partner.x) * guarda,
    partner.y + (y - partner.y) * guarda, partner.z + (lente.z - partner.z) * guarda)
}
