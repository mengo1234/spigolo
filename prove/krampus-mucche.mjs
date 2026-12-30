// node prove/krampus-mucche.mjs. Le mucche dei Krampus senza server né browser: gli scheletri veri dei .dat, il cervello vero, un terreno in pendenza.
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { officina } from './animali-officina.mjs'
import { Animali } from '../src/animali.js'
import { Mucche, STALLE, GRADI, MANDRIA, sua } from '../src/krampus-mucche.js'
import { POSTI, nelMondo, versoLocale } from '../src/krampus-posti.js'
import { vivo } from '../src/vivo.js'

const { carica, SPECIE, TERRA } = await officina(), { F, O, S } = await carica('mucca'), R = POSTI.altre.find((c) => c.id === 'recinto'), DT = 1 / 60
let seme = 7; Math.random = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647 } // sempre la stessa giornata
const alto = (x, z) => 10 + (x - R.x) * 0.05 + (z - R.z) * 0.03, loc = (b) => versoLocale(R, b.x, b.z)
function mondo({ urti } = {}) {
  const M = { altezza: alto, grezza: alto, coperto: () => 0, urto: () => null, piste: { vicina: () => ({ margine: -60 }) }, urti }, suoni = {}, voci = new Proxy({}, { get: (_, n) => (n === 's' ? null : () => { suoni[n] = (suoni[n] ?? 0) + 1 }) })
  const A = Object.assign(Object.create(Animali.prototype), { mondo: M, libero: () => true, occupa: () => false, vivi: [], uccelli: [], branchi: [], gruppi: [{ s: 'lepre', n: 0, x: 1e6, z: 1e6, lista: [] }], t: 0, sangue: true, notte: 0, quieto: false, fondoOra: 0, suolo: alto, me: { x: 1e5, y: 0, z: 1e5, v: 0, rotta: 0 }, voci, sp: { lancia() {}, aggiorna() {} }, tracce: { metti: () => 0, allarga() {}, B: { getY: () => 0 } }, disegno: { specie: new Map([['mucca', { F, S, O }]]) }, lupiInGiro() {}, margine: () => -60 })
  A.ferite = new Proxy({}, { get: () => () => null }) /* le macchie di sangue le guarda la loro prova */; A.affonda = () => A.fondoOra; const via = [vivo.su('colpito', (e) => e.chi === 'animale' && A.colpito(e)), vivo.su('sparo', (e) => A.spavento(e.x, e.z, 330, 'sparo')), vivo.su('paura', (e) => A.spavento(e.x, e.z, e.r ?? 60, e.perche))]
  const K = A.mucche = new Mucche(M, A), d = A.tu = { x: 1e5, y: 0, z: 1e5, v: 0, rotta: 0, cade: true, immune: 0, spigolo: 0, eventi: [] }
  const vai = (a, b, v = 0) => { const p = nelMondo(R, a, b); d.x = p.x; d.z = p.z; d.y = alto(p.x, p.z); d.v = v }
  const corri = (s, f) => { for (let k = 0; k < s / DT; k++) { f?.(k * DT); d.immune = Math.max(0, d.immune - DT); A.me.x = d.x; A.me.z = d.z; A.me.y = d.y; A.me.v = d.v; A.muovi(DT); A.toccato = null } }
  return { M, A, K, d, vai, corri, suoni, fine: () => { for (const f of via) f(); K.libera() } }
}
const colpisci = (b, piu = {}) => { const q = b.C.P; vivo.manda('colpito', { chi: 'animale', rif: b, x: q[6], y: q[7], z: q[8], vx: 700, vz: 0, come: 'sparo', ...piu }) }
const finite = (K) => K.teste.every(({ b }) => Number.isFinite(b.x + b.z + b.rotta) && b.C.P.every(Number.isFinite) && b.C.R.every(Number.isFinite))

// il modello
assert.ok(!TERRA.includes('mucca'), 'non nasce in giro per la montagna'); assert.deepEqual([...S.campana], F.campana, 'la campana pende da dove dice il modello')
assert.deepEqual(S.campanaPesi, F.campanaPesi, 'e con gli stessi pesi della cinghia')
{ const Q = MANDRIA.map((_, i) => sua(F, i, null)), n = Q.map((q) => q.indici[0].count / 3), m = F.attributi.pelo, targhe = Q.map((q) => { const s = new Set(); for (const j of q.indici[0].array) if (m.getY(j) * 12.75 > 11.5) s.add(j); return [...s].sort().join() }); assert.ok(new Set(targhe).size === 4 && targhe.every((q) => q.length), 'ognuna la sua targhetta'); assert.equal(Q.filter((q) => q.attributi.position !== F.attributi.position).length, 1, 'una col corno storto'); assert.ok(new Set(MANDRIA.map((q) => q.manto)).size >= 3 && MANDRIA.every((q) => Math.abs(q.k - 1) <= 0.0601) && n.every((q) => q < 40000), 'triangoli ' + n) }
{ const cima = O.r[13] ; console.log('modello:', F.n, 'vertici, triangoli', F.lod.join(' '), '· anca', O.anca.toFixed(2), 'm · osso alto del collo', cima.toFixed(2), 'm') }

{ // ───── calme: dentro il recinto, a mangiare e ruminare
  const { K, A, vai, corri, suoni, fine } = mondo(); vai(0, 200); corri(2); assert.equal(K.teste.length, 0, 'troppo lontano: non ci sono'); vai(0, 90); corri(1); assert.equal(A.vivi.length, 4); vai(0, 40)
  let fuori = 0, dentro = 0, n = 0, addosso = 0, musi = 0, piatto = 0, dentroFieno = 0; const fa = {}, posti = new Set()
  corri(420, () => { for (const q of K.teste) { const { b } = q, [x, z] = loc(b), h = b.rotta - R.giro; n++; fa[q.fa] = (fa[q.fa] ?? 0) + 1
    for (const l of [1.05, -0.95]) { const [u, w] = [x + Math.sin(h) * l, z + Math.cos(h) * l]; if (Math.abs(u) > 6 || Math.abs(w) > 4.5) fuori++; else dentro++ }
    if (q.fa === 'mangia' && b.C.bruca > 0.38 && q.t > 5) { musi++; posti.add(q.posto); const [mx, mz] = versoLocale(R, b.C.muso[0], b.C.muso[2]), my = b.C.muso[1] - alto(b.C.muso[0], b.C.muso[2]); if (Math.abs(mz + 3.6) < 0.32 && mx > -1.7 && mx < 4.7 && my > 0.42 && my < 0.85) dentroFieno++ }
    for (const p of K.teste) if (p.i > q.i && Math.hypot(p.b.x - b.x, p.b.z - b.z) < 0.6) addosso++; if (q.grado) piatto++ } })
  const s = (k) => (100 * (fa[k] ?? 0) / n), buone = s('mangia') + s('rumina'); console.log(`calme, 7 minuti: mangia ${s('mangia').toFixed(0)}% rumina ${s('rumina').toFixed(0)}% cammina ${(s('va') + s('indietro')).toFixed(0)}% · fuori dalla staccionata ${(100 * fuori / (fuori + dentro)).toFixed(2)}% · muso nel fieno ${(100 * dentroFieno / musi).toFixed(0)}% · posti usati ${posti.size} · suoni`, suoni)
  assert.ok(buone > 60, 'mangiano e ruminano'); assert.equal(fuori, 0); assert.ok(dentroFieno / musi > 0.95, 'il muso sta nel fieno'); assert.equal(addosso, 0); assert.equal(piatto, 0); assert.ok(posti.size >= 3 && suoni.muggito && suoni.campanaccio && finite(K)); fine()
}
{ // ───── l'umore sale a gradi e cala da solo
  const { K, A, d, vai, corri, fine } = mondo(); vai(0, 30); corri(3); const max = () => Math.max(...K.teste.map((q) => q.umore)), gradi = () => K.teste.map((q) => q.grado).join('')
  vai(-4.6, 3.6, 0.9); corri(9); const piano = max(); assert.ok(piano >= GRADI.attenta && piano < GRADI.infuriata, 'chi entra piano le mette solo in guardia ' + piano); const testa = Math.min(...K.teste.map((q) => q.b.C.bruca)); assert.ok(testa < -0.1, 'alzano la testa')
  vai(0, 60); corri(30); assert.ok(max() < 0.05, 'si calmano'); assert.equal(gradi(), '0000')
  vivo.manda('sparo', { x: d.x, z: d.z }); corri(0.2); const uno = max(); vivo.manda('sparo', { x: R.x + 8, z: R.z }); corri(0.2); vivo.manda('sparo', { x: R.x + 8, z: R.z }); corri(0.2); const tre = max(); assert.ok(uno > 0.05 && uno < 0.5 && tre >= GRADI.infuriata, 'gli spari ' + uno + ' ' + tre)
  let raspa = 0, sbuffa = 0; corri(12, () => { for (const q of K.teste) { if (q.fa === 'sbuffa') sbuffa++; if (q.raspa > 0) raspa++ } }); assert.ok(raspa && sbuffa, 'raspano la neve'); assert.ok(K.teste.every(({ b }) => { const [x, z] = loc(b); return Math.abs(x) < 6 && Math.abs(z) < 4.5 }), 'infuriate ma il recinto tiene')
  corri(45); assert.ok(max() < 0.1); const mangia = K.teste.filter((q) => ['mangia', 'rumina', 'va', 'indietro'].includes(q.fa)).length; assert.equal(mangia, 4, 'tornano alle loro cose'); console.log('umore: entra piano', piano.toFixed(2), '· uno sparo a 60 m', uno.toFixed(2), '· due vicini', tre.toFixed(2), '· dopo 45 s', max().toFixed(2))
  const b = K.teste[0].b; colpisci(b, { come: 'palla' }); corri(0.1); assert.ok(b.vivo && K.teste[0].umore > 0.3 && !b.sangue, 'la palla di neve le secca e basta'); fine()
}
{ // ───── la carica: chi corre nel recinto viene preso, e poi basta
  let presi = 0, tempi = [], vmax = 0, fuga = 0
  for (let g = 0; g < 6; g++) { const { K, A, d, vai, corri, fine } = mondo(); vai(0, 40); corri(2 + g); const angolo = [[-5.2, 3.8], [5.2, 3.8], [-5.2, -3.6], [0, 3.9]].map((p) => [p, Math.min(...K.teste.map((q) => { const [x, z] = loc(q.b); return Math.hypot(x - p[0], z - p[1]) }))]).sort((p, q) => q[1] - p[1])[0][0]; vai(...angolo, 4); let t = 0; /* nell'angolo più lontano da loro */ while (!d.caduta && t < 25) { corri(DT); d.v = 4; t += DT; for (const q of K.teste) vmax = Math.max(vmax, q.b.v) } if (d.caduta) { presi++; tempi.push(t); assert.ok(K.incornate || d.caduta.causa === 'scontro'); const n = K.incornate; corri(6); assert.equal(K.incornate, n, 'chi è a terra non lo ricaricano'); assert.ok(K.teste.every((q) => q.b.v < 1.5), 'si fermano') } assert.ok(finite(K)); fine() }
  { const { K, d, vai, corri, fine } = mondo({ urti: null }); vai(0, 40); corri(2); vai(3, 14, 4); for (const q of K.teste) q.umore = 1; corri(8); assert.ok(!d.caduta, 'oltre la staccionata non ti prendono'); fuga = Math.min(...K.teste.map((q) => q.b.D)); fine() }
  console.log(`carica: presi ${presi} su 6, dopo ${tempi.map((t) => t.toFixed(1)).join(' ')} s · velocità massima ${vmax.toFixed(1)} m/s · da fuori la più vicina resta a ${fuga.toFixed(1)} m`); assert.equal(presi, 6); assert.ok(vmax > 2 && vmax < 6.3 && Math.min(...tempi) > 1)
}
{ // ───── il cancello rotto: se le ferisci escono, corrono davvero, e poi rientrano
  const { M, K, d, vai, corri, fine } = mondo(); vai(0, 40); corri(3); M.cancelloMucche = false; vai(1, 20, 0); colpisci(K.teste[2].b, { parte: 'corpo', giu: false }); corri(14, () => { d.immune = 0 }); assert.ok(K.teste.every((q) => !q.fuori), 'col cancello chiuso no')
  M.cancelloMucche = true; colpisci(K.teste[1].b, { come: 'palla' }); K.colpite = 40; for (const q of K.teste) q.umore = 1; let fuori = 0, vmax = 0, storto = 0, t = 0
  corri(24, () => { t += DT; if (d.caduta) { d.caduta = null; d.immune = 1 } let n = 0; for (const q of K.teste) { const [x, z] = loc(q.b); if (q.fuori) { n++; vmax = Math.max(vmax, q.b.v) } if (Math.abs(z - 4.5) < 0.25 && Math.abs(x) > 0.5) storto++ } fuori = Math.max(fuori, n); for (const q of K.teste) q.umore = Math.max(q.umore, 0.8) })
  const n = K.incornate; vai(0, 80); corri(150); const dentro = K.teste.filter((q) => { const [x, z] = loc(q.b); return q.b.vivo && Math.abs(x) < 6 && Math.abs(z) < 4.5 }).length; console.log(`cancello rotto: uscite ${fuori}, incornate ${n}, velocità massima ${vmax.toFixed(1)} m/s; dopo due minuti e mezzo dentro ${dentro} su ${K.vive} vive`); assert.ok(fuori >= 1 && n >= 1 && vmax > 4.5 && !storto); assert.equal(dentro, K.vive); assert.ok(finite(K)); fine()
}
{ // ───── il cancello lo sa da sé: chiede alle brecce del mondo se nel varco c'è un buco
  const { M, K, vai, corri, fine } = mondo(); vai(0, 40); let buco = null; M.brecce = { aperto: (x, z) => !!buco && Math.hypot(x - buco.x, z - buco.z) < 0.8 }; corri(1); assert.ok(!M.cancelloMucche, 'intero')
  buco = nelMondo(R, 4, R.d / 2); corri(1); assert.ok(!M.cancelloMucche, 'un buco nella staccionata, lontano dal varco, non conta'); buco = nelMondo(R, 0.2, R.d / 2); corri(1); assert.ok(M.cancelloMucche, 'sfondato'); buco = null; corri(1); assert.ok(!M.cancelloMucche, 'riparato'); assert.ok(K.vive === 4); fine()
}
{ // ───── si abbattono
  const { K, A, vai, corri, fine } = mondo(); vai(0, 25); corri(3); const [a, b, c] = K.teste.map((q) => q.b); let fatti = 0; const via = vivo.su('animale', (e) => { if (e.specie === 'mucca' && e.stato === 'morto') fatti++ })
  colpisci(a, { parte: 'cuore' }); assert.ok(!a.vivo, 'al cuore cade subito'); let t = 0; while (!a.crollo.fermo && t < 15) { corri(DT); t += DT } const y = (i) => a.C.P[i * 3 + 1] - alto(a.C.P[i * 3], a.C.P[i * 3 + 2]); assert.ok(a.crollo.fermo && t < 6, 'si ferma a terra ' + t); assert.ok(y(0) < 0.6 && y(2) < 0.6 && y(5) < 0.35 && a.C.muso[1] - alto(a.C.muso[0], a.C.muso[2]) < 0.3, 'stesa, testa a terra')
  const p = [a.x, a.z]; colpisci(b, { parte: 'corpo' }); assert.ok(b.vivo, 'al corpo è ferita'); assert.ok(K.teste[1].umore >= 0.9, 'ferita e furiosa'); colpisci(b, { parte: 'corpo' }); assert.ok(!b.vivo, 'il secondo la abbatte'); corri(20); assert.ok(Math.hypot(a.x - p[0], a.z - p[1]) < 0.05, 'il corpo resta lì'); assert.ok(c.vivo && fatti === 2 && K.vive === 2)
  const m = A.mira(c.x + 30 * Math.cos(c.rotta), c.C.P[7], c.z - 30 * Math.sin(c.rotta), -Math.cos(c.rotta), 0, Math.sin(c.rotta)); assert.ok(m, 'le armi la vedono'); vai(0, 230); corri(1); assert.equal(A.vivi.length, 0); vai(0, 60); corri(1); assert.equal(A.vivi.length, 4); assert.equal(K.vive, 2, 'chi è morta resta morta'); via(); console.log('abbattuta: ferma a terra dopo', t.toFixed(1), 's · bacino a', y(0).toFixed(2), 'm, testa a', y(5).toFixed(2), 'm'); fine()
}
{ // ───── costo
  const { K, vai, corri, fine } = mondo(); vai(0, 30); corri(20); const T = (n) => { const l = []; for (let k = 0; k < n; k++) { const t = performance.now(); corri(1); l.push((performance.now() - t) / 60) } l.sort((a, b) => a - b); return l[n >> 2] }; const meglio = (n) => { let m = 9; for (let i = 0; i < 3 && m >= 0.1; i++) m = Math.min(m, T(n)); return m }; const calme = meglio(60); for (const q of K.teste) q.umore = 1; vai(0, 12, 1); const furiose = meglio(9); /* il quarto più svelto dei secondi: gli altri programmi del computer possono solo allungarli */ console.log('costo per fotogramma con 4 mucche: calme', calme.toFixed(3), 'ms · infuriate', furiose.toFixed(3), 'ms (cervello, zampe e ossa; senza disegno)'); assert.ok(calme < 0.1 && furiose < 0.1); fine()
}
void STALLE; void SPECIE; console.log('tutto bene')
