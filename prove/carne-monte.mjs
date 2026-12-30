// Le sei scene di spigolo-carne.mjs rifatte senza browser sul terreno vero della montagna: stesso punto, stesso avvicinamento camminato, stesse misure.
// Rossa se il gesto non parte entro i passi che la partita aspetta, oltre 1 cm dentro la pelle, oltre 3 di vuoto, sul corno o col polso oltre 65°: node prove/carne-monte.mjs [--tutto: anche altri punti]
import { tu } from './giocatore-nodo.mjs'
import { mondoVero } from './mondo-vero.mjs'
import { officina } from './animali-officina.mjs'
import { readdirSync, readFileSync } from 'node:fs'
const mod = readdirSync('src').filter((f) => f.endsWith('.js')).find((f) => /export (function|const) discese/.test(readFileSync('src/' + f, 'utf8')))
const { discese } = await import('../src/' + mod), { percorso } = await import('../src/gare-aperte.js')
const { Raccolta } = await import('../src/carne-raccolta.js'), { Armi } = await import('../src/armi.js'), { Pedone } = await import('../src/a-piedi.js'), { Crollo } = await import('../src/animali-crollo.js'), { guanto, misura, lati, piega, metti } = await import('./guanto-pelle.mjs')
const M = await mondoVero(); const H = (x, z) => M.altezza(x, z), no = () => {}, dt = 1 / 60
const piste = discese(M.M.piste, (x, z) => M.grezza(x, z)).filter((q) => q.lunga > 500).map((q) => Object.assign(percorso(q.punti, q.w), { nome: q.nome, lunga: q.lunga }))
const pend = (a, b) => Math.atan(Math.hypot(H(a + 1.5, b) - H(a - 1.5, b), H(a, b + 1.5) - H(a, b - 1.5)) / 3) * 180 / Math.PI
let m = [piste[0], 150], v = 9; for (const o of piste) for (let l = 60; l < o.lunga - 60; l += 20) { const s = Math.abs(pend(...o.p(l)) - 19); if (s < v) { v = s; m = [o, l] } }
const PASSI = 280, tutto = process.argv.includes('--tutto'), scene = [['lepre', piste[0], 150, null], ...['testa', 'schiena', 'pancia', 'coda'].map((l) => ['cervo', piste[0], 150, l]), ['cervo', m[0], m[1], 'schiena']]; let male = 0
if (tutto) for (const [o, l] of [[m[0], m[1]], [piste[3], 300], [piste[7], 260], [piste[11], 220]]) for (const s of ['cervo', 'lepre']) for (const v of ['testa', 'schiena', 'pancia', 'coda']) scene.push([s, o, Math.min(l, o.lunga - 60), v])
console.log('piste', piste.length, 'punto', m[0].nome, m[1], 'pendenza', pend(...m[0].p(m[1])).toFixed(1), 'urto', M.urto(...m[0].p(m[1])))
const O = await officina()
for (const [nome, q, l, lato] of scene) {
  const [x, z] = q.p(l), [x2, z2] = q.p(l + 4), rotta = Math.atan2(x2 - x, z - z2), bx = x + Math.sin(rotta) * 2.3, bz = z - Math.cos(rotta) * 2.3
  const D = await O.carica(nome), C = D.posa({}).C; C.posa(bx, bz, rotta + 1.35); for (let i = 0; i < 20; i++) C.muovi(dt, bx, bz, rotta + 1.35, 0, 'passo', H, () => 0); const b = { nome, X: { F: D.F, O: D.O, S: D.S }, S: D.S, C, k: 1, vivo: false, giu: true }
  const K = new Crollo(C, 0.5, 0.3, H, { sx: -0.5, lato: 1 }); let n = 0; for (; n < 900 && !K.fermo; n++) K.passo(dt); K.scrivi?.(); Object.assign(b, { crollo: K, x: C.x, y: H(C.x, C.z), z: C.z })
  const V = lato ? lati(C.P)[lato] : [(x - b.x) / Math.hypot(x - b.x, z - b.z), (z - b.z) / Math.hypot(x - b.x, z - b.z)], d = { attrezzo: 'sci', x: b.x + V[0] * 1.9, z: b.z + V[1] * 1.9, v: 0, rotta: 0 }; d.y = H(d.x, d.z); d.rotta = Math.atan2(b.x - d.x, d.z - b.z); d.vesti = (p) => Armi.prototype.vesti.call({ gruppo: null }, p)
  M.animali = { vivi: [b], uccelli: [] }; M.gelo ??= () => 0; const S = { d }, P = new Pedone(M, { d }); P.scendi(); const I = { P, S, M, X: { azione: { io: { sangue: true } } }, pugni: { azzera: no }, puo: () => true, suona: no, fase: null, t: 0 }
  Object.defineProperty(Raccolta.prototype, 'v', { configurable: true, get: () => ({ zaino: {}, carne: [] }) }); const R = new Raccolta(I); R.resta = () => ({ presi: 0, resa: { q: 1, pezzi: 1 } }); R.prende = no; P.sopra = (F, p) => { if (I.fase) R.posa(I.fase, F, p) }
  const scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }, passo = () => { scena.t += dt; P.passo({ passo: { x: 0, y: 0 } }, dt); P.disegna(scena, dt); R.passo() }
  { const X = d.x, Z = d.z, giro = d.rotta; metti(P, M, ...piste[0].p(400)); for (let i = 0; i < 20; i++) passo(); metti(P, M, X, Z); d.rotta = giro } // come in partita: ci si arriva già a piedi, da un altro posto
  for (let i = 0; i < 20; i++) passo(); R.comincia(b)
  let k = 0; for (; k < 400 && !I.fase; k++) { passo(); }
  const W = [0, 1].map(() => [0, 0, 99, 0, 0])
  if (I.fase) for (let t = 0, j = 0; t < 1.45; t += dt, j++) { I.fase.t = t; passo(); R.dopo(tu); if (t > .6 && j % 12 === 0) for (const i of [0, 1]) { const w = misura(b, guanto(tu, i)), h = R.stretta?.[i], e = h ? tu.guanti[i].mano.position.distanceTo(h.p) * 100 : 99; W[i] = [Math.max(W[i][0], w.vicino * 100), Math.max(W[i][1], w.fondo * 100), Math.min(W[i][2], w.palco * 100), Math.max(W[i][3], piega(tu, i)), Math.max(W[i][4], e)] } }
  const bene = I.fase && k < PASSI && !d.caduta && Math.abs(d.y - H(d.x, d.z)) < 0.3 && W.every((q) => q[0] <= 3 && q[1] <= 1 && q[2] > 1 && q[3] < 65); if (!bene) male++
  console.log(bene ? 'ok' : 'NO', nome, lato ?? 'di fronte', q.nome, l, 'pende', pend(b.x, b.z).toFixed(0) + '°', 'fermo', K.fermo, I.fase ? 'parte dopo ' + k + ' passi' : 'NON PARTE', W.map((q, i) => (i ? 'destra' : 'sinistra') + ` manca ${q[0].toFixed(1)} entra ${q[1].toFixed(1)} corno ${q[2] > 90 ? '—' : q[2].toFixed(0)} polso ${q[3].toFixed(0)}° fuori posto ${q[4].toFixed(1)}`).join(' · '))
}
console.log(male ? male + ' DA SISTEMARE su ' + scene.length : 'TUTTO BENE, ' + scene.length + ' scene'); process.exit(male ? 1 : 0)
