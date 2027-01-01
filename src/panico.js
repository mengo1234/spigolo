// La paura: ognuno reagisce a modo suo (urla, si accuccia, filma, telefona, scappa), la paura passa da uno all'altro e poi si calma.
// E chi viene colpito: cade nel verso giusto, scivola quanto vuole il pendio, resta giù, si siede o se ne va zoppicando.
import { posaRotolo, rotoloPersona } from './ruzzolone.js'
import { traLaGente } from './passo-gente.js'
import * as THREE from 'three'
import { impugna } from './gesti-pattuglia.js'
import { haPistola, replica } from './risposta-pista.js'
import { ARMI, protetto } from './armi.js'
import { corpoDi, mosseSpavento, mosseSpaventoTavola, P, preparaFigure, QUANTE } from './figure-azione.js'
import { dice } from './gente-pista.js'
import { parlata } from './parlata.js'
import { limita } from './corpo.js'
import { officina as O } from './folla.js'
import { daSpinta } from './scontro-conti.js'
import { Cedimento } from './cedimento.js'
import { puoMozzare, puoSquarciare } from './mozzato.js'
import { puntiDi } from './corpo-vero.js'

const caso = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.random() * l.length | 0], liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
// Uno solo urla, gli altri scappano e basta (parlata.urlo). E ognuno dice quello che è successo davvero.
const GRIDA = { sparo: ['Sparano!', 'Via, via!', 'State giù!', 'Andiamo via di qui!'], botto: ['È scoppiato qualcosa!', 'Via, via!', 'State lontani!'] }, FILMA = ['Lo sto riprendendo.', 'Guarda lì. Guarda.'], RESA = ['Non sparare.', 'Ok, ok. Sto giù.', 'Non ho fatto niente.']
const CHIAMA = { sparo: ['Carabinieri? Qui in pista sparano.', 'C’è qualcuno che spara. Sì, adesso.'], botto: ['È scoppiato qualcosa in pista. Venite.', 'Sì, un’esplosione. Ci sono persone vicino.'] }
const MALE = { gamba: ['La gamba. Non la muovo.', 'Mi ha preso la gamba.'], braccio: ['Il braccio… chiamate qualcuno.', 'Mi ha preso il braccio.'], sparo: ['Mi hanno sparato…', 'Aiuto. Chiamate i soccorsi.'], scontro: ['Ahia, il ginocchio.', 'Aspetta, non riesco ad alzarmi.', 'La spalla. Fa male.'], botto: ['Non sento più niente…', 'Aiuto. Chiamate i soccorsi.'] }
const DOLE = { gamba: ['La gamba. Non la muovo.', 'Il ginocchio. Ha fatto un rumore.'], schiena: ['La schiena. Non toccarmi.', 'Fammi stare giù un attimo.'], costole: ['Le costole. Faccio fatica a respirare.', 'Non riesco a respirare bene.'], spalla: ['La spalla. È uscita, credo.', 'La spalla. Fa male.'], testa: ['Mi gira tutto.', 'Ho picchiato la testa.'], polso: ['Il polso. Mi sa che è rotto.', 'La mano. Non chiudo le dita.'] }
const SGRIDA = ['Ma sei matto?', 'Guarda dove vai.', 'Chi sta dietro deve stare attento. È la regola.', 'Vai piano, qui è pieno di gente.', 'Potevi farmi male sul serio.'], SOCCORSO = ['Mi dai una mano?', 'Chiama il soccorso, per favore.', 'Non riesco ad alzarmi.', 'Resta qui un attimo.']
/** Dove una caduta va a finire: tre fotogrammi e quanto durano. */
const CADUTE = { indietro: [P.indietro, P.voloI, P.supino, P.supinoB], avanti: [P.avanti, P.voloA, P.prono, P.pronoB], fianco: [P.cede, P.fianco, P.fianco, P.fiancoB] }, TEMPI = [0.09, 0.34, 0.62]

/** Un corpo che scivola: peso lungo il pendio, attrito della neve sulla giacca, che cresce mentre ci si pianta. Serve anche alle prove. */
export function slitta(q, dt, altezza) {
  const e = 0.7, gx = (altezza(q.x + e, q.z) - altezza(q.x - e, q.z)) / (2 * e), gz = (altezza(q.x, q.z + e) - altezza(q.x, q.z - e)) / (2 * e), n2 = 1 + gx * gx + gz * gz
  if (q.h > 0 || q.vy > 0) { q.vy -= 9.81 * dt; q.h += q.vy * dt; if (q.h <= 0) { const b = -q.vy; q.h = 0; q.vy = b > 3 ? b * 0.22 : 0; q.vx *= 0.8; q.vz *= 0.8; q.botta = b } }
  else {
    q.vx -= 9.81 * gx / n2 * dt; q.vz -= 9.81 * gz / n2 * dt; const v = Math.hypot(q.vx, q.vz), mu = 0.26 + Math.min(0.6, 0.075 * q.t), d = 9.81 * mu / Math.sqrt(n2) * dt + v * v * 0.006 * dt
    if (v > 0) { const k = Math.max(0, v - d) / v; q.vx *= k; q.vz *= k }
  }
  q.x += q.vx * dt; q.z += q.vz * dt; return Math.hypot(q.vx, q.vz)
}

export class Panico {
  constructor({ azione, gente, mondo, sangue, suoni }) {
    Object.assign(this, { az: azione, gente, M: mondo, sangue, suoni, t: 0, livello: 0, forme: new Map(), attesi: [], colpiti: 0, sporchi: new Set(), persi: [] })
    if (!gente) return; gente.corpi.salta = (n, o, L) => this.az.veri.saltaCasco(n, { caschi: o.teste }, L); gente.corpi.viso = (n, o) => this.az.veri.viso(n, o, o.teste); gente.corpi.eredita = (n, o) => this.az.veri.eredita(n, o)
    gente.ormeDi = (n, x, z, v) => mondo.persone?.orme?.cammina(n, x, z, v, n.bimbo ? 0.75 : 1) // anche chi soccorre a piedi (soccorsi-pista.js)
    gente.azione = (n, dt, d, dist) => { this.vive(n, dt, d, dist); const a = n.azione; if (a && !a.terra && a.v > 0.3 && dist < 45 && a.fa !== 'cade' && (a.stile === 1 || a.senza || a.perso?.sci)) mondo.persone?.orme?.cammina(n, n.x, n.z, a.v, n.bimbo ? 0.75 : 1) } // senza sci lascia orme, e sposta i vetri (orme-gente.js)
    gente.forme = { paura: { get: (k) => this.forme.get(k) } } // visti da lontano: le figure con le mosse della paura
    // finché c'è paura i bambini e la scuola di sci non si fanno vedere
    const semina = gente.semina.bind(gente), scuola = gente.scuola.bind(gente); gente.semina = (n, ...r) => (this.nonDaBambini && protetto(n) ? false : semina(n, ...r)); gente.scuola = (...r) => { if (!this.nonDaBambini) scuola(...r) }
    const parte = gente.parte.bind(gente); gente.parte = (n, ...r) => { parte(n, ...r); if (this.sporchi.delete(n)) this.sangue.pulisci(n.maglie[0]); const o = n.corpoVero ?? this.gente.corpi?.pronti.get(n); if (n.maglie[0].material) o?.carne?.lava() }
  }
  /** Finché si è sparato da poco o ci sono i carabinieri in giro, qui bambini e scuola non ci vengono. */
  get nonDaBambini() { return this.livello > 0.02 || this.t - (this.ultimo ?? -99) < 60 || this.az.carabinieri.caccia.stelle > 0 }
  /** Le forme si preparano quando la gente è pronta, piano piano: prima quelle di chi è vicino. Chi arriva dopo con una corporatura nuova la chiede appena c'è. */
  prepara() {
    const G = this.gente; if (this.preparo || !G?.fermiPronti || G.lista.length === this.contati) return; const d = this.d, l = (n) => (n.vivo && d ? Math.hypot(n.x - d.x, n.z - d.z) : 1e6), quanti = G.lista.length, chieste = this.chieste ??= new Set()
    const C = [...new Set(G.lista.filter((n) => !protetto(n)).sort((a, b) => l(a) - l(b)).map((n) => (n.maglie[0].geometry.userData.corpo ??= n.taglia ?? G.F.corpoPista(n.i))))].filter((c) => !chieste.has(c)); this.contati = quanti; if (!C.length) return; for (const c of C) chieste.add(c)
    this.preparo = true; preparaFigure(C.map((c) => [c, corpoDi(c)]), 'spavento', this.forme, () => G.chiusa === true).then(() => { this.pronto = true; this.preparo = false })
  }
  haForma(n) { return this.forme.has(`${n.taglia ?? this.gente.F.corpoPista(n.i)}:2`) }

  /** Uno sparo o un botto: chi lo sente, dopo un attimo, reagisce. */
  sparo({ x, z, botto, tipo, da, innocuo }) {
    const minaccia=da==='tu' && !innocuo && !botto && !ARMI[this.az.armi?.arma?.id]?.palle
    if (tipo === 'botti') return this.guardaBotti(x, z); const r = tipo === 'granataNeve' ? 22 : botto ? 150 : 105; if (tipo !== 'granataNeve') this.livello = Math.min(1, this.livello + (botto ? 0.7 : 0.4)); this.da = [x, z]; this.tuo = da === 'tu'; this.ultimo = this.t; this.perche = botto ? 'botto' : 'sparo'
    for (const n of this.gente.lista) if (n.vivo) { const l = Math.hypot(n.x - x, n.z - z); if (n.azione && !n.azione.terra && l < 60) n.azione.sobbalzo = n.azione.t + l / 340 + caso(0.03, 0.12); if (l < r || protetto(n)) this.attesi.push({ n, minaccia, t: this.t + l / 340 + 0.07 + 0.95 * Math.random() ** 1.7, l }) }
  }
  guardaBotti(x, z) { this.da = [x, z]; for (const n of this.gente.lista) if (n.vivo && !protetto(n) && !n.azione && n.stato === 'fermo' && Math.hypot(n.x - x, n.z - z) < 60) this.comincia(n, Math.random() < 0.6 ? 'filma' : 'urla', { festa: true }) }

  /** Dov'è il pericolo adesso: chi spara si muove, uno scoppio no. */
  get pericolo() { return this.tuo && this.d && this.t - (this.ultimo ?? -99) < 14 ? [this.d.x, this.d.z] : this.da }
  /** Il pericolo sta a valle, sulla sua discesa? Allora buttarsi giù vuol dire andargli in bocca. */
  aValle(n) { if (!(n.valleFino > this.t) || n.valleFino > this.t + 0.4) { n.valle = this.guardaValle(n); n.valleFino = this.t + 0.35 } return n.valle }
  guardaValle(n) {
    const D = this.pericolo; if (!D || !n.q || this.livello < 0.05) return false; const d0 = Math.hypot(n.x - D[0], n.z - D[1]); if (d0 > 95) return false
    let m = 1e9; for (let k = 8; k <= 72; k += 8) { const s = n.s + k; if (s > n.q.lunga) break; const [x, z] = n.q.p(s); m = Math.min(m, Math.hypot(x - D[0], z - D[1])) } return m < d0 - 4 && m < 32
  }
  /** Che cosa fa, secondo il carattere, la distanza e se stava sciando. */
  scegli(n, l) {
    const k = (n.i * 0.6180339 + 0.37) % 1 * 0.55 + Math.random() * 0.45, scia = n.stato === 'scia' && (n.vc ?? 0) > 2.5
    const giu = this.aValle(n); if (giu) { // la via buona è chiusa: si torna su pattinando, ci si schiaccia, si alzano le mani
      let q = k; for (const [nome, p] of n.tavola ? [['accuccia', 0.5], ['maniSu', l < 40 ? 0.28 : 0.08], ['urla', 0.2]] : l < 18 ? [['accuccia', 0.36], ['maniSu', 0.3], ['fugge', 0.24]] : [['fugge', 0.5], ['accuccia', 0.24], ['urla', 0.1], ['telefona', 0.07]]) if ((q -= p) < 0) return nome; return n.tavola ? 'accuccia' : l < 45 ? 'cade' : 'filma'
    }
    const T = scia ? (l < 16 ? [['cade', 0.12], ['fugge', 0.62], ['accuccia', 0.26]] : [['fugge', 0.74], ['filma', 0.1], ['accuccia', 0.16]]) : l < 15 ? [['accuccia', 0.32], ['maniSu', 0.16], ['urla', 0.24], ['fugge', 0.28]] : l < 48 ? [['fugge', 0.34], ['urla', 0.18], ['telefona', 0.15], ['filma', 0.17], ['accuccia', 0.16]] : [['filma', 0.34], ['telefona', 0.2], ['fugge', 0.24], ['accuccia', 0.08], ['urla', 0.14]]
    let q = k; for (const [nome, p] of T) if ((q -= p) < 0) return nome; return 'fugge'
  }
  /** Giù a pancia in terra, con le mani sulla testa, finché non smettono. */
  siButta(n) { const y = n.yaw; if (!this.colpito(n, { vx: Math.sin(y) * 1.7, vy: 0.7, vz: Math.cos(y) * 1.7, come: 'palla', forza: 0.5, k: 0, muto: true })) return; const a = n.azione; if (!a?.cede) return; a.male = 0; a.giace = caso(3, 8); a.cede.riparo = true; a.cede.sgancia = [caso(0.1, 0.4), caso(0.1, 0.4)] }
  comincia(n, fa, altro = {}) {
    if (!this.haForma(n)) { if (n.stato === 'fermo') this.gente.riparti(n); else { n.v = Math.max(n.v, 9); n.basso = 0.8 } return }
    const G = this.gente, nuova = n.forma !== 'paura', da = n.azione, fermo = n.stato === 'fermo' || n.stato === 'parte'
    if (n.stato === 'arriva' || n.stato === 'frena') { G.libera(n); n.stato = 'scia' }
    const a = n.azione = { fa, t: 0, w: da?.w ?? new Float32Array(QUANTE), v: da?.v ?? (fermo ? 0 : n.vc ?? 0), dura: { urla: caso(1.1, 2.4), accuccia: caso(4, 10), filma: caso(7, 14), telefona: caso(5.5, 9), maniSu: caso(4, 8), fugge: 60 }[fa] ?? 5, alto: { accuccia: 1.05 }[fa] ?? 1.75, stile: Math.random() * 4 | 0, ritmo: caso(0.8, 1.25), pianta: fermo, tavola: n.tavola, prec: da?.terra ? null : da?.ultima, ...altro }
    if (!da) a.sobbalzo = 0.02
    if (fa === 'fugge' && !altro.scontro && this.aValle(n)) { if (n.tavola) { a.fa = fa = Math.random() < 0.6 ? 'accuccia' : 'maniSu'; a.dura = caso(4, 9) } else { a.su = true; a.fino = caso(4.5, 10) } }
    if (nuova) { G.vestiForma(n, 'paura'); a.w.fill(0); a.w[fermo ? P.fermo : P.sci] = 1 } n.giu = 0; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0)
    if (['urla', 'accuccia', 'maniSu', 'filma', 'telefona', 'risponde'].includes(fa) || (fa === 'fugge' && a.stile === 1)) this.lascia(n) // i bastoni cadono
    if (fa === 'filma' || fa === 'telefona') this.telefono(n, fa); else if (n.tel) n.tel.visible = false
    const che = this.perche ?? 'sparo'
    if (altro.muto) ;
    else if (altro.scontro) dice(n, uno(['Ehi!', 'Ma guarda dove vai!', 'Oh, piano!']), 2, 2.35, 3, 'gli sei finito addosso')
    else if (altro.festa) { if (Math.random() < 0.3) dice(n, uno(['Guarda che belli.', 'Belli, i fuochi.', 'Ne parte un altro.']), 2.4, 2.35, 1, 'i fuochi d’artificio') }
    else if (fa === 'telefona') dice(n, uno(CHIAMA[che]), 3, 2.35, 2, che + ', chiama i carabinieri')
    else if (fa === 'filma') { if (Math.random() < 0.4) dice(n, uno(FILMA), 2.4, 2.35, 1, che + ', riprende da lontano') }
    else if (fa === 'maniSu') { if (this.dist(n) < 25) dice(n, uno(RESA), 2.4, 2.35, 3, 'hai un’arma in mano davanti a lui') }
    else if (fa !== 'cade' && parlata.urlo()) dice(n, uno(GRIDA[che]), 2.2, 2.35, 3, che + ' vicino')
    if (fa === 'urla' || (!altro.muto && Math.random() < 0.3)) this.suoni.urlo(this.dist(n), this.pan(n), corpoDi(n.taglia ?? this.gente.F.corpoPista(n.i))?.donna ? caso(0.6, 1) : caso(0, 0.4))
    return a
  }
  /** Una spallata: il busto pende e torna, si sposta di un passo, poi magari protesta. Torna falso se non si può. */
  barcolla(n, u) {
    if (protetto(n) || n.servizio || n.azione?.terra || !this.haForma(n)) return false; if (n.stato === 'fermo' && n.fai === 'seduto') return false
    const c = Math.cos(n.yaw), s = Math.sin(n.yaw), [vx, vz] = u.spinta, lx = vx * c - vz * s, lz = vx * s + vz * c, a = this.comincia(n, 'barcolla', { scontro: true, urto: { ...u, danno: 0 }, dura: caso(1.3, 1.9), senza: n.azione?.senza }); if (!a) return false
    a.bar = { x: 0, z: 0, vx: limita(lx * 1.7, -3.4, 3.4), vz: limita(lz * 1.7, -3.4, 3.4) }; a.passoX = lx * 0.7; a.passoZ = lz * 0.7; a.v = Math.max(0, a.v + lz * 0.6); return true
  }
  /** Si butta di lato: si carica, spinge, arriva piegato e si volta a guardare. (scansa-gente.js decide se e quando.) */
  schiva(n, { x, z, manca, passo, forte = 0.5, dice: testo = null }) {
    if (protetto(n) || n.servizio || n.azione?.terra || !this.haForma(n)) return false; if (n.stato === 'fermo') n.fai = n.fai === 'seduto' ? null : n.fai; this.comincia(n, 'schiva', { muto: true, dura: 1.9 + 0.5 * Math.random(), senza: n.azione?.senza }); const a = n.azione; if (a?.fa !== 'schiva') return false
    a.salta = { x, z, manca, passo, fatto: 0 }; a.forte = forte; if (testo) dice(n, testo, 1.8, 2.35, 3, 'gli arrivi addosso'); return true
  }
  scatta(n, a, dt, d, T) {
    const J = a.salta, t = a.t, resta = J.manca - J.fatto, v = resta <= 0 ? 0 : J.passo * Math.min(1, t / 0.12) * Math.min(1, 0.25 + resta / 0.35), m = Math.min(resta, v * dt), c = Math.cos(n.yaw), s = Math.sin(n.yaw), diFianco = J.x * c - J.z * s, avanti = J.x * s + J.z * c
    if (m > 0) { J.fatto += m; J.arriva = t; if (a.pianta) this.gente.posa(n, n.x + J.x * m, n.z + J.z * m, n.yaw, n.tavola ? 0.065 : 0.035); else { this.avanza(n, a, dt, a.v); a.linea += diFianco * m } const sp = this.M.spruzzi; if (sp && Math.random() < dt * 60) sp.lancia(n.x, n.y + 0.04, n.z, J.x * v * 0.5 + caso(-0.6, 0.6), caso(0.4, 1.5), J.z * v * 0.5 + caso(-0.6, 0.6), caso(0.012, 0.045), 0, n.y - 0.06) }
    const via = resta > 0 ? Math.min(1, t / 0.1) : Math.max(0, 1 - (t - (J.arriva ?? 0)) / 0.45), basso = resta > 0 ? 0.25 : 0.5 * via // parte teso, arriva sulle ginocchia
    T[diFianco > 0 ? P.sinistra : P.destra] += via * Math.abs(diFianco) * 0.95; if (avanti < 0) T[P.indietro] += via * -avanti * 0.5; else T[P.avanti] += via * avanti * 0.5; T[P.bassa] += basso * via; T[P.fermo] += Math.max(0, 1 - via); if (resta <= 0) this.gira(n, Math.atan2(d.x - n.x, d.z - n.z), dt * 3.4)
  }
  /** Quello che fa la molla del corpo, e i passi per non cadere. */
  traballa(n, a, dt) {
    const B = a.bar; for (const [q, v] of [['x', 'vx'], ['z', 'vz']]) { B[v] += (-B[q] * 44 - B[v] * 4.6) * dt; B[q] += B[v] * dt } const f = Math.exp(-dt * 3.4); a.passoX *= f; a.passoZ *= f; a.v = Math.max(0, a.v - dt * 1.6)
    if (a.pianta) { const c = Math.cos(n.yaw), s = Math.sin(n.yaw); this.gente.posa(n, n.x + (a.passoX * c + a.passoZ * s) * dt, n.z + (a.passoZ * c - a.passoX * s) * dt, n.yaw + a.urto.giro * 0.12 * f * dt, n.tavola ? 0.065 : 0.035) } else { this.avanza(n, a, dt, a.v); a.linea += a.passoX * dt }
  }
  dist(n) { return Math.hypot(n.x - this.d.x, n.z - this.d.z) }
  pan(n) { const a = Math.atan2(n.x - this.d.x, -(n.z - this.d.z)) - this.d.rotta; return Math.sin(a) * 0.8 }

  // ───────── Bastoni caduti e telefoni
  lascia(n) {
    if (n.tavola || n.azione.senza) return; n.azione.senza = true; if (!this.aste) { const g = new THREE.CylinderGeometry(0.008, 0.006, 1.12, 6).rotateX(Math.PI / 2), c = new THREE.CylinderGeometry(0.017, 0.015, 0.13, 8).rotateX(Math.PI / 2).translate(0, 0, 0.52); this.aste = [new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xaeb6bf, metalness: 0.6, roughness: 0.35 }), 32), new THREE.InstancedMesh(c, new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.8 }), 32)]; for (const m of this.aste) { m.frustumCulled = false; m.count = 0; this.M.scena.add(m) } this.nAste = 0; this.o = new THREE.Object3D() }
    for (const s of [-1, 1]) { const o = this.o, a = n.yaw + caso(-1, 1), x = n.x + Math.cos(n.yaw) * s * 0.55, z = n.z - Math.sin(n.yaw) * s * 0.55, y = (q) => this.M.altezza(x + Math.sin(a) * q, z + Math.cos(a) * q); o.position.set(x, (y(-0.5) + y(0.5)) / 2 + 0.03, z); o.lookAt(x + Math.sin(a), o.position.y + y(0.5) - y(-0.5), z + Math.cos(a)); o.updateMatrix(); const i = this.nAste++ % 32; for (const m of this.aste) { m.setMatrixAt(i, o.matrix); m.count = Math.min(32, this.nAste); m.instanceMatrix.needsUpdate = true } }
  }
  telefono(n, fa) {
    if (!n.tel) { const g = new THREE.Group(), a = new THREE.Mesh(this.tG ??= new THREE.BoxGeometry(0.155, 0.075, 0.009), this.tM ??= new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.25, metalness: 0.3 })), b = new THREE.Mesh(this.tS ??= new THREE.PlaneGeometry(0.145, 0.066).rotateY(Math.PI).translate(0, 0, -0.0052), this.tL ??= new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); g.add(a, b); n.tel = g; n.corpo.add(g) }
    n.tel.visible = true; if (fa === 'filma') { n.tel.position.set(0, 1.53, 0.47); n.tel.rotation.set(0.05, 0, 0) } else { n.tel.position.set(-0.115, 1.62, 0.1); n.tel.rotation.set(0.5, Math.PI / 2, Math.PI / 2 - 0.35, 'YXZ') }
  }

  /** Un colpo, una palla, uno scoppio. Torna vero se va a terra. */
  colpito(n, e, S) {
    if (protetto(n) || (n.azione?.terra && n.azione.t < 1.5)) return false
    if (!n.servizio && !this.haForma(n)) { this.gente.butta(n, Math.random() < 0.5 ? -1 : 1, n.x - e.vx, n.z - e.vz); return true }
    const U = e.come === 'scontro' ? e.urto ?? daSpinta(e.vx, e.vz, { yaw: n.yaw }) : null, dirU = U && U.zona === 'gambe' && U.lato !== 'fianco' ? Math.PI : 0
    const v0 = e.corre ?? (n.servizio ? n.vc : n.azione?.v ?? (n.stato === 'scia' || n.stato === 'arriva' ? n.vc ?? 0 : 0)), a = n.servizio ? (n.azione = { fa: 'cade', t: 0, w: n.w, v: v0, dura: 5, alto: 0.5 }) : this.comincia(n, 'cade', { alto: 0.5, scontro: e.come === 'scontro', muto: !!U && U.danno > 0.2 }), l = Math.hypot(e.vx, e.vz) || 1, ang = verso(n.yaw, Math.atan2(e.vx, e.vz)), F = this.ferite(n, a, e), parte = F?.parte ?? e.parte, gamba = parte === 'gamba' && e.come === 'sparo', braccio = parte === 'braccio' && e.come === 'sparo'; e.presa = F
    const come = U ? U.come : gamba ? 'fianco' : Math.abs(ang) > 2 ? 'indietro' : Math.abs(ang) < 1.05 ? 'avanti' : Math.random() < 0.5 ? 'fianco' : Math.abs(ang) > 1.57 ? 'indietro' : 'avanti'
    // quanto si è fatto male decide come va a finire
    const c = Math.random(), male = U ? Math.min(U.male, n.servizio ? 1 : 2) : e.come === 'palla' ? 0 : e.come === 'botto' ? (e.k > 0.6 ? (c < 0.55 ? 2 : 1) : c < 0.5 ? 1 : 0) : gamba || braccio ? (c < 0.85 ? 1 : 0) : parte === 'testa' && e.come === 'sparo' ? 2 : e.forza < 0.75 ? (c < 0.3 ? 2 : 1) : c < 0.62 ? 2 : 1
    Object.assign(a, { terra: true, come, male, x: n.x, z: n.z, vx: Math.sin(n.yaw) * v0 * 0.92 + e.vx, vz: Math.cos(n.yaw) * v0 * 0.92 + e.vz, vy: e.vy ?? 0, h: 0, yaw0: n.yaw, urto: U, ribalta: U?.ribalta ?? 0, lieve: !!U, giro: U ? U.giro + (Math.random() - 0.5) * v0 * 0.25 : (Math.random() < 0.5 ? -1 : 1) * (0.5 + v0 * 0.22 + (e.come === 'botto' ? 3 : 0)) * caso(0.6, 1.2), mira: come === 'fianco' ? 0 : verso(n.yaw + (come === 'indietro' ? Math.PI : 0), Math.atan2(e.vx, e.vz) + dirU), lato: come === 'fianco' ? (gamba ? (Math.random() < 0.5 ? 1 : -1) : ang > 0 ? 1 : -1) : 1, rotoli: U ? U.rotoli : v0 + l > 8.5 ? 1 + (v0 > 12) : 0, sangue: e.come === 'sparo' || (e.come === 'botto' && e.k > 0.45) })
    if (F) { a.fer = F.f; a.parte = parte }
    a.monco = this.mozza(n, F, e, v0, parte); if (a.monco) { a.male = 2; a.lieve = false; a.parte = a.monco.osso }
    if (this.squarcia(n, F, e, a.monco)) { a.male = 2; a.lieve = false; a.aperto = true }
    this.cede(n, a, e, v0); n.corpo.scale.x = 1; this.colpiti++
    if (male) { setTimeout(() => n.azione === a && dice(n, uno((e.come === 'sparo' && MALE[parte]) || (e.come === 'scontro' && DOLE[U?.parte]) || MALE[e.come] || MALE.scontro), 2.6, 1.3, 3, 'ferito: ' + (e.come ?? 'caduta')), 700); this.suoni.urlo(this.dist(n), this.pan(n)) } else if (e.come === 'palla' && !e.muto) dice(n, uno(['Ehi. Ma sei serio?', 'Mi è finita nel collo.', 'Un’altra e vengo lì.', 'Non fa ridere.']), 2.6, 1.6, 3, 'una palla di neve addosso')
    return true
  }

  /** Da vicino, con la doppietta o una granata, un arto può andarsene (mozzato.js). Solo col corpo dettagliato e solo grandi. */
  mozza(n, F, e, v0, parte) {
    const o = n.corpoVero ?? n.ossuto, Z = this.az.mozzati; if (!F || !o?.X || o.mix < 0.5 || protetto(n) || !this.sangue.acceso || !puoMozzare(e, parte)) return null; const [k, t] = Z.quale(e, parte, F.f), maglia = o.maglie[0]?.visible ? o.maglie[0] : o.maglie[1]
    const via = (k, t) => Z.stacca(n, { maglia, riga: o.riga, k, t, vx: e.vx, vy: e.vy ?? 0, vz: e.vz, corre: [Math.sin(n.yaw) * v0, Math.cos(n.yaw) * v0], spec: o.spec, visto: () => o.g.visible && o.g.parent && o.mix > 0.5 }), M = via(k, t); if (M && e.come === 'botto' && k > 1 && Math.random() < 0.3) via(5 - k, caso(0.08, 0.22)); return M
  }
  /** Il busto che si apre (mozzato.js): a bruciapelo, o con una granata addosso. */
  squarcia(n, F, e, monco) {
    const o = n.corpoVero ?? n.ossuto; if (!F || !o?.X || o.mix < 0.5 || protetto(n) || !this.sangue.acceso || !puoSquarciare(e, F.parte) || (e.come === 'botto' && Math.random() < (monco ? 0.6 : 0.3))) return null; const maglia = o.maglie[0]?.visible ? o.maglie[0] : o.maglie[1]; let i = F.f?.i ?? 0; if (F.parte !== 'busto') { const q = o.carne.vicino({ x: n.x - e.vx * 0.05, y: n.y + 1.15, z: n.z - e.vz * 0.05 }); if (!q) return null; i = q.i } else if (F.f.g !== maglia.geometry) { const q = o.carne.vicino(this.sangue.dove(F.f, new THREE.Vector3())); if (q) i = q.i }
    return this.az.mozzati.squarcia(n, { maglia, riga: o.riga, i, vx: e.vx, vy: e.vy ?? 0, vz: e.vz, visto: () => o.g.visible && o.g.parent && o.mix > 0.5 })
  }
  /** Il corpo passa alla fisica (cedimento.js): parte da com'è messo in questo istante, e il colpo spinge dov'è arrivato. */
  cede(n, a, e, v0) {
    const o = n.corpoVero ?? n.ossuto, U = a.urto, vero = o?.X && (!n.tavola || o.X.length > 80); let X = vero ? o.X : null
    if (!X) { const M = n.tavola ? (this.mosseT ??= puntiDi(mosseSpaventoTavola())) : (this.mosseS ??= puntiDi(mosseSpavento())), w = a.w; X = new Float32Array(83); let s = 1; for (let i = 1; i < w.length; i++) s -= w[i]; for (let i = 0; i < w.length; i++) { const q = i ? w[i] : s, m = M[i]; if (m && Math.abs(q) > 0.003) for (let j = 0; j < m.length; j++) X[j] += m[j] * q } if (n.tavola) { X[76] = 0; X[77] = 0; X[78] = 0; X[80] = X[82] = Math.SQRT1_2 } }
    const y = this.M.altezza(n.x, n.z), alto = U ? { gambe: 0.35, bacino: 0.95, busto: 1.25, testa: 1.6, terra: 0.3 }[U.zona] ?? 1.1 : e.dir ? e.y - y : e.come === 'botto' ? 0.7 : 1.15, l = Math.hypot(e.vx, e.vz) || 1, su = (q) => (e.dir ? q : 0), c = Math.cos(n.yaw), s = Math.sin(n.yaw)
    const px = e.dir ? e.x : n.x - e.vx / l * 0.12, pz = e.dir ? e.z : n.z - e.vz / l * 0.12, fianco = U ? Math.sign(U.lui) || 1 : (px - n.x) * c - (pz - n.z) * s > 0 ? 1 : -1, parte = U ? { testa: 'testa', gamba: 'gamba', polso: 'braccio', spalla: 'braccio' }[U.parte] ?? 'busto' : a.parte ?? e.parte ?? 'busto', testa = e.come === 'sparo' && parte === 'testa', dentro = testa ? 0 : a.aperto ? Math.random() * 0.4 : a.male === 2 && !U ? 0.35 + Math.random() * 0.65 : 1
    a.cede = new Cedimento(X, n.corpo, (x, z) => this.M.altezza(x, z), { vx: Math.sin(n.yaw) * v0 * 0.92, vz: Math.cos(n.yaw) * v0 * 0.92, colpo: { x: px, y: y + limita(alto, 0.2, 1.75), z: pz, vx: e.vx, vy: e.vy ?? 0, vz: e.vz, raggio: e.come === 'botto' ? 1.1 : U ? 0.55 : 0.34 }, cosciente: dentro, male: a.male, parte, lato: fianco, tavola: !!n.tavola, bastoni: !a.senza, taglia: 1, striscia: a.male === 2 && !testa && !U && Math.random() < 0.55 }); a.cede.pareti = this.sangue.muri?.pareti(n.x, y, n.z)
    if (a.monco) { const c = a.cede, { osso, i } = a.monco; c.monco = a.monco; c.parte = osso; c.lato = i ? -1 : 1; if (osso === 'braccio') c.aste[i] = false; else { c.zoppa = i; c.sgancia[i] = 0.02 } }
    a.cede.via = (i) => { const p = a.perso ??= {}; if (p.sci || p.via?.[i]) return; (p.via ??= [false, false])[i] = true; this.M.urti?.sciVia?.(n, i, a.cede) }; void su
  }
  /** Un passo della caduta fisica: chi porta il corpo gli va dietro, e se qualcuno l'ha spostato (scontro.js) si sposta tutto. */
  cadeDavvero(n, a, dt) {
    const c = a.cede, m = a.messo; if (m && (a.x !== m[0] || a.z !== m[1] || a.vx !== m[2] || a.vz !== m[3])) c.sposta(a.x - m[0], a.z - m[1], a.vx - m[2], a.vz - m[3]); if (a.perso?.sci) c.sci[0] = c.sci[1] = false; if (a.perso?.asta && c.aste[1]) c.aste[1] = false
    c.botta = 0; const v = c.avanti(dt); a.botta = c.botta; a.h = c.aria ? c.alto : 0; a.x = c.x; a.z = c.z; a.vx = c.vx; a.vz = c.vz; a.messo = [a.x, a.z, a.vx, a.vz]; a.giro = a.mira = a.rotoli = a.ribalta = 0; if (c.a) a.come = c.prono ? 'avanti' : 'indietro'; a.yaw ??= a.yaw0; const k = c.verso() + (c.prono ? 0 : Math.PI); a.yaw += limita(verso(a.yaw, k) * Math.min(1, dt * (c.a ? 5 : 2)), -4 * dt, 4 * dt); return v // quando passa da prono a supino il verso salta di mezzo giro: chi porta il corpo ci va con calma, non frulla
  }
  /** Le macchie addosso, dov'è passato davvero il colpo: una pallottola passa da parte a parte, i pallini fanno una rosa, le schegge arrivano da dove è scoppiato. */
  ferite(n, a, e) {
    if (!this.sangue.acceso || !(e.come === 'sparo' || (e.come === 'botto' && e.k > 0.45))) return null; const m = n.maglie[1] ?? n.maglie[0], w = a.w, I = m.morphTargetInfluences; if (I) for (let i = 1; i < w.length; i++) I[i - 1] = w[i]
    this.sporchi.add(n); const l = Math.hypot(e.vx, e.vz) || 1, d = e.dir ? new THREE.Vector3(e.dir.x, e.dir.y, e.dir.z) : new THREE.Vector3(e.vx / l, 0.05, e.vz / l), y0 = n.g.position.y, o = new THREE.Vector3(), da = (dx, y) => o.set(e.dir ? e.x : n.x, e.dir ? e.y : y0 + y, e.dir ? e.z : n.z).addScaledVector(d, -1.2).add(new THREE.Vector3(-d.z * dx, e.dir ? y : 0, d.x * dx)), S = this.sangue
    const su = (m) => this.segnaColpo(S, m, da, d, e), lontano = su(m), vero = n.ossuto ?? n.corpoVero; if (!vero) return lontano; const F = su(vero.carne); if (F) F.f.riserva = lontano?.f; return F ?? lontano
  }
  /** Una botta forte: il naso che sanguina, un taglio dove ha battuto. Poco, e solo se il sangue è acceso. */
  graffia(n, a) {
    a.graffiato = true; if (!this.sangue.acceso || protetto(n)) return; this.sporchi.add(n); const S = this.sangue, o = n.ossuto ?? n.corpoVero, viso = a.urto.parte === 'testa' || Math.random() < 0.5; let F = null
    if (viso && o?.P) F = S.sbuccia(o.carne, S.alViso(o.P, o.g.matrixWorld, this.p ??= new THREE.Vector3()))
    if (!F) { const p = a.sfere?.[{ testa: 2, gamba: 3, polso: 1, spalla: 1, costole: 1, schiena: 0 }[a.urto.parte] ?? 1] ?? [n.x, n.y, n.z]; F = S.ferisci(o?.carne ?? n.maglie[1] ?? n.maglie[0], new THREE.Vector3(p[0] + caso(-0.06, 0.06), p[1] + 1, p[2] + caso(-0.06, 0.06)), new THREE.Vector3(0, -1, 0), { raggio: 0.075, esce: false, cola: 0.16 }) } if (!F) return
    a.fer = F.f; a.parte = F.parte; const p = S.dove(F.f, new THREE.Vector3()); for (let i = 0; i < 5; i++) S.gocciola(p, a.vx * 0.5 + caso(-1, 1), a.vz * 0.5 + caso(-1, 1))
  }
  /** Lo stesso colpo su una pelle qualunque. `da(fianco, quota)` è il punto da cui parte la retta. */
  segnaColpo(S, m, da, d, e) {
    if (e.come === 'botto') { const F = S.ferisci(m, da(caso(-0.1, 0.1), 1.1), d, { raggio: 0.09, esce: false }); S.ferisci(m, da(caso(-0.15, 0.15), 0.6), d, { raggio: 0.07, esce: false }); S.ferisci(m, da(caso(-0.2, 0.2), 1.3), d, { raggio: 0.05, esce: false }); return F }
    if (e.rosa) { const F = S.ferisci(m, da(0, 0), d, { raggio: 0.115, esce: false }); for (let i = 0; i < 3; i++) S.ferisci(m, da(caso(-0.13, 0.13), caso(-0.16, 0.16)), d, { raggio: caso(0.035, 0.06), esce: false, cola: 0.12 }); return F }
    return S.ferisci(m, da(0, 0), d, { raggio: 0.085 + 0.035 * Math.min(1.4, e.forza), cola: 0.34 })
  }

  // ───────── Un passo di chi sta vivendo qualcosa
  vive(n, dt, d, dist) {
    const a = n.azione, G = this.gente, T = this.w0 ??= new Float32Array(QUANTE), t = (a.t += dt); T.fill(0); let k = 6.5
    if (n.parla > 0 && dist > 90) n.parla = 0.01
    if (a.cede?.fine && (a.cede.fine.t += dt) > a.cede.fine.quanto) a.cede = null
    if (dist > 270 || (a.finito && dist > 60)) return G.spegni(n)
    const Q = this.pericolo; if (Q) a.dove = verso(n.yaw, Math.atan2(Q[0] - n.x, Q[1] - n.z))
    if (a.terra) { k = this.aTerra(n, a, dt, d, dist, T); if (!n.azione) return }
    else {
      if (a.v > 0.05 && a.fa !== 'fugge' && a.fa !== 'zoppica' && a.fa !== 'barcolla') { a.v = Math.max(0, a.v - dt * 6.5); this.avanza(n, a, dt, a.v); T[a.v > 2 ? P.sinistra : P.fermo] = Math.min(1, a.v / 5) } // chi scia prima frena
      const w = 1 - Math.min(1, a.v / 4), s = Math.sin(t * 9 * a.ritmo), via = this.da ? Math.atan2(this.da[0] - n.x, this.da[1] - n.z) : 0
      if (a.fa === 'barcolla') { this.traballa(n, a, dt); if (a.pianta) T[P.fermo] = 1; if (!n.ossuto && !n.corpoVero) { T[P.indietro] += limita(-a.bar.z * 1.4, 0, 0.5); T[P.avanti] += limita(a.bar.z * 1.4, 0, 0.5) } }
      else if (a.fa === 'schiva') this.scatta(n, a, dt, d, T)
      else if (a.fa === 'sgrida') { T[P.fermo] += w; if (!n.ossuto && !n.corpoVero) { const b = 0.2 + 0.2 * s; T[P.maniSu] += w * b; T[P.fermo] -= w * b } this.gira(n, Math.atan2(d.x - n.x, d.z - n.z), dt * 4) }
      else if (a.fa === 'urla') { T[P.urla] += w * (0.85 + 0.15 * s); this.gira(n, via, dt * 3) }
      else if (a.fa === 'accuccia') { const b = 0.5 + 0.5 * Math.sin(t * 0.8 + n.i); T[P.testa] += w * b; T[P.bassa] += w * (1 - b); n.corpo.position.x = 0.006 * Math.sin(t * 31) } // trema
      else if (a.fa === 'risponde') {
        const colpo=Math.max(0,1-(t-(a.sparo??-1))/.29)
        const spalle=.23+.08*Math.sin(3*t+n.i)+.44*colpo
        T[P.filmaA]+=w*(1-spalle); T[P.filmaB]+=w*spalle
        k=colpo>.5?18:8
        this.gira(n, Math.atan2(d.x-n.x,d.z-n.z), dt*5)
        replica(this,n,a,d)
      }
      else if (a.fa === 'filma') { const b = 0.5 + 0.5 * Math.sin(t * 0.6 + n.i); T[P.filmaA] += w * b; T[P.filmaB] += w * (1 - b); this.gira(n, a.festa ? via : Math.atan2(d.x - n.x, d.z - n.z), dt * 2.6) }
      else if (a.fa === 'telefona') { const b = 0.5 + 0.5 * Math.sin(t * 1.7 + n.i); T[P.telA] += w * b; T[P.telB] += w * (1 - b); if (!a.chiamato && t > Math.min(4, a.dura - 1)) { a.chiamato = true; this.az.carabinieri.chiamata?.(this.da) } }
      else if (a.fa === 'maniSu') { T[P.maniSu] += w * (0.94 + 0.06 * s); this.gira(n, Math.atan2(d.x - n.x, d.z - n.z), dt * 4) }
      else if (a.fa === 'cade') { this.colpito(n, { vx: Math.sin(n.yaw) * 1.5, vy: 0.4, vz: Math.cos(n.yaw) * 1.5, come: 'scontro', forza: 0.5, k: 0 }); if (n.azione) n.azione.male = 0; return }
      else if (a.fa === 'fugge' || a.fa === 'zoppica') { if (!this.fuga(n, a, dt, d, dist, T)) return }
      if (this.tuo && this.livello > 0.1 && dist < 7 && t > 0.8 && (a.fa === 'accuccia' || a.fa === 'urla' || a.fa === 'filma' || a.fa === 'telefona') && (a.scatta = (a.scatta ?? caso(0.15, 0.8)) - dt) < 0) { if (Math.random() < 0.35 && a.fa !== 'maniSu') this.comincia(n, 'maniSu', { senza: true }); else this.comincia(n, 'fugge', { senza: a.senza, stile: a.senza ? 1 : 2 }); return } // ti vede arrivare: scatta via
      if (a.fa !== 'fugge' && a.fa !== 'zoppica' && t > a.dura) return this.poi(n, a, dist)
    }
    const f = Math.min(1, dt * k), w = a.w, m = n.maglie[0].morphTargetInfluences; for (let i = 0; i < QUANTE; i++) { w[i] += (T[i] - w[i]) * f; if (i) m[i - 1] = w[i] } G.pesi(n, m)
    if(a.fa==='risponde' && n.difesa?.visible) impugna(n.difesa,this.mosseS ??= puntiDi(mosseSpavento()),w,Math.max(0,1-(t-(a.sparo??-1))/.21))
    const c = this.az.scena?.c.position; if (c && !this.gente.corpi.veste1(n, Math.hypot(d.x - n.x, d.z - n.z))) this.az.veri.sciatore(n, n.P ??= O.vestito(n.i * 5 + 2), G.F.corporatura(n.i, n.taglia), w, Math.hypot(n.x - c.x, n.z - c.z), dt) // da vicino il corpo con le ossa
  }
  gira(n, yaw, k) { this.gente.posa(n, n.x, n.z, n.yaw + verso(n.yaw, yaw) * Math.min(1, k), n.tavola ? 0.065 : 0.035) }
  /** Finita una reazione viene la prossima: chi è ancora vicino al pericolo scappa, gli altri si calmano. */
  poi(n, a, dist) {
    if (n.tel) n.tel.visible = false
    if (a.fa === 'schiva') { if (this.livello >= 0.12 || Math.random() < 0.12 + 0.4 * a.forte * a.forte) return void this.comincia(n, 'fugge', { senza: a.senza, stile: a.senza ? 1 : 2 }); if (dist < 30 && Math.random() < 0.5) return this.sgrida(n, { ...a, urto: { parte: 'spalla' } }); return this.calmato(n, a) }
    if (a.urto && this.livello < 0.12) { if (a.fa === 'barcolla' && dist < 18 && Math.random() < 0.55) return this.sgrida(n, a); return this.calmato(n, a) }
    if (a.festa || (this.livello < 0.12 && dist > 25)) return this.calmato(n, a); this.comincia(n, a.fa === 'fugge' ? 'fugge' : Math.random() < 0.16 && a.fa !== 'accuccia' ? 'accuccia' : 'fugge', { senza: a.senza, stile: a.senza ? 1 : Math.random() < 0.4 ? 0 : 2 })
  }
  /** In piedi, girato verso di te: il pugno, le braccia aperte, e te ne dice quattro. */
  sgrida(n, a) { const b = this.comincia(n, 'sgrida', { urto: a.urto, v: a.v, senza: a.senza, dura: caso(2.6, 4.6), pianta: a.pianta, muto: true }); if (b) { b.linea = undefined; dice(n, uno(SGRIDA), 3, 2.1) } }
  calmato(n, a) { const G = this.gente; if (n.tel) n.tel.visible = false; n.corpo.position.set(0, 0, 0); n.azione = null; if (a.salito && a.fa !== 'fugge') { G.postoQui(n); G.fermati(n, n.x, n.z, n.yaw, 'chiacchiera') } else if (a.pianta && n.posto && a.fa !== 'fugge') { G.fermati(n, n.x, n.z, n.yaw, 'chiacchiera') } else { G.vestiForma(n, 'scia'); n.stato = 'scia'; n.fermo = false; n.vc = a.v; const q = G.dove(n, n.s); n.scarto = (Number.isFinite(n.scarto) ? n.scarto : 0) + (n.x - q[0]) * q[3] - (n.z - q[1]) * q[2]; n.maglie[0].morphTargetInfluences.fill(0) } }
  /** Lungo la sua pista, dalla parte dove si trova. Chi parte da fuori (il bordo, un posto dove stava fermo) ci rientra in diagonale, girandosi come può girarsi un corpo. */
  avanza(n, a, dt, v) {
    const G = this.gente, nuova = a.linea === undefined; if (nuova) { const [ax, az] = n.q.p(n.s), [bx, bz] = n.q.p(n.s + 2), L = Math.hypot(bx - ax, bz - az) || 1; a.linea = (n.x - ax) * (bz - az) / L - (n.z - az) * (bx - ax) / L; a.fase = 0; a.volta = 0 }
    const mezza = Math.max(1, n.q.mezza(n.s) - 1.5), lat = (s, f) => limita(a.linea + (a.pianta ? Math.min(1, a.t / 3) : 1) * Math.sin(f) * Math.min(3.2, v * 0.26), -mezza, mezza), punto = (s, f) => { const [ax, az] = n.q.p(s), [bx, bz] = n.q.p(s + 2), L = Math.hypot(bx - ax, bz - az) || 1, l = lat(s, f); return [ax + (bz - az) / L * l, az - (bx - ax) / L * l] }
    if (nuova) { const [x, z] = punto(n.s, 0); a.fuori = [n.x - x, n.z - z] } // quanto manca per essere sulla linea
    const su = a.su && !a.frena ? -1 : 1; n.s = Math.max(1, n.s + su * v * dt); a.fase += dt * (0.7 + v * 0.13) * a.ritmo; const F = a.fuori, m = Math.hypot(F[0], F[1]), k = m > 1e-4 ? Math.max(0, 1 - v * 0.5 * dt / m) : 0; F[0] *= k; F[1] *= k
    const avanti = Math.max(0.6, v * 0.12), r = m > 1e-4 ? Math.min(1, avanti * 0.5 / m) : 0, [x, z] = punto(n.s, a.fase), [x2, z2] = punto(n.s + su * avanti, a.fase + 0.12 * (0.7 + v * 0.13) * a.ritmo), manca = verso(n.yaw, Math.atan2(x2 - x - F[0] * r, z2 - z - F[1] * r))
    a.volta += limita(limita(manca * 7, -4, 4) - a.volta, -30 * dt, 30 * dt); a.storto = Math.abs(manca); G.posa(n, x + F[0], z + F[1], n.yaw + a.volta * dt, 0.035); n.vc = n.vero = v; return Math.cos(a.fase)
  }
  /** Scappa sciando: chi a uovo, chi con le braccia per aria, chi pattinando coi bastoni, chi voltandosi indietro. */
  fuga(n, a, dt, d, dist, T) {
    const G = this.gente, zoppo = a.fa === 'zoppica', t = a.t, [ax, az] = n.q.p(n.s), [bx, bz] = n.q.p(n.s + 4), pend = (this.M.altezza(ax, az) - this.M.altezza(bx, bz)) / 4, tetto = zoppo ? 1.9 + Math.max(0, pend) * 3 : a.su ? (3.1 - 2.2 * limita(pend, 0, 0.5)) * a.ritmo : (7.5 + Math.max(0, pend) * 17) * a.ritmo * (a.stile === 1 ? 0.85 : 1); if (n.fai === 'seduto') n.fai = null
    if (a.su !== undefined && !zoppo) {
      if (a.su && a.frena === undefined) a.frena = a.v > 0.7 // chi stava scendendo prima si pianta, poi si gira
      if (a.frena) { a.v = Math.max(0, a.v - dt * 7.5); const c = this.avanza(n, a, dt, a.v); T[c > 0 ? P.sinistra : P.destra] = Math.min(1, 0.35 + a.v / 6); T[P.fermo] = 1 - Math.min(1, 0.35 + a.v / 6); if (a.v < 0.3) { a.frena = false; a.volta = 0 } return true }
      if (a.su && (a.guarda = (a.guarda ?? 0.6) - dt) < 0) { a.guarda = 0.6; if (!this.aValle(n) || n.s < 6) a.su = false; else if (t > a.fino) { this.comincia(n, Math.random() < 0.7 ? 'accuccia' : 'maniSu', { senza: a.senza, salito: true, pianta: true }); return false } } // senza fiato: giù dov'è
    }
    // in mezzo agli altri: dietro a chi va piano, o di fianco se c'è posto; nessuno corre addosso a chi gli sta davanti
    { const sx = Math.sin(n.yaw), sz = Math.cos(n.yaw), L = this.vicini ??= []; let k = 0; for (const o of G.lista) if (o !== n && o.vivo && Math.abs(o.x - n.x) < 22 && Math.abs(o.z - n.z) < 22) { const q = L[k] ??= {}; k++; q.x = o.x / 1.9; q.z = o.z / 1.9; const w = (o.azione?.v ?? (o.stato === 'scia' ? o.vc : 0) ?? 0) / 1.9; q.vx = Math.sin(o.yaw) * w; q.vz = Math.cos(o.yaw) * w; q.pri = o.i } L.length = k // sugli sci ci vuole quasi il doppio dello spazio
      const mezza = Math.max(1, n.q.mezza(n.s) - 1.5), R = traLaGente({ x: n.x / 1.9, z: n.z / 1.9, pri: n.i }, sx, sz, a.v / 1.9, L, (l) => Math.abs(a.linea + l * 1.9) > mezza, { corre: true }); if (a.linea !== undefined) a.linea = limita(a.linea + limita(R.lato * 1.9 * 1.6, -2.6, 2.6) * dt, -mezza, mezza); if (R.v * 1.9 < a.v - 0.05) a.v += (R.v * 1.9 - a.v) * Math.min(1, dt * 3.2) }
    a.v += (tetto - a.v) * Math.min(1, dt * (a.v < 3 ? 1.1 : 0.55) * Math.max(0.08, Math.cos(Math.min(1.5, a.storto ?? 0)))); const c = this.avanza(n, a, dt, a.v), curva = c * Math.min(1, a.v / 7) * (zoppo ? 0.15 : 0.9), resto = 1 - Math.abs(curva)
    T[P.destra] += Math.max(0, -curva); T[P.sinistra] += Math.max(0, curva)
    if (zoppo) { const b = 0.5 + 0.5 * Math.sin(t * 4.2), g = a.urto && a.urto.parte !== 'gamba' ? 0.4 : 1; T[P.zoppoA] = b * g; T[P.zoppoB] = (1 - b) * g; T[P.destra] = T[P.sinistra] = 0; this.sgocciola(n, a, dt, a.lieve ? 0.8 : 2.6); if (a.urto && t > a.smette && this.livello < 0.12) { a.pianta = false; this.calmato(n, a); return false } }
    else if (a.v < 5 && !a.senza) { const b = 0.5 + 0.5 * Math.sin(t * 8.5); T[P.spingeA] = b; T[P.spingeB] = 1 - b; T[P.destra] = T[P.sinistra] = 0 } // la spinta per partire
    else if (a.stile === 1 || a.senza) { const b = 0.5 + 0.5 * Math.sin(t * 10 * a.ritmo); T[P.fugaA] = resto * b; T[P.fugaB] = resto * (1 - b) }
    else { const volta = Math.max(0, Math.sin(t * 1.3 + n.i)) ** 6; T[P.volta] = resto * volta; T[P.uovo] = resto * (1 - volta) * (a.stile === 0 ? 1 : 0.45); T[P.sci] = 0 }
    if (n.s > n.q.lunga - 8) { a.finito = true; if (dist > 45) { G.spegni(n); return false } n.s = n.q.lunga - 8; a.v = Math.min(a.v, 0.5) }
    if (!zoppo && !a.inciampa && t > 1.5 && Math.random() < dt * 0.02) { a.inciampa = true; this.colpito(n, { vx: Math.sin(n.yaw) * 0.6, vy: 1, vz: Math.cos(n.yaw) * 0.6, come: 'scontro', forza: 0.5, k: 0 }); n.azione.male = 0; return false }
    if (!zoppo && !a.su && (a.su === undefined || (a.storto ?? 0) < 0.35) && this.livello < 0.03 && t > 9 && dist > 30) { a.pianta = false; this.calmato(n, a); return false }
    // chi scappa trascina gli altri, e butta giù chi trova sulla strada
    if ((a.voce = (a.voce ?? 0) - dt) < 0) { a.voce = 0.5; for (const o of G.lista) if (o !== n && o.vivo && !o.azione && !o.giu) { const l = Math.hypot(o.x - n.x, o.z - n.z); if (l < 16 && Math.random() < 0.35) this.attesi.push({ n: o, t: this.t + caso(0.1, 0.7), l: 30 }); if (l < 0.9 && !protetto(o)) this.colpito(o, { vx: Math.sin(n.yaw) * 2.5, vy: 0.8, vz: Math.cos(n.yaw) * 2.5, come: 'scontro', forza: 0.6, k: 0 }) } }
    return true
  }
  /** A terra: cade nel verso del colpo, scivola e ruzzola, poi secondo quanto si è fatto male. */
  aTerra(n, a, dt, d, dist, T) {
    if (n.servizio) a.t += dt // i carabinieri non passano da `azione`: senza, restavano a terra per sempre
    const t = a.t, F = CADUTE[a.come], prima = a.h, vivo = a.cede && !a.cede.fine, v = vivo ? this.cadeDavvero(n, a, dt) : slitta(a, dt, (x, z) => this.M.altezza(x, z)), ferma = v < 0.35 && a.h <= 0
    n.x = a.x; n.z = a.z; if (a.botta > 1.5 && (vivo || (prima > 0 && a.h <= 0)) && t > (a.sbuffo ?? 0)) { this.neve(a, Math.min(16, 3 + a.botta * 2.2 | 0)); a.sbuffo = t + 0.12 }
    if (a.urto?.sangue && !a.graffiato && t > 0.3 && a.h <= 0) this.graffia(n, a)
    if (v > 2 && dist < 70 && Math.random() < dt * v * 3.5) this.neve(a, 1)
    if (a.fer && this.sangue.acceso && t > 0.2) { // la ferita che tocca la neve striscia, se è alta gocciola
      const p = this.sangue.dove(a.fer, this.p ??= new THREE.Vector3()), h = p.y - this.M.altezza(p.x, p.z); if (h < 0.34) this.sangue.striscia(a, p.x, p.z, limita(v / 7, 0.12, 1) * (a.parte === 'braccio' ? 0.55 : 1)); else { a.sx = undefined; this.sgocciola(n, a, dt, 14, p) }
    }
    // La sagoma segue il corpo fisico. Senza scheletro il verso di
    // rotolamento resta quello del primo contatto, anche in un rimbalzo.
    if (!vivo && a.fase2 === undefined) {
      a.giro = limita(a.giro, -4, 4) * Math.exp(-dt * (ferma ? 7 : a.h > .05 ? .9 : 3.4))
      const mira = limita(a.mira, -.75, .75) * (liscio(0, .45, t) - liscio(0, .45, t - dt))
      const scarto = (a.yaw ?? a.yaw0) - a.yaw0 + a.giro * dt * limita(v / 5, 0, 1) + mira
      a.yaw = a.yaw0 + limita(scarto, -1.65, 1.65)
    }
    if (a.rotoli) a.versoRotolo ??= a.vx * Math.cos(a.yaw) - a.vz * Math.sin(a.yaw) > 0 ? -1 : 1
    this.gente.posa(n, a.x, a.z, a.yaw, 0.03 + a.h)
    const c = n.corpo
    if (a.rotoli) a.ang = posaRotolo(c, rotoloPersona(a, t, dt, a.rotoli, a.x, a.z), a.versoRotolo, .12)
    else c.position.set(0, 0, 0)
    if (a.ribalta) { const g = t < 0.75 ? Math.sin(Math.PI * t / 0.75) * a.ribalta : 0, k = a.come === 'fianco' ? 'z' : 'x', s = a.come === 'avanti' ? 1 : -1; if (k === 'x') { c.rotation.x = s * g; c.position.y += 0.6 - 0.6 * Math.cos(g); c.position.z -= 0.6 * Math.sin(s * g) } else { c.rotation.z += s * a.lato * g; c.position.y += 0.6 - 0.6 * Math.cos(g); c.position.x += 0.6 * Math.sin(s * a.lato * g) } if (!g) { a.ribalta = 0; c.rotation.x = 0 } } else if (!(a.rotoli && R > 0 && R < 1)) c.rotation.z = 0 // i piedi volano via, o la testa va avanti
    // le pose della caduta
    if (a.fase2 === undefined) {
      const u0 = liscio(0, TEMPI[0], t), u1 = liscio(TEMPI[0], TEMPI[1], t), u2 = liscio(TEMPI[1], TEMPI[2] + a.h * 0.3, t); T[F[0]] += u0 * (1 - u1); T[F[1]] += u1 * (1 - u2); T[F[2]] += u2
      if (t > 1 && ferma) { a.fase2 = t; a.resta = a.giace ? a.giace : a.urto && a.male === 2 ? caso(13, 24) : a.male === 0 ? caso(0.5, 1.3) : a.male === 1 ? caso(2.5, 5) : 1e9; if (a.fer && a.male) { const p = this.sangue.dove(a.fer, this.p ??= new THREE.Vector3()), g = a.lieve ? 0.36 : a.parte === 'braccio' ? 0.55 : 1; this.sangue.macchia(p.x, p.z, 0, (0.55 + 0.3 * a.male) * g, (0.5 + 0.28 * a.male) * g, undefined, 1, 3.5) } }
      return t < TEMPI[2] ? 22 : 10
    }
    const u = t - a.fase2; if (a.urto && a.male === 2) { const q = u % 7.5, su = u > 2.5 && q < 2.9; a.aiuto = (a.aiuto ?? 0) + ((su ? 1 : 0) - (a.aiuto ?? 0)) * Math.min(1, dt * 4); if (su && !a.chiede && dist < 30) dice(n, uno(SOCCORSO), 2.8, 1.2); a.chiede = su }
    if (a.male === 2 && a.sangue && !a.pozza && u > 2.5) { a.pozza = 1; const p = a.fer ? this.sangue.dove(a.fer, this.p ??= new THREE.Vector3()) : a; this.sangue.macchia(p.x + caso(-0.08, 0.08), p.z + caso(-0.08, 0.08), 0, 1.35, 1.15, undefined, 1, 16) }
    if (u < a.resta) { const b = 0.5 + 0.5 * Math.sin(t * (a.male === 2 ? 1.1 : 1.8) + n.i), m = a.male === 2 ? 0.55 * Math.exp(-u / 9) : 1; T[F[2]] = 1 - b * m; T[F[3]] = b * m; if (a.male && dist < 30 && Math.random() < dt * 0.14 * m) this.suoni.lamento(dist); return 3 }
    if (vivo) { const y = a.cede.versoPiedi(), M = n.corpo; a.cede.scrivi(a.cede.X0); a.cede.esce(1.3); a.yaw = y; this.gente.posa(n, a.x, a.z, a.yaw, 0.03); M.position.set(0, 0, 0); a.cede.scrivi(a.cede.X0); a.vx = a.vz = 0 } // da qui si tira su: il corpo si scioglie da com'era finito
    const siSiede = a.male === 1 || (a.urto && a.male); a.aiuto = 0; if (siSiede && u < a.resta + a.sta0) { T[P.seduto] = 1; return 3 }
    if (siSiede && a.sta0 === undefined) { a.sta0 = caso(3, 7); if (a.fer && !a.lieve) this.sangue.macchia(a.x + Math.cos(a.yaw) * 0.42, a.z - Math.sin(a.yaw) * 0.42, 5, 0.3, 0.34, -a.yaw, 0.95); // la mano appoggiata per tirarsi su
      T[P.seduto] = 1; return 3 }
    if (n.servizio) { n.rialza(); return 6 }
    // in piedi: zoppicando se è ferito, se no scappa. Riparte dalla pista più vicina a dov'è finito.
    const G = this.gente, male = a.male, senza = a.senza, sangue = a.sangue, fer = a.fer, cede = a.cede; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0); let meglio = 1e9, s0 = n.s; for (let s = Math.max(0, n.s - 30); s < Math.min(n.q.lunga - 8, n.s + 90); s += 2) { const [x, z] = n.q.p(s), l = Math.hypot(x - a.x, z - a.z); if (l < meglio) { meglio = l; s0 = s } } n.s = s0; n.yaw = a.yaw; n.stato = 'scia'; n.corpo.rotation.set(0, 0, 0)
    if (a.urto && !male && this.livello < 0.12) { a.v = 0; a.pianta = true; if (dist < 20) this.sgrida(n, a); else this.calmato(n, a); return 6 }
    const b = this.comincia(n, male ? 'zoppica' : 'fugge', { senza: senza || !!cede, sangue, fer, cede, monco: a.monco, aperto: a.aperto, urto: a.urto, male, lieve: a.lieve, muto: !!a.urto, smette: caso(9, 16), v: 0, stile: senza ? 1 : 0 }); if (b) { b.linea = undefined; b.pianta = true } return 6
  }
  /** Gocce dalla ferita, tante al secondo. */
  sgocciola(n, a, dt, quante, p) { if (a.fer && Math.random() < dt * quante) this.sangue.gocciola(p ?? this.sangue.dove(a.fer, this.p ??= new THREE.Vector3()), 0, 0) }
  neve(a, n) { const sp = this.az.scena?.fxAp.sp; if (sp) for (let k = 0; k < n; k++) sp.lancia(a.x + caso(-0.4, 0.4), this.M.altezza(a.x, a.z) + 0.08, a.z + caso(-0.4, 0.4), a.vx * 0.5 + caso(-1, 1), caso(0.6, 2.4), a.vz * 0.5 + caso(-1, 1), k % 2 ? 0.045 : 0.2, k % 2 ? 0 : 1) }

  passo(S, dt, attivo) {
    this.t += dt; this.d = S.d; this.prepara(); if (this.t - (this.ultimo ?? -99) > 6) this.livello = Math.max(0, this.livello - dt / 16)
    for (let i = this.attesi.length - 1; i >= 0; i--) {
      const q = this.attesi[i]; if (q.t > this.t) continue; this.attesi.splice(i, 1); const n = q.n; if (!n.vivo) continue
      if (protetto(n)) { this.via(n); continue } if (n.azione?.terra || n.giu) continue
      if (attivo && q.minaccia && q.l<30 && !n.azione && (n.vc??0)<2 && haPistola(n) && this.haForma(n) && this.t>=(n.rispostaDopo??0)) {
        this.comincia(n,'risponde',{muto:true,dura:4.5})
        n.rispostaDopo=this.t+18
        continue
      }
      if (n.azione) { if (n.azione.fa === 'filma' || n.azione.fa === 'telefona' || (n.azione.fa === 'maniSu' && Math.random() < 0.4)) this.comincia(n, Math.random() < 0.7 ? 'fugge' : 'accuccia', { senza: true }); else n.azione.dura += 1.5; continue }
      if (attivo !== 0) { let fa = this.scegli(n, q.l); for (let k = 0; k < 3 && fa !== 'fugge' && this.gente.lista.some((o) => o !== n && o.vivo && o.azione?.fa === fa && o.azione.t < 2.5 && Math.hypot(o.x - n.x, o.z - n.z) < 7); k++) fa = this.scegli(n, q.l) /* due vicini non fanno lo stesso gesto insieme */; if (fa === 'accuccia' && !n.tavola && Math.random() < 0.35) this.siButta(n); else this.comincia(n, fa) }
    }
    // i bambini e la scuola escono di scena: via veloci lungo la pista, e appena non si vedono più non ci sono più
    if (this.nonDaBambini) for (const n of this.gente.lista) if (n.vivo && protetto(n)) { this.via(n); n.viaT = (n.viaT ?? 0) + dt; const l = this.dist(n), dietro = (n.x - this.d.x) * Math.sin(this.d.rotta) - (n.z - this.d.z) * Math.cos(this.d.rotta) < 0; if (l > 95 || (dietro && l > 7) || (n.viaT > 3 && l > 40) || (n.viaT > 5 && l > 22) || n.viaT > 8) { this.gente.spegni(n); n.viaT = 0 } } else n.viaT = 0
    for (const n of this.gente.lista) if(n.difesa && (!attivo || !n.vivo || n.azione?.fa!=='risponde')) n.difesa.visible=false
    for (const n of this.gente.lista) if (n.ossuto && (!n.azione || !n.vivo)) this.az.veri.lascia(n)
    // la musica del rifugio tace finché c'è paura lì vicino
    const F = this.az.festa; if (F?.musica && !this.M.persone && !F.musica.paura) { const suona = F.musica.suona.bind(F.musica); F.musica.suona = (f, ...r) => suona(this.livello > 0.15 ? 0 : f, ...r); F.musica.paura = true }
  }
  /** Un bambino, un maestro, un allievo: niente reazioni, solo andar via. */
  via(n) { if (this.aValle(n)) { n.v = Math.min(n.v, 2.4); return } /* mai incontro a chi spara: chi li accompagna li ferma lì */ if (n.stato === 'fermo') this.gente.riparti(n); n.v = Math.max(n.v, 11); n.basso = 0.5; if (n.ruolo !== 'allievo') n.liv = Math.max(1, n.liv) }
  calma() { for (const n of this.gente?.lista??[]) if(n.difesa) n.difesa.visible=false; this.livello = 0; this.ultimo = undefined; this.attesi.length = 0; for (const n of this.gente?.lista ?? []) if (n.azione) { if (n.tel) n.tel.visible = false; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0); this.gente.spegni(n) } if (this.aste) { this.nAste = 0; for (const m of this.aste) m.count = 0 } }
}
