// La via che scende sopra la fermata, prima e dopo: due foto nel gioco. PORTA=5410 USCITE=cartella node prove/spigolo-paese-orlo.mjs prima|dopo
process.env.PRIMA = '1'; process.env.CHE = 'foto'; process.env.POSTI = 'fermata,incrocio'
await import('./spigolo-paese-fluido.mjs')
