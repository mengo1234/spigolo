// La partita della versione unita, solo con le tappe che su main esistono: node prove/spigolo-agganci.mjs prima|dopo
process.argv.push('discesa', 'caduta', 'rifugio', 'dialogo', 'ancora', 'dieci')
await import('./spigolo-unito.mjs')
