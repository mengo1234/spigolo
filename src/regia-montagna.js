// La regia degli eventi della montagna: uno per volta, mai lo stesso due volte di fila né nello stesso posto, e fra uno e l'altro silenzio vero.
// Sceglie per zona, ora e tempo che fa. Fuori da Scuola, giro dimostrativo, primi passi e gare; se comincia una scena d'altri, aspetta.
// Un evento è { id, peso, riposo, adatto(k), inizia(k), passo(dt, k), disegna?(dt, camera, k), attivo, chiudi(), salva?(), riprendi?(q) }.
import { vivo } from './vivo.js'
import { ARIA_VIVA } from './spruzzi.js'
import { VENTO } from './vento.js'
import { Aereo } from './aereo-evento.js'
import { Luoghi } from './aereo-luogo.js'
import { ScenaAereo } from './aereo-scena.js'
import { Mani, accanto } from './montagna-mani.js'
import { Marmotta } from './montagna-marmotta.js'
import { apriOfficina } from './aereo-officina.js'
import { Lanterne } from './montagna-lanterne.js'
import { Vassoi } from './montagna-vassoi.js'
import { Atterraggio } from './montagna-atterraggio.js'
import { Mongolfiera } from './montagna-mongolfiera.js'
import { Nuvole } from './montagna-neve.js'
import { Vie } from './montagna-vie.js'
import { Tunnel } from './tunnel-ghiaccio.js'
import './tunnel-cuccioli.js'
import { MammutBosco } from './mammut-bosco.js'
import { YetiPiccoli } from './yeti-piccoli.js'
import { limita } from './aereo-volo.js'
import { Parapendio } from './parapendio.js'

export const RITMO = { primo: [70, 130], silenzio: [150, 300], riprova: 14, lontano: 380, ricorda: 2 } // secondi prima del primo evento · di quiete fra l'uno e l'altro · per riprovare se qui non si può · metri dallo stesso evento di prima · quanti ultimi non si ripetono
const AVVISI = { visto: 'Un pacco dal cielo!', festa: 'Lampade e musica per la festa!', indizio: 'C’è un biglietto', comica: 'Una scatola in una scatola…', precisione: 'Fermati nel centro!' }

/** Chi decide quando: solo tempo, posto e dadi. Le prove lo fanno girare senza montagna. */
export class Regia {
  constructor(eventi, caso = Math.random) { this.eventi = eventi; this.caso = caso; this.ora = null; this.t = 0; this.storia = []; this.riposi = {}; this.quiete = this.fra(RITMO.primo); this.conto = {} }
  fra([a, b]) { return a + (b - a) * this.caso() }
  /** k: { d, ora, tempo, notte, zona, puo }. puo: nessuna scena d'altri. Torna l'evento appena partito. */
  passo(dt, k) {
    this.t += dt; if (this.ora) { if (this.ora.attivo) return null; this.ora = null; this.quiete = this.fra(RITMO.silenzio) }
    if (!k.puo) { this.quiete = Math.max(this.quiete, 8); return null } // dopo una scena d'altri non si attacca subito
    if ((this.quiete -= dt) > 0) return null
    const ultimi = this.storia.slice(-RITMO.ricorda).map((q) => q.id), L = this.eventi.filter((e) => !ultimi.includes(e.id) && !(this.riposi[e.id] > this.t) && !this.storia.some((q) => q.id === e.id && this.t - q.t < 2400 && Math.hypot(q.x - k.d.x, q.z - k.d.z) < RITMO.lontano) && e.adatto(k))
    while (L.length) { let r = this.caso() * L.reduce((s, e) => s + e.peso, 0), i = 0; while (i < L.length - 1 && (r -= L[i].peso) > 0) i++; const [e] = L.splice(i, 1); if (e.inizia(k)) { this.parte(e, k.d); return e } }
    this.quiete = RITMO.riprova; return null
  }
  parte(e, d) { this.ora = e; this.storia.push({ id: e.id, x: d.x, z: d.z, t: this.t }); if (this.storia.length > 12) this.storia.shift(); this.riposi[e.id] = this.t + e.riposo; this.conto[e.id] = (this.conto[e.id] ?? 0) + 1 }
  /** Un evento ne può chiamare un altro (la festa del pacco e la marmotta che scappa): salta la coda ma non il silenzio breve. */
  chiama(id, fra = 25) { delete this.riposi[id]; this.quiete = Math.min(this.quiete, fra); this.storia = this.storia.filter((q) => q.id !== id); const e = this.eventi.find((q) => q.id === id); if (e) e.chiamato = true }
  azzera() { for (const e of this.eventi) e.chiudi(); this.ora = null; this.quiete = this.fra(RITMO.primo) }
}

/** L'aereo come evento della regia. Finisce quando la cassa è aperta o il lancio è saltato: le tracce restano ma non occupano la scena. */
class EventoAereo {
  constructor(R) { this.R = R; this.id = 'aereo'; this.peso = 3; this.riposo = 1100; const { M } = R; this.luoghi = new Luoghi(M, (x, z, r) => R.occupa(x, z, r)); this.lavoro = this.luoghi.cerca(); this.fatti = []
    this.E = new Aereo({ M, luoghi: this.luoghi, soffio: (x, z, h) => R.soffio(x, z, h), quota: (x, z) => M.altezza(x, z), caso: R.caso, manda: (t, d) => R.manda(t, d), gente: (...q) => R.gente(...q) }); this.scena = new ScenaAereo({ scena: R.scena, M, quota: (x, z) => M.altezza(x, z), polvere: R.polvere, neve: R.neve }) }
  /** Le radure si cercano un millesimo per fotogramma, appena si entra. */
  prepara() { if (this.luoghi.finito) return true; const da = performance.now(); while (performance.now() - da < 1) if (this.lavoro.next().done) break; return this.luoghi.finito }
  get attivo() { return this.E.attivo || (this.E.vola && !this.E.rinuncia && this.E.s < 600) || (this.E.stato === 'aperto' && this.E.t < 30) }
  adatto(k) { return this.luoghi.finito && k.notte < 0.25 && k.ora > 7.5 && k.ora < 16.9 && !['nevicata', 'bufera', 'nebbia'].includes(k.tempo) && k.zona !== 'paese' && !this.E.pacco }
  inizia(k) { const si = this.E.avvia(k.d, { tempo: k.tempo, notte: k.notte, scarta: this.fatti.slice(-2), futuro: this.R.futuro(k.d) }); if (si) this.fatti.push(this.E.contenuto); return si }
  passo(dt, k) { this.E.passo(dt, k.d, k.interagisce) }
  disegna(dt, camera) { this.scena.passo(dt, this.E, camera) }
  chiudi() { this.E.azzera(); this.scena.azzera() }
  salva() { return { tracce: this.E.salva(), fatti: this.fatti.slice(-3) } }
  riprendi(q) { this.fatti = (Array.isArray(q?.fatti) ? q.fatti : []).filter((c) => typeof c === 'string').slice(-3); this.E.riprendi(q?.tracce) }
}

/** Il legno più un palmo: chi si ferma di fianco non ci sbatte, chi arriva dritto sì. */
const nellaCassa = (p, x, z) => { const c = Math.cos(p.giro ?? 0), s = Math.sin(p.giro ?? 0), a = x - p.x, b = z - p.z; return Math.abs(a * c - b * s) < 0.84 && Math.abs(a * s + b * c) < 0.72 }
export class RegiaMontagna {
  /** W: le Stranezze, che danno il passo e gli attrezzi (polvere, indizi, record). */
  constructor(W, { caso = Math.random } = {}) { apriOfficina();
    Object.assign(this, { W, M: W.M, scena: W.scena, polvere: W.polvere, caso, S: null, A: null, G: null, k: {}, vie: new Vie(W.M), neve: new Nuvole(W.scena, W.M) }); this.aereo = new EventoAereo(this); this.marmotta = new Marmotta(this); this.lanterne = new Lanterne(this); this.vassoi = new Vassoi(this); this.atterraggio = new Atterraggio(this); this.mongolfiera = new Mongolfiera(this)
    this.eventi = [this.aereo, this.marmotta, this.lanterne, this.vassoi, this.atterraggio, this.mongolfiera]; this.regia = new Regia(this.eventi, caso); this.mani = new Mani(this); this.parapendio = new Parapendio(this); this.aereo.E.accanto = accanto
    // la cassa posata è un ostacolo come gli altri: ci si ferma accanto, non ci si passa dentro
    const { M } = this, urto = M.urto.bind(M); M.urto = (x, z) => { const p = this.aereo.E.pacco; return p?.terra && nellaCassa(p, x, z) ? [p.x, p.z] : this.atterraggio.urto(x, z) ?? this.mongolfiera.urto(x, z) ?? urto(x, z) }
    // il mondo va avanti anche mentre sei in seggiovia: il passo lo dà il mondo, non gli sci
    const aggiorna = M.aggiorna?.bind(M); if (aggiorna) M.aggiorna = (camera, sciatore, t) => { aggiorna(camera, sciatore, t); this.passo(Math.min(0.1, Math.max(0, t - (this.t0 ?? t))), camera); this.t0 = t }
    this.tunnel = new Tunnel(this)
    this.mammut = new MammutBosco(this); this.piccoli = new YetiPiccoli(this)
    M.montagna?.butta(); M.montagna = this // si legge: aereo.E.volo dà posizione e velocità dell'aereo a chi fa il suono
  }
  butta() { this.regia.azzera(); this.tunnel.butta(); this.mammut.butta(); this.piccoli.butta(); this.parapendio.butta(); this.S = null; this.morta = true }
  occupa(x, z, r) { return this.W.occupa(x, z, r) }
  /** L'aria vera del posto (flusso.js); finché il reticolo non c'è, la brezza. Sempre un vettore da leggere subito. */
  soffio(x, z, h) { const c = ARIA_VIVA.campo; if (c) return c.soffio(x, z, h); const w = 6 * VENTO.brezza * limita(0.42 + 0.24 * Math.log(1 + 9 * h), 0, 1.15), o = (this.o ??= [0, 0, 0]); o[0] = VENTO.x * w; o[2] = VENTO.z * w; return o }
  /** resta: conta solo chi sarà ancora lì fra un minuto; chi passa sciando no. C'è qualcuno entro r metri? Sciatori, gente delle terrazze e dei sentieri. I bambini contano: `persone.vicine` li salta, qui no. */
  gente(x, z, r, resta = false) { for (const n of this.S?.gente?.lista ?? []) if (n.vivo && !(resta && n.v > 2.5) && Math.abs(n.x - x) < r && Math.abs(n.z - z) < r) return true; for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) { const q = p.rif; if (q.stato !== 'via' && Math.abs(q.x - x) < r && Math.abs(q.z - z) < r) return true } return false }
  /** I fatti vanno a chi ascolta. Finché nessuno si prende il suono o i premi, ci pensa la regia con gli attrezzi che ci sono già. */
  manda(tipo, d) {
    vivo.manda(tipo, d); const { A, G, S } = this; if (!A || !S || S.demo) return
    if (tipo === 'motore' && !d.suonato && !vivo.orecchie.get('motore')?.length) { const f = 74 * (1 - 0.0021 * ((d.vx * (d.x - S.d.x) + d.vz * (d.z - S.d.z)) / Math.max(20, d.dist))); G?.scivola?.(f, f * 1.02, 0.58, 0.10 * d.forza, 'sawtooth'); G?.scivola?.(f * 2.01, f * 2, 0.58, 0.035 * d.forza, 'square') }
    if (tipo === 'paracadute' && d.stato === 'visto' && this.k.interagisce) A.avviso?.(AVVISI.visto, 'info', 2200)
    if (tipo === 'pacco') {
      if (d.stato === 'aperto' && d.da !== 'altri') { A.avviso?.(AVVISI[d.contenuto], 'bene', 2600); if (d.contenuto === 'indizio') A.avviso?.(this.W.indizio(), 'info', 5200) }
      else if (d.stato === 'trovato') A.avviso?.(d.contenuto === 'indizio' ? this.W.indizio() : d.contenuto === 'festa' ? 'La festa è già al rifugio' : 'Resta un campanaccio', 'info', d.contenuto === 'indizio' ? 5200 : 2600)
      else if (d.stato === 'prova') A.avviso?.(`${d.metri.toFixed(1).replace('.', ',')} m${d.vinta ? '!' : d.rivale ? ` · da battere ${d.rivale.toFixed(1).replace('.', ',')}` : ''}`, d.vinta ? 'bene' : 'info', 2600)
      else if (d.stato === 'tracce') A.avviso?.(d.da === 'altri' ? 'Qualcuno è arrivato prima' : 'La vecchia cassa', 'info', 2200)
      else if (d.stato === 'scatola' && d.dist < 40) A.suono?.nota?.([392, 494, 587, 698, 1175][d.n - 1], 0.2, 0.09)
      if (d.contenuto === 'festa' && ['aperto', 'portato via'].includes(d.stato)) { this.regia.chiama('marmotta', 40) } // la marmotta gonfiabile arriva alla festa. E poi scappa
      if (['posato', 'aperto', 'tracce', 'portato via'].includes(d.stato)) this.scrivi = true
    }
    if (tipo === 'marmotta') { if (d.stato === 'passa' && this.k.puoToccare) A.avviso?.('È scappata la marmotta!', 'info', 2400); else if (d.stato === 'presa') { A.avviso?.(`Presa! +${d.premio}`, 'bene', 2200); if (!d.suonato) G?.scivola?.(900, 240, 3.2, 0.10, 'sawtooth') } else if (d.stato === 'trovata') A.avviso?.(`Ecco dov’era finita +${d.premio}`, 'info', 2400) }
    if (tipo === 'fiaccolata') { if (d.stato === 'accesa') A.suono?.nota?.([392, 440, 523, 587, 659, 784][d.n - 4] ?? 784, 0.8, 0.11); else if (d.stato === 'vola' && d.premio) A.avviso?.(`${d.n} lanterne in cielo +${d.premio}`, 'bene', 3000) }
    if (tipo === 'vassoio') { if (d.stato === 'preso') A.avviso?.('Portalo giù, senza strattoni', 'info', 3000); else if (d.stato === 'cade') { if (!d.suonato) A.suono?.nota?.(1900, 0.12, 0.10) } else if (d.stato === 'consegnato') A.avviso?.(`${d.restano} bicchieri su 6 +${d.premio}`, 'bene', 2800); else if (d.stato === 'lasciato') A.avviso?.('Il vassoio torna al rifugio', 'info', 2000) }
    if (tipo === 'aereo' && d.stato === 'lancia') this.scrivi = true // il pacco in volo si salva subito: chi chiude il gioco lo ritrova
    if (tipo === 'atterraggio') { if (d.stato === 'tocca' && d.dist < 500 && this.k.interagisce && d.forza > 0.5) A.avviso?.('Un aereo sulla neve!', 'info', 2200); else if (d.stato === 'salutato') A.avviso?.(`Il pilota ti ha visto +${d.premio}`, 'bene', 2600); else if (d.stato === 'insieme') A.avviso?.(`Decollo in coppia! +${d.premio}`, 'bene', 2800); else if (d.stato === 'tracce') A.avviso?.(`Solchi di sci… larghissimi +${d.premio}`, 'info', 2600) }
    if (tipo === 'mongolfiera') { if (d.stato === 'arriva') A.avviso?.('Una mongolfiera! Prendi la fune', 'info', 2800); else if (d.stato === 'presa') { A.avviso?.('Tienila: seguila, senza strappi', 'info', 2600); A.suono?.nota?.(330, 0.15, 0.1) } else if (d.stato === 'scappa') A.avviso?.('La fune è scappata', 'info', 1800); else if (d.stato === 'atterra') A.avviso?.(`A terra! +${d.premio}`, 'bene', 2800); else if (d.stato === 'sacco') A.avviso?.(`La zavorra della mongolfiera +${d.premio}`, 'info', 2400); if (['zavorra', 'sacco'].includes(d.stato)) this.scrivi = true }
    if (tipo === 'bruciatore' && !d.suonato && S.d) { const l = Math.hypot(d.x - S.d.x, d.z - S.d.z), f = Math.max(0, 1 - l / 320) ** 2; if (f > 0.02) G?.soffio?.(420, 180, d.dura, 0.30 * f, { tipo: 'lowpass', attacco: 0.12 }) }
    if (d.premio > 0 && !d.preso) A.moneta?.(d.premio)
  }
  zona(d) { const { M } = this, c = this.dove ??= {}; if ((M.M?.rifugi ?? []).some((r) => Math.hypot(r.p[0] - d.x, r.p[1] - d.z) < 170)) return 'rifugio'; if (M.paese?.occupato(d.x, d.z)) return 'paese'; if (M.coperto(d.x, d.z) > 0.4) return 'bosco'; return M.piste.vicina(d.x, d.z, c).margine > -6 ? 'pista' : 'fuori' }
  /** Modalità in cui gli eventi non esistono; e scene d'altri, durante le quali non si comincia e non si tocca niente. */
  vietato(S) { return !S?.giro || !!S.demo || !!S.passi }
  impegnato(S) { const X = S.R?.extra, H = X?.vivi?.H; return !!(X?.gare?.attiva || X?.gare?.griglia || S.fermati || vivo.padrone || X?.giochi?.percorsi?.attiva || X?.giochi?.sfide?.fase || X?.giochi?.yeti?.caccia || H?.storia?.ora || H?.dialogo || X?.azione?.occupato || X?.azione?.carabinieri?.caccia?.stelle > 0) }
  guarda(S, A, G) { if (this.morta) return; if (S !== this.S) { this.S = S; this.caricato = false } this.A = A; this.G = G; if (!this.caricato && !this.vietato(S) && A?.record) { this.caricato = true; const q = A.record.montagna; if (q && typeof q === 'object') for (const e of this.eventi) e.riprendi?.(q[e.id]) } }

  passo(dt, camera) {
    const S = this.S; if (!S || !dt) return; if (this.vietato(S)) { if (!this.spento) { this.spento = true; this.regia.azzera() } return } this.spento = false
    if (!this.aereo.prepara()) return; const C = this.M.cielo, k = this.k, d = S.d, imp = this.impegnato(S), sale = !!S.giro.salita, mezzo = !!S.giro.mezzo
    k.d = d; k.S = S; k.A = this.A; k.G = this.G; k.ora = C?.h ?? 12; k.tempo = C?.nome ?? 'sereno'; k.notte = C?.notte ?? 0; k.puo = !imp && !sale && !mezzo && !d.caduta && S.tempo > 20 && !this.W.impegnata?.(); k.puoToccare = !imp && !sale && !mezzo; k.interagisce = k.puoToccare && !d.aria && !d.caduta; if (!this.regia.ora && this.aereo.attivo) this.regia.ora = this.aereo // un pacco ripreso dalla partita di prima
    if ((this.occhio = (this.occhio ?? 0) - dt) < 0) { this.occhio = 1; k.zona = this.zona(d) } this.regia.passo(dt, k)
    for (const e of this.eventi) { e.passo(dt, k); e.disegna?.(dt, camera, k) } this.mani.passo(dt, k); this.tunnel.passo(dt, k, camera); this.mammut.passo(dt, k, camera); this.piccoli.passo(dt, k, camera); this.parapendio.mondo(dt, k); this.neve.passo(dt, camera)
    if (this.scrivi && this.A?.record) { this.scrivi = false; this.A.record.montagna = Object.fromEntries(this.eventi.filter((e) => e.salva).map((e) => [e.id, e.salva()])); this.A.salva?.() }
  }
  /** Per le prove e per chi racconta una storia: fa partire subito un evento, se qui si può. */
  /** Dove sarà fra t secondi chi scende da qui con l'andatura di adesso; null se non è in pista: allora non si indovina niente. */
  futuro(d) {
    const q = this.vie.qui(d.x, d.z, 60); if (!q) return null; const v = d.v > 1 ? Math.min(15, d.v * 0.9) : 0, M = this.M
    return (t) => { const o = this.vie.punto(q.v, Math.min(q.v.lunga - 3, q.s + v * t)); return { x: o.x, z: o.z, y: M.grezza(o.x, o.z), rotta: v ? Math.atan2(o.tx, -o.tz) : d.rotta ?? 0 } }
  }
  parti(id) { const e = this.eventi.find((q) => q.id === id), k = this.k; if (!e || !k.d || this.regia.ora?.attivo) return false; if (!e.inizia(k)) return false; this.regia.parte(e, k.d); return true }
}
