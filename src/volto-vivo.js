// Il volto che recita: che cosa passa in faccia a chi parla, a chi ascolta e a chi aspetta. Solo numeri, niente three.js: le prove lo misurano da solo.
// L'umore del copione è un traguardo, non un interruttore: ci si arriva passando prima dagli occhi, poi dalle sopracciglia, poi dalla bocca, e cambia ancora dentro la battuta
// secondo quello che si sta dicendo. Chi ascolta capisce in ritardo di un attimo e reagisce a modo suo. Le mani, il busto e i giri di testa sono di gesti-vivi.js.
//   const v = new Volto(id) · v.passo(dt, { umore, detto, voce, riga, freddo, fatica, ride }) → v.out
//   out.w: i nove pesi di MOSSE (volti.js) · out.x: { mezzo, socchiude, interne } di bocca-parla.js · out.occhi: gradi da sommare allo sguardo · out.fiato: 0..1 quanto esce aria
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const APRI = 0, STRETTA = 1, SORRISO = 2, BRONCIO = 3, PALPEBRE = 4, SOPRACCIGLIA = 5, RABBIA = 6

// ───────── Le emozioni: come sta la faccia. m = mezzo sorriso (da una parte sola), q = occhi socchiusi, n = sopracciglia alte al centro, giu = quanto scende lo sguardo
const FACCE = {
  sorriso: { sorriso: 0.86, socchiude: 0.55, sopracciglia: 0.12 },
  rabbia: { rabbia: 0.74, broncio: 0.42, socchiude: 0.42, fermo: 1 },
  triste: { broncio: 0.50, interne: 0.95, palpebre: 0.12, giu: 5 },
  stupore: { sopracciglia: 0.95, apri: 0.10, palpebre: -0.10 },
  ironia: { mezzo: 1.25, sopracciglia: 0.16, socchiude: 0.34 },
  fastidio: { rabbia: 0.66, broncio: 0.40, socchiude: 0.50, stretta: 0.14 },
  pena: { interne: 0.95, broncio: 0.14, sopracciglia: 0.10 },
  attenzione: { sopracciglia: 0.20, palpebre: -0.04 },
  imbarazzo: { mezzo: 0.32, interne: 0.45, giu: 9, stretta: 0.10 },
}
const NOMI = Object.keys(FACCE), CANALI = ['apri', 'stretta', 'sorriso', 'broncio', 'palpebre', 'sopracciglia', 'rabbia', 'mezzo', 'socchiude', 'interne', 'giu', 'fermo']
/** Chi arriva prima e chi dopo: rapidità di salita e di discesa (1/s). Gli occhi capiscono, la bocca segue; un sorriso si spegne piano, uno spavento in fretta. */
const PRESTO = { palpebre: [15, 9], socchiude: [9, 3.2], sopracciglia: [8, 4], interne: [7, 2.4], rabbia: [8, 2.6], mezzo: [5, 1.8], sorriso: [5.5, 1.9], broncio: [4.5, 2], stretta: [6, 4], apri: [9, 6], giu: [5, 3], fermo: [6, 3] }

// ───────── Il carattere: quanto si vede in faccia, e che cosa fa quando un altro ride, si arrabbia, è triste
const COMUNE = { viva: 0.85, caldo: 0.6, duro: 0.3, timido: 0.3, ironico: 0.3, lato: 1 }
const CARATTERI = {
  toni: { viva: 0.7, caldo: 0.7, duro: 0.45, timido: 0.05, ironico: 0.55, lato: -1 }, greta: { viva: 1, caldo: 0.9, duro: 0.2, timido: 0.15, ironico: 0.4 }, sepp: { viva: 0.75, caldo: 0.65, duro: 0.4, timido: 0.1, ironico: 0.35, lato: -1 },
  volpe: { viva: 0.8, caldo: 0.15, duro: 0.75, timido: 0, ironico: 0.95 }, cardamone: { viva: 0.8, caldo: 0.25, duro: 0.85, timido: 0, ironico: 0.2, lato: -1 }, milo: { viva: 1.1, caldo: 0.95, duro: 0.05, timido: 0.7, ironico: 0.1 },
  fumagalli: { viva: 1.05, caldo: 0.6, duro: 0.1, timido: 0.9, ironico: 0 }, rudi: { viva: 0.75, caldo: 0.3, duro: 0.6, timido: 0, ironico: 0.8, lato: -1 }, bomba: { viva: 1, caldo: 0.6, duro: 0.35, timido: 0.2, ironico: 0.75 },
  ilse: { viva: 0.55, caldo: 0.15, duro: 0.8, timido: 0, ironico: 0.7 }, thea: { viva: 0.95, caldo: 0.8, duro: 0.3, timido: 0.3, ironico: 0.4, lato: -1 }, kassian: { viva: 0.4, caldo: 0.05, duro: 0.95, timido: 0, ironico: 0.5 }, loris: { viva: 1.05, caldo: 0.95, duro: 0.1, timido: 0.35, ironico: 0.3 },
}
export const semina = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
export function carattere(id) {
  if (CARATTERI[id]) return { ...COMUNE, ...CARATTERI[id] }
  const h = semina(id), q = (n) => ((h >>> n * 5) & 31) / 31; return { viva: 0.7 + 0.4 * q(0), caldo: 0.25 + 0.7 * q(1), duro: 0.65 * q(2), timido: 0.7 * q(3), ironico: 0.7 * q(4), lato: h & 1 ? 1 : -1 }
}

// ───────── Che cosa si sta dicendo: ogni pezzo di frase ha il suo colore
const TINTE = [
  ['triste', /\b(purtroppo|scus\w*|mi dispiace|mort[oaie]|pers[oaie]|mancat?\w*|addio|peccato|da sol[oa]|non c.è più|pover\w+|leider|tut mir leid|allein)\b/i],
  ['rabbia', /\b(bast[ao]|zitt[oaie]|vergogna|maledett\w*|ladr[oi]|mai più|smett\w+|bugiard\w+|imbroglion\w+|fuori di qui|genug|verdammt)\b/i],
  ['stupore', /\b(davvero|incredibile|caspita|ma dai|non ci credo|come sarebbe|accidenti|mamma mia|wirklich|unglaublich)\b/i],
  ['sorriso', /\b(brav\w+|grazie|bell\w+|fest\w+|evviva|finalmente|content\w+|amic\w+|danke|schön|super)\b/i],
  ['ironia', /\b(cert[oa]|figurati|come no|si capisce|naturalmente|si fa per dire|per così dire|natürlich)\b/i],
  ['imbarazzo', /\b(ehm|cioè|diciamo|forse|credo|non so|più o meno|boh|vielleicht)\b/i],
]
const LETTI = new Map()
/** I pezzi di una battuta: [{ a, b (0..1 della frase), tono: 'domanda' | 'grido' | 'sospesa' | 'piana', tinta }]. Si legge una volta sola. */
export function pezzi(testo) {
  let L = LETTI.get(testo); if (L) return L
  L = []; const n = Math.max(1, testo.length); let da = 0
  for (const m of testo.matchAll(/[^.!?…,;:]+(\.{3}|[.!?…,;:]+|$)/g)) { const s = m[0], f = m[1] ?? '', b = (m.index + s.length) / n; L.push({ a: da, b, tono: f.includes('?') ? 'domanda' : f.includes('!') ? 'grido' : /…|\.{3}/.test(f) ? 'sospesa' : 'piana', fine: !/[,;:]/.test(f), tinta: TINTE.find(([, r]) => r.test(s))?.[0] ?? null }); da = b }
  if (!L.length) L.push({ a: 0, b: 1, tono: 'piana', fine: true, tinta: null }); if (LETTI.size > 300) LETTI.clear(); LETTI.set(testo, L); return L
}
/** I nomi che usa il copione, per chi parla senza avere una comparsa (Bomba). */
export const UMORI = { felice: { sorriso: 1 }, sornione: { sorriso: 0.55, sopracciglia: 0.3 }, arrabbiato: { rabbia: 1 }, seccato: { rabbia: 0.5 }, triste: { triste: 1 }, stupito: { stupore: 1 }, serio: {}, preoccupato: { triste: 0.55, stupore: 0.35 } }
/** Un umore con tutti i suoi numeri: chi muove il corpo fa conti su tutti e quattro, e uno mancante lo romperebbe. */
export const umoreDi = (u) => ({ sorriso: 0, rabbia: 0, triste: 0, stupore: 0, ...(typeof u === 'string' ? UMORI[u] : u) })
const VUOTO = {}

export class Volto {
  constructor(id = 'x') {
    this.id = id; this.io = carattere(id); let s = semina(id) || 1; this.a = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } // sorte ripetibile: stessa scena, stessa faccia
    this.t = 0; this.e = {}; for (const n of NOMI) this.e[n] = 0; this.p = {}; for (const n of CANALI) this.p[n] = 0; this.colpi = []; this.detto = this.riga = null; this.k = 0
    this.batte = 1 + 3 * this.a(); this.b = 0; this.dito = { x: 0, y: 0, fine: 0.4 }; this.via = null; this.fase = this.a() * 6.28; this.sfuma = 0; this.stanca = 0; this.gelo = 0; this.eraFermo = 0
    this.out = { w: new Float32Array(9), x: { mezzo: 0, lato: this.io.lato, socchiude: 0, interne: 0 }, occhi: { x: 0, y: 0 }, fiato: 0, soffio: 0, cenno: { su: 0, lato: 0 }, reazione: null }
  }
  fra(a, b) { return a + (b - a) * this.a() }
  /** Fra `fra` secondi passa in faccia l'emozione `nome`, forte `x`, per `dura` secondi: sale in fretta, poi si scioglie. */
  colpo(nome, x, dura, fra = 0) { if (this.colpi.length > 7) this.colpi.shift(); this.colpi.push({ nome, x: x * this.io.viva, da: this.t + fra, fine: this.t + fra + dura }) }
  sbatte(fra = 0, piano = 0) { const t = this.t + fra; if (this.chiude === undefined || this.t - this.chiude > 0.3) { this.chiude = t; this.largo = piano ? 0.26 : 0.15 } }
  distoglie(x, y, dura, fra = 0) { this.via = { x, y, da: this.t + fra, fine: this.t + fra + dura }; if (this.a() < 0.6) this.sbatte(fra) }

  /** s: { umore: quello di Comparsa, detto: la sua battuta o null, voce: labbra(detto), riga: { detto, voce, umore, tu } di chi parla lì vicino, freddo, fatica: 0..1, ride: gesto, tocca: aspetta la tua risposta } */
  passo(dt, s = VUOTO) {
    if (!(dt > 0)) return this.out; dt = Math.min(dt, 0.1); this.t += dt
    const U = s.umore ?? VUOTO, parla = s.detto && s.detto.t < s.detto.dura - 0.25 ? s.detto : null, riga = parla ? null : s.riga?.detto ? s.riga : null, io = this.io
    this.gelo += (lim(s.freddo ?? 0, 0, 1) - this.gelo) * (1 - Math.exp(-dt / 6)); this.stanca += (lim(s.fatica ?? 0, 0, 1) - this.stanca) * (1 - Math.exp(-dt / 1.5))
    // l'umore di fondo: quello del copione, ma nessuno lo tiene identico per dieci secondi. Appena arriva è pieno, poi si posa.
    const chiave = (U.sorriso ?? 0) + 2 * (U.rabbia ?? 0) + 4 * (U.triste ?? 0) + 8 * (U.stupore ?? 0) + 16 * (U.sopracciglia ?? 0); if (chiave !== this.chiave) { this.chiave = chiave; this.posa = 0 } this.posa += dt
    const resta = 0.62 + 0.38 * Math.exp(-Math.max(0, this.posa - 1.2) / 2.2), T = this.traguardo ??= {}; for (const n of NOMI) T[n] = 0
    const ironico = (U.sopracciglia ?? 0) > 0.1 // «sornione»: un sorriso da una parte sola
    T.sorriso = (U.sorriso ?? 0) * (ironico ? 0.45 : 1) * resta; T.ironia = ironico ? 0.9 * resta : 0; T.rabbia = (U.rabbia ?? 0) * (0.8 + 0.2 * resta); T.triste = (U.triste ?? 0) * (0.85 + 0.15 * resta); T.stupore = (U.stupore ?? 0) * resta * resta
    if (parla) this.dice(parla, s.voce, T, U); else if (this.detto) { this.detto = null; this.sbatte(0.05); if ((U.rabbia ?? 0) < 0.4) this.colpo('attenzione', 0.8, 1.6, 0.15) } // ha finito: guarda che effetto ha fatto
    if (riga) this.ascolta(riga, U, dt); else this.riga = null
    if (!parla && !riga) { this.quiete = (this.quiete ?? 0) + dt; if (s.tocca && this.quiete > 0.35 && !this.aspettato) { this.aspettato = 1; this.colpo('attenzione', 1, 3.2, 0.2) } if (this.quiete > 6 && this.aspettato === 1 && s.tocca) { this.aspettato = 2; this.colpo(io.duro > 0.5 ? 'fastidio' : 'pena', 0.5, 2) } } else { this.quiete = 0; this.aspettato = 0 }
    for (let i = this.colpi.length - 1; i >= 0; i--) { const c = this.colpi[i]; if (this.t > c.fine) this.colpi.splice(i, 1); else if (this.t >= c.da) T[c.nome] = Math.max(T[c.nome], c.x) }
    if (s.ride) { T.sorriso = 1.25; T.ironia = 0 }
    // dalle emozioni ai muscoli, ognuno col suo tempo
    const M = this.m ??= {}; for (const n of CANALI) M[n] = 0
    for (const n of NOMI) if (T[n] > 0.001) { const F = FACCE[n]; for (const c in F) M[c] = Math.abs(F[c] * T[n]) > Math.abs(M[c]) ? F[c] * T[n] + 0.25 * M[c] : M[c] + 0.25 * F[c] * T[n] }
    if (T.rabbia + T.fastidio > 0.3) { M.sorriso *= 0.3; M.interne *= 0.3; M.sopracciglia *= 0.35 }
    M.socchiude += 0.34 * this.gelo; M.interne += 0.4 * this.stanca; M.palpebre += 0.2 * this.stanca; M.stretta += 0.12 * this.gelo * (parla ? 0 : 1)
    const P = this.p; for (const n of CANALI) { const [su, giu] = PRESTO[n], piu = Math.abs(M[n]) > Math.abs(P[n]); this.muovi(n, M[n], piu ? su : giu, dt) }
    this.respira(dt, parla, s, U); this.guarda(dt, parla, riga, U); return this.scrivi(dt, parla, s)
  }
  /** Una molla senza rimbalzo: parte morbida e arriva morbida, uguale a 30, 60 e 120 quadri. */
  muovi(n, meta, w, dt) { const V = this.v ??= {}, x = this.p[n] - meta, v = V[n] ?? 0, k = w * 1.9, e = Math.exp(-k * dt), c = v + k * x; this.p[n] = meta + (x + c * dt) * e; V[n] = (v - k * c * dt) * e }

  dice(detto, voce, T, U) {
    const u = lim(voce?.fase ?? detto.t / Math.max(0.3, detto.dura - 0.35), 0, 1), L = pezzi(detto.testo ?? '')
    if (detto !== this.detto) { // sta per parlare: gli occhi vanno un attimo altrove a cercare le parole, poi tornano
      this.detto = detto; this.i = -1; this.accento = false; if ((detto.testo?.length ?? 0) > 34 && (U.rabbia ?? 0) < 0.4 && this.a() < 0.75) this.distoglie(this.fra(5, 11) * (this.a() < 0.5 ? -1 : 1), this.fra(-3, 5), this.fra(0.35, 0.75), 0.02)
    }
    let i = 0; while (i < L.length - 1 && u >= L[i].b) i++; const p = L[i]
    if (i !== this.i) { this.i = i; const D = detto.dura * (p.b - p.a), forte = (U.rabbia ?? 0) > 0.4
      if (p.tinta && !(forte && p.tinta !== 'rabbia')) this.colpo(p.tinta, p.tinta === 'rabbia' ? 0.55 : 0.6, Math.max(0.7, D * 0.9))
      if (p.tono === 'domanda' && !forte) this.colpo('stupore', 0.42, 0.6 + D * 0.5, D * 0.35); else if (p.tono === 'grido' && !p.tinta) this.colpo(forte ? 'rabbia' : 'stupore', 0.45, 0.7); else if (p.tono === 'sospesa') { this.colpo('pena', 0.45, D + 0.4); this.distoglie(this.fra(-8, 8), -this.fra(4, 9), this.fra(0.6, 1.1), D * 0.7) }
      if (i && this.a() < 0.6) this.sbatte(0.02) } // si battono le ciglia nelle virgole, non in mezzo alle parole
    const f = voce?.forma, forte = !!f && f.accento > 0.6; if (forte && !this.accento && this.a() < 0.4) this.colpo((U.rabbia ?? 0) > 0.4 ? 'rabbia' : 'attenzione', 0.9, 0.22); this.accento = forte
  }

  /** Ascolta. riga: { detto, voce, umore } di chi parla. Si capisce alla fine di un pezzo di frase, dopo due o tre decimi: prima gli occhi, poi il resto. */
  ascolta(riga, U) {
    const d = riga.detto, L = pezzi(d.testo ?? ''), S = riga.umore ?? VUOTO, io = this.io, u = lim(riga.voce?.fase ?? d.t / Math.max(0.3, d.dura - 0.35), 0, 1)
    if (this.riga !== d) { this.riga = d; this.j = 0; this.colpo('attenzione', 0.9, 1.1, this.fra(0.1, 0.3)); this.sentito = 0 // si accorge che l'altro parla
      if (((S.rabbia ?? 0) > 0.6 || (S.stupore ?? 0) > 0.7)) this.reagisci((S.rabbia ?? 0) > 0.6 ? 'rabbia' : 'stupore', 0.9, this.fra(0.25, 0.45), U) }
    while (this.j < L.length && u > L[this.j].b - 0.04) { const p = L[this.j++], ora = this.t, ultimo = this.j === L.length; if (this.a() < 0.55) this.sbatte(this.fra(0.05, 0.25))
      if (!ultimo && ora - this.sentito < 1.1) continue; this.sentito = ora
      const n = p.tinta ?? ((S.rabbia ?? 0) > 0.4 ? 'rabbia' : (S.triste ?? 0) > 0.4 ? 'triste' : (S.sopracciglia ?? 0) > 0.1 ? 'ironia' : (S.sorriso ?? 0) > 0.4 ? 'sorriso' : p.tono === 'domanda' ? 'domanda' : p.tono === 'grido' ? 'stupore' : null)
      if (n) this.reagisci(n, p.tinta || ultimo ? 1 : 0.7, this.fra(0.18, 0.42), U); else if (this.a() < 0.4) this.colpo('attenzione', 0.8, this.fra(0.8, 1.6), 0.2) }
  }
  /** La reazione dipende da chi sei: c'è chi ride con te e chi alza un sopracciglio. */
  reagisci(cosa, x, fra, U) {
    const io = this.io, r = this.a(), D = this.fra(1.3, 2.4), pronto = (nome, k, dura = D) => { this.colpo(nome, x * k, dura, fra); this.out.reazione = nome }
    if ((U.rabbia ?? 0) > 0.4) return cosa === 'sorriso' || cosa === 'ironia' ? pronto('fastidio', 1) : pronto('rabbia', 0.7) // chi è già arrabbiato non si fa intenerire
    if (cosa === 'sorriso') return r < io.caldo ? pronto('sorriso', 0.7 + 0.45 * io.caldo) : pronto('ironia', 0.75)
    if (cosa === 'ironia') return r < Math.max(0.25, io.ironico) ? pronto('ironia', 0.95) : r < 0.75 ? pronto('fastidio', 0.55 + 0.4 * io.duro) : pronto('stupore', 0.4)
    if (cosa === 'rabbia') { if (r < io.timido) { pronto('imbarazzo', 1); this.distoglie(this.fra(7, 13) * io.lato, -8, this.fra(0.8, 1.5), fra + 0.15) } else if (r < io.timido + (1 - io.timido) * (0.35 + io.duro)) pronto('fastidio', 0.75 + 0.35 * io.duro); else pronto('stupore', 0.7, 1); return }
    if (cosa === 'triste') { if (r < 0.35 + io.caldo) pronto('pena', 0.7 + 0.4 * io.caldo, D + 0.8); else { pronto('fastidio', 0.6, 1.2); this.distoglie(-9 * io.lato, -6, 1, fra) } return }
    if (cosa === 'stupore') return pronto(r < 0.7 ? 'stupore' : 'attenzione', 0.55 + 0.25 * io.viva, 1.2)
    if (cosa === 'imbarazzo') return pronto(io.caldo > 0.55 ? 'pena' : 'ironia', 0.55)
    if (cosa === 'domanda') { pronto(r < 0.6 ? 'attenzione' : 'stupore', r < 0.6 ? 1.3 : 0.45, 1.6); if (r > 0.45) this.distoglie(this.fra(6, 12) * (r > 0.7 ? 1 : -1), this.fra(2, 7), this.fra(0.5, 0.9), fra + 0.3) } // ci pensa
  }

  /** Il respiro: da fermi sedici volte al minuto; chi ha corso, il doppio e di bocca. Chi parla prende aria nelle pause e la spende sulle parole. */
  respira(dt, parla, s, U) {
    const st = this.stanca, f = 0.26 + 0.42 * st + 0.10 * (U.rabbia ?? 0) + 0.05 * (U.stupore ?? 0); this.fase += dt * 6.2832 * f; const a = s.petto ?? Math.sin(this.fase), O = this.out
    let esce = Math.max(0, -a) * (0.35 + 0.65 * st); if (parla) { const F = s.voce?.forma; esce = F ? 0.75 * F.voce * lim(F.mascella * 1.6 + 0.25, 0, 1) : 0.35 } O.soffio = Math.max(0, a); O.fiato += (esce - O.fiato) * (1 - Math.exp(-dt * 14))
    this.aria = parla ? 0 : st * (0.10 + 0.12 * Math.max(0, a) + 0.06 * Math.max(0, -a)) // la bocca resta aperta
  }

  /** Gli occhi: non fissano mai un punto solo. Saltano fra un occhio, l'altro e la bocca di chi hanno davanti; ogni tanto scappano, e tornano. */
  guarda(dt, parla, riga, U) {
    const D = this.dito, O = this.out.occhi; if ((D.fine -= dt) <= 0) { const r = this.a(), duro = (U.rabbia ?? 0) > 0.5; D.fine = duro ? this.fra(0.9, 2.2) : this.fra(0.28, riga ? 1.0 : 1.5); D.x = duro ? this.fra(-0.4, 0.4) : r < 0.4 ? -1.9 : r < 0.8 ? 1.9 : 0; D.y = r >= 0.8 ? -2.6 : this.fra(-0.4, 0.4) }
    const V = this.via; if (V && this.t > V.fine) this.via = null; const via = V && this.t >= V.da && this.t <= V.fine, x = via ? V.x : D.x, y = (via ? V.y : D.y) - this.p.giu, k = 1 - Math.exp(-dt * 42) // un salto dell'occhio dura tre centesimi
    O.x += (x - O.x) * k; O.y += (y - O.y) * k
    this.batte -= dt * (1 + 0.5 * this.gelo - 0.35 * lim(U.rabbia ?? 0, 0, 1)); if (this.batte < 0) { this.sbatte(0, (U.triste ?? 0) > 0.4 || this.stanca > 0.6); this.batte = this.fra(1.8, 5.2); if (this.a() < 0.14) this.doppio = this.t + 0.32 } if (this.doppio && this.t > this.doppio) { this.doppio = 0; this.chiude = this.t; this.largo = 0.13 }
  }
  scrivi(dt, parla, s) {
    const P = this.p, W = this.out.w, X = this.out.x, u = this.chiude === undefined ? 9 : (this.t - this.chiude) / this.largo, ciglia = u < 0 || u > 1.6 ? 0 : u < 0.42 ? liscio(0, 0.42, u) : 1 - liscio(0.6, 1.6, u) // scende in fretta, risale piano
    const trema = this.gelo > 0.45 && !parla ? (this.gelo - 0.45) * 0.10 * Math.max(0, Math.sin(this.t * 0.7 + this.io.lato)) * (0.5 + 0.5 * Math.sin(this.t * 57)) : 0 // i denti che battono, a tratti
    W[APRI] = Math.max(0, P.apri * (parla ? 0 : 1) + this.aria + trema); W[STRETTA] = P.stretta; W[SORRISO] = P.sorriso; W[BRONCIO] = P.broncio * (parla ? 0.55 : 1); W[SOPRACCIGLIA] = Math.max(0, P.sopracciglia); W[RABBIA] = P.rabbia
    W[PALPEBRE] = lim(Math.max(P.palpebre - this.out.occhi.y * 0.012, ciglia), -0.1, 1); if (s.ride) W[APRI] = 0.3 + 0.14 * Math.sin(this.t * 17)
    X.mezzo = P.mezzo; X.socchiude = lim(P.socchiude, 0, 1) * (1 - ciglia); X.interne = P.interne
    this.out.cenno.su = -0.25 * P.giu; this.out.cenno.lato = 2.2 * P.mezzo * this.io.lato; return this.out
  }
}
