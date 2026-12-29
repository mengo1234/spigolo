// Quello che si sente di chi si è fatto male: il fiato mozzato dalla botta e poi l'affanno, a respiri veri, finché passa. Campione di dolore e fiato filtrato.
/** La botta che toglie il fiato. quanto 0..1. */
export function mozzato(suono, quanto) { if (!suono.c || quanto < 0.2) return; suono.effetti?.dolore(quanto); suono.soffio(suono.buf, 'bandpass', 430, 0.2 + 0.3 * quanto, 0.16 + 0.12 * quanto); suono.soffio(suono.grani, 'bandpass', 980, 0.05 + 0.07 * quanto, 0.22) }
/** Ogni fotogramma: dentro corto e chiaro, fuori lungo e scuro. */
export function ansima(suono, d, dt) {
  const M = d?.male; if (!M || !suono.c || M.affanno < 0.12) return
  const a = M.affanno; M.respiro = (M.respiro ?? 0.55) + dt / (1.9 - 0.95 * a); const giro = Math.floor(M.respiro * 2); if (giro === M.mezzo) return; M.mezzo = giro
  if (giro % 2) suono.soffio(suono.grani, 'bandpass', 1500, 0.025 + 0.05 * a, 0.3); else suono.soffio(suono.buf, 'bandpass', 620, 0.05 + 0.12 * a, 0.5)
}
