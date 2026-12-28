// La roba presa in giro: rubata, messa nello zaino, cambiata, ritrovata il giorno dopo. Gioco vero, col tempo finto.
// Uso: node prove/refurtiva.mjs [cartella-foto] · PORTA=5410 · CHROME e ANGOLO come le altre prove · APERTO=http://127.0.0.1:9333 per usare un browser già in pista
import { mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const foto = process.argv[2]; if (foto) mkdirSync(foto, { recursive: true }); let male = 0; const T0 = Date.now()
const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${Math.round((Date.now() - T0) / 1000)}s ${cosa} ${JSON.stringify(dati)}`) }
const b = process.env.APERTO ? await puppeteer.connect({ browserURL: process.env.APERTO, protocolTimeout: 600000, defaultViewport: null }) : await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding'] })
const qui = process.env.APERTO && (await b.pages()).find((q) => q.url().startsWith('http')), p = qui || await b.newPage(), errori = []; p.on('pageerror', (e) => { errori.push(e.stack?.slice(0, 400) ?? e.message); console.log('ERRORE', errori.at(-1)) }); await p.setViewport({ width: 900, height: 520 })
await p.evaluateOnNewDocument(() => { if (location.protocol === 'http:' && !sessionStorage.qui) sessionStorage.qui = 1, localStorage.setItem('spigolo', JSON.stringify({ modo: 'joystick', scelto: true, pratico: true, qualita: 'leggera', attrezzo: 'sci' })) }); await p.evaluateOnNewDocument(OROLOGIO)
const entra = async (rifai = true) => {
  if (rifai) await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); if (rifai) await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 180000, polling: 200 }); await p.evaluate(`__s.scena.scala = ${foto ? 0.8 : 0.3}; __s.scena.dimensiona(); __s.scena.bloccaQualita = true`); if (rifai) await p.click('#aperta'); await p.waitForFunction('__s.S?.fase === "scia"', { timeout: 180000, polling: 200 })
  await p.evaluate(() => {
    const S = (window.S = __s.S), X = S.R.extra; window.I = X.inGiro; window.R = I.roba; padFinto(); window.tocca = (n) => { __pad.premi(n); corri(0.05); __pad.premi(n, false); corri(0.05) }; window.ferma = (s, f) => corri(s, (d) => { if (!d.piedi && !S.giro.stacco) d.trattieni = true; return f?.() })
    window.porta = (s = 120) => { const g = X.gare.lista[0], P = X.gare.posto(g, s); X.gare.tregua = 1e4; S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz) + 1.4); S.d.v = 0; ferma(0.6) }
    window.vai = (x, z, r = 0.9) => { corri(40, (d) => { I.P.yaw = Math.atan2(x - d.x, d.z - z); __pad.axes[1] = -1; return Math.hypot(x - d.x, z - d.z) < r }); __pad.axes[1] = 0; corri(0.6) }
    window.scende = () => { tocca(13); corri(5, () => I.P.attivo); corri(0.3); return I.P.attivo && !!I.lasciati.miei }; window.sale = () => { ferma(16, () => !I.P.attivo && !S.giro.stacco && !I.P.porta && !I.fase && !R.chiesta); ferma(0.4); return !S.d.piedi }
    const G = S.gente, semina = G.semina; window.vuota = () => { G.lista.forEach((n) => { n.vivo = false }); G.semina = () => false }; window.piena = () => { G.semina = semina }
    S.R.extra.vivi.H.cerca = () => {} // chi offre missioni non attacca discorso: qui si prova solo la roba
    window.stato = () => ({ mio: R.v?.mio, addosso: I.addosso?.id ?? null, roba: R.lista.map((o) => `${o.t} ${o.id ?? o.c.tipo} ${o.dove}`) })
    window.apre = () => { tocca(2); corri(0.6); return X.vita?.aperto ?? window.sacca() }
    window.sceglie = (f) => { const A = window.sacca(); for (let i = 0; i < A.voci.length && !f(A.voci[A.i]); i++) A.gira(1); corri(0.5); return A.voci[A.i]?.nome }
  })
  await p.evaluate(async () => { const { dentro } = await import('/src/sopravvivi.js'); window.sacca = () => dentro().aperto; window.vita = dentro })
}
const ev = (f, ...a) => p.evaluate(f, ...a), scatta = async (n) => { if (foto) { await ev(() => corri(0.05)); await new Promise((r) => setTimeout(r, 500)); await p.screenshot({ path: `${foto}/${n}.jpg`, type: 'jpeg', quality: 88 }) } }
await entra(!qui)
console.log('in pista', Math.round((Date.now() - T0) / 1000) + 's')
const piantati = await ev(() => { const q = I.lasciati.altri.find((q) => q.dritto && q.tipo === 'sci'); window.Q = q.id; S.R.extra.gare.tregua = 1e4; S.giro.vai(q.x + 3.2, q.z + 0.6, 0.4); S.d.v = 0; ferma(0.6); vuota(); scende(); vai(q.x, q.z, 1); const v = I.P.vicino(); return [v?.nome, !!v?.zaino, q.id] }); ok('piantati nella neve si offrono anche per lo zaino', piantati[0] === 'Rubali' && piantati[1], piantati); await scatta('1-offerta')
const dentro1 = await ev(() => { tocca(2); corri(4, () => !I.fase && !I.P.porta); corri(0.4); return stato() }); ok('col tasto dello zaino ci finiscono dentro, senza metterli', dentro1.addosso === null && dentro1.roba.length === 1 && dentro1.roba[0].endsWith('zaino'), dentro1); await scatta('2-spalle')
const aperto = await ev(() => { const c = I.lasciati.miei.paio.centro(); vai(c.x, c.z, 0.9); tocca(13); const su = sale(); tocca(2); ferma(0.8); return [su, sacca().attiva, sacca().voci.map((v) => v.nome ?? v.id)] }); ok('da fermi lo zaino si apre e fa vedere gli sci', aperto[0] && aperto[1] && aperto[2].length === 2, aperto)
await ev(() => sceglie((v) => v.roba)); await scatta('3-zaino')
const cambio = await ev(() => { sacca().comando({ che: 'si', giu: true }); ferma(0.3); const F = []; ferma(12, () => { const f = I.fase?.che ?? (S.giro.stacco ? 'stacco' : ''); if (f && F.at(-1) !== f) F.push(f); return R.su('piedi') && !S.d.piedi && !S.giro.stacco }); ferma(0.4); return [F, stato(), S.d.piedi, __s.scena.tu.attrezzi?.sci, S.d.attrezzo, I.lasciati.miei === null] }); ok('ci si cambia: quelli presi ai piedi, i tuoi nello zaino', cambio[1].mio === 'zaino' && cambio[1].roba[0]?.endsWith('addosso') && !cambio[2] && cambio[5], cambio); await scatta('4-cambiati')
const scia = await ev(() => { __pad.premi(1, true); corri(3); __pad.premi(1, false); return S.d.v }); ok('e si scia', scia > 1, scia)
const torna = await ev(() => { ferma(8, () => S.d.v < 0.3); tocca(2); ferma(0.8); const n = sceglie((v) => v.mio); sacca().comando({ che: 'si', giu: true }); ferma(14, () => R.v.mio === 'addosso' && !S.d.piedi && !S.giro.stacco); ferma(0.4); return [n, stato()] }); ok('e si torna ai propri', torna[1].mio === 'addosso' && torna[1].addosso === null && torna[1].roba[0]?.endsWith('zaino'), torna)
// la gente: una botta, e il casco è tuo
await ev(async () => {
  piena(); for (let i = 0; i < 4 && !I.P.attivo; i++) { porta(); ferma(1); scende() } const { capoGente } = await import('/src/corpi-pista.js'), G = S.gente, d = S.d
  window.N = G.lista.find((n) => n.vivo && !n.bimbo && !n.servizio && !n.tavola && !/allievo|maestro/.test(n.ruolo) && !n.azione && !n.lotta && ['monte', 'parco', 'bosco'].includes(capoGente(n).casco?.tipo)); for (const q of G.lista) if (q !== N && Math.hypot(q.x - d.x, q.z - d.z) < 12) q.vivo = false
  vai(d.x + Math.sin(I.P.yaw) * 9, d.z - Math.cos(I.P.yaw) * 9, 1) // lontano dai propri sci, se no è di quelli che si offre il tasto
  window.davanti = () => { const a = I.P.yaw; N.t = 0; G.fermati(N, d.x + Math.sin(a) * 1.3, d.z - Math.cos(a) * 1.3, -a, 'guarda'); corri(0.05); return !!(N.corpoVero && N.corpoVero.mix >= 1) }
})
for (let i = 0; i < 80 && !(await ev(() => davanti())); i++) await new Promise((r) => setTimeout(r, 120)) // il corpo vero lo cuce il sarto, a tempo suo
const casco = await ev(() => {
  const d = S.d, qui = () => I.pugni.lotta.vivi.find((v) => v.n === N); for (let k = 0; k < 16 && !qui()?.R.giu; k++) { I.P.yaw = Math.atan2(N.x - d.x, d.z - N.z); I.pugni.comando({ che: 'spara', giu: true }); corri(0.12); I.pugni.comando({ che: 'spara', giu: false }); corri(0.5) } corri(1)
  const v = qui(); return [!!v, !!v?.R.giu, v?.capo?.nuda, stato()]
}); console.log('   botte:', JSON.stringify(casco)); await scatta('5-steso')
// chi è steso si rialza presto: se il casco gli è rimasto in testa lo si prende quando si arrende, e se scappa gli si va dietro
await ev(() => { window.preso = { nome: [], come: [], botte: 0 }; window.casco = (volte) => {
  const d = S.d, F = I.M.persone.sfuse, L = I.pugni.lotta; for (let k = 0; k < volte && !R.su('testa'); k++) {
    const v = L.vivi.find((v) => v.n === N); if (!v) return true; const q = v.punto('testa', {}), s = v.capo.nuda ? F.tutte.find((s) => s.preda?.di === N && R.preda(s)?.[0].t === 'casco') : null, su = ['fiato', 'scusa'].includes(v.R.fase)
    if (s || v.R.giu || su) { const x = s ? s.c.p[0] : q.x, z = s ? s.c.p[2] : q.z; if (Math.hypot(x - d.x, z - d.z) > 1) { I.P.yaw = Math.atan2(x - d.x, d.z - z); __pad.axes[1] = -1; corri(0.2); __pad.axes[1] = 0 } const o = I.P.vicino(); if (o?.ladro) { preso.nome.push(o.figura); preso.come.push(s ? 'per terra' : su ? 'arreso' : 'steso'); tocca(o.figura === 't-casco' ? 13 : 2); corri(3, () => !I.fase && !I.P.porta && !I.dopo) } else corri(0.1) }
    else if (Math.hypot(v.c.x - d.x, v.c.z - d.z) > 1.4) { I.P.yaw = Math.atan2(v.c.x - d.x, d.z - v.c.z); __pad.axes[1] = -1; __pad.premi(10, true); corri(0.3); __pad.premi(10, false); __pad.axes[1] = 0 }
    else { I.P.yaw = Math.atan2(v.c.x - d.x, d.z - v.c.z); I.pugni.comando({ che: 'spara', giu: true }); corri(0.12); I.pugni.comando({ che: 'spara', giu: false }); corri(0.5); preso.botte++ }
  } return !!R.su('testa') } })
for (let i = 0; i < 40 && !(await ev(() => casco(6))); i++); const preso = await ev(() => { corri(1.4); return [preso, stato(), I.pugni.lotta.vivi.find((v) => v.n === N)?.capo.nuda] }); ok('a chi è steso si prende il casco e lo si ha in testa', preso[1]?.roba?.some((r) => /^casco .*addosso$/.test(r)), preso); await scatta('6-casco')
const sci = await ev(() => { const F = I.M.persone.sfuse, s = F.tutte.find((s) => s.preda?.di === N && s.preda.paio); if (!s && R.lista.filter((o) => o.id).length === 2) return ['già presi', 0, 0, stato()]; if (!s) return ['nessuno sci sfuso', F.tutte.map((s) => s.tipo)]; const n = F.tutte.filter((s) => s.preda?.di === N && s.preda.paio).length; vai(s.c.p[0], s.c.p[2], 0.8); const nome = I.P.vicino()?.nome; tocca(2); corri(4, () => !I.fase && !I.P.porta); corri(0.5); return [nome, n, F.tutte.filter((s) => s.preda?.di === N && s.preda.paio).length, stato()] }); ok('i suoi sci, sparsi sulla neve, vanno nello zaino in un colpo', sci[3]?.roba.filter((r) => /^(sci|tavola)/.test(r)).length === 2 && sci[2] === 0, sci)
const zaino = await ev(() => { I.X.azione.azzera(); vuota(); porta(); ferma(0.5); tocca(2); corri(0.9); const A = sacca(); return [A.attiva, A.voci.map((v) => v.nome ?? v.id)] }); ok('nello zaino ci sono i due paia presi e il proprio casco; i propri sci sono ai piedi', zaino[0] && zaino[1].filter((n) => /^Sci /.test(n)).length === 2 && zaino[1].includes('Il tuo casco'), zaino); await ev(() => sceglie((v) => v.t === 'casco')); await scatta('7-zaino-pieno'); await ev(() => sceglie((v) => v.id === 'esci')); await scatta('8-zaino-tutto')
const lascia = await ev(() => { const A = sacca(), n = R.lista.length; sceglie((v) => v.o?.id === Q); A.comando({ che: 'cambia', giu: true }); corri(0.3); A.chiudi(); corri(1); return [n, R.lista.length, I.lasciati.altri.some((q) => q.id === Q && !q.dritto)] }); ok('quello che non vuoi lo lasci sulla neve', lascia[1] === lascia[0] - 1 && lascia[2], lascia)
const bimbi = await ev(() => { const n = S.gente.lista[0], L = I.M.persone.sfuse; const s = { preda: { di: { bimbo: true }, capo: true } }; return R.preda(s) }); ok('ai bambini mai', bimbi === null, bimbi)
const prima = await ev(() => { R.salva(); return stato() }); await entra(); const dopo = await ev(() => { ferma(0.5); return stato() }); ok('il giorno dopo c’è ancora tutto', JSON.stringify(prima.roba.map((r) => r.replace('fuori', 'zaino'))) === JSON.stringify(dopo.roba), [prima, dopo]); await scatta('9-domani')
ok('nessun errore', !errori.length, errori); console.log(male ? `MALE: ${male}` : 'tutto bene'); if (!process.env.APERTO) await b.close(); process.exit(male ? 1 : 0)
