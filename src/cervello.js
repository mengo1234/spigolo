// La testa di chi scia: ognuno ha un carattere, vede davanti, sente dietro, prevede dove sarete fra un paio di secondi e decide.
// Non trucca le collisioni: chi è bravo si scansa per tempo, chi è impacciato si blocca, sbaglia lato o cade da solo.
// Qui si decide soltanto (scarto di lato, passo, gesti, parole); muoversi e disegnare restano a gente-pista.js, corpi-pista.js e stile-pista.js.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), fra = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.random() * l.length | 0], giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * liv 0 principiante, 1 medio, 2 esperto · v [da, a] m/s · pronto: secondi prima di reagire · cede: metri al secondo di lato, al massimo
 * spazio: metri che vuole fra sé e te · dietro: da quanti metri ti sente arrivare alle spalle · sbaglia: quanto spesso reagisce male
 * ampia, corta: larghezza e lunghezza delle curve rispetto al suo livello
 */
export const CARATTERI = {
  tranquillo: { liv: 1, v: [5, 7], pronto: 0.4, cede: 3.4, spazio: 2.2, dietro: 15, sbaglia: 0.04, ampia: 1.15, corta: 1.2, vicino: ['Buona sciata!', 'Oh, piano…'] },
  prudente: { liv: 0, v: [2.6, 3.8], pronto: 0.35, cede: 2.3, spazio: 2.6, dietro: 22, sbaglia: 0.06, ampia: 1, corta: 1, vicino: ['Passa, passa!', 'Mamma mia, che spavento!'] },
  imbranato: { liv: 0, v: [3, 5], pronto: 0.55, cede: 2, spazio: 2, dietro: 10, sbaglia: 0.6, ampia: 1.25, corta: 0.9, vicino: ['Non so frenareee!', 'Attentooo!', 'Scusa, scusa!'] },
  curioso: { liv: 1, v: [4.6, 6.4], pronto: 0.35, cede: 3.4, spazio: 2.2, dietro: 17, sbaglia: 0.06, ampia: 1.1, corta: 1.1, vicino: ['Ciao!', 'Bella giornata, eh?'] },
  testardo: { liv: 1, v: [6, 8], pronto: 0.3, cede: 4, spazio: 1.8, dietro: 10, sbaglia: 0.05, ampia: 1.3, corta: 1, duro: true, vicino: ['La precedenza è mia!', 'Guarda dove vai!'] },
  esperto: { liv: 2, v: [8.6, 11], pronto: 0.16, cede: 5, spazio: 2.4, dietro: 22, sbaglia: 0, ampia: 1, corta: 1, vicino: ['Tutto sotto controllo', 'Occhio alla linea!'] },
  garista: { liv: 2, v: [9.5, 12], pronto: 0.18, cede: 5, spazio: 1.7, dietro: 18, sbaglia: 0, ampia: 0.85, corta: 1.05, gara: true, vicino: ['Tutto qui?', 'Prendimi!'] },
  velocista: { liv: 2, v: [12.5, 16], pronto: 0.14, cede: 5.5, spazio: 2, dietro: 14, sbaglia: 0.02, ampia: 0.6, corta: 1.7, vicino: ['Pistaaa!', 'Permesso!'] },
  giocoliere: { liv: 2, v: [8, 10.5], pronto: 0.2, cede: 4.6, spazio: 1.9, dietro: 16, sbaglia: 0.04, ampia: 1.15, corta: 0.85, salta: true, vicino: ['Uh-uuuh!', 'Guarda questo!'] },
  bimbo: { liv: 0, v: [2.8, 4.4], pronto: 0.3, cede: 2.6, spazio: 2.4, dietro: 20, sbaglia: 0.05, ampia: 1, corta: 0.9, vicino: ['Ciaooo!', 'Guarda come vado!'] },
}
const GIRO = ['tranquillo', 'velocista', 'imbranato', 'esperto', 'curioso', 'giocoliere', 'prudente', 'garista', 'tranquillo', 'testardo']
const DIETRO = ['Sinistra!', 'Destra!'], AIUTO = ['Tutto bene?', 'Ti sei fatto male?', 'Serve una mano?'], SUPERA = ['Ciao ciao!', 'Ci vediamo giù!'], CADE = ['Ops…', 'Tutto a posto!', 'Le punte, sempre le punte!', 'Non mi ha visto nessuno']

/** Il carattere di una persona non cambia mai: è legato al suo numero. n.indole lo impone (missioni, prove). */
export const carattereDi = (n) => n.indole ?? (n.bimbo || n.ruolo === 'allievo' ? 'bimbo' : n.ruolo === 'maestro' ? 'esperto' : GIRO[(n.i * 7 + 3) % GIRO.length])

export class Cervello {
  /** gente: AltriSciatori · dice(n, frase, secondi) mette il fumetto. */
  constructor(gente, dice) { this.G = gente; this.dice = dice; this.voce = 0 }

  /** Chi comincia una discesa: testa sgombra. */
  sveglia(n) {
    n.tipo = carattereDi(n); n.C = CARATTERI[n.tipo]
    Object.assign(n, { vs: 0, as: 0, lato_: 0, tieni: 0, visto_: 0, calma: 0, inseguo: 0, davanti: null, aiuta: 0, piano: null, salto: null, alto: 0, gira: 0, sguardo: 0, gesto: null, trucco: fra(3, 12), inciampa: fra(18, 60), sbilancia: 0, spinta: 0, resto: 0, daYaw: null, chiesto: false, eri: 0, molla: 0 })
  }
  fa(n, nome, dura = 1.4, lato = 1) { if (!n.gesto || n.gesto.t > n.gesto.dura * 0.6) n.gesto = { nome, t: 0, dura, lato } }
  /** Una frase, senza che parlino tutti insieme. */
  parla(n, frase, dist, secondi = 2.2, forte = false) { if (n.parla > 0 || dist > 26 || (!forte && this.voce > 0)) return false; this.voce = forte ? 1.2 : 3.5; this.dice(n, frase, secondi); return true }
  passo(dt) { this.voce = Math.max(0, this.voce - dt) }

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
    const C = n.C ?? (this.sveglia(n), n.C), G = this.G, mezza = n.q.w / 2 - 1.1, v = Math.max(0.5, n.vc), dx = d.x - n.x, dz = d.z - n.z
    const av = dx * tx + dz * tz, fi = dx * tz - dz * tx, tv = d.v ?? 0, sin = Math.sin(d.rotta ?? 0), cos = -Math.cos(d.rotta ?? 0), va = (sin * tx + cos * tz) * tv, vl = (sin * tz - cos * tx) * tv
    let vuole = null, plow = 0; n.calma = Math.max(0, n.calma - dt); n.tieni = Math.max(0, n.tieni - dt); n.visto_ = Math.max(0, n.visto_ - dt * 0.5)
    if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null
    n.inseguo = Math.max(0, n.inseguo - dt); n.sbilancia = Math.max(0, n.sbilancia - dt)
    // ───── tu: dove saremo fra poco?
    let guarda = null
    if (dist < 55 && !d.a) {
      const alle = av < 0, vede = av > -0.9 * Math.abs(fi) ? dist < 34 : dist < C.dietro * (tv > 6 ? 1 : 0.6), I = this.io(n, lat, mezza, v, av, fi, va, vl), ora = this.immagina(I, 0, v, n.vs), spazio = C.spazio + 0.05 * Math.abs(va - v)
      if (ora.meno < spazio && vede && (ora.quando < 2.8 || dist < 5)) {
        if ((n.visto_ += dt * 1.5) > C.pronto && !(C.duro && alle && ora.quando > 1.25)) { // il testardo aspetta l'ultimo momento
          if (!n.tieni || !n.piano) { n.piano = this.scegli(n, I, spazio); n.tieni = 0.5; if (Math.random() < C.sbaglia * 0.5) { n.piano = { ...n.piano, s: -n.piano.s }; n.tieni = 0.9; n.sbilancia = 1; this.fa(n, 'sbraccia', 1.2) } }
          n.lato_ = n.piano.s; vuole = n.piano.s * C.cede * (n.sbilancia > 0 ? 0.6 : 1); cede = n.piano.v; if (C.liv === 0 && cede < v - 0.5) plow = 1
          if (alle && dist < 14 && C.liv < 2 && !C.duro && n.piano.s) this.fa(n, n.lato_ > 0 ? 'indicaS' : 'indicaD', 1.1)
          if (!alle && v > tv + 3 && ora.quando > 0.5 && dist < 24 && C.liv === 2 && !n.calma) { n.calma = 7; this.parla(n, DIETRO[fi - G.lat(n, n.s) + lat > 0 ? 1 : 0], dist, 1.6, true) } // ti avvisa da che parte passa: la sua destra è la tua
        }
        guarda = 1
      }
      // sfiorati: ognuno la prende a modo suo
      if (dist < 2.6 && Math.abs(va - v) + Math.abs(vl) > 4 && !n.calma) {
        n.calma = 9; this.parla(n, uno(C.vicino), dist, 2.4, true); this.fa(n, C.duro ? 'pugno' : n.tipo === 'curioso' || n.tipo === 'bimbo' ? 'saluta' : C.liv === 0 ? 'sbraccia' : 'pollice', 1.8); if (n.tipo === 'imbranato') { n.sbilancia = 1.4; n.inciampa = Math.min(n.inciampa, fra(0.4, 3)) }
      }
      if (dist < 13 && !n.calma && n.tipo === 'curioso' && av > -4) { n.calma = 12; this.fa(n, 'saluta', 2); this.parla(n, C.vicino[0], dist) }
      // chi ama le gare: se lo superi si mette a inseguirti; quando ti ripassa saluta
      if (C.gara) { const prima = n.eri; n.eri = av > 1 ? 1 : av < -1 ? -1 : prima; if (prima === -1 && n.eri === 1 && tv > 4) { n.inseguo = 9; this.fa(n, 'pollice', 1.2); this.parla(n, C.vicino[1], dist) } else if (prima === 1 && n.eri === -1 && n.inseguo) { n.inseguo = 0; this.fa(n, 'saluta', 1.8); this.parla(n, uno(SUPERA), dist) } if (n.inseguo && vuole === null) cede = Math.max(cede, limita(tv + 1.8, C.v[0], 17)) }
      // sei a terra poco più avanti: chi ha cuore si ferma accanto e chiede
      if (d.caduta && av > 0 && av < 26 && !C.duro && C.liv > 0 && !n.calma && !G.lista.some((o) => o !== n && o.aiuta > 0)) n.aiuta = 7
      if (n.aiuta > 0) {
        n.aiuta -= dt; const s = Math.sign(-fi) || 1; vuole = limita((fi + s * 2.1), -1, 1) * C.cede; cede = av > 3 ? Math.min(cede, Math.sqrt(Math.max(0, av - 2) * 5)) : 0; guarda = 1
        if (av < 4 && n.vc < 1.2 && !n.chiesto) { n.chiesto = true; this.parla(n, uno(AIUTO), dist, 3, true); this.fa(n, 'alt', 2.4) }
        if (n.aiuta <= 0 || (!d.caduta && n.chiesto && n.aiuta < 4)) { n.aiuta = 0; n.calma = 14; n.chiesto = false }
      }
      if (dist < 16 && (guarda || C.liv > 0 || n.tipo === 'bimbo')) guarda ??= (Math.sin(G.t * 0.7 + n.i * 2.1) > (n.tipo === 'curioso' || n.tipo === 'bimbo' ? -0.4 : 0.55) ? 0.8 : null)
    }
    // ───── gli altri: chi sta a monte lascia passare chi sta a valle, e chi è a terra si gira al largo
    if ((n.turno = ((n.turno ?? n.i) + 1) % 3) === 0) {
      n.davanti = null; let presto = 2.8; const nx = Math.sin(n.yaw) * v, nz = Math.cos(n.yaw) * v, largo = C.liv === 2 ? 1.9 : 1.6
      for (const o of G.lista) {
        const ox = o.x - n.x, oz = o.z - n.z; if (o === n || !o.vivo || !(Math.abs(ox) < 40 && Math.abs(oz) < 40) || (n.capo && (o === n.capo || o.capo === n.capo)) || o.capo === n) continue
        const ov = o.giu || o.stato === 'fermo' ? 0 : o.vc, ux = Math.sin(o.yaw) * ov - nx, uz = Math.cos(o.yaw) * ov - nz, a = ox * tx + oz * tz; if (a < -1.2) continue // chi è dietro ci pensa lui
        const w = ux * ux + uz * uz, t = w > 0.05 ? limita(-(ox * ux + oz * uz) / w, 0, 3) : 0, mx = ox + ux * t, mz = oz + uz * t; if (t > presto || mx * mx + mz * mz > largo * largo) continue
        presto = t; n.davanti = o; n.fra_ = t; n.passa = mx * tz - mz * tx; n.suo = ov; n.fianco_ = a < 1.5
      }
    }
    const o = n.davanti
    if (o?.vivo && vuole === null && n.ruolo !== 'allievo') {
      if (!n.tieni) { const b = Math.abs(n.passa) > 0.15 ? n.passa : (o.x - n.x) * tz - (o.z - n.z) * tx; let s = Math.abs(b) > 0.1 ? -Math.sign(b) : lat > 0 ? -1 : 1; if (s * lat > mezza - 0.8 && !n.fianco_) s = -s; n.lato_ = s; n.tieni = 0.8 }
      vuole = n.lato_ * C.cede * (n.fra_ < 1.4 ? 1 : 0.7); if (n.fra_ < 1.3) cede = Math.min(cede, n.fianco_ ? v * 0.8 : Math.max(n.suo * 0.9, v * 0.55))
      if (C.liv === 2 && dist < 24 && n.fra_ < 1.6 && !n.calma && n.suo > 1 && v > n.suo + 2) { n.calma = 8; this.parla(n, 'Pistaaa!', dist, 1.4) }
    }
    // ───── quello che fa per conto suo
    if (C.salta && !n.salto && vuole === null && (n.trucco -= dt) < 0 && v > 5 && n.blend === 0) { n.trucco = fra(5, 13); n.salto = { t: 0, su: fra(0.9, 1), giro: Math.random() < 0.45 ? (Math.random() < 0.5 ? -1 : 1) : 0, posa: uno(['esulta', 'afferra', 'sbraccia']) } }
    if (n.salto) this.salta(n, dt)
    if (n.tipo === 'imbranato' && n.stato === 'scia' && !n.aiuta && dist < 60 && (n.inciampa -= dt) < 0) { if (!n.sbilancia) { n.sbilancia = 1.3; this.fa(n, 'sbraccia', 1.4) } if (n.inciampa < -1.2) { n.inciampa = fra(25, 70); return this.cade(n, tx, tz, dist) } }
    n.spinta = C.liv === 2 && v < n.v * 0.75 && cede > v + 1 ? Math.min(1, n.spinta + dt * 2) : Math.max(0, n.spinta - dt * 2) // prende velocità spingendo
    // ───── di lato ci si va con lo slancio di un corpo, non a scatti
    const meta = vuole ?? (dist < 14 && !d.a && tv > 2 ? 0 : limita(-n.scarto * 0.7, -1.4, 1.4)), spinta = C.liv === 2 ? 12 : C.liv ? 8 : 5; let as = limita((meta - n.vs) * 4, -spinta, spinta)
    if (Math.abs(lat) > mezza && as * lat > 0) as = 0; n.as += (as - n.as) * Math.min(1, dt * 9); n.vs += n.as * dt; if (Math.abs(lat) > mezza && n.vs * lat > 0) n.vs *= 1 - Math.min(1, dt * 6)
    n.vs = limita(n.vs, -0.75 * v - 0.3, 0.75 * v + 0.3); n.scarto += n.vs * dt; if (Math.abs(lat) > mezza) n.scarto -= Math.sign(lat) * Math.min(1.5, Math.abs(lat) - mezza) * dt * 4 // la pista finisce qui
    // lo sguardo: prima gli occhi e la testa, poi il corpo
    const a = guarda ? limita(giro(Math.atan2(dx, dz) - n.yaw), -1.5, 1.5) * guarda : 0; n.sguardo += (a - n.sguardo) * Math.min(1, dt * (guarda ? 7 : 3))
    return { cede, plow, curva: limita(-n.as * 0.075, -0.8, 0.8) + (n.sbilancia ? 0.35 * Math.sin(G.t * 11 + n.i) * Math.min(1, n.sbilancia) : 0), devia: limita(Math.atan2(n.vs, v + 1), -0.6, 0.6) }
  }
  /** Un saltino: si raccoglie, stacca, magari gira, atterra molleggiando. */
  salta(n, dt) {
    const S = n.salto, carica = 0.38, volo = 0.62 * S.su; S.t += dt; const t = S.t - carica
    if (t < 0) { n.molla = Math.sin((S.t / carica) * Math.PI / 2); n.alto = 0; return }
    if (t < volo) { const u = t / volo; n.alto = 4 * 0.52 * S.su * u * (1 - u); n.gira = S.giro * 6.283 * u * u * (3 - 2 * u); n.molla = S.posa === 'afferra' ? 1 : 0; if (!S.via) { S.via = true; this.fa(n, S.posa, volo + 0.35) } return }
    n.alto = 0; n.gira = 0; const k = (t - volo) / 0.4; n.molla = Math.max(0, 0.9 * (1 - k)); if (k >= 1) { n.salto = null; n.molla = 0 }
  }
  /** Chi perde l'equilibrio da solo: nessuna colpa tua, e si rialza ridendoci su. */
  cade(n, tx, tz, dist) { const v = n.vc * 0.6; Object.assign(n, { yawGiu: n.yaw, fx: tx * v, fz: tz * v, giu: 0.001, lato: Math.random() < 0.5 ? -1 : 1, protesta: 0, prima: null, daSolo: uno(CADE), gesto: null, vs: 0, as: 0, salto: null, alto: 0, gira: 0 }); n.cade = this.G.comeCade(n, Math.atan2(tx, tz), v); n.corpo.scale.x = n.lato; return null }
}
