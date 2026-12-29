// Tre lavori brevi al volante, legati alla storia: le medicine a Luis, Agnes da riportare al maso, la busta da portare al maresciallo con la guardia della Valquieta alle spalle.
// Chi li affida aspetta a bordo strada e presta la sua auto (niente furto). Le persone, i dialoghi, la freccia e la cartina sono quelli di copione.js e palco.js: qui ci si aggancia e basta.
// Nessun premio per chi fa male a qualcuno: contano il tempo, la guida dolce e l'aver seminato chi insegue. Si salva in io.strade { fatte: { id: stelle } }.
//   Lavori(io)   .passo(dt, d, S, A), chiamato da guida-auto.js
import * as THREE from 'three'
import { Comparsa } from './comparse.js'
import { PERSONE } from './personaggi.js'
import { AZIONI } from './movimenti.js'
import { InseguimentoAuto } from './inseguimento-auto.js'
import { sale } from './riparte-auto.js'
import { posto } from './furto-auto.js'
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), P1 = new THREE.Vector3(), M1 = new THREE.Matrix4()
export const AGNES = { id: 'agnes', nome: 'Agnes', tinta: '#e8c7a0', voce: { tono: 1.06, ritmo: 0.88, timbro: 1 } }

export const LAVORI = [
  { id: 'medicine', titolo: 'Le medicine di Luis', chi: 'greta', a: 'luis', daChi: 'da Luis', persona: 'sepp', figura: 'tempo', lunga: [380, 950], auto: { k: 3, tinta: 0x2f5d50 }, monete: 35,
    proposta: [
      ['greta', 'Oh, meno male che passi tu. Sai guidare? Dimmi di sì.', { g: 'aiuto', u: 'preoccupato' }],
      { scelte: [['calma', 'Che cos’è successo?', 'cosa'], ['si', 'Sì. Dove devo andare?', 'dove'], ['no', 'Non adesso', 'no']], muto: 'no' }, '#cosa',
      ['greta', 'Luis ha lasciato qui la sua insulina. Stanotte ha battuto le piste fino alle cinque, e adesso la sua auto non parte.', { g: 'spiega', u: 'serio' }],
      ['greta', 'Al telefono faceva lo spiritoso, ma parlava piano. Io lo conosco: quando parla piano sta male.', { g: 'nega', u: 'preoccupato' }], '#dove',
      ['greta', 'È fermo sulla strada, te lo segno sulla cartina. Prendi la mia familiare, è qui dietro. Le chiavi sono dentro.', { g: 'indica' }],
      { scelte: [['tempo', 'Quanto tempo ho?', 'tempo'], ['si', 'Vado subito', 'si'], ['no', 'Non posso', 'no']], muto: 'no' }, '#tempo',
      ['greta', 'Qualche minuto. Ma le fiale sono di vetro: se prendi le buche come un matto gli porti una borsa di cocci.', { g: 'spiega', u: 'serio' }],
      ['greta', 'E occhio al ghiaccio dietro la chiesa. Dov’è passato lo spazzaneve si tiene, dov’è bianco no.', { g: 'indica' }],
      { scelte: [['si', 'Ci penso io', 'si'], ['no', 'Chiedi a un altro', 'no']], muto: 'no' }, '#si', { fa: 'accetta' }, ['greta', 'Grazie. Io lo tengo al telefono finché arrivi.', { g: 'annuisce' }], '>fine', '#no', ['greta', 'Va bene. Se cambi idea, io sono qui. Ma non metterci tanto.', { g: 'spalle', u: 'triste' }]],
    arrivo: [
      ['luis', 'Ah, eccola. Dai qua… Un attimo solo.', { g: 'saluta' }], ['luis', 'Fatto. Fra dieci minuti torno una persona. Greta è arrabbiata?', { u: 'sornione' }],
      { scelte: [['cuore', 'È preoccupata', 'pre'], ['ride', 'Furibonda', 'furi']], muto: 'pre' }, '#pre', ['luis', 'Lo so. È che stanotte non potevo fermarmi: mi hanno mandato a spianare dove non avevo mai spianato.', { g: 'gratta', u: 'serio' }], '>dopo',
      '#furi', ['luis', 'Ah! Allora sta bene anche lei. Però stanotte non potevo fermarmi, davvero.', { g: 'ride', u: 'felice' }], '#dopo',
      ['luis', 'C’erano due della Valquieta con i pali. Mi fanno: tu spiana qui, e domani scrivi che non hai visto niente.', { g: 'spiega', u: 'serio' }],
      { scelte: [['parla', 'E tu che cosa hai scritto?', 'scritto'], ['spia', 'Dove, di preciso?', 'dove']], muto: 'scritto' }, '#scritto', ['luis', 'Niente. Il foglio è bianco, nel cassetto del gatto. Un foglio bianco non è una bugia, no?', { g: 'spalle' }], '>via', '#dove', ['luis', 'Sotto la cresta, dove la neve fa quel rumore di tamburo. Tu lì non andarci.', { g: 'indica', u: 'preoccupato' }],
      '#via', ['luis', 'Vai, che ti ho fatto perdere la mattina. L’auto lasciala pure a me, la riporto io a Greta.', { g: 'saluta', u: 'felice' }]] },

  { id: 'agnes', titolo: 'Agnes torna al maso', chi: 'toni', figura: 'aiuto', lunga: [420, 1000], auto: { k: 0, tinta: 0x8a2b24 }, monete: 30,
    proposta: [
      ['toni', 'Tu guidi, vero? Ho una cosa da chiederti, e non è una lezione.', { g: 'saluta' }], { scelte: [['parla', 'Dimmi', 'dimmi'], ['no', 'Ho fretta', 'no']], muto: 'no' }, '#dimmi',
      ['toni', 'Agnes, la mia maestra di scuola. Ottantuno anni. È qui vicino con due borse e l’autobus con questo ghiaccio non sale fino a casa sua.', { g: 'spiega' }],
      ['toni', 'La porterei io, ma con la schiena che ho non entro neanche nella mia macchina. È piccola, rossa, ed è lì.', { g: 'indica', u: 'sornione' }],
      { scelte: [['ride', 'La tua maestra è severa?', 'severa'], ['si', 'La porto io', 'si'], ['no', 'Non posso', 'no']], muto: 'no' }, '#severa', ['toni', 'Mi ha bocciato due volte. Se freni di colpo boccia anche te.', { g: 'ride', u: 'felice' }], ['toni', 'E lasciala parlare. Lassù non sale mai nessuno, e lei di cose ne ha viste.', { u: 'serio' }],
      { scelte: [['si', 'Va bene, vado', 'si'], ['no', 'Un’altra volta', 'no']], muto: 'no' }, '#si', { fa: 'accetta' }, ['toni', 'Grazie. Tengo il telefono acceso, così mi saluta.', { g: 'annuisce' }], '>fine', '#no', ['toni', 'Capito. Le tengo compagnia io, finché ce la faccio a stare in piedi.', { g: 'spalle' }]],
    viaggio: [
      ['agnes', 'Che bello, il riscaldamento. Mio marito diceva che è un vizio.'], ['toni', 'Buongiorno, signora maestra. La sentite, la mia macchina, come va bene?'], ['agnes', 'Toni! Si dice «la sente». Sessant’anni, e ancora sbagli.'], ['toni', 'Sì, signora maestra.'],
      ['agnes', 'Questa strada l’ha fatta mio marito, con altri undici. Un inverno intero, con le pale. Adesso la vogliono chiudere.'], ['toni', 'Chi, la vuole chiudere?'], ['agnes', 'Quelli della Valquieta. È venuta una signora elegante, con un foglio. Mi compra il maso, dice, e mi trova un bell’appartamento in città.'], ['toni', 'E lei che cosa ha risposto?'],
      ['agnes', 'Che ho le galline. Lei ha riso. Poi ha smesso, e mi ha detto che d’inverno, lassù, da sola, può succedere di tutto.'], ['toni', 'Agnes… questa è una minaccia.'], ['agnes', 'Lo so benissimo che cos’è, Toni. Ho insegnato grammatica per quarant’anni.'], ['agnes', 'Il foglio però l’ho tenuto. C’è una firma, sotto. Un giorno lo do a qualcuno che sa leggere.']],
    saluti: ['Eccoci. Grazie, sei stato un vero aiuto.', 'Se vedi Toni, digli che la schiena si cura spalando, non sedendosi.', 'E tu guida sempre così, che la strada è di tutti.'] },

  { id: 'fuga', titolo: 'La busta della Valquieta', chi: 'milo', a: 'cardamone', daChi: 'dal maresciallo', persona: 'cardamone', figura: 'spia', lunga: [500, 1200], auto: { k: 4, tinta: 0x35506e }, monete: 50,
    proposta: [
      ['milo', 'Non guardarti intorno. Fai finta che ti stia chiedendo la strada.', { g: 'indica', u: 'preoccupato' }], { scelte: [['parla', 'Che cosa hai combinato?', 'cosa'], ['no', 'Non voglio saperlo', 'no']], muto: 'no' }, '#cosa',
      ['milo', 'Facevo le pulizie negli uffici della Valquieta. Sul tavolo c’erano due registri della neve. Due, per gli stessi giorni.', { g: 'spiega', u: 'serio' }], ['milo', 'In uno la montagna tiene. Nell’altro no. Indovina quale mostrano in Comune.', { g: 'accusa', u: 'arrabbiato' }],
      { scelte: [['foto', 'Li hai fotografati?', 'foto'], ['spia', 'Qualcuno ti ha visto?', 'visto']], muto: 'visto' }, '#foto', ['milo', 'Meglio. Li ho presi. Sono in questa busta.', { g: 'annuisce', u: 'sornione' }], '#visto', ['milo', 'Kassian, la guardia. Ha un fuoristrada nero e non ha l’aria di uno che si stanca.', { g: 'nega', u: 'preoccupato' }],
      ['milo', 'Il maresciallo mi aspetta giù, sulla strada. Ma io ho la patente da tre settimane, e se mi prende lui i registri spariscono.', { g: 'aiuto', u: 'preoccupato' }],
      { scelte: [['via', 'Dammi la busta', 'si'], ['parla', 'E se mi prende?', 'prende'], ['no', 'È troppo per me', 'no']], muto: 'no' }, '#prende', ['milo', 'Ti chiude la strada e vuole la busta, non te. Non farti male per della carta: ne ho un’altra copia. Ma gli originali valgono di più.', { g: 'spiega', u: 'serio' }],
      ['milo', 'Se lo semini non serve correre: gira dietro una casa, spegni i fari e aspetta. Lui guarda le luci.', { g: 'indica' }], { scelte: [['via', 'Dammi la busta', 'si'], ['no', 'Non me la sento', 'no']], muto: 'no' },
      '#si', { fa: 'accetta' }, ['milo', 'La mia auto è questa blu. Ti prego, non graffiarla: è di mia madre.', { g: 'indica', u: 'triste' }], '>fine', '#no', ['milo', 'Hai ragione. Aspetto che faccia buio. Se ci ripensi, io sono qui che chiedo la strada.', { g: 'spalle', u: 'triste' }]],
    arrivo: [
      ['cardamone', 'Buongiorno. Lei non è Milo.', { g: 'saluta', u: 'serio' }], { scelte: [['via', 'Mi ha dato questa', 'busta'], ['ride', 'Si vede tanto?', 'vede']], muto: 'busta' }, '#vede', ['cardamone', 'Milo quando parcheggia prende il marciapiede. Mi dia la busta.', { u: 'sornione' }],
      '#busta', ['cardamone', 'Dunque… quattordici febbraio. Qui stabile. Qui pericolo forte. Stessa mano, stesso giorno.', { g: 'indica', u: 'stupito' }], { scelte: [['pugno', 'Adesso li arresta?', 'arresta'], ['calma', 'Basta come prova?', 'prova']], muto: 'prova' },
      '#arresta', ['cardamone', 'Adesso li leggo due volte, poi li faccio leggere a un giudice. La fretta la lasci a chi scappa.', { g: 'nega', u: 'serio' }], '>poi', '#prova', ['cardamone', 'Da sola no. Ma è il primo filo, e io i fili li tiro piano.', { g: 'spiega', u: 'serio' }],
      '#poi', ['cardamone', 'Un’ultima cosa. Un fuoristrada nero mi è passato davanti due volte, e la seconda ha visto me ed è tornato indietro.', { g: 'indica' }], ['cardamone', 'Lei non ha visto nessuno, io non ho visto a che velocità è arrivato. Vada, e grazie.', { g: 'saluta', u: 'sornione' }]] },
]

export class Lavori {
  constructor(io, caso = Math.random) { this.io = io; this.caso = caso; this.t = 0; this.posti = null; this.ora = null }
  get H() { return this.S?.R?.extra?.vivi?.H }
  salvati() { const o = this.H.io, v = o.strade && typeof o.strade === 'object' ? o.strade : (o.strade = {}); if (!v.fatte || typeof v.fatte !== 'object') v.fatte = {}; for (const k in v.fatte) if (!LAVORI.some((l) => l.id === k)) delete v.fatte[k]; return v }
  // ───────── Dove
  /** Un bordo di strada con lo spazio per un'auto e una persona, fuori dalla carreggiata. */
  piazzola(i, k) {
    const M = this.io.M, T = M.paese.traffico, t = T.tratti[i], a = t.P[k], b = t.P[k + 6]; if (!a || !b) return null; const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / l, tz = (b[2] - a[2]) / l, y = a[1]
    const libero = (x, z) => !M.urto?.(x, z) && !M.paese.muro?.(x, z) && !M.paese.macchine.urto?.(x, z) && (this.io.via(x, z)?.d ?? 99) > t.m + 0.7, piano = (x, z) => Math.abs(this.io.suolo(x, z) - y) < 0.55
    for (const f of [1, -1]) { const m = t.m + 1.75, p = (av, la) => [a[0] + tx * av * f - tz * la * f, a[2] + tz * av * f + tx * la * f]; let ok = true; for (const av of [-2.6, 0, 2.6, 5.4]) for (const la of [m - 0.7, m + 1]) { const [x, z] = p(av, la); if (!libero(x, z) || !piano(x, z)) { ok = false; break } } if (!ok) continue
      const [cx, cz] = p(0, m), [px, pz] = p(5.2, m - 0.1); return { i, k, x: px, z: pz, tx: tx * f, tz: tz * f, auto: { x: cx, z: cz, rotta: Math.atan2(tx * f, -tz * f) }, strada: [a[0], a[2]] } }
    return null
  }
  /** Un posto in piedi a bordo strada: chi aspetta, chi riceve. */
  bordo(i, k) {
    const M = this.io.M, t = M.paese.traffico.tratti[i], a = t.P[k], b = t.P[k + 3]; if (!a || !b) return null; const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / l, tz = (b[2] - a[2]) / l
    for (const f of [1, -1]) for (const la of [t.m + 1, t.m + 1.7, t.m + 2.5]) { const x = a[0] - tz * la * f, z = a[2] + tx * la * f; if (this.sgombro(x, z, 0.5) && Math.abs(this.io.suolo(x, z) - a[1]) < 0.7) return { i, k, x, z, tx: tx * f, tz: tz * f, strada: [a[0], a[2]] } }
    return null
  }
  sgombro(x, z, r = 0) { const M = this.io.M; if ((this.io.via(x, z)?.d ?? 99) < (this.io.via(x, z)?.m ?? 0) + 0.6) return false; for (const [a, b] of r ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) if (M.urto?.(x + a, z + b) || M.paese.muro?.(x + a, z + b) || M.paese.macchine.urto?.(x + a, z + b)) return false; return true }
  /** Un'auto già parcheggiata in paese, con la portiera libera, la via d'uscita e il posto per chi la presta. */
  parcheggiata(p0, W) {
    const e = p0.m.elements, l = Math.hypot(e[8], e[10]) || 1, s = e[8] / l, c = e[10] / l, x0 = e[12], z0 = e[14], w = W.presso(x0, z0); if (w.d > 26) return null; const p = (av, sx) => [x0 + s * av + c * sx, z0 + c * av - s * sx], K = this.io.M.paese.macchine, M = this.io.M, vuoto = (x, z) => !M.urto?.(x, z) && !M.paese.muro?.(x, z) && !K.urto?.(x, z)
    if (![0.4, -0.6].every((av) => vuoto(...p(av, 1.75)))) return null; if (![1, -1].some((v) => [4, 5.5, 7].every((n) => vuoto(...p(n * v, 0)) && Math.abs(this.io.suolo(...p(n * v, 0)) - e[13]) < 0.9))) return null
    for (const [av, sx] of [[1.6, 2.7], [-1.8, 2.7], [3.6, 1.6], [-3.8, 1.6], [3.4, -1.8], [-3.6, -1.8]]) { const [x, z] = p(av, sx); if (!this.sgombro(x, z, 0.4) || Math.abs(this.io.suolo(x, z) - e[13]) > 0.5) continue; const [gx, gz] = p(0, 2.2), n = Math.hypot(x - gx, z - gz) || 1, t = M.paese.traffico.tratti[w.i].P, a = t[Math.max(0, w.k - 3)], b = t[Math.min(t.length - 1, w.k + 3)], u = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, v = this.sgombro(x - (b[0] - a[0]) / u * 26, z - (b[2] - a[2]) / u * 26) ? 1 : -1; void n; return { i: w.i, k: w.k, x, z, tx: v * (b[0] - a[0]) / u, tz: v * (b[2] - a[2]) / u, auto: { x: x0, z: z0, rotta: Math.atan2(s, -c), p0 } } }
    return null
  }
  /** Dove poggia l'auto prestata: quella che c'era già, o la strada sotto le ruote. */
  matrice(q) {
    if (q.p0) return q.p0.m.clone(); const s = Math.sin(q.rotta), c = -Math.cos(q.rotta), av = new THREE.Vector3(s, 0, c), y = (x, z) => this.io.suolo(x, z); av.y = (y(q.x + s * 1.4, q.z + c * 1.4) - y(q.x - s * 1.4, q.z - c * 1.4)) / 2.8; av.normalize()
    const su = new THREE.Vector3(0, 1, 0), sx = new THREE.Vector3().crossVectors(su, av).normalize(); su.crossVectors(av, sx); return new THREE.Matrix4().makeBasis(sx, su, av).setPosition(q.x, y(q.x, q.z), q.z)
  }
  /** Con quell'auto, lì, si riesce davvero ad aprire e salire? È lo stesso controllo del comando «Sali». */
  sisale(M, q) { const io = this.io, m = io.M.paese.macchine.modelli[M.auto.k]; return !m || posto(io.mis(m), io.libero({ posa: { m: this.matrice(q) }, p: q.p0 }), 1, true) }
  /** Tre posti in paese e tre arrivi raggiungibili per strada; un poco per fotogramma. */
  *cerca() {
    const io = this.io, T = io.M.paese.traffico, W = io.insegue.rete, C = T.bus ?? { x: 256, z: -1340 }, L = [], D = []; for (const p of [...io.M.paese.macchine.posti]) { if (Math.hypot(p.x - C.x, p.z - C.z) > 600) continue; const q = this.parcheggiata(p, W); if (q) D.push(q); yield }
    for (let i = 0; i < T.tratti.length; i++) { const t = T.tratti[i]; if (t.P.length < 30 || t.viva === false) continue; for (let k = 10; k < t.P.length - 12; k += 7) { const q = this.bordo(i, k); if (q) L.push(q); if (D.length < 60 && k % 2 === 0) { const a = this.piazzola(i, k); if (a) D.push(a) } yield } }
    const via = (a, b) => Math.hypot(a.x - b.x, a.z - b.z); L.sort((a, b) => via(a, C) - via(b, C)); D.sort((a, b) => via(a, C) - via(b, C)); this.trovati = [D.length, L.length]; const presi = [], fuori = {}
    for (const M of LAVORI) {
      let fatto = null; for (const q of D) { if (via(q, C) < 24 || presi.some((p) => via(p, q) < 55) || !this.sisale(M, q.auto)) continue; let meglio = null; for (let n = 0; n < L.length; n += 3) { const a = L[n]; if (presi.some((p) => via(p, a) < 45) || via(a, q) < 150) continue; const r = W.cammino({ i: q.i, k: q.k }, { i: a.i, k: a.k }); yield; if (!r || r.m < M.lunga[0] * 0.6 || r.m > M.lunga[1]) continue; const v = Math.min(r.m, M.lunga[0] * 1.5); if (!meglio || v > meglio.v) meglio = { v, a, m: r.m } } if (meglio) { fatto = { da: q, a: meglio.a, m: meglio.m }; break } }
      if (fatto) { fuori[M.id] = fatto; presi.push(fatto.da, fatto.a); if (M.id === 'agnes') { const q = L.filter((p) => via(p, fatto.da) > 22 && via(p, fatto.da) < 170 && presi.every((o) => via(o, p) > 14)).sort((a, b) => via(a, fatto.da) - via(b, fatto.da))[0]; if (q) { fatto.sale = q; presi.push(q) } else delete fuori.agnes } }
    } return fuori
  }
  // ───────── L'aggancio al copione
  aggancia(H) {
    if (this.di === H) return; this.di = H; const io = this, S = H.storia, scena = H.scena, rinfresca = S.rinfresca.bind(S), proponi = H.proponi.bind(H), meta = H.meta.bind(H), tutte = H.tutte.bind(H), interrompi = H.interrompi.bind(H)
    S.rinfresca = (v) => { S.datori = S.datori.filter((g) => !g.strada); rinfresca(v); if (io.g && !io.ora) S.datori.push(io.g) }; H.proponi = (g) => (io.ora ? false : g.strada ? io.propone(g) : proponi(g)); H.meta = () => io.meta() ?? meta()
    H.tutte = () => { const L = tutte(); for (const C of io.ora?.C ? [io.ora.C, io.g.C] : io.ora ? [io.g.C] : []) if (!L.includes(C) && Math.hypot(C.x - H.d.x, C.z - H.d.z) < 160) L.push(C); return L }; H.interrompi = (da) => { interrompi(da); if (da === 'arresto' && io.ora) io.perde('I carabinieri ti hanno fermato: il lavoro salta') }
    const R = scena?.regia; if (R) { const scrivi = R.scriviCompito.bind(R), lascia = R.lascia; R.scriviCompito = (q) => scrivi(q ?? (H.attivo && !H.dialogo ? io.compito() : null)); R.lascia = () => (io.ora ? io.perde('Lavoro lasciato') : lascia?.()) }
  }
  /** Chi ha bisogno adesso: uno per volta, in ordine. Finiti tutti e tre si può ricominciare alla prossima partita. */
  prossimo() { const F = this.salvati().fatte; this.finiti ??= {}; return LAVORI.find((M) => !F[M.id] && this.posti[M.id]) ?? LAVORI.find((M) => !this.finiti[M.id] && this.posti[M.id]) }
  prepara() {
    const M = this.prossimo(); if (!M) return; const P = this.posti[M.id], q = P.da, C = new Comparsa(PERSONE[M.chi], { x: q.x, z: q.z, rotta: Math.atan2(-q.tz, -q.tx) }); C.bastoni = 'neve'
    this.g = { chiave: `s:${M.id}`, M, x: q.x, z: q.z, tx: q.tx, tz: q.tz, strada: true, storia: false, C, P }; this.mettiAuto(M, q.auto); this.H.storia.datori.push(this.g)
  }
  /** L'auto prestata: parcheggiata a bordo strada, aperta. guida-auto.js la tratta come un'auto vuota, ma prenderla non è un furto. */
  mettiAuto(M, q) {
    const K = this.io.M.paese.macchine; this.togliAuto(); this.era = q.p0 ?? null; if (q.p0) this.leva(q.p0)
     const { chi: _, modello: __, ...p } = K.nuova(700 + LAVORI.indexOf(M), M.auto); void _; void __; p.m = this.matrice(q); Object.assign(p, { x: q.x, z: q.z, moto: [0, 0, 0, 0], prestata: M.id }); this.posa(p); this.p = p
  }
  posa(p) { const K = this.io.M.paese.macchine, h = Math.floor(p.x / 16) * 8192 + Math.floor(p.z / 16); K.posti.push(p); if (!K.celle.get(h)) K.celle.set(h, []); K.celle.get(h).push(p); K.da = [1e9, 1e9] }
  leva(p) { const K = this.io.M.paese.macchine, i = K.posti.indexOf(p), L = K.celle.get(Math.floor(p.x / 16) * 8192 + Math.floor(p.z / 16)), j = L?.indexOf(p) ?? -1; if (i >= 0) K.posti.splice(i, 1); if (j >= 0) L.splice(j, 1); K.da = [1e9, 1e9] }
  /** Se nessuno l'ha presa, al suo posto torna l'auto di prima. */
  togliAuto() { const p = this.p; if (!p) return; this.p = null; if (this.io.cand?.p === p) this.io.lascia(this.io.cand); this.leva(p); if (this.era) this.posa(this.era); this.era = null }
  propone(g) {
    const H = this.H, x = { fa: (che) => { if (che === 'accetta') x.si = true } }; if (!H.filo.occupa('incontro', 1)) return false; H.incontri.smetti(); H.apri(g.M.proposta, { [g.M.chi]: g.C }, x, () => { H.filo.lascia('incontro'); H.torna(g); if (x.si) this.parte(g); else H.storia.no.set(g.chiave, { via: false }) }, { giraTi: g }); return true
  }
  parte(g) {
    const H = this.H, M = g.M, P = g.P; this.ora = { M, P, t: 0, tappa: 'auto', scosse: 0, tempo: Math.round(P.m / 7.5 + 50), corsa: 0, detto: 0, voce: 0 }; H.storia.datori = H.storia.datori.filter((q) => q !== g); if (H.storia.scelto === g.chiave) H.storia.scelto = null; H.manda('missione', { id: 's:' + M.id, stato: 'parte' })
    if (M.a) this.ora.C = new Comparsa(PERSONE[M.persona], { x: P.a.x, z: P.a.z, rotta: Math.atan2(-P.a.tz, -P.a.tx) }); if (M.id === 'agnes') this.aspetta(P.sale)
  }
  // ───────── Lo schermo
  meta() { const O = this.ora, P = O?.P; if (!O) return null; const q = O.tappa === 'auto' ? (this.p ?? O.macchina?.f ?? P.da) : O.tappa === 'sale' ? P.sale : P.a; return { x: q.x, z: q.z, nome: O.M.titolo, figura: 'gara', chiave: `ora:s:${O.M.id}:${O.tappa}` } }
  compito() {
    const O = this.ora; if (!O) return null; const f = O.M.figura, d = this.H.d, l = Math.round(Math.hypot(O.P.a.x - d.x, O.P.a.z - d.z) / 10) * 10
    if (O.tappa === 'auto') return { figura: f, testo: this.p ? 'Sali sull’auto prestata' : 'Torna in auto' }
    if (O.tappa === 'sale') return { figura: f, testo: O.salendo ? 'Aspetta che salga' : 'Accosta vicino ad Agnes' }
    if (O.tappa === 'mano') return { figura: 'aiuto', testo: `Scendi e va’ ${O.M.daChi}` }
    if (O.M.id === 'medicine') { const r = Math.max(0, O.tempo - O.corsa); return { figura: 'tempo', testo: `${Math.floor(r / 60)}:${String(Math.floor(r % 60)).padStart(2, '0')} · ${l} m`, k: 1 - O.scosse, tono: O.scosse > 0.6 ? 'male' : r < 25 || O.scosse > 0.3 ? 'occhio' : 'bene' } }
    if (O.M.id === 'agnes') return { figura: 'cuore', testo: O.scosse > 0.6 ? 'Piano!' : `Al maso · ${l} m`, k: 1 - O.scosse, tono: O.scosse > 0.6 ? 'male' : O.scosse > 0.3 ? 'occhio' : 'bene' }
    return { figura: 'spia', testo: O.preso > 0.3 ? 'Riparti!' : O.seguito ? 'Semina il fuoristrada nero' : `Dal maresciallo · ${l} m`, k: O.preso > 0 ? 1 - O.preso : null, tono: O.seguito ? 'male' : 'bene' }
  }
  radio(chi, testo) { if (chi === 'agnes') { this.H.scena?.radio?.(AGNES, testo, true); const g = this.ora?.g; if (g) this.io.dici(g, 0, testo, 1.6 + testo.length / 15) } else this.H.radio(chi, testo) }
  // ───────── Agnes: una persona vera della folla, che aspetta, sale e scende con le portiere di sempre
  aspetta(q) {
    const io = this.io, palco = new THREE.Group(); palco.name = 'gente-auto'; palco.matrixAutoUpdate = false; palco.matrix.makeRotationY(Math.atan2(q.tx, q.tz)).setPosition(q.x, io.suolo(q.x, q.z), q.z); palco.updateMatrixWorld(true); io.M.scena.add(palco); const suolo = (x, z) => { P1.set(x, 0, z).applyMatrix4(palco.matrixWorld); return io.suolo(P1.x, P1.z) - palco.matrix.elements[13] }
    const o = { posto: 'd', dietro: false, lato: -1, stato: 'fuori', t: 0, fa: 'aiuta', ritardo: 0.2, seme: 811, tipo: 'nonna' }, g = { palco, C: null, chi: [o], t: 0, parte: null, ferma: 0, auto: null }; g.gruppo = io.P.gruppo({ G: palco, nome: 'auto', seme: 811, suolo, gente: [{ tipo: 'nonna', x: 0, z: 0, y: 0, giro: Math.PI / 2, seme: 811, energia: 0.4, recita: (p, dt) => this.recita(g, o, p, dt) }] }); io.gruppi.push(g); this.ora.g = g
  }
  recita(g, o, p, dt) {
    if (o.stato !== 'fuori') return; const c = p.corpo, q = o.va, io = this.io; o.t += dt; p.reaz = p.fuga = null; const verso = (a, k) => { c.giro += gira(a - c.giro) * Math.min(1, dt * k) }, fermo = () => { c.vx = c.vz = 0; c.y = c.suolo(c.x, c.z) }, e = g.gruppo.eroe
    if (!q || o.arrivata) { fermo(); if (e) { verso(Math.atan2(e.x - c.x, e.z - c.z), 3); if (Math.hypot(e.x - c.x, e.z - c.z) < 14) c.guarda?.(e.x, e.y + 1.5, e.z, 0.7) } AZIONI.sta(c, p.t, p.m); const n = e ? Math.hypot(e.x - c.x, e.z - c.z) : 99; if (o.arrivata ? o.t < 3 : n < 45 && n > 8 && o.t % 5 < 2.4) { c.mano(1, -0.36, 1.66 + 0.02 * Math.sin(o.t * 3), 0.16); c.palmo(1, 0, 0.1, 1, 0.1, 1, 0); c.dita(1, 0.08, 0.2) } return }
    g.C = q; g.auto = q; const m2 = sale(io, g, o, p); if (!m2) return // alla portiera: da qui la posa è quella di riparte-auto.js
    M1.copy(g.palco.matrixWorld).invert().multiply(q.vera.g.matrixWorld); const I = M1.clone().invert(), l = P1.set(c.x, 0, c.z).applyMatrix4(I); let x = m2.x, z = m2.z; if (l.x > -1.05 && l.z > -5 && m2.l > 0.6) { const a = P1.set(l.x > 0.9 && l.z > -3 ? 1.6 : -1.8, 0, -3.6).applyMatrix4(M1), u = Math.hypot(a.x - c.x, a.z - c.z) || 1; x = (a.x - c.x) / u; z = (a.z - c.z) / u } // dall'altra parte: si passa dietro l'auto
    verso(Math.atan2(x, z), 5); const v = m2.l > 1 ? 1.15 : 0.7; c.vx = x * v; c.vz = z * v; c.x += c.vx * dt; c.z += c.vz * dt; c.y = c.suolo(c.x, c.z); AZIONI.cammina(c, p.t, p.m)
    if (o.t > 24) { o.stato = 'siede'; o.risale = 0.01; o.chiusa = false } // mai bloccati ad aspettarla
  }
  // ───────── Ogni fotogramma
  passo(dt, d, S, A) {
    this.S = S; this.A = A; this.t += dt; const H = this.H, io = this.io; if (!H?.storia || !io.insegue || !io.M.paese.macchine?.modelli) return; this.aggancia(H)
    if (!this.posti) { if (this.t < 4) return; this.lavoro ??= this.cerca(); const fine = performance.now() + 1; do { const r = this.lavoro.next(); if (r.done) { this.posti = r.value; break } } while (performance.now() < fine); return }
    for (const C of [this.g?.C, this.ora?.C]) if (C) { C.sci = false; C.bastoni = 'nessuno'; C.y = io.suolo(C.x, C.z) } // qui si sta in scarpe, sull'asfalto
    this.banda?.passo(dt, d, S, A); if (!this.ora) { if (!this.g && (this.sosta = (this.sosta ?? 0) - dt) < 0) { this.sosta = 5; this.prepara() } if (this.g && !H.storia.datori.includes(this.g)) H.storia.datori.push(this.g); return }
    const O = this.ora, M = O.M, q = io.G.fase === 'guida' && io.G.q?.auto ? io.G.q : null; O.t += dt; if (q) O.macchina = q; if (H.dialogo) return; if (H.storia.ora) return this.perde('Lavoro lasciato'); const la = Math.hypot(O.P.a.x - d.x, O.P.a.z - d.z); if (S.giro?.salita && la > 500 || la > 2600) return this.perde('Troppo lontano: lavoro lasciato')
    if (O.tappa === 'auto') { if (!q) return; if (q.p === this.p) this.p = null; O.tappa = M.id === 'agnes' && !O.seduta ? 'sale' : 'viaggio'; if (!O.via) { O.via = true; O.vita = q.vita; if (M.id === 'fuga') this.insegui() ; this.radio(M.chi, M.id === 'medicine' ? 'Vedi il punto sulla cartina? Luis è lì. Piano sul ghiaccio!' : M.id === 'agnes' ? 'Agnes è poco più avanti, con le borse. Accostati bene, che non debba camminare nella neve.' : 'È lui! Il fuoristrada nero, dietro di te! Vai!') } return }
    if (O.via) O.corsa += dt; if (!q && O.tappa !== 'mano') { if (O.tappa === 'viaggio' && M.a && la < 16) O.tappa = 'mano'; else if (!io.G.q) { O.tappa = 'auto'; return } }
    if (q) this.scossa(O, q, dt); if (O.scosse >= 1) return this.perde(M.id === 'medicine' ? 'Le fiale si sono rotte' : 'Agnes ha avuto paura e vuole scendere')
    if (M.id === 'medicine' && O.corsa > O.tempo + 60) return this.perde('Troppo tardi: è arrivata l’ambulanza'); if (M.id === 'agnes') return this.agnes(O, q, dt, la)
    if (M.id === 'fuga') this.fuga(O, q, dt); if (this.ora !== O) return
    if (O.tappa === 'viaggio' && la < 18 && Math.abs(q?.f.v ?? 0) < 1.5) { if (O.seguito) { if ((O.avviso = (O.avviso ?? 0) - dt) < 0) { O.avviso = 6; A?.avviso?.('Non con lui dietro: prima seminalo', 'occhio', 2200) } } else O.tappa = 'mano' }
    if (O.tappa === 'mano') { if (la > 40) { O.tappa = q ? 'viaggio' : 'auto'; return } if (!io.G.q && la < 4.2 && d.v < 3) this.consegna(O) }
  }
  /** Le frenate e le botte contano: di fianco, in lungo e contro le cose. */
  scossa(O, q, dt) {
    const f = q.f, g = Math.max(Math.abs(f.lat ?? 0) - 4.6, Math.abs(f.acc ?? 0) - 5.6, 0), botta = Math.max(0, (O.vita ?? q.vita) - q.vita); O.vita = q.vita; if (O.M.id === 'fuga' || O.tappa === 'sale') return; O.scosse = limita(O.scosse + dt * g * 0.07 + botta * 1.6 - dt * 0.004, 0, 1)
    if ((O.zitto = (O.zitto ?? 0) - dt) < 0 && (g > 0.8 || botta > 0.04)) { O.zitto = 7; if (O.M.id === 'agnes') this.radio('agnes', ['Piano, ho le uova nella borsa!', 'Non siamo mica in gara!', 'Mio marito guidava così. Una volta sola.'][O.sgridate = ((O.sgridate ?? -1) + 1) % 3]); else this.A?.avviso?.('Le fiale! Piano!', 'occhio', 1500) }
  }
  consegna(O) { const H = this.H; if (!H.filo.occupa('incontro', 1)) return; H.incontri.smetti(); const x = { fa() {} }; H.apri(O.M.arrivo, { [O.M.a]: O.C }, x, () => { H.filo.lascia('incontro'); const i = H.comparse.indexOf(O.C); if (i >= 0) H.comparse.splice(i, 1); this.vince(O) }) }
  agnes(O, q, dt, la) {
    const g = O.g, o = g.chi[0], c = g.gruppo.gente?.[0]?.corpo, d = this.H.d
    if (O.tappa === 'sale') {
      if (!q || !c) return; const l = P1.set(c.x, 0, c.z).applyMatrix4(g.palco.matrixWorld).distanceTo(P1.clone().set(d.x, P1.y, d.z)); O.salendo = !!o.va
      if (!o.va && l < 11 && Math.abs(q.f.v) < 0.5) { if (q.g?.chi.some((x) => x.stato === 'siede')) { this.A?.avviso?.('In quest’auto c’è già qualcuno', 'occhio', 2000); return } if (q.g) q.g.auto = null; q.g = g; o.va = q; o.t = 0; this.radio('agnes', 'Buongiorno! Un momento, che salgo piano.') } else if (o.va && o.stato === 'fuori' && l > 20) { o.va = null; g.auto = null; q.g = null }
      if (o.stato === 'siede' && o.risale < -0.7) { O.tappa = 'viaggio'; O.seduta = true; O.salendo = false; g.corsa = true; O.voce = 2.5; O.auto = q } return
    }
    if (o.stato === 'siede' && O.detto < O.M.viaggio.length && (O.voce -= dt) < 0) { const [chi, t] = O.M.viaggio[O.detto++]; this.radio(chi, t); O.voce = 2.4 + t.length / 14 }
    if (o.stato === 'siede' && o.uscito === undefined && la < 16 && q && Math.abs(q.f.v) < 0.4) { o.risale = undefined; o.uscito = g.t; o.detto = true; o.va = null }
    if (o.stato === 'fuori' && !o.arrivata) { o.arrivata = true; o.t = 0; O.voce = 0; O.n = 0 } if (o.arrivata && (O.voce -= dt) < 0) { if (O.n < O.M.saluti.length) { const t = O.M.saluti[O.n++]; this.radio('agnes', t); O.voce = 2 + t.length / 14 } else this.vince(O) }
  }
  // ───────── La fuga: Kassian e il fuoristrada nero, con la stessa guida dei carabinieri. Vuole la busta, non te.
  insegui() { const io = this.io; this.banda ??= new InseguimentoAuto(io, this.caso, { k: 7, tinta: 0x101215 }); this.banda.comincia() }
  fuga(O, q, dt) { const B = this.banda; O.seguito = B.attivo && B.cerca; O.preso = B.presa; if (B.presa >= 1) return this.perde('Kassian si è ripreso la busta. Ma Milo ne ha un’altra copia'); if (B.seminato && !O.libero) { O.libero = true; this.radio('milo', 'Non lo vedo più! Ce l’hai fatta! Adesso vai dal maresciallo, senza correre.') } if (O.t > 420 && B.cerca) B.smetti(); void q; void dt }
  // ───────── Come finisce
  stelle(O) { if (O.M.id === 'medicine') return O.corsa <= O.tempo && O.scosse < 0.25 ? 3 : O.corsa <= O.tempo ? 2 : 1; if (O.M.id === 'agnes') return O.scosse < 0.2 ? 3 : O.scosse < 0.5 ? 2 : 1; return O.corsa < 150 ? 3 : O.corsa < 260 ? 2 : 1 }
  vince(O) {
    const H = this.H, M = O.M, F = this.salvati().fatte, primo = !F[M.id], stelle = this.stelle(O), monete = primo ? M.monete : 10; F[M.id] = Math.max(F[M.id] ?? 0, stelle); this.finiti[M.id] = true; H.moneta(monete); H.salva(); H.manda('missione', { id: 's:' + M.id, stato: 'fatta' }); this.chiudi(O); H.fatta({ titolo: M.titolo, stelle, monete, capi: [], primo })
  }
  perde(perche) { const O = this.ora; if (!O) return; this.A?.avviso?.(perche, 'info', 3200); this.H.suona?.('perso'); this.H.manda('missione', { id: 's:' + O.M.id, stato: 'persa' }); const o = O.g?.chi[0]; if (o?.stato === 'siede') { o.risale = undefined; o.uscito = O.g.t; o.detto = true; o.va = null } this.chiudi(O) }
  chiudi(O) { if (O.g) { if (!O.g.auto) this.io.togli(O.g); else O.g.chi[0].arrivata = true } this.ora = null; this.banda?.smetti(); this.togliAuto(); this.g = null; this.sosta = 20 }
}
