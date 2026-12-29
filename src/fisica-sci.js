// Quanto va forte chi scia, e perché: la gravità lungo la direzione in cui punta davvero, l'attrito della neve, l'aria, la lamina in curva.
// Il resto lo decide lui (cede: a quanto vorrebbe andare, da gente-pista.js e cervello.js), ma con le forze che ha: si frena solo quanto tengono le lamine,
// si accelera solo quanto tira la pista, e sul piano si spinge coi bastoni. Un passo costa una ventina di conti, nessuna memoria nuova.
const G = 9.81
/** Per livello (principiante, medio, esperto): quanto regge di lato, quanto frena di solito, quanto frena se deve, quanto spinge sul piano e fino a che velocità, quanto gli costa la curva. */
export const FORZE = {
  lato: [3, 6, 9], frena: [1.9, 2.9, 3.8], secca: [3.8, 5.4, 6.6], spinge: [0.5, 0.95, 1.3], passo: [2, 3.6, 5], curva: [0.2, 0.13, 0.06], attrito: [0.055, 0.045, 0.038], respiro: [0.4, 0.5, 0.4],
}
/** A quanto vorrebbe andare su quel pendio (discesa: metri giù per metro avanti): chi impara sul ripido va più piano, gli altri lasciano correre ma non all'infinito. */
export const gusto = (liv, discesa) => liv === 0 ? 1.06 - Math.min(0.4, 1.1 * Math.max(0, discesa - 0.12)) : 0.8 + Math.min(liv === 1 ? 0.3 : 0.45, discesa * 1.5) - (liv === 1 ? Math.min(0.2, Math.max(0, discesa - 0.28)) : 0)
/** Dalla parte del corpo: la spinta di lato, m/s², con quella velocità e quella curva. */
export const laterale = (v, gira, storta) => v * v * gira / (1 + storta * storta) ** 1.5
/**
 * Un passo della velocità n.vc. cede: dove vorrebbe arrivare · giu: pendenza lungo la pista (> 0 scende) · storta: tangente di quanto va di traverso
 * gira: curvatura della strada (1/m) · uovo 0..1: quanto è raccolto · fretta: chi scappa ci mette di più. Lascia in n.acc l'accelerazione e in n.lato_g la spinta di lato in g.
 */
export function velocita(n, dt, cede, giu, storta, gira, uovo = 0, fretta = 0) {
  const l = n.liv, v = n.vc, c = 1 / Math.sqrt(1 + storta * storta), lat = laterale(v, gira, storta), a = Math.abs(lat), regge = FORZE.lato[l] * (1 - 0.25 * (n.stanco ?? 0)); n.lato_g = lat / G
  if (n.stato === 'scia') { cede *= 1 - FORZE.respiro[l] * (1 - c); if (Math.abs(gira) > 1e-3) cede = Math.min(cede, Math.sqrt(regge * 1.12 / (Math.abs(gira) * c * c * c))) } // di traverso si tiene, sulla massima pendenza si lascia andare; una curva stretta non si fa di corsa
  // quello che succede da solo: il pendio tira, la neve e l'aria tengono, la lamina che gira raschia
  const libera = G * (giu * c - FORZE.attrito[l] * (1 - 0.6 * (n.gelo ?? 0))) / Math.sqrt(1 + giu * giu) - 0.0044 * (1 - 0.45 * uovo) * v * v - FORZE.curva[l] * a
  const manca = cede - v, lento = Math.max(0, 1 - v / FORZE.passo[l]), spinge = manca > 0 ? FORZE.spinge[l] * Math.min(1, 2.5 * lento) + (v < 1.2 ? 0.5 : 0) + 1.6 * fretta : 0
  const frena = FORZE.frena[l] + (FORZE.secca[l] - FORZE.frena[l]) * Math.min(1, Math.max(0, (-manca - 1.2) / 2)), vuole = manca * (manca < 0 ? 2.2 : 1.1)
  // anche sul ripido lo spazzaneve tiene: rallentare un poco si può sempre
  // e in contropendenza nessuno resta piantato: a scaletta o coi bastoni si va avanti piano (su)
  const b = Math.max(Math.min(libera - frena, -0.9 - 0.3 * l), -FORZE.secca[l]), su = Math.min(cede, 1.3 + 0.3 * l), acc = Math.max(b, Math.min(libera + spinge, vuole), v < su ? (su - v) * 1.6 : -99); n.pattina = spinge > 0 && libera < 0.15 && manca > 0.3 && v < FORZE.passo[l] ? 1 : 0
  n.acc = (n.acc ?? 0) + (acc - (n.acc ?? 0)) * Math.min(1, dt * 7); n.vc = Math.max(0, v + n.acc * dt); return n.vc
}
