// node prove/krampus-conta.mjs — ogni pezzo del villaggio si costruisce: numeri sani, entro il suo peso, e la neve dei salti sta dove la fisica la sente.
import { Cantiere, materiali } from '../src/edile.js'
import { tinte } from '../src/krampus-cose.js'
import { pezzi } from '../src/krampus-officina.js'
import { POSTI, quotaPark } from '../src/krampus-posti.js'
import { montagna } from './montagna.mjs'
const { mondo: W } = montagna(), alt = (x, z) => W.altezza(x, z), M = materiali(), T = tinte(M); let male = 0, S = 0, F1 = 0; const ok = (t, s) => { console.log(s ? 'ok  ' : 'NO  ', t); if (!s) male++ }
for (const p of pezzi(alt)) {
  const C = new Cantiere(); p.fa(C, T); let a = 0, b = 0, rotti = 0; const punti = []
  for (const F of C.maglie.values()) { a += F.n / 39; if (F.g === 1) b += F.n / 39; for (let i = 0; i < F.n; i++) if (!Number.isFinite(F.v[i])) rotti++; if (F.g === 0) for (let i = 0; i < F.n; i += 13) punti.push([F.v[i], F.v[i + 1], F.v[i + 2]]) } S += a; F1 += b
  ok(`${p.id}: ${a} triangoli, ${b} solo da vicino`, !rotti && a > 1000 && a - b < 330000 && a < 560000) // da oltre 26 m restano solo le prime, da 36 m la metà
  const r = POSTI.rampe.find((q) => q.x === p.x && q.z === p.z && q.tipo === 'salto'); if (!r) continue
  let peggio = 0, dove = 0; for (let b = -r.lungo + 0.5; b < -0.2; b += 0.5) for (const a of [-1, 0, 1]) { const x = p.x + a * Math.cos(p.giro) + b * Math.sin(p.giro), z = p.z - a * Math.sin(p.giro) + b * Math.cos(p.giro), sente = alt(x, z) + quotaPark(x, z) - p.y; let v = -99; for (const q of punti) if (Math.hypot(q[0] - a, q[2] - b) < 0.16) v = Math.max(v, q[1]); if (v > -99) { dove++; if (Math.abs(v - sente) > 0.12) console.log('     a', a, 'b', b, 'disegnata', v.toFixed(2), 'sentita', sente.toFixed(2)); peggio = Math.max(peggio, Math.abs(v - sente)) } }
  ok(`${p.id}: la neve disegnata e quella che si sente differiscono al massimo di ${(peggio * 100).toFixed(1)} cm (${dove} punti)`, dove > 12 && peggio < 0.12)
}
console.log(`in tutto ${S} triangoli, ${F1} solo da vicino`); console.log(male ? male + ' da rifare' : 'tutto bene'); process.exit(male ? 1 : 0)
