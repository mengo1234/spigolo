// node prove/krampus-campo.mjs — il campo agganciato alle funzioni vere del gioco: si sente la neve dei salti, i muri fermano, chi vola passa, nessuna linea è sbarrata.
import { campoKrampus, urtoCampo, nelVillaggio, SGOMBRI } from '../src/krampus-campo.js'
import { POSTI, quotaPark } from '../src/krampus-posti.js'
import { Sorprese } from '../src/sorprese.js'
let male = 0; const ok = (t, s) => { console.log(s ? 'ok  ' : 'NO  ', t); if (!s) male++ }
const S = Object.assign(Object.create(Sorprese.prototype), { rampe: [{ x: -500, z: 0, tx: 0, tz: 1 }], parco: [], box: [] }), M = { altezza: () => 0, urto: () => null }, prima = S.quota(-500, 1); campoKrampus(M, S)
ok('i trampolini di prima si sentono uguali', S.quota(-500, 1) === prima && prima > 0 && S.quota(5000, 0) === 0 || S.quota(5000, 0) == null)
const linea = (P, f) => { let n = 0; for (let i = 1; i < P.length; i++) for (let t = 0; t <= 1; t += 0.01) { if (f(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t)) n++ } return n }, xy = (p) => [p.x, p.z]
for (const r of POSTI.rampe) {
  const tx = Math.sin(r.giro), tz = Math.cos(r.giro), rotta = Math.atan2(tx, -tz), su = [r.x - tx * 0.05, r.z - tz * 0.05]
  if (r.tipo === 'salto') {
    ok(`${r.nome}: si sente il ciglio a ${S.quota(...su).toFixed(2)} m`, Math.abs(S.quota(...su) - r.alto) < 0.1)
    ok(`${r.nome}: a 10 metri si sente «${S.davanti(r.x - tx * 10, r.z - tz * 10, rotta).toFixed(1)} m», al contrario niente`, Math.abs(S.davanti(r.x - tx * 10, r.z - tz * 10, rotta) - 10) < 0.01 && S.davanti(r.x - tx * 10, r.z - tz * 10, rotta + Math.PI) == null)
    const g = S.mira(r.x - tx * 12 + tz * 2, r.z - tz * 12 - tx * 2, rotta) - rotta, lato = S.mira(r.x - tx * 12, r.z - tz * 12, rotta) - rotta, n = (a) => Math.atan2(Math.sin(a), Math.cos(a)); ok(`${r.nome}: la mira porta sull'asse (${(n(g) * 57.3).toFixed(0)}° da due metri di lato, ${(n(lato) * 57.3).toFixed(0)}° dal centro)`, Math.abs(n(lato)) < 0.02 && Math.abs(Math.abs(n(g)) - Math.atan(2 / 7)) < 0.05)
    const f = [r.x + tx * 0.9, r.z + tz * 0.9]; M.tu = { y: 0 }; const basso = M.urto(...f); M.tu = { y: 1.4 }; const volo = M.urto(...f); M.tu = null; ok(`${r.nome}: la faccia ferma chi arriva dal basso e lascia passare chi vola`, basso && !volo)
  }
  ok(`${r.nome}: niente muri sulla linea`, linea([xy(r.ingresso), xy(r.uscita)], (x, z) => urtoCampo(x, z, 2)) === 0)
}
for (const [n, v] of [['entrata', POSTI.entrata.via], ['partenza', POSTI.partenza.via], ['imbocco', POSTI.imbocco.via]]) ok(`${n}: niente muri sulla via`, linea(v, (x, z) => urtoCampo(x, z)) === 0)
for (const c of POSTI.capanne) { M.aPiedi = false; ok(`${c.id}: il muro ferma chi scia, a piedi lo sentono le maglie`, M.urto(c.x, c.z) && ((M.aPiedi = true), !M.urto(c.x, c.z))) } M.aPiedi = false
{ let n = 0; for (const p of [...POSTI.capanne, ...POSTI.rampe, ...POSTI.rampe.map((r) => r.ingresso), ...POSTI.rampe.map((r) => r.uscita), POSTI.fuoco, POSTI.tavolo]) if (!nelVillaggio(p.x, p.z) || !SGOMBRI.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r - 3)) { n++; console.log('     scoperto', p.nome ?? p.id, p.x.toFixed(0), p.z.toFixed(0)) } ok('capanne, salti e rincorse stanno dove non nascono alberi né massi', !n) }
console.log(male ? male + ' da rifare' : 'tutto bene'); process.exit(male ? 1 : 0)
