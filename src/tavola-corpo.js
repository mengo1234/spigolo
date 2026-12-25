// La tavola col corpo: ci si mette di fianco al telefono, la spalla davanti verso lo schermo, e la fotocamera vede bene proprio quello che serve:
// punte e talloni sono uno spostamento di lato nell'immagine, la piega è di profilo, le spalle che si aprono si allargano. Niente profondità, che è la lettura più incerta.
// Il telefono sta a valle: destra dell'immagine = destra della pista, quindi lo spigolo ha lo stesso segno degli sci (+ = destra).
import { P, limita, mediana } from './corpo.js'
import { Salto } from './salto.js'

const G = 180 / Math.PI
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const piano = (a, b, c) => { const ux = a.x - b.x, uy = a.y - b.y, vx = c.x - b.x, vy = c.y - b.y; return 180 - Math.acos(limita((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1e-6), -1, 1)) * G }

/** Da che parte guarda il petto e quale piede sta davanti (vicino al telefono): i piedi nell'immagine, le spalle in profondità come conferma. */
export function guardiaDi(c) {
  const p = c.img, w = c.w, L = Math.abs(p[P.ancaS].y - p[P.cavigliaS].y) || 0.3
  const piedi = (p[P.puntaS].x - p[P.talloneS].x + p[P.puntaD].x - p[P.talloneD].x) / L, prof = (w[P.spallaS].f - w[P.spallaD].f + w[P.ancaS].f - w[P.ancaD].f) * 1.6
  const v = limita(piedi, -0.6, 0.6) + limita(prof, -0.5, 0.5); return { guardia: v >= 0 ? 'regular' : 'goofy', sicuro: Math.min(1, Math.abs(v) / 0.35) }
}

export class CorpoTavola {
  constructor(corpo) { this.corpo = corpo; corpo.siGira = true; this.dritto = this.posa = null; this.guardia = null; this.ampiezza = { punte: 5.5, talloni: 5.5 }; this.cambia = 0; this.passo = 'inquadra'; this.campioni = []; this.ok = 0 }
  get F() { return this.guardia === 'goofy' ? -1 : 1 }

  /** Le grandezze di fianco, prima della calibrazione. */
  grezze(c) {
    const p = c.img, g = this.corpo.grezze(c), spalle = { x: (p[11].x + p[12].x) / 2, y: (p[11].y + p[12].y) / 2 }, anche = { x: (p[23].x + p[24].x) / 2, y: (p[23].y + p[24].y) / 2 }
    const piedi = { x: (p[27].x + p[28].x + p[29].x + p[30].x + p[31].x + p[32].x) / 6, y: (p[27].y + p[28].y) / 2 }, torso = this.dritto?.torso ?? (Math.hypot(spalle.x - anche.x, spalle.y - anche.y) || 0.2)
    const peso = (i) => Math.max(0.05, p[i].v ?? 1), wS = peso(P.ginocchioS) * peso(P.cavigliaS), wD = peso(P.ginocchioD) * peso(P.cavigliaD)
    const gS = piano(p[P.ancaS], p[P.ginocchioS], p[P.cavigliaS]), gD = piano(p[P.ancaD], p[P.ginocchioD], p[P.cavigliaD]), ginocchio = (gS * wS + gD * wD) / (wS + wD)
    const cap = { x: (p[P.orecchioS].x + p[P.orecchioD].x) / 2, y: (p[P.orecchioS].y + p[P.orecchioD].y) / 2 }, gin = { x: (p[25].x + p[26].x) / 2, y: (p[25].y + p[26].y) / 2 }
    const q = (k) => 0.08 * cap[k] + 0.58 * (spalle[k] * 0.55 + anche[k] * 0.45) + 0.2 * (anche[k] * 0.57 + gin[k] * 0.43) + 0.14 * (gin[k] * 0.55 + piedi[k] * 0.45) // il baricentro, dal profilo
    return {
      ...g, ginocchio, torso, pende: (q('x') - piedi.x) / torso * 32, bacino: (anche.x - piedi.x) / torso * 32, // spostamenti in gradi da dritti: da accucciati lo stesso centimetro non deve contare di più
      chino: Math.atan2(spalle.x - anche.x, spalle.y - anche.y) * G,
      apre: ((p[P.spallaD].x - p[P.spallaS].x) * 0.65 + (p[P.ancaD].x - p[P.ancaS].x) * 0.35 * 1.7) / torso, // + = il petto viene verso il telefono, − = la schiena
      visto: Math.min(Math.max(p[11].v, p[12].v), Math.max(p[23].v, p[24].v), Math.max(p[25].v, p[26].v), Math.max(p[27].v, p[28].v)),
    }
  }
  diLato(c) { return Math.abs(this.grezze(c).apre) < 0.42 }
  calibraDritto(v) { this.dritto = mediana(v) }
  calibraPosa(v) { this.posa = mediana(v) }

  /** La misura che leggono fisica, posa, trick e maestro. `d`: la discesa, per sapere se si è in volo o già di traverso. */
  misura(c, d = null, dt = 1 / 30, occhiata = false) {
    const g = this.grezze(c), a = this.dritto, b = this.posa ?? a; if (!a) return null
    if (!occhiata) this.segui(c, d, dt); const F = this.F, piega = Math.max(0, g.ginocchio - Math.min(a.ginocchio, 30))
    const k = limita(piega / Math.max(12, b.ginocchio - Math.min(a.ginocchio, 30)), 0, 2.2), atteso = (n) => a[n] + (b[n] - a[n]) * k // piegandosi il bacino va indietro da solo: quello non è un tallone
    const pende = g.pende - atteso('pende'), bacino = g.bacino - atteso('bacino'), segnale = pende + 0.22 * bacino, amp = segnale * F > 0 ? this.ampiezza.punte : this.ampiezza.talloni, y = limita(segnale / (amp * (1 + 0.5 * Math.max(0, k - 1))), -1.8, 1.8), x = y - limita(y, -0.07, 0.07)
    this.segnale = segnale
    const apre = g.apre - b.apre, gira = Math.asin(limita(apre / 0.8, -1, 1)) * G, tr = liscio(0.3, 0.62, Math.abs(apre)), chino = Math.abs(g.chino - a.chino)
    const h = this.cambia > 0 || this.gira ? 0 : x * 13, mano = (l) => { const w = c.w, po = w[P['polso' + l]], sp = w[P['spalla' + l]], davanti = (l === 'S') === (F > 0); return { ...g['mano' + l], vista: g['mano' + l].larga, larga: (davanti ? 1 : -1) * (po.f - sp.f) / 0.5 } } // «larga» = verso la punta o verso la coda; «vista» = di qua e di là nell'immagine (il saluto, in gesti.js)
    const m = {
      t: c.t, fianco: true, davanti: F > 0 ? 'S' : 'D', piegaS: piega, piegaD: piega, gambe: h, angolazione: h * 0.8, busto: 0, spalle: 0, bustoAvanti: chino, caricoD: limita(0.5 - 0.3 * x, 0, 1), giroSpalle: 0, torsione: gira, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1,
      spostato: Math.hypot(g.cx - a.cx, (g.cy - a.cy) * 1.5) / (a.torso * 0.8), visto: g.visto, polsiSu: g.polsiSu, yS: g.yS, yD: g.yD, anche: g.anche, manoS: mano('S'), manoD: mano('D'), braccia: braccia(c.w),
      testaGiro: 0, testaSu: 0, testaLato: 0, chino: (g.chino - a.chino) * F, bacino: bacino * F, sterzo: x, derapa: d?.sbando ?? 0,
      // aprire il petto al telefono è la frenata sui talloni, girargli la schiena quella sulle punte
      traverso: tr, verso: -F * (Math.sign(apre) || 1), lamina: 20 + limita(piega, 0, 70) * 0.34, foglia: tr > 0.7 ? limita((g.gambe - (this.traversoG ??= g.gambe)) / 9, -1, 1) : 0, avvita: d?.aria ? limita(-F * apre / 0.42, -1, 1) : 0,
    }
    if (tr <= 0.7) this.traversoG = undefined
    if (this.gira) { if (!d || d.fakie === this.gira.fakie || (this.gira.t -= dt) < 0) this.gira = null; else { m.traverso = 0; m.avvita = d.aria && Math.cos(d.rotta - (d.corsa ?? d.rotta)) < -0.8 ? 0 : this.gira.verso } } // si completa il mezzo giro
    return m
  }
  /** La misura di questo istante, fra una lettura e l'altra: un'occhiata avanti che non sposta cambi di guardia, foglia e giri in corso. */
  adesso(ora, d = null) {
    if (!this.corpo.fili || !this.dritto) return null
    const { traversoG, gira, segnale } = this, m = this.misura(this.corpo.anticipa(ora), d, 0, true)
    Object.assign(this, { traversoG, gira, segnale }); return m
  }
  /** Ti sei girato dall'altra parte: anche la tavola fa mezzo giro, con un saltello, e sei in switch. */
  segui(c, d, dt) {
    const { guardia, sicuro } = guardiaDi(c); this.cambia = guardia !== this.guardia && sicuro > 0.8 && Math.abs(this.grezze(c).apre) < 0.35 ? this.cambia + dt : 0
    if (this.cambia < 0.35) return
    this.cambia = 0; const prima = this.F; this.guardia = guardia
    for (const q of [this.dritto, this.posa]) if (q) for (const n of ['pende', 'bacino', 'chino', 'apre']) q[n] = -q[n] // la taratura vale allo specchio
    if (d && !d.caduta && !d.trick) { this.gira = { fakie: !d.fakie, verso: prima, t: 2 }; if (!d.aria) d.salta(1) }
  }
  /** I primi passi tarano l'ampiezza: quanto vai davvero sulle punte e sui talloni nella tua stanza. */
  tara(id, m) { if ((id === 'punte' || id === 'talloni') && m) { const v = Math.abs(this.segnale ?? 0); this.massimo = this.quale === id ? Math.max(this.massimo, v) : v; this.quale = id; if (this.massimo > 3) this.ampiezza[id] = limita(this.massimo * 0.85, 3.2, 8) } }

  /** Prima di partire: di lato, dritto, in posizione. Il resto dell'inquadratura lo fa già il gioco. */
  prepara(c, dt, { guida, dici, voce, suono, conto, fatto }) {
    const g = this.grezze(c), ora = performance.now(), pronto = ora > (this.attendi ?? 0), V = this.campioni
    const fermo = () => { const q = V[Math.max(0, V.length - 12)]; return !q || (Math.abs(q.pende - g.pende) < 2.5 && Math.abs(q.cx - g.cx) < 0.05 && Math.abs(q.ginocchio - g.ginocchio) < 9) }
    if (!this.diLato(c)) { guida('Mettiti di fianco', 'Una spalla verso il telefono', 0, '', 'fianco'); dici('lato', 'Mettiti di fianco, con una spalla verso il telefono e i piedi larghi'); this.campioni = []; this.ok = 0; if (this.passo !== 'inquadra') this.passo = 'inquadra'; return }
    if (this.passo === 'inquadra') { this.ok += dt; guida('Perfetto, fermo lì', 'Ti vedo tutto', this.ok / 0.9 * 100, '', 'bene'); if (this.ok > 0.9) { this.passo = 'dritto'; this.campioni = []; this.voti = 0; this.attendi = ora + 2600; suono.bene(); voce.di('Ti vedo. Stai dritto, piedi larghi, e guarda lo schermo') } return }
    if (this.passo === 'dritto') {
      guida('Stai dritto', 'Piedi larghi, guarda lo schermo', V.length / 26 * 100, '', 'dritto'); if (!pronto) return
      if (fermo() && g.ginocchio < 40) { V.push(g); const q = guardiaDi(c); this.voti += (q.guardia === 'goofy' ? -1 : 1) * q.sicuro } else { this.campioni = []; this.voti = 0; dici('dritto', 'Stai dritto e fermo', 6000) }
      if (V.length >= 26) { this.calibraDritto(V); this.guardia = this.voti < 0 ? 'goofy' : 'regular'; this.passo = 'posa'; this.campioni = []; this.attendi = ora + 2600; suono.bene(); voce.di('Bene. Ora piega le gambe, come sulla tavola') }
      return
    }
    const piega = Math.max(0, g.ginocchio - Math.min(this.dritto.ginocchio, 30)); guida('Come sulla tavola', 'Gambe piegate, mani basse', V.length / 26 * 100, '', 'fianco'); if (!pronto) return
    if (piega < 18) { this.campioni = []; dici('piega', 'Piega di più le ginocchia'); return } if (piega > 88) { this.campioni = []; dici('su', 'Risali un poco'); return }
    if (fermo()) V.push(g); else this.campioni = []
    if (V.length >= 26) { this.calibraPosa(V); this.salto = new Salto(this.dritto); fatto(this, piega); conto() }
  }
}
function braccia(w) {
  const dir = (a, b) => { const v = [w[b].x - w[a].x, w[b].y - w[a].y, w[b].f - w[a].f], n = Math.hypot(...v) || 1; return v.map((q) => q / n) }
  return { sopraS: dir(P.spallaS, P.gomitoS), sottoS: dir(P.gomitoS, P.polsoS), sopraD: dir(P.spallaD, P.gomitoD), sottoD: dir(P.gomitoD, P.polsoD) }
}
