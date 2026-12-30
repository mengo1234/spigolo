// Quello che gli sci fanno alla neve: ventaglio dalla lamina in curva, muro di neve in frenata, sbuffo allo
// stacco e botto all'atterraggio, nuvola pesante nella fresca, polvere nelle cadute. E le tracce che restano.
import { MEMORIA, Memoria } from './memoria-neve.js'
import { neveGobbe } from './gobbe-fisica.js'
import { limita } from './corpo.js'
import { Spruzzi, GRANELLO, NUVOLA } from './spruzzi.js'
import { Tracce } from './tracce.js'
import { Solchi } from './solchi.js'
import { Zolle } from './zolle.js'
import { Impronta } from './impronta.js'
import { OrmeScarponi } from './passi-neve.js'
import { ContattoSci } from './contatto-sci.js'
import { Onda } from './onda.js'
import { cadute, zonaNelMondo } from './neve-cadute.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const tra = (a, b) => a + (b - a) * Math.random(), taglia = (a, b) => a + (b - a) * Math.random() ** 3.2 /* la neve che si rompe: tante briciole, pochi pezzi grossi */
/** Quante particelle questo fotogramma, dato il ritmo al secondo (le frazioni escono a caso). */
let quota = 1 // secondo il livello di qualità
const quante = (ritmo, dt) => Math.floor(ritmo * quota * dt + Math.random())

export class Effetti {
  constructor(scena, mondo, sole) {
    this.mondo = mondo
    this.sp = new Spruzzi(scena, sole); this.tr = new Tracce(scena, mondo, sole)
    this.sp.contatto = new ContattoSci(scena, this.tr)
    if (mondo.matNeve) { const p = {}; this.solchi = new Solchi(scena, mondo.matNeve, (x, z) => this.tr.quota(x, z), (x, z) => mondo.piste.vicina(x, z, p).margine); this.impronta = new Impronta(scena, mondo.matNeve, this.solchi.quota, this.solchi.margine); this.onda = new Onda(scena, mondo.matNeve, this.solchi.quota); this.scarponi = new OrmeScarponi(scena, sole, this.solchi.quota, () => mondo.nevicata?.scesa ?? 0)
      const I = this.impronta; I.scura = () => mondo.manto?.tinta ?? 0; this.solchi.sopra = (x, z) => (mondo.manto?.quota(x, z) ?? -1e9) - this.tr.quota(x, z); I.sopra = (x, z) => mondo.manto?.quota(x, z) ?? -1e9; I.toccato = (t) => mondo.colletti?.tieni(t); I.perso = (t) => mondo.colletti?.incidi(t, (q, x, z) => I.media(q, x, z)); I.ricordi = new Map(); I.quanti = () => MEMORIA.buche; this.solchi.ricorda(Memoria); this.tr.ricorda(Memoria) } // la neve spostata davvero, solo nel mondo aperto
    this.zolle = new Zolle(scena, (x, z) => this.tr.quota(x, z), 460, { sp: this.sp })
    this.aria = 0; this.giu = false; this.botta = 0; this.colpo = 0
  }

  /** Quante particelle e quanto a lungo restano le tracce, secondo il livello di qualità. */
  quanto(particelle, tracce) { quota = particelle; this.sp.tetto(particelle); this.tr.lunga(tracce * 2.3); this.solchi?.lunga(tracce * 0.475); this.zolle.lunga(340 * particelle); this.impronta?.lunga(28 + 30 * particelle) }

  /** A ogni fotogramma, con gli sci o a piedi: attorno a (x, z) torna in vista la neve già segnata (memoria-neve.js). */
  ricorda(x, z) { const s = this.mondo.nevicata?.scesa ?? 0; this.solchi?.memoria?.aggiorna(x, z, s); this.tr.memoria?.aggiorna(x, z, s); this.impronta?.richiama(x, z) }

  /** La matita si alza: traccia e canale finiscono qui. */
  alza(aperta = false) { this.tr.azzera(); this.solchi?.azzera(aperta) }

  /**
   * Il canale sotto chi scia. mezzo: dal centro a uno sci; largo: mezza larghezza di quello che tocca; traverso 0..1; e: quanto è sulla lamina.
   * Vale per sci e tavola; la forma viene da quanto si affonda e dal tonfo (atterraggio.js).
   */
  forzaTraccia(d) { return this.buca || this.esce ? -1 : !this.solchi?.tratto ? 1 : (d.affondo ?? 0) > 0.05 ? -1 : d.fonda ? 1 : 0.55 } // dove il solco è scavato il disegno si vede solo da lontano
  /**
   * La neve riportata davanti agli sci (i dossi di pali e alberi, i cumuli): non ci si passa attraverso, si sfonda. Gli sci la tagliano alla loro quota, impronta.js
   * fa franare le pareti e alza gli orli, quello che si sposta vola via in grani e zolle, e spostarlo costa velocità: massa contro massa, come un urto.
   */
  sfonda(d, x, z, dir, mezzo, largo, traverso, davanti) {
    const I = this.impronta, M = this.mondo.manto, prima = this.passato; this.passato = { x, z, dx: dir.x, dz: dir.z }; if (!M || !I) return false
    const giu = d.affondo ?? 0, coda = -0.75, punta = Math.max(davanti, 0.3), lati = mezzo < 0.04 ? [0] : [-1, 1], r = 0.055 + 0.5 * Math.min(largo, 0.12), su = (a, b) => { const y = M.quota(a, b); return y < -1e8 ? 0 : Math.max(0, y - I.nuda(a, b)) }
    if (giu <= 0.04 || (d.fresca ?? 0) <= 0.3) { // si prepara il posto un attimo prima, un quadretto per fotogramma: farne quattro insieme quando la punta entra nel dosso si sentirebbe
      const Q = 1.12; avanti: for (const a of [punta, punta + 0.6, punta + 1.2, punta + 1.8]) for (const l of [-1, 1]) { const X = x + dir.x * a - dir.z * l * 0.3, Z = z + dir.z * a + dir.x * l * 0.3, i = Math.floor(X / Q), j = Math.floor(Z / Q); if (!I.dove.has(i * 65536 + j) && su(X, Z) > 0.014) { I.quadretto(i, j); break avanti } } }
    let alto = 0; for (const l of lati) for (const a of [coda, 0, punta]) alto = Math.max(alto, su(x + dir.x * a - dir.z * l * mezzo, z + dir.z * a + dir.x * l * mezzo)); if (alto < 0.025) return false
    if (giu > 0.04 && (d.fresca ?? 0) > 0.3) { // nella fresca il taglio lo fa già il canale (solchi.js), con le pareti alte fino alla cima del dosso
      const via = prima ? Math.hypot(prima.x - x, prima.z - z) : 0; let m3 = 0; for (const l of lati) m3 += su(x + dir.x * punta - dir.z * l * mezzo, z + dir.z * punta + dir.x * l * mezzo) * r * 2 * Math.min(via, 1)
      this.mondo.colletti?.segna(x, z); if (m3 > 1e-5) this.schizza(d, x, z, dir, mezzo, punta, Math.min(m3, 0.03)); return false }
    this.solchi.azzera(); this.onda?.via(); this.onda && (this.ondaOra = false)
    const P = prima && Math.hypot(prima.x - x, prima.z - z) < 2.5 ? prima : { x, z, dx: dir.x, dz: dir.z }, via = Math.hypot(P.x - x, P.z - z), passi = limita(Math.ceil(via / (traverso > 0.15 ? 0.07 : 0.35)), 1, 12); let m3 = 0
    for (let s = 1; s <= passi; s++) { const k = s / passi, X = P.x + (x - P.x) * k, Z = P.z + (z - P.z) * k, dx = P.dx + (dir.x - P.dx) * k, dz = P.dz + (dir.z - P.dz) * k
      for (const l of lati) { const ox = X - dz * l * mezzo, oz = Z + dx * l * mezzo; let da = 9, fino = -9
        for (let q = 0; q <= 8; q++) { const a = coda + (punta - coda) * q / 8; if (su(ox + dx * a, oz + dz * a) > 0.014) { da = Math.min(da, a - 0.06); fino = Math.max(fino, a + 0.06) } } if (da > fino) continue // si taglia solo dove la neve riportata c'è: sulla pista battuta accanto resta la riga di sempre
        da = Math.max(coda, da); fino = Math.min(punta, fino); const ax = ox + dx * da, az = oz + dz * da, bx = ox + dx * fino, bz = oz + dz * fino, ya = I.nuda(ax, az) - giu, yb = I.nuda(bx, bz) - giu
        for (const a of traverso > 0.3 ? [da, (da + fino) / 2, fino] : [fino]) { const px = ox + dx * a, pz = oz + dz * a; m3 += Math.max(0, su(px, pz) - I.fondo(px, pz)) * r * 2 * via / passi * (traverso > 0.3 ? 1.6 : 1) }
        I.premi(ax, ya + r, az, bx, yb + r, bz, r, 0.002, giu + 0.004); if (alto > 0.09 && su(ox, oz) > 0.05) I.premi(ox - dx * 0.16, I.nuda(ox, oz) - giu + 0.17, oz - dz * 0.16, ox + dx * 0.16, I.nuda(ox, oz) - giu + 0.17, oz + dz * 0.16, 0.085, 0, giu) } } // la lamina e lo scarpone
    if (m3 > 1e-5) this.schizza(d, x, z, dir, mezzo, punta, Math.min(m3, 0.03)); return true
  }
  /** I metri cubi appena spostati in volo: grani, zolle e un po' di farina, avanti e ai lati. */
  schizza(d, x, z, dir, mezzo, punta, m3) {
    const a = d.corsa ?? d.rotta, cx = Math.sin(a), cz = -Math.cos(a), v = d.v; d.v *= 1 - Math.min(0.035, m3 * 190 / 95) // 190 kg al metro cubo contro chi scia
    d.scossa = Math.max(d.scossa ?? 0, limita(m3 * v * 1.6, 0, 0.16)); const n = (q) => { const k = m3 * q * quota * limita(v / 7, 0.15, 1.5); return Math.floor(k) + (Math.random() < k % 1 ? 1 : 0) }
    const lancia = (f) => { const l = Math.random() < 0.5 ? -1 : 1, t = tra(0, punta), X = x + dir.x * t - dir.z * l * mezzo, Z = z + dir.z * t + dir.x * l * mezzo, y = this.impronta.nuda(X, Z); f(X, y + tra(0.03, 0.14), Z, l, y) }
    for (let i = Math.min(70, n(5200)); i > 0; i--) lancia((X, y, Z, l, g) => { const s = v * tra(0.35, 1.05), f = l * tra(0.3, 0.34 * v + 0.6); this.sp.lancia(X, y, Z, cx * s - cz * f, tra(0.4, 1.1 + 0.24 * v), cz * s + cx * f, tra(0.012, 0.04), GRANELLO, g) })
    for (let i = Math.min(16, n(900)); i > 0; i--) lancia((X, y, Z, l) => { const s = v * tra(0.25, 0.85), f = l * tra(0.3, 0.22 * v + 0.5); this.zolle.lancia(X, y, Z, cx * s - cz * f, tra(0.5, 1 + 0.17 * v), cz * s + cx * f, taglia(0.009, 0.05), 9) })
    for (let i = Math.min(6, n(300)); i > 0; i--) lancia((X, y, Z, l, g) => { const s = v * tra(0.2, 0.6); this.sp.lancia(X, y, Z, cx * s - cz * l * 0.7, tra(0.3, 1), cz * s + cx * l * 0.7, tra(0.1, 0.24), NUVOLA, g - 0.05, 0.6) })
  }
  scava(d, x, z, dir, mezzo, largo, traverso, e, davanti = 0.9) {
    const S = this.solchi; if (!S) return
    if (this.sfonda(d, x, z, dir, mezzo, largo, traverso, davanti)) return
    const E = this.esce; if (E) { // si è appena rialzato: nella farina esce dalla buca pestando la neve, e il canale ricomincia al ciglio
      if (Math.hypot(x - E.x, z - E.z) > 1.9 || (d.fresca ?? 0) < 0.35) this.esce = null
      else { S.azzera(); const y = S.quota(x, z) - (d.affondo ?? 0) + 0.12, D = 0.45; this.impronta.premi(x - dir.x * D, y, z - dir.z * D, x + dir.x * D, y, z + dir.z * D, 0.24, 0.02, 0.5); return this.impronta.aggiorna() } }
    // nella neve fresca il solco non corre avanti: si apre contro le gambe, e più in là la neve è intatta (le punte ci stanno sotto)
    const molle = liscio(0.3, 0.75, d.fresca ?? 0), punte = davanti + (mezzo < 0.04 ? 0 : 0.1); davanti += (Math.min(davanti, mezzo < 0.04 ? 0.44 : 0.24) - davanti) * molle
    this.rompe(d, x, z, dir, mezzo, largo, traverso, e, davanti, punte, molle)
    if (this.cratere(d, x, z, dir, mezzo)) return
    if (traverso > 0.3 && (d.fresca ?? 0) < 0.15 && !d.tonfo) return S.azzera() // di traverso sulla pista si raschia e basta: la fascia la fa tracce.js
    const aperto = !S.tratto && (this.impronta?.fondo(x - dir.x * 0.5, z - dir.z * 0.5) ?? 0) > 0.05
    if (aperto) this.taglio = { x: x - dir.x * 0.26, z: z - dir.z * 0.26 }
    const T = d.tonfo, fr = d.fresca ?? 0, duro = 1 - fr, sotto = d.affondo ?? 0, corsa = d.corsa ?? Math.atan2(dir.x, -dir.z), v = d.v
    const botta = T ? limita(1 - T.t / (0.12 + 0.5 * T.soffice), 0, 1) * limita(T.vn / 7, 0.3, 1.2) : 0 // appena toccato: buco largo e orli alti
    const inciso = duro * (0.05 * botta + 0.03 * liscio(0.35, 0.95, e) * liscio(4, 11, v) * (1 - traverso)) * (1 - 0.8 * (d.gelo ?? 0))
    const prof = sotto * fr + inciso + 0.02 * fr
    S.segui({ x, z, dx: Math.sin(corsa), dz: -Math.cos(corsa), prof, mezzo: mezzo + 0.05 * botta * fr, largo: largo * (1 - 0.5 * duro * e * (1 - traverso)) + fr * (0.05 + 0.16 * botta + 0.1 * sotto), orlo: Math.min(0.2, prof * (0.16 + 0.16 * botta + 0.16 * e)) + 0.025 * duro * botta + 0.25 * inciso * (1 - 0.7 * traverso), stretto: duro, fuori: Math.sign(d.spigolo) * e * (0.8 + 0.25 * duro), rotta: 0.35 + 0.65 * Math.max(botta, traverso, fr * (d.passoSci ? 0.95 : 0.62), duro * 0.95), mucchio: Math.min(0.3, traverso * liscio(1.5, 9, v) * (0.07 + 0.2 * fr) + 0.16 * botta * fr * (1 - 0.7 * molle)), davanti, aperto, molle })
    const K = this.taglio; if (K) { // il canale nasce dentro la buca: l'impronta gli lascia il posto
      const px = K.fx ?? K.x, pz = K.fz ?? K.z, qx = x + dir.x * (davanti + 0.1), qz = z + dir.z * (davanti + 0.1); this.impronta.taglia(px, pz, qx, qz, mezzo + largo + 0.05 * fr); this.impronta.aggiorna(1.4)
      K.fx = x; K.fz = z; if (Math.hypot(x - K.x, z - K.z) > 2.4 || !S.tratto) this.taglio = null
    }
  }

  /**
   * La neve intatta davanti a chi scia nella fresca: si gonfia contro le gambe (onda.js) e lì si rompe, farina e grumi che salgono, si aprono ai lati e scivolano indietro.
   * parete: metri dai piedi a dove finisce il solco; punte: fino a dove arrivano gli sci, che ci passano sotto.
   */
  rompe(d, x, z, dir, mezzo, largo, traverso, e, parete, punte, molle) {
    const O = this.onda, v = d.v, sotto = d.affondo ?? 0, dt = this.dt ?? 0.016; if (!O) return
    const corsa = d.corsa ?? Math.atan2(dir.x, -dir.z), cx = Math.sin(corsa), cz = -Math.cos(corsa), lato = Math.sign(d.spigolo) || 1, T = d.tonfo, tuffo = T ? liscio(0, 0.5, T.t) : 1 // nel tonfo la neve è già per aria
    this.ondaOra = true; O.segui({ x, z, dx: cx, dz: cz, prof: sotto, mezzo, largo, parete, punte: punte * (1 - traverso), fuori: lato * e * 0.8, forza: molle * liscio(0.2, 5, v) * tuffo * (1 + 0.5 * traverso), dt })
    const q = molle * liscio(0.03, 0.2, sotto) * liscio(1.5, 9, v) * (0.75 + 0.55 * liscio(9, 22, v)) * (1 + traverso), sp = this.sp, W = mezzo + largo + 0.12; if (q < 0.02) return
    const da = (k) => { const l = tra(-1, 1), a = parete + tra(-0.08, 0.22), X = x + cx * a - cz * l * W, Z = z + cz * a + cx * l * W, w = l * tra(0.5, 1.9) - lato * e * tra(0, 2); k(X, this.tr.quota(X, Z), Z, -cz * w, cx * w) }
    for (let i = quante(330 * q, dt); i > 0; i--) da((X, y, Z, wx, wz) => { const s = v * tra(0.62, 0.95); sp.lancia(X, y + tra(0.03, 0.14), Z, cx * s + wx, tra(0.5, 2.1), cz * s + wz, tra(0.02, 0.055), GRANELLO, y - 0.03) })
    for (let i = quante(105 * q, dt); i > 0; i--) da((X, y, Z, wx, wz) => { const s = v * tra(0.6, 0.88); sp.lancia(X, y + 0.07, Z, cx * s + wx, tra(0.3, 1.1), cz * s + wz, tra(0.08, 0.15), NUVOLA, y - 0.03, 0.6) })
    for (let i = quante(26 * q, dt); i > 0; i--) da((X, y, Z, wx, wz) => { const s = v * tra(0.5, 0.85); this.zolle.lancia(X, y + 0.08, Z, cx * s + wx * 0.7, tra(0.4, 1.5), cz * s + wz * 0.7, taglia(0.008, 0.05), 6) })
    for (let i = quante(150 * q, dt); i > 0; i--) da((X, y, Z, wx, wz) => { const s = v * tra(0.72, 0.97), b = tra(0.05, 0.2); sp.lancia(X - cx * b, y + tra(-0.04, 0.03), Z - cz * b, cx * s + wx * 0.25, tra(0, 0.6), cz * s + wz * 0.25, tra(0.02, 0.06), GRANELLO, y - sotto - 0.03) }) // quella che frana sugli sci
  }

  /** La neve che si stacca da chi scia (neve-addosso.js): farina che resta indietro correndo, e grumi che cadono quando ci si rialza. */
  scrolla(dt, d, tu) {
    this.sp.contatto?.giocatore(d, tu); tu.mondoN = this.mondo; { const nv = tu.attrezzi?.nevi, T = tu.tavola3d?.addosso ? tu.tavola3d : null, a = d.corsa ?? d.rotta; if (nv?.cadute.length) cadute(nv, this, (i, z, p) => zonaNelMondo(T && z < 5 ? T.lama : tu.piedi[i], z, p, !!T, T && (z === 2 || z === 3) ? (i === (d.guardia === 'goofy' ? 1 : 0) ? -0.26 : 0.26) : 0), Math.sin(a) * d.v, -Math.cos(a) * d.v, (x, z) => this.tr.quota(x, z), quota) } // dagli attrezzi: neve-attrezzi.js
    const N = tu.neve, U = tu.punti; if (!N?.persa || !U || !this.sp) return
    this.via = Math.min(60, (this.via ?? 0) + N.persa * 420 * quota); const G = tu.gruppo, C = [U.petto, U.anche, ...U.ginocchia, ...U.gomiti], vx = Math.sin(d.corsa ?? d.rotta) * d.v, vz = -Math.cos(d.corsa ?? d.rotta) * d.v
    for (; this.via > 1; this.via--) {
      const P = C[Math.floor(Math.random() * C.length)].clone(); P.x += tra(-0.13, 0.13); P.y += tra(-0.15, 0.12); P.z += tra(-0.13, 0.13); G.localToWorld(P); const y = this.tr.quota(P.x, P.z), s = tra(0.55, 0.85)
      if (d.caduta && Math.random() < 0.3) this.zolle.lancia(P.x, P.y, P.z, vx * s + tra(-0.6, 0.6), tra(-0.2, 0.7), vz * s + tra(-0.6, 0.6), taglia(0.006, 0.03), 5)
      else this.sp.lancia(P.x, P.y, P.z, vx * s + tra(-0.5, 0.5), tra(-0.3, 0.6), vz * s + tra(-0.5, 0.5), tra(0.01, 0.028), GRANELLO, y - 0.03)
    }
  }

  /** Cambio di posto (partenza, seggiovia, cartina): la matita si alza e l'aria si pulisce; le tracce restano. */
  salto() { this.onda?.via(); this.buca = this.taglio = null; this.alza(); this.sp.azzera(); this.zolle.azzera(); this.aria = 0; this.giu = false; this.botta = 0 }

  /**
   * d: la discesa; piedi: due punti nel mondo; dir: dove puntano gli sci; uovo: quanto sei raccolto.
   * Torna la forza del colpo (0 se niente), per la macchina da presa.
   */
  scia(dt, d, piedi, dir, uovo = 0) { this.mondo.nevicata?.legno?.scivola(d, piedi, 0.05); this.sp.contatto?.piedi(d, piedi, dir); this.strada(dt, d, piedi[0]); this.sp.posa(piedi[0].x, this.tr.quota(piedi[0].x, piedi[0].z), piedi[0].z, this.mondo.normale(piedi[0].x, piedi[0].z, this.sotto_ ??= piedi[0].clone())); this.smuovi(dt, d, piedi[0]); const f = this.solca(dt, d, piedi, dir, uovo); this.sp.scorre(); return f }
  /**
   * La neve che si rompe, per sci e tavola: il botto dell'atterraggio, le zolle delle frenate e delle curve strette, il corpo che striscia, i rami vicini che si scaricano.
   * La forma viene dal tonfo (atterraggio.js): in pista una corona bassa di schegge e grumi, nella farina una colonna che sale, resta appesa e ricade.
   */
  smuovi(dt, d, p) {
    if (this.solchi?.fine && this.impronta) this.solchi.ritira((x, z) => this.impronta.fondo(x, z)); this.dt = dt; if (!this.ondaOra) this.onda?.via(); this.ondaOra = false // chi non la muove più (salto, caduta) non se la porta dietro
    const N = this.mondo.nevicata; if (N?.cade > 0.02) { this.solchi?.riempi(N.scesa); this.tr.riempi(N.scesa) } // la neve che cade riempie i solchi
    const Z = this.zolle, T = d.tonfo, v = d.v, fr = d.fresca ?? 0, corsa = d.corsa ?? d.rotta, cx = Math.sin(corsa), cz = -Math.cos(corsa), gelo = d.gelo ?? 0
    if (d.caduta && !this.giu) { const k = limita(v / 15, 0.12, 0.8); d.scossa = Math.max(d.scossa ?? 0, k); this.rami(p, 4 + 4 * k, k) } // il botto di chi cade scuote la vista e gli alberi vicini
    if (T?.nuovo) { T.nuovo = false; this.tonfo(T, p, cx, cz, v) }
    neveGobbe(this, d, p, dt) // i fianchi e le cime della pista rovinata
    if (T && T.soffice > 0.3 && !d.caduta) { // mentre ci si tira fuori la farina scivola giù dal corpo
      const u = limita((T.t - T.giu - T.fermo) / T.su, 0, 1), k = T.t > T.giu ? T.soffice * Math.min(1, T.fondo) * (1 - u) : 0
      for (let i = quante(80 * k, dt); i > 0; i--) { const a = Math.random() * 6.283, r = tra(0.15, 0.5); this.sp.lancia(p.x + Math.cos(a) * r, p.y + tra(0.3, 1.1), p.z + Math.sin(a) * r, cx * v * 0.75 + Math.cos(a) * 0.8, tra(0.2, 1.4), cz * v * 0.75 + Math.sin(a) * 0.8, tra(0.025, 0.06), GRANELLO, p.y) }
    }
    if (!d.aria) {
      const der = Math.max(Math.abs(d.derapata ?? 0), d.attrezzo === 'tavola' ? Math.abs(Math.sin(d.rotta - corsa)) : 0), e = limita(Math.abs(d.spigolo) / 55, 0, 1), l = Math.sign(d.spigolo) || 1
      const q = d.caduta ? 1.6 * liscio(1.5, 8, v) * (1 - 0.75 * gelo) : (liscio(0.25, 0.8, der) * liscio(3, 11, v) + 0.5 * liscio(0.35, 0.95, e) * liscio(6, 15, v)) * (1 - 0.7 * gelo)
      for (let i = quante(62 * q, dt); i > 0; i--) { const t = tra(-0.8, 0.8), s = v * (d.caduta ? tra(0.15, 1.05) : der > 0.25 ? tra(0.45, 1.15) : tra(0.35, 0.75)), f = der > 0.25 || d.caduta ? tra(-1, 1) * tra(0.6, 2.8) : -l * tra(0.8, 3.6), u = v * dt * Math.random(), r = taglia(0.007, 0.045 + 0.05 * fr); Z.lancia(p.x - cz * t * 0.6 + cx * (0.3 - u), p.y + 0.06, p.z + cx * t * 0.6 + cz * (0.3 - u), cx * s - cz * f, tra(0.4, 1.4) + 2.2 * Math.random() ** 2, cz * s + cx * f, r, 8) }
    }
    Z.aggiorna(dt, fr); if ((!this.buca && !this.taglio) || d.caduta || d.aria) this.impronta?.aggiorna() // nella buca ci pensa solca(): una volta sola per fotogramma
  }
  /** Chi è a terra schiaccia la neve con la forma del suo corpo (impronta.js), finché non è di nuovo in piedi. `corpo`: sciatore.js, lo mette scena.js. */
  strisci(d) {
    if (!this.eraTerra) { this.tr.azzera(); this.eraTerra = true }
    if (this.solchi?.tratto) { const o = this.solchi.tratto.o, F = (a) => (this.impronta?.fondo(o.x + o.dx * a, o.z + o.dz * a) ?? 0) > 0.05; if (F(0) || F(0.3) || F(0.6)) this.solchi.azzera(true); else if (d.aria || d.caduta.t > ((d.fresca ?? 0) > 0.3 ? 1.3 : 0.3)) this.solchi.azzera() } // il canale degli sci sfocia nella buca, o si chiude lì
    const c = d.caduta; if (c.tocco) { const q = c.tocco, p = this.corpo?.gruppo?.position, a = d.corsa ?? d.rotta, w = d.v * 0.4; c.tocco = 0; const duro = 1 - 0.75 * (d.gelo ?? 0); if (p) { this.scoppio(p, Math.round(26 * q * duro), Math.round(60 * q * duro), Math.sin(a) * w, -Math.cos(a) * w, 0.35 + 0.9 * q); this.rami(p, 3, 0.5 * q) } } // ogni volta che il corpo ribatte
    if (d.aria || !this.corpo || c.t > 2.7) return this.impronta?.alza()
    this.mondo.boschi?.schiaccia?.(d.x, d.z, 1.2); this.impronta?.corpo(this.corpo, d, limita((c.v0 ?? 8) / 15, 0.15, 1) * (0.55 + 0.45 * limita(d.v / 6, 0, 1)))
  }
  /**
   * La buca di chi atterra nella farina: una conca tonda premuta nella griglia fine di impronta.js, che frana e fa gli orli da sola. Va avanti con te finché
   * non sei quasi riemerso, poi il canale degli sci riparte dal suo fondo. Vero mentre scava lei.
   */
  cratere(d, x, z, dir, mezzo) {
    const T = d.tonfo, I = this.impronta, S = this.solchi, sotto = d.affondo ?? 0
    if (!T || !I || d.caduta || T.soffice < 0.3 || T.fondo < 0.22 || T.t > T.giu + T.fermo + T.su * 0.8) { this.buca = null; return false }
    let B = this.buca; if (B?.T !== T) { S.azzera(true); B = this.buca = { T, x, z, sotto: sotto * 0.6, s: 0, fase: Math.random() * 6 } }
    I.duro = 1 - (d.fresca ?? 1); const via = Math.hypot(x - B.x, z - B.z), n = via > 3 ? 1 : limita(Math.ceil(via / 0.1), 1, 14), largo = 1 - liscio(0.05, 0.6, (T.t - T.giu - T.fermo) / T.su) // si stringe verso la larghezza del canale
    for (let i = 1; i <= n; i++) {
      const u = i / n, X = B.x + (x - B.x) * u, Z = B.z + (z - B.z) * u, a = B.sotto + (sotto - B.sotto) * u, k = limita(a / T.fondo, 0, 1) * largo, s = B.s + via * u, f = B.fase, corsa = liscio(0.1, 0.9, s) // il tonfo apre tutto intorno; poi, scivolando, davanti c'è neve ancora intera
      const conca = (r, giu, l, fuori, su = 0) => { const ox = X - dir.z * fuori + dir.x * su, oz = Z + dir.x * fuori + dir.z * su; const x0 = ox - dir.x * l, z0 = oz - dir.z * l, x1 = ox + dir.x * l, z1 = oz + dir.z * l; I.premi(x0, S.quota(x0, z0) - giu + r, z0, x1, S.quota(x1, z1) - giu + r, z1, r, 0, a + 0.05) } // segue il pendio
      conca(0.36 + 0.24 * k, a, 0.34, 0, -0.42 * corsa) // dove sono le gambe, fino in fondo
      if (largo > 0.12 && (i === n || i % 2)) conca((0.45 + 0.15 * largo + 0.5 * k) * (1 + 0.13 * Math.sin(s * 2.3 + f) + 0.07 * Math.sin(s * 6.1 + f * 3)), a * (0.47 + 0.07 * Math.sin(s * 3.1 + f * 2)) * Math.min(1, largo * 2.5), 0.1, 0.15 * Math.sin(s * 1.7 + f * 5), -0.5 * corsa) // la neve spostata tutt'intorno: il bordo va e viene, mai due buche uguali
      for (const l of [-1, 1]) { const m = Math.min(0.85, 0.2 + s); conca(0.075, a + 0.03, m, l * mezzo, (0.25 - m) * corsa) } // gli sci sul fondo; all'inizio corti, così la buca dietro resta tonda
    }
    B.x = x; B.z = z; B.sotto = sotto; B.s += via; I.aggiorna(B.s < 0.35 ? 12 : 1.4); return true // appena toccato la buca c'è subito (è piccola): il canale di prima ci si apre dentro
  }
  /** Il botto: quante cose volano, quanto in alto e per quanto lo decide il tonfo. */
  tonfo(T, p, cx, cz, v) {
    const m = T.soffice, k = limita(T.vn / 9, 0.12, 1.25), sp = this.sp, q = Math.min(1.1, quota), giro = (f) => { const a = Math.random() * 6.283; f(Math.cos(a), Math.sin(a)) }
    // in pista: una corona rasoterra di grumi, corta e secca
    for (let i = (1 - m) * 64 * k * q; i > 0; i--) giro((c, s) => { const r = tra(1.2, 4.6) * k; this.zolle.lancia(p.x + c * 0.35, p.y + 0.05, p.z + s * 0.35, cx * v * tra(0.35, 0.8) + c * r, tra(0.6, 2.6) * k, cz * v * tra(0.35, 0.8) + s * r, taglia(0.007, 0.046), 7) })
    for (let i = (1 - m) * 16 * k * q; i > 0; i--) giro((c, s) => { const r = tra(2, 4.6) * k; sp.lancia(p.x + c * 0.3, p.y + 0.08, p.z + s * 0.3, cx * v * 0.4 + c * r, tra(0.1, 0.5), cz * v * 0.4 + s * r, 0.12, NUVOLA, p.y - 0.03, 0.8) })
    if (m < 0.1) return this.rami(p, 4 + 3 * k, 0.5 * k)
    // nella farina: la corona di zolle grosse che si aprono e rotolano giù dagli orli, e la colonna
    const f = Math.min(1, T.fondo)
    for (let i = m * 60 * k * q; i > 0; i--) giro((c, s) => { const r = tra(0.8, 3.2) * (0.5 + 0.5 * k); this.zolle.lancia(p.x + c * tra(0.4, 0.8), p.y + tra(0, 0.25), p.z + s * tra(0.4, 0.8), cx * v * tra(0.2, 0.6) + c * r, tra(1.4, 4.4) * k, cz * v * tra(0.2, 0.6) + s * r, taglia(0.01, 0.1) * (0.6 + 0.5 * f), 11) })
    for (let i = m * 46 * k * q; i > 0; i--) giro((c, s) => { const r = tra(0.9, 2.1); this.zolle.lancia(p.x + c * r, p.y + tra(0.1, 0.5), p.z + s * r, cx * v * tra(0, 0.35) + c * 0.6, tra(-0.4, 0.9), cz * v * tra(0, 0.35) + s * 0.6, taglia(0.008, 0.07), 16) }) // le briciole che restano sparse attorno alla buca
    for (let i = m * 44 * k * q; i > 0; i--) giro((c, s) => { const alto = Math.random(), r = (0.4 + 2.6 * (1 - alto)) * (0.6 + 0.4 * k); sp.lancia(p.x + c * 0.4, p.y + 0.15, p.z + s * 0.4, cx * v * tra(0.25, 0.62) + c * r, (0.8 + 6.4 * alto * k) * (0.5 + 0.6 * f), cz * v * tra(0.25, 0.62) + s * r, tra(0.16, 0.3) * (0.7 + 0.5 * f), NUVOLA, p.y - 0.05, 0.95, tra(0.32, 0.6)) })
    for (let i = m * 110 * k * q; i > 0; i--) giro((c, s) => { const r = tra(0.5, 3.6); sp.lancia(p.x + c * 0.4, p.y + 0.2, p.z + s * 0.4, cx * v * tra(0.3, 0.8) + c * r, tra(1.5, 6) * k, cz * v * tra(0.3, 0.8) + s * r, tra(0.025, 0.075), GRANELLO, p.y - 0.15) })
    this.rami(p, 5 + 6 * k, k)
  }
  /** Il colpo arriva agli alberi vicini: tremano e lasciano cadere la neve dai rami. */
  rami(p, raggio, forza) { this.mondo.boschi?.scrolla?.(p.x, p.y, p.z, raggio, limita(forza, 0.15, 1), this) }
  /** Quanta strada si è fatta dal fotogramma prima: lo spruzzo nasce tutto lungo quella. */
  strada(dt, d, p) { const q = this.dovEra ??= { x: 1e9, y: 0, z: 0 }; this.sp.scorre(p.x - q.x, p.y - q.y, p.z - q.z, d.aria ? 0 : dt); q.x = p.x; q.y = p.y; q.z = p.z }
  /** Il puntale nella neve: in pista un forellino col graffio corto che lascia uscendo, nella fresca un buco tondo largo quanto la rotella. w: dov'è nel mondo, falso quando è per aria. */
  puntale(i, w, d) {
    const P = (this.pali ??= [{ ult: null }, { ult: null }])[i], fr = d.fresca ?? 0; if (!w || d.v > 10) { P.ult = P.da = null; return }
    if (!P.da) { P.da = { x: w.x, z: w.z }; if (fr > 0.25 && quota > 0.8 && this.impronta && !(d.v < 0.6 && P.foro && Math.hypot(P.foro.x - w.x, P.foro.z - w.z) < 0.5) /* da fermi, muovendo le mani, il puntale ribatte lì accanto: un buco basta, se no crescono mucchietti */) { P.foro = { x: w.x, z: w.z }; const I = this.impronta, y = I.quota(w.x, w.z), giu = Math.min(0.16, 0.05 + 0.4 * (d.affondo ?? 0)), a = d.rotta; I.premi(w.x - Math.sin(a) * 0.05, y - giu + 0.055, w.z + Math.cos(a) * 0.05, w.x + Math.sin(a) * 0.02, y + 0.02, w.z - Math.cos(a) * 0.02, 0.055, 0, giu) } }
    if (fr > 0.25) return
    const x = w.x - P.da.x, z = w.z - P.da.z, l = Math.hypot(x, z); if (l > 0.16) return // un segno corto: poi il puntale striscia e non lascia niente
    this.tr.aggiungi([w], l > 0.02 ? { x: x / l, z: z / l } : { x: Math.sin(d.rotta), z: -Math.cos(d.rotta) }, { largo: 0, mezza: 0.02, fresca: 0, spigolo: 0, botta: 0, forza: 0.8 }, P)
  }
  /** Per le tracce (tracce.js): quanto tocca ogni sci, quanto è girato verso fuori e quanto spinge di lamina. Null se si va a sci pari. */
  passoTracce(d) { const P = d.passoSci; return P ? P.map((q, i) => ({ giu: 1 - limita(q.su / 0.035, 0, 1), gira: (i ? 1 : -1) * q.apri, lamina: limita(q.lamina / 0.2, 0, 1) })) : null }
  /**
   * Il passo pattinato visto dalla neve: la lamina che spinge ne raschia via una falda lungo tutto lo sci e la butta indietro e in fuori, il piede che si stacca
   * si porta dietro quella che aveva sopra e la perde scrollandosi, quello che torna giù la schiaccia. In pista grani e scaglie rasoterra, nella fresca grumi e farina pesante.
   */
  pattinando(dt, d, piedi, dir, cx, cz) {
    const P = d.passoSci, v = d.v, fr = d.fresca ?? 0, gelo = d.gelo ?? 0, sp = this.sp, Z = this.zolle, prima = this.eraSu ??= [0, 0]; if (!P) { prima[0] = prima[1] = 0; return }
    for (const i of [0, 1]) {
      const q = P[i], f = piedi[i], l = i ? 1 : -1, a = l * q.apri, k = Math.cos(a), s = Math.sin(a), ax = dir.x * k - dir.z * s, az = dir.z * k + dir.x * s, fx = -az * l, fz = ax * l, lam = limita(q.lamina / 0.2, 0, 1), y = this.tr.quota(f.x, f.z) // (ax, az) lungo lo sci · (fx, fz) in fuori
      const lungo = (da, fino, w) => { const t = tra(da, fino); return [f.x + ax * t + fx * w, f.z + az * t + fz * w] }
      if (q.su < 0.02 && lam > 0.05) {
        const g = lam * (1 - 0.6 * gelo) * limita(0.35 + v / 5, 0.35, 1.2)
        for (let n = quante((520 + 180 * fr) * g, dt); n > 0; n--) { const [x, z] = lungo(-0.8, 0.45, 0.05), w = tra(0.35, 2.1) * (0.6 + 0.6 * lam), b = tra(0.1, 1.2); sp.lancia(x, y + 0.02, z, cx * v * 0.45 + fx * w - ax * b, tra(0.35, 2.3) * (0.75 + 0.4 * fr), cz * v * 0.45 + fz * w - az * b, taglia(0.014, 0.05 + 0.02 * fr), GRANELLO, y - 0.05) }
        for (let n = quante((34 + 34 * fr) * g, dt); n > 0; n--) { const [x, z] = lungo(-0.7, 0.3, 0.06), w = tra(0.3, 1.2); Z.lancia(x, y + 0.03, z, cx * v * 0.35 + fx * w - ax * 0.4, tra(0.3, 1), cz * v * 0.35 + fz * w - az * 0.4, taglia(0.006, 0.02 + 0.03 * fr), 8) }
        for (let n = quante((120 + 60 * fr) * g, dt); n > 0; n--) { const [x, z] = lungo(-0.8, 0.35, 0.05), k = Math.random(), w = (0.4 + 1.7 * k) * (0.6 + 0.6 * lam); sp.lancia(x, y + 0.04, z, cx * v * tra(0.4, 0.75) + fx * w - ax * 0.4, (0.3 + 1.1 * (1 - k)) * (0.8 + 0.4 * fr), cz * v * tra(0.4, 0.75) + fz * w - az * 0.4, tra(0.035, 0.065) + 0.04 * fr, NUVOLA, y - 0.04, 1.25 + 0.2 * fr, 1.15) } // lo sbuffo della spinta
      }
      if (q.su > 0.03) { // scivola giù dallo sci sollevato, prima tanta e poi più niente
        if (prima[i] <= 0.03) this.carico = Object.assign(this.carico ?? [0, 0], { [i]: 1 }); const c = this.carico?.[i] ?? 0; if (this.carico) this.carico[i] = c * Math.exp(-dt * 6)
        for (let n = quante((110 + 260 * fr) * c, dt); n > 0; n--) { const [x, z] = lungo(-0.75, 0.75, tra(-0.05, 0.05)); sp.lancia(x, f.y + tra(-0.02, 0.03), z, cx * v * tra(0.6, 0.95) + tra(-0.25, 0.25), tra(-0.2, 0.3), cz * v * tra(0.6, 0.95) + tra(-0.25, 0.25), taglia(0.01, 0.03 + 0.018 * fr), GRANELLO, y - 0.03) }
      } else if (prima[i] > 0.03) { // torna giù: un colpetto secco in pista, un tonfo sordo nella fresca
        const m = limita(this.piuSu?.[i] / 0.15, 0.3, 1.5) || 1
        for (let n = quante((30 + 40 * fr) * m, 1); n > 0; n--) { const [x, z] = lungo(-0.8, 0.7, 0), w = tra(0.25, 1.1) * (Math.random() < 0.5 ? -1 : 1); sp.lancia(x + fx * 0.05 * Math.sign(w), y + 0.02, z + fz * 0.05 * Math.sign(w), cx * v * 0.6 + fx * w, tra(0.2, 0.8) * (0.8 + 0.5 * fr), cz * v * 0.6 + fz * w, taglia(0.011, 0.032 + 0.024 * fr), GRANELLO, y - 0.05) }
        for (let n = quante((1 + 5 * fr) * m, 1); n > 0; n--) { const [x, z] = lungo(-0.6, 0.5, 0), w = tra(-0.6, 0.6); sp.lancia(x, y + 0.04, z, cx * v * 0.5 + fx * w, tra(0.1, 0.4), cz * v * 0.5 + fz * w, tra(0.06, 0.12), NUVOLA, y - 0.04, 0.3 + 0.3 * fr) }
      }
      const alto = this.piuSu ??= [0, 0]; alto[i] = q.su > 0.03 ? Math.max(prima[i] > 0.03 ? alto[i] : 0, q.su) : 0; prima[i] = q.su
    }
  }
  solca(dt, d, piedi, dir, uovo) {
    const M = this.mondo, sp = this.sp, v = d.v, fr = d.fresca ?? 0, e = limita(Math.abs(d.spigolo) / 55, 0, 1)
    const corsa = d.corsa ?? Math.atan2(dir.x, -dir.z), cx = Math.sin(corsa), cz = -Math.cos(corsa) // dove stai andando davvero
    const der = Math.abs(d.derapata ?? 0), uova = d.spazza ?? 0, sk = d.sbando ?? 0
    const lato = -Math.sign(d.derapata || d.spigolo) || 1, lx = -dir.z * lato, lz = dir.x * lato
    this.colpo = 0; this.botta = Math.max(0, this.botta - dt * 2.4)
    // ───── caduta: si solleva tutto, e poi si striscia
    if (d.caduta) {
      const f = piedi[0]
      if (!this.giu) { this.giu = true; this.eraTerra = false; { const q = limita(v / 14, 0.1, 1.15); this.scoppio(f, 34 * q, 70 * q, cx * v * 0.45, cz * v * 0.45, 0.4 + 1.1 * q) } } // da fermi si alza uno sbuffo, in velocità un muro
      else if (v > 0.8) for (let i = quante(9 * Math.min(v, 14), dt); i > 0; i--) sp.lancia(f.x + tra(-0.6, 0.6), f.y + 0.1, f.z + tra(-0.6, 0.6), cx * v * 0.35 + tra(-1, 1), tra(0.3, 1.4), cz * v * 0.35 + tra(-1, 1), 0.2, NUVOLA, f.y - 0.05)
      this.aria = d.aria; this.strisci(d); return 0
    }
    if (this.giu) { this.giu = this.eraTerra = false; this.alza(); this.impronta?.alza(); this.esce = this.impronta ? { x: d.x, z: d.z } : null }
    // ───── in volo e ritorno sulla neve
    if (d.aria) {
      if (!this.aria) for (const f of piedi) this.scoppio(f, 3, 12, cx * v * 0.6, cz * v * 0.6, 0.45)
      this.aria = d.aria
      if (d.aria > 0.16 && (d.alto ?? 1) > 0.18) { this.alza(); return 0 } // i saltelli sulle gobbe non interrompono la traccia
    }
    if (this.aria && !d.aria) {
      const k = limita(this.aria * 1.25, 0, 1.5); this.aria = 0
      if (k > 0.2) { this.colpo = this.botta = k; if (!d.tonfo) for (const f of piedi) this.scoppio(f, Math.round(12 * k), Math.round(48 * k), cx * v * 0.42, cz * v * 0.42, 0.55 + 0.5 * k) }
    }
    // ───── la traccia
    const storti = Math.abs(dir.x * cz - dir.z * cx); this.fascia = storti > 0.26 ? (this.fascia ?? 0.2) + (0.84 * storti + 0.1 - (this.fascia ?? 0.2)) * (1 - Math.exp(-dt * 14)) : null
    if (this.fascia) this.tr.aggiungi([piedi[0].clone().lerp(piedi[1], 0.5)], dir.clone().set(cx, 0, cz), { largo: Math.min(1, 0.35 + storti * 0.8), fresca: fr, spigolo: d.spigolo / 55, botta: this.botta, mezza: this.fascia }) // sci di traverso: una fascia raschiata, larga quanto sono lunghi
    else this.tr.aggiungi(piedi, dir, { passo: this.passoTracce(d), forza: this.forzaTraccia(d), largo: Math.min(1, sk * 0.8 + der * 1.15 + uova * 0.3), fresca: fr, spigolo: d.spigolo / 55, botta: this.botta })
    { const a = piedi[0], b = piedi[1], gx = (a.x - b.x) / 2, gz = (a.z - b.z) / 2, tr = limita((storti - 0.2) / 0.6, 0, 1); this.scava(d, (a.x + b.x) / 2, (a.z + b.z) / 2, dir, Math.abs(gx * cz - gz * cx) * (1 - tr), 0.05 + 0.8 * storti * tr, tr, e) }
    this.pattinando(dt, d, piedi, dir, cx, cz)
    if (v < 0.6) return this.colpo

    const gelo = d.gelo ?? 0, duro = (1 - fr * 0.6) * (1 - 0.55 * gelo) // sul ghiaccio la lamina morde poco
    // ───── il ventaglio della lamina: granelli dalla coda dello sci esterno, e dietro la farina
    const qc = liscio(1.5, 10, v) * (liscio(0.1, 0.85, e) * 1.15 + sk * 0.9) * duro * (1 - der)
    const sci = d.spigolo > 0 ? 0 : 1
    // la radice: neve fitta che esce da tutta la lamina e la segue, così il ventaglio nasce dallo sci e non dietro
    const qn = Math.sqrt(limita(qc, 0, 1.4)) // piano se ne alza poca ma sempre: meno fitta e più bassa, non a batuffoli isolati
    for (let i = quante(560 * qn, dt); i > 0; i--) {
      const f = piedi[Math.random() < 0.8 ? sci : 1 - sci], a = tra(-0.95, 0.3), k = Math.random(), fuori = (0.9 + 3.2 * k) * (0.55 + 0.6 * e), segue = v * tra(0.78, 0.97)
      sp.lancia(f.x + dir.x * a + lx * 0.06, f.y + 0.04, f.z + dir.z * a + lz * 0.06, cx * segue + lx * fuori, (0.5 + 2 * (1 - k)) * (0.45 + 0.7 * e), cz * segue + lz * fuori, tra(0.026, 0.036) + 0.026 * qn, NUVOLA, f.y - 0.05, 0.55 + 0.95 * qn, 1.7)
    }
    for (let i = quante(1500 * (0.35 * qn + 0.65 * qc) * limita(v / 14, 0.5, 1.4), dt); i > 0; i--) {
      const f = piedi[Math.random() < 0.72 ? sci : 1 - sci], a = tra(-0.95, 0.15), fuori = tra(1.2, 4.8) * (0.55 + 0.6 * e), su = tra(0.5, 2.7) * (0.45 + 0.7 * e)
      sp.lancia(f.x + dir.x * a, f.y + 0.03, f.z + dir.z * a, cx * v * tra(0.45, 0.75) + lx * fuori, su, cz * v * tra(0.45, 0.75) + lz * fuori, taglia(0.010, 0.034), GRANELLO, f.y - 0.1)
    }
    for (let i = quante(330 * qn, dt); i > 0; i--) {
      const f = piedi[sci], a = tra(-1.2, -0.35), fuori = tra(0.6, 2.6) * (0.5 + e)
      sp.lancia(f.x + dir.x * a + lx * 0.15, f.y + 0.1, f.z + dir.z * a + lz * 0.15, cx * v * tra(0.35, 0.65) + lx * fuori, tra(0.4, 1.7) * (0.4 + e), cz * v * tra(0.35, 0.65) + lz * fuori, 0.035 + 0.03 * qn + 0.05 * e * Math.random(), NUVOLA, f.y - 0.04, 0.4 + 0.7 * qn, 1.35)
    }
    // ───── frenata: il muro di neve buttato avanti, nella direzione in cui scivoli
    const qf = liscio(0.08, 0.55, der) * liscio(0.8, 8, v)
    if (qf > 0.01) {
      for (let i = quante(520 * qf * limita(v / 10, 0.4, 1.4), dt); i > 0; i--) {
        const f = piedi[i & 1], a = tra(-0.75, 0.85), spinta = v * tra(0.75, 1.35) + tra(0, 1.5)
        sp.lancia(f.x + dir.x * a + cx * 0.15, f.y + 0.04, f.z + dir.z * a + cz * 0.15, cx * spinta + tra(-1.1, 1.1), tra(0.6, 3.6) * Math.min(1, v / 7), cz * spinta + tra(-1.1, 1.1), tra(0.018, 0.048), GRANELLO, f.y - 0.1)
      }
      for (let i = quante(170 * qf, dt); i > 0; i--) {
        const f = piedi[i & 1], a = tra(-0.7, 0.8), spinta = v * tra(0.55, 1.05)
        sp.lancia(f.x + dir.x * a + cx * 0.2, f.y + 0.1, f.z + dir.z * a + cz * 0.2, cx * spinta + tra(-0.8, 0.8), tra(0.3, 1.5), cz * spinta + tra(-0.8, 0.8), tra(0.15, 0.28), NUVOLA, f.y - 0.04, 1.15)
      }
    }
    // ───── spazzaneve: due piccoli sbuffi dalle lamine di dentro
    if (uova > 0.15) for (let i = quante(46 * uova * liscio(0.5, 6, v), dt); i > 0; i--) {
      const f = piedi[i & 1], l = i & 1 ? 1 : -1
      sp.lancia(f.x + dir.x * tra(-0.2, 0.5), f.y + 0.05, f.z + dir.z * tra(-0.2, 0.5), cx * v * 0.8 - dir.z * l * tra(0.2, 1.2), tra(0.2, 1), cz * v * 0.8 + dir.x * l * tra(0.2, 1.2), tra(0.03, 0.09), Math.random() < 0.3 ? NUVOLA : GRANELLO, f.y - 0.06)
    }
    // ───── il filo di neve dietro le code, anche andando dritto
    for (let i = quante(52 * liscio(5, 22, v) * duro, dt); i > 0; i--) {
      const f = piedi[i & 1]
      sp.lancia(f.x - dir.x * 0.85, f.y + 0.02, f.z - dir.z * 0.85, cx * v * 0.55 + tra(-0.7, 0.7), tra(0.2, 1.1), cz * v * 0.55 + tra(-0.7, 0.7), tra(0.015, 0.04), GRANELLO, f.y - 0.06)
    }
    if (gelo > 0.3 && sk + der > 0.25) for (let i = quante(120 * gelo * liscio(2, 9, v) * (sk + der), dt); i > 0; i--) { const f = piedi[i & 1], a = tra(-0.8, 0.8); sp.lancia(f.x + dir.x * a, f.y + 0.02, f.z + dir.z * a, cx * v * tra(0.8, 1.2) + tra(-1.6, 1.6), tra(0.2, 1.1), cz * v * tra(0.8, 1.2) + tra(-1.6, 1.6), tra(0.01, 0.022), GRANELLO, f.y - 0.05) } // schegge
    // ───── neve fresca: gli scarponi la spaccano, si alza una nuvola pesante che resta dietro; in curva va a muro
    if (fr > 0.05) {
      const pes = d.pesante ?? 0, q = fr * liscio(1.5, 9, v) * (0.75 + 0.55 * liscio(9, 22, v)) * (1 - 0.45 * uovo) * (1 + 0.8 * limita(d.sprofonda ?? 0, 0, 1.5)) // quando affondi ne sposti di più
      for (let i = quante(150 * q * (1 + 1.3 * e) * (1 - 0.65 * pes), dt); i > 0; i--) {
        // le nuvole si aprono ai lati: in mezzo il solco dietro di te resta in vista
        const f = piedi[i & 1], a = tra(0.1, 1.1), x = f.x - dir.x * a, z = f.z - dir.z * a, fuori = (i & 1 ? 1 : -1) * tra(0.5, 1.9) + lato * e * tra(0, 4), y = M.altezza(x, z)
        sp.lancia(x, y + 0.12, z, cx * v * tra(0.4, 0.68) - dir.z * fuori, tra(0.3, 1.3 + 2.4 * e) * (1 - 0.45 * uovo), cz * v * tra(0.4, 0.68) + dir.x * fuori, 0.08 + 0.07 * q + 0.06 * e, NUVOLA, y - 0.03, 0.7)
      }
      for (let i = quante(430 * q, dt); i > 0; i--) {
        const f = piedi[i & 1], fuori = (i & 1 ? 1 : -1) * tra(0.4, 2.2) + lato * e * tra(0, 4)
        sp.lancia(f.x - dir.x * tra(-0.4, 0.8), f.y + 0.12, f.z - dir.z * tra(-0.4, 0.8), cx * v * tra(0.5, 0.8) - dir.z * fuori, tra(1, 3.6), cz * v * tra(0.5, 0.8) + dir.x * fuori, taglia(0.014, 0.075) * (1 + 0.7 * pes), GRANELLO, f.y - 0.2) // bagnata: pochi grumi grossi, niente fumo
      }
      // la farina che resta per aria: un velo basso e largo, che il vento porta via piano
      const velo = q * (1 - pes) * liscio(5, 15, v); if (velo > 0.05) for (let i = quante(15 * velo * (1 + e), dt); i > 0; i--) {
        const f = piedi[i & 1], a = tra(0.6, 2.2), x = f.x - dir.x * a + tra(-0.4, 0.4), z = f.z - dir.z * a + tra(-0.4, 0.4), y = M.altezza(x, z)
        sp.lancia(x, y + tra(0.15, 0.7), z, cx * v * tra(0.12, 0.3) + lx * e * tra(0, 1.6), tra(0.25, 0.9), cz * v * tra(0.12, 0.3) + lz * e * tra(0, 1.6), tra(0.20, 0.36), NUVOLA, y - 0.02, 0.34, 0.28)
      }
    }
    return this.colpo
  }

  /** Uno sbuffo tondo: n nuvole e g granelli attorno al punto f, trascinati avanti di (ax, az). */
  scoppio(f, n, g, ax, az, forza) {
    n *= Math.min(1, quota); g *= quota
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = tra(0.5, 3) * forza; this.sp.lancia(f.x + Math.cos(a) * 0.2, f.y + 0.08, f.z + Math.sin(a) * 0.2, ax + Math.cos(a) * r, tra(0.2, 1.3) * forza, az + Math.sin(a) * r, tra(0.14, 0.27) * (0.6 + 0.4 * forza), NUVOLA, f.y - 0.04) }
    for (let i = 0; i < g; i++) { const a = Math.random() * 6.283, r = tra(0.8, 4) * forza; this.sp.lancia(f.x + Math.cos(a) * 0.25, f.y + 0.05, f.z + Math.sin(a) * 0.25, ax * 1.2 + Math.cos(a) * r, tra(0.8, 4) * forza, az * 1.2 + Math.sin(a) * r, tra(0.02, 0.055), GRANELLO, f.y - 0.1) }
  }
}
