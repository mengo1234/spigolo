// I personaggi principali con la testa nuova, nel gioco vero: prima e dopo. La gente comune ha la sua prova: prove/spigolo-visi-gente.mjs
// PORTA=5410 USCITE=cartella node prove/spigolo-visi.mjs prima|dopo      (serve il gioco acceso)
process.env.PARTI ??= 'tutti,facce,notte,costo,memoria,film'; process.env.FILM ??= '0'
await import('./spigolo-volti-vivi.mjs')
