// Due che si scontrano fra loro. Raro, e sempre per un motivo che si vede prima: uno si guarda intorno, uno taglia la strada, uno frena tardi.
// Si urtano di spalla e si separano, ognuno cade a modo suo (o resta in piedi a fatica), si rialzano, e poi dipende da chi sono: ci si scusa, ci si chiede
// se va tutto bene, o si litiga a gesti. Chi è fermo lì vicino si volta. Alla fine ognuno per la sua strada. I bambini e le classi restano fuori, sempre.
// Anche il mancato scontro vale: ci si sfiora, uno alza le braccia, e si va avanti. Le parole sono in frasi.js, i gesti in stile-pista.js.
import { ingombro } from './spazio.js'
import { tecnica } from './tecnica.js'
import { vivo } from './vivo.js'
const fra = (a, b) => a + Math.random() * (b - a), limita = (x, a, b) => Math.min(b, Math.max(a, x)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), uno = (l) => l[Math.random() * l.length | 0]
/** prima, pausa: secondi con chi gioca in pista fra uno scontro e l'altro · sfiora: dopo un mancato scontro · riprova: se non se n'è fatto niente · dopo: secondi da un'altra caduta · corre: m/s in più di chi arriva da monte · vede: a che distanza deve succedere · bimbi: metri da ogni bambino */
export const DIVERBI = { prima: [20, 45], pausa: [55, 105], sfiora: [35, 65], riprova: [4, 10], dopo: 12, corre: 2.8, vede: [13, 55], bimbi: 9 }
/** Chi si scalda subito, chi si scusa sempre; gli altri dipende. */
const CALDO = { testardo: 0.95, garista: 0.75, velocista: 0.8, giocoliere: 0.45, curioso: 0.25, tranquillo: 0.2, esperto: 0.35, imbranato: 0.1, prudente: 0.3 }
/** I gesti di chi litiga: [nome, secondi]. Nessuno torna due volte nello stesso litigio. */
const SFOGO = [['allarga', 1.7], ['addita', 1.6], ['testa', 1.5], ['mano', 2.1], ['monte', 1.8], ['sbraccia', 1.3], ['alt', 1.4]]

/** Dove sarà di lato fra un po', con le sole curve già decise: a chiederne di più lontane si buttano via quelle che sta facendo, e salta. */
const poi = (G, n, s) => { const L = n.svolte, u = L?.[L.length - 1]; return u && s >= u.a ? (n.blend > 0 ? n.latoPosto * n.blend + n.scarto * (1 - n.blend) : n.scarto) : G.lat(n, s) }
export class Diverbi {
  constructor(G) { this.G = G; this.attesa = fra(...DIVERBI.prima); this.cerca = 0; this.S = null; this.contati = { scontri: 0, sfiorati: 0, liti: 0, scuse: 0, premure: 0 } }
  passo(dt, d) {
    if (this.S) { this.segue(dt, d); return } if (!this.G.fermiPronti || !this.G.soste || d.a) return
    if ((this.attesa -= dt) > 0 || (this.cerca -= dt) > 0) return; this.cerca = 0.4; this.trova(d)
  }
  /** Chi può finirci in mezzo: un adulto che scende per conto suo o coi suoi, che adesso non ha altro da fare. */
  adatto(n) { return n.vivo && n.stato === 'scia' && !n.giu && !n.azione && !n.va && !n.bimbo && !n.classe && !n.serve && !n.recita && !n.aiuta && !n.salto && !n.finito && !n.posto && !n.diverbio && !(n.fuga > 0) && !(n.conTe > 0) && (n.ruolo === 'scia' || n.gruppo?.stato === 'va') && n.gruppo?.tipo !== 'famiglia' }
  bimbi(x, z, r = DIVERBI.bimbi) { return this.G.lista.some((o) => o.vivo && (o.bimbo || o.classe) && Math.hypot(o.x - x, o.z - z) < r) }
  trova(d) {
    const G = this.G, L = G.lista.filter((n) => this.adatto(n)), fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); let scelta = null; if (G.soccorsi.t - G.soccorsi.caduta < DIVERBI.dopo) return // non due guai di fila
    for (const a of L) { const dx = a.x - d.x, dz = a.z - d.z, l = Math.hypot(dx, dz); if (l > DIVERBI.vede[1] || l < 6) continue
      for (const b of L) {
        if (b === a || b.qi !== a.qi || (a.gruppo && a.gruppo === b.gruppo)) continue; const ds = b.s - a.s, dv = a.vc - b.vc; if (ds < 4 || ds > 32 || dv < -1) continue
        const t = (ds - 0.6) / Math.max(dv, DIVERBI.corre - 0.6); if (t < 1.6 || t > 7.4) continue; const s = b.s + b.vc * t; if (s > b.q.lunga - 90 || b.q.pend(s) > 0.36) continue
        const la = poi(G, a, a.s + a.vc * t), lb = poi(G, b, s), storto = Math.abs(la - lb); if (storto / t > 1.9 || Math.abs(lb) > b.q.mezza(s) - 2.4) continue // ci si arriva da sé, o quasi
        const o = b.q.qui(s, []), x = o[0] + o[3] * lb, z = o[1] - o[2] * lb, X = x - d.x, Z = z - d.z, R = Math.hypot(X, Z), av = X * fx + Z * fz; if (av < R * 0.4 || R < DIVERBI.vede[0] || R > DIVERBI.vede[1] + 12) continue
        if (this.bimbi(x, z) || this.bimbi(a.x, a.z, 5) || G.lista.some((q) => q !== a && q !== b && q.vivo && Math.hypot(q.x - x, q.z - z) < 4.5)) continue
        const voto = -R * 0.03 - storto * 0.3 - Math.abs(t - 3) * 0.2; if (!scelta || voto > scelta.voto) scelta = { a, b, voto, storto }
      } }
    if (scelta) { const S = this.comincia(scelta.a, scelta.b, scelta.storto > 2.6 ? 'taglia' : { testardo: 'tardi', garista: 'tardi', velocista: 'tardi' }[scelta.a.tipo] ?? 'distratto'); S.passa = this.passa() }
  }
  /** Uno scontro o uno sfiorato? Quello che finora è successo di meno: così in un pomeriggio si vedono tutti e due. */
  passa() { const { scontri, sfiorati } = this.contati; return scontri === sfiorati ? Math.random() < 0.5 : sfiorati < scontri }
  /** a arriva da monte e non si accorge di b. */
  comincia(a, b, causa = 'distratto') {
    const G = this.G, lato = Math.sign(G.lat(a, a.s) - G.lat(b, b.s)) || 1; this.S = { a, b, causa, fase: 'arriva', t: 0, lato, vs: 0, ua: a.vc, ub: b.vc, sguardo: Math.random() < 0.5 ? -1 : 1, detti: new Set(), registro: [], passa: false }
    a.diverbio = b.diverbio = this.S; a.occhiata = b.occhiata = null; return this.S
  }
  /** Finisce qui: ognuno torna libero. */
  chiude(S = this.S, quanto = DIVERBI.pausa) { S.finita = S.fase === 'via'; for (const n of [S.a, S.b]) if (n.diverbio === S) this.libera(n); this.S = null; this.attesa = fra(...quanto) }
  libera(n) { n.diverbio = null; n.soccorso = null; n.calma = 20; n.occhiata = null; if (n.vivo && n.stato === 'fermo') { n.rimessa = true; n.quanto = n.t + fra(0.8, 3); if (n.prima) n.prima = 'rialzato' } }

  segue(dt, d) {
    const S = this.S, { a, b } = S, G = this.G; S.t += dt; const via = (n) => !n.vivo || n.azione || n.recita || n.diverbio !== S || n.fuga > 0 || (n.giu > 0 && !n.daSolo)
    if (via(a) && via(b)) return this.chiude(S); if ((via(a) || via(b)) && S.fase !== 'via') return this.chiude(S) // ci si è messo di mezzo qualcosa di più grosso
    this[S.fase](S, dt, d)
  }

  // ───────── Prima
  arriva(S, dt, d) {
    const { a, b } = S, G = this.G, ds = b.s - a.s, k = Math.min(1, dt * 8); S.ua += ((a.s - (S.sa ?? a.s - S.ua * dt)) / dt - S.ua) * k; S.ub += ((b.s - (S.sb ?? b.s - S.ub * dt)) / dt - S.ub) * k; S.sa = a.s; S.sb = b.s; const dv = S.ua - S.ub; if (a.giu || b.giu || a.stato !== 'scia' || b.stato !== 'scia' || a.q !== b.q || S.t > 13 || (S.t > 5 && ds > 16) || d.a || this.bimbi(b.x, b.z, 4.5)) return this.scampata(S)
    if (dv < DIVERBI.corre && a.vc < 15) a.vc += Math.min(1.7, (DIVERBI.corre - dv) * 1.6 + 0.9 * Math.max(0, S.ua - a.v)) * dt // ha preso velocità e non se ne accorge: raggiunge davvero chi ha davanti
    if (dv > 3.6) a.vc -= (dv - 3.6) * Math.min(1, dt * 3) // non un proiettile: si fa in tempo a vederlo arrivare
    const t = limita((ds - 0.55) / Math.max(0.5, dv), 0, 7), lb = poi(G, b, b.s + S.ub * t), la = poi(G, a, a.s + S.ua * t); if (Math.abs(la - lb) > 0.5 && t > 0.4) S.lato = Math.sign(la - lb)
    const manca = lb + S.lato * (S.passa ? 1.75 : 0.72) - la, max = Math.min(0.4 * a.vc, t < 1.4 ? 3 : 2.3), v = limita(manca / Math.max(0.35, t * 0.8), -max, max)
    S.vs += (v - S.vs) * Math.min(1, dt * 5); a.vs = S.vs; a.linea = a.scarto + S.vs / 0.7; b.linea = b.scarto; a.decide = b.decide = 5 // ognuno tiene la sua strada
    if (S.causa === 'distratto' && t > 0.55) { const k = a.yaw + S.sguardo * 1.25; a.occhiata = { n: { vivo: true, x: a.x + Math.sin(k) * 20, z: a.z + Math.cos(k) * 20 }, t: 1 } } // guarda la valle, il telefono di un altro, chissà
    else if (!S.visto && t < 0.75) { S.visto = true; a.occhiata = { n: b, t: 1.2 }; a.sbaglio_ = { nome: S.causa === 'tardi' ? 'quasi' : 'braccia', dura: 1.1, t: 0, w: 0, lato: S.lato, k: 0.8, grave: false }; G.mente.dice(a, 'attento', 3, 1.4) }
    const x = b.x - a.x, z = b.z - a.z, r = Math.hypot(x, z); if (r < 1.02) return this.urto(S, d)
    if (ds < -0.4 || (t < 0.25 && Math.abs(manca) > (S.passa ? 2.4 : 1.9))) return this.scampata(S, r < 3.2)
  }
  /** Mancati di poco: chi sta sotto si spaventa, chi arrivava alza una mano o tira dritto. */
  scampata(S, vicini = false) {
    const { a, b } = S, G = this.G, vero = vicini && !a.giu && !b.giu; if (vero) { this.contati.sfiorati++; G.mente.spavento(b, G.lat(a, a.s) - G.lat(b, b.s)); G.mente.dice(b, 'scampata', 2, 2); b.occhiata = { n: a, t: 2 }; if ((CALDO[a.tipo] ?? 0.3) < 0.5) { G.mente.fa(a, 'scusa', 1.7); G.mente.dice(a, 'scusa', 2, 1.8) } } this.chiude(S, vero ? DIVERBI.sfiora : DIVERBI.riprova)
  }

  // ───────── L'urto
  urto(S, d) {
    const { a, b } = S, G = this.G, va = a.vc, vb = b.vc, dv = Math.max(0.6, va - vb), h = b.q.qui(b.s, []), [, , tx, tz] = h, l = S.lato = Math.sign(G.lat(a, a.s) - G.lat(b, b.s)) || S.lato; this.contati.scontri++; S.fase = 'terra'; S.t = 0; S.dv = dv; S.tx = tx; S.tz = tz
    const di = (n, giu, lato, tipo) => this.stende(n, tx * giu + tz * lato, tz * giu - tx * lato, tipo, lato)
    di(b, 2.3 + 0.25 * dv, -l * 1.5, uno(['rotola', 'faccia'])) // quello sotto prende la spinta e va avanti
    S.barcolla = dv < 2.4 || (a.liv === 2 && Math.random() < 0.5); if (!S.barcolla) di(a, 0.5, l * 1.7, uno(['schiena', 'rotola'])); else { a.sbaglio_ = { nome: 'quasi', dura: 1.7, t: 0, w: 0, lato: l, k: 1, grave: false }; a.vs = l * 2.4; a.ferma_ = 30; a.linea = a.scarto + l * 2.2 }
    a.soccorso = b; b.soccorso = a; G.soccorsi.caduta = G.soccorsi.t; const w = Math.hypot(b.x - d.x, b.z - d.z); if (w < 60) vivo.manda('tonfo', { materia: 'corpo', x: b.x, z: b.z, v: 1.5 + dv * 1.3 })
    S.testimoni = true; for (const o of G.lista) if (o.vivo && o !== a && o !== b && !o.giu && o.stato === 'scia' && Math.hypot(o.x - b.x, o.z - b.z) < 26 && o.s < b.s) { o.visto2 = b; o.occhiata = { n: b, t: 1 + 1.6 * Math.random() } }
    const calda = (n) => (CALDO[n.tipo] ?? 0.3) + 0.25 * (tecnica(n).nervi - 0.5), ka = calda(a), kb = calda(b), x = Math.random(); S.esito = S.vuole ?? (kb > 0.1 + x * 0.5 && ka > 0.05 + 0.35 * Math.random() ? 'lite' : ka < 0.4 && Math.random() < 0.7 ? 'scuse' : kb > 0.55 ? 'lite' : 'premura')
  }
  /** Cade spostandosi di (x, z) metri. */
  stende(n, x, z, tipo, lato) {
    const G = this.G; if (n.stato !== 'scia') G.libera(n); Object.assign(n, { stato: 'scia', yawGiu: n.yaw, giu: 0.001, lato: Math.sign(lato) || 1, protesta: 1, prima: null, daSolo: true, motivoSolo: null, resta: false, gesto: null, vs: 0, as: 0, salto: null, alto: 0, gira: 0, sbaglio_: null, sbilico: null, fiacca: fra(0.45, 1) })
    n.cade = G.caduta(tipo); const k = 3 / (n.cade.via * n.cade.dura * (1 + 0.9 * (n.gelo ?? 0))); n.fx = x * k; n.fz = z * k; n.corpo.scale.x = n.lato
  }

  // ───────── Dopo: su in piedi, uno scende verso l'altro
  terra(S, dt) {
    const { a, b } = S, G = this.G; if (S.barcolla && a.stato === 'scia' && !a.giu) { a.linea = a.scarto; if (a.vc < 1.1 && S.t > 0.8) G.inPiedi(a, 1e9, 'discute') } if (!S.oh && S.t > 1.3) { S.oh = true; G.mente.dice(S.esito === 'lite' ? b : a, S.esito === 'lite' ? 'male' : 'tuttoBene', 3, 2) }
    for (const n of [a, b]) if (n.stato === 'fermo') this.guarda(n, n === a ? b : a)
    if (S.t > 20) return this.chiude(S); if (a.stato !== 'fermo' || b.stato !== 'fermo' || a.giu || b.giu) return
    // si mettono di traverso, uno rivolto all'altro, sci paralleli: chi è più in alto scende di lato fin lì
    const V = b.q, pa = V.trova(a.x, a.z, b.s - 30, b.s + 30), pb = V.trova(b.x, b.z, b.s - 30, b.s + 30), su = pa.s < pb.s ? a : b, giu = su === a ? b : a, p = su === a ? pb : pa, u = su === a ? pa : pb, o = V.qui(p.s, []), tav = a.tavola || b.tavola
    const verso = Math.sign(u.lat - p.lat) || 1, ds = tav ? -1.15 : -0.7, dl = verso * (tav ? 0.75 : 1.2), qui = V.qui(p.s + ds, []), yaw = (n, k) => (n.tavola ? Math.atan2(o[2], o[3]) + (n === giu ? Math.PI : 0) : Math.atan2(o[3] * k, -o[2] * k)); Object.assign(S, { su, giu, x: qui[0] + qui[3] * (p.lat + dl), z: qui[1] - qui[2] * (p.lat + dl), fase: 'avvicina', t: 0, v: 0, lontani: u.s - p.s < -13 })
    giu.verso = yaw(giu, verso); S.yaw = yaw(su, -verso); su.verso = S.yaw; S.battute = this.copione(S); S.dopo = fra(0.3, 0.9)
  }
  avvicina(S, dt) {
    const n = S.su, G = this.G; this.guarda(S.a, S.b); this.guarda(S.b, S.a); const dx = S.x - n.x, dz = S.z - n.z, l = Math.hypot(dx, dz), pronto = Math.abs(giro(n.yaw - S.yaw)) < 0.5 || S.t > 4.5
    S.v += ((pronto ? Math.min(1.5, 0.35 + l * 0.9) : 0) - S.v) * Math.min(1, dt * 3); const m = Math.min(l, S.v * dt); n.scivola_ = S.v
    if (m > 1e-4) { const x = n.x + dx / l * m, z = n.z + dz / l * m; if (ingombro(G, n, x, z, n.yaw) < 0 || S.t > 7) G.posa(n, x, z, n.yaw, n.tavola ? 0.065 : 0.035) }
    if (S.t > S.dopo && S.battute.length && S.esito !== 'premura') this.battuta(S, dt, true) // chi è arrabbiato comincia già da lontano
    if (l < 0.08 || S.t > 11 || S.lontani) { n.scivola_ = 0; G.postoQui(n); S.fase = 'parla'; S.t = 0; S.vicini = Math.hypot(S.a.x - S.b.x, S.a.z - S.b.z) }
  }
  /** Chi dice e fa che cosa. Il gesto non si ripete, le parole nemmeno. */
  copione(S) {
    const { a, b } = S, P = SFOGO.filter(() => true), prendi = (...no) => { const L = P.filter(([k]) => !no.includes(k)), g = uno(L); P.splice(P.indexOf(g), 1); return g }, B = [], di = (n, g, motivo, attesa = fra(0.75, 1.1)) => B.push({ n, gesto: g[0], dura: g[1] * fra(0.9, 1.25), motivo, attesa })
    if (S.esito === 'lite') { this.contati.liti++; di(b, prendi('mano', 'alt'), 'liteApre'); di(a, prendi('monte', 'testa'), 'liteRisponde'); di(b, prendi(), 'liteInsiste'); if (Math.random() < 0.7) di(a, prendi('monte'), 'liteInsiste', fra(0.3, 0.6)); if (Math.random() < 0.5) di(b, prendi(), null); const f = Math.random() < 0.6 ? a : b; di(f, ['lascia', 1.5], 'liteChiude', 1) }
    else if (S.esito === 'scuse') { this.contati.scuse++; di(a, ['scusa', 2.1], 'scusa'); di(b, uno([['alt', 1.3], ['pollice', 1.5], ['allarga', 1.4]]), 'scusaAccetta'); if (Math.random() < 0.6) di(a, ['saluta', 1.3], null) }
    else { this.contati.premure++; di(a, ['chiede', 1.9], 'tuttoBene'); di(b, uno([['pollice', 1.5], ['spolvera', 2.2]]), 'altroRisponde'); if (Math.random() < 0.5) di(a, ['scusa', 1.6], 'scusa') }
    return B
  }
  battuta(S, dt, lontano = false) {
    if ((S.pausa = (S.pausa ?? 0) - dt) > 0) return; const B = S.battute[0]; if (!B || (lontano && S.battute.length < 3)) return; S.battute.shift(); const n = B.n, G = this.G; if (S.esito === 'lite') n.fai = 'litiga'
    const nome = B.gesto === 'monte' ? (S.tz * Math.sin(n.yaw) - S.tx * Math.cos(n.yaw) > 0 ? 'monteS' : 'monteD') : B.gesto // verso monte, da che parte ce l'ha
    n.gesto = { nome, t: 0, dura: B.dura, lato: 1 }; if (B.motivo) G.mente.dice(n, B.motivo, 2, Math.min(3, B.dura + 0.7)); S.pausa = B.dura * B.attesa; S.registro.push([n === S.a ? 'a' : 'b', B.gesto])
  }
  parla(S, dt) {
    const { a, b } = S, G = this.G; this.guarda(a, b); this.guarda(b, a); this.attorno(S, dt); if (S.battute.length) { this.battuta(S, dt); S.fine = S.t + fra(1.2, 2); return } if (S.t < S.fine || a.gesto || b.gesto) return
    // ognuno per la sua strada: prima chi sta sotto, che ha la via libera
    S.fase = 'via'; S.t = 0; S.resta = S.esito === 'lite' ? fra(2.5, 5.5) : fra(1, 2.5); const n = S.giu; n.sguardo *= 0.5; this.parte(n); if (S.esito === 'lite') G.mente.fa(S.su, uno(['spolvera', 'allarga']), 1.8)
  }
  parte(n) { n.fai = 'guarda'; n.verso = null; n.rimessa = false; this.G.riparti(n) }
  via(S, dt) {
    const { su, giu } = S; if (su.vivo && su.diverbio === S && su.stato === 'fermo') { if (giu.vivo) this.guarda(su, giu); if (S.t > S.resta && (!giu.vivo || Math.hypot(giu.x - su.x, giu.z - su.z) > 4 || S.t > 14)) this.parte(su) }
    if ((su.stato === 'scia' || !su.vivo || su.diverbio !== S) && (giu.stato === 'scia' || !giu.vivo || giu.diverbio !== S) || S.t > 30) this.chiude(S)
  }
  /** Gli occhi restano sull'altro. */
  guarda(n, o) { const O = (n.mira_ ??= { n: null, t: 0, k: 0, a: 0 }); O.n = o; O.t = 0.6; n.guardaTe = 0 }
  /** Chi è fermo lì vicino si volta a guardare, non tutti insieme; e ogni tanto uno dice la sua. */
  attorno(S, dt) {
    if ((S.giro = (S.giro ?? 0.3) - dt) > 0) return; S.giro = fra(0.35, 1.1); const L = this.G.lista.filter((o) => o.vivo && o.stato === 'fermo' && !o.giu && !o.diverbio && !o.recita && !S.detti.has(o) && Math.hypot(o.x - S.b.x, o.z - S.b.z) < 32); if (!L.length) return
    const o = uno(L); S.detti.add(o); o.mira_ = { n: Math.random() < 0.5 ? S.a : S.b, t: 3 + 4 * Math.random(), k: o.mira_?.k ?? 0, a: o.mira_?.a ?? 0 }; if (S.esito === 'lite' && !S.detto && !o.bimbo && Math.random() < 0.4) { S.detto = true; this.G.mente.dice(o, 'spettatore', 1, 2.4) }
  }
}
