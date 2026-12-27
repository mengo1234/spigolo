// Quanti punti si disegnano e quanti se ne mostrano. Solo numeri: chi li applica è src/scena.js, chi li sceglie src/impostazioni.js.

/** L'upscaling: quante volte per lato si ingrandisce. Parte spento; «nativo» disegna tutto e somma solo i fotogrammi, per bordi più puliti. */
export const FATTORI = { spento: 0, prestazioni: 2, bilanciato: 1.7, qualita: 1.5, nativo: 1 }

/**
 * Q: il livello di grafica (src/qualita.js); k: la tacca, 0.8 o 1; dpr, w, h: lo schermo; risoluzione: 0 = la decide il livello, se no parte di quella piena (1 = tutti i punti dello schermo).
 * Torna i punti veri per punto della pagina: `disegna` quelli calcolati, `mostra` quelli dell'immagine finita. Senza upscaling sono gli stessi.
 */
export function misura({ Q, k = 1, dpr = 1, w, h, telefono = false, risoluzione = 0, upscaling = 'spento', lato = 8192 }) {
  const f = FATTORI[upscaling] ?? 0, stai = (milioni) => Math.sqrt(milioni * 1e6 / (w * h)), tetto = lato / Math.max(w, h)
  if (risoluzione) { const mostra = Math.min(tetto, Math.max(0.35, dpr * risoluzione)); return { disegna: f ? Math.max(0.35, mostra / f) : mostra, mostra } } // scelta a mano: nessuno la tocca più, nemmeno l'automatico
  const base = Math.max(0.6, Math.min(telefono || f ? dpr : Math.max(dpr, Q.oltre ?? 0), Q.scala, stai(Q.punti)))
  if (!f) { const uno = Math.min(tetto, Math.max(0.6, base * k)); return { disegna: uno, mostra: uno } }
  const mostra = Math.min(tetto, f === 1 ? base : Math.max(base, Math.min(dpr * (telefono ? 1 : Q.oltre ?? 1), base * 1.5, stai(Q.mostra)))) // con l'upscaling si può mostrare più di quello che il livello si permette di disegnare
  return { disegna: Math.max(0.5, mostra / f * k), mostra }
}
