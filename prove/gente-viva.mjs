// Il rilevatore della gente viva: due minuti delle terrazze vere, senza grafica, e per ogni cosa che si fa dice quanto è umana.
// node prove/gente-viva.mjs [stubn saxner kalcher paese sentieri] · SRC=cartella src di un'altra versione · SEC=120 · TESTO=file.json salva i numeri · PASSA=1 esce con errore se supera i limiti
//   giri      gradi al secondo di busto, testa, braccia (99º centesimo e massimo): oltre ~700 un corpo rilassato non arriva
//   strappo   quanto cambia di colpo la velocità delle mani e della testa, m/s² (99º): il «tic» da burattino
//   gesti     ogni volta che una mano va e torna: quanto dura, quanti al minuto, quanta pausa fra uno e l'altro
//   uguali    quante volte lo stesso gesto (stesse mani, stesso posto) torna in due minuti: la media del più ripetuto di ognuno
//   ciclo     0..1 quanto la scena di uno si ripete a intervalli fissi (autocorrelazione delle mani e della testa, 4–45 s)
//   insieme   quanto del tempo in cui si muove ha un vicino (3 m) che fa lo stesso movimento nello stesso momento
//   appese    quanto del tempo in cui sta fermo in piedi ha tutte e due le braccia lungo i fianchi
//   scivola   centimetri al minuto fatti dalla suola appoggiata, misurati dove tocca (punta o tallone): la caviglia si muove anche quando il piede rotola bene
import { writeFileSync } from 'node:fs'
import { festa, orologio, TERRAZZE, K, vero } from './banco-festa.mjs'
const FUORI = { paese: 'Paese', sentieri: 'Sentieri' }, quali = process.argv.slice(2).filter((q) => TERRAZZE[q] || FUORI[q]), SEC = +(process.env.SEC ?? 120), dt = 1 / 60, G = 180 / Math.PI
const OSSA = { busto: ['Pelvis', 'Spine', 'Spine1', 'Spine2'], testa: ['Neck', 'Head'], braccia: ['L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm'] }, tutte = Object.values(OSSA).flat()
const cent = (a, q) => { if (!a.length) return 0; const b = Float64Array.from(a).sort(); return b[Math.min(b.length - 1, Math.floor(q * b.length))] }, media = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0
const chi = (p) => p.d.ruolo ?? (p.d.recita ? 'a piedi' : p.d.fa === 'siede' ? 'siede:' + (p.d.fa2 ?? 'parla') : p.d.fa), U = { x: 0, y: 0, z: 0 }
/** Mani e testa di uno nel sistema del suo corpo: 9 numeri. */
function dove(p, o) { const c = p.corpo; let k = 0; for (const n of ['L_Hand', 'R_Hand', 'Head']) { c.posa.punto(U, n); const co = Math.cos(-c.giro), s = Math.sin(-c.giro), x = U.x - c.x, z = U.z - c.z; o[k++] = x * co + z * s; o[k++] = U.y - c.y; o[k++] = -x * s + z * co } return o }
const righe = {}, riassunto = {}
for (const quale of quali.length ? quali : ['stubn', 'saxner', 'kalcher']) {
  orologio(true); const F = FUORI[quale] ? await (await import('./banco-paese.mjs')).gente(quale) : festa(quale), L = F.g.gente.filter((p) => !p.copione), N = Math.round(SEC / dt), S = L.map((p) => ({ p, giri: { busto: [], testa: [], braccia: [] }, strappo: [], q: null, d: null, v: null, scia: [], scivola: 0, piede: [null, null], fermo: 0, appese: 0 }))
  for (let i = 0; i < (FUORI[quale] ? 900 : 180); i++) F.passo(dt)
  for (let i = 0; i < N; i++) {
    F.passo(dt)
    for (const s of S) {
      if (s.p.rif.stato !== 'festa' || s.p.corpo.nuovo || s.era && Math.hypot(s.p.corpo.x - s.era[0], s.p.corpo.z - s.era[1]) > .5) { s.q = s.v = null; s.piede = [null, null]; if (i % 6 === 0) s.scia.push(s.d ?? new Float32Array(9)); s.era = [s.p.corpo.x, s.p.corpo.z]; s.salta = 2; continue } // è entrato da qualche parte
      s.era = [s.p.corpo.x, s.p.corpo.z]; if (s.salta > 0) { s.salta--; s.d = null }
      const P = s.p.corpo.posa, c = s.p.corpo, q = s.q ??= new Float32Array(tutte.length * 4).fill(NaN); let j = 0
      for (const parte in OSSA) { let m = 0; for (const n of OSSA[parte]) { const k = K.INDICE[n] * 4; let D = 0; for (let e = 0; e < 4; e++) { D += q[j + e] * P.q[k + e]; q[j + e] = P.q[k + e] } j += 4; if (D === D) m = Math.max(m, 2 * Math.acos(Math.min(1, Math.abs(D))) * G / dt) } if (i) s.giri[parte].push(m) }
      const d = dove(s.p, new Float32Array(9)); if (s.d) { const su = c.y - s.y0, v = d.map((x, k) => (x - s.d[k] + (k % 3 === 1 ? su : 0)) / dt); /* sui gradini conta dove sta davvero il corpo */ if (s.v) { let m = 0; for (let k = 0; k < 9; k += 3) m = Math.max(m, Math.hypot(v[k] - s.v[k], v[k + 1] - s.v[k + 1], v[k + 2] - s.v[k + 2]) / dt); s.strappo.push(m) } s.v = v } s.d = d; s.y0 = c.y
      if (i % 6 === 0) s.scia.push(d)
      if (!c.siede && Math.hypot(c.vx, c.vz) < .05) { s.fermo++; if (d[1] / c.k < .95 && d[4] / c.k < .95 && Math.abs(d[0]) / c.k > .21 && Math.abs(d[3]) / c.k > .21) s.appese++ }
      if (!c.siede && !['sdraio', 'bagno'].includes(s.p.d.fa)) for (let k = 0; k < 2; k++) { const f = c.piedi[k], n = k ? 'R_Foot' : 'L_Foot', h = -P.L.caviglia, [av, di] = c.calzata ? c.calzata.rigida ? [.188, -.128] : [.125, -.092] : [.125, -.078]; P.punto(U, n, 0, h, av); const ax = U.x, ay = U.y, az = U.z; P.punto(U, n, 0, h, di); const e = s.piede[k]; if (f.t >= 1 && e?.giu && Math.abs(ay - e.ay) < .05) { const l = Math.min(Math.hypot(ax - e.ax, az - e.az), Math.hypot(U.x - e.x, U.z - e.z)); if (l < .3) s.scivola += l } s.piede[k] = { ax, ay, az, x: U.x, z: U.z, giu: f.t >= 1 } }
    }
  }
  for (const s of S) {
    const X = s.scia, n = X.length // dieci al secondo
    // i gesti: la mano va oltre 0,16 m/s, fa almeno 14 cm, e finisce quando si ferma
    s.gesti = []; for (const m of [0, 3]) { let da = -1, max = 0, cima = 0; for (let i = 1; i < n; i++) { const v = Math.hypot(X[i][m] - X[i - 1][m], X[i][m + 1] - X[i - 1][m + 1], X[i][m + 2] - X[i - 1][m + 2]) / .1; if (v > .16) { if (da < 0) { da = i - 1; max = 0 } s.zitto = 0; const l = Math.hypot(X[i][m] - X[da][m], X[i][m + 1] - X[da][m + 1], X[i][m + 2] - X[da][m + 2]); if (l > max) { max = l; cima = i } } else if (da >= 0 && ++s.zitto > 3) { if (max > .14) s.gesti.push({ m, da, a: i - 3, dura: (i - 3 - da) * .1, cima: [...X[cima].slice(m, m + 3)], da_: [...X[da].slice(m, m + 3)], l: max }); da = -1 } } if (da >= 0 && max > .14) s.gesti.push({ m, da, a: n, dura: (n - da) * .1, cima: [...X[cima].slice(m, m + 3)], da_: [...X[da].slice(m, m + 3)], l: max }) }
    // lo stesso gesto: stessa mano, stessa partenza e stesso arrivo entro 7 cm, durata simile
    const vicino = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .07; s.uguali = s.gesti.reduce((m, a) => Math.max(m, s.gesti.filter((b) => b.m === a.m && vicino(a.cima, b.cima) && vicino(a.da_, b.da_) && Math.abs(a.dura - b.dura) < .5).length), 0)
    // il ciclo: quanto somiglia a se stesso dopo un tempo fisso
    const M = new Float64Array(9); for (const x of X) for (let k = 0; k < 9; k++) M[k] += x[k] / n; let var0 = 0; for (const x of X) for (let k = 0; k < 9; k++) var0 += (x[k] - M[k]) ** 2; s.ciclo = 0; if (var0 / n > 2e-4) for (let l = 40; l <= Math.min(450, n / 2); l += 1) { let r = 0; for (let i = 0; i + l < n; i++) for (let k = 0; k < 9; k++) r += (X[i][k] - M[k]) * (X[i + l][k] - M[k]); r /= var0 * (n - l) / n; if (r > s.ciclo) { s.ciclo = r; s.periodo = l / 10 } }
  }
  // insieme: finestre di due secondi, tutte e due si muovono, e i movimenti di mani e busto vanno d'accordo (anche allo specchio)
  for (const s of S) { s.mossi = s.insieme = 0; s.vicini = S.filter((o) => o !== s && !s.p.d.via && Math.hypot(o.p.corpo.x - s.p.corpo.x, o.p.corpo.z - s.p.corpo.z) < 3) }
  for (let i = 0; i + 20 < S[0].scia.length; i += 10) {
    const F2 = new Map(); for (const s of S) { const V = [], W = []; let e = 0; for (let k = i + 1; k <= i + 20; k++) { const a = s.scia[k], b = s.scia[k - 1], d = a.map((x, j) => x - b[j]).slice(0, 6); for (const x of d) e += x * x; V.push(...d); W.push(-d[3], d[4], d[5], -d[0], d[1], d[2]) } F2.set(s, { V, W, e }) }
    for (const s of S) { const a = F2.get(s); if (Math.sqrt(a.e / 2) < .06) continue; s.mossi++; if (s.vicini.some((o) => { const b = F2.get(o); if (Math.sqrt(b.e / 2) < .06) return false; let r = 0, r2 = 0; for (let k = 0; k < a.V.length; k++) { r += a.V[k] * b.V[k]; r2 += a.V[k] * b.W[k] } return Math.max(r, r2) / Math.sqrt(a.e * b.e) > .75 })) s.insieme++ }
  }
  const min = SEC / 60, fai = (L) => { const g = L.flatMap((s) => s.gesti), pause = L.flatMap((s) => [0, 3].flatMap((m) => { const G = s.gesti.filter((x) => x.m === m); return G.slice(1).map((x, i) => (x.da - G[i].a) * .1) })), t = (k) => L.flatMap((s) => s.giri[k]); return { quanti: L.length, busto99: cent(t('busto'), .99), bustoMax: cent(t('busto'), 1), testa99: cent(t('testa'), .99), testaMax: cent(t('testa'), 1), braccia99: cent(t('braccia'), .99), bracciaMax: cent(t('braccia'), 1), strappo99: cent(L.flatMap((s) => s.strappo), .99), dura: cent(g.map((x) => x.dura), .5), alMin: g.length / L.length / min, pausa: cent(pause, .5), uguali: media(L.map((s) => s.uguali)) * 120 / SEC, ciclo: media(L.map((s) => s.ciclo)), insieme: 100 * L.reduce((a, s) => a + s.insieme, 0) / Math.max(1, L.reduce((a, s) => a + s.mossi, 0)), scivola: 100 * media(L.filter((s) => s.piede[0]).map((s) => s.scivola)) / min, appese: 100 * L.reduce((a, s) => a + s.appese, 0) / Math.max(1, L.reduce((a, s) => a + s.fermo, 0)) } }
  const gruppi = new Map(); for (const s of S) { const k = chi(s.p); if (!gruppi.has(k)) gruppi.set(k, []); gruppi.get(k).push(s) }
  righe[quale] = Object.fromEntries([...gruppi].map(([k, L]) => [k, fai(L)])); riassunto[quale] = fai(S)
  const r = (x, d = 0) => x.toFixed(d).padStart(6); console.log(`\n${FUORI[quale] ?? TERRAZZE[quale][0]} · ${S.length} persone · ${SEC} s`); console.log('fa'.padEnd(17) + ' n  busto99/max   testa99/max  braccia99/max strappo99 | gesto s  al min  pausa | uguali ciclo insieme% scivola appese%')
  for (const [k, o] of [...Object.entries(righe[quale]), ['TUTTI', riassunto[quale]]]) console.log(k.padEnd(16), String(o.quanti).padStart(2), r(o.busto99), r(o.bustoMax), r(o.testa99), r(o.testaMax), r(o.braccia99), r(o.bracciaMax), r(o.strappo99), '  |', r(o.dura, 1), r(o.alMin, 1), r(o.pausa, 1), ' |', r(o.uguali, 1), r(o.ciclo, 2), r(o.insieme), r(o.scivola, 1), r(o.appese))
}
orologio(false); if (process.env.TESTO) writeFileSync(process.env.TESTO, JSON.stringify({ righe, riassunto }, null, 1)); void vero
if (process.env.PASSA) { const male = Object.entries(riassunto).flatMap(([q, o]) => [['strappi', o.strappo99 > 30], ['braccia di corsa', o.braccia99 > 450], ['gesti ripetuti', o.uguali > 6], ['un ciclo', o.ciclo > .5], ['tutti insieme', o.insieme > 20]].filter((x) => x[1]).map((x) => q + ': ' + x[0])); console.log(male.length ? '✗ ' + male.join(', ') : '✓ la gente è viva'); process.exitCode = male.length ? 1 : 0 }
