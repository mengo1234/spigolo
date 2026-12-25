// Dal modello di posa (33 punti) alle misure che servono a un maestro di sci.
//
// Assi del corpo: x = destra della persona, y = alto, f = avanti (verso la fotocamera quando è di fronte).
// Con una sola fotocamera la profondità è la parte meno affidabile, quindi:
//  - di fronte la piega del ginocchio si ricava soprattutto da quanto si accorcia la gamba rispetto a quando
//    stavi dritto (calibrazione), e solo in parte dalla profondità stimata dal modello;
//  - il peso avanti/indietro di fronte NON si vede (verificato in prove/tara): si misura solo di profilo.

export const P = {
  naso: 0, orecchioS: 7, orecchioD: 8, spallaS: 11, spallaD: 12, gomitoS: 13, gomitoD: 14, polsoS: 15, polsoD: 16,
  ancaS: 23, ancaD: 24, ginocchioS: 25, ginocchioD: 26, cavigliaS: 27, cavigliaD: 28,
  talloneS: 29, talloneD: 30, puntaS: 31, puntaD: 32,
}
const G = 180 / Math.PI
export const limita = (v, a, b) => Math.min(b, Math.max(a, v))
const media = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, f: ((a.f ?? 0) + (b.f ?? 0)) / 2 })
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

/** Filtro One Euro: fermo quando sei fermo, pronto quando ti muovi. */
export class OneEuro {
  constructor(minimo = 1.4, beta = 0.5, d = 1) { this.m = minimo; this.b = beta; this.d = d; this.x = null; this.dx = 0 }
  passa(v, dt) {
    if (this.x === null) { this.x = v; return v }
    const a = (fc) => { const r = 2 * Math.PI * fc * dt; return r / (r + 1) }
    const dx = (v - this.x) / dt
    this.dx += a(this.d) * (dx - this.dx)
    this.x += a(this.m + this.b * Math.abs(this.dx)) * (v - this.x)
    return this.x
  }
}

/** Angolo interno in b, in gradi, fra i punti a-b-c nello spazio. */
function angolo(a, b, c) {
  const u = [a.x - b.x, a.y - b.y, a.f - b.f], v = [c.x - b.x, c.y - b.y, c.f - b.f]
  const n = Math.hypot(...u) * Math.hypot(...v) || 1e-6
  return Math.acos(limita((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / n, -1, 1)) * G
}

// Quote di massa dei segmenti (Winter), per stimare il baricentro.
function baricentro(p) {
  const q = [
    [0.081, media(p[P.orecchioS], p[P.orecchioD])],
    [0.497, mescola(media(p[P.spallaS], p[P.spallaD]), media(p[P.ancaS], p[P.ancaD]), 0.5)],
    [0.028, media(p[P.spallaS], p[P.gomitoS])], [0.028, media(p[P.spallaD], p[P.gomitoD])],
    [0.022, media(p[P.gomitoS], p[P.polsoS])], [0.022, media(p[P.gomitoD], p[P.polsoD])],
    [0.1, mescola(p[P.ancaS], p[P.ginocchioS], 0.433)], [0.1, mescola(p[P.ancaD], p[P.ginocchioD], 0.433)],
    [0.061, mescola(p[P.ginocchioS], p[P.cavigliaS], 0.606)], [0.061, mescola(p[P.ginocchioD], p[P.cavigliaD], 0.606)],
  ]
  const r = { x: 0, y: 0, f: 0 }
  for (const [m, a] of q) { r.x += m * a.x; r.y += m * a.y; r.f += m * a.f }
  return r
}
const mescola = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, f: a.f + (b.f - a.f) * t })

const CHIAVE = [P.spallaS, P.spallaD, P.ancaS, P.ancaD, P.ginocchioS, P.ginocchioD, P.cavigliaS, P.cavigliaD]

export class Corpo {
  constructor() { this.filtri = null; this.t = null; this.dritto = null; this.sci = null }

  /** Un fotogramma del modello → punti filtrati. `aspetto` = larghezza / altezza dell'immagine. */
  leggi(punti, mondo, aspetto, t) {
    if (!punti?.length) return null
    if (this.t !== null && t - this.t > 700) this.filtri = null
    const dt = limita(this.t === null ? 1 / 30 : (t - this.t) / 1000, 1 / 120, 0.2)
    this.t = t
    this.filtri ??= punti.map(() => [new OneEuro(4, 14, 5), new OneEuro(4, 14, 5), new OneEuro(4, 7, 5), new OneEuro(4, 7, 5), new OneEuro(2, 4, 3)])
    const img = [], w = []
    for (let i = 0; i < punti.length; i++) {
      const F = this.filtri[i], a = punti[i], b = mondo[i]
      img.push({ x: -(F[0].passa(a.x, dt) - 0.5) * aspetto, y: 0.5 - F[1].passa(a.y, dt), f: 0, v: a.visibility ?? 1 })
      w.push({ x: -F[2].passa(b.x, dt), y: -F[3].passa(b.y, dt), f: -F[4].passa(b.z, dt) })
    }
    return { img, w, aspetto, t }
  }

  /** Ti vedo tutto? Restituisce null se va bene, altrimenti il codice dell'indicazione da dare. */
  inquadratura(c, profilo = false) {
    if (!c) return 'assente'
    const p = c.img, mx = c.aspetto / 2
    const lato = profilo ? this.latoVicino(c) : null
    const chiave = lato ? [P['spalla' + lato], P['anca' + lato], P['ginocchio' + lato], P['caviglia' + lato]] : CHIAVE
    const cima = Math.max(p[P.naso].y, p[P.orecchioS].y, p[P.orecchioD].y) + 0.05
    const fondo = Math.min(p[P.cavigliaS].y, p[P.cavigliaD].y)
    if (fondo < -0.485) return cima > 0.47 || cima - fondo > 0.9 ? 'indietro' : 'inclina_giu'
    if (cima > 0.5) return 'inclina_su'
    if (cima - fondo < 0.42) return 'vicino'
    const cx = media(p[P.ancaS], p[P.ancaD]).x
    if (Math.abs(cx) > mx * 0.55) return cx > 0 ? 'a_sinistra' : 'a_destra'
    if (chiave.some((i) => p[i].v < 0.5)) return 'coperto'
    return null
  }

  latoVicino(c) {
    const s = c.img[P.ancaS].v + c.img[P.ginocchioS].v + c.img[P.cavigliaS].v
    const d = c.img[P.ancaD].v + c.img[P.ginocchioD].v + c.img[P.cavigliaD].v
    if (Math.abs(s - d) > 0.15) return s > d ? 'S' : 'D'
    return c.w[P.ancaS].f > c.w[P.ancaD].f ? 'S' : 'D' // quello più vicino alla fotocamera
  }

  /** Grandezze grezze, prima della calibrazione. */
  grezze(c) {
    const p = c.img, w = c.w
    const caviglie = media(p[P.cavigliaS], p[P.cavigliaD]), anche = media(p[P.ancaS], p[P.ancaD]), spalle = media(p[P.spallaS], p[P.spallaD])
    const wa = media(w[P.ancaS], w[P.ancaD]), ws = media(w[P.spallaS], w[P.spallaD])
    const bar = baricentro(p)
    const larg = p[P.cavigliaD].x - p[P.cavigliaS].x
    const busto = Math.hypot(ws.x - wa.x, ws.y - wa.y, ws.f - wa.f) || 0.5
    const mano = (l) => {
      const po = w[P['polso' + l]], sp = w[P['spalla' + l]], an = w[P['anca' + l]]
      return { alta: (p[P['polso' + l]].y - p[P['anca' + l]].y) / (Math.abs(p[P['spalla' + l]].y - p[P['anca' + l]].y) || 1e-3), avanti: (po.f - sp.f) / busto, larga: (l === 'D' ? 1 : -1) * (po.x - sp.x) / busto, v: p[P['polso' + l]].v, anca: an.f, basso: (p[P['polso' + l]].y - p[P['ginocchio' + l]].y) / (Math.abs(p[P['spalla' + l]].y - p[P['anca' + l]].y) || 1e-3) }
    }
    const giro = (a, b) => Math.atan2(w[b].f - w[a].f, w[b].x - w[a].x) * G // + = ruotato a sinistra
    return {
      gambaS: dist(p[P.ancaS], p[P.cavigliaS]), gambaD: dist(p[P.ancaD], p[P.cavigliaD]),
      ginS: 180 - angolo(w[P.ancaS], w[P.ginocchioS], w[P.cavigliaS]), ginD: 180 - angolo(w[P.ancaD], w[P.ginocchioD], w[P.cavigliaD]),
      gambe: Math.atan2(anche.x - caviglie.x, anche.y - caviglie.y) * G,
      busto: Math.atan2(spalle.x - anche.x, spalle.y - anche.y) * G,
      spalle: Math.atan2(p[P.spallaD].y - p[P.spallaS].y, p[P.spallaD].x - p[P.spallaS].x) * G,
      bustoLungo: dist(spalle, anche),
      // Di fronte la rotazione delle spalle quasi non si legge (35° veri → 5-10°). Le mani davanti invece si spostano di lato in modo netto.
      maniFuori: (media(p[P.polsoS], p[P.polsoD]).x - spalle.x) / (dist(spalle, anche) || 1e-3), maniViste: Math.min(p[P.polsoS].v, p[P.polsoD].v),
      // In curva sulla neve la forza che ti regge è inclinata come le gambe (gravità + centrifuga). In casa la
      // centrifuga manca, quindi il carico fra i due piedi si legge rispetto a quell'asse, non alla verticale:
      // busto che cade dentro = peso sullo sci interno, busto che compensa fuori = peso sullo sci esterno.
      fuoriAsse: fuoriAsse(bar, caviglie, anche),
      piedi: larg, ginocchia: p[P.ginocchioD].x - p[P.ginocchioS].x,
      spalleLarghe: Math.hypot(p[P.spallaD].x - p[P.spallaS].x, p[P.spallaD].y - p[P.spallaS].y),
      giroSpalle: giro(P.spallaS, P.spallaD), giroAnche: giro(P.ancaS, P.ancaD),
      manoS: mano('S'), manoD: mano('D'),
      cx: caviglie.x, cy: caviglie.y, yS: p[P.cavigliaS].y, yD: p[P.cavigliaD].y, anche: anche.y,
      piediVisti: Math.min(p[P.cavigliaS].v, p[P.cavigliaD].v), ...testa(p),
      visto: Math.min(...CHIAVE.map((i) => p[i].v)),
      polsiSu: p[P.polsoS].y > p[P.naso].y + 0.03 && p[P.polsoD].y > p[P.naso].y + 0.03,
    }
  }

  calibraDritto(campioni) { this.dritto = mediana(campioni) }
  calibraSci(campioni) { this.sci = mediana(campioni) }

  /** Le misure pronte per il maestro, di fronte. */
  misura(c) {
    const g = this.grezze(c), d = this.dritto, s = this.sci ?? d
    if (!d) return null
    const piega = (corta, lunga, mondo, mondo0) => {
      const geometrica = 2 * Math.acos(limita(corta / lunga, 0.2, 1)) * G
      const stimata = limita(mondo - Math.min(mondo0, 45), 0, geometrica + 20)
      // Vicino alla gamba tesa la geometria è molto sensibile al rumore: lì pesa di più il modello.
      const k = limita((geometrica - 8) / 20, 0.5, 0.72)
      return geometrica * k + stimata * (1 - k)
    }
    const gambe = g.gambe - d.gambe, busto = g.busto - d.busto
    const pS = piega(g.gambaS, d.gambaS, g.ginS, d.ginS), pD = piega(g.gambaD, d.gambaD, g.ginD, d.ginD)
    // Un piede alzato: una caviglia sale rispetto all'altra (le due insieme sono un salto o un passo avanti).
    const su = alzati((g.yS - d.yS - (g.yD - d.yD)) / (d.gambaS || 1e-3), g.piediVisti)
    const media2 = (pS + pD) / 2, regge = su.alzaS ? pD : su.alzaD ? pS : media2
    return {
      t: c.t,
      piegaS: pS, piegaD: pD,
      // su un piede solo, quanto è piegato lo sciatore lo dice la gamba che regge (quella alzata è piegata per forza)
      piegaPosa: media2 + (regge - media2) * Math.min(1, (su.alzaS + su.alzaD) / 0.1), ...su,
      gambe, busto, // inclinazione laterale, + = a destra
      angolazione: gambe - busto, // + = gambe a destra e busto che compensa a sinistra
      spalle: g.spalle - d.spalle,
      bustoAvanti: Math.acos(limita(g.bustoLungo / d.bustoLungo, 0.3, 1)) * G, // il busto che si china si accorcia nell'immagine
      caricoD: limita(0.5 + (g.fuoriAsse - d.fuoriAsse) / Math.max(g.piedi, d.spalleLarghe * 0.45), 0, 1),
      giroSpalle: Math.min(g.manoS.alta, g.manoD.alta) > 0.12 && g.maniViste > 0.5 ? -Math.asin(limita((g.maniFuori - s.maniFuori) / 0.85, -0.95, 0.95)) * G : 0, // + = a sinistra
      base: g.piedi / d.spalleLarghe,
      asseGinocchia: (g.ginocchia / Math.max(g.piedi, 0.02)) / (d.ginocchia / Math.max(d.piedi, 0.02) || 1),
      manoS: g.manoS, manoD: g.manoD,
      spostato: Math.hypot(g.cx - d.cx, (g.cy - d.cy) * 1.5) / d.spalleLarghe,
      visto: g.visto, polsiSu: g.polsiSu, yS: g.yS, yD: g.yD, anche: g.anche,
      braccia: braccia(c.w),
      // per frenare: di quanto ti sei girato di lato (spalle e anche, + = a sinistra) e quanto hai allargato i piedi
      lato: (g.giroSpalle - s.giroSpalle + g.giroAnche - s.giroAnche) / 2,
      largo: (g.piedi / Math.max(g.spalleLarghe, 0.02)) / Math.max(s.piedi / Math.max(s.spalleLarghe, 0.02), 0.3),
      // La testa rispetto a come la tenevi da dritto: + = girata a destra, in su, piegata a destra.
      testaGiro: g.testaVista > 0.5 ? morta(g.testaGiro - (d.testaGiro ?? 0), 4, 75) : 0,
      testaSu: g.testaVista > 0.5 ? morta((g.testaSu - (d.testaSu ?? 0)) * 1.7, 5, 40) : 0, // di fronte il beccheggio si legge poco più della metà
      testaLato: g.testaVista > 0.5 ? morta((g.testaLato - (d.testaLato ?? 0)) * 1.4, 4, 35) : 0,
    }
  }

  /** Le misure di profilo: qui avanti/indietro si vede davvero, nel piano dell'immagine. */
  profilo(c) {
    const L = this.latoVicino(c), p = c.img, k = (n) => p[P[n + L]]
    let verso = Math.sign(k('punta').x - k('tallone').x) || 1
    const avanti = (a, b) => (b.x - a.x) * verso
    const an = k('anca'), gi = k('ginocchio'), ca = k('caviglia'), sp = k('spalla'), po = k('polso')
    const piatto = p.map((q) => ({ ...q, f: 0 }))
    const bar = baricentro(piatto)
    const piede = Math.max(avanti(k('tallone'), k('punta')), (dist(an, gi) + dist(gi, ca)) * 0.25)
    const tibia = Math.atan2(avanti(ca, gi), gi.y - ca.y) * G
    const busto = Math.atan2(avanti(an, sp), sp.y - an.y) * G
    const larghezza = Math.abs(p[P.spallaD].x - p[P.spallaS].x) / (dist(sp, an) || 1)
    return {
      t: c.t, lato: L, verso, tibia, busto,
      ginocchio: 180 - angolo({ ...an, f: 0 }, { ...gi, f: 0 }, { ...ca, f: 0 }),
      appoggio: avanti(k('tallone'), bar) / piede, // 0 = sui talloni, 1 = sulle punte
      parallelo: busto - tibia,
      mano: avanti(an, po) / (dist(sp, an) || 1), manoAlta: (po.y - an.y) / (Math.abs(sp.y - an.y) || 1),
      diProfilo: larghezza < 0.45, visto: Math.min(an.v, gi.v, ca.v, sp.v),
      polsiSu: po.y > p[P.naso].y + 0.03,
    }
  }
}

/** Gli angoli della testa dal viso: dove cade il naso fra le orecchie e l'inclinazione della linea degli occhi. */
function testa(p) {
  const n = p[P.naso], s = p[P.orecchioS], d = p[P.orecchioD], os = p[2], od = p[5], mx = (s.x + d.x) / 2, my = (s.y + d.y) / 2
  const largo = Math.abs(d.x - s.x), fuori = 1.5 * (n.x - mx) // il naso sporge circa i due terzi della larghezza della testa
  return {
    testaGiro: Math.atan2(fuori, largo) * G, testaSu: Math.atan2(1.5 * (n.y - my), Math.hypot(largo, fuori) || 1e-6) * G,
    testaLato: -Math.atan2(od.y - os.y, Math.abs(od.x - os.x) || 1e-6) * G,
    testaVista: Math.min(n.v, os.v, od.v, Math.max(s.v, d.v)),
  }
}
/** Zona morta: il tremolio della lettura non muove niente, senza filtri che ritardino. */
const morta = (v, zona, tetto) => limita(v - limita(v, -zona, zona), -tetto, tetto)
/** Di quanto è alzato ogni piede, in metri dello sciatore. */
function alzati(diff, visti) {
  const su = visti > 0.5 ? limita((Math.abs(diff) - 0.065) * 1.15, 0, 0.42) : 0
  return { alzaS: diff > 0 ? su : 0, alzaD: diff < 0 ? su : 0 }
}

function fuoriAsse(bar, piedi, anche) {
  const a = Math.atan2(anche.x - piedi.x, anche.y - piedi.y)
  return (bar.x - piedi.x) * Math.cos(a) - (bar.y - piedi.y) * Math.sin(a)
}

function braccia(w) {
  const dir = (a, b) => { const v = [w[b].x - w[a].x, w[b].y - w[a].y, w[b].f - w[a].f], n = Math.hypot(...v) || 1; return v.map((q) => q / n) }
  return { sopraS: dir(P.spallaS, P.gomitoS), sottoS: dir(P.gomitoS, P.polsoS), sopraD: dir(P.spallaD, P.gomitoD), sottoD: dir(P.gomitoD, P.polsoD) }
}

export function mediana(campioni) {
  const r = {}
  for (const k of Object.keys(campioni[0])) {
    const v = campioni.map((c) => c[k])
    if (typeof v[0] === 'number') r[k] = v.sort((a, b) => a - b)[v.length >> 1]
  }
  return r
}
