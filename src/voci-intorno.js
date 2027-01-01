// Ogni fumetto ha la sua voce: arriva da dove sta la persona, si spegne con la distanza e dietro i muri, si interrompe se la urti. E Bomba risponde.
// Si caricano solo i pacchetti piccoli di chi è vicino (mezzo minuto l'uno); l'elenco delle frasi (voci-gente-indice.json) arriva alla prima voce accesa.
import { vivo } from './vivo.js'
import { parlata } from './parlata.js'
import { Incisioni } from './incisioni.js'
import { voceDi } from './voci-gente.js'
import { proiezione, alTavolo } from './voci-vicine.js'
import { uscitaVoce, coperto } from './acustica-voci.js'
import { legaBocca, altriDati } from './labbra-voce.js'
import { parlaOra } from './chi-parla.js'
import { registro, profilo } from './profili-voci.js'
import { RISPOSTE, PERCHE } from './risposte-bomba.js'
import { Risponde } from './bomba-risposte.js'

export const VOCI = { insieme: 3, memoria: 14, attesa: 0.8, chiara: 14, lontano: 34, risponde: 11, pausa: 5, turno: 3.5 } // voci chiare insieme, pacchetti tenuti, secondi per caricare, metri entro cui la musica si abbassa, metri, metri entro cui Bomba risponde, secondi fra due risposte, secondi che si aspetta chi sta già parlando
/** I Krampus che parlano: la loro voce porta il loro nome. Ploff non parla. */
export const KRAMPUS = ['murl', 'vroni', 'zottel', 'zack', 'perchta', 'lumpi', 'gidi', 'urschl', 'hias', 'hois', 'burga', 'vigil', 'nandl']
const FORZA = { piano: .7, normale: 1, alta: 1.15, grido: 1.4 }
const nudo = (t) => t.replace(/[«»“”]/g, ''), distanza = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), uno = (L) => L[Math.random() * L.length | 0]
/** L'indice com'è scritto nel file → { voce: Map(testo → [[pacco, da, dura], …]) } */
export function apri({ testi, voci }) {
  const o = {}; for (const [voce, righe] of Object.entries(voci)) { const M = o[voce] = new Map(); for (const [t, p, da, dura] of righe) { const k = testi[t]; if (!M.has(k)) M.set(k, []); M.get(k).push([`gente-${voce}-${p}`, da / 1000, dura / 1000]) } } return o
}

/** Finché una voce nuova non è montata parlano le incisioni di prima, scelte dal ruolo; quando ci sono tutte queste chiavi non esistono più. */
export function diPrima(frasi, p, testo) {
  const lato = p.stoffa?.donna || p.persona?.spec?.donna ? 'F' : 'M', ruolo = p.preso || p.ruolo === 'pattuglia' ? 'agente' : p.ruolo === 'festa' ? 'festa' : p.bimbo || p.ruolo === 'allievo' || p.persona?.spec?.bambino ? 'scuola' : p.ruolo === 'maestro' ? 'istruttore' : 'pista-' + lato
  return (frasi[ruolo + '/' + testo] ?? (ruolo === 'agente' || ruolo === 'istruttore' ? frasi['pista-' + lato + '/' + testo] : null))?.[0] ?? null
}

export class VociIntorno {
  constructor(suono, indice = null, prima = {}) {
    this.prima = prima
    this.suono = suono; this.banca = new Incisioni(suono); this.banca.quanti = VOCI.memoria; this.indice = indice && apri(indice); this.vive = []; this.attesa = []; this.ultime = new Map(); this.sentiti = []; this.risposta = null; this.zitto = 0; this.pronte = 0; this.mute = []; this.eraCaduto = false; this.risponde = new Risponde(); this.forse = new Risponde(() => 0) // forse: sa solo se la trama ha qualcosa da dire per quel motivo
  }
  prepara() { return (this.chiesto ??= this.indice ? Promise.resolve() : import('./voci-gente-indice.json').then((m) => { this.indice = apri(m.default); this.dialoghi(); return import('./visemi-gente.js').then((v) => altriDati(v.default)).catch(() => {}) }).catch(() => { this.chiesto = null })) }
  /** Quando un Krampus ti affronta si parla in un dialogo vero: le sue frasi si fanno trovare anche lì. */
  dialoghi() { for (const k of KRAMPUS) for (const [t, L] of this.indice[k] ?? []) this.prima[k + '/' + t] ??= L }
  /** Un Krampus ha detto qualcosa in giro ('krampus:dice'). k: lui, se chi manda lo passa: la voce lo segue e la bocca di legno si muove. poi: { chi, testo } di chi risponde subito dopo, così è già pronto. */
  krampus({ chi, testo, forza = 'normale', x, z, k = null, poi = null }) {
    if (!KRAMPUS.includes(chi)) return null; const C = this.campo ??= { gruppo: {}, chi: new Map() }; let n = C.chi.get(chi)
    if (!n) C.chi.set(chi, (n = { krampus: chi, vivo: true, gruppo: C.gruppo, qui: { x, z }, k: null, get x() { return (this.k ?? this.qui).x }, get z() { return (this.k ?? this.qui).z }, get parlante() { return this.k?.detto ?? this } }))
    n.qui = { x, z }; n.k = k; const q = this.fumetto(n, testo, 'krampus'); if (q) { q.forza = forza; q.scade += 1.7; if (forza === 'grido') q.subito = true } if (poi) { const t = this.indice?.[poi.chi]?.get(nudo(poi.testo))?.[0]; if (t) this.banca.carica(t[0]) } return q
  }
  /** Una lettura della frase con questa voce, mai la stessa di prima se ce n'è un'altra. */
  presa(voce, testo) {
    const L = this.indice?.[voce]?.get(nudo(testo)); if (!L) return null; const k = voce + '/' + testo, ieri = this.ultime.get(k), P = L.length > 1 ? L.filter((t) => t !== ieri) : L, t = uno(P); this.ultime.set(k, t); return t
  }
  /** È comparso un fumetto. motivo: perché parla (parlata.js). */
  fumetto(n, testo, motivo = '') {
    const c = this.suono?.c; if (!c) return null; if (!this.indice) { this.prepara(); return null }
    const p = n.ruolo === 'festa' && !n.persona ? alTavolo(n, this.S?.R?.extra?.festa) : n, voce = n.krampus ?? voceDi(p, this.sentiti), taglio = this.presa(voce, testo) ?? this.prima[voce + '/' + testo]?.[0] ?? diPrima(this.prima, p, testo)
    if (!taglio) { this.mute.push([voce, testo]); if (this.mute.length > 50) this.mute.shift(); return null }
    for (const v of [...this.vive]) if (v.n === n) this.ferma(v); this.attesa = this.attesa.filter((q) => q.n !== n)
    if (!this.sentiti.includes(p)) { this.sentiti.push(p); if (this.sentiti.length > 12) this.sentiti.shift() }
    const q = { n, p, testo, motivo, voce, taglio, da: c.currentTime, scade: c.currentTime + VOCI.attesa }; this.attesa.push(q); if (n.fum) n.fum.userData.voce = { attesa: performance.now() + VOCI.attesa * 1000 } /* le parole escono con la voce */; this.banca.carica(taglio[0]); return q
  }
  /** Chi parla con lui, o gli sta accanto, non ha ancora finito: aspetta il suo turno, al massimo tre secondi e mezzo. Un urto o un avviso non aspettano. */
  copre(q) {
    const t = this.suono.c.currentTime; if (q.subito || t - q.da > VOCI.turno || /^(sfiorato|urtato|attento|valanga|panico|scansa-gente|investire)/.test(q.motivo)) return false
    return this.vive.some((v) => v.p && v.n !== q.n && v.fine > t + .08 && ((v.n.gruppo && v.n.gruppo === q.n.gruppo) || distanza(v.p, q.p) < 4))
  }
  ferma(v) { this.vive = this.vive.filter((q) => q !== v); v.stacca?.(); v.fonte.ferma(); parlaOra(this.suono, v.fonte, false) }
  zittisci() { for (const v of [...this.vive]) this.ferma(v); this.attesa = []; this.risposta = null }

  suona(q, S, camera, basso) {
    const c = this.suono.c, io = q.voce === 'bomba', p = q.p ?? null, u = io ? { r: 0, pan: 0, volume: .62 * ({ piano: .7, alta: 1.1, grido: 1.25 }[q.forza] ?? 1), taglio: 12000 } : proiezione(p, S.d, camera)
    if (!io && (u.r > VOCI.lontano || p.vivo === false)) return false
    if (this.vive.length >= VOCI.insieme) { const peggio = this.vive.reduce((a, b) => (b.r > a.r ? b : a)); if (peggio.r <= u.r) return false; this.ferma(peggio) } // tre voci si seguono, quattro no: tace la più lontana
    const fonte = this.banca.crea(q.taglio); if (!fonte) return false
    // Due persone con lo stesso timbro restano due: ognuna lo porta un filo più in alto o più in basso, sempre uguale.
    const passo = io || p.krampus ? 1 : 1 + profilo(Math.abs(registro(p.persona ? { i: (p.persona.seme ?? 0) * 9 } : p))).tono / 4600, muro = io ? 0 : coperto(S.d.mondo, p, S.d), dentro = p && (p.stato === 'festa' || q.n.ruolo === 'festa')
    const filtro = c.createBiquadFilter(), stereo = c.createStereoPanner?.() ?? c.createGain(); filtro.type = 'lowpass'; filtro.frequency.value = u.taglio * (1 - .6 * muro); if (stereo.pan) stereo.pan.value = u.pan
    fonte.s.playbackRate.value = passo; const urla = p?.krampus ? FORZA[q.forza] ?? 1 : 1; fonte.gain.gain.value = u.volume * urla * (1 - .38 * muro) * basso; fonte.gain.connect(filtro).connect(stereo).connect(uscitaVoce(this.suono, dentro ? 'rifugio' : 'valle'))
    const dura = q.taglio[2] / passo, v = { ...q, p, fonte, filtro, stereo, r: u.r, passo, urla, muro, guarda: .25, fine: c.currentTime + dura, giu: q.n?.giu > 0, stacca: null }
    v.stacca = legaBocca(io ? this.bocca ?? {} : p.parlante ?? p.persona?.rif ?? q.n, c, fonte.s.buffer, fonte.taglio, q.testo, passo); if (!io) this.aTempo(q.n, dura)
    if (u.r < VOCI.chiara) parlaOra(this.suono, fonte, true)
    fonte.parti(() => { this.vive = this.vive.filter((x) => x !== v); parlaOra(this.suono, fonte, false); v.stacca?.(); filtro.disconnect(); stereo.disconnect() }); this.vive.push(v)
    if (io) vivo.manda('bomba-dice', { testo: q.testo, secondi: dura }); else { this.replica(q, u.r, dura); this.detta_?.(q.n, S) } return true
  }
  /** Il fumetto resta finché la persona ha finito di parlare. */
  aTempo(n, dura) {
    if (n.fum) n.fum.userData.voce = { da: performance.now(), dura: dura * 1000 }
    if (n.krampus) { const d = n.k?.detto; if (d) d.dura = /…$/.test(d.testo) ? (d.t ?? 0) + dura : Math.max(d.dura, (d.t ?? 0) + dura + .2); return } // una frase lasciata a metà finisce con la voce: l'altro la chiude subito
    const a = parlata.attivi.find((q) => q.n === n), manca = a ? a.fino - parlata.t : n.parla ?? 0, piu = dura + .2 - manca; if (piu <= 0) return
    if (a) a.fino += piu; if (n.parla > 0) n.parla += piu; if (Number.isFinite(n.fino)) n.fino += piu; if (n.auto && n.t > 0) n.t += piu; const f = n.fum?.userData; if (f?.fino > 0) f.fino += piu
  }

  // ───────── Bomba
  dice(gruppo, fra = 0, vale = 3, battuta = null) { const c = this.suono?.c; if (!c || !this.indice?.bomba || c.currentTime < this.zitto || this.risposta) return false; this.risposta = { gruppo, battuta, da: c.currentTime + fra, scade: c.currentTime + fra + vale }; return true }
  /** Ti hanno colpito o urtato. */
  urtato() { const t = this.suono?.c?.currentTime ?? 0; this.dice('urtato', .25, 2, Math.random() < .3 ? null : this.risponde.risposta('urtato', { t: Math.max(t, this.risponde.pronto) })) }
  /** Qualcuno ti ha detto qualcosa: gli rispondi quando ha finito. Fra loro parlano da soli. */
  replica(q, r, dura) {
    if (r >= VOCI.risponde) return; const m = q.motivo.replace(/, .*/, ''), g = PERCHE[q.motivo] ?? PERCHE[m], fra = dura + .18 + Math.random() * .3, a = q.p?.bimbo || q.p?.persona?.spec?.bambino ? 'bimbo' : q.p?.preso || q.p?.ruolo === 'pattuglia' ? 'carabiniere' : 'gente'
    if (!this.forse.risposta(m, { a })) return void (g && this.dice(g, fra)) // la trama non ha battute per questo motivo: quelle brevi
    const b = this.risponde.risposta(m, { a, t: this.suono.c.currentTime }); if (b) this.dice(g, fra, 3, g && a === 'gente' && Math.random() < .3 ? null : b) // null: questa volta sta zitto
  }
  bomba(S, camera, basso) {
    const q = this.risposta, t = this.suono.c.currentTime; if (!q || t < q.da) return; if (t > q.scade) { this.risposta = null; return }
    if (q.battuta && !q.pronta && this.indice.bomba.has(nudo(q.battuta.testo))) { q.pronta = { voce: 'bomba', testo: q.battuta.testo, forza: q.battuta.f, taglio: this.presa('bomba', q.battuta.testo) }; this.banca.carica(q.pronta.taglio[0]) }
    if (!q.pronta) { const testi = (RISPOSTE[q.gruppo] ?? []).filter((x) => x !== this.detta && this.indice.bomba.has(nudo(x))); if (!testi.length) { this.risposta = null; return } const testo = uno(testi); q.pronta = { voce: 'bomba', testo, taglio: this.presa('bomba', testo) }; this.banca.carica(q.pronta.taglio[0]) }
    if (!this.banca.pronte.has(q.pronta.taglio[0])) return; this.risposta = null; if (this.suona(q.pronta, S, camera, basso)) { this.detta = q.pronta.testo; this.zitto = t + q.pronta.taglio[2] + VOCI.pausa }
  }

  /** scena: si sta parlando in un dialogo, attorno si tace. voce: il maestro o la radio parlano, attorno si parla più piano. */
  passo(S, camera, dt, { scena = false, voce = false } = {}) {
    this.S = S; const c = this.suono?.c; if (!c || !S?.d) return; if (!this.indice) return void this.prepara(); if (scena) return this.zittisci()
    const t = c.currentTime, basso = voce ? .55 : 1; this.attesa = this.attesa.filter((q) => { if (t > q.scade || q.n.vivo === false) return false; if (!this.banca.pronte.has(q.taglio[0])) return true; if (this.copre(q)) { q.scade = q.da + VOCI.turno + VOCI.attesa; const V = q.n.fum?.userData.voce; if (V?.attesa) V.attesa = performance.now() + 300 /* aspetta il suo turno: niente parole prima della voce */; return true } this.suona(q, S, camera, basso); return false })
    for (const v of [...this.vive]) {
      if (!v.p) continue; const { n, p } = v, u = proiezione(p, S.d, camera), giu = n.giu > 0, muta = n.fum && n.parla === 0 && t < v.fine - .15 // il suo fumetto è stato tolto: qualcun altro ha di più da dire
      if (u.r > VOCI.lontano + 2 || p.vivo === false || (giu && !v.giu) || muta) { this.ferma(v); continue } // urtata: la frase si spezza lì
      if ((v.guarda -= dt) <= 0) { v.guarda = .25; v.muro = coperto(S.d.mondo, p, S.d) }
      v.stereo.pan?.setTargetAtTime(u.pan, t, .045); v.filtro.frequency.setTargetAtTime(u.taglio * (1 - .6 * v.muro), t, .08); v.fonte.gain.gain.setTargetAtTime(u.volume * v.urla * (1 - .38 * v.muro) * basso, t, .055)
      const scia = (v.r - u.r) / Math.max(.01, dt); v.fonte.s.playbackRate.setTargetAtTime(v.passo * (1 + Math.max(-.045, Math.min(.045, scia / 343))), t, .09); v.r = u.r
    }
    const caduto = !!S.d.caduta; if (caduto && !this.eraCaduto && Math.random() < .7) this.dice('caduta', .5, 2.5); this.eraCaduto = caduto
    this.bomba(S, camera, basso)
    if (t > this.pronte) { this.pronte = t + 1.5; this.vicino(S) }
  }
  /** Le parole che si dicono di colpo (un urto, un avviso) non possono aspettare la rete: si tengono pronte per le tre persone più vicine. */
  vicino(S) {
    const L = (S.gente?.lista ?? []).filter((n) => n.vivo && n.x !== undefined && distanza(n, S.d) < 26).sort((a, b) => distanza(a, S.d) - distanza(b, S.d)).slice(0, 3)
    for (const v of new Set([...L.map((n) => voceDi(n, this.sentiti)), ...(L.length ? ['bomba'] : [])])) { const M = this.indice[v], t = M && [...M.values()][0]?.[0]; if (t && !this.banca.pronte.has(t[0])) this.banca.carica(t[0]) }
  }
}
