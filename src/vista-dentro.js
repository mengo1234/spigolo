// Dentro l'abitacolo: la camera sale al posto di chi guida, su auto, motoslitte e gatti delle nevi. Si cambia col tasto «cambia» (G, LB) o col pulsante sul cartellino.
// Si aggancia a guidare.js dopo che autisti.js ha messo il suo: prima passa la scena di sempre (posa, mani, camera dietro), poi qui si sposta l'occhio.
// Da fuori non costa niente: strumenti (strumenti-vivi.js), vetro (vetro-vivo.js) e specchi (specchietti.js) esistono solo mentre si guarda da dentro.
// Fari e tergicristalli invece si vedono anche da fuori (fari-mezzi.js, Tergi).
import * as THREE from 'three'
import { limita } from './corpo.js'
import { materia } from './luce.js'
import { Strumenti } from './strumenti-vivi.js'
import { fuoriDallaCabina, misuraVetro, Tergi, Vetro } from './vetro-vivo.js'
import { Specchietti } from './specchietti.js'
import { Fari } from './fari-mezzi.js'
import { luceCabina } from './materie-dentro.js'
import { volanteVero } from './volante-vero.js'
import { interniVeri, RICCO } from './interni-veri.js'
import { disegnabile } from './guardia.js'
import { GIRO_GATTO, LEVA, VOLANTE } from './cabina-gatto.js'
import { nascondiTesta } from './testa-nascosta.js'
/** I vetri della cabina del gatto, come li vuole la luce (src/abitacolo.js): z e y sotto e sopra davanti, lo stesso dietro. */
const CABINA = { parabrezza: [1.75, 1.62, 1.35, 2.74], lunotto: [-0.5, 1.7, -0.45, 2.74], cintura: 1.66, tetto: 2.80, fianco: 0.95, montanti: [0.45] }

const VICINO = { prende: 15, tiene: 25, piano: 4 } // metri, e m/s: chi passa sciando non fa preparare niente
const PAZIENZA = 1800 // ms: seduti, dopo questo la vista si accende comunque
const ATTESA = 25 // secondi senza più nessuno accanto, poi il corredo si butta
export const VISTA = { campo: 58, campoAlto: 74, giu: 0.10, vicino: 0.12, lato: 1.9 }
/** Quanto guarda in giù chi guida, in radianti: abbastanza da vedersi le mani intere sulla corona, senza perdere la strada (furgoncino e pickup hanno il volante basso). */
export const sguardo = (V, e) => limita(Math.atan2(e[1] - V.y + 0.075, V.z - 0.02 - e[2]) - VISTA.campo * Math.PI / 360, VISTA.giu, 0.19)
const V = new THREE.Vector3(), O = new THREE.Vector3(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), GIRA = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), INV = new THREE.Matrix4()
const tende = (dt, k) => 1 - Math.exp(-dt * k)

/** Dove sta l'occhio, nelle coordinate del telaio (+z avanti, +x a sinistra). Nelle auto un palmo avanti e in alto: da più giù il mozzo del volante copre gli strumenti. */
export function occhioDi(q) {
  // in auto l'occhio sta abbastanza basso e avanti da vedere la strada: il bordo alto del parabrezza resta almeno 13 gradi sopra lo sguardo (si misura con strumenti/quanta-strada.mjs)
  if (q.auto) { const { o, y, z } = q.M.volante, v = q.m?.dentro?.parabrezza, e = z - 0.43; return [o, Math.min(q.M.tetto - 0.088, y + 0.29, v ? v[3] - 0.04 - (v[2] - e) * 0.25 : 9), e] }
  return q.T.di === 'gatto' ? [0, 2.50, 0.70] : [0, 1.70, -0.43]
}

export class VistaDentro {
  constructor(G) {
    this.G = G; this.dentro = false; this.k = 0; this.av = [0, 0]; this.t = 0; this.corredo = null; this.fari = new Fari(); const io = this, era = (n) => G[n].bind(G), scena = era('scena'), tasti = era('tasti'), cartello = era('cartello'), mondo = era('mondo')
    G.scena = (sc, dt, p) => { io.prima(sc); scena(sc, dt, p); io.dopo(sc, dt) }
    G.tasti = (L, giu, premuti, lasciati) => { const V = io.autobus; if (V) V.scelta = io; if (G.q && G.fase === 'guida' || V?.siede) { if (premuti.has('cambia')) io.cambia(); for (const S of [premuti, lasciati, giu]) S.delete('cambia') } return tasti(L, giu, premuti, lasciati) }
    G.cartello = () => { const r = cartello(); io.pulsante(); return r }
    G.mondo = (dt, S, A) => { mondo(dt, S, A); io.cerca(S.d); if (io.corredo) { if ((G.q ?? io.quello) === io.corredo.q) io.solo_ = 0; else if (G.q || (io.solo_ = (io.solo_ ?? 0) + dt) > ATTESA) io.lascia(); else if (io.dentro) io.esci() } /* chi gli gira attorno non lo fa rifare ogni volta */ if (io.nudo && (!G.q || G.fase !== 'guida')) io.manine(io.sc?.tu, false) }
  }
  get io() { return this.G.A?.io ?? this.G.io ?? (this.solo ??= {}) }
  get vuole() { return !!this.io.vistaDentro }
  /** Il giocatore sull'autobus (autobus-viaggio.js): da seduti vale la stessa scelta, da dietro o coi propri occhi. */
  get autobus() { return this.G.M?.paese?.traffico?.viaggio ?? null }
  cambia() { this.io.vistaDentro = !this.vuole; this.G.A?.salva?.(); if (this.G.sc) this.G.sc.libera?.azzera?.() }
  pulsante() {
    const bus = !this.G.q && !!this.autobus?.siede; if (bus && !this.G.box) this.G.casella?.(); const B = this.G.box, si = !!this.G.q && this.G.fase === 'guida' || bus; if (!B) return; let b = B.querySelector('[data-vista]');
    if (bus) { if (!this.inBus && !this.G.puo) { B.innerHTML = ''; b = null } this.inBus = true; B.classList.add('su') } else if (this.inBus) { this.inBus = false; if (!this.G.q) { b?.remove(); if (!this.G.puo) B.classList.remove('su') } } if (!si) return; const n = this.vuole ? 'Da fuori' : 'Da dentro'
    if (!b) { b = Object.assign(document.createElement('button'), { type: 'button' }); b.dataset.vista = ''; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.cambia() }); B.append(b); b.dataset.n = '' } if (b.dataset.n !== n) { b.dataset.n = n; b.innerHTML = this.G.segno('cambia') + n }
  }
  /** Prima della scena di sempre: la camera torna com'era, così da dietro nessuno si accorge di niente. */
  prima(sc) { this.sc = sc; if (this.dentro) { sc.c.near = this.vicino; this.capo(sc.tu, true) } }
  /** La testa di chi guida: casco e capelli sono nel gruppo, viso e collo sono del corpo e si tagliano nel loro materiale (l'ombra per terra resta intera, casco compreso: testa-nascosta.js). */
  capo(tu, si) { nascondiTesta(tu, si ? null : this.sc.c); const D = tu.viso?.teste?.[1]; if (D) D.visible = si /* i denti sono una maglia a parte (conBocca): il taglio non li toglie */; const t = tu.atleta?.taglio; if (!t) return; if (si) { if (this.collo !== undefined) t.value = this.collo; this.collo = undefined } else { this.collo ??= t.value; t.value = 9 } }
  /** Quello che serve a questo mezzo. */
  prendi(q) {
    if (this.corredo?.q === q) return this.corredo; this.lascia(); const casa = q.visto?.telaio; if (!casa) return null; const C = this.corredo = { q, casa, g: new THREE.Group(), resta: [] }; C.g.name = 'vista-dentro'; C.g.visible = false; casa.add(C.g)
    const m = misuraVetro(q); if (m) { C.tergi = new Tergi(m, q); casa.add(C.tergi.o) } C.m = m
    if (q.T?.di === 'gatto') C.resta.push(() => { C.luce = luceCabina(CABINA, 3); C.giro = volanteVero({ volante: { ...VOLANTE }, leva: LEVA }, C.luce); C.perno = C.giro.g.matrix.clone(); C.grezzi = []; casa.add(C.giro.g, C.giro.fermo, C.giro.leva) })
    C.resta.push(() => { C.strumenti = new Strumenti(q, C.g, this.G, occhioDi(q)) }, () => { if (C.m) C.vetro = new Vetro(C.m, C.tergi, C.g, q) }, () => { C.specchi = new Specchietti(q, C.g, occhioDi(q)) }, () => this.volante(C), () => fuoriDallaCabina(this.sc)); return C
  }
  /** Il volante da vicino prende il posto di quello dell'abitacolo, solo mentre si guarda da dentro. */
  volante(C) { const q = C.q, P = q.auto && q.vera?.pezzi?.volante; if (!P) return; C.luce = luceCabina(q.m.dentro, q.m.alto); C.giro = volanteVero(q.M, C.luce); C.grezzi = [...P.children]; P.add(C.giro.g); C.g.add(C.giro.fermo)
    if (q.m.dentro.pose) interniVeri(q.m.dentro, C.luce).then((I) => { if (this.corredo !== C) return I.togli(); C.interni = I; C.g.add(I.g); this.semplici(C, !this.dentro) }).catch((e) => console.warn('interni', e)) }
  /** Specchietto, schermo e bocchette semplici dell'abitacolo: si vedono da fuori, da dentro ci sono quelli veri. */
  semplici(C, si) { const a = C?.interni && C.q.vera?.abita; if (!a) return; const v = a.array[0], ha = Math.floor(v / RICCO) % 2 === 1; if (ha !== si) { a.array[0] = v + (si ? RICCO : -RICCO); a.needsUpdate = true } }
  scambia(C, si) { this.semplici(C, !si); if (!C?.giro || C.perno /* quello del gatto si vede sempre */) return; C.giro.g.visible = si; for (const o of C.grezzi) o.visible = !si }
  /** In cabina si guida a mani nude, coi guanti sfilati; in motoslitta restano. */
  manine(tu, si) { if (this.nudo === si || !tu?.dita?.pronte) return; this.nudo = si; tu.dita.nude(si) }
  lascia() { const C = this.corredo; this.esci(); this.fari.spegni(); if (!C) return; this.corredo = null; C.g.removeFromParent(); C.tergi?.togli(); C.strumenti?.togli(); C.vetro?.togli(); C.specchi?.togli(); this.semplici(C, true); C.interni?.togli(); if (C.giro) { this.scambia(C, false); C.giro.togli() } }
  /** Sotto un tetto la neve non si posa su giacca e guanti, né sulla plancia del gatto (che è un pezzo solo con la scocca). */
  asciutto(sc, si) { if (si) { this.neve = []; { const p = this.corredo?.q.T?.di === 'gatto' && this.corredo.q.visto.pelle; if (p) { const u = materia(p); this.neve.push([u, u.value.z]); u.value.z = 0 } } sc.tu.gruppo.traverse((o) => { for (const m of o.material ? [o.material].flat() : []) { const u = materia(m); if (u.value.z && !this.neve.some((q) => q[0] === u)) { this.neve.push([u, u.value.z]); u.value.z = 0 } } }) } else { for (const [u, z] of this.neve ?? []) u.value.z = z; this.neve = null } }
  esci() { if (!this.dentro) return; this.dentro = false; this.asciutto(this.sc, false); const sc = this.sc; sc.c.near = this.vicino; sc.c.updateProjectionMatrix(); this.capo(sc.tu, true); sc.salta = true; fuoriDallaCabina.metri.value = 0; if (this.corredo) { this.corredo.g.visible = false; this.scambia(this.corredo, false) } }

  /** Il gatto o la motoslitta a cui ci si avvicina: la cabina si prepara già da qui, non quando si preme il tasto. */
  cerca(d) {
    const G = this.G; if (!d || G.q || !this.vuole) { this.accosto = null; return } const lontano = (q) => Math.hypot((q.f?.x ?? q.x) - d.x, (q.f?.z ?? q.z) - d.z), va = (q) => !q.auto && !q.perso && !q.rotto && q.visto?.telaio
    if (this.accosto && va(this.accosto) && lontano(this.accosto) < VICINO.tiene) return; this.accosto = null; if (Math.abs(d.v ?? 0) > VICINO.piano) return
    let m = VICINO.prende; for (const q of G.lista ?? []) if (va(q)) { const l = lontano(q); if (l < m) { m = l; this.accosto = q } }
  }
  /** Il mezzo che si sta per prendere: accanto, o mentre si sale. Le auto arrivano già pronte solo quando ci si siede. */
  get quello() { const G = this.G, q = G.q ?? G.puo ?? this.accosto; return q && !q.auto && q.visto?.telaio && !q.perso ? q : null }
  /** Tutto quello che si vede da dentro si prepara senza mostrarlo: entrando, i programmi nuovi tenevano ferma la scheda anche venti secondi. Vero quando si può accendere. */
  pronta(sc, q) { const C = this.prendi(q); if (!C) return false; const G = this.G; if (G.q === q && G.fase === 'guida') C.da ??= performance.now() /* l'attesa si conta da quando ci si siede, pezzi compresi */; if (C.resta.length) { C.resta.shift()(); /* un pezzo per fotogramma: tutti insieme fermavano il gioco quasi mezzo secondo */ if (C.resta.length) return false } if (C.pronto) return true; let si = disegnabile(C.g); if (G.q === q && G.fase === 'guida') { /* e chi guida: senza le sue braccia il volante gira da solo */ sc.tu.gruppo.traverseVisible((o) => { if (o.material && !disegnabile(o)) si = false }); if (performance.now() - C.da > PAZIENZA) si = true /* di più non si aspetta: chi manca compare appena è pronto */ } return (C.pronto = si) }
  dopo(sc, dt) {
    if (!this.G.q || this.G.fase !== 'guida') { const v = this.vuole && this.quello; if (v) { if (this.dentro) this.esci(); this.pronta(sc, v); return } }
    const G = this.G, q = G.q; if (!q || G.fase !== 'guida') { this.esci(); this.fari.spegni(); return } this.t += dt; const C = this.prendi(q); if (!C) return; this.manine(sc.tu, !!q.auto || q.T.di === 'gatto'); const f = q.f, cielo = G.M.cielo, cade = cielo?.nevicata?.cade ?? 0
    const luci = q.auto ? !!q.luci : !!q.motore; if (C.luce) { C.luce.segui(C.casa.matrixWorld); C.luce.u.uAcceso.value = luci ? 1 : 0 } if (C.perno) { C.giro.g.matrix.copy(C.perno).multiply(INV.makeRotationZ(-f.sterzo * GIRO_GATTO)); C.giro.g.matrixWorldNeedsUpdate = true; C.giro.muovi(q.guida?.leva) } this.fari.passo(q, luci); C.tergi?.passo(dt, cade, q.motore !== false, Math.hypot(f.vx, f.vz))
    if (!this.vuole || sc.fissa || sc.film || document.body.classList.contains('dialogo') /* mentre si parla la camera è di chi racconta */) return void this.esci(); if (!this.dentro && !this.pronta(sc, q)) return /* finché manca un programma si guarda da fuori */; if (!this.dentro) { this.dentro = true; this.vicino = sc.c.near; this.testa = null; C.vetro?.entra(q, cade); if (C.m) this.asciutto(sc, true) } C.g.visible = true; this.scambia(C, true); this.capo(sc.tu, false)
    // l'occhio: fermo col mezzo, con la testa che per inerzia resta un filo indietro
    const c = sc.c, T = C.casa, e = occhioDi(q); T.updateWorldMatrix(true, false); if (!q.auto) { const gatto = q.T.di === 'gatto'; /* dove sta davvero la testa di chi guida */ V.copy(sc.tu.testa.getWorldPosition(V)).applyMatrix4(INV.copy(T.matrixWorld).invert()); V.x *= 0.5; V.y -= 0.02; V.z += gatto ? 0.09 : 0.04 /* da qui si vedono le mani sui comandi */; if (this.testa) this.testa.lerp(V, tende(dt, 12)); else this.testa = V.clone(); e[0] = this.testa.x; e[1] = this.testa.y; e[2] = this.testa.z }
    const v = Math.hypot(f.vx, f.vz), lat = f.lat ?? (f.sterzo ?? 0) * v * 0.5, acc = f.acc ?? (v - (this.v0 ?? v)) / Math.max(dt, 1e-3); this.v0 = v; this.av[0] += (limita(lat, -9, 9) - this.av[0]) * tende(dt, 6); this.av[1] += (limita(acc, -9, 9) - this.av[1]) * tende(dt, 6)
    c.position.copy(O.set(e[0] + this.av[0] * 0.006, e[1] + (sc.giu ?? 0) * 0.25 + (0.0004 + v * 0.00006) * Math.sin(sc.t * 61), e[2] - this.av[1] * 0.007).applyMatrix4(T.matrixWorld))
    T.getWorldQuaternion(Q).multiply(GIRA); const curva = limita((q.auto ? f.volante : f.sterzo) ?? 0, -1, 1) * limita(v / 7, 0.25, 1); this.gira = (this.gira ?? 0) + (curva * 0.30 - (this.gira ?? 0)) * tende(dt, 3.2)
    c.quaternion.copy(Q).multiply(Q1.setFromAxisAngle(Y, -this.gira)).multiply(Q1.setFromAxisAngle(X, -((q.auto ? sguardo(q.M.volante, e) : VISTA.giu) + (q.auto ? 0 : q.T.di === 'gatto' ? 0.28 : 0.38)))).multiply(Q1.setFromAxisAngle(Z, limita(this.av[0] * 0.0035, -0.03, 0.03)))
    const L = sc.libera; if (L) { L.giro = limita(L.giro, -VISTA.lato, VISTA.lato); L.applica(c, null) }
    const campo = sc.verticale ? VISTA.campoAlto : VISTA.campo + (q.auto ? 0 : q.T.di === 'gatto' ? 4 : 9) + Math.min(5, v * 0.16); c.near = VISTA.vicino; c.fov = campo; c.updateProjectionMatrix(); c.updateMatrixWorld(); fuoriDallaCabina.metri.value = q.auto || q.T.di === 'gatto' ? 1.05 : 0
    C.strumenti.passo(dt, f, luci, cielo); C.vetro?.passo(dt, cade, luci); C.specchi.passo(sc, G.M.scena)
  }
}
