// Venti liti intere coi Krampus, senza grafica: chi gioca mena, spara, scappa, si arrende, offre, trova un bambino. node prove/krampus-lite.mjs [quale] [-v]
import { montagna } from './montagna.mjs'
import { Krampus, CHI } from '../src/krampus.js'
import { ARMA, BOTTA, FUCILE, SUA, LITE, GRADI } from '../src/krampus-lite.js'
import { FRASI_LITE } from '../src/krampus-lite-battute.js'
import { pistaDi, posti } from '../src/krampus-giornata.js'
import { POSTI, versoLocale } from '../src/krampus-posti.js'
import { Dialogo } from '../src/dialogo.js'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) { console.error(e); process.exit(1) } })
const DT = 1 / 40, M = montagna(), prove = [], prova = (n, ok, nota = '') => { prove.push(ok); console.log(ok ? '✓' : '✗ NO', n, nota) }, dado = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const parla = process.argv.includes('-v'), solo = process.argv[2] && process.argv[2] !== '-v' ? process.argv[2] : null, C = { x: 214, z: 1322 }
const MURI = [...POSTI.capanne.map((c) => ({ ...c, w: c.w - 0.3, d: c.d - 0.3 })), { x: C.x, z: C.z, giro: 0, w: 1.3, d: 1.3, id: 'fuoco' }, { ...POSTI.tavolo, id: 'tavola' }, ...POSTI.ingombri.map((c) => ({ ...c, w: c.w - 0.3, d: c.d - 0.3 }))], in_ = (m, k) => { const [a, b] = versoLocale(m, k.x, k.z); return m.tonda ? Math.hypot(a, b) < m.w / 2 : Math.abs(a) < m.w / 2 && Math.abs(b) < m.d / 2 }
/** chi, come si comporta chi gioca, e da dove si parte */
const LITI = [
  ['lumpi', 'mena'], ['vroni', 'mena'], ['murl', 'mena'], ['zottel', 'mena'], ['burga', 'mena'], ['hias', 'piano'], ['zack', 'piano'],
  ['murl', 'spara'], ['vigil', 'spara'], ['nandl', 'spara'], ['gidi', 'scappa'], ['lumpi', 'scappa'], ['perchta', 'arresa'], ['zack', 'arresa'], ['urschl', 'dono'], ['ploff', 'dono'],
  ['hois', 'bimbo'], ['zottel', 'notte'], ['murl', 'pista'], ['lumpi', 'corno'],
]
function lite(chi, come, seme) {
  const caso = dado(seme * 7919 + 13), ev = [], R = { chi, come, ev, addosso: 0, salto: 0, muro: {}, fila: 0, conta: 0, spinta: 0, ms: 0, n: 0, dopoBimbo: 0 }; let D = null, bimbo = false; const tu = { x: 0, z: 0, v: 0, mena: false }, b = {}
  const K = new Krampus({ caso, mondo: { quota: M.quota, pista: pistaDi(M.vie), posti: posti(), bimbi: (x, z, r) => bimbo && dist({ x, z }, { x: tu.x + 4, z: tu.z }) < r }, gioco: { b: (i) => b[i] ?? 0, ricorda: (i, n) => { b[i] = Math.max(-3, Math.min(3, (b[i] ?? 0) + n)) }, manda: (t, q) => { ev.push([t.slice(8), q, K.t]); if (bimbo && t === 'krampus:colpo') R.dopoBimbo++ }, apri: (c, p, x, fine) => { D = [new Dialogo(c, { persone: p, x, tu }), fine] } } }), L = K.lite, k = K.banda.di(chi), aria = { luce: come === 'notte' ? 0 : 1, freddo: 0.4 }
  const giro = (n) => { for (let i = 0; i < n; i++) K.passo(DT, { ...tu, x: 500, z: 900 }, null, aria) }
  if (come === 'notte') { for (const q of K.L) { q.b.sonno = 0.95; if (q !== k) K.banda.comincia(q, 'dorme') } giro(80 / DT) } else giro(60 / DT) // un minuto di vita vera: ognuno è dove lo porta la giornata
  if (come === 'pista') { K.banda.stato(k, 'scia'); const p = K.banda.via.p(300); Object.assign(k, { s: 300, l: 0, x: p[0], z: p[1], v: 0, meta: null, strada: [], capanna: null, sta: null }) }
  const a0 = caso() * 6; Object.assign(tu, { x: k.x + 1.2 * Math.sin(a0), z: k.z + 1.2 * Math.cos(a0) }); R.lontano = dist(k, C)
  const X = new Map(K.L.map((q) => [q.id, [q.x, q.z]])); let t = 0, ultimo = 0; K.tu = tu; if (come === 'spara' || come === 'notte') L.sparo(tu.x, tu.z); else L.colpito(chi, 10); if (!L.accesa) { R.nonParte = true; return R }
  for (; t < LITE.dura + 5 && L.accesa; t += DT) {
    tu.mena = false; let vx = 0, vz = 0; const S = L.ora, su = S.tutti.filter((q) => q.lite.giu <= 0 && q.lite.arrivato).sort((a, c) => dist(a, tu) - dist(c, tu)), chiama = S.corno?.k, m = come === 'corno' && chiama ? chiama : su[0], suonato = ev.some(([n]) => n === 'chiama')
    if (come === 'bimbo' && t > 14) bimbo = true; const fermo = (come === 'arresa' || come === 'dono') && suonato || D, corre = come === 'scappa' && suonato, meno = !fermo && !corre
    if (corre) { const l = dist(tu, C) || 1; vx = (tu.x - C.x) / l * 7; vz = (tu.z - C.z) / l * 7 } else if (meno && m) { const l = dist(m, tu), mira = come === 'spara' ? 9 : 1.1; if (l > mira) { vx = (m.x - tu.x) / l * 2.6; vz = (m.z - tu.z) / l * 2.6 } else if (come === 'spara' && l < 6) { vx = -(m.x - tu.x) / l * 2; vz = -(m.z - tu.z) / l * 2 }
      const ogni = { spara: 2.2, piano: 2.4 }[come] ?? 0.8; if (t - ultimo > ogni && l < (come === 'spara' ? 30 : 1.5)) { ultimo = t; tu.mena = true; if (come === 'spara') { L.sparo(tu.x, tu.z); L.colpito(m.id, 34, { arma: 'fucile' }) } else L.colpito(m.id, come === 'piano' ? 7 : 13) } }
    if (!L.accesa) break; tu.x += vx * DT; tu.z += vz * DT; tu.v = Math.hypot(vx, vz)
    if (D) { if (D[0].scelta) D[0].comando({ arresa: 'no', dono: 'si' }[come] ?? 'parla'); D[0].passo(DT); if (D[0].finito) { const f = D[1]; D = null; f() } if (!L.accesa) break }
    const q0 = performance.now(); K.passo(DT, tu, null, aria, !!D); R.ms += performance.now() - q0; R.n++
    if (L.accesa) { const V = S.tutti.filter((q) => q.lite && q.lite.giu <= 0 && q.lite.arrivato && !q.lite.strada), A = V.filter((q) => q.lite.token > 0 && dist(q, tu) < 2.6); R.addosso = Math.max(R.addosso, A.length); if (V.length >= 3 && tu.v < 3) { const g = V.map((q) => Math.atan2(q.x - tu.x, q.z - tu.z)).sort((x, y) => x - y); R.conta++; let largo = 0; g.forEach((x, i) => { largo = Math.max(largo, (i + 1 < g.length ? g[i + 1] : g[0] + 2 * Math.PI) - x) }); if (largo > 5.2) R.fila++ }
      for (let i = 0; i < V.length; i++) for (let j = 0; j < i; j++) if (dist(V[i], V[j]) < 0.5) R.spinta += DT }
    for (const q of K.L) { const x = X.get(q.id), l = Math.hypot(q.x - x[0], q.z - x[1]); if (!q.nascosto && !q.eraN && l > R.salto) { R.salto = l; R.dove = `${q.id} ${q.stato} ${l.toFixed(2)}` } q.eraN = q.nascosto; x[0] = q.x; x[1] = q.z; if (q.lite) for (const w of MURI) if (in_(w, q) && !(w.letti && q.lite.strada) && K.banda.P.letti[q.i].capanna !== w.id) { R.muro[q.id + ' ' + w.id] = (R.muro[q.id + ' ' + w.id] ?? 0) + DT } }
  }
  R.t = t; R.fine = L.ultima; R.accesa = L.accesa; R.freddo = L.freddo; R.b = b; bimbo = false; giro(150 / DT); R.male = K.L.filter((q) => q.lite || q.fermo && q.fermo !== 'largo' || q.fase).map((q) => `${q.id} ${q.fermo} ${q.fase}`); R.con = K.con; return R
}
const E = LITI.map((q, i) => [q, i]).filter(([q, i]) => !solo || +solo === i + 1 || q[1] === solo || q[0] === solo).map(([q, i]) => { const R = lite(q[0], q[1], i + 3), c = (n) => R.ev.filter((e) => e[0] === n).length; R.c = c; console.log(`${String(i + 1).padStart(2)} ${q[0].padEnd(8)} ${q[1].padEnd(7)} ${(R.t ?? 0).toFixed(0).padStart(3)} s · ${R.fine?.come} · in lite ${R.fine?.quanti} · armi ${c('arma')} · corno ${c('chiama')}/${c('corno')} rotto ${c('cornoRotto')} · arrivati ${c('arriva')} di ${c('rinforzo')} · colpi ${R.fine?.presi}/${c('colpo')} · aiuti ${c('aiuta')} · freddo ${R.freddo?.toFixed(0)}`)
  if (parla) for (const e of R.ev) if (!['carica', 'colpo', 'preso', 'campane', 'tifo'].includes(e[0])) console.log('   ', e[2].toFixed(1), e[0], e[1].chi, e[1].grado ?? e[1].arma ?? e[1].mezzo ?? e[1].testo ?? e[1].come ?? ''); return R }), tutti = (f) => E.every(f), male = (f, n) => E.filter((R) => !f(R)).map((R) => `${R.chi}/${R.come} ${n(R)}`).slice(0, 4).join(' | '), P = (nome, f, n = () => '') => prova(nome, tutti(f), male(f, n)), ev = (R, n) => R.ev.filter((e) => e[0] === n)
P('ogni lite comincia e finisce', (R) => !R.nonParte && !R.accesa && R.fine, (R) => `${R.t}`)
P('dopo due minuti e mezzo ognuno è tornato alla sua giornata', (R) => !R.male.length && !R.con, (R) => R.male.join(', '))
P('mai più di tre addosso', (R) => R.addosso <= LITE.addosso, (R) => R.addosso)
P('nessuno compare dal nulla: ci arrivano camminando o sciando', (R) => R.salto < 0.55, (R) => R.dove)
P('nessuno passa attraverso case, fuoco o tavola', (R) => Object.values(R.muro).every((t) => t < 1), (R) => Object.entries(R.muro).filter(([, t]) => t >= 1).map(([n, t]) => n + ' ' + t.toFixed(1)).join(', '))
P('in gruppo circondano, non stanno in fila', (R) => R.conta < 80 || R.fila / R.conta < 0.35, (R) => (100 * R.fila / R.conta).toFixed(0) + '%')
P('nessuno dentro un altro', (R) => R.spinta < 1.5, (R) => R.spinta.toFixed(1) + ' s')
P('ogni colpo andato a segno dice dove e da che parte', (R) => ev(R, 'colpo').every((c) => !c[1].preso || BOTTA[c[1].arma].dove.includes(c[1].botta?.dove) && Math.abs(Math.hypot(c[1].botta.x, c[1].botta.z) - 1) < 0.01)); P('il fucile solo se hai sparato tu', (R) => ['spara', 'notte'].includes(R.come) || !R.ev.some((e) => e[1].arma === 'fucile' && e[0] !== 'preso')); P('l’arma si prende prima di usarla, e si vede partire ogni colpo', (R) => ev(R, 'colpo').every((c) => c[1].arma === 'mani' || R.ev.some((e) => e[0] === 'armato' && e[1].chi === c[1].chi && e[2] < c[2])) && ev(R, 'carica').length >= ev(R, 'colpo').length)
P('prima il corno o lo sparo, poi chi arriva', (R) => ev(R, 'corno').every((c) => ev(R, 'chiama').some((e) => e[1].chi === c[1].chi && Math.abs(c[2] - e[2] - LITE.corno) < 0.2)) && (!ev(R, 'rinforzo').length || ev(R, 'corno').length || ev(R, 'sentito').length || ['spara', 'notte'].includes(R.come))); P('i primi rinforzi sono due', (R) => { const F = ev(R, 'rinforzo'); return !F.length || F.filter((e) => e[2] - F[0][2] < 1).length <= 2 })
P('col bambino si smette subito', (R) => R.come !== 'bimbo' || R.fine?.come === 'bimbi' && !R.dopoBimbo && ev(R, 'inchino').length); P('chi ha preso le armi si ricorda', (R) => !R.fine?.armi || R.fine.come === 'pace' || R.fine.quanti === 1 && !R.fine.armi || R.freddo > 0)
if (!solo) {
  const come = new Set(E.map((R) => R.fine?.come)); prova('si finisce in tanti modi', ['resaTua', 'pace', 'fuga', 'bimbi'].every((c) => come.has(c)) && (come.has('vinti') || come.has('giu')), [...come].join(' ')); const f = (c) => E.some((R) => R.c(c)); prova('si vedono corno, rinforzi, aiuti, parate, corno interrotto', ['corno', 'arriva', 'aiuta', 'cornoRotto'].every(f), ['corno', 'arriva', 'aiuta', 'para', 'cornoRotto'].map((c) => c + ' ' + E.reduce((a, R) => a + R.c(c), 0)).join(' · '))
  prova('lontano dal villaggio vengono solo i vicini', E.filter((R) => R.come === 'pista').every((R) => R.ev.filter((e) => e[0] === 'rinforzo').every((e) => e[1].l <= LITE.vicini))); prova('tutti hanno la loro arma e la loro voce', CHI.every((c) => ARMA[SUA[c.id]] && (c.muto || Object.keys(FRASI_LITE.murl).every((t) => FRASI_LITE[c.id]?.[t]?.length))) && FUCILE.size === 2 && GRADI.length === 7)
  const ms = E.reduce((a, R) => a + (R.ms || 0), 0) / E.reduce((a, R) => a + (R.n || 0), 0); prova('costa poco', ms < 0.5 /* dentro c'è anche la mappa delle strade, rifatta da capo per ognuna delle venti liti */, ms.toFixed(3) + ' ms a fotogramma')
}
const no = prove.filter((x) => !x).length; console.log(no ? `${no} NON passate su ${prove.length}` : `Tutte passate: ${prove.length}`); process.exit(no ? 1 : 0)
