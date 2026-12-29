// La levetta, i tasti dei trick, quanto male si cade e cosa sentono le mani: solo conti, un paio di secondi. Uso: node prove/levetta.mjs
import { levetta, misura } from '../src/comandi.js'
import { attrito, leggiFreno } from '../src/frenata.js'
import { chinato, Discesa, raccoltoDa, spigoloDa } from '../src/fisica.js'
import { Battuta } from '../src/racchette.js'
import { cadi } from '../src/caduta.js'
import { Combo, figura, gravita, quanti, SALVO } from '../src/trick-tasti.js'
import { TRICK } from '../src/trick.js'
import { TRICK_TAVOLA } from '../src/trick-tavola.js'
import { neveNelleMani, Tremito } from '../src/tremito.js'

let male = 0; const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${cosa} ${typeof dati === 'string' ? dati : JSON.stringify(dati)}`) }
const D = (o) => ({ v: 14, spigolo: 0, attrezzo: 'sci', ...o }), piega = (m) => (m.piegaS + m.piegaD) / 2, M = (x, y, o, d) => misura({ x, y }, D(d), o)

// ── la levetta
const forma = (m) => Math.min(1 - 0.45 * raccoltoDa(piega(m)), chinato(m)), avanti = M(0, 1), uovo = M(0, 1, { uovo: 1 }), ferma = M(0, 0)
ok('tutta avanti ci si abbassa ma non si va a uovo', piega(avanti) > piega(ferma) + 12 && raccoltoDa(piega(avanti)) === 0 && avanti.bustoAvanti < 50, [piega(ferma), piega(avanti)])
ok('avanti e in curva piena: ancora niente uovo', raccoltoDa(piega(M(1, 1))) === 0, piega(M(1, 1)).toFixed(1))
ok('schiacciata: uovo pieno, anche mollando avanti', raccoltoDa(piega(uovo)) > 0.95 && raccoltoDa(piega(M(0, 0, { uovo: 1 }))) > 0.95)
ok('in aria meno resistenza a ogni passo: ferma, avanti, uovo', forma(ferma) === 1 && forma(avanti) < 0.85 && forma(uovo) < forma(avanti) - 0.2, [forma(ferma), forma(avanti), forma(uovo)].map((q) => +q.toFixed(2)))
ok('a uovo si sterza meno', Math.abs(spigoloDa(M(1, 0, { uovo: 1 }))) < Math.abs(spigoloDa(M(1, 0))) * 0.7)
ok('anche con la tavola avanti non è raccolto', piega(M(0, 1, {}, { attrezzo: 'tavola' })) <= 55, piega(M(0, 1, {}, { attrezzo: 'tavola' })))
{ let prima = -1, su = true, salto = 0; for (let i = 0; i <= 100; i++) { const [x] = levetta(i / 100, 0, 0.11, 0.5), s = Math.abs(spigoloDa(M(x, 0))); if (s < prima - 1e-6) su = false; salto = Math.max(salto, prima < 0 ? 0 : s - prima); prima = s } ok('lo sterzo cresce sempre e senza scalini', su && salto < 2.6 && prima > 45, [prima.toFixed(1), salto.toFixed(2)]) }
{ const lento = levetta(0.4, 0, 0.11, 0.38)[0], forte = levetta(0.4, 0, 0.11, 0.62)[0]; ok('forte, il centro è più fine; in fondo è uguale', forte < lento * 0.85 && levetta(1, 0, 0.11, 0.38)[0] === levetta(1, 0, 0.11, 0.62)[0], [lento, forte].map((q) => +q.toFixed(3))) }

// ── spazzaneve e racchettata
{ const L = [0.3, 0.55, 0.8, 1].map((q) => { const m = M(0, -q), d = {}; for (let i = 0; i < 90; i++) leggiFreno(d, m, 1 / 60); return { a: +attrito(d, 1).toFixed(2), s: +d.spazza.toFixed(2), t: Math.abs(d.derapata) } }); ok('indietro è sempre spazzaneve, e più tiri più freni', L.every((q, i) => q.t < 0.01 && q.s > 0 && (!i || q.a > L[i - 1].a + 0.2)) && L[3].a > 4.2, L) }
{ const m = M(1, -0.8), dritto = M(0, -0.8); ok('a spazzaneve si gira ancora', Math.abs(spigoloDa(m)) > 25 && (dritto.lato ?? 0) === 0, spigoloDa(m).toFixed(1)); misura({ x: 0, y: 0 }, D()); const d = {}, t = misura({ x: 0.2, y: -1 }, D(), { traversa: true }); for (let i = 0; i < 90; i++) leggiFreno(d, t, 1 / 60); ok('con la presa tenuta ci si mette di traverso', Math.abs(d.derapata) > 0.9, d.derapata.toFixed(2)); misura({ x: 0, y: 0 }, D()) }
/** Sul piatto, battendo il tasto ogni `ogni` secondi: velocità dopo 14 s, colpi al secondo. */
const batti = (ogni, tieni = false) => { const d = new Discesa({ pendenza: 0 }), B = new Battuta(); d.v = 0; let t = 9, colpi = 0; for (let i = 0; i < 60 * 14; i++) { t += 1 / 60; const p = !!ogni && t >= ogni; if (p) t = 0; if (B.passo(1 / 60, p, tieni)) d.racchette.accoda(B.k); else if (tieni && !d.racchette.rema) d.racchette.batti(B.k); const era = d.racchette.forza; d.spingi(null, 1 / 60, 1); if (d.racchette.forza > era) colpi++; d.v = Math.max(0, d.v - (9.81 * 0.045 + 0.0068 * d.v * d.v) / 60) } return { v: +d.v.toFixed(1), al: +(colpi / 14).toFixed(2) } }
{ const P = [1.2, 0.7, 0.45, 0.3, 0.2, 0.1].map((q) => batti(q)); ok('più in fretta batti, più vai', P.every((q, i) => !i || q.v >= P[i - 1].v - 0.05) && P[3].v > P[0].v + 1.5, P); ok('ma c’è un massimo', P[5].v - P[4].v < 0.3 && P[5].al < 2.6 && P[5].v < 10.5, [P[4], P[5]]); ok('tenuto giù racchetta con calma', batti(0, true).al > 0.9 && batti(0, true).v < P[4].v - 0.8, batti(0, true)) }

// ── i tasti dei trick
ok('un saltino non chiede niente, un volo lungo cinque tasti', quanti(0.5) === 0 && quanti(0.8) === 2 && quanti(1.2) >= 3 && quanti(3) === 5, [0.5, 0.8, 1.2, 1.6, 3].map(quanti))
for (const [n, L] of [['sci', TRICK], ['tavola', TRICK_TAVOLA]]) { const F = ['su', 'des', 'giu', 'sin'].map((v) => figura(L, v).id); ok(`${n}: quattro tasti, quattro figure diverse`, new Set(F).size === 4 && !F.includes('giro'), F) }
{ const C = new Combo(); let doppi = 0; for (let k = 0; k < 200; k++) { C.via(); C.parti(5); doppi += C.L.some((v, i) => v === C.L[i - 1]) } ok('mai due tasti uguali di fila', !doppi) }
const gioca = (n, giusti) => { const C = new Combo(); C.parti(n); for (const g of giusti) C.premi(g ? C.L[C.i] : ['su', 'des', 'giu', 'sin'].find((v) => v !== C.L[C.i])); return C.chiudi() }
ok('tutto giusto: nessuna colpa', gioca(4, [1, 1, 1, 1]).grave === 0); ok('uno su tre: ci si salva barcollando', gioca(3, [1, 0, 1]).grave <= SALVO); ok('uno su due non basta', gioca(2, [1, 0]).grave > SALVO); ok('lasciarli lì pesa quasi come sbagliarli', gioca(4, [1]).grave > 0.6 && gioca(4, [1]).grave < gioca(4, [1, 0, 0, 0]).grave); ok('la gravità cresce con gli sbagli', [0, 1, 2, 3, 4].every((s, i, a) => !i || gravita(4, s, 0) > gravita(4, a[i - 1], 0)))
{ const C = new Combo(); C.prepara(3); C.premi('su'); ok('prima dello stacco i tasti non contano', C.i === 0); const era = C.L.join(); C.parti(4); ok('quelli già letti restano gli stessi', C.L.slice(0, 3).join() === era && C.L.length === 4) }

// ── quanto male si cade
const casca = (grave) => { const F = [], modi = {}; for (let k = 0; k < 160; k++) { const d = { v: 13, spigolo: 0, cade: true, immune: 0, eventi: [], modo: undefined }; cadi(d, 'trick', 1, grave); F.push(d.caduta.B.forza); modi[d.caduta.modo] = 1 } return { f: F.reduce((a, b) => a + b) / F.length, modi: Object.keys(modi) } }
const poco = casca(0.4), medio = casca(0.67), tanto = casca(1); ok('più sbagli, più forte la botta', poco.f < 0.31 && medio.f > poco.f + 0.15 && tanto.f > medio.f + 0.2, [poco.f, medio.f, tanto.f].map((q) => +q.toFixed(2)))
ok('di poco ci si siede, di tanto si vola', poco.modi.every((m) => ['seduta', 'anca', 'inciampo', 'fianco', 'faccia'].includes(m)) && !tanto.modi.some((m) => ['seduta', 'anca', 'inciampo'].includes(m)), [poco.modi, tanto.modi])

// ── le mani
const N = (o) => neveNelleMani({ v: 16, spigolo: 0, sbando: 0, fresca: 0, gelo: 0, scossoni: 0, ...o })
ok('in aria e da fermi silenzio', N({ aria: 0.4 }).join() === '0,0' && N({ v: 0.2 }).join() === '0,0'); ok('la lamina si sente nel motore piccolo, la farina nel grosso', N({ spigolo: 45 })[1] > N({})[1] * 2 && N({ fresca: 1 })[0] > N({})[0] * 2, [N({ spigolo: 45 }), N({ fresca: 1 })].map((q) => q.map((x) => +x.toFixed(3)))); ok('di traverso raschia più di tutto, sul ghiaccio di più', N({ sbando: 1 })[1] > N({ spigolo: 45 })[1] && N({ sbando: 1, gelo: 1 })[1] > N({ sbando: 1 })[1])
{ const L = [], pad = { vibrationActuator: { effects: ['dual-rumble', 'trigger-rumble'], playEffect: async (c, q) => { L.push([c, q]) }, reset: async () => { L.push(['zitto']) } } }, T = new Tremito({ pad: () => pad, tipo: () => 'ps' }); T.colpo(1, 0.5, 200, [0, 1]); for (let i = 0; i < 40; i++) T.passo(1 / 60)
  const f = L.filter((q) => q[0] === 'dual-rumble').map((q) => q[1].strongMagnitude); ok('una botta parte subito, scende e poi tace', f[0] > 0.9 && f.every((q, i) => !i || q <= f[i - 1]) && L.at(-1)[0] === 'zitto', f.map((q) => +q.toFixed(2))); ok('e arriva nel grilletto, se il pad lo sa fare', L.some((q) => q[0] === 'trigger-rumble' && q[1].rightTrigger === 1)); L.length = 0; T.forza = 0; T.colpo(1, 1, 200); T.continuo(1, 1); for (let i = 0; i < 20; i++) T.passo(1 / 60); ok('spenta è spenta', !L.some((q) => q[0] !== 'zitto')) }
console.log(male ? `${male} DA GUARDARE` : 'tutto ok'); process.exit(male ? 1 : 0)
