// La scuola di sci: il maestro davanti che scende piano a serpentina, la fila dietro sulla sua stessa traccia, ognuno alla sua distanza. Chi sbaglia si ferma;
// il maestro se ne accorge, accosta al bordo più sotto, aspetta, corregge, e si riparte. Una classe di bambini a spazzaneve e una di adulti.
// La traccia è fatta di punti lasciati dal maestro: gli allievi non la calcolano, la seguono. I bambini e la scuola restano protetti: qui si sbaglia, non ci si fa male.
import { AFFOLLA } from './affollamento.js'
import { aLezione } from './orari.js'

const fra = (a, b) => a + Math.random() * (b - a), limita = (x, a, b) => Math.min(b, Math.max(a, x)), uno = (l) => l[Math.random() * l.length | 0]
/** v: passo del maestro · amp: quanto è larga la serpentina (parte di pista) e il massimo in metri · passo: metri fra uno e l'altro mentre si scende, e da fermi. */
export const CLASSI = {
  bimbi: { v: 3, amp: 0.24, largo: 5, onda: 32, passo: 3, fermi: 1.75, chiude: 4.6, liv: 0, corpi: [6], sbaglia: [26, 55], spiega: [38, 70] },
  grandi: { v: 4.3, amp: 0.22, largo: 5, onda: 36, passo: 4.4, fermi: 2.25, chiude: 6.4, liv: 1, corpi: [0, 2, 1, 5, 4], sbaglia: [34, 70], spiega: [45, 85] },
}
const TRATTO = 0.4 // metri fra due punti della traccia

export class Classe {
  constructor(S, tipo, maestro, allievi) { Object.assign(this, { S, G: S.G, tipo, C: CLASSI[tipo], maestro, allievi, stato: 'scende', t: 0, sbaglio: fra(18, 34), spiega: fra(24, 50), chiuse: [], X: [], fine: 0 }); maestro.classe = this; for (const n of allievi) n.classe = this }
  get vivi() { return this.allievi.filter((n) => n.vivo) }
  bimbi() { return this.tipo === 'bimbi' }

  /** Il passo e la linea del maestro: una serpentina tutta da un lato, così metà pista resta libera a chi scende. */
  linea() { const m = this.maestro, C = this.C; let w = 1e9; for (let s = m.s; s < m.s + 90; s += 9) w = Math.min(w, 2 * m.q.mezza(s)); this.lato ??= Math.random() < 0.5 ? -1 : 1; const amp = Math.min(C.largo, w * C.amp); Object.assign(m, { v: C.v, di: C.v, amp, onda: C.onda, basso: 0, liv: 1, linea: this.lato * Math.max(0, w / 2 - 2 - amp) }) }
  /** Dove passa chi la supera: il mezzo della parte libera. */
  get libero() { return -this.lato * (this.maestro.amp + 0.9) }

  /** La traccia che il maestro avrebbe lasciato fin qui: così la fila nasce già in ordine. */
  avvia() {
    const m = this.maestro, G = this.G, lunga = this.C.passo * (this.allievi.length + 1) + 4, da = Math.max(0.5, m.s - lunga); this.X = []; this.L = 0; for (let s = da; s < m.s; s += TRATTO) { const [x, z] = G.dove(m, s); this.punto(x, z, s) } this.punto(m.x, m.z, m.s)
    this.allievi.forEach((n, k) => { n.d = Math.max(0.1, this.L - this.C.passo * (k + 1)); n.vc = m.v * 0.9; n.dietro = this.C.passo * (k + 1); n.capo = m; n.guaio = 0; n.fuori = fra(-0.25, 0.25) }); this.metti(0)
  }
  punto(x, z, s) { const X = this.X, u = X.at(-1), q = this.maestro.qi, V = this.maestro.q; if (u) { const l = Math.hypot(x - u.x, z - u.z); if (l < TRATTO && u.q === q) return; if (l > 6) { this.X = []; this.L = 0 } else this.L += l } this.X.push({ x, z, s, q, V, l: this.L }); if (this.X.length > 260) this.X.shift() }
  /** Il punto della traccia a `l` metri dal suo inizio. */
  su(l) { const X = this.X; let a = 0, b = X.length - 1; if (l <= X[0].l) return [X[0], X[Math.min(1, b)], 0]; if (l >= X[b].l) return [X[Math.max(0, b - 1)], X[b], 1]; while (b - a > 1) { const m = (a + b) >> 1; if (X[m].l > l) b = m; else a = m } return [X[a], X[b], (l - X[a].l) / (X[b].l - X[a].l || 1)] }
  metti() { for (const n of this.allievi) if (n.vivo) { const [a, b, f] = this.su(n.d); n.x = a.x + (b.x - a.x) * f; n.z = a.z + (b.z - a.z) * f; n.yaw = Math.atan2(b.x - a.x, b.z - a.z); n.s = a.s; n.qi = a.q; n.q = a.V } }

  /** Un allievo per un istante: quanto andare avanti lungo la traccia. Torna false se ha smesso di seguirla (è a terra). */
  segue(n, dt, d) {
    const m = this.maestro, G = this.G; if (!m.vivo) return G.spegni(n); if (this.X.length < 2) return
    const fila = this.vivi, k = fila.indexOf(n), prima = k ? fila[k - 1] : null, fermo = m.vc < 0.6 || m.stato === 'fermo', passo = fermo ? this.C.fermi : this.C.passo, va = prima ? prima.vc : m.vc, davanti = prima ? prima.d : this.L, posto = Math.min(davanti - passo, this.L - (fermo ? this.C.fermi * 0.9 : 0) - (prima ? 0 : passo * 0.2))
    let v = limita(va + (posto - n.d) * 0.7, 0, Math.max(this.C.chiude, m.vc * 1.35)); v = Math.min(v, Math.sqrt(Math.max(0, va * va + (posto - n.d + 0.4) * 5))) // non si tampona chi si ferma
    n.staccato = posto - n.d > 14
    if (n.guaio > 0) { v = 0; if (this.stato !== 'scende' && (n.guaio -= dt) <= 0) { n.guaio = 0; G.mente.dice(n, 'allievoRisponde', 2, 2) } } // fermo, finché il maestro non lo aspetta più sotto
    // chi gioca, o qualcun altro, in mezzo alla traccia: ci si ferma prima
    if (!d.a) { const dx = d.x - n.x, dz = d.z - n.z, a = dx * Math.sin(n.yaw) + dz * Math.cos(n.yaw), l = Math.abs(dx * Math.cos(n.yaw) - dz * Math.sin(n.yaw)); if (a > -0.3 && a < 1.5 + n.vc * 1.1 && l < 1.5) v = 0 }
    if ((n.turno = ((n.turno ?? n.i) + 1) % 4) === 0) { n.ostacolo = false; n.steso = 0; for (const o of G.lista) if (o.vivo && o.classe !== this) { const dx = o.x - n.x, dz = o.z - n.z, qd = dx * dx + dz * dz; if ((o.giu || o.recita?.ferito === o) && qd < 110) { const a = dx * Math.sin(n.yaw) + dz * Math.cos(n.yaw), l = dx * Math.cos(n.yaw) - dz * Math.sin(n.yaw); if (a > -2 && Math.abs(l) < 3.6) n.steso = (l > 0 ? -1 : 1) * (3.6 - Math.abs(l)) } if (qd > 25) continue; const a = dx * Math.sin(n.yaw) + dz * Math.cos(n.yaw); if (a > 0 && a < 1.4 + n.vc && Math.abs(dx * Math.cos(n.yaw) - dz * Math.sin(n.yaw)) < 1.2) { n.ostacolo = true; n.passaDi = dx * Math.cos(n.yaw) - dz * Math.sin(n.yaw) > 0 ? -1 : 1; break } } }
    n.scansa ??= 0; if (n.ostacolo && !(n.gira2 > 0)) { v = Math.min(v, 0.2); if ((n.tappo = (n.tappo ?? 0) + dt) > 1.4) { n.tappo = 0; n.gira2 = 5; n.verso2 = n.passaDi } } else if (!n.ostacolo) n.tappo = 0 // uno fermo sulla traccia: dopo un attimo gli si passa di fianco
    if (n.gira2 > 0) { n.gira2 -= dt; v = Math.min(v, 2.2) } n.scansa += limita(n.steso ? n.steso : (n.gira2 > 0 ? 1.5 * n.verso2 : 0) - n.scansa, -1.1 * dt, 1.1 * dt); if (n.steso) v = Math.min(v, 2.6) // da chi è a terra si passa larghi, anche se la traccia ci va addosso
    n.vc += (v - n.vc) * Math.min(1, dt * (v < n.vc ? 4 : 1.3)); n.vero = n.vc; n.d = Math.max(n.d, Math.min(n.d + n.vc * dt, davanti - this.C.fermi + 0.05)); if (n.contatto > 0) n.contatto -= dt; else if (n.ox || n.oz) { const k = Math.max(0, 1 - dt * 1.2); n.ox *= k; n.oz *= k; if (Math.abs(n.ox) + Math.abs(n.oz) < 0.01) n.ox = n.oz = 0 }
    const [a, b, f] = this.su(n.d), [, g] = this.su(Math.min(this.L, n.d + 1)), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, yaw = Math.atan2(g.x - a.x || b.x - a.x, g.z - a.z || b.z - a.z), w = n.fuori * Math.sin(G.t * 0.5 + n.i) + n.scansa
    n.s = a.s; n.qi = a.q; n.q = a.V
    // Dopo il rialzo guarda avanti lungo la traccia. Rientrare puntando
    // direttamente al punto saltato fa traslare gli sci di lato.
    let px = x + Math.cos(yaw) * w + (n.ox || 0), pz = z - Math.sin(yaw) * w + (n.oz || 0)
    // A distanza n.x e n.z includono già la previsione del fotogramma.
    // Avanza dalla decisione precedente, non dalla fine del tratto previsto.
    const x0 = n.va?.[3] ?? n.x, z0 = n.va?.[4] ?? n.z
    const dx = px - x0, dz = pz - z0, l = Math.hypot(dx, dz), largo = (n.vc + 1.5) * dt
    // Se sta evitando qualcuno o subisce un contatto, conserva la
    // precedenza della frenata e della correzione già calcolata.
    const rientra = l > largo && !n.ostacolo && !n.steso && !(n.contatto > 0) && !(n.gira2 > 0)
    let mira = yaw
    if (rientra) {
      const avanti = n.vc * Math.max(0, .35 - dt)
      mira = Math.atan2(dx + Math.sin(yaw) * avanti, dz + Math.cos(yaw) * avanti)
    }
    const giro = Math.atan2(Math.sin(mira - n.yaw), Math.cos(mira - n.yaw))
    const direzione = n.yaw + limita(giro * Math.min(1, dt * 7), -dt * 2.8, dt * 2.8)
    if (rientra) {
      const obiettivo = Math.atan2(dx, dz)
      const scarto = Math.atan2(Math.sin(obiettivo - direzione), Math.cos(obiettivo - direzione))
      const verso = direzione + limita(scarto, -.18, .18)
      const recupero = Math.min(1.5 * dt, (l - n.vc * dt) * Math.min(1, dt * 6))
      const passo = (n.vc * dt + recupero) * limita(1 + Math.cos(scarto), 0, 1)
      px = x0 + Math.sin(verso) * passo
      pz = z0 + Math.cos(verso) * passo
    } else if (l > largo) {
      px = x0 + dx * largo / l
      pz = z0 + dz * largo / l
    }
    n.svolta = (n.svolta ?? 0) + ((n.vc > 0.5 ? limita(giro / Math.max(dt, 0.01) * n.vc * -0.16, -1, 1) : 0) - (n.svolta ?? 0)) * Math.min(1, dt * 3)
    return { x: px, z: pz, yaw: direzione, curva: n.svolta, plow: n.liv === 0 ? 1 : 0 }
  }

  /** La regia: chi sbaglia, dove ci si ferma, quando si riparte. */
  passo(dt, d) {
    const G = this.G, m = this.maestro, T = this.bimbi() ? 'Bimbi' : 'Grandi'; if (!m.vivo) return; this.t += dt; if (m.stato !== 'fermo') this.punto(m.x, m.z, m.s)
    const F = this.vivi, ultimo = F.at(-1), vicino = Math.hypot(m.x - d.x, m.z - d.z)
    for (const [k, n] of this.allievi.entries()) if (n.vivo && !n.giu && !n.guaio && n.d < this.X[0].l) n.d = this.X[0].l + k * 0.01
    if (!m.finito && vicino < 30 && (d.v ?? 0) > 9 && !d.a) { let r = 1e9; for (const n of [m, ...F]) r = Math.min(r, Math.hypot(n.x - d.x, n.z - d.z)); if (r < 11 && this.t > (this.avvisa ?? 0)) { this.avvisa = this.t + 14; if (G.mente.dice(m, 'scuolaPiano', 3, 2.2)) G.mente.fa(m, 'alt', 1.6) } }
    if (this.stato === 'scende') {
      if (m.stato === 'scia' && !m.giu && !m.finito) {
        if ((this.guardaLinea = (this.guardaLinea ?? 4) - dt) < 0) { this.guardaLinea = 4; this.linea() } // la pista si allarga e si stringe: la classe la segue
        if ((this.sbaglio -= dt) < 0 && F.length > 1) { this.sbaglio = fra(...this.C.sbaglia); const n = F[F.length > 2 ? 1 + (Math.random() * (F.length - 1) | 0) : F.length - 1]; if (!n.giu && !n.staccato && n.vc > 1) this.sbaglia(n) }
        else if (F.some((n) => n.staccato) && this.t > (this.conta ?? 0)) { this.conta = this.t + 5; this.accosta('aspetta') } // qualcuno è rimasto indietro: lo si aspetta
        else if ((this.spiega -= dt) < 0) { this.spiega = fra(...this.C.spiega); this.accosta('spiega') }
        else if (vicino < 26 && (this.dopo = (this.dopo ?? 3) - dt) < 0) { this.dopo = fra(9, 16); G.mente.dice(m, 'lezione' + T, 1, 2.6) }
      }
    } else if (this.stato === 'accosta') {
      if (m.stato === 'fermo') { this.stato = this.motivo === 'aspetta' ? 'aspetta' : 'raduna'; this.t0 = 0; m.fai = 'chiacchiera'; if (this.motivo === 'aspetta') { G.mente.dice(m, 'aspetta' + T, 2); G.mente.fa(m, 'saluta', 2) } } else if (m.stato === 'scia' && !m.posto) this.stato = 'scende' // l'ha interrotto qualcosa
    } else if (this.stato === 'aspetta' || this.stato === 'raduna' || this.stato === 'parla') {
      this.t0 += dt; if (ultimo) m.verso = Math.atan2(ultimo.x - m.x, ultimo.z - m.z); const tutti = F.every((n) => !n.giu && !n.guaio && n.vc < 0.5 && !n.staccato && this.L - n.d < this.C.fermi * (F.length + 1.5))
      if (this.stato !== 'parla' && (tutti || this.t0 > 40)) { this.stato = 'parla'; const c = this.colpa; this.colpa = null; this.t0 = 0; this.dura = fra(5, 9); if (G.mente.dice(m, c ? 'corregge' : 'spiega' + T, 2, 3.4)) { G.mente.fa(m, uno(['indicaS', 'indicaD', 'alt']), 2.4); this.risponde = { n: c?.vivo ? c : uno(F), t: 3.2 } } }
      if (this.risponde && (this.risponde.t -= dt) < 0) { const n = this.risponde.n; this.risponde = null; if (n?.vivo && !n.giu && G.mente.dice(n, 'allievoRisponde', 2, 1.8)) G.mente.fa(n, 'pollice', 1.2) }
      if (this.stato === 'parla' && this.t0 > this.dura && m.stato === 'fermo' && !m.giu) { this.stato = 'parte'; this.t0 = 0; G.riparti(m) }
    } else if (this.stato === 'parte') { this.t0 += dt; if (m.stato === 'scia' || this.t0 > 12) this.stato = 'scende' }
  }
  /** Uno sbaglia: si siede nella neve, o si pianta. Chi gli sta dietro si ferma dietro di lui; il maestro accosta più sotto. */
  sbaglia(n) { const G = this.G; this.colpa = n; if (Math.random() < 0.55) { const [tx, tz] = [Math.sin(n.yaw), Math.cos(n.yaw)]; G.mente.cade(n, tx, tz); n.fx *= 0.2; n.fz *= 0.2; n.motivoSolo = 'allievoCade' } else { n.guaio = fra(2, 4); G.mente.dice(n, 'allievoCade', 2); G.mente.fa(n, 'saluta', 2) } this.accosta('aspetta') }
  accosta(motivo) {
    const m = this.maestro, G = this.G, V = m.q; if (m.stato !== 'scia' || m.posto) return; let P = null, voto = 1e9
    for (let av = 18; av < 48; av += 5) for (const lato of [-1, 1]) { const s = m.s + av; if (s > V.lunga - 60) continue; const o = V.qui(s, []), lat = lato * (V.mezza(s) - 2.2), x = o[0] + o[3] * lat, z = o[1] - o[2] * lat, k = G.pendenza(x, z) * 60 + av * 0.2 + (lato === this.lato ? 0 : 22) + (G.soste?.libero?.(x, z) === false ? 99 : 0) + G.gelo(x, z) * 45 + (G.soccorsi.lista.some((Z) => Z.q === m.qi && Math.abs(Z.s - s) < 18) ? 70 : 0) + (G.lista.some((q) => q.vivo && q.classe !== this && q.stato === 'fermo' && Math.hypot(q.x - x, q.z - z) < 12) ? 40 : 0); if (k < voto) { voto = k; P = { q: m.qi, s, lato, lat, tx: o[2], tz: o[3], x, z, preso: m } } }
    if (!P || voto > 60) { this.spiega = Math.max(this.spiega, 12); return } this.stato = 'accosta'; this.motivo = motivo; G.arrivaA(m, P)
  }
  spegni() { for (const n of [this.maestro, ...this.allievi]) { if (n.vivo) this.G.spegni(n); n.classe = null; n.capo = null } }
}

export class ScuolaSci {
  constructor(G) { this.G = G; this.lista = []; this.attesa = 0 }
  /** Una classe nuova: su una pista facile, fuori vista per tutta la sua lunghezza. Si chiama a ogni passo, fa qualcosa di rado. */
  nasce(d, primo) {
    const G = this.G, c = G.clima?.(), aule = Math.round(AFFOLLA.classi * aLezione(c?.ora ?? 11, c?.meteo)); if (this.lista.length >= aule || (!primo && G.t < this.attesa)) return; this.attesa = G.t + 1.5
    const M = G.lista.filter((n) => n.ruolo === 'maestro' && !n.vivo && !n.classe); if (!M.length) return
    for (const m of M) {
      if (this.lista.length >= aule) return; const tipo = m.scuola, C = CLASSI[tipo], A = G.lista.filter((n) => n.ruolo === 'allievo' && n.scuola === tipo && n.aula === m.aula && !n.vivo).slice(0, AFFOLLA.allievi), lunga = C.passo * (A.length + 1); if (A.length < 2) continue
      const p = G.quanta.punto(d, { primo, min: primo ? 20 : 40, vista: [0, -lunga / 4, -lunga / 2, -lunga * 0.75, -lunga], va: (p) => p.s > lunga + 8 && G.percorsi[p.q].lunga - p.s > 130 && G.percorsi[p.q].c !== 'nera' && (tipo === 'grandi' || G.percorsi[p.q].c === 'blu' || Math.random() < 0.1) && !this.lista.some((c) => Math.hypot(c.maestro.x - p.x, c.maestro.z - p.z) < 70) }); if (!p || !G.semina(m, d, d.rotta, primo, { q: p.q, s: p.s })) continue
      const K = new Classe(this, tipo, m, A); K.linea(); m.vc = C.v; m.scarto = m.linea; const o = G.dove(m, m.s); m.x = o[0]; m.z = o[1]
      for (const n of A) { G.libera(n); G.parte(n, m.qi, m.s, C.liv); Object.assign(n, { amp: m.amp, onda: m.onda, fase: m.fase, scarto: 0, blend: 0 }) } K.avvia(); if (!primo && [m, ...A].some((n) => G.quanta.vede(d, n.x, n.z))) { K.spegni(); G.spegni(m); continue } // la serpentina la porta fuori dal dosso: sarà per un’altra volta
      for (const n of A) G.posa(n, n.x, n.z, n.yaw); this.lista.push(K)
    }
  }
  passo(dt, d) {
    const G = this.G, R = G.quanta.raggio + 60, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
    this.lista = this.lista.filter((K, k) => {
      const tutti = [K.maestro, ...K.vivi]; if (!K.maestro.vivo) { K.spegni(); return false }
      const troppi = k >= AFFOLLA.classi; let via = true, dietro = true; for (const n of tutti) { const dx = n.x - d.x, dz = n.z - d.z, l = Math.hypot(dx, dz); if (l < R) via = false; if (!(troppi || (K.maestro.finito && K.maestro.stato === 'fermo' && l > 12) || (l > 115 && dx * fx + dz * fz < 0))) dietro = false }
      if (!via && dietro && K.t > (K.guarda ?? 0)) { K.guarda = K.t + 0.4; via = tutti.every((n) => !G.quanta.vede(d, n.x, n.z)) } if (via) { K.spegni(); return false } K.passo(dt, d); return true
    })
  }
}
