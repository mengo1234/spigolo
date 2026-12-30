// La testa di chi scia: ognuno ha un carattere, vede davanti, sente dietro, prevede dove sarete fra un paio di secondi e decide.
// Non trucca le collisioni: chi è bravo si scansa per tempo, chi è impacciato si blocca, sbaglia lato o cade da solo.
// Qui si decide soltanto (scarto di lato, passo, gesti, parole); muoversi e disegnare restano a gente-pista.js, corpi-pista.js e stile-pista.js.
import { parlata } from './parlata.js'
import { reazione, vaga } from './tecnica.js'
import { indole } from './persona.js'
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), fra = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.random() * l.length | 0], giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * liv 0 principiante, 1 medio, 2 esperto · v [da, a] m/s · pronto: secondi prima di reagire · cede: metri al secondo di lato, al massimo
 * spazio: metri che vuole fra sé e te · dietro: da quanti metri ti sente arrivare alle spalle · sbaglia: quanto spesso reagisce male
 * ampia, corta: larghezza e lunghezza delle curve rispetto al suo livello
 */
export const CARATTERI = {
  tranquillo: { liv: 1, v: [5, 7], pronto: 0.4, cede: 3.4, spazio: 2.2, dietro: 15, sbaglia: 0.04, ampia: 1.15, corta: 1.2 },
  prudente: { liv: 0, v: [2.6, 3.8], pronto: 0.35, cede: 2.3, spazio: 2.6, dietro: 22, sbaglia: 0.06, ampia: 1, corta: 1 },
  imbranato: { liv: 0, v: [3, 5], pronto: 0.55, cede: 2, spazio: 2, dietro: 10, sbaglia: 0.6, ampia: 1.25, corta: 0.9 },
  curioso: { liv: 1, v: [4.6, 6.4], pronto: 0.35, cede: 3.4, spazio: 2.2, dietro: 17, sbaglia: 0.06, ampia: 1.1, corta: 1.1 },
  testardo: { liv: 1, v: [6, 8], pronto: 0.3, cede: 4, spazio: 1.8, dietro: 10, sbaglia: 0.05, ampia: 1.3, corta: 1, duro: true },
  esperto: { liv: 2, v: [8.6, 11], pronto: 0.16, cede: 5, spazio: 2.4, dietro: 22, sbaglia: 0, ampia: 1, corta: 1 },
  garista: { liv: 2, v: [9.5, 12], pronto: 0.18, cede: 5, spazio: 1.7, dietro: 18, sbaglia: 0, ampia: 0.85, corta: 1.05, gara: true },
  velocista: { liv: 2, v: [12.5, 16], pronto: 0.14, cede: 5.5, spazio: 2, dietro: 14, sbaglia: 0.02, ampia: 0.6, corta: 1.7 },
  giocoliere: { liv: 2, v: [8, 10.5], pronto: 0.2, cede: 4.6, spazio: 1.9, dietro: 16, sbaglia: 0.04, ampia: 1.15, corta: 0.85, salta: true },
  bimbo: { liv: 0, v: [2.8, 4.4], pronto: 0.3, cede: 2.6, spazio: 2.4, dietro: 20, sbaglia: 0.05, ampia: 1, corta: 0.9 },
}
/** I gesti che si possono cambiare con un altro (o lasciar perdere) se lì accanto ne è appena partito uno uguale. */
const ALTRO = { saluta: 'pollice', pollice: 'saluta', esulta: 'pollice', sbraccia: 'allarga', spolvera: 'guanti', guanti: 'collo', occhiali: 'collo', collo: 'occhiali', batte: 'soffia', soffia: 'batte', schiena: null, allunga: 'schiena', ripara: 'occhiali', beve: null, morde: null, selfie: null, allarga: null, scusa: null, orologio: null, richiama: 'saluta' }
/** Che cosa dice, se gli chiedi, chi sta facendo quella cosa. */
const FRASE = { seduto: 'seduto', riposa: 'riposa', allaccia: 'allaccia', guarda: 'guarda', foto: 'guarda', studia: 'guarda', stira: 'riposa', spuntino: 'riposa', scalda: 'riposa' }
const GIRO = ['tranquillo', 'velocista', 'imbranato', 'esperto', 'curioso', 'giocoliere', 'prudente', 'garista', 'tranquillo', 'testardo']

/** Il carattere di una persona non cambia mai: è legato al suo numero. n.indole lo impone (missioni, prove). */
export const carattereDi = (n) => n.indole ?? (n.bimbo ? 'bimbo' : n.ruolo === 'allievo' ? 'tranquillo' : n.ruolo === 'maestro' ? 'esperto' : GIRO[(n.i * 7 + 3) % GIRO.length])

export class Cervello {
  /** gente: AltriSciatori · scrive(n, frase, secondi, altezza, peso, motivo) mette il fumetto. */
  constructor(gente, scrive) { this.G = gente; this.scrive = scrive }

  /** Chi comincia una discesa: testa sgombra. */
  sveglia(n) {
    n.tipo = carattereDi(n); n.C = indole(n)
    Object.assign(n, { vs: 0, as: 0, lato_: 0, tieni: 0, visto_: 0, calma: 0, inseguo: 0, davanti: null, aiuta: 0, piano: null, salto: null, alto: 0, gira: 0, sguardo: 0, gesto: null, trucco: fra(3, 12), inciampa: fra(18, 60), sbilancia: 0, spinta: 0, resto: 0, daYaw: null, chiesto: false, aiutaA: null, segnala: 0, soccorso: null, occhiata: null, eri: 0, molla: 0, detto: 0 })
  }
  fa(n, nome, dura = 1.4, lato = 1) {
    if (n.gesto && n.gesto.t <= n.gesto.dura * 0.6) return
    if (nome in ALTRO) { const L = this.G.lista, uguale = (k) => { for (const o of L) if (o !== n && o.vivo && o.gesto?.nome === k && o.gesto.t < 2.4 && Math.abs(o.x - n.x) < 11 && Math.abs(o.z - n.z) < 11) return true; return false }; if (uguale(nome)) { nome = ALTRO[nome]; if (!nome || uguale(nome)) return } } // lo sta già facendo il vicino: due uguali insieme sembrano due copie
    n.gesto = { nome, t: 0, dura, lato }
  }
  /** Dice qualcosa per quel motivo (frasi.js), se ha qualcosa da dire e se può parlare adesso (parlata.js). */
  dice(n, motivo, peso = 2, secondi = 2.6, grado = 1) { const t = n.giu > 0 && n.giu < 2.6 ? null : parlata.frase(motivo, n, grado, peso > 2); return !!t && this.scrive(n, t, secondi, n.fai === 'seduto' && n.stato === 'fermo' ? 1.5 : 2.3, peso, motivo) }
  passo() {}
  /** Uno spavento (lo sfiori, gli cade uno davanti, gli arriva una palla di neve accanto): c'è chi sobbalza, chi scarta, chi inchioda, chi si volta e chi non fa una piega. */
  spavento(n, da, k = 1) {
    const che = reazione(n), colpo = (nome, dura, q) => { n.sbaglio_ ??= { nome, dura, t: 0, w: 0, lato: da < 0 ? 1 : -1, k: q * k } }; n.reagito = che
    if (che === 'sussulta') colpo('quasi', 1, 0.5); else if (che === 'scarta') { n.vs = limita((n.vs ?? 0) - Math.sign(da || 1) * n.C.cede * 0.6 * k, -n.C.cede, n.C.cede); colpo('lamina', 0.8, 0.45) } else if (che === 'inchioda') n.ferma_ = (0.7 + 1.2 * Math.random()) * k; else if (che === 'alza le braccia') { colpo('braccia', 0.9, 0.7); if (k >= 1) this.fa(n, 'sbraccia', 1.5) } else if (che === 'si gira a guardare') { n.voltato = 1.6 + Math.random(); n.ferma_ = 0.4 }
    return che
  }
  /** Di nuovo in piedi dopo una caduta. L'hai centrato tu? Te lo dice. Se no risponde a chi si è fermato, o borbotta. */
  rialzato(n) {
    const d = this.G.d, dist = d ? Math.hypot(d.x - n.x, d.z - n.z) : 99
    if (!n.daSolo) { if (dist < 30) { if (this.dice(n, 'urtato', 3, 3.6, n.conto || 1)) this.fa(n, n.conto >= 3 ? 'telefona' : n.conto >= 2 ? 'pugno' : 'sbraccia', 2.4) } return }
    if (n.classe) { this.dice(n, n.motivoSolo ?? 'allievoCade', 2, 2.2); return } if (n.soccorso?.vivo && Math.hypot(n.soccorso.x - n.x, n.soccorso.z - n.z) < 7) { if (n.domanda) this.dice(n, 'altroRisponde', 2, 2.4); n.domanda = false; this.fa(n, 'pollice', 1.4) } else if (dist < 14) this.dice(n, n.causa ?? 'caduto', 2, 2.4)
  }
  /** Chi è fermo: ti guarda passare, ti riconosce, e se ti fermi lì ti dice perché sta aspettando. */
  fermo(n, dt, d, dist) {
    n.calma = Math.max(0, (n.calma ?? 0) - dt); if (dist > 22 || n.calma || d.a) return; const v = d.v ?? 0
    if (dist < 2.8 && v > 5) { n.calma = 9; this.G.torto(n, 'sfiorato'); const che = reazione(n); n.guardaTe = 2.5 + 2 * Math.random(); if (this.dice(n, 'sfiorato', 3, 2.6, n.conto) && !n.bimbo) this.fa(n, n.conto > 2 ? 'telefona' : n.conto > 1 ? 'pugno' : che === 'tira dritto' ? 'alt' : 'sbraccia', 1.8); return }
    if (n.conto > 0 && dist < 13 && v < 9 && !n.rivisto && this.G.t > (n.quandoTorto ?? 0) + 40) { n.rivisto = true; n.calma = 14; this.dice(n, 'riconosce', 3, 2.8, n.conto); return }
    if (!n.gruppo && !n.classe && dist < 9 && v < 2.5 && FRASE[n.fai]) { n.calma = 25; if (this.dice(n, FRASE[n.fai], 2, 2.8)) this.fa(n, 'saluta', 1.4) }
  }

  /** Quello che serve per immaginare i prossimi secondi. */
  io(n, lat, mezza, v, av, fi, va, vl) { const C = n.C; return { n, lat, mezza, v, av, fi, va, vl, cede: C.cede, spinta: C.liv === 2 ? 12 : C.liv ? 8 : 5 } }
  /** Se vado di lato verso s e porto il passo a `passo`, quanto mi arrivi vicino e fra quanto? Tu puoi tirare dritto o smettere di tagliare: vale il caso peggiore. */
  immagina(I, s, passo, vs = I.n.vs) {
    let meno = 1e9, quando = 0, io = 0, u = I.v, w = vs, x = 0; const h = 0.15
    for (let t = 0; t < 3; t += h) {
      const la = I.lat + x, l0 = I.fi + I.lat - this.G.lat(I.n, I.n.s + io) - x, a = I.av + I.va * t - io, l1 = l0 + I.vl * t, l2 = l0 + I.vl * Math.min(t, 0.9), q = a * a * 0.8 + Math.min(l1 * l1, l2 * l2); if (q < meno) { meno = q; quando = t }
      u += (passo - u) * h * (passo < u ? 2.2 : 0.9); io += u * h; const m = Math.min(I.cede, 0.75 * u + 0.3); if (s) w += limita(s * m - w, -I.spinta * h, I.spinta * h) * 0.8; else w *= 0.75; if (Math.abs(la) > I.mezza && w * la > 0) w = 0; x += w * h
    }
    return { meno: Math.sqrt(meno), quando }
  }
  /** Prova tutte le mosse che sa fare e tiene quella che gli lascia più aria; a parità, la meno faticosa e quella che stava già facendo. */
  scegli(n, I, spazio) {
    const C = n.C, v = I.v, passi = C.liv === 2 ? [v, v * 0.55, v * 1.25] : C.liv ? [v, v * 0.4, v * 1.2] : [v, 0.8, v * 1.1]; let piano = null, voto = -1e9
    for (let i = 0; i < 3; i++) for (let s = -1; s <= 1; s++) { const k = Math.min(this.immagina(I, s, passi[i]).meno, spazio + 1.2) - [0, 0.12, 0.2][i] - (s ? 0.05 : 0) + (n.piano && n.visto_ > C.pronto + 0.1 && n.piano.s === s ? 0.35 : 0); if (k > voto) { voto = k; piano = { s, v: passi[i] } } }
    return piano
  }

  /**
   * Un istante di pensiero. tx, tz: dove va la pista; lat: dove sta di traverso; d: tu { x, z, v, rotta, a, caduta }; cede: il passo che terrebbe.
   * Cambia n.scarto e restituisce { cede, plow, curva, devia }: passo voluto, spazzaneve in più, inclinazione in più, quanto girano gli sci.
   */
  pensa(n, dt, d, dist, tx, tz, lat, cede) {
    const C = n.C ?? (this.sveglia(n), n.C), G = this.G, conto = Math.min(3, n.conto ?? 0), mezza = n.q.mezza(n.s) - 1.1, v = Math.max(0.5, n.vc), dx = d.x - n.x, dz = d.z - n.z
    const av = dx * tx + dz * tz, fi = dx * tz - dz * tx, tv = d.v ?? 0, sin = Math.sin(d.rotta ?? 0), cos = -Math.cos(d.rotta ?? 0), va = (sin * tx + cos * tz) * tv, vl = (sin * tz - cos * tx) * tv
    let vuole = null, plow = 0; n.calma = Math.max(0, n.calma - dt); n.tieni = Math.max(0, n.tieni - dt); n.visto_ = Math.max(0, n.visto_ - dt * 0.5)
    if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null
    n.inseguo = Math.max(0, n.inseguo - dt); n.sbilancia = Math.max(0, n.sbilancia - dt)
    // ───── tu: dove saremo fra poco?
    let guarda = null
    if (dist < 55 && !d.a) {
      const alle = av < 0, vede = av > -0.9 * Math.abs(fi) ? dist < 34 : dist < C.dietro * (tv > 6 ? 1 : 0.6) * (d.mezzo?.q ? 1.7 : 1), I = this.io(n, lat, mezza, v, av, fi, va, vl), ora = this.immagina(I, 0, v, n.vs), mezzo = d.mezzo?.q ? (d.mezzo.q.T.di === 'gatto' ? 2 : 0.6) : 0, spazio = C.spazio + mezzo + 0.05 * Math.abs(va - v) + 0.7 * conto // chi ti conosce già ti gira più largo
      if (ora.meno < spazio && vede && (ora.quando < 2.8 || dist < 5)) {
        if ((n.visto_ += dt * 1.5) > C.pronto && !(C.duro && alle && ora.quando > 1.25)) { // il testardo aspetta l'ultimo momento
          if (!n.tieni || !n.piano) { n.piano = this.scegli(n, I, spazio); n.tieni = 0.5; if (Math.random() < C.sbaglia * 0.5) { n.piano = { ...n.piano, s: -n.piano.s }; n.tieni = 0.9; n.sbilancia = 1; this.fa(n, 'sbraccia', 1.2) } }
          n.lato_ = n.piano.s; vuole = n.piano.s * C.cede * (n.sbilancia > 0 ? 0.6 : 1); cede = n.piano.v; if (C.liv === 0 && cede < v - 0.5) plow = 1
          if (alle && dist < 14 && C.liv < 2 && !C.duro && n.piano.s) this.fa(n, n.lato_ > 0 ? 'indicaS' : 'indicaD', 1.1)
          if (!alle && v > tv + 3 && ora.quando > 0.5 && dist < 24 && C.liv === 2 && !n.calma) { n.calma = 7; this.dice(n, fi - G.lat(n, n.s) + lat > 0 ? 'passoDestra' : 'passoSinistra', 2, 1.5) } // ti avvisa da che parte passa: la sua destra è la tua
        }
        guarda = 1
      }
      // sfiorati: la prima volta te lo dice, la seconda si arrabbia, la terza chiama i carabinieri. Solo se la colpa è tua: arrivavi da dietro, o gli hai tagliato la strada
      if (dist < 2.6 && Math.abs(va - v) + Math.abs(vl) > 4 && !n.calma) {
        n.calma = 9; const tua = !d.caduta && (tv > v + 1.5 || Math.abs(vl) > 3.5); if (tua) { G.torto(n, 'sfiorato'); n.quandoTorto = G.t; n.rivisto = false; this.dice(n, 'sfiorato', 3, 2.6, n.conto) }
        const che = this.spavento(n, fi); if (che !== 'tira dritto' && n.conto > 1 && !n.bimbo) this.fa(n, n.conto > 2 ? 'telefona' : 'pugno', 1.8); else if (!tua && che === 'tira dritto') this.fa(n, 'saluta', 1.6); if (n.tipo === 'imbranato') { n.sbilancia = 1.4; n.inciampa = Math.min(n.inciampa, fra(0.4, 3)) }
      }
      if (conto && dist < 14 && av > 2 && !n.calma && !n.rivisto && G.t > (n.quandoTorto ?? 0) + 40) { n.rivisto = true; n.calma = 14; this.dice(n, 'riconosce', 3, 2.8, n.conto) }
      if (dist < 12 && !n.calma && av > -4 && (n.grato || n.tipo === 'curioso')) { n.calma = 16; this.fa(n, 'saluta', 2) }
      // chi ama le gare: se lo superi si mette a inseguirti; quando ti ripassa saluta
      if (C.gara) { const prima = n.eri; n.eri = av > 1 ? 1 : av < -1 ? -1 : prima; if (prima === -1 && n.eri === 1 && tv > 4) { n.inseguo = 9; this.fa(n, 'pollice', 1.2); if (G.t > (n.sfottuto ?? 0)) { n.sfottuto = G.t + 120; this.dice(n, 'superato', 2, 2) } } else if (prima === 1 && n.eri === -1 && n.inseguo) { n.inseguo = 0; this.fa(n, 'saluta', 1.8); if (n.sfottuto > G.t) { n.sfottuto = G.t; this.dice(n, 'ripassa', 2, 2) } } if (n.inseguo && vuole === null) cede = Math.max(cede, limita(tv + 1.8, C.v[0], 17)) }
      // sei a terra poco più avanti: uno si ferma accanto e chiede, un altro si mette più a monte e fa segno a chi arriva
      if (d.caduta && av > 0 && av < 30 && !C.duro && C.liv > 0 && !n.calma && !n.aiuta && !n.gruppo && !n.classe && conto < 2) { const L = G.lista.filter((o) => o !== n && o.vivo && o.aiuta > 0 && !o.aiutaA); if (!L.length) { n.aiuta = 9; n.segnala = 0 } else if (av > 10 && !L.some((o) => o.segnala)) { n.aiuta = 9; n.segnala = 1 } }
      if (n.aiuta > 0 && !n.aiutaA) { const q = this.soccorre(n, dt, av, fi, cede, !d.caduta, dist); vuole = q.vuole; cede = q.cede; guarda = 1 }
      if (n.voltato > 0) { n.voltato -= dt; guarda = 1 }
      if (dist < 16 && (guarda || C.liv > 0 || n.tipo === 'bimbo')) guarda ??= (vaga(G.t * 1.1, n.i * 2.1) > (n.tipo === 'curioso' || n.tipo === 'bimbo' ? -0.4 : 0.55) ? 0.8 : null)
    }
    // ───── gli altri: chi sta a monte lascia passare chi sta a valle, e chi è a terra si gira al largo
    if ((n.turno = ((n.turno ?? n.i) + 1) % 3) === 0) {
      n.davanti = null; let presto = 2.8, folla = 0; const nx = Math.sin(n.yaw) * v, nz = Math.cos(n.yaw) * v, largo = C.liv === 2 ? 1.9 : 1.6
      const terra = G.perTerra ?? [], gente = G.lista.length // sci e tavole lasciati sulla neve: ci si gira attorno come a chi sta fermo
      for (let i = 0; i < gente + terra.length; i++) {
        const o = i < gente ? G.lista[i] : terra[i - gente], ox = o.x - n.x, oz = o.z - n.z; if (o === n || !o.vivo || !(Math.abs(ox) < 40 && Math.abs(oz) < 40) || (n.classe && o.classe === n.classe) || (n.diverbio && n.diverbio === o.diverbio && n.diverbio.fase === 'arriva')) continue
        const ov = o.giu || o.stato === 'fermo' ? 0 : o.vc, ux = Math.sin(o.yaw) * ov - nx, uz = Math.cos(o.yaw) * ov - nz, a = ox * tx + oz * tz; if (a < -1.2) continue // chi è dietro ci pensa lui
        if (a < 24 && Math.abs(ox * tz - oz * tx) < 8) folla += 1 - a / 32 // quanta gente ha davanti
        if (o.classe && a < 38 && Math.abs(ox * tz - oz * tx) < 22) n.scolari = o.classe // una classe: si passa dall'altra parte, larghi
        if ((o.giu > 0.4 || o.recita?.ferito === o && o.recita.chiama) && a > (o.recita ? 6 : 3) && a < 26 && !n.serve && !n.aiuta && !o.soccorso && !o.classe && !o.azione && C.liv > 0 && !C.duro && (!n.gruppo || n.gruppo === o.gruppo) && !n.classe && !n.finito && !n.diverbio && n.stato === 'scia' && !(n.fuga > 0) && Math.abs(ox * tz - oz * tx) < 9) { n.aiuta = 11; n.aiutaA = o; n.segnala = 0; n.chiesto = false; o.soccorso = n }
        if (o.giu > 0 && o.giu < 0.6 && a > 0 && a < 24 && n.visto2 !== o && !n.aiuta && n.stato === 'scia') { n.visto2 = o; const che = a < 9 ? this.spavento(n, ox * tz - oz * tx, 0.8) : null; if (che !== 'tira dritto' && !n.occhiata) n.occhiata = { n: o, t: 1 + 1.4 * Math.random() } } // uno cade lì davanti
        if (o.recita?.ferito === o && a > 0 && a < 34 && n.serve !== 'soccorso' && Math.abs(ox * tz - oz * tx) < 11) { n.prudente = 0.6; n.aLargo = o.recita; if (n.visto3 !== o) { n.visto3 = o; n.occhiata = { n: o, t: 1.2 + 2 * Math.random() } } } // uno a terra: si passa piano e larghi, e si guarda
        const w = ux * ux + uz * uz; let t = w > 0.05 ? limita(-(ox * ux + oz * uz) / w, 0, 3) : 0, mx = ox + ux * t, mz = oz + uz * t, passa = mx * tz - mz * tx, r = Math.sqrt(mx * mx + mz * mz)
        if (o.qi === n.qi && ov > 0.5 && o.q) { // sulla stessa pista si conosce il ritmo delle curve di tutti e due: si guarda dove saremo quando lo raggiungo
          const ds = o.s - n.s, dv = v - ov, tc = dv > 0.25 ? limita(ds / dv, 0, 3.2) : ds < 2.5 ? 0.6 : 9; if (tc < 3.2) for (let k = -1; k < 2; k++) { const q = Math.max(0.1, tc + k * 0.4), l = G.lat(o, o.s + ov * q) - G.lat(n, n.s + v * q), m = Math.hypot(l, Math.max(0, Math.abs(ds - dv * q) - 0.6)); if (m < r) { r = m; t = q; passa = l } }
        }
        if (Math.abs(a) < 1.6) { passa = ox * tz - oz * tx; if (Math.abs(passa) < largo) { t = 0; r = Math.abs(passa) } } // fianco a fianco: ognuno dalla sua parte
        if (t > presto || r > largo) continue
        presto = t; n.davanti = o; n.fra_ = t; n.passa = passa; n.suo = ov; n.fianco_ = a < 1.5
      }
      n.folla_ = (n.folla_ ?? 0) + (Math.min(3, folla) - (n.folla_ ?? 0)) * 0.12
    }
    // è caduto qualcun altro: il primo che passa si ferma e chiede
    const A = n.aiutaA; if (A) { if (!A.vivo || n.aiuta <= 0) { n.aiutaA = null; n.aiuta = 0 } else { const ox = A.x - n.x, oz = A.z - n.z, q = this.soccorre(n, dt, ox * tx + oz * tz, ox * tz - oz * tx, cede, !A.giu && !A.recita, dist); vuole = q.vuole; cede = q.cede } }
    if (n.prudente > 0) { n.prudente -= dt; cede *= 0.7 }
    if (n.folla_ > 0.4 && !n.gruppo && !n.classe) cede *= 1 - [0.06, 0.08, 0.1][C.liv] * (n.folla_ - 0.4) // in mezzo agli altri si va più piano, prima ancora che uno ti tagli la strada
    const o = n.davanti
    if (o?.vivo && vuole === null) {
      if (!n.tieni || n.fianco_) { const b = Math.abs(n.passa) > 0.15 ? n.passa : (o.x - n.x) * tz - (o.z - n.z) * tx; let s = Math.abs(b) > 0.1 ? -Math.sign(b) : lat > 0 ? -1 : 1; if (s * lat > mezza - 0.8 && !n.fianco_) s = -s; n.lato_ = s; n.tieni = 0.8 }
      vuole = n.lato_ * C.cede * (n.fra_ < 1.4 ? 1 : 0.7); if (n.fra_ < 1.3) cede = Math.min(cede, n.fianco_ ? (n.i > o.i ? v * 0.7 : v) : Math.max(n.suo * (Math.abs(n.passa) < 1 && n.fra_ < 0.8 ? 0.7 : 0.95), v * 0.45))
      if (C.liv === 2 && dist < 24 && n.fra_ < 1.6 && !n.calma && n.suo > 1 && v > n.suo + 2) { n.calma = 8; this.dice(n, n.lato_ > 0 ? 'passoSinistra' : 'passoDestra', 2, 1.4) }
    }
    const Z = n.aLargo; if (Z) { if (Z.finita || n.q !== Z.V || n.s > Z.s + 5) n.aLargo = null; else if (!n.posto && !n.aiuta && n.ruolo !== 'allievo' && !(o?.vivo && n.fra_ < 1.2 && o.recita !== Z) && (lat - Z.lat + Z.lato * 4.4) * Z.lato > 0) vuole = -Z.lato * C.cede * Math.min(1, 0.35 + (lat - Z.lat + Z.lato * 4.4) * Z.lato * 0.4) } // il posto di chi è a terra resta libero
    const K = n.scolari; if (K && (!K.maestro.vivo || K.maestro.q !== n.q || n.s > K.maestro.s + 6 || K.maestro.s - n.s > 60)) n.scolari = null // passata, o lontana
    else if (K && !n.posto) { // la classe si supera da una parte, larghi; fuori da lì ognuno resta sulla sua linea
      const m = K.maestro, c = m.linea ?? 0, r = (m.amp ?? 3) + 2.6; let s = Math.sign(lat - c) || -K.lato; if (s * c + r + 2.5 > mezza + 1) s = -s; const via = c + s * (r + Math.min(3.5, 0.5 * (n.amp ?? 2))); if ((n.linea - via) * s < 0) n.linea = limita(via, -mezza, mezza); if (vuole === null && (lat - c) * s < r) vuole = limita((c + s * r - lat) * 0.9, -1, 1) * C.cede
    }
    // ───── quello che fa per conto suo
    if (C.salta && !n.salto && vuole === null && (n.trucco -= dt) < 0 && v > 5 && n.blend === 0 && (n.trucco < -9 || this.dosso(n, v))) { n.trucco = fra(5, 13); n.salto = { t: 0, su: fra(0.9, 1), giro: Math.random() < 0.45 ? (Math.random() < 0.5 ? -1 : 1) : 0, posa: uno(['esulta', 'afferra', 'sbraccia']) } }
    if (n.salto) this.salta(n, dt)
    if (n.tipo === 'imbranato' && n.stato === 'scia' && !n.aiuta && dist < 60 && (n.inciampa -= dt * Math.min(1, v / Math.max(1, n.v))) < 0) { if (!n.sbilancia) { n.sbilancia = 1.3; this.fa(n, 'sbraccia', 1.4) } if (n.inciampa < -1.2) { n.inciampa = fra(25, 70); if (G.soccorsi.calmo) return this.cade(n, tx, tz, dist) } }
    n.spinta = C.liv > 0 && n.pattina ? Math.min(1, n.spinta + dt * 2) : Math.max(0, n.spinta - dt * 2) // prende velocità spingendo
    // ───── di lato ci si va con lo slancio di un corpo, non a scatti
    const meta = vuole ?? (dist < 14 && !d.a && tv > 2 ? 0 : limita(((n.linea ?? 0) + (n.schiva ?? 0) - n.scarto) * 0.7, -1.4, 1.4)), spinta = (C.liv === 2 ? 7.5 : C.liv ? 5.5 : 4) * (vuole !== null && (o?.vivo && n.fra_ < 0.9 || dist < 9) ? 1.5 : 1); const urge = vuole !== null && dist < 14, sterza = urge ? spinta : Math.min(spinta, 0.7 + v * v / 2.4) /* piano piano non si va di lato: uno sci gira, non scivola come un granchio. Chi ha qualcuno addosso si butta lo stesso */; let as = limita((meta - n.vs) * 4, -sterza, sterza)
    if (Math.abs(lat) > mezza && as * lat > 0) as = 0; n.as += (as - n.as) * Math.min(1, dt * 9); n.vs += n.as * dt; if (Math.abs(lat) > mezza && n.vs * lat > 0) n.vs *= 1 - Math.min(1, dt * 6)
    { const l = 0.75 * v + (urge ? 0.3 : 0.05); n.vs = limita(n.vs, -l, l) }; n.scarto += n.vs * dt; if (Math.abs(lat) > mezza) n.scarto -= Math.sign(lat) * Math.min(1.5, Math.abs(lat) - mezza) * dt * 4 // la pista finisce qui
    // lo sguardo: prima gli occhi e la testa, poi il corpo
    const U = n.occhiata; if (U) { U.t -= dt; if (U.t < 0 || !U.n.vivo) n.occhiata = null }
    const a = U && n.occhiata ? limita(giro(Math.atan2(U.n.x - n.x, U.n.z - n.z) - n.yaw), -1.5, 1.5) : guarda ? limita(giro(Math.atan2(dx, dz) - n.yaw), -1.5, 1.5) * guarda : 0; n.sguardo += (a - n.sguardo) * Math.min(1, dt * (guarda || U ? 7 : 3))
    return { cede, plow, curva: limita(-n.as * 0.075, -0.8, 0.8) + (n.sbilancia ? 0.35 * Math.sin(G.t * 11 + n.i) * Math.min(1, n.sbilancia) : 0), devia: limita(Math.atan2(n.vs, v + 1), -0.6, 0.6) }
  }
  /** Ci si ferma accanto a chi è a terra (o dieci metri più su, a far segno), si chiede, si aspetta che sia in piedi. */
  soccorre(n, dt, av, fi, cede, inPiedi, dist) {
    n.aiuta -= dt; const C = n.C, A = n.aiutaA, s = Math.sign(-fi) || 1, prima = n.segnala ? 11 : A?.recita ? 5 : 2, vuole = limita(fi + s * (n.segnala ? 0.6 : 2.1), -1, 1) * C.cede
    if (A?.recita && n.vc < 0.5 && av < prima + 3 && A.recita.arriva(n)) return { vuole: 0, cede: 0 } // si slaccia gli sci e scende da lui: soccorsi-pista.js
    if (n.vc < 1.2 && av < prima + 3) {
      if (n.segnala) { if (!n.gesto) this.fa(n, 'croce', 2.4) }
      else if (!n.chiesto) { n.chiesto = true; const detto = this.dice(n, n.aiutaA ? 'altroATerra' : 'tuATerra', 2, 2.8); if (n.aiutaA) n.aiutaA.domanda = detto; this.fa(n, 'alt', 2) }
    }
    if (n.aiuta <= 0 || (inPiedi && n.aiuta < 7)) { if (inPiedi && n.chiesto && !n.aiutaA && !n.segnala) { this.dice(n, 'tuInPiedi', 2, 2.4); this.fa(n, 'pollice', 1.4) } n.aiuta = 0; n.aiutaA = null; n.segnala = 0; n.calma = 14; n.chiesto = false }
    return { vuole, cede: av > prima + 1 ? Math.min(cede, Math.sqrt(Math.max(0, av - prima) * 5)) : 0 }
  }
  /** Fra poco il terreno cala sotto gli sci: è lì che si salta. */
  dosso(n, v) { const V = n.q, s = n.s + v * 0.38; return s + 5 < V.lunga && V.pend(s + 5) - V.pend(s - 3) > 0.05 }
  /** Un saltino: si raccoglie, stacca, magari gira, atterra molleggiando. */
  salta(n, dt) {
    const S = n.salto, carica = 0.38, volo = 0.62 * S.su; S.t += dt; const t = S.t - carica
    if (t < 0) { n.molla = Math.sin((S.t / carica) * Math.PI / 2); n.alto = 0; return }
    if (t < volo) { const u = t / volo; n.alto = 4 * 0.52 * S.su * u * (1 - u); n.gira = S.giro * 6.283 * u * u * (3 - 2 * u); n.molla = S.posa === 'afferra' ? 1 : 0; if (!S.via) { S.via = true; this.fa(n, S.posa, volo + 0.35) } return }
    n.alto = 0; n.gira = 0; const k = (t - volo) / 0.4; n.molla = Math.max(0, 0.9 * (1 - k)); if (k >= 1) { n.salto = null; n.molla = 0 }
  }
  /** Chi perde l'equilibrio da solo: nessuna colpa tua, e si rialza ridendoci su. */
  cade(n, tx, tz, dist, causa = 'quasi') { const v = n.vc * 0.6, l = n.liv ?? 1; n.siede = n.bimbo ? fra(0.3, 1.6) : [fra(1.2, 4.2), fra(0.6, 2.4), fra(0.1, 0.9)][l]; n.fiacca = [fra(0.4, 0.65), fra(0.6, 0.9), fra(0.85, 1.1)][l]; Object.assign(n, { yawGiu: n.yaw, fx: tx * v, fz: tz * v, giu: 0.001, lato: Math.random() < 0.5 ? -1 : 1, protesta: 0, prima: null, daSolo: true, motivoSolo: null, gesto: null, vs: 0, as: 0, salto: null, alto: 0, gira: 0 }); n.cade = this.G.comeCade(n, Math.atan2(tx, tz), v, causa); n.corpo.scale.x = n.lato; n.causa = { lamina: 'cadutoLamina', scivola: (n.gelo ?? 0) > 0.3 ? 'cadutoGhiaccio' : 'caduto', dietro: 'cadutoIndietro' }[causa] ?? 'caduto'; this.G.soccorsi.eCaduto(n); return null }
}
