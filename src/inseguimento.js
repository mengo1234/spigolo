import {squadra,passaggioLibero} from './squadra-pista.js'
import { VISTA } from './vista-fumo.js'
import { aPiedi, rientra, PIEDE } from './agenti-piede.js'
// La testa dell'inseguimento: quanto ti cercano, dove ti hanno visto, chi va dove. Senza grafica: gira uguale nel gioco e nelle prove (prove/armi.mjs).
// Regole: si può sempre scappare (bosco, vie segrete, seggiovia, tempo, tuta nuova) e non ci si blocca mai: presi, si riparte da valle.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
/** Per livello: quanti sugli sci, motoslitte, elicottero, secondi per calmarsi, chi taglia la strada, se si buttano, se sparano. */
export const LIVELLI = [
  { sci: 0, moto: 0, eli: 0, calma: 0 },
  { sci: 2, moto: 0, eli: 0, calma: 16, taglia: 0 },
  { sci: 3, moto: 0, eli: 0, calma: 24, taglia: 1 },
  { sci: 4, moto: 0, eli: 0, calma: 32, taglia: 1, placca: true },
  { sci: 4, moto: 1, eli: 1, calma: 40, taglia: 1, placca: true, spara: true },
  { sci: 4, moto: 2, eli: 1, calma: 50, taglia: 2, placca: true, spara: true },
]
export const PRESA = 2.7, QUANTO_PRESA = 2.3

/** T: { altezza(x,z), coperto(x,z) 0..1, urto(x,z) → punto o null, dentro?(x,z), nascita?(d, tipo) → [x,z] } */
export class Caccia {
  constructor(T, caso = Math.random) { this.T = T; this.caso = caso; this.eventi = []; this.azzera() }
  azzera() { Object.assign(this, { t: 0, placcato: -99, ordine:null, prossimoOrdine:0, prossimaRadio:0, primo:null, guida:null, richiamo:0, calore: 0, stelle: 0, stato: 'quieto', unita: [], ultimo: null, raggio: 0, perso: 0, visto: false, presa: 0, avvisato: 0, cambio: false, voci: [], attesa: 0, sguardo: 0, scappati: this.scappati ?? 0, fermoDa: 0, tregua: 0 }); this.eventi.length = 0 }
  manda(tipo, dati = {}) { this.eventi.push({ tipo, ...dati }) }

  /** È successo qualcosa di grave. `testimoni`: quanti l'hanno visto (chi l'ha solo sentito vale mezzo). La voce arriva dopo qualche secondo. */
  reato({ x, z, gravita = 1, testimoni = 0 }) {
    if (this.stato === 'arresto' || this.tregua > 0) return; const vista = this.visto || this.unita.some((u) => !u.terra && Math.hypot(u.x - x, u.z - z) < 60)
    const peso = gravita * 0.62 * Math.min(1, 0.12 + 0.3 * testimoni + (vista ? 1 : 0)); this.voci.push({ t: this.t + (vista ? 0.2 : 2.2 + this.caso() * 2.6), x, z, peso })
  }
  /** Una telefonata: non aggiunge colpe nuove, ma dice dove sei. */
  chiamata(p) { if (p && this.stato !== 'arresto') this.voci.push({ t: this.t + 1.5, x: p[0], z: p[1], peso: 0.3 }) }

  scalda(q) {
    const prima = this.stelle; this.calore = Math.min(5.4, Math.max(this.calore, this.stelle) + q.peso); this.stelle = Math.min(5, Math.floor(this.calore + 1e-6))
    if (!this.visto) { this.ultimo = { x: q.x, z: q.z }; this.raggio = Math.max(32, Math.min(this.raggio || 32, 45)); this.perso = 0 } if (this.stelle !== prima) { this.manda('stelle', { stelle: this.stelle, su: true }); if (!prima) { this.stato = 'cerca'; this.attesa = 1.5; this.avvisato = 0 } }
  }

  /** Da qui ti vede? Il bosco e i dossi coprono. */
  vista(u, d) {
    if (u.cieca > this.t) return false // un'accecante: src/abbaglio.js
    const R = u.tipo === 'eli' ? 170 : 85 - 24 * Math.min(1, d.basso ?? 0) - 26 * Math.max(0, (d.basso ?? 0) - 1) /* chi sta basso si vede da meno lontano */, l = Math.hypot(d.x - u.x, d.z - u.z); if (l > R || d.nascosto === 'su') return false; if (d.nascosto && l > 22) return false
    const T = this.T, sotto = T.coperto(d.x, d.z); if (l > 2.5 && VISTA.copre?.(u.x, T.altezza(u.x, u.z) + (u.tipo === 'eli' ? 25 : 1.7), u.z, d.x, T.altezza(d.x, d.z) + 1.2, d.z)) return false; if (u.tipo === 'eli') return sotto < 0.35 && !d.nascosto
    if (l < 6) return true; if (sotto > 0.4 && l > 34) return false; const y0 = T.altezza(u.x, u.z) + 1.7, y1 = T.altezza(d.x, d.z) + 1.2, n = Math.ceil(l / 7); let fitto = 0
    for (let k = 1; k < n; k++) { const q = k / n, x = u.x + (d.x - u.x) * q, z = u.z + (d.z - u.z) * q; if (T.altezza(x, z) > y0 + (y1 - y0) * q) return false; fitto += T.coperto(x, z) * l / n; if (fitto > 7) return false }
    return true
  }

  /** d: { x, z, v, rotta, caduta, nascosto: null | 'via' (segreta, tunnel) | 'su' (seggiovia), tuta } */
  passo(dt, d) {
    this.t += dt; this.tregua = Math.max(0, this.tregua - dt); if (this.stato === 'arresto') return
    for (let i = this.voci.length - 1; i >= 0; i--) if (this.voci[i].t <= this.t) this.scalda(this.voci.splice(i, 1)[0])
    if (!this.stelle) { this.calore = Math.max(0, this.calore - dt * 0.012); this.presa = 0; for (const u of this.unita) this.vaVia(u, dt, d); this.unita = this.unita.filter((u) => !u.finito); return }
    const L = LIVELLI[this.stelle]
    if ((this.sguardo -= dt) <= 0) { this.sguardo = 0.18; let v = false; for (const u of this.unita) { u.vede = !u.terra && !u.via && this.vista(u, d); v ||= u.vede } this.visto = v }
    if (this.visto) {
      if (this.perso > 6) this.manda('ritrovato'); this.ultimo = { x: d.x, z: d.z, r: d.rotta, v: d.v }; this.perso = 0; this.raggio = 26; this.stato = 'insegue'; this.cambio = false; this.tuta = d.tuta
      if (this.avvisato < 1) { this.avvisato = 1; const u = this.vicina(d); if (u) this.manda('alt', { u }) }
    } else {
      if (this.stato === 'insegue') { this.stato = 'cerca'; this.manda('perso') }
      if (this.tuta !== undefined && d.tuta !== this.tuta && !this.cambio) { this.cambio = true; this.manda('cambiato') }
      const fuori = Math.hypot(d.x - this.ultimo.x, d.z - this.ultimo.z) > this.raggio; this.raggio = Math.min(150, this.raggio + dt * 2)
      this.perso += dt * (fuori ? 1.5 : 1) * (this.cambio ? 3 : 1) * (d.nascosto === 'su' ? 2 : 1)
      if (this.perso > L.calma) { this.stelle--; this.calore = this.stelle; this.perso = LIVELLI[this.stelle].calma * 0.4; this.manda('stelle', { stelle: this.stelle, su: false }); if (!this.stelle) { this.stato = 'quieto'; this.scappati++; this.tuta = undefined; this.calore = 0; this.manda('scappato'); return } }
    }
    this.organico(dt, d, L); squadra(this); for (const u of this.unita) if (u.via) this.vaVia(u, dt, d); else this.muovi(u, dt, d, L); this.unita = this.unita.filter((u) => !u.finito)
    // presi: qualcuno accanto a te abbastanza a lungo. Da fermo o a terra è un attimo, in corsa basta scartare.
    let acc = 0; for (const u of this.unita) if (!u.terra && !u.via && !u.varco && u.tipo !== 'eli') { const l = Math.hypot(u.x - d.x, u.z - d.z); if (u.piede) { if (l < PIEDE.presa && u.piede.fase === 'corre' && !d.nascosto) acc = Math.max(acc, d.caduta || d.v < 1.2 ? 2.4 : 1.3) /* a piedi ti prende per una spalla */ } else if (l < PRESA && !d.nascosto) acc = Math.max(acc, d.caduta ? 0.42 : d.v < 1.2 ? 2.4 : Math.abs((u.v ?? 0) - d.v) < 5 ? 0.8 : 0.25) }
    this.presa = limita(this.presa + (acc ? acc * (1 - 0.6 * limita(this.T.coperto(d.x, d.z), 0, 1)) * dt / QUANTO_PRESA : -dt * 0.7), 0, 1); if (this.presa >= 1) this.arresta('preso')
  }
  arresta(come) { if (this.stato === 'arresto' || !this.stelle) return false; this.stato = 'arresto'; this.presa = 1; this.manda('arresto', { come, stelle: this.stelle }); return true }
  /** Mani in alto: vale se c'è qualcuno che ti vede da vicino. */
  resa(d) { return !!this.stelle && this.unita.some((u) => !u.terra && u.tipo !== 'eli' && Math.hypot(u.x - d.x, u.z - d.z) < 45 && u.vede) && this.arresta('resa') }
  vicina(d, che = (u) => !u.terra && u.tipo !== 'eli') { let m = 1e9, r = null; for (const u of this.unita) if (che(u)) { const l = Math.hypot(u.x - d.x, u.z - d.z); if (l < m) { m = l; r = u } } return r }

  /** Quanti servono: arrivano uno alla volta, mai sotto il naso. */
  organico(dt, d, L) {
    if ((this.attesa -= dt) > 0) return; this.attesa = this.stato === 'insegue' && this.unita.some((u) => u.t > 12) ? 12 - this.stelle : 1.6; const vivi = this.unita.filter((u) => !u.terra && !u.via)
    for (const [tipo, quanti] of [['sci', L.sci], ['moto', L.moto], ['eli', L.eli]]) {
      const ci = vivi.filter((u) => u.tipo === tipo); if (ci.length > quanti) { ci[ci.length - 1].via = true; continue } if (ci.length >= quanti) continue
      const taglia = tipo === 'sci' && ci.filter((u) => u.taglia).length < (L.taglia ?? 0) && ci.length > 0, p = this.nasce(d, tipo, taglia); if (!p) continue
      const u = { tipo, taglia, x: p[0], z: p[1], v: tipo === 'sci' ? 7 : 9, yaw: Math.atan2(d.x - p[0], d.z - p[1]), t: 0, fase: this.caso() * 6.28, indole: 0.94 + this.caso() * 0.1, fiato: 20 + 3 * this.stelle + this.caso() * 14, attesa: 1 + this.caso() * 2, n: (this.contati = (this.contati ?? 0) + 1), vede: false, curva: 0 }
      u.esercito = this.stelle>=4 && (tipo==='eli' || (tipo==='moto' && !ci.some(q=>q.esercito)))
      this.unita.push(u); this.manda('arriva', { u }); return
    }
  }
  nasce(d, tipo, taglia) {
    const c = this.stato === 'insegue' || Math.hypot(d.x - this.ultimo.x, d.z - this.ultimo.z) < 60 ? d : this.ultimo, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
    if (tipo === 'eli') { const a = this.caso() * 6.28; return [c.x + Math.sin(a) * 260, c.z + Math.cos(a) * 260] }
    const min = taglia ? 100 : tipo === 'moto' ? 75 : 55, max = taglia ? 170 : 115, h = this.T.altezza(c.x, c.z); let meglio = null, voto = -1e9
    for (let k = 0; k < 14; k++) {
      const p = this.T.nascita?.(c, min, max) ?? (() => { const a = this.caso() * 6.28, r = min + this.caso() * (max - min); return [c.x + Math.sin(a) * r, c.z + Math.cos(a) * r] })(); if (!p) continue
      const dx = p[0] - d.x, dz = p[1] - d.z, l = Math.hypot(dx, dz) || 1, avanti = (dx * fx + dz * fz) / l, su = this.T.altezza(p[0], p[1]) - h; if (l < min * 0.8 || this.T.urto(p[0], p[1])) continue
      const v = taglia ? avanti * 2 - Math.max(0, su) * 0.05 : -avanti * 1.2 + limita(su, -20, 20) * 0.06 + this.caso() * 0.5 - this.T.coperto(p[0], p[1]); if (v > voto) { voto = v; meglio = p }
    }
    return meglio
  }

  muovi(u, dt, d, L) {
    u.t += dt; if (u.terra) return; const T = this.T, l = Math.hypot(d.x - u.x, d.z - u.z)
    if (u.tipo === 'eli') { // gira largo attorno a dove sei, o dove ti ha visto
      const c = this.visto || u.vede ? d : this.ultimo, a = u.t * 0.22 + u.fase, R = u.vede ? 26 : 34 + this.raggio * 0.4, px = c.x + Math.sin(a) * R, pz = c.z + Math.cos(a) * R, dx = px - u.x, dz = pz - u.z, q = Math.hypot(dx, dz) || 1, vv = Math.min(34, q * 0.8); u.vx = (u.vx ?? 0) + (dx / q * vv - (u.vx ?? 0)) * Math.min(1, dt * 0.9); u.vz = (u.vz ?? 0) + (dz / q * vv - (u.vz ?? 0)) * Math.min(1, dt * 0.9); u.x += u.vx * dt; u.z += u.vz * dt; u.v = Math.hypot(u.vx, u.vz); u.yaw += verso(u.yaw, Math.atan2(c.x - u.x, c.z - u.z)) * Math.min(1, dt * 1.6); return
    }
    if (aPiedi(this, u, dt, d, L)) return // ha lasciato gli sci: src/agenti-piede.js
    // il traguardo: te, un punto davanti a te, o un pezzo della zona da battere
    let px, pz, spinta = false; const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
    if (this.stato === 'insegue') {
      const anticipo = u.taglia && l > 24 ? Math.min(55, d.v * 3.4) : limita(l / Math.max(6, u.v) * d.v * 0.55, 0, 26); px = d.x + fx * anticipo; pz = d.z + fz * anticipo
      if (l < 26) { const s = (u.n % 2 ? 1 : -1) * (u.carica > 0 ? 0.6 : 2.6 + (u.n % 3) * 0.9), k = u.carica > 0 ? 1.2 : -1.5 - (u.n % 3) * 1.2; px = d.x - fz * s + fx * k; pz = d.z + fx * s + fz * k } // ai fianchi, un po' dietro
      if(u.scarto && !u.varco && !u.carica) {
        const passo=u.ruolo==='staffetta'?Math.min(34,d.v*(1.55+u.anticipo)):u.ruolo==='anticipa'?Math.min(50,d.v*2.7):Math.min(22,(l-23)*.26)
        const x=d.x+fx*passo-fz*u.scarto,z=d.z+fz*passo+fx*u.scarto
        if(!T.urto(x,z) && T.coperto(x,z)<.65){px=x;pz=z}
      }
    } else {
      if (!u.meta || Math.hypot(u.meta[0] - u.x, u.meta[1] - u.z) < 7 || u.t > u.metaT) { const a = (u.settore??u.fase) + (this.ultimo.r??0) + (this.caso()-.5)*.8, r = this.raggio * (0.25 + this.caso() * 0.75), g = this.ultimo.r ?? 0, k = Math.min(40, this.perso * 1.5); u.meta = [this.ultimo.x + Math.sin(g) * k + Math.sin(a) * r, this.ultimo.z - Math.cos(g) * k + Math.cos(a) * r]; u.metaT = u.t + 9 } [px, pz] = u.meta
    }
    if (this.stato === 'insegue' && l < 40 && (u.fiato -= dt) < 0) { u.via = true; this.manda('stanco', { u }); return } // il fiato finisce anche a loro: si stacca, e ne arriva un altro fra un po'
    // gli scatti: ogni tanto uno prova a prenderti; poi rifiata. È lì che si scarta
    u.attesa -= dt; if (u.carica > 0) u.carica -= dt; else if (this.stato === 'insegue' && l < 22 && u.attesa < 0 && !u.varco && u===this.primo) { u.carica = 1.25 + 0.09 * this.stelle; u.attesa = (7.4 - 0.45 * this.stelle) * (0.8 + 0.5 * this.caso()); this.manda('scatto', { u }) }
    if(u.varco) {px=u.varco.x;pz=u.varco.z;u.carica=0}
    let meta = Math.atan2(px - u.x, pz - u.z)
    // alberi, case, compagni
    if ((u.schiva = (u.schiva ?? 0) - dt) <= 0) { u.schiva = 0.08; u.dev = 0; const vr = Math.max(4, u.v * 0.55); for (const r of [vr * 0.5, vr]) { const q = T.urto(u.x + Math.sin(u.yaw) * r, u.z + Math.cos(u.yaw) * r); if (q) { const dq = verso(u.yaw, Math.atan2(q[0] - u.x, q[1] - u.z)); u.dev = (dq > 0 ? -1 : 1) * 1.1; break } } }
    if (u.dev) meta = u.yaw + u.dev; for (const o of this.unita) if (o !== u && o.tipo !== 'eli' && !o.terra) { const ox = u.x - o.x, oz = u.z - o.z, q = Math.hypot(ox, oz); if (q < 2.4 && q > 0.01) { u.x += ox / q * dt * 2.2; u.z += oz / q * dt * 2.2 } }
    const pend = (T.altezza(u.x, u.z) - T.altezza(u.x + Math.sin(u.yaw) * 2, u.z + Math.cos(u.yaw) * 2)) / 2, bosco = T.coperto(u.x, u.z), moto = u.tipo === 'moto'
    // quanto può andare: in discesa come te, in salita gli sci pattinano e la motoslitta no; il bosco rallenta tutti, loro di più
    let tetto = moto ? 21 - 9 * Math.max(0, -pend) : pend > 0 ? 8.5 + 34 * pend : Math.max(3.2, 8.5 + 26 * pend); tetto = Math.min(moto ? 23 : 24, tetto) * (1 - (moto ? 0.75 : 0.58) * Math.min(1, bosco))
    let v = tetto * 0.7
    if (this.stato === 'insegue') { const f = 0.01 * this.stelle; v = l > 60 ? d.v * 1.35 + 5 : l > 24 ? d.v * (1.1 + f) + 2 : l > 7 ? d.v * (0.985 + f) + 0.7 : d.v * 0.985; if (u.carica > 0) v = d.v + 2.3 + 0.2 * this.stelle; if (d.v < 3) v = Math.max(v, Math.min(8, l * 0.9)); v *= u.indole; if (u.taglia && l > 30 && (d.x - u.x) * -fx + (d.z - u.z) * -fz > 0) v = Math.min(v, 5) } // chi taglia ti aspetta davanti
    if(u.ruolo==='staffetta' && !u.varco) v=Math.min(v,Math.hypot(px-u.x,pz-u.z)*.85)
    if(u.varco) v=Math.min(5,Math.max(0,Math.hypot(px-u.x,pz-u.z)-3))
    v = Math.min(v, tetto); if (u.mira > 0) v = Math.min(v, Math.max(3, d.v * 0.8)); if (l < 1.3) v = Math.min(v, d.v * 0.9)
    u.v += limita(v - u.v, -9 * dt, (moto ? 6.5 : 4.2) * dt); const g = limita(verso(u.yaw, meta), -1, 1) * (moto ? 2.1 : 2.9) * Math.min(1, 7 / (3 + u.v)) * 1.5; u.curva += (g - u.curva) * Math.min(1, dt * 7); u.yaw += u.curva * dt
    const nx = u.x + Math.sin(u.yaw) * u.v * dt, nz = u.z + Math.cos(u.yaw) * u.v * dt, q = T.urto(nx, nz); if (q) { let a = Math.atan2(u.x - q[0], u.z - q[1]); u.v *= 0.86; const dentro = !!T.urto(u.x, u.z); if (dentro) cerca: for (let r = 0.4; r < 3; r += 0.4) for (let k = 0; k < 8; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 4; if (!T.urto(u.x + Math.sin(b) * r, u.z + Math.cos(b) * r)) { a = b; break cerca } } /* finito dentro qualcosa: esce dalla parte più vicina */ const ex = u.x + Math.sin(a) * dt * (dentro ? 5 : 2.5), ez = u.z + Math.cos(a) * dt * (dentro ? 5 : 2.5); if (dentro || !T.urto(ex, ez)) { u.x = ex; u.z = ez } /* scostandosi da un albero non entra in quello accanto */ u.yaw += verso(u.yaw, meta) > 0 ? dt * 2 : -dt * 2; u.incastro = (u.incastro ?? 0) + dt } else { u.x = nx; u.z = nz; u.incastro = Math.max(0, (u.incastro ?? 0) - dt) }
    u.pend = pend; if ((u.incastro > 2.5 && l > 25) || (l > 210 && this.stato === 'insegue') || (this.stato === 'cerca' && l > 260)) { u.finito = true; return } // resta indietro: ne arriva un altro
    // il placcaggio, dal terzo livello; e gli spari, dal quarto, dopo l'avviso
    if (L.placca && u.tipo === 'sci' && u.carica > 0 && l < 1.7 && !d.caduta && !(d.immune > 0) && this.t - (this.placcato ?? -9) > 11) { this.placcato = this.t; u.carica = 0; if (this.caso() < 0.38) this.manda('placca', { u }) }
    if (!u.senzaPistola && !u.varco && L.spara && u.vede && l > 7 && l < 48 && passaggioLibero(this,u,d)) { if (u.mira > 0) { u.mira -= dt; if (u.mira <= 0) { u.sparo = 2.6 + this.caso() * 2.8 - 0.25 * this.stelle; const p = limita(0.2 - l * 0.003 - d.v * 0.004 - Math.abs(d.giro ?? 0) * 0.1, 0.03, 0.17); this.manda('spara', { u, preso: !d.caduta && this.caso() < p }) } } else if ((u.sparo = (u.sparo ?? 2 + this.caso() * 2) - dt) <= 0 && this.t - (this.tiro ?? -9) > 1.1) { this.tiro = this.t; u.mira = 0.95; if (this.avvisato < 2) { this.avvisato = 2; this.manda('avviso', { u }) } } } else u.mira = 0
  }
  /** Chiusa la faccenda si allontanano da soli. */
  vaVia(u, dt, d) { u.t += dt; if (u.piede && !u.terra) { rientra(this, u, dt, d); return } if (u.terra) { if (Math.hypot(u.x - d.x, u.z - d.z) > 80) u.finito = true; return } const a = u.tipo === 'eli' ? u.yaw : Math.atan2(u.x - d.x, u.z - d.z); u.yaw += verso(u.yaw, a) * Math.min(1, dt); u.v += ((u.tipo === 'eli' ? 26 : 8) - u.v) * Math.min(1, dt * 0.6); u.curva = 0; u.vede = false; u.mira = 0; u.carica = 0; const x = u.x + Math.sin(u.yaw) * u.v * dt, z = u.z + Math.cos(u.yaw) * u.v * dt; if (u.tipo === 'eli' || !this.T.urto(x, z)) { u.x = x; u.z = z } else u.yaw += dt * 2; if (Math.hypot(u.x - d.x, u.z - d.z) > (u.tipo === 'eli' ? 300 : 95)) u.finito = true }
}
