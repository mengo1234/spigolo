import { vestePistola } from './pistola-servizio.js'
// I carabinieri sugli sci: chi hanno visto, come si muovono, che cosa gridano, l'arresto. La testa dell'inseguimento è in inseguimento.js.
// Divisa inventata: blu notte, banda rossa, casco bianco, nessuno stemma. Presi non si resta mai bloccati: multa e si riparte da valle.
import * as THREE from 'three'
import { FERMO, officina as O } from './folla.js'
import { DIVISA, mosseServizio, P, preparaFigure, SERVIZIO } from './figure-azione.js'
import { alpino,allontana,impugna,uniforme,recupero,espressione } from './gesti-pattuglia.js'
import { sgombero } from './rinforzi.js'
import { Caccia } from './inseguimento.js'
import { DIETRO, GUARDIA, PostoArresto, punto } from './arresto-posto.js'
import { CACCE } from './favori.js'
import { Elicottero, Motoslitta } from './mezzi.js'
import { orme } from './orme-mezzi.js'
import { agenteAPiedi } from './agenti-passo.js'
import { modello, vampa } from './armi-modelli.js'
import { dice } from './gente-pista.js'
import { cadi } from './caduta.js'
import { limita } from './corpo.js'
import { vivo } from './vivo.js'
import { affida } from './gente-affidata.js'
import { inDivisa } from './figure-soccorso.js'
import { COLORI_DIVISA, divisa, puntiDi } from './corpo-vero.js'

const caso = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.random() * l.length | 0], verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
// CorpiPista impiega 1/3 s per lasciare la sagoma in movimento.
const AVVIO_RONDA = 1 / 3
const CORPI = ['c0', 'c1', 'c2'], DURA = { mani: 1.5, manette: 3.7, buio: 4.4, via: 5.0, fine: 6.0 }

export class Carabinieri {
  constructor({ azione, mondo, gente, suoni }) {
    Object.assign(this, { az: azione, M: mondo, gente, suoni, forme: new Map(), figure: [], moto: [], abbandonate: [], lista: [], stelle: 0, arresto: null, volumi: [0, 0, 0], buio: 0 })
    const q = {}; this.T = {
      altezza: (x, z) => mondo.altezza(x, z), urto: (x, z) => mondo.urto(x, z) ?? this.cubo(x, z, 1.15), // anche i cubi: prima ci passavano attraverso
      coperto: (x, z) => { const m = mondo.piste.vicina(x, z, q).margine; return m > -4 ? 0 : Math.max(0, mondo.coperto(x, z)) * limita((-4 - m) / 7, 0, 1) },
      nascita: (c, min, max) => { const L = gente?.campioni ?? []; for (let k = 0; k < 40 && L.length; k++) { const p = L[Math.random() * L.length | 0], l = Math.hypot(p[0] - c.x, p[1] - c.z); if (l > min && l < max) return [p[0] + caso(-4, 4), p[1] + caso(-4, 4)] } const a = caso(0, 6.28), l = caso(min, max); return [c.x + Math.sin(a) * l, c.z + Math.cos(a) * l] },
    }
    this.sede = new PostoArresto({ altezza: this.T.altezza, corpi: () => this.attorno ?? [],
      solido: (x, z) => { const y = (this.arresto?.y ?? this.T.altezza(x, z)), c = mondo.pedone?.calp; return !!((mondo.pedone?.muro ? mondo.pedone.muro(x, z) : mondo.urto(x, z)) || this.cubo(x, z, 1.05) || (c?.pronto && (c.tocca(x, y + 0.75, z, 0.2) || c.tocca(x, y + 1.45, z, 0.2))) || this.mobile(x, z)) },
      tocca: (x, y, z) => { const c = mondo.pedone?.calp; return !!(c?.pronto && c.tocca(x, y, z, 0.18)) || mondo.paesaggio?.sagome?.cima?.(x, z) > y - 0.2 } })
    this.T.solido = (x, z) => this.sede.pieno(x, z)
    this.caccia = new Caccia(this.T); CACCE.add(this.caccia); this.veri = azione.veri; vivo.su('reato', (e) => this.reato(e))
  }
  get occupato() { return !!this.arresto }
  cubo(x, z, r) { for (const c of this.az.giochi?.cubi?.lista ?? []) if (!c.rotto && Math.abs(c.x - x) < r && Math.abs(c.z - z) < r) return [c.x, c.z]; return null }
  mobile(x, z) { for (const q of this.M.mobili?.vicini?.(x, z, 0.25) ?? []) if (Math.hypot(q.x - x, q.z - z) < q.raggio + 0.2) return true; return false }
  get lento() { return this.arresto && this.arresto.t < 1 ? 0.55 : 1 }

  /** Le forme si preparano una volta sola, quando prendi la prima arma: così al primo sparo sono già pronte. */
  prepara() { if (this.preparo) return; this.preparo = true; const C = [0, 1, 2].map((i) => [CORPI[i], { ...O.CORPI[[0, 2, 1][i]], zaino: false }]); preparaFigure(C, 'servizio', this.forme, () => this.gente?.chiusa === true).then(() => (this.pronti = true)) }

  // ───────── Chi ha visto
  testimoni(x, z) { let n = 0; for (const p of this.gente?.lista ?? []) if (p.vivo) { const l = Math.hypot(p.x - x, p.z - z); if (l < 90) n += 1; else if (l < 250) n += 0.35 } const R = this.M.persone?.vicine?.(x, z, 90, []) ?? []; n += Math.min(3, R.length * 0.5); return n }
  reato(e) { if (!this.az.vale) return; this.prepara(); this.caccia.reato({ x: e.x, z: e.z, gravita: e.gravita ?? 1, testimoni: this.testimoni(e.x, e.z) }) }
  chiamata(p) { this.caccia.chiamata(p) }

  // ───────── Le persone
  figura(u) {
    let n = this.figure.find((f) => !f.preso && !f.vieta); if (!n) {
      if (this.figure.length >= 10) return null; const i = this.figure.length, g = new THREE.Group(), corpo = new THREE.Group(), lod = new THREE.LOD(), c = i % 3, mat = O.materialePersona({ ...O.vestito(i * 7 + 3), fantasia: 0, divisa: DIVISA })
      const maglie = [0, 1, 2].map((k) => { const o = new THREE.Mesh(O.indicizza(this.forme.get(`${CORPI[c]}:${k}`)), mat); o.castShadow = o.receiveShadow = true; o.userData.condivisa = true; o.frustumCulled = false; lod.addLevel(o, [0, 14, 55][k]); return o }); corpo.add(lod); g.add(corpo); this.M.scena.add(g)
      const arma = modello('pistola'); arma.rotation.y = Math.PI; arma.visible = false; corpo.add(arma); const f = vampa(); f.scale.setScalar(0.32); f.position.set(0, 0.055, -0.2); arma.add(f)
      n = { g, corpo, maglie, i, arma, fiamma: f, servizio: true, w: new Float32Array(SERVIZIO), tavola: false, stato: 'scia', taglia: c }; this.figure.push(n)
    }
    n.civile ??= n.maglie[0].material
    if(u.esercito) n.militare ??= O.materialePersona({...O.vestito(n.i*7+3),fantasia:0,divisa:uniforme})
    // La ronda è già vestita. Conserva la stessa tavolozza sui tre livelli
    // e la maschera abbassata, anche se il primo posto libero era una sciatrice.
    const r = u.ronda, taglia = r ? 0 : n.i % 3
    for (const [k, q] of n.maglie.entries()) {
      if (taglia !== n.taglia) q.geometry = O.indicizza(this.forme.get(`${CORPI[taglia]}:${k}`))
      q.material = r ? r.da.maglie[0].material : u.esercito ? n.militare : n.civile
    }
    n.taglia = taglia
    n.lampo=-1
    vestePistola(n.arma,!!u.esercito,n.fiamma)
    Object.assign(n, { preso: u, vivo: true, azione: null, giu: 0, yaw: u.yaw, x: u.x, z: u.z, vc: u.v, parla: 0 })
    n.w.fill(0)
    if (r?.ferma) {
      n.w[P.sci] = r.pesi[FERMO.via - 1] ?? 0
      n.w[P.fermo] = 1 - n.w[P.sci]
    } else if (r) {
      // La caccia può avere già fatto il primo passo. La maglia esce
      // invece dalla curva che si vedeva nel quadro precedente.
      n.w[P.destra] = Math.max(0, -r.spigolo)
      n.w[P.sinistra] = Math.max(0, r.spigolo)
      n.w[P.uovo] = Math.min(1 - Math.abs(r.spigolo), r.pesi[2] ?? 0)
      n.w[P.sci] = Math.max(0, 1 - Math.abs(r.spigolo) - n.w[P.uovo])
    } else n.w[P.sci] = 1
    if (n.fum) n.fum.visible = false; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0); this.az.sangue.pulisci(n.maglie[0]); u.f = n; return n
  }
  // Prestito solo visivo. Posizione, urti e inseguimento passano subito
  // alla nuova unità. Finché si raccordano le braccia si vede un solo corpo.
  raccorda(u, dt, l) {
    const n = u.f, r = u.ronda, a = r.da, G = this.gente
    if (!r.prestata) {
      r.prestata = true
      n.g.add(a.corpo)
      n.maglie[0].parent.visible = false
      // spegni() ha restituito le ossa alla riserva. Se ancora disponibili,
      // sciogli anche l'ultima posa vicina (in particolare il braccio dell'alt).
      if (r.mix && G.corpi.pronti.has(a)) {
        G.corpi.veste(a, a.stoffa, l, 0)
        const o = a.corpoVero
        if (o) {
          o.mix = r.mix; o.esce = true
          if (r.posa) { o.da = r.posa; o.leva = 1 }
        }
      }
    }
    r.t += dt
    const f = liscio(0, AVVIO_RONDA, r.t), m = a.maglie[0].morphTargetInfluences
    for (let i = 0; i < m.length; i++) {
      const via = r.ferma ? (i === FERMO.via - 1 ? n.w[P.sci] : 0) : i < 3 ? n.w[i + 1] : 0
      m[i] = r.pesi[i] + (via - r.pesi[i]) * f
    }
    G.pesi(a, m)
    const o = a.corpoVero
    if (o) {
      // La dissolvenza delle braccia di CorpiPista avviene fra 1 e .30.
      // Lasciale il tempo di chiudersi prima che spariscano le ossa.
      if (r.posa) o.leva = Math.max(0, 1 - r.t / .22) + dt / .6 // posa() toglie dt / .6 prima di interpolare
      G.corpi.anima(a, o, l, dt)
    }
  }
  restituisci(u) {
    const r = u.ronda, a = r.da
    if (r.prestata) {
      if (!a.vivo) {
        const o = this.gente.corpi.pronti.get(a)
        if (o && o.da === r.posa) o.leva = 0
        this.gente.corpi.svesti(a)
      }
      a.g.add(a.corpo)
      u.f.maglie[0].parent.visible = true
    }
    r.finita = true
    r.pesi = r.posa = null
  }
  lascia(u) {
    const n = u.f
    if (n) {
      n.aPiedi?.via()
      if (u.ronda) {
        if (!u.ronda.finita) this.restituisci(u)
        this.az.sangue.pulisci(n.maglie[0])
        for (const q of n.maglie) q.material = n.civile
        u.ronda = null
      }
      this.veri.lascia(n)
      if (n.g.parent !== this.M.scena) this.M.scena.add(n.g)
      n.g.scale.setScalar(1); n.preso = null; n.vivo = false; n.g.visible = false; n.arma.visible = false; u.f = null
    }
    if (u.mezzo) { u.mezzo.g.visible = false; u.mezzo.libera = true; u.mezzo = null }
  }
  parla(u, testo, s = 2.2) { if (u?.f && Math.hypot(u.x - this.d.x, u.z - this.d.z) < 60) dice(u.f, testo, s, 2.35, 4, 'sei ricercato') }

  /** Le forme e i pesi: morbidi, come per la gente. */
  veste(u, dt, d) {
    const n = u.f ?? this.figura(u); if (!n) return; const G = this.gente, T = this.w ??= new Float32Array(SERVIZIO), l = Math.hypot(u.x - d.x, u.z - d.z); T.fill(0); let k = 7; u.y = this.T.altezza(u.x, u.z); n.g.visible = l < 260; n.t = (n.t ?? 0) + dt
    if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false; n.arma.visible = !u.terra && !u.senzaPistola && (u.mira > 0 || n.lampo>-.17 || (this.arresto?.guardia === u && u.arrivato && n.w[P.mira] > 0.6)); n.fiamma.visible = (n.lampo = (n.lampo ?? 0) - dt) > 0
    if (u.terra) { k = this.az.panico.aTerra(n, n.azione, dt, d, l, T); if (!n.azione) return; u.x = n.x; u.z = n.z }
    else if (u.tipo === 'moto') T[u.mira > 0 ? P.passeggero : P.guida] = 1
    else {
      const A = this.arresto, v = u.v, c = limita(u.curva * 1.15, -1, 1), r = 1 - Math.abs(c), t = n.t
      if (A && (u === A.guardia || u === A.agente)) { if (u.arrivato) { if (u === A.guardia) T[P.mira] = 1; else if (A.t > DURA.mani) T[P.manette] = 1; else T[P.alt] = 1 } else T[P.fermo] = 1 }
      else if (u.varco && v<3) allontana(T,5+this.caccia.t-u.fineGuida,u)
      else if (u.mira > 0 || n.lampo > -0.25) { if (v < 2.5) { T[P.rincula]=recupero(n.lampo); T[P.mira]=1-T[P.rincula] } else T[P.miraSci] = 1; k = 13 }
      else if (u.radioFino>this.caccia.t && v<6) {
        const a=Math.sin(Math.PI*(u.radioFino-this.caccia.t)/.87)
        T[P.radio]=Math.sqrt(Math.max(0,a));T[v>1.2?P.sci:P.fermo]=1-T[P.radio]
      }
      else if (u.piede && (u.piede.fase !== 'corre' || v > 1.2)) T[P.sci] = 1 // le gambe e le braccia le fa agenti-passo.js
      else if (v < 1.2) { if (this.caccia.stato === 'insegue' && l < 14) T[P.alt] = 1; else if ((t + n.i * 2.7) % 9 < 3.4) T[P.radio] = 1; else T[P.fermo] = 1 }
      else if (v < 5.2 && (u.pend ?? 0) < 0.06) { n.passo=(n.passo??n.i*2.39)+dt*(4.4+.98*v); const b=.5+.5*Math.sin(n.passo); T[P.spingeA] = b; T[P.spingeB] = 1 - b }
      else { T[P.sinistra] = Math.max(0, c); T[P.destra] = Math.max(0, -c); const uovo = liscio(9, 15, v) * (l > 18 ? 1 : 0.4); T[P.uovo] = r * uovo; if (u.carica > 0 && l < 9) { T[P.uovo] *= 0.3; T[P.miraSci] = 0 } }
    }
    if (!u.terra) {
      n.vc = u.v
      if (u.tipo === 'moto') { const m = u.mezzo ?? (u.mezzo = this.slitta(!!u.esercito)); m.passo(dt, u, l < 90 ? this.az.scena?.fxAp.sp : null); if (n.g.parent !== m.telaio) { m.telaio.add(n.g); n.corpo.rotation.set(0, 0, 0); n.corpo.position.set(0, 0, 0) } n.g.position.set(0, 0, 0); n.g.quaternion.identity(); n.corpo.rotation.z = -limita(u.curva ?? 0, -1, 1) * 0.07; n.x = u.x; n.z = u.z; n.yaw = u.yaw }
      else { G.posa(n, u.x, u.z, u.yaw, 0.035); const sp = this.az.scena?.fxAp.sp; if (sp && l < 55 && Math.abs(u.curva) > 0.35 && u.v > 6) for (let q = 0; q < 2; q++) { const s = Math.sign(u.curva); sp.lancia(u.x, u.y + 0.06, u.z, -Math.cos(u.yaw) * s * caso(1.5, 4) + Math.sin(u.yaw) * u.v * 0.3, caso(0.8, 2.6), Math.sin(u.yaw) * s * caso(1.5, 4) + Math.cos(u.yaw) * u.v * 0.3, q ? 0.3 : 0.045, q) } }
    }
    const r = u.ronda
    let dtPosa = dt
    if (r && !r.finita) {
      const libero = !u.terra && !n.arma.visible && !this.arresto && !r.da.vivo
      // Le quattro pose sugli sci esistono in entrambe le serie. Su
      // queste l'inclinazione continua a seguire la nuova traiettoria.
      if (!libero || r.t + dt >= AVVIO_RONDA - 1e-8) this.restituisci(u)
      else if (r.ferma) {
        // Dal bordo distende le braccia e si raccoglie appena prende velocità.
        // La forma "via" è esattamente lo sci di base dell'inseguimento.
        T.fill(0)
        T[P.sci] = Math.max(n.w[P.sci], liscio(.1, 1.4, u.v))
        T[P.fermo] = 1 - T[P.sci]
      } else if (T[P.radio] || u.v < 5.2) dtPosa = 0
    }
    const f = -Math.expm1(-dtPosa*k), w = n.w, m = n.maglie[0].morphTargetInfluences; for (let i = 0; i < SERVIZIO; i++) { w[i] += (T[i] - w[i]) * f; if (i) m[i - 1] = w[i] } G.pesi(n, m); const o = l < 45; if (n.ombra !== o) { n.ombra = o; for (const q of n.maglie) q.castShadow = o }
    // da lontano la figura di tutti, in divisa; durante il cambio di ronda si vede ancora il corpo di chi c'era
    affida(n, [0, 2, 1][n.taglia], `${n.taglia}${u.esercito ? 'e' : 'c'}`, () => inDivisa(n.i, u.esercito ? uniforme : DIVISA)); n.nascosta = !!(r && !r.finita)
    if (r && !r.finita) return this.raccorda(u, dt, l)
    // Per ogni rondista lo stesso profilo vicino, indipendente dal posto libero.
    const profilo = r ? (r.da.taglia === 4 ? 2 : 0) : n.i % 3
    const c = this.az.scena?.c.position, chi = (this.agenti ??= [5, 12, 23].map((seme, i) => ({ nome: `agente${i}`, spec: divisa(seme), colori: COLORI_DIVISA, mosse: (this.punti ??= puntiDi(mosseServizio())) })))[profilo]; if(n.arma.visible) impugna(n.arma,chi.mosse,w,recupero(n.lampo))
    if (c) this.veri.veste(n, espressione(n,u.esercito ? (this.alpino ??= alpino(chi.mosse)) : chi,w,dt), w, Math.hypot(u.x - c.x, u.y + 1 - c.y, u.z - c.z), dt) // da vicino il corpo con le ossa
  }
  slitta(esercito=false) { let m = this.moto.find((q) => q.libera && !!q.esercito===esercito); if (!m) { m = new Motoslitta(this.M.scena, (x, z) => this.T.altezza(x, z), esercito); m.esercito=esercito; m.orme = this.M.altezza ? orme(this.M) : null; this.moto.push(m) } m.libera = false; return m }

  /** Colpito da te. L'elicottero incassa e dopo un po' se ne va fumando; dalla motoslitta si cade, e lei prosegue da sola. */
  colpito(u, e, S) {
    if (u.tipo === 'eli') { u.danni = (u.danni ?? 0) + (e.come === 'botto' ? 3 : 1); for (let i = 0; i < 6; i++) this.az.granate.fumo?.lancia(2, e.x, e.y, e.z, caso(-4, 4), caso(-1, 4), caso(-4, 4), 0.05, 0.4, 1, 0.8, 0.4); if (u.danni >= 5) { u.via = true; u.fuma = true } return false }
    const n = u.f; if (!n || u.terra) return false
    if (u.mezzo) { this.abbandonate.push({ m: u.mezzo, u: { x: u.x, z: u.z, yaw: u.yaw, v: u.v, curva: 0 } }); u.mezzo = null; this.M.scena.add(n.g); u.tipo = 'sci' }
    n.azione = null; n.x = u.x; n.z = u.z; n.yaw = u.yaw; n.vc = u.v; this.gente.posa(n, u.x, u.z, u.yaw, 0.035); u.mira = 0; u.vede = false
    if (!this.az.panico.colpito(n, e, S)) return false
    if (u.ronda && !u.ronda.finita) this.restituisci(u)
    u.terra = true; n.rialza = () => { n.azione = null; u.terra = false; u.v = 0.5; u.yaw = n.yaw; u.attesa = 3; n.corpo.scale.x = 1; n.corpo.position.set(0, 0, 0) }; return true
  }

  // ───────── Un passo
  passo(S, dt, A) {
    const d = S.d, C = this.caccia; this.d = d; this.S = S; this.A = A; if (this.fermi) { this.fermi = false } if (this.buio > 0 && !this.arresto) this.buio = Math.max(0, this.buio - dt * 1.4)
    const T=this.M.paese?.traffico
    if (T) T.allarme=!this.arresto && C.stelle>=2 && C.ultimo ? {x:C.ultimo.x,z:C.ultimo.z,stelle:C.stelle} : null
    if (this.arresto) return this.scena(S, dt, A)
    // le mani in alto da comando (dal corpo: `maniSu`)
    if (this.alzate) { this.alzate += dt; if (this.alzate > 0.7) { this.alzate = 0; C.resa(this.come(d)) } }
    if (!C.stelle && !C.unita.length && !C.voci.length) { if (this.abbandonate.length) this.resti(dt, d); this.suona(dt, d); C.passo(dt, this.come(d)); return }
    if (!this.pronti) { C.t += dt; for (const v of C.voci) v.t = Math.max(v.t, C.t + 0.3); return } this.az.gare.tregua = Math.max(this.az.gare.tregua ?? 0, 1) // ricercati non si parte per una gara
    sgombero(this,this.M.paese)
    if (C.unita.some((u) => u.piede)) this.sede.passo(dt) // la memoria dei muri invecchia anche senza arresto
    C.passo(dt, this.come(d)); this.fatti(S, A); for (const u of this.vestiti ?? []) if (!C.unita.includes(u)) this.lascia(u); this.vestiti = [...C.unita]
    if (this.arresto) return; this.vesteTutti(dt, d); this.resti(dt, d); this.suona(dt, d)
  }
  vesteTutti(dt, d) { this.lista = this.caccia.unita; for (const u of this.lista) { u.vivo = true; if (u.tipo === 'eli') this.vola(u, dt, d); else { agenteAPiedi(u, dt, d, this.M, this.orma_ ??= (x, z, r, v) => this.orma(x, z, r, v), !this.arresto && this.caccia.stato === 'insegue'); this.veste(u, dt, d); u.raggio = u.tipo === 'moto' ? 0.55 : 0.36; u.alto = u.tipo === 'moto' ? 1.6 : 1.8 } } if (this.eli && !this.lista.some((u) => u.tipo === 'eli')) { this.eli.togli(); this.eli = null } }
  /** Lo scarpone di un carabiniere si posa: l'orma, due granelli, il rumore da vicino. */
  orma(x, z, r, v) {
    const d = this.d, fx = this.az.scena?.fxAp, l = d ? Math.hypot(x - d.x, z - d.z) : 99, sx = Math.sin(r), sz = -Math.cos(r); if (!fx || l > 40) return
    fx.scarponi?.metti(x + sx * 0.02, z + sz * 0.02, sx, sz, 0.9); const y = this.T.altezza(x, z); for (let k = v > 3 ? 4 : 2; k > 0; k--) fx.sp?.lancia(x, y + 0.03, z, sx * v * 0.25 + caso(-0.4, 0.4), caso(0.2, 0.9), sz * v * 0.25 + caso(-0.4, 0.4), 0.014, 0)
  }
  vola(u, dt, d) { const E = this.eli ??= new Elicottero(this.M.scena, (x, z) => this.T.altezza(x, z), !!u.esercito), c = u.vede ? d : this.caccia.ultimo ?? d; E.passo(dt, u, c, this.az.scena?.fxAp.sp, this.az.scena?.c.position); u.y = E.y - 0.2; u.raggio = 1.5; u.alto = 2.6; if (u.fuma) this.az.granate.fumo?.lancia(0, u.x, E.y + 2.4, u.z, caso(-1, 1), 1, caso(-1, 1), 1.2, 2.2, 0.12, 0.12, 0.13) }
  resti(dt, d) { for (let i = this.abbandonate.length - 1; i >= 0; i--) { const q = this.abbandonate[i], { m, u } = q, rol = this.M.urti?.slitta(q, d, dt) ?? 0; u.v = Math.max(0, u.v - dt * 3.2); const x = u.x + Math.sin(u.yaw) * u.v * dt, z = u.z + Math.cos(u.yaw) * u.v * dt; if (this.T.urto(x, z)) u.v = 0; else { u.x = x; u.z = z } m.passo(dt, u, null); m.telaio.rotation.z += rol; if (Math.hypot(u.x - d.x, u.z - d.z) > 110) { m.g.visible = false; m.libera = true; this.abbandonate.splice(i, 1) } } }
  come(d) { return Object.assign(this.D ??= {}, { x: d.x, z: d.z, v: d.v, rotta: d.rotta, caduta: !!d.caduta, immune: d.immune, basso: d.basso, giro: d.giro, nascosto: this.S?.giro?.salita ? 'su' : this.az.giochi.percorsi.attiva ? 'via' : null, tuta: this.az.vestiti?.(), piedi: !!(d.piedi && this.M.pedone?.attivo) }) }
  suona(dt, d) {
    let s = 0, m = 0, e = 0; for (const u of this.caccia.unita) { const l = Math.hypot(u.x - d.x, u.z - d.z), k = 1 / (1 + (l / 26) ** 2); if (u.tipo === 'moto' && !u.terra) { m = Math.max(m, k * (0.35 + u.v / 24)); s = Math.max(s, k) } if (u.tipo === 'eli') e = Math.max(e, 1 / (1 + (l / 70) ** 2)) } if (this.caccia.stelle >= 3 && this.caccia.stato === 'insegue') s = Math.max(s, 0.25)
    const T=this.M.paese?.traffico
    if (T?.allarme) for(const c of T.auto) if(c.servizio) {
      const l=Math.hypot(c.x-d.x,c.z-d.z)
      s=Math.max(s,(.35+.65*Math.min(1,c.v/6))/(1+(l/34)**2))
    }
    const v = this.volumi; [s, m, e].forEach((q, i) => (v[i] += (q - v[i]) * Math.min(1, dt * 3))); if (v[0] + v[1] + v[2] > 0.002 || this.suona_) this.suoni.fondo(...v.map((q) => (q < 0.002 ? 0 : q))); this.suona_ = v[0] + v[1] + v[2] > 0.002
  }

  /** Quello che è successo in questo passo: grida, colpi, cadute, cambi di livello. */
  fatti(S, A) {
    const d = S.d, C = this.caccia
    for (const e of C.eventi.splice(0)) {
      if (e.tipo === 'stelle') { this.stelle = e.stelle; vivo.manda('ricercato', { stelle: e.stelle }); if (e.su) this.suoni.radio(); this.az.riquadro.stelle(e.stelle, e.su) }
      else if (e.tipo === 'arriva' && e.u.esercito) {
        this.suoni.radio()
        A.avviso?.(e.u.tipo==='eli' ? 'Esercito · elicottero in arrivo' : 'Esercito · motoslitta in arrivo','male',2200)
      }
      else if (e.tipo === 'alt') { this.suoni.fischietto(); this.parla(e.u, uno(['Alt! Carabinieri!', 'Carabinieri. Si fermi.', 'Alt! Si fermi!'])) }
      else if (e.tipo === 'avviso') { this.suoni.fischietto(); this.parla(e.u, 'Si fermi o sparo!') }
      else if (e.tipo === 'ritrovato') { this.suoni.fischietto(); this.parla(C.vicina(d), 'È lì, sulla pista.') } else if (e.tipo === 'perso') { this.parla(C.vicina(d), uno(['Non si vede più.', 'Contatto perso.', 'Cercate nel bosco.'])); this.suoni.radio() }
      else if (e.tipo === 'scatto') { if (Math.random() < 0.4) this.parla(e.u, uno(['Si fermi!', 'Basta, si fermi.']), 1.4) } else if (e.tipo === 'stanco') this.parla(e.u, uno(['Vai tu, io non ce la faccio.', 'Serve un’altra pattuglia.']))
      else if (e.tipo === 'scende') { if (Math.random() < 0.7) this.parla(e.u, uno(['Giù gli sci, a piedi!', 'Fermo lì! Ti prendo di corsa.', 'Non scappi, eh!'])) }
      else if (e.tipo === 'cambiato') A.avviso('Tuta nuova: non ti riconoscono', 'bene', 2200)
      else if (e.tipo === 'scappato') { A.avviso('Seminati!', 'bene', 2200); this.suoni.radio() }
      else if (e.tipo === 'vuoto') this.suoni.colpito?.(0.4)
      else if (e.tipo === 'placca') { if (e.piedi) d.immune = 0 /* a piedi si è sempre al sicuro dalle cadute, non da chi ti prende per le gambe */; if (cadi(d, 'placcato', Math.random() < 0.5 ? -1 : 1)) { this.suoni.colpito(1); e.u.v *= 0.4 } }
      else if (e.tipo === 'spara') this.tiro(e.u, e.preso, S)
      else if (e.tipo === 'arresto') this.comincia(S, A, e)
    }
  }
  tiro(u, preso, S) {
    const n = u.f, d = S.d; if (!n) return; const l = Math.hypot(u.x - d.x, u.z - d.z), pan = this.az.panico.pan(u); n.lampo = 0.06; this.suoni.sparo('pistola', l, pan); const o = n.arma.getWorldPosition(V()); this.az.granate.fumo?.lancia(0, o.x, o.y + 0.05, o.z, caso(-0.3, 0.3), 0.6, caso(-0.3, 0.3), 0.22, 0.9, 0.75, 0.77, 0.8); vivo.manda('sparo', { x: o.x, y: o.y, z: o.z, dx: (d.x - o.x) / l, dy: 0, dz: (d.z - o.z) / l, da: 'carabinieri' })
    if (preso) return this.az.ferito(S, 0.2, u.x, u.z); this.suoni.sibilo(pan); const a = caso(-1, 1), x = d.x + Math.cos(a) * caso(0.7, 2.4) * (Math.random() < 0.5 ? -1 : 1), z = d.z + Math.sin(a) * 2, y = this.T.altezza(x, z), sp = this.az.scena?.fxAp.sp; if (sp) for (let k = 0; k < 9; k++) sp.lancia(x, y + 0.05, z, caso(-0.8, 0.8), caso(1.5, 4.2), caso(-0.8, 0.8), k % 3 ? 0.045 : 0.28, k % 3 ? 0 : 1)
  }

  // ───────── L'arresto
  resa(giu) { this.alzate = giu ? this.alzate || 0.001 : 0 }
  /** Le mani alzate davanti alla fotocamera: con i carabinieri vicini vogliono dire «mi arrendo», non «pausa». */
  maniSu(S) { return !this.arresto && !!this.caccia.stelle && !!S?.d && this.caccia.resa(this.come(S.d)) }
  comincia(S, A, { come, stelle }) {
    if (!vivo.occupa('arresto', 3)) vivo.azzera(), vivo.occupa('arresto', 3); const d = S.d, C = this.caccia, L = C.unita.filter((u) => !u.terra && u.tipo !== 'eli' && u.f).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z)); this.az.posaArmi()
    for (const u of L.slice(0, 2)) if (u.tipo === 'moto') { this.abbandonate.push({ m: u.mezzo, u: { x: u.x, z: u.z, yaw: u.yaw, v: u.v, curva: 0 } }); u.mezzo = null; u.tipo = 'sci'; this.M.scena.add(u.f.g); u.f.w.fill(0); u.f.w[P.fermo] = 1 }
    this.arresto = { t: 0, come, stelle, agente: L[0], guardia: L[1], multa: 0, ritmo: caso(0.92, 1.1), lato: Math.random() < 0.5 ? -1 : 1 }; for (const u of L) { u.arrivato = false; u.tappe = u.giro = null; u.pensa = u.dev = u.guarda = 0; u.mira = 0; u.carica = 0 } this.parla(L[0], come === 'resa' ? 'Così va bene. Mani in alto.' : 'È finita. Mani in alto.', 2); this.suoni.fischietto()
  }
  scena(S, dt, A) {
    const Q = this.arresto, d = S.d, prima = Q.t; if (d.caduta && Q.t < 0.4 && (Q.aspetta = (Q.aspetta ?? 0) + dt) < 3.6) { this.vesteTutti(dt, d); return } Q.vero = (Q.vero ?? 0) + dt; Q.ritmo ??= caso(0.92, 1.1) /* arriva anche da fermo-scena.js */; Q.t += dt * Q.ritmo
    // le manette scattano quando lui è arrivato davvero, non al secondo giusto; se proprio non arriva, si va al buio senza
    if (!Q.fatto && !Q.salto && prima <= DURA.mani && Q.t > DURA.mani && !(Q.agente?.arrivato && Q.pronto)) { Q.t = DURA.mani; if (!Q.agente || Q.agente.terra || (Q.manca = (Q.manca ?? 0) + dt) > 5) { Q.salto = true; Q.t = DURA.manette } }
    const t = Q.t
    d.v = Math.max(0, d.v - dt * 14); if (t > 0.6) d.v = 0; d.spigolo = (d.spigolo ?? 0) * (1 - Math.min(1, dt * 5)); d.immune = Math.max(d.immune ?? 0, 0.5)
    if (!Q.fatto) this.posti(Q, d, dt)
    this.vesteTutti(dt, d); this.suona(dt, d)
    if (!Q.salto && prima < DURA.mani + 0.5 && t >= DURA.mani + 0.5) { this.az.armi.via(); this.az.granate.via(); // il fucile lo prendono loro
      this.suoni.manette(); this.parla(Q.agente, 'Lei viene con noi', 2) }
    this.buio = t < DURA.via ? liscio(DURA.manette, DURA.buio, t) : 1 - liscio(DURA.via + 0.1, DURA.fine, t)
    if (!Q.fatto && t >= DURA.buio + 0.1) { // al buio: multa, armi via, e si è già alla stazione a valle
      Q.fatto = true; const io = this.az.io; Q.multa = Math.min(io.monete ?? 0, 15 * Q.stelle + 5); if (Q.multa) A.moneta(-Q.multa); this.az.armi.via(); this.az.granate.via(); this.az.ferite = 0; if (this.az.tuta) this.az.sangue.pulisci(this.az.tuta); const [x, z, r] = this.valle(d); (A.sposta ?? ((a, b, c) => S.giro.vai(a, b, c)))(x, z, r); this.congeda(); this.az.panico.calma(); vivo.manda('arresto', { multa: Q.multa }); vivo.manda('ricercato', { stelle: 0 }); this.az.riquadro.stelle(0)
    }
    if (Q.fatto) d.v = Math.min(d.v, 0.5)
    if (t >= DURA.fine) { this.arresto = null; this.buio = 0; vivo.lascia('arresto'); A.avviso(Q.multa ? `Multa: ${Q.multa} monete` : 'Rilasciato', 'info', 2600) }
  }
  guardaAttorno(d, dt) { this.sede.passo(dt); if (this.arresto) this.arresto.y = d.y ?? this.T.altezza(d.x, d.z)
    this.attorno = [...(this.gente?.lista ?? []).filter((c) => c.vivo && c.g.visible && Math.hypot(c.x - d.x, c.z - d.z) < 9), ...(this.M.persone?.vicine?.(d.x, d.z, 9, []) ?? [])]
  }
  /** Sugli sci ci si sposta di due passettini fino a (x, z); chi è a piedi ci va coi suoi piedi. */
  passetti(Q, x, z, d, dt) { const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); Q.va = Math.min((Q.va ?? 0) + dt * 2.5, 1.3, l * 3 + 0.05); if (l > 0.01) { const k = Math.min(1, Q.va * dt / l); d.x += dx * k; d.z += dz * k; d.s = -d.z } }
  /** Dove si mettono tutti e tre, guardando che cosa c'è attorno, e come ci arrivano. */
  posti(Q, d, dt) {
    const H = this.sede; this.guardaAttorno(d, dt)
    if (!Q.q && d.v < 0.3 && !d.caduta) { Q.q = H.scegli({ x: d.x, z: d.z, r: d.rotta }, Q.lato); Q.lato = Q.q.lato; Q.daQ = Q.vero; if (d.piedi && Math.hypot(Q.q.x - d.x, Q.q.z - d.z) + Math.abs(verso(d.rotta, Q.q.r)) > 0.08) d.piedi.porta = { x: Q.q.x, z: Q.q.z, rotta: Q.q.r, svelto: false, fine: () => {} } }
    const q = Q.q ?? { x: d.x, z: d.z, r: d.rotta }
    if (Q.q && !d.piedi) { // sugli sci: due passettini e ci si gira
      const g = verso(d.rotta, q.r); this.passetti(Q, q.x, q.z, d, dt); Q.gira = Math.min((Q.gira ?? 0) + dt * 5, 2.2, Math.abs(g) * 4 + 0.02); d.rotta += Math.sign(g) * Math.min(Math.abs(g), Q.gira * dt)
    }
    Q.pronto = !!Q.q && Math.hypot(q.x - d.x, q.z - d.z) < 0.15 && Math.abs(verso(d.rotta, q.r)) < 0.2
    const io = { x: d.x, z: d.z, r: 0.6 }, va = (u, x, z, a, svelto) => H.cammina(u, x, z, a, dt, [io, ...[Q.agente, Q.guardia].filter((o) => o && o !== u).map((o) => ({ x: o.x, z: o.z, r: 0.6 }))], svelto), avanti = Math.atan2(Math.sin(q.r), -Math.cos(q.r))
    if (Q.agente) va(Q.agente, ...punto(q, -DIETRO, 0), avanti, 9)
    if (Q.guardia) { let [gx, gz] = punto(q, GUARDIA[0], GUARDIA[1] * Q.lato); if (!Q.salto && Q.t > DURA.mani + 0.5) { const [a, b] = punto(q, 0.3, 1.95 * Q.lato); if (H.sta(a, b)) { gx = a; gz = b } } /* ammanettato: viene al tuo fianco, invece di restare a metà fuori dal quadro */ va(Q.guardia, gx, gz, Math.atan2(q.x - gx, q.z - gz), 7) }
    for (const u of this.caccia.unita) if (u !== Q.agente && u !== Q.guardia && !u.terra) { if (u.tipo === 'eli') { this.caccia.muovi(u, dt, this.come(d), {}); continue } const l = Math.hypot(u.x - d.x, u.z - d.z), a = Math.atan2(d.x - u.x, d.z - u.z); if (l > 7) va(u, d.x, d.z, a, 6); else { u.v = Math.max(0, u.v - dt * 9); u.curva = 0; u.yaw += verso(u.yaw, a) * Math.min(1, dt * 3) } }
  }
  /** Vicino alla stazione a valle più prossima, su neve libera, girato verso la pista e fuori dall'imbarco. */
  valle(d) {
    const I = this.M.impianti.reduce((a, b) => (Math.hypot(b.valle[0] - d.x, b.valle[1] - d.z) < Math.hypot(a.valle[0] - d.x, a.valle[1] - d.z) ? b : a)), [vx, vz] = I.valle; let meglio = null, voto = -1e9
    for (let r = 16; r <= 64; r += 4) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = vx + Math.sin(a) * r, z = vz + Math.cos(a) * r; if (this.M.urto(x, z) || this.M.urto(x + 2, z) || this.M.urto(x - 2, z) || this.M.urto(x, z + 2) || this.M.urto(x, z - 2)) continue; const q = this.q ??= {}, m = Math.min(this.M.piste.vicina(x, z, q).margine, this.M.piste.vicina(x + (x - vx) / r * 6, z + (z - vz) / r * 6, q).margine), h = 0.5, /* anche la camera, sei metri dietro, deve stare in pista: i cartelloni sono ai bordi */ p = Math.hypot(this.T.altezza(x + h, z) - this.T.altezza(x - h, z), this.T.altezza(x, z + h) - this.T.altezza(x, z - h)), v = Math.min(4, m) - r * 0.06 - p * 5; if (v > voto) { voto = v; meglio = [x, z] } }
    const [x, z] = meglio ?? [vx - I.ux * 18, vz - I.uz * 18]; return [x, z, Math.atan2(vx - x, z - vz)] // guardando la seggiovia, che riporta su
  }
  /** Tu: prima le mani in alto, poi dietro la schiena. */
  vesti(p) {
    const Q = this.arresto; if (!Q || Q.fatto) return; const t = Q.salto ? DURA.mani : Q.t, su = liscio(0.1, 0.7, t), giu = liscio(DURA.mani + 0.1, DURA.mani + 0.8, t), m = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k), B = p.braccia; p.tiene = this.az.armi.gruppo ? p.tiene : null; p.spinge = 0; p.uovo = 0; p.punta = null
    const alte = { sopraS: [-0.78, -0.4, 0.42], sopraD: [0.76, -0.46, 0.45], sottoS: [-0.24, 0.94, 0.2], sottoD: [0.2, 0.94, 0.26] }, dietro = { sopraS: [-0.26, -0.84, -0.48], sopraD: [0.26, -0.84, -0.48], sottoS: [0.74, -0.6, -0.31], sottoD: [-0.74, -0.6, -0.31] }
    // gomiti sotto le spalle e un po' avanti, come chi si arrende davvero; le mani si aprono, i bastoni cadono; dietro la schiena i polsi restano dritti, vicini, col pollice in su
    const molla = liscio(0.15, 0.5, t); p.mani = [0, 1].map(() => (molla > 0.2 ? 'tesa' : 'bastone')); if (giu > 0.6) p.mani = ['sciolta', 'sciolta']; p.pollice = [-1, 1].map((f) => ({ verso: [-f * (1 - giu), giu, 0.25 * giu], k: molla, cade: t - 0.22 })); p.manette = liscio(DURA.mani + 0.5, DURA.mani + 0.8, t)
    p.braccia = Object.fromEntries(Object.keys(alte).map((k) => [k, m(m(B?.[k] ?? alte[k], alte[k], su), dietro[k], giu)])); p.bustoAvanti = (p.bustoAvanti ?? 30) + (12 + 10 * giu - (p.bustoAvanti ?? 30)) * su; p.testaS = (p.testaS ?? 0) * (1 - su) - 14 * giu; p.piega = (p.piega ?? 40) + (22 - (p.piega ?? 40)) * su
  }
  /** La camera: tre momenti (tutti e tre, i polsi, le facce), ognuno dal primo punto da cui si vede davvero. */
  regia(d, pos, mira) {
    const Q = this.arresto; if (!Q || Q.fatto || !Q.q) return; const t = Q.salto ? 0 : Q.t, H = this.sede, q = Q.q, y0 = d.y ?? this.T.altezza(d.x, d.z), n = t < DURA.mani + 0.1 ? 0 : t < DURA.mani + 1.35 ? 1 : 2, m = this.az.scena?.verticale ? 1.16 : 1.04 /* col telefono in piedi un altro passo indietro */
    if (n !== Q.taglio) { if (n && this.az.scena) this.az.scena.salta = true; Q.taglio = n; Q.vista = H.taglio(q, n, y0, Math.random, n ? null : [Q.agente, Q.guardia].filter(Boolean).flatMap((u, i) => [{ x: u.x, z: u.z }, ...(i ? [punto(q, GUARDIA[0], GUARDIA[1] * Q.lato)].map(([x, z]) => ({ x, z })) : [])]) /* nemmeno loro due davanti a te */, m); Q.stretta = Q.vista.k; Q.scorre = caso(0.05, 0.13) * (Math.random() < 0.5 ? -1 : 1); Q.daTaglio = Q.vero }
    const s = Q.vista.s, da = Q.vero - Q.daTaglio, a = Q.scorre * (n ? 0.35 : 1) * Math.min(da, 4), c = Math.cos(a), e = Math.sin(a), [mx, mz] = punto(q, s[3], s[4]), [px, pz] = punto(q, (s[0] * c - s[1] * e) * m, (s[0] * e + s[1] * c) * m), A = [mx, y0 + s[5], mz], B = [px, Math.max(y0 + s[2], this.T.altezza(px, pz) + 0.8), pz]
    const l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), libera = Math.max(0.28, H.vista(A, B, true) / l); Q.stretta = libera < Q.stretta ? libera : Q.stretta + (libera - Q.stretta) * 0.04 // davanti a un muro ci si avvicina subito, poi si torna piano
    const k = n ? 1 : liscio(0, 1.1, Q.vero - Q.daQ), g = Q.stretta, C = [0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * g); pos.x += (C[0] - pos.x) * k; pos.y += (C[1] - pos.y) * k; pos.z += (C[2] - pos.z) * k; mira.x += (A[0] - mira.x) * k; mira.y += (A[1] - mira.y) * k; mira.z += (A[2] - mira.z) * k
    if (n) for (const c of this.gente.lista) if (c.vivo && c.g.visible) { const w = limita(((c.x - A[0]) * (C[0] - A[0]) + (c.z - A[2]) * (C[2] - A[2])) / ((C[0] - A[0]) ** 2 + (C[2] - A[2]) ** 2 || 1), 0.12, 1.15); if (Math.hypot(A[0] + (C[0] - A[0]) * w - c.x, A[2] + (C[2] - A[2]) * w - c.z) < 0.7) c.g.visible = false } // solo chi copre davvero, e solo sullo stacco
  }

  // ───────── Seggiovia, gare, chiusura, cartina
  salita(S, dt, A) { this.d = S.d; this.S = S; this.A = A; const C = this.caccia; if (!C.stelle && !C.unita.length) return this.suona(dt, S.d); C.passo(dt, { ...this.come(S.d), nascosto: 'su' }); this.fatti(S, A); for (const u of this.vestiti ?? []) if (!C.unita.includes(u)) this.lascia(u); this.vestiti = [...C.unita]; this.vesteTutti(dt, S.d); this.suona(dt, S.d) }
  /** In gara l'inseguimento sta fermo e non si vede. */
  fermo() { if(this.M.paese?.traffico) this.M.paese.traffico.allarme=null; if (this.fermi) return; this.fermi = true; for (const u of this.caccia.unita) this.lascia(u); this.caccia.unita.length = 0; if (this.eli) { this.eli.togli(); this.eli = null } this.volumi.fill(0); if (this.suona_) this.suoni.fondo(0, 0, 0); this.suona_ = false }
  congeda() { if(this.M.paese?.traffico) this.M.paese.traffico.allarme=null; for (const u of this.caccia.unita) this.lascia(u); for (const q of this.abbandonate) { q.m.g.visible = false; q.m.libera = true } this.abbandonate.length = 0; if (this.eli) { this.eli.togli(); this.eli = null } this.caccia.azzera(); this.vestiti = []; this.lista = []; this.stelle = 0 }
  azzera() { this.congeda(); if (this.arresto) { this.arresto = null; vivo.lascia('arresto') } this.buio = 0; this.alzate = 0; this.volumi.fill(0); if (this.suona_) this.suoni.fondo(0, 0, 0); this.suona_ = false }
  /** Sulla cartina: la zona dove ti cercano, e chi ti cerca. */
  mappa(tela, mappa, x, z) {
    const C = this.caccia; if (!C.stelle || !C.ultimo) return; const c = tela.getContext('2d'), L = tela.width, k = L / 160, [a, b] = mappa.P([x, z]), Q = (p, q) => { const [u, v] = mappa.P([p, q]); return [(u - a) * k + L / 2, (v - b) * k + L / 2] }, m = mappa.M.M.passo, lampo = (C.t * 2.2) % 1 < 0.5
    c.save(); c.beginPath(); c.arc(L / 2, L / 2, L / 2, 0, 7); c.clip(); const [u, v] = Q(C.ultimo.x, C.ultimo.z); c.beginPath(); c.arc(u, v, C.raggio / m * k, 0, 7); c.fillStyle = C.visto ? 'rgba(214,32,42,.24)' : 'rgba(35,86,220,.2)'; c.fill(); c.lineWidth = 4; c.setLineDash(C.visto ? [] : [10, 8]); c.strokeStyle = C.visto ? '#d6202a' : '#2356dc'; c.stroke(); c.setLineDash([])
    for (const o of C.unita) if (!o.terra) { let [p, q] = Q(o.x, o.z); const e = Math.hypot(p - L / 2, q - L / 2), R = L / 2 - 12; if (e > R) { p = L / 2 + (p - L / 2) * R / e; q = L / 2 + (q - L / 2) * R / e } c.beginPath(); c.arc(p, q, o.tipo === 'sci' ? 7 : 10, 0, 7); c.fillStyle = lampo === !!(o.n % 2) ? '#2356dc' : '#d6202a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke() } c.restore(); mappa.freccia(c, L / 2, L / 2, this.d?.rotta ?? 0, L / 12)
  }
}
