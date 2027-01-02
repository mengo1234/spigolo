// I Krampus nel gioco: qui la giornata (krampus-giornata.js) e lo sguardo (krampus.js) prendono un corpo (krampus-corpo.js) e un modo di muoversi (krampus-mosse.js), e il villaggio si monta.
// Si accende da copione.js quando ci si avvicina, e si aggiorna a ogni quadro dal mondo aperto: anche a piedi, quando la storia tace.
// La rotta della giornata gira al contrario del giro dei corpi: giro = π − rotta. I corpi stanno in un solo gruppo, coi numeri piccoli, piantato in mezzo al villaggio.
import * as THREE from 'three'
import { Krampus, CHI } from './krampus.js'
import { pistaDi, posti } from './krampus-giornata.js'
import { KrampusCorpo, KRAMPUS } from './krampus-corpo.js'
import { Mosse } from './krampus-mosse.js'
import { Guida } from './krampus-guida.js'
import { sobrio } from './krampus-sobrio.js'
import { scosta, congeda, coperto, occhioVero } from './krampus-distanza.js'
import { Corpo } from './movimenti.js'
import { villaggio, POSTI, CENTRO, quotaPark, versoLocale, pavimento } from './krampus-villaggio.js'
import { NelBianco, battiVillaggio } from './krampus-neve.js'
import { protetti } from './bambini-salvi.js'
import { Intorno } from './krampus-intorno.js'
import { InMano, Armeria } from './krampus-inmano.js'
import { Maschere } from './krampus-maschere.js'
import { Botte } from './krampus-botte.js'
import { compilaPrima } from './ombre.js'
import { vivo } from './vivo.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { getto } from './krampus-spruzzo.js'
import { materiaNeve, pallaPigiata } from './palle-neve.js'
import { mira } from './impatto-neve.js'
import { dovePalla } from './krampus-neve-gesti.js'

const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = () => new THREE.Vector3(), A = V(), DIR = V(), OX = CENTRO.x, OZ = CENTRO.z
/** Da che distanza c'è il villaggio, da che distanza chi ci vive ha un corpo, e quanti corpi insieme. */
const LONTANO = { villaggio: 950, smonta: 1300, corpo: 95, via: 130, corpi: 7 }
/** Chi ha la maschera votata dalla regia. Gli altri restano fuori dal gioco finché parlato non scrive che è pubblicata, anche se il corpo c'è già. */
const PRONTI = new Set(['murl', 'vroni', 'zottel', 'zack', 'perchta', 'ploff', 'lumpi', 'gidi', 'urschl', 'hias', 'hois', 'burga', 'vigil', 'nandl'])
/** Quanta luce c'è a quell'ora: la giornata la sente così, non guarda l'orologio. */
const luceDi = (h) => { const q = (a, b) => { const t = lim((h - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }; return q(6.6, 8.2) * (1 - q(16.4, 17.9)) }
/** I colpi con le armi li farà krampus-mosse.js: finché non ci sono si vede lo spintone, chi va giù si siede e chi si arrende alza le mani. */
const LITE_GESTI = {
  arma: (d) => (d.arma === 'mani' ? null : ['impugna', { arma: d.arma }]), carica: (d) => (d.arma === 'mani' ? ['spintone', { tempo: d.tempo }] : ['colpo', { arma: d.arma, tempo: d.tempo }]), para: () => ['para'], posa: () => ['ripone'],
  chiama: (d) => (d.con === 'corno' ? ['suonaCorno', { tempo: d.tempo }] : ['vanto']), aTerra: () => ['resa'], stordito: () => ['resa'], colpo: () => null, rabbia: () => null, finita: () => null,
}
const GESTO = { ride: 'ride', petto: 'vanto', accusa: 'fissa', saluta: 'rispetto', applaude: 'ride' }

let legno, ferro
/** Due assi di frassino con la punta tirata su a vapore, l'attacco a cinghia: sci da nomadi. L'origine è sotto il piede. */
function sci(k) {
  legno ??= new THREE.MeshStandardMaterial({ color: 0x7a4f2a, roughness: .55 }); ferro ??= new THREE.MeshStandardMaterial({ color: 0x1d1813, roughness: .8 }); const G = new THREE.Group(), n = 28, L = 1.86 * k, p = [], idx = []
  for (let i = 0; i <= n; i++) { const t = i / n, z = (t - .44) * L, su = .17 * Math.max(0, (t - .84) / .16) ** 2 + .02 * Math.max(0, (.06 - t) / .06), w = .044 * (t > .93 ? Math.sqrt(Math.max(.02, 1 - ((t - .93) / .07) ** 2)) : 1 - .16 * Math.sin(PI * lim(t / .9, 0, 1))), h = .012 + .010 * Math.sin(PI * lim(t, 0, 1)); p.push(-w, su, z, w, su, z, -w, su + h, z, w, su + h, z) }
  for (let i = 0; i < n; i++) { const a = i * 4, b = a + 4; for (const [q, r] of [[1, 0], [2, 3], [0, 2], [3, 1]]) idx.push(a + q, a + r, b + q, b + q, a + r, b + r) } idx.push(0, 1, 2, 1, 3, 2); { const a = n * 4; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); g.dispose(); const m = new THREE.Mesh(f, legno); G.add(m)
  for (const [z, w] of [[.07, .055], [-.12, .05]]) { const c = new THREE.Mesh(new THREE.TorusGeometry(w * k, .007, 6, 18, PI), ferro); c.position.set(0, .022, z * k); c.scale.y = 1.5; G.add(c) } G.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true }); return G
}

let sferaNeve
/** La palla che ha fra le mani: la stessa neve di tutte le altre. */
function pallaInMano(G) { const g = new THREE.Mesh(sferaNeve ??= pallaPigiata(.7), materiaNeve()); g.castShadow = true; g.name = 'palla del krampus'; G.add(g); return g }
/** Uno di loro col suo corpo. La giornata dice dove va; qui ci va lui, coi suoi passi. */
class Vivo {
  constructor(S, k, corpo) {
    this.S = S; this.k = k; this.corpo = corpo; this.vero = true; const c = this.c = new Corpo(corpo.P, k.i * 7 + 3, .6); this.neve = new NelBianco(S.M, { x: OX, z: OZ }); c.suolo = (x, z) => S.suolo(x + OX, z + OZ) - this.neve.giu; this.M = new Mosse(c, { seme: k.i * 7 + 3, evento: (n, d) => this.succede(n, d), indole: { coraggio: k.chi.reazione === 'timido' ? .3 : .75, robusto: lim((k.chi.statura ?? 1) - .4, .3, 1), nervi: .5 } }); this.M.riga = -1; this.guida = new Guida(this.M, k, { banda: S.K.banda, origine: { x: OX, z: OZ }, vede: (x, z) => S.vede(x, z) })
    this.botte = new Botte(this.M, k, { x: OX, z: OZ }, (x, z) => S.K.banda.libero(x, z)); this.arma = new InMano(corpo.gruppo, k.i); this.sci = [sci(corpo.P.scala), sci(corpo.P.scala)]; for (const s of this.sci) { s.visible = false; corpo.gruppo.add(s) }
    // la camera dei dialoghi lo cerca fra gli attori (inquadrature.js)
    this.attore = { chi: k.chi, pronto: true, s: { gruppo: { get visible() { return corpo.gruppo.visible }, set visible(_) {}, position: new THREE.Vector3() }, dettaglio() {} }, occhio: (v = V()) => this.osso(v, 'Head', .07, .10), petto: (v = V()) => { const a = this.osso(V(), 'Spine2', .05, 0); this.osso(v, 'Spine2', .05, .3).sub(a).y = 0; return v.normalize() } /* un verso, come fronte: la camera sceglie su dove è girato il corpo */, fronte: (v = V()) => { const a = this.osso(V(), 'Head', .07, 0); return this.osso(v, 'Head', .07, .3).sub(a).normalize() }, volto: null, g: null }
  }
  osso(v, n, su, av) { this.c.posa.punto(v, n, 0, su, av); return v.set(v.x + OX, v.y, v.z + OZ) }
  succede(n, d) { this.S.succede(this, n, d) }
  /** Una palla di neve l'ha preso: il corpo la sente, e la neve resta nel pelo finché non si scrolla. */
  palla(d, tu) {
    const { M } = this, b = d.botta; M.urto(d.x_, d.z_, .5); M.chiedi(d.dove === 'testa' ? 'neveTesta' : 'neveCorpo', { tu, x_: d.x_, z_: d.z_, dietro: d.dietro, dove: d.dove }); if (b?.getto) return /* l'ha già imbiancato */; const N = this.S.H.S?.R?.extra?.giochi?.cubi?.corpo?.neve, osso = d.dove === 'testa' ? 'Head' : d.dove === 'coscia' ? 'Hips' : 'Spine2'; if (!N || !b?.a) return
    const o = this.osso(V(), osso, 0, 0), p = { x: o.x - d.x_ * (osso === 'Head' ? .19 : .24), y: lim(b.a.y, o.y - .15, o.y + .25), z: o.z - d.z_ * (osso === 'Head' ? .19 : .24) }, X = V(), Y = V(), Z = V(), telaio = (m) => { if (!this.corpo.gruppo.visible || !this.c.posa) return false; this.osso(o, osso, 0, 0); this.osso(Y, osso, 1, 0).sub(o).normalize(); this.osso(Z, osso, 0, 1).sub(o).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); m.makeBasis(X, Y, Z).setPosition(o); return true }; N.attacca(this, telaio, p, { x: -d.x_, y: .15, z: -d.z_ }, [d.x_ * 14, 0, d.z_ * 14], osso === 'Head' ? .5 : 1)
  }
  /** La neve di una frenata: il pelo si imbianca dalla parte da cui è arrivata, dai piedi in su, e si alza uno sbuffo. d: { quanto, x_, z_ }. */
  imbianca(d) {
    const g = this.c.giro, q = d.quanto, r = (a, b) => a + (b - a) * Math.random(), fx = this.S.M.fx, lx = -d.z_, lz = d.x_; this.bianco = { x: -(d.x_ * Math.cos(g) - d.z_ * Math.sin(g)), z: -(d.x_ * Math.sin(g) + d.z_ * Math.cos(g)), q: Math.min(.85, .3 + .6 * q), su: .75 + .85 * q }
    if (!fx || this.S.lontanoDa(this) > 40) return; this.osso(A, 'Hips', 0, 0); for (let i = 40 * q; i > 0; i--) { const s = r(-.3, .3); fx.sp.lancia(A.x - d.x_ * .3 + lx * s, A.y + r(-.65, .3), A.z - d.z_ * .3 + lz * s, d.x_ * r(-1.4, .6) + lx * s * 4, r(.4, 2.2), d.z_ * r(-1.4, .6) + lz * s * 4, r(.008, .024), GRANELLO, this.c.y) }
  }
  /** La neve sul pelo se ne va: quasi tutta quando si scrolla o si spolvera, il resto da sola in mezzo minuto. */
  sciogli(dt) {
    const G = this.k.bianchi, s = this.corpo.P?.scala ?? 1; this.k.affonda = this.neve.giu; if (G && (G.gambe > .02 || G.spalle > .02 || this.eraBianco)) { this.eraBianco = G.gambe > .02 || G.spalle > .02; for (const n of ['tuta', 'crine']) this.corpo[n]?.material.userData.u?.uNeveG?.value.set(G.gambe, G.alto / s, G.spalle) }
    const B = this.bianco; if (!B) return; B.q *= Math.exp(-dt / (this.M.strati.some((s) => s.nome === 'spolvera' && s.u > .5) ? 1.6 : 30)); if (B.q < .04) { B.q = 0; this.bianco = null } for (const n of ['tuta', 'crine']) this.corpo[n]?.material.userData.u?.uNeve?.value.set(B.x, B.z, B.q, B.su)
  }
  /** A piedi lo porta la guida (krampus-guida.js); quando scivola la posizione è quella della giornata e la posa la fanno le mosse. */
  passo(dt, lontano, tu) {
    const { k, c, M, guida } = this; this.sciogli(dt); M.cura = k.cura; const scia = k.stato === 'scia' || k.salta_ || !!k.volo || k.sci && k.v > 1.9 && !k.fase
    const duro = scia || M.stare !== 'piedi' && !M.R || k.capanna || k.nascosto || this.S.sulDuro(c.x + OX, c.z + OZ); this.neve.passo(dt, c, lontano, duro, !!M.R || k.scosso === 'terra'); k.fatica = duro || lontano > 60 ? 1 : Intorno.fatica(this.neve.n, this.S.giu(k))
    if (scia) { const nuovo = !M.S; guida.passo(dt); M.scia({ y: c.suolo(k.x - OX, k.z - OZ) + .035 /* la neve disegnata fra un nodo e l'altro sta qualche dito più su del conto */, x: k.x - OX, z: k.z - OZ, giro: PI - k.rotta, v: k.v, aria: k.alto || 0, gara: k.gara }); M.passo(dt, { tu, vicini: this.S.bimbiQui }); if (nuovo) for (const s of this.sci) s.visible = true
      this.S.M.scie?.segna(this.penna ??= {}, dt, k.x, k.z, PI - k.rotta, { curva: -lim((M.S?.piega ?? 0) / .5, -1, 1), frena: lim(((this.eraV ?? k.v) - k.v) / dt / 9, 0, .42), taglia: 1.1, dist: lontano, aria: k.alto > .05 }); this.eraV = k.v
      for (const i of [0, 1]) { const q = M.sci[i], s = this.sci[i]; s.position.set(q.x, q.y + (k.alto > .05 ? 0 : .02) /* sui dossi il legno dritto spariva nella neve */, q.z); s.rotation.set(q.punta, q.giro, -q.spigolo, 'YXZ') } } else {
      if (M.S) { M.scia(null); guida.fuori = false /* scende dagli sci e prosegue da lì, senza rimettersi al posto di colpo */; for (const s of this.sci) s.visible = false } if (k.fase === 'faccia') scosta(M, tu, (x, z) => this.S.K.banda.libero(x + OX, z + OZ)); guida.passo(dt, { tu, vicini: this.S.bimbiQui })
      if (M.stare !== 'piedi' && k.meta && !k.fase) k.aspetta = Math.max(k.aspetta ?? 0, .1) // la giornata aspetta che si sia alzato davvero
      if (k.gesto && k.gesto !== this.era) { this.era = k.gesto; if (GESTO[k.gesto.nome]) M.chiedi(GESTO[k.gesto.nome], { tu }) }
    }
    const p = dovePalla(M); if (p) { const g = this.palla_ ??= pallaInMano(this.S.G); g.visible = true; g.position.set(p.x, p.y, p.z); g.scale.set(p.r, p.r * (p.sciolta ? .7 : 1), p.r) } else if (this.palla_) this.palla_.visible = false
    this.neve.segni(dt, c, lontano, duro || !!M.R); this.botte.passo(); this.corpo.passo(dt, lontano, { detto: k.detto }); this.corpo.sobrio?.passo(); this.arma.passo(M, dt, lontano, c.y)
  }
}

export class KrampusScena {
  /** H: il Copione (copione.js), che porta con sé palco e mondo. */
  constructor(H) {
    this.H = H; const palco = this.palco = H.scena, M = this.M = H.mondo; this.G = new THREE.Group(); this.G.name = 'krampus'; this.G.position.set(OX, 0, OZ); M.scena.add(this.G); battiVillaggio(M); this.vivi = new Map(); this.bimbiQui = []; this.T = {}; this.tuM = { x: 0, y: 0, z: 0, k: 1, testa: {}, petto: {} }; this.piani = POSTI.capanne.map((c) => ({ c, y: pavimento(c, (x, z) => M.altezza(x, z)) }))
    this.K = new Krampus({ mondo: { quota: (x, z) => M.altezza(x, z), pista: pistaDi(H.vie), posti: posti(), chi: CHI.filter((c) => KRAMPUS[c.id] && PRONTI.has(c.id)) /* solo chi ha già un corpo */, vede: (x, z) => this.vede(x, z), libera: (a, b, x, z) => this.libera(a, b, x, z), difesa: (x, z) => (M.lotta?.tu?.L.P.attivo ? M.lotta.difesa?.stato(x, z) : null) ?? null, bimbi: (x, z, r) => { for (const _ of protetti(M, this.gente(), x, z, r)) return true; return false }, protetti: (x, z, r) => { const L = [...protetti(M, this.gente(), x, z, r)]; for (const n of this.gente()) if (n.vivo && !n.bimbo && n.ruolo !== 'allievo' && n.ruolo !== 'maestro' && Math.abs(n.x - x) < r && Math.abs(n.z - z) < r) L.push({ x: n.x, z: n.z, vx: Math.sin(n.yaw ?? 0) * (n.vc ?? 0), vz: Math.cos(n.yaw ?? 0) * (n.vc ?? 0), r: .45, adulto: true }); return L } /* a tutti quelli che sciano si gira al largo */ },
      gioco: { b: (id) => H.storia.T.gente?.[id]?.b ?? 0, ricorda: (id, n, che) => H.incontri.ricorda(id, n, che), apri: (...q) => this.apri(...q), manda: (tipo, d) => this.sente(tipo, d) } }); this.K.banda.leggi(H.io.trama?.krampus); this.K.lite.freddo = lim(+H.io.trama?.krampus?.freddo || 0, 0, 4000); this.salvato = 0
    this.K.banda.intorno = this.intorno = new Intorno({ altezza: (x, z) => M.altezza(x, z), urto: (x, z) => M.urto(x, z) ?? this.cubo(x, z), calp: () => M.pedone?.calp ?? null, dentro: (x, z) => x > 193 && x < 258 && z > 1293 && z < 1369 || quotaPark(x, z) > .02 })
    // spari e botti si sentono; i colpi delle mani e delle armi li dà chi fa i danni con colpito()
    this.orecchie = [vivo.su('sparo', (e) => { if (e?.da === 'tu') this.botta(e.x, e.z, 60) }), vivo.su('botto', (e) => { if (e && e.forza >= .4) this.botta(e.x, e.z, 75) }), vivo.su('colpito', (e) => { if (e?.chi === 'tu' && e.come === 'palla' && this.tirata) { const q = this.tirata; this.tirata = null; this.K.palle.esito(q.k, true) } }), vivo.su('krampus:colpisci', (e) => { e.esito = this.colpisci(e) })]; M.krampusVicino = (x, z, r) => this.vicino(x, z, r)
  }
  gente() { return this.H.S?.gente?.lista ?? this.H.gente?.lista ?? [] }
  /** Un cubo del gioco lasciato lì. */
  cubo(x, z) { for (const c of this.H.S?.R?.extra?.giochi?.cubi?.lista ?? []) if (!c.rotto && Math.abs(c.x - x) < .75 && Math.abs(c.z - z) < .75) return [x, z]; return null }
  /** Il terreno coi salti e i pavimenti delle capanne: sulla soglia si sale in mezzo metro. */
  suolo(x, z) { const h = this.M.altezza(x, z) + quotaPark(x, z); for (const { c, y } of this.piani) { const [a, b] = versoLocale(c, x, z), d = Math.max(Math.abs(a) - c.w / 2, Math.abs(b) - c.d / 2); if (d < .5) return y + (h - y) * lim(d / .5, 0, 1) } return h + (this.intorno?.sopra(x, z, h + 1.2) ?? 0) }
  /** Quanto scende la neve davanti a lui, metri per metro. */
  giu(k) { const s = Math.sin(k.rotta), c = Math.cos(k.rotta); return (this.M.altezza(k.x - s * .6, k.z + c * .6) - this.M.altezza(k.x + s * .6, k.z - c * .6)) / 1.2 }
  /** Pavimenti, soglie e salti di neve lavorata: lì non si affonda. */
  sulDuro(x, z) { if (quotaPark(x, z) > .02 || this.intorno.sopra(x, z) > .05) return true; for (const { c } of this.piani) { const [a, b] = versoLocale(c, x, z); if (Math.max(Math.abs(a) - c.w / 2, Math.abs(b) - c.d / 2) < .5) return true } return false }
  vede(x, z) { const c = this.camera; if (!c) return false; const dx = x - c.position.x, dz = z - c.position.z, l = Math.hypot(dx, dz); return l < 45 || l < 380 && (dx * DIR.x + dz * DIR.z) / l > .5 }
  libera(a, b, x, z) { const l = Math.hypot(x - a, z - b), n = Math.ceil(l / 1.2); for (let i = 1; i < n; i++) { const X = a + (x - a) * i / n, Z = b + (z - b) * i / n; if (this.M.coperto?.(X, Z) > .8 && this.M.urto(X, Z)) return false; for (const { c } of this.piani) { const [u, v] = versoLocale(c, X, Z); if (Math.abs(u) < c.w / 2 && Math.abs(v) < c.d / 2) return false } } return true }

  // ───────── parlano con te
  apri(copione, persone, x, fine) {
    const H = this.H; if (!H.attivo || H.dialogo || H.storia.ora) { this.dopo = [1.6, fine]; return } // a piedi o con altro in corso: due spinte e basta, il discorso è per un'altra volta
    const L = Object.values(persone), era = L.map((k) => [k.x, k.z, k.rotta, k.v]); H.apri(copione, persone, x, () => { this.mio = null; for (const [id, a] of [...this.palco.compagnia.attori]) if (a.krampus) this.palco.compagnia.attori.delete(id); fine() }, { giraTi: false })
    H.comparse = H.comparse.filter((C) => !L.includes(C)); L.forEach((k, i) => { [k.x, k.z, k.rotta, k.v] = era[i]; k.umore = k.faccia; const v = this.vivi.get(k.id); if (v?.vero) { v.attore.krampus = true; this.palco.compagnia.attori.set(k.chi.id, v.attore) } }); this.mio = H.dialogo
    for (const v of this.vivi.values()) if (v.vero && !L.includes(v.k) && this.lontanoDa(v) < 12 && !this.palco.compagnia.attori.has(v.k.id)) { v.attore.krampus = true; this.palco.compagnia.attori.set(v.k.id, v.attore) } // la camera deve sapere chi c'è attorno, per non metterselo davanti
  }
  /** Quello che decide krampus.js diventa un gesto; il resto (campane, voci) lo ascolta chi vuole da vivo.js. */
  sente(tipo, d) {
    vivo.manda(tipo, d); const v = this.vivi.get(d.chi), che = tipo.slice(8), tu = this.tuM; if (che === 'colpo' && d.botta) this.addosso(d) /* anche se schivato: è il corpo di chi gioca a saperlo */; if (!v?.vero) return; if (che === 'cornoRotto') { v.M.smetti(); return } if (che === 'preso') { v.botte.preso(d, tu); return } if (che === 'aTerra' && v.botte.aTerra(tu)) return
    if (che === 'basta') { for (const s of v.M.strati) if (s.nome === d.che) s.via = true; return } if (che === 'spruzzo') { v.imbianca(d); return } if (che === 'palla') { v.palla(d, tu); return } if (che === 'pallata') { if (!v.M.arma) v.M.chiedi('pallata', { mira: d.mira, neve: v.neve.giu, tu }); return }
    if (che === 'reazione') { if (!v.M.arma && !v.M.S) v.M.chiedi(d.che, { ...d, ...(d.q ? { q: { x: d.q.x - OX, z: d.q.z - OZ, r: d.q.r } } : null), tu }); return } if (che === 'urtato') { v.M.urto(d.x_, d.z_, d.forza); return }
    if (LITE_GESTI[che]) { const g = LITE_GESTI[che](d), m = g && { tu, ...g[1] }; if (g && !(che === 'stordito' && v.M.R) && !v.botte.dopo(g[0], m)) v.M.chiedi(g[0], m); return } if (che !== 'dice') v.guida.sente(che, { ...d, tu })
  }
  /** Il colpo di uno di loro arriva addosso a chi gioca: a piedi reagisce il suo corpo (lotta.js), sugli sci è una botta che rallenta. Il danno e la fine della lite li conta krampus-lite.js. */
  addosso({ chi, botta }) {
    const S = this.H.S, d = S?.d; if (!d || d.caduta) return; const { da, ...e } = botta, k = this.K.L.find((q) => q.id === chi) ?? d, T = this.M.lotta?.tu, punto = (n, o = {}) => Object.assign(o, { x: k.x, z: k.z, y: (d.y ?? 0) + (n === 'testa' ? 1.7 : n === 'petto' ? 1.35 : 1.1) }) // `da` è chi mena: lotta.js con quel nome vuole un punto
    e.che = { mani: 'spinta', fucile: 'mazza' }[e.che] ?? e.che /* le altre armi hanno il loro peso in reazione.js */; if (T?.L.P.attivo) { T.prende(e, { punto }); return }
    d.scossa = Math.max(d.scossa ?? 0, .7); d.v = (d.v ?? 0) * .8; vivo.manda('colpito', { chi: 'tu', rif: d, x: d.x, y: (d.y ?? 0) + 1.2, z: d.z, vx: e.x * 2, vz: e.z * 2, come: 'pugno', giu: false })
  }
  succede(v, n, d) {
    if (n === 'toccaSci') this.toccaSci(v)
    if (n === 'stacca' || n === 'atterra') return this.zompo(v, n === 'atterra'); if (n === 'scrolla' || n === 'raccoglie' || n === 'pigia' || n === 'lancia') return this.neve(v, n, d); vivo.manda('krampus:corpo', { chi: v.k.id, che: n, x: v.k.x, z: v.k.z, ...d }); const S = this.H.S, q = S?.d; if (!q) return
    if (n === 'spintone' && this.lontanoDa(v) < 2.2 && !this.M.lotta?.tu.attivo /* se no lo sposta già il suo corpo */) { q.scossa = .8; const g = v.c.giro; if (!this.H.dialogo && S.passi) { q.x += Math.sin(g) * .25; q.z += Math.cos(g) * .25 } } else if (n === 'testata') q.scossa = .4
  }
  /** La battaglia a palle di neve: i granelli che volano via, la palla che parte dalla sua mano. In volo la porta cubi.js, come quelle di tutti. */
  /** Salta sul posto (krampus-verso.js): la neve che si porta su coi piedi, e quella che schizza quando torna giù. Tanta dov'è fonda, un velo dov'è battuta. */
  zompo(v, giu) {
    const fx = this.M.fx; if (!fx || this.lontanoDa(v) > 40) return; const r = (a, b) => a + (b - a) * Math.random(), q = Math.min(1, v.neve.giu / .25), su = v.c.y + v.neve.giu, via = (f, largo, alto, s, vy, dim, tipo, forza, svelta) => { const a = r(0, 6.28), x = Math.sin(a), z = Math.cos(a); fx.sp.lancia(f.x + OX + x * largo, su + alto, f.z + OZ + z * largo, x * s, vy, z * s, dim, tipo, su - .05, forza, svelta) }
    for (const f of v.c.piedi) { // gli schizzi arrivano al ginocchio: con meno, in un decimo di secondo erano già giù e non li vedeva nessuno
      for (let i = Math.round((giu ? 8 : 4) + (giu ? 46 : 20) * q); i > 0; i--) via(f, .14, r(0, .05), giu ? r(.5, 2.3) : r(.1, .8), giu ? r(1.2, 3.3) * (.5 + .5 * q) : r(1, 2.6), r(.010, .034), GRANELLO, 1, 1)
      if (q > .25) for (let i = giu ? 5 : 2; i > 0; i--) via(f, .22, .08, giu ? r(.7, 1.9) : .4, giu ? r(.7, 1.7) : r(.8, 1.4), r(.11, .2) * (.6 + .4 * q), NUVOLA, 1, .7)
    }
  }
  neve(v, n, d) {
    const S = this.H.S, C = S?.R?.extra?.giochi?.cubi, fx = this.M.fx, r = (a, b) => a + (b - a) * Math.random(), w = v.palla_?.position; if (n === 'scrolla') { if (v.bianco) v.bianco.q *= d.poca ? .8 : .86; if (v.k.bianchi) v.k.bianchi.spalle *= .95; C?.corpo?.neve?.scuoti?.(v, d.viso ? .6 : d.poca ? .35 : .5); if (!fx || this.lontanoDa(v) > 40) return; v.osso(A, d.poca && !d.viso ? 'Spine2' : 'Head', .08, .05); for (let i = d.poca ? 10 : 14; i > 0; i--) { const a = r(0, 6.28), f = r(.6, d.poca ? 1.3 : 2.6); fx.sp.lancia(A.x + Math.sin(a) * .16, A.y + r(-.1, .12), A.z + Math.cos(a) * .16, Math.sin(a) * f, r(.1, 1.3), Math.cos(a) * f, r(.005, .016), GRANELLO, v.c.y) } return }
    if (n !== 'lancia') { if (!fx || this.lontanoDa(v) > 40) return; const M = dovePalla(v.M); if (!M) return; for (let i = n === 'raccoglie' ? 22 : 7; i > 0; i--) fx.sp.lancia(M.x + OX + r(-.09, .09), M.y + r(-.05, .04), M.z + OZ + r(-.09, .09), r(-.7, .7), n === 'raccoglie' ? r(.3, 1.5) : r(-.2, .3), r(-.7, .7), r(.006, .018), GRANELLO, v.c.y); return }
    const q = S?.d; if (!C || !w || !q) return; const x = w.x + OX, y = w.y, z = w.z + OZ, l = Math.hypot(q.x - x, q.z - z), P = q.piedi, g = q.corsa ?? q.rotta, corsa = P ? [P.vx ?? 0, 0, P.vz ?? 0] : [Math.sin(g) * (q.v ?? 0), 0, -Math.cos(g) * (q.v ?? 0)], e = (.10 + .034 * l) * (1.5 - d.mira), su = this.M.altezza(q.x, q.z) + (q.giu || q.caduta ? .5 : r(1, 1.45)), b = mira([x, y, z], [q.x + r(-e, e), su + r(-e, e) * .5, q.z + r(-e, e)], corsa, 14 + .25 * Math.min(8, Math.hypot(corsa[0], corsa[2])))
    C.palle.push({ x, y, z, vx: b[0], vy: b[1], vz: b[2], r: .082, t: 0, a: 0, massa: .15, da: { krampus: v.k.id, vivo: false } }); this.tirata = { k: v.k, t: 1.9 }; if (l < 16) C.corpo?.G?.soffio?.(700, 2000, .2, .12, { q: 1.4, attacco: .05 })
  }
  /** I tuoi sci lasciati nella neve, se sono qui attorno e fermi: { x, z, r, tavola }. */
  sciTuoi(S) { const q = S?.R?.extra?.inGiro?.lasciati?.miei; if (!q?.paio || q.paio.divisi || q.paio.pezzi.some((p) => p.mano)) return null; const c = q.paio.centro(); return Math.hypot(c.x - OX, c.z - OZ) > 90 ? null : Object.assign(this.sciMiei ??= {}, { x: c.x, z: c.z, r: c.rotta, tavola: q.tipo === 'tavola' }) }
  /** Il colpetto di un curioso: lo sci più vicino alla sua mano si sposta di qualche dito. */
  toccaSci(v) { const q = this.H.S?.R?.extra?.inGiro?.lasciati?.miei; let m = null, l = 1.2; const x = v.k.x + Math.sin(v.k.rotta) * .5, z = v.k.z - Math.cos(v.k.rotta) * .5; for (const p of q?.paio?.pezzi ?? []) { const d = Math.hypot(p.x - x, p.z - z); if (!p.mano && d < l) { l = d; m = p } } m?.colpo(Math.sin(v.k.rotta) * 1.5, -Math.cos(v.k.rotta) * 1.5, x + Math.cos(v.k.rotta) * .25, z + Math.sin(v.k.rotta) * .25, 0) }
  /** L'arma vera che hai addosso, in spalla o in mano (sparaneve e lanciavernice sono giochi), e dove va la canna quando miri. */
  armaTua(S) { const A = S?.R?.extra?.azione?.armi; if (!A?.arma || A.uso !== 'arma' || A.arma.id === 'neve' || A.arma.id === 'vernice') return null; const mira = A.miraOra && (A.k ?? 0) > .5; const v = A.punta?.libera && A.punta.G ? A.punta.verso : A.dir; return Object.assign(this.armaMia ??= {}, { mira: mira && !!v, dx: v?.x ?? 0, dy: v?.y ?? 0, dz: v?.z ?? 0 }) }
  lontanoDa(v) { return Math.hypot(v.c.x - this.tuM.x, v.c.z - this.tuM.z) }
  /** Uno sparo o un botto vicino al villaggio. Da lontano lo sentono, ma non è affar loro. */
  botta(x, z, r) { if (this.K.tu && Math.hypot(x - OX, z - OZ) < 260) this.K.lite.sparo(x, z, r) }
  /** Il più vicino fra quelli in piedi che hanno un corpo e si vedono: { id, x, y, z, alto, giro } nel mondo, o null. Lo usano pugni.js per la mira e granate.js per le palle di neve. */
  vicino(x, z, r) {
    let m = r, n = null; for (const v of this.vivi.values()) { const k = v.k; if (!v.vero || !v.corpo.gruppo.visible || k.nascosto || k.capanna || k.scosso === 'terra' || k.lite?.giu > 0 || k.stato === 'dorme' && !k.lite) continue; const l = Math.hypot(v.c.x + OX - x, v.c.z + OZ - z); if (l < m) { m = l; n = v } }
    return n && { id: n.k.id, x: n.c.x + OX, y: n.c.y, z: n.c.z + OZ, alto: 1.78 * (n.c.k ?? 1), giro: n.c.giro }
  }
  /** Un colpo di chi gioca su uno di loro: danno su 100, arma 'mani' | 'palla' | 'fucile'… Torna false se non si può (bambini vicini, dorme, è già a terra), 'para' se l'ha preso lo slittino. */
  /** La porta per chi fa i danni: const e = { id, danno, arma }; vivo.manda('krampus:colpisci', e); poi si legge e.esito. Senza id si dà { x, z, r } e vale il più vicino in piedi. botta: la stessa e di prende(e) in reazione.js; torna uguale in 'krampus:preso'. */
  colpisci({ id, x, z, r = 1.2, danno, arma, botta }) {
    if (id == null) { let m = r; for (const k of this.K.L) { const l = Math.hypot(k.x - x, k.z - z); if (l < m && !k.nascosto && !k.capanna && !(k.lite?.giu > 0)) { m = l; id = k.id } } } return id == null ? false : this.colpito(id, danno, { arma, botta })
  }
  colpito(id, danno, che) { return this.K.lite.colpito(id, danno, che) }

  // ───────── a ogni quadro
  fotogramma(camera, dove, t) {
    const dt = lim(t - (this.t ?? t), 0, .05); this.t = t; if (!dt) return; const H = this.H, S = H.S, d = S?.d ?? dove, lont = Math.hypot(d.x - OX, d.z - OZ); this.camera = camera; camera.getWorldDirection(DIR); this.monta(d, lont)
    const C = this.M.cielo, luce = luceDi(C?.ora?.() ?? 12), bufera = C?.meteo?.() === 'bufera' ? 1 : 0, p = camera.position, tu = { x: d.x, z: d.z, v: d.v ?? 0, rotta: d.rotta, piedi: !!d.piedi, volo: !!d.piedi?.volo, basso: d.basso ?? 0, aria: d.aria ?? 0, terra: !!d.caduta || !!this.M.lotta?.tu.occupato, giu: !!d.caduta || !!(this.M.lotta?.tu.giu && this.M.lotta.tu.R.vita <= 0) }; const testa = this.palco.tu; { const q = this.tuM; q.x = d.x - OX; q.z = d.z - OZ; q.y = this.M.altezza(d.x, d.z); q.giu = tu.giu; testa.occhio(A); Object.assign(q.testa, { x: A.x - OX, y: A.y, z: A.z - OZ }); Object.assign(q.petto, { x: q.x, y: A.y - .33, z: q.z }) }
    if (H.dialogo && H.dialogo === this.mio) congeda(this.mio, d) // te ne vai a metà discorso: finisce lì, non ti insegue per la montagna
    if (this.dopo && (this.dopo[0] -= dt) < 0) { const f = this.dopo[1]; this.dopo = null; f() } const con = this.K.con; if (con?.fase === 'faccia' && !this.dopo && !(this.mio && H.dialogo === this.mio)) { if ((this.solo = (this.solo ?? 0) + dt) > .6) { this.solo = 0; this.mio = null; this.K.fa(con, 'pace', { n: 0 }) } } else this.solo = 0
    this.bimbiQui.length = 0; if (lont < 1100) for (const q of protetti(this.M, this.gente(), d.x, d.z, 24)) this.bimbiQui.push({ x: q.x - OX, z: q.z - OZ, y: this.tuM.y, bimbo: true })
    if (this.tirata && (this.tirata.t -= dt) < 0) { const q = this.tirata; this.tirata = null; this.K.palle.esito(q.k, false) }
    tu.arma = this.armaTua(S); tu.sci = this.sciTuoi(S); tu.getto = getto(d, this.gettoMio ??= {}); this.tuM.sotto = this.K.armato.sotto; this.intorno.passo(dt, tu); this.K.siediti.aggancia(this.M.pedone); this.K.passo(dt, tu, lont < 1100 ? { x: p.x, y: p.y, z: p.z, dx: DIR.x, dy: DIR.y, dz: DIR.z } : null, { luce, freddo: .3 + .5 * (1 - luce), bufera, cade: this.M.nevicata?.cade ?? 0 }, !!H.dialogo || !!H.storia.ora || !!S?.giro?.salita || !!S?.demo)
    this.campo(dt, lont, luce); this.corpi(dt, camera); if ((this.salvato += dt) > 45 && H.io.trama) { this.salvato = 0; H.io.trama.krampus = { ...this.K.banda.esporta(), freddo: Math.round(this.K.lite.freddo) } }
  }
  /** Una volta al secondo dice a krampus-musica.js com'è il campo: di sera Burga suona, forte se sono in tanti attorno al fuoco, piano se restano in pochi. */
  campo(dt, lont, luce) {
    if ((this.battito = (this.battito ?? 0) + dt) < 1) return; this.battito = 0; if (lont > 200) return; const F = POSTI.fuoco, tu = this.K.tu; if (!tu || Math.hypot(tu.x - F.x, tu.z - F.z) > 120) return
    const qui = this.K.L.filter((k) => !k.nascosto && !k.capanna && !k.lite && !k.sci && k.stato !== 'dorme' && Math.hypot(k.x - F.x, k.z - F.z) < 14), b = qui.find((k) => k.id === 'burga')
    vivo.manda('krampus:campo', { x: F.x, z: F.z, fuoco: 1 - .4 * luce, musica: b && luce < .5 && !this.K.lite.accesa ? (qui.length > 4 ? 'ballo' : 'sera') : null, burga: b ? { x: b.x, z: b.z } : null })
  }
  corpi(dt, camera) {
    if (this.vivi.size) (this.armeria ??= new Armeria(compilaPrima)).passo() // mazze e catene pronte prima che servano
    const p = occhioVero(camera, this.H.dialogo, this.palco.regia), nati = this.nati ??= []; nati.length = 0; let manca = !!this.nasce; for (const k of this.K.L) {
      const l = Math.hypot(k.x - p.x, k.z - p.z), v = this.vivi.get(k.id), vicino = !k.nascosto && l < (v?.corpo.gruppo.visible ? LONTANO.via : LONTANO.corpo)
      // dietro un dosso non si disegna. Si riguarda ogni otto quadri, uno diverso per ciascuno
      if (v?.vero && vicino && l > 30) { if (((v.occhiata = (v.occhiata ?? k.i) + 1) & 7) === 0 || v.coperto === undefined) v.coperto = coperto((x, z) => this.M.altezza(x, z), p, k) } else if (v) v.coperto = false
      const su = vicino && !v?.coperto
      if (v?.vero) nati.push({ corpo: v.corpo, d: su ? l : 999 }); else if (su) manca = true
      if (!v) { if (su && !this.nasce && this.M.persone?.righe?.length > 4) { this.nasce = true; const segno = { vero: false, corpo: { gruppo: {} } }; this.vivi.set(k.id, segno); const nato = [k.id, performance.now()], tempo = () => nato.push(Math.round(performance.now() - nato[1])); (this.nascite ??= []).push(nato); KrampusCorpo.nasce(k.id, this.M).then(async (c) => { tempo(); if (!c) { this.vivi.delete(k.id); return } c.suona = (i, forza, q) => { if (k.campane) vivo.manda('krampus:campana', { chi: k.id, i, forza, quale: q.nome, x: k.x, z: k.z }) }; c.gruppo.visible = false; this.G.add(c.gruppo); await new Promise((q) => setTimeout(q, 0)); c.sobrio = sobrio(c); tempo(); await compilaPrima(c.gruppo).catch(() => {}); tempo(); this.vivi.set(k.id, new Vivo(this, k, c)) }).catch((e) => console.error('krampus', k.id, e)).finally(() => { this.nasce = false }) } continue }
      if (!v.vero) continue; if (su && !v.corpo.gruppo.visible) v.guida.torna(); v.corpo.gruppo.visible = su; if (!su) { v.resto = 0; continue }
      // chi è lontano o fuori vista muove le ossa un quadro sì e uno no, o uno su tre: il tempo saltato lo recupera al passo dopo. Chi scia, chi ti ha preso di mira e chi litiga mai
      const fuori = l > 12 && (k.x - p.x) * DIR.x + (k.z - p.z) * DIR.z < l * .2, ogni = k.fase || k.lite || k.v > 1.9 || k.volo || k.salta_ ? 1 : fuori ? 3 : l > 30 ? 2 : 1, som = (v.resto ?? 0) + dt; v.turno = (v.turno ?? k.i) + 1
      if (v.turno % ogni && som + dt <= .1) { v.resto = som; continue } v.resto = 0; v.passo(Math.min(som, .1), l, this.tuM)
    }
    (this.maschere ??= new Maschere(compilaPrima, navigator.userAgentData?.mobile || /android|iphone|ipad|mobile/i.test(navigator.userAgent))).passo(nati, dt, manca)
  }
  /** Il villaggio: un po' per quadro, e si vede solo quando è pronto. Troppo lontano si smonta, e torna quando ci si riavvicina. */
  monta(d, lont) {
    if (lont > LONTANO.smonta) { if (this.casa || this.lavori) this.smonta(); else if (this.vivi.size) this.congeda(); return } if (this.guasto) return
    if (!this.casa) {
      if (lont > LONTANO.villaggio) return; this.lavori ??= villaggio((x, z) => this.M.altezza(x, z)); const Q = this.montaggio ??= { passi: 0, quadri: 0, attese: 0, pezzo: '', da: performance.now(), pronto: 0 }, t0 = performance.now(); let q; Q.quadri++
      // tre millesimi per quadro. 'attesa' vuol dire che il pezzo è ancora dal lavoratore o la scheda prepara i colori: insistere adesso non serve
      try { do { q = this.lavori.next(); if (q.done) break; if (q.value === 'attesa') { Q.attese++; break } Q.passi++; Q.pezzo = q.value } while (performance.now() - t0 < 3) } catch (e) { this.guasto = true; this.lavori = null; console.error('krampus: il villaggio non si monta, fermo a', Q.pezzo, e); return } // se un pezzo è rotto la giornata va avanti lo stesso
      if (!q.done) return; const casa = this.casa = q.value; casa.userData.mondo = this.M /* il re dietro la tenda nasce come gli altri */; casa.visible = false; this.lavori = null; this.M.scena.add(casa); compilaPrima(casa).catch(() => {}).then(() => { if (this.casa !== casa) return; casa.visible = true; this.pronto = true; Q.pronto = Math.round(performance.now() - Q.da); this.M.krampus = casa /* da qui i muri e i pavimenti valgono anche a piedi: calpestio.js */ }); return
    }
    if (this.pronto && ((this.giro = (this.giro ?? 0) + 1) % 10 === 0)) this.casa.userData.distanza(this.camera.position.x, this.camera.position.z, this.camera)
  }
  /** Case e corpi lasciano la memoria. Le persone no: la loro giornata continua. */
  smonta() {
    if (this.lavori) { if (this.montaggio?.pezzo !== 'via') this.montaggio.pezzo = 'via'; let q; try { q = this.lavori.next() } catch (e) { this.guasto = true; this.lavori = null; console.error('krampus: il villaggio non si smonta', e); return } if (!q.done) return; this.casa = q.value; this.lavori = null } // a metà si finisce prima, un passo per quadro: i pezzi già dal lavoratore non si possono richiamare
    const casa = this.casa; this.casa = null; this.pronto = false; this.montaggio = null; if (this.M.krampus === casa) this.M.krampus = null; casa.removeFromParent(); for (const R of casa.children) R.userData.butta?.(); this.congeda()
  }
  /** Se uno sta ancora parlando con chi gioca si aspetta che finisca: si riprova a ogni quadro. */
  congeda() {
    if (!this.nasce && !this.mio) for (const [id, v] of [...this.vivi]) if (v.vero) { v.palla_?.removeFromParent(); v.corpo.libera(); this.vivi.delete(id) }
  }
}
