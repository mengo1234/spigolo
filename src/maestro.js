// Il maestro: osserva le misure del corpo curva per curva, sceglie UNA correzione alla volta e la dice.
// Le soglie sono in gradi (o in quota) e si stringono con il livello.
import { limita } from './corpo.js'

export const LIVELLI = {
  base: { nome: 'Base', k: 0.8 }, medio: { nome: 'Intermedio', k: 1 }, esperto: { nome: 'Esperto', k: 1.2 },
}
export const ABILITA = {
  gambe: 'Lavoro di gambe', carico: 'Peso sullo sci esterno', spigolo: 'Angolazione', busto: 'Busto e spalle', mani: 'Mani',
}
const nomeLato = (s) => (s > 0 ? 'destra' : 'sinistra')
const nomeLatoM = (s) => (s > 0 ? 'destro' : 'sinistro')

// valore(m, s): quanto è grave, 0 = a posto, 1 = grave. s = lato della curva (+1 destra). Sci esterno = lato opposto.
export const DIFETTI = {
  gambe_dritte: {
    abilita: 'gambe', parte: 'gambe', quando: 'sempre',
    valore: (m, s, k) => (31 * k - (m.piegaS + m.piegaD) / 2) / 14,
    voce: () => 'Piega di più le gambe', titolo: 'Gambe troppo dritte',
    perche: 'Con la gamba tesa non hai molla: ogni gobba ti sposta e lo spigolo non lavora.',
    come: 'Scendi con caviglie e ginocchia insieme, come se schiacciassi la linguetta dello scarpone. Il sedere non va indietro.',
    esercizio: 'Schiena vicino al muro senza toccarlo: 3 serie da 40 secondi in posizione da sci.',
  },
  interna_dritta: {
    abilita: 'gambe', parte: (s) => (s > 0 ? 'gambaD' : 'gambaS'), quando: 'curva',
    valore: (m, s, k) => { const [i, e] = s > 0 ? [m.piegaD, m.piegaS] : [m.piegaS, m.piegaD]; return (-3 / k - (i - e)) / 12 }, // solo se il divario è netto: gamba per gamba la lettura oscilla
    voce: (s) => `Piega di più la gamba ${nomeLato(s)}`, titolo: 'Gamba interna troppo rigida',
    perche: 'In curva la gamba interna deve accorciarsi: se resta lunga ti spinge fuori e ti toglie spigolo.',
    come: 'Porta il ginocchio interno verso l’alto e verso l’interno della curva, mentre quella esterna resta lunga e forte.',
    esercizio: 'Da fermo, di lato a una sedia: 15 spinte del bacino per lato, tenendo la gamba esterna quasi lunga.',
  },
  peso_interno: {
    abilita: 'carico', parte: (s) => (s > 0 ? 'gambaS' : 'gambaD'), quando: 'curva',
    valore: (m, s, k) => { const est = s > 0 ? 1 - m.caricoD : m.caricoD; return (0.5 + 0.06 * k - est) / 0.28 },
    voce: (s) => `Peso sul piede ${nomeLatoM(-s)}`, titolo: 'Peso sullo sci interno',
    perche: 'È lo sci esterno a tenere la curva. Se carichi quello interno, scivoli e perdi lo sci esterno sul duro.',
    come: 'Entra con le ginocchia e il bacino nella curva, ma tieni la testa e lo sterno sopra il piede esterno.',
    esercizio: 'Curve sollevando di un dito il piede interno: se ci riesci, il peso è giusto.',
  },
  spalla_dentro: {
    abilita: 'spigolo', parte: 'busto', quando: 'curva',
    valore: (m, s, k) => (m.busto * s - (5 - 5 * (k - 0.8))) / 12,
    voce: (s) => `Su la spalla ${nomeLato(s)}`, titolo: 'Spalla che cade dentro la curva',
    perche: 'Stai inclinando tutto il corpo come una moto. Così lo spigolo tiene poco e il peso va dentro.',
    come: 'Piegati di fianco all’altezza delle anche: bacino dentro la curva, spalle parallele alla neve.',
    esercizio: 'Mani sui fianchi: spingi il bacino di lato e schiaccia la mano esterna con le costole.',
  },
  poca_angolazione: {
    abilita: 'spigolo', parte: 'busto', quando: 'curva', livelli: ['medio', 'esperto'],
    valore: (m, s, k) => (8 * k - m.angolazione * s) / 14,
    voce: () => 'Bacino dentro, spalle fuori', titolo: 'Poca angolazione',
    perche: 'L’angolo fra gambe e busto è ciò che ti fa stare sullo spigolo restando in equilibrio.',
    come: 'Spingi il bacino verso il centro della curva e lascia il busto verso l’esterno, come una C.',
    esercizio: 'Davanti allo specchio: forma una C a destra e una a sinistra, 10 volte, tenendola 3 secondi.',
  },
  busto_piegato: {
    abilita: 'busto', parte: 'busto', quando: 'sempre',
    valore: (m, s, k) => (m.bustoAvanti - 48) / 18,
    voce: () => 'Alza il petto', titolo: 'Busto troppo piegato in avanti',
    perche: 'Piegarsi in vita non è piegare le gambe: carichi la schiena e perdi equilibrio.',
    come: 'Raddrizza il busto finché è parallelo alle tibie, e scendi con le ginocchia.',
    esercizio: 'Un bastone lungo la schiena, dalla testa al bacino: 15 piegamenti senza staccarlo.',
  },
  busto_ruotato: {
    abilita: 'busto', parte: 'busto', quando: 'curva',
    valore: (m, s, k) => (-m.giroSpalle * s - 20 / k) / 22,
    voce: () => 'Il petto guarda a valle', titolo: 'Giri con le spalle',
    perche: 'Se la curva parte dalle spalle, le code sbandano e la curva dopo comincia già in ritardo.',
    come: 'Sono i piedi e le ginocchia a girare. Il petto resta verso valle, come se tenessi un vassoio.',
    esercizio: 'Bastoncini tenuti orizzontali davanti a te: devono restare puntati allo schermo per tutta la curva.',
  },
  mani_basse: {
    abilita: 'mani', parte: 'mani', quando: 'sempre',
    valore: (m, s, k) => { const su = (h) => (h.v < 0.4 ? 1 : h.alta); return (0.16 * k - Math.min(su(m.manoS), su(m.manoD))) / 0.3 },
    voce: (s, m) => { const a = m.manoS.alta, b = m.manoD.alta; return Math.abs(a - b) > 0.22 ? `Su la mano ${a < b ? 'sinistra' : 'destra'}` : 'Mani su e avanti' },
    titolo: 'Mani basse', perche: 'Le mani giù o dietro tirano indietro tutto il corpo e ti fanno ruotare.',
    come: 'Tienile davanti, poco sopra il bacino e larghe, sempre dentro il tuo campo visivo.',
    esercizio: 'Una discesa intera immaginando di portare un vassoio: non deve inclinarsi.',
  },
  ginocchia_strette: {
    abilita: 'gambe', parte: 'gambe', quando: 'sempre',
    valore: (m, s, k) => (0.72 * k - m.asseGinocchia) / 0.3,
    voce: () => 'Apri le ginocchia', titolo: 'Ginocchia che cedono verso l’interno',
    perche: 'A forma di X gli sci prendono spigoli diversi, e il ginocchio lavora male.',
    come: 'Ginocchio in linea con il secondo dito del piede. Muovi le due gambe insieme.',
    esercizio: 'Un cuscino fra le ginocchia: 15 piegamenti senza stringerlo né farlo cadere.',
  },
  piedi_stretti: {
    abilita: 'carico', parte: 'gambe', quando: 'sempre',
    valore: (m) => (0.5 - m.base) / 0.25,
    voce: () => 'Allarga i piedi', titolo: 'Piedi troppo vicini',
    perche: 'Con i piedi attaccati non puoi spostare il bacino e piegare le gambe in modo diverso.',
    come: 'Piedi larghi quanto le anche: fra gli scarponi deve passarci un pugno e mezzo.',
    esercizio: 'Segna due strisce di nastro a terra e parti sempre da lì.',
  },
}

const LODI = ['Ecco, così', 'Bravo, tienila', 'Perfetto', 'Così va bene', 'Bella curva']

export class Maestro {
  /** @param fuoco difetti che la lezione allena, in ordine di importanza. */
  constructor({ livello = 'medio', fuoco = null, parla, suCorrezione }) {
    Object.assign(this, { livello, k: LIVELLI[livello].k, parla, suCorrezione })
    this.fuoco = fuoco
    this.attivi = Object.entries(DIFETTI).filter(([id, d]) => (!d.livelli || d.livelli.includes(livello)) && (!fuoco || fuoco.includes(id)))
    this.azzera()
  }

  azzera() {
    this.acc = {}; this.somma = {}; this.tempo = 0; this.curve = []; this.lato = 0; this.picco = 0
    this.ultimaVoce = -99; this.dette = {}; this.inCorso = null; this.conta = {}; this.peggiori = {}; this.lode = 0
    this.nuovaCurva(0)
  }

  nuovaCurva(lato) { this.cur = { lato, da: this.tempo, picco: 0, n: 0, ang: 0, est: 0, int: 0, carico: 0, min: 999, max: 0, busto: 0 } }

  /** @param m misure del corpo  @param spigolo spigolo dello sciatore in gradi, + = curva a destra */
  passo(m, spigolo, dt) {
    if (!m || m.visto < 0.35) return
    this.tempo += dt
    const s = Math.sign(spigolo), forte = Math.abs(spigolo)
    if (forte > 9 && s !== this.lato) { this.chiudiCurva(); this.lato = s; this.nuovaCurva(s) }
    const c = this.cur, inCurva = forte > 20
    c.picco = Math.max(c.picco, forte)
    const piega = (m.piegaS + m.piegaD) / 2
    c.min = Math.min(c.min, piega); c.max = Math.max(c.max, piega)
    if (inCurva) {
      c.n++; c.ang += m.angolazione * s; c.busto += m.busto * s
      c.est += s > 0 ? m.piegaS : m.piegaD; c.int += s > 0 ? m.piegaD : m.piegaS
      c.carico += s > 0 ? 1 - m.caricoD : m.caricoD
    }
    this.stato = {}
    let scelto = null
    for (const [id, d] of this.attivi) {
      if (d.quando === 'curva' && !inCurva) continue
      const v = limita(d.valore(m, s || 1, this.k), 0, 1)
      this.stato[id] = v
      const S = (this.somma[id] ??= { t: 0, male: 0 })
      S.t += dt; S.male += v * dt
      // Un difetto conta solo se dura: un attimo di tremolio della fotocamera non deve farti correggere.
      this.acc[id] = limita((this.acc[id] ?? 0) + (v > 0.25 ? dt * (0.6 + v) : -dt * 1.6), 0, 1.6)
      const peso = v * (this.fuoco ? 1.4 - 0.12 * this.fuoco.indexOf(id) : 1)
      if (this.acc[id] > 0.75 && (!scelto || peso > scelto.peso)) scelto = { id, d, v, peso }
      if (v > (this.peggiori[id]?.v ?? 0.12) && this.acc[id] > 0.4) this.peggiori[id] = { id, v, m: structuredClone(m), spigolo, lato: s || 1 }
    }
    this.rispondi(scelto, m, s || 1)
  }

  rispondi(scelto, m, s) {
    const ora = this.tempo, I = this.inCorso
    if (I && (this.stato[I.id] ?? 0) < 0.08 && this.stato[I.id] !== undefined) {
      I.bene = (I.bene ?? 0) + 1
      if (I.bene > 14 && ora - this.ultimaVoce > 1.4) {
        this.di(LODI[this.lode++ % LODI.length], { bene: true }); this.inCorso = null
        return
      }
    } else if (I) I.bene = 0
    if (!scelto || ora - this.ultimaVoce < 4.2) return
    // Una cosa alla volta: finché stai lavorando su una correzione, non ne arriva un'altra (salvo gravi).
    if (I && scelto.id !== I.id && ora - I.da < 10 && scelto.v < 0.85) return
    if (ora - (this.dette[scelto.id] ?? -99) < 7.5) return
    this.dette[scelto.id] = ora
    this.conta[scelto.id] = (this.conta[scelto.id] ?? 0) + 1
    this.inCorso = { id: scelto.id, da: ora }
    const parte = typeof scelto.d.parte === 'function' ? scelto.d.parte(s) : scelto.d.parte
    this.di(scelto.d.voce(s, m), { id: scelto.id, parte })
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
    const difetti = Object.entries(this.somma).map(([id, S]) => ({ id, gravita: S.t > 1.5 ? S.male / S.t : 0, volte: this.conta[id] ?? 0 }))
      .filter((d) => d.gravita > 0.12).sort((a, b) => b.gravita - a.gravita)
    const lati = [-1, 1].map((l) => {
      const c = this.curve.filter((q) => q.lato === l), m = (k) => (c.length ? c.reduce((x, q) => x + q[k], 0) / c.length : 0)
      return { lato: l, n: c.length, picco: m('picco'), angolazione: m('angolazione'), carico: m('carico'), interna: m('interna'), esterna: m('esterna') }
    })
    return { voto: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null, voti, difetti, lati, curve: this.curve, peggio: this.peggiori[difetti[0]?.id] ?? null, tempo: this.tempo }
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
