// I Krampus fuori dal villaggio guardano dove vanno: tronchi, cubi, una parete col varco, un mucchio da salire, la neve fonda. Senza grafica. node prove/krampus-intorno.mjs
import { Intorno } from '../src/krampus-intorno.js'
import { Krampus } from '../src/krampus.js'
import { P14 } from './krampus-quattordici.js'
const DT = 1 / 60, esiti = [], prova = (n, ok, x = '') => { esiti.push(!!ok); console.log(ok ? '✓' : '✗ NO', n, x) }, dado = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
const dentro = (x, z) => x > 193 && x < 258 && z > 1293 && z < 1369
/** Un campo aperto a 100 m dal villaggio. tronchi: [x, z]; muri: [x0, x1, z0, z1]. */
function campo({ tronchi = [], muri = [], calp = null, seme = 3 } = {}) {
  const S = { eventi: [] }, K = S.K = new Krampus({ caso: dado(seme), mondo: { posti: P14() }, gioco: { manda: (t, d) => S.eventi.push([t, d.chi]), apri: null } })
  const urto = (x, z) => { for (const [a, b] of tronchi) if (Math.abs(a - x) < 1.2 && Math.abs(b - z) < 1.2) return [a, b]; for (const [a, b, c, d] of muri) if (x > a && x < b && z > c && z < d) return [x, z]; return null }
  S.I = K.banda.intorno = new Intorno({ altezza: () => 0, urto, calp: () => calp, dentro }); S.urto = urto; S.tu = { x: 320, z: 1240, v: 0 }
  for (const q of K.L) { q.x = 900 + q.i * 5; q.fermo = true } S.passo = () => { S.I.passo(DT, S.tu); K.passo(DT, S.tu, null, { luce: 1, freddo: 0 }) }; return S
}
/** Un litigioso da (x, z) deve arrivare addosso a chi gioca. */
function insegue(S, x, z, sec = 30) {
  const k = S.K.banda.di('murl'); k.fermo = null; k.x = x; k.z = z; k.stato = 'siede'; k.v = 0; S.K.lite.apre(k); let dentro_ = 0, strada = 0, t = 0, salto = 0, X = k.x, Z = k.z; const scia = []
  for (; t < sec; t += DT) { S.passo(); if (S.K.lite.ora) { S.K.lite.ora.fiato = 100; S.K.lite.ora.t = 1 } const m = Math.hypot(k.x - X, k.z - Z); salto = Math.max(salto, m); strada += m; X = k.x; Z = k.z; const u = S.urto(k.x, k.z); if (u && !(Math.hypot(k.x - u[0], k.z - u[1]) > .55)) dentro_++; if (Math.floor(t / DT) % 60 === 0) scia.push([+k.x.toFixed(1), +k.z.toFixed(1)]); if (Math.hypot(k.x - S.tu.x, k.z - S.tu.z) < 2) break }
  return { arrivato: t < sec, t: +t.toFixed(1), dentro: dentro_, strada: +strada.toFixed(1), salto: +salto.toFixed(3), scia }
}
{ const r = insegue(campo(), 320, 1254); prova('in campo aperto ci arriva dritto', r.arrivato && r.strada < 15, JSON.stringify(r)) }
{ const r = insegue(campo({ tronchi: [[320, 1247], [320.9, 1249.5], [319, 1244]] }), 320, 1254); prova('tre tronchi in mezzo: li gira, non ci passa dentro', r.arrivato && !r.dentro && r.strada > 12 && r.salto < .12, JSON.stringify(r)) }
{ const r = insegue(campo({ muri: [[313, 325, 1246, 1247]] }), 320, 1254); prova('una parete larga dodici metri: fa il giro', r.arrivato && !r.dentro, JSON.stringify(r)) }
{ const r = insegue(campo({ muri: [[314, 326, 1246, 1247], [314, 315, 1246, 1252], [325, 326, 1246, 1252]] }), 320, 1250); prova('chiuso in un angolo a U: torna indietro e ne esce', r.arrivato && !r.dentro, JSON.stringify(r)) }
{ const r = insegue(campo({ muri: [[318.6, 321.4, 1238.6, 1241.4]] }), 320, 1254, 12); prova('se ci si è messi dentro qualcosa gli si ferma contro, senza entrarci', !r.dentro, JSON.stringify(r)) }
{ const r = insegue(campo({ muri: [[319, 321, 1253, 1255]] }), 320, 1254); prova('chi si trova già dentro qualcosa ne esce', r.arrivato, JSON.stringify(r)) }
// un mucchio alto un metro e dieci, largo tre metri per parte, fianchi dolci a sud e ripidi a est
{ const alto = (x, z) => { const a = Math.abs(x - 320), b = Math.abs(z - 1246); return a > 3 || b > 3 ? 0 : Math.min(1.1, (3 - b) * .6) }, calp = { pronto: true, ora: { x: 320, z: 1245 }, piano: (x, z, y, sale) => { const h = alto(x, z); return h > 0 && h <= y + sale ? { y: h } : null }, tocca: (x, y, z, r) => y - r < alto(x, z) }
  const S = campo({ calp }), k = S.K.banda.di('murl'); S.tu.z = 1246; let salto = 0, h = 0; k.fermo = null; k.x = 320; k.z = 1256; S.K.lite.apre(k); for (let t = 0; t < 20; t += DT) { S.passo(); S.K.lite.ora && (S.K.lite.ora.fiato = 100); const q = S.I.sopra(k.x, k.z); salto = Math.max(salto, Math.abs(q - h)); h = q } prova('sul mucchio ci sale', h > .5 && salto < .06, { h: +h.toFixed(2), salto: +salto.toFixed(3), z: +k.z.toFixed(1) })
  prova('un fianco ripido non si sale', S.I.chiuso(323 - .15, 1246) && !S.I.chiuso(320, 1246)); calp.ora.x = 314; const A = []; for (let x = 318; x < 322; x += .1) A.push(S.I.sopra(x, 1246)); prova('al bordo di quello che si conosce si torna giù piano', A.at(-1) === 0 && A.every((v, i) => !i || Math.abs(v - A[i - 1]) < .1), A.filter((_, i) => i % 8 === 0).map((v) => v.toFixed(2)).join(' ')) }
// la neve fonda
{ const f = (n, g) => +Intorno.fatica(n, g).toFixed(2); prova('nella neve fonda si va piano, sul battuto no', f({ fresca: 1, affondo: .4 }) < .6 && f({ fresca: 0, affondo: 0 }) === 1, `fonda ${f({ fresca: 1, affondo: .4 })}, a mezza gamba ${f({ fresca: 1, affondo: .15 })}, in salita ${f({ fresca: 1, affondo: .4 }, -.3)}`); const A = campo(), B = campo(); B.K.banda.di('murl').fatica = .5; const a = insegue(A, 320, 1256), b = insegue(B, 320, 1256); prova('e ci mette di più ad arrivare', b.arrivato && b.t > a.t * 1.3, `${a.t} s, ${b.t} s`) }
// dentro il villaggio non cambia niente
{ const S = campo({ muri: [[0, 999, 0, 9999]] }); S.tu = { x: 214, z: 1322, v: 0 }; S.I.passo(DT, S.tu); const g = S.I.conti; prova('dentro il villaggio comanda la pianta', S.I.posto(214, 1326) && S.I.conti === g) }
// i costi: il migliore di più giri, se no su una macchina occupata si misura la macchina
{ const costo = (S, k, n) => { let m = 1e9; for (let g = 0; g < 8; g++) { const t = performance.now(); for (let i = 0; i < n; i++) { S.I.nota.clear(); k.vano = 0; S.I.giro(k, S.tu) } m = Math.min(m, (performance.now() - t) / n) } return m }, A = campo({ tronchi: [[320, 1247]] }), W = campo({ muri: [[300, 340, 1246, 1247]] }); A.I.passo(DT, A.tu); W.I.passo(DT, W.tu); const a = costo(A, { x: 320, z: 1256, v: 0 }, 20), w = costo(W, { x: 320, z: 1250, v: 0 }, 5); prova('il giro costa poco', a < 2 && w < 8, `${a.toFixed(2)} ms attorno a un tronco, ${w.toFixed(1)} contro una parete senza fine; al massimo due volte al secondo`) }
console.log(esiti.every(Boolean) ? 'Tutte passate: ' + esiti.length : 'DA RIFARE'); process.exit(esiti.every(Boolean) ? 0 : 1)
