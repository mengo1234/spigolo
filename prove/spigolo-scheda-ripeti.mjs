// La scheda cade a caso: lo stesso arrivo alla Saxner, a gioco appena aperto, quattro volte prima e quattro dopo.   node prove/spigolo-scheda-ripeti.mjs prima|dopo
process.env.CASI ??= 'niente,niente,niente,niente'; process.env.USCITE = `${process.env.USCITE ?? 'prove/uscite/spigolo'}/${process.argv[2]}`; process.env.MINUTI ??= '20'; process.env.RIPETI = '1'
await import('./spigolo-scheda-dividi.mjs')
