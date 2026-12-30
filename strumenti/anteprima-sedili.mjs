// Chi è seduto sull'autobus contro il suo sedile, senza browser: quanto manca fra la schiena e lo schienale, e fra le ginocchia e il sedile davanti (cm).   node strumenti/anteprima-sedili.mjs
import * as K from '../src/persone-corpo.js'
import { readFile } from 'node:fs/promises'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { passatempo } from '../src/passatempi-autobus.js'
const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await K.carica(); globalThis.fetch = rete
/** Il sedile nelle coordinate del corpo (il posto sta 4 cm dietro il corpo), quote dal pavimento: la z dello schienale, il retro di quello davanti, il cuscino. */
const SCHIENALE = (y) => -0.150 - 0.19 * (y - 0.42), DAVANTI = 0.55, D = () => K.datiOssa
const pelle = (g) => { const A = g.attributes, n = A.position.count, P = [], d = D(); for (let v = 0; v < n; v++) { const x = A.position.getX(v), y = A.position.getY(v), z = A.position.getZ(v); let a = 0, b = 0, c = 0, t = 0; for (let k = 0; k < 4; k++) { const w = A.pesi4.getComponent(v, k); if (!w) continue; const o = A.ossa4.getComponent(v, k) * 12; a += w * (d[o] * x + d[o + 1] * y + d[o + 2] * z + d[o + 3]); b += w * (d[o + 4] * x + d[o + 5] * y + d[o + 6] * z + d[o + 7]); c += w * (d[o + 8] * x + d[o + 9] * y + d[o + 10] * z + d[o + 11]); t += w } P.push([a / t, b / t, c / t, A.ossa4.getX(v)]) } return P }
for (const fa of ['finestrino', 'telefono', 'dorme']) for (const [tipo, s] of [['sciatrice', 51], ['sciatore', 9], ['nonno', 4], ['montanaro', 13], ['sciatore', 2], ['sciatrice', 7]]) {
  const spec = vesti(tipo, s), k = spec.scala ?? 1, c = new Corpo(new Posa(spec.forma, spec.scala), s, k), p = { seme: s, t: 0, spec, cose: [], m: {}, corpo: c }; c.nuovo = true; c.x = c.z = c.y = c.giro = 0; const g = K.cuci([{ ...spec, riga: 0 }], 1)
  for (let i = 0; i < 700; i++) { p.t = i / 30; passatempo(p, { t: i / 30, lato: 1, fa, v: 8 }); c.quadro(1 / 30, 0) }
  c.posa.scrivi(0, 0, 0, 0, 0); const P = pelle(g), fascia = (y0, y1) => { let m = 9; for (const [x, y, z] of P) if (y > y0 && y < y1 && Math.abs(x) < 0.17) m = Math.min(m, z - SCHIENALE(y)); return (m * 100).toFixed(1).padStart(5) }, G = Math.max(...P.filter((q) => q[1] > 0.30 && q[1] < 0.62).map((q) => q[2])), V = Math.max(...P.filter((q) => q[1] > 1.02).map((q) => q[2])), giu = Math.min(...P.filter((q) => q[1] > 0.3 && Math.abs(q[2]) < 0.1 && Math.abs(q[0]) < 0.2).map((q) => q[1]))
  console.log(fa.padEnd(11), tipo.padEnd(10), 'schiena dallo schienale: reni', fascia(0.5, 0.65), 'scapole', fascia(0.75, 0.95), '· ginocchia dal sedile davanti', ((DAVANTI - G) * 100).toFixed(1).padStart(5), '· viso z', V.toFixed(2), '· cuscino', ((giu - 0.432) * 100).toFixed(1))
}
process.exit(0)
