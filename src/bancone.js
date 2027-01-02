// Il bancone dell'oste: una casetta di legno davanti a ogni rifugio, con le bottiglie, la lanterna e chi serve. È uno solo e si sposta
// al rifugio più vicino, cambiando legni, insegna e arredo (src/chiosco.js): da lontano una maglia sola, da vicino altre cinque. Il cerchio d'ambra sulla neve dice dove fermarsi.
import { disegnabile } from './guardia.js'
import { alleggerisci, legaDistanza } from './gazebo-leggero.js'
import { nomeRifugio } from './insegne.js'
import * as THREE from 'three'
import { caso, fondiMaterie, ricco } from './scultura.js'
import { costruisci, foglio, rinominaLavagna, vetroTinto, vapore, leva, chiarori, SPINA, STILI } from './chiosco.js'
import { arredoDi } from './gazebi.js'
import { qualita, calma } from './qualita.js'
import { Oste, CHI } from './oste.js'
import { neveVistaAPassi } from './festa.js'
import { dalMuro } from './appoggio.js'
import { Rovina } from './chiosco-rotto.js'

/** Dove sta chi ordina, davanti al banco (coordinate del banco: +z verso di te). */
export const TU = 0.86

// ───────── Dove: in piano, fuori pista ma a due passi, davanti al rifugio, lontano da tutto il resto
export const cercaPosti = (mondo, regole) => mondo.case.map((c) => cercaPosto(mondo, c, regole)).filter(Boolean)
/** I muri e le terrazze veri si sanno solo a rifugio costruito: il banco, chi ordina e la camera ci stanno? (x, z del banco, rot) */
const PIANTA = [[-2.2, -1.9], [0, -1.9], [2.2, -1.9], [-2.2, 0.4], [2.2, 0.4], [-2.2, 2], [0, 2], [1.8, 2]], OCCHIO = [[-1.6, 3.6], [-0.8, 3.1], [-2.3, 5.4]]
export function ciSta(mondo, { x, z, rot }) {
  const s = Math.sin(rot), k = Math.cos(rot)
  for (const c of mondo.case) {
    if (!c.terra || Math.hypot(c.p[0] - x, c.p[1] - z) > 60) continue; const C = Math.cos(c.rot), S = Math.sin(c.rot)
    for (const [L, agio, piani] of [[PIANTA, 0.7, true], [OCCHIO, 0.6, false]]) for (const [a, b] of L) {
      const dx = x + a * k + b * s - c.p[0], dz = z - a * s + b * k - c.p[1], u = dx * C - dz * S, v = dx * S + dz * C
      for (const r of c.terra.muri) if (dalMuro(r, u, v) < agio) return false; if (piani) for (const r of c.terra.piani) if (dalMuro(r, u, v) < agio) return false
    }
  }
  for (const [a, b] of [...PIANTA, ...OCCHIO]) if (mondo.paese?.urto(x + a * k + b * s, z - a * s + b * k)) return false
  return true
}
/** Davanti al banco si arriva e si ordina: niente sci in rastrelliera, cestini o motoslitte fra chi compra e l'oste. Punti fitti: a due metri l'uno dall'altro una rastrelliera ci passava in mezzo. */
export function davantiLibero(mondo, { x, z, rot }) { const s = Math.sin(rot), k = Math.cos(rot); for (let b = 0.7; b <= 4.2; b += 0.7) for (let a = -2.1; a <= 2.11; a += 0.7) if (mondo.urto(x + a * k + b * s, z - a * s + b * k)) return false; return true }
export function cercaPosto(mondo, c, { feste = [], sgombro = () => true } = {}) {
    const [mezza, da, a] = c.piazzale ?? [10.5, -5, 11], s = Math.sin(c.rot), k = Math.cos(c.rot), P = {}
    let meglio = null
    const prova = (lx, lz, fatica) => {
      const x = c.p[0] + lx * k + lz * s, z = c.p[1] - lx * s + lz * k, m = mondo.piste.vicina(x, z, P).margine; if (m > -2.6) return
      if (feste.some((q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(q.w, q.d) / 2 + 2.5)) return
      let basso = 1e9, alto = -1e9
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
        const u = x + i * 1.1, v = z + j * 1.1, h = mondo.altezza(u, v); basso = Math.min(basso, h); alto = Math.max(alto, h)
        if ((i % 2 === 0 && j % 2 === 0) && (mondo.urto(u, v) || mondo.paese?.occupato(u, v) || !sgombro(u, v))) return
      }
      if (alto - basso > 1.5) return
      if (c.terra && !ciSta(mondo, { x, z, rot: Math.atan2(x - c.p[0], z - c.p[1]) })) return
      const voto = (alto - basso) * 9 + Math.max(0, -m - 9) * 0.6 + fatica
      if ((!meglio || voto < meglio.voto) && davantiLibero(mondo, { x, z, rot: Math.atan2(x - c.p[0], z - c.p[1]) })) meglio = { voto, x, z, margine: m }
    }
    for (let v = a + 2.2; v <= a + 26; v += 1.6) for (let u = -mezza - 10; u <= mezza + 10; u += 1.7) prova(u, v, (v - a) * 0.12 + Math.abs(u) * 0.08)
    for (let v = da; v <= a + 2; v += 1.8) for (const l of [-1, 1]) for (let u = mezza + 3.5; u <= mezza + 22; u += 1.7) prova(l * u, v, 2 + (u - mezza) * 0.12)
    if (!meglio) for (let r = 20; r < 90 && !meglio; r += 3) for (let i = 0; i < 24; i++) prova(Math.cos(i * 0.2618) * r, Math.sin(i * 0.2618) * r, r * 0.1)
    if (!meglio) return null
    // il banco dà le spalle al rifugio: ordinando lo vedi dietro l'oste
    const { x, z } = meglio, rot = Math.atan2(x - c.p[0], z - c.p[1]), tx = x + Math.sin(rot) * TU, tz = z + Math.cos(rot) * TU
    return { nome: c.n, c, x, z, rot, tu: [tx, tz], rotta: -rot, y: mondo.altezza(x, z), margine: meglio.margine }
}

function insegna() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 176; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.464), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 }))
  o.position.set(0, 2.47, 0.93); o.userData.scrivi = (nome, st) => {
    const x = c.getContext('2d'); x.fillStyle = st.scuro; x.fillRect(0, 0, 1024, 176); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, 0, 1024, 176); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${i % 2 ? '255,210,150' : '0,0,0'},.05)`; x.fillRect(0, caso(i) * 176, 1024, 2 + caso(i * 3) * 5) }
    x.strokeStyle = '#e6b86a'; x.lineWidth = 7; x.strokeRect(12, 12, 1000, 152); x.lineWidth = 2; x.strokeRect(24, 24, 976, 128); x.fillStyle = '#ffe9c0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 104px "Barlow Condensed", sans-serif'; x.fillText(nome.toUpperCase(), 512, 94, 940); t.needsUpdate = true
  }
  return o
}

/** Il cerchio d'ambra dove fermarsi, con la tazza che gira sopra. */
function segnale() {
  const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 })
  const a = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.5, 48).rotateX(-Math.PI / 2), m); a.renderOrder = 2; G.add(a)
  const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = '#d9560b'; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill()
  x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(34, 54); x.lineTo(82, 54); x.lineTo(78, 86); x.quadraticCurveTo(76, 96, 66, 96); x.lineTo(50, 96); x.quadraticCurveTo(40, 96, 38, 86); x.fill(); x.beginPath(); x.arc(82, 70, 11, -1.4, 1.5); x.stroke(); x.lineWidth = 6; x.lineCap = 'round'; for (const u of [48, 66]) { x.beginPath(); x.moveTo(u, 44); x.bezierCurveTo(u - 9, 36, u + 9, 32, u, 23); x.stroke() }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); G.add(s); G.userData = { a, s, m }; return G
}

export class Bancone {
  constructor(mondo, posti, regole = {}) {
    this.regole = regole
    this.mondo = mondo; this.posti = posti; this.qui = null; this.t = 0
    const G = this.G = new THREE.Group(); G.visible = false; mondo.scena.add(G); this.oste = new Oste(G); this.oste.fetta = () => this.fetta() /* anche chi serve si veste a pezzi grandi, nel nero */
    // casa si vede da lontano; dentro, vetri, carte e vapore solo da vicino; fuoco è quello che brucia
    const ric = ricco({ lampade: chiarori() }), vuota = () => new THREE.BufferGeometry(), fai = (m, om = true) => { const o = new THREE.Mesh(vuota(), m); o.castShadow = om; o.receiveShadow = true; o.visible = false; G.add(o); return o }
    this.casa = fai(ric); this.dentro = fai(ric); legaDistanza(this.casa); legaDistanza(this.dentro); this.vetri = fai(vetroTinto(), false); this.vetri.renderOrder = 2; this.carte = fai(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), false); this.fuoco = fai(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), false); this.leva = new THREE.Mesh(leva(), ric); this.leva.visible = false; this.leva.position.set(SPINA.x - 0.085, SPINA.y + 0.335, SPINA.z - 0.062); this.leva.rotation.x = -0.25; G.add(this.leva); this.vapore = vapore(); this.vapore.visible = false; this.insegna = insegna(); G.add(this.vapore, this.insegna); this.arredo = -1; this.pronta = -1
    this.segno = segnale(); this.segno.visible = false; mondo.scena.add(this.segno); this.rovina = mondo.chiosco = new Rovina(this)
    // chi scende addosso al banco si ferma, come con i gatti delle nevi
    const urto = mondo.urto.bind(mondo); mondo.urto = (x, z) => { for (const p of posti) { if (p.rotto) continue; const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > 9) continue; const s = Math.sin(p.rot), c = Math.cos(p.rot), u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < 1.75 && v > -1.75 && v < 0.5) { const l = Math.hypot(dx, dz) || 1; return [p.x + dx / l * 0.4, p.z + dz / l * 0.4] } } return urto(x, z) }
  }

  /** Il più vicino a te. */
  vicino(x, z) { let m = null, D = 1e9; for (const p of this.posti) { if (p.rotto) continue; const d = Math.hypot(p.tu[0] - x, p.tu[1] - z); if (d < D) { D = d; m = p } } return [m, D] }

  /** A rifugio costruito si guarda se il posto scelto da lontano va bene davvero; se no il banco si sposta. Torna vero se si è mosso. */
  verifica(p) {
    if (p.sodo || !p.c.terra || !p.c.neve) return false; p.sodo = p.rimisura = true; const bene = ciSta(this.mondo, p), q = bene ? null : cercaPosto(this.mondo, p.c, this.regole); if (q) Object.assign(p, q)
    return !!q // se è quello montato, passo() lo rimette a posto appena ha rimisurato la neve
  }

  /** A che altezza sta la neve calpestata sotto il banco e davanti: si proiettano le maglie lì attorno, mezzo secondo in un colpo solo. Qui per `ms` alla volta; vero quando si sa. */
  misura(p, ms = Infinity) {
    if (p.visto !== undefined && !p.rimisura) return true; const M = this.mondo; let k = this.conto
    if (k?.p !== p || k.x !== p.x || k.z !== p.z || k.sodo !== p.sodo) { const y = M.altezza(p.x, p.z); k = this.conto = { p, x: p.x, z: p.z, sodo: p.sodo, y, passi: neveVistaAPassi(M, { x: p.x, y, z: p.z, rot: p.rot, w: 2, d: 2 }, 2) } }
    const stop = performance.now() + ms; let r = k.passi.next(); while (!r.done && performance.now() < stop) r = k.passi.next(); if (!r.done) return false
    const h = r.value, y = k.y; this.conto = null; p.rimisura = false; p.visto = y + h(0, TU); p.casa = Math.max(y + h(0, 0), y + h(-1, 0), y + h(1, 0), p.visto - 0.12); return true
  }
  /** Porta il banco a un altro rifugio (da lontano, che non si veda). */
  sposta(p) {
    if (this.qui === p && !p.rimisura) return; this.misura(p); this.rovina.rimetti(); this.qui = p; const G = this.G
    G.position.set(p.x, Math.min(p.casa, p.visto + 0.18), p.z); G.rotation.y = p.rot; const n = arredoDi(p.nome, this.posti.indexOf(p)), nome = nomeRifugio(p.nome); this.insegna.userData.scrivi(nome, STILI[n]); this.arreda(n, nome).catch((e) => console.warn('[chiosco]', e)); this.segno.position.set(p.tu[0], p.visto + 0.05, p.tu[1])
  }

  /** Costruisce il chiosco di questo rifugio, a fettine: finché non c'è resta quello di prima. */
  async arreda(n, nome) {
    // Ogni rifugio ha il suo arredo e il suo menù (src/gazebi.js). Il nome
    // segue l'insegna anche quando l'arredo precedente è ancora visibile.
    if (this.pronta >= 0 && this.nomeLavagna !== nome) rinominaLavagna(this.carte.material.map, nome)
    this.nomeLavagna = nome
    if (this.arredo === n) return
    this.arredo = n
    const richiesta = this.richiestaArredo = {} // distingue anche due arrivi A → B → A
    if (this.pronta === n) return
    const U = {}, fine = qualita.nome === 'alta' || qualita.nome === 'ultra' ? 0.7 : qualita.nome === 'leggera' ? 0.4 : 0.52
    for (const _ of costruisci(n, U, fine)) { await calma(this.fetta()); if (this.richiestaArredo !== richiesta) return }
    for (const o of [this.casa, this.dentro, this.vetri, this.carte]) o.userData.disegnabile = false
    const legno = U.casa.index.count; for (const [o, g] of [[this.casa, fondiMaterie([U.casa, U.neve])], [this.dentro, U.dentro], [this.vetri, U.vetri], [this.carte, U.carte], [this.fuoco, U.luci]]) { o.geometry.dispose(); o.geometry = g } for (const o of [this.dentro, this.casa]) alleggerisci(o); this.casa.geometry.userData.neveDa = legno // da qui in poi è neve (chiosco-rotto.js)
    this.carte.material.map?.dispose(); this.carte.material.map = foglio(n, this.nomeLavagna)
    this.carte.material.needsUpdate = true; this.pronta = n
  }

  /** Quanti millesimi di lavoro per volta. Nel nero di quando si entra nessuno vede uno scatto: pezzi grandi. Dietro al caricamento un po' meno, che si muove. In gioco un quarto del fotogramma: un pezzo per fotogramma e sempre di 8 ms, sui computer lenti il banco non finiva mai. */
  fetta() { const D = globalThis.document; if (D?.getElementById?.('nero')?.classList.contains('su')) return 250; return D?.body?.classList.contains('sipario') ? 45 : Math.min(30, Math.max(8, 250 * (this.quadro ?? 0))) }
  /** Il chiosco del rifugio dove siamo è finito, e non è ancora quello di prima? */
  get finito() { return this.pronta >= 0 && this.pronta === this.arredo }
  /** … e la scheda lo sa disegnare: chiede la precedenza, se no aspetta dietro a boschi e rocce e si ordina sulla neve (giro Mac 53162454538). */
  get siVede() { if (!this.finito) return false; let si = true; for (const o of [this.casa, this.dentro, this.carte]) { o.userData.primo = true; if (!disegnabile(o)) si = false } return si }
  /** Dietro al caricamento: il banco più vicino si costruisce prima di partire, non davanti agli occhi. Torna vero quando è finito, con chi serve, o se è lontano. */
  prepara(x, z) { const [, D] = this.vicino(x, z); if (D > 160) return true; this.passo(0, x, z, { segno: false }); return this.finito && (!this.mondo.persone || !!this.oste.gruppo?.pronto) }

  /** gesto: 'calmo', 'saluta', 'aspetta'. Servire e brindare: src/oste.js. */
  fai(gesto) { this.oste.fai(gesto) }

  passo(dt, x, z, { segno = true, stanco = 0 } = {}) {
    this.t += dt; this.quadro = (this.quadro ?? dt) + (dt - (this.quadro ?? dt)) * 0.1; const [p, D] = this.vicino(x, z); if (!p && !this.qui) return [null, 1e9]
    if (p && this.qui !== p && (!this.qui || D < 330 && !(this.qui.rotto && Math.hypot(this.qui.x - x, this.qui.z - z) < 260))) { if (this.misura(p, Math.max(D < 45 ? 25 : 5, this.fetta()))) this.sposta(p) /* un quarto del fotogramma: a cinque millesimi per volta, sui computer lenti se ne andavano dodici secondi solo a misurare la neve, e al banco non c'era ancora niente */ } else if (this.qui?.rimisura && this.misura(this.qui, 5)) { const q = this.qui; this.qui = null; this.sposta(q) }
    if (!this.qui) return [null, 1e9] // la neve sotto il primo banco si sta ancora misurando
    const l = this.qui ? Math.hypot(this.qui.x - x, this.qui.z - z) : 1e9; this.G.visible = l < 420
    if (this.G.visible) { const c = this.pronta >= 0; this.casa.visible = c; this.dentro.visible = c && l < 32; this.dentro.castShadow = l < 9; const sp = c && STILI[this.pronta].cose.includes('spina'); this.leva.visible = sp && l < 48; this.oste.spina = sp ? this.leva : null; this.carte.visible = c && l < 34; this.vetri.visible = c && l < 40; this.fuoco.visible = c && l < 240; this.vapore.visible = c && l < 26 && STILI[this.pronta].paiolo !== false; if (l < 26) { this.vapore.material.uniforms.t.value = this.t; this.fuoco.material.color.setScalar(0.94 + 0.05 * Math.sin(this.t * 9) * Math.sin(this.t * 5.3) + 0.03 * Math.sin(this.t * 23)) } }
    const S = this.segno, U = S.userData; S.visible = segno && l < 300 && l > 1.5
    if (S.visible) { const q = 0.5 + 0.5 * Math.sin(this.t * 3.2); U.a.scale.setScalar(1 + 0.07 * q); U.m.opacity = (0.55 + 0.35 * q) * Math.min(1, (300 - l) / 60); const g = Math.max(0.62, l * 0.04) * (1 + 0.2 * stanco * q); U.s.scale.set(g, g, 1); U.s.position.set(0, 3.7 + l * 0.022, 0); U.s.material.opacity = Math.min(1, (l - 5) / 6, (300 - l) / 60) }
    if (this.qui && !this.qui.rotto && l < 160) this.oste.cambia(this.mondo.persone, (arredoDi(this.qui.nome, this.posti.indexOf(this.qui)) + CHI.length - 5) % CHI.length, () => (this.qui?.visto ?? 0) - this.G.position.y)
    if (l < 160 && !this.casa.userData.disegnabile) void this.siVede // la scheda comincia adesso, non quando si entra
    if (l < 60) this.oste.passo(dt)
    this.rovina.passo(dt, x, z)
    return [this.qui, Math.hypot(this.qui.tu[0] - x, this.qui.tu[1] - z)]
  }
}
