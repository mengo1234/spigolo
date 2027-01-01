// node prove/risposte-corpo.mjs — il corpo che risponde ai tasti (src/risposte-corpo.js) e i tasti che non restano incastrati (src/comandi.js). Senza schermo, pochi secondi.
import { Risposte } from '../src/risposte-corpo.js'
let male = 0; const ok = (c, si, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${c} ${typeof d === 'string' ? d : JSON.stringify(d)}`) }
const B = { sopraS: [-0.5, -0.74, 0.42], sottoS: [-0.12, -0.2, 0.97], sopraD: [0.5, -0.74, 0.42], sottoD: [0.12, -0.2, 0.97] }, d = { attrezzo: 'sci' }
const mano = (q, l) => [0, 1, 2].map((i) => q['sopra' + l][i] * 0.29 + q['sotto' + l][i] * 0.26), lungo = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]))
const posa = (R) => { const p = { braccia: B, bustoAvanti: 28 }; R.vesti(p, d); return p }, mani = (R) => { const p = posa(R); return [mano(p.braccia, 'S'), mano(p.braccia, 'D')] }
/** Il copione: [secondo, tasto premuto o -tasto lasciato o 'via']. Torna la strada delle mani e quanto cambia la velocità da un quadro all'altro. */
const recita = (hz, C, dura = 3) => {
  const R = new Risposte(), L = [...C], via = []; let prima = mani(R), v0 = [[0, 0, 0], [0, 0, 0]], picco = 0, scatto = 0, primo = null, testa = 0, tp = 0
  for (let t = 0; t < dura; t += 1 / hz) { while (L.length && L[0][0] <= t + 1e-9) { const [, k] = L.shift(); if (k === 'via') R.via(); else if (k[0] === '-') R.lascia(k.slice(1)); else R.premi(k) }
    R.passo(1 / hz); const M = mani(R), p = posa(R); for (const i of [0, 1]) { const v = M[i].map((x, j) => (x - prima[i][j]) * hz); picco = Math.max(picco, Math.hypot(...v)); scatto = Math.max(scatto, lungo(v, v0[i])); v0[i] = v } if (primo === null && Math.max(...M.map((m, i) => lungo(m, mani(new Risposte())[i])), Math.abs(p.testaS ?? 0) / 100, Math.abs(p.testaG ?? 0) / 100) > 0.004) primo = t
    testa = Math.max(testa, Math.abs((p.testaG ?? 0) - tp) * hz); tp = p.testaG ?? 0; prima = M; via.push(M.flat()) }
  return { via, picco, scatto, primo, testa, fine: Math.max(lungo(via.at(-1).slice(0, 3), mano(B, 'S')), lungo(via.at(-1).slice(3), mano(B, 'D'))) }
}
for (const k of ['parla', 'zaino', 'attacchi', 'pianta', 'molla', 'si', 'no']) {
  const q = recita(120, [[0.1, k], [0.2, '-' + k]], 2.4); ok(`${k}: parte entro tre quadri, torna a posto`, (k === 'molla' || (q.primo !== null && q.primo - 0.1 < 0.07)) && q.fine < 0.002, { dopo: +((q.primo ?? 0) - 0.1).toFixed(3), fine: +q.fine.toFixed(4), mano: +q.picco.toFixed(1) })
}
// i copioni a caso hanno un numero: sempre gli stessi duecento, e quello che va male si stampa e si rifà con SEME=numero
{ const seme = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }, vera = Math.random, K = ['parla', 'zaino', 'attacchi', 'pianta', 'si', 'no', 'via', 'molla'], copione = (n) => { const c = seme(n), C = []; let t = 0.05; while (t < 2.4) { const k = K[c() * K.length | 0]; C.push([+t.toFixed(3), k], [+(t + 0.03).toFixed(3), '-' + k]); t += 0.04 + c() * 0.4 } return C }
  const fa = (n, hz) => { Math.random = seme(n + 9e5); const q = recita(hz, copione(n), 3.6); Math.random = vera; return q }, L = process.env.SEME ? [+process.env.SEME] : Array.from({ length: 200 }, (_, n) => n), E = L.map((n) => { const a = fa(n, 60), b = fa(n, 240); return { n, mano: b.picco, a60: a.scatto, a240: b.scatto, fine: b.fine } })
  const peggio = (k) => E.reduce((m, q) => (q[k] > m[k] ? q : m)), m = peggio('mano'), s = peggio('a240'), f = peggio('fine'), a60 = peggio('a60').a60, bene = m.mano < 9 && s.a240 < 0.5 * a60 && f.fine < 0.01
  ok('tasti a raffica, interrotti a metà: nessuno scatto (lo strappo si divide coi quadri)', bene, { mano: +m.mano.toFixed(1), a60: +a60.toFixed(2), a240: +s.a240.toFixed(2), fine: +f.fine.toFixed(4) }); if (!bene) for (const q of new Set([m, s, f])) console.log(`   SEME=${q.n}`, JSON.stringify(copione(q.n).filter(([, k]) => k[0] !== '-'))) }
{ const V = Array.from({ length: 12 }, () => recita(60, [[0.1, 'parla'], [0.2, '-parla']], 1.6).via); let min = 9; for (let i = 0; i < V.length; i++) for (let j = 0; j < i; j++) min = Math.min(min, Math.max(...V[i].map((q, k) => lungo(q, V[j][k])))); ok('lo stesso tasto dodici volte: mai due uguali', min > 0.02, { 'due più simili, cm': +(min * 100).toFixed(1) }) }
{ const R = new Risposte(); R.premi('parla'); for (let i = 0; i < 90; i++) R.passo(1 / 60); const su = R.vivo; R.lascia('parla'); for (let i = 0; i < 60; i++) R.passo(1 / 60); ok('chiami finché tieni giù, poi la mano scende', su > 0.95 && R.vivo < 0.01, [su, R.vivo]) }
{ const R = new Risposte(); R.premi('zaino', { mani: [false, false] }); for (let i = 0; i < 20; i++) R.passo(1 / 60); ok('con le mani occupate si muove solo la testa', R.vivo === 0 && Math.abs(R.K.p[10]) + Math.abs(R.K.p[11]) > 3, [R.vivo, R.K.p[10], R.K.p[11]]) }

// ───── i comandi veri su una pagina finta
class Cosa extends EventTarget {
  constructor() { super(); const S = new Set(); this.style = { setProperty() {} }; this.dataset = {}; this.figli = new Map(); this.S = S; this.classList = { add: (...k) => k.forEach((q) => S.add(q)), remove: (...k) => k.forEach((q) => S.delete(q)), contains: (k) => S.has(k), toggle: (k, si = !S.has(k)) => (si ? S.add(k) : S.delete(k), si) } }
  get firstChild() { return this.querySelector('*') } append() {} setPointerCapture() {} setAttribute() {} closest() { return null }
  querySelector(k) { let f = this.figli.get(k); if (!f) this.figli.set(k, f = new Cosa()); return f }
  querySelectorAll(k) { return k === '.tasto' ? this.tasti ??= [...(this.innerHTML ?? '').matchAll(/data-che="(\w+)"/g)].map((m) => Object.assign(new Cosa(), { dataset: { che: m[1] } })) : [] }
}
class Ev extends Event { constructor(t, o) { super(t, { cancelable: true }); Object.assign(this, o) } }
const niente = { addColorStop() {} }, penna = new Proxy({ measureText: () => ({ width: 40 }), createImageData: (w, h) => ({ data: new Uint8Array(w * h * 4) }), getImageData: (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }), createLinearGradient: () => niente, createRadialGradient: () => niente }, { get: (o, k) => o[k] ?? (() => {}), set: () => true })
const largo = new EventTarget(); Object.assign(globalThis, { innerWidth: 844, innerHeight: 390, matchMedia: () => ({ matches: false }), addEventListener: (...a) => largo.addEventListener(...a), document: { fonts: { load: async () => {} }, body: new Cosa(), createElement: () => Object.assign(new Cosa(), { getContext: () => penna }), getElementById: () => null, querySelector: () => null, pointerLockElement: null } }); Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true })
const { Comandi } = await import('../src/comandi.js'), { vivo } = await import('../src/vivo.js'), dt = 1 / 60
let st = 'gioca'; const salti = [], F = [], c = new Comandi({ dove: new Cosa(), che() {}, stato: () => st }), D = { x: 0, z: 0, v: 9, rotta: 0, aria: 0, spigolo: 0, attrezzo: 'sci', salta: (...a) => salti.push(a) }; vivo.su('comando', (e) => { if (e.che !== 'mira') F.push(e.che + (e.giu ? '+' : '-')) })
const giu = (code) => largo.dispatchEvent(new Ev('keydown', { code })), su = (code) => largo.dispatchEvent(new Ev('keyup', { code })), giro = (n = 1) => { while (n--) { c.passo(dt); if (st === 'gioca') c.leggi(D, dt) } }; c.accendi(true); giro()
giu('KeyX'); giro(3); st = 'menu'; giro(5); su('KeyX'); giro(5); st = 'gioca'; giro(5); ok('pausa con un tasto giù: il mondo sente «lasciato»', F.join() === 'china+,china-', F.join()); F.length = 0
giu('KeyX'); giro(3); st = 'menu'; largo.dispatchEvent(new Ev('blur', {})); giro(5); st = 'gioca'; giro(5); ok('cambi finestra con un tasto giù: niente resta incastrato', F.join() === 'china+,china-', F.join()); F.length = 0; su('KeyX')
giu('Space'); giro(3); st = 'menu'; giro(5); st = 'gioca'; giro(20); su('Space'); giro(5); ok('il tasto che chiude la pausa non fa saltare', salti.length === 0, salti); salti.length = 0
D.aria = 0.5; giu('Space'); giro(3); su('Space'); giro(3); D.aria = 0; giro(3); ok('salto chiesto un attimo prima di toccare: parte appena tocchi', salti.length === 1, salti); salti.length = 0
D.aria = 0.5; giu('Space'); giro(3); su('Space'); giro(20); D.aria = 0; giro(3); ok('chiesto troppo presto: non parte', salti.length === 0, salti); D.vesti = () => {}
giu('KeyQ'); giro(14); const p = { braccia: B, testaS: 0 }; D.vesti(p); ok('chiami: il braccio si alza sopra la posa del gioco', p.braccia !== B && Math.max(mano(p.braccia, 'S')[1], mano(p.braccia, 'D')[1]) > 0.05, p.braccia); su('KeyQ'); giro(60)
giu('KeyQ'); giro(14); giu('Space'); giro(16); const q = { braccia: B }; D.vesti(q); ok('salti mentre chiami: le braccia tornano libere subito', c.risposte.vivo < 0.02, c.risposte.vivo); su('KeyQ'); su('Space'); giro()
D.aria = 0.1; D.v = 14; giu('KeyF'); giro(8); ok('su un saltello a tutta velocità il tasto risponde lo stesso', c.risposte.che === 'attacchi', c.risposte.che); D.aria = 1; giro(20); ok('in un volo vero le braccia sono libere', !c.risposte.che && c.risposte.vivo < 0.02); su('KeyF'); D.aria = 0; giro()
{ c.tipo = 'tocco'; const z = c.el.querySelector('.z-sin'), T = (t, id, x, y) => z.dispatchEvent(new Ev(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y })); T('pointerdown', 1, 100, 300); T('pointermove', 1, 150, 300); giro(); const a = c.L.x; c.molla(); giro(); T('pointerdown', 2, 100, 300); T('pointermove', 2, 50, 300); giro(3); ok('un dito perso dal telefono non blocca la levetta', a > 0.5 && c.L.x < -0.5, [a, c.L.x]) }
console.log(male ? `${male} da guardare` : 'tutto bene'); process.exit(male ? 1 : 0)
