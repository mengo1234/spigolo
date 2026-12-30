// L'autobus e la gente vera del paese (GentePaese, non una finta): chi doveva prenderlo ci sale davvero e niente si rompe.   node prove/bordo-paese.mjs
import { readFileSync } from 'node:fs'
const leggi = (f) => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'), paese = leggi('gente-paese'), bordo = leggi('bordo-autobus'); let male = 0; const ok = (si, che) => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}`) }
const { Bordo } = await import('../src/bordo-autobus.js'), corpo = (nome) => new RegExp(`^  (?:get )?${nome}\\(`, 'm').test(paese)
// ogni mossa del paese che l'autobus chiama deve essere un metodo del paese o una che ci mette l'autobus stesso
const sue = [...bordo.matchAll(/\bG\.(\w+)\(/g)].map((m) => m[1]).filter((n, i, L) => L.indexOf(n) === i), messe = [...bordo.matchAll(/\bG\.(\w+) = \(/g)].map((m) => m[1]); for (const n of sue) ok(corpo(n) || messe.includes(n), `«${n}» esiste nella gente del paese`)
const G = { ox: 0, oz: 0, oy: 0, giornata: { piano: () => null }, gruppo: { pronto: true, gente: [] }, bus() {}, sparisce() {}, piano: () => [{ k: 'vai' }, { k: 'assente', da: 'bus' }, { k: 'assente', da: 'sala' }] }, B = new Bordo({ M: { paese: { gente: G } } }); B.adatta(G)
ok(G.piano({}).map((s) => s.k).join() === 'vai,bordo,assente', 'chi spariva col pulmino ora sale a bordo; chi va in sala no')
{ // il traffico sposta l'autobus dopo che è stato disegnato: chi è a bordo deve stare dov'è disegnato, non un fotogramma avanti
  const m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 2, 20, 1], c = { x: 10, z: 20, fx: 0, fz: 1, posa: { m: { elements: m } } }, prima = B.fuori(c, 0.8, 1); B.fissa(c); c.z += 0.27; m[14] += 0.27; m[13] += 0.1; const dopo = B.fuori(c, 0.8, 1), [X, Z] = B.nel(c, ...dopo)
  ok(Math.hypot(dopo[0] - prima[0], dopo[1] - prima[1]) < 1e-9 && Math.hypot(X - 0.8, Z - 1) < 1e-9 && Math.abs(B.quota(c, 0, 0, 0.65) - 2.65) < 1e-9, 'chi è a bordo sta sull’autobus com’è disegnato, non un fotogramma avanti'); B.fissa(c); ok(Math.abs(B.fuori(c, 0, 0)[1] - 20.27) < 1e-9, 'e lo segue al quadro dopo') }
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
