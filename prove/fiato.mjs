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
  const caso = dado(seme), io = { monete: 0 }, f = new Fiato(io), R = { soste: 0, morti: 0, prime: null, avvisi: 0, stanchi: 0, tempo: 0, spese: 0, lavori: 0, monete: 0, tavola: 0 }; f.suCambio = (l) => { if (l === 'bassa') R.avvisi++ }
  const P = { turista: { v: 7, m: 5, cade: 0.5, bada: 0.95, scorta: 1 }, sportivo: { v: 12, m: 9, cade: 0.25, bada: 0.9, scorta: 1 }, distratto: { v: 14, m: 7, cade: 0.7, bada: 0.25, scorta: 0 } }[tipo], nomi = ["Ratschingser Stub'n", 'Saxnerhütte', 'Kalcheralm', 'Waldhütte', 'Wasserfaller Alm']
  let t = 0, su = 0, giu = 150, verso = null, ultimo = false; const d = { v: P.v, spigolo: 25 }
  const sosta = () => {
    R.soste++; const casa = nomi[Math.floor(caso() * nomi.length)], giro = {}; let k = 0
    while (k++ < 7) { const V = menu(casa, { monete: io.monete, energia: f.energia, zaino: f.v.zaino, giro }), v = V.find((q) => q.id === 'esci' ? true : q.id === 'lavoro' ? io.monete < 14 : !q.caro && !q.pieno && (q.tipo !== 'zaino' ? f.energia < 0.8 && f.v.ebbro + q.gradi < 0.5 : f.energia > 0.75 && posti(f.v.zaino) < P.scorta)); if (!v || v.id === 'esci') break; if (v.id === 'lavoro') { giro.lavorato = true; io.monete += paga(2 + Math.floor(caso() * 4)); R.lavori++; t += 15; continue } if (v.offerto) giro.offerto = true; giro.preso = true; io.monete -= v.prezzo; R.spese += v.prezzo; t += 6; if (v.tipo === 'zaino') f.metti(v.id); else f.consuma(v.id, casa) }
    t += 5; R.tavola++; verso = null
  }
  while (t < ore * 3600) {
    t += DT; if (su > 0) { su -= DT; f.passo(DT, d, { salita: true }); if (su <= 0) giu = 110 + 130 * caso(); continue }
    giu -= DT; d.v = Math.min(P.v * (0.75 + 0.5 * caso()), f.tetto); d.caduta = caso() < P.cade / 60 * DT ? {} : null; d.raccolto = tipo === 'sportivo' && caso() < 0.3 ? 1 : 0; d.fresca = caso() < 0.12 ? 1 : 0; f.passo(DT, d); if (d.caduta) t += 4
    if (caso() < P.m / 60 * DT) { io.monete++; R.monete++ }
    if (f.livello === 'bassa' || f.livello === 'finita') { R.stanchi += DT; R.prime ??= t / 60; if (verso === null) verso = caso() < P.bada ? 25 + 95 * caso() : 1e9 }
    if (f.energia < 0.08 && verso > 40 && !ultimo) { ultimo = true; if (caso() < P.bada) verso = 15 + 30 * caso() } if (f.energia > 0.3) ultimo = false // quando ormai si va a passo d'uomo se ne accorge quasi chiunque
    if (verso !== null && (verso -= DT * Math.min(1, f.tetto / P.v)) <= 0) { sosta(); continue }
    if (f.energia < 0.12 && posti(f.v.zaino)) { const b = boccone(f.v.zaino, f.energia); f.togli(b); f.consuma(b); if (f.energia > 0.45) verso = null }
    if (f.sfinito > 24) { R.morti++; io.monete -= riscatto(io.monete); f.v.energia = 0.55; f.dai(0); t += 16; sosta(); giu = 120 }
    if (giu <= 0) su = 12
  }
  R.tempo = t / 60; R.finali = io.monete; return R
}
for (const [tipo, morti, ogni] of [['turista', [0, 0.35], [9, 24]], ['sportivo', [0, 0.5], [6, 18]], ['distratto', [1, 9], [7, 26]]]) {
  const G = Array.from({ length: 100 }, (_, i) => giornata(tipo, 77 + i * 991)), media = (n) => G.reduce((q, g) => q + g[n], 0) / G.length, s = media('tempo') / media('soste')
  ok(`due ore da ${tipo}`, media('morti') >= morti[0] && media('morti') <= morti[1] && s >= ogni[0] && s <= ogni[1] && media('stanchi') / 60 / media('tempo') < (tipo === 'distratto' ? 0.45 : 0.25) && G.every((g) => g.finali >= 0),
    `una sosta ogni ${s.toFixed(1)} min, stanco la prima volta a ${media('prime').toFixed(1)} min, ${media('morti').toFixed(2)} finali, ${(media('stanchi') / 60 / media('tempo') * 100).toFixed(0)}% del tempo stanco, ${media('avvisi').toFixed(1)} avvisi, ${media('lavori').toFixed(1)} lavoretti, monete ${media('monete').toFixed(0)} prese ${media('spese').toFixed(0)} spese`)
}
const fine = () => { console.log(righe.join('\n')); console.log(errori.length ? `\n${errori.length} cose non vanno: ${errori.join(', ')}` : '\ntutto bene'); process.exit(errori.length ? 1 : 0) }
if (solo === 'conti') fine()
