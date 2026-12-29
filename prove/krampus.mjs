// La vita dei Krampus, senza grafica: tre giorni interi con luce, freddo e una bufera. node prove/krampus.mjs [seme]
import { montagna } from './montagna.mjs'
import { Banda, VITA, CHI, pistaDi } from '../src/krampus-giornata.js'
const M = montagna(), DT = 1 / 10, prove = [], prova = (n, ok, nota = '') => { prove.push(ok); console.log(ok ? '✓' : '✗ NO', n, nota) }
const dado = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }, luceDi = (h) => Math.min(1, Math.max(0, h < 12 ? (h - 7) / 1.2 : (17.6 - h) / 1.4))
export function vivi(seme, giorni = 3, extra = {}) {
  const B = new Banda({ quota: M.quota, pista: pistaDi(M.vie), caso: dado(seme), ...extra }), R = { B, ore: {}, cambi: 0, salto: 0, giro: 0, ev: [], notte: [0, 0], insieme: 0, pasti: 0, buio: 0, max: {}, linea: [] }
  for (const c of CHI) R.ore[c.id] = {}; let h = 10; const N = Math.round(giorni * 24 * VITA.ora / DT), dice = B.dice.bind(B); B.dice = (t, q) => { R.ev.push({ tipo: t, h: h % 24, g: h / 24 | 0, t: B.t, ...q }); dice(t, q) }
  const X = B.L.map((k) => [k.x, k.z, k.rotta])
  for (let n = 0; n < N; n++) {
    h += DT / VITA.ora; const H = h % 24, luce = luceDi(H); B.passo(DT, { luce, freddo: 0.3 + 0.5 * (1 - luce), bufera: h > 38 && h < 40 ? 0.8 : 0 }); let mangiano = 0
    B.L.forEach((k, i) => {
      const o = R.ore[k.id], x = X[i]; o[k.stato] = (o[k.stato] ?? 0) + DT / VITA.ora; if (k.stato === 'mangia') mangiano++; for (const q in k.b) if (!(R.max[q] >= k.b[q])) { R.max[q] = k.b[q]; R.chi = { ...R.chi, [q]: `${k.id} ${k.stato} ${H.toFixed(1)}` } }
      if (!k.nascosto && !k.era) { const sv = Math.hypot(k.x - x[0], k.z - x[1]) / DT; if (sv > R.salto) { R.salto = sv; R.dove = `${k.id} ${k.stato} s ${k.s | 0}` } R.giro = Math.max(R.giro, Math.abs(Math.atan2(Math.sin(k.rotta - x[2]), Math.cos(k.rotta - x[2]))) / DT) } k.era = k.nascosto; x[0] = k.x; x[1] = k.z; x[2] = k.rotta
      if (H > 22 || H < 6) { R.notte[1]++; if (k.stato === 'dorme') R.notte[0]++ } if (k.stato === 'scia' && !k.perso && !k.casa && !k.preso && luce < 0.1) R.buio++
    }); if (mangiano) { R.pasti++; if (mangiano > 1) R.insieme++ }
    if (n % Math.round(VITA.ora / 2 / DT) === 0) R.linea.push([H, B.L.map((k) => k.perso ? '?' : { dorme: 'z', siede: 'f', mangia: 'm', parla: 'c', park: 'P', vaInPista: '>', scia: 'S', torna: '<' }[k.stato]).join('')])
  }
  return R
}
if (process.argv[1].endsWith('krampus.mjs')) {
  const seme = +(process.argv[2] ?? 7), R = vivi(seme), ev = (t) => R.ev.filter((e) => e.tipo === t)
  console.log('  ' + CHI.map((c) => c.nome[0] + c.nome[1]).join(' ')); for (let i = 0; i < 48; i++) console.log(R.linea[i][0].toFixed(1).padStart(5), R.linea[i][1].split('').join('  '))
  for (const c of CHI) console.log(c.nome.padEnd(8), Object.entries(R.ore[c.id]).map(([s, o]) => `${s} ${(o / 3).toFixed(1)}`).join(' · '))
  const o = (id, s) => (R.ore[id][s] ?? 0) / 3, cambi = ev('stato').length / 7 / 72
  prova('ognuno dorme fra 5 e 12 ore al giorno', CHI.every((c) => o(c.id, 'dorme') > 5 && o(c.id, 'dorme') < 12)); prova('di notte quasi tutti dormono, qualcuno resta al fuoco', R.notte[0] / R.notte[1] > 0.6, (100 * R.notte[0] / R.notte[1]).toFixed(0) + '%')
  prova('tutti mangiano, e quasi sempre in compagnia', CHI.every((c) => o(c.id, 'mangia') > 0.15) && R.insieme / R.pasti > 0.4, (100 * R.insieme / R.pasti).toFixed(0) + '% insieme'); prova('nessuno arriva allo stremo', R.max.fame < 0.97 && R.max.sonno < 0.97 && R.max.freddo < 0.97, JSON.stringify(R.max, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v) + ' ' + R.chi.fame + ' · ' + R.chi.sonno)
  prova('in tre giorni in pista ci vanno quasi tutti, chi più chi meno', CHI.filter((c) => o(c.id, 'scia') > 0.02).length > 4 && o('perchta', 'scia') < CHI.reduce((a, c) => a + o(c.id, 'scia'), 0) / 7, CHI.map((c) => o(c.id, 'scia').toFixed(1)).join(' ')); prova('Zack sta al park più di tutti, Perchta mai', CHI.every((c) => c.id === 'zack' || o(c.id, 'park') < o('zack', 'park')) && !o('perchta', 'park'))
  prova('non cambiano idea di continuo', cambi > 0.4 && cambi < 4, cambi.toFixed(2) + ' cose nuove a testa ogni ora'); prova('col buio nessuno parte in discesa', R.buio * DT < 240, (R.buio * DT).toFixed(0) + ' s'); prova('niente scatti: né salti né giravolte', R.salto < 17 && R.giro < 3, `${R.salto.toFixed(1)} m/s, ${R.giro.toFixed(1)} rad/s, ${R.dove}`)
  { // porte, letti e salti: si entra dalla porta, si vola dal ciglio, uno alla volta
    const B = new Banda({ quota: M.quota, pista: pistaDi(M.vie), caso: dado(11) }), P = B.P, z = B.di('zack'), aria = {}, voli = []; let due = 0, alto = 0; const sci = CHI.map((c) => c.sci); for (const c of CHI) c.sci = 0; const D = B.dice.bind(B); B.dice = (t, q) => { if (t === 'atterra') voli.push(q); D(t, q) }
    for (const k of B.L) k.b = { fame: 0, sonno: 0, noia: 0, freddo: 0, solo: 0, stanco: 0 }; for (const k of B.L) if (k.chi.park > 0.7) B.comincia(k, 'park')
    for (let i = 0; i < 24000; i++) { B.passo(1 / 60, { luce: 1, freddo: 0 }); for (const k of B.L) { k.b.fame = k.b.sonno = k.b.freddo = k.b.stanco = 0; k.b.noia = k.chi.park > 0.7 ? 1 : 0; alto = Math.max(alto, k.alto) } const su = B.L.filter((k) => k.salta_ && k.pronto_ >= 1).map((k) => k.rampa.id); if (new Set(su).size < su.length || su.includes('ovest') && su.includes('sud')) due++ }
    CHI.forEach((c, i) => { c.sci = sci[i] })
    prova('sui salti si vola davvero e si atterra', voli.filter((v) => ['est', 'ovest', 'sud'].includes(v.rampa)).length > 5 && alto > 0.5 && alto < 4, `${voli.length} voli, più alto ${alto.toFixed(1)} m, in aria fino a ${Math.max(...voli.map((v) => v.aria)).toFixed(1)} s`); prova('uno alla volta sulla rampa', !due)
    const m = B.di('murl'), l = P.letti[0], q = P.porte.capo; m.meta = null; m.strada = []; m.b.sonno = 0.9; B.comincia(m, 'dorme'); let vicino = 9; for (let i = 0; i < 9000; i++) { const x = m.x, zz = m.z; B.passo(1 / 60, { luce: 0 }); vicino = Math.min(vicino, Math.hypot(m.x - q.dentro.x, m.z - q.dentro.z)) } prova('a letto si va dalla porta', vicino < 0.8 && Math.hypot(m.x - l.x, m.z - l.z) < 0.4 && m.capanna === 'capo'); vicino = 9; B.comincia(m, 'siede'); for (let i = 0; i < 6000; i++) { B.passo(1 / 60, { luce: 1 }); vicino = Math.min(vicino, Math.hypot(m.x - q.fuori.x, m.z - q.fuori.z)) } prova('e dalla porta si esce', vicino < 0.8 && !m.capanna)
    const S = P.tavolo.map((t) => [t.x, t.z].join()), posti7 = B.L.map((k) => B.sedia(k)); prova('sette posti a tavola, diversi, Perchta in piedi', new Set(posti7).size === 7 && !!B.sedia(B.di('perchta')).piedi)
  }
  // chi resta indietro: Lumpi si perde, qualcuno se ne accorge, uno va e lo riporta
  let persi = 0, notati = 0, ripresi = 0, attesa = 0; for (let s = 1; s <= 5; s++) { const Q = s === 1 ? R : vivi(seme + s * 101, 2); for (const e of Q.ev) if (e.tipo === 'perso') { persi++; const n = Q.ev.find((q) => q.tipo === 'manca' && q.di === e.chi && q.t > e.t), t = Q.ev.find((q) => q.tipo === 'trovato' && q.di === e.chi && q.t > e.t); if (n) notati++; if (t) { ripresi++; attesa = Math.max(attesa, (t.t - e.t) / 60) } else if (Q.B.t - e.t < 1500) persi-- } }
  prova('chi si perde viene notato e ripreso', persi > 0 && ripresi >= persi, `${persi} persi, ${notati} notati, ${ripresi} ripresi, attesa massima ${attesa.toFixed(0)} minuti veri`)
  const giornate = [0, 1, 2].map((g) => ev('stato').filter((e) => e.g === g + 0 && e.chi === 'zottel').map((e) => e.stato + Math.round(e.h * 2)).join()); prova('due giorni non sono mai uguali', new Set(giornate).size === 3)
  { const B = new Banda({ quota: M.quota, pista: pistaDi(M.vie), caso: dado(3) }); for (let i = 0; i < 9000; i++) B.passo(DT); const e = JSON.stringify(B.esporta()), C = new Banda({ quota: M.quota }); C.leggi(JSON.parse(e)); C.leggi({ v: 1, L: [['x'], null, ['murl', 'a', 9]] }); prova('si salva e si rilegge', C.L.every((k, i) => k.id === 'murl' || Math.abs(k.b.fame - B.L[i].b.fame) < 0.01), e.length + ' caratteri') }
  { const t = performance.now(), B = R.B; for (let i = 0; i < 6000; i++) B.passo(1 / 60, { luce: 1 }); const ms = (performance.now() - t) / 6000; prova('costa quasi niente', ms < 0.05, ms.toFixed(4) + ' ms a fotogramma') }
  const no = prove.filter((x) => !x).length; console.log(no ? `${no} NON passate su ${prove.length}` : `Tutte passate: ${prove.length}`); process.exit(no ? 1 : 0)
}
