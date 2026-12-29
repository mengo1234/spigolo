// Le facce della gente comune senza schermo: ognuna muove le ossa del viso abbastanza da leggersi, e nessuna assomiglia a un'altra. node prove/facce-gente.mjs
import { faccia, FACCE } from '../src/facce-gente.js'
import { B } from '../src/movimenti.js'
import { Posa } from '../src/persone-ossa.js'
import { spinta, VISO } from '../src/muscoli-viso.js'
import { INDICE, caricaCorpi, comune, datiOssa, RIGA } from '../src/persone-corpo.js'
import { readFile } from 'node:fs/promises'
const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await caricaCorpi(); globalThis.fetch = rete
let no = 0; const dico = (si, che) => { if (!si) no++; console.log(si ? '✓' : '✗ NO', che) }
const pelle = (p, x, y, c) => { const m = p.misure, o = spinta(x / 1000 / m[0], m[2] + (y / 1000 - 0.019) / m[1], 0.12 / m[1], p.mimica, [0, 0, 0], m); return o[c] * 1000 }
const ossa = (forma, che, k = 1) => { const p = new Posa(forma), V = { bocca: 0, sorriso: 0, occhi: 0, stupore: 0, broncio: 0 }; faccia(V, che, k); p.viso(V); const o = (n, c) => p.sposta[INDICE[n] * 3 + c] * 1000; return { fronte: o('SopraS', 1), storta: p.q[INDICE.SopraS * 4 + 2] * 115, angolo: o('AngoloS', 1) + pelle(p, 25, 18, 1), guancia: pelle(p, 42, 50, 1), palpebra: pelle(p, 33, 74, 1), centro: pelle(p, 0, 17, 1), V } }
for (const [chi, f] of [['uomo', {}], ['donna', { donna: 1 }], ['bambino', { bambino: 1 }]]) {
  const S = ossa(f, 'stima'), D = ossa(f, 'diffida'), P = ossa(f, 'paura'), A = ossa(f, 'allegria')
  dico(D.fronte < -4.5 && D.storta > 10 && D.angolo < -1.5 && D.angolo > -6, `${chi}, diffida: sopracciglia giù ${D.fronte.toFixed(1)} mm e in mezzo ${D.storta.toFixed(0)}°, bocca giù ${D.angolo.toFixed(1)} mm`)
  dico(P.fronte > 5 && P.storta < -10, `${chi}, paura: sopracciglia su ${P.fronte.toFixed(1)} mm, alzate in mezzo ${(-P.storta).toFixed(0)}°`)
  dico(S.angolo > 2.5 && A.angolo > 5 && S.guancia > 2.5 && S.palpebra > 1 && S.centro < S.angolo - 2 && S.V.bocca === 0 && A.V.bocca > 0.1, `${chi}, stima e allegria: angoli su ${S.angolo.toFixed(1)} e ${A.angolo.toFixed(1)} mm, guance ${S.guancia.toFixed(1)}, palpebre di sotto ${S.palpebra.toFixed(1)}, centro della bocca ${S.centro.toFixed(1)}: sorridono anche gli occhi; denti solo nell'allegria`)
}
dico(ossa({ donna: 1 }, 'diffida').fronte < ossa({}, 'diffida').fronte - 0.5, 'sui visi giovani il broncio è più forte')
{ const T = new Float32Array(57); T[B.bocca] = 0.7; T[B.occhi] = 1; T[B.sorriso] = 0.4; faccia(T, 'diffida', 1, { parla: true }); dico(Math.abs(T[B.bocca] - 0.7) < 1e-6 && T[B.occhi] === 1 && T[B.sorriso] === 0, 'chi parla tiene la sua bocca e il battito di ciglia non si perde'); const U = Float32Array.from(T); faccia(T, 'boh', 1); faccia(T, 'paura', 0); dico(T.every((x, i) => x === U[i]), 'nome sconosciuto o forza zero: niente cambia') }
{ const V = { sorriso: 1, broncio: 0 }; for (const k in FACCE.paura) V[k] ??= 0; for (let i = 0; i < 300; i++) faccia(V, 'paura', 1); dico(Object.values(V).every(Number.isFinite) && V.stupore < 1.2, 'ripetuta ogni quadro non cresce') }
{ // i muscoli restano scritti mentre la persona si muove e la stoffa molleggia: due pezzi sulle stesse caselle si cancellavano a vicenda e il sorriso spariva in partita
  const P = new Posa({}), V = { bocca: 0, sorriso: 0, occhi: 0, stupore: 0, broncio: 0 }; faccia(V, 'allegria', 1); P.viso(V); let salvi = 0
  for (let i = 0; i < 30; i++) { comune.ora.value = i / 60; P.x = 0.05 * i; P.avanti(); P.scrivi(3); if (P.mimica.every((v, k) => datiOssa[3 * RIGA + VISO * 4 + k] === v)) salvi++ }
  dico(salvi === 30 && P.mimica[0] > 0.9, `in movimento il sorriso resta scritto: ${salvi} quadri su 30`) }
console.log(no ? 'NON passa' : 'tutto passa'); process.exit(no ? 1 : 0)
