// Le cadute di chi gioca: cambiano col salto, non saltano da una posa all'altra, fanno male in proporzione e lasciano sempre continuare. node prove/cadute.mjs
import { aTerra, cadi, posaCaduta } from '../src/caduta.js'
import { tocca } from '../src/atterraggio.js'
import { FIGURE, cadutaTavola } from '../src/tavola-cade.js'
import { ferisci, parteDi, quantoMale, soffri } from '../src/male.js'

let male = 0; const dico = (ok, testo) => { console.log(ok ? '  ok ' : '  NO ', testo); if (!ok) male++ }
const pendio = (g) => ({ altezza: (x, z) => z * g })
/** Una caduta intera, a 60 al secondo: come si è caduti, quanto dura, quanti metri, quanto male, il passo più lungo di una parte del corpo in un fotogramma. */
function caduta({ g = 0.25, vn, alto = vn ** 2 / 20, v, storto = 0, piega = 40, fresca = 0, causa = 'atterraggio' }) {
  const d = { cade: true, v, rotta: 0, corsa: storto ? -storto : undefined, spigolo: 0, x: 0, z: 0, eventi: [], mondo: pendio(g), fresca, fonda: fresca * 0.42, gelo: 0 }
  if (vn) tocca(d, vn, alto, piega); if (!d.caduta) cadi(d, causa, 1)
  const c = d.caduta; let t = 0, prima = null, salto = 0, dove = '', guasti = 0, su = 0
  while (d.caduta && t < 30) {
    aTerra(d, 1 / 60); t += 1 / 60; su = Math.max(su, c.h ?? 0); if (!d.caduta) break; const C = posaCaduta({}, c).caduto; if (!C) { prima = null; continue }
    const P = [C.a, ...C.m, ...C.p], corpo = [0, 1, 2].map((j) => C.a[j]); if (P.flat().concat(C.su, C.fr).some((q) => !Number.isFinite(q)) || P.some((q) => q[1] < 0.05)) guasti++
    if (prima && c.t > 0.2) { const l = Math.hypot(...corpo.map((q, j) => q - prima[j])); if (l > salto) { salto = l; dove = `${c.modo} a ${c.t.toFixed(2)}` } } prima = corpo
  }
  return { modo: c.modo, B: c.B, t, metri: c.s, giri: (c.capriole ?? 0) + (c.rotoli ?? 0), quanto: quantoMale(d), sangue: d.male?.nuove.some((q) => q.sangue) ?? false, sci: c.sci.length, salto, dove, guasti, su, fine: !d.caduta }
}
const tante = (o, n = 200) => Array.from({ length: n }, () => caduta(o)), media = (L, k) => L.reduce((a, q) => a + +q[k], 0) / L.length
const conta = (L) => Object.entries(L.reduce((a, q) => ({ ...a, [q.modo]: (a[q.modo] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).map(([n, k]) => `${n} ${Math.round(100 * k / L.length)}%`).join(', ')
const CASI = { 'scivolone': { vn: 2, v: 5, g: 0.18 }, 'saltino storto': { vn: 5, v: 11, storto: 1.2, g: 0.22 }, 'salto alto': { vn: 10, v: 12, piega: 10, g: 0.18 }, 'lungo e veloce': { vn: 9, v: 21, storto: 0.9, piega: 20, g: 0.45 }, 'fresca': { vn: 8, v: 13, piega: 8, fresca: 1, g: 0.3 }, 'fresca veloce': { vn: 12, v: 19, storto: 1, fresca: 1, g: 0.5 } }
const R = {}; for (const [n, o] of Object.entries(CASI)) { const L = R[n] = tante(o); console.log(`${n}: forza ${L[0].B.forza.toFixed(2)} · ${media(L, 't').toFixed(1)} s (max ${Math.max(...L.map((q) => q.t)).toFixed(1)}) · ${media(L, 'metri').toFixed(0)} m · giri ${media(L, 'giri').toFixed(1)} · su ${media(L, 'su').toFixed(2)} m · sci persi ${media(L, 'sci').toFixed(1)} · male ${media(L, 'quanto').toFixed(2)} · sangue ${Math.round(100 * media(L, 'sangue'))}%\n     ${conta(L)}`) }
const tutte = Object.values(R).flat(), peggio = tutte.reduce((a, q) => (q.salto > a.salto ? q : a))
dico(new Set(tutte.map((q) => q.modo)).size >= 10, `${new Set(tutte.map((q) => q.modo)).size} modi diversi di cadere`)
dico(tutte.every((q) => !q.guasti), 'niente numeri rotti e niente corpo sotto la neve')
dico(peggio.salto < 0.2, `il bacino non salta da un posto all'altro: al massimo ${(100 * peggio.salto).toFixed(0)} cm in un fotogramma (${peggio.dove})`)
dico(tutte.every((q) => q.fine && q.t < 12), `ci si rialza sempre, al più tardi dopo ${Math.max(...tutte.map((q) => q.t)).toFixed(1)} s`)
const M = (n) => media(R[n], 'quanto'), T = (n) => media(R[n], 't')
dico(M('scivolone') < 0.02 && M('saltino storto') < M('salto alto') && M('salto alto') > 0.45, 'più in alto e più forte, più male; lo scivolone non fa niente')
dico(T('scivolone') < 3.6 && T('salto alto') > T('scivolone') + 1.5, 'dopo una botta forte ci si rialza più piano')
dico(media(R.scivolone, 'sci') < 0.1 && media(R['lungo e veloce'], 'sci') > 1, 'gli sci si sganciano solo con una botta vera')
dico(!R.scivolone.some((q) => q.sangue) && !R['saltino storto'].some((q) => q.sangue) && media(R['salto alto'], 'sangue') > 0.1 && media(R['salto alto'], 'sangue') < 0.8, 'il sangue solo dalle botte forti, e non sempre')
{ const d = { eventi: [] }; ferisci(d, { dove: 'spalla', quanto: 1, lato: -1 }); dico(d.male.braccioS === 1 && parteDi('ginocchio', 1) === 'gambaD' && d.eventi[0].tipo === 'ferito', 'ferisci(): la spalla sinistra è il braccio sinistro'); let t = 0; while (d.male && t < 300) { soffri(d, 0.1); t += 0.1 } dico(t > 40 && t < 90, `il male più forte passa in ${t.toFixed(0)} s`); ferisci(d, { dove: 'viso', quanto: 1 }); t = 0; while (d.male && t < 300) { soffri(d, 0.1, 14); t += 0.1 } dico(t < 7, `al rifugio in ${t.toFixed(0)} s`) }
{ // chi cade mentre è ancora in aria batte solo quando tocca
  const d = { cade: true, v: 16, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], mondo: pendio(0.3), fresca: 0, gelo: 0 }; tocca(d, 9, 4, 20); if (!d.caduta) cadi(d, 'atterraggio', 1); const c = d.caduta; for (let i = 0; i < 60; i++) { d.aria = 0.1 + i / 60; aTerra(d, 1 / 60) } const inAria = d.male == null && c.t < (c.batte ?? 0.45); d.aria = 0; for (let i = 0; i < 30; i++) aTerra(d, 1 / 60); dico(inAria && c.t >= (c.batte ?? 0.45), 'in volo la botta aspetta, a terra arriva') }
{ // con la tavola: ogni modo ha la sua figura, dalle punte e dai talloni
  const F = new Set(); let rotti = 0; for (const modo of Object.keys(FIGURE)) for (const punte of [true, false]) { F.add(FIGURE[modo][punte ? 0 : 1]); for (const lato of [1, -1]) for (let t = 0; t < 3.4; t += 0.05) { const f = cadutaTavola({ t, vero: t, modo, punte, seme: 0.37, rialzo: 'svelto', v0: 14, lato, h: 0 }, lato); if ([f.a, f.su, f.fr, ...f.m, ...f.g, f.c, f.t, f.te, [f.gira]].flat().some((q) => !Number.isFinite(q))) rotti++ } }
  dico(F.size >= 12 && !rotti, `con la tavola ${F.size} figure diverse, niente numeri rotti`) }
process.exit(male ? 1 : 0)
