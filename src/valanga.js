// La valanga, senza grafica: i segni, la placca che cede, il fronte col suo peso, chi scia, la compagna, il corpo trascinato e il tempo sotto la neve.
// Non sa niente di three.js né dello schermo: la muove percorsi-segreti.js, la disegna slavina.js, la racconta valanga-scena.js. Le prove: prove/valanga.mjs.
import { cadi } from './caduta.js'

const G = 9.81, limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Dove succedono le cose lungo la via, in metri dall'ingresso. */
export const SEGNI = { crepe: 24, tonfo: 54, cede: 76, stacco: 88 }
export const NEVE = {
  dietro: 20, // la frattura si apre così lontano alle tue spalle
  parte: 5, attrito: 0.06, freno: 0.003, mangia: 0.47, cresce: 260, // una lastra che scivola: parte pesante, raccoglie neve e più ne ha meno l'aria la ferma
  largo: 25, stretto: 13, sale: 3.6, // il fronte è largo così per lato, meno dove il fianco sale di qualche metro: lì la neve non arriva
  prende: 2.4, trascina: 0.86, frena: 6.5,
}
/** Quanto si resta sotto e quanto si può fare per aiutarsi. */
export const SOTTO = { fondo: 1.35, nuota: 0.13, scava: 0.5, arriva: 13, sonda: 5.5, pala: 9, aria: 24 }

/** Di quanto i lati del fronte precedono il centro: poco, se no chi scappa di lato ci finirebbe dentro. */
export const ala = (l, quanto = 0.045, tetto = 9) => { const a = Math.max(0, Math.abs(l) - 8); return Math.min(tetto, a * a * quanto) }

export class Valanga {
  /** V: la via (posto(s, l), lunga). altezza(x, z): la neve. */
  constructor({ V, altezza }) { this.V = V; this.altezza = altezza; this.azzera() }
  azzera() { Object.assign(this, { fase: 'quieta', f: null, v: 0, t: 0, fatti: new Set(), airbag: 0, u: 0, sotto: null, lei: null, esito: null, resta: null, s: 0, l: 0, nuotate: 0, mani: 0, parla: false, largo: 0, fermo: false, ultima: -1 }) }
  inizio(s = 0) { this.azzera(); this.fase = 'segni'; this.s = s; this.lei = { s: s + 11, l: -3.4, v: 7, stato: 'scia' } }

  /** Metri per lato in cui passa il fronte, a s metri. verso +1 = sinistra della via, −1 = destra. */
  bordo(s, verso) {
    this.lati ??= new Map(); const i = Math.round(limita(s, 0, this.V.lunga) / 6), k = i * 2 + (verso > 0 ? 1 : 0); let b = this.lati.get(k); if (b !== undefined) return b
    const c = this.V.posto(i * 6, 0), y = this.altezza(c.x, c.z); b = NEVE.largo
    for (let l = 8; l <= NEVE.largo; l += 1.5) { const p = this.V.posto(i * 6, l * verso); if (this.altezza(p.x, p.z) - y > NEVE.sale) { b = Math.max(NEVE.stretto, l); break } }
    this.lati.set(k, b); return b
  }
  fuori(s = this.s, l = this.l, piu = 0.8) { return Math.abs(l) > this.bordo(s, Math.sign(l) || 1) + piu }
  /** La pendenza sotto il fronte, dodici metri alla volta. */
  pendio(s) { const a = this.V.posto(Math.max(0, s - 6)), b = this.V.posto(s + 6); return (this.altezza(a.x, a.z) - this.altezza(b.x, b.z)) / 12 }
  /** Dove sei rispetto alla via, anche molto di lato: si cerca attorno all'ultimo punto. */
  proietta(x, z, da = this.s) {
    let D = 1e9, s = da, l = 0
    const guarda = (a) => { const p = this.V.posto(a), dx = x - p.x, dz = z - p.z, q = dx * dx + dz * dz; if (q < D) { D = q; s = a + dx * p.tx + dz * p.tz; l = dx * p.tz - dz * p.tx } }
    for (let a = Math.max(0, da - 16); a <= Math.min(this.V.lunga, da + 24); a += 4) guarda(a); const c = s; D = 1e9; for (let a = c - 3; a <= c + 3; a += 1) guarda(limita(a, 0, this.V.lunga))
    return { s: limita(s, 0, this.V.lunga + 12), l }
  }
  /** Ogni fatto dei segni succede una volta sola. */
  una(nome, si) { if (!si || this.fatti.has(nome)) return false; this.fatti.add(nome); return true }
  get corre() { return this.f !== null }
  /** Finché succede qualcosa il percorso non finisce e non si dà per lasciato, dovunque tu sia. */
  get impegna() { return this.corre && this.esito !== 'seminata' && (this.fase !== 'uscito' || this.parla || this.lei?.stato === 'sotto') && !(this.fermo && this.lei?.stato === 'scia' && this.fase === 'corsa') }
  /** Tirato fuori lontano dal centro: si riparte da lì, il percorso non è lasciato. */
  get rientra() { return this.corre && this.fase === 'uscito' && Math.abs(this.l) < 60 }
  /** Lei è sotto, la neve è ferma e tu sei in piedi: tocca a te. */
  tocca(d) { return !!this.fermo && this.lei?.stato === 'sotto' && !d.caduta && this.fase !== 'sotto' && this.fase !== 'preso' }
  /** Lo zaino airbag si può tirare da quando la placca cede fino a quando la neve ti sta portando via. */
  get maniglia() { return !this.airbag && (this.fase === 'corsa' && !this.esito || this.fase === 'preso' && this.t < 1.1) }
  tira() { if (!this.maniglia) return false; this.airbag = 1e-4; return true }
  /** Un colpo di braccia mentre la neve ti porta: ognuno ti tiene più a galla. */
  nuota() { if (this.fase !== 'preso' || this.t - (this.ultima ?? -1) < 0.22) return false; this.ultima = this.t; this.nuotate++; if (this.u < 5) this.mani = 1; return true }

  /** Un passo. d: chi scia. Torna i fatti: { tipo, … }. */
  passo(dt, d) {
    const E = [], q = this.proietta(d.x, d.z); this.s = q.s; this.l = q.l; this.t += dt; if (this.airbag) this.airbag = Math.min(1, this.airbag + dt / 0.9)
    if (this.fase === 'segni') this.segni(E)
    else if (this.f !== null && !this.fermo) this.fronte(dt, d, E)
    if (this.fase === 'preso') this.trascina(dt, d, E); else if (this.fase === 'sotto') this.sepolto(dt, d, E)
    this.compagna(dt, d, E); return E
  }
  segni(E) {
    const s = this.s
    if (this.una('crepe', s > SEGNI.crepe)) E.push({ tipo: 'crepe' })
    if (this.una('tonfo', s > SEGNI.tonfo)) E.push({ tipo: 'tonfo', s, l: this.l })
    if (this.una('cede', s > SEGNI.cede)) E.push({ tipo: 'cede', s, l: this.l })
    if (s >= SEGNI.stacco) { this.fase = 'corsa'; this.t = 0; this.f = s - NEVE.dietro; this.v = NEVE.parte; this.ferita = this.f; E.push({ tipo: 'stacco', s: this.f }) }
  }
  /** Il fronte ha una massa: non insegue te, segue il pendio. */
  fronte(dt, d, E) {
    for (let n = Math.max(1, Math.ceil(dt * 240 - 1e-6)), h = dt / n; n--;) {
      const p = this.pendio(this.f), c = 1 / Math.hypot(1, p), a = G * c * (p - NEVE.attrito) - NEVE.freno * (1 - NEVE.mangia * Math.min(1, (this.f - this.ferita) / NEVE.cresce)) * this.v * this.v; let k = 1
      if (this.resta !== null) k = 0; this.v = Math.max(0, this.v + (k ? a : -Math.max(2.2, this.v * this.v / (2 * Math.max(3, this.resta - this.f)))) * h); if (k && this.v < 6 && this.f - this.ferita > 12) this.v = 6; this.f += this.v * h
    }
    const L = this.V.lunga; if (this.f > L - 72) this.resta ??= L - 14 // in fondo il pendio si apre e la neve si siede
    if (this.fase === 'corsa' && !this.esito) {
      this.gap = this.s - this.f - ala(this.l)
      if (!this.fuori() && this.gap < NEVE.prende) { d.immune = 0; d.aria = 0; if (cadi(d, 'valanga', this.latoPresa(d)) || d.caduta) { this.fase = 'preso'; this.t = 0; this.u = Math.max(d.v, this.v * 0.7); this.verso = d.rotta; E.push({ tipo: 'preso', airbag: this.airbag > 0 }) } }
      else if ((this.largo = this.fuori(this.s, this.l, 5) || this.fuori(this.s, this.l, 0.2) && this.gap < -3 ? (this.largo ?? 0) + dt : 0) > 0.7) { this.esito = 'schivata'; E.push({ tipo: 'schivata' }) }
      else if (this.s > L - 30 || this.f > L - 52) { this.esito = 'seminata'; this.resta ??= Math.min(L - 14, this.f + 40); E.push({ tipo: 'seminata' }) }
    }
    if (this.resta === null && this.lei?.stato === 'sotto' && this.f > Math.max(this.lei.s, this.s) + 12) this.resta = Math.min(L - 14, this.f + 30)
    if (this.resta === null && this.fase !== 'corsa' && this.fase !== 'preso' && this.f > this.s + 16) this.resta = Math.min(L - 14, this.f + 30)
    if (this.resta !== null && (this.f >= this.resta - 0.6 || this.v < 0.5)) { this.fermo = true; this.v = 0; E.push({ tipo: 'ferma' }) }
  }
  // La corrente agisce trasversalmente a chi sta tagliando il pendio.
  // Se lo raggiunge da dietro, cede il fianco a valle.
  latoPresa(d) {
    const p = this.V.posto(this.s), c = Math.cos(d.rotta), s = Math.sin(d.rotta)
    const spinta = p.tx * c + p.tz * s
    if (Math.abs(spinta) > .12) return Math.sign(spinta)
    const dislivello = this.altezza(d.x - c, d.z - s) - this.altezza(d.x + c, d.z + s)
    return Math.abs(dislivello) > .06 ? Math.sign(dislivello) : undefined
  }
  /** La neve ti porta: prima ti accelera, poi impasta e si ferma. Il ruzzolone è quello di caduta.js. */
  trascina(dt, d, E) {
    const c = d.caduta, p = this.V.posto(this.s), via = Math.atan2(p.tx, -p.tz); if (!c) { this.fase = 'corsa'; this.esito = 'uscito'; return }
    const vuole = this.t < 2.7 && !this.fermo ? Math.max(9, this.v * NEVE.trascina) : 0
    this.u = vuole ? this.u + (vuole - this.u) * (1 - Math.exp(-dt * 2.4)) : Math.max(0, this.u - (this.fermo ? 13 : NEVE.frena) * dt)
    this.verso += Math.atan2(Math.sin(via - this.verso), Math.cos(via - this.verso)) * (1 - Math.exp(-dt * 2)); c.direzione = this.verso; c.trascina = this.u > 4; d.v = this.u
    if (this.u > 0.15) return
    c.trascina = false; d.v = 0; const fondo = this.airbag ? 0 : Math.max(0.25, SOTTO.fondo - SOTTO.nuota * Math.min(8, this.nuotate))
    if (!fondo) { this.fase = 'corsa'; this.esito = 'galla'; c.sepolto = false; E.push({ tipo: 'galla' }); return }
    c.sepolto = true; this.fase = 'sotto'; this.t = 0; this.esito = 'sepolto'; this.sotto = { fondo, aria: SOTTO.aria * (0.65 + 0.5 * this.mani), calma: 0.35, fase: 0, tiene: false, luce: 0, colpi: 0, da: fondo <= SOTTO.scava ? 'solo' : 'lei', svenuto: 0 }
    const C = this.lei; if (C?.stato === 'scia' && this.sotto.da === 'solo') { C.stato = 'sotto'; C.v = 0; C.s = Math.min(this.s + 17, Math.max(this.s + 6, (this.fermo ? this.f : this.f + 20) - 8)); C.l = Math.sign(C.l) * 5.5; E.push({ tipo: 'lei-sotto', s: C.s, l: C.l }) } // la neve ha preso anche lei
    E.push({ tipo: 'sotto', fondo, da: this.sotto.da })
  }
  /** Al buio. Il respiro va piano da sé; se lo segui (tieni quando si allarga, lasci quando si stringe) l'aria dura di più. Nessuno muore: si viene trovati sempre. */
  sepolto(dt, d, E) {
    const q = this.sotto, prima = this.t - dt, T = this.t, da = (x) => prima < x && T >= x; d.v = 0; if (d.caduta) d.caduta.sepolto = true
    q.fase = (q.fase + dt / (3.2 + 2.4 * q.calma)) % 1; const giusto = (q.fase < 0.5) === q.tiene
    q.calma = limita(q.calma + dt * (giusto ? 0.13 : -0.05), 0, 1); q.aria = Math.max(0, q.aria - dt * (1.5 - 0.8 * q.calma)); q.svenuto = limita(q.svenuto + dt * (q.aria < 5 ? 0.35 : -0.5), 0, 0.85)
    const fiato = Math.floor((T + q.fase * 0) / 2.2); if (fiato !== this.fiato) { this.fiato = fiato; E.push({ tipo: 'fiato', forte: 1 - q.calma }) }
    if (q.da === 'solo') { q.luce = q.colpi / 7; if (q.colpi >= 7 || T > 16) this.esce(d, E); return }
    if (da(3)) E.push({ tipo: 'voce', n: 0 }); if (da(SOTTO.sonda)) E.push({ tipo: 'sondata' }); if (da(SOTTO.sonda + 0.8)) E.push({ tipo: 'voce', n: 1 })
    for (let x = SOTTO.pala - 1.4; x < SOTTO.arriva; x += 0.8) if (da(x)) E.push({ tipo: 'pala', k: (x - 7) / 6 })
    q.luce = liscio(SOTTO.pala, SOTTO.arriva, T); if (da(SOTTO.arriva - 1.6)) E.push({ tipo: 'voce', n: 2 }); if (T >= SOTTO.arriva) this.esce(d, E)
  }
  /** Il tasto, premuto e lasciato, mentre sei sotto. */
  premi(giu) { const q = this.sotto; if (this.fase !== 'sotto' || !q) return false; q.tiene = giu; if (giu && q.da === 'solo') q.colpi++; return true }
  esce(d, E) { const da = this.sotto.da; this.sotto.luce = 1; this.fase = 'uscito'; this.t = 0; if (d.caduta) { d.caduta.sepolto = false; d.caduta.t = Math.max(d.caduta.t, 1.5) } if (this.lei && da === 'lei') { this.lei.stato = 'soccorre'; this.lei.s = this.s + 1.7; this.lei.l = this.l + 0.9 } E.push({ tipo: 'liberi', da }) }

  /** La compagna di discesa scia davanti, si gira, e la neve può prendere lei al posto tuo. Un'adulta, mai un bambino. */
  compagna(dt, d, E) {
    const C = this.lei; if (!C) return; const L = this.V.lunga
    if (C.stato === 'scia') {
      const segna = this.fase === 'segni', avanti = C.s - this.s; let vuole
      if (segna) vuole = limita(d.v + (13 - avanti) * 0.5, 2.5, 15)
      else if (this.fase === 'corsa' && !this.esito) vuole = limita(d.v + (9 - avanti) * 0.5, 7, 25) // finché fuggite in due tiene il tuo passo
      else if (this.fase === 'preso' && !this.airbag) { vuole = 15; C.l += Math.sign(C.l) * dt * 11 } // vede che ti prende e si butta di lato
      else vuole = 7.5
      if (this.fase !== 'segni' && this.fase !== 'corsa' && this.fase !== 'preso') vuole = 0
      C.v += limita(vuole - C.v, -5 * dt, 5 * dt); C.s = Math.min(L + 4, C.s + C.v * dt); if (this.f === null || this.fermo) return
      if (this.esito === 'seminata') { if (C.s < this.f + 6) C.s = this.f + 6; return }
      if (this.fase !== 'corsa' && (this.fase !== 'preso' || !this.airbag)) return
      if (this.f > C.s - 1.8 && !this.fuori(C.s, C.l, 0.5)) { C.stato = 'presa'; C.t = 0; E.push({ tipo: 'lei-presa' }) }
    } else if (C.stato === 'presa') {
      C.t += dt; C.v = C.t < 2.6 ? C.v + (this.v * 0.8 - C.v) * (1 - Math.exp(-dt * 2.4)) : Math.max(0, C.v - 8 * dt); C.s = Math.min(L - 26, C.s + C.v * dt); C.l += (Math.sign(C.l) * 5 - C.l) * dt * 0.4
      if (C.t > 1.8 && this.resta === null) this.resta = Math.min(L - 14, this.f + 32) // la neve che l'ha presa si ferma poco più in là
      if (C.v < 0.2 && C.t > 2.6) { C.stato = 'sotto'; C.v = 0; E.push({ tipo: 'lei-sotto', s: C.s, l: C.l }) }
    }
  }
}
