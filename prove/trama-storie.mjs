// Le quattro storie personali giocate di calcolo sulla montagna vera: ogni scelta, quanto durano, ogni modo di perdere, lasciare e riprendere da ogni tappa,
// quello che resta nel mondo, e nessuna battuta che non si possa sentire. node prove/trama-storie.mjs [rami|resto] (niente server)
import { montagna, partita, sciatore, corpo } from './montagna.mjs'
import { dita, verso } from './pilota.mjs'
import { Copione } from '../src/copione.js'
import { Dialogo } from '../src/dialogo.js'
import { Comparsa, posto } from '../src/comparse.js'
import { Vivo } from '../src/vivo.js'
import { MISSIONI } from '../src/trama.js'
import { STORIE, TRACCE, VOCI } from '../src/trama-storie.js'
import { FIGURE } from '../src/figure.js'
import { persone, ripara } from '../src/storia.js'
import { PERSONE } from '../src/personaggi.js'
import { Progressi } from '../src/progressi.js'

process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e }) // i modelli 3D in Node non si caricano: qui non servono
const PEZZO = process.argv[2]; if (PEZZO && !['rami', 'resto'].includes(PEZZO)) throw Error('Pezzo sconosciuto: ' + PEZZO); const tocca = (p) => !PEZZO || PEZZO === p
const righe = [], prova = (nome, ok, nota = '') => { righe.push(ok); console.log(ok ? '✓' : '✗ NO', nome, nota) }
const T = montagna(), seme = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }, DT = 1 / 60, copia = (o) => JSON.parse(JSON.stringify(o))
const primeDi = STORIE[0].id, PRIMA = Object.fromEntries(MISSIONI.slice(0, MISSIONI.findIndex((m) => m.id === primeDi)).map((m) => [m.id, 3])), catena = (id) => { const M = STORIE.find((m) => m.id === id), o = {}; for (const m of STORIE) if (m.storia === M.storia && m.parte < M.parte) o[m.id] = 3; return o }
const base = (id, resto = {}) => ({ fatte: { ...PRIMA, ...catena(id) }, scelte: { milo: 0, nastro: 1, registro: 0, giacca: 0, loris: 1 }, fini: { oro: 1 }, fine: 'oro', epiloghi: { tutti: 1 }, epilogo: 'tutti', ...resto }), nuovo = (trama) => { const io = { monete: 0, record: {} }; new Progressi(io); io.trama = trama; return io }

/** letto: aspetta che la riga finisca davvero, come chi legge. */
function gioca(io, { caso = seme(11), sceglie = {}, guida = null, leva = false, attrezzo = 'sci', letto = false, vinci = false } = {}) {
  const filo = new Vivo(), S = partita(T); S.d.attrezzo = attrezzo; S.d.guardia = 'regular'; S.vinci = vinci
  const H = new Copione({ io, vie: T.vie, quota: T.quota, mondo: T.mondo, rifugi: T.rifugi, filo, caso }); T.mondo.mira = (x, z, r) => H.mira(x, z, r); H.incontri.attesa = 1e9; H.incontri.passo = () => {}
  const G = { io, S, H, filo, t: 0, log: [], offerte: [], radio: [], minimo: 1 }; H.radio = (id, t) => G.radio.push(t)
  G.passo = () => {
    G.t += DT; const t = H.storia.ora?.t; let m = t && guida?.(t, S.d, H, S) || sciatore(H, S, true); if (leva) m = dita(m, S.d); S.m = S.fluida = m; S.giro.passo(m, DT); H.passo(S, DT)
    const D = H.dialogo; if (!D) return; if (D.riga && !D.riga.chi && D.riga.testo && !D.visto) { D.visto = true; G.log.push(D.riga.testo) }
    if (D.scelta) { if (D.scelta.t > (letto ? 2.5 : 0.3)) { G.offerte.push(...D.scelta.opzioni.map((o) => o.segno)); const q = D.scelta.opzioni.find((o) => sceglie[o.segno]) ?? D.scelta.opzioni.find((o) => ['si', 'rifai'].includes(o.segno)) ?? D.scelta.opzioni[0]; filo.manda('comando', { che: q.che, giu: true }) } } else if (!letto && D.riga?.t > 0.7) filo.manda('comando', { che: 'parla', giu: true })
  }
  G.fino = (f, max = 400) => { const da = G.t; while (G.t - da < max && !f(G)) G.passo(); return !!f(G) }
  G.vai = (id) => { const g = H.storia.datori.find((q) => q.M.id === id); if (!g) return false; H.storia.no.clear(); S.giro.vai(g.x - g.tx * 3, g.z - g.tz * 3, Math.atan2(g.tx, -g.tz)); S.d.v = 1; G.passo(); filo.manda('comando', { che: 'parla', giu: true }); return G.fino(() => H.storia.ora, 160) }
  G.missione = (id, max = 900) => G.vai(id) && G.fino(() => !H.storia.ora, max) && H.storia.T.fatte[id] > 0
  return G
}
const DI = (s) => STORIE.filter((m) => m.storia === s)

if (tocca('rami')) {
for (const [nome, storia, q, sceglie, attese, scena] of [
  ['Toni: dice che non ci vede', 'toni', {}, { smetti: 1, dice: 1 }, { occhi: 1 }, ['toni', 'Saxner I', 'insegna']],
  ['Toni: copre tutto, con le levette', 'toni', { leva: true }, { zitto: 1, copri: 1 }, { occhi: 0 }, ['p1', 'Saxner I', 'stampelle']],
  ['Rudi: arriva primo', 'rudi', { vinci: true }, {}, { gara: 1 }, ['rudi', 'Kalcher Alm I', 'bottega']],
  ['Rudi: arriva secondo', 'rudi', {}, {}, { gara: 0 }, ['p4', 'Kalcher Alm III', 'slitta']],
  ['Rudi: secondo, con le levette', 'rudi', { leva: true }, {}, { gara: 0 }, ['rudi', 'Kalcher Alm I', 'bottega']],
  ['Otto: chiude la strada', 'otto', {}, { chiusa: 1 }, { sbarra: 1 }, ['p3', 'Collegamento Ratschungs Jaufen', 'sbarra']],
  ['Otto: scrive zero, con le levette', 'otto', { leva: true }, { aperta: 1 }, { sbarra: 0 }, ['p3', 'Collegamento Ratschungs Jaufen', 'macerie']],
  ['Milo: «viene bene», poi consegna', 'milo', {}, { spinge: 1, porta: 1 }, { corda: 1, video: 1 }, ['milo', 'Saxner II', 'corda']],
  ['Milo: frena, poi cancella, con le levette', 'milo', { leva: true }, { freno: 1, cancella: 1 }, { corda: 0, video: 0 }, ['p2', 'Saxner II', 'insegna']],
]) {
  let G = gioca(nuovo(base(DI(storia)[0].id)), { ...q, sceglie, letto: true }), male = '', persi = [], tempi = []
  for (const M of DI(storia)) { if (!G.missione(M.id)) { male = `${M.id}: ferma alla tappa ${G.H.storia.ora?.i} ${G.log.join(' / ')}`; break } persi.push(...G.log); tempi.push(Math.round(G.t)); G = gioca(copia(G.io), { ...q, sceglie, letto: true, caso: seme(50 + tempi.length) }) }
  const s = G.io.trama.scelte, minuti = tempi.reduce((a, b) => a + b, 0) / 60, P = G.H.storia.presenze().find((p) => p.Q.chi === scena[0] && p.Q.pista === scena[1] && p.cose.some((c) => c.tipo === scena[2]))
  prova(nome, !male && Object.entries(attese).every(([k, v]) => s[k] === v) && !!P && persi.length <= 3, male || `${minuti.toFixed(1)} min (${tempi.join('+')} s) ${persi.join(' / ')} ${JSON.stringify(s)}`)
  prova('  dura fra 10 e 15 minuti, più la strada per arrivarci', minuti >= 10 && minuti <= 15, minuti.toFixed(1))
}
}

if (tocca('resto')) {
{ // quando Toni si volta tu sei fermo di traverso: la camera (come in scena.js) lo deve tenere nel telefono in piedi, e non dietro Bomba
  const W = (k) => Math.atan2(Math.sin(k), Math.cos(k)), G = gioca(nuovo(base('macchia')), { caso: seme(77) }), A = []; G.vai('macchia'); let yaw = G.S.d.rotta
  G.fino(() => { const t = G.H.storia.ora?.t, d = G.S.d; yaw += W((d.bada ?? d.corsa ?? d.rotta) - yaw) * (1 - Math.exp(-DT * 3.4)); d.bada = null; if (t?.C?.scruta && t.fase === 'guarda') A.push(Math.abs(W(Math.atan2(t.C.x - d.x + Math.sin(yaw) * 5, d.z + Math.cos(yaw) * 5 - t.C.z) - yaw)) * 57.3); return !G.H.storia.ora }, 500)
  const fuori = A.filter((k) => k > 14).length / A.length, coperto = A.filter((k) => k < 4).length / A.length; prova('Toni che si volta resta in quadro', A.length > 300 && fuori < 0.08 && coperto < 0.12, `fuori ${(fuori * 100).toFixed(0)}%, coperto ${(coperto * 100).toFixed(0)}%`)
}
// ───────── ogni prova si può perdere, e poi si passa
const fermo = (t, d, H) => corpo({ lato: 75 }, H.t * 1000), dritto = (t, d, H) => corpo({ spigolo: verso(d, ...((P) => [P.x, P.z])(posto(t.via, Math.min(t.s + 30, t.via.lunga), 0)), 40, 80), piega: 88 }, H.t * 1000), frena = (t, d, H) => corpo({ largo: 1.8, spigolo: verso(d, ...((P) => [P.x, P.z])(posto(t.via, Math.min(t.s + 30, t.via.lunga), 0)), 12, 25) }, H.t * 1000)
for (const [id, tipo, come, guida, frase] of [
  ['bianco', 'bufera', 'chi va dritto senza aspettare', dritto, /non ti sente|pista|male/], ['lezione', 'raggiungi', 'chi sta fermo', fermo, /incrocio/], ['perdere', 'perdi', 'chi arriva primo', dritto, /patto/], ['perdere', 'perdi', 'chi frena', frena, /frenavi|indietro/],
  ['notte', 'fari', 'chi scappa avanti', dritto, /luce|piantato/], ['notte', 'fari', 'chi non mette bandierine', (t, d, H) => { const b = t.prossima, g = t.g; if (g > 30) return fermo(t, d, H); const P = posto(t.via, Math.min(t.s + 18, t.via.lunga), b && b.l > 0 ? -4.5 : 4.5); return corpo({ spigolo: verso(d, P.x, P.z, 40, 80), largo: d.v > 7 ? 1.5 : 1 }, H.t * 1000) }, /piantato/], ['colletta', 'slitta', 'chi va a uovo', dritto, /.+/], ['sotto', 'artva', 'chi sta fermo', fermo, /squadra/], ['riprese', 'riprendi', 'chi va dritto', dritto, /girato/], ['scheda', 'pedina', 'chi si fa vedere', dritto, /visto|vicino|superato/],
]) {
  let perso = 0; const G = gioca(nuovo(base(id)), { guida: (t, d, H, S) => (t.q.tipo === tipo && !perso ? guida(t, d, H, S) : null) }); G.filo.su('missione', (e) => { if (e.stato === 'persa') perso++ })
  const ok = G.missione(id); prova(`${tipo} in ${id}: ${come} perde, riprova e passa`, ok && perso >= 1 && perso <= 3 && frase.test(G.log[0] ?? '') && G.io.trama.fatte[id] < 3, G.log.join(' / '))
}
{ const male = []; let n = 0; for (const M of STORIE) M.tappe.forEach((q, i) => { if (!q.tipo) return; n++; const G = gioca(nuovo(base(M.id))); G.vai(M.id); G.fino(() => G.H.storia.ora?.i === i && G.H.storia.ora.t?.t > 4); G.H.storia.lascia(); const libero = !G.H.storia.ora && G.filo.padrone === null && !G.H.comparse.length && !G.H.aria.notte && !G.H.aria.bufera && G.H.cose.every((c) => c.resta), R = gioca(copia(G.io), { caso: seme(77) })
  if (!libero) male.push(`${M.id}/${i}: non libera`); R.vai(M.id); if (R.H.storia.ora?.i !== i) male.push(`${M.id}/${i}: riprende da ${R.H.storia.ora?.i}`); if (!R.fino(() => !R.H.storia.ora, 900) || !R.io.trama.fatte[M.id]) male.push(`${M.id}/${i}: non finisce ${R.log.join('/')}`) }); prova(`lasciare a ogni tappa (${n}) libera tutto e si riprende da lì`, !male.length, male.join(' · ')) }

// ───────── Toni ti guarda e non ti vede; Milo ti vede
{ let segno = 0; const G = gioca(nuovo(base('macchia')), { guida: (t, d, H, S) => { if (t.q.tipo !== 'pedina') return null; if (t.C.scruta) segno++; const g = t.C.s - t.s; return g > 30 ? dritto(t, d, H) : null } }); const ok = G.missione('macchia'); prova('Toni ti guarda (segno rosso) ma non ti scopre', ok && segno > 60 && !G.log.length && G.radio.some((t) => /dritto in faccia/.test(t)), `${(segno / 60).toFixed(1)} s guardato`) }

// ───────── il tempo che fa
{ const G = gioca(nuovo(base('bianco'))), fatti = []; const C = { nome: 'sereno', auto: true, meteo(n) { if (n) { this.nome = n; fatti.push(n) } return this.nome } }; T.mondo.cielo = C; G.vai('bianco'); G.fino(() => G.H.storia.ora?.t?.t > 3); const dentro = C.nome === 'bufera' && !C.auto; G.H.storia.lascia(); const fuori = C.nome === 'sereno' && C.auto; G.missione('bianco'); delete T.mondo.cielo; prova('la bufera arriva con la storia e poi torna il tempo di prima', dentro && fuori && C.nome === 'sereno' && C.auto, fatti.join(' ')) }

// ───────── le tracce restano sulla neve e non si accavallano
{ const male = [], piste = T.mondo.piste, tutte = []; for (const occhi of [0, 1]) for (const gara of [0, 1]) for (const sbarra of [0, 1]) for (const video of [0, 1]) for (const epilogo of ['zero', 'tutti']) { const G = gioca(nuovo(base('scheda', { scelte: { occhi, gara, sbarra, video, nastro: 1 }, epilogo, epiloghi: { [epilogo]: 1 }, fatte: { ...PRIMA, ...Object.fromEntries(STORIE.map((m) => [m.id, 3])) } }))), P = G.H.storia.presenze(), mie = P.filter((p) => TRACCE.includes(p.Q)); if (mie.length !== 5) male.push(`${occhi}${gara}${sbarra}${video}${epilogo}: ${mie.length} tracce`)
  for (const p of mie) { const m = piste.vicina(p.x, p.z).margine; if (!(m > 0)) male.push(`${p.Q.chi} ${p.Q.pista} fuori pista di ${m?.toFixed(1)}`); for (const c of p.cose) if (piste.vicina(c.x, c.z).margine < -5) male.push(`${c.tipo} di ${p.Q.chi} fuori di ${piste.vicina(c.x, c.z).margine.toFixed(1)}`); for (const q of [...P, ...G.H.storia.datori]) if (q !== p && Math.hypot(q.x - p.x, q.z - p.z) < 30) male.push(`${p.Q.chi} addosso a ${q.Q?.chi ?? q.M?.id}`) } }
  prova('ogni scelta lascia una traccia, sulla pista e da sola', !male.length, [...new Set(male)].join(' · ')) }
{ const male = []; for (const p of TRACCE) { const T0 = { scelte: { occhi: 9, gara: 9, sbarra: 9, video: 9 }, epilogo: null }; if (p.quando(T0)) male.push(p.chi) } prova('senza la scelta non c’è nessuna traccia', !male.length, male.join(' ')) }
for (const k of ['occhi', 'gara', 'sbarra', 'video']) for (const v of [0, 1]) if (VOCI.filter((q) => q.quando({ [k]: v })).length !== 1) prova(`manca la voce di ${k} ${v}`, false)
{ const G = gioca(nuovo(base('scheda', { scelte: { occhi: 1, gara: 0 } }))); const I = G.H.incontri, dette = new Set(); G.passo(); for (let k = 0; k < 2; k++) { const P = posto(T.vie['Saxner II'], 300, 0); G.S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); G.H.d = G.S.d; if (!I.prepara('voce') || !I.parla('voce')) continue; for (let n = 0; n < 7200 && G.H.dialogo; n++) { if (G.H.dialogo.riga?.testo) dette.add(G.H.dialogo.riga.testo); G.passo() } } prova('chi passa racconta le tue scelte', VOCI.filter((v) => v.quando({ occhi: 1, gara: 0 })).every((v) => dette.has(v.dice)), [...dette].join(' | ').slice(0, 200)) }

// ───────── salvataggi
{ const C = seme(5), R = () => [null, undefined, 0, 1, -1, 1e99, NaN, 'x', [], {}, true, 'primo', 'constructor'][C() * 13 | 0]; let rotti = 0, dove = ''; for (let k = 0; k < 3000; k++) { const io = { trama: { fatte: Object.fromEntries(MISSIONI.filter(() => C() < 0.97).map((m) => [m.id, C() < 0.95 ? 2 : R()])), fini: { oro: 1 }, scelte: { occhi: R(), gara: R(), sbarra: R(), corda: R(), video: R() }, epilogo: R(), epiloghi: R(), ora: { id: C() < 0.8 ? STORIE[C() * 12 | 0].id : R(), tappa: C() < 0.5 ? C() * 6 | 0 : R(), arrivo: R(), s: R() } } }
  try { const q = ripara(io); if (MISSIONI.some((m) => q.fatte[m.id] && m.dopo.some((d) => !q.fatte[d])) || ['occhi', 'gara', 'sbarra', 'corda', 'video'].some((c) => ![undefined, 0, 1].includes(q.scelte[c])) || (q.ora && !(q.ora.tappa >= 0))) throw Error('incoerente'); JSON.stringify(q) } catch (e) { rotti++; dove ||= e.message } } prova('tremila salvataggi rovinati si riparano', !rotti, dove) }
{ const io = nuovo({ fatte: Object.fromEntries(MISSIONI.slice(0, MISSIONI.findIndex((m) => m.id === primeDi)).filter((m) => !['finale', 'firma', 'nastro', 'squadra'].includes(m.id)).map((m) => [m.id, 3])) }); ripara(io); prova('prima della Discesa le storie non si vedono', !gioca(io).H.storia.aperte().some((m) => m.storia)) }

// ───────── chi serve si prepara prima di dover comparire
{ const male = []; let insieme = 0, massimo = 0; const attori = new Map(), G = gioca(nuovo(base('macchia'))), via = (f) => new Promise((r) => setTimeout(r, f)), vuota = async () => { while (G.H.chiamando || G.H.attesi?.length) await via(1) }
  G.H.scena = { compagnia: { attori, di(chi) { let a = attori.get(chi.id); if (!a) { massimo = Math.max(massimo, ++insieme); a = { fatto: via(1).then(() => { insieme-- }) }; attori.set(chi.id, a) } return a } } }
  for (const M of MISSIONI) { attori.clear(); G.H.convoca(persone(M)); await vuota(); for (const t of M.tappe) for (const id of [t.chi, t.guardie].flat()) if (id && id !== 'bomba' && !attori.has(PERSONE[id]?.id ?? id)) male.push(`${M.id}: ${id}`) }
  prova('le persone di ogni missione si chiamano in anticipo, una per volta', !male.length && massimo === 1, male.join(' · ') + ' insieme ' + massimo)
  attori.clear(); const g = G.H.storia.datori[0]; G.S.giro.vai(g.x - g.tx * 380, g.z - g.tz * 380, 0); for (let i = 0; i < 90; i++) G.passo(); prova('chi ti aspetta si prepara già da lontano', attori.size > 0, String(attori.size)) }

// ───────── dati: scene, parole, figure
{ const male = [], stati = []; let n = 0; for (const milo of [0, 1]) for (const corda of [0, 1]) for (const arrivo of [null, 'primo', 'secondo']) for (const detto of [false, true]) stati.push({ scelte: { milo, corda }, fatte: {}, tecnica: {}, arrivo, detto })
  for (const [c, nome, chi, se] of [...STORIE.flatMap((M) => [[M.proposta, M.id, [M.chi]], ...M.tappe.filter((t) => t.scena).map((t) => [t.scena, M.id, t.chi ?? [M.chi], t.se])]), ...TRACCE.map((P) => [P.dice, 'traccia ' + P.chi, [P.chi]])]) {
    const visti = new Set(); for (const x0 of stati) { if (se && !se(x0)) continue; const pila = [[]]; let giri = 0; while (pila.length && giri++ < 200) { const via = pila.pop(), D = new Dialogo(c, { persone: Object.fromEntries(chi.map((k) => [k, new Comparsa(PERSONE[k])])), x: { ...x0, scelte: { ...x0.scelte }, fa() {} }, tu: {} }); let k = 0
      for (let i = 0; i < 300 && !D.finito; i++) { if (D.riga) { visti.add(D.riga.testo); D.avanti() } else if (D.scelta) { const o = D.scelta.opzioni; if (k < via.length) D.scelte(o[via[k++]]); else { o.forEach((_, z) => pila.push([...via, z])); break } } } if (D.perso) male.push(`${nome}: manca #${D.perso}`) } }
    for (const b of c) { if (Array.isArray(b)) { n++; if (b[0] !== 'bomba' && !chi.includes(b[0])) male.push(`${nome}: ${b[0]} non è in scena`) } for (const [f, parole] of b.scelte ?? []) { if (!FIGURE.includes(f)) male.push(`${nome}: figura ${f}`); if (parole.split(' ').length > 3) male.push(`${nome}: «${parole}» è lunga`) } }
    const dette = c.filter((b) => Array.isArray(b) && !visti.has(b[1])); if (dette.length) male.push(`${nome}: mai detta «${dette[0][1]}» (${dette.length})`) }
  prova(`nessuna battuta irraggiungibile o senza chi la dice (${n})`, !male.length, male.join(' · ')) }
}
const no = righe.filter((r) => !r).length; console.log(no ? `\n${no} NON passate su ${righe.length}` : `\nTutte passate: ${righe.length}`); process.exit(no ? 1 : 0)
