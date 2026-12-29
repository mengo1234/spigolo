// La sala di posa di amici e nemici per i giri Mac: prima | dopo. Le scene sono in amici-studio.mjs.
if (process.argv[2] === 'prima') { console.log('di prima non c’è niente da vedere'); process.exit(0) }
process.argv.splice(2); await import('./amici-studio.mjs')
