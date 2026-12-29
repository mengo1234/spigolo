// Le parole del fermo: che cosa dicono i carabinieri secondo il carattere, che cosa puoi rispondere, in che ordine va la scena.
// Il copione si scrive mentre si parla, perché dipende da quello che rispondi; lo fa andare dialogo.js. Nessuna grafica.
// Chi gioca può essere chiunque: niente parole al maschile o al femminile.
import { REATI } from './fermo.js'

/** Battute per carattere: p paziente, r rigido, i ironico, t vale per tutti. */
const B = {
  apre: { p: ['Buongiorno. Si fermi un momento qui con noi.', 'Buongiorno. Va tutto bene? Dobbiamo parlare un attimo.', 'Salve. Due minuti e poi vediamo.'], r: ['Carabinieri. Resti dov’è.', 'Buongiorno. Non si muova da qui.', 'Carabinieri. Un controllo.'], i: ['Buongiorno. Che fretta, eh?', 'Eccoci qua. Io a quest’ora volevo un caffè.', 'Salve. Finalmente ci si ferma.'] },
  conosce: { p: ['Ci siamo già visti, se non sbaglio.', 'Ancora Lei. Speravo di vederci per un saluto.'], r: ['Ci conosciamo già. Non è un buon inizio.', 'Di nuovo. Ho una buona memoria.'], i: ['Ah, ci si rivede. Le facciamo la tessera?', 'Di nuovo insieme. Comincio a preoccuparmi.'] },
  bugiardo: { p: ['L’altra volta non mi ha detto la verità. Oggi proviamo meglio.'], r: ['L’altra volta mi ha mentito. Me lo ricordo.'], i: ['L’altra volta mi ha raccontato una bella storia. Oggi la versione corta.'] },
  fuggito: { p: ['L’altra volta è andata via di corsa, la nostra chiacchierata.'], r: ['L’ultima volta è scappato qualcuno. Oggi no.'], i: ['Oggi restiamo fermi, sì? Ho le gambe stanche.'] },
  resa: { t: ['Bene così. Ha fatto la cosa giusta a fermarsi.', 'Grazie. Fermarsi aiuta tutti.'] },
  // il fatto: visto da loro, raccontato da altri, solo sospettato
  pericoloso2: { t: ['L’abbiamo vista scendere. Così si fa male qualcuno.', 'A quella velocità, in mezzo alla gente, no.'] }, pericoloso1: { t: ['Ci hanno segnalato una discesa pericolosa. La descrizione è la sua.'] }, pericoloso0: { t: ['Qualcuno scendeva troppo forte, qui sopra.'] },
  urto2: { t: ['Quella persona è finita a terra, e Lei c’era in mezzo.', 'Lo scontro l’abbiamo visto da lì.'] }, urto1: { t: ['Una persona dice che Lei l’ha urtata.'] }, urto0: { t: ['Qui sopra c’è stato uno scontro. Ne sa qualcosa?'] },
  danni2: { t: ['Quella roba rotta l’abbiamo vista volare noi.'] }, danni1: { t: ['Ci hanno chiamato per dei danni. Parlano di Lei.'] }, danni0: { t: ['C’è della roba rotta, lì dietro.'] },
  insulti2: { t: ['Certe parole le abbiamo sentite fin qui.'] }, insulti1: { t: ['Una persona si è lamentata di come le ha parlato.'] }, insulti0: { t: ['Abbiamo sentito gridare.'] },
  rissa2: { t: ['Vi abbiamo visti alzare le mani. Non va bene.'] }, rissa1: { t: ['C’è chi racconta di una rissa, e indica Lei.'] }, rissa0: { t: ['Cercavamo chi ha litigato, poco fa.'] },
  attrezzi2: { t: ['Quella roba non è sua. L’abbiamo vista prenderla.'] }, attrezzi1: { t: ['A una persona manca l’attrezzatura. Dice che ce l’ha Lei.'] }, attrezzi0: { t: ['Stamattina è sparita dell’attrezzatura.'] },
  animale2: { t: ['Agli animali qui si vuole bene. Abbiamo visto.'] }, animale1: { t: ['Ci hanno detto di un animale ferito.'] }, animale0: { t: ['Cerchiamo chi ha spaventato gli animali.'] },
  erbaPoca2: { t: ['L’abbiamo vista fumare. E non era tabacco.', 'Quella sigaretta ha un profumo che conosco.'] }, erbaPoca1: { t: ['Ci dicono che qui si fuma qualcosa di strano.'] }, erbaPoca0: { t: ['Si sente un certo odore, qui intorno.'] },
  compra2: { t: ['Abbiamo visto lo scambio. Le monete, e poi la bustina.', 'Quell’acquisto, lì dietro, l’abbiamo visto.'] }, buttata2: { t: ['L’abbiamo vista buttarla nella neve. Non serve a molto.', 'Buttarla davanti a noi non è una grande idea.'] },
  erbaTanta2: { t: ['Quella è più di una sigaretta. L’abbiamo vista.'] }, erbaTanta1: { t: ['Ci dicono che Lei ne porta parecchia.'] }, erbaTanta0: { t: ['Stiamo controllando gli zaini, oggi.'] },
  arma2: { t: ['Quell’arma l’abbiamo vista bene.'] }, arma1: { t: ['Ci hanno parlato di un’arma.'] }, arma0: { t: ['Facciamo un controllo per la sicurezza.'] },
  fuga2: { t: ['Le avevamo detto di fermarsi. E Lei via.', 'Ci ha fatto correre un bel po’.'] }, auto2: { t: ['Quell’auto non è sua. L’abbiamo vista salire.', 'Il proprietario dell’auto è molto arrabbiato, e ha ragione.'] }, auto1: { t: ['Hanno rubato un’auto. La descrizione porta a Lei.'] }, auto0: { t: ['Cerchiamo un’auto rubata. Lei da dove arriva?'] },
  sparo2: { t: ['Abbiamo visto sparare. Questa è una cosa grave.'] }, sparo1: { t: ['Più persone dicono che ha sparato Lei.'] }, sparo0: { t: ['Si sono sentiti degli spari. Lei dov’era?'] },
  ferito2: { t: ['C’è una persona ferita, e abbiamo visto com’è andata.'] }, ferito1: { t: ['C’è una persona ferita. Chi c’era indica Lei.'] }, ferito0: { t: ['Qui sopra c’è una persona ferita. Ha visto qualcosa?'] },
  resistenza2: { t: ['Mettere le mani addosso a noi non si fa.'] }, sospetto2: { t: ['È un controllo, niente di più.', 'Ci pareva di cercare Lei. Vediamo.'] },
  documento: { p: ['Mi fa vedere lo skipass, per favore?', 'Un documento, con calma.'], r: ['Documento.', 'Skipass e documento, prego.'], i: ['Lo skipass, se non se l’è mangiato il vento.', 'Un documento. Anche con la foto brutta, va bene.'] },
  domanda: { p: ['Mi racconta Lei com’è andata?', 'Adesso la ascolto.'], r: ['Che cosa ha da dire?', 'Risponda, per favore.'], i: ['Sentiamo. Ho tutto il pomeriggio. Quasi.', 'Prego, la parola a Lei.'] },
  // come prendono la risposta
  'scusa:ok': { p: ['Apprezzo che lo dica.', 'Va bene. Capita di sbagliare, conta ammetterlo.'], r: ['Ne prendo nota.', 'Le scuse vanno bene. Il fatto resta.'], i: ['Oh, una persona che chiede scusa. Me lo segno.', 'Bene. Così finiamo prima.'] },
  'collabora:ok': { p: ['Grazie, così è più semplice.'], r: ['Bene.'], i: ['Ecco, vede? Non è difficile.'], },
  'spiega:ok': { p: ['Capisco. Teniamo conto anche di questo.'], r: ['Ho capito. Valuto io.'], i: ['Plausibile. Le ho sentite più strane.'] }, 'spiega:freddo': { t: ['Lo spiegherà con calma. Qui non basta.', 'Ho sentito. Ma il fatto è serio.'] },
  'battuta:ride': { p: ['Va bene, un sorriso me l’ha strappato.'], r: ['…Buona. Adesso torniamo a noi.'], i: ['Questa me la rivendo in caserma.', 'Ah! Il collega non ride mai, ma era buona.'] }, 'battuta:freddo': { p: ['Non è il momento di scherzare.'], r: ['Non rido. Vada avanti.', 'Molto spiritoso. Continui, e peggiora.'], i: ['Questa era debole. E la cosa è seria.', 'Già sentita. Due volte.'] },
  'mente:smascherata': { p: ['Così no. Sappiamo che non è andata così.'], r: ['Non mi racconti storie. Lo sappiamo.', 'È falso. E adesso è peggio.'], i: ['Bella storia. Peccato che la sappiamo già diversa.'] }, 'mente:regge': { p: ['Va bene. Non ho motivo di non crederle.'], r: ['Per ora la prendo per buona.'], i: ['Mah. Le credo, oggi mi sento buono.'] }, 'mente:odore': { t: ['Sarà. Però l’odore viene da qui.', 'Il naso mi dice un’altra cosa.'] }, 'mente:dubbio': { t: ['L’altra volta non era vero. Oggi non lo so.'] },
  'tace:silenzio': { p: ['Può anche non rispondere. Va bene.', 'Se preferisce il silenzio, lo rispetto.'], r: ['Non risponde. Lo scrivo.'], i: ['Silenzio. Almeno è riposante.'] },
  'restituisce:reso': { p: ['Grazie. Ha fatto bene a tirarla fuori.'], r: ['La prendo io. Conta a suo favore, un po’.'], i: ['Guarda un po’ che cosa spunta. Grazie.'] }, 'restituisce:niente': { t: ['Non vedo niente da restituire. Va bene lo stesso.'] },
  'rifiuta:rispettano': { p: ['È un suo diritto, e non ho motivi per insistere.'], r: ['Non posso obbligarla. Per oggi.'], i: ['Zaino segreto. Va bene, mi tengo la curiosità.'] }, 'rifiuta:cercano': { p: ['Capisco, ma qui il motivo c’è. Dobbiamo guardare.'], r: ['Il motivo ce l’abbiamo. Si guarda lo stesso.'], i: ['Ci provo anch’io, a casa. Non funziona. Apriamo.'] },
  'reagisce:reagisce': { t: ['Ferme le mani! Adesso cambia tutto.', 'No. Questo proprio no.'] },
  zaino: { p: ['Posso dare un’occhiata allo zaino?', 'Le dispiace se guardiamo nello zaino?'], r: ['Apra lo zaino.', 'Adesso lo zaino.'], i: ['E nello zaino, merenda o sorprese?', 'Vediamo lo zaino. Se c’è lo strudel, dividiamo.'] },
  pulito: { t: ['Qui niente. Tutto a posto.', 'Zaino pulito.', 'Solo roba da sci.'] }, erba: { t: ['Ecco. Questa la teniamo noi.', 'Trovata. Non è origano.'] }, roba: { t: ['Questi non sono suoi. Tornano a chi li cerca.'] }, arma: { t: ['Un’arma. Questa resta con noi.', 'Piano. Qui c’è un’arma.'] },
  // fra loro
  fraA: { t: ['Che dice la centrale?', 'Tu che dici?', 'Senti un po’ la centrale.', 'Risulta qualcosa?'] },
  fraPulito: { t: ['Niente di vecchio.', 'Mai sentito il nome.', 'Tutto pulito.'] }, fraNoto: { t: ['Il nome c’è già. Più di una volta.', 'In centrale ridono: lo conoscono, questo nome.'] }, fraRisposta: { t: ['Ricevuto.', 'Va bene, chiudo io.', 'D’accordo.', 'Allora facciamo così.'] },
  // come finisce
  lascia: { p: ['Per me può andare. Buona sciata.', 'Tutto a posto. Vada piano.'], r: ['Può andare. Occhi aperti.'], i: ['Via, prima che cambi idea. Buona discesa.', 'Può andare. Io torno a cercare quel caffè.'] },
  ramanzina: { p: ['Stavolta basta la parola. Pensi a chi ha intorno.', 'Niente multa. Ma che non succeda più.'], r: ['È un avvertimento. Il prossimo non sarà a voce.'], i: ['Le risparmio la predica lunga. La corta è: non lo rifaccia.'] },
  multaPiccola: { p: ['Una multa piccola. La prenda come un promemoria.'], r: ['Multa. Firmi qui.'], i: ['Multa piccola, formato tascabile. Firmi qui.'] }, multaGrande: { p: ['Mi dispiace, stavolta la multa è pesante.'], r: ['Multa piena. E ci ricordiamo di Lei.'], i: ['Questa costa come una cena. Con il vino buono.'] },
  valle: { p: ['La accompagniamo a valle. Lì si calma tutto.'], r: ['Per ora scende con noi.'], i: ['Le offriamo un passaggio a valle. Senza vista panoramica.'] },
  skipass: { p: ['Lo skipass per un po’ lo teniamo fermo.'], r: ['Skipass sospeso. E scende con noi.'], i: ['Lo skipass si riposa un po’. E anche Lei.'] },
  arresto: { p: ['Devo portarla via con noi. Faccia con calma.', 'Qui non basta una multa. Viene con noi.'], r: ['La dichiaro in arresto. Mani dietro la schiena.'], i: ['Vorrei scherzarci. Ma questa volta viene con noi.'] },
  occhio: { t: ['La teniamo d’occhio, oggi.', 'Ci rivediamo in pista. Guardiamo.'] }, mani: { t: ['Tenga le mani dove le vedo.', 'Mani in vista, per favore.'] },
}
/** Quello che dici tu, per risposta. [figura, parole] */
const TU = {
  scusa: [['scusa', 'Ha ragione, mi scusi'], ['scusa', 'Ho sbagliato io'], ['scusa', 'Mi dispiace davvero']], collabora: [['si', 'Va bene, ecco'], ['si', 'Certo, nessun problema'], ['si', 'Faccia pure']],
  mente: { t: [['segreto', 'Io non c’entro'], ['segreto', 'Era un’altra persona']], erbaPoca: [['segreto', 'È tabacco'], ['segreto', 'Quale odore?']], attrezzi: [['segreto', 'È roba mia']], auto: [['segreto', 'Me l’hanno prestata']], sparo: [['segreto', 'Era un petardo']], pericoloso: [['segreto', 'Andavo piano']] },
  spiega: { t: [['parla', 'Le spiego com’è andata'], ['parla', 'Non l’ho fatto apposta']], pericoloso: [['parla', 'Ho perso il controllo']], fuga: [['parla', 'Ho avuto paura']], urto: [['parla', 'Mi ha tagliato la strada']] },
  battuta: [['ride', 'Gara di sci? Ho vinto?'], ['ride', 'Il caffè lo offro io'], ['ride', 'Colpa degli sci, vanno da soli'], ['ride', 'Mi ha riconosciuto dalla tecnica?']], restituisce: [['calma', 'Tenga, è tutto qui'], ['calma', 'La restituisco']],
  rifiuta: [['no', 'Lo zaino no'], ['no', 'Preferisco di no']], scappa: [['via', 'Scappo'], ['via', 'Me la filo']], reagisce: [['pugno', 'Spingo via']],
}
export const TESTI = B
const CAR = { paziente: 'p', rigido: 'r', ironico: 'i' }

export class Colloquio {
  /** caso: Caso (fermo.js) · seconda: l'altro agente o null · fa(nome): i gesti della scena · memoria: dove si segnano le frasi già dette */
  constructor(caso, { seconda = null, fa = () => {}, resa = false } = {}) { Object.assign(this, { K: caso, seconda, gesto: fa, resa, R: caso.caso, M: caso.M, copione: [], giro: 0 }); this.scrive() }
  /** Una battuta che non si è sentita da poco; se il carattere non ne ha, quelle di tutti. */
  frase(chiave, chi = this.K.agente) {
    const q = B[chiave]; if (!q) return ''; const L = q[CAR[chi.carattere]] ?? q.t ?? Object.values(q)[0], D = this.M.dette, nuove = L.filter((f) => !D.includes(f)), da = nuove.length ? nuove : L.filter((f) => f !== D.at(-1) || L.length === 1)
    const f = (da.length ? da : L)[Math.min((da.length ? da : L).length - 1, this.R() * (da.length || L.length) | 0)]; const i = D.indexOf(f); if (i >= 0) D.splice(i, 1); D.push(f); if (D.length > 60) D.shift(); return f
  }
  dico(chiave, o = {}, chi = 'a') { const f = this.frase(chiave, chi === 'a' ? this.K.agente : this.seconda); if (f) this.copione.push([chi, f, o]) }
  fa(nome, pausa = 0) { this.copione.push({ fa: nome, ...(pausa && { pausa }) }) }
  parole(che) { const q = TU[che], L = Array.isArray(q) ? q : q[this.K.principale.tipo] ?? q[this.K.principale.tipo.replace('Tanta', 'Poca')] ?? q.t; return L[Math.min(L.length - 1, this.R() * L.length | 0)] }
  /** Tre risposte al più: a sinistra, a destra, salutando. Chi tace ha risposto anche lui. */
  chiede(sinistra, destra, mano) {
    const n = ++this.giro, L = [sinistra, destra, mano].filter(Boolean); this.copione.push({ scelte: L.map((q) => [...this.parole(q), `${n}:${q}`]), muto: `${n}:tace`, t: this.K.C.tempo })
    for (const q of new Set([...L, 'tace'])) this.copione.push(`#${n}:${q}`, { fa: 'risponde', che: q }, `>${n}:poi`); this.copione.push(`#${n}:poi`)
  }

  scrive() {
    const K = this.K, r = K.principale, G = REATI[r.tipo].grave && K.provato(r); this.dico(this.resa ? 'resa' : K.ricordaBugia ? 'bugiardo' : this.M.agenti[K.agente.id]?.ultimo === 'fuga' ? 'fuggito' : K.conosce ? 'conosce' : 'apre', { p: 'spalla' })
    const erba = r === K.erba && r.visto === 2 ? (K.buttata ? 'buttata2' : K.visti.comprare && !K.visti.fumare ? 'compra2' : null) : null; this.dico(erba ?? (B[`${r.tipo}${r.visto}`] ? `${r.tipo}${r.visto}` : 'sospetto2'), { u: G ? 'serio' : undefined })
    if (G) this.dico('mani'); else if (r.tipo !== 'sospetto' || this.R() < 0.6) { this.dico('documento'); this.fa('documento', 2.7); this.carta = true }
    this.fa('ascolta'); this.dico('domanda', { p: 'spalla' }) // le tre risposte arrivano sempre dopo una domanda
    this.chiede('mente', 'scusa', G ? 'scappa' : this.R() < 0.5 ? 'battuta' : 'spiega')
  }
  /** Chiamata dal dialogo: la risposta è arrivata, si scrive il seguito. */
  risponde(che) {
    const K = this.K, prima = this.passo ?? 0, { come, trovato } = K.rispondi(che)
    if (che === 'scappa') return this.gesto('fuga')
    if (che === 'reagisce') this.gesto('spinta')
    const s = `${che}:${come}`; this.passo = prima + 1; this.dico(B[s] ? s : `${che}:ok`, { u: /smascherata|freddo|reagisce/.test(come) ? 'seccato' : come === 'ride' ? 'sornione' : undefined })
    if (trovato.length) { this.fa('zaino', 3); this.fa('sequestro', 1.4) }
    if (che === 'reagisce') return this.finisce()
    if (this.chiesto && !K.cercato && che !== 'restituisce' && (che === 'collabora' || K.motivo)) this.guarda()
    if (!prima && K.vuoleCercare()) { this.chiesto = true; this.dico('zaino'); const c = K.addosso; return this.chiede('rifiuta', 'collabora', c.erba || c.roba || c.arma ? 'restituisce' : 'battuta') }
    if (this.passo < 3 && !this.ultima && (K.grave || K.peso >= 2.4 || K.bugia === 'smascherata')) { this.ultima = true; this.dico(K.grave ? 'mani' : 'domanda', { p: 'spalla' }); return this.chiede(K.grave ? 'reagisce' : 'scappa', 'collabora', K.grave ? 'scappa' : 'spiega') }
    this.finisce()
  }
  guarda() { this.fa('zaino', 3); const T = this.K.cerca(), chi = this.seconda ? 'b' : 'a'; if (!T.length) this.dico('pulito', {}, chi); else { for (const c of T.slice(0, 2)) this.dico(c, { p: 'due' }, chi); this.fa('sequestro', 1.4) } }
  finisce() {
    const K = this.K, E = K.esito(); if (this.finito) return; this.finito = true
    if (this.seconda && E.livello >= 1 && (E.livello >= 3 || this.R() < 0.7)) { this.dico('fraA', { p: 'due' }); this.fa('radio', 1.5); this.dico(this.M.precedenti >= 2 ? 'fraNoto' : 'fraPulito', {}, 'b'); if (E.livello >= 3) this.dico('fraRisposta') }
    if (/multa|skipass/.test(E.tipo)) this.fa('taccuino', 2.3)
    this.dico(E.tipo, { p: 'primo' }); if (E.occhio && E.livello < 4) this.dico('occhio'); if (E.tipo !== 'arresto' && this.carta) this.fa('rende', 2); this.fa('esito')
  }
  /** Il punto `x` del dialogo. */
  get x() { return { fa: (nome, q) => (nome === 'risponde' ? this.risponde(q.che) : this.gesto(nome, q)) } }
}
