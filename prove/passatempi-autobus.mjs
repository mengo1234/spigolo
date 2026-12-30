// Chi è seduto sull'autobus fa qualcosa: il telefono sta in mano solo mentre lo guarda, chi chiacchiera lo fa col vicino, e scendendo il telefono torna in tasca.
import { carica, INDICE as I } from '../src/persone-corpo.js'
import { readFile } from 'node:fs/promises'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { passatempo, riponi, scegli, vicini } from '../src/passatempi-autobus.js'
const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await carica(); globalThis.fetch = rete
let male = 0, presi = 0; const ok = (v, che, ...a) => { if (!v) male++; console.log(v ? 'ok ' : 'NO ', che, ...a) }
const cose = { prendi: (tipo) => (presi++, { tipo }), nascondi() {}, lascia() { presi-- } }, visti = {}
const gente = [['nonno', 4], ['sciatrice', 51], ['montanaro', 13], ['sciatore', 9], ['sciatrice', 1], ['bambino', 5]].map(([tipo, seme]) => { const spec = vesti(tipo, seme); return { seme, t: 0, spec, cose: [], m: {}, corpo: new Corpo(new Posa(spec.forma, spec.scala), seme, spec.scala ?? 1) } })
const posti = [[0.38, 0], [0.38, 0.85], [-0.38, -3], [-0.38, -4.5], [0.38, -6], [-0.38, 3]], V = vicini(gente.map((p, i) => ({ p, x: posti[i][0], z: posti[i][1] })))
gente.forEach((p, i) => { [p.corpo.x, p.corpo.z] = posti[i]; p.corpo.nuovo = true })
ok(V[0] === gente[1] && V[1] === gente[0] && V[3] === null, 'due sedili vicini fanno una coppia'); let storti = 0, soli = 0, bimbo = 0, lontano = 0, n = 0; const M = {}
for (let t = 0; t < 400; t += 1 / 20) gente.forEach((p, i) => {
  const S = scegli(p, t, V[i]); visti[S.fa] = (visti[S.fa] ?? 0) + 1; p.t = t; passatempo(p, { t, lato: Math.sign(posti[i][0]), amico: V[i], cose }); p.corpo.quadro(1 / 20, 0); if (p.corpo.X.some((v) => !Number.isFinite(v))) storti++
  if (p.telBus && !p.telBus.via && S.fa !== 'telefono') soli++; if (i === 5 && S.fa === 'telefono') bimbo++; if (i < 2 && (S.fa === 'parla') !== (scegli(gente[1 - i], t, p).fa === 'parla')) soli++
  if (t > 3 && S.fa === 'telefono' && S.u > 4 && S.manca > 4) { const a = p.corpo.posa.punto(M, 'R_Hand', 0, 0, 0) ?? M, x = [a.x, a.y, a.z], b = p.corpo.posa.punto(M, 'Head', 0, 0, 0) ?? M, d = Math.hypot(b.x - x[0], b.y - x[1], b.z - x[2]); n++; if (d < 0.28 || d > 0.66) lontano++ }
})
ok(['telefono', 'finestrino', 'parla', 'dorme'].every((k) => visti[k]) && !storti && !soli && !bimbo, 'c’è chi guarda il telefono, chi fuori, chi chiacchiera e chi dorme', JSON.stringify(visti), storti, soli, bimbo)
ok(n && !lontano, 'il telefono si legge a una distanza giusta dagli occhi', `${lontano} su ${n}`); for (const p of gente) riponi(p, cose); ok(presi === 0 && gente.every((p) => !p.cose.length), 'scendendo il telefono torna in tasca')
console.log(male ? `${male} cose non vanno` : 'tutto bene'); process.exit(male ? 1 : 0)
