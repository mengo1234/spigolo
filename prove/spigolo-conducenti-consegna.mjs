// Chi guida, sui Mac: bash strumenti/giro-mac.sh conducenti-consegna. «prima» non ha i conducenti veri: si fotografa solo «dopo». Foto in ferma-partita/, conti in ferma-partita/misure.json («carrozzerieInRitardo.resti» dev'essere 0: quadri con pupazzi o ruote senza la carrozzeria).
if (process.argv[2] === 'prima') process.exit(0)
await import('./spigolo-gente-ferma.mjs')
