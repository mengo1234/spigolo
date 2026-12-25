// Quando non ce la fai più: quindici secondi. Ti fermi, vai in ginocchio, ti stendi; il giorno diventa notte, nevica, ululano, si accendono
// gli occhi fra gli alberi, ti girano attorno. Poi la camera sale e il peggio si vede solo da lontano. Il risveglio è affare del rifugio.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { Corpo3 } from './pose-vita.js'
import { Notte } from './notte.js'
import { SuoniGioco } from './suoni-gioco.js'
import { ulula, ringhia, cuore } from './voci-notte.js'
import { scaricaAnimale } from './animali-disegno.js'
import { SPECIE } from './animali-specie.js'
import { avvicina } from './lupi-vicini.js'
import { togliBollini, rimettiBollini } from './scelta-corpo.js'

const sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const TITOLO = 12.6, FINE = 15.4
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

/** La macchia sulla neve: una tela sola, schizzi e scie disegnati una volta. */
function macchia() {
  const k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d'); x.translate(256, 256)
  const goccia = (a, b, r, al) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(96,2,6,${al})`); g.addColorStop(0.62, `rgba(142,8,12,${al * 0.92})`); g.addColorStop(0.86, `rgba(176,30,30,${al * 0.5})`); g.addColorStop(1, 'rgba(190,50,46,0)'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
  for (let i = 0; i < 26; i++) { const a = caso(i) * 6.28, r = 66 * Math.sqrt(caso(i * 3)); goccia(Math.cos(a) * r, Math.sin(a) * r * 0.8, 26 + 40 * caso(i * 7), 0.8) }
  for (let i = 0; i < 110; i++) { const a = caso(i * 5) * 6.28, r = 70 + 175 * caso(i * 11) ** 1.6; goccia(Math.cos(a) * r, Math.sin(a) * r, 2 + 9 * caso(i * 13) * (1 - r / 270), 0.85) }
  x.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = caso(i * 17) * 6.28, r = 150 + 80 * caso(i * 19); x.strokeStyle = 'rgba(140,10,14,.42)'; x.lineWidth = 7 + 10 * caso(i); x.beginPath(); x.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); x.quadraticCurveTo(Math.cos(a + 0.3) * r * 0.6, Math.sin(a + 0.3) * r * 0.6, Math.cos(a) * r, Math.sin(a) * r); x.stroke() }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace
  return new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6, 10, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 }))
}

const STILE = `#finale{position:fixed;inset:0;z-index:35;display:grid;place-content:center;justify-items:center;pointer-events:none;opacity:0;visibility:hidden;color:#eef1f5;font-family:var(--t,sans-serif);text-align:center;background:radial-gradient(120% 80% at 50% 50%,rgba(16,18,24,.28),rgba(5,6,10,.86));transition:opacity .9s,visibility 0s .9s}
#finale.su{opacity:1;visibility:visible;transition:opacity .9s}#finale .t{position:relative;font-weight:700;font-size:min(27vw,25vh,260px);line-height:.82;letter-spacing:-.01em;text-transform:uppercase;transform:scale(1.5);filter:blur(14px);opacity:0}#finale.su .t{transform:none;filter:none;opacity:1;transition:transform 1.5s cubic-bezier(.1,.7,.2,1),filter .9s,opacity .7s}
#finale .t span{display:block}#finale .t span+span{color:#d3131b}#finale .t svg{position:absolute;inset:-6% -4%;width:108%;height:112%;fill:#07080c;opacity:0}#finale.su .t svg{opacity:1;transition:opacity .08s .72s}#finale .t path{transform-origin:50% 0;transform:scaleY(0)}#finale.su .t path{transform:none;transition:transform .22s .72s cubic-bezier(.3,0,.2,1)}
#finale .m{display:flex;align-items:center;gap:.25em;margin-top:.55em;font-weight:700;font-size:min(9vw,54px);line-height:1;opacity:0;transform:translateY(20px)}#finale.su .m{opacity:.95;transform:none;transition:all .5s 1.15s}#finale .m .ico{width:1em;height:1em}#finale .m:empty{display:none}
#pista{transition:filter .4s}body.grigio #pista{transition:filter 1.6s;filter:grayscale(.93) brightness(.8) contrast(1.05)}body.allaFine #sci>:not(#avviso){visibility:hidden!important}
@media (orientation:landscape){#finale .t span{display:inline-block}#finale .t span+span{margin-left:.22em}#finale .t{font-size:min(17vw,42vh,300px)}}@media (prefers-reduced-motion:reduce){#finale *{transition-duration:.01s!important}}`

export class Finale {
  /** svegliati(): dopo l'ultimo quadro. */
  constructor({ mondo, svegliati }) {
    this.mondo = mondo; this.svegliati = svegliati; this.attivo = false; this.notte = new Notte(mondo); this.corpo = new Corpo3()
    document.head.append(Object.assign(document.createElement('style'), { textContent: STILE }))
    // «Fine corsa», graffiata da quattro unghie
    this.box = Object.assign(document.createElement('div'), { id: 'finale', innerHTML: '<div class="t" role="alert"><span>Fine</span><span>corsa</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 -2 Q26 40 14 103 Q24 60 32.500 -2Z"/><path d="M48 -4 Q43 45 32 105 Q44 60 50.800 -4Z"/><path d="M65 -3 Q61 46 51 104 Q62 58 67.600 -3Z"/><path d="M81 0 Q78 40 70 97 Q79 55 83 0Z"/></svg></div><div class="m"></div>' })
    document.body.append(this.box)
    vivo.su('comando', ({ che, giu }) => { if (giu && che !== 'mira') this.salta() }); addEventListener('pointerdown', () => this.salta()); addEventListener('keydown', () => this.salta())
  }

  parti({ S, A, scena, io, persi }) {
    if (this.attivo || !vivo.occupa('finale', 4)) return false
    this.gioco ??= new SuoniGioco(A.suono); Object.assign(this, { attivo: true, t: 0, S, A, scena, io, persi, lupi: null, fatti: new Set(), rif: { x: S.d.x, z: S.d.z, rotta: S.d.rotta }, v0: S.d.v }); this.via = this.capo = this.stretta = this.dove = null; this.prepara(); this.corpo.a = null; this.corpo.posa('neve'); this.corpo.vai(S.d.attrezzo === 'tavola' ? 'piegato' : 'sfinito', 0.01); this.k = 0
    document.body.classList.add('allaFine'); this.box.querySelector('.m').innerHTML = persi ? `<svg class="ico"><use href="#i-moneta"/></svg>−${persi}` : ''
    this.cartelli = togliBollini(this.mondo.scena) // niente bollini sul finale
    S.d.caduta = null; S.d.trick = null; return true
  }
  /** Da che parte guardare: verso il gruppetto più fitto, non nel vuoto fra due; ci si gira piano. */
  cerca(dt) {
    const l = this.lupi?.lupi, { rif } = this; if (!l?.length) return; const A = l.map((b) => Math.atan2(b.x - rif.x, b.z - rif.z)), scarto = (p, q) => Math.atan2(Math.sin(p - q), Math.cos(p - q)), largo = this.scena.verticale ? 0.12 : 0.3
    let a = A[0], q = -1; for (const c of A) { let s = 0, m = 0; for (const o of A) { const k = scarto(o, c), w = Math.exp(-((k / largo) ** 2)); s += w; m += w * k } s += this.dove === null ? 0 : 0.8 * Math.exp(-((scarto(c, this.dove) / largo) ** 2)); if (s > q) { q = s; a = c + m / s } }
    let D = 0; for (const b of l) D += Math.hypot(b.x - rif.x, b.z - rif.z) / l.length; this.lontani = D; if (this.dove === null) this.dove = a; else this.dove += Math.atan2(Math.sin(a - this.dove), Math.cos(a - this.dove)) * (1 - Math.exp(-dt * 1.6))
  }
  zoom(k) { const c = this.scena?.c; if (c && Math.abs(c.zoom - k) > 1e-3) { c.zoom = k; c.updateProjectionMatrix() } }
  /** Quando il fiato è corto: i lupi devono essere già scesi dalla rete, prima della notte. */
  prepara() {
    const A = this.mondo.animali; if (!A?.disegno || this.arriva || A.disegno.specie.has('lupo')) return
    this.arriva = A.pronto.then(async () => { if (!A.disegno.specie.has('lupo')) A.disegno.aggiungi(await scaricaAnimale('lupo'), SPECIE.lupo) }).catch(() => {}).then(() => { this.arriva = null })
  }
  /** Al primo tocco si va dritti al titolo, al secondo ci si sveglia. */
  salta() { if (!this.attivo || this.t < 1.2) return; if (this.t < TITOLO - 0.2) { this.t = TITOLO; this.saltato = true } else if (this.t > TITOLO + 0.7) this.t = FINE }
  una(nome, quando, f) { if (this.t >= quando && !this.fatti.has(nome)) { this.fatti.add(nome); f() } }

  passo(dt) {
    if (!this.attivo) return; this.t += dt; const t = this.t, { S, A, scena, rif } = this, d = S.d, M = this.mondo, s = A.suono
    // gli sci rallentano, e poi non ci si muove più
    if (t < 1.8 && !this.saltato) d.v = Math.min(d.v, Math.max(0, this.v0 * (1 - t / 1.8))); else { d.v = 0; d.trattieni = true }
    if (t < 1.85) { rif.x = d.x; rif.z = d.z; rif.rotta = d.rotta }
    this.k = sfuma(0.5, 1.6, t); if (t > 5.2) this.corpo.vai('steso', 1.1); else if (t > 4.1) this.corpo.vai('mano', 0.8); else if (t > 2.6) this.corpo.vai('ginocchia', 0.75); this.corpo.passo(dt)
    this.notte.imposta(sfuma(1.2, 7, t), dt); this.notte.nevica(t > 1.6, dt, scena.c, scena.t)
    this.una('cuore1', 2.7, () => cuore(s, 0.34)); this.una('cuore2', 4.2, () => cuore(s, 0.28)); this.una('cuore3', 6, () => cuore(s, 0.2)); this.una('neve', 5.6, () => this.gioco.neve())
    this.una('ulula', 4.4, () => { ulula(s, 0, 1, 0.75); ulula(s, 1.5, 1.19, 0.5); ulula(s, 2.4, 0.86, 0.35) }); this.una('voce', 5.9, () => A.voce.di('Lupi…', { forza: true }))
    this.una('branco', 1.9, () => { this.lupi = M.animali?.branco?.({ x: rif.x, z: rif.z, quanti: 5 }) ?? null; avvicina(this.lupi, M.animali, M, rif) }) // i lupi veri: src/animali-branco.js. Partono dal bosco, lontano, e ci mettono qualche secondo
    this.cerca(dt)
    if (M.animali) M.animali.notte = 1.15 * sfuma(2.4, 4.5, t) // gli occhi che si accendono fra gli alberi; più di così diventano una maschera
    this.una('corre', 7.6, () => { this.lupi?.corre(rif.x, rif.z); ringhia(s, 0.6, 1, 0.13); ringhia(s, 1.7, 1.2, 0.17) }); this.una('ringhia', 9.6, () => { ringhia(s, 0, 1.1, 0.2); ringhia(s, 0.7, 0.9, 0.18) })
    this.una('attacca', 8.7, () => this.lupi?.attacca()); this.una('addosso', 10.4, () => { for (let i = 0; i < 6; i++) ringhia(s, i * 0.33, 0.6 + 0.3 * Math.random(), 0.24) })
    this.una('sangue', 11.3, () => { if (this.io.sangue === false) return; this.rosso ??= macchia(); const g = this.rosso.geometry.attributes.position, y0 = M.altezza(rif.x, rif.z); this.rosso.position.set(rif.x, y0, rif.z); for (let i = 0; i < g.count; i++) g.setY(i, M.altezza(rif.x + g.getX(i), rif.z + g.getZ(i)) - y0 + 0.05); g.needsUpdate = true; this.rosso.geometry.computeVertexNormals(); M.scena.add(this.rosso) })
    if (this.rosso?.parent) this.rosso.material.opacity = sfuma(11.3, 12.6, t) * 0.96
    this.lupi?.passo(dt)
    this.una('grigio', TITOLO - 0.9, () => document.body.classList.add('grigio')); this.una('titolo', TITOLO, () => { this.box.classList.add('su'); s.nota(41, 2.6, 0.4); s.nota(61.5, 2.2, 0.2, 0.05); ulula(s, 0.8, 1, 0.85) })
    if (t >= FINE) this.chiudi(true)
  }

  /** Il corpo: la posizione della scena prende il posto di quella sciata. */
  posa(p) { return this.k > 0 ? { ...p, caduto: this.corpo.caduto(this.k), spigolo: p.spigolo * (1 - this.k) } : p }

  /** La camera: di fronte e bassa finché cadi, dalla parte opposta al bosco quando si accendono gli occhi, poi su e lontano. */
  ripresa(pos, mira) {
    const t = this.t, { rif } = this, M = this.mondo, bosco = this.dove ?? this.bosco(), davanti = Math.atan2(Math.sin(rif.rotta), -Math.cos(rif.rotta))
    const giro = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
    const via = this.dove === null ? bosco + Math.PI + 0.32 : (this.via ??= this.sgombra(bosco + Math.PI + 0.16)), a = giro(giro(davanti + Math.PI, davanti + 0.75, sfuma(0.4, 3, t)), via, sfuma(3.8, 5.9, t)) + 0.05 * (t - 6) * sfuma(6, 9, t)
    const r = 4.9 - 1.5 * sfuma(0.4, 3, t) + 1.2 * sfuma(3.8, 5.6, t) + 3 * sfuma(7.4, 10.2, t) + 8.5 * sfuma(10.5, 12.8, t), h = 1.9 - 0.75 * sfuma(0.4, 3, t) - 0.42 * sfuma(4, 5.6, t) + 1.97 * sfuma(7.4, 10.2, t) + 8 * sfuma(10.5, 12.8, t)
    const x = rif.x + Math.sin(a) * r, z = rif.z + Math.cos(a) * r, y0 = M.altezza(rif.x, rif.z), k = sfuma(0.2, 1.8, t)
    V.set(x, Math.max(y0 + h, M.altezza(x, z) + 0.75 + 0.1 * r), z); pos.lerp(V, k)
    const occhi = sfuma(5, 6.4, t) * (1 - sfuma(8.4, 10.4, t)), verso = occhi * (this.lontani ?? 20), mx = rif.x + Math.sin(bosco) * verso, mz = rif.z + Math.cos(bosco) * verso, giu = y0 + 0.95 - 0.55 * sfuma(3, 6, t); V.set(mx, giu + (M.altezza(mx, mz) + 0.4 - giu) * occhi, mz); mira.lerp(V, k); this.muso(t, pos, mira); this.zoom(this.stretta || this.saltato ? 1 : 1 + 1.5 * sfuma(6.1, 8.6, t) * (t < 8.75)) // si stringe sul bosco, dove si accendono gli occhi
  }
  /** Un secondo e mezzo sul capobranco: la camera corre bassa davanti al muso, poi si torna lontano. */
  muso(t, pos, mira) {
    const l = this.lupi?.lupi, M = this.mondo, vicino = t > 8.75 && t < 10.3 && !this.saltato; if (vicino && !this.capo) this.capo = l?.[0] ?? null // il primo che parte
    const c = vicino && this.capo?.vivo && this.capo.stato !== 'addosso' ? this.capo : null; if (!!c !== !!this.stretta) { this.stretta = !!c; this.scena.salta = true; this.rottaCapo = c?.rotta } if (!c) return
    this.rottaCapo += Math.atan2(Math.sin(c.rotta - this.rottaCapo), Math.cos(c.rotta - this.rottaCapo)) * 0.06; const a = this.rottaCapo + 0.36, r = this.scena.verticale ? 3.2 : 2.35, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, y = M.altezza(c.x, c.z)
    pos.set(x, Math.max(y + 0.62, M.altezza(x, z) + 0.42), z); mira.set(c.x + Math.sin(c.rotta) * 0.45, y + 0.74, c.z + Math.cos(c.rotta) * 0.45)
  }
  bosco() { if (this.B?.x === this.rif.x) return this.B.a; let a = 0, q = -1; for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8; let s = 0; for (const r of [18, 26, 34]) s += this.mondo.coperto(this.rif.x + Math.sin(w) * r, this.rif.z + Math.cos(w) * r); if (s > q) { q = s; a = w } } this.B = { x: this.t > 1.85 ? this.rif.x : NaN, a }; return a }

  /** L'angolo più vicino a quello voluto da cui si vede davvero: niente dossi, muri, tronchi in mezzo. */
  sgombra(a) {
    const M = this.mondo, { x, z } = this.rif, y = M.altezza(x, z); let meglio = a, voto = 1e9
    for (let i = 0; i < 17; i++) { const w = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.24; let v = i * 0.5; for (const r of [1.5, 3, 4.6, 6.5, 9, 12, 15]) { const u = x + Math.sin(w) * r, q = z + Math.cos(w) * r, h = M.altezza(u, q) - y, occhio = 0.5 + r * 0.12 + Math.max(0, r - 6) * 0.45; if (h > occhio) v += 4 + h - occhio; if (M.urto(u, q) || M.paese?.occupato(u, q)) v += 7; if (r < 9) v += 3 * (M.coperto(u, q) > 0.35) } if (v < voto) { voto = v; meglio = w } } return meglio
  }
  chiudi(sveglia = false) {
    if (!this.attivo) return; this.attivo = false; this.saltato = false; this.zoom(1); this.cartelli = rimettiBollini(this.cartelli); this.lupi?.togli(); this.lupi = null; if (this.mondo.animali) { this.mondo.animali.notte = 0; this.mondo.animali.tregua = 200 } if (this.rosso) this.mondo.scena.remove(this.rosso)
    this.notte.spegni(); this.notte.nevica(false); this.k = 0; document.body.classList.remove('allaFine', 'grigio'); this.box.classList.remove('su'); vivo.lascia('finale')
    if (sveglia) { vivo.manda('fine', { come: 'lupi' }); this.svegliati(this.persi) }
  }
}
const V = new THREE.Vector3()
