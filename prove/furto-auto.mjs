// La scena del furto a tavolino: ogni modello, lato e carattere a 30, 60 e 120 fotogrammi al secondo. Contatti, piedi fermi, braccia e gambe che ci arrivano, corpi che non si
// attraversano, portiera che non passa addosso a nessuno, ripensamenti a metà, muro accanto, bambini.
import fs from 'node:fs'
import { APERTA, avanza, busto, CARATTERI, misure, porta, posto, scena, scendeDa, specchio, spalla, sullaPorta, tempi, USCITA } from '../src/furto-auto.js'
const leggi = (n) => JSON.parse(fs.readFileSync(`${process.env.AUTO_DATI ?? 'public/auto'}/${n}.json`)), MOD = leggi('macchine'), DEN = leggi('abitacoli'), D3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let male = 0; const NO = new Map(), no = (k, v, dove) => { const o = NO.get(k); if (!o || v > o.v) NO.set(k, { v, dove, n: (o?.n ?? 0) + 1 }); else o.n++ }
const segue = (c, x) => c ?? x, BRACCIO = 0.62, GAMBA = 0.905; let quadri = 0, scene = 0; const tutto = { braccio: 0, gamba: 0, contatto: 0 }
const anca = (b, i) => [0, 1, 2].map((k) => b.p[k] + b.B.l[k] * (i ? -0.095 : 0.095))
function corpo(b, chi, dove, pavimento) {
  for (const i of [0, 1]) { const r = D3(spalla(b, b.B, i), b.mani[i].p); tutto.braccio = Math.max(tutto.braccio, r); if (r > BRACCIO + 0.005) no(`${chi}: braccio troppo corto`, r, dove + ` ${b.mani[i].dove}`); const g = D3(anca(b, i), [b.piedi[i].p[0], b.piedi[i].p[1] + 0.09, b.piedi[i].p[2]]); tutto.gamba = Math.max(tutto.gamba, g); if (g > GAMBA) no(`${chi}: gamba troppo corta`, g, `${dove} piede ${i}`) }
  if (![...b.p, b.psi, ...b.mani[0].p, ...b.piedi[1].p].every(Number.isFinite)) no(`${chi}: numeri rotti`, 1, dove); void pavimento
}
for (const m of MOD) { if (process.argv[2] && !process.argv[2].split(',').includes(m.nome)) continue; const M = misure(m, DEN.find((d) => d.nome === m.nome)); for (const V of [...CARATTERI.map((come) => ({ come })), { vuota: true }]) for (const lato of [1, -1]) for (const hz of [30, 60, 120]) {
  const W = { ...V, lato }, T = tempi(W), nome = `${m.nome} ${V.come ?? 'vuota'} ${lato > 0 ? 'guida' : 'passeggero'} ${hz}Hz`; let P = null; scene++
  for (let k = 0; k <= Math.ceil(T.tutto * hz); k++) { const t = Math.min(T.tutto, k / hz), S = scena(t, M, W), dove = `${nome} t=${t.toFixed(2)}`; quadri++; corpo(S.io, 'ladro', dove); if (S.lui && t <= T.spinge) corpo(S.lui, 'chi guida', dove)
    // velocità sensate: niente salti
    if (P) { const dt = t - P.t || 1; for (const [c, a, b] of [['ladro', S.io, P.S.io], ['chi guida', S.lui, P.S.lui]]) if (a) { const v = D3(a.p, b.p) / dt; if (v > 3.2) no(`${c}: bacino a scatti`, v, dove); for (const i of [0, 1]) { const w = D3(a.mani[i].p, b.mani[i].p) / dt, q = D3(a.piedi[i].p, b.piedi[i].p) / dt; if (w > (c === 'ladro' ? 6.2 : 7.5)) no(`${c}: mano a scatti`, w, dove); if (q > 5.6) no(`${c}: piede a scatti`, q, dove); if (a.piedi[i].giu && b.piedi[i].giu && q > 1e-6) no(`${c}: piede che striscia`, q, dove) } const g = Math.abs(a.psi - b.psi) / dt; if (g > 430) no(`${c}: giravolta`, g, dove) } }
    // un piede a terra c'è sempre finché si è fuori
    for (const [c, a] of [['ladro', S.io], ['chi guida', S.lui]]) if (a && a.p[0] > M.X + 0.1 && !a.piedi[0].giu && !a.piedi[1].giu) no(`${c}: tutti e due i piedi per aria`, 1, dove)
    if (S.lui && t < T.spinge && t > T.maniglia) { const d = Math.hypot(S.io.p[0] - S.lui.p[0], S.io.p[2] - S.lui.p[2]); if (d < 0.30) no('uno dentro l’altro', 0.30 - d, dove) }
    // contatti: la mano che tiene sta sulla cosa
    for (const i of [0, 1]) { const h = S.io.mani[i]; if (h.k !== 1) continue; const q = h.dove === 'maniglia' ? sullaPorta(M, S.porta, M.maniglia.r, M.maniglia.y, M.maniglia.fuori) : h.dove === 'manica' ? S.lui.prese[0] : h.dove === 'petto' ? S.lui.prese[1] : null; if (q) { const e = D3(h.p, q); tutto.contatto = Math.max(tutto.contatto, e); if (e > 0.01) no('mano staccata da ' + h.dove, e, dove) } }
    // la portiera non passa dentro i corpi in piedi
    const c = Math.cos(S.porta), s = Math.sin(S.porta), lung = M.h - M.z0; if (S.porta > 0.05) for (const [n, a] of [['ladro', S.io], ['chi guida', S.lui]]) if (a && a.p[0] > M.X + 0.12) { const x = a.p[0] - M.X, z = M.h - a.p[2], u = Math.min(lung, Math.max(0, x * s + z * c)), d = Math.hypot(x - u * s, z - u * c); if (d < 0.17) no(`${n}: la portiera gli passa addosso`, 0.17 - d, dove) }
    // la testa passa sotto il tetto
    for (const [n, a] of [['ladro', S.io], ['chi guida', S.lui]]) if (a && a.p[0] < M.X - 0.02) { const y = a.p[1] + a.B.su[1] * 0.72 + 0.02; if (a.p[0] + a.B.su[0] * 0.72 < M.X - 0.08 && y > M.tetto + 0.05) no(`${n}: testa nel tetto`, y - M.tetto, dove) }
    if (t > T.siede) { const a = S.io, y = a.p[1] + a.B.su[1] * 0.74 + 0.22; if (y > M.tetto + (t === T.tutto ? 0 : 0.03)) no('il casco esce dal tetto', y - M.tetto, dove) }
    P = { t, S } }
  const f = scena(T.tutto, M, W); if (f.porta !== 0) no('portiera rimasta aperta', f.porta, nome); if (!f.io.mani.every((h) => h.dove === 'volante')) no('mani non sul volante', 1, nome); const w = specchio(f.io, -1); if (Math.abs(w.p[0] + f.io.p[0]) > 1e-9 || w.mani[0].p[0] !== -f.io.mani[1].p[0]) no('specchio storto', 1, nome)
} 
  for (const dietro of [false, true]) { if (dietro && !M.dietro) continue; let P = null; for (let k = 0; k <= USCITA * 60; k++) { const c = scendeDa(k / 60, M, dietro), dove = `${m.nome} scende ${dietro ? 'dietro' : 'davanti'} t=${(k / 60).toFixed(2)}`; corpo(c, 'passeggero', dove); if (P) { const v = D3(c.p, P.p) * 60; if (v > 3) no('passeggero: bacino a scatti', v, dove) } P = c } }
}
const ok = (c, t) => { console.log(`${c ? 'ok ' : 'NO '} ${t}`); if (!c) male++ }
console.log(`${scene} scene, ${quadri} fotogrammi · braccio più teso ${tutto.braccio.toFixed(3)} m, gamba ${tutto.gamba.toFixed(3)} m, contatti entro ${(tutto.contatto * 1000).toFixed(1)} mm`); for (const [k, o] of NO) console.log(`NO  ${k}: ${o.v.toFixed(3)} (${o.n} volte, peggio ${o.dove})`); male += NO.size; if (!NO.size) console.log('ok  contatti, passi, portiera e spazi in tutte le scene')

{ // ripensarci: da ogni istante si esce senza salti
  const M = misure(MOD[1], DEN[1]); let esiti = {}, salti = 0; for (const V of [{ come: 'strattone', lato: 1 }, { come: 'aggrappa', lato: 1 }, { vuota: true, lato: 1 }, { come: 'mani', lato: -1 }]) for (const hz of [30, 60, 120]) { const T = tempi(V); for (let q = 0; q < T.tutto; q += 0.05) { const s = { t: 0, molla: false, esito: null }; let p = null, n = 0; while (!s.esito && n++ < hz * 30) { if (s.t >= q) s.molla = true; avanza(s, 1 / hz, T, V.vuota); const S = scena(s.t, M, V); if (p && D3(S.io.p, p) * hz > 4.2) salti++; p = S.io.p } const k = s.esito; esiti[k] = (esiti[k] ?? 0) + 1; if (!k) ok(false, `senza fine da ${q}`); if (k === 'lascia' && porta(s.t, M, V) > 0.01) ok(false, 'lasciata aperta') } } ok(!salti, `ripensandoci nessun salto (${salti})`); ok(esiti.lascia > 0 && esiti.fuori > 0 && esiti.dentro > 0, `ripensamenti: ${JSON.stringify(esiti)}`) }
{ const M = misure(MOD[1], DEN[1]); ok(posto(M, () => true) && !posto(M, (x) => x < M.X + 0.7) && posto(M, (x) => x < M.X + 0.7, -1), 'col muro a un passo da chi guida quella porta è chiusa, l’altra no'); ok(Math.abs(scena(tempi({ come: 'strattone', lato: 1 }).apre, M, { come: 'strattone', lato: 1 }).porta - APERTA) < 1e-9, 'la portiera si spalanca') ; void busto; void segue }
console.log(male ? `\n${male} NON VA` : '\ntutto bene'); process.exit(male ? 1 : 0)
