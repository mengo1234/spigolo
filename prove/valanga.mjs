// La valanga giocata senza schermo, sul pendio vero: node prove/valanga.mjs
// Si scia con la fisica del gioco lungo La Slavina, in cinque modi, a 30, 60 e 120 passi al secondo. Poi si cerca con l'Artva.
import assert from 'node:assert/strict'
import { mondoVero } from './mondo-vero.mjs'
const M = await mondoVero(), { Percorsi } = await import('../src/percorsi-segreti.js'), { DiscesaLibera } = await import('../src/libero.js'), { Valanga, SOTTO } = await import('../src/valanga.js'), { Ricerca } = await import('../src/ricerca-valanga.js')
const P = new Percorsi(M), V = P.lista.find((v) => v.id === 'slavina'), h = (x, z) => M.altezza(x, z), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const corpo = (gambe = 0, piega = 48) => ({ piegaS: piega, piegaD: piega, gambe, busto: 0, angolazione: gambe, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - Math.sign(gambe) * 0.22, giroSpalle: 0, base: 0.85, visto: 1 })
/** come: dritto | uovo | lato | airbag | lento | nuota | scava. */
function gioca(come, hz, traccia = false, seme = 5) {
  const vero = Math.random; let q = seme; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647
  try {
    const d = new DiscesaLibera(M), S = new Valanga({ V, altezza: h }), a = V.posto(6), dt = 1 / hz; d.metti(a.x, a.z, Math.atan2(a.tx, -a.tz)); d.v = 8; d.cade = true; S.inizio(6); P.attiva = null
    const R = { come, hz, fatti: [], minimo: 99, max: 0, vmax: 0, sotto: 0, giri: 0 }; let t = 0, fine = 0; M.mira = null
    while (t < 90 && fine < 3) {
      const c = S.corre && !S.esito, scappa = come === 'lato' && c && S.t > 0.7, meta = scappa ? S.l + Math.sign(S.l || 1) * 14 : S.l * 0.8, b = V.posto(S.s + 7 + d.v * 0.5, scappa ? meta : Math.max(-7, Math.min(7, meta)))
      const e = giro(Math.atan2(b.x - d.x, d.z - b.z) - d.rotta); if (come === 'airbag' && c && S.gap < 9) S.tira(); if (come === 'nuota' && S.fase === 'preso') S.nuota()
      if (S.esito === 'schivata') d.v *= Math.exp(-dt * 1.3); if (come === 'lento' && c) d.v = Math.min(d.v, 6); if (come === 'nuota' || come === 'airbag' || come === 'scava') if (c) d.v = Math.min(d.v, 9)
      if (S.fase === 'sotto' && S.sotto.da === 'solo' && Math.floor(t * 3) !== Math.floor((t - dt) * 3)) { S.premi(true); S.premi(false) }
      d.eventi.length = 0; d.passo(corpo(Math.max(-26, Math.min(26, e * 60)), come === 'uovo' ? 92 : 48), dt); t += dt
      for (const f of S.passo(dt, d)) { R.fatti.push(f.tipo); if (traccia) console.log(t.toFixed(2), f.tipo, 's', S.s.toFixed(0), 'l', S.l.toFixed(0), 'v', d.v.toFixed(1), 'fronte', S.f?.toFixed(0), S.v.toFixed(1), 'lei', S.lei?.s.toFixed(0), S.lei?.stato, f.fondo?.toFixed(2) ?? '') ; if (f.tipo === 'preso') R.preso = t; if (f.tipo === 'liberi') R.libero = t; if (f.tipo === 'sotto') R.fondo = f.fondo; if (f.tipo === 'stacco') R.stacco = t; if (f.tipo === 'schivata') R.schivata = t }
      if (S.corre) { R.vmax = Math.max(R.vmax, S.v); if (!S.esito && S.gap !== undefined) R.minimo = Math.min(R.minimo, S.gap) } R.max = Math.max(R.max, d.v); if (d.caduta) R.giri = Math.max(R.giri, d.caduta.giriFatti ?? 0)
      assert(Number.isFinite(d.x + d.z + d.v + S.s), `${come}: numeri rotti a ${t}`)
      if (S.fermo && !d.caduta && S.fase !== 'sotto') fine += dt
    }
    R.t = t; R.S = S; R.d = d; return R
  } finally { Math.random = vero }
}
const T = []; for (const come of ['dritto', 'uovo', 'lato', 'airbag', 'lento', 'nuota']) for (const hz of [30, 60, 120]) { const r = gioca(come, hz, process.argv[2] === come && hz === 60); T.push(r) }
console.table(T.map((r) => ({ come: r.come, hz: r.hz, esito: r.S.esito, lei: r.S.lei?.stato, 'più vicino': r.minimo.toFixed(1), 'fronte km/h': (r.vmax * 3.6).toFixed(0), 'tu km/h': (r.max * 3.6).toFixed(0), preso: r.preso?.toFixed(2), fondo: r.fondo?.toFixed(2), libero: r.libero?.toFixed(2), giri: r.giri.toFixed(1), fine: r.t.toFixed(1) })))
if (process.argv[2] !== 'guarda') {
  const di = (c) => T.filter((r) => r.come === c), segue = (r, L) => { let i = 0; for (const f of r.fatti) if (f === L[i]) i++; return i === L.length }
  for (const r of T) assert(segue(r, ['crepe', 'tonfo', 'cede', 'stacco']), `${r.come}: i segni vengono prima dello stacco, in ordine`)
  for (const r of di('lato')) { assert.equal(r.S.esito, 'schivata'); assert.equal(r.S.lei.stato, 'sotto', 'chi esce di lato deve cercare lei') }
  for (const r of di('airbag')) { assert.equal(r.S.esito, 'galla'); assert(!r.fatti.includes('sotto')); assert.equal(r.S.lei.stato, 'sotto') }
  for (const r of di('lento')) { assert(segue(r, ['preso', 'sotto', 'voce', 'sondata', 'pala', 'liberi'])); assert.equal(r.S.lei.stato, 'soccorre'); assert(!r.d.caduta, 'si rialza') }
  for (const r of di('nuota')) assert(r.fondo < di('lento')[0].fondo - 0.4, 'nuotare tiene più a galla')
  for (const r of di('uovo')) assert.equal(r.S.esito, 'seminata', 'a uovo ce la si fa')
  for (const r of di('dritto')) { assert.equal(r.S.esito, 'sepolto', 'dritti senza abbassarsi non basta'); assert.equal(r.S.lei.stato, 'soccorre') }
  for (const c of ['dritto', 'nuota', 'lato', 'airbag', 'lento', 'uovo']) { const [a, b, e] = di(c); assert(Math.max(a.t, b.t, e.t) - Math.min(a.t, b.t, e.t) < 1.2, `${c}: dura uguale a ogni ritmo`) }
}
// La ricerca: chi segue la freccia arriva, chi sonda dove il numero è più basso trova.
{ let peggio = 0, sonde = 0; for (let i = 0; i < 48; i++) { let q = i * 77 + 3; const caso = () => (q = q * 16807 % 2147483647) / 2147483647, asse = i * 0.41, R = new Ricerca({ x: 0, z: 0, asse, fondo: 0.9, caso }), a = i * 0.7, p = { x: Math.sin(a) * 42, z: Math.cos(a) * 42, rotta: caso() * 6, v: 0 }, dt = 1 / [30, 60, 120][i % 3]; let t = 0, meglio = null, bip = 0
    const cerca = [[0, 0]]; for (let g = 1; g < 7; g++) for (let k = 0; k < 6; k++) cerca.push([Math.cos(k * 1.047) * g * 0.5, Math.sin(k * 1.047) * g * 0.5])
    // la croce: si va dritti finché il numero cala, poi di traverso, e si sonda dal punto più basso in fuori
    let k = 0, base = null, fase = 0, via = 0, min = 99, dove = null, asse2 = 0
    while (R.stato === 'cerca' && t < 160) { t += dt; for (const e of R.passo(dt, p)) if (e.tipo === 'bip') bip++; if (R.lavoro || R.stato !== 'cerca') continue
      if (R.freccia !== null && !base) { p.rotta += R.freccia * Math.min(1, dt * 4); p.x += Math.sin(p.rotta) * 2.6 * dt; p.z -= Math.cos(p.rotta) * 2.6 * dt } else if (R.metri !== null || base) {
        if (!base) { base = [p.x, p.z]; asse2 = p.rotta }
        if (fase < 2) { if (R.metri !== null && R.metri < min) { min = R.metri; dove = [p.x, p.z] } via += dt; const u = fase ? via - 3 : via; p.x = base[0] + Math.sin(asse2) * u; p.z = base[1] - Math.cos(asse2) * u; if (via > 6) { base = dove; p.x = dove[0]; p.z = dove[1]; fase++; via = 0; min = 99; asse2 += Math.PI / 2 } }
        else { const m = cerca[Math.min(cerca.length - 1, k)]; p.x = base[0] + m[0]; p.z = base[1] + m[1]; R.fai(p.x, p.z); k++ } } }
    assert.equal(R.stato, 'colpita', `ricerca ${i}`); peggio = Math.max(peggio, t); sonde = Math.max(sonde, R.sonde.length); assert(bip > 8)
    for (const [s, che] of [['colpita', 'scavata'], ['scavata', 'viva'], ['viva', 'salva']]) { p.x = 0.8; p.z = 0; assert.equal(R.stato, s); assert(R.fai(p.x, p.z)); for (let n = 0; n < 8 / dt && R.stato === s; n++) R.passo(dt, p); assert.equal(R.stato, che) } }
  console.log(`ricerca: 48 su 48, al massimo ${peggio.toFixed(0)} s e ${sonde} sondate`)
  const R = new Ricerca({ x: 0, z: 0 }); let aiuto = false; for (let t = 0; t < 200; t++) for (const e of R.passo(1, { x: 90, z: 0, rotta: 0 })) if (e.tipo === 'aiutata') aiuto = true; assert(aiuto, 'se non la trovi arriva il soccorso') }
console.log('valanga: tutto a posto'); process.exit(0)
