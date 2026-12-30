// Solo gli impianti di spigolo-gente-media.mjs (code, seggiole, addetti, cabine), per un giro corto: PORTA=5410 USCITE=cartella node prove/spigolo-gente-media-code.mjs dopo
process.argv.splice(3, 99, 'impianti'); await import('./spigolo-gente-media.mjs')
