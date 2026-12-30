// I tagli corti, da uomo e da bambino: solo numeri e versi del pettine. I fili li pianta capelli.js (corto), da vicino e da lontano con le stesse regole.
// Per aggiungerne uno: una voce qui, il nome in TAGLI e il volume in VOLUME (capelli.js), il posto nella scelta (scelta-chioma.js).
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
/**
 * su, lati: lunghezza in cima e ai lati (m); fronte: quanto di più davanti; alto, fianco: quanto si alzano in cima e ai lati; dritto: 1 la punta resta su, 0 si posa.
 * verso(q, s, on, av): dove va il pettine in cima (s il lato, on l'onda comune alle ciocche vicine, av quanto si è davanti); giu: quanto i lati vanno indietro.
 * sfronda: di quanto si accorciano le ciocche che nascono davanti (lunghe, si riunivano in strisce scure sulla fronte).
 * onda: quanto serpeggiano; riga: a che distanza dal mezzo sta la scriminatura; rado: quota di fili persi in cima; orlo: il verso dei peli fini sulla fronte.
 */
export const CORTI = {
  corti: { su: .038, lati: .021, fronte: .008, alto: .0125, fianco: .0042, dritto: .7, giu: .30, stretta: .60, verso: (q, s, on, av) => [s * .45 + .55 * on, 0, .55 + .5 * av + .25 * on], orlo: (s) => [s * .7, .55, .3] },
  scalato: { sfronda: .30, su: .062, lati: .034, fronte: .014, alto: .0165, fianco: .0070, dritto: .45, giu: .42, onda: .35, verso: (q, s, on, av) => [s * (.75 + .2 * av) + .55 * on, 0, .35 + .55 * av - .5 * (1 - av)], orlo: (s) => [s * 1.0, .55, .35], molle: 3 },
  riga: { su: .070, lati: .026, fronte: .012, alto: .0130, fianco: .0046, dritto: .25, giu: .45, riga: .034, stretta: .66, verso: (q, s, on, av) => (q[0] * s < -.034 ? [-s * .9, -.4, -.25] : [s * 1.15 + .18 * on, 0, .12 + .30 * av - .35 * (1 - av) + .12 * on]), orlo: (s, i) => [s * .9, .8, -.15], molle: 3 },
  mosso: { sfronda: .55, su: .078, lati: .046, fronte: .010, alto: .0190, fianco: .0105, dritto: .5, giu: .35, onda: 1.05, giri: 10, passi: 7, quante: 4600, stretta: .46, verso: (q, s, on, av) => [s * .55 + .75 * on, 0, -.15 + .45 * av + .55 * on], orlo: (s) => [s * .9, .8, .2], molle: 4 },
  spettinato: { sfronda: .40, su: .060, lati: .036, fronte: .008, alto: .0140, fianco: .0088, dritto: .75, giu: .15, onda: .55, giri: 7, stretta: .40, verso: (q, s, on, av) => { const a = 2.6 * on + s * .8; return [Math.sin(a), 0, Math.cos(a) * .9 + .25 * av] }, orlo: (s, i) => [Math.sin(i * 1.3), .7, .45], molle: 3 },
  scodella: { su: .083, lati: .050, fronte: .0, alto: .0095, fianco: .0075, dritto: .15, giu: .06, onda: .18, passi: 7, quante: 4800, stretta: .62, verso: (q, s, on) => [q[0] * 16 + .22 * on, -.2, (q[2] + .02) * 16 + .1 * on], orlo: () => [0, -1, .25], lungoOrlo: .024, molle: 3 },
  ciuffo: { su: .064, lati: .019, fronte: .026, alto: .0190, fianco: .0036, dritto: .35, giu: .35, stretta: .52, verso: (q, s, on, av) => [s * .30 + .3 * on, .3 * av, -1.1], orlo: (s) => [s * .3, 1.2, -.5], molle: 4 }, // da vicino ha la sua regola in capelli.js
  stempiati: { su: .046, lati: .022, fronte: .004, alto: .0080, fianco: .0040, dritto: .1, giu: .50, stretta: .66, rado: .18, verso: (q, s, on) => [s * .35 + .25 * on + q[0] * 3, 0, -1], orlo: (s) => [s * .2, .7, -.8] },
}
/** Da un taglio alla regola che dice, radice per radice, quanto è lungo un capello, dove va e quanto si alza. */
export function regolaCorta(P, s, seme, onda) {
  return (p, i, a, b) => {
    const su = S(1.720, 1.766, p[1]), av = S(0, .085, p[2]), on = onda(p[0], p[1], p[2] + seme), dietro = S(-.02, -.08, p[2]), h = mis(P.fianco, P.alto * (1 + .45 * av), su) * (.55 + .8 * b) * (1 + .22 * on), fase = on * 5 + a * 1.2
    return {
      libera: 2, lungo: mis(P.lati * (1 - .18 * dietro * S(1.69, 1.62, p[1])), P.su + P.fronte * av, su) * (.72 + .5 * a) * (1 - (P.sfronda ?? 0) * S(.045, .075, p[2]) * (.55 + .45 * b)), largo: mis(.0044, .0060, su), storta: .9, molle: su > .5 ? P.molle ?? 2 : 0,
      alza: (t) => h * (P.dritto * Math.pow(t, .55) * (1 - .2 * t) + (1 - P.dritto) * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2) * (1 - .55 * S(.55, 1, t))),
      corrente: (q, t) => { const g = S(1.733, 1.772, q[1]), v = P.verso(q, s, on, av), w = (P.onda ?? 0) * Math.sin(t * (P.giri ?? 8) + fase); return [v[0] * g + w * .55 + q[0] * 2 * (1 - g), v[1] - .20 - 1.05 * (1 - g), v[2] * g - P.giu * (1 - g) + w * .45 + .18 * on * (1 - g)] },
    }
  }
}
