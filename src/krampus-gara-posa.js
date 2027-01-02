// Come sta sugli sci chi ti fa la gara (krampus-gara.js): accucciato con le mani davanti quando spinge, la testa che si volta a cercarti, i gesti fatti senza smettere di sciare.
import { arto, piu, verso, gobba } from './krampus-attrezzi.js'
const { sin, cos, min, max, abs, PI, atan2, hypot } = Math, DUE = [0, 1]

/** Il braccio i e il corpo, mentre scia: u secondi, k quanto conta, D quanto dura. */
const FA = {
  /** La sfida, che si deve leggere dalla sagoma: il braccio steso verso di te (tu!), poi alto sopra le corna, poi giù deciso verso valle (giù di lì!). */
  sfida(c, i, u, k, D) {
    const r = D / 2.1, a = gobba(0, .2, .62, .85, u / r), b = gobba(.62, .88, 1.08, 1.26, u / r), g = gobba(1.06, 1.24, 2, 2.3, u / r), t = .05 * sin(u * 13) * a
    arto(c, i, k * a, [.78 + t, 1.52, .16], [1, .1, .25], [0, -1, 0], .55, [.4, -.5, -.6]); arto(c, i, k * b, [.26, 2.02, .02], [0, 1, .1], [-1, 0, 0], .9, [1, .2, -.2]); arto(c, i, k * g, [.20, 1.34, .78], [-.05, -.2, 1], [-1, 0, 0], .6, [1, -.3, -.3])
    arto(c, 1 - i, k * .85, [.34, 1.06, .02], [-.5, -.6, .4], [0, -.2, -1], .8, [1, .1, -.6]); piu(c, k, { sx: -6 * a - 20 * b + 20 * g, tx: 3 * a - 6 * b - 10 * g, tz: (i ? 1 : -1) * 7 * a, ginocchia: -.05 * b + .09 * g }); verso(c, k, { bocca: .65 * max(b, g), broncio: .3 })
  },
  /** Ci sono bambini: le mani aperte che abbassano l'aria, piano. */
  piano(c, i, u, k) { const w = sin(u * 6.5); for (const j of DUE) arto(c, j, k, [.52, 1.16 + .10 * w, .34], [.3, 0, 1], [0, -1, 0], .05, [1, -.2, -.4]); piu(c, k, { sx: -14, tx: 4 + 3 * w }); verso(c, k, { broncio: 0 }) },
  /** Ti è passato davanti: pugno in aria. */
  pugno(c, i, u, k) { const w = sin(u * 12); arto(c, i, k, [.34, 1.74 + .10 * w, .10], [.05, 1, .15], [-.3, 0, 1], .95, [1, -.3, .1]); piu(c, k, { sx: -10, tz: (i ? 1 : -1) * 6, tx: -5 }); verso(c, k, { bocca: .6, broncio: .2 }) },
  /** L'hai passato: il pugno te lo agita dietro. */
  rabbia(c, i, u, k) { const w = sin(u * 15); arto(c, i, k, [.50, 1.66 + .09 * w, .30], [0, 1, .2], [-.4, .1, .9], .95, [1, -.5, -.3]); piu(c, k, { sx: -5, tz: 7 * sin(u * 9) }); verso(c, k, { broncio: 1, bocca: .55 }) },
  /** Dai, vieni: il braccio gira largo in avanti. */
  vieni(c, i, u, k) { const a = u * 6.2; arto(c, i, k, [.50, 1.40 + .22 * cos(a), .08 + .28 * sin(a)], [.2, .4 + .5 * cos(a), .6], [0, -1, .2], .1, [1, -.3, -.4]); piu(c, k, { sx: -12, sy: (i ? -1 : 1) * 10 }) },
  /** Non gli va: scuote la testa e lascia perdere. */
  no(c, i, u, k) { piu(c, k, { ty: 20 * sin(u * 9), sx: -5 }) },
  /** Ha vinto: dritto, tutte e due le braccia in alto, e le corna che dondolano. */
  vince(c, i, u, k) { const w = sin(u * 7); for (const j of DUE) arto(c, j, k, [.42, 1.72 + .06 * w * (j ? -1 : 1), .04], [.25, 1, .05], [0, .2, 1], .9, [1, -.2, 0]); piu(c, k, { sx: -20, tx: -6, tz: 11 * w, sz: 5 * w }); verso(c, k, { bocca: .7, broncio: 0 }) },
  /** Ha perso: le mani cadono, la testa giù, e un colpo sulla coscia. */
  perde(c, i, u, k) { const q = gobba(.55, .68, .75, 1.1, u); for (const j of DUE) arto(c, j, k, [.34, .80 - .06 * q + (j === i ? .16 * gobba(.25, .5, .55, .66, u) : 0), .22], [.1, -.9, .4], [-1, 0, 0], .5, [1, -.3, -.5]); piu(c, k, { tx: 22, tz: 9 * sin(u * 5) * (1 - q), sx: 4 + 6 * q }); verso(c, k, { broncio: 1 }) },
  /** Si è perso: la mano sopra gli occhi, la testa che gira da una parte e dall'altra. */
  cerca(c, i, u, k) { const g = 46 * sin(u * 1.5) * min(1, u); arto(c, i, k, [.17, 1.82, .22], [-.9, .1, .15], [0, -1, .15], .1, [1, .1, -.1], 0); piu(c, k, { sx: -16, tx: 2, sy: g * .4, ty: g * .6, ginocchia: -.05 }) },
  /** Ti ha visto: fa finta di niente, si gratta sotto le corna e guarda le montagne. */
  niente(c, i, u, k) { const w = sin(u * 17) * gobba(.5, .7, 1.9, 2.2, u); arto(c, i, k, [.20, 1.74 + .025 * w, .02], [-.8, .4, -.2], [-.2, -.6, -.6], .55, [1, .35, 0]); piu(c, k, { sx: -15, tx: -9, tz: (i ? -1 : 1) * 9, ty: (i ? 1 : -1) * 20 }); verso(c, k, { bocca: .25, broncio: 0 }) },
  /** Va bene, vengo: due colpi di testa. */
  cenno(c, i, u, k) { piu(c, k, { tx: 15 * sin(max(0, u - .25) * 9), sx: -9 }) },
  /** Aspettami: un braccio su, largo, che sventola. */
  aspetta(c, i, u, k) { const w = sin(u * 9); arto(c, i, k, [.38 + .22 * w, 1.80, .06], [.45 * w, 1, .1], [0, 0, 1], 0, [1, -.2, 0]); piu(c, k, { sx: -16, tz: 5 * w }); verso(c, k, { bocca: .6 }) },
  /** Ho capito dove sono, grazie: la mano sul petto e un mezzo inchino, poi la strada. */
  grazie(c, i, u, k) { const a = gobba(0, .1, 1.35, 1.7, u), b = gobba(1.5, 1.9, 2.9, 3, u), q = gobba(.5, .8, 1.1, 1.4, u); arto(c, i, k * a, [-.02, 1.40, .20], [-1, .1, .1], [0, 0, -1], .15, [1, -.5, -.1]); arto(c, i, k * b, [.40, 1.84, .04], [.1, 1, .1], [0, 0, 1], .1, [1, -.2, 0]) /* il braccio alto si vede anche di spalle */; piu(c, k, { sx: -12 + 24 * q, tx: 14 * q }); verso(c, k, { broncio: 0, sorriso: .6 }) },
  /** Sei per terra: si china, la mano tesa col palmo in su, e ogni tanto fa segno di alzarsi. */
  mano(c, i, u, k) { const w = gobba(.9, 1.1, 2.1, 2.4, u), a = sin(max(0, u - 1) * 10) * w; arto(c, i, k, [.24, 1.14 + .10 * a + .10 * w, .76], [.05, .1 + .5 * a, 1], [0, 1, 0], .08, [1, -.5, -.2]); arto(c, 1 - i, k * .9, [.20, .86, .18], [-.2, -.6, .6], [-.3, -.3, -.9], .2, [1, .2, -.5]); piu(c, k, { sx: 24, tx: 8, ginocchia: .12 }); verso(c, k, { broncio: 0, bocca: .35 * w }) },
  /** Sei per terra e ride: una mano sulla pancia, l'altra ti indica, e si piega. */
  ridi(c, i, u, k) { const h = abs(sin(u * 8.5)), q = gobba(.9, 1.3, 1.9, 2.3, u), p = 1 - q; arto(c, i, k * p, [.34, 1.34 + .03 * h, .56], [0, -.25, 1], [-1, 0, 0], .5, [1, -.3, -.3]); arto(c, i, k * q, [.16, .84, .22], [-.2, -.6, .6], [-.3, -.3, -.9], .2, [1, .2, -.4]); arto(c, 1 - i, k, [.02, 1.10 + .02 * h, .24], [-1, .05, .1], [0, 0, -1], .2, [1, -.3, .1]); piu(c, k, { sx: 6 + 24 * q + 5 * h, tx: -14 * p + 5 * h, tz: 5 * sin(u * 4) }); verso(c, k, { bocca: .5 + .4 * h, sorriso: 1, broncio: 0 }) },
  guarda() {},
}
/** K: il corpo (krampus-mosse.js). m: quanto è già sugli sci; G: { uovo, sguardo, gesto: { nome, t, dura, lato } }. */
export function gareggia(K, dt, m, G, S) {
  const c = K.c, e = 1 - Math.exp(-dt * 5), g = G.gesto, f = g && FA[g.nome], kg = f && g.nome !== 'guarda' ? gobba(0, .24, g.dura - .32, g.dura, g.t) : 0; S.uovo = (S.uovo ?? 0) + (G.uovo * (1 - S.su) - (S.uovo ?? 0)) * e; const s = S.spinge = (S.spinge ?? 0) + ((G.spinge ? 1 - S.su : 0) - (S.spinge ?? 0)) * (1 - Math.exp(-dt * 7)), q = S.uovo * m * (1 - .55 * kg) * (1 - .9 * s)
  // accucciato: schiena piatta, testa su, mani chiuse davanti al mento
piu(c, q, { sx: 50, tx: -48, ginocchia: .23, bz: -.13 }); for (const i of DUE) arto(c, i, q, [.11, 1.86, .62], [-.25, .6, .7], [-1, 0, 0], .9, [.9, -.7, -.2])
  // per prendere velocità spinge: le braccia vanno alte davanti, poi giù e dietro, e il busto ci cade sopra
  if (s > .01) { S.remo = (S.remo ?? 0) + dt * 1.25; const f = S.remo % 1, h = f < .42 ? .5 - .5 * cos(PI * f / .42) : .5 + .5 * cos(PI * (f - .42) / .58), w = s * m * (1 - .8 * kg); piu(c, w, { sx: -8 + 52 * h, tx: 4 - 40 * h, ginocchia: -.03 + .17 * h, bz: .05 - .12 * h }); for (const i of DUE) arto(c, i, w, [.28 + .20 * h, 1.66 - .72 * h, .58 - 1.02 * h], [0, .5 - 1.1 * h, 1 - 1.5 * h], [-1, 0, 0], .9, [1, -.2 + .3 * h, -.3]); verso(c, w, { bocca: .5 * h, broncio: .5 }) } else S.remo = 0
  if (f) f(c, g.lato, g.t, kg * m, g.dura)
  // la testa ti cerca; oltre la spalla aiuta il busto, e più in là di così un collo non va
  const t = K.tu, w = G.sguardo * m; if (!t || w < .02) return; const l = hypot(t.x - c.x, t.z - c.z), a = atan2(sin(atan2(t.x - c.x, t.z - c.z) - c.giro), cos(atan2(t.x - c.x, t.z - c.z) - c.giro)), b = max(-1.75, min(1.75, a))
  piu(c, w, { sy: max(-30, min(30, b * 180 / PI * .32)), sx: -15 * abs(b) / 1.75, tx: -5 * abs(b) / 1.75 /* piegato in avanti, voltandosi la testa cadeva sulla spalla */ }); const h = (t.testa?.y ?? (t.y ?? 0) + 1.68), d = max(2, min(l, 12)); K.c.guarda(c.x + sin(c.giro + b) * d, abs(a) > 1.75 ? c.y + 1.5 : h, c.z + cos(c.giro + b) * d, w * .9)
}
