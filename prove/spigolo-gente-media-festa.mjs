// Solo la festa e il programma svelto, con le coppie scritte su disco una per una: prima quella che conta (8 m), poi 5, 15 e 40 m. PORTA=5410 USCITE=cartella node prove/spigolo-gente-media-festa.mjs dopo
process.env.FESTA ??= '8,5,15,40'; process.argv.splice(3, 99, 'festa', 'svelto'); await import('./spigolo-gente-media.mjs')
