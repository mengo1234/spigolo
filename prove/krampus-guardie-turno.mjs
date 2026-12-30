// Le guardie del villone al lavoro, senza grafica ma col paese, le strade e i dialoghi veri: ci si avvicina, i gemelli prendono posto, parlano una volta sola per intero, poi a coppie. node prove/krampus-guardie-turno.mjs
import { Krampus, CHI } from '../src/krampus.js'
import { posti } from '../src/krampus-giornata.js'
import { VILLONE as V } from '../src/krampus-posti.js'
import { ALT, ANCORA, TENDA } from '../src/krampus-guardie.js'
import { Dialogo } from '../src/dialogo.js'
const DT = 1 / 30, prove = [], prova = (n, ok, nota = '') => { prove.push(ok); console.log(ok ? '✓' : '✗ NO', n, nota) }, dado = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
const A = V.arrivo, F = posti().fuoco[0], dir = (() => { const x = F.x - A.x, z = F.z - A.z, l = Math.hypot(x, z); return { x: x / l, z: z / l } })(), a = (m) => ({ x: A.x + dir.x * m, z: A.z + dir.z * m, v: 0 })
function scena({ chi = CHI, seme = 5, voce = 1.4, scelta = 0 } = {}) {
  const S = { ev: [], D: null, t: 0, copioni: [], tu: a(100) }
  const K = S.K = new Krampus({ caso: dado(seme), mondo: { posti: posti(), chi }, gioco: { b: () => 0, manda: (t, q) => { S.ev.push([S.t, t, q]); if (t === 'krampus:dice' && q.testo.endsWith('…')) q.k.detto.dura = voce /* come fa voci-intorno.js: dura quanto la voce */ },
    apri: (C, persone, x, fine) => { S.copioni.push([S.t, C]); S.D = new Dialogo(C, { persone: { bomba: { chi: { id: 'bomba', nome: 'Bomba' }, dice() {}, senti() {}, fai() {}, siGira() {} }, ...persone }, x }); S.fine = fine } } })
  for (const k of K.L) k.b = { fame: 0.1, sonno: 0, noia: 0, freddo: 0, solo: 0, stanco: 0 }
  S.H = K.banda.di('hias'); S.Q = K.banda.di('hois')
  S.va = (sec, prima) => { for (let i = 0; i < sec / DT; i++) { S.t += DT; prima?.(); const o = S.sguardo ? { x: S.tu.x, y: 1.7, z: S.tu.z, ...((dx, dy, dz) => { const l = Math.hypot(dx, dy, dz); return { dx: dx / l, dy: dy / l, dz: dz / l } })(S.H.x - S.tu.x, -0.3, S.H.z - S.tu.z) } : { x: S.tu.x, y: 1.7, z: S.tu.z, dx: 0, dy: -1, dz: 0 }
    K.passo(DT, S.tu, o, { luce: 1, freddo: 0 }, !!S.D); if (S.D) { if (S.D.scelta) S.D.comando(['no', 'si', 'parla'][scelta]); S.D.passo(DT); if (S.D.finito) { S.D = null; S.fine() } } } return S }
  S.dette = (L) => S.ev.filter(([, t, q]) => t === 'krampus:dice' && L.some(([c, x]) => c === q.chi && x === q.testo)); return S
}
const tutte = ANCORA.flat()
{ const S = scena(), g = S.K.banda.P.guardie; S.va(20); prova('da lontano fanno la loro giornata', !S.H.guardia && !S.Q.guardia)
  S.tu = a(40); let t = 0, muro = 0, passo = 0, X = [S.H, S.Q].map((k) => [k.x, k.z]); S.va(90, () => { if (!S.pronte) t += DT; if (S.K.guardie.pronti([S.H, S.Q])) S.pronte = true; [S.H, S.Q].forEach((k, i) => { passo = Math.max(passo, Math.hypot(k.x - X[i][0], k.z - X[i][1]) / DT); X[i] = [k.x, k.z]; if (!k.capanna && !S.K.banda.libero(k.x, k.z, -0.05)) muro += DT }) })
  prova('quando ti avvicini vanno al loro posto', S.pronte && [S.H, S.Q].every((k, i) => Math.hypot(k.x - g[i].x, k.z - g[i].z) < 0.8), `${t.toFixed(0)} s, al massimo ${passo.toFixed(1)} m/s, dentro i muri ${muro.toFixed(1)} s`); prova('camminando, senza salti e senza passare nei muri', passo < 4 && muro < 0.5)
  const verso = [S.H, S.Q].map((k) => { const u = Math.atan2(A.x - k.x, -(A.z - k.z)); return Math.abs(Math.atan2(Math.sin(u - k.rotta), Math.cos(u - k.rotta))) }); prova('guardano verso chi arriva', verso.every((x) => x < 1.1), verso.map((x) => (x * 57.3).toFixed(0) + '°').join(' '))
  S.tu = a(14); S.sguardo = true; S.va(5); S.sguardo = false; prova('guardarle non le offende', !S.ev.some(([, t, q]) => t === 'krampus:fissa' && (q.chi === 'hias' || q.chi === 'hois')))
  S.tu = { ...a(1), v: 3 }; S.va(1); prova('se passi di corsa non ti fermano', !S.copioni.length); S.tu = a(1); S.va(1); prova('la prima volta parte il discorso intero', S.copioni.length === 1 && S.copioni[0][1] === ALT && !!S.D)
  S.va(90); prova('finisce, e tutti e due restano al loro posto', !S.D && !S.K.con && !S.H.fase && !S.Q.fermo && S.K.guardie.visto && S.K.guardie.pronti([S.H, S.Q])); prova('dopo un po’ si muove la tenda, una volta sola', S.dette(TENDA).length === 4 && S.ev.filter(([, t]) => t === 'krampus:tenda').length === 1, S.dette(TENDA).length + ' battute')
  const giri = []; for (let i = 0; i < 4; i++) { S.tu = a(35); S.va(80); const n = S.dette(tutte).length; S.tu = a(1); S.va(12); giri.push(S.dette(tutte).slice(n).map(([, , q]) => q.testo)) }
  prova('le altre volte una coppia, a rotazione', giri.every((r, i) => r.length === 2 && r.join() === ANCORA[i % 3].map((x) => x[1]).join()), giri.map((r) => r.length).join(' ')); prova('e mai due volte il discorso', S.copioni.filter(([, C]) => C === ALT).length === 1)
  const D = S.dette(tutte), buchi = []; for (let i = 0; i < D.length; i += 2) buchi.push(D[i + 1][0] - D[i][0] - 1.4); prova('Hois attacca appena Hias tace', buchi.length > 3 && buchi.every((x) => x > -1e-6 && x < 0.12), buchi.map((x) => x.toFixed(2)).join(' ')); prova('e la sua voce è già annunciata', D.length > 7 && D.every(([, , q], i) => i % 2 ? !q.poi : q.poi?.chi === 'hois' && q.poi.testo === D[i + 1][2].testo))
  S.tu = a(100); S.va(3); const via = !S.H.guardia && !S.Q.guardia; S.va(200); prova('se te ne vai smontano e tornano alla loro giornata', via && (S.H.stato !== 'lavora' && S.Q.stato !== 'lavora')) }
for (const scelta of [1, 2]) { const S = scena({ scelta }); S.tu = a(40); S.va(90); S.tu = a(1); S.va(60); prova(`scelta ${scelta + 1}: il discorso finisce`, S.copioni.length === 1 && !S.D && !S.K.con && !S.H.fase && !S.Q.fermo) }
{ const S = scena({ chi: CHI.slice(0, 7) }); S.tu = a(1); S.va(60); prova('senza i gemelli non succede niente', !S.copioni.length && !S.ev.some(([, , q]) => q?.chi === 'hias')) }
{ const S = scena(); S.Q.stato = 'dorme'; S.Q.b.sonno = 0.95; S.tu = a(1); S.va(60); prova('se uno dorme non c’è guardia', !S.copioni.length && !S.H.guardia) }
{ const S = scena(); S.tu = a(40); S.va(90); S.K.guardie.visto = true; S.tu = a(1); for (let i = 0; i < 200 && !S.dette(tutte).length; i++) S.va(0.1); const via = S.dette(tutte).length === 1; S.K.lite.colpito('hias', 8, { arma: 'mani' }); S.va(6); prova('se scoppia una lite lasciano la guardia e la frase si ferma', via && S.dette(tutte).length === 1 && !S.H.guardia && !!S.H.lite) }
{ const S = scena(); S.tu = a(40); S.va(90); S.tu = a(1); S.va(3); S.K.lite.colpito('hois', 8, { arma: 'mani' }); let ok = true; try { S.va(20) } catch (e) { ok = false; console.log(e.stack) } prova('un colpo a metà discorso non rompe niente', ok && S.Q.fermo !== 'guardia') }
{ const S = scena(); S.tu = a(40); S.va(90); S.K.M.bimbi = () => true; S.tu = a(1); S.va(30); const zitte = !S.copioni.length && !S.dette(tutte).length; S.K.M.bimbi = () => false; S.va(8); prova('con un bambino vicino stanno zitte, poi riprendono', zitte && S.copioni.length === 1) }
{ const S = scena(); S.tu = a(40); S.va(90); S.K.guardie.visto = true; S.tu = a(1); for (let i = 0; i < 200 && !S.dette(tutte).length; i++) S.va(0.1); S.K.M.bimbi = () => true; S.va(8); prova('se il bambino arriva a metà coppia si fermano lì', S.dette(tutte).length === 1) }
const no = prove.filter((x) => !x).length; console.log(no ? `NON PASSA (${no})` : 'Tutte passate'); process.exit(no ? 1 : 0)
