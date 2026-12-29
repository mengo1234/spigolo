// La storia vista in partita, prima e dopo: gli stessi due momenti di sempre e, dove esiste, il capitolo della Valquieta scena per scena.
// PORTA=5410 USCITE=cartella [SCENE=a,b,testi] node prove/spigolo-trama.mjs prima|dopo   (serve il gioco acceso; sui Mac lo lancia la regia)
// Gioco vero a passo fisso: caso, pilota, camera e misure sono uguali nelle due versioni. Quello che nella vecchia manca si annota e non ferma niente.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const versione = process.argv[2]; if (!['prima', 'dopo'].includes(versione)) { console.error('Scrivi prima o dopo'); process.exit(2) }
const STORIE = !!process.env.STORIE // le quattro storie personali: prove/spigolo-storie.mjs
const DOVE = join(process.env.USCITE ?? fileURLToPath(new URL('uscite/trama', import.meta.url)), (STORIE ? 'storie-' : 'trama-') + versione); mkdirSync(DOVE, { recursive: true })
const MISURE = { telefono: [412, 915], steso: [915, 412], computer: [1280, 800] }
// m: missione, i: tappa, s: metri sciati prima della foto; d: proposta; scena: tappa parlata; riga: quale battuta; scelta: ci si ferma alla domanda; chi: la presenza nel mondo
const SCENE = {
  'toni-proposta': { d: 'lama', riga: 0 }, valanga: { m: 'ladro', tipo: 'valanga', s: 110 },
  'ilse-proposta': { d: 'timbro', riga: 0 }, 'ilse-scelta': { d: 'timbro', scelta: 1 }, ronda: { m: 'timbro', tipo: 'ronda', s: 75 }, 'bomba-parla': { m: 'timbro', scena: 1, di: 'bomba' },
  ascolto: { m: 'ronzio', tipo: 'ascolto', s: 60 }, 'thea-incontro': { m: 'ronzio', scena: 2, riga: 0 }, fianco: { m: 'fianco', tipo: 'fianco', s: 120 }, 'fianco-aspetta': { m: 'fianco', tipo: 'fianco', s: 120, fermati: 5 }, 'kassian-zaino': { m: 'fianco', scena: 2, scelta: 1 },
  'nastro-scelta': { m: 'nastro', scena: 0, scelta: 1 }, leggero: { m: 'nastro', tipo: 'leggero', s: 120, nastro: 1 }, fuga: { m: 'nastro', tipo: 'fuga', s: 90, nastro: 0 }, 'ilse-firma': { m: 'nastro', scena: 4, nastro: 1, riga: 5 },
  'mondo-loris': { chi: 'loris', nastro: 0 }, 'mondo-thea': { chi: 'thea', nastro: 1 }, 'loris-saluto': { chi: 'loris', nastro: 0, parla: 1 },
  'giacca-scelta': { m: 'giacca', scena: 1, scelta: 1 }, filo: { m: 'giacca', tipo: 'filo', s: 130 }, 'guardie-buio': { m: 'ufficio', tipo: 'passaggio', s: 112 }, 'thea-ottobre': { m: 'ufficio', scena: 2, riga: 3 },
  avvisa: { m: 'versante', tipo: 'raggiungi', s: 40 }, 'loris-neve': { m: 'versante', scena: 2, scelta: 1 }, 'ilse-giovedi': { m: 'versante', scena: 2, di: 'ilse' }, 'kassian-magazzino': { m: 'squadra', scena: 1, riga: 0 },
  'firma-fuga': { m: 'firma', tipo: 'fuga', s: 90 }, 'firma-scelta': { m: 'firma', scena: 2, scelta: 1 }, 'fine-zero': { m: 'firma', scena: 2, fine: 'zero', riga: 2 }, 'fine-sette': { m: 'firma', scena: 2, fine: 'sette', riga: 0 }, 'fine-tutti': { m: 'firma', scena: 2, fine: 'tutti', riga: 1 },
  'mondo-zero': { chi: 'ilse', epilogo: 'zero' }, 'mondo-sette': { chi: 'sepp', epilogo: 'sette' }, 'mondo-tutti': { chi: 'greta', epilogo: 'tutti' },
}
// quando: si scia finché succede; scelte: quello che è stato deciso prima; pista: quale delle presenze con quella faccia; notte: per ultima
const PERSONALI = {
  'toni-greta': { d: 'macchia', riga: 4 }, 'segno-toni': { m: 'macchia', tipo: 'pedina', quando: 't.C.scruta && t.C.s - t.s < 40', occhio: [-5, 3.5, 2.2, 30] }, 'toni-abete': { m: 'macchia', scena: 2, riga: 4 }, bufera: { m: 'bianco', tipo: 'bufera', s: 60, quando: 't.fase === "raffica"' }, 'bufera-calma': { m: 'bianco', tipo: 'bufera', s: 40, quando: 't.fase === "calma" && t.prossimo && t.prossimo.s - t.s < 18' }, 'bufera-toni': { m: 'bianco', scena: 0, riga: 2 }, 'lezione-scelta': { m: 'lezione', scena: 3, scelta: 1 },
  'rudi-lezione': { m: 'perdere', tipo: 'perdi', s: 120 }, 'slitta-storta': { m: 'colletta', tipo: 'slitta', s: 90 }, 'volpe-prima': { m: 'domenica', scena: 0, riga: 0 }, domenica: { m: 'domenica', tipo: 'perdi', s: 415 }, 'volpe-capisce': { m: 'domenica', scena: 3, arrivo: 'secondo', di: 'volpe' },
  'milo-corda': { m: 'riprese', scena: 2, scelta: 1 }, riprendi: { m: 'riprese', tipo: 'riprendi', s: 90, quando: 't.dentro' }, artva: { m: 'sotto', tipo: 'artva', s: 30, quando: 't.metri && t.metri < 16' }, scava: { m: 'sotto', tipo: 'artva', quando: 't.fase === "scava" && t.fatto > 0.6' }, 'samuel-fuori': { m: 'sotto', scena: 1, riga: 2 }, 'segno-milo': { m: 'scheda', tipo: 'pedina', quando: 't.C.scruta && t.C.s - t.s < 40' }, 'milo-scheda': { m: 'scheda', scena: 3, scelta: 1 },
  'dopo-toni-detto': { chi: 'toni', scelte: { occhi: 1 } }, 'dopo-toni-zitto': { chi: 'p1', scelte: { occhi: 0 } }, 'dopo-negozio-chiuso': { chi: 'rudi', scelte: { gara: 1 } }, 'dopo-negozio-aperto': { chi: 'rudi', scelte: { gara: 0 } }, 'dopo-slitta-nuova': { chi: 'p4', scelte: { gara: 1 } }, 'dopo-slitta-vecchia': { chi: 'p4', scelte: { gara: 0 } }, 'dopo-strada-chiusa': { chi: 'p3', scelte: { sbarra: 1 } }, 'dopo-strada-aperta': { chi: 'p3', scelte: { sbarra: 0 }, epilogo: 'zero' }, 'dopo-strada-tardi': { chi: 'p3', scelte: { sbarra: 0 }, epilogo: 'tutti' }, 'dopo-milo-corda': { chi: 'milo', scelte: { video: 1 } }, 'dopo-samuel': { chi: 'p2', scelte: { video: 0 } }, 'dopo-otto-parla': { chi: 'p3', scelte: { sbarra: 1 }, parla: 1 },
  'otto-proposta': { d: 'notte', riga: 4, notte: 1 }, 'otto-rosa': { m: 'notte', scena: 1, riga: 6, notte: 1 }, 'otto-sbarra': { m: 'sbarra', scena: 1, riga: 0, notte: 1 }, 'fari-buca': { m: 'notte', tipo: 'fari', s: 60, quando: 't.prossima && t.prossima.s - t.s < 13 && t.prossima.s - t.s > 8 && t.messe > 0', notte: 1, occhio: [-7, 5, 3.4, 11] }, 'fari-gatto': { m: 'notte', tipo: 'fari', s: 90, quando: 't.messe > 0 && t.g < 22', notte: 1, occhio: [13, 7, 3.2, -12] }, 'sbarra-scelta': { m: 'sbarra', scena: 3, scelta: 1, notte: 1 }, fari: { m: 'notte', tipo: 'fari', s: 90, quando: 't.messe > 0', notte: 1 },
}
if (STORIE) { for (const k of Object.keys(SCENE)) delete SCENE[k]; Object.assign(SCENE, PERSONALI) }
const lancia = () => puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
let b = await lancia()
const solo = process.env.SCENE?.split(','), esiti = [], errori = []; let no = 0 // SCENE=filo,fuga: solo quelle
/** Una pagina nuova col gioco in pista e fermo: serve all'inizio e ogni volta che la scheda grafica cede. */
async function apri() {
  const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 })
  p.on('pageerror', (e) => errori.push(e.stack?.split('\n').slice(0, 4).join(' | ') ?? String(e)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'", { timeout: 200000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 400000 })
  await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => console.log('il sipario non si apre da solo: lo apro io')) // il gioco lo toglie qualche fotogramma dopo la partenza: prima di fermare il ciclo si aspetta
  await p.evaluate(() => document.body.classList.remove('sipario'))
  await p.evaluate(async () => {
    const { incontri } = await import('/src/avventura.js'), { posaIdeale } = await import('/src/sciatore.js'), { sciatore } = await import('/prove/pilota.mjs'), { MISSIONI } = await import('/src/trama.js'), { vivo } = await import('/src/vivo.js')
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1500))
    const S = __s.S, sc = __s.scena, vivi = S.R.extra.vivi, H = vivi.H, d = S.d, dt = 1 / 60, disegna = sc.disegna.bind(sc); S.fase = 'prova'; S.demo = false; sc.scegli('ultra'); sc.bloccaQualita = true; __s.posa.ferma?.(); vivi.voce.accesa = false; d.senzaCaduta = false; document.body.classList.remove('demo'); sc.disegna = () => {}; H.salva = () => {}
    const posa = () => ({ ...posaIdeale(d.spigolo), piega: S.fluida?.piega ?? 45, base: Math.min(1.4, S.fluida?.largo ?? 1) }), fermo = () => ({ gambe: 0, busto: 0, angolazione: 0, bustoLato: 0, piegaS: 40, piegaD: 40, piega: 40, caricoD: 0.5, lato: 70, largo: 1, t: H.t * 1000 })
    let k = 0; const passo = (m) => { S.m = S.fluida = m; S.giro.passo(m, dt); incontri(S, dt, __s.incontri); d.eventi.length = 0; if (++k % 6 === 0) sc.passo(dt * 6, vivi.inPiedi(posa(), dt * 6)) }, manda = (che) => { vivo.manda('comando', { che, giu: true }); vivo.manda('comando', { che, giu: false }) }
    const vai = (g, r = 5) => { S.giro.vai(g.x - g.tx * r, g.z - g.tz * r, Math.atan2(g.tx, -g.tz)); d.v = 0; sc.salta = true; sc.trAp?.azzera(); sc.ap.prepara(d.x, d.z) }
    const battute = (C) => { let n = -1, prima = null; for (let i = 0; i < 6000 && H.dialogo; i++) { const D = H.dialogo; if (D.scelta && D.scelta.t > 0.7) { if (C.scelta) return true; manda(D.scelta.opzioni[0].che) } if (D.riga && D.riga !== prima) { prima = D.riga; n++ } if (!C.scelta && D.riga && D.riga.t > Math.min(0.9, D.riga.dura * 0.6) && (C.di ? D.riga.chi === C.di : n >= (C.riga ?? 0))) return true; passo(fermo()) } return false }
    window.__scena = async (C) => {
      window.__occhio = C.occhio ?? null
      H.interrompi(); vivo.azzera?.(); H.incontri.smetti?.(); d.caduta = null; d.v = 0; H.storia.no.clear(); document.querySelectorAll('.cartello,.stampa').forEach((e) => e.remove()); sc.salta = true; let s = 7; H.caso = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
      const id = C.m ?? C.d; if (id && !MISSIONI.some((m) => m.id === id) || C.chi && !H.storia.presenze) return { manca: true }
      const T = H.storia.T; T.scelte = { registro: 1, nastro: C.nastro ?? 1, giacca: 0, loris: 1, milo: 1, ...C.scelte }; T.epilogo = C.epilogo ?? null; T.ora = null; T.fatte = Object.fromEntries(MISSIONI.filter((m) => m.id !== id).map((m) => [m.id, 3])); H.storia.lui = null; H.storia.aggiorna(); const g = H.storia.datori.find((q) => q.M.id === id); let ok = true
      { const Q = H.mondo?.cielo ?? null; if (Q?.meteo) { Q.auto = false; Q.meteo(C.m && g?.M.tappe[C.scena ?? g.M.tappe.findIndex((t) => t.tipo === C.tipo)]?.tempo || 'sereno', 0) } } // il tempo della scena, già arrivato
      if (C.d) { vai(g); passo(fermo()); H.proponi(g); ok = battute(C) }
      else if (C.m) {
        const i = C.scena ?? g.M.tappe.findIndex((t) => t.tipo === C.tipo); vai(g); passo(fermo()); T.ora = { id, tappa: i, s: 300, arrivo: C.arrivo ?? null }; H.storia.parte(g, i)
        if (C.tipo) { const da = H.storia.ora.t.s; for (let n = 0; n < 60 * 150 && H.storia.ora?.t && (H.storia.ora.t.s - da < (C.s ?? 0) || C.quando && !new Function('t', 'return ' + C.quando)(H.storia.ora.t)); n++) passo(sciatore(H, S, true)); for (let n = 0; n < 60 * (C.fermati ?? 0); n++) { d.trattieni = true; d.v = 0; passo({ ...fermo(), lato: 0 }) } ok = !!H.storia.ora?.t } else { if (C.fine) H.dialogo = null, H.dopo = null, H.storia.finale(C.fine); ok = battute(C) }
      } else { const q = H.storia.presenze().find((p) => p.Q.chi === C.chi); const { tx, tz } = q.cose[0], fuori = C.parla ? 0 : 4.5; vai({ x: q.x + tz * fuori, z: q.z - tx * fuori, tx, tz }, C.parla ? 5 : 13); for (let n = 0; n < 60; n++) { d.trattieni = true; d.v = 0; passo({ ...fermo(), lato: 0 }) } // di traverso si girerebbe, e nella foto non ci sarebbe nessuno
        if (C.parla) { H.salutaPresenza(); ok = battute({ riga: 0 }) } }
      const t = H.storia.ora?.t; return { ok, riga: H.dialogo?.riga?.testo, scelte: H.dialogo?.scelta?.opzioni.map((o) => o.parole), compito: t?.compito?.()?.testo, a: t && Math.round(t.s), dove: [d.x, d.z].map((v) => +v.toFixed(1)), chi: H.tutte().filter((c) => Math.hypot(c.x - d.x, c.z - d.z) < 60).map((c) => c.chi.id) }
    }
    window.__foto = async () => {
      document.getElementById('avviso')?.classList.remove('su'); { const f = document.getElementById('fps'); if (f) f.style.display = 'none' } /* a ciclo fermo il contatore mostra numeri vecchi: qualità e triangoli veri stanno in esiti.json */ sc.dimensiona(); S.R.extra.guida.spento = !!H.dialogo; S.R.extra.segnali.zitti = !!(H.dialogo || H.storia.ora); const da = performance.now(), A = vivi.compagnia; sc.passo(0.016, vivi.inPiedi(posa(), H.dialogo ? 1 : 0.016)); vivi.fotogramma(sc.c, (vivi.tPrima ?? 0) + 0.05) /* solo adesso il gioco chiama in scena chi manca */; while (performance.now() - da < 120000 && [...A.attori.values()].some((a) => !a.pronto)) { disegna(0.016); await new Promise((r) => setTimeout(r, 50)) } const caricati = Math.round((performance.now() - da) / 100) / 10
      if (!H.dialogo) { sc.salta = false; for (let i = 0; i < 90; i++) sc.passo(1 / 60, vivi.inPiedi(posa(), 1 / 60)) } // cambiare schermo rimette la camera dietro gli sci: in partita, se freni, guarda dove scivoli
      for (let i = 0; i < 10; i++) vivi.fotogramma(sc.c, (vivi.tPrima ?? 0) + 0.05); vivi.regia.mostra(H.dialogo, null, vivi.voce, () => {}); sc.passo(0.016, vivi.inPiedi(posa(), H.dialogo ? 1 : 0.016)); disegna(0.016); sc.r.getContext().finish(); await new Promise((r) => setTimeout(r, 250))
      let attesi = 0; for (const da = performance.now(); attesi < 90 && performance.now() - da < 15000 && (attesi < 3 || !sc.guardia.libera); attesi++) { disegna(0.016); await new Promise((r) => setTimeout(r, 16)) } // chi ha un materiale nuovo compare dopo qualche fotogramma: la foto lo aspetta, e scrive quanti ne sono serviti
      sc.passo(0.016, vivi.inPiedi(posa(), H.dialogo ? 1 : 0.016)); if (window.__occhio) { const [av, la, su, gua] = window.__occhio, si = Math.sin(d.rotta), co = -Math.cos(d.rotta), P = (a, l) => [d.x + si * a - co * l, d.z + co * a + si * l], [x, z] = P(av, la), [u, w] = P(gua, 0); sc.c.position.set(x, H.mondo.altezza(x, z) + su, z); sc.c.lookAt(u, H.mondo.altezza(u, w) + 1, w); sc.c.updateMatrixWorld() } /* un occhio messo apposta, per vedere quello che chi scia ha alle spalle o coperto */ disegna(0.016)
      const fuori = [...document.querySelectorAll('#dialogo.scena .riga, #dialogo.conScelta .scelte button, #impresa.su')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) }).map((e) => e.className || e.id)
      const sopra = [[0.5, 0.35], [0.2, 0.2], [0.8, 0.5]].map(([x, y]) => document.elementFromPoint(innerWidth * x, innerHeight * y)?.closest('#attesa')).some(Boolean) || document.body.dataset.schermo !== 'sci' || document.body.classList.contains('sipario')
      return { sopra, caricati, attesi, pronta: sc.guardia.libera, persa: sc.r.getContext().isContextLost(), qualita: sc.scelta, livello: sc.regola?.tacca, disegni: sc.r.info.render.calls, triangoli: sc.r.info.render.triangles, fuori, pronti: [...A.attori.values()].every((a) => a.pronto) }
    }
  })
  return p
}
try {
  let p = await apri(), fatte = 0
  // le battute sono lunghe quanto serve: qui si misurano tutte, una per una, sui tre schermi e coi tasti della scelta quando ci sono
  if (versione === 'dopo' && (!solo || solo.includes('testi'))) for (const [m, [width, height]] of Object.entries(MISURE)) {
    await p.setViewport({ width, height, deviceScaleFactor: 1 }); await new Promise((r) => setTimeout(r, 200)); const T = await p.evaluate(async () => {
      const { MISSIONI, FINALI } = await import('/src/trama.js'), { EPILOGHI, DOPO } = await import('/src/trama-firma.js'), { PRESENZE } = await import('/src/trama-valquieta.js'), { TRACCE = [] } = await import('/src/trama-storie.js').catch(() => ({})), R = __s.S.R.extra.vivi.regia, B = R.box, male = [], X = document.querySelector('#sci > .chiudi').getBoundingClientRect(), giro = document.createRange(); let quante = 0, alta = 0; await document.fonts.ready
      B.classList.remove('radio'); B.classList.add('su', 'scena'); const [nome, testo] = R.r.children
      for (const c of [...MISSIONI.flatMap((M) => [M.proposta, ...M.tappe.map((t) => t.scena ?? [])]), ...Object.values(FINALI).map((f) => f.scena), ...Object.values(EPILOGHI).map((f) => f.scena), ...[...PRESENZE, ...DOPO, ...TRACCE].map((q) => q.dice)]) c.forEach((b, i) => {
        if (!Array.isArray(b)) return; quante++; const S = c[i + 1]?.scelte; nome.textContent = b[0]; testo.textContent = b[1]; B.classList.toggle('conScelta', !!S); R.s.replaceChildren(...(S ?? []).map(([, parole], k) => { const q = document.createElement('button'); q.className = ['no', 'si', 'parla'][k]; q.innerHTML = '<i></i>'; q.append(parole); return q }))
        const r = R.r.getBoundingClientRect(), tasti = [...R.s.children].map((q) => q.getBoundingClientRect().top), sotto = Math.min(innerHeight, ...tasti); alta = Math.max(alta, r.height / innerHeight); if (r.top < 0 || r.left < 0 || r.right > innerWidth || r.bottom > sotto + 1 || r.height > innerHeight * 0.45 || (giro.selectNodeContents(testo), [...giro.getClientRects()].some((q) => q.right > X.left && q.left < X.right && q.bottom > X.top && q.top < X.bottom)) /* finisce sotto la X */) male.push(`${b[1].slice(0, 50)}… alta ${Math.round(r.height)} fino a ${Math.round(r.bottom)} su ${Math.round(sotto)}`)
      })
      B.classList.remove('conScelta', 'scena', 'su'); R.s.replaceChildren(); return { quante, alta: +alta.toFixed(2), male } })
    if (T.male.length) no++; esiti.push({ nome: 'testi-' + m, ok: !T.male.length, ...T }); console.log(T.male.length ? '✗ NO' : '✓', 'testi', m, T.quante, 'battute, la più alta', T.alta, T.male.length, T.male.slice(0, 5).join(' · '))
  }
  // dopo una grafica persa il browser può essere morto del tutto: se ne apre uno nuovo, così una scena sola non boccia le altre
  const riapri = async () => { await Promise.race([b.close().catch(() => {}), new Promise((r) => setTimeout(r, 8000))]); b.process()?.kill('SIGKILL'); b = await lancia(); p = await apri(); fatte = 0 }
  const lista = Object.entries(SCENE).filter(([n]) => !solo || solo.includes(n)).map(([nome, C]) => ({ nome, C, prove: 0 })).sort((x, y) => (x.nome === 'guardie-buio' || !!x.C.notte) - (y.nome === 'guardie-buio' || !!y.C.notte)) // la notte per ultima: sui Mac del giro fa cadere la scheda grafica
  for (const L of lista) for (const { nome, C } = L; ;) try {
    if (fatte >= 10) await riapri() // memoria pulita ogni dieci scene
    L.prove++; fatte++
    await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 }); const q = await p.evaluate((c) => window.__scena(c), C), viste = {}
    if (q.manca) { esiti.push({ nome, manca: true }); console.log('–', nome, 'manca in questa versione'); if (versione === 'dopo') no++; break }
    for (const [m, [width, height]] of Object.entries(MISURE)) { await p.setViewport({ width, height, deviceScaleFactor: 1 }); await new Promise((r) => setTimeout(r, 150)); viste[m] = await p.evaluate(() => window.__foto()); await p.screenshot({ path: join(DOVE, `${nome}-${m}.jpg`), type: 'jpeg', quality: 88 }) }
    const persa = Object.values(viste).some((v) => v.persa || !v.triangoli); if (persa && L.prove < 2) { console.log('! grafica persa in', nome, '· riapro e riprovo'); fatte = 99; continue }
    const ok = !persa && q.ok && Object.values(viste).every((v) => !v.fuori.length && v.pronti && !v.sopra && v.qualita === 'ultra'); if (!ok) no++; esiti.push({ nome, ok, prove: L.prove, ...q, viste }); console.log(ok ? '✓' : '✗ NO', nome, JSON.stringify(q), ok ? '' : JSON.stringify(viste)); break
  } catch (e) { no++; esiti.push({ nome, errore: e.message }); console.log('✗ NO', nome, e.message.slice(0, 300)); fatte = 99; break }
} catch (e) { no++; errori.push('avvio: ' + e.message); console.log('✗ NO avvio', e.message.slice(0, 400)) } finally { await b.close() }
for (const e of [...new Set(errori)].slice(0, 8)) console.log('ERR', e)
writeFileSync(join(DOVE, 'esiti.json'), JSON.stringify({ versione, no, errori: [...new Set(errori)], esiti }, null, 1))
console.log(no || errori.length ? `\n${no} scene NON riuscite, ${errori.length} errori` : '\nTutte le scene riuscite'); process.exit(versione === 'dopo' && (no || errori.length) ? 1 : 0)
