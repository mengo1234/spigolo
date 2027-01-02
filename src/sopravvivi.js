// La vita nel mondo aperto: tiene insieme fiato, zaino, rifugi e finale. Il gioco chiama solo `vivi` a ogni quadro e `smetti` quando si esce.
// Vale solo in giro per la montagna: mai a scuola, in dimostrazione, nei primi passi o in gara.
import { nomeRifugio } from './insegne.js'
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { Fiato, RISERVA, svolta } from './fiato.js'
import { CIBI, POSTI, riscatto } from './dispensa.js'
import { Zaino } from './zaino.js'
import { Sacca } from './sacca.js'
import { Bancone, cercaPosti } from './bancone.js'
import { Locanda, DISEGNI } from './locanda.js'
import { Negozio } from './negozio.js'
import { Finale } from './finale.js'
import { Scelta } from './scelta-corpo.js'
import { SuoniGioco } from './suoni-gioco.js'
import { soffri } from './male.js'
import { cadi, PERCHE } from './caduta.js'
import { NUVOLA } from './spruzzi.js'

PERCHE.brillo = 'Un bicchiere di troppo'
/** Secondi di tempo a energia finita prima che faccia notte. */
export const GRAZIA = 24
const STILE = `@media (orientation:landscape){.libero:not(.inLocanda) .pillole{flex-wrap:wrap;max-width:calc(50vw - 110px)}}.pillole .vita{gap:8px!important}.vita svg{height:.86em;width:auto;color:#ffc62b}.vita div{width:clamp(66px,17vmin,120px);height:.42em;border-radius:1em;background:rgba(0,0,0,.42);overflow:hidden}.vita div i{display:block;height:100%;border-radius:1em;background:#35d583;transform-origin:0 0;transition:transform .4s,background .4s}.vita.media i{background:#ffb020}.vita:is(.bassa,.finita) i{background:#ff4b36}.vita:is(.bassa,.finita) svg{color:#ff6b57;animation:battiVita 1.1s infinite}.vita.finita{border-color:#ff6b57!important}@keyframes battiVita{12%{transform:scale(1.28)}30%{transform:none}}
.pillole .sacca{pointer-events:auto;cursor:pointer}.sacca svg{height:.92em;width:auto}.sacca.vuota{opacity:.55}.sacca.serve{animation:sacca 1.2s infinite;border-color:var(--oro)!important}@keyframes sacca{50%{transform:scale(1.07)}}body:not(.libero) .pillole :is(.vita,.sacca){display:none}body.senzaVita .pillole :is(.vita,.sacca){display:none}
#ombraVita{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(95% 75% at 50% 48%,transparent 52%,rgba(10,18,38,.75))}`

class Vita {
  constructor(S, A, scena, io) {
    this.io = io; this.scena = scena; this.mondo = scena.ap; this.fiato = new Fiato(io, { suCambio: (l) => { vivo.manda('energia', { quanta: this.fiato.energia, livello: l }) }, salva: () => A.salva() })
    const X = S.R.extra; this.zaino = new Zaino(this.fiato); const regole = { feste: X.festa.posti, sgombro: (x, z) => X.pista.tutti.every((q) => Math.hypot(q.x - x, q.z - z) > 3.4) /* le rastrelliere degli sci coprivano chi ordina */ && !X.giochi.percorsi.occupa(x, z, 6) && X.gare.lista.every((g) => Math.hypot(g.a[0] - x, g.a[1] - z) > 26) && this.mondo.impianti.every((i) => [i.valle, i.monte].every(([a, b]) => Math.hypot(a - x, b - z) > 22)) }; this.posti = cercaPosti(this.mondo, regole)
    this.banco = new Bancone(this.mondo, this.posti, regole); this.locanda = new Locanda({ fiato: this.fiato, zaino: this.zaino, banco: this.banco, mondo: this.mondo }); this.finale = new Finale({ mondo: this.mondo, svegliati: (p) => this.svegliati(p) }); this.scelta = new Scelta(); this.gioco = new SuoniGioco(A.suono); this.aperto = new Sacca({ fiato: this.fiato, scelta: this.scelta, A, r: scena.r, scena, roba: () => X.inGiro.roba, segno: (k) => X.inGiro.comandi.segno(k), mangia: (id) => { this.zaino.apri(id); this.gioco.graffio() } })
    this.negozio = new Negozio({ mondo: this.mondo, scena }) // il negozio di sci sotto la Stub'n
    vivo.su('comando', ({ che, giu }) => { if (che === 'zaino' && giu && !X.giochi.percorsi.attiva?.V.vivo?.impegna) this.mangia(true) }) // nella valanga lo zaino è la maniglia dell'airbag
    document.head.append(Object.assign(document.createElement('style'), { textContent: STILE })); const P = document.querySelector('.pillole')
    this.barra = Object.assign(document.createElement('span'), { className: 'vita', innerHTML: `${DISEGNI.forza}<div><i></i></div>` }); this.barra.setAttribute('role', 'meter'); this.barra.setAttribute('aria-label', 'Energia'); this.sacca = Object.assign(document.createElement('span'), { className: 'sacca', innerHTML: `${DISEGNI.zaino}<b>0</b>` }); this.sacca.setAttribute('role', 'button'); this.sacca.setAttribute('aria-label', 'Mangia dallo zaino'); this.sacca.onclick = () => vivo.manda('comando', { che: 'zaino', giu: true, dx: 0, dy: 0, da: 'dito' }); P.append(this.barra, this.sacca)
    this.ombra = Object.assign(document.createElement('div'), { id: 'ombraVita' }); document.getElementById('sci').prepend(this.ombra)
    this.nome = {}
  }
  /** Mangia al volo dallo zaino. */
  mangia(scegli = false) {
    const S = this.S; if (!S?.d || S.fase === 'pausa' || !this.accesa || this.locanda.attiva || this.negozio.attiva || this.finale.attivo || this.aperto.attiva || S.giro.salita || S.giro.stacco || S.d.caduta || S.d.aria) return; const I = S.R.extra.inGiro; if (scegli && I.riponi()) return
    if (scegli && S.d.v < 2.2 && (this.zaino.quanti || this.fiato.v.carne?.length || I.roba.dentro || S.R.extra.azione?.armi?.zaino?.length) && !this.zaino.ora && this.aperto.apri(S)) { this.gioco.graffio(); return } // da fermi si guarda dentro e si sceglie; in corsa esce da sé la cosa giusta
    if (this.zaino.apri()) { this.gioco.graffio(); return } if (!this.zaino.ora && !(this.vuotoDetto > this.fiato.t)) { this.vuotoDetto = this.fiato.t + 20; this.A.voce.di(this.fiato.v.carne?.length || I.roba.dentro || S.R.extra.azione?.armi?.zaino?.length ? 'Fermati, e lo zaino si apre' : 'Lo zaino è vuoto') }
  }
  svegliati(persi) {
    const { S, A, io, fiato } = this, d = S.d, [p] = this.banco.vicino(d.x, d.z); if (persi) A.moneta(-persi)
    fiato.v.energia = 0.7; fiato.v.caldo = 0.5; fiato.v.ebbro = 0; fiato.v.tasca = true; fiato.dai(0); fiato.avviso(); A.salva(); this.locanda.entra({ S, A, scena: this.scena, io, posto: p, sveglio: true }); this.locanda.t = 0.33
  }
  /** Dove si arriva a un rifugio: da ogni pista che gli passa vicino e non sta più in basso, così non si gira in tondo. */
  arrivi(rete) {
    return this.posti.filter((p) => !p.rotto).flatMap((p) => {
      const y = this.mondo.grezza(...p.tu), m = (x, z) => ({ x, z, y: this.mondo.grezza(x, z), nome: nomeRifugio(p.nome), figura: 'casa', p }), D = new Map(); for (const i of rete.attorno(...p.tu, 100)) { if (rete.P[i] < 0 || rete.Q[i] < y - 1) continue; const l = Math.hypot(rete.X[i] - p.tu[0], rete.Z[i] - p.tu[1]), q = D.get(rete.P[i]); if (!q || l < q[0]) D.set(rete.P[i], [l, i]) }
      return D.size ? [...D.values()].map(([, i]) => m(rete.X[i], rete.Z[i])) : [m(...p.tu)]
    })
  }
  /** Meta della guida: un rifugio, quando il fiato è corto. */
  meta(S) {
    const G = S.R.extra.guida, serve = !!(this.accesa && !this.finale.attivo && (this.cerca = this.fiato.energia < (this.cerca ? 0.5 : 0.3))); if (!serve) return false
    if (G.chiave === 'rifugio' && G.campo && G.strada) return true; if (this.lontano > this.fiato.t) return false
    G.cerca('rifugio', this.arrivi(G.rete)); for (const m of G.campo?.mete ?? []) if (m.p) { m.x = m.p.tu[0]; m.z = m.p.tu[1] } // la strada finisce sul cerchio davanti al banco
    if (!(G.strada = G.rete.strada(G.campo, S.d.x, S.d.z))) { this.lontano = this.fiato.t + 12; G.chiave = null; return false } // da qui non ci si arriva: riprova più avanti
    G.corsa = null; return true
  }

  passo(S, dt, A) {
    this.S = S; this.A = A; const d = S.d, X = S.R.extra, G = X.gare, { fiato, zaino, banco, locanda, finale, scena } = this, sal = !!S.giro.salita, gara = !!(G.attiva || G.griglia)
    const storia = X.vivi?.mio && !locanda.attiva && !finale.attivo; // mentre si parla con qualcuno o si fa una missione il fiato aspetta
    this.accesa = !(S.demo || S.passi || gara || storia); const fuori = !!X.giochi.percorsi.attiva; document.body.classList.toggle('senzaVita', !this.accesa); d.ritocca ??= (p, q) => this.posa(p, q); d.ripresa ??= (a, b) => this.ripresa(a, b)
    if (!this.accesa) { this.via(); d.rollio = 0; S.fermati = d.scena = false; return }
    if (!locanda.attiva) for (const p of this.posti) if (!p.sodo && banco.verifica(p) && X.guida.chiave === 'rifugio') X.guida.chiave = null // il banco si è spostato: la freccia lo segue
    if (finale.attivo) finale.passo(dt); else if (locanda.attiva) { fiato.v.ebbro = Math.max(0, fiato.v.ebbro - dt / 260); fiato.fase += dt * 0.25; soffri(d, dt, 14); locanda.passo(dt, S.m) } else if (this.negozio.attiva) { fiato.fase += dt * 0.25; soffri(d, dt, 14); this.negozio.passo(dt, S.m) } else if (this.aperto.attiva) { d.trattieni = true; fiato.fase += dt * 0.3; zaino.tempo(dt); this.aperto.passo(dt, S.m); if (d.caduta || sal) this.aperto.chiudi() } else this.scia(dt, d, { sal, fuori })
    S.fermati = d.scena = locanda.attiva || this.negozio.attiva || finale.attivo || this.aperto.attiva // d.scena: niente salti con le levette, il tasto dice «sì»
    banco.passo(dt, d.x, d.z, { segno: !S.fermati && !sal, stanco: fiato.stanco }); this.guarda(dt)
    d.rollio = S.fermati || sal ? 0 : fiato.giri * (0.085 * Math.sin(fiato.t * 0.9) + 0.03 * Math.sin(fiato.t * 2.1)); this.sbircia(dt, sal)
  }

  scia(dt, d, { sal, fuori }) {
    const { fiato, zaino, banco, locanda, S, A } = this, prima = d.v; fiato.passo(dt, d, { salita: sal, fuori }); locanda.dopo = Math.max(0, locanda.dopo - dt); if (sal) { zaino.lascia(); return }
    const e = fiato.frena(dt, d); if (e === 'inciampo') { this.gioco.neve(); this.ansima(1.4) } else if (e === 'crolla') cadi(d, 'brillo', Math.random() < 0.5 ? -1 : 1)
    if (d.caduta && zaino.ora) zaino.lascia()
    const z = zaino.passo(dt, this.scena.tu); if (z === 'morso') this.gioco.soffio(1900, 700, 0.12, 0.16, { q: 2 }); else if (z?.finito) { vivo.manda('consuma', { id: z.finito, prezzo: CIBI[z.finito].prezzo }); this.gioco.premio() }
    if (!zaino.ora && S.m && !d.caduta && !d.aria) this.scelta.schiena(S.m, S.leva)
    if (fiato.livello === 'bassa') this.finale.prepara()
    if (!fuori && !vivo.padrone && !d.caduta && !d.aria) this.avvisa(fiato.avviso())
    if (fiato.energia < RISERVA && fiato.energia > 0 && !fuori && !vivo.padrone && (this.cuore = (this.cuore ?? 0) - dt) <= 0) { this.cuore = 1.05; this.gioco.scivola(74, 42, 0.13, 0.3, 'sine'); this.gioco.scivola(66, 38, 0.15, 0.2, 'sine', 0.24) } // a riserva si sente il cuore
    if (fuori || vivo.padrone) { if (this.negozio.segno) this.negozio.segno.visible = false; return }
    if (!d.caduta && !d.aria && this.negozio.fuori(dt, S, A)) return
    // il rifugio: ci si ferma sul cerchio, e chi è stanco viene aiutato a frenare
    const [p, D] = banco.vicino(d.x, d.z); if (p && banco.qui === p && !p.rotto && !d.caduta && !d.aria) {
      const vuole = this.cerca || fiato.energia < 0.5; if (locanda.lasciato === p && locanda.dopo > 0 && !(D > 25)) { if (D > 14) locanda.dopo = Math.min(locanda.dopo, 1) } else {
        if (D < (fiato.energia < RISERVA ? 30 : 17) && vuole) { const a = Math.atan2(p.tu[0] - d.x, d.z - p.tu[1]) - (d.corsa ?? d.rotta), w = Math.atan2(Math.sin(a), Math.cos(a)); svolta(d, Math.max(-1.6, Math.min(1.6, w)) * dt * 1.7); d.v += (Math.min(d.v, 2.4 + D * 0.32) - d.v) * (1 - Math.exp(-dt * 3)) }
        if (D < (vuole ? 5 : 3) && d.v < (vuole ? 6 : 3.4)) { const va = () => { if (!locanda.attiva) locanda.entra({ S, A, scena: this.scena, io: this.io, posto: p }) }; if (!S.giro.stacco && !S.giro.staccati(1, va)) va(); return } // sci in spalla, poi dentro
      }
    }
    // finita: quello che c'è nello zaino si mangia da solo; se non c'è niente, il tempo per un ultimo tentativo e poi la notte
    if (fiato.energia <= 0) { if (zaino.quanti && !zaino.ora) this.mangia(); else if (!zaino.ora && fiato.sfinito > GRAZIA && !d.caduta && !d.aria) { zaino.lascia(); this.finale.parti({ S, A, scena: this.scena, io: this.io, persi: riscatto(this.io.monete) }) } else if (fiato.sfinito > 6 && !this.scaldata) { this.scaldata = true; this.finale.scalda(this.scena) } }
  }

  /** Tre avvisi, ognuno più forte e mai ripetuto: la freccia, la distanza col cuore che batte, la caramella in tasca. */
  avvisa(che) {
    if (!che) return; const { zaino, banco, S, A } = this, d = S.d, [p, D] = banco.vicino(d.x, d.z), m = p ? Math.max(50, Math.round(D / 50) * 50) : 0, dove = !p ? 'cerca un rifugio' : m < 1000 ? `il rifugio è a ${m} metri` : `il rifugio è a ${String(Math.round(m / 100) / 10).replace('.', ',')} chilometri`
    if (che === 'stanco') A.voce.di(zaino.quanti ? 'Sei stanco. Una mano alla schiena: mangia qualcosa' : 'Sei stanco. Segui la freccia: c’è un rifugio', { forza: true })
    else if (che === 'riserva') A.voce.di(zaino.quanti ? 'Ultime forze: mangia dallo zaino!' : `Ultime forze: ${dove}`, { forza: true })
    else { A.voce.di(`Toh, una caramella in tasca! Ancora due minuti: ${dove}`, { forza: true }); A.avviso?.('Caramella!', 'bene', 1800); this.gioco.premio() }
    vivo.manda('avviso', { che })
  }
  /** Il fiato che si vede: uno sbuffo a ogni respiro, più grosso e più fitto se sei stanco. */
  sbircia(dt, sal) {
    const f = this.fiato, giro = Math.floor(f.fase), q = f.fase - giro; if (sal || this.scena.salta || this.finale.t > 10.7 && this.finale.attivo) return
    if (q < 0.42) { if ((this.sb = (this.sb ?? 0) - dt) <= 0) { this.sb = 0.075; this.sbuffo(0.35 + 0.9 * f.stanco) } } if (giro !== this.giro) { this.giro = giro; if (f.stanco > 0.35 && !this.locanda.attiva) this.ansima(0.3 + 0.7 * f.stanco) }
  }
  sbuffo(k) {
    const tu = this.scena.tu, d = this.S.d, t = tu.punti.testa ?? tu.testa; if (!t) return; if (t.isVector3) tu.gruppo.localToWorld(V.copy(t)); else t.getWorldPosition(V)
    const a = d.rotta, sx = Math.sin(a), sz = -Math.cos(a), v = d.v; V.x += sx * 0.2; V.z += sz * 0.2; V.y -= 0.05
    this.scena.fxAp.sp.lancia(V.x, V.y, V.z, sx * (v * 0.8 + 0.7) + (Math.random() - 0.5) * 0.3, 0.25 + 0.2 * Math.random(), sz * (v * 0.8 + 0.7) + (Math.random() - 0.5) * 0.3, 0.05 + 0.07 * k, NUVOLA, V.y - 2.2, 0.22 + 0.2 * k)
  }
  ansima(k) { this.gioco.soffio(900, 420, 0.42, 0.05 + 0.1 * k, { q: 0.7, attacco: 0.1 }); this.gioco.soffio(1500, 2300, 0.3, 0.025 + 0.05 * k, { q: 0.8, quando: 0.5, attacco: 0.12 }) }

  posa(p, dt) {
    const { locanda, finale, fiato, zaino, scena, S: { d } } = this; if (!this.accesa) return p; zaino.guarda = this.aperto.attiva; scena.tu.zaino && zaino.addosso(scena.tu); this.dopoPosa = true
    if (finale.attivo) return finale.posa(p); if (locanda.attiva && locanda.k) return locanda.posa(p); if (p.caduto) return p
    const q = zaino.posa(fiato.posa(p, dt, 0.35), d.avantiPetto), W = (d.pesoBraccia ??= [0, 0]); W[0] = fiato.peso; W[1] = Math.max(fiato.peso, zaino.peso); return q
  }
  /** Chiamata dopo la posa e prima di puntare la camera: qui le mani sono al loro posto. */
  ripresa(pos, mira) { const { locanda, finale, zaino, scena } = this; if (!this.accesa) return false; if (locanda.attiva) { locanda.segui(scena.tu); locanda.ripresa(pos, mira); return true } if (this.negozio.attiva && this.negozio.ripresa(pos, mira)) return true; if (finale.attivo) { finale.ripresa(pos, mira); return true } zaino.segui(scena.tu); return false }

  /** La barra e lo zaino in alto: si toccano solo quando cambiano. */
  guarda() {
    const f = this.fiato, N = this.nome, e = Math.round(f.energia * 50) / 50, m = this.zaino.quanti, q = m + (f.v.carne?.length ?? 0) + (this.S.R.extra.inGiro.roba.dentro ?? 0), serve = m > 0 && f.energia < 0.35 && !this.zaino.ora
    if (N.e !== e) { N.e = e; this.barra.querySelector('i').style.transform = `scaleX(${e})`; this.barra.setAttribute('aria-valuenow', Math.round(e * 100)) } if (N.l !== f.livello) { N.l = f.livello; this.barra.className = `vita ${f.livello}` }
    if (N.q !== q || N.s !== serve) { N.q = q; N.s = serve; this.sacca.lastElementChild.textContent = q; this.sacca.className = `sacca${q ? '' : ' vuota'}${serve ? ' serve' : ''}`; this.sacca.title = `Nello zaino: ${q}` }
    const o = this.finale.attivo || this.locanda.attiva || this.aperto.attiva ? 0 : Math.round(Math.max(0, (0.16 - f.energia) / 0.16, 0.8 * (f.affanno ?? 0) ** 1.5) * (0.75 + 0.25 * Math.sin(f.fase * 6.283)) * 40) / 40; if (N.o !== o) { N.o = o; this.ombra.style.opacity = o }
  }
  via() { this.aperto.chiudi(true); this.locanda.sgombra(); this.negozio.sgombra(); if (this.negozio.segno) this.negozio.segno.visible = false; this.finale.chiudi(); this.zaino.lascia(); if (this.nome.o) { this.nome.o = 0; this.ombra.style.opacity = 0 } if (this.banco.segno) this.banco.segno.visible = false }
}
const V = new THREE.Vector3()
let vita = null
/** A ogni quadro nel mondo aperto. */
export function vivi(S, dt, A, scena, io) { if (!vita) { if (S.demo || S.passi) return; vita = new Vita(S, A, scena, io) } vita.passo(S, dt, A) }
/** Dietro al sipario del caricamento: il banco vicino a dove si parte e chi ci serve. Torna vero quando si può aprire. */
export function preparaVivi(S, A, scena, io) { if (S.demo || S.passi || !S.d) return true; try { vita ??= new Vita(S, A, scena, io); return vita.banco.prepara(S.d.x, S.d.z) } catch (e) { console.warn('[banco]', e); return true } }
/** La guida punta a un rifugio? */
export const affamato = (S) => !!vita?.meta(S)
/** Si esce dal mondo aperto: tutto torna com'era. */
export function smetti() { if (!vita) return; vita.via(); document.body.classList.remove('senzaVita'); if (vita.S?.d) { vita.S.d.ritocca = vita.S.d.ripresa = null; vita.S.d.scena = false } vita.scena.tu.zaino && (vita.scena.tu.zaino.visible = false); vita.A?.salva() }
export const dentro = () => vita
