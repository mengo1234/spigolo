// Il rilevatore di chi scia: velocità credibili, peso che si sente, tracce che restano. Senza grafica, sul rilievo vero.
// node prove/sciatori-vivi.mjs · SRC=cartella src di un'altra versione · SEC=60 per pista · PASSA=1 esce con errore se supera i limiti
import * as THREE from 'three'
import { banco, gelo } from './gente-scende.mjs'
const { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme, usa } = banco, dt = 1 / 60, SEC = +(process.env.SEC ?? 60), G = 9.81
let s0 = 11; Math.random = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647
const { Scie } = await usa('scie.js'), media = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1), cent = (a, q) => { const b = Float64Array.from(a).sort(); return b[Math.min(b.length - 1, Math.floor(q * b.length))] ?? 0 }
const mondo = { altezza }, scie = new Scie(new THREE.Scene(), mondo, { x: -.4, z: .5 }), T = scie.tr
const A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, gelo, scie: () => scie, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } })
A.corpi.Q.quanti = 0; A.corpi.cuci = async () => {}; for (let k = 0; k < 600 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A)
const LIV = ['principiante', 'medio', 'esperto'], PEND = [[-1, .03, 'piano'], [.03, .12, 'dolce'], [.12, .25, 'media'], [.25, 2, 'ripida']], V = LIV.map(() => PEND.map(() => [])), frena = [], accel = [], late = [[], [], []], salita = [], tr = { vita: [], forza: [], vicini: [], lunghe: [] }, curve = new Map(), respiro = [[], [], []], scatti = [], ms = []
const nato = new Map(), DOVE = {}, DL = {}
for (const nome of ['Saxner II', 'Kalcher Alm III', 'Rinneralm II', 'Enzian I']) {
  const via = A.percorsi[percorsi.findIndex((q) => q.nome === nome)]; if (!via) continue; let s = 40; const d = { a: false, caduta: false }, prima = new Map(); scie.svuota(); nato.clear(); let k0 = T.k
  for (let t = 0; t < SEC; t += dt) {
    d.v = t < 10 ? 6 : 0; s += d.v * dt; const [x, z] = via.p(s), [X, Y] = via.p(s + 6); Object.assign(d, { x: x + (Y - z) / 6 * 7, z: z - (X - x) / 6 * 7, rotta: Math.atan2(X - x, -(Y - z)) }); d.y = altezza(d.x, d.z)
    const a0 = performance.now(); A.passo(dt, d); if (t > 5) ms.push(performance.now() - a0)
    for (let k = k0; k < T.k; k++) { const e = nato.get(k % T.usa); if (e != null) tr.vita.push(t - e); nato.set(k % T.usa, t) } k0 = T.k
    if (t < 12) continue; if ((t / dt | 0) % 60 === 0) { const L = A.lista.filter((n) => n.vivo && n.vc > .5 && Math.hypot(n.x - d.x, n.z - d.z) < 95); tr.vicini.push(L.length); const U = Math.min(T.k, T.usa); for (let k = 0; k < U; k += 7) { const f = T.T.array[(k * 2 * 14 + 3) * 4 + 3]; if (f > 0) tr.forza.push(f) } }
    for (const n of A.lista) {
      if (!n.vivo || n.ruolo === 'allievo' || n.giu || n.fuga > 0) { prima.delete(n); continue } const p = prima.get(n), D = Math.hypot(n.x - d.x, n.z - d.z); if (D > 200) { prima.delete(n); continue }
      const v = p ? Math.hypot(n.x - p.x, n.z - p.z) / dt : 0; if (p && v < 25 && n.stato === 'scia') {
        const S = (p.storia ??= []); S.push([n.x, n.z, n.vc]); if (S.length > 25) S.shift(); const J = S.length - 1, a = J > 11 ? (n.vc - S[J - 12][2]) / (12 * dt) : 0, [, , tx, tz] = A.dove(n, n.s), su = -(altezza(n.x + tx * 3, n.z + tz * 3) - altezza(n.x - tx * 3, n.z - tz * 3)) / 6, dir = Math.atan2(n.x - p.x, n.z - p.z)
        if (process.env.DIMMI && Math.abs(a) > 9 && t > 12) { const k = [n.ruolo, n.stato, a > 0 ? 'su' : 'giu', n.gruppo ? 'g' : '', n.classe ? 'c' : '', n.aiuta ? 'aiuta' : '', n.finito ? 'fin' : '', n.recita ? 'rec' : '', n.diverbio ? 'div' : '', n.azione ? 'az' : ''].join(' '); DOVE[k] = (DOVE[k] ?? 0) + 1 }
        if (n.vc > .3) { V[n.liv][PEND.findIndex(([a, b]) => su >= a && su < b)]?.push(n.vc); if (Math.abs(a) < 40) { (a < 0 ? frena : accel).push(Math.abs(a)); if (a > .15 && su < 0) salita.push(a) } }
        if (J > 23) { const A = S[J], B = S[J - 12], C = S[J - 24], q = 12 * dt, l = n.vc > 1 ? Math.hypot(A[0] - 2 * B[0] + C[0], A[1] - 2 * B[1] + C[1]) / q / q * Math.abs(Math.sin(Math.atan2(A[0] - B[0], A[1] - B[1]) - Math.atan2(A[0] - 2 * B[0] + C[0], A[1] - 2 * B[1] + C[1]))) : 0; if (process.env.DIMMI && l > 15) { const k = [n.ruolo, n.liv, 'v' + n.vc.toFixed(0), n.ox || n.oz ? 'ox' : '', n.blend > 0 ? 'blend' : '', Math.abs(n.as) > 4 ? 'as' : ''].join(' '); DL[k] = (DL[k] ?? 0) + 1 } if (l < 60) late[n.liv].push(l) }
        // le curve: durata fra due cambi, e quanto cambia la velocità dentro ognuna
        const sg = Math.sign(n.curva), c = p.c ?? { sg, t: 0, a: 0, m: 99, M: 0 }; if (sg !== c.sg && sg) { if (c.t > .5 && c.a > .25 && c.M > 1) { const L = curve.get(n) ?? []; L.push([c.t, c.a]); curve.set(n, L); respiro[n.liv].push((c.M - c.m) / c.M) } prima.set(n, { x: n.x, z: n.z, vc: n.vc, dir, cu: n.curva, storia: p.storia, c: { sg, t: 0, a: 0, m: n.vc, M: n.vc } }) } else { c.t += dt; c.a = Math.max(c.a, Math.abs(n.curva)); c.m = Math.min(c.m, n.vc); c.M = Math.max(c.M, n.vc); prima.set(n, { x: n.x, z: n.z, vc: n.vc, dir, cu: n.curva, c, storia: p.storia }) } if (p.cu != null) scatti.push(Math.abs(n.curva - p.cu) / dt)
      } else prima.set(n, { x: n.x, z: n.z, vc: n.vc })
    }
  }
}
const f = (x, d = 1) => x.toFixed(d), kmh = (a) => a.length < 60 ? '   —    ' : `${f(media(a) * 3.6, 0)} (${f(cent(a, .95) * 3.6, 0)})`.padEnd(8)
console.log('Velocità sul terreno, km/h: media (95º)'); console.log(' '.repeat(14) + PEND.map((p) => p[2].padEnd(10)).join('')); V.forEach((r, i) => console.log(LIV[i].padEnd(14) + r.map((a) => kmh(a).padEnd(10)).join('')))
const E = { frenata99: cent(frena, .99), spinta99: cent(accel, .99), accelInSalita: salita.length / (frena.length + accel.length) * 100, laterale99: late.map((a) => cent(a, .99)), respiro: respiro.map((a) => 100 * media(a)), scattoCurva99: cent(scatti, .99) }
const cv = [...curve.values()].filter((l) => l.length > 5).map((l) => { const a = l.map((q) => q[0]), m = media(a); return Math.sqrt(media(a.map((x) => (x - m) ** 2))) / m }), uguali = [...curve.values()].flatMap((l) => l.slice(1).map((q, i) => Math.abs(q[0] - l[i][0]) < .06 && Math.abs(q[1] - l[i][1]) < .03 ? 1 : 0))
console.log(`frenata 99º ${f(E.frenata99)} m/s² · spinta 99º ${f(E.spinta99)} m/s² · accelera in salita ${f(E.accelInSalita, 2)}% del tempo · spinta laterale 99º ${E.laterale99.map((x) => f(x)).join(' / ')} m/s²`)
console.log(`la velocità respira nella curva: ${E.respiro.map((x) => f(x, 0) + '%').join(' / ')} · curve: durata variabile ±${f(100 * media(cv), 0)}%, uguali alla precedente ${f(100 * media(uguali), 0)}% · inclinazione 99º ${f(E.scattoCurva99)}/s`)
console.log(`tracce: ${f(media(tr.vicini), 0)} sciatori vicini, ogni pezzo resta ${f(media(tr.vita))} s (il più breve ${f(cent(tr.vita, .02))}), forza media ${f(media(tr.forza), 2)} (1 = piena) · millesimi a passo ${f(media(ms), 2)}`)
if (process.env.DIMMI) console.log(DOVE, Object.entries(DL).sort((a, b) => b[1] - a[1]).slice(0, 25))
if (process.env.PASSA) { const male = [['frenata oltre 4,5 m/s²', E.frenata99 > 4.5], ['spinta oltre 3 m/s²', E.spinta99 > 3], ['curve uguali', media(uguali) > .08], ['tracce che durano poco', media(tr.vita) < 30], ['tracce pallide', media(tr.forza) < .9]].filter((x) => x[1]).map((x) => x[0]); console.log(male.length ? '✗ ' + male.join(', ') : '✓ chi scia è credibile'); process.exitCode = male.length ? 1 : 0 }
