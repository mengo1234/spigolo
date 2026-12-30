// node prove/feriti-svelti.mjs   Chi è ferito non passa mai dal programma vero, che il sangue non lo disegna: svelto finché non arrivano le ferite, poi dritto a quello (src/feriti-svelti.js).
import { BufferGeometry, Mesh } from 'three'
const K = await import('../src/persone-corpo.js'), { Carne } = await import('../src/ferite-ossa.js'), { passaFeriti, tieni, vera } = await import('../src/feriti-svelti.js'), { daTerra, sdraia } = await import('../src/arti-fini.js')
let no = 0; const ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v) no++ }, D = (m) => Object.keys(m.material.defines).filter((k) => /RIPIEGO|FERITE/.test(k)).join() || 'vero'
K.passaA({ RIPIEGO: '' }); const M = K.materiale().m, corpo = (riga) => { const o = { maglie: [new Mesh(new BufferGeometry(), M), new Mesh(new BufferGeometry(), M)] }; o.carne = new Carne(riga, () => o.maglie[1], () => o.maglie); return o }, colpisci = (o) => { o.carne.ferite.posti[0].set(0, 1, 0, .1); o.carne.scrivi() }
const primo = corpo(3), dopo = corpo(4), sano = corpo(5), stadi = (o) => o.maglie.map(D).join(' ')
colpisci(primo); passaFeriti(); ok('sullo svelto il ferito resta com\'è', primo.maglie.every((m) => m.material === M) && D(primo.maglie[0]) === 'RIPIEGO')
K.passaA({}); passaFeriti(); ok('arriva il vero: il ferito resta sullo svelto, tutte le maglie', stadi(primo) === 'RIPIEGO RIPIEGO'); ok('il sano passa al vero', stadi(sano) === 'vero vero')
colpisci(dopo); passaFeriti(); ok('colpito quando è già sul vero: torna allo svelto', stadi(dopo) === 'RIPIEGO RIPIEGO')
dopo.maglie[0] = new Mesh(new BufferGeometry(), M); passaFeriti(); ok('anche una maglia arrivata dopo', stadi(dopo) === 'RIPIEGO RIPIEGO')
sdraia(dopo, true); passaFeriti(); ok('a terra: la stoffa da terra, sempre svelta', stadi(dopo) === 'RIPIEGO RIPIEGO' && dopo.maglie.every((m) => vera(m.material) === daTerra())); const t = dopo.maglie[0].material; sdraia(dopo, true); ok('restando a terra non cambia', dopo.maglie[0].material === t)
sdraia(dopo, false); passaFeriti(); ok('si rialza: la sua stoffa di prima', dopo.maglie.every((m) => vera(m.material) === M) && stadi(dopo) === 'RIPIEGO RIPIEGO')
dopo.carne.lava(); passaFeriti(); ok('lavato, torna al vero', dopo.maglie.every((m) => m.material === M)); colpisci(dopo); passaFeriti(); ok('e se lo colpiscono ancora, svelto', stadi(dopo) === 'RIPIEGO RIPIEGO')
const arto = { ferita: true }, pezzo = new Mesh(new BufferGeometry(), daTerra()); tieni(arto, () => [pezzo]); passaFeriti(); ok('anche il pezzo staccato', D(pezzo) === 'RIPIEGO')
K.passaA({ CON_FERITE: '' }); passaFeriti(); ok('arrivano le ferite: tutti lì, senza passare dal vero', [primo, dopo].every((o) => stadi(o) === 'CON_FERITE CON_FERITE' && o.maglie.every((m) => m.material === M)) && D(pezzo) === 'CON_FERITE')
process.exit(no ? 1 : 0)
