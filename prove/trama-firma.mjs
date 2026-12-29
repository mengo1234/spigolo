// Capitoli quinto e sesto giocati di calcolo sulla montagna vera: ogni scelta, i tre finali, ogni modo di perdere, lasciare e riprendere da ogni tappa,
// salvataggi rovinati, quello che resta nel mondo e nessuna battuta che non si possa sentire. node prove/trama-firma.mjs [rami|resto] (niente server)
import { montagna, partita, sciatore, corpo } from './montagna.mjs'
import { dita, verso } from './pilota.mjs'
import { Copione } from '../src/copione.js'
import { Dialogo } from '../src/dialogo.js'
import { Comparsa } from '../src/comparse.js'
import { Vivo } from '../src/vivo.js'
import { MISSIONI, CAPI } from '../src/trama.js'
import { FIRMA, EPILOGHI, DOPO, alleati } from '../src/trama-firma.js'
import { ripara } from '../src/storia.js'
import { PERSONE } from '../src/personaggi.js'
import { Progressi } from '../src/progressi.js'

const PEZZO = process.argv[2]; if (PEZZO && !['rami', 'resto'].includes(PEZZO)) throw Error('Pezzo sconosciuto: ' + PEZZO); const tocca = (p) => !PEZZO || PEZZO === p
const righe = [], prova = (nome, ok, nota = '') => { righe.push(ok); console.log(ok ? '✓' : '✗ NO', nome, nota) }
const T = montagna(), seme = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }, DT = 1 / 60, copia = (o) => JSON.parse(JSON.stringify(o)), CAP = FIRMA.map((m) => m.id)
const prima = (id) => Object.fromEntries(MISSIONI.slice(0, MISSIONI.findIndex((m) => m.id === id)).map((m) => [m.id, 3])), base = (id, resto = {}) => ({ fatte: prima(id), scelte: { milo: 0, nastro: 1, registro: 0 }, fini: { oro: 1 }, fine: 'oro', ...resto })
const nuovo = (trama) => { const io = { monete: 0, record: {} }; new Progressi(io); io.trama = trama; return io }

function gioca(io, { caso = seme(11), sceglie = {}, guida = null, leva = false, attrezzo = 'sci' } = {}) {
  const filo = new Vivo(), S = partita(T); S.d.attrezzo = attrezzo; S.d.guardia = 'regular'
  const H = new Copione({ io, vie: T.vie, quota: T.quota, mondo: T.mondo, rifugi: T.rifugi, filo, caso }); T.mondo.mira = (x, z, r) => H.mira(x, z, r); H.incontri.attesa = 1e9; H.incontri.passo = () => {}
  const G = { io, S, H, filo, t: 0, log: [], tappe: [], offerte: [], radio: [] }; H.radio = (id, t) => G.radio.push(t)
  G.passo = () => {
    G.t += DT; const t = H.storia.ora?.t; let m = t && guida?.(t, S.d, H) || sciatore(H, S, true); if (leva) m = dita(m, S.d); S.m = S.fluida = m; S.giro.passo(m, DT); H.passo(S, DT); if (H.storia.ora?.t && G.ultima !== H.storia.ora.t) { G.ultima = H.storia.ora.t; G.tappe.push(G.ultima.q.tipo) }
    const D = H.dialogo; if (!D) return; if (D.riga && !D.riga.chi && D.riga.testo && !D.visto) { D.visto = true; G.log.push(D.riga.testo) }
    if (D.scelta) { if (D.scelta.t > 0.3) { G.offerte.push(...D.scelta.opzioni.map((o) => o.segno)); const q = D.scelta.opzioni.find((o) => sceglie[o.segno]) ?? D.scelta.opzioni.find((o) => ['si', 'rifai'].includes(o.segno)) ?? D.scelta.opzioni[0]; filo.manda('comando', { che: q.che, giu: true }) } } else if (D.riga?.t > 0.7) filo.manda('comando', { che: 'parla', giu: true })
  }
  G.fino = (f, max = 400) => { const da = G.t; while (G.t - da < max && !f(G)) G.passo(); return !!f(G) }
  G.vai = (id) => { const g = H.storia.datori.find((q) => q.M.id === id); if (!g) return false; H.storia.no.clear(); S.giro.vai(g.x - g.tx * 3, g.z - g.tz * 3, Math.atan2(g.tx, -g.tz)); S.d.v = 1; G.passo(); filo.manda('comando', { che: 'parla', giu: true }); return G.fino(() => H.storia.ora, 60) }
  G.missione = (id, max = 700) => G.vai(id) && G.fino(() => !H.storia.ora, max) && H.storia.T.fatte[id] > 0
  return G
}

if (tocca('rami')) for (const [nome, q, sceglie, attese] of [
  ['corpo: rifiuta, tira fuori Loris, firmano tutti', {}, { rifiuta: 1, tira: 1, tutti: 1 }, { giacca: 0, loris: 1, epilogo: 'tutti' }],
  ['corpo: prende la giacca e la tiene, lascia Loris, zero', {}, { prende: 1, tiene: 1, aspetta: 1, zero: 1 }, { giacca: 1, loris: 0, epilogo: 'zero', solo: 1 }],
  ['levette: prende la giacca, poi la rende, firmano tutti', { leva: true }, { prende: 1, rende: 1, tira: 1, tutti: 1 }, { giacca: 0, loris: 1, epilogo: 'tutti' }],
  ['tavola e levette: rifiuta, lascia Loris, sette', { leva: true, attrezzo: 'tavola' }, { rifiuta: 1, aspetta: 1, sette: 1 }, { giacca: 0, loris: 0, epilogo: 'sette', solo: 1 }],
]) {
  let G = gioca(nuovo(base('giacca')), { ...q, sceglie }), male = '', persi = [], tempi = [], offerte = []
  for (const id of CAP) { if (!G.missione(id)) { male = `${id}: ${G.log.join(' / ')}`; break } persi.push(...G.log); tempi.push(Math.round(G.t)); offerte = G.offerte; G = gioca(copia(G.io), { ...q, sceglie, caso: seme(50 + tempi.length) }) }
  const t = G.io.trama; prova(nome, !male && t.epilogo === attese.epilogo && t.fine === 'oro' && t.scelte.giacca === attese.giacca && t.scelte.loris === attese.loris && offerte.includes('tutti') === !attese.solo && persi.length <= 2, male || `${tempi.join('+')} s ${persi.join(' / ')} ${JSON.stringify(t.scelte)} ${t.epilogo}`)
}

if (tocca('resto')) {
// ───────── ogni prova si può perdere, e poi si passa
const fermo = (t, d, H) => corpo({ lato: 75 }, H.t * 1000), segue = (t, d, H) => sciatore(H, { d, fermati: false }, false), piano = (t, d, H) => { const m = segue(t, d, H); m.largo = m.vuole.largo = 1.8; return m }
for (const [id, tipo, come, guida, frase] of [['giacca', 'filo', 'chi va dritto', segue, /strappato/], ['ufficio', 'passaggio', 'chi non si ferma', segue, /visto/], ['versante', 'raggiungi', 'chi sta fermo', fermo, /gente sotto/], ['versante', 'valanga', 'chi va piano', piano, /neve/], ['squadra', 'raggiungi', 'chi tira dritto', (t, d, H) => corpo({ spigolo: verso(d, ...t.via.p(Math.min(t.s + 30, t.via.lunga)), 40, 80), piega: 88 }, H.t * 1000), /andati via/], ['firma', 'fuga', 'chi va piano', piano, /Rudi ti ha preso/], ['firma', 'leggero', 'chi spigola', (t, d, H) => corpo({ spigolo: 46 * Math.sign(Math.sin(H.t * 1.6)), piega: 50 }, H.t * 1000), /ceduto|Fuori/]]) {
  let perso = 0; const G = gioca(nuovo(base(id)), { guida: (t, d, H) => (t.q.tipo === tipo && !perso ? guida(t, d, H) : null) }); G.filo.su('missione', (e) => { if (e.stato === 'persa') perso++ })
  const ok = G.missione(id); prova(`${tipo} in ${id}: ${come} perde, riprova e passa`, ok && perso >= 1 && frase.test(G.log[0] ?? '') && G.io.trama.fatte[id] < 3, G.log.join(' / '))
}
{ const male = []; let n = 0; for (const M of FIRMA) M.tappe.forEach((q, i) => { if (!q.tipo) return; n++; const G = gioca(nuovo(base(M.id))); G.vai(M.id); G.fino(() => G.H.storia.ora?.i === i && G.H.storia.ora.t?.t > 4); G.H.storia.lascia(); const libero = !G.H.storia.ora && G.filo.padrone === null && !G.H.comparse.length && !G.H.aria.notte && G.H.cose.every((c) => c.resta), R = gioca(copia(G.io), { caso: seme(77) }), da = R.io.trama.ora?.tappa; if (!libero || (i > 0 && da !== i) || !R.missione(M.id)) male.push(`${M.id}/${i} libero=${libero} da=${da}`) }); prova(`si lascia e si riprende da ogni tappa (${n})`, !male.length, male.join(' · ')) }

// ───────── le scelte pesano
{ const pausa = (giacca) => { const G = gioca(nuovo(base('ufficio', { scelte: { giacca } }))); G.vai('ufficio'); G.fino(() => G.H.storia.ora?.t, 60); return G.H.storia.ora.t.q.pausa ?? 4.6 }; prova('con la giacca della Valquieta le guardie si girano prima', pausa(1) > pausa(0) + 1) }
prova('servono almeno due che firmino con te', [[{ giacca: 1 }, 0], [{ giacca: 0 }, 1], [{ giacca: 0, loris: 1 }, 2], [{ giacca: 1, loris: 1, milo: 1 }, 2], [{ giacca: 0, loris: 1, milo: 1 }, 3]].every(([scelte, n]) => alleati({ scelte }) === n))
{ const G = gioca(nuovo({ ...base('firma', { scelte: { giacca: 0, loris: 1 } }), fatte: { ...prima('firma'), firma: 3 }, epilogo: 'zero', epiloghi: { zero: 1 } }), { sceglie: { tutti: 1 } }); const ok = G.missione('firma'); prova('la firma si rifà e cambia finale, senza toccare quello della Discesa', ok && G.io.trama.epilogo === 'tutti' && G.io.trama.epiloghi.zero === 1 && G.io.trama.fine === 'oro' && G.io.pro.miei.includes('riga')) }
{ const G = gioca(nuovo({ ...base('firma', { scelte: { giacca: 0, loris: 1 } }), fatte: { ...prima('firma'), firma: 3 }, epilogo: 'sette', epiloghi: { sette: 1 } })); prova('la Discesa si può ancora rifare', G.H.storia.aperte().some((m) => m.id === 'finale') && G.missione('finale') && G.io.trama.epilogo === 'sette') }
{ const viste = []; for (const [k, chi] of [['zero', 'ilse'], ['sette', 'sepp'], ['tutti', 'greta']]) { const G = gioca(nuovo({ ...base('firma'), fatte: { ...prima('firma'), firma: 3 }, epilogo: k, epiloghi: { [k]: 1 } })), P = G.H.storia.presenze(), p = P.find((q) => q.Q.pista === 'Enzian II'); G.S.giro.vai(p.x - 3, p.z, 0); G.S.d.v = 0; G.H.storia.datori = []; G.H.storia.rinfresca = () => {}; G.passo(); const cose = p.cose.every((c) => G.H.cose.includes(c)) && P.length === 2, a = G.H.salutaPresenza() && G.H.dialogo.riga.testo; G.fino(() => !G.H.dialogo, 60); G.H.salutaPresenza(); const b = G.H.dialogo?.riga.testo; if (p.Q.chi !== chi || !cose || !a || !b || a === b) viste.push(k) } prova('ogni finale lascia qualcuno e qualcosa sulla Enzian', !viste.length, viste.join()) }

// ───────── le cose si toccano come si vedono
{ const H = gioca(nuovo(base('giacca'))).H, passa = (cosa, x, v, aria = 0) => { H.cose = [cosa]; const d = { x, z: 3, v, rotta: 0, aria, cade: true, immune: 0, spigolo: 0, eventi: [] }; H.primaQui = null; for (let k = 0; k < 400 && d.z > -3; k++) { H.tocca(d); d.z -= Math.max(0.02, d.v / 60); if (d.caduta || d.v < 0.3) break } return d }
  const palo = () => ({ tipo: 'sonda', x: 0, z: 0, tx: 0, tz: -1 }), paletto = () => ({ tipo: 'paletto', x: 0, z: 0, tx: 0, tz: -1, largo: 6.4 }), a = passa(palo(), 0.05, 14), b = passa(palo(), 0.05, 3), c = passa(palo(), 0.6, 14), e = passa(palo(), 0, 14, 0.5)
  prova('il palo della Valquieta non si attraversa: forte si cade, piano ci si ferma, di fianco si passa', a.caduta && a.z > 0 && !b.caduta && b.z > 0 && b.v < 1 && c.v === 14 && !c.caduta && e.v === 14, JSON.stringify([a.z, b.z, b.v, c.v]))
  const p = paletto(), q = passa(p, 3.2, 12), r = paletto(), u = passa(r, 0, 12); prova('il paletto preso si corica una volta sola, in mezzo si passa puliti', p.giu?.filter(Boolean).length === 1 && q.v > 11 && !q.caduta && !r.giu && u.v === 12, JSON.stringify([p.giu, q.v, r.giu])) }
{ const { Scenografia } = await import('../src/scenografia.js'), T = await import('three'), c = { punti: Array.from({ length: 40 }, (_, k) => ({ x: 0, z: -1.5 * k })), pezzi: [], messi: 0, max: 60, tensione: 0.5, filo: new T.InstancedMesh(new T.BufferGeometry(), new T.MeshStandardMaterial(), 60) }, M = { altezza: (x, z) => 2000 + z * 0.3 }, io = { mondo: M, t: 0 }, cam = { position: new T.Vector3(0, 2003, 4) }, m = new T.Matrix4(), alto = () => { let k = 0; for (let i = 0; i < c.filo.count; i++) { c.filo.getMatrixAt(i, m); const e = m.elements; k = Math.max(k, Math.abs(e[13] - M.altezza(0, e[14]))) } return k }
  Scenografia.prototype.stendi.call(io, c, { x: 0, z: -60, y: 1983, aria: 0 }, cam); const terra = alto(), n = c.filo.count; Scenografia.prototype.stendi.call(io, c, { x: 0, z: -60, y: 1984.5, aria: 0.4 }, cam); const salto = alto(); c.filo.getMatrixAt(30, m); const largo = new T.Vector3().setFromMatrixScale(m).x
  prova('il cavo sta sulla neve, segue anche nel salto e da lontano resta visibile', n === 48 && terra < 0.9 && salto > 2.5 && salto < 3.4 && salto > terra && largo > 1.8, JSON.stringify([n, terra, salto, largo])) }

{ const { Scenografia } = await import('../src/scenografia.js'), T = await import('three'), M = { altezza: () => 2000 }, cam = { position: new T.Vector3(0, 2003, 4) }, m = new T.Matrix4(), v = new T.Vector3(), fuori = []
  for (const [spigolo, pieg, rotta] of [[0, 45, 0], [40, 60, 0.6], [-40, 60, 0.6], [0, 100, 2]]) { const c = { punti: Array.from({ length: 20 }, (_, k) => ({ x: 0, z: -k })), pezzi: [], messi: 0, max: 40, tensione: 0.5, filo: new T.InstancedMesh(new T.BufferGeometry(), new T.MeshStandardMaterial(), 40) }; Scenografia.prototype.stendi.call({ mondo: M, t: 0 }, c, { x: 0, z: -20, y: 2000, aria: 0, rotta, spigolo, pieg }, cam); c.filo.getMatrixAt(c.filo.count - 1, m); v.set(0, 0.5, 0).applyMatrix4(m)
    const tib = (3 + pieg * 0.33) * Math.PI / 180, h = 0.43 * Math.cos(tib) + 0.44 * Math.cos(pieg * Math.PI / 180 - tib), f = spigolo * 0.74 * Math.PI / 180, di = Math.sin(f) * h, r = Math.hypot(v.x - Math.cos(rotta) * di, v.y - 2000 - 0.13 - Math.cos(f) * h, v.z + 20 - Math.sin(rotta) * di); if (r > 0.17) fuori.push([spigolo, pieg, +r.toFixed(2)]) } // il bacino vero, con le misure di sciatore.js
  prova('il cavo arriva dentro il fianco di chi lo tira, anche piegato in curva', !fuori.length, JSON.stringify(fuori)) }

// ───────── salvataggi
{ const io = nuovo(base('giacca')); ripara(io); prova('chi aveva finito la Discesa trova subito il capitolo quinto', gioca(io).H.storia.datori.some((g) => g.M.id === 'giacca')) }
{ const C = seme(5), R = () => [null, undefined, 0, 1, -1, 1e99, NaN, 'x', [], {}, true, 'tutti', 'zero', 'constructor'][C() * 14 | 0]; let rotti = 0, dove = ''; for (let k = 0; k < 3000; k++) { const io = { trama: { fatte: Object.fromEntries(MISSIONI.filter(() => C() < 0.97).map((m) => [m.id, C() < 0.95 ? 2 : R()])), fini: C() < 0.9 ? { oro: 1 } : R(), scelte: { giacca: R(), loris: R(), milo: R() }, epilogo: R(), epiloghi: C() < 0.5 ? { zero: R(), tutti: R() } : R(), ora: C() < 0.7 ? { id: CAP[C() * 5 | 0], tappa: R(), s: R() } : R() } }
    try { const q = ripara(io); if (MISSIONI.some((m) => q.fatte[m.id] && m.dopo.some((d) => !q.fatte[d])) || !!q.fatte.firma !== !!q.epilogo || (q.epilogo && (!EPILOGHI[q.epilogo] || !q.epiloghi[q.epilogo])) || ['giacca', 'loris'].some((c) => ![undefined, 0, 1].includes(q.scelte[c])) || (q.ora && !(q.ora.tappa >= 0))) throw Error('incoerente'); JSON.stringify(q) } catch (e) { rotti++; dove ||= e.message + JSON.stringify(io.trama).slice(0, 300) } } prova('3000 salvataggi rovinati: si aprono tutti', !rotti, dove) }

// ───────── dati: scene, parole, battute
{ const male = [], tutti = [], stati = []; for (const giacca of [0, 1]) for (const loris of [0, 1]) for (const milo of [0, 1]) for (const nastro of [0, 1]) for (const epilogo of [null, 'zero']) for (const detto of [false, true]) stati.push({ scelte: { giacca, loris, milo, nastro }, fatte: {}, tecnica: {}, epilogo, detto })
  const copioni = [...FIRMA.flatMap((M) => [[M.proposta, M.id, [M.chi]], ...M.tappe.filter((t) => t.scena).map((t) => [t.scena, M.id, t.chi ?? [M.chi], t.se])]), ...Object.entries(EPILOGHI).map(([k, F]) => [F.scena, k, F.chi]), ...DOPO.map((P) => [P.dice, 'dopo ' + P.chi, [P.chi]])]
  for (const [c, nome, chi, se] of copioni) { const visti = new Set(); for (const x0 of stati) { if (se && !se(x0)) continue; const pila = [[]]; let giri = 0; while (pila.length && giri++ < 200) { const via = pila.pop(), D = new Dialogo(c, { persone: Object.fromEntries(chi.map((k) => [k, new Comparsa(PERSONE[k])])), x: { ...x0, scelte: { ...x0.scelte }, fa() {} }, tu: {} }); let k = 0; for (let n = 0; n < 300 && !D.finito; n++) { if (D.riga) { visti.add(D.riga.testo); D.avanti() } else if (D.scelta) { const o = D.scelta.opzioni; if (k < via.length) D.scelte(o[via[k++]]); else { o.forEach((_, i) => pila.push([...via, i])); break } } } if (D.perso) male.push(`${nome}: manca #${D.perso}`) } }
    for (const b of c) if (Array.isArray(b)) { tutti.push(b[1]); if (!visti.has(b[1])) male.push(`${nome}: mai detta «${b[1]}»`); if (b[0] !== 'bomba' && !chi.includes(b[0])) male.push(`${nome}: ${b[0]} non è in scena`) } }
  prova(`nessuna battuta irraggiungibile o senza chi la dice (${tutti.length})`, !male.length, male.join(' · ')); prova('la tuta nuova esiste', Object.values(CAPI).flat().some((c) => c.id === 'riga')) }
{ const G = gioca(nuovo(base('versante'))), R = gioca(nuovo(base('squadra'))); G.missione('versante'); R.missione('squadra'); const f = (id) => Object.values(FIRMA.find((m) => m.id === id).tappe[0].frasi); prova('chi raggiungi ti risponde', f('versante').every((t) => G.radio.includes(t)) && f('squadra').every((t) => R.radio.includes(t))) }
}
const no = righe.filter((r) => !r).length; console.log(no ? `\n${no} NON passate su ${righe.length}` : `\nTutte passate: ${righe.length}`); process.exit(no ? 1 : 0)
