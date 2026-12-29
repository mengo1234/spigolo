// I movimenti "di contorno" che rendono vivo lo sciatore: le gambe che ammortizzano, il bastone che punta
// all'inizio della curva, le vibrazioni con la velocità, il corpo che si raccoglie in volo.
// Non toccano le misure: servono solo a come lo vedi.
import { gambeA, spintaA } from './atterraggio.js'
import { limita } from './corpo.js'
import { remata as rematasto, fasePasso, pattinaA, durata } from './racchette.js'
import { BRACCIA } from './sciatore.js'
import { postura } from './postura.js'

// Nel gioco, se stai dritto con le braccia giù e ferme, lo sciatore tiene comunque un assetto da sciatore:
// mani avanti e larghe, gomiti fuori, busto sulle tibie. Appena le muovi vedi le tue, e nelle lezioni sempre.
const ASSETTO = { sopraS: [-0.52, -0.74, 0.42], sottoS: [-0.12, -0.2, 0.97], sopraD: [0.52, -0.74, 0.42], sottoD: [0.12, -0.2, 0.97] }
// A uovo: gomiti davanti alle ginocchia, mani unite davanti al viso, bastoni stretti sotto le braccia.
const UOVO = { sopraS: [-0.72, -0.33, 0.61], sottoS: [0.96, -0.16, 0.23], sopraD: [0.72, -0.33, 0.61], sottoD: [-0.96, -0.16, 0.23] }
const misto = (a, b, t) => a + (b - a) * t
// Ma appena muovi un braccio comandi tu: gli aiuti valgono solo finché pende fermo lungo il fianco.
const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const daGiu = (v) => Math.acos(limita(-v[1] / (Math.hypot(...v) || 1), -1, 1)) * 57.3
const pende = (B, l) => 1 - sfuma(20, 42, Math.max(daGiu(B['sopra' + l]), daGiu(B['sotto' + l])))
const vicino = (B, l) => sfuma(0.1, 0.45, -B['sopra' + l][1]) * (1 - sfuma(0.6, 0.82, Math.abs(B['sopra' + l][0]))) * (1 - sfuma(0.35, 0.7, B['sotto' + l][1])) // per l'uovo
const finte = (B) => Object.keys(BRACCIA).every((k) => BRACCIA[k].every((q, i) => Math.abs(q - B[k][i]) < 1e-3)) // dimostrazione e maestro: nessuno le muove

/** Quanto scende la neve davanti agli sci (tangente): serve a capire se sei in piano e devi pattinare. */
function discesa(d) {
  if (d.mondo?.altezza && d.z !== undefined) { const h = (k) => d.mondo.altezza(d.x + Math.sin(d.rotta) * k, d.z - Math.cos(d.rotta) * k); return (h(-1.5) - h(2.5)) / 4 }
  return Math.tan((d.gradi ?? 13) / 57.3)
}
// Le braccia della spinta doppia: tutte avanti a piantare, poi lunghe dietro i fianchi.
const PIANTA = { sopraS: [-0.3, -0.5, 0.8], sottoS: [0.02, 0.32, 0.95], sopraD: [0.3, -0.5, 0.8], sottoD: [-0.02, 0.32, 0.95] }, DIETRO = { sopraS: [-0.34, -0.53, -0.8], sottoS: [-0.14, -0.94, -0.31], sopraD: [0.34, -0.53, -0.8], sottoD: [0.14, -0.94, -0.31] }

// Accelerazione e frenata su un quinto della corsa ciascuna.
// Nel tratto centrale la velocità angolare resta costante.
function corsa(a, b, fase) {
  const t = limita((fase - a) / (b - a), 0, 1)
  if (t < .2) return t * t / .32
  if (t > .8) return 1 - (1 - t) ** 2 / .32
  return (t - .1) / .8
}

// La remata automatica segue un arco. Il gomito passa sotto la spalla
// prima del pugno e rimane un po' flesso anche alla fine della spinta.
function remare(B, lato, dietro, quanto, recupero = quanto, comando = false) {
  const arco = Math.sin(Math.PI * dietro)
  for (const n of ['sopra', 'sotto']) {
    const k = n + lato, v = B[k], peso = n === 'sopra' ? quanto : recupero
    if (comando) {
      // Angolo nel piano sagittale: durante il tiro la mano passa sotto
      // il gomito senza accelerare quando i due vettori si compensano.
      const sopra = n === 'sopra'
      const tiro = sopra ? misto(1.01, -.92, dietro) : misto(1.56, -.54, dietro)
      v[0] = misto(v[0], misto(PIANTA[k][0], DIETRO[k][0], dietro), peso)
      if (dietro > .5 && peso < 1) {
        // Nel recupero l'avambraccio ruota di oltre un quarto di giro.
        // Mescolare le direzioni accorcerebbe il raggio a metà corsa.
        const angolo = misto(Math.atan2(v[2], -v[1]), tiro, peso)
        const raggio = misto(Math.hypot(v[1], v[2]), 1, peso)
        v[1] = -raggio * Math.cos(angolo)
        v[2] = raggio * Math.sin(angolo)
      } else {
        v[1] = misto(v[1], -Math.cos(tiro), peso)
        v[2] = misto(v[2], Math.sin(tiro), peso)
      }
      continue
    }
    for (let j = 0; j < 3; j++) v[j] = misto(v[j], misto(PIANTA[k][j], DIETRO[k][j], dietro), peso)
    if (n === 'sopra') v[1] -= .44 * arco * quanto
    else v[2] += .59 * arco * peso
  }
}

export class Anima {
  constructor() { this.molla = 0; this.vm = 0; this.vy = 0; this.lato = 0; this.punta = [0, 0]; this.t = 0; this.slancio = 0; this.spinta = 0; this.lungo = 0; this.patt = 0; this.fase = 0; this.colpo = 0; this.dondolo = [{ x: 0, z: 0, vx: 0, vz: 0 }, { x: 0, z: 0, vx: 0, vz: 0 }] }

  /** posa: quella misurata; d: la discesa. Restituisce la posa da disegnare. */
  passo(posa, d, dt) {
    this.t += dt
    // Molla delle gambe: la schiacciano atterraggi, cambi di pendenza e compressioni in curva.
    const vy = d.aria ? d.vy : this.vy, urto = d.aria ? 0 : limita(((d.vy ?? 0) - this.vy), -6, 6)
    this.vy = d.vy ?? vy
    this.vm += urto * (Math.abs(urto) > 1 ? 80 : 20) - (this.molla * 120 + this.vm * 14) * Math.min(dt, 1 / 30) // il colpo è un impulso: tutta la velocità persa passa nelle gambe
    this.molla = limita(this.molla + this.vm * Math.min(dt, 1 / 30), -10, 26)
    const curva = limita(Math.abs(d.spigolo) / 45, 0, 1), vel = limita((d.v - 6) / 18, 0, 1)
    // Peso: quanto in fretta cambi spigolo e velocità. Serve solo ai ritocchi, i tuoi comandi passano subito.
    const h = Math.min(dt, 1 / 20), cambio = h > 0 ? limita((d.spigolo - (this.spig ?? d.spigolo)) / h, -240, 240) : 0, acc = h > 0 ? limita((d.v - (this.v ?? d.v)) / h, -10, 10) : 0
    this.spig = d.spigolo; this.v = d.v
    this.slancio += (cambio - this.slancio) * (1 - Math.exp(-h * 9)); this.spinta += (acc - this.spinta) * (1 - Math.exp(-h * 5))
    const calmo = d.aria ? 0 : 1 - sfuma(1, 5, d.v), quanto = this.gioco ? 1 : 0.4, fiato = Math.sin(this.t * 1.7)
    // I bastoni hanno il loro peso: dondolano quando cambi curva o atterri.
    for (const q of this.dondolo) { q.vx += (-this.slancio * 0.012 - q.x * 70 - q.vx * 7) * h; q.vz += (this.vm * 0.02 + acc * 0.05 - q.z * 60 - q.vz * 6) * h; q.x = limita(q.x + q.vx * h, -0.22, 0.22); q.z = limita(q.z + q.vz * h, -0.25, 0.25) }
    // In volo: allo stacco ti distendi, poi raccogli le gambe, e quando la neve torna vicina le allunghi a cercarla.
    const suolo = d.aria && d.terreno ? d.y - d.terreno(d.x, d.s) : 0
    // secondi che mancano alla neve: il pendio scende sotto di te mentre voli, quindi conta la velocità verso di lui
    const cala = d.aria && d.terreno ? limita((d.terreno(d.x, d.s) - (this.sotto ?? d.terreno(d.x, d.s))) / Math.max(h, .004), -14, 14) : 0; this.sotto = d.terreno ? d.terreno(d.x, d.s) : undefined; this.cala = d.aria ? (this.cala ?? cala) + (cala - (this.cala ?? cala)) * (1 - Math.exp(-h * 10)) : undefined
    const verso = d.vy - (this.cala ?? 0), tocca = d.aria ? limita((verso + Math.sqrt(Math.max(0, verso * verso + 19.6 * Math.max(0, suolo)))) / 9.8, 0, 4) : 0
    this.lungo = !d.aria ? 0 : d.aria > 0.05 ? Math.max(this.lungo, d.aria + tocca) : this.lungo // quanto durerà il volo intero
    const grande = sfuma(0.35, 0.75, this.lungo), aria = d.aria ? grande : 0 // i saltelli sulle gobbe non contano
    const pop = aria * (1 - sfuma(0.06, 0.26, d.aria || 0)), raccolta = aria * sfuma(0.1, 0.34, d.aria || 0) * sfuma(0.08, 0.3, tocca), cerca = aria * sfuma(0.2, 0.4, d.aria || 0) * (1 - sfuma(0.06, 0.3, tocca))
    // Il bastone si punta quando cambi spigolo.
    const lato = Math.abs(d.spigolo) > 9 ? Math.sign(d.spigolo) : this.lato
    if (lato !== this.lato) { if (this.lato) this.punta[lato > 0 ? 1 : 0] = 1; this.lato = lato }
    this.punta = this.punta.map((p) => Math.max(0, p - dt * 2.1))
    const trema = d.aria ? 0 : vel * (Math.sin(this.t * 37) * 0.6 + Math.sin(this.t * 23.3) * 0.4)
    const uovo = this.gioco ? limita((d.raccolto ?? 0) * 1.8, 0, 1) : 0 // pieno a circa 84° misurati
    const forza = d.racchette?.forza ?? 0, moto = d.racchette?.moto ?? 0
    // Solo levette, tastiera e dimostrazioni. La fotocamera comanda le sue
    // articolazioni nello stesso fotogramma, anche durante una racchettata.
    const paliAutomatici = this.gioco && (posa.leva || posa.braccia === BRACCIA) && !d.aria && !d.caduta
    const faseTasto = paliAutomatici && d.racchette?.forza !== undefined ? d.racchette.rema : 0
    // Ginocchia e busto accompagnano le mani fin dalla preparazione.
    // L'impulso fisico e il cambio del passo restano al morso dei puntali.
    const spinta = faseTasto ? Math.max(forza, sfuma(.01,.24,faseTasto)*(1-sfuma(.24,.27,faseTasto))) : forza
    const spinge = this.gioco ? Math.max(spinta, moto * 0.6) : spinta // quanto i bastoni lavorano sulla neve
    const fresca = this.gioco && !d.aria ? d.fresca ?? 0 : 0
    // L'assetto da sciatore copre solo le braccia lasciate penzolare ferme.
    const aiuto = d.raccolto === undefined || !this.gioco ? 0 : 0.65 * (1 - Math.max(moto, spinta))
    const chiuso = uovo * (1 - Math.max(spinta, moto * 0.5))
    const braccia = {}
    const sola = finte(posa.braccia), fermo = { S: pende(posa.braccia, 'S'), D: pende(posa.braccia, 'D') }
    for (const [k, v] of Object.entries(posa.braccia)) {
      const l = k.at(-1)
      braccia[k] = v.map((q, i) => misto(q, ASSETTO[k][i], sola && this.gioco ? 1 : aiuto * fermo[l]))
      const uova = chiuso * (sola ? 1 : vicino(posa.braccia, l))
      if (uova > 0) {
        const sopra = k.startsWith('sopra'), t = sopra ? uova : sfuma(0, 1, uova)
        const b = braccia[k] = braccia[k].map((q, i) => misto(q, UOVO[k][i], t))
        if (sopra) b[0] += (l === 'D' ? 1 : -1) * .32 * Math.sin(Math.PI * uova)
      }
    }
    // Piano e in piano si pattina: il peso passa da uno sci all'altro, gli sci si aprono a V, una gamba spinge mentre l'altra scivola.
    const piede = Math.max(posa.alzaS ?? 0, posa.alzaD ?? 0) > 0.04 || (d.spazza ?? 0) > 0.05 || Math.abs(d.derapata ?? 0) > 0.05 || Math.abs(d.spigolo) > 14
    const inPiano = d.aria || piede || !this.gioco || d.caduta || d.v < 0.5 || d.v > 7.5 ? 0 : (() => { const q = discesa(d); return (1 - sfuma(0.05, 0.1, q)) * (1 - sfuma(5, 7.5, d.v)) * sfuma(0.5, 1.4, d.v) })()
    // Col tasto si pattina a ogni colpo, in pista e fuori: un piede spinge e si alza, al colpo dopo tocca all'altro (racchette.js).
    const R = d.racchette, colpo = faseTasto && !piede && R.passi ? pattinaA(d.v, discesa(d)) : 0, meta = Math.max(inPiano, colpo) * (1 - uovo)
    if (colpo && this.patt < 0.05 && this.battuto !== R.passi) { this.fase = fasePasso(R.passi, R.rema); this.pari = 0 } else if (colpo && !this.spingeva) { const q = (fasePasso(R.passi, R.rema) - this.fase) / Math.PI; this.pari = ((Math.ceil(q - 0.25) % 2) + 2) % 2 } /* già pattinava: tocca al piede che viene prima */ this.battuto = faseTasto ? R.passi : -1; this.spingeva = !!colpo
    this.patt += (meta - this.patt) * (1 - Math.exp(-h * (piede ? 12 : colpo ? 7 : 4))); if (this.patt < 0.004) this.patt = 0
    const patt = this.patt
    if (patt) { // le tue braccia che spingono danno il tempo alle gambe
      if (colpo) { // i bastoni comandano: la fase corre dietro alla loro, sempre in avanti
        let q = fasePasso(R.passi + this.pari, R.rema) - this.fase; q -= Math.round(q / (2 * Math.PI)) * 2 * Math.PI; if (q < -0.9) q += 2 * Math.PI; this.fase += limita(q * (1 - Math.exp(-h * 14)), h * 1.2, h * Math.max(6.5, 4 / durata(R.ritmo))); this.manca = 0
      } else this.fase += h * (3.5 + 0.22 * d.v)
      if (!colpo && forza > 0.9 && this.colpo < 0.5) { const q = (this.fase - 0.35) / Math.PI; this.manca = (Math.round(q) - q) * Math.PI } this.colpo = forza
      const q = (this.manca ?? 0) * (1 - Math.exp(-h * 9)); this.fase += q; this.manca = (this.manca ?? 0) - q
    }
    const tasto = d.aria || d.caduta ? null : rematasto(d.racchette?.rema) // la racchettata col tasto: racchette.js
    // Nel ritorno il gomito si piega prima che l'omero torni avanti.
    // La spinta fisica resta su Racchette.passo, al 24% della corsa.
    let avambraccio = tasto?.quanto, arcoTasto = tasto?.dietro, quotaAsta
    if (tasto && faseTasto) {
      const carica = sfuma(0, .20, faseTasto)
      tasto.dietro = corsa(.18, .62, faseTasto)
      tasto.quanto = carica * (1 - corsa(.59, 1, faseTasto))
      // Riduci l'allungo iniziale delle braccia senza cambiare la fase fisica
      // o il peso della remata. Il puntale scende alla fine della preparazione.
      arcoTasto = tasto.dietro
      if (this.gioco && posa.leva && d.attrezzo === 'sci' && d.v < 7 && uovo < 1) {
        const lenta = (1 - uovo) * (1 - sfuma(6, 7, d.v))
        const riduzione = misto(.32, .075, sfuma(3, 6, d.v))
        arcoTasto = misto(arcoTasto, 1, riduzione * lenta * lenta)
        // Arrivo morbido fino a 7 mm, poi gli ultimi 4 mm al morso del tasto.
        const arrivo = 0.85 * sfuma(0, .20, faseTasto) + 0.15 * sfuma(.225, .24, faseTasto)
        const carico = arrivo * (1 - sfuma(.45, .62, faseTasto))
        if (carico > 0) quotaAsta = misto(.03, .003, carico * lenta)
      }
      avambraccio = carica * (1 - corsa(.54, .99, faseTasto))
    }
    const onda = Math.sin(this.fase), remata = 0.5 - 0.5 * Math.cos(2 * this.fase - 0.7) // una spinta doppia per ogni passo: 0 mani avanti, 1 mani dietro
    this.dito = (this.dito ?? 0) + ((faseTasto ? 1 : 0) - (this.dito ?? 0)) * (1 - Math.exp(-h * 6)) // col tasto le braccia seguono il tasto, non il passo
    let pali = 0
    const pianta = [0, 0]
    for (const [i, l] of ['S', 'D'].entries()) {
      const w = sola ? 1 : fermo[l], q = this.punta[i], attacco = paliAutomatici ? sfuma(0, .43, 1 - q) * sfuma(0, .57, q) : q > .75 ? (1 - q) / .25 : sfuma(0, .75, q)
      const p = pianta[i] = attacco * (1 - uovo) * w, s = braccia['sotto' + l], a = braccia['sopra' + l], fuori = i ? 1 : -1
      if (this.gioco) { s[2] += 0.3 * p; s[1] -= (paliAutomatici ? .21 : .12) * p; a[2] += 0.4 * p; a[0] += fuori * 0.5 * p; s[0] += fuori * 0.3 * p } // il braccio si apre e va avanti: si vede anche da dietro
      else { s[2] += 0.25 * p; s[1] -= 0.45 * p; a[2] += 0.3 * p } // nelle lezioni resta vicino a come stai davvero
      a[0] += fuori * ((0.1 * curva + (this.gioco ? 0.16 * fresca * (1 - uovo) : 0)) * w + (this.gioco ? 0.7 * spinge : 0)); s[1] += 0.02 * trema
      if (this.gioco) s[0] += fuori * 0.3 * spinge // nella spinta le mani passano larghe: si vedono anche da dietro
      const rema = patt * w * (1 - Math.max(spinta, moto)) * (1 - this.dito) // solo le braccia che non stai muovendo
      if (rema > 0.01) { remare(braccia, l, remata, rema); pali = Math.max(pali, rema * sfuma(paliAutomatici ? -.42 : 0, paliAutomatici ? .61 : .25, Math.sin(2 * this.fase - 0.7))) }
      if (tasto) {
        remare(braccia, l, arcoTasto, tasto.quanto, avambraccio, !!faseTasto)
        // Braccia larghe per lasciare passare la gamba che spinge.
        a[0] += fuori * .3 * patt * tasto.quanto
        s[0] += fuori * .12 * patt * avambraccio
        pali = Math.max(pali, tasto.quanto * Math.sin(Math.PI * limita(tasto.dietro * 1.1, 0, 1)))
      }
      let ali = null; if (d.aria) { // braccia larghe che lavorano, una contro l'altra, per restare in equilibrio; prima di toccare vanno avanti
        const mulino = Math.sin(this.t * 7.5 + (i ? 0 : 2.4)), q = w * Math.max(aria, 0.35)
        ali = [fuori * (0.35 + 0.5 * aria * (1 - pop)) * w, (0.25 + 0.3 * aria + 0.16 * aria * mulino) * w, (0.5 * cerca - 0.3 * raccolta + 0.12 * aria * Math.cos(this.t * 7.5 + (i ? 0 : 2.4))) * q, fuori * 0.55 * aria * w, (0.12 + 0.2 * mulino) * aria * w]
      }
      { const A = (this.ali ??= [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])[i], k = 1 - Math.exp(-h * (d.aria ? 14 : 9)); for (let j = 0; j < 5; j++) { A[j] += ((ali?.[j] ?? 0) - A[j]) * k; if (j < 3) a[j] += A[j]; else s[j - 3] += A[j] } } // allo stacco le braccia si aprono e all'atterraggio tornano giù: mai in un quadro solo
      // in curva la mano interna si alza, se no sfiorerebbe la neve; quella esterna resta avanti
      if (!d.aria && this.gioco) { const interna = Math.sign(d.spigolo) === fuori ? 1 : 0; a[1] += 0.2 * curva * interna * w; a[2] += 0.14 * curva * (1 - interna) * w }
      // atterraggi e compressioni: le mani vanno avanti e larghe a cercare l'equilibrio; da fermo respirano
      const colpo = limita((this.molla - 3) / 20, 0, 1) * w * quanto; a[2] += 0.28 * colpo; a[0] += fuori * 0.22 * colpo; s[1] += 0.1 * colpo + 0.015 * fiato * calmo * w
    }
    const T = d.aria || d.caduta ? null : d.tonfo, esce = T ? spintaA(T, T.t) : 0, molla = T ? misto(this.molla, gambeA(T, T.t), T.soffice) : this.molla // nella farina ci si accuccia a lungo e poi ci si spinge fuori: src/atterraggio.js
    if (esce) for (const [l, f] of [['S', -1], ['D', 1]]) { const w = esce * (1 - uovo) * (sola ? 1 : fermo[l]), a = braccia['sopra' + l], s = braccia['sotto' + l]; a[0] += f * 0.55 * w; a[1] += 0.6 * w; s[1] += 0.35 * w; s[0] += f * 0.25 * w }
    const O = d.onda, gobba = O && this.gioco && !d.caduta ? sfuma(1.5, 6, d.v) * (1 - uovo * 0.5) : 0, cima = gobba * limita(O?.h ?? 0, -0.35, 0.45), sale = gobba * limita(O?.su ?? 0, -26, 26) // le gobbe: in cima le ginocchia salgono al petto, nella conca le gambe si allungano a cercare la neve (src/gobbe.js)
    const sta = this.gioco ? postura(posa, d, uovo) : { piega: posa.piega, busto: posa.bustoAvanti } // rilassato piano, raccolto forte: src/postura.js
    let basePiega = sta.piega, baseBusto = sta.busto
    // Con la leva: mentre spingi coi bastoni le gambe sostengono il passo e il busto segue il tiro. La posa letta dalla telecamera resta la tua.
    if (this.gioco && posa.leva && d.attrezzo === 'sci' && !d.caduta && uovo < 1) {
      const pieno = Math.max(posa.bustoAvanti, 20 + posa.piega * 0.22), lento = paliAutomatici ? 1 - sfuma(7.5, 10, d.v ?? 0) : 0
      const tiro = lento * sfuma(0.15, 0.78, spinge), passo = lento * sfuma(0, 0.35, patt)
      baseBusto = misto(baseBusto, pieno, Math.max(tiro, uovo))
      basePiega = misto(basePiega, posa.piega, Math.max(tiro, passo, uovo, sfuma(10, 32, Math.abs(d.spigolo ?? 0))))
      basePiega += (1 - uovo) * (22 * pop + 7 * cerca) // riserva di flessione allo stacco e quando i piedi cercano di nuovo la neve
    }
    const piega = basePiega + cima * (cima > 0 ? 125 : 95) + molla + trema * 1.2 + curva * vel * 6 + Math.sin(this.t * 2.1) * 0.6 + (d.aria ? (8 + limita((d.vy ?? 0) * 1.4, -8, 8)) * sfuma(0, 0.28, +d.aria) * (1 - aria) - 30 * pop + 40 * raccolta - 16 * cerca : 0) - (d.aria ? 0 : 7 * (1 - curva) * sfuma(30, 150, Math.abs(this.slancio)) * vel * quanto) + fresca * (5 + 3 * Math.sin(this.t * 6.5)) * limita(d.v / 8, 0, 1) + (this.gioco ? 14 * spinta : 0) + 0.7 * calmo * Math.sin(this.t * 1.7 + 0.9) + patt * (6 + 9 * Math.cos(2 * this.fase - 0.9))
    // Il passo pattinato flette già il torace. Evita di sommare due volte
    // il carico sulle spalle nel sollevamento delle braccia.
    const carico = paliAutomatici ? 24 - 8 * patt : 30
    // Evita una seconda flessione del torace al ritorno delle mani:
    // il passo alternato delle gambe non è in fase col tiro simultaneo.
    const sostegno = faseTasto ? sfuma(.21, .46, faseTasto) * (1 - sfuma(.46, .88, faseTasto)) : 0
    const torace = paliAutomatici ? misto(remata, .45 + .54 * sostegno, sfuma(.55, .9, this.dito)) : remata
    const busto = baseBusto + molla * 0.5 - 12 * esce + vel * 4 + 16 * raccolta - 10 * pop + 4 * cerca + (this.gioco ? carico * spinta : (d.raccolto ?? 0) * 20) + sale * 0.75 + Math.max(0, cima) * 34 + fiato * (0.3 + 0.9 * calmo) + patt * (6 + 11 * torace)
    // Un lancio, un sorso, un urlo coinvolgono tutto il corpo: il busto si avvita dietro la mano, la testa va indietro. Dalle tue braccia di adesso, senza filtri.
    const mano = (l) => [1, 2].map((i) => posa.braccia['sopra' + l][i] * 0.29 + posa.braccia['sotto' + l][i] * 0.26), [aS, fS] = mano('S'), [aD, fD] = mano('D'), gesto = this.gioco && !d.aria && !sola ? 1 - uovo : 0
    const suS = sfuma(0.05, 0.4, aS), suD = sfuma(0.05, 0.4, aD), urlo = suS * suD * gesto, avvita = limita((fD - fS) * 34, -24, 24) * (1 - urlo) * Math.max(suS, suD, spinta) * gesto
    const bocca = gesto * Math.max(...['S', 'D'].map((l) => sfuma(-0.02, 0.12, l === 'S' ? aS : aD) * sfuma(0.2, 0.5, posa.braccia['sotto' + l][1]) * sfuma(0.15, 0.45, posa.braccia['sotto' + l][0] * (l === 'S' ? 1 : -1))))
    // Il petto guarda a valle mentre gli sci girano sotto: è la separazione fra sopra e sotto. In pista la dà già la rotta.
    const petto = this.gioco && !d.aria ? limita(d.spigolo * (d.mondo ? 0.3 : 0.12) + this.slancio * 0.035, -20, 20) * (1 - uovo) : 0
    // La spalla che accompagna la puntata avanza con il braccio.
    const accompagna = paliAutomatici ? 4 * (pianta[1] - pianta[0]) * (1 - spinta) : 0
    return {
      ...posa, ...(quotaAsta ? { quotaAsta } : {}), braccia, paliAutomatici, uovo, raccolta, tocca, giroSpalle: (posa.giroSpalle ?? 0) + petto + accompagna + avvita + 9 * patt * onda,
      beccheggio: aria * (7 * sfuma(0.02, 0.2, d.aria || 0) * sfuma(0.15, 0.6, tocca) - 5 * cerca), rollio: aria * 3.5 * Math.sin(this.t * 3.1) * raccolta,
      testaS: (posa.testaS ?? 0) - 16 * cerca + 13 * urlo + 15 * bocca, punta: this.gioco ? pianta : [0, 0], fasePunta: [...this.punta], spinge: Math.max(spinge, pali), pattina: patt ? { quanto: patt, fase: this.fase, fresca: d.fresca ?? 0, fondo: d.affondo ?? 0 } : null, fresca: d.aria ? 0 : d.fresca ?? 0,
      // il bacino entra per primo in curva e il busto resta calmo sopra; da fermo il peso passa da un piede all'altro
      angolazione: posa.angolazione * (1 - 0.5 * uovo) + (limita(this.slancio * 0.03, -6, 6) * (1 - uovo) + 1.8 * calmo * (1 - patt) * Math.sin(this.t * 0.63)) * quanto - 5 * patt * onda, // pattinando il busto va sopra lo sci che scivola
      avanti: (posa.avanti ?? 0) + limita(this.spinta * 1.1, -7, 5) * quanto, // frenando il peso va indietro
      testaG: (posa.testaG ?? 0) + limita(d.spigolo * 0.2 + this.slancio * 0.05, -15, 15) * quanto + 7 * calmo * Math.sin(this.t * 0.37) ** 3, // guardi dove vai, da fermo ti guardi attorno
      dondolo: this.dondolo, vento: limita((d.v - 4) / 18, 0, 1), tempo: this.t,
      piega: limita(misto(piega, Math.max(piega, 102), uovo), 4, 105),
      bustoAvanti: misto(busto, Math.max(busto, 76), uovo) - 13 * urlo - 6 * bocca,
    }
  }
}
