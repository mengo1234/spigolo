import { pulsanteInvito } from './invito-pista.js'
// Il palco: dove storia e incontri diventano persone, camera, voci e luci. La logica è tutta in copione.js; qui la si aggancia al gioco.
// Si monta con una riga in main.js, e da lì si arrangia: passo (dal gioco), fotogramma (dal mondo aperto), cartina, freccia.
import * as THREE from 'three'
import { Copione } from './copione.js'
import { Regia } from './regia.js'
import { Compagnia } from './attori.js'
import { BombaParla } from './bocca-parla.js'
import { umoreDi } from './volto-vivo.js'
import { labbra } from './labbra-voce.js'
import { dentro } from './sopravvivi.js'
import { Alito } from './alito.js'
import { pettoDi } from './inquadrature.js'
import { Tuo } from './gesti-vivi.js'
import { Scenografia } from './scenografia.js'
import { vie } from './vie.js'
import { vestito } from './folla.js'
import { posto } from './comparse.js'
import { figuraScelta } from './figure.js'
import { PERSONE } from './personaggi.js'
import { MISSIONI, FINALI } from './trama.js'

import { BRACCIA } from './sciatore.js'
const V = () => new THREE.Vector3(), A = V(), B = V()
const TINTE = { giacca: 0x2b3b52, spalle: 0x17222f, pantaloni: 0x20242b, filo: 0xffffff }

const limita = (x, a, b) => Math.min(b, Math.max(a, x))
export class Palco {
  /** scena, io, salva, azioni, voce, suono: quelli di main.js. */
  constructor({ mondo, scena, io, salva, mappa, extra, azioni, voce, suono }) {
    Object.assign(this, { mondo, scena, azioni, voce, suono, mappa, io }); const quota = (x, z) => mondo.grezza(x, z), lontano = ([a, b], x, z, r) => Math.hypot(x - a, z - b) > r
    const occupato = (x, z) => !!mondo.urto(x, z) || mondo.coperto(x, z) > 0.45 || !mondo.impianti.every((i) => lontano(i.valle, x, z, 26) && lontano(i.monte, x, z, 26)) || extra.gare.lista.some((g) => !lontano(g.a, x, z, 14)) || extra.sorprese.rampe.some((r) => Math.hypot(r.x - x, r.z - z) < 9)
    const abito = (i) => { const c = vestito(i); return { giacca: c.giacca ?? TINTE.giacca, spalle: c.secondo ?? c.giacca ?? TINTE.spalle, pantaloni: c.pantaloni ?? TINTE.pantaloni, filo: c.terzo ?? TINTE.filo } }
    this.H = new Copione({ io, salva, vie: vie(mondo.M.piste, quota), quota, mondo, occupato, rampe: extra.sorprese.rampe, parco: extra.sorprese.parco[0] ?? null, rifugi: mondo.M.rifugi.map((r) => ({ nome: r.n, x: r.p[0], z: r.p[1] })), gente: extra.gente, vestito: abito }); this.H.scena = this
    this.regia = new Regia(); this.regia.lascia = () => this.H.storia.lascia(); this.compagnia = new Compagnia(mondo); this.scenografia = new Scenografia(mondo); this.quadro = 0; this.conta = 0
    // chi ti aspetta ha le sue cose accanto: Luis la Brunhilde, Greta il baracchino
    this.arredi = [['brodo', 'baracchino', 2.4, 2.2], ['gatta', 'gatto', 5.2, 1]].map(([id, tipo, lato, dietro]) => { const M = MISSIONI.find((m) => m.id === id), P = this.H.storia.dove(M.dove), l = Math.sign(M.dove.lato); return { tipo, id, x: P.x - P.tz * l * lato - P.tx * dietro, z: P.z + P.tx * l * lato - P.tz * dietro, rotta: Math.atan2(P.tx, -P.tz) - l * 1.2 } })
    this.bomba = new BombaParla(scena.tu); Promise.resolve(scena.tu.pronto).then(() => this.bomba.prepara()) // dietro al caricamento, non alla prima battuta
    const urto = mondo.urto.bind(mondo); mondo.urto = (x, z) => { for (const a of this.fermi()) { const d = Math.hypot(x - a.x, z - a.z), r = a.tipo === 'gatto' ? 2.6 : 1.5; if (d < r && d > 0.01) return [a.x + (x - a.x) / d * (r - 1.8), a.z + (z - a.z) / d * (r - 1.8)] } return urto(x, z) }
    const mira = mondo.mira; mondo.mira = (x, z, r) => this.H.mira(x, z, r) ?? mira(x, z, r)
    const aggiorna = mondo.aggiorna.bind(mondo); mondo.aggiorna = (camera, dove, t) => { aggiorna(camera, dove, t); this.fotogramma(camera, t) }
    this.tu = { x: 0, z: 0, occhio: (v) => { const t = scena.tu.testa; t.updateWorldMatrix(true, false); return v.setFromMatrixPosition(t.matrixWorld) }, fronte: (v) => { const t = scena.tu.testa; t.updateWorldMatrix(true, false); return v.set(0, 0, -1).transformDirection(t.matrixWorld) }, petto: (v) => pettoDi(scena.tu, v) }
    this.segna(mappa)
    // se si esce dal mondo aperto a metà dialogo, non resta niente sullo schermo della scuola
    new MutationObserver(() => { if (!['sci', 'mio', 'impostazioni'].includes(document.body.dataset.schermo) && (this.H.dialogo || this.H.storia.ora)) { this.H.interrompi(); this.regia.mostra(null); this.regia.scriviCompito(null); this.voce.zitto?.() } }).observe(document.body, { attributes: true, attributeFilter: ['data-schermo'] })
  }

  /** Dal gioco, a ogni passo in cui si scia. */
  passo(S, dt, azioni) {
    const H = this.H; H.passo(S, dt, azioni); const D = H.dialogo, ora = H.storia.ora, occupato = !!(D || ora); if (occupato) { if (!this.mio && S.R.extra.giochi.cubi?.ho) S.R.extra.giochi.cubi.posa(); S.fermati = this.mio = true } else if (this.mio) S.fermati = this.mio = false
    S.R.extra.segnali.zitti = occupato; this.sguardi(S, dt, ora?.t)
    if (H.attivo && !this.io.trama.invito && !occupato && S.tempo > 9) { this.io.trama.invito = 1; H.salva() /* una volta sola, anche riaprendo il gioco */; if (!this.io.trama.fatte.lama && !this.io.trama.ora) this.radio(PERSONE.toni, 'Sono Toni, insegno qui. Se passi dalla Saxner, ti faccio vedere una cosa.') }
    this.regia.mostra(D, H.cenni.tenuta, this.voce, (che) => H.comando(che)); this.regia.scriviCompito(ora?.t && H.attivo ? ora.t.compito() : null)
  }
  /** La camera delle missioni: dietro la slitta sta più indietro e più in alto; alla valanga si volta un attimo a guardare che cosa arriva. */
  sguardi(S, dt, t) {
    const G = S.R.extra.giochi, d = S.d, V = t?.q.tipo === 'valanga' ? t : null
    if (V && V !== this.vista) { this.vista = V; G.storia = { sguardo: 0.001, V: { posto: (s) => posto(V.via, Math.max(0, s), 0), vivo: V } } } else if (!V) this.vista = G.storia = null
    if (G.storia?.sguardo) { G.storia.sguardo = G.storia.sguardo < 1.9 ? G.storia.sguardo + dt : 0; V.sguardo = G.storia.sguardo }
    const k = t?.q.tipo === 'slitta' ? 1 : 0; this.dietro = (this.dietro ?? 0) + (k - (this.dietro ?? 0)) * Math.min(1, dt * 2)
    if (d.regia && d.regia.palco !== this) { const sua = d.regia; d.regia = this.regiaMia = (pos, mira) => { sua(pos, mira); const q = this.dietro; if (q > 0.01) { const x = pos.x - d.x, z = pos.z - d.z, l = Math.hypot(x, z) || 1; const w = innerWidth > innerHeight ? 1 : 0; pos.x += x / l * (2.6 + 1.8 * w) * q; pos.z += z / l * (2.6 + 1.8 * w) * q; pos.y = Math.max(pos.y + 1.5 * q, this.mondo.altezza(pos.x, pos.z) + (2.6 + 0.5 * w) * q); mira.y -= 1.5 * w * q }
      const g = G.storia?.sguardo; if (g && innerWidth > innerHeight) { const k = Math.min(1, g / 0.4, (1.9 - g) / 0.55), x = pos.x - d.x, z = pos.z - d.z, l = Math.hypot(x, z) || 1; pos.x += x / l * 1.6 * k; pos.z += z / l * 1.6 * k; pos.y += 0.5 * k; mira.y -= 1.5 * k } }; d.regia.palco = this; d.regia.azione = sua.azione /* i segni passano a chi avvolge: se no storia e armi si avvolgono a vicenda a ogni quadro */ } // in orizzontale la barra copre il fondo: si guarda un po' più giù
  }
  /** Si lascia il mondo aperto (a casa, a Scuola): il punto della missione resta salvato, a schermo non resta niente. */
  esci() {
    if (this.parlaQui) this.parlaQui.hidden = true
    const H = this.H, s = this.scena; if (!H.S) return; H.interrompi(); H.attivo = this.eraAttivo = false; this.regia.mostra(null); this.regia.scriviCompito(null); if (this.primaD) { this.primaD = false; s.aFuoco = null; this.regia.inquadra(s.c, null); s.dimensiona() }
    if (this.eraNotte) this.scenografia.buio(0, s.r, s.c, H.d, this.tu.occhio(A)); this.eraNotte = 0; this.compagnia.passo(0, [], s.c, this.tu); this.inMano({})
  }
  /** Dal mondo aperto, a ogni fotogramma, dopo la camera del gioco. */
  fotogramma(camera, t) {
    const H = this.H, S = H.S, dt = Math.min(0.05, Math.max(0.001, t - (this.tPrima ?? t))); this.tPrima = t; this.regia.passo(dt); const su = !!S?.giro?.salita; if (su !== this.inSalita) { this.inSalita = su; if (su) { H.interrompi(); this.regia.mostra(null); this.regia.scriviCompito(null) } } if (!S || !H.attivo && !this.eraAttivo) return; this.eraAttivo = H.attivo; const d = H.d, tu = this.tu; tu.x = d.x; tu.z = d.z
    const notte = H.attivo && H.aria.notte ? 1 : 0; if (notte !== this.eraNotte) { if (this.eraNotte !== undefined) this.tenda(notte ? 900 : 500); this.eraNotte = notte; if (notte) requestAnimationFrame(() => this.scena.r.compileAsync?.(this.mondo.scena, camera).catch(() => {})) } this.scenografia.buio(notte, this.scena.r, camera, d, tu.occhio(A))
    const L = H.tutte(); for (const C of L) if (C.fa === 'seduto' && H.storia.ora?.t?.sl && C === H.storia.ora.t.C) C.y = this.mondo.altezza(C.x, C.z) + 0.16
    const D = H.dialogo, R = D?.riga, mia = R?.chi === 'bomba' ? R : null, C = R && D.persone[R.chi], gelo = notte ? 0.9 : 0.4; if (mia) mia.umore ??= umoreDi(D.copione?.[D.i - 1]?.[2]?.u)
    this.compagnia.voceTua = mia; this.compagnia.gelo = gelo; this.ascolto = C?.detto ? { detto: C.detto, voce: labbra(C.detto), umore: C.umore, x: C.x, z: C.z } : null
    this.scenografia.passo(dt, { cose: this.tutte(H), aria: H.aria, storia: H.storia, dialogo: H.dialogo, attivo: H.attivo && !su }, camera, d); this.compagnia.passo(dt, L, H.dialogo && this.regia.fov ? this.regia.vista : camera /* mentre si parla conta la camera della scena: quella di gioco sta dietro di te, e chi parla restava in versione semplice */, tu, H.dialogo ? 4 : 3); this.inMano(d)
    pulsanteInvito(this, camera, A); this.bomba.passo(dt, mia, mia?.umore, { scena: !!D, riga: this.ascolto, freddo: gelo, fatica: dentro()?.fiato.stanco ?? 0 })
    const F = this.alito ??= new Alito(this.mondo.scena); for (const a of this.compagnia.attori.values()) if (a.volto && a.s.gruppo.visible && a.s.gruppo.position.distanceToSquared(camera.position) < 120) F.da(a.s.testa, a.volto.out, a.volto.gelo, dt); if (D) F.da(this.scena.tu.testa, this.bomba.volto.out, gelo, dt); F.passo(dt)
    if (H.dialogo) { this.regia.inquadra(camera, H.dialogo, this.compagnia, this.mondo, tu, dt); this.scena.aFuoco = this.regia.fermoA ? camera.position.distanceTo(this.regia.fermoA) : null; this.primaD = true; this.scena.tu.gruppo.visible = true } else if (this.primaD) { this.primaD = false; this.scena.aFuoco = null; this.regia.inquadra(camera, null); this.scena.dimensiona() }
  }
  /** Chi gioca, mentre parla, si tira su e abbassa le braccia: così non copre chi ha davanti. */
  inPiedi(p, dt) {
    const k = this.su = limita((this.su ?? 0) + (this.H.dialogo ? dt : -dt) / 0.45, 0, 1); if (!k) return p
    const D = this.H.dialogo, c = this.bomba.cenno, q = (this.tuo ??= new Tuo('bomba')).posa(p, k * k * (3 - 2 * k), dt, { detto: D?.riga?.chi === 'bomba' ? D.riga : null, umore: D?.riga?.umore, riga: this.ascolto, tocca: !!D?.scelta, neutre: BRACCIA })
    q.testaS += c.su; q.testaG += c.no; q.testaL += c.lato; return q
  }
  /** Le cose che non si attraversano: gli arredi e, quando c'è, la piadineria di Loris (storia.js, presenze). */
  fermi() { const L = this.solidi ??= []; L.length = 0; for (const a of this.arredi) L.push(a); for (const p of this.H.storia.presenze?.() ?? []) for (const c of p.cose ?? []) if (c.tipo === 'baracchino') L.push(c); return L }
  tutte(H) { const L = this.lista ??= []; L.length = 0; for (const c of H.cose) L.push(c); for (const a of this.arredi) if (Math.hypot(a.x - H.d.x, a.z - H.d.z) < 240) L.push(a); return L }
  /** Il thermos legato davanti, finché lo porti. */
  inMano(d) { if (!!d.porta === !!this.porta) return; if (d.porta) { this.scenografia.oggetto(d.porta).then((o) => { if (this.H.d.porta) { this.porta = o; o.position.set(0, 1.12, -0.24); this.scena.tu.gruppo.add(o) } }) } else { this.scena.tu.gruppo.remove(this.porta); this.porta = null } }

  // ───────── quello che chiede il copione
  vociando() { return !!this.regia.vociando }
  radio(chi, testo, forza) { this.regia.viaRadio(chi, testo, this.voce, 1.6 + testo.length / 15, forza) }
  avviso(...q) { this.azioni.avviso(...q) }
  taglio(x, z) { const s = this.scena; s.salta = true; s.trAp?.azzera(); s.ap?.prepara(x, z); this.tenda(260) }
  tenda(ms) { const b = this.regia.buio; b.classList.add('su'); clearTimeout(this.sipario); this.sipario = setTimeout(() => b.classList.remove('su'), ms) }
  suona(n) {
    const s = this.suono, N = (...q) => s.nota(...q)
    if (n === 'scelta') N(660, 0.1); else if (n === 'bene') s.bene(); else if (n === 'nota') N(784, 0.1); else if (n === 'sbaglio') s.correggi(); else if (n === 'tonfo' || n === 'bastoni') s.botta()
    else if (n === 'schizzo') { N(320, 0.08, 0.1); N(240, 0.12, 0.1, 0.06) } else if (n === 'attento') { N(520, 0.1, 0.12); N(520, 0.1, 0.12, 0.16) } else if (n === 'occhio') { N(880, 0.12, 0.16); N(622, 0.3, 0.16, 0.1) } else if (n === 'scatto') { N(1900, 0.03, 0.2); N(900, 0.05, 0.2, 0.05) }
    else if (n === 'stacco') { N(52, 1.6, 0.4); N(41, 2.4, 0.35, 0.2) } else if (n === 'traguardo') { N(784, 0.1); N(988, 0.1, 0.13, 0.08); N(1318, 0.26, 0.13, 0.16) } else if (n === 'perso') { N(330, 0.2, 0.15); N(247, 0.4, 0.15, 0.16) }
  }
  fx(n, q) {
    const R = this.regia, Z = this.scenografia, d = this.H.d, qui = () => this.tu.occhio(V())
    if (n === 'scatto') { R.scatta(); this.foto() } else if (n === 'conta') { this.azioni.avviso(q.n ? String(q.n) : 'Via!', q.n ? 'conta' : 'bene', 800); this.suono.nota(q.n ? 523 : 1046, q.n ? 0.15 : 0.3); this.voce.di(q.n ? String(q.n) : 'Via!') } else if (n === 'punti') this.azioni.avviso(`+${q.p}`, 'bene', 1100)
    else if (n === 'spinta') { d.scossa = 1; Z.sbuffo(qui(), 8) } else if (n === 'fallo') { const C = this.H.storia.ora.t.C; A.set(C.x, this.mondo.altezza(C.x, C.z) + 0.6, C.z); Z.sbuffo(A, 40); d.scossa = 0.7 }
    else if (n === 'palle') { const C = q.da, sua = A.set(C.x, this.mondo.altezza(C.x, C.z) + 1.7, C.z).clone(), mia = qui().sub(B.set(0, 0.25, 0)); for (let i = 0; i < 3; i++) { if (q.vince || i === 1) Z.tira(mia, sua.clone().add(B.set((i - 1) * 0.16, -0.15 * i, 0)), i * 0.34); if (!q.vince || i === 2) Z.tira(sua, mia.clone(), i * 0.34 + 0.15) } if (!q.vince) setTimeout(() => { d.scossa = 1; R.neve?.() }, 620) }
  }
  /** La foto del camoscio resta un attimo sullo schermo, come una stampa. */
  foto() { requestAnimationFrame(() => { const t = this.H.storia.ora?.t?.b ?? this.H.cose.find((c) => c.tipo === 'camoscio'); if (!t) return; const cam = new THREE.PerspectiveCamera(24, 4 / 3, 0.3, 6000), h = this.mondo.altezza(t.x, t.z), a = Math.atan2(this.H.d.x - t.x, this.H.d.z - t.z); cam.position.set(t.x + Math.sin(a + 0.5) * 4.6, h + 1.35, t.z + Math.cos(a + 0.5) * 4.6); cam.position.y = Math.max(cam.position.y, this.mondo.altezza(cam.position.x, cam.position.z) + 0.8); cam.lookAt(t.x, h + 0.86, t.z)
    const r = this.scena.r, W = 480, rt = new THREE.WebGLRenderTarget(W, 360, { samples: 4 }), px = new Uint8Array(W * 360 * 4); rt.texture.colorSpace = THREE.SRGBColorSpace; r.setRenderTarget(rt); r.render(this.mondo.scena, cam); r.readRenderTargetPixels(rt, 0, 0, W, 360, px); r.setRenderTarget(null); rt.dispose()
    const c = document.createElement('canvas'); c.width = W; c.height = 360; const x = c.getContext('2d'), I = x.createImageData(W, 360); for (let j = 0; j < 360; j++) I.data.set(px.subarray((359 - j) * W * 4, (360 - j) * W * 4), j * W * 4); x.putImageData(I, 0, 0); this.regia.stampa(c) }) }
  /** Missione finita: titolo, stelle, monete, e il vestito se l'hai vinto. */
  fatta(q) { this.regia.cartello(q); this.suona('traguardo'); this.voce.di(q.primo ? `${q.titolo}. Fatta!` : 'Ben fatto', { forza: false }); if (q.capi.length) this.scena.tu && this.azioni.salva?.() }

  // ───────── cartina e freccia
  /** La freccia della guida va da chi ti cerca. Se hai detto di no, per un po' ti porta altrove. */
  meta(G) { const H = this.H, m = H.attivo ? H.meta() : null, k = m?.chiave.replace(/^chi:/, ''); if (H.storia.no.has(k)) (this.basta ??= {})[k] = H.t + 300; if (!m || (this.basta?.[k] > H.t && H.storia.scelto !== k && !H.storia.ora)) return false; G.cerca(`storia:${m.chiave}`, [{ x: m.x, z: m.z, y: this.mondo.grezza(m.x, m.z), nome: m.nome, figura: m.figura }]); return true }
  segna(mappa) {
    const colore = (g) => (g.storia ? '#f0a21a' : '#2f86c9'), punta = (c, x, y, r, col) => { c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = r * 0.28; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - r * 0.5, y - r * 0.9, x - r, y - r * 1.1, x - r, y - r * 1.8); c.arc(x, y - r * 1.8, r, Math.PI, 0); c.bezierCurveTo(x + r, y - r * 1.1, x + r * 0.5, y - r * 0.9, x, y); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - r * 1.8, r * 0.38, 0, 7); c.fill() }
    const piccola = mappa.piccola.bind(mappa), tracciati = mappa.tracciati.bind(mappa)
    mappa.piccola = (tela, x, z, rotta) => { piccola(tela, x, z, rotta); if (this.H.storia.ora) return; const c = tela.getContext('2d'), L = tela.width, k = L / 160, [a, b] = mappa.P([x, z]); for (const g of this.H.storia.datori) { const [u, v] = mappa.P([g.x, g.z]), X = L / 2 + (u - a) * k, Y = L / 2 + (v - b) * k; if (X > 8 && X < L - 8 && Y > 30 && Y < L - 4) punta(c, X, Y, 11, colore(g)) } }
    mappa.tracciati = (c, u) => { tracciati(c, u); if (!this.H.storia.ora) for (const g of this.H.storia.datori) punta(c, ...mappa.P([g.x, g.z]), 11 * u, colore(g)) }
  }
  /** I tasti della cartina: chi ti cerca. Toccarne uno porta lì vicino, con la freccia accesa. */
  tasti(meta, arriva, S) {
    const T = this.io.trama, H = this.H, ora = H.storia.ora, b = []
    const tasto = (cls, figura, nome, sotto, vai) => { const o = meta(cls, 'persona', nome, sotto, vai); o.firstElementChild.outerHTML = figuraScelta(figura).replace('<svg', '<svg class="ico"'); return o }
    if (ora) b.push(tasto('storia lascia', 'no', 'Lascia', ora.M.titolo, () => { H.storia.lascia(); arriva() }))
    else for (const g of [...H.storia.datori].sort((a, q) => (q.storia ? 1 : 0) - (a.storia ? 1 : 0))) { const n = T.fatte[g.M.id], fine = g.M.id === 'finale' && T.fine; b.push(tasto(g.storia ? 'storia' : 'storia lavoro', g.M.figura, g.M.titolo, fine ? `Finali ${Object.keys(T.fini).length}/${Object.keys(FINALI).length}` : n ? '★'.repeat(n) : T.ora?.id === g.M.id ? 'Riprendi' : g.C.chi.nome.replace(/ .*/, ''), () => { H.storia.scelto = g.chiave; S.R.extra.gare.lascia?.(); S.R.extra.giochi.percorsi.lascia?.(); S.giro.vai(g.x - g.tx * 26, g.z - g.tz * 26, Math.atan2(g.tx, -g.tz)); H.storia.no.delete(g.chiave); arriva() })) }
    return b
  }
}
