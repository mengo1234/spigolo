// node prove/spigolo-gente-testa.mjs dopo   La testa da vicino compare davvero in partita? Solo la terrazza di spigolo-gente-nuova.mjs, corta: pensata per i Mac (strumenti/giro-mac.sh gente-testa dopo).
process.env.PARTI ??= 'terrazza'; process.env.BREVE ??= '1'
await import('./spigolo-gente-nuova.mjs')
