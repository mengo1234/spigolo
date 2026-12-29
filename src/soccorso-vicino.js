// Chi si inginocchia accanto a chi è caduto (la gente dei rifugi). Il ferito è steso come l'ha lasciato la caduta (cadere.js): qui si legge dov'è il petto,
// da che parte arrivare, e dove vanno le mani. Prima ci si fermava a 75 cm da un punto qualunque del corpo e le mani premevano l'aria.
const AS = 0, AD = 1, SS = 3, SD = 4, TE = 5, P0 = {}, BR = [{ l: 'L' }, { l: 'R' }], limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, frac = (x) => x - Math.floor(x)
/** Il corpo steso, nel sistema del gruppo: petto, testa, le due spalle e l'asse dalle anche alle spalle. null se non è (ancora) a terra. */
export function steso(q, o = {}) {
  const p = q?.cade?.p; if (!p) return null; const v = (i, j) => p[i * 3 + j], m = (a, b, j) => (v(a, j) + v(b, j)) / 2, ax = m(SS, SD, 0) - m(AS, AD, 0), az = m(SS, SD, 2) - m(AS, AD, 2), l = Math.hypot(ax, az) || 1
  o.ax = ax / l; o.az = az / l; o.x = m(SS, SD, 0) * .72 + m(AS, AD, 0) * .28; o.y = m(SS, SD, 1) * .72 + m(AS, AD, 1) * .28; o.z = m(SS, SD, 2) * .72 + m(AS, AD, 2) * .28
  o.s = [SS, SD].map((i) => [v(i, 0), v(i, 1), v(i, 2)]); o.t = [v(TE, 0), v(TE, 1), v(TE, 2)]; o.k = q.k; return o
}
/** Dove mettere le ginocchia: di fianco al petto, dalla parte da cui si arriva (scelta una volta, resta in m.lato). */
export function accanto(q, c, m, o = {}) {
  const F = steso(q, (m.steso ??= {})); if (!F) return null; m.lato ??= (c.x - F.x) * F.az - (c.z - F.z) * F.ax > 0 ? 1 : -1
  const d = .31 * F.k + .28 * c.k, x = F.az * m.lato, z = -F.ax * m.lato; o.x = F.x + x * d - F.ax * .06 * F.k; o.z = F.z + z * d - F.az * .06 * F.k; o.giro = Math.atan2(F.x + F.ax * .10 - o.x, F.z + F.az * .10 - o.z); q.cade.posto = o; return o
}
/** Mani, busto e testa di chi è in ginocchio lì accanto. B: i canali di movimenti.js. Quattro momenti: scuote la spalla, ascolta il respiro, chiama, riprova. */
export function mani(c, t, m, B, F = steso(m.ferito, (m.steso ??= {}))) {
  if (!F) return false; const T = c.T, u = frac(t / 9 + c.s), scuote = liscio(.03, .07, u) * (1 - liscio(.24, .30, u)) + liscio(.80, .84, u) * (1 - liscio(.95, .99, u)), ascolta = liscio(.30, .38, u) * (1 - liscio(.52, .58, u)), chiama = liscio(.58, .64, u) * (1 - liscio(.74, .80, u)), onda = Math.sin(t * 9.5) * scuote
  // Il bersaglio è il polso. Il centro del guanto si trova circa 8 cm più avanti.
  const loc = (q, su) => { const p = c.locale(P0, q[0], q[1], q[2]); return [p.x, p.y + su / c.k, p.z] }, schiena = m.ferito.cade.prono ? 0 : 1, altezzaSpalla = (.11 + .009 * schiena) * F.k, a = loc(F.s[0], altezzaSpalla), b = loc(F.s[1], altezzaSpalla), petto = loc([F.x, F.y, F.z], (.175 + .07 * schiena) * F.k), testa = loc(F.t, .10 * F.k), capo = testa[0] > petto[0] ? 0 : 1, resto = 1 - capo // la testa gli sta a sinistra (0) o a destra (1)
  const vicina = a[2] < b[2] ? a : b, porta = (i, p, x, y, z) => { const s = i ? -1 : 1; c.mano(i, p[0] + x, p[1] + y, p[2] + z, 1); c.palmo(i, -s * .25, -.12, .95, 0, -1, -.05); c.dita(i, .30, .25); c.gomito(i, s, -.15, -.55) }
  porta(capo, vicina, 0, .003 * Math.abs(onda), -.078 + .009 * onda); porta(resto, petto, (petto[0] - vicina[0]) * .35, .006 * Math.sin(t * 1.9), -.13)
  // si china finché le braccia ci arrivano; per ascoltare va giù con l'orecchio verso la bocca, per chiamare si raddrizza e si guarda attorno
  // Anche durante il richiamo mantiene il peso sul ginocchio e l'altra
  // mano sul busto. L'oscillazione da in piedi farebbe cedere il fianco.
  T[B.by] -= .052; T[B.bx] *= .12; T[B.bry] *= .1; T[B.brz] *= .1
  T[B.sx] = 72 + 3 * ascolta - 9 * chiama + 1.4 * onda; T[B.brx] = 35 - 4 * chiama
  T[B.spL] = T[B.spR] = -6; T[B.sy] = (capo ? -1 : 1) * (6 + 12 * ascolta) * -1; c.guarda(F.t[0], F.t[1], F.t[2], .85 * (1 - chiama)); T[B.tz] = (capo ? 1 : -1) * 20 * ascolta
  T[B.stupore] = .6; T[B.broncio] = .8 - .3 * chiama; T[B.sorriso] = 0; T[B.bocca] = Math.max(.08, (.18 + .42 * Math.abs(Math.sin(t * 8.3))) * Math.max(scuote * .8, chiama))
  // Il busto resta chino per tenere la mano sul petto: per chiamare alza la testa, altrimenti griderebbe verso terra.
  if (chiama > 0) { const i = capo, s = i ? -1 : 1, o = i ? B.R : B.L, L = [s * (.34 + .07 * Math.sin(t * 7)), 1.34, .24, s, -.6, -.2, s * .1, .95, .2, 0, -.1, 1, .1, .1]; for (let j = 0; j < 14; j++) T[o + j] += (L[j] - T[o + j]) * chiama; T[B.ty] += (55 * Math.sin(t * .9 + c.s * 5) - T[B.ty]) * chiama; T[B.tx] += (-50 - T[B.tx]) * chiama }
  return true
}
/** Il ferito si sta rialzando: chi gli sta accanto lo regge per il braccio, piegandosi con lui. Dopo AZIONI.sta. */
export function sostiene(c, q, B) {
  const T = c.T, d = (o) => { q.posa.punto(o, o.l + '_UpperArm', 0, -.10, 0); return Math.hypot(o.x - c.x, o.z - c.z) }, a = d(BR[0]) < d(BR[1]) ? BR[0] : BR[1], p = c.locale(P0, a.x, a.y, a.z), lontano = Math.hypot(p.x, p.z), w = 1 - liscio(.62, .85, lontano); T[B.sorriso] = 0; T[B.broncio] = .4
  if (w > .01) { const giu = (1 - liscio(.55, 1.25, p.y)); T[B.sx] = 8 + 30 * giu; T[B.by] = -.16 * giu; for (const i of [0, 1]) { const s = i ? -1 : 1, o = i ? B.R : B.L, L = [p.x + s * .075, Math.max(.42, p.y - .02 - .05 * i), p.z - .07, s, -.4, -.4, -s * .35, .25, .85, -s, 0, -.1, .45, .35]; for (let j = 0; j < 14; j++) T[o + j] += (L[j] - T[o + j]) * w } }
  c.guarda(q.x, q.y + 1, q.z, .7)
}
