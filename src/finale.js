// Quando non ce la fai più: quindici secondi. Ti fermi, vai in ginocchio, ti stendi; il giorno diventa notte, nevica, ululano, si accendono
// gli occhi fra gli alberi, ti girano attorno. Poi la camera sale e il peggio si vede solo da lontano. Il risveglio è affare del rifugio.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { Corpo3 } from './pose-vita.js'
import { Sfinimento } from './sfinimento.js'
import { Stretta } from './lupi-finale.js'
import { Sangue, DISEGNI } from './sangue.js'
import { Notte } from './notte.js'
import { NUVOLA } from './spruzzi.js'
import { SuoniGioco } from './suoni-gioco.js'
import { ulula, ringhia, cuore } from './voci-notte.js'
import { orlaCorpo, orlaPelo } from './controluce.js'
import { scaricaAnimale } from './animali-disegno.js'
import { SPECIE } from './animali-specie.js'
import { togliBollini, rimettiBollini } from './scelta-corpo.js'

const sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const TITOLO = 12.6, FINE = 15.4
/** Le inquadrature: 0 ginocchia, 1 neve, 2 bosco, 3 capobranco, 4 ti vengono addosso, 5 da fuori. Tre montaggi [quando, quale], mai due volte di fila lo stesso. */
export const MONTAGGI = [
  [[0, 0], [3.7, 1], [6.1, 2], [7.7, 3], [9.3, 4], [10.7, 5]],
  [[0, 0], [3.9, 2], [6.3, 1], [7.9, 3], [9.4, 4], [10.7, 5]],
  [[0, 0], [3.5, 1], [6.4, 2], [8.9, 4], [10.7, 5]],
]
const ASSALTO = 10.65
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
#pista{transition:filter .4s}body.grigio #pista{transition:filter 1.6s;filter:grayscale(.93) brightness(.8) contrast(1.05)}body.allaFine #sci>:not(#avviso,#film){visibility:hidden!important}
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
    this.gioco ??= new SuoniGioco(A.suono); Object.assign(this, { attivo: true, t: 0, S, A, scena, io, persi, lupi: null, fatti: new Set(), rif: { x: S.d.x, z: S.d.z, rotta: S.d.rotta }, v0: S.d.v }); this.capo = this.fitto = this.dove = this.contro = this.scelto = null; this.quale = this.rottaCapo = this.verso = this.su = undefined; this.sbuffi = 0; this.prepara(); orlaCorpo(scena.tu.gruppo); orlaPelo(this.mondo.animali?.disegno?.specie.get('lupo')); this.corpo.a = this.corpo.nome = null; this.corpo.posa('neve'); this.corpo.vai(S.d.attrezzo === 'tavola' ? 'piegato' : 'sfinito', 0.01); this.k = 0
    document.body.classList.add('allaFine'); this.box.querySelector('.m').innerHTML = persi ? `<svg class="ico"><use href="#i-moneta"/></svg>−${persi}` : ''
    this.cartelli = togliBollini(this.mondo.scena) // niente bollini sul finale
    // ogni finale è il suo: montaggio, passo, lato da cui si guarda, quanti lupi, quando ululano
    let n; do n = Math.floor(Math.random() * MONTAGGI.length); while (n === this.montato); this.montato = n; this.piani = MONTAGGI[n]; this.ritmo = 0.94 + 0.14 * Math.random(); this.lato = Math.random() < 0.5 ? -1 : 1; this.quanti = 4 + Math.floor(Math.random() * 3); this.attende = {}; this.vede = null; this.tono = 0.9 + 0.2 * Math.random()
    // A piedi la camera e la posa sono normalmente affidate alla marcia.
    // Sospendila solo per la scena, senza richiamare gli sci lasciati fuori.
    this.pedone=S.d.piedi
    if(this.pedone){ S.d.piedi=null; this.corpo.nascondi() }
    S.d.caduta = null; S.d.trick = null; this.scivolata = new Sfinimento(S.d)
    S.giro.riposo = Math.max(.5, S.giro.riposo || 0)
    return true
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
    this.arriva = A.pronto.then(async () => { if (!A.disegno.specie.has('lupo')) A.disegno.aggiungi(await scaricaAnimale('lupo'), SPECIE.lupo) }).catch(() => {}).then(() => { this.arriva = null; orlaPelo(A.disegno.specie.get('lupo')) })
  }
  /** Gli shader della notte pronti prima che cali il buio. */
  scalda(scena) { orlaCorpo(scena.tu.gruppo); orlaPelo(this.mondo.animali?.disegno?.specie.get('lupo')); this.notte.scalda(scena.r, scena.c) }
  /** Al primo tocco si va dritti al titolo, al secondo ci si sveglia. */
  salta() { if (!this.attivo || this.t < 1.2) return; if (this.t < TITOLO - 0.2) { this.t = TITOLO; this.saltato = true } else if (this.t > TITOLO + 0.7) this.t = FINE }
  una(nome, quando, f) { if (this.t >= quando && !this.fatti.has(nome)) { this.fatti.add(nome); f() } }

  /** Quanti ti sono già addosso, e a che distanza è il più vicino. */
  branco() { let n = 0, D = 1e9; for (const b of this.lupi?.lupi ?? []) { if (b.stato === 'addosso') n++; D = Math.min(D, Math.hypot(b.x - this.rif.x, b.z - this.rif.z)) } return { n, D } }
  /** Il tempo della scena aspetta i lupi, non il contrario: non si guarda un bosco vuoto e il titolo non esce prima che ti siano addosso. Ogni attesa ha un massimo: se restano bloccati si va avanti. */
  orologio(dt) {
    const a = this.t, t = a + dt * (a < TITOLO && !this.saltato ? this.ritmo : 1); if (this.saltato || !this.lupi) return t; const { n, D } = this.branco()
    const ferma = (nome, qui, vero, massimo) => a <= qui && t > qui && !vero && (this.attende[nome] = (this.attende[nome] ?? 0) + dt) < massimo
    if (ferma('vicini', 8.65, D < 17, 1.6)) return 8.65
    if (ferma('addosso', ASSALTO, n >= 2, 3.2)) return ASSALTO
    return n >= 2 && a > 9.9 && a < ASSALTO ? ASSALTO + 0.01 : t // sono stati svelti: si stacca subito
  }
  passo(dt) {
    if (!this.attivo) return; this.t = this.orologio(dt); const t = this.t, { S, A, scena, rif } = this, d = S.d, M = this.mondo, s = A.suono
    S.giro.riposo = Math.max(.5, S.giro.riposo || 0) // niente imbarco automatico durante la scena
    this.scivolata.scivola(d, M, t, dt)
    rif.x = d.x; rif.z = d.z; rif.rotta = d.rotta
    this.k = this.scivolata.posa(this.corpo, t, dt)
    if (!this.pedone) for (let i=0; i<2; i++) {
      this.corpo.c.sciVia[i].p[1] = .012 + d.affondo
      this.corpo.c.astaVia[i].p[1] = .045 + d.affondo
    }
    this.notte.imposta(sfuma(.32, 4.1, t), dt); this.notte.nevica(t > 1.6, dt, scena.c, scena.t)
    this.una('luna', this.piani[1][0], () => this.accendi())
    this.una('cuore1', 1.45, () => cuore(s, 0.34)); this.una('cuore2', 2.18, () => cuore(s, 0.28)); this.una('cuore3', 3.11, () => cuore(s, 0.2)); this.una('neve', 2.96, () => this.gioco.neve())
    this.una('ulula', 4.4, () => { ulula(s, 0, this.tono, 0.75); ulula(s, 1.1 + 0.8 * Math.random(), 1.19 * this.tono, 0.5); ulula(s, 2.2 + 0.7 * Math.random(), 0.86 * this.tono, 0.35) }); this.una('voce', 5.9, () => A.voce.di('Lupi…', { forza: true }))
    this.una('branco', 1.9, () => { this.lupi = M.animali?.branco?.({ x: rif.x, z: rif.z, quanti: this.quanti, da: 26 }) ?? null }) // i lupi veri: src/animali-branco.js. Partono dal bosco, lontano, e ci mettono qualche secondo
    if (t < 3.7) this.lupi?.corre(rif.x, rif.z)
    this.cerca(dt)
    if (M.animali) M.animali.notte = 1.15 * sfuma(2.4, 4.5, t) // gli occhi che si accendono fra gli alberi; più di così diventano una maschera
    this.una('corre', 7.6, () => { this.lupi?.corre(rif.x, rif.z); ringhia(s, 0.6, 1, 0.13); ringhia(s, 1.7, 1.2, 0.17) }); this.una('ringhia', 9.6, () => { ringhia(s, 0, 1.1, 0.2); ringhia(s, 0.7, 0.9, 0.18) })
    this.una('attacca', 8.7, () => {
      if (!this.lupi) return
      this.lupi.attacca()
      this.lupi.stretta = new Stretta(M,d,this.lupi)
    })
    this.lupi?.stretta?.posa(this.corpo.ora,dt)
    this.una('addosso', 10.4, () => { for (let i = 0; i < 6; i++) ringhia(s, i * 0.33, 0.6 + 0.3 * Math.random(), 0.24) })
    this.lupi?.passo(dt); this.fiatoLupi(dt)
    this.neveRossa(dt)
    this.una('grigio', TITOLO - 0.9, () => document.body.classList.add('grigio')); this.una('titolo', TITOLO, () => { this.box.classList.add('su'); s.nota(41, 2.6, 0.4); s.nota(61.5, 2.2, 0.2, 0.05); ulula(s, 0.8, 1, 0.85) })
    if (t >= FINE) this.chiudi(true)
  }

  // Istanza separata per non cancellare i segni dell'azione nel mondo.
  // L'atlante di Sangue è condiviso. Scaldalo all'arrivo della notte
  // con una macchia di area nulla, prima che i lupi arrivino a contatto.
  neveRossa(dt) {
    if(this.io.sangue===false || this.saltato) { this.pulisciNeve(); return }
    if(this.t<3.7)return
    const M=this.mondo
    if(!this.tracce) {
      this.rosso=new THREE.Group()
      const s=this.tracce=new Sangue(this.rosso,(x,z)=>M.altezza(x,z))
      s.sole=M.sole
      s.macchia(this.rif.x,this.rif.z,DISEGNI.pozza,0,0,0,0)
      s.accendi(false)
    }
    const s=this.tracce, stretta=this.lupi?.stretta
    if(!stretta)return
    if(!s.acceso)s.accendi(true)
    if(this.t<TITOLO)stretta.imprimi(s,DISEGNI)
    if(!s.k)return
    s.passo(dt)
    if(!this.rosso.parent)M.scena.add(this.rosso)
    // Senza rete e senza atlante in cache rimane il disegno precedente,
    // appoggiato al primo punto di contatto anziché al centro del quadro.
    s.m.visible=!!s.U.uF.value.image
    if(!s.m.visible && !this.riserva?.parent) {
      const o=this.riserva??=macchia(), x=s.A.getX(0), z=s.A.getZ(0)
      const g=o.geometry.attributes.position,y=M.altezza(x,z)
      o.position.set(x,y,z)
      for(let i=0;i<g.count;i++)g.setY(i,M.altezza(x+g.getX(i),z+g.getZ(i))-y+.05)
      g.needsUpdate=true; o.geometry.computeVertexNormals()
      this.rosso.add(o)
    }
    if(this.riserva) {
      this.riserva.visible=!s.m.visible
      this.riserva.material.opacity=sfuma(0,1.3,s.t-s.D.getZ(0))*.48
    }
  }
  pulisciNeve() {
    if(this.tracce?.acceso)this.tracce.accendi(false)
    this.riserva?.removeFromParent()
    this.rosso?.removeFromParent()
  }

  /** Il fiato dei lupi nella luce della luna, e il capobranco che scopre i denti. */
  fiatoLupi(dt) {
    const l = this.lupi?.lupi, t = this.t; if (!l?.length || t < 6 || this.saltato) return; const c = this.capo; if (c?.vivo && t > 7.9 && t < 9.4) { const k = sfuma(7.9, 8.4, t); c.C.bocca = Math.max(c.C.bocca, 0.40 + 0.10 * Math.sin(t * 23)) * k; c.C.ringhio = Math.max(c.C.ringhio, k) }
    if ((this.sbuffi -= dt) > 0) return; this.sbuffi = 0.09; const M = this.mondo
    for (const b of l) { if (!b.vivo || Math.sin(t * 5.2 + b.i * 1.9) < 0.1) continue; const sx = Math.sin(b.rotta), sz = Math.cos(b.rotta), x = b.C.muso[0], z = b.C.muso[2], y = b.C.muso[1]; this.scena.fxAp.sp.lancia(x, y, z, sx * (0.6 + b.v * 0.7) + 0.2 * (Math.random() - 0.5), 0.22 + 0.15 * Math.random(), sz * (0.6 + b.v * 0.7) + 0.2 * (Math.random() - 0.5), 0.1, NUVOLA, y - 2.2, 0.36) }
  }
  /** Il corpo: la posizione della scena prende il posto di quella sciata. */
  posa(p) {
    if(this.pedone) p={...p,scalzo:1,sparisce:[1,1],mani:['sciolta','sciolta']}
    return this.k > 0 ? { ...p, caduto: this.corpo.caduto(this.k), spigolo: p.spigolo * (1 - this.k) } : p }

  /** La camera: sei inquadrature, un soggetto per volta, con la luna alle spalle di chi si guarda. */
  ripresa(pos, mira) {
    this.lupi?.stretta?.stoffa(this.scena.tu)
    const t = this.t, n = this.saltato ? 5 : this.piani.findLast((q) => t >= q[0])[1], M = this.mondo, { rif } = this, alto = this.scena.verticale, y0 = M.altezza(rif.x, rif.z), davanti = Math.atan2(Math.sin(rif.rotta), -Math.cos(rif.rotta))
    if (n !== this.quale) { if (n && this.quale !== undefined) this.scena.salta = true; this.quale = n; this.da = t; if (n) this.accendi() }
    const s = t - this.da, P = (a, r, h) => { const x = rif.x + Math.sin(a) * r, z = rif.z + Math.cos(a) * r; pos.set(x, Math.max(y0 + h, M.altezza(x, z) + 0.28 + 0.03 * r), z) }; let zoom = 1
    if (n === 0) { // 1. ti fermi e vai in ginocchio
      const k = sfuma(0.2, 1.8, t), g = (this.vede ??= Math.atan2(Math.sin(this.sgombra(davanti + 0.75 * this.lato) - davanti), Math.cos(this.sgombra(davanti + 0.75 * this.lato) - davanti))), a = davanti + this.lato * Math.PI + (g - this.lato * Math.PI) * sfuma(0.4, 2.6, t), r = 4.9 - (alto ? 1.9 : 1.3) * sfuma(0.4, 3, t); V.copy(pos); P(a, r, 1.9 - 1.18 * sfuma(0.4, 3, t)); V2.copy(pos); pos.lerpVectors(V, V2, k); V.set(rif.x, y0 + 0.95 - 0.65 * sfuma(1.2, 3.45, t), rif.z); mira.lerp(V, k)
    } else if (n === 1) { // 2. da vicino, bassa: la neve, il fiato nella luce
      if (this.fitto ??= M.coperto(rif.x, rif.z) > 0.3) { P(davanti + (this.vede ?? 0.75), 3.8 - 0.08 * s, 1); mira.set(rif.x, y0 + 0.45, rif.z) } else { // nel bosco fitto la camera bassa finirebbe fra i rami
      const c = this.testa(V2); const q = alto ? 0.8 : 0.5; P(this.contro + this.lato * (0.42 - 0.05 * s), alto ? 4 : 4.2, alto ? 0.55 : 0.62); mira.set(rif.x + (c.x - rif.x) * q, Math.max(y0 + 0.2, y0 + (c.y - y0) * 0.55 + 0.08), rif.z + (c.z - rif.z) * q); if (alto) pos.x += (c.x - rif.x) * 0.6, pos.z += (c.z - rif.z) * 0.6 }
    } else if (n === 2) { // 3. dal bosco, col teleobiettivo
      const b = this.primo(); P(this.dove ?? this.bosco(), 2.6, 0.75); if (b) { const g = this.gruppo(b); this.su ??= this.scavalca(pos, g); pos.y += this.su; mira.copy(g); zoom = this.stringi(pos.distanceTo(g), alto ? 2 : 5.4) * (1 + 0.06 * s) } else mira.set(rif.x + Math.sin(this.bosco()) * 20, y0 + 1, rif.z + Math.cos(this.bosco()) * 20)
    } else if (n === 3 && this.muso(pos, mira, alto)) zoom = 1 // 4. il capobranco
    else if (n === 4 || n === 3) { // 5. da dietro chi è a terra: ti vengono addosso
      const g = this.gruppo(this.primo()), a = Math.atan2(g.x - rif.x, g.z - rif.z); this.verso ??= a; P(this.verso + Math.PI + 0.3 * this.lato, alto ? 2.7 : 3.2, alto ? 0.55 : 0.62); mira.set(rif.x + Math.sin(this.verso) * 3, y0 + 0.5, rif.z + Math.cos(this.verso) * 3); if (alto) { const c = this.testa(V); for (const o of [pos, mira]) { o.x += (c.x - rif.x) * 1.05; o.z += (c.z - rif.z) * 1.05 } }
    } else { // 6. il branco addosso; senza sangue lo sguardo sale alla luna e si sente soltanto
      const su = this.io.sangue === false && !this.saltato ? sfuma(.94, 1.9, s) : 0
      const sale = sfuma(.86, 2.8, s)
      P(this.contro - this.lato * (0.35 - 0.13 * s), (alto ? 4.2 : 3.7) + 2.9 * sale, 1.54 + 2.45 * sale); mira.set(rif.x + Math.sin(this.contro + Math.PI) * 6 * su, y0 + 0.45 + 5.4 * su, rif.z + Math.cos(this.contro + Math.PI) * 6 * su)
    }
    if (alto && n > 0) { const q = pos.distanceTo(mira) / zoom; mira.y += [0, 0.16, 0.26, 0.16, 0.2, 0.17][n] * q * (this.saltato ? 0 : 1) }
    this.zoom(zoom)
  }
  /** Al primo stacco la luna si mette dietro al bosco da cui arrivano; `contro` è il lato da cui guardare per averla di fronte. */
  accendi() {
    if (this.contro !== null) return; const M = this.mondo, { x, z } = this.rif, y = M.altezza(x, z), a0 = this.dove ?? this.bosco(); let meglio = a0, voto = 1e9
    for (let i = 0; i < 11; i++) { const w = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.16; let v = i * 0.35; for (let r = 4; r < 34; r += 3) { const u = x + Math.sin(w) * r, q = z + Math.cos(w) * r, h = M.altezza(u, q) - y + (M.coperto(u, q) > 0.3 ? 15 : 0); if (h > r * 0.68) v += 1 } if (v < voto) { voto = v; meglio = w } }
    this.contro = this.sgombra(meglio + Math.PI); this.notte.luna(meglio)
  }
  testa(v) { const tu = this.scena.tu, t = tu.punti.testa ?? tu.testa; if (!t) return v.set(this.rif.x, this.mondo.altezza(this.rif.x, this.rif.z) + 0.4, this.rif.z); return t.isVector3 ? tu.gruppo.localToWorld(v.copy(t)) : t.getWorldPosition(v) }
  /** Il lupo più vicino al centro del gruppo che si guarda, tenuto finché dura l'inquadratura. */
  primo() { const l = this.lupi?.lupi; if (!l?.length) return null; if (this.scelto?.q === this.quale) return this.scelto.b; const { x, z } = this.rif, b = l.reduce((a, c) => { const s = (o) => Math.abs(Math.atan2(Math.sin(Math.atan2(o.x - x, o.z - z) - this.dove), Math.cos(Math.atan2(o.x - x, o.z - z) - this.dove))) * 9 + 0.12 * Math.hypot(o.x - x, o.z - z); return s(c) < s(a) ? c : a }); this.scelto = { q: this.quale, b }; return b }
  gruppo(b) { const M = this.mondo; if (!b) return V2.set(this.rif.x, M.altezza(this.rif.x, this.rif.z), this.rif.z); let x = 0, z = 0, n = 0; for (const o of this.lupi.lupi) if (Math.hypot(o.x - b.x, o.z - b.z) < (this.scena.verticale ? 0.1 : 3.6)) { x += o.x; z += o.z; n++ } x /= n; z /= n; return V2.set(x, M.altezza(x, z) + 0.55, z) }
  /** Quanto alzarsi perché un dosso non nasconda le zampe. */
  scavalca(p, g) { const M = this.mondo; let su = 0; for (let i = 1; i < 12; i++) { const k = i / 12, h = M.altezza(p.x + (g.x - p.x) * k, p.z + (g.z - p.z) * k) - (p.y + (g.y - 0.35 - p.y) * k); if (h > 0) su = Math.max(su, h / (1 - k)) } return Math.min(1.8, su) }
  /** Quanto stringere perché a quella distanza il quadro sia largo così, in metri. */
  stringi(D, largo) { const c = this.scena.c; return Math.min(6, Math.max(1, Math.tan(c.fov * Math.PI / 360) * c.aspect * 2 * D / largo)) }
  /** Il capobranco: la camera corre bassa davanti al muso. */
  muso(pos, mira, alto) {
    const M = this.mondo; this.capo ??= this.primo(); const c = this.capo; if (!c?.vivo || c.stato === 'addosso') return false; this.rottaCapo ??= c.rotta
    this.rottaCapo += Math.atan2(Math.sin(c.rotta - this.rottaCapo), Math.cos(c.rotta - this.rottaCapo)) * 0.06; const a = this.rottaCapo + 0.42 * this.lato, r = alto ? 3 : 2.7, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, y = M.altezza(c.x, c.z)
    pos.set(x, Math.max(y + 0.46, M.altezza(x, z) + 0.3), z); mira.set(c.x + Math.sin(c.rotta) * 0.7, y + 0.66, c.z + Math.cos(c.rotta) * 0.7); return true
  }
  bosco() { if (this.B?.x === this.rif.x) return this.B.a; let a = 0, q = -1; for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8; let s = 0; for (const r of [18, 26, 34]) s += this.mondo.coperto(this.rif.x + Math.sin(w) * r, this.rif.z + Math.cos(w) * r); if (s > q) { q = s; a = w } } this.B = { x: this.t > 1.85 ? this.rif.x : NaN, a }; return a }

  /** L'angolo più vicino a quello voluto da cui si vede davvero: niente dossi, muri, tronchi in mezzo. */
  sgombra(a) {
    const M = this.mondo, { x, z } = this.rif, y = M.altezza(x, z); let meglio = a, voto = 1e9
    for (let i = 0; i < 17; i++) { const w = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.24; let v = i * 0.5; for (const r of [1.5, 3, 4.6, 6.5, 9, 12, 15]) { const u = x + Math.sin(w) * r, q = z + Math.cos(w) * r, h = M.altezza(u, q) - y, occhio = 0.5 + r * 0.12 + Math.max(0, r - 6) * 0.45; if (h > occhio) v += 4 + h - occhio; if (M.urto(u, q) || M.paese?.occupato(u, q)) v += 7; if (r < 9) v += 3 * (M.coperto(u, q) > 0.35) } if (v < voto) { voto = v; meglio = w } } return meglio
  }
  chiudi(sveglia = false) {
    if (!this.attivo) return; this.attivo = false; this.saltato = false; this.zoom(1); this.cartelli = rimettiBollini(this.cartelli); this.lupi?.togli(); this.lupi = null; if (this.mondo.animali) { this.mondo.animali.notte = 0; this.mondo.animali.tregua = 200 } this.pulisciNeve()
    this.notte.spegni(); this.notte.nevica(false); this.k = 0; document.body.classList.remove('allaFine', 'grigio'); this.box.classList.remove('su'); vivo.lascia('finale')
    if(this.pedone) { this.S.d.piedi=this.pedone; this.pedone=null }
    if (sveglia) { vivo.manda('fine', { come: 'lupi' }); this.svegliati(this.persi) }
  }
}
const V = new THREE.Vector3(), V2 = new THREE.Vector3()
