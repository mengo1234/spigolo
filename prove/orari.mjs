// Gli orari della valle: le curve (code del mattino, pranzo, ultima discesa, notte), i giorni di festa, dove tira la pista; poi il paese vero, senza grafica, a sei ore:
// quanta gente c'è, che nessuno compaia o sparisca vicino a chi gioca, che i bambini siano sempre con un adulto. node prove/orari.mjs [paese|curve]
import { inPaese, inPista, suiSentieri, aLezione, tira, scorre, giorno, decidi, festivo } from '../src/orari.js'
let rotto = 0; const ok = (che, si, val = '') => { console.log((si ? '✓ ' : '✗ ') + che + (val === '' ? '' : ': ' + val)); if (!si) rotto++ }, solo = process.argv[2]
decidi(false)
if (solo !== 'paese') {
  ok('alle dieci e alle undici tutto pieno come prima', [9.6, 10, 11].every((h) => inPista(h) === 1 && ['sci', 'auto', 'passeggia', 'parla', 'amici', 'attesa'].every((r) => inPaese(r, h) === 1)))
  ok('piste piene dalle 8:42 alle 16:30, anche a pranzo; poi gli ultimi, di notte nessuno', inPista(8.7) >= 0.9 && [9.2, 11, 12.7, 14, 16.4, 16.5].every((h) => inPista(h) === 1) && inPista(16.8) < 0.8 && inPista(17) < 0.5 && inPista(21) === 0 && inPista(3) === 0)
  ok('la sera si passeggia, non si va in giro con gli sci', inPaese('passeggia', 19) === 1 && inPaese('sci', 19) === 0 && inPaese('auto', 19) === 0)
  ok('chi spala c’è prima di tutti', inPaese('spalatore', 5) === 1 && inPaese('passeggia', 5) === 0); ok('sui sentieri col buio nessuno', suiSentieri(19) === 0 && suiSentieri(11) === 1); ok('la scuola a pranzo stacca', aLezione(12.8) < 0.5 && aLezione(10) === 1 && aLezione(17) === 0)
  ok('col brutto tempo meno gente', inPista(10, 'bufera') < 0.4 && inPaese('passeggia', 10, 'nevicata') < 0.8 && inPaese('spalatore', 10, 'bufera') === 1)
  decidi(true); ok('di festa la mattina presto c’è più gente', inPista(8.4) > 0.4 && inPista(8.4) < 1 && inPaese('passeggia', 21) > 0.6 && inPista(10) === 1); decidi(null); let feste = 0; scorre(12); for (let i = 0; i < 7; i++) { if (festivo()) feste++; scorre(23); scorre(1); scorre(12) } ok('due feste la settimana', feste === 2, feste); void giorno(); decidi(false)
  ok('al mattino tirano gli impianti, a pranzo i rifugi, alla fine la valle', tira({ linea: true }, 8.6) > 1.5 * tira({}, 8.6) && tira({ casa: true }, 12.6) > 1.8 * tira({}, 12.6) && tira({ giu: 1 }, 16.5) > 3 * tira({ giu: 0 }, 16.5) && Math.abs(tira({ giu: 0 }, 10.5) - 1) < 1e-9)
}
if (solo !== 'curve') {
  const { paeseVivo } = await import('./giornata-banco.mjs'), { mestiere } = await import('../src/orari.js'), conta = {}
  for (const h of [3, 8.2, 10, 12.8, 16.5, 19, 22.8]) {
    const b = paeseVivo({ h, seme: 5 }); b.mondo.cielo.nome = 'sereno'; const D = b.V.giornata; b.passo(); const era = new Map(); let vicini = 0, soli = 0, n = 0, somma = 0, quale = ''
    const seme = b.g.gente.map((p) => p.seme); ok('i posti sono di tutti', new Set(seme).size === seme.length); b.va(150, () => {
      const L = b.g.gente; if (b.t > 30) { n++; somma += L.filter((p) => p.rif.stato === 'festa').length }
      for (const p of L) { const c = p.corpo, qui = p.rif.stato === 'festa', prima = era.get(p); if (b.t > 30 && prima !== undefined && prima !== qui && c && Math.hypot(c.x - b.g.eroe.x, c.z - b.g.eroe.z) < 40) { const s = p.m.piano?.[p.m.n], q = p.m.piano?.[p.m.n - 1]; if (!qui && s?.da === 'bordo') { vicini++; quale += ` ${p.d.ruolo}@${b.t.toFixed(0)}` } void q } era.set(p, qui)
        if (qui && p.rif.bambino && L[p.d.capo]?.rif.stato !== 'festa') soli++ }
    })
    const r = conta[h] = somma / n, chi = b.g.gente.filter((p) => p.rif.stato === 'festa' && mestiere(p.d.ruolo) === 'scia' && p.d.capo === undefined).length
    console.log(`— ore ${h}: in media ${r.toFixed(1)} in giro, con gli sci ${chi}`); ok('nessuno sparisce sotto gli occhi', !vicini, vicini + quale); ok('bambini mai soli (quadri)', soli < 60, soli); if (h === 19) ok('la sera niente sci in giro', chi === 0, chi); void D; b.fine()
  }
  ok('notte quasi vuota, sera viva, giorno pieno', conta[3] < 3 && conta[22.8] < conta[19] && conta[19] > 5 && conta[10] > conta[8.2] * 0.9 && conta[10] > conta[19], JSON.stringify(conta))
}
process.exit(rotto ? 1 : 0)
