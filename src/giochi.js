// Pedane, cubi e percorsi segreti: chi li crea, chi li fa andare avanti, e che cosa dicono al giocatore.
import { Percorsi, VIE } from './percorsi-segreti.js'
import { Yeti, cercaTane } from './yeti.js'
import { Stranezze, cercaPosti } from './stranezze.js'
import { Zampillo, figura } from './percorsi-porte.js'
import { COLORI, DISEGNI, bollino } from './segnali.js'
import { SuoniGioco } from './suoni-gioco.js'
import { Nevischio } from './nevischio.js'
import { Pedane, posti } from './pedane.js'
import { Cubi, OGGETTI } from './cubi.js'
import { Sfide } from './sfide.js'
import { ScenaValanga, prepara } from './valanga-scena.js'
import { DisegnoSfide } from './sfide-disegno.js'
import { segreti, guardati, completati } from './segreti.js'

const secondi = (t) => `${t.toFixed(1).replace('.', ',')} s`
for (const v of VIE) { DISEGNI[v.id] = (c) => figura(c, v.id); COLORI[v.id] = v.colore }

export class Giochi {
  /** Va creato prima delle sorprese e della neve: modella il terreno e sgombra il bosco. */
  constructor(mondo) { this.M = mondo; this.spiegati = new Set(); this.percorsi = new Percorsi(mondo); this.tane = cercaTane(mondo, (x, z, r) => this.percorsi.occupa(x, z, r))
    const P = this.percorsi, posti = this.posti = cercaPosti(mondo, (x, z, r) => P.occupa(x, z, r), this.tane.flatMap((t) => [[t.x, t.z, 34], [t.ex, t.ez, 26]]), this.tane), occupa = P.occupa.bind(P); P.occupa = (x, z, largo = 8) => occupa(x, z, largo) || posti.dentro(x, z, Math.min(largo, 6)) } // chi mette roba in giro chiede qui se il posto è libero

  arreda({ altezza, libero, gare, sorprese, mappa, percorsi, gente }) {
    const { M, percorsi: P } = this, scena = M.scena
    this.altezza = altezza; this.sorprese = sorprese
    this.nevischio = new Nevischio(scena, M, 500)
    sorprese.yeti = this.yeti = new Yeti({ scena, altezza, mondo: M, polvere: this.nevischio, tane: this.tane })
    this.stranezze = new Stranezze({ scena, M, altezza, polvere: this.nevischio, posti: this.posti, yeti: this.yeti, occupa: (x, z, r) => P.occupa(x, z, r) })
    P.polvere = this.nevischio; P.arreda(scena); this.zampillo = new Zampillo(scena)
    this.segni = P.lista.map((V) => { const b = bollino(V.id); b.visible = false; scena.add(b); return b })
    this.sullaCartina(mappa)
    // pedane e cubi: sulle piste larghe, lontani da partenze, trampolini, pupazzi e porte segrete
    const da = (l, x, z, r) => l.every((q) => Math.hypot(q.x - x, q.z - z) > r), dove = {}
    const buono = (x, z, tx, tz) => M.piste.vicina(x, z, dove).margine > 4 && libero(x, z) && !P.occupa(x, z, 16) && gare.lista.every((g) => Math.hypot(g.a[0] - x, g.a[1] - z) > 40) && da(sorprese.pupazzi, x, z, 9)
      && sorprese.rampe.every((r) => { const dx = x - r.x, dz = z - r.z, u = dx * r.tx + dz * r.tz, l = Math.abs(dx * r.tz - dz * r.tx); return l > 8 || u < -48 || u > 40 }) && !M.urto(x, z)
    const pendenza = (x, z, tx, tz) => (altezza(x - tx * 6, z - tz * 6) - altezza(x + tx * 6, z + tz * 6)) / 12, lunghi = percorsi.filter((q) => q.lunga > 260 && q.w > 11)
    const piane = posti({ percorsi: lunghi, pendenza, buono, quanti: 24, ogni: 430, primo: 150, lontane: 190, seme: 1, pendii: [0.07, 0.27] })
    for (const g of gare.lista) M.gobbe?.spiana(g.a[0], g.a[1], 9); for (const q of piane) M.gobbe?.spiana(q.x, q.z, 4.5); for (const r of sorprese.rampe) M.gobbe?.spiana(r.x, r.z, 12) // qui la neve resta piana
    this.pedane = new Pedane({ scena, altezza, posti: piane })
    const file = posti({ percorsi: lunghi, pendenza, buono: (x, z, tx, tz) => buono(x, z, tx, tz) && da(piane, x, z, 34), quanti: 40, ogni: 300, primo: 70, lontane: 130, scarto: 0.35, seme: 5, pendii: [0.02, 0.36] })
    this.cubi = new Cubi({ scena, altezza, posti: file, polvere: this.nevischio, gente: () => this.bersagli(gente.lista), sorprese, urto: (x, z) => M.urto(x, z), mondo: M }); this.cubi.pista = (x, z) => { const q = M.piste.vicina(x, z, dove); return q.margine > -12 ? q : null }
  }
  /** Lo yeti del bosco (yeti.js): si muove solo se sei libero; mentre ti insegue niente sfide e niente vie segrete. */
  bestia(S, dt, A, G) {
    const Y = this.yeti, X = S.R.extra; if (!Y.tana) return null; if (Y.liv === 0 && this.record?.yeti) Y.liv = this.record.yeti
    const puo = !!this.sfide?.puo(S) && !this.sfide.fase && !X.gare.attiva && !X.gare.griglia
    this.stranezze.passo(dt, S.d, S, A, G, !this.percorsi.attiva && !X.gare.attiva && !this.yeti.caccia && !S.fermati)
    for (const e of Y.passo(dt, S.d, puo)) {
      if (e.tipo === 'russa') G.soffio(240, 90, 1.1, 0.16 * e.forza, { tipo: 'lowpass', attacco: 0.4 })
      else if (e.tipo === 'sveglio') { G.neve(); G.crepa() }
      else if (e.tipo === 'ruggito') { G.ruggito(); if (Y.stato === 'sveglia') { A.avviso('Scappa!', '', 1700); A.voce.di('Lo yeti! Scappa!') } }
      else if (e.tipo === 'passo') A.suono.nota?.(46 + 10 * Math.random(), 0.16, 0.26 * e.forza)
      else if (e.tipo === 'gesto') { G.scivola(e.che === 'balzo' ? 110 : 90, e.che === 'balzo' ? 260 : 150, 0.5, 0.2, 'sawtooth') }
      else if (e.tipo === 'tiro') G.soffio(900, 2400, 0.4, 0.25)
      else if (e.tipo === 'tonfo' || e.tipo === 'botto') G.splat()
      else if (e.tipo === 'schivato') { A.moneta(2); A.suono.nota?.(660 + 60 * e.n, 0.16); A.suono.nota?.(880 + 80 * e.n, 0.2, 0.1, 0.08) }
      else if (e.tipo === 'colpito') { G.splat(); A.suono.botta?.() }
      else if (e.tipo === 'amico') { delete A.record.tazza; G.sorso(); this.stranezze.trovata({ id: 'cioccolata' }, { A, G }); A.voce.di('Mmmmh!', { forza: false, tono: 0.4 }) }
      else if (e.tipo === 'preso') A.avviso('Ti ha preso!', '', 2400)
      else if (e.tipo === 'seminato') { A.record.yeti = Y.liv; A.salva(); A.moneta(e.premio); G.premio(); A.avviso(`Yeti seminato! +${e.premio}`, 'bene', 3600); A.voce.di('Seminato!', { forza: false }) }
    }
    return ['corre', 'manata', 'balzo', 'lancia'].includes(Y.stato) ? { nome: 'Yeti', crono: Y.dura ?? 0, dati: [`${Y.schivate}/${Y.dati().servono}` + ' ' + '●'.repeat(3 - Y.colpi) + '○'.repeat(Y.colpi)] } : null
  }
  /** Chi si può colpire con la neve: la gente, e chi ti ha sfidato a palle di neve. */
  bersagli(L) { const b = this.sfide?.bersaglio(); if (!b) return L; const q = this.mira ??= []; q.length = 0; q.push(...L, b); return q }
  /** Le sfide al volo (sfide.js) nascono col primo passo, quando il copione c'è già. */
  sfida(S, dt, A) {
    const X = S.R.extra, H = X.vivi?.H; if (!H) return null
    if (!this.sfide) this.sfide = new Sfide({ H, X, mondo: this.M, disegno: new DisegnoSfide({ scena: this.M.scena, altezza: this.altezza, cubi: this.cubi, compagnia: () => X.vivi.compagnia, camera: () => X.vivi.scena.c }) })
    const q = this.sfide.passo(S, dt, A); this.sfide.disegno.passo(dt, this.sfide); return q
  }
  /** Sulla cartina: la linea tratteggiata e il medaglione della porta. */
  sullaCartina(mappa) {
    this.cartina = mappa
    const prima = mappa.tracciati.bind(mappa)
    mappa.tracciati = (c, u) => { prima(c, u); this.linee(mappa, c, u) } // la cartina grande si ridisegna a fuoco ogni volta
    this.linee(mappa, mappa.base.getContext('2d'), 1)
  }
  /** Le vie nascoste non si dicono finché non le hai fatte: niente cartina, niente cartellino, niente meta. */
  nota(V) { return !V.nascosta || !!this.record?.[`segreto:${V.id}`] }
  linee(mappa, c, u, L = this.percorsi.lista) {
    for (const V of L) {
      if (!this.nota(V)) continue
      c.save(); c.lineCap = 'round'; c.setLineDash([u, 7 * u]); c.strokeStyle = '#fff'; c.lineWidth = 6 * u; const via = () => { c.beginPath(); for (let i = 0; i <= V.n; i += 3) c[i ? 'lineTo' : 'moveTo'](...mappa.P([V.X[i], V.Z[i]])); c.stroke() }
      via(); c.strokeStyle = V.colore; c.lineWidth = 4 * u; via(); c.restore()
      const [x, y] = mappa.P([V.X[0], V.Z[0]]); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 14 * u, 0, 7); c.fill(); c.fillStyle = V.colore; c.beginPath(); c.arc(x, y, 12 * u, 0, 7); c.fill()
      c.save(); c.translate(x - 15.4 * u, y - 15.4 * u); c.scale(0.24 * u, 0.24 * u); figura(c, V.id); c.restore()
    }
  }
  /** Il registro dei segreti (segreti.js), per la schermata; guardati() toglie il segno «nuovo». */
  segreti() { return segreti(this.sfide?.H.io) }
  guardati() { const io = this.sfide?.H.io; if (io) guardati(io) }
  /** Un gruppo appena finito: monete e applauso, una volta sola. Ogni due secondi, non a ogni quadro. */
  raccolta(dt, A, G) {
    if ((this.conta = (this.conta ?? 2) - dt) > 0 || !this.sfide?.H.io) return; this.conta = 2
    for (const g of completati(this.sfide.H.io)) { A.salva(); A.moneta(g.premio); G.premio(); A.avviso(`${g.nome}: trovati tutti! +${g.premio}`, 'bene', 4200) }
  }
  /** Per i pulsanti della cartina: nome e dove ti porta. */
  mete() { return this.percorsi.lista.filter((V) => this.nota(V)).map((V) => ({ id: V.id, nome: V.nome, lunga: Math.round(V.lunga / 10) * 10, vai: this.percorsi.davanti(V, 20), icona: () => { const c = document.createElement('canvas'); c.width = c.height = 96; c.className = 'ico'; const x = c.getContext('2d'); x.scale(0.75, 0.75); x.fillStyle = V.colore; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); figura(x, V.id); return c } })) }

  passo(S, dt, A) {
    const d = S.d, P = this.percorsi, gara = this.gara; A.gioco ??= new SuoniGioco(A.suono); const G = A.gioco
    if (!this.record) { this.record = A.record; if (this.cartina) this.linee(this.cartina, this.cartina.base.getContext('2d'), 1, P.lista.filter((V) => V.nascosta)) } // quelle nascoste già trovate
    for (const e of P.passo(dt, d, gara || this.yeti.caccia)) this.racconta(e, S, A, G)
    this.raccolta(dt, A, G); this.valanga?.passo(S, dt, A, G); if (!this.nives && (this.via ??= this.percorsi.lista.find((v) => v.id === 'slavina'))?.vicino) { this.nives = prepara(S.R.extra) ?? null; const W = this.valanga ??= new ScenaValanga(this); W.prepara(S, A, G); W.scalda() }
    const T = P.attiva; G.rombo(T?.V.id === 'slavina' && T.preso !== undefined ? T.forza ?? 0.1 : 0)
    if (T?.dentro && Math.random() < dt * 0.9) G.goccia()
    d.scossa = Math.max(0, (d.scossa ?? 0) - dt * 2.2); d.regia ??= (pos, mira) => { this.valanga?.fotogramma(); this.regia(d, pos, mira); this.valanga?.regia(d, pos, mira) }
    if (this.grida && (this.grida = Math.max(0, this.grida - dt)) === 0 && T) A.avviso('Giù a uovo!', '', 1800) // prima la vedi, poi la scritta: non deve coprirla
    if (T?.sguardo) T.sguardo = T.sguardo < 1.9 ? T.sguardo + dt : 0
    if (T) for (const b of S.R.extra.segnali.partenze) b.visible = false // dentro un percorso i cartellini delle gare distraggono
    const f = this.pedane.passo(dt, d); if (f) { G.pedana(); A.avviso('Folata!', 'bene', 1000) }
    for (const e of this.cubi.passo(dt, S, A, G)) this.cubo(e, S, A, G)
    this.nevischio.passo(dt, d); this.zampillo.passo(dt, d)
    P.lista.forEach((V, i) => { const b = this.segni[i], l = Math.hypot(d.x - V.X[0], d.z - V.Z[0]); b.visible = !gara && !T && this.nota(V) && !V.chiusa && !S.fermati && l > 26 && l < 420; if (b.visible) { b.position.set(V.X[0], this.altezza(V.X[0], V.Z[0]) + 9.5, V.Z[0]); b.userData.metri(l); b.material.opacity = Math.min(1, (420 - l) / 110 + 0.2) } })
    if (this.tinta !== T?.V) { this.tinta = T?.V; const b = document.getElementById('garaBox'); if (b) b.style.background = T ? T.V.colore : '' }
    const sfida = this.sfida(S, dt, A), bestia = this.bestia(S, dt, A, G); return P.riquadro() ?? bestia ?? sfida
  }

  /** La camera: quando la valanga si stacca si gira un attimo a mostrartela; i colpi la fanno tremare. */
  regia(d, pos, mira) {
    const T = this.percorsi.attiva ?? this.storia, q = T?.sguardo ?? 0, f = d.scossa ?? 0
    if (q && !d.caduta) {
      const m = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, a = Math.PI * 0.9 * m(0, 0.4, q) * (1 - m(1.35, 1.9, q)), c = Math.cos(a), s = Math.sin(a), k = a / Math.PI, y = d.y ?? 0
      for (const v of [pos, mira]) { const x = v.x - d.x, z = v.z - d.z; v.x = d.x + x * c - z * s; v.z = d.z + x * s + z * c }
      { const px = pos.x - d.x, pz = pos.z - d.z, l = Math.hypot(px, pz) || 1; pos.x += (px * 0.12 - pz / l * 1.5) * k; pos.z += (pz * 0.12 + px / l * 1.5) * k } // di fianco: tu a sinistra, la valanga dietro
      pos.y += (Math.max(y + 0.7, this.altezza(pos.x, pos.z) + 0.65) - pos.y) * k
      // guarda il fronte che arriva, non i tuoi piedi
      const F = T.V.posto((T.V.vivo.f ?? 0) + 12), yF = this.altezza(F.x, F.z) + 5, L = Math.hypot(F.x - pos.x, F.z - pos.z) || 1; mira.x += (pos.x + (F.x - pos.x) / L * 9 - mira.x) * k; mira.z += (pos.z + (F.z - pos.z) / L * 9 - mira.z) * k; mira.y += (pos.y + Math.min(0.1, (yF - pos.y) / L * 0.4) * 9 - mira.y) * k
    }
    if (f > 0.02) { const t = performance.now() / 1000; mira.x += Math.sin(t * 47) * 0.3 * f; mira.y += Math.sin(t * 61 + 1) * 0.34 * f; pos.y += Math.sin(t * 39 + 2) * 0.12 * f }
  }

  cubo(e, S, A, G) {
    if (e.tipo === 'preso' || e.tipo === 'doppio') A.fatto?.('cubo')
    if (e.tipo === 'preso') { const O = OGGETTI[e.id]; A.avviso(`${O.nome}!`, 'info', 1500); if (!this.spiegati.has(e.id)) { this.spiegati.add(e.id); A.voce.di(`${O.nome}. ${O.voce ?? O.come}`, { forza: false }) } }
    else if (e.tipo === 'doppio') A.avviso('+2 monete', 'info', 900)
    else if (e.tipo === 'usa' && e.id === 'tazza') { this.pedane.spingi(S.d, 3.2, 8); A.avviso('Che buona!', 'bene', 1400) }
    else if (e.tipo === 'usa' && e.id === 'yeti') A.avviso('RAAAAAH!', 'bene', 1500)
    else if (e.tipo === 'colpito') { if (e.come === 'ride') return /* bambini, scuola sci e maestri: ci ridono su, nessun premio */; A.moneta(e.come === 'cade' ? 3 : 1); A.avviso(e.come === 'cade' ? 'Preso in pieno! +3' : e.come === 'pupazzo' ? 'Povero pupazzo! +1' : 'Splat! +1', 'bene', 1300) }
  }

  racconta(e, S, A, G) {
    const V = e.V, chiave = `segreto:${V.id}`
    if (V.id === 'slavina' && !e.muto && (this.valanga ??= new ScenaValanga(this)).racconta(e, S, A, G)) return // i segni, l'airbag, il buio, la ricerca: valanga-scena.js
    if (e.tipo === 'entra') { G.segreto(); A.avviso(V.nome, 'bene', 2400); A.voce.di(`${V.nome}. ${V.invito}`, { forza: false }) }
    else if (e.tipo === 'stacco') { G.crepa(); this.grida = 1.5; A.voce.di('Valanga! Scappa, giù a uovo!') }
    else if (e.tipo === 'preso') G.crepa()
    else if (e.tipo === 'giu') { A.avviso('Tronco! Piegati!', 'info', 1900); A.suono.nota(784, 0.12); A.voce.di('Giù!') }
    else if (e.tipo === 'sotto') { A.avviso('Passato sotto!', 'bene', 1300); A.suono.bene() }
    else if (e.tipo === 'testata') { G.splat(); A.avviso('Troppo alto! Neve in testa', '', 1700) }
    else if (e.tipo === 'neve') G.neve()
    else if (e.tipo === 'graffio') G.graffio()
    else if (e.tipo === 'nota') A.suono.nota?.(e.f, 0.5)
    else if (e.tipo === 'gemma') { A.suono.nota?.(e.f, 0.35); A.suono.nota?.(e.f * 1.5, 0.3, 0.06, 0.07); A.moneta(1) }
    else if (e.tipo === 'spirito') { A.suono.nota?.(620 + 60 * e.n, 0.1); A.suono.nota?.(930 + 90 * e.n, 0.14, 0.1, 0.08) }
    else if (e.tipo === 'scappa') { A.suono.nota?.(700, 0.1); A.suono.nota?.(430, 0.18, 0.1, 0.09) }
    else if (e.tipo === 'volpe') { [784, 988, 1175, 1568].forEach((f, i) => A.suono.nota?.(f, 0.25, 0.09, i * 0.06)); A.moneta(5); A.avviso('Presa! +5', 'bene', 1200) }
    else if (e.tipo === 'balena') { G.pedana(); [98, 147, 196].forEach((f, i) => A.suono.nota?.(f, 1.6, 0.16, i * 0.12)); A.moneta(3) }
    else if (e.tipo === 'crepa') { G.graffio(); A.suono.nota?.(190, 0.14, 0.12) }
    else if (e.tipo === 'schianto') { if (e.preso) { G.splat(); S.d.scossa = 1 } else A.suono.nota?.(900 + 300 * Math.random(), 0.12, 0.05) }
    else if (e.tipo === 'porta') { A.suono.nota?.(e.bene ? 660 : 220, 0.12); if (e.bene) A.moneta(1) }
    else if (e.tipo === 'dono') { A.moneta(5); A.avviso('Gli gnomi ti regalano 5 monete', 'bene', 2200); G.cubo() }
    else if (e.tipo === 'riporta') A.avviso('Di nuovo sul sentiero', 'info', 1500)
    else if (e.tipo === 'lasciata') A.avviso(`Hai lasciato ${V.nome}`, 'info', 1800)
    else if (e.tipo === 'fine') {
      A.fatto?.('via', { id: V.id, stelle: 1 + (e.cadute === 0) + (e.cadute === 0 && e.tempo <= V.lunga / 9.5) })
      const prima = A.record[chiave], nuovo = !prima || e.tempo < prima, pulito = e.cadute === 0, tutto = e.gioco && e.gioco[0] >= e.gioco[1] * 0.7, premio = (prima ? 10 : V.nascosta ? 40 : 25) + (pulito ? 10 : 0) + (tutto ? 15 : 0) + 2 * (e.fila ?? 0)
      if (nuovo) { A.record[chiave] = e.tempo; A.salva() }
      if (e.gioco && !(A.record[`gioco:${V.id}`] >= e.gioco[0])) { A.record[`gioco:${V.id}`] = e.gioco[0]; A.salva() } // il meglio fatto al gioco della via: gemme, luci, scia, ghiaccioli, porte
      A.moneta(premio); G.premio(); this.zampillo.parti(V.baule); const quante = VIE.filter((v) => !v.nascosta && A.record[`segreto:${v.id}`]).length, tutte = VIE.filter((v) => !v.nascosta).length
      if (!prima && V.nascosta && this.cartina) this.linee(this.cartina, this.cartina.base.getContext('2d'), 1, [V])
      A.avviso(!prima ? `${V.nascosta ? `Via nascosta!${e.gioco ? ` ${e.gioco[0]}/${e.gioco[1]}` : ''}` : `Scoperto! ${quante} di ${tutte}`} · +${premio}` : `${secondi(e.tempo)}${nuovo ? ' · record' : ''}${e.gioco ? ` · ${e.gioco[0]}/${e.gioco[1]}` : ''} · +${premio}`, 'bene', 4200)
      A.voce.di(!prima ? (V.nascosta ? 'Una via che non c’è su nessuna cartina.' : `Percorso segreto scoperto. ${quante} di ${tutte}`) : nuovo ? 'Nuovo record!' : 'Fuori!', { forza: false })
    }
  }
}
