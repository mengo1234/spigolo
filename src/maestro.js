// Il maestro: guarda una curva intera, sceglie UNA correzione e la dice appena la curva finisce.
// Le soglie sono in gradi (o in quota) e si stringono con il livello. Le fonti delle regole sono nel LEGGIMI.
import { limita } from './corpo.js'

export const LIVELLI = {
  base: { nome: 'Base', k: 0.8 }, medio: { nome: 'Intermedio', k: 1 }, esperto: { nome: 'Esperto', k: 1.2 },
}
export const ABILITA = {
  gambe: 'Lavoro di gambe', carico: 'Peso sullo sci esterno', spigolo: 'Angolazione', busto: 'Busto e spalle', mani: 'Mani',
}
const nomeLato = (s) => (s > 0 ? 'destra' : 'sinistra')
const nomeLatoM = (s) => (s > 0 ? 'destro' : 'sinistro')

// valore(m, s, k, spigolo): quanto è grave, 0 = a posto, 1 = grave. s = lato della curva (+1 destra). Sci esterno = lato opposto.
// quando: 'sempre', 'curva' (solo sullo spigolo) o 'giro' (si giudica su più curve insieme).
// voce(s, m): la prima volta. s = 0 se succede da tutte e due le parti. aiuto: la stessa cosa detta in un altro modo, se non basta.
// conta: che cosa viene prima quando gli errori sono più d'uno — prima la posizione e il peso, poi il resto.
export const DIFETTI = {
  gambe_dritte: {
    abilita: 'gambe', parte: 'gambe', quando: 'sempre', conta: 1.2,
    // al cambio di curva ci si distende: lì una gamba più lunga è giusta
    valore: (m, s, k, a = 45) => ((Math.abs(a) < 14 ? 21 : 31) * k - (m.piegaS + m.piegaD) / 2) / 14,
    voce: () => 'Piega di più le gambe', aiuto: 'Schiaccia la linguetta dello scarpone', lode: 'Ecco, gambe morbide', titolo: 'Gambe troppo dritte',
    perche: 'Con la gamba tesa non hai molla: ogni gobba ti sposta e lo spigolo non lavora.',
    come: 'Scendi con caviglie, ginocchia e anche insieme, come se schiacciassi la linguetta dello scarpone. Il sedere non va indietro.',
    esercizio: 'Schiena vicino al muro senza toccarlo: 3 volte 30 secondi in posizione da sci.',
    neve: 'Su una pista facile: scendi dritto facendo su e giù, piano, senza mai bloccare le ginocchia.',
  },
  gambe_ferme: {
    abilita: 'gambe', parte: 'gambe', quando: 'giro', livelli: ['base', 'medio'], conta: 0.85,
    valore: (c) => (7 - c.escursione) / 7,
    voce: () => 'Su al cambio, giù in curva', aiuto: 'Distenditi, poi scendi piano in curva', lode: 'Bene, le gambe lavorano', titolo: 'Gambe sempre alla stessa altezza',
    perche: 'Se resti bloccato alla stessa altezza, il peso non passa da uno sci all’altro.',
    come: 'Distenditi un poco quando cambi curva, poi scendi piano finché la curva finisce. Niente scatti.',
    esercizio: 'Piedi larghi come le anche: conta uno mentre sali e tre mentre scendi. 15 volte.',
    neve: 'Di’ ad alta voce «su» quando cambi curva e «giù» finché giri.',
  },
  interna_dritta: {
    abilita: 'gambe', parte: (s) => (s > 0 ? 'gambaD' : 'gambaS'), quando: 'curva', conta: 0.9,
    valore: (m, s, k) => { const [i, e] = s > 0 ? [m.piegaD, m.piegaS] : [m.piegaS, m.piegaD]; return (-3 / k - (i - e)) / 12 }, // solo se il divario è netto: gamba per gamba la lettura oscilla
    voce: (s) => (s ? `Curva a ${nomeLato(s)}: piega la gamba ${nomeLato(s)}` : 'Piega di più la gamba interna'), aiuto: 'La gamba interna si accorcia', lode: 'Sì, gamba interna morbida', titolo: 'Gamba interna troppo rigida',
    perche: 'In curva la gamba interna deve accorciarsi: se resta lunga ti spinge fuori e ti toglie spigolo.',
    come: 'Ammorbidisci la gamba interna, come se accorciassi quella gamba sola. L’esterna resta più lunga e forte. Non spingere il ginocchio di lato.',
    esercizio: 'Vicino a una sedia, peso su un piede: alleggerisci e piega l’altra gamba. 10 volte per lato.',
    neve: 'Curve larghe su pista facile sollevando appena la coda dello sci interno.',
  },
  peso_interno: {
    abilita: 'carico', parte: (s) => (s > 0 ? 'gambaS' : 'gambaD'), quando: 'curva', conta: 1.25,
    valore: (m, s, k) => { const est = s > 0 ? 1 - m.caricoD : m.caricoD; return (0.5 + 0.06 * k - est) / 0.28 },
    voce: (s) => (s ? `Curva a ${nomeLato(s)}: peso sul piede ${nomeLatoM(-s)}` : 'Peso sul piede esterno'), aiuto: 'Alleggerisci il piede interno', lode: 'Così! Il peso è fuori', titolo: 'Peso sullo sci interno',
    perche: 'È lo sci esterno a tenere la curva. Se carichi quello interno, scivoli e perdi lo sci esterno sul duro.',
    come: 'Bacino dentro la curva, testa e petto sopra il piede esterno. Il piede interno resta a terra, ma leggero.',
    esercizio: 'Passa il peso da un piede all’altro, piano, finché quello scarico si alza da terra. 10 volte per lato.',
    neve: 'Curve larghe con il piede interno leggero: se riesci ad alzarne la coda, il peso è giusto.',
  },
  spalla_dentro: {
    abilita: 'spigolo', parte: 'busto', quando: 'curva', conta: 1.1,
    // il busto si può inclinare un poco, ma sempre meno delle gambe
    valore: (m, s, k) => (m.busto * s - Math.max(5 - 5 * (k - 0.8), 0.3 * m.gambe * s)) / 12,
    voce: (s) => (s ? `Curva a ${nomeLato(s)}: su la spalla ${nomeLato(s)}` : 'Tieni le spalle in piano'), aiuto: 'Inclina le gambe, non il busto', lode: 'Bravo, spalle in piano', titolo: 'Spalla che cade dentro la curva',
    perche: 'Stai inclinando tutto il corpo come una moto. Così lo spigolo tiene poco e il peso va dentro.',
    come: 'Si inclinano le gambe, il busto molto meno: spalle quasi parallele alla neve.',
    esercizio: 'Mani sui fianchi davanti allo specchio: porta il bacino di lato e tieni le spalle in piano. 10 volte per lato.',
    neve: 'Tieni i bastoncini davanti, orizzontali: devono restare paralleli alla neve per tutta la curva.',
  },
  poca_angolazione: {
    abilita: 'spigolo', parte: 'busto', quando: 'curva', livelli: ['medio', 'esperto'], conta: 0.75, dopo: 0.45, // prima ci si inclina, poi ci si angola: l'inizio della curva non conta
    valore: (m, s, k, a = 45) => (8 * k * limita((Math.abs(a) - 18) / 20, 0, 1) - m.angolazione * s) / 14,
    voce: () => 'Bacino dentro, spalle fuori', aiuto: 'Fai una C con il corpo', lode: 'Bella angolazione', titolo: 'Poca angolazione',
    perche: 'L’angolo fra gambe e busto è ciò che ti fa stare sullo spigolo restando in equilibrio sullo sci esterno.',
    come: 'Entra nella curva con le gambe, poi lascia il busto verso l’esterno, come una C.',
    esercizio: 'Davanti allo specchio: forma una C a destra e una a sinistra, 10 volte, tenendola 3 secondi.',
    neve: 'In curva avvicina la mano esterna allo scarpone esterno, senza ruotare le spalle.',
  },
  busto_piegato: {
    abilita: 'busto', parte: 'busto', quando: 'sempre', conta: 1.05,
    valore: (m) => (m.bustoAvanti - 48) / 18,
    voce: () => 'Alza il petto', aiuto: 'Guarda lontano, davanti a te', lode: 'Bene, petto alto', titolo: 'Busto troppo piegato in avanti',
    perche: 'Piegarsi in vita non è piegare le gambe: carichi la schiena e perdi equilibrio.',
    come: 'Raddrizza il busto finché è parallelo alle tibie, e scendi con caviglie e ginocchia.',
    esercizio: 'Un bastone lungo la schiena, dalla testa al bacino: 15 piegamenti senza staccarlo.',
    neve: 'Scegli un punto in fondo alla pista e guardalo per tutta la discesa.',
  },
  busto_ruotato: {
    abilita: 'busto', parte: 'busto', quando: 'curva', conta: 1,
    // nelle curve lunghe il petto può seguire un poco gli sci, in quelle corte no
    valore: (m, s, k, a, lunga = 0) => (-m.giroSpalle * s - (20 / k + 9 * limita((lunga - 1.6) / 1.2, 0, 1))) / 22,
    voce: () => 'Il petto guarda a valle', aiuto: 'Girano le gambe, non le spalle', lode: 'Sì, spalle ferme', titolo: 'Giri con le spalle',
    perche: 'Se la curva parte dalle spalle, le code sbandano e la curva dopo comincia già in ritardo.',
    come: 'Sono i piedi e le gambe a girare. Il petto resta calmo, come se tenessi un vassoio.',
    esercizio: 'Bastoncini orizzontali davanti a te: gira i piedi a destra e a sinistra, i bastoncini restano fermi.',
    neve: 'Curve corte con le mani ferme davanti, come se guidassi un carrello verso valle.',
  },
  mani_basse: {
    abilita: 'mani', parte: 'mani', quando: 'sempre', conta: 0.8,
    valore: (m, s, k) => { const su = (h) => (h.v < 0.4 ? 1 : h.alta); return (0.16 * k - Math.min(su(m.manoS), su(m.manoD))) / 0.3 },
    voce: (s, m) => { const a = m.manoS.alta, b = m.manoD.alta; return Math.abs(a - b) > 0.22 ? `Su la mano ${a < b ? 'sinistra' : 'destra'}` : 'Mani su e avanti' },
    aiuto: 'Porta un vassoio davanti a te', lode: 'Mani perfette', titolo: 'Mani basse', perche: 'Le mani giù o dietro tirano indietro tutto il corpo e ti fanno ruotare.',
    come: 'Tienile davanti e larghe, più alte del bacino, sempre dentro il tuo campo visivo.',
    esercizio: 'Una discesa intera immaginando di portare un vassoio: non deve inclinarsi.',
    neve: 'Devi vedere sempre tutti e due i guanti con la coda dell’occhio.',
  },
  ginocchia_strette: {
    abilita: 'gambe', parte: 'gambe', quando: 'sempre', conta: 1,
    valore: (m, s, k) => (0.72 * k - m.asseGinocchia) / 0.3,
    voce: () => 'Apri le ginocchia', aiuto: 'Ginocchia sopra le punte dei piedi', lode: 'Bene, ginocchia in linea', titolo: 'Ginocchia che cedono verso l’interno',
    perche: 'A forma di X gli sci prendono spigoli diversi, e il ginocchio lavora male.',
    come: 'Ginocchio in linea con il secondo dito del piede. Muovi le due gambe insieme.',
    esercizio: 'Un elastico sopra le ginocchia: 15 piegamenti spingendo appena in fuori.',
    neve: 'Guarda le tracce: due binari sempre alla stessa distanza.',
  },
  piedi_stretti: {
    abilita: 'carico', parte: 'gambe', quando: 'sempre', conta: 0.9,
    valore: (m) => (0.5 - m.base) / 0.25,
    voce: () => 'Allarga i piedi', aiuto: 'Piedi larghi come le anche', lode: 'Ottima base', titolo: 'Piedi troppo vicini',
    perche: 'Con i piedi attaccati non puoi spostare il bacino e piegare le gambe in modo diverso.',
    come: 'Piedi larghi quanto le anche, tutti e due con il peso al centro.',
    esercizio: 'Segna due strisce di nastro a terra, larghe come le anche, e parti sempre da lì.',
    neve: 'Fra le due tracce deve starci uno scarpone intero.',
  },
}

const LODI = ['Bella curva', 'Continua così', 'Ottimo ritmo']
const MINIMO = 0.35, GRAVE = 0.25, PULITO = 0.12

export class Maestro {
  /** @param fuoco difetti che la lezione allena, in ordine di importanza.  @param punto il punto di oggi: a parità di errori viene prima.
   *  @param leggero nel mondo aperto: parla di rado, e solo se l'errore si ripete. */
  /** postura: quanto leggeva la piega nella tua posizione da sci, all'inizio. Con pantaloni larghi si legge meno del vero: si corregge, ma non oltre un terzo. */
  constructor({ difetti = DIFETTI, livello = 'medio', fuoco = null, punto = null, leggero = false, postura = null, parla, suCorrezione }) {
    Object.assign(this, { difetti, livello, k: LIVELLI[livello].k, parla, suCorrezione, punto, leggero, fuoco, lettura: postura ? limita(postura / 40, 0.65, 1) : 1 })
    this.attivi = Object.entries(difetti).filter(([id, d]) => (!d.livelli || d.livelli.includes(livello)) && (!fuoco || fuoco.includes(id)))
    this.azzera()
  }

  azzera() {
    this.somma = {}; this.tempo = 0; this.curve = []; this.lato = 0; this.stato = {}
    this.ultimaVoce = -99; this.dette = {}; this.inCorso = null; this.conta = {}; this.peggiori = {}; this.pulite = 0; this.lode = 0; this.ultimi = {}; this.giuste = {}
    this.morbida = null; this.nuovaCurva(0)
  }

  nuovaCurva(lato) { this.cur = { lato, da: this.tempo, picco: 0, n: 0, tCurva: 0, ang: 0, est: 0, int: 0, carico: 0, min: 999, max: 0, busto: 0, voci: {}, m: null } }

  /** @param m misure del corpo  @param spigolo spigolo dello sciatore in gradi, + = curva a destra */
  passo(m, spigolo, dt) {
    if (this.lettura < 1 && m) m = { ...m, piegaS: m.piegaS / this.lettura, piegaD: m.piegaD / this.lettura }
    if (!m || m.visto < 0.35) return
    this.tempo += dt
    const s = Math.sign(spigolo), forte = Math.abs(spigolo)
    if (forte > 9 && s !== this.lato) { this.giudica(); this.chiudiCurva(); this.lato = s; this.nuovaCurva(s) }
    const c = this.cur, inCurva = forte > 20, piega = (m.piegaS + m.piegaD) / 2
    // l'altezza si misura lisciata: il tremolio della lettura non è un movimento
    this.morbida = this.morbida === null ? piega : this.morbida + (piega - this.morbida) * (1 - Math.exp(-dt / 0.18))
    c.picco = Math.max(c.picco, forte); c.min = Math.min(c.min, this.morbida); c.max = Math.max(c.max, this.morbida); c.m = m
    if (inCurva) {
      c.n++; c.tCurva += dt; c.ang += m.angolazione * s; c.busto += m.busto * s
      c.est += s > 0 ? m.piegaS : m.piegaD; c.int += s > 0 ? m.piegaD : m.piegaS
      c.carico += s > 0 ? 1 - m.caricoD : m.caricoD
    }
    this.stato = {}
    for (const [id, d] of this.attivi) {
      if (d.quando === 'giro' || (d.quando === 'curva' && (!inCurva || c.tCurva < (d.dopo ?? 0)))) continue
      const v = limita(d.valore(m, s || 1, this.k, spigolo, this.tempo - c.da), 0, 1)
      this.stato[id] = v; this.annota(id, v, dt)
      const q = (c.voci[id] ??= { t: 0, male: 0, fila: 0 }); q.t += dt; q.male += v * dt; q.fila = v > GRAVE ? q.fila + dt : 0
      if (q.fila > 0.3 && v > (this.peggiori[id]?.v ?? PULITO)) this.peggiori[id] = { id, v, m: structuredClone(m), spigolo, lato: s || 1 }
    }
    // Chi va dritto, o resta a lungo sulla stessa curva, non aspetta la fine per sapere come va.
    if (this.tempo - (c.visto ?? c.da) > (c.tCurva > 0.3 ? 2.7 : 2.3)) { this.giudica(); c.visto = this.tempo; c.voci = {} }
  }

  annota(id, v, t) { const S = (this.somma[id] ??= { t: 0, male: 0 }); S.t += t; S.male += v * t }

  /** Fine di una curva: com'è andata, che cosa dire (una cosa sola, o niente). */
  giudica() {
    const c = this.cur, s = c.lato, trovati = []
    if (!c.m) return
    const dritte = c.voci.gambe_dritte, rigide = dritte && dritte.male / dritte.t > GRAVE // con le gambe tese il problema è quello, non l'altezza
    if (c.lato && c.n > 5 && this.curve.length >= 3 && !rigide) for (const [id, d] of this.attivi) if (d.quando === 'giro') { // sulle ultime quattro curve
      const u = [...this.curve.slice(-3), { escursione: c.max - c.min }], v = limita(d.valore({ escursione: u.reduce((a, q) => a + q.escursione, 0) / u.length }), 0, 1)
      c.voci[id] = { t: 1, male: v }; this.annota(id, v, 1)
    }
    let giudicati = 0
    for (const [id, d] of this.attivi) {
      const q = c.voci[id]; if (!q || q.t < MINIMO) continue
      giudicati++
      const v = q.male / q.t, G = (this.giuste[id] ??= [0, 0]); G[1]++; if (v <= PULITO) G[0]++
      const U = (this.ultimi[id] ??= []); U.push([s, v]); if (U.length > 4) U.shift()
      if (v > GRAVE) trovati.push({ id, d, v, peso: v * d.conta * (this.fuoco ? 1.4 - 0.12 * this.fuoco.indexOf(id) : 1) * (id === this.punto ? 1.3 : 1) })
    }
    if (!giudicati) return
    trovati.sort((a, b) => b.peso - a.peso)
    this.pulite = trovati.length ? 0 : this.pulite + 1
    if (this.muto) this.inCorso = null // durante gare, salti e percorsi si guarda e basta
    const I = this.inCorso, ora = this.tempo, zitto = ora - this.ultimaVoce
    if (I && c.voci[I.id]?.t >= MINIMO && (!I.lato || !s || I.lato === s)) {
      const v = c.voci[I.id].male / c.voci[I.id].t
      if (v <= PULITO + 0.04) { this.inCorso = null; if (zitto > 1.2) return this.di(this.difetti[I.id].lode, { bene: true, id: I.id }) }
    }
    if (!trovati.length) { if (!this.muto && this.pulite >= 4 && zitto > (this.leggero ? 60 : 20) && c.lato) { this.pulite = 0; this.di(LODI[this.lode++ % LODI.length], { bene: true }) } return }
    if (this.muto || zitto < (this.leggero ? 25 : 5)) return
    // Una cosa alla volta: finché lavori su una correzione le altre aspettano. Dopo tre volte si cambia discorso.
    const pronto = trovati.find(({ id }) => {
      const D = this.dette[id]
      if (I && I.id !== id && ora - I.da < 14) return false
      if (D && (D.volte >= (this.leggero ? 1 : 3) || ora - D.quando < 9)) return false
      return !this.leggero || this.ultimi[id].filter((q) => q[1] > GRAVE).length >= 3
    })
    if (!pronto) return
    const { id, d } = pronto, D = (this.dette[id] ??= { volte: 0 }); D.volte++; D.quando = ora
    // se sbagli solo da una parte te lo dico; se sbagli sempre, basta la frase corta
    const U = this.ultimi[id].filter((q) => q[0]), altri = U.filter((q) => q[0] === -s), unLato = s && altri.length && altri.every((q) => q[1] <= GRAVE) ? s : 0
    this.conta[id] = (this.conta[id] ?? 0) + 1; this.inCorso = { id, da: ora, lato: d.quando === 'curva' ? unLato : 0 }
    const diLato = unLato && !D.lato; if (unLato) D.lato = true
    this.di(D.volte === 2 && !diLato ? d.aiuto : d.voce(unLato, c.m), { id, parte: typeof d.parte === 'function' ? d.parte(s || 1) : d.parte })
  }

  di(testo, extra) { this.ultimaVoce = this.tempo; this.parla(testo); this.suCorrezione?.({ testo, ...extra }) }

  chiudiCurva() {
    const c = this.cur
    if (c.n < 6 || !c.lato) return
    const n = c.n
    this.curve.push({ lato: c.lato, durata: this.tempo - c.da, picco: c.picco, angolazione: c.ang / n, busto: c.busto / n, esterna: c.est / n, interna: c.int / n, carico: c.carico / n, escursione: c.max - c.min })
  }

  riepilogo() {
    this.chiudiCurva(); this.cur.n = 0
    const voti = {}
    for (const a of Object.keys(ABILITA)) {
      const di = this.attivi.filter(([id, d]) => d.abilita === a && this.somma[id]?.t > 1.5)
      if (!di.length) continue
      // Il voto segue il difetto peggiore di quell'abilità, non la media che lo nasconderebbe.
      const medie = di.map(([id]) => this.somma[id].male / this.somma[id].t)
      voti[a] = Math.round(100 * (1 - Math.min(1, Math.max(...medie) * 1.25)))
    }
    const v = Object.values(voti)
    const difetti = Object.entries(this.somma).map(([id, S]) => ({ id, gravita: S.t > 1.5 ? S.male / S.t : 0, volte: this.conta[id] ?? 0, giuste: this.giuste[id] ?? [0, 0] }))
      .filter((d) => d.gravita > 0.12).sort((a, b) => b.gravita * this.difetti[b.id].conta - a.gravita * this.difetti[a.id].conta)
    const lati = [-1, 1].map((l) => {
      const c = this.curve.filter((q) => q.lato === l), m = (k) => (c.length ? c.reduce((x, q) => x + q[k], 0) / c.length : 0)
      return { lato: l, n: c.length, picco: m('picco'), angolazione: m('angolazione'), carico: m('carico'), interna: m('interna'), esterna: m('esterna') }
    })
    const gravita = Object.fromEntries(Object.entries(this.somma).filter(([, S]) => S.t > 1.5).map(([id, S]) => [id, S.male / S.t]))
    return { voto: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null, voti, difetti, gravita, giuste: this.giuste, lati, curve: this.curve, peggio: this.peggiori[difetti[0]?.id] ?? null, tempo: this.tempo }
  }
}

/** Lezione di profilo: qui si guarda solo la posizione base, con misure dirette. */
export class MaestroProfilo {
  constructor({ livello = 'medio', parla, suCorrezione }) { Object.assign(this, { k: LIVELLI[livello].k, parla, suCorrezione }); this.acc = {}; this.bene = 0; this.ultima = -99; this.tempo = 0; this.serie = 0; this.record = 0 }
  controlli(m) {
    return [
      { id: 'appoggio', nome: 'Appoggio sul piede', val: `${Math.round(limita(m.appoggio, 0, 1) * 100)}%`, ok: m.appoggio > 0.36 && m.appoggio < 0.88, voce: m.appoggio <= 0.36 ? 'Sei sui talloni. Porta il bacino avanti' : 'Troppo sulle punte. Torna al centro del piede', parte: 'gambe' },
      { id: 'tibia', nome: 'Tibia in avanti', val: `${Math.round(m.tibia)}°`, ok: m.tibia > 12 * this.k, voce: 'Spingi le tibie in avanti, contro lo scarpone', parte: 'gambe' },
      { id: 'ginocchio', nome: 'Piega del ginocchio', val: `${Math.round(m.ginocchio)}°`, ok: m.ginocchio > 28 * this.k && m.ginocchio < 75, voce: m.ginocchio >= 75 ? 'Sei troppo basso, risali un poco' : 'Piega di più le ginocchia', parte: 'gambe' },
      { id: 'busto', nome: 'Busto come le tibie', val: `${Math.round(m.busto)}°`, ok: Math.abs(m.parallelo) < 20 / this.k, voce: m.parallelo > 0 ? 'Alza il petto' : 'Porta il busto un poco avanti', parte: 'busto' },
      { id: 'mani', nome: 'Mani davanti', val: m.mano > 0.3 ? 'sì' : 'no', ok: m.mano > 0.3 && m.manoAlta > 0.02, voce: 'Mani su e avanti', parte: 'mani' },
    ]
  }
  passo(m, dt) {
    this.tempo += dt
    const c = this.controlli(m)
    const male = c.find((q) => { this.acc[q.id] = limita((this.acc[q.id] ?? 0) + (q.ok ? -2 * dt : dt), 0, 1.5); return this.acc[q.id] > 0.8 })
    if (c.every((q) => q.ok)) { this.serie += dt; this.bene += dt; this.record = Math.max(this.record, this.serie) } else if (male) this.serie = 0
    if (male && this.tempo - this.ultima > 5) { this.ultima = this.tempo; this.parla(male.voce); this.suCorrezione?.({ testo: male.voce, parte: male.parte, id: male.id }) }
    else if (!male && this.serie > 4 && this.tempo - this.ultima > 9) { this.ultima = this.tempo; const t = 'Perfetto, senti questa posizione'; this.parla(t); this.suCorrezione?.({ testo: t, bene: true }) }
    return c
  }
}
