// Chi ha la chioma da vicino, e quando. Va con la testa vera (visi-vicini.js): stessa gente, stesse proposte, stesso operaio.
// Fino a PIENA metri la chioma intera, per due teste al massimo; poi quella leggera, un terzo dei triangoli; più in là restano i capelli cuciti nel corpo.
// Il cambio non ha scatti: la nuova entra a grana fine sopra quella di prima, e solo quando c'è tutta quella di prima esce. Finché l'operaio o la scheda non hanno finito non cambia niente.
import * as K from './persone-corpo.js'
import { CHIOME } from './capelli.js'
import { ChiomaVicina, preparaChiome, tinteDi } from './chioma-vicina.js'
import { disegnabile } from './guardia.js'
import { chiomaFuori } from './sarto-fuori.js'
import { senzaChioma } from './ordine-triangoli.js'

/** quante: chiome in tutto; fino: da qui in qua si vede (m); intere e piena: quante e da dove quelle con tutti i triangoli. */
export const VICINE = { ultra: { quante: 6, fino: 5, intere: 2, piena: 2.5 }, alta: { quante: 4, fino: 5, intere: 2, piena: 2.5 }, media: { quante: 2, fino: 3.4, intere: 0, piena: 0 }, leggera: { quante: 0 } }
export const PROVA_C = { spente: true, solo: null } // spente finché non se ne sono misurati i millesimi e visti i passaggi in partita (prove/spigolo-chiome-partita.mjs le accende): così non si carica e non si prepara niente. Per le prove, solo: 'poca' o 'intera', sempre quella
const PASSA = .28, GENTE = new Map(); let provino = null, pronte = false, caldo = false, chiede = false
/** Il taglio di chi può averla: donne grandi a testa scoperta. Torna null per gli altri. */
export function taglioVicino(spec) {
  if (!spec?.donna || spec.bambino || spec.coperta || spec.lana) return null
  const c = spec.capi.find((x) => x.posto === K.POSTO.capelli && CHIOME.includes(x.n)); return c && !c.lana && c.n !== 'corona' ? c : null
}
/** I punti della stoffa (e delle spalle nude), senza testa, mani e capelli: è quello su cui le ciocche si appoggiano. */
export function stoffa(g) {
  const P = g.attributes.position.array, C = g.attributes.chi.array, D = K.DISEGNO, o = new Float32Array(P.length); let n = 0
  for (let i = 0, q = 0; i < P.length; i += 3, q += 4) { const y = P[i + 1], d = C[q + 3] % 32; if (y < 1 || y > 1.66 || d === D.testa || d === D.ciocche || d === D.capelli || d === D.mani) continue; o[n++] = P[i]; o[n++] = y; o[n++] = P[i + 2] }
  return o.slice(0, n)
}
class Chioma {
  constructor(q, capo) { this.q = q; this.capo = capo; this.poca = null; this.intera = null; this.e = { poca: 0, intera: 0 }; this.rasa = false; this.rotta = {} }
  chiedi(che, testa) {
    const { spec, maglie, maglia, riga } = this.q, g = (maglie?.[0] ?? maglia).geometry; chiede = true
    chiomaFuori({ testa, vestito: stoffa(g), forma: numeri(spec.forma), taglio: this.capo.n, seme: (this.capo.seme ?? 0) % 6 /* come i capelli cuciti: stesse ciocche */, poca: che === 'poca' }).then((z) => {
      chiede = false; if (!z) { this.rotta[che] = true; return } if (this.via_) return; const c = this[che] = new ChiomaVicina(z, riga, tinteDi(spec)); c.mostra(riga, 0) })
  }
  /** I capelli cuciti, in tutte le maglie del corpo: quando una prende il posto dell'altra non se ne accorge nessuno. */
  copre(si) { let fatto = false; for (const m of this.q.maglie ?? [this.q.maglia]) if (m) fatto = senzaChioma(m.geometry, si) || fatto; this.rasa = si && fatto }
  passo(dt, vuole) { // vuole: 'intera', 'poca' o null
    const { q, e } = this, su = (n, si) => { e[n] = Math.min(1, Math.max(0, e[n] + (si ? dt : -dt) / PASSA)) }, k = q.maglia.geometry.attributes.chi, sua = !k?.array?.length || k.getY(0) === q.riga
    const c = vuole && this[vuole] ? vuole : vuole && this.poca ? 'poca' : vuole && this.intera ? 'intera' : null, altra = c === 'intera' ? 'poca' : 'intera'
    if (!sua) { e.poca = e.intera = 0; this.copre(false) } // il corpo è già di un altro
    else if (c) { su(c, true); if (e[c] >= 1) { this.copre(true); su(altra, false) } }
    else { if (this.rasa) this.copre(false); su('poca', false); su('intera', false) }
    for (const n of ['poca', 'intera']) { const x = this[n]; if (!x) continue; if (x.o.parent !== q.maglia) q.maglia.add(x.o); x.mostra(q.riga, e[n]) }
  }
  get spenta() { return !this.e.poca && !this.e.intera }
  lascia(che) { for (const n of che ? [che] : ['poca', 'intera']) { this[n]?.via(); this[n] = null; this.e[n] = 0 } if (!che) { this.via_ = true; if (this.rasa) this.copre(false) } }
}
const numeri = (f) => JSON.parse(JSON.stringify(f)) // la corporatura è fatta di numeri: qualunque altra cosa non viaggia
/** Una volta per quadro. L: le proposte di visi-vicini.js, dalla più vicina; testaDi(chi): i punti della testa vera di quella persona, o null finché non è cucita. */
export function passoChiome(L, dt, livello, testaDi) {
  const Q = VICINE[livello] ?? VICINE.alta; if ((!Q.quante || PROVA_C.spente) && !GENTE.size) return
  if (!provino) { if (Q.quante && !pronte && L.some((q) => q.dist < Q.fino * 3 && taglioVicino(q.spec))) { pronte = true; preparaChiome().then(() => { provino = ChiomaVicina.provino() }, (e) => console.warn('[chiome]', e)) } return }
  if (!caldo && !(caldo = disegnabile(provino.o))) return // la scheda prepara il programma con calma: intanto restano i capelli cuciti
  let n = 0, intere = 0; for (const c of GENTE.values()) c.tiene = false
  if (!PROVA_C.spente) for (const q of L) {
    if (n >= Q.quante || q.dist > Q.fino * 1.7) break; let c = GENTE.get(q.chi); const capo = taglioVicino(q.spec); if (!capo || c && c.capo.n !== capo.n) continue; n++ // un cappuccio tirato su o un taglio nuovo: chi l'aveva la perde
    if (!c) { const t = testaDi(q.chi); if (!t) continue; GENTE.set(q.chi, c = new Chioma(q, capo)) } c.q = q
    c.tiene = true; const vista = c.vuole, posto = intere < Q.intere, dentro = q.qui !== false && q.dist < Q.fino * (vista ? 1.1 : 1), piena = posto && dentro && q.dist < Q.piena * (vista === 'intera' ? 1.12 : 1); if (piena) intere++
    c.vuole = PROVA_C.solo && dentro ? PROVA_C.solo : piena ? 'intera' : dentro ? 'poca' : null
    if (!chiede) { const t = () => testaDi(q.chi), presto = PROVA_C.solo === 'intera' || Q.intere && n <= Q.intere && q.dist < Q.piena * 1.8, che = !c.poca && !c.rotta.poca ? 'poca' : presto && !c.intera && !c.rotta.intera ? 'intera' : null, p = che && t(); if (p) c.chiedi(che, p) }
    if (c.intera && !c.e.intera && q.dist > Q.piena * 2.4) c.lascia('intera') // si è allontanata: la pesante si butta, la leggera resta
  }
  for (const [chi, c] of GENTE) { if (c.tiene) { c.passo(dt, c.vuole); continue } const qui = L.includes(c.q); c.vuole = null; if (qui && !c.spenta) c.passo(dt, null); else { c.lascia(); GENTE.delete(chi) } }
}
/** Per le prove. */
export const persone = () => GENTE
export const chiome = () => [...GENTE.values()].map((c) => ({ chi: c.q.chi, dist: c.q.dist, taglio: c.capo.n, poca: c.poca?.triangoli, intera: c.intera?.triangoli, e: { ...c.e }, rasa: c.rasa }))
