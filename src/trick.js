// I trick dei salti grandi: prima del ciglio si vede cosa fare, in volo lo fai davvero, e se manca si cade.
import { cadi } from './caduta.js'

// La figurina: braccia e gambe in coordinate del disegno (testa in alto, centro x = 60).
const FERMA = { bs: 'M60 46 L45 62 L42 78', bd: 'M60 46 L75 62 L78 78', gs: 'M60 78 L50 98 L48 118', gd: 'M60 78 L70 98 L72 118' }
export const TRICK = [
  { id: 'stella', nome: 'STELLA', come: 'Braccia larghe',
    ok: (m) => m.manoS.larga > 0.55 && m.manoD.larga > 0.55 && m.manoS.alta > 0.7 && m.manoD.alta > 0.7,
    figura: { bs: 'M60 46 L38 42 L16 36', bd: 'M60 46 L82 42 L104 36', gs: 'M60 78 L38 92 L22 112', gd: 'M60 78 L82 92 L98 112' },
    posa: { base: 1.55, braccia: { sopraS: [-1, 0.15, 0], sottoS: [-1, 0.25, 0], sopraD: [1, 0.15, 0], sottoD: [1, 0.25, 0] } } },
  { id: 'razzo', nome: 'RAZZO', come: 'Mani al cielo',
    ok: (m) => m.manoS.alta > 1.35 && m.manoD.alta > 1.35,
    figura: { bs: 'M60 46 L48 28 L46 8', bd: 'M60 46 L72 28 L74 8', gs: 'M60 78 L54 98 L53 118', gd: 'M60 78 L66 98 L67 118' },
    posa: { piega: 8, bustoAvanti: 6, braccia: { sopraS: [-0.25, 0.97, 0.05], sottoS: [-0.05, 1, 0], sopraD: [0.25, 0.97, 0.05], sottoD: [0.05, 1, 0] } } },
  { id: 'grab', nome: 'GRAB', come: 'Tocca le ginocchia',
    ok: (m) => Math.max(m.manoS.basso, m.manoD.basso) < 0.45 && (m.piegaS + m.piegaD) / 2 > 25,
    figura: { bs: 'M60 56 L46 76 L48 96', bd: 'M60 56 L74 76 L72 96', gs: 'M60 82 L40 92 L48 116', gd: 'M60 82 L80 92 L72 116' },
    posa: { piega: 92, bustoAvanti: 46, braccia: { sopraS: [-0.2, -0.75, 0.62], sottoS: [0, -0.95, 0.3], sopraD: [0.2, -0.75, 0.62], sottoD: [0, -0.95, 0.3] } } },
  { id: 'aereo', nome: 'AEREO', come: 'Un braccio su, uno giù',
    ok: (m) => Math.abs(m.manoS.alta - m.manoD.alta) > 0.9 && Math.max(m.manoS.alta, m.manoD.alta) > 1.05,
    figura: { bs: 'M60 46 L48 30 L40 10', bd: 'M60 46 L80 58 L98 72', gs: 'M60 78 L48 96 L40 116', gd: 'M60 78 L72 96 L80 116' },
    posa: { base: 1.25, braccia: { sopraS: [-0.45, 0.89, 0], sottoS: [-0.3, 0.95, 0], sopraD: [0.75, -0.66, 0], sottoD: [0.75, -0.66, 0] } } },
  { id: 'giro', nome: '360', come: 'Braccia tutte da un lato', gira: true,
    ok: (m) => Math.abs(m.giroSpalle) > 26,
    figura: { bs: 'M60 46 L80 50 L100 44', bd: 'M60 46 L82 60 L102 56', gs: 'M60 78 L52 98 L50 118', gd: 'M60 78 L68 98 L70 118' },
    posa: { braccia: { sopraS: [0.3, -0.3, 0.9], sottoS: [1, 0.05, 0.3], sopraD: [0.9, -0.3, 0.3], sottoD: [0.7, 0.1, 0.7] } } },
]

const disegno = (t) => {
  const tratto = (k) => `<path d="${FERMA[k]}"><animate attributeName="d" dur="0.9s" repeatCount="indefinite" values="${FERMA[k]};${t.figura[k]};${t.figura[k]}" keyTimes="0;0.4;1"/></path>`
  const testa = t.id === 'grab' ? 40 : 30, busto = t.id === 'grab' ? 'M60 52 L60 82' : 'M60 41 L60 78'
  return `<svg viewBox="0 0 120 134" aria-hidden="true"><circle cx="60" cy="${testa}" r="11"/><path d="${busto}"/>${['bs', 'bd', 'gs', 'gd'].map(tratto).join('')}<path class="sci" d="M14 126 L106 126"/></svg>`
}

export class Trick {
  constructor({ carta, targhetta }) { this.carta = carta; this.targhetta = targhetta; this.ora = null; this.ultimo = null; this.pausa = 0 }

  togli(d) { this.ora = null; if (d) d.trick = null; this.carta.classList.remove('su'); this.targhetta.classList.remove('su', 'ok') }

  /** avanti: metri al ciglio del prossimo salto grande, o null. Restituisce l'evento di questo istante. */
  passo(dt, d, m, avanti, prova = false) {
    const T = this.ora
    this.pausa = Math.max(0, this.pausa - dt)
    if (d.caduta) { if (T) this.togli(d); return null }
    if (!T) {
      if (avanti === null || this.pausa > 0 || d.aria || avanti > d.v * 1.8 || avanti < d.v * 0.6) return null
      const scelta = TRICK.filter((q) => q !== this.ultimo), t = this.ultimo = scelta[Math.random() * scelta.length | 0]
      this.ora = d.trick = { t, fase: 'annuncio', da: 0, buono: 0, visto: 0, fatto: false, aria: 0, giu: 0 }
      this.carta.innerHTML = `${disegno(t)}<b>${t.nome}</b><small>${t.come}</small>`; this.carta.classList.add('su')
      return { tipo: 'annuncio', t }
    }
    T.da += dt
    const vede = prova || (m && (m.visto ?? 1) > 0.5 && m.manoS) // nella dimostrazione riesce sempre
    if (vede && T.fase !== 'annuncio') T.visto += dt
    if (T.fase === 'annuncio') {
      if (d.aria && avanti !== null && avanti < 3) { T.fase = 'aria'; this.carta.classList.remove('su'); this.targhetta.textContent = `${T.t.nome} · ${T.t.come}`; this.targhetta.classList.add('su') }
      else if (T.da > 4 || (T.da > 0.4 && avanti === null)) { this.togli(d); return null } // hai girato al largo
      return null
    }
    // in volo, e un attimo dopo aver toccato
    if (vede && (prova || T.t.ok(m))) T.buono += dt; else T.buono = Math.max(0, T.buono - dt * 0.5)
    if (!T.fatto && T.buono > 0.14) { T.fatto = true; this.targhetta.textContent = `${T.t.nome} ✓`; this.targhetta.classList.add('ok') }
    if (d.aria) { T.aria += dt; T.giu = 0; return null }
    if ((T.giu += dt) < 0.22) return null
    const esito = T.fatto ? { tipo: 'fatto', t: T.t } : T.aria < 0.3 || T.visto < 0.2 ? null : { tipo: 'mancato', t: T.t }
    this.togli(d); this.pausa = 2.5; d.daAtterrare = 0 // braccia e gambe erano per il trick, non per l'atterraggio
    if (esito?.tipo === 'mancato') cadi(d, 'trick')
    return esito
  }
}

/** La posa dello sciatore durante un trick: si vedono le tue braccia vere, e quando riesce la figura si fa piena. */
export function posaTrick(p, tua, T) {
  if (!T || T.fase === 'annuncio') return p
  const k = T.fatto ? Math.min(1, (T.aria - 0.02) / 0.22) * (T.giu ? Math.max(0, 1 - T.giu / 0.2) : 1) : 0, V = T.t.posa
  const out = { ...p, braccia: tua.braccia ?? p.braccia }
  if (k <= 0) return out
  for (const q of ['piega', 'bustoAvanti', 'base']) if (V[q] !== undefined) out[q] = (out[q] ?? 1) + (V[q] - (out[q] ?? 1)) * k
  out.braccia = Object.fromEntries(Object.entries(out.braccia).map(([n, v]) => { const w = v.map((q, i) => q + (V.braccia[n][i] - q) * k), l = Math.hypot(...w) || 1; return [n, w.map((q) => q / l)] }))
  return out
}

/** Il 360: un giro intero mentre sei in aria, se l'hai fatto. */
export function giraTrick(gruppo, T) {
  if (!T?.t.gira || !T.fatto || T.giu) return
  const k = Math.min(1, T.aria / 0.75), morbido = k * k * (3 - 2 * k)
  gruppo.rotateY(morbido * Math.PI * 2); gruppo.updateMatrixWorld()
}
