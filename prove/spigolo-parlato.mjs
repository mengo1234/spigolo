// Chi parla visto da vicino nel gioco vero, prima e dopo: stesse persone, stesse battute incise, stessi istanti dell'audio, stessa luce e stessa camera.
// PORTA=5410 USCITE=cartella [CHI=toni,bomba] node prove/spigolo-parlato.mjs prima|dopo   (serve il gioco acceso; sui Mac lo lancia la regia)
// Lascia parlato-<versione>/<chi>.jpg: colonne = istanti (p, a, e, i, o, f, s, l, pausa finale), righe = 40 cm, 1 m, 3 m, ognuna di fronte e di tre quarti;
// <chi>-moto.jpg: sedici quadri di fila a 30 al secondo; esiti.json con le misure. La vecchia versione non ha Bomba che parla: si annota e si fotografa com'è.
// Se gli agganci negli altri file (strumenti/agganci-parlato.mjs) mancano, «dopo» li scrive prima di aprire il gioco e alla fine rimette i file com'erano. Solo sui Mac di prova, o con AGGANCIA=1.
import puppeteer from 'puppeteer-core'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const versione = process.argv[2]; if (!['prima', 'dopo'].includes(versione)) { console.error('Scrivi prima o dopo'); process.exit(2) }
const E = process.env, RADICE = join(dirname(fileURLToPath(import.meta.url)), '..'), DOVE = join(E.USCITE ?? join(RADICE, 'prove/uscite/spigolo'), 'parlato-' + versione); mkdirSync(DOVE, { recursive: true })
// Gli istanti vengono dai suoni di quelle due registrazioni, letti una volta: stanno scritti qui perché valgano uguali anche sulla versione vecchia.
const LEI = { testo: 'Lo rifacciamo più stretto?', taglio: ['incarichi-marta-1', 12.435, 1.685], t: [0.91, 0.385, 1.275, 0.235, 0.83, 0.305, 1.05, 0.075, 1.68] }, LUI = { testo: 'Ce la faccio. Scendo piano.', taglio: ['incontri-samuel-neve26-1', 22.90021, 1.74604], t: [1.265, 0.46, 1.025, 1.355, 0.775, 0.31, 0.945, 0.195, 1.74] }
const CHI = { toni: { ...LUI }, greta: { ...LEI }, milo: { ...LUI, u: { stupore: 0.6 } }, sepp: { ...LUI, u: { rabbia: 1 } }, p1: { ...LEI, u: { sorriso: 1 } }, p4: { ...LUI },
  bomba: { testo: 'Mamma, che bomba! Vieni giù forte: sulla neve fresca si vola.', dura: 4.2, t: [0.586, 0.5, 1.648, 1.577, 1.017, 1.523, 1.826, 2.721, 4.1] } }
const LETTERE = ['p·m', 'a', 'e', 'i', 'o·u', 'f·v', 's', 'l', 'fine'], solo = E.CHI?.split(','), esiti = {}, errori = [], originali = new Map(); let no = 0, agganci = null
const dico = (si, che) => { if (!si) no++; console.log(si ? '✓' : '✗ NO', che) }
if (versione === 'dopo' && !E.GRUPPO) {
  const { AGGANCI, aggancia } = await import(pathToFileURL(join(RADICE, 'strumenti/agganci-parlato.mjs')))
  for (const file of Object.keys(AGGANCI)) { if (!file.startsWith('src/')) continue; const f = join(RADICE, file), era = readFileSync(f, 'utf8'), q = aggancia(file, era); console.log('  aggancio', file, q.stato); if (q.testo !== era) { if (!E.CI && !E.AGGANCIA) { console.error('Mancano gli agganci: lancia con AGGANCIA=1 in una copia di prova'); process.exit(2) } originali.set(f, era); writeFileSync(f, q.testo) } else if (q.stato !== 'già a posto') no++ }
  if (originali.size) await new Promise((r) => setTimeout(r, 1500))
}
if (!E.GRUPPO) { // Un browser ogni due persone: sui Mac virtuali la scheda grafica a volte cede e da lì le foto escono nere. Una foto nera si butta e la persona si rifà, l'ultima volta da sola e a qualità alta.
  const t0 = Date.now(), tutto = { versione, manca: [], errori: [], livelli: {}, esiti: {} }; let restano = [...Object.keys(CHI), 'vivo'].filter((n) => !solo || solo.includes(n)), c = 0
  try { for (const [giro, livello] of [E.LIVELLO ?? 'ultra', E.LIVELLO ?? 'ultra', 'alta'].entries()) {
    const da = restano, passo = giro ? 1 : 2; restano = []
    for (let i = 0; i < da.length; i += passo) {
      const g = da.slice(i, i + passo); if (Date.now() - t0 > (+E.MINUTI || 19) * 60e3) { restano.push(...g); continue }
      const f = join(DOVE, `gruppo-${c++}.json`); spawnSync(process.execPath, [process.argv[1], versione], { stdio: 'inherit', timeout: 420000, env: { ...E, GRUPPO: f, CHI: g.join(','), LIVELLO: livello } })
      const q = existsSync(f) ? JSON.parse(readFileSync(f)) : { esiti: {}, errori: ['gruppo senza esito: ' + g], no: 0 }; rmSync(f, { force: true }); tutto.errori.push(...q.errori.map((e) => `[${giro + 1}: ${g}] ${e}`)); if (q.agganci === false) { no++; tutto.agganci = false } else if (q.agganci) tutto.agganci ??= true
      for (const n of g) { const r = q.esiti[n]; if (r && !r.rifare) { tutto.esiti[n] = r; tutto.livelli[n] = livello } else restano.push(n) }
    }
    if (!restano.length) break; console.log(`tentativo ${giro + 1}: da rifare ${restano.join(', ')}`)
  } } finally { for (const [f, x] of originali) writeFileSync(f, x) }
  tutto.manca = restano; tutto.secondi = Math.round((Date.now() - t0) / 1000); const falliti = Object.entries(tutto.esiti).flatMap(([n, r]) => (r.falliti ?? []).map((x) => `${n}: ${x}`)); tutto.falliti = falliti; writeFileSync(join(DOVE, 'esiti.json'), JSON.stringify(tutto, null, 1))
  const gravi = [...new Set(tutto.errori)].filter((e) => !/Metal command buffer|nera/.test(e)); for (const e of gravi.slice(0, 10)) console.log('ERR', e); console.log(`${Object.keys(tutto.esiti).length} buoni in ${tutto.secondi} s · mancano: ${restano.join(', ') || 'niente'} · controlli falliti: ${falliti.join(' | ') || 'nessuno'}`); process.exit(versione === 'dopo' && (no || restano.length || falliti.length || gravi.length) ? 1 : 0)
}
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 512, height: 512, deviceScaleFactor: 1 })
  p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'", { timeout: 200000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 400000 })
  await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => {}); await p.evaluate(() => document.body.classList.remove('sipario'))
  const posto = await p.evaluate(async (livello, LETTERE) => {
    const { Comparsa } = await import('/src/comparse.js'), { PERSONE, PASSANTI } = await import('/src/personaggi.js'), { legaLabbra, labbra } = await import('/src/labbra-voce.js'), { posaIdeale } = await import('/src/sciatore.js')
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1500))
    const S = __s.S, sc = __s.scena, vivi = S.R.extra.vivi, H = vivi.H, d = S.d, M = H.mondo, disegna = sc.disegna.bind(sc), dormi = (ms) => new Promise((r) => setTimeout(r, ms)); S.fase = 'prova'; S.demo = false; sc.scegli(livello); sc.bloccaQualita = true; __s.posa.ferma?.(); sc.disegna = () => {}; H.salva = () => {}; H.interrompi()
    const Bocca = await import('/src/bocca-parla.js').catch(() => null); await (await import('/src/labbra-voce.js')).datiPronti?.()
    const g = H.storia.datori[0], X = g.x - g.tx * 9, Z = g.z - g.tz * 9; S.giro.vai(X, Z, Math.atan2(g.tx, -g.tz)); d.v = 0; sc.ap.prepara(d.x, d.z); const V3 = sc.c.position.constructor
    const fermo = { gambe: 0, busto: 0, angolazione: 0, bustoLato: 0, piegaS: 12, piegaD: 12, piega: 12, caricoD: 0.5, lato: 70, largo: 1, t: 0 }; S.m = S.fluida = fermo; const inPiedi = () => vivi.inPiedi({ ...posaIdeale(0), piega: 12, base: 1 }, 1)
    sc.passo(1, inPiedi()); await M.pronto; for (let k = 0; k < 60; k++) { sc.passo(0.05, inPiedi()); if (k % 6 === 0) await dormi(30) }
    // il viso guarda verso il sole, un po' di lato: la bocca si vede, le ombre pure
    const sole = sc.ap.sole, a = Math.atan2(sole.position.x - (sole.target?.position.x ?? 0), -(sole.position.z - (sole.target?.position.z ?? 0))) + 0.7
    const banco = new OfflineAudioContext(1, 48000, 48000), onde = {}, voce = async (n) => (onde[n] ??= await fetch(`/voci/${n}.m4a`).then((r) => r.arrayBuffer()).then((x) => banco.decodeAudioData(x)))
    const tela = document.createElement('canvas').getContext('2d'); document.querySelectorAll('.cartello,.stampa').forEach((e) => e.remove())
    const viste = [[0.4, 0, 34], [0.4, 0.65, 34], [1, 0, 30], [1, 0.65, 30], [3, 0, 22], [3, 0.65, 22]], T = 380, c = sc.c
    window.__persona = async (nome, C) => {
      const io = nome === 'bomba', tu = sc.tu, casa = { x: d.x, z: d.z }, q = { nome, note: [] }; tu.gruppo.visible = io
      let att = null, P = null, audio = { currentTime: 0, state: 'running' }, detto, stacca = null, buffer = null, bomba = null
      if (!io) { P = new Comparsa(PERSONE[nome] ?? PASSANTI.find((x) => x.id === nome), { x: casa.x, z: casa.z, rotta: a, guarda: null, sci: false, bastoni: 'neve' }); P.senti(C.u ?? {}); P.lontano = 0.5; att = vivi.compagnia.di(P.chi); const da = performance.now(); while (!att.pronto && performance.now() - da < 40000) await dormi(100); if (!att.pronto) return { ...q, errore: 'non pronto' }; buffer = await voce(C.taglio[0]) } else { if (Bocca?.BombaParla) bomba = vivi.bomba ?? new Bocca.BombaParla(tu); else q.note.push('Bomba non parla in questa versione') }
      const occhio = new V3(), davanti = new V3(), comincia = () => { if (io) detto = { chi: 'bomba', testo: C.testo, suona: C.testo, t: 0, dura: C.dura }; else { stacca?.(); audio.currentTime = 0; detto = P.detto = { testo: C.testo, t: 0, dura: C.taglio[2] + 0.35, lingua: 'it' }; stacca = legaLabbra(detto, audio, buffer, C.taglio, C.testo); detto.dura = 9 } }
      // un passo di 1/60 come nel gioco: corpo, viso, labbra
      let t = 0; const passo = (dt) => { t += dt; audio.currentTime = t; detto.t = t
        if (io) { tu.applica({ ...inPiedi(), testaS: 5 + (bomba?.cenno.su ?? 0), testaG: bomba?.cenno.no ?? 0 }); tu.colloca(casa.x, casa.z, M, a); bomba?.passo(dt, t < C.dura ? detto : null, {}); tu.gruppo.updateMatrixWorld(true); tu.testa.localToWorld(occhio.set(0, -0.035, -0.09)) }
        else { if (t > C.taglio[2]) detto.dura = Math.min(detto.dura, t + 0.2); P.t += dt; if (t > detto.dura) P.detto = null; att.passo(dt, P, M, { x: casa.x + Math.sin(a) * 2, z: casa.z - Math.cos(a) * 2 }, null); att.s.gruppo.updateMatrixWorld(true); att.occhio(occhio) } }
      const vai = (f) => { t = 0; comincia(); for (let k = 0, n = Math.round(f * 60); k < n; k++) passo(1 / 60); const r = f - Math.round(f * 60) / 60; if (r > 1e-4) passo(r) }
      const scatta = (dist, giro, fov, X, Y) => { const u = a + giro, giu = dist < 0.7 ? 0.075 : dist < 2 ? 0.1 : 0.35; davanti.set(occhio.x + Math.sin(u) * dist, occhio.y - giu + 0.01, occhio.z - Math.cos(u) * dist); c.fov = fov; c.near = 0.05; c.position.copy(davanti); c.up.set(0, 1, 0); c.lookAt(occhio.x, occhio.y - giu, occhio.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); disegna(1 / 60); tela.drawImage(sc.r.domElement, X, Y, T, T) }
      // la primissima battuta di Bomba, fotogramma per fotogramma e senza scaldare niente: la testa deve esserci già
      let subito = null; if (io && bomba) { q.note.push('montata prima di parlare: ' + !!tu.viso?.teste); comincia(); passo(1 / 60); c.position.copy(occhio); tela.canvas.width = T * 8; tela.canvas.height = T * 2; t = 0; comincia(); for (let k = 0; k < 8; k++) { passo(1 / 60); scatta(0.4, 0, 34, k * T, 0); scatta(1, 0.65, 30, k * T, T) } subito = tela.canvas.toDataURL('image/jpeg', 0.9) }
      // scalda: programmi, trame, pose
      if (io) for (let k = 0; k < 240; k++) { if (k === 0) comincia(); passo(1 / 60) } else { comincia(); for (let k = 0; k < 90; k++) passo(1 / 60) }
      c.position.copy(occhio); M.aggiorna(c, { x: casa.x, y: occhio.y, z: casa.z }, sc.t += 0.01); tela.canvas.width = T; tela.canvas.height = T; for (let k = 0; k < 6; k++) { scatta(...viste[k], 0, 0); await dormi(60) } for (let k = 0; k < 50; k++) { scatta(...viste[k % 6], 0, 0); await dormi(80) } for (let k = 0; k < 20; k++) { M.aggiorna(c, { x: casa.x, y: occhio.y, z: casa.z }, sc.t += 0.01); await dormi(20) }
      tela.canvas.width = T * C.t.length; tela.canvas.height = T * viste.length + 26; tela.fillStyle = '#111'; tela.fillRect(0, 0, 9999, 9999); tela.fillStyle = '#fff'; tela.font = '18px sans-serif'; const misure = []
      for (const [i, f] of C.t.entries()) { vai(f); tela.fillText(`${LETTERE[i]}  ${f.toFixed(2)} s`, i * T + 8, 19); viste.forEach((v, j) => scatta(...v, i * T, j * T + 26)); const w = io ? tu.viso?.teste?.[0]?.morphTargetInfluences : att.teste[0].morphTargetInfluences; misure.push({ lettera: LETTERE[i], pesi: w ? [...w].map((x) => +x.toFixed(2)) : null, disegni: sc.r.info.render.calls, triangoli: sc.r.info.render.triangles }) }
      // una cella tutta buia, o tutta di un colore, è la scheda grafica che ha ceduto
      const nere = (righe, su) => { const k = document.createElement('canvas'); k.width = k.height = 12; const x = k.getContext('2d', { willReadFrequently: true }); let n = 0; for (let j = 0; j < righe; j++) for (let i = 0; i < tela.canvas.width / T; i++) { x.drawImage(tela.canvas, i * T, j * T + su, T, T, 0, 0, 12, 12); const v = x.getImageData(0, 0, 12, 12).data; let min = 999, max = 0; for (let h = 0; h < v.length; h += 4) { const l = v[h] + v[h + 1] + v[h + 2]; min = Math.min(min, l); max = Math.max(max, l) } if (max < 60 || max - min < 12) n++ } return n }
      q.nere = nere(viste.length, 26); const foglio = tela.canvas.toDataURL('image/jpeg', 0.9)
      tela.canvas.width = T * 8; tela.canvas.height = T * 4; const da = Math.max(0, (io ? 0.45 : 0.2)); vai(da); for (let k = 0; k < 16; k++) { passo(1 / 60); passo(1 / 60); scatta(0.4, 0, 34, k % 8 * T, (k / 8 | 0) * T * 2); scatta(0.4, 0.65, 34, k % 8 * T, (k / 8 | 0) * T * 2 + T) }
      q.nere += nere(4, 0); q.persa = sc.r.getContext().isContextLost(); const moto = tela.canvas.toDataURL('image/jpeg', 0.88)
      // quanto costa la bocca, e se il moto è uguale a 30, 60 e 120 quadri nel gioco vero
      const serie = {}; for (const hz of [30, 60, 120]) { if (bomba) for (let k = 0; k < 90; k++) bomba.passo(1 / 60, null); if (P) { stacca?.(); P.detto = null; for (let k = 0; k < 60; k++) att.passo(1 / 60, P, M, casa, null) } t = 0; comincia(); serie[hz] = []; for (let k = 1; k <= 1.2 * hz; k++) { passo(1 / hz); if (k % (hz / 30) === 0) { const w = io ? tu.viso?.teste?.[0]?.morphTargetInfluences : att.teste[0].morphTargetInfluences; serie[hz].push(w ? w[0] : 0) } } }
      let scarto = 0; for (const h of [60, 120]) serie[h].forEach((x, i) => { const z = Math.abs(x - serie[30][i]); if (i < 3) q.attacco = Math.max(q.attacco ?? 0, +z.toFixed(3)); else scarto = Math.max(scarto, z) /* nel primo decimo di secondo a 30 quadri la bocca parte fino a 33 ms dopo, e si riallinea */ }); const t0 = performance.now(); for (let k = 0; k < 600; k++) passo(1 / 240); q.costo = +((performance.now() - t0) / 600).toFixed(3); q.scarto = +scarto.toFixed(3); stacca?.(); if (P) { P.visibile = false; att.s.gruppo.visible = false }
      if (bomba) for (let k = 0; k < 180; k++) bomba.passo(1 / 60, null); q.torna = io && tu.viso ? tu.viso.fermo : true; return { ...q, misure, foglio, moto, subito }
    }
    // La voce vera del gioco: si fa dire una battuta e si guarda se la bocca la segue dal vivo.
    window.__dalVivo = async () => { const v = vivi.voce, id = 'sepp', testo = 'Riprendiamo da dove eravamo?', detto = { testo, t: 0, dura: 2 }, L = []; v.accesa = true; v.suono?.sveglia?.(); await v.suono?.c?.resume?.().catch(() => {}); let finita = false; v.di(testo, { detto, interprete: id, forza: true }).then(() => (finita = true)); const da = performance.now(); while (performance.now() - da < 9000 && !finita) { await dormi(16); const q = labbra(detto); if (q) L.push([+v.suono.c.currentTime.toFixed(3), +(q.apertura ?? 0).toFixed(3), q.forma ? +q.forma.chiuse.toFixed(2) : null]) } return { contesto: v.suono?.c?.state, ritardo: v.suono?.c?.outputLatency, quadri: L.length, aperta: Math.max(0, ...L.map((x) => x[1])), chiusa: Math.max(0, ...L.map((x) => x[2] ?? 0)), forme: L.some((x) => x[2] !== null) } }
    return { x: Math.round(d.x), z: Math.round(d.z), modulo: !!Bocca, livello: sc.scelta, bocca: vivi.compagnia.constructor && /this\.bocca\.passo/.test((await import('/src/attori.js')).Attore.toString()) }
  }, E.LIVELLO ?? 'ultra', LETTERE)
  console.log(versione, JSON.stringify(posto)); if (versione === 'dopo') { dico(posto.bocca, 'gli agganci sono attivi nel gioco aperto'); agganci = posto.bocca }
  for (const [nome, C] of Object.entries(CHI)) { if (solo && !solo.includes(nome)) continue
    try {
      const { foglio, moto, subito, ...q } = await p.evaluate((n, c) => window.__persona(n, c), nome, C); if (q.errore || q.nere || q.persa) throw new Error(q.errore ?? `foto nera: ${nome}, ${q.nere} riquadri`); esiti[nome] = q; q.falliti = []; const dico = (si, che) => { if (!si) q.falliti.push(che); console.log(si ? '✓' : '✗ NO', che) }; for (const [f, x] of [[nome, foglio], [nome + '-moto', moto], [nome + '-subito', subito]]) if (x) writeFileSync(join(DOVE, f + '.jpg'), Buffer.from(x.split(',')[1], 'base64'))
      const w = q.misure?.map((m) => m.pesi) ?? [], nuovo = w[0]?.length > 9; console.log('  ', nome, q.errore ?? '', 'costo', q.costo, 'ms · scarto fra 30/60/120', q.scarto, '· nel primo decimo', q.attacco, q.note.join(' ')); if (versione === 'dopo') { dico(!q.errore && nuovo, `${nome}: bocca nuova montata`); if (nuovo) { dico(w[0][9] > 0.9 * w[0][0] && w[0][10] > 0.9, `${nome}: sulla p le labbra si toccano`); dico(w[1][0] > 0.15, `${nome}: sulla a la mandibola scende (${w[1][0]})`); dico(w[8][0] < 0.06, `${nome}: a fine frase la bocca è chiusa`); dico(q.scarto < 0.06, `${nome}: stesso moto a 30, 60 e 120`); dico(q.torna, `${nome}: poi torna com'era`) } }
    } catch (e) { errori.push(e.message); esiti[nome] = { errore: e.message, rifare: true }; console.log('✗ NO', nome, e.message.slice(0, 400)) } }
  if (solo.includes('vivo')) { esiti.vivo = await p.evaluate(() => window.__dalVivo()).catch((e) => ({ errore: e.message })); console.log('  dal vivo', JSON.stringify(esiti.vivo)); if (versione === 'dopo' && !(esiti.vivo.quadri > 20 && esiti.vivo.forme && esiti.vivo.aperta > 0.1)) esiti.vivo.falliti = ['la bocca non segue la voce del gioco'] }
} catch (e) { no++; errori.push('avvio: ' + e.message); console.log('✗ NO avvio', e.message.slice(0, 600)) } finally { await b.close() }
writeFileSync(E.GRUPPO, JSON.stringify({ no, agganci, errori: [...new Set(errori)], esiti }))
