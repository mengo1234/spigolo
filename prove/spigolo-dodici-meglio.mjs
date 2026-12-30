// I dodici in partita, ognuno al suo posto: sole, viso in ombra, sera, uno che parla; millesimi a testa e memoria della scheda.
// PORTA=5410 USCITE=cartella node prove/spigolo-dodici-meglio.mjs prima|dopo      (serve il gioco acceso)
process.env.PARTI ??= 'posti,memoria,costo,film'; process.env.FILM ??= '0'
await import('./spigolo-volti-vivi.mjs')
