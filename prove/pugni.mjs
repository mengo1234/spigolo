// Le botte a piedi: il pugno si ferma sulla pelle, i piedi non scivolano, chi le prende reagisce e cade ogni volta a modo suo, i bambini mai, e chi risponde ti colpisce davvero.
// Uso: node prove/pugni.mjs · PORTA=5410 · CHROME e ANGOLO come le altre prove
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'

let male = 0; const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${cosa} ${typeof dati === 'string' ? dati : JSON.stringify(dati)}`) }
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding'] })
const p = await browser.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); await p.setViewport({ width: 500, height: 300 }); await p.evaluateOnNewDocument((io) => { localStorage.setItem('spigolo', JSON.stringify(io)) }, { modo: 'joystick', scelto: true, pratico: true, qualita: 'leggera', attrezzo: 'sci' }); await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`)
await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 180000, polling: 200 }); await p.evaluate('__s.scena.scala = .3; __s.scena.dimensiona(); __s.scena.bloccaQualita = true'); await p.click('#aperta'); await p.waitForFunction('__s.S?.fase === "scia"', { timeout: 180000, polling: 200 })
const ev = (f, ...a) => p.evaluate(f, ...a)
await ev(() => {
  const S = (window.S = __s.S), X = (window.X = S.R.extra); window.I = X.inGiro; padFinto(); X.vivi.H.basta = true; X.azione.carabinieri.reato = X.azione.carabinieri.caccia.reato = () => {} /* la seconda la chiama la pattuglia di ronda */ // qui si provano le botte, non l'arresto
  const g = X.gare.lista[0], P = X.gare.posto(g, 120); X.gare.tregua = 1e4; S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz) + 1.4); S.d.v = 0; corri(0.6, (d) => { d.trattieni = true }); __pad.premi(13); corri(0.05); __pad.premi(13, false); corri(6, () => I.P.attivo); corri(0.5)
  /** Uno davanti, a `l` metri. */ window.davanti = (k, l = 1.3, bimbo = false) => { const G = S.gente, d = S.d; X.azione.azzera(); for (const v of [...I.pugni.lotta.vivi]) if (v.n) { v.n.x += 60 } I.pugni.azzera(); I.pugni.lotta.azzera(); const L = G.lista.filter((n) => (bimbo || !n.bimbo) && !n.tavola && !n.servizio && n.ruolo !== 'allievo' && n.ruolo !== 'maestro' && !n.azione && !n.lotta && Math.hypot(n.x - d.x, n.z - d.z) > 5), n = L[k % L.length], a = I.P.yaw; for (const q of G.lista) if (q !== n && Math.hypot(q.x - d.x, q.z - d.z) < 9) q.vivo = false; if (!n.q) { n.q = G.percorsi[0]; n.qi = 0; n.s = 40 } n.vivo = true; n.g.visible = true; G.fermati(n, d.x + Math.sin(a) * l, d.z - Math.cos(a) * l, -a, 'guarda'); return n }
  /** I tuoi piedi, un quadro alla volta. scivola: quanto si sposta uno che resta appoggiato. scatta: quanto fa, mentre sei in piedi, nel quadro in cui si posa o si stacca. passi: quante volte uno si alza mentre incassi. */
  window.suiPiedi = (dove) => {
    const tu = I.pugni.lotta.tu, era = [{}, {}], R = { scivola: 0, scatta: 0, passi: 0, piantati: 0, quando: null }
    R.guarda = () => { for (const i of [0, 1]) { const f = I.P.passi.p[i], e = era[i], q = e.x === undefined ? 0 : Math.hypot(f.x - e.x, f.z - e.z); if (!tu.giu && f.giu !== e.giu) R.scatta = Math.max(R.scatta, q); if (f.giu && e.giu) { if (tu.attivo) R.piantati++; if (q > R.scivola) { R.scivola = q; R.quando = dove?.() } } if (e.giu && !f.giu && tu.attivo && !tu.giu) R.passi++; e.x = f.x; e.z = f.z; e.giu = f.giu } }
    return R
  }
  window.tuo = (n) => { const w = [...S.gente.corpi.pronti.keys()].includes(n); return !!n.corpoVero || w }
})
const aspetta = async (k) => { for (let i = 0; i < 80; i++) { if (await ev((k) => { if (!window.N || N.k !== k) { window.N = { k, n: davanti(k) } } N.n.t = 0; const d = S.d, a = I.P.yaw; S.gente.fermati(N.n, d.x + Math.sin(a) * 1.3, d.z - Math.cos(a) * 1.3, -a, 'guarda'); corri(0.05); return !!(N.n.corpoVero && N.n.corpoVero.mix >= 1) }, k)) return true; await new Promise((r) => setTimeout(r, 120)) } return false }

const esiti = []
// sei giri; come si cade lo decide il caso, e se finora ne sono usciti meno di tre modi se ne fa qualcuno in più
const modi = () => new Set(esiti.map((e) => e.come).filter(Boolean)).size
for (let giro = 0; giro < 6 || (giro < 12 && modi() < 3); giro++) {
  if (!(await aspetta(giro < 6 ? giro : giro + 20))) { ok(`giro ${giro}: c'è un corpo vero davanti`, false); continue }
  esiti.push(await ev(() => {
    const n = N.n, U = I.pugni, F = I.P.F, d = S.d, R = { colpi: [], fasi: [], scivola: 0, dentro: 0, ms: 0 }, piedi = suiPiedi(() => [+U.u.toFixed(2), U.C.che, !!U.affondo, U.lotta.tu.attivo, U.lotta.tu.R.fase, +d.v.toFixed(1), n.lotta?.R.fase]); let passi = 0
    const guarda = () => {
      piedi.guarda()
      const v = U.chi?.v; if (U.u < U.C.M.fine && v && !v.morto && U.dato) { const T = U.bersaglio(), q = v.punto(U.C.dove, {}), dx = q.x - d.x, dz = q.z - d.z, c = Math.cos(d.rotta), s = Math.sin(d.rotta), P = [dx * c + dz * s, q.y - I.P.ora.quota, -(dx * s - dz * c)]; for (const i of U.C.mano === 2 ? [0, 1] : [U.C.mano]) { const m = F.m[i], l = Math.hypot(m[0] - P[0], m[1] - P[1], m[2] - P[2]); if (U.era !== U.C) { U.era = U.C; R.colpi.push([U.C.che, +l.toFixed(3)]) } R.dentro = Math.max(R.dentro, 0.11 - l) } }
      const f = n.lotta?.R.fase; if (f && R.fasi.at(-1) !== f) R.fasi.push(f)
    }
    for (let k = 0; k < 6 && !n.lotta?.R.giu; k++) { U.comando({ che: 'spara', giu: true }); corri(0.62, () => { guarda(); return false }) }
    R.stato = [U.puo, U.mirato()?.o === n, U.lotta.tu.attivo, X.azione.carabinieri.arresto ? 'arresto' : '', n.azione?.fa]; const v = n.lotta; R.giu = !!v?.R.giu; R.come = v?.R.come; const t = performance.now(); corri(14, () => { passi++; guarda(); return !n.lotta || (R.giu && !n.lotta.R.giu) }); R.ms = (performance.now() - t) / passi; R.su = !n.lotta || !n.lotta.R.giu; R.dopo = n.lotta?.R.fase ?? 'via'; R.nan = !!v?.R.A?.p.some?.(Number.isNaN); R.scivola = piedi.scivola; R.quando = piedi.quando; return R
  }))
}
for (const e of esiti) console.log('   ', JSON.stringify(e))
const colpi = esiti.flatMap((e) => e.colpi)
ok('i pugni arrivano', colpi.length >= 12, colpi.length)
ok('la mano si ferma sulla pelle: né a vuoto né dentro', colpi.every(([, l]) => l < 0.45) && esiti.every((e) => e.dentro < 0.03), esiti.map((e) => +e.dentro.toFixed(3)))
ok('i colpi cambiano', new Set(colpi.map(([c]) => c)).size >= 3, [...new Set(colpi.map(([c]) => c))])
ok('il piede piantato non scivola', esiti.every((e) => e.scivola < 0.05), esiti.map((e) => +e.scivola.toFixed(3)))
ok('chi le prende prima barcolla, poi cede', esiti.every((e) => e.fasi.includes('preso')) && esiti.slice(0, 6).filter((e) => e.giu).length >= 4, esiti.map((e) => e.giu))
ok('non si cade sempre uguale', modi() >= 3, esiti.map((e) => e.come))
ok('ci si rialza', esiti.every((e) => e.su), esiti.map((e) => e.dopo)); ok('i corpi restano sani', esiti.every((e) => !e.nan))

if (await aspetta(7)) {
  const r = await ev(() => { const n = N.n, U = I.pugni, S0 = X.azione.sangue, R = { macchie: S0.k, calci: 0, colpi: 0 }; let v = null, dopo = 0; for (let k = 0; k < 40 && !v?.R.morto; k++) { U.comando({ che: 'spara', giu: true }); corri(0.7); R.colpi++; if (U.C.che === 'calcio' && U.dato) R.calci++; v = n.lotta ?? v } R.morto = !!v?.R.morto; R.viso = v?.botte?.viso; R.testa = v?.capo && [!!v.capo.senza || v.o.teste?.[0].children.length < 2, !!v.capo.nuda, !!v.o.maglie[2]?.visible, v.o.spec.chioma ?? '']; R.sfuse = I.P.M.persone?.sfuse?.tutte.filter((q) => /casco|mascherina|lana/.test(q.tipo)).length ?? -1; R.pelle = v?.botte?.pelle.ferite.posti.filter((q) => q.w).length; corri(25, () => { const d = S.d; d.trattieni = true }); R.resta = n.lotta === v && v.R.giu && v.R.morto; R.macchie = S0.k - R.macchie; const p = v.punto('testa', {}), a = v.punto('pancia', {}); R.alto = +(Math.max(p.y - I.P.M.altezza(p.x, p.z), a.y - I.P.M.altezza(a.x, a.z))).toFixed(2); R.usati = S.gente.corpi.usati; return R })
  ok('chi continua a prenderne a terra non si rialza più', r.morto && r.resta && r.calci >= 1 && r.alto < 0.45, r); ok('il sangue: viso, neve', r.pelle > 0 && r.macchie > 2, [r.pelle, r.macchie]); ok('se il viso ne ha prese tante la mascherina è volata, e resta sulla neve', (r.viso < 3 || !!r.testa?.[0]) && r.sfuse > 0, [r.viso, r.testa, r.sfuse]) /* i colpi ora vanno dove toccano: chi ne prende al corpo la tiene */; ok('dopo c’è posto per un altro', await aspetta(8))
} else ok('c’è chi prende le botte fino in fondo', false)

const bimbi = await ev(() => { const out = []; for (const che of ['bimbo', 'allievo', 'maestro']) { const n = davanti(3), era = [n.bimbo, n.ruolo]; if (che === 'bimbo') n.bimbo = true; else n.ruolo = che; corri(0.1); for (let k = 0; k < 4; k++) { I.pugni.comando({ che: 'spara', giu: true }); corri(0.6) } out.push([che, !!n.lotta, n.azione?.fa ?? null]);[n.bimbo, n.ruolo] = era } return out })
ok('bambini, allievi e maestri: mai', bimbi.every(([, l, a]) => !l && a === null), bimbi)

if (await aspetta(9)) {
  const r = await ev(() => { const n = N.n, U = I.pugni, L = U.lotta; U.comando({ che: 'spara', giu: true }); corri(0.4); const v = n.lotta, R = v.R; R.I.coraggio = 1; R.vita = R.pieno = 5; L.tu.R.vita = L.tu.R.pieno; let presi = 0, giu = false; const piedi = suiPiedi(() => [L.tu.attivo, L.tu.R.fase, !!L.tu.finito, !!U.affondo]), era = L.tu.prende.bind(L.tu); L.tu.prende = (...a) => { presi++; return era(...a) }; for (let i = 0; i < 40 && !giu; i++) { if (R.fase !== 'affronta') R.va('affronta', 30); R.f = 0; corri(0.5, () => { piedi.guarda(); giu ||= !!L.tu.giu; return giu }) } corri(12, () => { piedi.guarda(); return !L.tu.giu && !L.tu.attivo }); const su = !L.tu.giu; L.tu.prende = era; v.via?.(); corri(1, () => { piedi.guarda() }); const x = S.d.x, z = S.d.z; __pad.axes[1] = -1; corri(1.5); __pad.axes[1] = 0; return { presi, giu, su, cammina: Math.hypot(S.d.x - x, S.d.z - z), attivo: I.P.attivo, piedi } })
  ok('chi risponde ti colpisce, a forza di botte vai giù, ti rialzi e cammini', r.presi > 1 && r.giu && r.su && r.cammina > 1 && r.attivo, r)
  ok('chi incassa non scivola: il piede a terra sta fermo, e per spostarsi si alza', r.piedi.scivola < 0.05 && r.piedi.piantati > 30 && r.piedi.passi > 0, r.piedi); ok('quando si posa o si stacca il piede non fa scatti', r.piedi.scatta < 0.1, +r.piedi.scatta.toFixed(3))
} else ok('c’è chi risponde', false)
ok('nessun errore', !errori.length, errori.slice(0, 3).join(' | ')); await browser.close(); console.log(male ? `${male} da sistemare` : 'tutto a posto'); process.exit(male ? 1 : 0)
