// Gli altri sciatori: seguono le piste ognuno al suo livello, ti schivano se possono, e se li centri cadono e protestano.
// Ogni tanto si fermano sul bordo, dove spiana: a riprendere fiato, a sistemarsi lo scarpone, ad aspettare qualcuno. Mai sul ripido e mai in mezzo.
// Qui ci si muove e ci si disegna. Chi pensa è cervello.js; quanti sono e dove nascono affollamento.js; i gruppi gruppi-pista.js; le classi scuola-sci.js; le parole frasi.js e parlata.js.
import { posaRotolo, rotoloPersona } from './ruzzolone.js'
import { passaFraIRami } from './palchi.js'
import { raduna, chiArriva } from './bambini-salvi.js'
import { vivo } from './vivo.js'
import { qualita } from './qualita.js'
import * as THREE from 'three'
import { folla, CADUTA_ALTRI, FERMO } from './folla.js'
import { ALTRI } from './gente-media.js'
import { SEGUITE } from './gente-impianti.js'
import { misuraSagoma, formaSagoma, posaSagoma } from './misure-sagome.js'
import { conMani, gestoLontano } from './cambio-presa.js'
import { CorpiPista } from './corpi-pista.js'
import { Cervello, CARATTERI, carattereDi } from './cervello.js'
import { Affollamento, AFFOLLA, via } from './affollamento.js'
import { Gruppi, presta } from './gruppi-pista.js'
import { SOCCORSO, inDivisa, stoffaDivisa } from './figure-soccorso.js'
import { DIVISA } from './figure-azione.js'
import { Pattuglia } from './pattuglia.js'
import { Soccorsi, TERRA } from './soccorsi-pista.js'
import { Diverbi } from './diverbi-pista.js'
import { ScuolaSci, CLASSI } from './scuola-sci.js'
import { arrivati } from './chi-sale.js'
import { ingombro, spazio, stacca, uscita } from './spazio.js'
import { terreno, lastra, NEVE } from './neve-gente.js'
import { latoSolitario, passoSolitario } from './linee-sciatori.js'
import { gusto, velocita } from './fisica-sci.js'
import { Scheda } from './scheda-sciatore.js'
import { avanza, caso, fermo, istante, momento, tecnica, vaga } from './tecnica.js'
import { indole } from './persona.js'
import { bisogni, eAncora, inPosa, linea, panorama, siFerma } from './voglie.js'
import { parlata } from './parlata.js'
import { fumetto, scrivi, tono } from './fumetto.js' // disegno e posto sullo schermo

const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const fra = (a, b) => a + Math.random() * (b - a)
const uno = (l) => l[Math.random() * l.length | 0]
const SU = new THREE.Vector3(0, 1, 0), NORMALE = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), QC = new THREE.Quaternion()
// Alle distanze in cui il cervello può lavorare più di rado, si raccordano
// le stesse pose con cui è costruita la sagoma. Una sola meta per persona.
// Il campione precedente serve soltanto durante la decisione di questa persona.
const prima = []
function ricorda(n) {
  QC.copy(n.g.quaternion)
  const w = n.maglie[0].morphTargetInfluences
  for (let i = 0; i < w.length; i++) prima[i] = w[i]
}
function avvicina(A, n, k) {
  const w = n.maglie[0].morphTargetInfluences, meta = n.destino
  for (let i = 0; i < w.length; i++) w[i] += (meta[i] - w[i]) * k
  A.pesi(n, w)
  n.g.quaternion.slerp(n.qb, k)
}
function raccorda(A, n, forma, k) {
  const w = n.maglie[0].morphTargetInfluences
  const meta = n.destino ??= []
  for (let i = 0; i < w.length; i++) {
    meta[i] = w[i]
    if (forma === n.forma) w[i] = prima[i]
  }
  ;(n.qb ??= new THREE.Quaternion()).copy(n.g.quaternion)
  n.g.quaternion.copy(QC)
  avvicina(A, n, k)
}
const PIU_RIPIDO = Math.tan(9.5 * Math.PI / 180), PIU_RIPIDO_INTORNO = Math.tan(11 * Math.PI / 180)
// i bersagli fra le mosse di chi scia (vedi mosseSci in folla.js)
const M = { destra: 0, sinistra: 1, uovo: 2, protesta: 9, puntaS: 11, puntaD: 12, plow: 13, condD: 14, condS: 15, alto: 16, busD: 17, busS: 18, plowD: 19, plowS: 20, frenaD: 21, frenaS: 22 }
/** Le cadute degli altri: [secondi, mossa] di folla.js, quanti giri su se stesso, ruzzoloni, quanto scivola lontano e per quanto. */
const CADUTE = {
  mulinello: { passi: CADUTA_ALTRI.map((t, i) => [t, 3 + i]), giri: 1, via: 1, dura: 1 },
  faccia: { passi: [[0.34, 23], [0.9, 24], [1.75, 25], [2.55, 8]], giri: 0, via: 0.6, dura: 0.75 },
  schiena: { passi: [[0.34, 26], [0.85, 27], [1.7, 6], [2.05, 7], [2.55, 8]], giri: 0.5, via: 1.7, dura: 1.5 },
  rotola: { passi: CADUTA_ALTRI.map((t, i) => [t, 3 + i]), giri: 0.25, rotoli: 1, via: 1.25, dura: 1.2 },
  trottola: { passi: [[0.3, 26], [0.8, 27], [1.7, 6], [2.05, 7], [2.55, 8]], giri: 1.5, via: 1.4, dura: 1.4 },
}
let ultime = [] // le cadute appena viste: la prossima sarà un'altra
const QUANTE_FERMO = Object.keys(FERMO).length, VOGLIO = new Array(QUANTE_FERMO).fill(0)

export { fumetto }
/** Una frase sopra la testa di n, per `secondi`, se può parlare adesso (parlata.js). peso: 4 carabinieri · 3 ce l'ha con te · 2 aiuta, risponde · 1 chiacchiera. */
export function dice(n, testo, secondi = 3, alto = 2.35, peso = 2, motivo = '') {
  if (!testo || !parlata.chiede(n, testo, secondi, peso, motivo)) return false
  if (!n.fum) { n.fum = fumetto(); n.fum.userData.di = n; n.g.add(n.fum) }
  scrivi(n.fum, testo, { nome: n.noto, tono: tono(n, peso), peso }); n.fum.position.y = alto; n.fum.userData.bocca = Math.max(0.42, alto - 1.65); n.fum.visible = true; n.parla = secondi
  vivo.manda('fumetto', { n, testo }); return true
}
presta(dice)

M.protestaB = 10 // l'altro braccio alzato
export class AltriSciatori {
  /** percorsi: [{ p: s => [x, z], lunga, w }] in discesa.
   *  soste (solo nel mondo aperto): { vicina(x, z), libero(x, z), evita: [[x, z, r]] } — dove ci si può fermare.
   *  affolla: quanta gente decide il livello di grafica (affollamento.js) e non `quanti`. impianti, rifugi: dove ce n'è di più. clima(): { ora, meteo }, per chi ne parla. */
  constructor({ scena, altezza, percorsi, quanti = 12, soste = null, persone = undefined, scie = () => null, affolla = false, impianti = [], rifugi = [], clima = () => ({ ora: 11, meteo: 'sereno' }), gelo = () => 0 }) {
    Object.assign(this, { gelo, scena, altezza, percorsi: percorsi.map((q) => via(q, altezza)), quanti, soste, scie, affolla, clima, impianti, rifugi, lista: [], posti: [], pronti: false, t: 0, forte: -99, botta: -99, spari: -999, arrivati })
    this.corpi = new CorpiPista({ persone }) // da vicino la gente ha un corpo vero
    this.quanta = new Affollamento(this, { impianti, rifugi }); this.compagnie = new Gruppi(this); this.scuole = new ScuolaSci(this)
    this.soccorsi = new Soccorsi(this); this.pattuglia = new Pattuglia(this) // chi è a terra e chi lo aiuta; i due carabinieri di ronda
    this.diverbi = new Diverbi(this) // due che si scontrano, e come va a finire
    this.mente = new Cervello(this, dice) // chi vede, chi sente, chi decide: src/cervello.js
    this.fili = [vivo.su('sceso', (e) => { if (this.pronti && this.d && !this.d.a) this.quanta.sceso(e, this.d) }), vivo.su('paura', (e) => this.paura(e))]
    folla().then((F) => F.muoviti().then(async () => {
      if (this.chiusa) return
      this.F = F; this.crea(); this.pronti = true // chi scia compare subito; chi si ferma appena sono pronte le sue mosse
      if (!soste) return
      await F.fermati()
      if (this.chiusa) return
      this.cercaPosti(); this.fermiPronti = true
    })).catch((e) => console.warn('[sciatori]', e))
  }

  get soli() { return this.affolla ? AFFOLLA.soli : this.quanti }
  get gruppi() { return this.compagnie.lista }
  get classi() { return this.scuole.lista }
  get allievi() { return this.lista.filter((n) => n.ruolo === 'allievo' && n.bimbo) }

  pendenza(x, z, e = 2) { return Math.hypot(this.altezza(x + e, z) - this.altezza(x - e, z), this.altezza(x, z + e) - this.altezza(x, z - e)) / (2 * e) }

  /** I posti dove aspettare: appena dentro il bordo, in piano (anche poco prima e poco dopo), lontani dagli ostacoli. */
  cercaPosti() {
    const { vicina, libero = () => true, evita = [] } = this.soste
    this.percorsi.forEach((q, i) => {
      for (let s = 24; s < q.lunga - 40; s += 9) {
        const [x0, z0] = q.p(s), [x1, z1] = q.p(s + 3), L = Math.hypot(x1 - x0, z1 - z0) || 1, tx = (x1 - x0) / L, tz = (z1 - z0) / L
        for (const lato of [-1, 1]) {
          const lat = lato * (q.mezza(s) - 1.4), x = x0 + tz * lat, z = z0 - tx * lat
          if (this.posti.some((o) => Math.abs(o.x - x) < 26 && Math.abs(o.z - z) < 26)) continue
          const m = vicina(x, z).margine
          if (m < 0.2 || m > 3.5) continue // dentro un'altra pista, o fuori
          if ([-2.5, 0, 2.5].some((d) => this.pendenza(x + tx * d, z + tz * d) > PIU_RIPIDO) || !libero(x, z) || evita.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue
          let ripido = 0
          for (const d of [-9, -4, 4, 9]) { const px = x + tx * d, pz = z + tz * d; ripido += this.pendenza(px, pz) / 4 }
          if (ripido > PIU_RIPIDO_INTORNO) continue
          this.posti.push({ x, z, q: i, s, lato, lat, tx, tz, preso: null, ...panorama(this.altezza, x, z) })
        }
      }
    })
    this.motivi()
  }

  /** Perché ci si ferma proprio lì: l'incrocio, la cima del muro, la fine del ripido, l'arrivo dell'impianto, il rifugio. Contano più di un bordo qualsiasi. */
  motivi() {
    const G = new Map(), chiave = (x, z) => Math.floor(x / 24) * 8192 + Math.floor(z / 24); this.percorsi.forEach((q, i) => { for (let s = 0; s < q.lunga; s += 8) { const [x, z] = q.p(s), k = chiave(x, z); if (!G.has(k)) G.set(k, []); G.get(k).push([x, z, i]) } })
    const presso = (L, k, x, z, r) => L.some((q) => q[k] && Math.hypot(q[k][0] - x, q[k][1] - z) < r)
    for (const P of this.posti) {
      const q = this.percorsi[P.q], h = (s) => { const [x, z] = q.p(Math.min(q.lunga, Math.max(0, s))); return this.altezza(x, z) }, giu = (h(P.s + 8) - h(P.s + 48)) / 40, su = (h(P.s - 48) - h(P.s - 8)) / 40
      let incrocio = false; for (let i = -1; i <= 1 && !incrocio; i++) for (let j = -1; j <= 1; j++) if (G.get(chiave(P.x + i * 24, P.z + j * 24))?.some(([x, z, k]) => k !== P.q && Math.hypot(x - P.x, z - P.z) < 30)) { incrocio = true; break }
      P.perche = incrocio ? 'incrocio' : giu > 0.27 && giu > su + 0.04 ? 'muro' : su > 0.27 && su > giu + 0.06 ? 'fondo' : presso(this.impianti, 'monte', P.x, P.z, 130) ? 'arrivo' : presso(this.rifugi, 'p', P.x, P.z, 100) ? 'rifugio' : 'bordo'
    }
  }

  crea() { while (this.manca()) ; this.corpi.scalda(this.lista.map((n) => [n.i, this.F.corporatura(n.i, n.taglia)])).catch((e) => console.warn('[corpi in pista]', e)) }
  /** Aggiunge una persona, se con questo livello di grafica ne servono di più. Torna vero se ne ha aggiunta una. */
  manca() {
    const c = { scia: 0, gruppo: 0 }, aule = new Set(); for (const n of this.lista) { c[n.ruolo] = (c[n.ruolo] ?? 0) + 1; if (n.ruolo === 'maestro') aule.add(n.aula) }
    if (c.scia < this.soli) return this.aggiungi('scia'); if (!this.soste) return false
    if (c.gruppo < AFFOLLA.compagnia) return this.aggiungi('gruppo', c.gruppo % 4 === 2 ? 6 : c.gruppo % 14 === 6 ? 2 : undefined) // uno su quattro è un figlio
    for (let a = 0; a < AFFOLLA.classi; a++) if (!aule.has(a)) { const scuola = a % 2 ? 'grandi' : 'bimbi', K = CLASSI[scuola].corpi; this.aggiungi('maestro', [1, 0, 2][a % 3], { aula: a, scuola }); for (let k = 0; k < 6; k++) this.aggiungi('allievo', K[(k + a) % K.length], { aula: a, scuola }); return true }
    if ((c.soccorsi ?? 0) < TERRA.scene * 2 + 1) return this.aggiungi('soccorsi', [0, 5, 1, 4, 2][(c.soccorsi ?? 0) % 5])
    if (this.affolla) for (const [ruolo, divisa] of [['pattuglia', DIVISA], ['soccorritori', SOCCORSO]]) if ((c[ruolo] ?? 0) < 2) return this.aggiungi(ruolo, [4, 0][c[ruolo] ?? 0], { divisa, indole: 'esperto' })
    return false
  }
  aggiungi(ruolo, corpo, altro = null) {
    const i = this.lista.length, g = new THREE.Group(), tronco = new THREE.Group()
    // una maglia sola (con sci e bastoni, o la tavola) che si muove fra le pose; più è lontano, più è leggera
    const maglie = [0, 1, 2].map((livello) => { const o = new THREE.Mesh(...this.F.figura(i, livello, corpo)); o.castShadow = true; o.userData.condivisa = true; return o })
    const lod = new THREE.LOD(); maglie.forEach((o, k) => lod.addLevel(o, [0, 16, 60][k])); tronco.add(lod)
    g.add(tronco); g.visible = false; this.scena.add(g)
    const C = this.F.corporatura(i, corpo)
    this.lista.push(new Scheda({ g, corpo: tronco, maglie, i, taglia: corpo, forma: 'scia', stoffa: C, tavola: !!C.tavola, bimbo: !!C.bimbo, donna: !!C.donna, ruolo, stato: 'scia', vivo: false, attivo: true, giu: 0, q: null, pesi: new Float32Array(QUANTE_FERMO), t: 0, ritmo: 0.78 + ((i * 0.618) % 1) * 0.5, conto: 0, grato: 0, x: 0, z: 0, ...altro }))
    if (altro?.divisa) { const n = this.lista.at(-1); n.panni = inDivisa(i, altro.divisa); const m = stoffaDivisa(n.panni); for (const o of maglie) o.material = m }
    misuraSagoma(this.lista.at(-1), C)
    return true
  }

  /** La maglia di chi scia o quella di chi è fermo: stessa persona, mosse diverse. */
  vestiForma(n, forma) {
    if (n.forma === forma) return
    n.va = null; n.rientro = n.debito = 0
    n.forma = forma; if (n.corpo.rotation.z) { n.corpo.rotation.z = 0; n.corpo.position.set(0, 0, 0) } // interrotto a metà di un ruzzolone
    n.maglie.forEach((o, k) => { o.geometry = this.F.figura(n.i, k, n.taglia, this.forme?.[forma] ?? this.soccorsi.forme[forma] ?? forma === 'ferma')[0]; o.updateMorphTargets() })
    formaSagoma(n)
    if (n.C) this.piede(n)
  }

  pesi(n, w) {
    const b = n.maglie[1].morphTargetInfluences, c = n.maglie[2].morphTargetInfluences
    for (let i = 0; i < w.length; i++) b[i] = c[i] = w[i]
    posaSagoma(n, w)
  }

  /** La posa di chi scia: in curva (`curva` + a destra), caduto (`giu` secondi) o in piedi che protesta.
   *  `punta` (−1 sinistra, +1 destra) pianta il bastone; `plow` = spazzaneve; `uovo` = raccolto. `altro` aggiunge i fondamentali
   *  in più, per nome come in M (conduzione, distensione, busto, frenata). */
  muovi(n, curva, punta = 0, plow = 0, uovo = n.basso ?? 0, altro = null) {
    const w = n.maglie[0].morphTargetInfluences, F = CADUTA_ALTRI.length; w.fill(0)
    const t = n.giu
    if (!t) {
      w[M.destra] = Math.max(0, curva); w[M.sinistra] = Math.max(0, -curva); w[M.uovo] = uovo * Math.max(0, 1 - Math.abs(curva)); w[M.puntaS] = Math.max(0, -punta); w[M.puntaD] = Math.max(0, punta)
      w[M.plow] = plow
      if (altro) for (const k in altro) w[M[k]] = altro[k]
    } else if (t < CADUTA_ALTRI[F - 1]) { // fra un fotogramma e l'altro della caduta
      const L = (n.cade ?? CADUTE.mulinello).passi; let i = 0; while (i < L.length - 1 && t > L[i][0]) i++
      const da = i ? L[i - 1][0] : 0, u = liscio(0, 1, (t - da) / (L[i][0] - da)); w[L[i][1]] = u; if (i) w[L[i - 1][1]] = 1 - u
    } else { // in piedi, scuote il bastone
      const su = n.daSolo ? 0 : liscio(2.55, 2.95, t), torna = liscio(7.9, 8.5, t), agita = 0.5 + 0.5 * Math.sin(t * 9), k = su * (1 - torna)
      w[2 + F] = n.daSolo ? 1 - liscio(2.55, 3.05, t) : 1 - su; w[M.protesta] = k * (1 - agita); w[M.protesta + 1] = k * agita
    }
    this.pesi(n, w)
  }

  /** Le mosse di chi è fermo: i pesi vanno morbidi verso quello che sta facendo. Ognuno ha il suo ritmo: nessuno è la copia di un altro. */
  muoviFermo(n, dt) {
    const T = n.pesi, F = FERMO, v = VOGLIO.fill(0), X = tecnica(n)
    if (n.stato === 'parte') {
      const q = (n.t - 1.1) * (6 + 5 * X.nervi); if (n.t < 1.1) v[n.lato * (X.goffo ? -1 : 1) > 0 ? F.destra : F.sinistra] = 1 // prima di partire si guarda a monte
      else { const via = liscio(1.55, 2.05, n.t); v[F.spinta] = (0.65 + 0.35 * Math.sin(q)) * (1 - via); v[F.via] = via }
    } else fermo(n, dt, v, F, this.gesti ??= (m, nome, dura) => this.mente.fa(m, nome, dura)) // quello che fa chi aspetta: tecnica.js
    const k = Math.min(1, dt * X.pronto), w = n.maglie[0].morphTargetInfluences
    for (let i = 1; i < QUANTE_FERMO; i++) w[i - 1] = T[i] += (v[i] - T[i]) * k
    this.pesi(n, w)
  }

  /** Mette qualcuno su una pista, dove non si vede comparire. dove: { q, s, lat, yaw, vc, stretto } se il posto lo ha già scelto qualcun altro (un gruppo, una classe, chi scende dalla seggiovia). */
  semina(n, d, rotta, primo, dove = null) {
    const liv = this.livello(n), p = dove ?? this.quanta.punto({ ...d, rotta }, { primo, veloce: liv === 2, va: (p) => this.quanta.adatto(liv, p.q) }); if (!p) return false
    const [x, z] = this.percorsi[p.q].p(p.s); if (this.chiusa?.(x, z)) return false // la pista della gara è chiusa
    if (this.lista.some((o) => o.vivo && o !== n && Math.hypot(o.x - x, o.z - z) < (dove?.stretto ? 1.2 : 7))) return false
    this.libera(n); n.gruppo = null; n.estro = n.bisogni = null; this.parte(n, p.q, p.s, liv); Object.assign(n, { x, z, blend: 0, scarto: 0, vc: dove?.vc ?? n.v }); if (n.ruolo === 'scia') { bisogni(this, n); if (dove?.lat === undefined) n.scarto = linea(this, n, null, 99, true); n.stanco = 0; n.strada = 900 * Math.random() ** 2 }
    if (dove?.lat !== undefined) n.scarto = dove.lat - this.lat(n, n.s); if (dove?.yaw !== undefined) n.daYaw = dove.yaw
    let o = this.dove(n, n.s); if (!primo && dove?.lat === undefined && this.quanta.vede(d, o[0], o[1])) { n.scarto = 0; o = this.dove(n, n.s) } // il mezzo è nascosto a chi gioca, il lato no: si parte dal mezzo
    n.x = o[0]; n.z = o[1]; n.yaw = dove?.yaw ?? Math.atan2(o[2], o[3])
    if (n.ruolo === 'scia') { const V = n.q, r = V.rifugi.filter((r) => r.s > n.s + 40); n.scopo = r.length && Math.random() < 0.5 ? 'rifugio' : 'pista'; n.meta = n.scopo === 'rifugio' ? r[0] : null }
    return true
  }

  livello(n) {
    if (n.ruolo === 'maestro') return 1; if (n.ruolo === 'allievo') return n.bimbo ? 0 : 1
    return CARATTERI[carattereDi(n)].liv // ognuno scia sempre come sa
  }

  /** Il carattere di chi scia: velocità, ampiezza e ritmo delle curve. */
  parte(n, q, s, liv) {
    const P = this.percorsi[q]
    this.vestiForma(n, 'scia'); n.azione = null
    const v = liv === 0 ? fra(2.6, 4) : liv === 1 ? fra(5, 7.8) : fra(8.6, 11.8)
    const amp = P.w * (liv === 0 ? fra(0.2, 0.3) : liv === 1 ? fra(0.13, 0.23) : fra(0.09, 0.17))
    const onda = liv === 0 ? fra(34, 48) : liv === 1 ? fra(24, 36) : fra(20, 30)
    Object.assign(n, { vivo: true, stato: 'scia', fermo: false, q: P, qi: q, s, liv, v, amp, onda, fase: Math.random() * 6.28, giu: 0, protesta: 0, t: 0, visto: null, basso: liv === 2 ? 0.55 : liv === 1 && n.i % 3 === 0 ? 0.3 : 0 })
    const C = indole(n); this.mente.sveglia(n); if (C.liv === liv) Object.assign(n, { v: C.v[0] + (C.v[1] - C.v[0]) * (0.75 * caso(n.i * 4.7) + 0.25 * Math.random()), amp: Math.min(P.w * 0.32, amp * C.ampia), onda: onda * C.corta, basso: n.tipo === 'velocista' ? 0.95 : n.basso })
    n.amp = Math.min(n.amp, n.onda * (n.liv === 0 ? 0.18 : 0.15))
    n.di = n.v; n.finito = false; n.linea = 0; n.tetto = null; n.verso = null; n.meta = null; n.scopo = null; n.debito = n.rientro = 0; n.va = null; n.rx = n.rz = n.ry = n.ox = n.oz = n.conTe = 0; n.la = null
    n.corpo.scale.x = 1; if (n.fum) n.fum.visible = false; n.svolte = null; n.sbaglio_ = n.sbilico = null; n.regge = null; n.strada = n.stanco = 0; n.vera = n.fase_ = n.piega_ = null; n.lato_g = 0; n.diverbio = null; n.ripensa_ = 0; n.rimessa = n.daTerra = false; n.ferma_ = 0; n.decide = 1 + 3 * Math.random(); this.piede(n)
  }
  /** Chi va in tavola col destro davanti è allo specchio: la figura leggera si gira qui, il corpo da vicino in corpi-pista.js. */
  piede(n) { n.maglie[0].parent.scale.x = n.tavola && n.forma !== 'paura' && tecnica(n).goffo ? -1 : 1 }

  libera(n) { if (n.posto?.preso === n) n.posto.preso = null; n.posto = null }
  spegni(n) { n.azione = null; this.corpi.svesti(n); this.libera(n); n.gruppo = null; if (n.soccorso) n.soccorso = null; n.diverbio = null; n.rimessa = false; n.recita = n.attore = null; n.vivo = false; n.parla = 0; if (n.fum) n.fum.visible = false; n.g.visible = false; n.giu = 0; n.corpo.rotation.z = 0 }

  /** Dove sta, di traverso alla pista, chi è arrivato a `s`. */
  lat(n, s) {
    const onda = latoSolitario(n, this, s) + n.scarto // una curva dopo l'altra, ognuna diversa: tecnica.js
    return n.blend > 0 ? onda + (n.latoPosto - onda) * n.blend : onda
  }
  /** Riparte da (x, z) preciso: quello che avanza dai conti sparisce un po' per volta mentre scia. */
  resta(n, x, z) { n.ox = n.oz = 0; const q = this.dove(n, n.s); n.ox = x - q[0]; n.oz = z - q[1] }
  dove(n, s) {
    const o = n.q.qui(s, []), l = this.lat(n, s); o[0] += (o[5] ?? o[3]) * l + (n.ox || 0); o[1] -= (o[4] ?? o[2]) * l - (n.oz || 0); return o
  }

  /** Appoggiato al terreno, girato di `yaw`: sci sulla neve anche di traverso al pendio. */
  posa(n, x, z, yaw, su = 0.035) {
    if (n.aPiedi) return n.aPiedi.posa(n, x, z, yaw) // un carabiniere che ha lasciato gli sci: src/agenti-passo.js
    const y = this.altezza(x, z)
    n.g.position.set(x, y + su, z) // un filo sopra: la neve disegnata è a quadretti e coprirebbe gli sci
    NORMALE.set(this.altezza(x - 0.8, z) - this.altezza(x + 0.8, z), 1.6, this.altezza(x, z - 0.8) - this.altezza(x, z + 0.8)).normalize()
    n.g.quaternion.copy(QA.setFromUnitVectors(SU, NORMALE).multiply(QB.setFromAxisAngle(SU, yaw)))
    n.corpo.rotation.set(0, 0, 0)
    n.x = x; n.z = z; n.y = y; n.yaw = yaw
  }

  /** Al limite di quanto si vede nessuno compare di colpo: negli ultimi metri cresce da niente, a quella distanza sono pochi punti. */
  sfuma(n, dist) { const l = 260 * qualita.ora.gente, k = (l - dist) / (l * 0.14); n.g.visible = k > 0; if (k > 0) n.g.scale.setScalar(k < 1 ? Math.max(0.05, k) : 1) }

  // ───────── Fermi, e in fila
  fermati(n, x, z, yaw, fai, frena = 0) {
    this.vestiForma(n, 'ferma')
    Object.assign(n, { stato: 'fermo', fai, vc: 0, vero: 0, fermo: true, t: 0 })
    n.pesi.fill(0); this.posa(n, x, z, yaw, n.tavola ? 0.065 : 0.035)
    if (frena) { n.pesi[frena] = 1; this.muoviFermo(n, 0.02) } // dalla frenata ci si raddrizza, senza scatti
    else { if (fai === 'seduto') n.pesi[FERMO.seduto] = 1; this.muoviFermo(n, 1) }
  }

  /** Il pezzo di pista dove si trova adesso, come se fosse il suo posto: da lì saprà ripartire. */
  postoQui(n) { const t = n.q.trova(n.x, n.z, n.s - 30, n.s + 30), s = Math.min(n.q.lunga - 9, Math.max(2, t.s)), o = n.q.qui(s, []); this.libera(n); n.s = s; n.posto = { q: n.qi, s, lat: t.lat, lato: Math.sign(t.lat) || 1, tx: o[2], tz: o[3], x: n.x, z: n.z, preso: n }; n.latoPosto = t.lat; return n.posto }
  /** Fermo dov'è, sci di traverso: si è appena rialzato, o ha frenato di colpo. Riparte da solo dopo `quanto` secondi. */
  inPiedi(n, quanto, fai) {
    n.daTerra = true; n.blend = 0; n.scarto = 0; n.ox = n.oz = 0; const p = this.postoQui(n), w = n.maglie[0].morphTargetInfluences; this.vestiForma(n, 'ferma'); w.fill(0); n.pesi.fill(0)
    const valle = Math.atan2(p.tx, p.tz), a = valle + Math.PI / 2, b = valle - Math.PI / 2; Object.assign(n, { stato: 'fermo', fai, vc: 0, vero: 0, vs: 0, as: 0, fermo: true, t: 0, quanto, rimessa: true, aspettaTe: false, voglia: null, ferma_: 0, sbaglio_: null, sbilico: null, frenata: 0, curva: 0, plow: 0, lato: p.lato, testa: p.lato })
    n.verso = n.tavola ? valle : Math.abs(verso(n.yaw, a)) < Math.abs(verso(n.yaw, b)) ? a : b; this.posa(n, n.x, n.z, n.yaw, n.tavola ? 0.065 : 0.035); this.muoviFermo(n, 0.02)
  }
  /** Una caduta per nome; la prossima sarà un'altra. */
  caduta(nome) { ultime = [ultime.at(-1), nome]; return CADUTE[nome] }

  /** Lo stesso posto, spostato quanto basta perché ci si stia: conta chi è già fermo e chi sta arrivando. Gli sci stanno di traverso, quindi si cerca prima più su o più giù. */
  posticino(n, p) {
    const L = this.lista.filter((o) => o !== n && o.vivo && !o.giu && o.posto && o.posto !== p && o.stato !== 'scia' && (o.posto.q ?? o.qi) === p.q && Math.abs(o.posto.s - p.s) < 14).map((o) => (o.stato === 'fermo' || o.stato === 'parte' ? this.percorsi[p.q].trova(o.x, o.z, p.s - 20, p.s + 20) : { s: o.posto.s, lat: o.latoPosto ?? o.posto.lat })); if (!L.length) return
    const s0 = p.s, l0 = p.lat, max = Math.max(n.s + 14, s0 - 9); for (const dl of [0, 2.3]) for (const ds of [0, -1.9, 1.9, -3.8, 3.8, -5.7, 5.7]) { const s = s0 + ds, lat = l0 - p.lato * dl; if (s < max || s > n.q.lunga - 3) continue; if (L.every((o) => Math.abs(o.s - s) > 1.75 || Math.abs(o.lat - lat) > 2.2)) { p.s = s; p.lat = lat; const o = this.percorsi[p.q].qui(s, []); if (p.x !== undefined) { p.x = o[0] + o[3] * lat; p.z = o[1] - o[2] * lat } return } }
  }
  /** Va a fermarsi lì: accosta, frena di traverso, si gira verso la pista. */
  arrivaA(n, posto) { if (posto.preso === n && !posto.scelto) this.posticino(n, posto); const l = this.lat(n, n.s); n.blend = 0; n.scarto += l - this.lat(n, n.s); Object.assign(n, { stato: 'arriva', posto, latoPosto: posto.lat, da: n.s, spinto: 0 }); if (!posto.preso) posto.preso = n }
  /** La pista finisce: si prosegue su quella dopo, o ci si ferma di lato in fondo. Torna vero se ha già cambiato pista. */
  prosegue(n) {
    const V = n.q, L = V.seguiti.filter((t) => (n.classe ? this.percorsi[t.q].c !== 'nera' : this.quanta.adatto(n.liv, t.q)) && !this.chiusa?.(...this.percorsi[t.q].p(t.s))), T = L.length ? L : V.seguiti; if (!T.length) return false
    const v = n.gruppo ? n.gruppo.segue(n, T) : uno(T), Q = this.percorsi[v.q], t = Q.trova(n.x, n.z, v.s - 40, v.s + 40), yaw = n.yaw; n.q = Q; n.qi = v.q; n.s = Math.min(t.s, Q.lunga - 9); n.svolte = null; n.blend = 0; n.scarto = 0; n.scarto = t.lat - this.lat(n, n.s); n.daYaw = yaw; n.visto = null; n.meta = null; n.da = 0
    n.classe?.linea(); n.scarto = t.lat - this.lat(n, n.s) + n.scarto
    n.ox = n.oz = 0; const o = this.dove(n, n.s); n.ox = n.x - o[0]; n.oz = n.z - o[1] // dove le due piste fanno gomito si resta dov'era, e la differenza sparisce un po' per volta
    return true
  }
  /** Quanta voglia ha di fermarsi: stanco, davanti a un muro che non gli piace, mai dove la gente gli passa addosso. */
  voglia(n) { const a = n.q.qui(Math.min(n.q.lunga - 2, n.s + 34), []), b = n.q.qui(Math.min(n.q.lunga - 2, n.s + 64), []), giu = (this.altezza(a[0], a[1]) - this.altezza(b[0], b[1])) / 30; return (0.7 + 1.6 * (n.stanco ?? 0)) * (n.liv < 2 && giu > 0.3 ? 1.8 : 1) * (n.davanti ? 0.4 : 1) * (n.fiocca ? NEVE.soste : 1) }
  /** Chi, a quel posto, aspetta compagnia (e nessun altro). */
  solo(p) { p.qui = null; for (const o of this.lista) if (o.aspettaTe && o.vivo && o.stato === 'fermo' && !o.gruppo && !o.giu && o.qi === p.q && Math.abs(o.s - p.s) < 6 && o.posto && o.posto.lato === p.lato) { p.qui = o; return true } return false }
  /** Come si gira chi si è fermato: verso la valle per una foto, giù per il muro chi lo studia, ognuno un po' a modo suo. Sempre con gli sci di traverso al pendio. */
  simette(n, p, yaw) {
    const pista = n.tavola ? yaw : Math.atan2(-p.tz * p.lato, p.tx * p.lato), ripido = this.pendenza(n.x, n.z), max = n.fai === 'seduto' ? 0 : Math.max(0.25, 1.15 - ripido * 6), va = n.fai === 'foto' && p.dove !== undefined ? p.dove : n.fai === 'studia' ? Math.atan2(p.tx, p.tz) : pista + (caso(n.i * 2.7 + p.s) * 2 - 1) * 0.8
    n.verso = pista + Math.max(-max, Math.min(max, verso(pista, va)))
  }
  /** Lì c'è già qualcuno, fermo, che arriva o che sta ripartendo. */
  pieno(p, chi, largo = 6) { return (!p.fine && lastra(this, p)) || this.lista.some((o) => o.vivo && o !== chi && o.qi === p.q && o.stato !== 'scia' && !(o.gruppo && o.gruppo === chi.gruppo) && Math.abs((o.posto?.s ?? o.s) - p.s) < largo && (o.posto?.lat ?? this.lat(o, o.s)) * p.lat > 0) }
  finisce(n) { if (n.finito) return; const p = n.q.fine.find((p) => !p.preso && p.s > n.s + 9 && !this.pieno(p, n, 1.2)); n.finito = true; if (p) this.arrivaA(n, p); else { const o = n.q.qui(Math.min(n.q.lunga - 7, n.s + 24), []), l = (Math.random() < 0.5 ? -1 : 1) * (n.q.mezza(n.s + 24) - 1.2); this.arrivaA(n, { q: n.qi, s: Math.min(n.q.lunga - 7, n.s + 24), lato: Math.sign(l), lat: l, tx: o[2], tz: o[3], preso: n }) } }

  /** Che cosa c'è attorno, per chi ne parla. */
  attorno(n) {
    const vicino = (L, k, r) => L.some((q) => Math.hypot(q[k][0] - n.x, q[k][1] - n.z) < r); let coda = false; for (const i of this.impianti) if (Math.hypot(i.valle[0] - n.x, i.valle[1] - n.z) < 130 && i.coda) coda = true
    return { perche: n.posto?.perche, rifugio: vicino(this.rifugi, 'p', 130), impianto: vicino(this.impianti, 'valle', 150), coda, nera: n.q?.c === 'nera', forte: this.t - this.forte < 7, botta: this.t - this.botta < 14, spari: this.t - this.spari < 70 && this.t - this.spari > 9 }
  }
  /** Qualcosa di brutto: una valanga fa scappare tutti verso valle, la scuola accosta. Agli spari pensa panico.js. */
  paura(e) {
    if (e.perche === 'sparo' || e.perche === 'botto') { if (e.da !== 'neve') { this.spari = this.t; parlata.allarme = 40 } return } if (e.perche !== 'valanga') return
    parlata.allarme = 25; for (const n of this.lista) if (n.vivo && Math.hypot(n.x - e.x, n.z - e.z) < Math.max(160, e.r ?? 0)) { n.fuga = 12 + Math.random() * 5; n.aiuta = 0; if (n.stato === 'fermo' && !n.finito && !n.giu && !n.classe) { n.stato = 'parte'; n.t = 1.6 } }
    const vicino = this.lista.filter((n) => n.vivo && n.ruolo !== 'allievo' && !n.giu && parlata.lontano(n) < 30).sort((a, b) => parlata.lontano(a) - parlata.lontano(b))[0]; if (vicino && parlata.urlo()) this.mente.dice(vicino, 'valanga', 3, 2.4) // uno avverte, quello che senti meglio
  }
  /** Gli hai dato fastidio: se lo ricorda. Alla terza, chiama. */
  torto(n, motivo) {
    n.conto = (n.conto ?? 0) + 1; n.grato = 0; n.quandoTorto = this.t; n.rivisto = false; if (n.conto < 3 || n.bimbo || n.ruolo === 'allievo' || n.denuncia || this.t < (this.dopoDenuncia ?? 0)) return; n.denuncia = true; this.dopoDenuncia = this.t + 150
    this.mente.fa(n, 'telefona', 4.5); if (this.d) vivo.manda('reato', { tipo: 'rissa', x: this.d.x, z: this.d.z, gravita: 1, perche: motivo })
  }

  riparti(n) { if (n.finito) return; n.stato = 'parte'; n.t = 0; n.bada = 0 }

  // ───────── La scuola sci
  scuola(d, primo) { this.scuole.nasce(d, primo) }

  /** d: { x, z, y, rotta, a } dove sei. Restituisce lo sciatore centrato in questo istante, se c'è. */
  passo(dt, d) {
    if (!this.pronti) return null
    let colpito = null; const salto = this.d ? Math.hypot(d.x - this.qx, d.z - this.qz) > 60 : true, primo = !this.nati || salto // arrivati da lontano (la seggiovia, un salto): è un taglio, si ripopola tutto insieme
    this.d = this.corpi.d = d; this.qx = d.x; this.qz = d.z; this.t += dt; this.corpi.tempo = this.t; this.mente.passo(dt); parlata.passo(dt, d); if (this.manca()) this.nuovi = true; else if (this.nuovi) { this.nuovi = false; this.corpi.scalda(this.lista.map((n) => [n.i, this.F.corporatura(n.i, n.taglia)])).catch(() => {}) }
    if ((d.v ?? 0) > 15 && !d.a) this.forte = this.t; if (d.caduta) this.botta = this.t; this.nati = true
    if (this.fermiPronti) { const nuovo = primo || !this.hoScuola; if (primo) for (const K of [...this.classi]) if (Math.hypot(K.maestro.x - d.x, K.maestro.z - d.z) > this.quanta.raggio) K.spegni(); this.hoScuola = true; this.scuola(d, nuovo); this.scuole.passo(dt, d); this.compagnie.passo(dt, d, nuovo) }
    this.quanta.passo(dt, d, primo); this.soccorsi.passo(dt, d); this.pattuglia.passo(dt, d); this.diverbi.passo(dt, d)
    spazio(this, dt); const vicino = Math.min(AFFOLLA.vicino, 400), medio = AFFOLLA.medio
    for (const n of this.lista) {
      if (!n.vivo) { n.g.visible = false; continue }
      let dist = Math.hypot(d.x - n.x, d.z - n.z), h = dt
      if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false
      // chi è lontano pensa meno volte al secondo: fra un pensiero e l'altro va diritto dal punto dove si vede a quello che ha appena deciso
      const regolare = !n.azione && !n.giu && !salto && !n.attore?.vaA && !n.salto
      const lontano = dist > vicino + (n.va ? 0 : 1) && regolare && !n.corpoVero, ogni = dist > medio ? .2 : .066
      const pensava = regolare && n.va, forma = n.forma
      if (pensava) {
        const a = n.va
        n.x += a[0] * dt; n.z += a[1] * dt; n.y += a[2] * dt
        n.g.position.set(n.x, n.y + n.stacco, n.z)
        // Anche il quadro in cui scade l'intervallo fa il suo tratto.
        // Vale anche da fermo (sguardo, saluto) o se dt supera l'intervallo.
        avvicina(this, n, dt / Math.max(1e-6, dt, n.intervallo - n.debito))
        n.debito += dt
        if (lontano && n.debito + 1e-8 < Math.min(n.periodo, ogni)) { this.sfuma(n, dist); continue }
        if (lontano) h = Math.min(.3, n.debito)
        else n.rientro = .14
      }
      n.debito = 0
      if (!regolare) n.rientro = 0
      const x0 = n.x, z0 = n.z, y0 = n.y
      if (lontano || n.rientro > 0) ricorda(n)
      if (n.azione) this.azione(n, h, d, dist) // spaventati e colpiti: src/panico.js
      else if (n.giu) this.caduto(n, h, d)
      else if (n.recita) n.recita.muove(n, h, d, dist)
      else if (n.stato === 'fermo' || n.stato === 'parte') this.sta(n, h, d, dist)
      else this.scia(n, h, d, dist)
      if (!n.vivo) continue
      if (!lontano) stacca(this, n, h)
      if (n.stato !== 'fermo' || n.azione || n.giu) n.la = null; else if (n.la) { [n.x, n.z, n.y] = n.la; n.la = null } // fermo più in là di dove lo si vede: ci arriva
      const salta = Math.hypot(n.x - x0, n.z - z0)
      if (lontano && !n.azione && !n.giu && salta < 9 && Number.isFinite(y0)) {
        const fermo = n.stato === 'fermo' && salta <= .05
        n.periodo = ogni
        n.intervallo = Math.max(ogni, h)
        if (n.stato === 'fermo' && !fermo) n.la = [n.x, n.z, n.y]
        // Velocità fra due decisioni (ultime due celle) e piccola correzione
        // dell'errore di previsione. Non ripartire da zero a ogni cambio di fascia.
        const a = n.va ??= [0, 0, 0, x0, z0]
        const tempo = Math.max(1e-6, h), correggi = pensava ? 1 / Math.max(.15, h * 1.6) : 0
        const vx = (n.x - a[3]) / tempo + (n.x - x0) * correggi
        const vz = (n.z - a[4]) / tempo + (n.z - z0) * correggi
        const k = fermo ? 0 : Math.min(1, ((n.vc ?? 0) * 1.5 + 2.5) / Math.max(.01, Math.hypot(vx, vz)))
        a[0] = vx * k; a[1] = vz * k
        // Se un allievo frena, la previsione può superare il punto di
        // arresto. Recupera solo lo scarto laterale finché la fila riparte.
        if (n.ruolo === 'allievo' && n.stato === 'scia' && !n.giu) {
          const sx = Math.sin(n.yaw), sz = Math.cos(n.yaw), avanti = a[0] * sx + a[1] * sz
          if (avanti < 0) { a[0] -= avanti * sx; a[1] -= avanti * sz }
        }
        a[3] = n.x; a[4] = n.z
        n.stacco = n.g.position.y - n.y
        if (!fermo && pensava) {
          n.x = x0; n.z = z0; n.y = y0
          n.g.position.set(x0, y0 + n.stacco, z0)
        }
        // Una sola quota in anticipo per tratto, anche sui dossi. Trasportare
        // la pendenza del tratto passato lasciava i piedi sospesi allo scollino.
        const t = n.intervallo
        a[2] = k ? (this.altezza(n.x + a[0] * t, n.z + a[1] * t) - n.y) / t : 0
        raccorda(this, n, pensava ? forma : null, pensava ? 0 : 1)
        n.rientro = 0
      } else {
        if (pensava && salta > 0.05 && salta < 9 && Number.isFinite(y0) && n.stato === 'scia' && !n.classe && !n.azione && !n.giu) {
          const o = n.q.qui(n.s, [])
          n.s = Math.max(1, n.s + (x0 - n.x) * o[2] + (z0 - n.z) * o[3])
          this.resta(n, x0, z0)
          n.x = x0; n.z = z0; n.y = y0
          n.g.position.set(x0, y0 + .03, z0)
        } else if (pensava && salta > 0.05 && salta < 9 && Number.isFinite(y0)) {
          n.rx = x0 - n.x; n.rz = z0 - n.z; n.ry = y0 - n.y
        }
        n.va = null
        if (n.rientro > 0 && !n.giu && !n.azione) {
          n.rientro = Math.max(0, n.rientro - dt)
          raccorda(this, n, forma, 1 - n.rientro / .14 * Math.max(0, 1 - dt * 13))
        }
        if (n.rx || n.rz) { const k = Math.exp(-h * 5); n.rx *= k; n.rz *= k; n.ry *= k; if (Math.abs(n.rx) + Math.abs(n.rz) < 0.02) n.rx = n.rz = n.ry = 0; else if (n.stato !== 'fermo' || dist > 25) { n.g.position.x += n.rx; n.g.position.z += n.rz; n.g.position.y += n.ry } }
      }
      if (dist < 60 && !n.giu) passaFraIRami(n, n.x, n.y, n.z, dist) // i rami si aprono anche per loro: src/palchi.js
      this.sfuma(n, dist); if (n.alto && !n.giu) n.g.position.y += n.alto
      // l'ombra solo a chi è vicino: lontano non si vede e costa
      const ombra = dist < 45
      if (n.ombra !== ombra) { n.ombra = ombra; for (const o of n.maglie) o.castShadow = ombra }
      this.scie()?.segna(n, h, n.x, n.z, n.yaw, { curva: n.giu ? 0 : n.curva, frena: n.giu ? 0.7 : n.stato === 'fermo' ? 0 : n.frenata, plow: n.giu ? 0 : n.plow, tavola: n.tavola, taglia: n.bimbo ? 0.7 : 1, dist, aria: !n.g.visible || n.alto > 0 }) // la sua scia nella neve
      this.corpi.veste(n, n.stoffa ??= this.F.corporatura(n.i, n.taglia), dist, h)
      if (!n.giu && !n.tregua && dist < (n.fai === 'seduto' && n.stato === 'fermo' ? 1.15 : 1.45) && Math.abs((d.y ?? n.y) - n.y) < 1.7) colpito = n // anche in volo: dall'altezza dipende dove lo si prende (scontro-conti.js)
    }
    if (this.t > (this.dopoTorto ?? 0)) this.ultimoTorto = null
    for (const s of SEGUITE) s.passo(d.x, d.z)
    for (const n of ALTRI) { n.lascia ??= (m) => this.corpi.lascia(m); if (n.soloMedia) continue; if (n.vivo) this.corpi.veste(n, n.stoffa, Math.hypot(n.x - d.x, n.z - d.z), dt); else if (n.corpoVero) this.corpi.svesti(n) }
    this.corpi.conMedie(this.scena, ALTRI.size ? [...this.lista, ...ALTRI] : this.lista, dt); this.corpi.fine(); return colpito
  }
  /** Gli sei finito addosso davvero: lo dice scontro.js quando i corpi si toccano. Un torto per volta. */
  urtato(n) { if (n === this.ultimoTorto) return; this.ultimoTorto = n; this.dopoTorto = this.t + 6; this.torto(n, 'urtato') }
  /** Arriva qualcuno da monte? Allora si aspetta a ripartire. */
  arrivano(n) {
    const d = this.d, s = n.posto?.s ?? n.s; if (d && !d.a && (d.v ?? 0) > 2) { const dx = n.x - d.x, dz = n.z - d.z, l = Math.hypot(dx, dz); if (l < 9 + d.v * 2.4 && (dx * Math.sin(d.rotta) - dz * Math.cos(d.rotta)) / (l || 1) > 0.75) return true }
    for (const o of this.lista) if (o !== n && o.vivo && o.stato === 'scia' && !o.giu && o.qi === n.qi && !(n.gruppo && o.gruppo === n.gruppo) && !(n.classe && o.classe === n.classe) && o.s < s + 1 && s - o.s < Math.max(7, o.vc * 3)) return true; return false
  }

  /** Fermo a bordo pista: qualche parola, e al momento giusto si riparte. */
  sta(n, dt, d, dist) {
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt); n.t += dt
    if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null
    if (n.stato === 'parte') {
      const aValle = Math.atan2(n.posto?.tx ?? 0, n.posto?.tz ?? 1)
      if (n.t > 1.05 && n.t < 1.2 && !(n.fuga > 0) && (n.bada += dt) < 9 && this.arrivano(n)) n.t = 1.05 // guarda a monte: finché arriva qualcuno non si muove
      if (n.t > 1.05 && n.t < 1.2 && n.posto) { const a = uscita(this, n, n.posto.tx, n.posto.tz, n.posto.lato); if (a === null && (n.stretto_ = (n.stretto_ ?? 0) + dt) < 8 && !(n.fuga > 0)) n.t = 1.05; else { n.esce = a ?? 1.3; n.stretto_ = 0 } } // davanti c'è gente: si aspetta che si muova, o si esce di lato
      if (n.t > 1.1) { const g = n.yaw + verso(n.yaw, aValle + (n.esce ?? 0) * -(n.posto?.lato ?? 0)) * Math.min(1, dt * 3.5); if (ingombro(this, n, n.x, n.z, g) > Math.max(0, ingombro(this, n, n.x, n.z, n.yaw)) && (n.incastro = (n.incastro ?? 0) + dt) < 2.5) n.t = Math.min(n.t, 1.25); else this.posa(n, n.x, n.z, g, n.tavola ? 0.065 : 0.035) }
      if (n.t > 2.1) { // si va: dal bordo si rientra piano sulla linea delle curve
        const posto = n.posto, s = posto?.s ?? n.s, { x, z, gruppo, classe, fuga } = n
        this.libera(n); this.parte(n, n.qi, s, n.liv); if (gruppo) gruppo.linea(n); classe?.linea()
        const o = n.q.qui(s, []); Object.assign(n, { blend: 1, latoPosto: (x - o[0]) * o[3] - (z - o[1]) * o[2], scarto: n.linea, vc: 1, x, z, lasciato: posto, fuga, fuori_: posto ? { t: 2.2, v: -posto.lato * Math.tan(Math.min(1.1, n.esce ?? 0)) } : null, incastro: 0 }); this.resta(n, x, z)
        return
      }
    } else {
      this.mente.fermo(n, dt, d, dist); if (n.guardaTe > 0) n.guardaTe -= dt; else n.guardaTe = 0; if (dist < 12 && !d.a && (n.guardaTe || (tecnica(n).nervi > 0.45 && vaga(this.t * 0.8, n.i) > 0.2))) { n.guardaTe ||= 1 + 2 * Math.random(); n.sguardo += (Math.max(-1.3, Math.min(1.3, verso(n.yaw, Math.atan2(d.x - n.x, d.z - n.z)))) - n.sguardo) * Math.min(1, dt * 5) }
      if (n.verso !== null && n.verso !== undefined && n.fai !== 'seduto') { const g = verso(n.yaw, n.verso); if (Math.abs(g) > 0.03) { const y = n.yaw + Math.max(-0.9 * dt, Math.min(0.9 * dt, g)); if (ingombro(this, n, n.x, n.z, y) <= Math.max(-0.05, ingombro(this, n, n.x, n.z, n.yaw))) this.posa(n, n.x, n.z, y, n.tavola ? 0.065 : 0.035) } }
      if (n.rimessa && !n.classe && n.t > n.quanto) { n.aspettaTe = false; this.riparti(n) }
      else if (!n.gruppo && !n.classe && !n.finito && n.t > n.quanto) { const A = eAncora(this, n); if (A) { n.voglia = A.fai; n.fai = inPosa(A.fai); n.t = 0; n.quanto = A.quanto; n.aspettaTe = false; if (n.posto) this.simette(n, n.posto, n.yaw) } else { n.aspettaTe = false; this.riparti(n) } }
    }
    if (dist < 260 * qualita.ora.gente) this.muoviFermo(n, dt); if (dist < 60 && n.stato === 'fermo') this.osserva(n, dt)
  }

  /** Chi aspetta segue con la testa chi passa: chi va forte, chi salta, chi è appena caduto. Poi si stufa e guarda altro. */
  osserva(n, dt) {
    const O = n.mira_ ??= { n: null, t: 2 * Math.random(), k: 0, a: 0 }; O.t -= dt; const occupato = ['telefono', 'cartina', 'allaccia', 'spuntino'].includes(n.fai)
    if (O.t < 0) { O.n = null; O.t = (occupato ? 5 : 1.5) + 3 * Math.random(); let m = 0.5; for (const o of this.lista) { if (o === n || !o.vivo || (o.stato === 'fermo' && !o.giu) || (n.gruppo && o.gruppo === n.gruppo)) continue; const l = Math.hypot(o.x - n.x, o.z - n.z); if (l > 45 || l < 2) continue; if (Math.abs(verso(n.yaw, Math.atan2(o.x - n.x, o.z - n.z))) > 1.75) continue; const w = (0.4 + o.vc / 9 + (o.giu || o.salto ? 1.5 : 0)) * (1 - l / 50) * (0.5 + Math.random()); if (w > m) { m = w; O.n = o } } if (O.n) O.t = 1.6 + 2.4 * Math.random() }
    const o = O.n, su = o?.vivo && !n.guardaTe ? 1 : 0; if (su) O.a = Math.max(-1.35, Math.min(1.35, verso(n.yaw, Math.atan2(o.x - n.x, o.z - n.z)))); O.k += (su - O.k) * Math.min(1, dt * 4); if (O.k > 0.01) n.sguardo += (O.a - n.sguardo) * O.k
  }

  scia(n, dt, d, dist) {
    if (n.ruolo === 'allievo') return this.inFila(n, dt, d, dist)
    const [ax, az, tx, tz] = this.dove(n, n.s), x = ax, z = az
    const su = (this.altezza(x + tx, z + tz) - this.altezza(x - tx, z - tz)) / 2, discesa = Math.max(0, -su)
    let cede = n.v * gusto(n.liv, discesa), plow = n.liv === 0 ? 1 : 0, meta = 0
    if (n.fuori_) { const u = n.fuori_; u.t -= dt; if (n.blend > 0) n.latoPosto += u.v * Math.max(0.5, n.vc) * dt; if (u.t < 0 || n.blend <= 0) n.fuori_ = null }
    if (n.blend > 0 && n.stato === 'scia') n.blend = Math.max(0, n.blend - dt * Math.max(0.12, n.vc / 26))

    // la pista finisce: quella dopo, o di lato in fondo
    if (n.stato === 'scia' && !n.finito && n.q.lunga - n.s < (n.q.seguiti.length ? 5 : 50) && !(this.prosegue(n))) { if (!this.fermiPronti) { if (!this.soste || n.q.lunga - n.s < 8) return this.spegni(n) } else if (!this.soste && !n.q.fine.length) return this.spegni(n); else this.finisce(n) } // le figure di chi sta fermo arrivano un attimo dopo le altre
    // ogni tanto si decide di aspettare: un posto libero, in piano, più avanti sul proprio bordo; chi va al rifugio si ferma lì
    if (n.stato !== 'scia' || (this.soste && !n.gruppo && !n.classe && !n.serve && !(n.fuga > 0))) {
      if (n.stato === 'scia' && !n.finito) {
        const m = n.meta; if (m && m.s - n.s < Math.max(40, 12 + 1.3 * Math.abs(m.lato * n.q.mezza(m.s) - this.lat(n, n.s))) && m.s > n.s + 12 && m.presi < 3) { n.meta = null; const l = m.lato * (n.q.mezza(m.s) - 1.3), s = m.s + 1.8 * m.presi, o = n.q.qui(s, []), p = [o[0] + o[3] * l, o[1] - o[2] * l]; if (this.soste.libero?.(...p) !== false && !this.lista.some((o) => o.vivo && o.stato === 'fermo' && Math.hypot(o.x - p[0], o.z - p[1]) < 1.6) && !this.pieno({ q: n.qi, s, lat: l }, n, 2)) this.arrivaA(n, { q: n.qi, s, lato: m.lato, lat: l, tx: o[2], tz: o[3], x: p[0], z: p[1], preso: n }) }
        if ((n.decide -= dt) < 0) { n.decide = 2.2 + 4 * Math.random(); linea(this, n, d, dist) }
        const p = n.posto ? null : (this.postiDi ??= this.percorsi.map((q, i) => this.posti.filter((p) => p.q === i)))[n.qi].find((p) => !p.preso && p !== n.visto && p.s - n.s < 62 && p.s - n.s > (this.via_ = Math.max(22, 1.3 * Math.abs(p.lat - this.lat(n, n.s)))) && p.s - n.s < this.via_ + 18 && (this.solo(p) || !this.pieno(p, n)))
        if (p && n.visto !== p) {
          n.visto = p
          const V = p !== n.lasciato && siFerma(this, n, p); if (V) { n.cosa = V; n.cose = 0; const j = V.amico ? 0 : Math.random(), s = p.s + (V.amico ? -1.7 : fra(-3.5, 3.5)), lat = p.lat - p.lato * 2.1 * j * j; this.arrivaA(n, { ...p, s, lat, preso: n }) } // mai tutti nello stesso punto preciso
        }
      }
      if (n.stato === 'arriva' || n.stato === 'frena') {
        const manca = n.posto.s - n.s
        n.blend = Math.max(n.blend, liscio(0, 1, (n.s - n.da) / Math.max(1, n.posto.s - n.da - 3))); if (manca < -3) { n.stato = 'scia'; this.libera(n); return }
        cede = Math.min(cede, Math.max(0.9, Math.sqrt(Math.max(0, manca - 0.5) * 4.6)))
        if (n.liv === 0) plow = 1
        if (n.stato === 'arriva' && manca < 4.5) { n.stato = 'frena'; n.t = 0 }
        if (n.stato === 'frena') { n.t += dt; meta = liscio(0, 0.8, n.t) }
        if (n.stato === 'frena' && (manca < 0.6 || (n.t > 1.6 && n.vc < 0.4) || n.t > 4.5)) { // fermo: ci si gira verso la pista
          const p = n.posto, yaw = n.tavola ? Math.atan2(p.tx, p.tz) : Math.atan2(-p.tz * p.lato, p.tx * p.lato)
          const aspetta = n.finito, C = n.cosa; n.cosa = null; n.voglia = C?.fai ?? null; const fai = n.gruppo || n.classe ? 'chiacchiera' : C ? inPosa(C.fai) : aspetta ? 'guarda' : Math.random() < (n.tavola ? 0.65 : n.liv === 0 ? 0.35 : 0) ? 'seduto' : uno(['guarda', 'riposa', 'riposa', 'allaccia'])
          this.fermati(n, x, z, yaw, fai, p.lato * (tecnica(n).goffo ? -1 : 1) > 0 ? FERMO.frenaD : FERMO.frenaS); n.scarto = 0
          n.lato = p.lato; n.testa = p.lato; n.quanto = C?.quanto ?? (n.scopo === 'rifugio' ? fra(25, 70) : fra(7, 24)); n.scopo = null; n.aspettaTe = C?.fai === 'aspetta'; if (C?.amico) this.compagnie.incontra(C.amico, n); else if (!n.gruppo && !n.classe) this.simette(n, p, yaw)
          return
        }
      }
    }
    if (n.conTe > 0) { n.conTe -= dt; if (n.stato === 'scia') cede = Math.min(cede, n.passoTuo) } // poco avanti a chi gioca non si scappa via
    cede = passoSolitario(n, this, d, dt, cede)
    const m = momento(n, this), I = istante(n, dt, m, dist); if (n.stato === 'scia' && !n.classe) cede *= I.passo; if (n.stato === 'scia') cede *= terreno(this, n, dt, dist); if (n.ferma_ > 0) { n.ferma_ -= dt; cede = Math.min(cede, 0.6) } // la sua tecnica, la fatica, gli sbagli
    if (n.gruppo && n.stato === 'scia') cede = n.gruppo.passo(n, cede); if (n.fuga > 0) { n.fuga -= dt; cede = Math.max(cede, n.v * 1.35) }
    // ognuno guarda, prevede e decide a modo suo: si scansa, frena, sorpassa, saluta, o si impappina
    const E = n.sbaglio_; if (E) { E.grave ??= this.soccorsi.grave(n, dist, discesa); if (E.grave && E.t > 0.55 * E.dura && dist > 5) { n.x = x; n.z = z; n.yaw ??= Math.atan2(tx, tz); n.sbaglio_ = n.sbilico = null; this.mente.cade(n, tx, tz, dist, E.nome); return } } // questo non lo riprende
    n.x = x; n.z = z; n.yaw ??= Math.atan2(tx, tz); const T = this.mente.pensa(n, dt, d, dist, tx, tz, this.lat(n, n.s), cede)
    if (!T) return // è caduto da solo
    if (n.gruppo?.lezione && n.stato === 'scia') plow = n.gruppo.lezione.spazzaneve(n, plow)
    cede = T.cede; plow = Math.max(plow, T.plow)
    if (n.di !== n.v) { n.di = n.v; n.vc = Math.min(n.v, n.vc + 6) } // chi gli cambia il passo da fuori (le prove delle palle di neve) lo vede subito
    velocita(n, dt, cede, -su, m.storta * (1 - n.blend), m.gira * (1 - n.blend), n.basso + I.uovo, n.fuga > 0 ? 1 : 0) // pendio, neve, aria e lamine: src/fisica-sci.js
    { // chi va a fermarsi al bordo taglia in diagonale: più è di traverso, meno scende
      let t = n.classe ? 0 : m.storta * (1 - n.blend); if (n.stato === 'arriva' || n.stato === 'frena') { const D = Math.max(1, n.posto.s - n.da - 3), u = Math.min(1, Math.max(0, (n.s - n.da) / D)); if (n.blend < 1) t += (n.latoPosto - (this.lat(n, n.s) - n.latoPosto * n.blend) / (1 - n.blend)) * 6 * u * (1 - u) / D }
      n.s += n.vc * (n.classe ? 1 / Math.sqrt(1 + t * t) : avanza(n, dt, t)) * dt
    }
    n.torna = Math.min(1, n.contatto > 0 ? 0 : (n.torna ?? 1) + dt * 1.6); if (n.contatto > 0) n.contatto -= dt; else if (n.ox || n.oz) { const l = Math.hypot(n.ox, n.oz), k = l < 0.004 ? 0 : Math.max(0, 1 - Math.min(l * 3, 1 + n.vc * 0.35 + 0.6 * l) * n.torna * dt / l); n.ox *= k; n.oz *= k }
    // La posizione visibile è alla fine di questo passo. Ripetere quella
    // iniziale faceva percorrere in un quadro breve i metri del quadro lungo.
    n.s = Math.min(n.s, n.q.lunga - 2)
    // anche lo spostamento verso il bordo: col posto di prima, a tempi irregolari, chi andava a fermarsi saltellava di 10–17 cm
    if ((n.stato === 'arriva' || n.stato === 'frena') && n.posto) n.blend = Math.max(n.blend, liscio(0, 1, (n.s - n.da) / Math.max(1, n.posto.s - n.da - 3)))
    const posto = this.dove(n, n.s), qx = posto[0] - x, qz = posto[1] - z, D = Math.hypot(qx, qz), M = 3 * n.vc * dt + .12
    if (D > M && D < 30) { // anche vicino a un gomito della pista
      const dx = qx * (1 - M / D), dz = qz * (1 - M / D)
      n.ox = (n.ox || 0) - dx; n.oz = (n.oz || 0) - dz
      posto[0] -= dx; posto[1] -= dz
    }
    n.vero = n.vc
    const [bx, bz] = this.dove(n, n.s + 1.2)
    let yaw = Math.atan2(bx - x, bz - z) + T.devia + n.gira
    if (n.daYaw != null) { n.resto = verso(yaw, n.daYaw); n.daYaw = null }
    if (n.resto) { yaw += n.resto; n.resto *= 1 - Math.min(1, dt * 2.5); if (Math.abs(n.resto) < 0.01) n.resto = 0 }
    // la curva va con la curvatura della traiettoria (il seno): piena all'apice, piatta al cambio di spigolo
    const X = tecnica(n), resta = 1 - n.blend, fase = n.fase_ = momento(n, this).fase; n.forza = (n.forza ?? 0) + (Math.min(1, m.forza * n.vc * [0.16, 0.2, 0.24][n.liv]) * (1 - n.blend * 0.8) - (n.forza ?? 0)) * Math.min(1, dt * 5); const forza = n.forza
    const piega = Math.max(-1.1, Math.min(1.1, Math.sin(fase + X.anticipo) * forza * Math.min(1, n.vc / 3) + T.curva)), curva = n.piega_ = n.piega_ == null || dt > 0.2 ? piega : n.piega_ + Math.max(-dt * 4.2, Math.min(dt * 4.2, (piega - n.piega_) * Math.min(1, dt * 11))) // un corpo ci mette mezzo secondo a passare da una lamina all'altra
    // gli sci non puntano sempre dove si va: chi derapa li tiene più di traverso, chi scende sui talloni di traverso del tutto
    yaw += (I.gira - (X.derapa * (1 + 1.4 * (n.gelo ?? 0)) + 0.14 * (n.gelo ?? 0)) * Math.sin(fase - 0.55) * Math.min(1, forza * 1.6)) * resta * Math.min(1, n.vc / 2.5) + (X.foglia ? X.foglia * (X.goffo ? -1 : 1) * (1.05 + 0.3 * Math.cos(fase)) * resta * (1 - meta) : 0)
    n.gira_ = n.gira_ === undefined || n.vera == null ? yaw : n.gira_ + verso(n.gira_, yaw) * Math.min(1, dt * 14); n.vera = 1; yaw = n.gira_
    if (meta && n.liv > 0 && !n.tavola) { // l'arresto: sci di traverso, lamine nella neve, piegati indietro
      const p = n.posto, alCentro = Math.atan2(-p.tz * p.lato, p.tx * p.lato)
      yaw += verso(yaw, alCentro) * meta * 0.92
    }
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt)
    this.posa(n, posto[0], posto[1], yaw, .03)
    n.curva = curva * (1 - meta); n.frenata = meta; n.plow = plow
    this.mossa(n, dist, { curva, plow, meta, forza, fase, discesa, yaw, tx, tz, uovoPiu: I.uovo, braccia: I.braccia })
  }

  /** Un allievo: segue la traccia del maestro (scuola-sci.js). */
  inFila(n, dt, d, dist) {
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt); if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null; const K = n.classe; if (!K) return this.spegni(n); const o = raduna(K, n, dt, d, this.t, [chiArriva(d)]); if (!o) return
    const m = K.maestro; n.sguardo += ((dist < 16 && Math.sin(this.t * 0.6 + n.i * 2) > 0.5 ? Math.max(-1.2, Math.min(1.2, verso(o.yaw, Math.atan2(d.x - o.x, d.z - o.z)))) : m.stato === 'fermo' && n.vc < 1 ? Math.max(-1.2, Math.min(1.2, verso(o.yaw, Math.atan2(m.x - o.x, m.z - o.z)))) : 0) - n.sguardo) * Math.min(1, dt * 4)
    this.posa(n, o.x, o.z, o.yaw, 0.03); n.curva = o.curva; n.frenata = 0; n.plow = o.plow; n.vs = 0; this.mossa(n, dist, { curva: o.curva, plow: o.plow, meta: 0, forza: 0.6, fase: 0, discesa: 0.15, yaw: o.yaw, tx: Math.sin(o.yaw), tz: Math.cos(o.yaw), guida: o.curva * 0.6 })
  }

  /** La posa di chi scia, dalla curva che sta facendo. */
  mossa(n, dist, { curva, plow, meta, forza, fase, discesa, yaw, tx, tz, uovoPiu = 0, braccia = 0, guida }) {
    if (dist < 260 * qualita.ora.gente) {
      const resta = 1 - meta, altro = {}, X = tecnica(n), spalle = -(guida ?? Math.sin(fase + 0.95) * Math.min(1, forza * 1.4)) * Math.min(1, n.vc / 3) * resta /* + = verso destra, come busD */, gira = Math.sin(2 * fase), specchio = X.goffo ? -1 : 1
      let c = curva, punta = 0, uovo = n.basso * (n.liv === 2 ? liscio(0.3, 0.12, discesa) : 1)
      if (n.tavola) { // la tavola: punte a destra, talloni a sinistra, si distende nel cambio
        c = curva * resta * X.pende * specchio; if (X.foglia) c = -(0.42 + 0.2 * Math.sin(fase + 1)) * X.foglia * resta // giù sui talloni
        else if (X.nome === 'lamina') { altro.condD = Math.max(0, c); altro.condS = Math.max(0, -c); c = 0 }
        altro.alto = (1 - Math.abs(curva)) ** 2 * 0.5 * X.molleggio * resta
      } else if (n.liv === 0) { // il principiante: a spazzaneve, col peso su uno sci per volta
        c = 0; const p = X.pende, k = 1 - X.chiude * Math.max(0, -gira) * Math.min(1, n.vc / 4); altro.plowD = Math.max(0, curva) * resta * p; altro.plowS = Math.max(0, -curva) * resta * p; plow = Math.max(0, plow * k - Math.abs(curva) * resta * p)
        altro.busD = Math.max(0, spalle * 0.5); altro.busS = Math.max(0, -spalle * 0.5) // chi impara gira con le spalle, e gli sci gli vanno dietro
      } else {
        c = curva * resta * X.pende; if (X.apre) plow = Math.max(plow, X.apre * Math.max(0, gira) * resta * Math.min(1, n.vc / 3)) // la cristiania: apre, gira, richiude
        if (X.nome === 'condotta' || (n.liv === 2 && X.nome !== 'derapata')) { altro.condD = Math.max(0, c); altro.condS = Math.max(0, -c); c = 0 }
        altro.alto = (1 - Math.abs(curva) / Math.max(0.3, forza)) ** 2 * (n.liv === 2 ? 0.45 : 0.75) * resta * forza * X.molleggio
        // le spalle restano a valle mentre gli sci girano
        const devia = verso(Math.atan2(tx, tz), yaw), busto = Math.max(-1.7, Math.min(1.7, Math.max(-1, Math.min(1, devia / 0.6)) * X.separa * resta + spalle * (0.26 + 0.04 * n.liv))) // e guardano già alla curva dopo, mezzo secondo prima dei piedi
        altro.busD = Math.max(0, busto); altro.busS = Math.max(0, -busto)
        // il bastone si pianta un attimo prima di cambiare, dalla parte della curva che viene
        const f = fase + 0.4 + X.anticipo * 0.6
        const vicino = 1 - Math.abs(Math.sin(f)) / 0.45; if (vicino <= 0) n.pianta_ = null; else n.pianta_ ??= X.pianta > 0.05 && caso(X.seme * 7.7 + n.curve * 2.39) < 0.55 + 0.6 * X.pianta ? 1 : 0 // a ogni cambio decide: chi lo fa di mestiere sempre, gli altri qualche volta lo saltano
        punta = Math.max(0, vicino) * Math.sign(Math.cos(f)) * resta * n.pianta_ * Math.min(1, forza * 4) * Math.min(1, n.vc / 3) * Math.max(0.7, Math.min(1.1, X.pianta))
      }
      if (n.spinta && !n.tavola) { const g = Math.sin(this.t * 7 + n.i); altro.condD = Math.max(altro.condD ?? 0, g * 0.5 * n.spinta); altro.condS = Math.max(altro.condS ?? 0, -g * 0.5 * n.spinta); uovo *= 1 - n.spinta } // a passo di pattinaggio, per prendere velocità
      if (n.aiuta > 0 && n.vc < 2 && n.liv > 0) { if (n.vc > 0.35) n.quieto_ = null; const q = n.vc > 0.35 ? 0 : Math.min(1, (this.t - (n.quieto_ ??= this.t)) * 1.1); altro.frenaD = Math.max(0, 1 - n.vc / 2) * (1 - 0.85 * liscio(0, 1, q)); if (!n.tavola) plow = Math.max(plow, 0.55 * liscio(0, 1, q)) } // fermo accanto a chi è caduto: si raddrizza, sci a punta
      uovo = Math.max(0, uovo * (0.55 + 5 * Math.max(0, X.basso)) * (1 - 0.4 * (n.stanco ?? 0))) + uovoPiu; if (n.molla) uovo = Math.max(uovo, n.molla)
      if (braccia && !n.corpoVero && !conMani(n)) { const a = 0.5 + 0.5 * vaga(this.t * 6, X.seme); altro.protesta = 0.45 * braccia * a; altro.protestaB = 0.45 * braccia * (1 - a) }
      gestoLontano(n, dist, this.corpi.Q.entra, this.t, altro)
      if (meta) { const p = n.posto; altro[p.lato * specchio > 0 ? 'frenaD' : 'frenaS'] = meta; uovo = 0; punta = 0; plow = n.liv === 0 ? plow : 0 }
      this.muovi(n, c, punta, plow, uovo, altro)
    }
  }

  /** Centrato: si sbilancia, scivola, si rialza, protesta, e poi torna a fare quello che faceva. */
  caduto(n, dt, d) {
    if (n.daSolo && n.siede > 0 && n.giu > 2.02) n.siede -= dt; else n.giu += dt * (n.daSolo && n.giu > 1.6 ? n.fiacca ?? 1 : 1) // chi è caduto da solo resta un momento seduto nella neve, e si tira su coi suoi tempi
    let yaw = n.yawGiu; if (n.resta && n.giu > 1.7 && this.soccorsi.prende(n)) return // questa volta non si rialza da solo
    const C = n.cade ?? CADUTE.mulinello, resta = 1 - n.giu / C.dura
    if (resta > 0) {
      // Proietta il peso sulla neve finché c'è scorrimento. Non far
      // ripartire chi si è già fermato o ha perso solo l'equilibrio.
      if (Math.hypot(n.fx,n.fz) * resta ** 2 > .3) {
        const gx = this.altezza(n.x+.5,n.z) - this.altezza(n.x-.5,n.z)
        const gz = this.altezza(n.x,n.z+.5) - this.altezza(n.x,n.z-.5)
        const g = 9.81 * dt / (1 + gx*gx + gz*gz)
        n.fx -= gx*g; n.fz -= gz*g
      }
      const via = C.via * (1 + 0.9 * (n.gelo ?? 0)) * resta ** 2 * dt
      n.x += n.fx * via; n.z += n.fz * via
    }
    const x = n.x, z = n.z
    const r = rotoloPersona(n, n.giu, dt, C.rotoli ?? 0, x, z)
    // Torsione limitata dalla strada percorsa. Si gira a guardarti
    // partendo dalla posizione finale, senza scatto quando si rialza.
    yaw += n.lato * Math.min(1.45, C.giri * 1.4) * (1 - Math.exp(-r.metri / 1.3))
    if (n.daSolo && n.giu >= 2.6 && n.giu < 3.1) { if (!n.protesta && n.giu > 2.8) { n.protesta = 1; this.mente.rialzato(n) } }
    else if (!n.daSolo && n.giu >= 2.6 && n.giu < 8.5) { // di nuovo in piedi: ti guarda e protesta
      const a = Math.atan2(d.x - x, d.z - z); yaw += verso(yaw, a) * liscio(2.6, 3.1, n.giu)
      if (!n.protesta && n.giu > 2.8) { n.protesta = 1; this.mente.rialzato(n) }
    } else if (n.giu >= 2.6) {
      const solo = n.daSolo; n.giu = 0; n.protesta = 0; n.siede = 0; n.daSolo = null; n.motivoSolo = null; if (!n.diverbio) n.soccorso = null; n.vs = 0; n.vc = Math.min(n.vc ?? 0, 1.5); n.corpo.scale.x = 1; n.tregua = 3; if (n.classe && n.ruolo === 'allievo') { n.daYaw = null; return }
      if (n.prima) { this.fermati(n, x, z, n.yaw, n.prima); n.verso = n.yawGiu; n.prima = null }
      else if (solo && n.stato === 'scia' && this.fermiPronti && this.soste && !n.classe && !n.serve && !n.finito) this.inPiedi(n, n.diverbio ? 1e9 : fra(2.2, 5.5), n.diverbio ? 'discute' : 'rialzato') // si toglie la neve di dosso, guarda a monte e va
      else if (n.stato === 'scia') { n.blend = 0; const [ax, az, tx, tz] = this.dove(n, n.s); n.scarto += (x - ax) * tz - (z - az) * tx; n.s = Math.max(1, n.s + (x - ax) * tx + (z - az) * tz); this.resta(n, x, z); n.daYaw = n.yaw } // riparte da dove è finito, girandosi con calma
      return
    }
    this.posa(n, x, z, yaw, 0.03)
    if (C.rotoli) posaRotolo(n.corpo, r, n.lato, .03)
    this.muovi(n, 0)
  }

  /** Come cade: spinto da dietro va in avanti, preso da davanti finisce di schiena, di lato gira o rotola; mai come gli ultimi due. */
  comeCade(n, spinta, v, causa = null) {
    const c = Math.cos(verso(n.yaw ?? 0, spinta)), P = c > 0.5 ? ['faccia', 'rotola', 'mulinello'] : c < -0.5 ? ['schiena', 'trottola', 'mulinello'] : ['mulinello', 'rotola', 'trottola', 'schiena'], S = { lamina: ['faccia', 'rotola', 'mulinello'], scivola: ['schiena', 'mulinello', 'trottola'], dietro: ['schiena', 'trottola', 'rotola'] }[causa] ?? P
    const L = S.filter((k) => !ultime.includes(k) && (v > 2 || k !== 'trottola')), k = uno(L.length ? L : Object.keys(CADUTE).filter((k) => k !== ultime.at(-1))); ultime = [ultime.at(-1), k]; return CADUTE[k]
  }

  /** Caduta della sagoma. Parte dal punto di contatto, si separa scivolando. */
  butta(n, lato, x, z) {
    n.azione = null; Object.assign(n, { daSolo: null, gesto: null, salto: null, alto: 0, gira: 0, molla: 0, vs: 0, as: 0, aiuta: 0 })
    const dx = n.x - x, dz = n.z - z, l = Math.hypot(dx, dz)
    const fermo = n.stato === 'fermo' || n.stato === 'parte', yaw = n.yaw ?? 0, v = fermo ? 0.6 : (n.vc ?? n.v) * 0.5
    const ux = l ? dx / l : lato * Math.cos(yaw), uz = l ? dz / l : -lato * Math.sin(yaw)
    n.prima = fermo ? n.fai : null
    if (n.stato === 'arriva' || n.stato === 'frena') { this.libera(n); n.stato = 'scia' }
    this.vestiForma(n, 'scia')
    const fx = fermo ? ux * v : Math.sin(yaw) * v, fz = fermo ? uz * v : Math.cos(yaw) * v
    // Se mancano le pose di panico, l'origine è ricavata da una velocità
    // e può essere lontana molti metri. Non spostare mai il corpo all'indietro
    // per portarlo a 2,4 m. Conserva la corsa trasversale e spingi lungo l'urto.
    // ruzzola() indica esattamente 2,4 m e assegna poi la sua spinta.
    const separa = l < 2.4 ? (2.4 - l) * 3 : l - 2.4
    const impulso = separa < 1e-6 ? 0 : Math.max(0, Math.min(5, separa) - fx * ux - fz * uz)
    n.yawGiu = yaw
    n.fx = fx + impulso * ux; n.fz = fz + impulso * uz
    n.giu = .001; n.lato = lato
    n.cade = this.comeCade(n, Math.atan2(ux, uz), Math.hypot(n.fx, n.fz))
    n.protesta = 0; n.corpo.scale.x = lato; n.motivoSolo = null; n.aiutaA = null
  }
  togli() { for (const f of this.fili) f(); this.pattuglia.togli(); this.corpi.togli(); for (const n of this.lista) { this.scena.remove(n.g); n.maglie[0].material.dispose() } this.lista = []; this.pronti = false; this.F = null; this.chiusa = true }
}
