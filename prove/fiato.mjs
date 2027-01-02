// Stanchezza, rifugi, zaino, giri di testa, finale e risveglio. Prima i conti di giornate intere da riga di comando, poi il gioco vero nel browser.
// node prove/fiato.mjs            tutto (server acceso; PORTA=5452, CHROME=…, ANGOLO=swiftshader)
// node prove/fiato.mjs conti      solo i conti, senza browser
import { Fiato, ordina, livelloDi, MINUTI } from '../src/fiato.js'
import { CIBI, POSTI, posti, menu, rende, paga, riscatto, carta, boccone } from '../src/dispensa.js'

const solo = process.argv[2], righe = [], errori = [], ok = (nome, si, note = '') => { righe.push(`${si ? 'ok ' : 'NO '} ${nome}${note !== '' ? ' · ' + note : ''}`); if (!si) errori.push(nome) }
const dado = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }, DT = 0.1
const vuoto = (q) => { const io = {}, f = new Fiato(io); let t = 0; while (f.energia > 0 && t < 7200) { f.passo(DT, { v: 11, spigolo: 25, ...q }); t += DT } return t / 60 }

// ───────── I conti
const normale = vuoto({}), piano = vuoto({ v: 6, spigolo: 10 }), forte = vuoto({ v: 19, spigolo: 40, raccolto: 1 }), fresca = vuoto({ fresca: 1 })
ok('da pieno a vuoto in una dozzina di minuti', Math.abs(normale - MINUTI) < 2.5, `${normale.toFixed(1)} min`)
ok('piano dura di più, a uovo e nella fresca di meno', piano > normale && forte < normale * 0.75 && fresca < normale * 0.75, `piano ${piano.toFixed(1)}, forte ${forte.toFixed(1)}, fresca ${fresca.toFixed(1)} min`)
{
  const f = new Fiato({ vita: { energia: 0.5 } }), d = { v: 5, y: 100 }; f.passo(DT, d); const a = f.energia; for (let i = 0; i < 50; i++) f.passo(DT, d); const b = f.energia; for (let i = 0; i < 50; i++) { d.y += 0.1; f.passo(DT, d) } ok('in salita costa di più', b - f.energia > (a - b) * 1.5)
  const p = f.energia; f.passo(DT, { v: 0, caduta: {} }); f.passo(DT, { v: 0, caduta: {} }); ok('una caduta costa una volta sola', p - f.energia > 0.03 && p - f.energia < 0.036)
  const q = f.energia; for (let i = 0; i < 2000; i++) f.passo(DT, { v: 0 }, { salita: true }); ok('in seggiovia si riprende un poco', f.energia > q + 0.04 && f.energia < q + 0.1, `+${(f.energia - q).toFixed(2)} a corsa`)
}
{ const f = new Fiato({ vita: { energia: 0.2 } }), g = new Fiato({ vita: { energia: 0 } }); let v = { v: 20 }; for (let i = 0; i < 100; i++) f.frena(DT, v); const a = v.v; v = { v: 20 }; g.sfinito = 20; for (let i = 0; i < 100; i++) g.frena(DT, v); ok('stanchi si va più piano, sfiniti quasi fermi', a < 17 && a > 8 && v.v < 2, `${a.toFixed(1)} e ${v.v.toFixed(1)} m/s`) }
{
  const vecchi = [{}, { vita: null }, { vita: 'x' }, { vita: { energia: NaN, zaino: { panino: 99, drago: 3, te: 2 } } }, { vita: { energia: 7, zaino: [], caldo: -4, altro: 'resta' } }]; let bene = true
  for (const io of vecchi) { const v = ordina(io); bene &&= v.energia >= 0 && v.energia <= 1 && posti(v.zaino) <= POSTI && !v.zaino.drago && !v.zaino.te && v.caldo >= 0 } ok('i salvataggi vecchi o rovinati si caricano', bene && vecchi[4].vita.altro === 'resta')
  const io = JSON.parse(JSON.stringify((() => { const q = {}; const f = new Fiato(q); f.metti('panino'); f.v.energia = 0.41; return q })())); const f = new Fiato(io); ok('si salva e si riapre uguale', f.energia === 0.41 && f.v.zaino.panino === 1)
  for (let i = 0; i < 9; i++) f.metti('stecca'); ok(`lo zaino ha ${POSTI} posti`, posti(f.v.zaino) === POSTI); ok('dallo zaino esce la cosa giusta', boccone({ panino: 1, stecca: 1 }, 0.55) === 'panino' && boccone({ panino: 1, stecca: 1 }, 0.9) === 'stecca')
}
{
  const f = new Fiato({ vita: { energia: 0.9 } }); f.consuma('bombardino'); const uno = f.giri; f.consuma('grappa'); f.consuma('bombardino'); const tre = f.giri; let cade = 0; const d = { v: 13, rotta: 0, spigolo: 35 }; let storto = 0
  for (let i = 0; i < 1200; i++) { d.v = 13; f.passo(DT, d); if (f.frena(DT, d) === 'crolla') cade++; storto = Math.max(storto, Math.abs(d.rotta)) } ok('un bicchiere no, tre fanno girare la testa', uno < 0.05 && tre > 0.8, `${uno.toFixed(2)} e ${tre.toFixed(2)}`); ok('da brilli si sbanda e si cade', cade > 0 && storto > 0.05, `${cade} cadute in due minuti`)
  for (let i = 0; i < 3000; i++) f.passo(DT, { v: 0 }); ok('poi passa', f.giri < 0.05); const s = new Fiato({ vita: { energia: 0.9 } }), e = { v: 13, rotta: 0, spigolo: 35 }; let c = 0; for (let i = 0; i < 1200; i++) { e.v = 13; if (s.frena(DT, e) === 'crolla') c++ } ok('da sobri non succede', c === 0 && e.rotta === 0)
}
{
  const M = menu("Ratschingser Stub'n", { monete: 0, energia: 0.2 }), te = M.find((q) => q.id === 'te'); ok('senza monete: tè offerto e lavoretto subito in vista', M[0].id === 'te' && te.offerto && te.prezzo === 0 && M[1].id === 'lavoro')
  const min = paga(0) ; ok('anche il lavoretto venuto male paga', min >= 5 && paga(5) >= CIBI.canederli.prezzo, `${min}–${paga(5)}`); ok('il riscatto non rovina nessuno', riscatto(0) === 0 && riscatto(100) === 20 && riscatto(9000) === 40)
  ok('ogni rifugio ha la sua carta', new Set(["Ratschingser Stub'n", 'Flecknerhütte', 'Jaufenalm', 'Enzianhütte', 'Kalcheralm', 'Wasserfaller Alm'].map((n) => carta(n).join())).size === 6)
}

// ───────── Giornate intere: tre modi di giocare, due ore l'uno, cento giornate per tipo. `guadagno` sono monete al minuto di discesa, misurate nel gioco (vedi sotto).
export function giornata(tipo, seme, ore = 2) {
  const caso = dado(seme), io = { monete: 0 }, f = new Fiato(io), R = { soste: 0, morti: 0, prime: null, avvisi: 0, voci: 0, stanchi: 0, tempo: 0, spese: 0, lavori: 0, monete: 0, tavola: 0 }; f.suCambio = (l) => { if (l === 'bassa') R.avvisi++ }; const sente = { stanco: 0, riserva: 0.4, tasca: 0.55 } // quanto è probabile che dia retta a ogni avviso, anche il distratto (stima)
  const P = { turista: { v: 7, m: 5, cade: 0.5, bada: 0.95, scorta: 1 }, sportivo: { v: 12, m: 9, cade: 0.25, bada: 0.9, scorta: 1 }, distratto: { v: 14, m: 7, cade: 0.7, bada: 0.25, scorta: 0 } }[tipo], nomi = ["Ratschingser Stub'n", 'Saxnerhütte', 'Kalcheralm', 'Waldhütte', 'Wasserfaller Alm']
  let t = 0, su = 0, giu = 150, verso = null; const d = { v: P.v, spigolo: 25 }
  const sosta = () => {
    R.soste++; const casa = nomi[Math.floor(caso() * nomi.length)], giro = {}; let k = 0
    while (k++ < 7) { const V = menu(casa, { monete: io.monete, energia: f.energia, zaino: f.v.zaino, giro }), v = V.find((q) => q.id === 'esci' ? true : q.id === 'lavoro' ? io.monete < 14 : !q.caro && !q.pieno && (q.tipo !== 'zaino' ? f.energia < 0.8 && f.v.ebbro + q.gradi < 0.5 : f.energia > 0.75 && posti(f.v.zaino) < P.scorta)); if (!v || v.id === 'esci') break; if (v.id === 'lavoro') { giro.lavorato = true; io.monete += paga(2 + Math.floor(caso() * 4)); R.lavori++; t += 15; continue } if (v.offerto) giro.offerto = true; giro.preso = true; io.monete -= v.prezzo; R.spese += v.prezzo; t += 6; if (v.tipo === 'zaino') f.metti(v.id); else f.consuma(v.id, casa) }
    t += 5; R.tavola++; verso = null
  }
  while (t < ore * 3600) {
    t += DT; if (su > 0) { su -= DT; f.passo(DT, d, { salita: true }); if (su <= 0) giu = 110 + 130 * caso(); continue }
    giu -= DT; d.v = Math.min(P.v * (0.75 + 0.5 * caso()), f.tetto); d.caduta = caso() < P.cade / 60 * DT ? {} : null; d.raccolto = tipo === 'sportivo' && caso() < 0.3 ? 1 : 0; d.fresca = caso() < 0.12 ? 1 : 0; f.passo(DT, d); if (d.caduta) t += 4
    if (caso() < P.m / 60 * DT) { io.monete++; R.monete++ }
    if (f.livello === 'bassa' || f.livello === 'finita') { R.stanchi += DT; R.prime ??= t / 60 }
    const che = f.avviso(); if (che) { R.voci++; if (verso === null && caso() < Math.max(P.bada, sente[che])) verso = che === 'stanco' ? 25 + 95 * caso() : 20 + 50 * caso() }
    if (verso !== null && (verso -= DT * Math.min(1, f.tetto / P.v)) <= 0) { sosta(); continue }
    if (f.energia < 0.12 && posti(f.v.zaino)) { const b = boccone(f.v.zaino, f.energia); f.togli(b); f.consuma(b); if (f.energia > 0.45) verso = null }
    if (f.sfinito > 24) { R.morti++; io.monete -= riscatto(io.monete); f.v.energia = 0.7; f.v.tasca = true; f.dai(0); f.avviso(); t += 16; sosta(); giu = 120 }
    if (giu <= 0) su = 12
  }
  R.tempo = t / 60; R.finali = io.monete; return R
}
for (const [tipo, morti, ogni] of [['turista', [0, 0.35], [9, 24]], ['sportivo', [0, 0.5], [6, 18]], ['distratto', [0.2, 3], [6, 26]]]) {
  const G = Array.from({ length: 100 }, (_, i) => giornata(tipo, 77 + i * 991)), media = (n) => G.reduce((q, g) => q + g[n], 0) / G.length, s = media('tempo') / media('soste')
  ok(`due ore da ${tipo}`, media('morti') >= morti[0] && media('morti') <= morti[1] && s >= ogni[0] && s <= ogni[1] && media('stanchi') / 60 / media('tempo') < (tipo === 'distratto' ? 0.45 : 0.25) && G.every((g) => g.finali >= 0) && media('voci') / media('tempo') < 1 / 3.5,
    `una sosta ogni ${s.toFixed(1)} min, stanco la prima volta a ${media('prime').toFixed(1)} min, ${media('morti').toFixed(2)} finali, ${(media('stanchi') / 60 / media('tempo') * 100).toFixed(0)}% del tempo stanco, ${media('avvisi').toFixed(1)} volte stanco, una frase ogni ${(media('tempo') / media('voci')).toFixed(1)} min, ${media('lavori').toFixed(1)} lavoretti, monete ${media('monete').toFixed(0)} prese ${media('spese').toFixed(0)} spese`)
}
const fine = () => { console.log(righe.join('\n')); console.log(errori.length ? `\n${errori.length} cose non vanno: ${errori.join(', ')}` : '\ntutto bene'); process.exit(errori.length ? 1 : 0) }
if (solo === 'conti') fine()

// ───────── Nel gioco vero, a passo fisso. Due pagine insieme: una prova la vita al rifugio e il finale, l'altra le strade verso i rifugi.
const { default: puppeteer } = await import('puppeteer-core')
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
async function apri(cosa) {
  const cx = await b.createBrowserContext(), p = await cx.newPage(); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 0.5 })
  p.on('pageerror', (e) => { errori.push('errore nella pagina'); console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo")
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti")
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, V = await import('/src/sopravvivi.js'), { vivo } = await import('/src/vivo.js'), { incontri } = await import('/src/avventura.js'), { Aiuto } = await import('/src/aiuto.js'), { BRACCIA } = await import('/src/sciatore.js'); S.fase = 'prova'; S.demo = false; S.passi = null; const X = S.R.extra; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; for (const n of S.gente.lista) { n.vivo = false; n.g.visible = false } S.gente.semina = () => false
    const vero = sc.passo.bind(sc); sc.passo = () => {}; const aiuto = new Aiuto({ livello: 'medio' }); let ora = 1000
    window.corpo = (lato = 0, altro = {}) => ({ t: (ora += 1000 / 60), piegaS: 48, piegaD: 48, gambe: lato, busto: lato, angolazione: 0, spalle: 0, bustoAvanti: 30, caricoD: 0.5, giroSpalle: 0, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1, visto: 1, polsiSu: false, spostato: 0, uovo: 0, spazza: 0, braccia: S.m?.braccia ?? BRACCIA, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, ...altro })
    // un passo di gioco: la discesa, l'aiuto, la vita; si disegna solo se serve
    window.passo = (m = corpo(), dt = 1 / 60, scia = true) => { S.m = S.fluida = m; if (scia) S.giro.passo(m, dt); if (!S.giro.salita && scia) aiuto.passo(dt, S.d); V.vivi(S, dt, __s.incontri, sc, __s.io); if (!S.giro.salita && !S.fermati) incontri(S, dt, __s.incontri); S.d.eventi.length = 0 }
    window.vai = (sec, m, f) => { for (let t = 0; t < sec; t += 1 / 60) { passo(m?.(t)); if (f?.(t)) return t } return sec }; window.disegna = () => vero(1 / 60, { piega: 45, angolazione: 0, bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1, braccia: S.m.braccia })
    window.vivo = vivo; window.V = V; window.vita = V.dentro; window.preme = (che) => { vivo.manda('comando', { che, giu: true, dx: 0, dy: 0 }); vivo.manda('comando', { che, giu: false, dx: 0, dy: 0 }) }
    window.R = []; window.ok = (nome, si, note = '') => R.push([nome, !!si, String(note)]); d0: { S.giro.vai(S.d.x, S.d.z, 0) } passo()
  })
  await cosa(p); for (const [n, s, q] of await p.evaluate(() => R)) ok(n, s, q); await cx.close()
}

// Solo per i collaudi con grafica software. L'attesa è in millisecondi
// reali e non modifica il passo di simulazione né i limiti delle missioni.
const attesaOste = Number(process.env.ATTESA_OSTE ?? 60000)
if (!Number.isFinite(attesaOste) || attesaOste <= 0) throw Error('ATTESA_OSTE non valida')
const rifugio = (p) => p.evaluate(async (limiteOste, soloPose) => {
  const S = __s.S, io = __s.io, d = S.d, A = __s.incontri, W = vita(), L = W.locanda, f = W.fiato, fatti = []; for (const n of ['acquisto', 'consuma', 'rifugio', 'energia', 'fine']) vivo.su(n, (q) => fatti.push([n, q])); const visto = (n, q = () => true) => fatti.some(([a, b]) => a === n && q(b)), detti = [], di = A.voce.di; A.voce.di = (t, o) => { detti.push(t); return di.call(A.voce, t, o) }
  const posto = W.posti.find((q) => /Stub/.test(q.nome)), arriva = () => { L.lasciato = null; L.dopo = 0; S.giro.vai(posto.tu[0] , posto.tu[1], posto.rotta); d.v = 1; return vai(6, null, () => L.fase === 'menu') < 6 }, pronto = () => { L.quando = 0 }, scegli = (id) => { let k = 0; while (L.voci[L.i].id !== id && k++ < 20) { pronto(); preme('no') } pronto(); preme('si') }
  // al banco con il corpo: piegarsi a sinistra scorre, a destra prende
  // qui i secondi passano tutti insieme e senza disegnare: il banco si costruisce prima, e il nero non aspetta quello che ha bisogno di tempo vero (l'attesa si prova con guardia-tiene, chi-serve-intero e in partita)
  W.banco.sposta(posto); for (const da = performance.now(); !W.banco.finito && performance.now() - da < limiteOste;) await new Promise((r) => setTimeout(r, 50))
  Object.defineProperty(W.banco, 'finito', { get: () => true }); Object.defineProperty(W.banco, 'siVede', { get: () => true }); Object.defineProperty(W.banco.oste, 'visibile', { get: () => true })
  io.monete = 60; f.v.energia = 0.35; f.v.zaino = {}; ok('fermi sulla terrazza si entra', arriva() && visto('rifugio', (q) => q.dentro)); vai(0.4); const i0 = L.i; vai(0.8, () => corpo(-18)); ok('piegati a sinistra: la prossima', L.i === (i0 + 1) % L.voci.length); vai(0.5); const v = L.voci[L.i], m0 = io.monete, e0 = f.energia; vai(0.9, () => corpo(18)); ok('piegati a destra: preso e pagato', io.monete === m0 - v.prezzo && visto('acquisto'), `${v.nome} ${v.prezzo}`)
  disegna(); vai(4, null, () => L.fase !== 'serve'); ok('mentre mangia il corpo è al banco', L.fase === 'tavola' || L.fase === 'riempie'); vai(30, null, () => L.fase === 'menu'); ok('la forza torna', v.tipo === 'zaino' || f.energia > e0 + 0.05, `${e0.toFixed(2)} → ${f.energia.toFixed(2)}`)
  // comandi e zaino
  io.monete = 100; L.carte(); f.v.zaino = {}; f.v.energia = 0.5; scegli('panino'); vai(3, null, () => L.fase === 'menu'); ok('il panino va nello zaino', f.v.zaino.panino === 1 && io.monete === 86); scegli('esci'); vai(2); vai(5, null, () => !S.giro.stacco && d.v > 2.6); ok('si riparte sulla neve', !L.attiva && d.v > 0 && !vivo.padrone)
  const e1 = f.energia; W.scena.tu.punti.manine || disegna(); preme('zaino'); vai(0.6); disegna(); ok('dallo zaino mentre si scia', !!W.zaino.ora && !L.attiva); vai(6, null, () => !W.zaino.ora); ok('mangiato: più forza, zaino vuoto', f.energia > e1 + 0.3 && !W.zaino.quanti && visto('consuma', (q) => q.id === 'panino'), `${e1.toFixed(2)} → ${f.energia.toFixed(2)}`)
  // da fermi: lo zaino aperto, si guarda e si sceglie
  { const Q = W.aperto; f.v.zaino = { panino: 1, thermos: 1, stecca: 2 }; f.v.energia = 0.5; const fermo = () => { S.giro.vai(posto.tu[0] + 25, posto.tu[1] + 25, 0.4); d.v = 0; d.trattieni = true }; fermo(); preme('zaino'); vai(0.6); disegna(); ok('da fermi lo zaino si apre', Q.attiva && S.fermati && !W.zaino.ora && Q.pezzi.filter((p) => p.id).length === 4 && Q.voci.length === 4)
    const i = Q.i; vai(0.8, () => corpo(-18)); ok('piegati a sinistra: la prossima merenda', Q.i === i + 1); vai(0.4); while (Q.voci[Q.i].id !== 'thermos') { Q.quando = 0; preme('no') } vai(0.9, () => corpo(18)); ok('piegati a destra: si beve quello scelto', !Q.attiva && W.zaino.ora?.id === 'thermos' && !vivo.padrone && !f.v.zaino.thermos); for (let k = 0; k < 40; k++) W.scena.sopra?.(W.scena.r, 0.05); ok('lo schermo torna libero', !W.scena.sopra); vai(6, () => { d.v = 0; d.trattieni = true; return corpo() }, () => !W.zaino.ora)
    fermo(); preme('zaino'); vai(0.5); const riaperto = Q.attiva; Q.quando = 0; preme('usa'); ok('si richiude senza mangiare', riaperto && !Q.attiva && !W.zaino.ora && W.zaino.quanti === 3); f.v.zaino = {}; W.zaino.lascia() }
  { const z = W.scena.tu.zaino, Q = W.zaino; f.v.zaino = { stecca: 1, thermos: 1 }; S.giro.vai(posto.tu[0] + 25, posto.tu[1] + 25, 0.4); d.trattieni = false; d.v = 8; vai(0.1); disegna(); ok('lo zaino addosso sa quanto è pieno', z.va?.pieno === 0.5 && Q.boccia?.visible && Q.boccia.parent === z.termos); ok('la merenda spunta dalla tasca', Q.spunta?.filter((q) => q.visible).map((q) => q.userData.id).join() === 'stecca'); preme('zaino'); vai(0.4); for (let k = 0; k < 6; k++) disegna(); const su = z.va?.apre; { const tu = W.scena.tu, a = tu.gruppo.localToWorld(tu.punti.manine[1].clone()), lontana = a.distanceTo(z.mano.getWorldPosition(a.clone())); ok('la mano entra nello zaino', lontana < 0.08, lontana.toFixed(3)) } vai(6, null, () => !Q.ora); disegna(); ok('si apre quando la mano ci va, poi si richiude', su === 1 && z.va?.apre === 0 && z.va?.pieno === 0.25, `${su} ${z.va?.apre} ${z.va?.pieno}`); f.v.zaino = {}; disegna(); ok('vuoto: niente termos', !Q.boccia?.visible) }
  // senza monete
  { const bolli = () => { let n = 0; W.mondo.scena.traverse((o) => { if (o.isSprite && !o.layers.isEnabled(0)) n++ }); return n }; f.v.energia = 0.4; arriva(); pronto(); ok('al banco niente bollini della mappa', L.attiva && bolli() > 0); scegli('esci'); vai(2); ok('usciti, tornano', !L.attiva && bolli() === 0) }
  { const { ciSta } = await import('/src/bancone.js'), qui = [d.x, d.z], male = []; for (const p of W.posti) { W.mondo.prepara(...p.tu); W.banco.verifica(p); if (!p.sodo || !ciSta(W.mondo, p)) male.push(p.nome) } W.mondo.prepara(...qui); ok('ogni bancone sta fuori da muri e terrazze', W.posti.length > 10 && !male.length, `${W.posti.length} rifugi ${male.join(', ')}`) }
  io.monete = 0; f.v.energia = 0.2; arriva(); ok('senza monete: il tè è offerto', L.voci[L.i].id === 'te' && L.voci[L.i].offerto); pronto(); preme('si'); vai(30, null, () => L.fase === 'menu'); ok('il tè scalda e non costa', io.monete === 0 && f.energia > 0.3 && f.v.caldo > 0.3); scegli('lavoro'); ok('porta i piatti', L.fase === 'lavoro')
  vai(20, () => corpo(L.V ? -Math.max(-17, Math.min(17, (L.V.a * 5 + L.V.w * 1.6) * 17)) : 0), () => L.fase === 'menu'); ok('il lavoretto paga', io.monete >= 13, `+${io.monete}`); scegli('esci'); vai(2)
  // brilli
  f.v.ebbro = 0.95; f.v.energia = 1; d.v = 9; let r = 0; vai(2, null, () => { r = Math.max(r, Math.abs(d.rollio)); return false }); ok('con tre bicchieri la vista ondeggia', r > 0.03, r.toFixed(3)); f.v.ebbro = 0; passo(); ok('sobri sta ferma', d.rollio === 0)
  // stanchi: voce una volta, freccia, corpo
  detti.length = 0; f.v.energia = 0.31; S.giro.vai(posto.tu[0] - 80, posto.tu[1] - 120, 0.4); f.passo(0.01, { v: 0 }); f.v.energia = 0.29; passo(); for (let k = 0; k < 6; k++) { d.v = 0; vai(1, null) } ok('la voce avvisa una volta sola', detti.filter((t) => /stanco/.test(t)).length === 1, detti.join(' / ')); ok('la freccia va al rifugio', V.affamato(S) && S.R.extra.guida.chiave === 'rifugio')
  { detti.length = 0; f.v.energia = 0.119; for (let k = 0; k < 5; k++) { d.v = 0; vai(1) } ok('a riserva dice quanto manca, una volta', detti.length === 1 && /metri|chilometri/.test(detti[0]), detti.join(' / ')); f.v.zaino = {}; f.v.tasca = true; f.v.energia = 0.0001; detti.length = 0; d.v = 4; vai(3); ok('la caramella in tasca dà un’altra occasione', f.energia > 0.1 && !f.v.tasca && !W.finale.attivo && detti.length === 1 && /caramella/.test(detti[0]), detti.join(' / ')) }
  // l'oste è una persona vera: le mani stanno sul bicchiere, sulla bottiglia e sul piatto
  { io.monete = 90; f.v.energia = 0.4; arriva(); const O = W.banco.oste, scade = performance.now() + limiteOste; while (!O.pronto && performance.now() < scade) { L.quando = 0; vai(0.1); disegna(); await new Promise((r) => setTimeout(r, 200)) } vai(1); ok('dietro al banco c’è una persona', !!O.pronto); const lontano = (q, x, y, z) => Math.hypot(q.x - x, q.y - y, q.z - z), passi = (sec, ogni) => {
      // Manteniamo il passo vero della scena, della festa e delle mani.
      // Su GPU software si può evitare il solo disegno mentre si campiona.
      const sc = __s.scena, render = sc.disegna
      if (soloPose && O.pronto) sc.disegna = () => {}
      try {
        for (let t = 0; t < sec; t += 1 / 60) {
          vai(0.01)
          S.R.extra.festa.prima = performance.now() - 1000 / 60
          disegna()
          ogni?.()
        }
      } finally { sc.disegna = render }
    }
    // adesso prima stappa, poi versa; e il bicchiere lo tiene per il manico, che sta a sette centimetri dal centro
    scegli('bombardino'); let a = 0, b = 0, filo = 0, n = 0; passi(2.3, () => { const g = O.cosa?.position; if (!g || !O.filo.visible) return; n++; a = Math.max(a, lontano(O.presa[0], g.x, g.y + 0.055, g.z)); b = Math.max(b, O.presa[1].distanceTo(O.impugna)); filo = Math.max(filo, Math.hypot(O.filo.position.x - g.x, O.filo.position.z - g.z)) }); ok('finché versa, una mano sta sul bicchiere e una sulla bottiglia', n > 20 && a < 0.085 && b < 0.05 && filo < 0.045, [a, b, filo].map((q) => (+q).toFixed(3)).join(' ')); vai(30, null, () => L.fase === 'menu')
    scegli('canederli'); passi(1); const k = O.cosa.position, c = O.presa.map((q) => Math.hypot(q.x - k.x, q.y - k.y, q.z - k.z)); ok('il piatto lo portano due mani', Math.max(...c) < 0.15 && Math.abs(c[0] - c[1]) < 0.02, c.map((q) => q.toFixed(3)).join(' ')); vai(30, null, () => L.fase === 'menu'); scegli('esci'); vai(2) }
  const base = { piega: 45, bustoAvanti: 28, braccia: { sopraS: [-0.5, -0.7, 0.4], sottoS: [-0.2, -0.3, 0.9], sopraD: [0.5, -0.7, 0.4], sottoD: [0.2, -0.3, 0.9] } }, q = f.posa({ ...base }, 0.016, 0.35); f.v.energia = 0.05; const q2 = f.posa({ ...base }, 0.016, 0.35); ok('la stanchezza si vede addosso', q2.bustoAvanti > q.bustoAvanti + 3 && q2.braccia.sopraS[1] < base.braccia.sopraS[1] - 0.1)
  // il finale, intero
  const luci = () => { const l = []; W.mondo.scena.traverse((o) => { if (o.isLight) l.push(+o.intensity.toFixed(4), o.color.getHexString()) }); return l.join() + W.scena.r.toneMappingExposure }, prima = luci()
  const C0 = W.scena.ap.cielo, h0 = C0.h, giorno = () => Math.abs(C0.h - h0) < 0.5 && !C0.lunaFissa, luce = () => `ore ${C0.h.toFixed(1)}, prima ${h0.toFixed(1)}`; const soleX = W.scena.ap.volta.material.uniforms.uSole.value.x; const muori = () => { io.monete = 100; f.v.zaino = {}; f.v.tasca = false; f.v.energia = 0.0001; f.sfinito = 0; S.giro.vai(posto.tu[0] - 150, posto.tu[1] - 160, 0.4); return vai(60, null, () => W.finale.attivo) }
  const attesa = muori(); ok('a zero c’è ancora tempo, poi fa notte', attesa > 15 && attesa < 40, `${attesa.toFixed(0)} s`); vai(8, null); disegna(); ok('di notte la luce è un’altra, i lupi ci sono', luci() !== prima && (W.finale.lupi?.lupi?.length ?? 0) >= 3 && vivo.padrone === 'finale', W.finale.lupi?.lupi?.length)
  { const tu = W.scena.tu; ok('disteso nella neve', tu.punti.petto.y < 0.45, tu.punti.petto.y.toFixed(2)); const G = tu.punti.ginocchia.map((g) => g.y); ok('le gambe poggiano, non restano per aria', Math.max(...G) < 0.2, G.map((y) => y.toFixed(2)).join(' ')); const L0 = W.finale.notte.controluce; ok('la luna sta dietro ai lupi', !!L0 && W.scena.ap.sole.position.clone().sub(W.scena.ap.sole.target.position).normalize().distanceTo(L0[0][1]) > 0.05) } { let arriva = 0; for (let k = 0; k < 60 && !arriva; k++) { vai(0.1, null); if (W.finale.lupi.lupi.filter((b) => b.stato === 'addosso').length >= 2) arriva = W.finale.t } ok('i lupi arrivano prima del titolo', arriva > 9 && arriva < 13, arriva.toFixed(1)); ok('il sangue sulla neve', !!W.finale.rosso?.parent || W.finale.t < 11.3 || W.finale.saltato) }
  const gia = W.finale.t
  const dura = gia + vai(14, null, () => !W.finale.attivo); ok('il finale dura una quindicina di secondi', dura > 12 && dura < 18, dura.toFixed(1)); vai(3, null, () => L.fase === 'menu'); const vicino = W.posti.reduce((a, c) => (Math.hypot(c.x - posto.tu[0] + 150, c.z - posto.tu[1] + 160) < Math.hypot(a.x - posto.tu[0] + 150, a.z - posto.tu[1] + 160) ? c : a))
  ok('ti svegli al rifugio più vicino', L.attiva && L.sveglio && L.posto === vicino && visto('fine', (q) => q.come === 'lupi'), L.posto?.nome); ok('un quinto delle monete, la forza torna', io.monete === 80 && f.energia > 0.5); ok('la luce torna com’era', giorno(), luce()); scegli('esci'); vai(2)
  muori(); vai(3); preme('si'); vai(3, null, () => !W.finale.attivo); ok('il finale si salta', !W.finale.attivo && giorno(), W.finale.attivo + ' ' + luce()); ok('e il sole torna al suo posto', !W.finale.notte.controluce && Math.abs(W.scena.ap.volta.material.uniforms.uSole.value.x - soleX) < 0.03); vai(3); L.attiva && (scegli('esci'), vai(2))
  io.sangue = false; muori(); vai(12); ok('senza sangue la neve resta bianca', W.finale.attivo && !W.finale.rosso?.parent); io.sangue = true; vai(8); L.attiva && (scegli('esci'), vai(2))
  // in tavola, e con le levette: le stesse cose
  for (const [guardia, F] of [['regular', 1], ['goofy', -1]]) {
    d.attrezzo = 'tavola'; d.guardia = guardia; io.monete = 60; f.v.zaino = {}; f.v.energia = 0.4; const T = () => W.scena.posaT.T.gruppo.position, tu = W.scena.tu; const dentro = arriva(); disegna()
    ok(`${guardia}: al banco la tavola è slacciata`, dentro && T().x > 0.8 && tu.punti.petto.y > 1.2 && tu.bastoni.every((b) => !b.visible), `${T().x.toFixed(2)} ${tu.punti.petto.y.toFixed(2)}`)
    const fianco = (g, q = {}) => corpo(0, { fianco: true, davanti: F > 0 ? 'S' : 'D', gambe: g, ...q }); vai(0.4, () => fianco(0)); const i = L.i; vai(0.8, () => fianco(-11)); ok(`${guardia}: di fianco si sceglie con punte e talloni`, L.i === (i + 1) % L.voci.length); vai(0.4, () => fianco(0))
    scegli('barretta'); vai(3, null, () => L.fase === 'menu'); scegli('esci'); vai(2); disegna(); ok(`${guardia}: si riparte con la tavola ai piedi`, !L.attiva && Math.abs(T().x) < 0.3 && d.v > 0, T().x.toFixed(2))
    const dietro = { braccia: { sopraS: [0.3 * F, -0.7, 0.4], sottoS: [0.4 * F, -0.3, 0.4], sopraD: [-0.6 * F, -0.7, -0.2 * F], sottoD: [-0.7 * F, -0.5, -0.2 * F] } }; S.giro.vai(posto.tu[0] + 25, posto.tu[1] + 25, 0.4); d.v = 7; vai(0.8, () => fianco(0, dietro)); const presa = !!W.zaino.ora; vai(1.1, () => fianco(0)); disegna(); const bocca = tu.punti.manine[1].distanceTo(tu.testa.position)
    ok(`${guardia}: mano alla schiena, e la merenda arriva alla bocca`, presa && bocca < 0.42, bocca.toFixed(2)); vai(6, null, () => !W.zaino.ora); muori(); vai(6.6); disegna(); ok(`${guardia}: anche in tavola si crolla nella neve`, W.finale.attivo && tu.punti.petto.y < 0.45 && T().x < -0.5, `${tu.punti.petto.y.toFixed(2)} ${T().x.toFixed(2)}`); vai(12, null, () => !W.finale.attivo); vai(3); L.attiva && (scegli('esci'), vai(2))
  }
  d.attrezzo = 'sci'; {
    io.monete = 60; f.v.energia = 0.4; arriva(); vai(0.5); const leva = (sterzo) => corpo(0, { leva: true, sterzo }), i = L.i, n = L.voci.length; vai(0.2, () => leva(0.9)); ok('la levetta scorre il menu', L.i === (i + 1) % n); vai(0.2, () => leva(0)); vai(0.2, () => leva(-0.9)); ok('anche all’indietro', L.i === i)
    const C = __s.comandi, premi = (k) => { C.premuti.clear(); C.lasciati.clear(); C.premuti.add(k); C.giu.add(k); C.leggi(d, 1 / 60); C.premuti.clear(); C.giu.delete(k); C.lasciati.add(k); C.leggi(d, 1 / 60); C.lasciati.clear() }; vai(0.3, () => leva(0)); const v = L.voci[L.i]; pronto(); premi('salto'); ok('il tasto del salto prende, e non si salta', L.fase === 'serve' && !d.aria && !d.vy, `${v.nome}: ${L.fase}`)
    const pasto = vai(30, null, () => L.fase === 'menu'); ok('finito il piatto si torna al menu', L.fase === 'menu', `${v.nome}, ${pasto.toFixed(1)} s`); io.monete = 0; L.carte(); scegli('lavoro'); ok('con la levetta si prende il vassoio', L.fase === 'lavoro', L.fase); vai(20, () => leva(L.V ? -Math.max(-1, Math.min(1, L.V.a * 5 + L.V.w * 1.6)) : 0), () => L.fase === 'menu'); ok('i piatti con la levetta', io.monete >= 13, `+${io.monete}`); scegli('esci'); vai(2)
  }
  // dove non deve esserci
  const fermo = (nome, metti, togli) => { f.v.energia = 0.4; metti(); const e = f.energia; for (let k = 0; k < 300; k++) V.vivi(S, 1 / 60, A, W.scena, io); ok(`niente fame ${nome}`, f.energia === e && document.body.classList.contains('senzaVita')); togli(); passo() }
  const G = S.R.extra.gare; fermo('in dimostrazione', () => { S.demo = true }, () => { S.demo = false }); fermo('nei primi passi', () => { S.passi = {} }, () => { S.passi = null }); const at = Object.getOwnPropertyDescriptor(G, 'attiva'); fermo('in gara', () => Object.defineProperty(G, 'attiva', { value: {}, configurable: true, writable: true }), () => Object.defineProperty(G, 'attiva', at ?? { value: null, configurable: true, writable: true }))
  f.v.energia = 0.42; A.salva(); await new Promise((r) => setTimeout(r, 400)); ok('salvata con il resto', Object.keys(localStorage).some((k) => { try { return Math.abs(JSON.parse(localStorage[k]).vita.energia - 0.42) < 0.01 } catch { return false } })); V.smetti(); ok('uscendo sparisce tutto', !vivo.padrone && !document.body.classList.contains('senzaVita') && !W.scena.tu.zaino?.visible)
}, attesaOste, process.env.SOLO_POSE === '1')

const strade = async (p) => { const N = await p.evaluate(() => __s.S.R.mondo.impianti.length); for (let i = 0; i < N; i++) await p.evaluate((i) => {
  const S = __s.S, d = S.d, W = vita(), L = W.locanda, G = S.R.extra.guida, f = W.fiato, imp = S.R.mondo.impianti[i]; window.T = window.T ?? { arrivi: 0, tempi: [], persi: [], monete: 0, min: 0 }
  L.sgombra(); d.caduta = null; G.chiave = null; G.campo = G.strada = G.corsa = null; S.giro.parti(imp); f.v.energia = 1; __s.io.monete = 0; for (let k = 0; k < 60 * 100 && !S.giro.salita; k++) passo(); T.monete += __s.io.monete; T.min += 100 / 60 // quante monete si trovano scendendo e basta
  L.sgombra(); W.zaino.lascia(); G.chiave = null; G.corsa = null; W.lontano = 0; d.caduta = null; S.giro.parti(imp); L.lasciato = null; L.dopo = 0; f.v.energia = 0.29; f.v.ebbro = 0; f.v.zaino = {}; __s.io.monete = 0; G.spento = false; let t = 0, dove = null
  for (; t < 60 * 330 && !dove; t++) { if (S.giro.salita) { passo(corpo(), 1 / 60); continue } if (t % 12 === 0) { G.guarda(d); if (t % 60 === 0) V.affamato(S) } passo(corpo()); const via = G.perso(1 / 60, d, { margine: d.dove?.margine ?? 0, frena: false, occupato: !!S.giro.salita || L.attiva }); if (via) S.giro.vai(...via); if (L.attiva) dove = L.posto.nome; if (W.finale.attivo) break }
  if (dove) { T.arrivi++; T.tempi.push(t / 60) } else T.persi.push(`${imp.nome}${W.finale.attivo ? ' (lupi)' : ''} → ${G.strada?.meta.nome ?? 'nessuna strada'}`); if (W.finale.attivo) W.finale.chiudi()
}, i)
  await p.evaluate((N) => ok('stanchi in cima: la freccia porta a un rifugio prima dei lupi', T.arrivi === N, `${T.arrivi}/${N}, in media ${(T.tempi.reduce((a, c) => a + c, 0) / Math.max(1, T.tempi.length)).toFixed(0)} s, il più lungo ${Math.max(...T.tempi).toFixed(0)} s${T.persi.length ? ' · ' + T.persi.join(', ') : ''}`), N); await p.evaluate(() => ok('scendendo si trovano monete', T.monete > 0, `${(T.monete / T.min).toFixed(1)} al minuto senza cercarle`))
}
await Promise.all([!solo || solo === 'rifugio' ? apri(rifugio) : 0, !solo || solo === 'strade' ? apri(strade) : 0]); await b.close(); fine()
