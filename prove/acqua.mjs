// Il lago vero e la fisica vera, a 30, 60 e 120 passi al secondo: sci, tavola, piedi, mezzi, gelo, gente. Niente disegno.
//   node prove/acqua.mjs            tutte le parti, due processi per volta
//   node prove/acqua.mjs sci        una sola: sci, tavola, piedi, mezzi, gelo, gente, attrezzi
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
const PARTI = ['sci', 'tavola', 'piedi', 'mezzi', 'gelo', 'gente', 'attrezzi'], parte = process.argv[2]
if (!parte) {
  const esiti = [], coda = [...PARTI], file = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')
  const una = (p) => new Promise((ok) => { let t = '', chiuso = false; const fine = (k, perche) => { if (chiuso) return; chiuso = true; console.log(`── ${p}${perche ? `: NO, ${perche}` : ''}\n${t.split('\n').filter((r) => !/ImageBitmap/.test(r)).join('\n').trim()}`); esiti.push(k || perche ? p : null); ok() }; const f = spawn(process.execPath, [file, p]); f.stdout.on('data', (b) => { t += b }); f.stderr.on('data', (b) => { t += b }); f.on('error', (e) => fine(1, `non parte: ${e.message}`)); f.on('close', (k, segnale) => fine(k, segnale ? `fermata dal sistema (${segnale})` : /heap out of memory|Allocation failed|bad_alloc/i.test(t) ? 'memoria finita' : k ? `uscita con codice ${k}${t.trim() ? '' : ' senza dire niente: di solito è la memoria'}` : '')) })
  const fila = async () => { while (coda.length) await una(coda.shift()) }; await Promise.all([fila(), fila()]) // due per volta: ognuna carica la montagna intera
  const no = esiti.filter(Boolean); if (no.length) { console.log('NO:', no.join(', ')); process.exit(1) } console.log('\nIl lago va.'); process.exit(0)
  if (esiti.some(Boolean)) { console.log('NO'); process.exit(1) } console.log('\nIl lago va.'); process.exit(0)
}
const { tu } = await import('./giocatore-nodo.mjs'), { mondoVero } = await import('./mondo-vero.mjs')
const M = await mondoVero(), { DiscesaLibera } = await import('../src/libero.js'), { Pedone } = await import('../src/a-piedi.js'), { Peso, NAUFRAGIO } = await import('../src/peso.js'), { Mezzi } = await import('../src/guidare.js'), { Slitta, Gatto } = await import('../src/fisica-mezzi.js'), { misura } = await import('../src/comandi.js'), { vivo } = await import('../src/vivo.js'), { UrtiMezzi } = await import('../src/urti-mezzi.js')
const P = M.paesaggio, C = P.centro, LIV = P.livello, HZ = [30, 60, 120], giri = Math.PI * 2, vuoto = () => {}, media = (l) => l.reduce((a, b) => a + b, 0) / l.length, r2 = (v) => Math.round(v * 100) / 100
/** I punti del bordo, ogni `n`, con il verso che va dentro. */
const bordo = (n = 1) => P.contorno.filter((_, i) => i % n === 0).map(([x, z]) => ({ x, z, dentro: Math.atan2(C[0] - x, z - C[1]) }))
let spruzzi = 0; M.spruzzi = { lancia: (...a) => { spruzzi++; for (const v of a) if (v !== undefined && !Number.isFinite(v)) throw new Error('spruzzo storto') } }
const fatti = []; vivo.su('acqua', (e) => fatti.push(e)); vivo.su('gelo', (e) => fatti.push({ ...e, gelo: true }))
/** Un gioco minimo: il corpo, i mezzi e il peso sono quelli veri. */
const urto0 = M.urto.bind(M); M.urti = { sciatore: () => null, neve: () => 0, scrolla: vuoto } /* gli urti con le cose hanno le loro prove */
document.body = { dataset: {}, classList: { add: vuoto, remove: vuoto, contains: () => false } }
function gioco(attrezzo = 'sci') {
  M.urto = urto0; delete M.normale; M.pedone = null; M.lago = null
  const d = new DiscesaLibera(M); d.attrezzo = attrezzo; const S = { d, giro: null, R: { extra: { gare: {} } } }, giro = { d, M, staccati: () => true, mezzo: null }; S.giro = giro
  const Z = Object.assign(Object.create(Mezzi.prototype), { M, q: null, fase: '', t: 0, ora: 0, c: { gas: 0, sterzo: 0, freno: false }, lista: [], giro, S, lato: 1, lama: { carico: 0, cose: { massa: 0, spinge: 0 }, passo: vuoto }, danni: { spegni: vuoto, botta: vuoto }, autisti: { scaccia(q) { const n = q.chi; q.chi = null; n.fase = 'giu' } }, traccia: vuoto, orma: vuoto, pesa: vuoto, ricorda: vuoto, segno: vuoto, colCorpo: vuoto, urtoFisso: urto0 })
  Z.peso = new Peso(Z); Z.peso.buco = function (x, z, r) { this.buchi.push({ x, z, r, L: [], t: 0, g: null }); if (this.buchi.length > 8) this.buchi.shift() }
  Z.T = { h: (x, z) => Z.peso.quota(x, z, 0), fresca: (x, z) => Z.peso.fresca(x, z) }; Z.urti = { salva: () => 0, passo: vuoto, tonfo: vuoto }
  M.case = []; Z.peso.aggancia(d); const A = { avviso: vuoto, sposta: () => { throw new Error('teletrasporto') } }, ped = new Pedone(M, giro)
  return { d, S, Z, ped, L: Z.peso.lago, passo(m, dt) { M.pedone = ped; M.lago = Z.peso.lago; if (giro.mezzo) Z.passo(dt, m); else if (d.piedi) d.piedi.passo(m, dt); else d.passo(m, dt); for (const q of Z.lista) if (q !== Z.q && !q.perso) Z.daSolo(q, dt); Z.peso.sciatore(d, dt, A); for (const k of ['x', 'z', 'v', 'rotta']) if (!Number.isFinite(d[k])) throw new Error(`${k} non è un numero`) } }
}
const cammina = (y = 1, x = 0, corri = false) => ({ leva: true, passo: { x, y, corri } }), fuoriDi = (g) => P.riva(g.d.x, g.d.z) > 1.2
/** Dall'acqua a terra, solo con i comandi: su verso la riva, poi a piedi cercando un varco. Torna i secondi. */
function torna(g, dt, max = 240) {
  const { d, ped, L } = g; let t = 0, inAcqua = 0, fermo = 0, giraA = 0, lungo = 6, ex = d.x, ez = d.z, rientri = 0, eraN = !!ped.nuoto
  while (!fuoriDi(g)) {
    const [a, b] = L.fuori(d.x, d.z); if (t % 1 < dt) { fermo = Math.hypot(d.x - ex, d.z - ez) < 0.25 && !ped.nuoto ? fermo + 1 : 0; ex = d.x; ez = d.z; if (fermo > 1) { giraA = lungo; lungo += 9; fermo = 0 } } giraA -= dt
    ped.yaw = giraA > 0 ? Math.atan2(-b, -a) : Math.atan2(a, -b); g.passo(cammina(), dt); t += dt; if (ped.nuoto) inAcqua += dt; if (ped.nuoto && !eraN) rientri++; eraN = !!ped.nuoto
    if (t > max) return { t, no: [r2(d.x), r2(d.z), r2(P.riva(d.x, d.z)), ped.nuoto?.fase ?? 'a piedi'] }
  }
  return { t, inAcqua, rientri }
}

if (parte === 'sci' || parte === 'tavola') {
  const T = parte === 'tavola', V = [4, 8, 14, 20], tab = {}, storti = []; let rive = 0
  const lancio = (b, v, hz, m, o = {}) => {
    const g = gioco(parte), { d } = g, dt = 1 / hz, s = Math.sin(b.dentro), c = Math.cos(b.dentro), da = (() => { let l = 1.5; while (M.altezza(b.x + s * l, b.z - c * l) > LIV - 0.1) l += 0.5; return l })(); g.Z.peso.sciatore(d, dt, {}); d.metti(b.x + s * da, b.z - c * da, b.dentro + (o.storto ?? 0)); d.v = v; d.y = LIV + 0.02; let t = 0, acqua = 0, zMax = 0, giro0 = d.rotta, salto = 0, zEra = 0
    while (t < 40) { const M_ = typeof m === 'function' ? m(t, d) : m; g.passo(M_ ?? misura({ x: 0, y: 0.5 }, d), dt); t += dt; if (d.plana) { acqua += d.v * dt; zMax = Math.max(zMax, d.plana.z); salto = Math.max(salto, Math.abs(d.plana.z - zEra) / dt); zEra = d.plana.z } if (d.piedi) return { esito: 'nuota', g, t, acqua, zMax, salto }; if (P.riva(d.x, d.z) > 0.5 && t > 0.5) return { esito: 'riva', g, t, acqua, v: d.v, zMax, giro: d.rotta - giro0 } }
    return { esito: 'fermo', g, t, acqua }
  }
  for (const v of V) for (const hz of HZ) {
    const q = bordo(hz === 60 ? (v === 14 ? 1 : 4) : 8).map((b) => ({ b, ...lancio(b, v, hz) })); (tab[v] ??= {})[hz] = { riva: q.filter((e) => e.esito === 'riva').length, nuota: q.filter((e) => e.esito === 'nuota').length, fermo: q.filter((e) => e.esito === 'fermo').length, metri: r2(media(q.filter((e) => e.esito === 'nuota').map((e) => e.acqua).concat(q.every((e) => e.esito !== 'nuota') ? [0] : []))) }
    if (v === 14) for (const e of q) if (e.esito === 'nuota') { const r = torna(e.g, 1 / hz); if (r.no) storti.push([v, hz, ...r.no]) } else if (e.esito === 'fermo') { rive++; assert(!e.g.L.aperta(e.g.d.x, e.g.d.z)); e.g.ped.scendi(); const r = torna(e.g, 1 / hz); if (r.no) storti.push([v, hz, 'a riva ma non esce', ...r.no]) } // la sponda è ripida e nessuno sterza: si costeggia, e a piedi si esce
  }
  console.table(Object.fromEntries(Object.entries(tab).map(([v, q]) => [`${v} m/s`, Object.fromEntries(HZ.map((h) => [`${h} Hz`, `riva ${q[h].riva} · nuota ${q[h].nuota} · ${q[h].metri} m`]))])))
  console.log(`rimasti a costeggiare una sponda ripida senza sterzare: ${rive}`); assert.deepEqual(storti, []); assert(rive < 6)
  for (const v of V) { const m = HZ.map((h) => tab[v][h].metri); if (tab[v][60].riva === 0 && m.every(Boolean)) assert(Math.max(...m) - Math.min(...m) < 6, `${v} m/s cambia col passo: ${m}`) }
  // l'altra riva: chi ci arriva ne esce sciando, con la sua velocità, e sull'orlo non ci sono strappi
  { const A = []; for (const b of bordo(2)) for (const storto of [-0.8, 0, 0.8]) { const e = lancio(b, 21, 60, null, { storto }); if (e.esito === 'riva') A.push(e); else if (e.esito === 'fermo') { e.g.ped.scendi(); const r = torna(e.g, 1 / 60); assert(!r.no, String(r.no)) } } console.log(`a 21 m/s, dritti e di sbieco: ${A.length} traversate su 96, si arriva a riva a ${r2(media(A.map((e) => e.v)))} m/s dopo ${r2(media(A.map((e) => e.acqua)))} m d’acqua (al massimo ${r2(Math.max(...A.map((e) => e.acqua)))})`); assert(A.length > 25) }
  // niente soglia: più veloce si arriva, più strada si fa, senza gradini
  const lungo = bordo().sort((a, b) => Math.hypot(b.x - C[0], b.z - C[1]) - Math.hypot(a.x - C[0], a.z - C[1]))[0], strada = []; for (let v = 5; v <= 22; v += 1) strada.push(r2(lancio(lungo, v, 60).acqua)); console.log('metri sull’acqua sull’asse lungo, da 5 a 22 m/s:', strada.join(' '))
  for (let i = 1; i < strada.length; i++) assert(strada[i] >= strada[i - 1] - 0.6 && strada[i] - strada[i - 1] < 14, `gradino a ${i + 5} m/s: ${strada[i - 1]} → ${strada[i]}`)
  assert(strada.at(-1) > 45)
  for (const hz of HZ) assert(Math.abs(lancio(lungo, 14, hz).acqua - lancio(lungo, 14, 60).acqua) < 1.5)
  // si sterza, ma poco; punte sotto o troppo di spigolo si affonda prima
  const dritto = lancio(lungo, 16, 60), gira = lancio(lungo, 16, 60, (t, d) => misura({ x: 1, y: 0.3 }, d)), punte = lancio(lungo, 16, 60, (t, d) => ({ ...misura({ x: 0, y: 0 }, d), bustoAvanti: 68 })); const a = Math.abs(gira.g.d.rotta - lungo.dentro)
  console.log({ dritto: r2(dritto.acqua), sterzando: r2(gira.acqua), giratoDi: `${Math.round(a * 57.3)}°`, punteSotto: r2(punte.acqua) }); assert(a > 0.15 && punte.acqua < dritto.acqua - 5)
  // un passo costa
  { const g = gioco(parte), { d } = g; g.Z.peso.sciatore(d, 1 / 60, {}); const m = misura({ x: 0.2, y: 0.4 }, d); d.metti(C[0], C[1], 0); d.y = LIV; let t = 0; const n = 6000; for (let i = 0; i < n; i++) { d.x = C[0]; d.z = C[1]; d.v = 15; const a = performance.now(); d.passo(m, 1 / 60); t += performance.now() - a } console.log(`un passo sull’acqua: ${r2(t / n * 1000)} µs`) }
  // in Scuola, nel giro dimostrativo e in gara non cambia niente: il lago non comanda
  for (const che of ['demo', 'passi', 'gara']) { const g = gioco(parte), { d, S } = g; if (che === 'gara') S.R.extra.gare.attiva = {}; else S[che] = true; g.Z.peso.sciatore(d, 1 / 60, { sposta: vuoto }); assert.equal(g.L.vale, false); d.metti(C[0], C[1], 0); assert.equal(g.L.passo(d, null, 1 / 60), false) }
}

if (parte === 'piedi') {
  for (const hz of HZ) { // da ogni punto della sponda, a piedi verso il centro finché cede, poi si torna
    const tempi = [], acqua = [], no = []; for (const b of bordo(hz === 60 ? 1 : 6)) { const g = gioco(), { d, ped } = g, dt = 1 / hz; g.Z.peso.sciatore(d, dt, {}); d.metti(b.x, b.z, b.dentro); d.y = null; ped.scendi(b.dentro); let t = 0; while (!ped.nuoto && t < 40) { ped.yaw = Math.atan2(C[0] - d.x, d.z - C[1]); g.passo(cammina(), dt); t += dt } if (!ped.nuoto) { no.push(['non entra', r2(b.x), r2(b.z), r2(P.riva(d.x, d.z))]); continue } const r = torna(g, dt); if (r.no) no.push(r.no); else { tempi.push(r.t); acqua.push(r.inAcqua) } }
    console.log(`${hz} Hz: ${tempi.length} ritorni, in acqua ${r2(media(acqua))} s, a terra dopo ${r2(media(tempi))} s (il peggiore ${r2(Math.max(...tempi))})`); assert.deepEqual(no, [])
  }
  // da ogni punto dell'acqua: chi nuota e chi non tocca niente
  for (const [nome, m] of [['nuotando', null], ['senza toccare niente', { leva: true, passo: { x: 0, y: 0 } }]]) {
    const T = [], no = []; for (let i = -9; i <= 9; i += 2) for (let j = -7; j <= 7; j += 2) { const x = C[0] + i * 9, z = C[1] + j * 7, g = gioco(), { d, ped, L } = g; g.Z.peso.sciatore(d, 1 / 60, {}); if (!L.aperta(x, z)) continue; d.metti(x, z, 1); d.v = 0; L.tuffa(d, { v: 0 }); assert(ped.nuoto); let t = 0; if (m) while (ped.nuoto && t < 150) { g.passo(m, 1 / 30); t += 1 / 30 } else { const r = torna(g, 1 / 30); t = r.no ? 999 : r.inAcqua } if (ped.nuoto || t > 149) no.push([r2(x), r2(z)]); T.push(t) }
    console.log(`${nome}: ${T.length} punti, fuori dall’acqua in ${r2(media(T))} s (il peggiore ${r2(Math.max(...T))})`); assert.deepEqual(no, []); assert(T.length > 10) // il resto è la baia gelata
  }
  // senza più forze non si affoga e il finale aspetta la riva
  { const g = gioco(), { d, ped, L } = g; g.Z.peso.sciatore(d, 1 / 60, {}); d.metti(C[0], C[1], 0); L.tuffa(d, { v: 0 }); ped.fiacco = 1; let t = 0; while (ped.nuoto && t < 200) { g.passo(cammina(), 1 / 30); assert(d.aria > 0 || !ped.nuoto || ped.nuoto.fase === 'esce'); t += 1 / 30 } console.log(`dal centro senza forze: ${r2(t)} s`); assert(!ped.nuoto && d.aria === 0) }
  // il corpo: ogni fotogramma sta insieme, senza scatti, dal tonfo a in piedi
  for (const F0 of [0, 60, 140]) { const g = gioco(), { d, ped, L } = g; g.Z.peso.sciatore(d, 1 / 60, {}); const scena = { tu, t: 0, fxAp: { zolle: { aggiorna: vuoto }, sp: { lancia: vuoto } }, allarga: vuoto, inquadra: vuoto, molleggia: vuoto, scuoti: vuoto }; const [ux, uz] = L.fuori(C[0] + 5, C[1]); d.metti(C[0] + 5, C[1], 0); L.tuffa(d, { v: 9 }); let prima = null, salto = 0, dove = '', giu = 9; for (let i = 0; i < 60 * 90 && (ped.nuoto || i < 60); i++) { const [a, b] = L.fuori(d.x, d.z); ped.yaw = Math.atan2(a, -b); scena.t += 1 / 60; const f = ped.nuoto?.fase; g.passo(i < 200 ? { leva: true, passo: { x: 0, y: 0 } } : cammina(1, 0, (i + F0) % 600 > 300), 1 / 60); ped.disegna(scena, 1 / 60); const q = [0, 1].map((k) => tu.gruppo.localToWorld(tu.punti.manine[k].clone())).concat(tu.testa.getWorldPosition(tu.gruppo.position.clone())); for (const v of q) assert([v.x, v.y, v.z].every(Number.isFinite)); if (prima && i > 40) for (let k = 0; k < 3; k++) { const s = q[k].distanceTo(prima[k]) * 60; if (s > salto) { salto = s; dove = `${['mano S', 'mano D', 'testa'][k]} a ${r2(i / 60)} s, ${f ?? 'in piedi'} ${r2(ped.nuoto?.te ?? 0)}` } } prima = q; if (i > 200 && f === 'nuota') giu = Math.min(giu, q[2].y - LIV) } console.log(`punto più svelto del corpo ${r2(salto)} m/s (${dove}); la testa nuotando sta almeno ${r2(giu)} m sull’acqua`); assert(!ped.nuoto && salto < 7); assert(giu > -0.05) }
}

if (parte === 'mezzi') {
  const lancia = (di, b, v, hz, o = {}) => {
    const g = gioco(), { d, Z, ped } = g, dt = 1 / hz, G = di === 'gatto', s = Math.sin(b.dentro), c = Math.cos(b.dentro); g.Z.peso.sciatore(d, dt, {}); d.metti(b.x, b.z, b.dentro)
    const q = { nome: di, T: { di, pezzi: [] }, vita: 1, motore: true, chi: o.npc ? { fase: 'siede', fa: { gas: 1, sterzo: 0 } } : null, f: new (G ? Gatto : Slitta)(Z.T).metti(b.x - s * 1, b.z + c * 1, b.dentro, v), visto: { segui: vuoto, g: { visible: true } } }, n = q.chi; Z.lista.push(q); if (!o.npc) { Z.q = q; Z.giro.mezzo = Z; Z.fase = 'guida'; Z.t = 9; Z.motore = { spegni: vuoto, passo: vuoto } }
    let t = 0, cede = null, esce = null, gola = null, uscito = null, xm = null; const F = fatti.length
    while (t < 90) {
      Z.c.gas = o.gas ?? 1; g.passo(null, dt); t += dt; if (q.rotto && cede === null) cede = t; if (cede !== null && gola === null && q.acqua.pesca > NAUFRAGIO[di].gola) gola = t
      if (o.esce !== undefined && cede !== null && t > cede + o.esce && Z.q && Z.fase === 'guida') Z.scendi(); if (cede !== null && !Z.q && esce === null) { esce = t; uscito = [d.x, d.z]; xm = [q.f.x, q.f.z] }
      if (o.npc ? !Z.peso.salvi.length && n.fase === 'giu' && q.perso : esce !== null && (o.torna ? true : t > esce + 1)) break; if (!o.npc && P.riva(q.f.x, q.f.z) > 3 && t > 2) return { esito: 'attraversa', t }
    }
    return { esito: cede === null ? 'regge' : 'affonda', g, q, n, t, resta: gola === null ? null : gola - cede, tempo: esce === null ? null : esce - cede, uscito, xm, fatti: fatti.slice(F) }
  }
  const T = {}; for (const di of ['slitta', 'gatto']) for (const v of di === 'gatto' ? [1.5, 5] : [3, 8, 14]) for (const hz of HZ) {
    const L = bordo(hz === 60 ? 4 : 16).map((b) => ({ b, ...lancia(di, b, v, hz, { gas: di === 'gatto' ? 1 : v > 10 ? 0 : 0.15 }) })), A = L.filter((e) => e.tempo !== null), k = `${di} ${v} m/s`; const gola = A.filter((e) => e.resta).map((e) => e.resta); (T[k] ??= {})[`${hz} Hz`] = `${A.length}/${L.length} affonda · ${r2(Math.min(...A.map((e) => e.tempo)))}–${r2(Math.max(...A.map((e) => e.tempo)))} s`
    for (const e of A) { assert(e.tempo > (di === 'gatto' ? 6 : 2.8), `${k} ${hz}: ${e.tempo}`); assert(e.g.ped.nuoto || e.g.ped.attivo || !e.g.L.aperta(e.g.d.x, e.g.d.z), 'uscito e poi?') } for (const e of L) if (e.esito === 'regge' && e.t >= 89.9 && P.riva(e.q.f.x, e.q.f.z) < 0 && e.g.L.aperta(e.q.f.x, e.q.f.z, 340) && di === 'slitta') assert.fail('sta sull’acqua da ferma')
  } console.table(T)
  // si esce quando si vuole, il mezzo non riporta su e non trascina: poi a riva da ogni lato
  const no = [], tt = []; for (const di of ['slitta', 'gatto']) for (const hz of HZ) for (const b of bordo(hz === 60 ? 6 : 21)) { const e = lancia(di, b, di === 'gatto' ? 4 : 7, hz, { gas: di === 'gatto' ? 1 : 0.1, esce: 0.5 }); if (e.tempo === null) { no.push([di, hz, r2(b.x), 'non affonda', e.esito]); continue } assert(e.tempo < 1.6, `uscire dura ${e.tempo}`); const { d, ped } = e.g, x0 = d.x, z0 = d.z; if (ped.nuoto) for (let i = 0; i < hz * 3; i++) { e.g.passo({ leva: true, passo: { x: 0, y: 0 } }, 1 / hz) } const l = Math.hypot(d.x - x0, d.z - z0); assert(l < 3.4, `trascinato di ${l}`); if (!ped.attivo) { assert(!e.g.L.aperta(d.x, d.z)); d.v = 0; d.y = null; ped.scendi() } /* sceso sul ghiaccio che regge: ha di nuovo gli sci ai piedi */ const r = torna(e.g, 1 / hz); if (r.no) no.push([di, hz, ...r.no]); else tt.push(r.t); for (let i = 0; i < hz * 25 && !e.q.perso; i++) e.g.passo(null, 1 / hz); assert(e.q.perso, 'non arriva al fondo') }
  assert.deepEqual(no, []); console.log(`usciti subito: a riva in ${r2(media(tt))} s (il peggiore ${r2(Math.max(...tt))})`)
  { const lungo = bordo().sort((a, b) => Math.hypot(b.x - C[0], b.z - C[1]) - Math.hypot(a.x - C[0], a.z - C[1]))[0]; console.log('motoslitta a tutto gas da 14 m/s:', lancia('slitta', lungo, 14, 60).esito) }
  for (const di of ['slitta', 'gatto']) for (const b of bordo(16)) { const e = lancia(di, b, di === 'gatto' ? 4 : 6, 60, { npc: true }); if (di === 'slitta' && e.esito === 'regge') continue; assert.equal(e.n.fase, 'giu'); assert.equal(e.g.Z.peso.salvi.length, 0); assert(P.riva(e.n.a[0], e.n.a[1]) > 2, 'chi guidava resta in acqua') } console.log('chi guidava e non sei tu: sempre a riva')
}

if (parte === 'mezzi' || parte === 'stacco') { // scesi sul ghiaccio ci si rimette gli sci: nessun lancio in aria (visto nel giro 52415237955)
  const { Stacco } = await import('../src/stacco.js'); let alto = 0, n = 0; for (const b of bordo(3)) for (const D of [1.5, 4, 7, 9]) { const { d, Z } = gioco(), x = b.x + Math.sin(b.dentro) * D, z = b.z - Math.cos(b.dentro) * D; if (Z.peso.lago.aperta(x, z)) continue; d.metti(x, z, b.dentro); d.v = 0; const K = new Stacco(-1); for (let i = 0; i < 180; i++) { K.passo(1 / 60, d); alto = Math.max(alto, d.y - Z.peso.quota(d.x, d.z)) } n++ }
  console.log(`rimettersi gli sci sul ghiaccio: ${n} posti, al massimo ${r2(alto)} m da terra`); assert(n > 5 && alto < 0.1, 'lanciati in aria')
}

if (parte === 'gelo') {
  const { Gelo } = await import('../src/gelo.js'), finto = { M: { cielo: null }, nuoto: null }, dura = (o, dt = 1 / 30) => { const G = new Gelo(finto); for (let t = 0; t < 40; t += dt) G.conti(dt, { acqua: true, att: 0.6 }); let t = 0, brina = 0, trema = 0, min = 1; while (t < 900) { G.conti(dt, o); t += dt; brina = Math.max(brina, G.brina); trema = Math.max(trema, G.tremore); min = Math.min(min, G.lento); if (G.bagno + G.brina < 0.05 && G.freddo < 0.1) break } return { secondi: Math.round(t), brina: r2(brina), tremore: r2(trema), 'velocità minima': r2(min) } }
  const T = { fermo: dura({ att: 0 }), 'in movimento': dura({ att: 1 }), 'in movimento al sole': dura({ att: 1, sole: 0.8 }), 'in rifugio': dura({ caldo: 1 }) }; console.table(T); assert(T['in movimento'].secondi > 60 && T['in movimento'].secondi < 240 && T['in rifugio'].secondi < 60 && T.fermo.secondi < 700 && T.fermo.brina > 0.6 && T.fermo.tremore > 0.6)
  for (const hz of HZ) { const q = dura({ att: 1 }, 1 / hz); assert(Math.abs(q.secondi - T['in movimento'].secondi) < 3) }
  // congelati fino al collo i comandi rispondono: a piedi, saltando e con gli sci
  for (const hz of HZ) {
    const prova = (gelido) => { const g = gioco(), { d, ped, L } = g; g.Z.peso.sciatore(d, 1 / hz, {}); const F = [C[0] + 170, C[1] - 60]; d.metti(...F, 0); d.y = null; ped.scendi(0); const h = M.altezza; M.altezza = () => LIV + 5; let svolta = 0, salta = false; try { for (let i = 0; i < hz * 6; i++) { if (gelido) Object.assign(L.gelo, { freddo: 1, brina: 1, bagno: 0.5, tremore: 1 }); ped.yaw = i > hz * 3 ? 1.5 : 0; g.passo({ leva: true, passo: { x: 0, y: 1, corri: true, salto: i === hz * 2 } }, 1 / hz); salta ||= ped.volo > 0; if (i > hz * 3 && !svolta && Math.abs(d.rotta - 1.5) < 0.2) svolta = i / hz - 3 } } finally { M.altezza = h } return { v: d.v, svolta, salta } }
    const a = prova(false), b = prova(true); console.log('sano', { v: r2(a.v), svolta: r2(a.svolta) }, 'congelato', { v: r2(b.v), svolta: r2(b.svolta) }); assert(b.v > a.v * 0.7 && b.svolta > 0 && b.svolta < a.svolta + 0.35 && b.salta)
  }
  { const g = gioco(), scia = (gelido) => { const { d, L } = gioco(); if (gelido) Object.assign(L.gelo, { freddo: 1, brina: 1, tremore: 1 }); d.metti(C[0] + 170, C[1] - 60, 1); d.v = 10; for (let i = 0; i < 120; i++) d.passo(misura({ x: 0.7, y: 0 }, d), 1 / 60); return [d.x, d.z, d.rotta] }; assert.deepEqual(scia(true), scia(false)); console.log('con gli sci il gelo non tocca i comandi') }
}

if (parte === 'gente') { // chi non sei tu non può entrare: l'urto del lago resta per tutti, a ogni punto dell'acqua e del ghiaccio
  const g = gioco(); g.Z.peso.sciatore(g.d, 1 / 60, {}); let n = 0; for (let x = C[0] - 95; x < C[0] + 95; x += 1.5) for (let z = C[1] - 75; z < C[1] + 75; z += 1.5) if (P.riva(x, z) < 0) { n++; assert(M.urto(x, z), `aperto alla gente in ${x} ${z}`) } console.log(`${n} punti del lago: chiusi per gente, bambini e scuola; ${fatti.length} fatti mandati senza motivo`); assert.equal(fatti.length, 0)
}
if (parte === 'attrezzi') { // sci, bastoni e tavola galleggiano a riva e lì si ritrovano: con le regole di sci-lasciati.js, uno per ogni punto del contorno
  const { SciLasciati } = await import('../src/sci-lasciati.js'), { InGiro } = await import('../src/in-giro.js'), via = []; let max = 0, pende = 0
  for (const tipo of ['sci', 'tavola']) for (const b of bordo(tipo === 'sci' ? 2 : 6)) {
    const g = gioco(tipo), { d, L, ped } = g, I = Object.assign(Object.create(InGiro.prototype), { M, P: ped, G: g.S.giro, addosso: null, fase: null, mano: null, roba: { v: { mio: 'addosso' } }, lasciati: new SciLasciati(M.scena, M), miei: () => tipo === 'sci' ? 'cresta' : 't-cresta' }); g.S.R.extra.inGiro = I; g.Z.peso.sciatore(d, 1 / 60, {})
    const s = Math.sin(b.dentro), c = Math.cos(b.dentro); let l = 9; while (!L.aperta(b.x + s * l, b.z - c * l)) l += 1; d.metti(b.x + s * l, b.z - c * l, b.dentro); d.v = 3; d.y = LIV; L.gocce; L.solco(0.01, d.x, d.z, 0.3, 0.5); const figli = M.scena.children.length; assert(L.aperta(d.x, d.z)); L.tuffa(d, { v: 3 }); const q = I.lasciati.miei; assert(q && ped.nuoto && L.galleggia); assert.equal(q.tipo, tipo); assert.equal(I.roba.v.mio, 'fuori'); assert(q.paio.tutti.every((p) => !p.o.visible))
    const h = M.altezza(q.x, q.z); assert(h > LIV + 0.1 && P.riva(q.x, q.z) > 1.5 && !M.urto(q.x, q.z), `posati male in ${q.x} ${q.z}`); via.push(Math.hypot(q.x - d.x, q.z - d.z)); max = Math.max(max, P.riva(q.x, q.z)); pende = Math.max(pende, Math.hypot(M.altezza(q.x + 1, q.z) - M.altezza(q.x - 1, q.z), M.altezza(q.x, q.z + 1) - M.altezza(q.x, q.z - 1)) / 2)
    let t = 0; const r = torna(g, 1 / 30); assert(!r.no); while (L.galleggia && t < 40) { L.mondo(d, 1 / 30, g.S, {}); t += 1 / 30 } assert(!L.galleggia && q.paio.tutti.every((p) => p.o.visible)); I.lasciati.togli(q); assert(M.scena.children.length <= figli + 1, 'resta qualcosa in scena')
  } console.log(`${via.length} paia: ritrovate a ${r2(media(via))} m da dove si è affondati (la più lontana ${r2(Math.max(...via))}), mai a più di ${r2(max)} m dall’acqua, pendenza massima ${r2(pende)}`)
}
if (fatti.length) { const c = {}; for (const e of fatti) c[`${e.gelo ? 'gelo ' : ''}${e.che}`] = (c[`${e.gelo ? 'gelo ' : ''}${e.che}`] ?? 0) + 1; console.log('fatti', JSON.stringify(c)) } process.exit(0)
