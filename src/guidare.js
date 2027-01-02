// I mezzi che si rubano e si guidano: motoslitte e gatti delle nevi. Qui c'è chi sale, chi scende, che cosa fanno i comandi e dove restano parcheggiati.
// La fisica è in fisica-mezzi.js, il disegno in mezzi-visti.js, la posa e la camera in guida-posa.js, gli urti in urti-mezzi.js, la lama in gatto.js,
// neve soffice, ghiaccio e acqua in peso.js, ammaccature e fuoco in danni.js.
//   mondo.mezzi.lista   { nome, x, z, giro, f (fisica, se si è mosso), visto, chi (chi ci sta sopra), vita }
//   giro.mezzo          = mondo.mezzi mentre si sale, si guida o si scende; null se no
import { Salita, accantoTavola } from './salita-viva.js'
import * as THREE from 'three'
import { limita } from './corpo.js'
import { cadi } from './caduta.js'
import { spigoloDa } from './fisica.js'
import { Gatto, GATTO, Slitta, SLITTA } from './fisica-mezzi.js'
import { MEZZI, lavora, MezzoVisto, prepara } from './mezzi-visti.js'
import { inquadraMezzo, posaMezzo } from './guida-posa.js'
import { Motore } from './guida-suoni.js'
import { orme } from './orme-mezzi.js'
import { UrtiMezzi } from './urti-mezzi.js'
import { Scansa } from './scansa-gente.js'
import { Investire } from './investire.js'
import { Lama } from './gatto.js'
import { Peso } from './peso.js'
import { Sgancio } from './sgancio.js'
import { Danni } from './danni.js'
import { SolchiMezzi } from './solchi-mezzi.js'
import { SottoCingoli } from './sotto-cingoli.js'
import { Autisti } from './autisti.js'
import { Cannone } from './cannone-guida.js'
import { VistaDentro } from './vista-dentro.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

export const REGOLE_GUIDA = { sale: 1.05, scende: 0.8, avvia: 0.55, vicino: { slitta: 2.7, gatto: 4.6 }, pronti: 60, vede: 320, grado: 2, neve: 1 }
perLivello(REGOLE_GUIDA, { leggera: { vede: 200, grado: 1, neve: 0.5 }, media: { vede: 260, neve: 0.75 }, ultra: { vede: 420, neve: 1.4 } })
const PAD = { xbox: 1, ps: 1 }
/** Che cosa fa adesso il tasto della lama. */
/** Con la tavola: sganciarsi fino a stare in piedi lì accanto, o riagganciarsi da lì (sgancio.js senza l'ultimo pezzo, dove la si ribalta). */
class InPiedi extends Sgancio { constructor(...a) { super(...a); if (this.verso < 0) this.u = InPiedi.fin } passo(dt, d) { return super.passo(dt, d) || (this.verso > 0 && this.u >= InPiedi.fin) } }
InPiedi.fin = 0.72
const latoTavola = (d) => (d.guardia === 'goofy' ? -1 : 1), rimetti = (tu) => { const T = tu.tavola3d?.addosso ? tu.tavola3d : null; if (T) T.gruppo.visible = true; for (const P of tu.piedi) if (P.userData.sci) P.userData.sci.visible = !T }
const LAMA_DICE = { giu: ['Alza la lama'], pronta: ['Alza la lama', 'forte'], su: ['Abbassa la lama'], carica: ['Abbassa la lama'] }
const verso = (a) => Math.atan2(Math.sin(a), Math.cos(a)), caso = (a, b) => a + Math.random() * (b - a)
const STILE = `#guidaBox{position:absolute;z-index:4;left:50%;bottom:calc(20px + var(--giu,0px));transform:translate(-50%,16px);opacity:0;pointer-events:none;display:flex;gap:10px;align-items:center;transition:transform .25s,opacity .18s;font:700 clamp(17px,3.4vmin,25px)/1.15 var(--t,sans-serif);color:#fff;white-space:nowrap}
#guidaBox.su{opacity:1;transform:translate(-50%,0)}#guidaBox.su button{pointer-events:auto}#guidaBox button{display:flex;gap:.45em;align-items:center;min-height:0;padding:.42em .8em .42em .5em;border:0;border-radius:.7em;background:rgba(16,35,60,.82);color:#fff;font:inherit}#guidaBox button.forte{background:#f0680a}#guidaBox small{font:600 .72em/1 var(--t,sans-serif);opacity:.85}
.guida #leve :is(.t-mira,.t-spara,.t-zaino,.t-parla){display:none}.guida #nomePista,.guida #cuboBox{opacity:0}#guidaNeve{position:absolute;z-index:4;left:50%;bottom:calc(84px + var(--giu,0px));transform:translateX(-50%);display:flex;gap:9px;align-items:center;opacity:0;transition:opacity .2s;pointer-events:none;font:700 17px/1 var(--t,sans-serif);color:#fff;text-shadow:0 1px 3px #0006}#guidaNeve.su{opacity:1}#guidaNeve i{width:120px;height:9px;border-radius:5px;background:linear-gradient(90deg,#fff calc(var(--k)*100%),rgba(16,35,60,.55) 0)}.inPausa #guidaNeve,.cartina #guidaNeve,.film #guidaNeve,.fotografia #guidaNeve{display:none}.inPausa #guidaBox,.cartina #guidaBox,.film #guidaBox,.fotografia #guidaBox{display:none}@media(orientation:portrait){#guidaBox{bottom:calc(clamp(118px,34vmin,184px) + 58px + var(--giu,0px))}#guidaBox small{display:none}#guidaNeve{bottom:calc(clamp(118px,34vmin,184px) + 112px + var(--giu,0px))}}`

export class Mezzi {
  constructor(mondo) {
    this.M = mondo; this.q = null; this.fase = ''; this.t = 0; this.ora = 0; this.c = { gas: 0, sterzo: 0, freno: false, su: false, giu: false, carico: 0 }; this.letto = false; this.eraGiu = new Set(); this.colpi = new Set()
    this.lista = (mondo.parcheggio ?? []).map((p, id) => ({ ...p, id, T: MEZZI[p.nome], numero: p.numero ?? '4', f: null, visto: null, chi: null, vita: 1, motore: false }))
    const quota = (x, z) => this.peso.quota(x, z, this.peso.rampe?.(x, z) ?? 0) + (this.sotto?.dosso(x, z) ?? 0); this.T = { h: quota, fresca: (x, z) => this.peso.fresca(x, z) }
    this.peso = new Peso(this); this.urti = new UrtiMezzi(this); this.investe = new Investire(this); this.scansa = new Scansa(this); this.lama = new Lama(this); this.danni = new Danni(this); this.sotto = new SottoCingoli(this); this.autisti = new Autisti(this); this.cannone = new Cannone(this); this.salita = new Salita(this); this.vista = new VistaDentro(this) // la vista dal posto di guida
    this.lista.forEach((q, i) => { q.guidato = q.T.di === 'gatto' ? i % 2 === 0 : q.nome === 'motoslitta' ? i % 2 === 1 : i % 5 === 2 }) // su qualcuno c'è già chi lavora
    const urto = mondo.urto.bind(mondo); mondo.urto = (x, z) => this.ingombra(x, z) ?? urto(x, z); this.urtoFisso = urto
  }
  /** I mezzi spostati sono ostacoli come quelli fermi (quelli mai toccati li tengono la scorta e avventura.js). */
  ingombra(x, z, tranne = this.q) {
    for (const q of this.lista) { const f = q.f; if (!f || q === tranne || Math.abs(f.x - x) > 5 || Math.abs(f.z - z) > 5) continue; const s = Math.sin(f.rotta), c = Math.cos(f.rotta), dx = x - f.x, dz = z - f.z, av = dx * s - dz * c, la = dx * c + dz * s, G = q.T.di === 'gatto', L = G ? 3.3 : 1.35, W = G ? 2.1 : 0.62; if (Math.abs(av) < L && Math.abs(la) < W) { const k = limita(av, -L + W, L - W); return [f.x + s * k, f.z - c * k] } } return null
  }
  get d() { return this.giro?.d }
  get guida() { return !!this.q && this.fase === 'guida' }

  // ───────── I comandi
  /** Da comandi.js, ogni fotogramma: alla guida i tasti sono del mezzo, a piedi «usa» vicino a un mezzo vuol dire salire. */
  tasti(L, giu, premuti, lasciati) {
    const E = this.eraGiu, colpo = (k) => giu.has(k) && !E.has(k), P = this.colpi; P.clear(); for (const k of ['usa', 'salto', 'trick', 'parla']) if (colpo(k)) P.add(k)
    const usa = P.has('usa'), dentro = !!this.q || !!this.cannone.e; E.clear(); for (const k of ['usa', 'salto', 'trick', 'parla']) if (giu.has(k)) E.add(k)
    if (dentro) { const c = this.c; const pad = PAD[document.body.dataset.leva], G = this.q?.T.di === 'gatto'; c.gas = pad ? limita(L.y + (giu.has('spara') ? 1 : 0) - (giu.has('mira') ? 1 : 0), -1, 1) : L.y /* col joystick anche i grilletti, come in ogni gioco di macchine */; c.sterzo = L.x; c.freno = giu.has('salto'); c.giu = giu.has('trick'); c.su = !G && giu.has('salto') /* il cannone */; c.tocca = G && P.has('salto'); if (G && pad) { c.su = giu.has('su'); c.scende = giu.has('attacchi') /* la croce in giù: comandi.js la chiama così */ } else c.scende = false; if (G) premuti.delete('attacchi'); this.letto = true; if (usa) this.usa(); if (P.has('parla') && this.q) this.clacson() } else if (usa && (this.puo || this.spara)) { this.usa(); this.tiene = true }
    if (dentro || this.q || this.tiene) { if (this.tiene && !giu.has('usa')) this.tiene = false; for (const S of [premuti, lasciati]) for (const k of ['usa', 'salto', 'trick', 'parla', 'spara', 'mira', 'zaino', 'rifai', 'su']) S.delete(k); giu.delete('mira'); giu.delete('spara'); giu.delete('su'); giu.delete('usa'); giu.delete('trick'); giu.delete('salto') }
  }
  /** Il tasto usa, o il dito sul cartellino. */
  usa() { if (this.cannone.e) return this.cannone.lascia(); if (this.salita.attiva) return this.salita.ripensa(); if (!this.q && !this.puo && this.spara) return this.cannone.prendi(this.spara); if (this.fase === 'guida') { if (this.q.f.aria) return; if (Math.abs(this.q.f.v) > 7 && !this.q.rotto) { this.A?.avviso?.('Troppo veloce per scendere', 'occhio', 1300); return } this.scendi() } else if (!this.q && this.puo) this.sali(this.puo) }

  // ───────── Salire e scendere
  sveglia(q) {
    if (q.f) return q; q.f = new (q.T.di === 'gatto' ? Gatto : Slitta)(this.T).metti(q.x, q.z, Math.PI - q.giro, 0); q.visto = new MezzoVisto(this.M.scena, prepara(q.nome, q.numero, REGOLE_GUIDA.grado)); q.spegni?.(); q.visto.segui(q.f); if (q.T.di === 'gatto') q.visto.alza(q.lama ?? 0.15); return q
  }
  /** Mezzi su cui si sale e si scende coi movimenti veri (salita-viva.js). Le auto hanno i loro. */
  davvero(q) { return !q.auto && (q.T.di === 'slitta' || (q.T.di === 'gatto' && !!q.visto.portiere)) }
  sali(q) {
    const G = this.giro, d = this.d; if (!d || G.salita || G.stacco || d.caduta || d.aria || q.perso) return false
    this.sveglia(q); const gatto = this.davvero(q); let l = 0; if (gatto && !q.f.giu && !(l = this.salita.lato(q, d.x, d.z))) { this.A?.avviso?.(q.T.di === 'gatto' ? 'Qui la portiera non si apre: non c’è posto' : 'Qui non c’è posto per salire', 'occhio', 1900); return false } if (q.corpo) this.lama.slitte.posa(q); const f = q.f, sin = Math.sin(f.rotta), cos = Math.cos(f.rotta), dx = d.x - f.x, dz = d.z - f.z; this.lato = dx * cos + dz * sin > 0 ? 1 : -1 // da che parte si sale
    const furto = !!q.chi, aPiedi = !!d.piedi; if (q.chi && !gatto) this.autisti.scaccia(q, this.lato)
    const via = () => { d.piedi?.via(); this.q = q; G.mezzo = this; this.fase = 'sale'; this.t = 0; this.parte = { x: d.x, z: d.z }; document.body.classList.add('guida'); q.preso = true; if (f.giu) this.fase = 'raddrizza'; const suoi = !this.M.pedone?.dentro, tav = suoi && d.attrezzo === 'tavola' ? latoTavola(d) : 0; this.chiSale = gatto ? { ...(tav ? accantoTavola(d.x, d.z, d.rotta, tav) : { x: d.x, z: d.z, rotta: d.rotta }), aPiedi, sci: suoi, tavola: tav } : null; if (gatto && !f.giu) this.monta(l)
      if (!q.mio) { q.mio = true; vivo.manda('reato', { tipo: 'furto', x: f.x, z: f.z, gravita: furto ? 1.5 : 0.7 }) } return null }
    if (gatto && !d.piedi && d.attrezzo === 'tavola') { d.trick = null; d.uovo = 0; G.stacco = new InPiedi(1, d, via); return true } // ci si sgancia, in piedi accanto alla tavola; a prenderla pensa salita-viva.js
    if ((d.piedi || d.attrezzo !== 'tavola') && G.staccati(1, via)) return true; via(); return true
  }
  /** Sul gatto si sale davvero: salita-viva.js. */
  monta(l) { const c = this.chiSale; this.lato = -l; this.salita.comincia(this.q, c.x, c.z, c.rotta, { ...c, l }) }
  scendi(sbalzato = null) {
    const q = this.q; if (!q) return; this.tacca?.classList.remove('su'); this.pesato = NaN; this.motore?.spegni(); this.motore = null; q.motore = false; if (sbalzato) return this.fuori(sbalzato); this.fase = 'scende'; this.t = 0; if (this.davvero(q) && !q.rotto && Math.abs(q.f.v) < 7) this.scendeVero = true
  }
  /** Il posto libero accanto al mezzo dove mettere i piedi. */
  accanto() {
    const f = this.q.f, G = this.q.T.di === 'gatto', L = G ? 3.0 : 1.25, s = Math.sin(f.rotta), c = Math.cos(f.rotta)
    for (const [la, av] of [[this.lato, 0.2], [-this.lato, 0.2], [this.lato, -1.5], [-this.lato, -1.5], [0, G ? -1.9 : -2], [0, G ? 2 : 1.9]]) { const x = f.x + c * la * L + s * av * (la ? 1 : 1.4), z = f.z + s * la * L - c * av * (la ? 1 : 1.4), u = this.urtoFisso(x, z); if ((!u || this.peso.lago.suoUrto(u)) && !this.ingombra(x, z, null)) return [x, z] }
    return [f.x + c * L * this.lato, f.z + s * L * this.lato]
  }
  /** Giù dal mezzo: con le proprie gambe, o sbalzati (`sbalzato`: { v, dx, dz }). */
  fuori(sbalzato = null) {
    const q = this.q, d = this.d, G = this.giro, U = this.salita.attiva && !sbalzato ? this.salita.qui() : null, tav = U?.tavola ? accantoTavola(U.x, U.z, U.rotta, U.tavola, -1) : null, [x, z] = tav ? [tav.x, tav.z] : U ? [U.x, U.z] : this.accanto(), rotta = U?.rotta ?? q.f.rotta; this.salita.finisci(); this.scendeVero = false; q.sci = 0; this.q = null; this.fase = ''; G.mezzo = null; document.body.classList.remove('guida'); q.x = q.f.x; q.z = q.f.z; q.giro = Math.PI - q.f.rotta
    d.metti(x, z, sbalzato ? Math.atan2(sbalzato.dx, -sbalzato.dz) : rotta); d.v = 0; d.immune = 0; d.mezzo = null; if (this.sc) { this.sc.posaPrima = null; rimetti(this.sc.tu) }
    const aPiedi = this.M.pedone?.esce?.() // salito camminando: si scende camminando, gli sci restano dove li hai lasciati
    if (sbalzato) { d.v = Math.min(14, sbalzato.v); if (!cadi(d, 'scontro', 1)) d.v = 1 } else if (!aPiedi && this.peso.lago.vale && this.peso.lago.aperta(x, z)) this.peso.lago.tuffa(d, { da: 'mezzo', giu: 1.2 }); else if (!aPiedi && tav) { d.trick = null; G.stacco = new InPiedi(-1, d, () => null) } else if (!aPiedi && d.attrezzo !== 'tavola') G.staccati(-1); this.ricorda()
  }
  /** Se qualcosa porta via chi guida (cartina, impianto): il mezzo resta dov'è. */
  molla() { const q = this.q; if (!q) return; this.salita.finisci(); this.scendeVero = false; q.sci = 0; this.motore?.spegni(); this.motore = null; this.q = null; this.fase = ''; this.giro.mezzo = null; if (this.d) { this.d.mezzo = null; this.d.immune = 0 } q.x = q.f.x; q.z = q.f.z; q.giro = Math.PI - q.f.rotta; document.body.classList.remove('guida'); if (this.sc) rimetti(this.sc.tu); if (this.sc) this.sc.posaPrima = null; const P = this.M.pedone; if (P?.dentro) { P.monta(); P.tornano?.() } this.ricorda() }
  /** Dove si lasciano restano, anche domani. */
  ricorda() { const io = this.A?.io ?? this.io; if (io) { io.mezzi = this.lista.filter((q) => q.mio && q.f && !q.perso).slice(-8).map((q) => [q.nome, q.id, Math.round(q.f.x * 10) / 10, Math.round(q.f.z * 10) / 10, Math.round(q.f.rotta * 100) / 100]); this.A?.salva?.() } }
  rimetti(io) { this.io = io; for (const [nome, id, x, z, r] of io?.mezzi ?? []) { const q = this.lista[id]; if (!q || q.nome !== nome || q.f || !Number.isFinite(x + z + r)) continue; q.x = x; q.z = z; q.giro = Math.PI - r; q.mio = true; q.guidato = false; q.spegni?.(); q.spegni = null; q.altrove = true } }

  // ───────── Un passo alla guida (da Giro.passo)
  passo(dt, m) {
    if (!this.letto) this.colCorpo(m, this.c)
    this.letto = false
    // main invia fino a 100 ms. Leggi i comandi una volta e controlla
    // gli urti su entrambe le metà, salvo espulsione o discesa.
    if (dt > .05) {
      const q = this.q
      dt *= .5
      this.guidaPasso(dt)
      if (this.q !== q) return
    }
    this.guidaPasso(dt)
  }
  guidaPasso(dt) {
    const q = this.q, f = q.f, d = this.d, c = this.c, G = q.T.di === 'gatto'
    this.t += dt
    const x0 = f.x, z0 = f.z; let gas = 0, sterzo = 0, freno = true
    if (this.fase === 'raddrizza') { f.rollio *= Math.exp(-dt * 4.2); if (Math.abs(f.rollio) < 0.04) { f.giu = false; f.metti(f.x, f.z, f.rotta, 0); this.fase = 'sale'; this.t = 0; this.urti.tonfo(q, 0.5); if (this.chiSale) this.monta(this.salita.lato(q, this.chiSale.x, this.chiSale.z) || 1) } }
    else if (this.salita.attiva) { const e = this.salita.passo(dt, c); if (e === 'fuori') return this.fuori(); if (e === 'dentro') { this.salita.finisci(); this.fase = 'sale'; this.t = 1e3 } }
    else if (this.scendeVero) { if (Math.hypot(f.vx, f.vz) < 0.08) { this.scendeVero = false; if (!this.salita.scendi(q, true, this.d.attrezzo === 'tavola' ? latoTavola(this.d) : 0)) { this.fase = 'guida'; this.t = 1; this.motore = q.vita > 0.12 ? new Motore(this.A?.suono, q.T.di, q.T.tipo) : null; q.motore = !!this.motore; this.A?.avviso?.(G ? 'Qui la portiera non si apre: sposta il gatto' : 'Qui non c’è posto per scendere', 'occhio', 2200) } } }
    if (this.salita.attiva || this.scendeVero || this.fase === 'raddrizza') void 0
    else if (this.fase === 'sale') { if (this.t > REGOLE_GUIDA.sale) { this.fase = 'guida'; this.t = 0; this.motore = q.vita > 0.12 ? new Motore(this.A?.suono, q.T.di, q.T.tipo) : null; q.motore = !!this.motore; if (!q.motore) this.A?.avviso?.('Non parte più: è distrutto', 'occhio', 2200) } }
    else if (this.fase === 'scende') { if (this.t > REGOLE_GUIDA.scende) return this.fuori() }
    else { const acceso = this.t > REGOLE_GUIDA.avvia && q.motore, forza = 0.55 + 0.45 * limita(q.vita * 1.6, 0, 1); gas = acceso ? limita(c.gas, -1, 1) * forza : 0; sterzo = limita(c.sterzo + (q.storto ?? 0), -1, 1); freno = !G && c.freno; }
    const chiuso = this.urti.salva(q, dt); if (chiuso * gas > 0) gas = 0
    this.peso.occhio = f.y; if (this.fase !== 'raddrizza' && !f.giu && !q.rotto) { f.passo(dt, { gas, sterzo, freno, carico: G ? this.lama.carico + (this.lama.cose.massa + this.lama.cose.spinge) / 380 : 0 }); this.urti.passo(q, x0, z0, dt, true) }
    if (this.q !== q) return // l'urto ci ha buttati giù
    const affonda = this.peso.passo(q, dt); if (G) { this.lama.passo(q, dt, c, x0, z0); this.pesa() } this.traccia(q, x0, z0, dt)
    for (const e of f.eventi.splice(0)) {
      if (e.tipo === 'ribalta') { this.urti.tonfo(q, 1); this.danni.botta(q, 0.12 + e.v * 0.008, null); this.scendi({ v: e.v * 0.75, dx: Math.sin(f.rotta) + Math.cos(f.rotta) * e.lato * 0.6, dz: -Math.cos(f.rotta) + Math.sin(f.rotta) * e.lato * 0.6 }); return }
      if (e.tipo === 'atterra' || e.tipo === 'tonfo') { this.urti.tonfo(q, limita(e.forza / 9, 0.1, 1)); if (this.sc) this.sc.giuV -= limita(e.forza * 0.22, 0, 1.6); if (e.forza > 8) this.danni.botta(q, (e.forza - 8) * 0.03, null); if (e.t > 0.9) this.A?.avviso?.(`Volo! ${e.t.toFixed(1).replace('.', ',')} s`, 'bene', 1500) }
    }
    if (affonda) { this.scendi(); return this.fuori() } // l'acqua è arrivata al sedile: si esce comunque, a nuoto
    this.motore?.passo(dt, f, c, q)
    // per tutto il resto del gioco chi guida è dove sta il mezzo
    const S = Math.sin(f.rotta), C = Math.cos(f.rotta); d.x = f.x; d.z = f.z; d.s = -f.z; d.y = f.y; d.rotta = f.rotta; d.v = this.fase === 'guida' ? Math.hypot(f.vx, f.vz) : 0; d.max = Math.max(d.max, d.v); d.vy = 0; d.aria = 0; d.spigolo = d.giro = d.piega = d.sbando = d.derapata = d.spazza = 0; d.corsa = undefined; d.immune = Math.max(d.immune ?? 0, 0.5); d.rischio = 0; d.mezzo = this; d.caduta = null
    d.ripido = Math.atan(Math.hypot(...f.pende)) * 57.3; this.M.piste.vicina(d.x, d.z, d.dove); return void (S + C)
  }
  /** Senza levette si guida col corpo: ci si piega di lato per girare, ginocchia piegate per il gas, dritti per frenare. */
  colCorpo(m, c) { const p = m ? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 0) : 0; c.sterzo = m ? limita(spigoloDa(m) / 32, -1, 1) : 0; c.gas = limita((p - 22) / 34, 0, 1); c.freno = false; c.su = c.giu = c.scende = c.tocca = false }

  /** Le impronte e la neve che vola. */
  traccia(q, x0, z0, dt) {
    const S = this.solca(q, dt), f = q.f, v = f.v, l = Math.hypot(f.x - x0, f.z - z0), s = Math.sin(f.rotta), c = Math.cos(f.rotta), sp = this.M.spruzzi, G = q.T.di === 'gatto', N = REGOLE_GUIDA.neve; if (f.aria) { this.orma(q, f, 0); return }
    this.orma(q, f, l, S ?? undefined); if (!sp || f.bagnato) return; /* sull’acqua niente neve: gli schizzi li fa peso.js */ const soffice = this.T.fresca(f.x, f.z); if (!G) this.solchi?.baffi(sp, f, dt, soffice, N)
    this.solchi?.zolle(this.M.fx?.zolle, f, dt, soffice, N, G); this.solchi?.coda(sp, f, dt, soffice, N, G); if (!G) {
      const n = (Math.min(5, Math.abs(v) * 0.16 + (f.pattina ?? 0) * 5) + Math.min(5, Math.abs(f.lato) * 1.3)) * (0.5 + soffice) * N; for (let k = 0; k < n; k++) { const nube = k % 2, a = f.pattina ?? 0; sp.lancia(f.x - s * 1.45 + c * caso(-0.2, 0.2), f.y + 0.1, f.z + c * 1.45 + s * caso(-0.2, 0.2), f.vx * 0.35 - s * (2 + a * 7) + caso(-0.8, 0.8), caso(0.8, 2.2 + a * 3), f.vz * 0.35 + c * (2 + a * 7) + caso(-0.8, 0.8), nube ? caso(0.25, 0.6) : 0.045, nube ? 1 : 0, f.y - 0.1) }
      if (soffice > 0.35 && Math.abs(v) > 5) for (const u of [-0.5, 0.5]) sp.lancia(f.x + s * 1.3 + c * u, f.y + 0.12, f.z - c * 1.3 + s * u, f.vx * 0.5 + c * u * 5, caso(0.8, 2.4), f.vz * 0.5 + s * u * 5, caso(0.2, 0.5), 1, f.y - 0.1)
      if (Math.abs(f.lato) > 2.5) { const u = Math.sign(f.lato); for (let k = 0; k < 3 * N; k++) sp.lancia(f.x + c * u * 0.5 + s * caso(-1.3, 1.2), f.y + 0.1, f.z + s * u * 0.5 - c * caso(-1.3, 1.2), f.vx * 0.8, caso(1, 3.4), f.vz * 0.8, k ? 0.05 : caso(0.3, 0.7), k ? 0 : 1, f.y - 0.1) }
    } else if (Math.abs(v) > 0.4) for (const u of [-1.47, 1.47]) if (Math.random() < 0.6 * N) sp.lancia(f.x - s * 2.1 + c * (u + caso(-0.5, 0.5)), f.y + caso(0.2, 0.9), f.z + c * 2.1 + s * (u + caso(-0.5, 0.5)), -s * v * 0.6 + caso(-0.4, 0.4), caso(0.3, 1.4), c * v * 0.6 + caso(-0.4, 0.4), Math.random() < 0.5 ? 0.05 : caso(0.2, 0.45), Math.random() < 0.5 ? 0 : 1, f.y - 0.1)
  }
  /** I solchi veri sotto i pattini e i cingoli di chi guida. */
  solca(q, dt) {
    const fx = this.M.fx; if (!this.M.matNeve || !fx?.tr) return null; const f = q.f, O = orme(this.M), S = (this.solchi ??= new SolchiMezzi(this.M, (x, z) => fx.tr.quota(x, z)))
    const r = S.segui(q, f, dt, this.T.fresca(f.x, f.z), q.T.di === 'gatto' && q.T.pezzi.includes('fresa') && !this.lama.fresaSu && f.v > 0.3); O.m.uniforms.uCorre.value.set((q.T.di === 'gatto' ? S.coppia : S.nastro).s, S.lunghi); return r
  }
  orma(q, f, l, scavo = undefined) {
    const G = q.T.di === 'gatto', s = Math.sin(f.rotta), c = Math.cos(f.rotta); if (!l && !f.aria) return; const tipo = G ? (q.T.pezzi.includes('fresa') && !(this.lama.fresaSu && q === this.q) && f.v > 0 ? 3 : 2) : q.T.tipo === 'montagna' ? 1 : 0
    const die = tipo === 3 ? 4.1 : G ? 2.2 : 0.9; orme(this.M).passa((q.penna ??= {}), tipo, f.x - s * die, f.z + c * die, s, -c, 1, f.aria || f.bagnato, scavo)
  }

  // ───────── Quello che si vede di chi guida e la camera (da scena.scorri)
  scena(sc, dt, posaIdeale) { this.sc = sc; posaMezzo(this, sc, dt, posaIdeale); inquadraMezzo(this, sc, dt) }

  // ───────── Tutto il resto, ogni fotogramma (da avventura.js, incontri)
  mondo(dt, S, A) {
    this.giro = S.giro; this.S = S; if (this.A !== A) { this.A = A; this.casella() } if (!S.giro || S.demo) { this.peso.lago.vale = false; return } this.ora += dt; const d = S.d, G = S.giro; if (!this.segnato) this.sullaCartina(S.R.mappa)
    lavora(this.q ? 0.4 : 1.2); this.salita.mondo(dt); if ((this.rialzo = (this.rialzo ?? 0) - dt) < 0) { this.rialzo = this.q?.T.di === 'gatto' ? 0.15 : 0.35; const J = this.M.fx?.impronta; if (J) J.vietato ??= (x, z) => { const f = this.q?.T.di === 'gatto' && this.lama.b < 1.7 ? this.q.f : null; if (!f) return false; const a = (x - f.x) * Math.sin(f.rotta) - (z - f.z) * Math.cos(f.rotta); return a > 2 && a < 7.5 && Math.hypot(x - f.x, z - f.z) < 8 }; if (this.M.mossa?.cambiati?.size) { const I = this.M.fx?.impronta; if (I?.rivedi()) { I.rifatti = false; I.aggiorna(1.4) } } orme(this.M).rialza() } let meglio = null, min = 1e9
    for (const q of this.lista) {
      if (q.perso) { if (q.emerge) q.visto.g.visible = Math.hypot(d.x - q.f.x, d.z - q.f.z) < REGOLE_GUIDA.vede; continue } const x = q.f?.x ?? q.x, z = q.f?.z ?? q.z, l = Math.hypot(d.x - x, d.z - z); if (l < REGOLE_GUIDA.pronti) prepara(q.nome, q.numero, REGOLE_GUIDA.grado); if (q.altrove && l < REGOLE_GUIDA.vede - 40) { q.altrove = false; this.sveglia(q) }
      if (q !== this.q && l < REGOLE_GUIDA.vicino[q.T.di] + (q.f ? 0.4 : 0) && l < min && !q.rotto) { min = l; meglio = q }
      if (q.f) { if (l < 45 && (q === this.q || q.f.v)) this.M.boschi?.carico?.palchi.mezzo('m' + this.lista.indexOf(q), q.f, q.T.di === 'gatto'); q.visto.g.visible = l < REGOLE_GUIDA.vede; if (q !== this.q && l < REGOLE_GUIDA.vede) this.daSolo(q, dt) }
    }
    this.peso.aggancia(d); this.peso.sciatore(d, dt, A); this.peso.occhio = this.q?.f.y ?? null; this.autisti.passo(dt, S, A); this.danni.passo(dt, S, A); this.sotto.passo(dt); { const C = this.M.boschi?.carico; if (C) C.alVolante = !!this.q } this.lama.gente?.(dt, S)
    if (this.q) { S.R.extra.gare.tregua = Math.max(S.R.extra.gare.tregua, 1); const P = S.R.extra.giochi.percorsi; P.tregua = Math.max(P.tregua, 1); this.urti.gente(this.q, dt, S) } this.investe.passo(dt, S); this.scansa.passo(dt, S)
    const libero = !this.q && !G.salita && !G.stacco && !d.caduta && !d.aria && !d.scena && !d.piedi?.nuoto && d.v < 5 && !S.R.extra.azione?.occupato && !S.R.extra.gare.attiva && !G.d.trattieni; this.puo = libero && !this.cannone.e ? meglio : null; const c = this.cannone.accanto(d, dt); this.spara = libero && !this.cannone.e && !meglio ? c : null; this.cartello()
  }
  /** Un mezzo senza nessuno alla guida: scivola, si ferma, si ribalta, e lo si può spingere. */
  daSolo(q, dt) {
    if (dt > .05 && !q.corpo) {
      dt *= .5
      this.liberoPasso(q, dt)
      if (q.perso || !q.f || q === this.q) return
    }
    this.liberoPasso(q, dt)
  }
  liberoPasso(q, dt) {
    if (q.corpo) return this.lama.slitte.passo(q, dt) /* sulla lama del gatto */; const f = q.f, x0 = f.x, z0 = f.z; if (f.giu) { const l = Math.sign(f.rollio) || 1, a = l * (q.T.di === 'gatto' ? 0 : 1.5); f.rollio += (a - f.rollio) * Math.min(1, dt * 5); const v = Math.hypot(f.vx, f.vz); if (v > 0.1) { const k = Math.max(0, v - dt * 5.5) / v; f.vx *= k; f.vz *= k; f.x += f.vx * dt; f.z += f.vz * dt; f.rotta += l * v * 0.12 * dt; this.urti.passo(q, x0, z0, dt, false) } f.y = this.T.h(f.x, f.z); f.eventi.length = 0; f.pende[0] *= 0.9; f.becco += (Math.atan((this.T.h(f.x + Math.sin(f.rotta), f.z - Math.cos(f.rotta)) - f.y)) - f.becco) * Math.min(1, dt * 5); q.visto.segui(f, dt); return }
    if (q.rotto) { if (this.peso.passo(q, dt)) q.visto.segui(f, 0); q.visto.segui(f, dt); return } /* va a fondo da solo: nessuno lo tiene, non trascina nessuno */ if (q.quieto && Math.hypot(f.vx, f.vz) < 0.02 && !q.brucia && !f.aria && (q.quieto += dt) > 1 && !q.scosso) return
    q.scosso = false; this.urti.salva(q, dt); const g = q.chi && q.chi.fa ? q.chi.fa : null; f.passo(dt, { gas: g?.gas ?? 0, sterzo: g?.sterzo ?? 0, freno: !g, carico: 0 }); if (Math.hypot(f.x - x0, f.z - z0) > 1e-4) { this.urti.passo(q, x0, z0, dt, false); this.orma(q, f, 1); q.quieto = 0 } else q.quieto = (q.quieto ?? 0) + dt || 1e-3
    for (const e of f.eventi.splice(0)) if (e.tipo !== 'ribalta') this.urti.tonfo(q, limita(e.forza / 9, 0.1, 1)); this.peso.passo(q, dt); q.visto.segui(f, dt)
  }

  // ───────── Cartellino, cartina, clacson
  casella() {
    if (this.box || typeof document === 'undefined') return; document.head.append(Object.assign(document.createElement('style'), { textContent: STILE })); const b = this.box = Object.assign(document.createElement('div'), { id: 'guidaBox' }); (document.getElementById('sci') ?? document.body).append(b); b.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-usa]')) { e.preventDefault(); e.stopPropagation(); this.usa() } })
  }
  segno(k) { return (this.A?.segno?.(k) ?? '').replace('#i-cambia"', '#i-foto"') /* col dito «Da dentro» non ha un tasto suo: si disegna la macchina da presa */ }
  cartello() {
    if (this.cannone.e || (this.spara && !this.q && !this.puo)) { const su = !!this.cannone.e, cosa = `cannone${su}${document.body.dataset.leva}`; if (cosa === this.scritto || !this.box) return; this.scritto = cosa; this.box.classList.add('su'); const t = (k, n, f = '') => `<button type="button" ${k === 'usa' ? 'data-usa' : 'tabindex="-1"'} class="${f}">${this.segno(k)}${n}</button>`; this.box.innerHTML = su ? t('usa', 'Lascia') + t('salto', 'Spara neve', 'forte') : t('usa', 'Comanda <small>Cannone sparaneve</small>', 'forte'); return }
    const q = this.q ?? this.puo, cosa = !q ? '' : `${this.q ? this.fase : 'fuori'}${q.id}${q.chi ? 'c' : ''}${q.f?.giu ? 'g' : ''}${this.q && q.T.di === 'gatto' ? this.lama.dice() : ''}${document.body.dataset.leva}`; if (cosa === this.scritto || !this.box) return; this.scritto = cosa; this.box.classList.toggle('su', !!q && (!this.q || this.fase === 'guida')); if (!q) return
    const G = q.T.di === 'gatto', t = (k, n, f = '') => `<button type="button" ${k === 'usa' ? 'data-usa' : 'tabindex="-1"'} class="${f}">${this.segno(k)}${n}</button>`
    this.box.innerHTML = this.q ? t('usa', 'Scendi') + (G ? t('salto', ...LAMA_DICE[this.lama.dice()]) + (this.lama.dice() === 'carica' ? t('trick', 'Rovescia <small>tieni premuto</small>') : '') : t('salto', 'Derapa')) : t('usa', `${q.f?.giu ? 'Raddrizza e sali' : q.chi ? 'Ruba' : 'Sali'} <small>${q.T.nome}</small>`, 'forte')
  }
  /** Quanta neve porta la lama: una barretta che si riempie. */
  pesa() { const L = this.lama, m = Math.round(L.inPala * 10) / 10 + Math.round(L.cose.massa / 10) * 1000, neve = m % 1000, kg = Math.round(L.cose.massa / 10) * 10; if (m === this.pesato || !this.box) return; this.pesato = m; let o = this.tacca; if (!o) { o = this.tacca = Object.assign(document.createElement('div'), { id: 'guidaNeve', innerHTML: '<i></i><b></b>' }); (document.getElementById('sci') ?? document.body).append(o) } o.classList.toggle('su', m > 0); o.style.setProperty('--k', Math.min(1, neve / 3.2 + kg / 2600)); o.lastChild.textContent = [neve > 0 && `${neve.toFixed(1).replace('.', ',')} m³`, kg > 0 && `${kg} kg`].filter(Boolean).join(' · ') }
  clacson() { const s = this.A?.suono; if (!s) return; for (const f of this.q.T.di === 'gatto' ? [233, 294] : [392, 494]) s.nota?.(f, 0.42, 0.12); vivo.manda('clacson', { x: this.q.f.x, z: this.q.f.z }) }
  sullaCartina(mappa) {
    if (!mappa) return; this.segnato = true; const piccola = mappa.piccola.bind(mappa), tracciati = mappa.tracciati.bind(mappa), segno = (c, x, y, r, q) => { c.save(); c.translate(x, y); c.fillStyle = q.mio ? '#f0680a' : '#3c5876'; c.strokeStyle = '#fff'; c.lineWidth = r * 0.3; c.beginPath(); c.roundRect(-r, -r * 0.62, r * 2, r * 1.24, r * 0.3); c.fill(); c.stroke(); c.fillStyle = '#fff'; if (q.T.di === 'gatto') { c.fillRect(-r * 0.6, -r * 0.3, r * 0.75, r * 0.6); c.fillRect(r * 0.5, -r * 0.42, r * 0.18, r * 0.84) } else { c.fillRect(-r * 0.65, -r * 0.14, r * 1.1, r * 0.34); c.fillRect(r * 0.2, -r * 0.36, r * 0.2, r * 0.3) } c.restore() }
    const tutti = () => this.lista.filter((q) => q !== this.q && !q.perso && (q.mio || q.T.di === 'gatto' || q.id % 2 === 0))
    mappa.piccola = (tela, x, z, rotta) => { piccola(tela, x, z, rotta); const c = tela.getContext('2d'), L = tela.width, k = L / 160, [a, b] = mappa.P([x, z]); for (const q of tutti()) { const [u, v] = mappa.P([q.f?.x ?? q.x, q.f?.z ?? q.z]), X = L / 2 + (u - a) * k, Y = L / 2 + (v - b) * k; if (X > 6 && Y > 6 && X < L - 6 && Y < L - 6) segno(c, X, Y, L / 26, q) } }
    mappa.tracciati = (c, u) => { tracciati(c, u); if (!mappa.daVicino) for (const q of this.lista) if (q.mio && q !== this.q && !q.perso) segno(c, ...mappa.P([q.f?.x ?? q.x, q.f?.z ?? q.z]), 9 * u, q) }
  }
}
export { GATTO, SLITTA, THREE, verso }
