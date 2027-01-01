// I trick dei salti grandi: prima del ciglio si vede cosa fare, in volo lo fai davvero, e se manca si cade.
import { cadi } from './caduta.js'
import { TRICK_TAVOLA } from './trick-tavola.js'
import { direzione, passoLeva, spazioVolo } from './trick-leva.js'
import { corpoDi, dolce as liscio, gestoSci } from './volo-corpo.js'
import { presaSci } from './presa-volo.js'

// La figurina: braccia e gambe in coordinate del disegno (testa in alto, centro x = 60).
const FERMA = { bs: 'M60 46 L45 62 L42 78', bd: 'M60 46 L75 62 L78 78', gs: 'M60 78 L50 98 L48 118', gd: 'M60 78 L70 98 L72 118' }
/** Una mano che si vede vale per dov'è; se è uscita dall'inquadratura vale solo se il gomito dice che il braccio è su. */
const su = (h) => (h.nota === false ? h.alzato : h.alta > 1.48), nota = (h, m) => h.nota !== false || h.alzato || (m.fianco && h.v <= 0.5) // di fianco il braccio lontano è sempre un po' nascosto
export const TRICK = [
  { id: 'stella', nome: 'STELLA', come: 'Braccia larghe',
    ok: (m) => m.manoS.larga > 0.55 && m.manoD.larga > 0.55 && m.manoS.alta > 0.7 && m.manoD.alta > 0.7,
    figura: { bs: 'M60 46 L38 42 L16 36', bd: 'M60 46 L82 42 L104 36', gs: 'M60 78 L38 92 L22 112', gd: 'M60 78 L82 92 L98 112' },
    posa: { base: 1.55, braccia: { sopraS: [-1, 0.15, 0], sottoS: [-1, 0.25, 0], sopraD: [1, 0.15, 0], sottoD: [1, 0.25, 0] } },
    volo: { piega: 12, bustoAvanti: 2, apre: 0.9, testaS: 10 }, tira: { piega: -6, bustoAvanti: -12, beccheggio: 6, apre: 0.1 } }, // volo: quello che fa solo lo sciatore sullo schermo
  { id: 'razzo', nome: 'RAZZO', come: 'Mani al cielo',
    ok: (m) => su(m.manoS) && su(m.manoD),
    figura: { bs: 'M60 46 L48 28 L46 8', bd: 'M60 46 L72 28 L74 8', gs: 'M60 78 L54 98 L53 118', gd: 'M60 78 L66 98 L67 118' },
    posa: { piega: 8, bustoAvanti: 6, braccia: { sopraS: [-0.25, 0.97, 0.05], sottoS: [-0.05, 1, 0], sopraD: [0.25, 0.97, 0.05], sottoD: [0.05, 1, 0] } },
    volo: { base: 0.62, piega: 24, raccolta: 0, bustoAvanti: 0, beccheggio: 4, testaS: 18 }, tira: { piega: -8, bustoAvanti: -12, beccheggio: 9, testaS: 8 } },
  { id: 'grab', nome: 'GRAB', come: 'Tocca le ginocchia',
    ok: (m) => Math.max(m.manoS.basso, m.manoD.basso) < 0.45 && (m.piegaS + m.piegaD) / 2 > 25,
    figura: { bs: 'M60 56 L46 76 L48 96', bd: 'M60 56 L74 76 L72 96', gs: 'M60 82 L40 92 L48 116', gd: 'M60 82 L80 92 L72 116' },
    posa: { piega: 92, bustoAvanti: 54, braccia: { sopraS: [-0.12, -0.95, 0.15], sottoS: [0.3, -0.95, 0.12], sopraD: [0.12, -0.95, 0.15], sottoD: [-0.3, -0.95, 0.12] } },
    volo: { piega: 88, raccolta: 1, bustoAvanti: 54, presa: 1, rollio: 8, giroSpalle: 12, testaS: 12, alzaD: 0.08, alta: [[-0.86, 0.3, 0.05], [-0.62, 0.72, 0.2]] }, tira: { rollio: 8, giroSpalle: 8, alzaD: 0.08, testaG: 14 } },
  { id: 'aereo', nome: 'AEREO', come: 'Un braccio su, uno giù',
    ok: (m) => Math.abs(m.manoS.alta - m.manoD.alta) > 0.9 && Math.max(m.manoS.alta, m.manoD.alta) > 1.05,
    figura: { bs: 'M60 46 L48 30 L40 10', bd: 'M60 46 L80 58 L98 72', gs: 'M60 78 L48 96 L40 116', gd: 'M60 78 L72 96 L80 116' },
    posa: { base: 1.25, braccia: { sopraS: [-0.55, 0.8, 0.12], sottoS: [-0.12, 0.95, 0.3], sopraD: [0.75, -0.62, -0.18], sottoD: [0.62, -0.68, 0.38] } },
    volo: { piega: 34, bustoAvanti: 10, apre: 0.3, rollio: 13, testaS: 6, passi: [0.16, -0.16] }, tira: { rollio: 9, passi: [0.08, -0.08], giroSpalle: 10, testaG: -12 } },
  { id: 'giro', nome: '360', come: 'Braccia tutte da un lato', gira: true,
    ok: (m) => Math.abs(m.giroSpalle) > 26,
    figura: { bs: 'M60 46 L80 50 L100 44', bd: 'M60 46 L82 60 L102 56', gs: 'M60 78 L52 98 L50 118', gd: 'M60 78 L68 98 L70 118' },
    posa: { braccia: { sopraS: [0.3, -0.3, 0.9], sottoS: [1, 0.05, 0.3], sopraD: [0.9, -0.3, 0.3], sottoD: [0.7, 0.1, 0.7] } },
    volo: { piega: 66, raccolta: 0.55, bustoAvanti: 20 } },
]

const disegno = (t) => {
  const tratto = (k) => `<path d="${FERMA[k]}"><animate attributeName="d" dur="0.9s" repeatCount="indefinite" values="${FERMA[k]};${t.figura[k]};${t.figura[k]}" keyTimes="0;0.4;1"/></path>`
  const chino = t.id === 'grab' || t.presa, testa = chino ? 40 : 30, busto = chino ? 'M60 52 L62 82' : 'M60 41 L60 78'
  return `<svg viewBox="0 0 120 134" aria-hidden="true"><circle cx="60" cy="${testa}" r="11"/><path d="${busto}"/>${['bs', 'bd', 'gs', 'gd'].map(tratto).join('')}<path class="sci" d="M14 126 L106 126"/></svg>`
}

export class Trick {
  constructor({ carta, targhetta, combo = null }) { this.combo = combo; this.lento = 1; this.carta = carta; this.targhetta = targhetta; this.ora = null; this.ultimo = null; this.pausa = 0 }

  togli(d) { this.ora = null; this.combo?.via(); if (d) d.trick = null; this.carta.classList.remove('su'); this.targhetta.classList.remove('su', 'ok') }

  /** La carta del trick che sta per venire; con le levette dice dove spingerle. */
  mostra(t, leva = false) {
    const D = leva && direzione(t), a = D && (Math.hypot(...D) ? Math.atan2(D[0], D[1]) * 57.3 : null)
    this.carta.innerHTML = `${disegno(t)}<b>${t.nome}</b><small>${leva ? `${this.segno?.('trick') ?? ''}${a === null ? '' : `<svg class="ico" style="rotate:${a}deg"><use href="#i-freccia"/></svg>`}` : t.come}</small>`; this.carta.classList.add('su')
  }
  scrivi(testo) { this.targhetta.textContent = testo; this.targhetta.classList.add('su', 'ok') }

  /** avanti: metri al ciglio del prossimo salto grande, o null. Restituisce l'evento di questo istante. */
  passo(dt, d, m, avanti, prova = false) {
    if (d.tuffo) { if (this.ora || d.trick) this.togli(d); this.lento = 1; return null } // giù da un precipizio non si fanno figure: src/tuffo.js
    const lista = d.attrezzo === 'tavola' ? TRICK_TAVOLA : TRICK; if (m?.leva) return passoLeva(this, dt, d, m, avanti, lista) // src/trick-leva.js
    const T = this.ora
    this.pausa = Math.max(0, this.pausa - dt)
    if (d.caduta) {
      if (T?.t.gira && T.fatto) d.giroResto = residuo(T) * (1 - liscio(0, .22, T.giu))
      if (T) this.togli(d)
      return null
    }
    if (!T) {
      if (avanti === null || this.pausa > 0 || d.aria || avanti > d.v * 1.8 || avanti < d.v * 0.6) return null
      const scelta = lista.filter((q) => q !== this.ultimo), t = this.ultimo = scelta[Math.random() * scelta.length | 0]
      this.ora = d.trick = { t, fase: 'annuncio', da: 0, buono: 0, visto: 0, fatto: false, aria: 0, giu: 0 }
      this.mostra(t)
      return { tipo: 'annuncio', t }
    }
    T.da += dt
    const vede = prova || (m && (m.visto ?? 1) > 0.5 && m.manoS && nota(m.manoS, m) && nota(m.manoD, m)) // mani che non si vedono: né riuscito né mancato; nella dimostrazione riesce sempre
    // Per dire "mancato", e farti cadere, le mani vanno viste bene: credute a metà (sopra il bordo, dietro il corpo) non provano niente.
    const certo = vede && (prova || m.fianco || [m.manoS, m.manoD].every((h) => h.alzato || (h.v ?? 1) > 0.7))
    if (certo && T.fase !== 'annuncio') T.visto += dt
    if (T.fase === 'annuncio') {
      if (d.aria && avanti !== null && avanti < 3) { T.fase = 'aria'; this.carta.classList.remove('su'); this.targhetta.textContent = `${T.t.nome} · ${T.t.come}`; this.targhetta.classList.add('su') }
      else if (T.da > 4 || (T.da > 0.4 && avanti === null)) { this.togli(d); return null } // hai girato al largo
      return null
    }
    // in volo, e un attimo dopo aver toccato
    if (vede && (prova || T.t.ok(m))) T.buono += dt; else if (certo) T.buono = Math.max(0, T.buono - dt * 0.5)
    if (!T.fatto && T.buono > 0.14) { T.fatto = true; this.targhetta.textContent = `${T.t.nome} ✓`; this.targhetta.classList.add('ok') }
    if (d.aria) {
      T.aria += dt; T.giu = 0
      spazioVolo(T, d, dt)
      if (T.t.gira && T.fatto) {
        // Il 360 inizia al riconoscimento del gesto. Se cambia la stima
        // dell'atterraggio, ridistribuisci solo la parte ancora da fare.
        const resta = Math.max(.08, (T.rientra ? .22 : T.tocca ?? (T.durata ?? 1) - T.aria) - .08)
        const fase = T.faseGiro ?? 0
        T.faseGiro = Math.min(1, fase + Math.min(dt * 1.8, (1 - fase) * dt / resta))
      }
      return null
    }
    if (!T.giu && T.t.gira && T.fatto) T.resto = residuo(T)
    if ((T.giu += dt) < 0.22) return null
    const esito = T.fatto ? { tipo: 'fatto', t: T.t } : T.aria < 0.3 || T.visto < 0.2 ? null : { tipo: 'mancato', t: T.t }
    this.togli(d); this.pausa = 2.5
    if (esito?.tipo === 'mancato') cadi(d, 'trick')
    return esito
  }
}

const dolce = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
/** La posa dello sciatore durante un trick: si vedono le tue braccia vere, e quando riesce la figura si fa piena.
 *  Poco prima di toccare la neve la figura si chiude e le gambe tornano sotto, pronte ad assorbire. */
export function posaTrick(p, tua, T, d = null) {
  if (!d) return posaFigura(p, tua, T)
  const C = corpoDi(d), R = C.R, dt = p.tempo === undefined || C.ora === undefined ? 1 / 60 : Math.min(0.05, Math.max(0, p.tempo - C.ora)); C.ora = p.tempo
  R.passo(d, T, p, dt); if (d.caduta && R.k <= 0) return p
  const io = tua.leva || T?.libera, mira = d.caduta ? p : posaFigura(io ? gestoSci(p, R, T) : p, tua, T), out = C.passo(p, mira, dt)
  return presaSci(out, C, d.caduta ? 0 : mira.presa?.[1] ?? 0, dt) // src/presa-volo.js: la mano sulla lamina
}
function posaFigura(p, tua, T) {
  if (!T || T.fase === 'annuncio') return p
  if (T.libera) return posaLibera(p, tua, T)
  T.tocca = p.tocca
  T.durata = T.giu ? T.durata : Math.max(T.durata ?? 0, T.aria + (p.tocca ?? 0.5))
  const chiude = Math.min(T.spazio ?? 1, p.tocca === undefined ? 1 : dolce(p.tocca / 0.26))
  const k = T.fatto ? dolce((T.aria - (T.presaT ?? 0.02)) / (T.libera ? 0.16 : 0.24)) * (T.giu ? Math.max(0, 1 - T.giu / 0.2) : 1) * chiude : 0, V = { ...T.t.posa, ...T.t.volo }
  const out = { ...p, braccia: tua.braccia ?? p.braccia }
  if (k <= 0) return out
  for (const q of ['piega', 'bustoAvanti', 'base', 'apre', 'raccolta', 'rollio', 'beccheggio', 'giroSpalle', 'testaS']) if (V[q] !== undefined) { const da = out[q] ?? (q === 'base' ? 1 : 0); out[q] = da + (V[q] - da) * k }
  if (V.presa) out.presa = [0, dolce((k - 0.25) / 0.75)]
  const giro = T.t.gira ? avvita(T) : 0 // nel 360 le braccia si caricano da un lato, si chiudono al petto mentre giri e si riaprono per fermarti
  out.braccia = Object.fromEntries(Object.entries(out.braccia).map(([n, v]) => {
    let mira = V.braccia[n]
    if (V.presa && n.endsWith('S')) mira = V.alta[n.startsWith('sopra') ? 0 : 1] // la mano libera resta larga e alta, per l'equilibrio
    if (T.t.gira) { const f = n.endsWith('S') ? -1 : 1, chiuso = n.startsWith('sopra') ? [f * 0.35, -0.8, 0.5] : [-f * 0.75, 0.35, 0.55], c = Math.sin(Math.PI * Math.min(1, giro * 1.15)) ** 0.7; mira = mira.map((q, i) => q + (chiuso[i] - q) * c) }
    const w = v.map((q, i) => q + (mira[i] - q) * k), l = Math.hypot(...w) || 1; return [n, w.map((q) => q / l)] }))
  if (T.t.gira) { out.testaG = (out.testaG ?? 0) + 48 * Math.sin(Math.PI * giro) * k; out.giroSpalle = (out.giroSpalle ?? 0) - (26 * Math.sin(Math.PI * Math.min(1, giro * 1.6)) * (giro < 0.625 ? 1 : 0)) * k } // la testa gira per prima e cerca l'atterraggio
  return out
}

/** Con le levette: la figura di adesso sfuma da quella di prima, e ogni tasto sbagliato ti sbilancia. */
function posaLibera(p, tua, T) {
  let out = p; for (const F of T.figure ?? []) if (F.k > 0.01) out = figura(out, tua, F.t, dolce(F.k) * (T.giu ? 0 : p.tocca === undefined ? 1 : dolce((p.tocca - 0.1) / 0.24)), liscio(0.12, 0.7, F.eta ?? 0))
  const w = Math.min(1, T.sbanda ?? 0); if (w < 0.02) return out
  const a = T.aria * 13, B = out.braccia ?? tua.braccia; out = { ...out, rollio: (out.rollio ?? 0) + (T.latoS ?? 1) * 26 * w + 7 * w * Math.sin(a * 0.7), beccheggio: (out.beccheggio ?? 0) - 12 * w, piega: (out.piega ?? 45) * (1 - 0.35 * w), bustoAvanti: (out.bustoAvanti ?? 30) * (1 - 0.6 * w), testaS: (out.testaS ?? 0) - 14 * w }
  if (B) out.braccia = Object.fromEntries(Object.entries(B).map(([n, v]) => { const f = n.endsWith('S') ? -1 : 1, s = a + (f > 0 ? 1.4 : 0), m = n.startsWith('sopra') ? [f * 0.85, 0.55 * Math.sin(s), 0.55 * Math.cos(s)] : [f * 0.7, 0.35 + 0.5 * Math.sin(s - 0.7), 0.5 * Math.cos(s - 0.7)], q = v.map((x, i) => x + (m[i] - x) * w), l = Math.hypot(...q) || 1; return [n, q.map((x) => x / l)] })) // mulina le braccia per restare dritto
  return out
}
function figura(p, tua, t, k, tiro = 0) {
  const V = { ...t.posa, ...t.volo }, out = { ...p, braccia: { ...(p.braccia ?? tua.braccia) } }
  for (const q of ['piega', 'bustoAvanti', 'base', 'apre', 'raccolta', 'rollio', 'beccheggio', 'giroSpalle', 'testaS']) if (V[q] !== undefined) { const da = out[q] ?? (q === 'base' ? 1 : 0); out[q] = da + (V[q] - da) * k }
  for (const q of ['alzaD', 'testaG']) if (V[q] !== undefined) out[q] = (out[q] ?? 0) + (V[q] - (out[q] ?? 0)) * k
  if (V.passi) out.passi = V.passi.map((v, i) => { const da = out.passi?.[i] ?? 0; return da + (v - da) * k })
  if (t.tira && tiro > 0) for (const q in t.tira) { const v = t.tira[q]; if (q === 'passi') out.passi = out.passi.map((z, i) => z + v[i] * k * tiro); else out[q] = (out[q] ?? 0) + v * k * tiro } // tenuta: la figura si tira ancora, non resta ferma
  if (V.presa) out.presa = [0, Math.max(p.presa?.[1] ?? 0, dolce((k - 0.25) / 0.75))]
  if (V.braccia) for (const n in out.braccia) { const m = V.presa && n.endsWith('S') && V.alta ? V.alta[n.startsWith('sopra') ? 0 : 1] : V.braccia[n]; if (!m) continue; const w = out.braccia[n].map((q, i) => q + (m[i] - q) * k), l = Math.hypot(...w) || 1; out.braccia[n] = w.map((q) => q / l) }
  return out
}

/** Quanto del giro è fatto (0..1): parte deciso, finisce un attimo prima di toccare. */
const avvita = (T) => { const k = T.faseGiro ?? Math.min(1, Math.max(0, T.aria / Math.max(0.5, (T.durata ?? 0.8) - 0.1))); return k * k * (3 - 2 * k) * 0.55 + (1 - (1 - k) ** 1.6) * 0.45 }

const residuo = (T) => {
  const g = avvita(T)
  return (g - Math.round(g)) * Math.PI * 2
}

/** Il 360: un giro intero mentre sei in aria, se l'hai fatto. */
export function giraTrick(gruppo, T, d = null) {
  const C = d?.caduta; if (C && d.giroResto) { const a = d.giroResto * (1 - liscio(0, 0.45, C.t)); gruppo.rotateY(-a); gruppo.updateMatrixWorld(); if (C.t > 0.45) d.giroResto = 0; return } // caduto a metà giro: il corpo finisce di girare a terra
  if (T?.libera) {
    const angolo = T.angolo + (T.residuo ?? 0) * (1 - liscio(0, .18, T.aria + T.giu))
    if (angolo) { gruppo.rotateY(-angolo); gruppo.updateMatrixWorld() }
    return
  }
  if (!T?.t.gira || !T.fatto) return
  const angolo = T.giu ? (T.resto ?? 0) * (1 - liscio(0, .22, T.giu)) : avvita(T) * Math.PI * 2
  gruppo.rotateY(-angolo); gruppo.updateMatrixWorld()
}
