// node prove/parlato.mjs [suono] [chiuse] [denti] [scatti] — quanto la bocca segue la voce, se p, b e m chiudono, se denti e lingua restano dentro, se il moto è uguale a 30, 60 e 120 quadri.
// Usa le registrazioni e le teste vere del gioco, senza browser. Serve ffmpeg.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
const chieste = process.argv.splice(2), voglio = (n) => !chieste.length || chieste.includes(n), ok = (s) => console.log('ok', s), t0 = Date.now()
const { labbra, legaLabbra, legaSequenza, legaBocca, labbraMute, datiPronti, suoniDi, accenti } = await import('../src/labbra-voce.js')
const { forma, FORMA, leggi, scrivi, fonemi, stima, numero } = await import('../src/visemi.js'), { cadenza } = await import('../src/cadenza-voci.js'), { accento, interprete } = await import('../src/cast-voci.js')
await datiPronti(); const DATI = (await import('../src/visemi-dati.js')).default, indice = JSON.parse(readFileSync('src/battute-incise.json')), testi = JSON.parse(readFileSync('prove/testi-voce.json'))
const FS = 16000, voce = async (pacco) => { const { stdout: b } = await promisify(execFile)('ffmpeg', ['-loglevel', 'error', '-threads', '1', '-i', `public/voci/${pacco}.ogg`, '-f', 'f32le', '-ac', '1', '-ar', String(FS), 'pipe:1'], { encoding: 'buffer', maxBuffer: 1 << 28 }); return buffer(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)))) }
const buffer = (y) => ({ sampleRate: FS, duration: y.length / FS, getChannelData: () => y }), C = { currentTime: 0, state: 'running', createBuffer: (_, n) => buffer(new Float32Array(n)) }
const mediana = (L, q = 0.5) => { const o = [...L].sort((a, b) => a - b); return o[Math.min(o.length - 1, o.length * q | 0)] }, ms = (x) => (x * 1000).toFixed(0) + ' ms'
const tagli = [...new Map([...Object.values(indice.frasi).flat(), ...Object.values(indice.scene).flat(2)].map((t) => [t[0] + t[1], t])).values()]

if (voglio('suono')) {
  // Ogni taglio ha i suoi suoni, che lo coprono per intero.
  let senza = 0; for (const t of tagli) { const L = suoniDi(...t); if (!L) { senza++; continue } for (let i = 1; i < L.length; i++) assert.ok(Math.abs(L[i].a - L[i - 1].b) < 1e-6 && L[i].b > L[i].a) }
  assert.equal(senza, 0); ok(`${tagli.length} tagli, tutti coi loro suoni; ${(readFileSync('src/visemi-dati.js').length / 1024).toFixed(0)} KB`)
  const righe = Object.keys(DATI)[7], una = DATI[righe].split(' ')[0].split(':')[1]; assert.equal(scrivi(leggi(una)), una); assert.equal(numero(128), 'centoventotto'); assert.equal(fonemi('scegli gli gnocchi').map((w) => w.map(([s]) => s).join('')).join(' '), 'SeLi Li Noki')
  // Lo scarto si misura contro l'onda, non contro i dati: la bocca chiusa di p e b deve cadere sul buco di energia, l'apertura salire con la voce.
  const DI = {}; for (const t of tagli) (DI[t[0]] ??= []).push(t); const pacchi = Object.keys(DATI).filter((p) => DI[p]), pesca = (L, quanti) => { const o = []; for (let i = 0; o.length < Math.min(quanti, L.length); i++) { const p = L[(i * 14 + 5 + (i / L.length | 0)) % L.length]; if (!o.includes(p)) o.push(p) } return o }, conCadenza = (p) => !p.startsWith('servizio-') && p !== 'ordini-est-ovest' && DI[p].every((t) => interprete(t[0], t[1]) !== undefined)
  // Metà dei pacchetti ha la cadenza di chi parla (il gioco li allunga e li accelera), metà suona com'è inciso (storia, voci nuove): ognuno si prova solo come il gioco lo suona.
  const mossi = pesca(pacchi.filter(conCadenza), 18), fermi = pesca(pacchi.filter((p) => !conCadenza(p)), 12), scelti = [...mossi, ...fermi], onde = {}; await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < scelti.length; i += 4) onde[scelti[i]] = await voce(scelti[i]) }))
  for (const [nome, passo, parte, corsa] of [['com\'è incisa', 1, undefined, 1], ['cadenza lenta 0,91', 0.91, undefined, 1], ['cadenza svelta 1,09', 1.09, undefined, 1], ['con accento', 1, 5, 1], ['al rallentatore 0,5', 1, undefined, 0.5]]) {
    const buchi = [], sale = []; let n = 0
    for (const p of passo === 1 && parte === undefined ? scelti : mossi) for (const t of DI[p].slice(0, 5)) {
      const b = onde[p], reso = passo === 1 ? null : cadenza(C, b, t, passo); if (passo !== 1 && !reso) continue; const B = reso?.buffer ?? b, q = Object.assign([...(reso?.taglio ?? t)], { orologio: { da: t[1], dura: t[2], passo: reso ? passo : 1, parte, testo: 'Prova.', sorgente: { playbackRate: { value: corsa } } } })
      const A = parte === undefined ? null : accento(B, q, 'Prova.', parte), ritmo = A?.ritmo ?? 1, chi = { t: 0, dura: 9 }; C.currentTime = 10; legaBocca(chi, C, B, q, 'Prova.', ritmo); n++
      // dove si trova davvero la testina, integrando la velocità della sorgente a passi di 1 ms
      const y = B.getChannelData(0); let s = 0, tt = 0; const X = [], E = []; let k = 0
      while (s < q[2] && tt < 12) { const v = corsa * (A ? 2 ** ((A.curva[Math.min(47, tt * ritmo / q[2] * 48 | 0)]) / 1200) : 1); if (k++ % 5 === 0) { C.currentTime = 10 + tt; const f = labbra(chi).forma; const a = Math.floor((q[1] + s) * FS) - 100; let e = 1e-9; for (let j = Math.max(0, a); j < a + 200; j += 2) e += (y[j] ?? 0) ** 2; X.push([f.chiuse, f.mascella * (1 - f.chiuse)]); E.push(10 * Math.log10(e)) } tt += 0.001; s += 0.001 * v }
      const top = mediana(E, 0.95); for (let i = 12; i < X.length - 12; i++) if (X[i][0] > 0.98 && X[i - 1][0] <= 0.98) { let j = i; while (j < X.length && X[j][0] > 0.98) j++; const centro = (i + j - 1) / 2; let m = -1, em = 1e9; for (let g = Math.max(0, i - 14); g < Math.min(E.length, j + 14); g++) if (E[g] < em) { em = E[g]; m = g } if (em < top - 26 && i > 20 && j < X.length - 20) buchi.push((centro - m) * 0.005) ; i = j }
      // ritardo che fa somigliare di più apertura e voce (0 = insieme, negativo = la bocca parte prima)
      const V = E.map((e) => Math.max(0, Math.min(1, (e - top + 30) / 30))), O = X.map((x) => x[1]), mv = V.reduce((a, b) => a + b, 0) / V.length, mo = O.reduce((a, b) => a + b, 0) / O.length; let meglio = -1, dove = 0; for (let g = -40; g <= 40; g++) { let c = 0; for (let i = 0; i < V.length; i++) if (O[i + g] !== undefined) c += (V[i] - mv) * (O[i + g] - mo); if (c > meglio) { meglio = c; dove = g } } sale.push(dove * 0.005)
    }
    const a = buchi.map(Math.abs), k = 1 / corsa; console.log(`   ${nome}: ${n} frasi · chiusure sul buco della voce ${buchi.length}, scarto mediano ${ms(mediana(buchi))}, assoluto ${ms(mediana(a))}, 90% entro ${ms(mediana(a, 0.9))} · insieme della frase ${ms(mediana(sale))}`)
    assert.ok(mediana(a) < 0.04 * k, nome + ': la chiusura non cade sul silenzio della p'); assert.ok(Math.abs(mediana(sale)) < 0.07 * k, nome + ': la bocca non va insieme alla voce')
  }
  ok('La bocca segue la voce incisa, allungata, accentata e rallentata')
  // Gli accenti dati a chi muove le mani: a quell'ora la bocca sta davvero dicendo una vocale forte, con cadenza, accento e due tagli.
  { let n = 0, conParola = 0; for (const p of mossi.filter((p) => DI[p].length > 1).slice(0, 8)) for (const passo of [1, 0.91]) { const [t, u] = tagli.filter((q) => q[0] === p), B = onde[p], testo = (x) => testi.filter((r) => r.pacco === p)[tagli.filter((q) => q[0] === p).sort((a, b) => a[1] - b[1]).indexOf(x)]?.testo
    const fai = (x) => { const r = passo === 1 ? null : cadenza(C, B, x, passo), q = Object.assign([...(r?.taglio ?? x)], { orologio: { da: x[1], dura: x[2], passo: r ? passo : 1, parte: 5, testo: 'Prova.' } }), b = r?.buffer ?? B; return { buffer: b, taglio: q, ritmo: accento(b, q, 'Prova.', 5).ritmo } }
    const due = [t, u].map(fai); due[0].quando = 20; due[1].quando = 20 + due[0].taglio[2] / due[0].ritmo + 0.075; const chi = { t: 0, dura: 9 }; C.currentTime = 20; const via = legaSequenza(chi, C, due, [testo(t), testo(u)]), A = accenti(chi); assert.equal(A.ora, 20); assert.ok(A.lista.length && A.fine > due[1].quando)
    let era = 0; for (const x of A.lista) { assert.ok(x.t >= era && x.dura > 0 && x.t + x.dura <= A.fine + 1e-6); era = x.t; C.currentTime = x.t + x.dura / 2; assert.ok(labbra(chi).forma.accento > 0.9, 'accento fuori tempo'); n++; if (x.parola !== null) conParola++ } via(); assert.equal(accenti(chi), null) }
    const m = { testo: 'Vieni giù forte', t: 0.1, dura: 2 }; assert.equal(accenti(m), null); m.t = 0.5; assert.deepEqual(accenti(m).lista.map((x) => x.parola), [0, 1, 2]); console.log(`   accenti: ${n} controllati, ${conParola} con la loro parola`); ok('Gli accenti per le mani cadono sulle vocali forti') }
  // Numeri composti, interruzioni, voce senza registrazione.
  const doppio = scelti.find((p) => DI[p].length > 1), [ta, tb] = DI[doppio], chi = { t: 0, dura: 1, testo: 'x' }, b = onde[doppio]; C.currentTime = 5; const stacca = legaSequenza(chi, C, [{ buffer: b, taglio: ta, quando: 5 }, { buffer: b, taglio: tb, quando: 5 + ta[2] + 0.075 }], ['uno', 'due'])
  C.currentTime = 5 + ta[2] * 0.5; assert.equal(labbra(chi).pronunciato, 'uno'); C.currentTime = 5 + ta[2] + 0.075 + 0.2; assert.equal(labbra(chi).pronunciato, 'due'); assert.equal(labbra(chi).forma === null, false)
  C.currentTime = 5 + ta[2] + tb[2] + 0.075 + 0.4; const fine = labbra(chi).forma; assert.ok(fine.mascella < 0.01 && fine.tondo < 0.01, 'a fine frase la bocca è chiusa'); stacca(); assert.equal(labbra(chi), null); assert.equal(labbraMute({ ...chi, t: 1 }) === null, false); assert.equal(labbraMute(chi), null)
  const muta = { testo: 'Bomba, vieni qui!', t: 0.9, dura: 2.4 }; assert.ok(labbraMute(muta).forma); muta.t = 2.4; assert.ok(labbraMute(muta).forma.mascella < 0.02); ok('Numeri composti, arresto, fine frase chiusa e battute senza registrazione')
}

if (voglio('chiuse')) {
  let n = 0, giuste = 0, peggio = 1, scatto = 0; const F = FORMA(), perHz = {}
  for (const hz of [30, 60, 120]) { let tot = 0, bene = 0
    for (let i = 0; i < tagli.length; i += hz === 120 ? 2 : 1) { const L = suoniDi(...tagli[i]); for (const q of L) if ('pbm'.includes(q.s)) { let m = 0; const da = Math.ceil((q.a - 0.03) * hz + (i % 7) / 7) - (i % 7) / 7; for (let k = 0; (da + k) / hz < q.b + 0.02; k++) m = Math.max(m, forma(L, (da + k) / hz, F).chiuse); tot++; if (m > 0.93) bene++; n++; if (m > 0.93) giuste++; peggio = Math.min(peggio, m) } }
    perHz[hz] = bene / tot
  }
  console.log('   labbra chiuse su p, b, m almeno in un quadro:', Object.entries(perHz).map(([h, x]) => `${h} quadri ${(x * 100).toFixed(2)}%`).join(' · '), '· caso peggiore', peggio.toFixed(2)); for (const x of Object.values(perHz)) assert.ok(x > 0.985)
  for (let i = 0; i < tagli.length; i += 5) { const L = suoniDi(...tagli[i]), fine = L.at(-1).b, G = forma(L, fine + 0.25, F); assert.ok(G.mascella < 0.01 && G.voce < 0.01); let era = null; for (let t = 0; t < fine; t += 1 / 120) { const a = forma(L, t, F).mascella; if (era !== null) scatto = Math.max(scatto, Math.abs(a - era)); era = a } }
  ok(`${n} chiusure guardate; la mandibola non salta mai più di ${(scatto * 0.6 * 15).toFixed(2)} gradi in 1/120 di secondo`)
}

if (voglio('denti') || voglio('scatti')) {
  const { attore, giocatore, piegata, MOSSE, cast } = await import('./parlato-studio.mjs'), { BoccaParla } = await import('../src/bocca-parla.js')
  const monta = (chi) => { const io = chi === 'bomba', teste = io ? giocatore('tu') : attore(chi), b = new BoccaParla(teste, 3, io); return { b, tutte: [...teste.slice(0, 2), b.lingua].filter(Boolean), v: new Float32Array(9) } }
  if (voglio('denti')) {
    // Da davanti e di tre quarti, su una griglia di mezzo millimetro: dove c'è pelle, niente denti né lingua più avanti della pelle; dove ci sono denti, la lingua sta dietro.
    const PASSO = 0.0005, W = 150, H = 130, zeta = (o, rot, solo, smalto) => { const V = piegata(o), I = o.geometry.index.array, U = o.geometry.attributes.uv, Z = new Float32Array(W * H).fill(-1), c = Math.cos(rot), s = Math.sin(rot), P = (i) => { const x = V[i * 3], z = V[i * 3 + 2] - 0.1; return [(x * c - z * s) / PASSO + W / 2, (1.614 - V[i * 3 + 1]) / PASSO + H / 2, z * c + x * s + 0.1] }
      for (let i = 0; i < I.length; i += 3) { if (V[I[i] * 3 + 2] < 0.05 || Math.abs(V[I[i] * 3 + 1] - 1.614) > 0.05) continue; if (smalto && [0, 1, 2].some((k) => smalto.getY(I[i + k]) < 0.7 * smalto.getX(I[i + k]))) continue; if (solo && U.getX(I[i]) * 1024 < 200 && U.getY(I[i]) * 1024 > 614) continue; const a = P(I[i]), b = P(I[i + 1]), d = P(I[i + 2]), D = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (!D || solo && D > 0) continue
        for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], d[1]))); y <= Math.min(H - 1, Math.max(a[1], b[1], d[1])); y++) for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], d[0]))); x <= Math.min(W - 1, Math.max(a[0], b[0], d[0])); x++) { const t = ((x - a[0]) * (d[1] - a[1]) - (y - a[1]) * (d[0] - a[0])) / D, r = ((y - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / D, q = 1 - t - r; if (t < 0 || r < 0 || q < 0) continue; const z = a[2] * q + b[2] * t + d[2] * r, k = y * W + x; if (z > Z[k]) Z[k] = z } } return Z }
    for (const chi of ['toni', 'greta', 'milo', 'bomba']) {
      const M = monta(chi), F = {}; let denti = 0, lingua = 0, traDenti = 0, quale = '', chiusa = 0
      const prove = [...'_paeiouyOfltrsSkNh'].map((s) => [s, forma([{ s, a: -1, b: 1, forte: 1 }], 0, FORMA())]); const L = stima('Mamma, che bomba! Vieni giù forte, scusa: sulla neve fresca si vola.', 'it'); for (let t = 0.05; t < L.at(-1).b; t += 0.16) prove.push(['frase a ' + t.toFixed(2), forma(L, t, FORMA())])
      for (const umore of [{}, { sorriso: 1 }, { rabbia: 1 }]) for (const [nome, f] of prove) {
        if (Object.keys(umore).length && nome.startsWith('frase')) continue
        M.v.fill(0); M.v[MOSSE.sorriso] = (umore.sorriso ?? 0) * 0.85; M.v[MOSSE.broncio] = (umore.rabbia ?? 0) * 0.37; Object.assign(M.b.F, f); M.b.arco = M.b.chiude = 0; M.b.metti(M.v, umore, 1)
        for (const rot of nome.startsWith('frase') ? [0] : [0, 0.6]) { const [P, D, G = new Float32Array(D.length).fill(-1)] = M.tutte.map((o, i) => zeta(o, rot, i === 0, i === 1 && !M.b.lingua ? o.geometry.attributes.color : null)); /* la bocca di Codex ha la lingua e l'interno delle labbra nella stessa maglia dei denti: lì si guarda solo lo smalto */ const da = [], db = []
          for (let k = 0; k < P.length; k++) { if (P[k] > 0.08) { const a = D[k] - P[k], b = G[k] - P[k]; if (a > 0.0004 && a < 0.004) da.push(a); if (b > 0.0004 && b < 0.004) db.push(b) } if (D[k] > 0.1 && G[k] > P[k] && G[k] > D[k] + 0.0004) traDenti = Math.max(traDenti, G[k] - D[k]) }
          // il quarto punto più sporgente: uno solo sul filo del contorno è la griglia, un dente vero ne copre un quarto di millimetro per volta
          for (const [L, che] of [[da, 0], [db, 1]]) { const z = L.sort((p, q) => q - p)[3] ?? 0; if (che) lingua = Math.max(lingua, z); else if (z > denti) { denti = z; quale = nome + JSON.stringify(umore) } }
          if (nome === 'p' && !rot) { if (process.env.TABELLA) console.log(chi, JSON.stringify(umore)); let buco = 0; for (let x = W / 2 - 30; x <= W / 2 + 30; x++) for (let y = H / 2 - 12; y < H / 2 + 12; y++) { const k = y * W + x; if (P[k] < 0.08 || D[k] > P[k] || G[k] > P[k]) { buco++; if (process.env.TABELLA) console.log((x - W / 2) / 2, (H / 2 - y) / 2, P[k].toFixed(3), D[k].toFixed(3)) } }; chiusa = Math.max(chiusa, buco) } }
      }
      console.log(`   ${chi}: denti oltre la pelle ${(denti * 1000).toFixed(1)} mm${denti ? ' (' + quale + ')' : ''} · lingua oltre la pelle ${(lingua * 1000).toFixed(1)} mm · lingua oltre i denti ${(traDenti * 1000).toFixed(1)} mm · spiragli sulla p ${chiusa}`)
      assert.ok(denti < 0.0012 && lingua < 0.0012, chi + ': denti o lingua bucano le labbra'); assert.equal(chiusa, 0, chi + ': la p non chiude')
    } ok('Denti e lingua dentro la bocca per ogni suono, con sorriso e rabbia')
  }
  if (voglio('scatti')) {
    // La stessa battuta, interrotta a metà da un'altra, a 30, 60 e 120 quadri: negli istanti comuni la bocca è nello stesso posto.
    const uno = tagli.find((t) => t[0] === 'maestro-0'), due = tagli.find((t) => t[0] === 'maestro-1'), b = [await voce('maestro-0'), await voce('maestro-1')], punti = {}, corsa = {}
    for (const hz of [30, 60, 120]) {
      const M = monta('toni'), pelle = M.tutte[0], P = pelle.geometry.attributes.position, scelti = []; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < 0.03 && Math.abs(P.getY(i) - 1.61) < 0.03 && P.getZ(i) > 0.1) scelti.push(i)
      const C1 = { currentTime: 0, state: 'running' }, D1 = { t: 0, dura: 3, testo: '' }, D2 = { t: 0, dura: 3, testo: '' }, L = []; let era = null, max = 0, chi = D1; legaLabbra(D1, C1, b[0], uno, 'x')
      for (let k = 0; k <= 2.4 * hz; k++) { const t = k / hz; C1.currentTime = t; if (k === 0.8 * hz) { legaLabbra(D2, C1, b[1], due, 'y'); chi = D2 } M.v.fill(0); M.b.passo(1 / hz, { detto: chi, umore: {}, viso: M.v }); M.b.chiude = M.b.arco = 0; const V = piegata(pelle), q = scelti.flatMap((i) => [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]]); if (era) for (let j = 0; j < q.length; j++) max = Math.max(max, Math.abs(q[j] - era[j])); era = q; if (k % (hz / 30) === 0) L.push(q) } punti[hz] = L; corsa[hz] = max * hz
    }
    let diverso = 0; for (const h of [60, 120]) punti[h].forEach((q, i) => q.forEach((x, j) => { diverso = Math.max(diverso, Math.abs(x - punti[30][i][j])) })); console.log(`   scarto massimo fra 30, 60 e 120 quadri ${(diverso * 1000).toFixed(2)} mm · velocità massima delle labbra ${Object.entries(corsa).map(([h, v]) => `${h}: ${(v * 1000).toFixed(0)} mm/s`).join(' · ')}`)
    assert.ok(diverso < 0.0012, 'il moto cambia coi quadri al secondo'); assert.ok(corsa[120] < 0.75, 'le labbra scattano'); ok('Stesso moto a 30, 60 e 120 quadri, anche con la frase interrotta')
  }
}
console.log(`fatto in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
