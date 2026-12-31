// La qualità della grafica: cinque livelli (l'ultimo solo sui computer), la scelta automatica e chi la regola mentre scii.
// Regola prima di tutte: il corpo comanda. Se il riconoscimento rallenta, è la grafica a cedere.
// Gli altri moduli leggono `qualita.ora` (le distanze sono moltiplicatori: 1 = livello alta).

export const NOMI = ['leggera', 'media', 'alta', 'ultra', 'estrema']
/**
 * punti: milioni di punti disegnati, al massimo. scala: punti veri per punto dello schermo, al massimo; oltre: sui monitor da PC si disegna più fitto dello schermo, bordi e rami più netti (alla tacca bassa si torna pari); esatti: senza upscaling non si va mai oltre i punti dello schermo, `oltre` vale solo per quello che l'upscaling mostra. ombra: lato della carta delle ombre vicine; raggio: metri attorno a te; morbida: sfumatura.
 * mostra: milioni di punti dell'immagine ingrandita (src/nitidezza.js), al massimo. come: per i moduli che non lo conoscono vale quest'altro livello.
 * lontane: lato della carta delle ombre di boschi e case fino a `raggioOmbra` metri, 0 = niente; si rifà solo ogni tanto. ombraMonti, ombraNubi: 0-1, le montagne e le nuvole fanno ombra a tutto. gente/impianti: distanze. paese: quante persone vivono il paese attorno alla stazione (gente-paese.js). sentieri: quanti salgono a piedi al rifugio più vicino (gente-sentieri.js).
 * natura, paesaggio: le misure di natura.js e paesaggio-misure.js. corpo: finezza dello sciatore (0 = tutta). neve: finezza dei tasselli. dettaglio: quanto lavora lo shader della neve (0-3).
 * contatto: passi del raggio corto verso il sole (ombre sottili). rimbalzo: raggi per punto della luce che torna dalle cose vicine, a un quarto di finezza; tutti e due vogliono ao, 0 = spenti. specchi: passi del raggio dei riflessi (ghiaccio, acqua, vernici), a mezza finezza e solo dove la cosa è lucida.
 * ao, bagliore (0-1), raggi, sfocato (sfondo in seggiovia): passate sull'immagine finita, src/finitura.js. gamma: 1 = in alta gamma, 0 = a 8 bit, più leggere. grana, vignetta: 0-1, non costano.
 * particelle, fiocchi (cristalli col sereno), nevicata (fiocchi quando nevica forte), tracce: quante. aniso: nitidezza di sbieco delle trame delle cose; trame: di quelle del terreno, dove pesa molto di più. finezza: disegni sovrapposti (0 uno solo, 1, 2 ovunque).
 * nubi: strati di cumuli. suolo: lato della carta della neve attorno a te, per l'attacco a terra. rilievo, rilievoLargo: lato delle carte dei versanti (8 e 30 km), si disegnano una volta.
 * scartoMonti: quanto può sbagliare la sagoma dei monti, metri per metro di distanza; vale all'apertura. Questi li leggono luce, cielo, rilievo… attraverso src/aspetto.js.
 */
// mano: sul telefono, che si guarda da vicino, i punti per punto della pagina alle due tacche del livello, e quanti milioni al massimo (i tablet). Sotto 1,5 su uno schermo da 3 si vede sgranato: piuttosto si scende di passo (src/ritmo.js), mai di punti.
export const LIVELLI = {
  leggera: { mano: [1.5, 1.6, 1.4], punti: 1.0, mostra: 1.8, scala: 1, ombra: 1024, raggio: 30, morbida: 1, gente: 0.6, paese: 9, sentieri: 5, impianti: 0.65, neve: 0.8, dettaglio: 0, ao: 0, contatto: 0, rimbalzo: 0, specchi: 0, bagliore: 0, raggi: 0, particelle: 0.45, fiocchi: 110, nevicata: 2600, tracce: 420, aniso: 2, corpo: 2,
    lontane: 0, raggioOmbra: 200, ombraMonti: 1, ombraNubi: 0, nubi: 1, rilievo: 1024, rilievoLargo: 1024, scartoMonti: 0.0016, suolo: 128, finezza: 0, trame: 2, gamma: 0, sfocato: 0, grana: 0.6, vignetta: 0.55,
    natura: { alberiVicini: 14, alberiMedi: 27, alberiLontani: 800, sottobosco: 34, massi: 200, affioramenti: 450, massiVicini: 42, contatti: 1, vento: 1, cascate: 0, neveFine: 0 },
    paesaggio: { boscoLontano: 1900, nervature: 0, tramaRoccia: 256, tramaBosco: 256 } },
  media: { mano: [1.75, 1.9, 1.8], punti: 2.1, mostra: 3.2, scala: 1.4, ombra: 2048, raggio: 42, morbida: 1.1, gente: 0.85, paese: 15, sentieri: 9, impianti: 0.9, neve: 1, dettaglio: 1, ao: 0, contatto: 0, rimbalzo: 0, specchi: 0, bagliore: 0, raggi: 0, particelle: 0.75, fiocchi: 260, nevicata: 6000, tracce: 800, aniso: 4, corpo: 1,
    lontane: 1024, raggioOmbra: 240, ombraMonti: 1, ombraNubi: 1, nubi: 2, rilievo: 2048, rilievoLargo: 1024, scartoMonti: 0.0012, suolo: 256, finezza: 0, trame: 2, gamma: 0, sfocato: 0, grana: 0.6, vignetta: 0.55,
    natura: { alberiVicini: 17, alberiMedi: 33, alberiLontani: 1100, sottobosco: 56, massi: 280, affioramenti: 600, massiVicini: 58, contatti: 1, vento: 1, cascate: 0.7, neveFine: 1 },
    paesaggio: { boscoLontano: 2900, nervature: 1, tramaRoccia: 512, tramaBosco: 512 } },
  alta: { mano: [1.9, 2.1, 2.4], punti: 3.2, mostra: 5, scala: 1.6, ombra: 2048, raggio: 48, morbida: 1.15, gente: 1, paese: 22, sentieri: 13, impianti: 1, neve: 1, dettaglio: 2, ao: 1, contatto: 6, rimbalzo: 6, specchi: 10, bagliore: 0.5, raggi: 0.8, particelle: 1, fiocchi: 420, nevicata: 12000, tracce: 1100, aniso: 8, corpo: 0,
    lontane: 1024, raggioOmbra: 300, ombraMonti: 1, ombraNubi: 1, nubi: 2, rilievo: 2048, rilievoLargo: 2048, scartoMonti: 0.0008, suolo: 256, finezza: 1, trame: 4, gamma: 0, sfocato: 0, grana: 0.6, vignetta: 0.55,
    natura: { alberiVicini: 21, alberiMedi: 42, alberiLontani: 1400, sottobosco: 70, massi: 330, affioramenti: 700, massiVicini: 70, contatti: 1, vento: 1, cascate: 1, neveFine: 1 },
    paesaggio: { boscoLontano: 3800, nervature: 1, tramaRoccia: 512, tramaBosco: 512 } },
  ultra: { mano: [2.1, 2.4, 3], punti: 5.6, mostra: 8.3, scala: 2, oltre: 1.25, esatti: true, ombra: 4096, raggio: 56, morbida: 1.3, gente: 1.3, paese: 34, sentieri: 20, impianti: 1.4, neve: 1.35, dettaglio: 3, ao: 2, contatto: 12, rimbalzo: 14, specchi: 28, bagliore: 0.5, raggi: 1, particelle: 1.3, fiocchi: 900, nevicata: 24000, tracce: 1100, aniso: 16, corpo: 0,
    lontane: 2048, raggioOmbra: 420, ombraMonti: 1, ombraNubi: 1, nubi: 2, rilievo: 4096, rilievoLargo: 4096, scartoMonti: 0.0004, suolo: 512, finezza: 2, trame: 8, gamma: 1, sfocato: 1, grana: 0.6, vignetta: 0.55,
    natura: { alberiVicini: 34, alberiMedi: 74, alberiLontani: 2400, sottobosco: 120, massi: 480, affioramenti: 1100, massiVicini: 120, contatti: 1, vento: 1, cascate: 1, neveFine: 1 },
    paesaggio: { boscoLontano: 4800, nervature: 1, tramaRoccia: 512, tramaBosco: 512 } },
  estrema: { come: 'ultra', mano: [2.4, 3, 4], punti: 8.3, mostra: 12, scala: 2, oltre: 1.5, ombra: 6144, raggio: 72, morbida: 1.5, gente: 1.6, paese: 34, sentieri: 24, impianti: 1.9, neve: 1.7, dettaglio: 3, ao: 2, contatto: 12, rimbalzo: 14, specchi: 36, bagliore: 0.5, raggi: 1, particelle: 1.6, fiocchi: 1300, nevicata: 24000, tracce: 1100, aniso: 16, corpo: 0,
    lontane: 4096, raggioOmbra: 620, ombraMonti: 1, ombraNubi: 1, nubi: 2, rilievo: 4096, rilievoLargo: 4096, scartoMonti: 0.0003, suolo: 512, finezza: 2, trame: 16, gamma: 1, sfocato: 1, grana: 0.6, vignetta: 0.55,
    natura: { alberiVicini: 50, alberiMedi: 110, alberiLontani: 3400, sottobosco: 180, massi: 700, massiVicini: 180, contatti: 1, vento: 1, cascate: 1, neveFine: 1 },
    paesaggio: { boscoLontano: 6500, nervature: 1, tramaRoccia: 1024, tramaBosco: 1024 } },
}
// Le tacche della regolazione: dentro un livello si tocca prima la finezza dell'immagine, che non si nota e costa molto.
export const TACCHE = NOMI.flatMap((nome, l) => [0.8, 1].map((k) => ({ nome, k })))
export const taccaDi = (nome, k = 1) => NOMI.indexOf(nome) * 2 + (k < 1 ? 0 : 1)

const ascolta = new Set()
/**
 * Per i moduli nuovi. Chi rilegge le distanze a ogni giro usa `qualita.ora.gente` (impianti…) e basta.
 * Chi deve rifare qualcosa si iscrive: `qualita.suCambio((Q) => mioModulo.densita(Q.gente))`. La scena lo chiama a ogni cambio di livello,
 * uno per fotogramma mentre si scia e tutti insieme da fermi: dentro solo numeri (uniform, count, visible), mai `defines` o materiali nuovi.
 */
export const qualita = { nome: 'media', livello: 'media', ferma: true, // ferma: il cambio in corso avviene a gioco fermo, si possono rifare le carte grandi
  ora: { ...LIVELLI.media }, suCambio(f) { ascolta.add(f); return () => ascolta.delete(f) }, avvisi: () => [...ascolta].map((f) => () => f(qualita.ora, qualita.nome)) }
export function metti(nome) { if (!LIVELLI[nome]) return; qualita.livello = nome; qualita.nome = LIVELLI[nome].come ?? nome; Object.assign(qualita.ora, LIVELLI[nome]); for (const g in GRUPPI) if (LIVELLI[mie[g]]) for (const k of GRUPPI[g]) qualita.ora[k] = LIVELLI[mie[g]][k] }
/** Le impostazioni una per una (src/impostazioni.js): un gruppo di numeri può venire da un altro livello, e ci resta anche quando l'automatico sale o scende. */
export const GRUPPI = { ombre: ['ombra', 'raggio', 'morbida', 'lontane', 'raggioOmbra', 'ombraNubi'], luci: ['ao', 'contatto', 'rimbalzo', 'specchi', 'bagliore', 'raggi', 'gamma', 'sfocato'], bosco: ['natura', 'paesaggio'], lontano: ['gente', 'impianti'], neve: ['neve', 'dettaglio', 'particelle', 'fiocchi', 'nevicata', 'tracce'], trame: ['aniso', 'trame'] }
const mie = {}
export const personali = (scelte) => { for (const g in GRUPPI) mie[g] = scelte[g] }

/**
 * Il posto dei numeri degli altri moduli (luce, rifugi, gente…). Ognuno tiene i suoi nel proprio file:
 *   perLivello(MIE, { leggera: { vicine: 20 }, media: { vicine: 30 }, ultra: { vicine: 60 } })
 * MIE è l'oggetto che il modulo già legge: a ogni cambio di livello i numeri della tabella ci finiscono dentro.
 * Un livello che manca, o un numero che manca, vale quello scritto in MIE all'inizio. fatto(MIE), se c'è, viene chiamato dopo.
 */
export function perLivello(misure, tabella, fatto = null) {
  const base = {}; for (const T of Object.values(tabella)) for (const k in T) base[k] = misure[k]
  const metti = (Q, nome) => { Object.assign(misure, base, tabella[nome], tabella[qualita.livello]); fatto?.(misure) }
  metti(qualita.ora, qualita.nome); return qualita.suCambio(metti)
}

/** Da dove partire, prima di misurare: scheda grafica (se si sa), processore, memoria. Meglio partire bassi e salire. */
export function indovina({ gpu = '', nuclei = 4, memoria = 4, telefono = false, trama = 4096 } = {}) {
  const g = gpu.toLowerCase(), n = (r) => +(g.match(r)?.[1] ?? 0)
  if (/swiftshader|llvmpipe|software|basic render/.test(g)) return taccaDi('leggera', 0.8)
  if (memoria <= 2 || trama < 4096 || nuclei <= 2) return taccaDi('leggera')
  if (telefono) { // nessuno parte da Alta: ha tutte le passate, e se il telefono non la regge si scende mentre si scia. Media è già nitida, e chi ha agio sale da solo
    const adreno = n(/adreno[^0-9]*(\d{3,4})/), mali = n(/mali-g(\d{2,3})/)
    if (adreno >= 740 || /immortalis|apple a1[6-9]|apple a2/.test(g) || mali >= 720) return taccaDi('media') // i migliori: tutti i punti di Media
    if (adreno >= 640 || mali >= 76 || /powervr|xclipse|apple/.test(g)) return taccaDi('media', /dxt|xclipse 9|apple/.test(g) ? 1 : 0.8)
    if (adreno || mali) return taccaDi('leggera')
    return nuclei >= 8 && memoria >= 8 ? taccaDi('media', 0.8) : taccaDi('leggera')
  }
  if (/rtx [345]0[6-9]0|radeon rx (6[7-9]|7[6-9]|9\d)\d\d|apple m\d+ (max|ultra)/.test(g)) return taccaDi('estrema', 0.8)
  if (/rtx|radeon rx|apple m[1-9]|arc\(tm\) [ab]\d|gtx 1[0-9]{3}/.test(g)) return taccaDi('ultra', 0.8)
  if (/geforce|radeon|iris|arc|nvidia/.test(g)) return taccaDi('alta', 0.8)
  if (/intel|uhd|hd graphics|mali|adreno|powervr/.test(g)) return taccaDi('media', 0.8)
  return nuclei >= 8 ? taccaDi('media') : taccaDi('leggera')
}

const mediana = (v) => { const q = [...v].sort((a, b) => a - b); return q[q.length >> 1] ?? 0 }

/**
 * Decide quando scendere e quando salire. Non disegna e non legge orologi: riceve i tempi e torna la tacca, così si prova a tavolino.
 * Scende in fretta (mezzo secondo di lentezza), sale piano (dieci secondi di agio) e, se una salita va male, torna indietro
 * e aspetta sempre più a lungo prima di riprovarci: niente avanti e indietro.
 */
export class Regolatore {
  constructor({ tacca = 3, min = 0, max = TACCHE.length - 1, minCorpo = 0, bersaglio = 16.7 } = {}) {
    Object.assign(this, { tacca, min, max, minCorpo, bersaglio }); this.t = 0; this.quadri = []; this.gpu = []; this.agio = 0; this.assesta = 1; this.riposo = 0; this.prova = null
    this.attesa = new Map() // per tacca: quanto aspettare prima di riprovarla, e fino a quando
    this.scena = null; this.slancio = 2 // nelle scene si sale di tante tacche: vedi inScena
    this.corpoBase = 0; this.corpoMale = 0; this.inutili = 0; this.stabile = 0
  }
  /** minCorpo: fin dove si può scendere se a soffrire è il riconoscimento, anche con un livello scelto a mano. */
  fissa(tacca, min = tacca, max = tacca, minCorpo = 0) { this.scena = null; Object.assign(this, { min, max, minCorpo }); this.sposta(Math.min(max, Math.max(min, tacca))); this.prova = null }
  sposta(n) { if (n === this.tacca) return; this.tacca = n; this.quadri.length = this.gpu.length = 0; this.agio = this.corpoMale = this.stabile = 0; this.assesta = 0.7 }

  /**
   * Nelle scene (dialoghi, banco, arresto, seggiovia) la camera è ferma e non si scia: la grafica sale di `slancio` tacche, e alla fine torna dov'era.
   * Se la macchina non ce la fa si rientra subito alla tacca di prima, e la scena dopo ci prova con una in meno. Un livello scelto a mano resta quello.
   */
  inScena(si, tetto = this.max) {
    if (si === !!this.scena) return this.tacca
    if (si) { const da = this.sicura, a = this.min === 0 ? Math.min(tetto, this.max, da + this.slancio) : da; this.prova = null; this.scena = { da, su: a > this.tacca }; if (this.scena.su) this.sposta(a) }
    else { const { da, su } = this.scena; this.scena = null; if (su) { this.riposo = Math.max(this.riposo, this.t + 3); this.sposta(da) } }
    return this.tacca
  }

  /** La tacca di cui ci si fida: quella appena provata non conta finché non ha retto, e quella di una scena mai. */
  get sicura() { return this.scena?.su ? this.scena.da : this.prova ? this.prova.a - 1 : this.tacca }

  /** Quanto ci mette il riconoscimento quando la grafica riposa: è il metro per capire se gli stiamo rubando tempo. */
  corpoLibero(ms) { if (ms > 0) this.corpoBase = this.corpoBase ? Math.min(this.corpoBase * 1.02, this.corpoBase * 0.9 + ms * 0.1) : ms }

  /** Prima di partire con la fotocamera: ms è quanto dura una lettura mentre la grafica riposa. Se già da sola è lenta si parte bassi, e si sale solo se c'è posto. */
  perIlCorpo(ms) {
    const tetto = Math.min(ms > 40 ? 0 : ms > 28 ? 2 : ms > 20 ? 4 : this.max, this.conCorpo ?? this.max)
    if (ms > 0) this.sposta(Math.max(this.min, Math.min(this.tacca, tetto))); return this.tacca
  }

  scendi(passi, perche) {
    if (this.scena?.su && this.tacca > this.scena.da) { this.slancio = Math.max(0, this.slancio - 1); this.scena.su = false; this.sposta(this.scena.da); return } // era la scena di troppo, non il livello
    const da = this.tacca, fallita = this.prova?.a === da; if (fallita) passi = 1 // la tacca di prima andava bene: si torna lì
    const a = Math.min(da, Math.max(perche === 'corpo' ? this.minCorpo : this.min, da - passi))
    if (a === da) return
    // una salita appena fatta che va male: quella tacca non si riprova per un bel po', ogni volta di più.
    // Se invece reggeva da tempo è il telefono che si è scaldato: si riprova quando ha avuto modo di raffreddarsi
    const dura = fallita ? Math.min(420, (this.attesa.get(da)?.dura ?? 24) * 2.5) : this.attesa.get(da)?.dura ?? 24
    this.attesa.set(da, { dura, fino: this.t + Math.max(45, dura) }); this.prova = null; this.riposo = this.t + 12; this.perche = perche
    if (perche === 'corpo') this.eraCorpo = { ms: this.corpoOra, t: this.t }
    this.sposta(a)
  }

  /**
   * ms: durata vera del fotogramma. gpu: millisecondi della scheda grafica, se si possono misurare.
   * corpo: millisecondi di una lettura del corpo, o 0 se la fotocamera è spenta. sali: falso dove la scena non fa testo (copertina). Torna la tacca giusta adesso.
   */
  passo(ms, { gpu = 0, corpo = 0, sali = true } = {}) {
    if (!(ms > 0) || ms > 400) return this.tacca // app tornata in vista: non è lentezza
    const dt = ms / 1000; this.t += dt
    if ((this.assesta -= dt) > 0) return this.tacca // il cambio appena fatto costa un paio di fotogrammi: non si giudicano
    const Q = this.quadri; Q.push(ms); if (Q.length > 40) Q.shift()
    if (gpu > 0) { this.gpu.push(gpu); if (this.gpu.length > 12) this.gpu.shift() }
    this.corpoOra = corpo
    // ───── il corpo prima di tutto
    if (corpo > 0) {
      this.conCorpo = this.sicura // dove si stava con la fotocamera accesa: la volta dopo si riparte da qui
      const base = this.corpoBase || (this.corpoBase = Math.min(corpo, 24)), lento = corpo > Math.max(base * 1.3, base + 5) && corpo > 20
      if (corpo < base) this.corpoBase += (corpo - base) * Math.min(1, dt * 0.4)
      if (this.eraCorpo && this.t - this.eraCorpo.t > 3.5) { // scendere è servito? Se no il collo di bottiglia è altrove
        if (corpo > this.eraCorpo.ms * 0.95) { if (++this.inutili >= 2) { this.corpoBase = corpo * 0.95; this.inutili = 0 } } else this.inutili = 0
        this.eraCorpo = null
      }
      this.corpoMale = lento ? this.corpoMale + dt : Math.max(0, this.corpoMale - dt * 2)
      if (this.corpoMale > 1 && !this.eraCorpo) { this.scendi(corpo > base * 1.8 ? 2 : 1, 'corpo'); return this.tacca }
    }
    if (Q.length < 24) return this.tacca
    // ───── i fotogrammi
    const m = mediana(Q.slice(-24)), B = this.telefono && this.prova ? Math.min(this.bersaglio, this.prova.ms ?? 99) : this.bersaglio /* sul telefono un'immagine più ricca non deve costare il passo che si aveva */
    if (m > B * 1.24) { this.scendi(m > B * 2.4 ? 3 : m > B * 1.6 ? 2 : 1, 'fotogrammi'); return this.tacca }
    this.stabile += dt
    if (this.prova && this.stabile > 8) { this.attesa.delete(this.prova.a); this.prova = null } // la salita ha retto
    // ───── salire: solo con agio vero e continuo
    const g = this.gpu.length > 5 ? mediana(this.gpu) : 0, lunghi = Q.filter((v) => v > B * 1.5).length
    const comodo = sali && !this.tetto && m < B * 1.08 && lunghi <= 2 && (!g || g < B * 0.65) && (!corpo || corpo < Math.max(this.corpoBase * 1.15, this.corpoBase + 2.5))
    this.agio = comodo ? this.agio + dt : Math.max(0, this.agio - dt * 3)
    const su = this.tacca + 1, chiusa = this.attesa.get(su)
    if (!this.scena && su <= this.max && this.t > this.riposo && !(chiusa?.fino > this.t) && this.agio > (g && g < B * 0.3 ? 5 : 10)) { this.sposta(su); this.prova = { a: su, ms: Math.max(16.7, m) } }
    return this.tacca
  }
}

/** Quanto lavora davvero la scheda grafica, quando il browser lo dice; se no resta a 0 e ci si basa sui fotogrammi. */
export class Cronometro {
  constructor(gl) { this.gl = gl; this.e = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.coda = []; this.ms = 0; this.k = 0 }
  via() { if (!this.e || this.aperta || this.coda.length > 3 || ++this.k % 5) return; const q = this.gl.createQuery(); this.gl.beginQuery(this.e.TIME_ELAPSED_EXT, q); this.aperta = q }
  stop() { if (this.aperta) { this.gl.endQuery(this.e.TIME_ELAPSED_EXT); this.coda.push(this.aperta); this.aperta = null } }
  /** L'ultima misura arrivata (una volta sola), o 0. */
  leggi() {
    const q = this.coda[0], g = this.gl; if (!q || !g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE)) return 0
    this.coda.shift(); const ms = g.getParameter(this.e.GPU_DISJOINT_EXT) ? 0 : g.getQueryParameter(q, g.QUERY_RESULT) / 1e6; g.deleteQuery(q)
    return ms > 0 && ms < 500 ? (this.ms = ms) : 0
  }
}

/** Che macchina è: solo quello che il browser dice, e resta qui. */
export function macchina(gl) {
  const e = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '')
  return { gpu, nuclei: navigator.hardwareConcurrency ?? 4, memoria: navigator.deviceMemory ?? 8, telefono: navigator.userAgentData?.mobile || /android|iphone|ipad|mobile/i.test(navigator.userAgent), apple: /iphone|ipad/i.test(navigator.userAgent), mac: /macintosh/i.test(navigator.userAgent), trama: gl.getParameter(gl.MAX_TEXTURE_SIZE) }
}

/** Lavori lunghi a fette: `await calma()` fra un pezzo e l'altro ridà la mano alla pagina ogni pochi millesimi. */
let fetta = 0, sospeso = false
/** Mentre si scia altrove la montagna in preparazione aspetta: processore e scheda grafica servono al riconoscimento del corpo. */
export const sospendi = (si) => { sospeso = si }
export const turno = async () => { while (sospeso) await new Promise((si) => setTimeout(si, 200)) }
export const calma = async (ms = 8) => { await turno(); const dove = globalThis.document?.body.dataset.schermo; if (dove !== 'sci') ms = Math.max(ms, dove === 'carica' ? 45 : 16) // davanti al caricamento si vuole solo che finisca
  if (performance.now() - fetta < ms) return; await new Promise((si) => setTimeout(si, 0)); fetta = performance.now() }
