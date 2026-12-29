// Quante forme restano in memoria in dieci minuti di gioco, prima e dopo: solo il conto della scheda grafica, senza spiare chi le crea (le spie pesano e la scheda si perdeva).
process.argv.splice(3, 9, 'dieci'); await import('./spigolo-unito.mjs')
