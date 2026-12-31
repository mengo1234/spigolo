// Un lavoro lungo scritto come generatore: `yield` dove si può lasciare il posto al gioco.
import { calma } from './qualita.js'

/** Tutto subito, per chi non può aspettare. */
export function tutto(g) { let q; do q = g.next(); while (!q.done); return q.value }
/** Lo stesso lavoro a fette di pochi millesimi: fra una e l'altra il gioco disegna. */
export async function aPassi(g) {
  if (!globalThis.document?.body) return tutto(g) // senza pagina non c'è nessun disegno da lasciar passare
  for (;;) { const q = g.next(); if (q.done) return q.value; await calma() }
}
