import { canaleMusica, formati } from './incisioni.js'
// La musica che segue la partita. Cinque strati originali (strumenti/incidi-colonna.py) girano sullo stesso orologio, a 100 battiti:
// cambia chi suona, non il brano, così il passaggio non si sente come un taglio. Alla festa del rifugio la colonna tace: lì suona schlager.js.
const BATTITO = 0.6, LUNGO = { aria: 38.4, cetra: 38.4, polso: 19.2, tensione: 19.2, corsa: 19.2 }
export const STRATI = Object.keys(LUNGO)
const FORTE = 0.56 // in partita, a 0,8, copriva vento e motori
// Sciando tranquilli la musica nasce dalla discesa: cresce con lo slancio, si scioglie quando ti fermi. Dopo un po' tace comunque
// e torna solo quando ha ripreso fiato: SUONA secondi per consumarlo, RIPOSA per rifarlo. In cima e nel rifugio non c'è.
const SUONA = 95, RIPOSA = 60, PARTE = 0.3
const limita = (x) => Math.max(0, Math.min(1, x))

/** Che cosa sta succedendo, dai dati della partita. */
export function momento(S) {
  const X = S?.R?.extra, d = S?.d
  if (!S?.giro || S.demo || S.fase !== 'scia' || !d) return null
  return {
    stelle: X?.azione?.carabinieri?.stelle ?? 0, yeti: !!X?.giochi?.yeti?.caccia, gara: !!(X?.gare?.attiva || X?.giochi?.percorsi?.attiva || X?.giochi?.sfide?.fase === 'corre'),
    v: S.giro.mezzo ? Math.abs(S.giro.mezzo.q?.f?.v ?? 0) : d.v ?? 0, salita: !!S.giro.salita, caduto: !!d.caduta, festa: S.R?.mondo?.festa?.forza ?? 0, inVolo: !!d.aria,
  }
}

/** Dal momento ai volumi. `calma` 0..1: quanto spazio ha la musica quando non succede niente. */
export function arrangia(q, calma = 1, radio = 0) {
  const o = { aria: 0, cetra: 0, polso: 0, tensione: 0, corsa: 0 }
  if (!q) return o
  const caccia = q.stelle > 0 || q.yeti, svelto = limita((q.v - 9) / 12)
  if (caccia) { const k = q.yeti ? 1 : limita(0.5 + q.stelle * 0.13); o.tensione = k; o.polso = 0.7 * k; o.corsa = q.stelle >= 3 || q.yeti ? 0.5 : 0; o.aria = 0.25 } // da tre stelle in su si aggiungono le spazzole
  else if (q.gara) { o.corsa = 1; o.polso = 0.9; o.aria = 0.35; o.cetra = 0.2 }
  else { o.aria = (q.salita ? 0.9 : 0.75) * calma; o.cetra = (q.salita ? 0.8 : 0.65 - 0.25 * svelto) * calma; o.polso = q.salita ? 0 : 0.5 * svelto * calma }
  const spazio = (q.caduto ? 0.4 : 1) * (1 - limita((q.festa - 0.02) / 0.12)) * (caccia || q.gara ? 1 : 1 - limita(radio * 1.4)) // con la radio accesa suona lei; in caccia si abbassa lei
  for (const k in o) o[k] *= spazio
  return o
}

export class Colonna {
  constructor(suono, base = './voci/') { this.suono = suono; this.base = base; this.dischi = new Map(); this.fonti = new Map(); this.volumi = {}; this.t = 0; this.dopo = 0; this.ansia = 0; this.colpo = 0; this.slancio = 0; this.riserva = 1; this.aperta = false; this.stringe = 1 }

  /** Un disco alla volta, solo quando serve; a 24 kHz occupa metà memoria. */
  disco(nome) {
    let D = this.dischi.get(nome); if (D) return D.buf
    this.dischi.set(nome, D = { buf: null }); this.coda = (this.coda ?? Promise.resolve()).then(() => this.apri(nome)).then((b) => { D.buf = b; if (!b) D.riprova = this.t + 30 }).catch(() => {}); return null
  }
  async apri(nome) {
    this.lettore ??= new OfflineAudioContext(1, 1, 24000)
    for (const est of formati()) try { const r = await fetch(`${this.base}colonna26-${nome}.${est}`); if (r.ok) return await this.lettore.decodeAudioData(await r.arrayBuffer()) } catch { /* si prova l'altro formato */ }
    return null
  }

  collega() {
    const c = this.suono?.c; if (!c || c.state !== 'running') return false; if (this.c === c) return true
    this.c = c; this.inizio = c.currentTime + 0.05; this.fonti.clear(); this.volumi = {}
    this.tono = c.createBiquadFilter(); this.tono.type = 'lowpass'; this.tono.frequency.value = 9000; this.g = c.createGain(); this.g.gain.value = FORTE
    this.quieta = c.createGain(); this.quieta.gain.value = 1; this.stringe = 1; this.tono.connect(this.quieta).connect(this.g).connect(canaleMusica(c, this.suono.musica ?? this.suono.g)); return true
  }

  /** Quanto spazio ha la musica sciando: lo slancio sale in pochi secondi di discesa e scende da fermi. */
  cresce(q, passati) {
    const vuole = !q || this.dentro ? 0 : q.salita ? 0.6 : q.inVolo || q.caduto ? this.slancio : limita((q.v - 2.5) / 9.5)
    this.slancio += (vuole - this.slancio) * (1 - Math.exp(-passati / (vuole > this.slancio ? 6 : 3.5)))
    if (this.aperta) { this.riserva -= passati / SUONA; if (this.riserva <= 0 || this.slancio < 0.1) this.aperta = false } else { this.riserva = Math.min(1, this.riserva + passati / RIPOSA); if (this.riserva > 0.6 && this.slancio > PARTE) this.aperta = true }
    return this.aperta ? this.slancio : 0
  }

  /** A ogni fotogramma, da voce.intorno: decide quattro volte al secondo. */
  passo(S, dt, accesa = true) {
    this.t += dt
    if (this.c) { const k = 1 - 0.75 * (this.suono.trattiene ?? 0); if (k !== this.stringe) { this.quieta.gain.setTargetAtTime(k, this.c.currentTime, k < this.stringe ? 0.08 : 0.5); this.stringe = k } } // il fiato trattenuto vale anche per la musica
    if (this.t < this.dopo) return; const passati = this.t - (this.ultimo ?? this.t); this.ultimo = this.t; this.dopo = this.t + 0.25
    if (!this.collega()) return
    const q = accesa ? momento(S) : null, vivo = q && (q.stelle > 0 || q.yeti || q.gara)
    // finita la caccia la tensione non si spegne di colpo: resta qualche secondo e poi si scioglie
    if (vivo) { this.ansia = 5; this.preso = q } else this.ansia = Math.max(0, this.ansia - passati)
    const calma = this.cresce(q, passati), usa = q && !vivo && this.ansia > 0 ? { ...this.preso, v: q.v, caduto: q.caduto, festa: q.festa } : q
    this.metti(arrangia(this.dentro ? null : usa, calma, this.radio), !!vivo); const taglio = q?.caduto ? 700 : 9000; if (taglio !== this.taglio) { this.taglio = taglio; this.tono.frequency.setTargetAtTime(taglio, this.c.currentTime, 0.25) }
  }

  metti(voluti, svelto) {
    const c = this.c, t = c.currentTime, da = this.inizio + Math.ceil((t + 0.02 - this.inizio) / BATTITO) * BATTITO // si entra sul battito
    for (const k of STRATI) {
      const x = voluti[k], prima = this.volumi[k] ?? 0; let F = this.fonti.get(k)
      if (x > 0.01 && !F) { const buf = this.disco(k); if (!buf) { const D = this.dischi.get(k); if (D.riprova < this.t) this.dischi.delete(k); continue } F = this.accendi(k, buf, da) }
      if (!F) continue
      if (Math.abs(x - prima) > 0.03 || (x === 0 && prima)) { this.volumi[k] = x; F.g.gain.setTargetAtTime(x, da, x > prima ? (svelto ? 0.18 : 1.4) : (svelto ? 0.5 : 2)); if (!x) F.muto = this.t }
      if (x > 0.01) F.muto = 0; else if (F.muto && this.t - F.muto > 14) { F.s.stop(); F.s.disconnect(); F.g.disconnect(); this.fonti.delete(k) } // muto da un pezzo: non costa più niente
    }
  }
  accendi(k, buf, da) {
    const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(LUNGO[k], buf.duration); g.gain.value = 0; s.connect(g).connect(this.tono); s.start(da, (da - this.inizio) % LUNGO[k])
    const F = { s, g, muto: 0 }; this.fonti.set(k, F); this.volumi[k] = 0; return F
  }

  /** Missione finita: una chiusa breve, e gli strati le fanno posto. */
  chiusa(nome) {
    if (!this.collega()) return; const buf = this.disco(nome); if (!buf) return
    const c = this.c, t = c.currentTime, da = this.inizio + Math.ceil((t + 0.02 - this.inizio) / BATTITO) * BATTITO, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = 1.3; s.connect(g).connect(canaleMusica(c)); s.start(da)
    this.g.gain.setTargetAtTime(0.1, da, 0.08); this.g.gain.setTargetAtTime(FORTE, da + buf.duration - 0.8, 0.7); this.ansia = 0; s.onended = () => { s.disconnect(); g.disconnect() }
  }
  ascolta(vivo) {
    vivo.su('rifugio', ({ dentro }) => { this.dentro = !!dentro })
    return vivo.su('missione', ({ stato }) => { if (stato === 'parte') { if (this.collega()) { this.disco('fatta'); this.disco('persa') } } else if (stato === 'fatta' || stato === 'persa') this.chiusa(stato) })
  }
}
