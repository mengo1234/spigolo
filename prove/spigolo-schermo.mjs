// Le stesse comparse, prima e dopo, su sette formati: foto, sovrapposizioni, testo tagliato, dita. Gira anche sulla versione vecchia, perché scrive nello stesso HTML di sempre
// (#avviso, #impresa, #dialogo, .cartello) e non chiede niente al codice nuovo. Il gioco è vero e sta fermo dietro: la montagna, le levette, la cartina sono quelle.
// Uso: PORTA=5424 USCITE=cartella node prove/spigolo-schermo.mjs prima|dopo   Facoltativi: VISTE=piedi,pc  SCENE=premio,dialogo  CHROME=…  ANGOLO=metal
// In USCITE: <fase>-<vista>-<scena>.png e <fase>-schermo.json. «dopo» esce con 1 se trova difetti, «prima» li elenca soltanto. Si carica una volta sola col telefono e una col computer: poi cambia solo il formato, a gioco acceso (il corpo per ultimo). ATTESA=secondi per il caricamento, di solito 90.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { figuraScelta } from '../src/figure.js'
import { OROLOGIO } from './orologio.js'
const FASE = process.argv[2] ?? 'dopo'; if (!['prima', 'dopo'].includes(FASE)) { console.log('serve «prima» o «dopo»'); process.exit(2) }
const PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'uscite/spigolo-schermo'; mkdirSync(USCITE, { recursive: true })
const VISTE = {
  piedi: { w: 412, h: 915, dita: true, modo: 'joystick' }, traverso: { w: 915, h: 412, dita: true, modo: 'joystick' }, piccolo: { w: 375, h: 667, dita: true, modo: 'joystick' },
  corpo: { w: 412, h: 915, dita: true, modo: 'corpo' }, corpotraverso: { w: 915, h: 412, dita: true, modo: 'corpo' }, pc: { w: 1280, h: 800, modo: 'joystick' }, largo: { w: 2560, h: 1080, modo: 'joystick' },
}
/** Una comparsa: che cosa si accende. `testi` sono frasi vere del gioco, più una tedesca lunga. */
const SCENE = {
  avviso: { avviso: ['occhio', 'Ammortizza con le ginocchia'] }, notizia: { avviso: ['info', 'Gli gnomi ti regalano 5 monete'] }, tedesco: { avviso: ['bene', 'Achtung, Lawinenwarnung im Skigebiet'] }, caduta: { avviso: ['caduta', 'Ghiaccio: frena prima!'] },
  premio: { premio: ['stella', 'Sfida del giorno! +30', 'Tre curve pulite di fila'] }, medaglia: { medaglia: true },
  obiettivo: { impresa: ['aiuto', 'Fumagalli 120 m', 0.6, ''], avviso: ['occhio', 'Attento agli ostacoli'], stelle: 3 },
  radio: { impresa: ['aiuto', 'Fumagalli 120 m', 0.3, 'male'], radio: ['Rag. Fumagalli', 'Sono qui in ferie, il gruppo è andato avanti. Più piano, per favore, non le sto dietro.', '#fff07a'], avviso: ['occhio', 'Attento agli ostacoli'] },
  gara: { gara: ['Gigante Racines', '48,3 s', '12/18', '−1,2 s', true], avviso: ['bene', 'Porta presa, sei in vantaggio'], stelle: 0 }, garadietro: { gara: ['Gigante Racines', '148,3 s', '12/18', '+2,4 s', false] },
  primipassi: { compito: 2 }, trick: { trick: true }, volo: { volo: ['STELLA ✓', true] }, cubo: { cubo: 'tazza' }, mezzo: { mezzo: true },
  stelle: { stelle: 3 }, capitolo: { cartello: ['La prima firma', 3, 60, 1] }, parla: { parla: true },
  banco: { banco: true }, zaino: { zaino: ['Canederli', 2] },
  fine: { cartello: ['Secondi, ma insieme', 2, 40] },
  dialogo: { riga: ['Rag. Fumagalli', 'Fumagalli, piacere. Sono qui in ferie, il gruppo è andato avanti.', '#fff07a'] },
  scelta: { riga: ['Maresciallo Cardamone', 'Ho visto tutto da sopra. Il quaderno, per favore.', '#9dbcff'], scelte: [['no', 'Lascialo andare', 'cuore'], ['si', 'È stato lui', 'pugno']] },
  lunga: { chiudi: true, riga: ['Direttrice Brandner', 'Ha due possibilità, e gliele dico una volta sola: mi ridà la giacca, il quaderno e le chiavi del gatto, e domattina fingiamo di non esserci mai visti, oppure firma qui sotto e da stasera ha un contratto e un lavoro.', '#ffb3c7'], scelte: [['no', 'Tenga la giacca', 'cuore'], ['si', 'Dove firmo?', 'pugno']] }, // con la X accesa: la frase non deve finirci sotto
  fila: { radio: ['Rag. Fumagalli', 'Più piano, per favore, non le sto dietro.', '#fff07a'], fila: true }, // la coda vera: vedi FILA
  tre: { riga: ['Marta', 'Mi hai fatto male, lo sai?', '#dfe9f5'], scelte: [['no', 'Levati', 'pugno'], ['si', 'Scusa', 'scusa'], ['parla', 'Che sarà mai', 'ride']] }, // le figure sono quelle vere di src/figure.js
}
const ACCENDI = (q) => {
  const $ = (s) => document.querySelector(s), S = __s.S; S.fase = 'pausa'
  const A = $('#avviso'), I = $('#impresa'), D = $('#dialogo'), R = $('#ricercato'); if (!I || !D) throw new Error('la regia non c’è ancora')
  const seg = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`, fig = q.figura
  document.querySelectorAll('.cartello').forEach((e) => e.remove()); document.body.classList.remove('dialogo'); A.className = ''; I.className = ''; D.className = ''; D.querySelector('.scelte').replaceChildren(); R?.classList.remove('su'); $('#trickCarta')?.classList.remove('su'); $('#trickOra')?.classList.remove('su', 'ok')
  const X = S.R.extra, C = $('#compito'), G = $('#garaBox'), T = $('#trickCarta'), O = $('#trickOra'), M = $('#guidaBox'); if (C) C.className = ''; G?.classList.remove('su'); M?.classList.remove('su'); if (X.giochi.cubi?.ho) X.giochi.cubi.posa(); $('#cuboBox')?.classList.remove('su')
  const uomo = '<svg viewBox="0 0 120 128"><circle cx="60" cy="18" r="12"/><path d="M60 41 L60 78"/><path d="M60 46 L38 42 L16 36"/><path d="M60 46 L82 42 L104 36"/><path d="M60 78 L38 92 L22 112"/><path d="M60 78 L82 92 L98 112"/></svg>'
  if (q.gara && G) { q.gara.slice(0, 4).forEach((t, i) => { G.children[i].textContent = t }); G.children[3].className = `dato ${q.gara[4] ? 'davanti' : 'dietro'}`; G.classList.add('su') }
  if (q.compito && C) { C.innerHTML = `${uomo}<b>Curva a sinistra</b><span class="punti">${'<i></i>'.repeat(6)}</span>`; for (let i = 0; i < q.compito; i++) C.lastChild.children[i].className = 'ok'; C.className = 'su' }
  if (q.trick && T) { T.innerHTML = `${uomo}<b>STELLA</b><small>Braccia larghe</small>`; T.classList.add('su') }
  if (q.volo && O) { O.textContent = q.volo[0]; O.classList.add('su', 'ok') }
  if (q.cubo && $('#cuboBox')) { const K = X.giochi.cubi; K.ho = { id: q.cubo, n: 3, t: 0 }; K.mostra(); K.ho = null }
  if (q.mezzo && M) { M.innerHTML = '<button type="button" class="forte">Sali <small>Gatto delle nevi</small></button><button type="button">Lama su</button>'; M.classList.add('su') }
  const B = $('#locanda'), Z = $('#sacca3'), L = $('#leve'), P = L?.querySelector('.t-parla'); B?.classList.remove('su'); Z?.classList.remove('su'); document.body.classList.remove('inLocanda', 'nelloZaino'); P?.removeAttribute('style')
  const K = $('#sci > .chiudi'); if (K) K.style.display = q.chiudi ? 'block' : ''
  if (q.parla && P) P.style.display = 'grid'
  if (q.banco && B) { document.body.classList.add('inLocanda'); B.querySelector('.giostra').innerHTML = [['Strudel', 4, ''], ['Canederli', 6, 'casa'], ['Speck', 14, 'caro']].map(([n, p, c], i) => `<div class="carta ${c}" style="transform:translateX(${(i - 1) * 74}%) scale(${i === 1 ? 1 : .72});opacity:${i === 1 ? 1 : .75};z-index:${i === 1 ? 5 : 4}"><div class="fig">${seg('moneta')}</div><b>${n}</b><span class="r"><span class="p">${seg('moneta')}${p}</span><span class="f"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 1L4 14h6l-1 9 11-14h-7z"/></svg></span></span></div>`).join(''); B.classList.add('su') }
  if (q.zaino && Z) { document.body.classList.add('nelloZaino'); Z.querySelector('.che b').textContent = q.zaino[0]; Z.querySelector('.che .r').innerHTML = `<span>×${q.zaino[1]}</span>`; Z.querySelector('.si span').textContent = 'Mangio'; Z.classList.add('su') }
  if (q.avviso) { A.textContent = q.avviso[1]; A.className = `su ${q.avviso[0]}` }
  if (q.premio) { A.innerHTML = `${seg(q.premio[0])}<small></small><span></span>`; A.children[1].textContent = q.premio[1]; A.children[2].textContent = q.premio[2]; A.className = 'su premio' }
  if (q.medaglia) { A.innerHTML = `<span class="disco-m">${seg('coppa')}</span><span class="m-nome">Argento!</span><span class="m-tempo">48,3 s</span><span class="m-sotto"><span>Porte 17/18</span><span class="nuovo">Record!</span><span class="manca">Oro a 1,2 s</span></span><span class="m-ancora">Mano su: ancora</span>`; A.className = 'su medaglia argento' }
  if (q.impresa) { I.firstElementChild.outerHTML = fig; I.querySelector('b').textContent = q.impresa[1]; I.querySelector('.quanto i').style.setProperty('--k', q.impresa[2]); I.className = `su ${q.impresa[3]}` }
  if (q.stelle && R) { R.classList.add('su'); [...R.children].forEach((e, i) => e.classList.toggle('si', i < q.stelle)) }
  const r = q.radio ?? q.riga; if (r) { const L = D.querySelector('.riga'); L.style.setProperty('--tinta', r[2]); L.children[0].textContent = r[0]; L.children[1].textContent = r[1]; D.className = q.radio ? 'su radio' : `su scena${q.scelte ? ' conScelta' : ''}`; if (!q.radio) document.body.classList.add('dialogo') }
  if (q.scelte) D.querySelector('.scelte').append(...q.scelte.map(([c, t, , disegno], i) => { const b = document.createElement('button'); b.className = c; b.innerHTML = `<i>${disegno}</i>`; b.append(t); if (!i) b.firstChild.style.setProperty('--k', .6); return b }))
  if (q.cartello) { const c = document.createElement('div'); c.className = `cartello${q.cartello[3] ? ' capitolo' : ''}`; c.innerHTML = `<small>${q.cartello[3] ? 'Capitolo primo finito' : 'Missione fatta'}</small><b></b><span class="st">${'★'.repeat(q.cartello[1])}<i>${'★'.repeat(3 - q.cartello[1])}</i></span><span class="mo">+${q.cartello[2]}${seg('moneta')}<em>+ vestito nuovo</em></span>`; c.children[1].textContent = q.cartello[0]; D.parentNode.append(c); c.getAnimations().forEach((a) => { a.currentTime = 1500; a.pause() }) }
}
/** Si misura a schermo fermo: a sette fotogrammi al secondo una dissolvenza di un quarto di secondo dura più di mezzo, e la prova vedeva cose che la foto subito dopo non aveva. */
const quieta = async (p) => { await new Promise((r) => setTimeout(r, 480)); await p.evaluate(async () => { const quadro = () => new Promise((r) => requestAnimationFrame(r)); for (let i = 0; i < 3; i++) await quadro(); const L = document.getAnimations().filter((a) => a instanceof CSSTransition || a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime) && a.effect.getComputedTiming().endTime < 1000); await Promise.race([Promise.allSettled(L.map((a) => a.finished)), new Promise((r) => setTimeout(r, 3000))]); await quadro() }) }
/** Due avvisi a un quarto di secondo mentre qualcuno parla, chiesti al gioco con la sua funzione. Il primo resta, il premio aspetta che la voce finisca e poi arriva. Tre foto. */
async function fila(p, v, foto) {
  const vede = () => p.evaluate(() => { const A = document.querySelector('#avviso'); return A.classList.contains('su') ? A.textContent : '' }), dorme = (ms) => new Promise((r) => setTimeout(r, ms)), guai = [], misure = []
  const passo = async (n, giusto, che) => { const t = await vede(), q = await p.evaluate(MISURA); misure.push(q); await foto(`fila${n}`); if (!giusto(t)) guai.push(`avvisi in fila, ${che}: si legge «${t}»`); guai.push(...q.urti, ...q.tagli) }
  await p.evaluate(() => __s.avviso('Attento agli ostacoli', 'occhio', 2200)); await dorme(250); await p.evaluate(() => __s.avviso('Tre curve pulite di fila', '', 2200, { premio: 'stella', sopra: 'Sfida del giorno! +30' })); await dorme(500)
  await passo(1, (t) => t.includes('ostacoli'), 'il primo deve restare'); await dorme(2300); await passo(2, (t) => !t, 'finché parla il premio aspetta')
  await p.evaluate(() => { document.querySelector('#dialogo').className = '' }); await dorme(700); await passo(3, (t) => t.includes('curve'), 'finita la voce arriva il premio')
  await p.waitForFunction(() => !document.querySelector('#avviso').classList.contains('su'), { timeout: 6000, polling: 100 }).catch(() => guai.push('avvisi in fila: il premio non se ne va')); return { ...misure[0], guai }
}
/** Un dialogo vero della storia, col viso di chi parla e la frase sotto: la camera, la luce e il velo sono quelli del gioco. */
async function vero(p, v, E) {
  const ok = await p.evaluate(async () => { const S = __s.S, H = S.R.extra.vivi.H, url = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.includes('/src/trama.js')).pop() ?? '/src/trama.js', { MISSIONI } = await import(url), m = MISSIONI.find((q) => q.id === 'brodo'), t = m.tappe.find((t) => t.scena); S.d.v = 0; H.interrompi?.(); H.comparse.length = 0; H.apri(t.scena.filter((b) => Array.isArray(b)), H.storia.cast(t.chi ?? [m.chi], t.posa), {}, () => {}); return !!H.dialogo })
  const visto = ok && await p.waitForFunction(() => { const X = __s.S.R.extra.vivi, o = X.regia.montaggio?.ora, D = X.H.dialogo; return D && o?.piano === 'primo' && o.chi !== 'tu' && X.compagnia.attori.get(D.persone[o.chi]?.chi.id)?.pronto && document.querySelector('#dialogo.scena .riga span')?.textContent }, { timeout: 45000, polling: 100 }).then(() => true, () => false)
  if (visto) await new Promise((r) => setTimeout(r, 500)); await p.screenshot({ path: `${USCITE}/${FASE}-${v}-vero.png` }); await p.evaluate(() => __s.S.R.extra.vivi.H.interrompi?.()); if (!visto) { difetti++; E.errori.push('il dialogo vero non parte') } console.log(`${visto ? 'ok ' : 'NO '} ${v} dialogo vero`)
}
/** Dentro la pagina: i rettangoli di quello che si vede, chi si tocca, chi è tagliato, chi è troppo piccolo per un dito. */
const MISURA = () => {
  const COSE = ['#avviso', '#impresa', '#dialogo .riga', '#dialogo .scelte button', '.cartello', '#garaBox', '#compito', '#trickCarta', '#trickOra', '#guidaBox', '#cuboBox', '#ricercato', '#locanda .fai button', '#locanda .giostra .carta[style*="scale(1)"]', '#sacca3 .che b', '#sacca3 .fai button', '#minimappa', '#nomePista', '.tachimetro', '.pillole > span', '#fps', '#armaBox', '#sci > .chiudi', '#leve .tasto', '#leve .l-sin', '.peso', '.piega', '#specchio'], MIE = COSE.slice(0, 16), W = innerWidth, H = innerHeight, L = [], tagli = [], dita = []
  const vede = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || !e.checkVisibility({ visibilityProperty: true })) return false; let o = 1; for (let q = e; q; q = q.parentElement) o *= +getComputedStyle(q).opacity; return o > .1 }
  for (const s of COSE) for (const e of document.querySelectorAll(s)) if (vede(e)) { const r = e.getBoundingClientRect(); L.push({ s, e, mia: MIE.includes(s), nome: s === '#leve .tasto' ? `.${e.className.split(' ')[1]}` : s === '#dialogo .scelte button' ? `scelta ${e.textContent}` : s, r: [r.left, r.top, r.right, r.bottom].map(Math.round) }) }
  const urti = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j]; if (!A.mia && !B.mia || A.e.contains(B.e) || B.e.contains(A.e)) continue; const x = Math.min(A.r[2], B.r[2]) - Math.max(A.r[0], B.r[0]), y = Math.min(A.r[3], B.r[3]) - Math.max(A.r[1], B.r[1]); if (x > 2 && y > 2) urti.push(`${A.nome} × ${B.nome} (${x}×${y})`) }
  for (const q of L.filter((q) => q.mia)) { if (q.r[0] < -1 || q.r[1] < -1 || q.r[2] > W + 1 || q.r[3] > H + 1) tagli.push(`${q.nome} esce dallo schermo ${q.r}`); for (const e of [q.e, ...q.e.querySelectorAll('b, span, small')]) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e, '::before').position !== 'absolute' /* l'alone sfumato dietro la frase sporge apposta: il testo lo guarda la riga qui sotto */ && getComputedStyle(e).display !== 'inline' && !e.matches('.quanto')) tagli.push(`${q.nome}: «${e.textContent.slice(0, 30)}» ${e.scrollWidth} in ${e.clientWidth}`)
    const T = document.createRange(); T.selectNodeContents(q.e); for (const r of T.getClientRects()) if (r.width > 1 && (r.left < q.r[0] - 3 || r.right > q.r[2] + 3)) { tagli.push(`${q.nome}: il testo esce dalla lastra`); break } }
  for (const e of document.querySelectorAll('#dialogo .scelte button')) { const r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) < 44) dita.push(`${e.textContent} ${Math.round(r.width)}×${Math.round(r.height)}`) }
  let area = 0; const N = 6, g = L.filter((q) => q.mia); for (let y = 0; y < H; y += N) for (let x = 0; x < W; x += N) if (g.some((q) => x >= q.r[0] && x < q.r[2] && y >= q.r[1] && y < q.r[3])) area += N * N
  return { coperto: +(area / W / H * 100).toFixed(1), urti, tagli: [...new Set(tagli)], dita, cose: L.map((q) => `${q.nome} ${q.r}`) }
}
for (const q of Object.values(SCENE)) { q.figura = figuraScelta('aiuto'); q.scelte = q.scelte?.map((s) => [...s, figuraScelta(s[2])]) }
const LENTO = !!process.env.LENTO // macchina senza scheda grafica: arrivati in pista la montagna non si disegna più. Le scritte, le misure e i tempi sono gli stessi; il dialogo vero, che chiede la camera, resta fuori
const quali = process.env.VISTE?.split(',') ?? Object.keys(VISTE), scene = process.env.SCENE?.split(',') ?? [...(LENTO ? [] : ['vero']), ...Object.keys(SCENE)], esiti = {}; let difetti = 0
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', ...(LENTO ? ['--enable-unsafe-swiftshader'] : []), `--use-angle=${LENTO ? 'swiftshader' : process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const ATTESE = [['avviso', '#avviso'], ['premio', '#avviso'], ['medaglia', '#avviso'], ['radio', '#dialogo'], ['riga', '#dialogo'], ['scelte', 'scelta'], ['cartello', '.cartello'], ['gara', '#garaBox'], ['compito', '#compito'], ['trick', '#trickCarta'], ['volo', '#trickOra'], ['cubo', '#cuboBox'], ['mezzo', '#guidaBox'], ['stelle', '#ricercato'], ['parla', '.t-parla'], ['banco', '#locanda'], ['zaino', '#sacca3'], ['chiudi', '#sci > .chiudi']] // quello che deve esserci: una foto vuota è un difetto
const ATTESA = +(process.env.ATTESA ?? 90) * 1000, t0 = Date.now(), dopo = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`
async function gruppo(viste) {
  const { w, h, dita = false } = VISTE[viste[0]], c = await b.createBrowserContext(), p = await c.newPage(), errori = []; let ora = viste[0]; for (const v of viste) esiti[v] = { errori: [] }; p.on('pageerror', (e) => { errori.push(e.message); esiti[ora].errori.push(e.message) })
  try {
    await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita }); await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240 }))); await p.evaluateOnNewDocument(OROLOGIO)
    await p.goto(`http://127.0.0.1:${PORTA}/`, { timeout: ATTESA }); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: ATTESA, polling: 250 }); console.log(`    ${ora}: copertina a ${dopo()}`); await p.evaluate('__s.scena.scala = .5; __s.scena.dimensiona(); __s.scena.bloccaQualita = true')
    if (dita) await p.tap('#aperta'); else { await p.keyboard.press('ArrowDown'); await p.click('#aperta') }
    await p.waitForFunction('window.__s && __s.S?.fase === "scia"', { timeout: ATTESA, polling: 250 }); console.log(`    ${ora}: in pista a ${dopo()}`)
    if (LENTO) await p.evaluate(() => { __s.scena.ritrae = () => {} })
    await p.evaluate(() => { const S = __s.S; S.passi = null; S.R.extra.gare.tregua = 900; const g = S.R.extra.gare.lista[0], P = S.R.extra.gare.posto(g, 60); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); S.d.v = 9; corri(1.5) })
    await p.waitForFunction('document.getElementById("dialogo") && document.getElementById("impresa")', { timeout: 20000, polling: 250 })
    for (const v of viste) {
      ora = v; const V = VISTE[v], E = esiti[v]; await p.evaluate(() => { __s.S.fase = 'scia' }); /* in pausa il quadro, cambiando formato, restava nero */ await p.setViewport({ width: V.w, height: V.h, hasTouch: dita, isMobile: dita }); await new Promise((r) => setTimeout(r, 700))
      if (V.modo === 'corpo') await p.evaluate(() => { document.body.classList.remove('leva'); document.body.dataset.leva = 'tocco' }) // senza fotocamera: le misure sono quelle del corpo
      if (['pc', 'piedi'].includes(v) && scene.includes('vero')) await vero(p, v, E)
      for (const n of scene) { if (n === 'vero') continue
        if (n === 'fila') { await p.evaluate(ACCENDI, SCENE[n]); await quieta(p); const q = E[n] = await fila(p, v, (x) => p.screenshot({ path: `${USCITE}/${FASE}-${v}-${x}.png` })); difetti += q.guai.length; console.log(`${q.guai.length ? 'NO ' : 'ok '} ${v} fila${q.guai.length ? `\n     ${q.guai.join('\n     ')}` : ''}`); continue }
        await p.evaluate(ACCENDI, SCENE[n]); await quieta(p); let q = E[n] = await p.evaluate(MISURA); const manca = () => ATTESE.filter(([k, s]) => SCENE[n][k] && (k !== 'parla' || dita && V.modo === 'joystick') && !q.cose.some((x) => x.startsWith(s))).map(([, s]) => s); if (manca().length) { await p.evaluate(ACCENDI, SCENE[n]); await quieta(p); q = E[n] = await p.evaluate(MISURA) } await p.screenshot({ path: `${USCITE}/${FASE}-${v}-${n}.png` })
        const guai = [...manca().map((s) => `${s} non si vede`), ...q.urti, ...q.tagli, ...q.dita.map((x) => `piccolo per il dito: ${x}`)]; difetti += guai.length; console.log(`${guai.length ? 'NO ' : 'ok '} ${v} ${n} · copre ${q.coperto}%${guai.length ? `\n     ${guai.join('\n     ')}` : ''}`)
      }
    }
  } catch (e) { const m = String(e.message).split('\n')[0]; errori.push(m); esiti[ora].errori.push(m); await p.screenshot({ path: `${USCITE}/${FASE}-${ora}-guasto.png` }).catch(() => {}) }
  difetti += errori.length; if (errori.length) console.log(`NO  ${ora} a ${dopo()}: ${errori.join(' | ')}`); await c.close()
}
const corpoUltimo = (L) => L.sort((a, b) => (VISTE[a].modo === 'corpo') - (VISTE[b].modo === 'corpo')); for (const L of [quali.filter((v) => VISTE[v].dita), quali.filter((v) => !VISTE[v].dita)]) if (L.length) await gruppo(corpoUltimo(L))
await b.close(); const media = (k) => { const L = Object.values(esiti).flatMap((e) => Object.entries(e).filter(([n]) => n !== 'errori').map(([, q]) => q[k])); return L.length ? (L.reduce((a, x) => a + (x.length ?? x), 0) / (k === 'coperto' ? L.length : 1)).toFixed(1) : '–' }
writeFileSync(`${USCITE}/${FASE}-schermo.json`, JSON.stringify({ fase: FASE, difetti, coperto: media('coperto'), urti: media('urti'), tagli: media('tagli'), esiti }, null, 1))
console.log(`${FASE}: ${difetti} difetti · copre in media ${media('coperto')}% · sovrapposizioni ${media('urti')} · tagli ${media('tagli')}`); process.exit(FASE === 'dopo' && difetti ? 1 : 0)
