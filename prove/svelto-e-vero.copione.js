// Lo stesso corpo col programma svelto dell'inizio (sopra) e con quello vero (sotto): fasce dei maglioni e delle tute, divise, cerniere. PORTA=… node prove/persone-studio.mjs prove/svelto-e-vero.copione.js uscita.jpg 9
const K = ST.K, D = K.DISEGNO, { Corpo, AZIONI } = await import('/src/movimenti.js'), { calza } = await import('/src/scarpe-passo.js'), { divisa } = await import('/src/corpo-vero.js')
const lista = [['nonno', D.norvegese], ['nonna', D.norvegese], ['anni80', D.anni80], ['bambino', D.righe], ['mucca', D.mucca], ['maestro'], ['sciatore'], ['piumino'], ['carabiniere']], senza = { cappello: false }
const inDivisa = (seme) => { const q = ST.aggiungi('sciatore', seme), spec = { ...divisa(seme)(), riga: q.riga }; q.o.geometry.dispose(); q.o.geometry = K.cuci([spec], 0); ST.tinteggia(spec, q.riga); q.posa = new ST.Posa(spec.forma, spec.scala); q.spec = spec; return q }
const semi = lista.map(([t, d]) => { if (t === 'carabiniere') return 5; for (let k = 3; k < 90; k++) if (d === undefined || ST.vesti(t, k, senza).capi.some((c) => c.disegno === d)) return k; throw new Error(t + ': nessuno con quel disegno') })
for (const q of [{ RIPIEGO: '' }, { CON_FERITE: '' }]) { K.passaA(q); for (let i = 0; i < lista.length; i++) { ST.pulisci()
  const { spec, posa, riga } = lista[i][0] === 'carabiniere' ? inDivisa(semi[i]) : ST.aggiungi(lista[i][0], semi[i], 0, 0, 0, 0, senza), c = new Corpo(posa, semi[i], .85); calza(c, spec, {})
  for (let n = 0; n < 60; n++) { c.fermi = false; c.va = c.vx = c.vz = 0; AZIONI.sta(c, n / 60, { v: 1.2 }); c.quadro(1 / 60, riga) }
  await foto([c.x, 1.28 * (lista[i][0] === 'bambino' ? .74 : 1), c.z], 20 + c.giro * 180 / Math.PI, 2, .05, 26) } }
