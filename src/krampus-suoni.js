// I suoni dei Krampus: ascolta gli eventi 'krampus:…' (krampus.js, krampus-lite.js, krampus-scena.js) e li suona da dove succedono.
//   const via = new KrampusSuoni(suono, dove).ascolta(vivo)      dove(p) → { d, pan }: metri dall'orecchio e lato, è quello di montagna-suoni.js
// Le parole non passano da qui: 'krampus:dice' è delle voci. Qui ci sono campane, armi, botte, corno, tamburo e urla senza parole.
import { FS, NOMI, cuoci, versioni } from './krampus-ricette.js'
const caso = (a, b) => a + (b - a) * Math.random(), limita = (x, a, b) => Math.min(b, Math.max(a, x))
const PARTE = { mazza: 'parteMazza', verghe: 'parteVerghe', forcone: 'parteForcone', catena: 'parteCatena', pala: 'partePala', slittino: 'parteSlittino', fionda: 'parteFionda', fucile: 'parteFucile', mani: 'parteMani' }
/** Quando il fendente è al massimo, in secondi dall'inizio del suono: si fa cadere sul colpo. */
const COLMO = { mazza: 0.36, verghe: 0.24, forcone: 0.3, catena: 0.42, pala: 0.28, slittino: 0.27, fionda: 0.9, fucile: 1, mani: 0.19 }
const CORPO = { spintone: ['spintone', 0.5], testata: ['testata', 0.6], tonfo: ['tonfoGrosso', 0.7], morso: ['morso', 0.4], russa: ['russa', 0.22], rutto: ['rutto', 0.4], passo: ['passo', 0.16], batte: ['manate', 0.3], coscia: ['mani', 0.28] }
/** Quanto è grossa la voce di ognuno, per gli sforzi e i lamenti: più alto il numero, più acuta. */
const VOCE = { murl: 0.78, zottel: 0.82, hois: 0.84, gidi: 0.9, vigil: 0.95, zack: 1.02, hias: 1.05, lumpi: 1.12, burga: 1.22, urschl: 1.28, perchta: 1.3, vroni: 1.38, nandl: 1.48 }
export const RITMO = [0, 0.42, 1.26] // tum, tum, pausa, tum
const LONTANO = 60, INSIEME = 14 // metri a cui un campanaccio non si sente più; campanacci che suonano insieme al massimo

export class KrampusSuoni {
  constructor(suono, dove) { this.s = suono; this.dove = dove; this.buf = new Map(); this.ultima = {}; this.campane = 0; this.corni = new Map(); this.zitte = new Map(); this.urlato = -9 }
  get c() { return this.s?.c }
  // ───────── la dispensa: al primo segno di vita dei Krampus si cuoce tutto a parte
  accendi() {
    if (this.forno !== undefined || !this.c) return; this.forno = null; if (typeof Worker === 'undefined') return
    try { const F = new Worker(new URL('./krampus-suoni.worker.js', import.meta.url), { type: 'module' }); let n = 0; F.onmessage = ({ data: [nome, v, y] }) => { this.riponi(nome, v, y); if (--n === 0) F.terminate() }; F.onerror = () => F.terminate(); for (const nome of NOMI) for (let v = 0; v < versioni(nome); v++) { n++; F.postMessage([nome, v]) } this.forno = F } catch { this.forno = null }
  }
  riponi(nome, v, y) { const b = this.c.createBuffer(1, y.length, FS); b.getChannelData(0).set(y); this.buf.set(nome + v, b); return b }
  prendi(nome) { const n = versioni(nome); let v = Math.random() * n | 0; if (n > 1 && v === this.ultima[nome]) v = (v + 1) % n; this.ultima[nome] = v; return this.buf.get(nome + v) ?? this.riponi(nome, v, cuoci(nome, v)) }
  /** Un suono in un punto del mondo. Da lontano: più piano, senza acuti e in ritardo. */
  suona(nome, vol, p, { passo = 1, quando = 0, vicino = 9, gira = 0.03, da = 0 } = {}) {
    const c = this.c; if (!c || c.state === 'suspended') return null; const { d, pan } = this.dove(p), l = vol / (1 + (d / vicino) ** 1.25); if (l < 0.004) return null
    const t = c.currentTime + Math.max(0, quando) + Math.min(1.5, d / 340), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), P = c.createStereoPanner(); s.buffer = this.prendi(nome); s.playbackRate.value = passo * (1 + caso(-gira, gira)); f.type = 'lowpass'; f.Q.value = -1; f.frequency.value = Math.max(300, 15000 / (1 + (d / 30) ** 1.3)); g.gain.value = l; P.pan.value = limita(pan, -1, 1)
    s.connect(f).connect(g).connect(P).connect(this.s.g); const v = { s, g, t, l, nome }; s.onended = () => { for (const n of [s, f, g, P]) n.disconnect(); v.fine?.() }; s.start(t, da); return v
  }
  spegni(v, dopo = 0.05) { if (!v) return; const t = this.c.currentTime; try { v.g.gain.setTargetAtTime(0, t, dopo / 3); v.s.stop(t + dopo * 2) } catch { /* era già finito */ } }

  // ───────── le campane: chi, quale, quanto forte
  campana({ chi, i = 0, forza = 0.5, quale = 'ferro', x, z }) {
    if (this.campane >= INSIEME || this.dove({ x, z }).d > LONTANO) return; const k = chi + i, t = this.c.currentTime; if (t - (this.zitte.get(k) ?? -9) < 0.07) return; this.zitte.set(k, t)
    const f = limita(forza, 0.05, 1.3), v = this.suona(quale, 0.3 * f ** 1.2, { x, z }, { passo: (0.93 + 0.045 * ((i * 5 + chi.charCodeAt(0) + chi.length) % 5)) * (chi === 'murl' || chi === 'zottel' ? 0.94 : 1), gira: 0.004 }) // ogni campanaccio ha la sua nota, sempre quella
    if (v) { this.campane++; v.fine = () => this.campane-- } return v
  }
  // ───────── la lite
  carica({ arma, tempo = 0.5, chi, x, z }) { const n = PARTE[arma] ?? PARTE.mani, m = COLMO[arma] ?? 0.19; this.suona(n, arma === 'fionda' || arma === 'fucile' ? 0.35 : 0.42, { x, z }, { quando: tempo - m, da: Math.max(0, m - tempo) }); if (arma !== 'fucile' && arma !== 'fionda' && Math.random() < 0.55) this.gola('sforzo', chi, 0.34, { x, z }, tempo - 0.1) }
  colpo({ arma, preso, danno = 8, tx, tz, x, z }) {
    const da = { x, z }, a = { x: tx ?? x, z: tz ?? z }, f = 0.55 + Math.min(0.45, danno / 40)
    if (arma === 'fucile') { this.suona('fucile', 1, da, { vicino: 45, gira: 0.02 }); return }
    if (arma === 'fionda') { this.suona('tiro', 0.4, da); const v = Math.hypot(a.x - x, a.z - z) / 26; this.suona('ghiaccio', preso ? 0.62 : 0.34, a, { quando: v }); this.suona(preso ? 'mani' : 'neve', 0.35, a, { quando: v }); return }
    this.suona(preso ? (PARTE[arma] ? arma : 'mani') : 'neve', preso ? 0.75 * f : 0.32, a)
  }
  para(d) { this.suona('para', 0.75, d) }
  preso({ arma, chi, x, z }) { this.suona(arma === 'fucile' ? 'mani' : arma === 'palla' ? 'neve' : 'mani', 0.5, { x, z }); this.gola('dolore', chi, 0.42, { x, z }, 0.05) }
  aTerra(d) { this.suona('tonfoGrosso', 0.7, d) }
  /** Ploff non parla, quindi non geme: scuote le campane. */
  gola(nome, chi, vol, p, quando = 0) { if (chi === 'ploff') return this.suona('ferroPiccola', vol * 0.8, p, { quando }); return this.suona(nome, vol, p, { passo: VOCE[chi] ?? 1, quando }) }
  chiama({ chi, con, tempo = 4, x, z }) { this.spegni(this.corni.get(chi)); const m = con === 'campanaccio', v = this.suona(m ? 'martello' : 'corno', m ? 0.8 : 0.7, { x, z }, { vicino: 32, passo: 4 / tempo, gira: 0 }); if (v) this.corni.set(chi, v) }
  corno({ chi }) { this.corni.delete(chi) }
  cornoRotto({ chi, con, x, z }) { const v = this.corni.get(chi); this.corni.delete(chi); this.spegni(v, 0.04); this.suona(con === 'campanaccio' || chi === 'ploff' ? 'ferroPiccola' : 'cornoRotto', 0.6, { x, z }, { vicino: 20 }) }
  /** Un'ondata grida una volta sola, anche se arrivano in quattro. */
  arriva({ x, z }) { const t = this.c.currentTime; if (t - this.urlato < 5) return; this.urlato = t; this.suona('urla', 0.62, { x, z }, { vicino: 18 }) }
  // ───────── gli altri gesti
  fa({ che, x, z, forza = 1 }) { const q = CORPO[che]; if (q) this.suona(q[0], q[1] * limita(forza, 0.3, 1.3), { x, z }) }
  ritmo({ n = 3, tu, x, z }) { for (let i = 0; i < Math.min(6, n); i++) { const q = RITMO[i % 3] + 1.68 * (i / 3 | 0); this.suona(tu ? 'manate' : 'tamburo', tu ? 0.4 : 0.7, { x, z }, { quando: q, vicino: 16 }); if (!tu && i % 3 === 1) this.suona('bordo', 0.25, { x, z }, { quando: q + 0.42 }) } }
  /** Uno scricchiolio del ghiaccio, da qualche parte nel tunnel attorno a p. */
  scricchiola(p) { const a = caso(0, 6.283), r = caso(4, 14); this.suona('crepa', caso(0.12, 0.34), { x: p.x + r * Math.cos(a), z: p.z + r * Math.sin(a) }, { gira: 0.18 }) }
  scuote({ chi = 'ploff', n = 2, x, z }) { for (let i = 0; i < Math.min(6, n); i++) this.suona(i % 2 ? 'ferroPiccola' : 'ferro', 0.4, { x, z }, { quando: i * caso(0.16, 0.24) }) }

  ascolta(vivo) {
    const su = (nome, f) => vivo.su('krampus:' + nome, (d) => { if (!this.c || !Number.isFinite(d.x)) return; this.accendi(); f.call(this, d) })
    const via = [su('campana', this.campana), su('carica', this.carica), su('colpo', this.colpo), su('para', this.para), su('preso', this.preso), su('aTerra', this.aTerra), su('chiama', this.chiama), su('corno', this.corno), su('cornoRotto', this.cornoRotto), su('arriva', this.arriva), su('corpo', this.fa), su('ritmo', this.ritmo), su('campane', this.scuote),
      su('svita', (d) => this.suona('svita', 0.35, d)), su('riavvita', (d) => this.suona('svita', 0.35, d, { passo: 1.12 })), su('asseCade', (d) => this.suona('asse', 0.6, d)), su('bastone', (d) => this.suona('bordo', 0.4, d, { passo: 0.8 })), su('dipinge', (d) => this.suona('pennello', 0.25, d))]
    return () => { for (const f of via) f(); for (const v of this.corni.values()) this.spegni(v); this.corni.clear() }
  }
}
