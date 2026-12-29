// Sciare sul ghiaccio, sci e tavola, a conti: più veloci, meno stabili, frenando piano si barcolla, frenando di botto si cade. node prove/ghiaccio.mjs
import { DiscesaLibera } from '../src/libero.js'
import { misura } from '../src/comandi.js'
let male = 0; const attesa = (ok, che, n = '') => { if (!ok) male++; console.log(`${ok ? '✓' : '✗'} ${che}${n === '' ? '' : ' · ' + n}`) }
const nuova = (attrezzo, { gelo = 0, v = 11, gradi = 14, aiuto = 0, traverso = 0 } = {}) => {
  const k = Math.tan(gradi * Math.PI / 180), M = { altezza: (x, z) => z * k, urto: () => null, gelo: typeof gelo === 'function' ? gelo : () => gelo, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o ?? {}, { margine: 12, lat: 0, w: 40, tx: 0, tz: -1, d: 0 }) } }
  const d = new DiscesaLibera(M); d.metti(0, 0, traverso); Object.assign(d, { v, attrezzo, cade: true, aiuto, tremoL: 0 }); return d
}
/** Le levette per `sec` secondi; torna quanto si è barcollato e se si è caduti. */
const vai = (d, leva, sec) => { let b = 0, e = null; for (let t = 0; t < sec; t += 1 / 60) { d.passo(misura(typeof leva === 'function' ? leva(t) : leva, d), 1 / 60); b = Math.max(b, d.barcolla ?? 0); if (d.caduta) { e = +t.toFixed(2); break } } return { b, caduto: e } }
for (const a of ['sci', 'tavola']) {
  const dritto = { x: 0, y: 0 }, n = nuova(a), g = nuova(a, { gelo: 1 }); vai(n, dritto, 2.5); const G = vai(g, dritto, 2.5)
  attesa(g.v > n.v + 1.6, `${a}: sul ghiaccio si va più forte`, `${(n.v * 3.6).toFixed(0)} → ${(g.v * 3.6).toFixed(0)} km/h`)
  attesa(!G.caduto && G.b > 0.08 && G.b < 0.45, `${a}: dritti si trema ma si passa`, G.b.toFixed(2))
  const piano = (t) => ({ x: 0, y: -Math.min(0.5, t * 0.45) }), q = nuova(a, { gelo: 1 }), P = vai(q, piano, 3); attesa(!P.caduto && P.b > 0.45, `${a}: frenando piano quasi si cade`, P.b.toFixed(2) + (P.caduto ? ' caduto' : ''))
  const botto = (t) => ({ x: 0, y: t < 0.5 ? 0 : -1 }), z = vai(nuova(a, { gelo: 1 }), botto, 3); attesa(z.caduto > 0.55 && z.caduto < 1.6, `${a}: frenando di botto si cade`, `dopo ${(z.caduto - 0.5).toFixed(2)} s`)
  attesa(!vai(nuova(a), botto, 3).caduto, `${a}: di botto sulla neve no`); attesa(!vai(nuova(a, { gelo: 1, v: 3, gradi: 5 }), botto, 3).caduto, `${a}: di botto ma piano no`)
  const f = (gelo) => { const d = nuova(a, { gelo }); d.cade = false; vai(d, piano, 4); return d.v }; attesa(f(1) > f(0) + 2, `${a}: il freno quasi non prende`, `${(f(0) * 3.6).toFixed(0)} contro ${(f(1) * 3.6).toFixed(0)} km/h dopo 4 s`)
  // il rimedio: si frena prima della lastra e ci si passa sopra piatti
  const L = (x, z) => (z < -28 && z > -48 ? 1 : 0), r = nuova(a, { gelo: L, v: 13 }), R = vai(r, (t) => ({ x: 0, y: r.z > -24 ? -0.45 : 0 }), 6); attesa(!R.caduto && r.z < -48, `${a}: chi frena prima passa`, `barcolla ${R.b.toFixed(2)}`)
  const c = nuova(a, { gelo: L, v: 13 }), C = vai(c, (t) => ({ x: Math.sin(t * 2.2) * 0.75, y: 0 }), 5); attesa(!C.caduto, `${a}: anche curvando si resta in piedi`, C.b.toFixed(2))
  attesa((c.lastra ?? 0) < 0.05 && c.barcolla < 0.15, `${a}: finita la lastra finisce tutto`, (c.barcolla ?? 0).toFixed(2))
  const aiutato = vai(nuova(a, { gelo: 1, aiuto: 1 }), botto, 3).caduto; attesa(!aiutato || aiutato > z.caduto, `${a}: con l’aiuto c’è più tempo`, aiutato ? `${(aiutato - 0.5).toFixed(2)} s` : 'resta su')
}
{ const d = nuova('sci', { gelo: 1, traverso: 1.1, gradi: 18 }), n = nuova('sci', { traverso: 1.1, gradi: 18 }); d.cade = n.cade = false; const vuoto = { x: 0, y: 0 }; for (const q of [d, n]) { q.mondo.piste.vicina = (x, z, o) => Object.assign(o ?? {}, { margine: 12, lat: 0, w: 40, tx: Math.sin(1.1), tz: -Math.cos(1.1), d: 0 }); for (let t = 0; t < 1.5; t += 1 / 60) q.passo(misura(vuoto, q), 1 / 60) } attesa(Math.abs(d.fuga) > 0.4 && !n.fuga, 'sci: tagliando il pendio si scivola giù di lato', `${d.fuga.toFixed(2)} m/s`) }
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
