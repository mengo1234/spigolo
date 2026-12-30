// Solo le figure in fila e le strisce del cambio, da spigolo-gente-media.mjs: PORTA=5410 USCITE=cartella node prove/spigolo-gente-media-colori.mjs dopo
process.argv.splice(3, 99, 'file', 'cambio'); await import('./spigolo-gente-media.mjs')
