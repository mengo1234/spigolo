// Il terreno del bivio e le sue monete, senza schermo: node prove/bivio-terreno.mjs
// Pendenze lungo ogni linea, alberi e massi, incroci alla stessa quota, vicini rispettati, e nessun'altra sorpresa della montagna spostata dal bivio.
import { montagna, pianta, tracciati } from './bivio-mondo.mjs'
import { Percorsi } from '../src/percorsi-segreti.js'
import { LINEE } from '../src/percorsi-linee.js'
import { BIVIO } from '../src/bivio-bosco.js'
import { cercaTane } from '../src/yeti.js'
import { cercaPosti } from '../src/stranezze.js'
import { discese } from '../src/gare-aperte.js'
let ko = 0; const prova = (n, ok, d = '') => { if (!ok) ko++; console.log(`${ok ? 'ok ' : 'KO '} ${n} ${d}`) }
const ap = montagna(), grezza0 = new Map(), P = new Percorsi(ap), V = P.lista.find((v) => v.id === 'bivio'), M = ap.M, bosco = pianta(ap), Q = (p) => ap.altezza(p.x, p.z)
console.log(`bivio: ${V.lunga} m, ingresso ${V.X[0].toFixed(0)}, ${V.Z[0].toFixed(0)}, uscita ${V.X[V.n].toFixed(0)}, ${V.Z[V.n].toFixed(0)}`)
for (const R of V.rami) {
  const a = Math.max(2, R.da), b = Math.min(V.lunga - 2, R.a); let piu = -1, meno = 1, ds = 0, dm = 0, storto = 0, dst = 0, raggio = 1e9, dr = 0, tronchi = []
  for (let s = a; s < b - 2; s += 2) { const p = V.su(R.id, s), q = V.su(R.id, s + 2), l = Math.hypot(q.x - p.x, q.z - p.z), g = (Q(p) - Q(q)) / l; if (g > piu) { piu = g; ds = s } if (g < meno) { meno = g; dm = s }
    const st = Math.abs(Q(V.su(R.id, s, 1.8)) - Q(V.su(R.id, s, -1.8))) / 3.6; if (st > storto && s < V.lunga - 14 && !(R.id === 'tecnica' && s > BIVIO.salto.labbro - 12 && s < BIVIO.salto.labbro + 4)) { storto = st; dst = s } const k = Math.abs(R.K[s / 2 | 0]); if (1 / k < raggio) { raggio = 1 / k; dr = s }
    const largo = 3.1 + V.largo(R.id, s); for (const t of bosco.vicini(p.x, p.z, largo + 1)) if (Math.hypot(t[0] - p.x, t[2] - p.z) < largo) tronchi.push(s) }
  console.log(`   ${R.id}: discesa ${meno.toFixed(2)} (a ${dm}) … ${piu.toFixed(2)} (a ${ds}), di traverso ${storto.toFixed(2)} (a ${dst}), curva più stretta ${raggio.toFixed(0)} m (a ${dr})`)
  const contro = R.id === 'tecnica' ? -0.02 : 0.03; prova(`${R.id}: si scende sempre, mai un muro`, meno > contro && piu < 0.62); prova(`${R.id}: la neve non è di traverso, sponde a parte`, storto < (R.id === 'tecnica' ? 0.42 : 0.36)); prova(`${R.id}: curve che gli sci reggono`, raggio > 13); prova(`${R.id}: nessun albero sulla linea`, !tronchi.length, tronchi.join(' '))
}
{ const J = BIVIO.salto, alb = []; for (let s = J.labbro - 14; s < J.labbro + 34; s += 2) { const p = V.su('tecnica', s, J.lato); for (const t of bosco.vicini(p.x, p.z, 4)) alb.push(s) } prova('atterraggio del salto senza alberi per 4 metri attorno', !alb.length, alb.join(' '))
  let min = 1; for (let s = J.labbro + 4; s < J.labbro + 30; s += 2) min = Math.min(min, (Q(V.su('tecnica', s, J.lato)) - Q(V.su('tecnica', s + 2, J.lato))) / 2); prova('si atterra in discesa', min > 0.05, min.toFixed(2))
  let gobba = -1, dg = 0; for (let s = J.labbro - 16; s < J.labbro + 10; s += 1) { const g = Q(V.su('tecnica', s + 1, BIVIO.basso)) - Q(V.su('tecnica', s, BIVIO.basso)); if (g > gobba) { gobba = g; dg = s } }; prova('il passaggio basso non sale mai', gobba < 0.0, `${gobba.toFixed(2)} a ${dg}`) }
{ let peggio = 0, dove = ''; for (let s = 14; s < V.lunga - 14; s += 1) for (const R of V.attivi(s)) for (let d = -3; d < 3; d += 0.5) { const p = V.posto(s, R.f(s) + d), q = V.posto(s, R.f(s) + d + 0.5), g = Math.abs(Q(p) - Q(q)) / 0.5; if (g > peggio) { peggio = g; dove = `${R.id} s ${s} d ${d}` } } prova('nessuno scalino di fianco, incroci compresi', peggio < 0.85, `${peggio.toFixed(2)} ${dove}`) }
{ let peggio = 0, dove = ''; for (let s = BIVIO.radura[0]; s <= BIVIO.radura[1]; s += 1) for (let l = -11; l < 11; l += 0.5) { const g = Math.abs(Q(V.posto(s, l)) - Q(V.posto(s, l + 0.5))) / 0.5; if (g > peggio) { peggio = g; dove = `s ${s} l ${l}` } } prova('la radura è liscia da un bordo all’altro', peggio < 0.4, `${peggio.toFixed(2)} ${dove}`) }
{ let c = 0; for (let s = 60, prima = 0; s < 430; s++) { const k = Math.sign(V.ramo.morbida.f(s) - V.ramo.tecnica.f(s)); if (prima && k && k !== prima) c++; if (k) prima = k } prova('le linee si incrociano due volte', c === 2, c) }
{ const vicino = (L) => { let d = 1e9; for (let i = 20; i < V.n - 12; i++) for (const [x, z] of L) d = Math.min(d, Math.hypot(V.X[i] - x, V.Z[i] - z)); return d }, fitto = (L) => L.slice(1).flatMap((b, k) => { const a = L[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); return Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]) })
  const D = { impianti: Math.min(...ap.impianti.map((i) => vicino(fitto([i.valle, i.monte])))), strade: Math.min(...tracciati().map((s) => vicino(fitto(s.p)))), rifugi: Math.min(...M.rifugi.map((r) => vicino([r.p]))), 'altri percorsi': Math.min(...P.lista.filter((v) => v !== V).map((v) => vicino(LINEE[v.id]))), torrenti: Math.min(...ap.torrenti.map((t) => vicino(fitto(t.map((q) => [q[0], q[1]]))))), 'partenze delle gare': Math.min(...discese(M.piste, (x, z) => ap.grezza(x, z)).filter((q) => q.lunga > 320).map((q) => vicino([q.punti[0]]))) }
  console.log('   distanze dalla spina, dopo i primi 40 m: ' + Object.entries(D).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ')); prova('impianti, strade e altri percorsi lontani', D.impianti > 35 && D.strade > 35 && D['altri percorsi'] > 35 && D.rifugi > 100 && D['partenze delle gare'] > 60)
  const m = (s) => ap.piste.vicina(V.posto(s).x, V.posto(s).z); prova('si entra e si esce in pista', m(-14).margine > 0 && m(V.lunga + 6).margine > 0, `${M.piste[m(-14).i]?.n} → ${M.piste[m(V.lunga + 6).i]?.n}`) }
{ // gli altri: tane e sorprese dove stavano prima
  const cerca = (lista) => { const tutte = P.lista, prima = ap.bosco, o = (x, z, r) => P.occupa(x, z, r); P.lista = lista; P.indicizza(); const t = cercaTane(ap, o), p = cercaPosti(ap, o, t.flatMap((q) => [[q.x, q.z, 34], [q.ex, q.ez, 26]]), t); P.lista = tutte; P.indicizza(); ap.bosco = prima; return JSON.stringify([t.map((q) => [q.x, q.z]), Object.entries(p).filter(([, q]) => q?.x !== undefined).map(([k, q]) => [k, q.x, q.z])]) }
  const a = cerca(P.lista.filter((v) => v !== V)), b = cerca(P.lista); prova('tane e sorprese non si sono mosse', a === b, a === b ? '' : `\n      prima ${a}\n      dopo  ${b}`) }
console.log(ko ? `${ko} KO` : 'tutto ok'); process.exit(ko ? 1 : 0)
