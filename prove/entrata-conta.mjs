// node prove/entrata-conta.mjs   La biglietteria, le cose attorno e la Stub'n col negozio si costruiscono senza buchi: nessun numero storto, quanti triangoli.
import { Cantiere, materiali } from '../src/edile.js'
import { biglietteria } from '../src/biglietteria.js'
import { VERI } from '../src/rifugi-veri.js'
import { POSTO, STANZA } from '../src/negozio-misure.js'
import { REPARTI } from '../src/negozio-reparti.js'
let male = 0; const prova = (t, s) => { console.log(s ? 'ok  ' : 'NO  ', t); if (!s) male++ }
const conta = (C) => { let t = 0, storti = 0; const dove = []; for (const [k, F] of C.maglie) { t += F.n / 39; for (let i = 0; i < F.n; i++) if (!Number.isFinite(F.v[i])) { if (!storti++ || dove.length < 4) dove.push([k, i % 13, F.v[i - i % 13], F.v[i - i % 13 + 1], F.v[i - i % 13 + 2]]) } } return { t: Math.round(t), storti, dove } }
{ const C = new Cantiere(); for (const _ of biglietteria(C)); const q = conta(C); prova(`biglietteria e cose attorno: ${JSON.stringify(q)}`, !q.storti) }
{ let C; const k = Object.keys(VERI).find((n) => /Stub'n/.test(n)), chiudi = Cantiere.prototype.chiudi; Cantiere.prototype.chiudi = function () { C = this; return this }; for (const _ of VERI[k](materiali())); Cantiere.prototype.chiudi = chiudi; const q = conta(C); prova(`${k} col negozio: ${JSON.stringify(q)}`, !q.storti) }
for (const r of REPARTI) prova(`${r.nome}: ${r.capi.length} capi dentro la stanza`, r.capi.length > 1 && r.capi.every(({ p: [x, y, z] }) => Math.abs(x) < STANZA.W && z < 0 && z > -STANZA.D && y >= 0 && y < STANZA.H))
prova('la porta guarda la strada', POSTO.giro === Math.PI); process.exitCode = male ? 1 : 0; console.log(male ? male + ' cose da sistemare' : 'tutto ok')
