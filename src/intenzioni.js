// Che cosa vuole ognuno alla festa e in rifugio. Un'intenzione dura (segue il discorso, beve, aspetta, cerca qualcuno, balla, riprende fiato), e i gesti nascono da lei:
// partono quando servono, durano ogni volta un po' diverso, poi c'è una pausa vera, e nessuno rifà subito quello che ha appena fatto.
// Chi è vicino si divide la parola: uno racconta, gli altri lo guardano, annuiscono, ridono della battuta ognuno col suo ritardo.
// Qui si decide soltanto, e di rado: le pose restano in movimenti.js, gesto-sorso.js e gesto-tavola.js. Chi non ha una mente (paese, sentieri, prove) si muove come prima.
import { B, liscio } from './movimenti.js'

const TAU = Math.PI * 2, frac = (x) => x - Math.floor(x), caso = (n) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453), lerp = (a, b, k) => a + (b - a) * k
const angolo = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export class Mente {
  constructor(seme) { this.seme = seme; this.k = 0; this.giri = {}; this.vuole = ''; this.fine = 0; this.fatti = ['', '', '']; this.voce = 0; this.rido = 0; this.cenno = 0; this.su = null; this.occhio = 0; this.fase = .75; this.fiato = .5 + .5 * caso(seme * 2.2); this.brio = 1; this.passo = 1; this.figura = ''; this.frase = -1e9; this.tra = 1; this.quanto = 1; this.T0 = new Float32Array(57); this.ultima = new Float32Array(57); /* la posa del quadro prima */ this.gesto = { n: seme % 5, da: 0, a: 0, pausa: caso(seme * 3.9) * 2 }; this.chi = null; this.vispo = caso(seme * 5.7); this.t = -1; this.poi = 0; this.conta = 0; this.vicini = null; this.con = null; this.chiamato = 0; this.quanto_ = 0; this.zitto = false; this.battuta = -99; this.rideFra = 99; this.ridePer = 1; this.rideForte = 1; this.cambia = 0; this.scelto = null; this.svaga = 0; this.guardaVia = false; this.gira_ = 0; this.boccone = false; this.posto = 0; this.lato = -1; this.qdj = -1; this.batte = false; this.foto = null; this.libera = false }
  /** Un numero a caso, sempre suo: la stessa persona fa la stessa serata. */
  dado(a = 0, b = 1) { return a + (b - a) * caso(++this.k * 1.37 + this.seme * 3.11) }
  /** Un gesto che torna, ma non a orologio. Va da 0 a x in x·p secondi (ogni volta un po' diversi), poi resta a x fra da e a secondi. */
  giro(nome, t, p, x, da, a) {
    let e = this.giri[nome]; if (!e || t < e.da - 90) e = this.giri[nome] = { da: t + this.dado(0, a), dura: x * p * this.dado(.9, 1.3), n: 0 }
    if (t < e.da) return x; const u = (t - e.da) / e.dura; if (u < 1) return u * x
    e.n++; e.da = t + da + (a - da) * this.dado() * this.dado(.3, 1); e.dura = x * p * this.dado(.9, 1.35); return x
  }
  inCorso(nome, t) { const e = this.giri[nome]; return !!e && t >= e.da && t < e.da + e.dura }
  presto(nome, t, fra = .3) { const e = this.giri[nome]; if (e && e.da > t + fra) e.da = t + fra }
  /** Sceglie fra [nome, peso], mai una delle ultime cose fatte se ce n'è un'altra. */
  scegli(L) { let s = 0; const F = this.fatti; for (const q of L) s += F.includes(q[0]) ? q[1] * .06 : q[1]; let r = this.dado(0, s); for (const q of L) { r -= F.includes(q[0]) ? q[1] * .06 : q[1]; if (r <= 0) return q[0] } return L[L.length - 1][0] }
  ricorda(n) { const F = this.fatti; F[2] = F[1]; F[1] = F[0]; F[0] = n }
  /** Da adesso la posa cambia: la vecchia sfuma nella nuova, prima gli occhi, poi la testa, il busto, il bacino e le mani. */
  svolta(c, dura = 1.3) { if (c.nuovo) return; this.T0.set(this.ultima); this.tra = 0; this.quanto = dura }
  /** La figura di questa frase di ballo: del suo stile, non quella di prima e non quella che sta facendo un vicino. */
  figuraNuova(c, b, coro) {
    if (b < this.frase && b > this.frase - 40) return this.figura; const S = STILI[c.seme % STILI.length], forte = this.vuole === 'balla' || this.vuole === 'canta'
    let n = '', meglio = -1; for (const k of S) { let v = this.dado() * (k === this.figura ? .1 : 1) * (k === 'molle' ? forte ? .5 : 2.6 : forte ? 1 : .35) * (coro && (k === 'alCielo' || k === 'pugno') ? 1.6 : 1); for (const q of this.vicini ?? []) if (q.mente?.figura === k && k !== 'molle') v *= .12; if (v > meglio) { meglio = v; n = k } }
    if (this.vuole === 'canta' && coro && this.dado() < .4) n = 'alCielo'
    this.frase = b + (this.dado() < .5 ? 8 : 12) + 4 * (this.dado() * 3 | 0) + this.dado(-.5, .5); this.passo = n === 'battimani' || n === 'pugno' || this.dado() < .7 ? .5 : 1; if (n !== this.figura) this.svolta(c, this.dado(1, 1.5)); return this.figura = n
  }
  raccorda(c, dt) {
    if (this.tra >= 1) return; const u = this.tra = Math.min(1, this.tra + dt / this.quanto), T = c.T, V = this.T0
    const occhi = liscio(0, .22, u), testa = liscio(.03, .46, u), busto = liscio(.12, .72, u), sotto = liscio(.22, .9, u), mani = liscio(.14, 1, u)
    for (let i = 0; i < 56; i++) { const k = i < 6 ? sotto : i < 9 ? busto : i < 12 ? testa : i < 40 ? mani : i < 42 ? busto : i < 49 ? occhi : i < 52 ? sotto : mani; T[i] = V[i] + (T[i] - V[i]) * k }
  }
}

// ───────── Chi sta con chi: cerchi di due–cinque persone vicine, una volta sola per gruppo
const PARLANO = new Set(['parla', 'beve', 'brinda', 'fuma', 'scalda', 'sta', 'siede', 'scigrappa']), MUTI = new Set(['dorme', 'scarponi']), SOLI = new Set(['selfie', 'dj', 'fisa', 'gioca', 'trenino', 'vassoio', 'male', 'instabile'])
function cerchi(g) {
  const L = g.gente, U = L.filter((p) => !p.d.recita && !p.d.via && PARLANO.has(p.d.fa) && !MUTI.has(p.d.fa2))
  for (const p of U) if (!p.cerchio) {
    const D = p.cerchio = { gente: [p], chi: null, prima: null, fino: 0, da: 0, rideDa: -99, n: 0, seme: p.seme }
    for (let i = 0; i < D.gente.length && D.gente.length < 5; i++) for (const q of U) if (!q.cerchio && D.gente.length < 5 && (q.d.fa === 'siede') === (p.d.fa === 'siede') && Math.hypot(q.d.x - D.gente[i].d.x, q.d.z - D.gente[i].d.z) < (p.d.fa === 'siede' ? 1.25 : 1.5)) { q.cerchio = D; D.gente.push(q) }
  }
  for (const p of L) p.vicini_ = L.filter((q) => q !== p && !q.d.via && Math.hypot(q.d.x - p.d.x, q.d.z - p.d.z) < 2.6).sort((a, b) => Math.hypot(a.d.x - p.d.x, a.d.z - p.d.z) - Math.hypot(b.d.x - p.d.x, b.d.z - p.d.z)).slice(0, 5)
}
const presente = (p) => p.rif.stato === 'festa' && !(p.saluta > 0)
/** La parola passa: battute di durata diversa, silenzi, ogni tanto una che fa ridere. */
function parola(D, t) {
  if (t < D.fino) return; const r = () => caso(++D.n * 2.71 + D.seme * 1.9)
  if (D.chi) { D.prima = D.chi; if (r() < .30) D.rideDa = t }
  D.chi = null; D.da = t
  if (D.gente.length < 2 || r() < .26) { D.fino = t + 2 + 7 * r(); return } // tacciono, guardano in giro, bevono
  let meglio = -1; for (const p of D.gente) if (presente(p) && !p.mente?.zitto) { const v = r() * (p === D.prima ? .35 : 1) * (.5 + (p.mente?.vispo ?? .5)); if (v > meglio) { meglio = v; D.chi = p } }
  const l = r(); D.fino = t + 1.8 + 11 * l * l + 1.5 * r(); D.da = t + .15 + .5 * r()
}

// ───────── Le intenzioni: [nome, peso] e quanto durano
const SEGUE = [['segue', 6], ['beve', 2], ['aspetta', 1.7], ['cerca', 1.1]], SEGUE_SECCO = [['segue', 6], ['aspetta', 2], ['cerca', 1.2]]
const BALLA = [['balla', 5], ['piano', 3.2], ['canta', 1.4]], STANCO = [['riposa', 4], ['chiacchiera', 4], ['piano', 2]], CORO = [['canta', 4], ['balla', 4], ['piano', 1]]
const CANTA = [['canta', 5], ['segue', 2.6], ['beve', 1.6], ['aspetta', .8]]
const DURA = { segue: [11, 32], beve: [5, 9], aspetta: [5, 14], cerca: [3.5, 7], balla: [13, 38], piano: [10, 26], canta: [9, 24], riposa: [6, 15], chiacchiera: [7, 18] }
/** Gli stili: ognuno ha le sue figure. */
const STILI = [['rimbalzo', 'spalle', 'alCielo', 'molle'], ['molle', 'twist', 'battimani', 'dito'], ['pugno', 'rimbalzo', 'nuoto', 'molle'], ['battimani', 'alCielo', 'spalle', 'molle'], ['molle', 'dito', 'rimbalzo', 'chitarra'], ['twist', 'spalle', 'molle', 'pugno'], ['molle', 'nuoto', 'battimani', 'testate']]

function decide(p, M, t) {
  const { d, m, gruppo: g, corpo: c } = p, fa = d.fa; let L
  if (fa === 'balla') L = !g.musica ? STANCO : M.fiato < .12 ? STANCO : m.coro ? CORO : BALLA
  else if (fa === 'siede' && m.fa === 'canta') L = m.coro && M.vuole !== 'canta' && M.dado() < .7 ? [['canta', 1]] : CANTA
  else L = m.bicchiere >= 0 && !p.senzaVetro ? SEGUE : SEGUE_SECCO
  const era = M.vuole, v = M.scegli(L), [a, b] = DURA[v]; M.vuole = v; M.fine = t + M.dado(a, b); if (v !== 'segue' && v !== 'balla') M.ricorda(v)
  if (v === era) return
  M.su = null
  if (v === 'beve') M.presto('sorso', p.t, .4)
  if (v === 'cerca') M.presto('cerca', p.t, .1)
  if (v === 'chiacchiera') { // con chi: il vicino più vicino che non sta già parlando con altri
    M.con = null; for (const q of p.vicini_ ?? []) if (presente(q) && !q.d.recita && q.d.fa === 'balla' && q.mente && (q.mente.vuole !== 'chiacchiera' || q.mente.con === p)) { M.con = q; break }
    if (!M.con) M.vuole = 'riposa'; else if (M.con.mente.vuole !== 'chiacchiera') { const q = M.con.mente; q.con = p; q.chiamato = t + M.dado(.5, 1.4); q.quanto_ = M.fine }
  }
  if (fa === 'balla' || fa === 'siede') M.svolta(c, fa === 'balla' ? M.dado(1.1, 1.7) : M.dado(.9, 1.3))
}

/** Prima del gesto: che cosa vuole adesso, chi ascolta, con che voce. t = l'ora della festa (uguale per tutti), p.t la sua. */
export function pensa(p, t, dt) {
  const { gruppo: g, corpo: c, d, m } = p; if (!g.cerchi) { g.cerchi = true; cerchi(g) }
  let M = p.mente
  if (!M) { M = p.mente = c.mente = new Mente(p.seme); M.vicini = p.vicini_; M.t = t; M.libera = !m.davanti && !SOLI.has(d.fa); M.poi = t + .07 * caso(p.seme * 6.1) }
  // si pensa dodici volte al secondo, ognuno al suo momento: le molle del corpo fanno il resto
  const G = M.gesto; if (t < M.poi) { M.fase = t < G.a ? G.n + .5 * (t - G.da) / (G.a - G.da) : G.n + .75; return }
  dt = Math.min(.25, t - M.t); if (t - M.t > 3) M.fine = 0; M.t = t; M.poi = t + .08
  if (M.chiamato && t > M.chiamato) { M.chiamato = 0; if (M.con && presente(M.con)) { M.vuole = 'chiacchiera'; M.fine = M.quanto_ + M.dado(-1.5, 1.5); M.ricorda('chiacchiera'); M.svolta(c, 1.4) } }
  if (t > M.fine && !M.inCorso('sorso', p.t)) decide(p, M, t)
  const v = M.vuole, balla = d.fa === 'balla'; let D = p.cerchio, chi = null, ridi = -99, zitto = false
  if (balla) {
    const sforzo = v === 'balla' ? .030 : v === 'canta' ? .022 : v === 'piano' ? .008 : -.075; M.fiato = Math.max(0, Math.min(1, M.fiato - sforzo * (1.25 - .5 * c.energia) * dt)) // mezzo minuto di ballo forte, poi si rallenta
    const w = v === 'balla' ? .72 + .34 * M.fiato : v === 'canta' ? .7 : .46; M.brio += (w - M.brio) * (1 - Math.exp(-dt * .9))
    if (v === 'chiacchiera' && M.con) { const q = M.con, primo = p.seme < q.seme ? p : q; D = primo.duetto ??= { gente: [], chi: null, prima: null, fino: 0, da: 0, rideDa: -99, n: 0, seme: primo.seme * 1.7 }; D.gente[0] = p; D.gente[1] = q; D.gente.length = 2; if (q.mente?.vuole !== 'chiacchiera' && !q.mente?.chiamato || !presente(q)) M.fine = Math.min(M.fine, t + .8) } else D = null
  }
  if (D && g.musica !== undefined) { parola(D, t); chi = D.chi; ridi = t - D.rideDa; zitto = v === 'aspetta' || v === 'cerca' || M.inCorso('sorso', p.t) || m.fa === 'mangia' && M.boccone }
  M.zitto = zitto
  // la voce e le mani di chi racconta
  const mio = chi === p && t > D.da && !zitto; M.voce += ((mio ? 1 : 0) - M.voce) * (1 - Math.exp(-dt * 7));
  if (t >= G.a) { if (mio && t > G.a + G.pausa && t < D.fino - .8) { G.n += 1 + (M.dado() < .4 ? 1 : 0); G.da = t; G.a = t + M.dado(2.6, 5.2); G.pausa = M.dado(.3, 4) }}
  M.fase = t < G.a ? G.n + .5 * (t - G.da) / (G.a - G.da) : G.n + .75
  // ride della battuta: chi subito, chi dopo, chi per niente
  if (D && D.rideDa !== M.battuta) { M.battuta = D.rideDa; M.rideFra = M.dado() < (D.prima === p ? .55 : .78) ? M.dado(.12, .95) : 99; M.ridePer = M.dado(1.3, 3.9); M.rideForte = M.dado(.45, 1) }
  const u = ridi - M.rideFra; M.rido = u > 0 && u < M.ridePer ? M.rideForte * liscio(0, .28, u) * (1 - liscio(M.ridePer - .9, M.ridePer, u)) : 0
  // annuisce ascoltando: una, due, tre volte, poi basta
  if (chi && chi !== p && !zitto) { const q = M.giro('cenno', t, 1, 1, 2.5, 13), n = 1 + (M.giri.cenno.n * 7 + p.seme) % 3; M.cenno = q < 1 ? Math.sin(q * n * TAU * .5) ** 2 * (1 - .5 * q) : 0 } else M.cenno = 0
  // gli occhi: di chi parla; chi parla li passa dall'uno all'altro
  let su = null; if (zitto) su = null; else if (mio) { if (t > M.cambia) { M.cambia = t + M.dado(1.4, 4.5); const L = D.gente; let q = L[M.dado(0, L.length) | 0]; if (q === p) q = L[(L.indexOf(p) + 1) % L.length]; M.scelto = q === p || M.dado() < .2 ? null : q } su = M.scelto } else if (chi) { if (t > M.svaga) { const via = M.dado() < .3; M.guardaVia = via; M.svaga = t + (via ? M.dado(.8, 3) : M.dado(3, 9)) } su = M.guardaVia ? null : chi }
  if (su !== M.su) { if (M.occhio < .04) M.su = su } // si stacca da uno prima di guardare l'altro
  M.occhio = M.su ? M.occhio + ((su && su === M.su ? .92 : 0) - M.occhio) * (1 - Math.exp(-dt * (su === M.su ? 4 : 9))) : 0
  // i piedi per ultimi: chi parla a lungo con uno si gira verso di lui
  if (v === 'chiacchiera' && M.con) { if (!M.gira_) M.gira_ = t; if (t - M.gira_ > .55) { const q = M.con.corpo, a = Math.atan2(q.x - c.x, q.z - c.z); c.giroVoluto = c.giro + angolo(a - c.giro) * .8 } } else if (balla && M.gira_) { M.gira_ = 0; c.giroVoluto = (d.giro ?? 0) + M.dado(-.5, .5) }
}
/** Che cosa fa davvero in questo momento chi ha il posto da ballerino, da cantante a tavola, da brindisi. */
export function adesso(p, fa) {
  const M = p.mente, v = M.vuole
  if (fa === 'balla') return v === 'riposa' ? p.m.bicchiere >= 0 ? 'beve' : 'sta' : v === 'chiacchiera' ? 'parla' : 'balla'
  if (fa === 'brinda') return p.m.fase < 1 ? 'brinda' : 'parla'
  if (fa === 'siede') p.m.ora = p.m.fa === 'canta' && v !== 'canta' ? 'parla' : null
  return fa
}
/** Dopo il gesto: sguardo, cenni, il passaggio morbido. */
export function rifinisci(p, dt) {
  const M = p.mente, c = p.corpo, T = c.T, fa = p.d.fa, libera = M.libera && !(fa === 'siede' && M.boccone) && !(fa === 'balla' && p.fa_ === 'balla') && !(p.m.bicchiere >= 0 && M.inCorso('sorso', p.t))
  c.calmo = true // polsi e gomiti di chi è a una festa, non di chi si ripara
  if (libera) {
    if (M.occhio > .02 && M.su) { const q = M.su.corpo; c.guarda(q.x, q.y + (q.siede ? 1.18 : 1.6) * q.k, q.z, M.occhio * (1 - .5 * M.rido)) }
    if (M.vuole === 'cerca') { const u = M.giro('cerca', p.t, 5.5, 1, 30, 60); if (u < 1) { const e = liscio(0, .12, u) * (1 - liscio(.88, 1, u)), n = M.giri.cerca.n, s = (n + p.seme) & 1 ? 1 : -1, y = s * (liscio(.02, .22, u) * 46 - liscio(.42, .66, u) * (62 + 30 * caso(n + M.seme))); T[B.ty] = lerp(T[B.ty], y, e); T[B.gx] = lerp(T[B.gx], y * .3, e); T[B.sy] += y * .22 * e; T[B.tx] -= 5 * e; T[B.spL] += 2 * e } }
    T[B.tx] += 7 * M.cenno; T[B.sx] += 1.2 * M.cenno
  }
  M.raccorda(c, dt)
}

// ───────── Le cose che si fanno insieme davvero: i brindisi e lo sci dei bicchierini
/** Fase 0..1 di un rito ogni tanto, 1 quando non c'è. S tiene la memoria, k quale. */
export function rito(S, k, t, dura, da, a) {
  const R = S.riti ??= {}, e = R[k] ??= { da: t + a * .5 * caso(k.length * 7 + k.charCodeAt(k.length - 1)), n: 0 }; if (t < e.da) return 1; const u = (t - e.da) / dura; if (u < 1) return u
  e.n++; e.da = t + da + (a - da) * caso(e.n * 3.7 + k.charCodeAt(k.length - 1)); return 1
}
