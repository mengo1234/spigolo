// I cubi di ghiaccio con dentro un pacchetto, e quello che ci trovi: palle di neve, il pallone gigante, la cioccolata, l'urlo dello yeti.
// Si usano con il corpo: tiri davvero, porti la mano alla bocca, apri le braccia e ruggisci.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { VENTO, grumo, metti, scatola, tinto, tubo } from './oggetti.js'
import { formaGhiaccio, formaPacco, formaScheggia, materialeGhiaccio } from './premi.js'
import { sostanza } from './sostanze.js'
import { Banco } from './banco.js'
import { modello as modelloCibo, riempi } from './cibi.js'
import { dice } from './gente-pista.js'
import { parlata } from './parlata.js'
import { Gesti } from './gesti.js'
import { posata } from './pedane.js'
import { comeNellaFoto, davanti } from './fumo-sopra.js'
import { PalleCorpo } from './palle-corpo.js'
import { protetto } from './armi.js'
import { lanciaInPista, tempi } from './lancio-pista.js'
import { lancia } from './lancio.js'
import { Lancio, Sorsi, posto, scavalca } from './lancio-vivo.js'
import { misto } from './posa-piedi.js'
import { PrendiPassando, tocca } from './prendi-passando.js'
import { Fronte, PallaInMano, Rotolone, RAGGIO, buco, materiaNeve, pallaPigiata, schianto } from './palle-neve.js'

const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
/** Quanto può piegare in volo una palla di neve verso chi scia, in m/s². */
const CURVA = 7
const SPLAT = ['Ehi. Ma sei serio?', 'Mi è finita nel collo.', 'Adesso te ne tiro una io.', 'Non fa ridere.', 'La smetti?', 'Ma quanti anni hai?', 'Guarda che te la rendo.', 'Ho la neve nel cappuccio.', 'Molto maturo.', 'E basta, dai.']

// ───────── Le figurine: braccia in coordinate del disegno, come nei trick
const FERMO = { bs: 'M60 46 L45 62 L42 78', bd: 'M60 46 L75 62 L78 78' }
const figura = (moto, extra = '') => `<svg viewBox="8 12 104 112" aria-hidden="true"><circle cx="60" cy="30" r="11"/><path d="M60 41 L60 78"/><path d="M60 78 L50 98 L48 118"/><path d="M60 78 L70 98 L72 118"/>${['bs', 'bd'].map((k) => `<path d="${FERMO[k]}">${moto[k] ? `<animate attributeName="d" dur="${moto.dur}s" repeatCount="indefinite" values="${moto[k].join(';')}" keyTimes="${moto.quando}"/>` : ''}</path>`).join('')}${extra}</svg>`
export const OGGETTI = {
  palla: { nome: 'Palla di neve', quante: 3, gesto: 'lancio', come: 'Tira!', peso: 0.46, colore: '#1d6fd6',
    figura: figura({ dur: 1.1, quando: '0;0.35;0.5;0.62;1', bd: [FERMO.bd, 'M60 46 L82 40 L88 18', 'M60 46 L82 40 L88 18', 'M60 46 L84 52 L104 62', FERMO.bd] }, '<circle r="7" cx="88" cy="14"><animate attributeName="cx" dur="1.1s" repeatCount="indefinite" values="78;88;88;106;150" keyTimes="0;0.35;0.5;0.62;1"/><animate attributeName="cy" dur="1.1s" repeatCount="indefinite" values="78;12;12;56;70" keyTimes="0;0.35;0.5;0.62;1"/></circle>') },
  pallone: { nome: 'Pallone gigante', quante: 1, gesto: 'lancio', come: 'Lancialo!', peso: 0.16, colore: '#0f8a9c',
    figura: figura({ dur: 1.2, quando: '0;0.35;0.5;0.62;1', bd: [FERMO.bd, 'M60 46 L82 40 L88 20', 'M60 46 L82 40 L88 20', 'M60 46 L84 54 L102 68', FERMO.bd] }, '<circle r="14" cx="92" cy="22"><animate attributeName="cx" dur="1.2s" repeatCount="indefinite" values="86;92;92;112;150" keyTimes="0;0.35;0.5;0.62;1"/><animate attributeName="cy" dur="1.2s" repeatCount="indefinite" values="84;20;20;78;104" keyTimes="0;0.35;0.5;0.62;1"/></circle>') },
  tazza: { nome: 'Cioccolata calda', quante: 1, gesto: 'sorso', come: 'Mano alla bocca', breve: 'Bevi!', peso: 0.2, colore: '#a34a1c',
    figura: figura({ dur: 1.4, quando: '0;0.35;0.8;1', bd: [FERMO.bd, 'M60 46 L82 56 L70 34', 'M60 46 L82 56 L70 34', FERMO.bd] }) },
  yeti: { nome: 'Urlo dello yeti', quante: 1, gesto: 'ruggito', come: 'Braccia larghe, su!', breve: 'Ruggisci!', peso: 0.18, colore: '#5b2bc4',
    figura: figura({ dur: 1.3, quando: '0;0.35;0.8;1', bs: [FERMO.bs, 'M60 46 L36 40 L26 18', 'M60 46 L36 40 L26 18', FERMO.bs], bd: [FERMO.bd, 'M60 46 L84 40 L94 18', 'M60 46 L84 40 L94 18', FERMO.bd] }) },
}
const ICONE = {
  palla: '<svg viewBox="0 0 64 64"><circle cx="32" cy="33" r="23" fill="#f3f8ff"/><path d="M12 42a23 23 0 0 0 42-1 26 26 0 0 1-42 1Z" fill="#b6cbec"/><circle cx="25" cy="25" r="3" fill="#cfdef5"/><circle cx="39" cy="31" r="2.4" fill="#cfdef5"/><circle cx="28" cy="38" r="2" fill="#cfdef5"/></svg>',
  pallone: '<svg viewBox="0 0 64 64"><circle cx="36" cy="34" r="27" fill="#f3f8ff"/><path d="M12 45a27 27 0 0 0 50-3 31 31 0 0 1-50 3Z" fill="#a9c2ea"/><path d="M2 20h9M0 32h7M3 44h7" stroke="#8ff0e6" stroke-width="4" stroke-linecap="round"/><path d="M24 22l5 4M42 18l-3 6M46 36l-7-1" stroke="#6b4a2c" stroke-width="3" stroke-linecap="round"/></svg>',
  tazza: '<svg viewBox="0 0 64 64"><path d="M13 27h32v18a11 11 0 0 1-11 11H24a11 11 0 0 1-11-11Z" fill="#e0483b"/><path d="M45 31h5a7 7 0 0 1 0 15h-5" fill="none" stroke="#e0483b" stroke-width="5"/><ellipse cx="29" cy="27" rx="16" ry="5" fill="#5a2c14"/><path d="M19 26c3-7 7-2 10-5s8 0 9 5c-5 3-14 3-19 0Z" fill="#fff"/><path d="M23 13c-3-4 3-5 0-9M34 13c-3-4 3-5 0-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16 38h26" stroke="#fff" stroke-width="4"/></svg>',
  yeti: '<svg viewBox="0 0 64 64"><path d="M14 17C8 15 6 8 8 4c4 5 9 6 13 7M50 17c6-2 8-9 6-13-4 5-9 6-13 7" fill="#f0c27a"/><path d="M32 6l5 5 7-2 2 7 8 2-2 8 6 6-6 6 2 8-7 2-1 8-8-1-6 6-6-6-8 1-1-8-7-2 2-8-6-6 6-6-2-8 8-2 2-7 7 2Z" fill="#eaf5ff"/><ellipse cx="32" cy="34" rx="16" ry="15" fill="#6fa6dc"/><path d="M19 27l9 3M45 27l-9 3" stroke="#eaf5ff" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="32" r="2.8" fill="#1a2432"/><circle cx="38" cy="32" r="2.8" fill="#1a2432"/><path d="M22 38c4-2 16-2 20 0 0 12-20 12-20 0Z" fill="#7a1420"/><path d="M25 38l2 5 2-5M35 38l2 5 2-5" fill="#fff"/></svg>',
}

const STILE = `#cuboBox{--l:clamp(104px,27vmin,210px);position:absolute;z-index:4;right:calc(12px + var(--dx,0px));top:calc(max(330px,46%) + var(--su,0px));width:var(--l);border-radius:calc(var(--l)*.24);padding:calc(var(--l)*.06) 4px calc(var(--l)*.08);display:grid;justify-items:center;color:#fff;text-align:center;border:4px solid #fff;box-shadow:0 7px 0 rgba(14, 20, 30,.55),0 14px 26px rgba(24, 34, 50,.4);opacity:0;transform:translateX(130%) rotate(8deg);transition:transform .3s,opacity .2s;pointer-events:none}
#cuboBox.su{opacity:1;transform:none;transition:transform .42s cubic-bezier(.2,1.7,.4,1),opacity .12s}#cuboBox .ico2{width:62%;filter:drop-shadow(0 4px 0 rgba(0,0,0,.28))}#cuboBox .ico2 svg{width:100%;display:block}
#cuboBox .fig{width:64%;margin-top:-2%}#cuboBox .fig svg{width:100%;fill:none;stroke:#fff;stroke-width:10;stroke-linecap:round;stroke-linejoin:round;display:block}#cuboBox .fig circle{fill:#fff;stroke:none}#cuboBox b{font:700 calc(var(--l)*.2)/.95 var(--t,sans-serif);text-shadow:0 3px 0 rgba(0,0,0,.3);text-wrap:balance}
#cuboBox .n{position:absolute;left:-14px;top:-14px;min-width:1.5em;border-radius:1em;background:#fff;color:#1e2b3f;font:700 calc(var(--l)*.27)/1.45 var(--t,sans-serif);box-shadow:0 4px 0 rgba(14, 20, 30,.4)}#cuboBox .n:empty{display:none}#cuboBox.carico{outline:6px solid #ffd24a;outline-offset:2px}
.inPausa #cuboBox,.cartina #cuboBox,.seggiovia #cuboBox{opacity:0}
@media (orientation:landscape){#cuboBox{--l:clamp(92px,24vmin,200px);top:auto;bottom:calc(18px + var(--giu,0px))}#cuboBox .fig{width:52%}#cuboBox .ico2{width:52%}}`

const LAB = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), EU = new THREE.Euler()
/** Il punto dell'orlo dalla parte del viso, con la tazza girata sul suo asse. */
const orloDi = (g) => P2.set(-0.043 * Math.sin(g), 0.069, 0.043 * Math.cos(g))
const VICINO = 24, PRESA = { palla: 'pallaNeve', pallone: 'pallaNeve', tazza: 'cioccolata', yeti: 'sbarra' }
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscia = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Il cristallo dello yeti: tre punte a sei facce smussate cresciute insieme. */
function cristalli() {
  const P = [], uno = (r, h, g, sv, x, z) => { const f = [[0, -h * 0.42], [r * 0.5, -h * 0.36], [r * 0.82, -h * 0.2], [r, h * 0.1], [r * 0.96, h * 0.2], [0.004, h * 0.58]], q = new THREE.LatheGeometry(f.map(([a, b]) => new THREE.Vector2(a, b)), 6).toNonIndexed(); q.computeVertexNormals(); P.push(metti(q, [x, h * 0.1, z], [g, sv, g * 0.6])) }
  uno(0.075, 0.42, 0.06, 0.2, 0, 0); uno(0.05, 0.28, 0.42, 1.1, 0.03, 0.05); uno(0.042, 0.23, -0.45, 0.5, -0.035, -0.04); return mergeGeometries(P)
}

export class Cubi {
  constructor({ scena, altezza, posti, polvere, gente, sorprese, urto, mondo }) {
    Object.assign(this, { scena, altezza, polvere, gente, sorprese, urto, mondo, t: 0, posto: new THREE.Matrix4(), gesti: new Gesti(), tiro: new Lancio(), sorsi: new Sorsi(), coglie: new PrendiPassando(), ho: null, palle: [], ultimo: null })
    // file di due o tre attraverso la pista: se ne prende uno
    this.lista = posti.flatMap((p, k) => { const n = p.w > 24 ? 3 : 2; return Array.from({ length: n }, (_, i) => { const l = (i - (n - 1) / 2) * 3.4, x = p.x + p.tz * l, z = p.z - p.tx * l; return { x, z, y: altezza(x, z), rotto: 0, fase: k * 1.7 + i * 0.8, tx: p.tx, tz: p.tz } }) })
    this.crea(); this.o = new THREE.Object3D(); this.corpo = new PalleCorpo(this)
  }

  crea() {
    const n = this.lista.length // il pacchetto nel ghiaccio: forme e materiali stanno in premi.js
    // due finezze: tutto fino a VICINO metri, poi poche facce e meno passi di luce
    const coppia = (d) => { const neve = new THREE.InstancedMesh(formaPacco(d), sostanza(), n), ghiaccio = new THREE.InstancedMesh(formaGhiaccio(d), materialeGhiaccio(d ? 14 : 26), n); neve.receiveShadow = true; neve.castShadow = ghiaccio.castShadow = !d; neve.userData.senzaPiede = ghiaccio.userData.senzaPiede = true; return { neve, ghiaccio, k: 0 } }
    this.finezze = [coppia(0), coppia(1)]
    // l'alone azzurro sulla neve
    const tela = document.createElement('canvas'); tela.width = tela.height = 64; const c = tela.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(20,90,230,.62)'); q.addColorStop(0.6, 'rgba(30,150,255,.4)'); q.addColorStop(0.78, 'rgba(90,220,255,.55)'); q.addColorStop(1, 'rgba(90,220,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64)
    const mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace
    this.alone = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mappa, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), n); this.alone.renderOrder = 1
    this.lista.forEach((q) => { q.piatto = posata(q, this.altezza, 0.09) })
    // i cocci, le palle in volo, la neve appiccicata addosso, l'onda dell'urlo, il mirino
    this.cocci = new THREE.InstancedMesh(formaScheggia(), this.finezze[1].ghiaccio.material, 26); this.pezzi = []; this.cocci.visible = false
    this.neve = new THREE.MeshStandardMaterial({ color: 0xf6faff, roughness: 1, emissive: 0x2c4468, emissiveIntensity: 0.4 })
    this.tiri = new THREE.InstancedMesh(pallaPigiata(0.8), materiaNeve(), 8); this.tiri.castShadow = true; this.tiri.userData.senzaPiede = true
    this.fronte = new Fronte(this.scena, this.altezza)
    { const t = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'); x.lineCap = 'round'; for (const [col, w] of [['rgba(22, 32, 48,.85)', 17], ['#ffb52e', 9]]) { x.strokeStyle = col; x.lineWidth = w; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(64, 64, 46, k * Math.PI / 2 + 0.35, k * Math.PI / 2 + 1.22); x.stroke() } }
      const T = new THREE.CanvasTexture(t); T.colorSpace = THREE.SRGBColorSpace; this.mirino = new THREE.Sprite(comeNellaFoto(new THREE.SpriteMaterial({ map: T, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: false }))); this.mirino.renderOrder = 8; this.mirino.visible = false; davanti(this.mirino) }
    // quello che tieni in mano
    this.palla = new PallaInMano(); const cioccolata = modelloCibo('cioccolata'), yeti = new THREE.Mesh(cristalli().scale(0.42, 0.42, 0.42), new THREE.MeshStandardMaterial({ color: 0x8a6bff, emissive: 0x4a22e0, emissiveIntensity: 0.5, roughness: 0.12, metalness: 0.1 }))
    this.mani = { palla: this.palla.g, tazza: cioccolata, yeti }; for (const m of Object.values(this.mani)) { m.visible = false; m.castShadow = true }
    for (const m of [...this.finezze.flatMap((f) => [f.neve, f.ghiaccio]), this.alone, this.cocci, this.tiri]) { m.frustumCulled = false; if (m !== this.tiri) m.count = 0; this.scena.add(m) } // finché passo() non dice chi è vicino non si disegna niente: partivano tutti e 116 alla finezza grande, sei milioni di triangoli con le ombre this.scena.add(this.mirino)
    this.macchie = Array.from({ length: 6 }, (_, k) => { const g = new THREE.Mesh(mergeGeometries([[0, 0, 0.2], [0.13, 0.09, 0.12], [-0.14, 0.05, 0.13], [0.04, -0.15, 0.12], [-0.08, 0.17, 0.09], [0.17, -0.09, 0.08]].map(([x, y, r], i) => metti(grumo(r, 0.2, i + k, 10), [x, y, 0], [0, 0, 0], [1, 1, 0.42]))), this.neve); g.visible = false; return { g, t: 9 } })
  }

  /** Il riquadro con l'oggetto e la figurina del gesto. */
  carta(dove) {
    if (this.box) return; const s = document.createElement('style'); s.textContent = STILE; document.head.append(s)
    this.box = Object.assign(document.createElement('div'), { id: 'cuboBox' }); dove.append(this.box)
  }
  mostra() { const h = this.ho; if (!this.box) return; this.box.classList.toggle('su', !!h); if (!h) return; const O = OGGETTI[h.id]; this.box.style.background = `linear-gradient(180deg, ${O.colore}, #1a2432 160%)`; this.box.innerHTML = `<span class="n">${h.n > 1 ? h.n : ''}</span><span class="ico2">${ICONE[h.id]}</span><span class="fig">${O.figura}</span><b>${O.breve ?? O.come}</b><kbd class="segno"></kbd>`; this.segna?.() }

  dai(id) {
    if (!id) { const C = Object.entries(OGGETTI).filter(([k]) => k !== this.ultimo || k === 'palla'); let r = Math.random() * C.reduce((s, [, o]) => s + o.peso, 0); id = C.find(([, o]) => (r -= o.peso) <= 0)?.[0] ?? 'palla' }
    this.ultimo = id; this.ho = { id, n: OGGETTI[id].quante, t: 0 }; this.gesti.azzera(); this.sorsi.tronca(); this.sorsi.livello = 1; if (id === 'palla' || id === 'pallone') this.palla.nasci(); if (id === 'tazza') riempi(this.mani.tazza, 1); this.mostra(); return id
  }
  posa() { this.ho = null; this.sorsi.tronca(); this.tiro.smetti(); this.mostra(); this.mirino.visible = false; for (const m of Object.values(this.mani)) m.visible = false }

  /** Dove sta andando davvero uno sciatore: da come si è spostato, non da dove punta il muso (in curva gli sci guardano altrove, e la palla passava di fianco). */
  corsa(n) {
    const V = this.visti ??= new WeakMap(), s = n.giu ? 0 : n.vero ?? n.v ?? 0; let q = V.get(n); if (!q) V.set(n, (q = { x: n.x, z: n.z, t: this.t, v: [0, 0], buono: false })); const dt = this.t - q.t
    if (dt > 0.25 || dt < 0) q.buono = false; else if (dt > 1e-4) { const vx = (n.x - q.x) / dt, vz = (n.z - q.z) / dt; if (vx * vx + vz * vz < 900) { const k = q.buono ? 1 - Math.exp(-dt * 18) : 1; q.v[0] += (vx - q.v[0]) * k; q.v[1] += (vz - q.v[1]) * k; q.buono = true } else q.buono = false }
    q.x = n.x; q.z = n.z; q.t = this.t; if (!q.buono) { q.v[0] = Math.sin(n.yaw ?? 0) * s; q.v[1] = Math.cos(n.yaw ?? 0) * s } return q.v
  }
  /** Chi scia curva mentre la palla è in volo: la traiettoria si ritocca appena, entro un limite, così un tiro giusto non gli passa a un metro. Chi è già caduto o passato non attira più niente. */
  segue(b, dt) {
    const n = b.b.o; if (!n.vivo || n.giu > 0 || n.rotto !== undefined) return
    const [vx, vz] = this.corsa(n), dx = n.x - b.x, dz = n.z - b.z, l = Math.hypot(dx, dz), v = Math.hypot(b.vx, b.vz); if (dx * b.vx + dz * b.vz <= 0 || l < 0.4) return
    if (l < 4.5) { // da vicino va verso un punto vero del corpo, scelto quando è partita
      const P = this.corpo.mirino(n, b.q ??= Math.random()), t = Math.max(0.03, l / Math.max(4, v - (vx * dx + vz * dz) / l)), a = [(P[0] - b.x) / t + vx - b.vx, (P[1] - b.y) / t + 3.6 * t - b.vy, (P[2] - b.z) / t + vz - b.vz], k = Math.min(1, 90 * dt / (Math.hypot(...a) || 1)); b.vx += a[0] * k; b.vy += a[1] * k; b.vz += a[2] * k; return
    }
    const t = Math.max(0.08, l / Math.max(4, v - (vx * dx + vz * dz) / l)), ax = 2 * (dx + (vx - b.vx) * t) / (t * t), az = 2 * (dz + (vz - b.vz) * t) / (t * t), k = Math.min(1, CURVA / (Math.hypot(ax, az) || 1)) * dt
    b.vx += ax * k; b.vz += az * k
  }
  /** Chi si può colpire: sciatori, pupazzi. Il più vicino a dove guardi. */
  bersaglio(d) {
    const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); let meglio = null, voto = 1e9
    const prova = (o, x, y, z, vx = 0, vz = 0) => { const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); if (l < 2.5 || l > 38) return; const a = Math.abs(Math.atan2(dx * fz - dz * fx, dx * fx + dz * fz)); if (a > 0.5) return; const v = l + a * 45; if (v < voto) { voto = v; meglio = { o, x, y, z, vx, vz, l } } }
    for (const n of this.gente()) if (n.vivo && !protetto(n) && n.g?.visible && !(n.giu > 0 && n.giu < 2.6)) { const [vx, vz] = this.corsa(n); prova(n, n.x, (n.y ?? this.altezza(n.x, n.z)) + 1.05, n.z, vx, vz) }
    for (const p of this.sorprese?.pupazzi ?? []) if (!p.rotto) prova(p, p.x, this.altezza(p.x, p.z) + 0.9, p.z)
    return meglio
  }

  usa(d, G, da) {
    const h = this.ho; if (!h) return null; const id = h.id, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), y0 = d.y ?? this.altezza(d.x, d.z), out = { tipo: 'usa', id }
    if (id === 'palla') {
      const p = da ?? new THREE.Vector3(d.x + fx * 0.4, y0 + 1.6, d.z + fz * 0.4), B = this.bersaglio(d), v = d.v + 17; let vx = fx * v, vy = 2.6, vz = fz * v
      // aiuto alla mira: anticipa chi si muove
      if (B) { let t = B.l / 17; for (let k = 0; k < 3; k++) t = Math.hypot(B.x + B.vx * t - p.x, B.z + B.vz * t - p.z) / v; t = Math.max(0.12, t); const T = [B.x + B.vx * t, 0, B.z + B.vz * t], yT = this.altezza(T[0], T[2]) + (B.y - this.altezza(B.x, B.z)); vx = (T[0] - p.x) / t; vz = (T[2] - p.z) / t; vy = (yT - p.y) / t + 3.6 * t }
      else if (this.attorno?.davanti < 9) { const [f, s] = scavalca(v, vy, this.attorno.davanti); vx = fx * f; vz = fz * f; vy = s } // nessuno davanti ma un muro sì: la palla ci passa sopra
      this.palle.push({ x: p.x, y: p.y, z: p.z, vx, vy, vz, r: 0.1, t: 0, a: 0, b: B }); G.lancio()
    } else if (id === 'pallone') { // si lancia piccola, bassa davanti agli sci: il resto lo fa la montagna
      const p = da ?? new THREE.Vector3(d.x + fx * 0.6, y0 + 1.3, d.z + fz * 0.6), b = { x: p.x + fx * 0.5, y: p.y, z: p.z + fz * 0.5, rotta: d.rotta, v: d.v + 7, vy: 0.4, r: 0.13, t: 0, a: 0, presi: new Set() }; this.grossa ??= new Rotolone(this.mondo, this.scena, this.altezza); this.palle = this.palle.filter((q) => { if (q.rotola) this.grossa.rompi(q); return !q.rotola }); this.grossa.parti(b); this.palle.push(b); G.lancio(); G.neve() }
    else if (id === 'tazza') { this.sorsi.parti(this.fretta); h.finita = true; this.mostra(); return null } // l'effetto arriva quando si beve davvero
    else if (id === 'yeti') { this.urlo = 0.001; this.urla = { v: (this.fretta ? 1.2 : 0.92) * (0.94 + 0.12 * Math.random()), storto: (Math.random() - 0.5) * 0.3 }; this.fronte.via(d.x, d.z, 27); this.centro = [d.x, d.z]; this.frantuma(da ?? new THREE.Vector3(d.x, y0 + 1.6, d.z), d); this.travolti = new Set(); d.scossa = 1; G.ruggito() }
    if (--h.n <= 0) this.posa(); else { h.t = 0; this.palla.nasci(true); this.mostra() }
    return out
  }

  sbuffo(x, y, z, forza = 1, vx = 0, vz = 0) { const fx = this.mondo?.fx; if (fx) return schianto(fx, x, y, z, vx, vz, forza); for (let k = 0; k < 26 * forza; k++) { const a = Math.random() * 6.28, r = (1 + Math.random() * 3) * Math.min(1.6, forza); this.polvere.lancia(x, y, z, Math.cos(a) * r + vx * 0.3, 0.8 + Math.random() * 3 * Math.min(1.4, forza), Math.sin(a) * r + vz * 0.3, 0.2 + 0.18 * forza) } }
  /** Il cristallo in mano si frantuma: schegge viola che saltano via. */
  frantuma(p, d) { for (let k = 0; k < 10 && this.pezzi.length < 26; k++) this.pezzi.push({ t: 0, k: 0.16 + Math.random() * 0.2, x: p.x, y: p.y, z: p.z, vx: Math.sin(d.rotta) * d.v + (Math.random() - 0.5) * 5, vy: 1 + Math.random() * 3, vz: -Math.cos(d.rotta) * d.v + (Math.random() - 0.5) * 5, w: 6 + Math.random() * 9, f: Math.random() * 6 }) }

  /** Una persona colpita: se scia cade, se è ferma resta lì imbiancata e protesta. */
  colpisci(n, vx, vz, S, forte = false) {
    const L = Math.hypot(vx, vz) || 1, ux = vx / L, uz = vz / L, y = (n.y ?? this.altezza(n.x, n.z)) + 1.1; this.sbuffo(n.x - ux * 0.3, y, n.z - uz * 0.3, forte ? 1.6 : 1, vx, vz)
    const m = this.macchie.reduce((a, b) => (a.t > b.t ? a : b)); m.t = 0; m.g.visible = true; n.g.add(m.g)
    const loc = n.g.worldToLocal(new THREE.Vector3(n.x - ux, 0, n.z - uz)); loc.y = 0; loc.normalize(); m.g.position.set(loc.x * 0.2, 1.18, loc.z * 0.2); m.g.rotation.y = Math.atan2(loc.x, loc.z)
    const G = S.gente, cade = !n.fermo && !(n.giu > 0) && !n.sta && !protetto(n) && (n.v ?? 0) > 1
    if (cade && G?.butta) { G.butta(n, Math.random() < 0.5 ? -1 : 1, n.x - ux * 2.4, n.z - uz * 2.4); return 'cade' }
    this.dico(n, G); return 'sporco'
  }
  /** Quello che dice chi resta in piedi. */
  dico(n, G) {
    const nuove = SPLAT.filter((t) => !parlata.detta(t, true)), testo = nuove[Math.random() * nuove.length | 0]
    if (testo && !n.bimbo && dice(n, testo, 3.4, 2.35, 3, 'una palla di neve addosso')) { n.fumFino = this.t + 3.6; this.parlano ??= new Set(); this.parlano.add(n); if (G) G.detto = testo }
  }

  /** S: la sessione; A.mano(i): dov'è il guanto. Restituisce gli eventi. */
  passo(dt, S, A, G) {
    const d = S.d, out = [], L = this.tiro; this.t += dt; this.fretta = d.difretta = !!S.R?.extra?.inGiro?.svelto?.(); this.carta(document.getElementById('sci') ?? document.body); this.corpo.passo(dt, S, A, G)
    // ── i cubi
    const o = this.o; let k0 = 0; for (const f of this.finezze) f.k = 0 // si mandano alla scheda grafica solo quelli vicini
    this.lista.forEach((q) => {
      const l = Math.hypot(d.x - q.x, d.z - q.z)
      if (d.caduta) q.avvicina = null
      if (!q.rotto && !d.caduta && tocca(q, l, l < 1.75 && Math.abs((d.y ?? q.y) - q.y) < 1.7)) { q.rotto = this.t; G.cubo(); this.rompi(q, d); if (this.ho || S.passi || S.fermati) { /* nei primi passi e in missione niente oggetti in mano */ A.moneta(2); out.push({ tipo: 'doppio' }) } else { const arma = this.armi?.trova(S); out.push(arma ? { tipo: 'arma', id: arma } : { tipo: 'preso', id: this.dai() }) } }
      if (q.rotto && this.t - q.rotto > 15 && l > 25) q.rotto = 0
      if (q.rotto || l > 240) return
      const k = (1 + Math.max(0, l - 70) / 220) * Math.min(1, (240 - l) / 40)
      o.position.set(q.x, q.y + 1.06 + 0.1 * Math.sin(this.t * 2.2 + q.fase), q.z); o.rotation.set(0.16, this.t * 0.9 + q.fase, 0.12); o.scale.setScalar(k); o.updateMatrix(); const f = this.finezze[l < VICINO ? 0 : 1]; f.neve.setMatrixAt(f.k, o.matrix); f.ghiaccio.setMatrixAt(f.k++, o.matrix); this.alone.setMatrixAt(k0++, q.piatto)
    }); this.alone.count = k0; this.alone.instanceMatrix.needsUpdate = true; for (const f of this.finezze) { f.neve.count = f.ghiaccio.count = f.k; f.neve.visible = f.ghiaccio.visible = f.k > 0; f.neve.instanceMatrix.needsUpdate = f.ghiaccio.instanceMatrix.needsUpdate = true }
    this.cocci.visible = this.pezzi.length > 0
    if (this.cocci.visible) { // rimbalzano, scivolano sulla neve e restano lì a sciogliersi
      this.pezzi = this.pezzi.filter((p) => p.t < 3.2); this.pezzi.forEach((p, i) => { p.t += dt; p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const y = this.altezza(p.x, p.z) + 0.05 * p.k; if (p.y < y) { p.y = y; const f = Math.exp(-dt * 2.6); p.vx *= f; p.vz *= f; p.w *= Math.exp(-dt * 3); p.vy = p.vy < -1.2 ? -p.vy * 0.32 : 0 } p.f += p.w * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.f, p.f * 0.7 + i, 0); o.scale.setScalar(Math.min(1, (3.2 - p.t) / 0.9) * p.k); o.updateMatrix(); this.cocci.setMatrixAt(i, o.matrix) }); this.cocci.count = this.pezzi.length; this.cocci.instanceMatrix.needsUpdate = true }

    // ── l'oggetto in mano e il suo gesto
    const h = this.ho
    if (h) {
      h.t += dt; const O = OGGETTI[h.id], libero = !d.caduta && !d.trick && h.t > 0.35 && !h.finita, pronta = O.gesto !== 'lancio' || this.palla.pronta
      let via = null
      if (S.demo) { if (h.t > 2.2 && (O.gesto !== 'lancio' || this.bersaglio(d) || h.t > 6)) via = { mano: 'D' } } else if (libero) { via = S.m?.leva ? (S.m.usa ? { gesto: O.gesto, mano: 'D' } : null) : this.gesti.leggi(S.m, O.gesto); if (via?.gesto === 'ruggito') S.mani = -0.8 } else { this.gesti.azzera(); this.coda = null }
      if (!pronta) { this.coda = via ?? this.coda; via = null } else if (this.coda) { via ??= this.coda; this.coda = null } // tirata mentre la stai ancora pigiando: parte appena è fatta
      const l = this.gesti.caricata ?? 'D'; this.box?.classList.toggle('carico', !!this.gesti.caricata)
      this.tieni(h, l === 'S' ? 0 : 1, d, A, dt)
      const B = O.gesto === 'lancio' && h.id === 'palla' ? this.bersaglio(d) : null; this.mirino.visible = !!B; if (B) { this.mirino.position.set(B.x, B.y, B.z); const k = 0.075 + 0.006 * Math.sin(this.t * 9); this.mirino.scale.set(k, k, 1); this.mirino.material.rotation = this.t * 1.4 }
      if (h.finita) { if (d.caduta) { this.rovescia(d, A); this.posa() } else { const e = this.sorsi.passo(dt); riempi(this.mani.tazza, this.sorsi.livello); if (e === 'sorso') { G.sorso(); if (this.sorsi.fatti === 1) out.push({ tipo: 'usa', id: 'tazza', spinta: 3 }) } else if (e === 'vuota') this.posa() } }
      else if (via && O.gesto === 'lancio' && (S.m?.leva || S.demo)) { if (!L.attivo || L.torna || L.u > L.ore.parte + 0.4) { this.attorno = posto((x, z) => this.urto(x, z), d.x, d.z, d.rotta); L.parti({ fretta: this.fretta, piedi: !!d.piedi, dietro: this.attorno.dietro }) } else this.coda = via } // prima ci si carica, la palla parte in cima al gesto
      else if (via) { const e = this.usa(d, G, A.mano?.(via.mano === 'S' ? 0 : 1)); if (e) out.push(e) }
    } else { this.coda = null; for (const q of Object.values(this.mani)) q.visible = false }
    if (d.caduta) L.tronca(); else if (L.carica && (d.trick || OGGETTI[this.ho?.id]?.gesto !== 'lancio')) L.smetti() // chi cade o fa un trick la tiene in mano
    if (L.passo(dt) && this.ho) { const e = this.usa(d, G, A.mano?.(1)); if (e) out.push(e) }
    this.urlo = this.urlo > 0 && this.urlo < 1.15 && !d.caduta ? this.urlo + dt * (this.urla?.v ?? 1) : 0; d.posaCubi = (p) => { if (p.scalzo) A.corpo?.()?.merenda?.frugaAPiedi(p); this.vesti(p, S); this.corpo.vesti(p); this.coglie.vesti(p, A.corpo?.()) }; this.cogli(dt, S); this.dS = S; d.dopoPosa = (T) => this.rimetti(T, d); const P = d.piedi; if (P && !P.dopo?.cubi) { const prima = P.dopo; P.dopo = Object.assign((T, q) => { prima?.call(P, T, q); this.rimetti(T, d) }, prima, { cubi: true }) } // a piedi il disegno chiama questo, non dopoPosa

    // ── le palle in volo e quelle che rotolano
    this.palle = this.palle.filter((b) => {
      b.t += dt
      if (b.rotola) {
        const vivo = this.grossa.passo(b, dt, this.pista?.(b.x, b.z)); if (b.colpo) { d.scossa = Math.min(1.2, (d.scossa ?? 0) + b.colpo * 0.05 * b.r / (1 + Math.hypot(b.x - d.x, b.z - d.z) / 8)); b.colpo = 0 }
        for (const n of this.gente()) if (n.vivo && !b.presi.has(n) && Math.hypot(n.x - b.x, n.z - b.z) < b.r + 0.75) { b.presi.add(n); G.splat(); out.push({ tipo: 'colpito', come: this.colpisci(n, b.vx, b.vz, S, true) }) }
        this.sfascia(b.x, b.z, b.r + 0.7, b.vx, b.vz, out, G)
        if (!vivo || this.urto(b.x, b.z)) { this.grossa.rompi(b); G.splat(); if (b.r > 0.7) G.neve(); return false }
        return true
      }
      if (b.b) this.segue(b, dt)
      b.vy -= 7.2 * dt; const n0 = 3; let fine = false
      for (let k = 0; k < n0 && !fine; k++) {
        const da = [b.x, b.y, b.z], a = [b.x += b.vx * dt / n0, b.y += b.vy * dt / n0, b.z += b.vz * dt / n0]
        if (b.da) { if (this.corpo.provaTe(b, da, a)) { fine = true; break } } else { const m = this.corpo.trova(da, a, 0.05); if (m) { out.push({ tipo: 'colpito', come: this.corpo.prendi(m.n, m.h, [b.vx, b.vy, b.vz]) }); fine = true; break } }
        if (!fine && this.sfascia(b.x, b.z, 0.8, b.vx, b.vz, out, G)) fine = true
        if (!fine && b.y < this.altezza(b.x, b.z)) { this.sbuffo(b.x, b.y + 0.05, b.z, 0.7, b.vx, b.vz); if (this.mondo?.fx) buco(this.mondo.fx, b.x, b.z, b.vx, b.vz, 0.09, this.mondo.fx.fresca?.(b.x, b.z) ?? 0); G.splat(); fine = true; if (b.da) this.corpo.mancata(b.da) }
      }
      if (!fine && this.mondo?.fx) for (let k = Math.floor(dt * 70 + Math.random()); k > 0; k--) this.mondo.fx.sp.lancia(b.x, b.y, b.z, b.vx * 0.55 + (Math.random() - 0.5), b.vy * 0.5 + (Math.random() - 0.5), b.vz * 0.55 + (Math.random() - 0.5), k % 5 ? 0.006 + Math.random() * 0.01 : 0.09, k % 5 ? 0 : 1, b.y - 3, 0.6, 1.6) // perde farina
      b.a += dt * 11; return !fine && b.t < 4
    })
    for (let i = 0; i < 8; i++) { const b = this.palle[i]; if (b && !b.rotola) { o.position.set(b.x, b.y, b.z); o.rotation.set(b.a, b.rotola ? -b.rotta + Math.PI : 0, 0, 'YXZ'); o.scale.setScalar(b.r) } else o.scale.setScalar(0); o.updateMatrix(); this.tiri.setMatrixAt(i, o.matrix) } o.rotation.order = 'XYZ'
    this.tiri.instanceMatrix.needsUpdate = true; this.tiri.visible = this.palle.some((b) => !b.rotola)

    // ── l'urlo: un'onda che si allarga sulla neve
    if (this.fronte.passo(dt, this.mondo?.fx)) {
      const r = this.fronte.r, [x, z] = this.centro
      for (const n of this.gente()) if (n.vivo && !this.travolti.has(n) && Math.hypot(n.x - x, n.z - z) < r) { this.travolti.add(n); out.push({ tipo: 'colpito', come: this.colpisci(n, n.x - x, n.z - z, S, true) }) }
      this.sfascia(x, z, r, 0, 0, out, G)
    }
    for (const m of this.macchie) if (m.g.visible) { m.t += dt; m.g.scale.setScalar(m.t > 6 ? Math.max(0, 1 - (m.t - 6) / 1.5) : 1); if (m.t > 7.5) { m.g.visible = false; m.g.removeFromParent() } }
    for (const n of this.parlano ?? []) if (this.t > n.fumFino) { if (n.fum) n.fum.visible = false; this.parlano.delete(n) }
    return out
  }
  /** Che cosa c'è da prendere qui attorno, e quali mani sono libere: il resto lo fa prendi-passando.js. */
  /** A corpo già messo: nel gesto la mano corre, e quello che tiene le resterebbe indietro di un fotogramma (22 cm a piedi). */
  rimetti(T, d) {
    const m = this.mani[this.inMano !== undefined && this.ho ? (this.ho.id === 'pallone' ? 'palla' : this.ho.id) : '']
    if (m && this.tiro.attivo && this.tiro.partita && this.tiro.u < this.tiro.ore.parte + 0.3) m.visible = false // appena partita vola quella vera: nello stesso fotogramma se ne vedevano due
    if (m?.visible && m.parent === T.gruppo && (this.tiro.attivo || d.piedi)) { T.dita.dove(this.inMano, PRESA[this.ho.id], this.posto); m.position.setFromMatrixPosition(this.posto); m.quaternion.setFromRotationMatrix(this.posto) }
    this.dS?.R?.extra?.azione?.granate?.rimetti?.(T)
  }
  cogli(dt, S) {
    const d = S.d, E = S.R?.extra, R = this.coglie; if (E?.segnali) E.segnali.coglie = R; const W = d.piedi, r = d.corsa ?? d.rotta, vx = W ? W.vx : Math.sin(r) * d.v, vz = W ? W.vz : -Math.cos(r) * d.v, cose = [], vicino = (d.v ?? 0) * 0.55 + 2.5, M = E?.azione, armato = (M?.armi?.kk ?? 0) > 0.05 || !!M?.armi?.ric
    for (const q of this.lista) if (Math.abs(q.x - d.x) < vicino && Math.abs(q.z - d.z) < vicino && Math.abs((d.y ?? q.y) - q.y) < 1.7) cose.push({ q, x: q.x, y: q.y + 1.06, z: q.z, presa: !!q.rotto })
    if (!((d.uovo ?? 0) > 0.5)) for (const m of E?.segnali?.vicine ?? []) if (m.l < vicino && Math.abs((d.y ?? m.y - 0.9) + 0.9 - m.y) < 1.6) cose.push({ q: m, x: m.qui?.[0] ?? m.x, y: m.qui?.[1] ?? m.y, z: m.qui?.[2] ?? m.z, raggio: 0.306, presa: !!m.presa })
    for (const b of R.b) if (b.cosa && !cose.some((c) => c.q === b.cosa.q)) cose.push({ ...b.cosa, presa: !!(b.cosa.q.presa || b.cosa.q.rotto) }) // appena presa esce dall'elenco delle vicine
    R.passo(dt, { d, vx, vz, cose, svelto: this.fretta, baule: E?.giochi?.zampillo, ferma: !!(d.caduta || d.trick || d.mezzo || d.tuffo || W?.nuoto || (W?.postura?.q ?? 0) > 0.3), occupate: [armato || (!!this.ho && this.palla.t < this.palla.dura * 1.15) || this.urlo > 0 || this.tiro.attivo, armato || !!this.ho || !!M?.granate?.ho || this.tiro.attivo || !!M?.granate?.gesto.attivo] })
  }
  /** La mano: la presa vera, con le dita chiuse attorno; la cosa sta appesa al corpo e quindi non trema mai. */
  tieni(h, i, d, A, dt) {
    const T = A.corpo?.(), id = h.id === 'pallone' ? 'palla' : h.id, m = this.mani[id], si = !!T && !d.caduta; for (const q of Object.values(this.mani)) q.visible = q === m && si; if (this.tiro.attivo && this.tiro.partita && this.tiro.u < this.tiro.ore.parte + 0.3) { m.visible = false; return } /* la prossima si prende a gesto finito */ if (!si) { if (id === 'palla' && !d.caduta) this.palla.t += dt; return } if (m.parent !== T.gruppo) T.gruppo.add(m)
    if (!(T.viso?.pronto && T.viso.labbra(LAB))) LAB.set(0, -0.115, -0.115).applyEuler(T.testa.rotation).add(T.testa.position) // la testa com'è disegnata: qui la posa nuova non è ancora cominciata
    this.inMano = i; T.dita.dove(i, PRESA[h.id], this.posto); this.posto.decompose(m.position, m.quaternion, m.scale); if (id === 'tazza' && this.orlo) { const C = (this.scarto ??= new THREE.Vector3()); C.add(P1.copy(this.orlo).sub(orloDi(this.gira).applyQuaternion(m.quaternion).add(m.position)).multiplyScalar(1 - Math.exp(-dt * 16))).clampLength(0, 0.06); this.orlo = null } // il polso non arriva mai giusto al millimetro: si guarda dov'è l'orlo e si corregge
    if (id === 'palla') { const k = h.id === 'pallone' ? 1.25 : 1; this.palla.passo(dt, RAGGIO * k); const f = this.mondo?.fx, s = this.palla.stretta; if (f && s > 0.3 && Math.random() < dt * 60) { const p = T.gruppo.localToWorld(m.position.clone()); f.sp.lancia(p.x, p.y - 0.05, p.z, Math.sin(d.rotta) * d.v * 0.9 + (Math.random() - 0.5), 0.2, -Math.cos(d.rotta) * d.v * 0.9 + (Math.random() - 0.5), 0.006 + Math.random() * 0.012, 0, p.y - 2, 0.9) } } // quello che le mani non tengono cade
    else if (id === 'yeti') { const k = Math.min(1, h.t / 0.35); m.scale.multiplyScalar(k * (1 + 0.5 * Math.sin(k * Math.PI))); m.material.emissiveIntensity = 0.5 + 0.35 * Math.sin(this.t * 5) }
    else { if (m.userData.accanto) m.userData.accanto.visible = false; const k = Math.min(1, h.t / 0.25); m.scale.multiplyScalar(k); const f = this.mondo?.fx; if (f && !h.finita && Math.random() < dt * 9) { const p = T.gruppo.localToWorld(m.position.clone()); f.sp.lancia(p.x, p.y + 0.1, p.z, Math.sin(d.rotta) * d.v * 0.93, 0.5, -Math.cos(d.rotta) * d.v * 0.93, 0.07, 1, p.y - 2, 0.28, 1.2) } } // fuma
  }
  /** Le braccia quando si gioca con le levette (con la fotocamera comandano le tue): pigia, tira, beve. */
  vesti(p, S) {
    const h = this.ho, i = this.inMano ?? 1, L = this.tiro, vola = L.partita && L.u != null && L.u < L.ore.parte + 0.3; if (h && !vola) p.mani = i ? [p.mani?.[0], PRESA[h.id]] : [PRESA[h.id], p.mani?.[1]]; else if (vola) p.mani = [p.mani?.[0], 'tesa']
    if (p.scalzo) return this.aPiedi(p, S); const T = tempi(L.u, L)
    if (!S.m?.leva && !S.demo && !(h?.finita)) return; const X = this.leva ??= { S: { k: 0, sopra: null, sotto: null }, D: { k: 0, sopra: null, sotto: null }, t: this.t }, dt = Math.min(0.1, Math.max(0, this.t - X.t)); X.t = this.t; if (!h && !T && !(this.urlo > 0) && X.S.k + X.D.k < 0.004) { X.S.k = X.D.k = 0; return }
    const B = { ...(p.braccia ?? {}) }, m = (a, b, u) => a.map((v, j) => v + (b[j] - v) * u), g = this.petto(S), c = Math.cos(g), s = Math.sin(g), v = (x, y, z) => [x * c + z * s, y, z * c - x * s] /* nel verso del petto */, meta = {}, via = (l, a, b) => { meta[l] = [a, b] }; let kD = 0, kS = 0, kT = 0
    if (h?.id === 'tazza') { // dritta davanti al petto; quando bevi l'orlo arriva alle labbra e si piega man mano che finisce
      const { su, k } = this.tazza(h), prima = p.tiene; kD = 0; p.sparisce = [p.sparisce?.[0] ?? 0, Math.max(p.sparisce?.[1] ?? 0, k)]; p.testaS = (p.testaS ?? 0) + 15 * su; via('D', [0.3, -0.6, 0.74], [-0.45, 0.45, 0.77]); kT = k
      if (k > 0.001) p.tiene = (tu, ...a) => [prima?.(tu, ...a)?.[0] ?? { k: 0 }, this.porta(tu, su, k)] }
    else if (h?.id === 'palla' || h?.id === 'pallone') { const u = this.palla.t / this.palla.dura, s = this.palla.stretta; kS = 1 - liscia(0.85, 1.12, u); kD = Math.max(kS, 0.55); via('D', v(0.22, -0.72, 0.62), v(-0.46 + 0.05 * s, 0.24, 0.86)); if (kS > 0.01) via('S', v(-0.16, -0.72, 0.64), v(0.66 + 0.12 * s, 0.24 + 0.04 * s, 0.72)) }
    else if (this.urlo > 0) {}
    else if (h) { kD = 0.6; via('D', v(0.25, -0.75, 0.6), v(-0.15, 0.4, 0.9)) }
    if (this.urlo > 0) { const k = liscia(0, 0.2, this.urlo) * (1 - liscia(0.8, 1.15, this.urlo)); kS = kD = this.urlo < 0.8 ? 1 : k; via('S', v(-0.8, 0.45, 0.3), v(-0.3, 0.92, 0.22)); via('D', v(0.8, 0.45, 0.3), v(0.3, 0.92, 0.22)); p.bustoAvanti = (p.bustoAvanti ?? 0) - 16 * k; p.testaS = (p.testaS ?? 0) + 12 * k }
    for (const [l, k] of [['S', kS], ['D', Math.max(kD, kT)]]) { // ogni braccio parte da dove sta: il peso cresce e cala piano, e la strada vecchia si piega nella nuova
      const q = X[l], M = meta[l]; if (M) { const u = q.k < 0.02 || !q.sopra ? 1 : 1 - Math.exp(-dt * 13); q.sopra = m(q.sopra ?? M[0], M[0], u); q.sotto = m(q.sotto ?? M[1], M[1], u) }
      q.k += limita(k - q.k, -dt / 0.3, dt / 0.26); if (q.k > 0 && q.sopra) { const w = liscia(0, 1, q.k); B['sopra' + l] = m(B['sopra' + l] ?? q.sopra, q.sopra, w); B['sotto' + l] = m(B['sotto' + l] ?? q.sotto, q.sotto, w) }
    }
    kS = X.S.k; kD = kT > 0 ? kD : X.D.k // la tazza la porta la mano stessa: p.tiene
    p.braccia = B; p.appeso = [Math.max(kS, p.appeso?.[0] ?? 0), Math.max(kD, p.appeso?.[1] ?? 0)]; lanciaInPista(p, S.d, T)
  }
  /** In tavola il petto sta di fianco: di quanto è girato a destra rispetto a dove si va (radianti), dalle spalle com'erano disegnate. Sugli sci 0. */
  petto(S) {
    const b = S.d.attrezzo === 'tavola' && !S.d.piedi && this.coglie.tu?.atleta?.braccia; if (!b?.[1]) return 0
    return Math.atan2(b[1].spalla.z - b[0].spalla.z, b[1].spalla.x - b[0].spalla.x)
  }
  /** su: 1 con l'orlo alle labbra; k: quanto il braccio è della tazza. */
  tazza(h) { const q = this.sorsi; return { su: q.attivo ? q.su : 0, k: liscia(0.05, 0.4, h.t) * (q.attivo ? 1 - liscia(q.fine - 0.16, q.fine, q.t) : 1) } }
  /** A piedi: mani e busto nel fotogramma di chi cammina (posa-piedi.js), perché lì le braccia da sci non contano. */
  aPiedi(p, S) {
    const h = this.ho, L = this.tiro, id = h?.id, prima = p.inPiedi; if (!h && !L.attivo && !(this.urlo > 0)) return
    if (id === 'tazza') { const { su, k } = this.tazza(h), era = p.tiene; if (k > 0.001) { p.tiene = (tu, ...a) => [era?.(tu, ...a)?.[0] ?? { k: 0 }, this.porta(tu, su, k)]; p.inPiedi = (F) => { prima?.(F); F.te[0] += 15 * su } } return }
    const neve = id === 'palla' || id === 'pallone', u = neve ? this.palla.t / this.palla.dura : 2, s = neve ? this.palla.stretta : 0, pigia = (1 - liscia(0.85, 1.12, u)) * (L.attivo ? 0 : 1), tiene = h ? liscia(0, 0.3, h.t) : 0, w = this.urlo > 0 ? liscia(0, 0.12, this.urlo) * (1 - liscia(0.8, 1.15, this.urlo)) : 0, q = (this.urla?.storto ?? 0)
    p.inPiedi = (F) => {
      prima?.(F); const a = F.a[1]
      if (h) { misto(F.m[1], [0.24 - 0.2 * pigia, a + 0.16 + 0.06 * pigia, -0.26 - 0.06 * pigia], tiene); misto(F.g[1], [0.7, -0.6, 0.3], tiene) }
      if (pigia > 0.01) { misto(F.m[0], [-0.055 + 0.03 * s, a + 0.24 + 0.02 * s, -0.33], pigia * tiene); misto(F.g[0], [-0.7, -0.6, 0.3], pigia * tiene); F.te[0] -= 12 * pigia }
      if (L.attivo) { const m = F.m[1].slice(), k = L.torna ? liscia(0, L.ore.carico, L.u) : 1; lancia(F, L.u, L); if (k < 1) misto(F.m[1], m, 1 - k) }
      if (w) { misto(F.m[0], [-0.62, a + 0.8 + q, -0.12], w); misto(F.m[1], [0.62, a + 0.8 - q, -0.12], w); misto(F.g[0], [-1, -0.2, 0.2], w); misto(F.g[1], [1, -0.2, 0.2], w); F.su[2] += 0.16 * w; F.te[0] += 16 * w }
    }
  }
  /** Chi cade mentre beve la rovescia: gocce calde sulla neve. */
  rovescia(d, A) { const p = A.mano?.(1), f = this.mondo?.fx; if (!p || !f || this.sorsi.livello < 0.1) return; const vx = Math.sin(d.rotta) * d.v * 0.6, vz = -Math.cos(d.rotta) * d.v * 0.6; for (let k = 0; k < 14; k++) f.sp.lancia(p.x, p.y, p.z, vx + (Math.random() - 0.5) * 3, 1 + Math.random() * 1.6, vz + (Math.random() - 0.5) * 3, k % 3 ? 0.012 : 0.07, k % 3 ? 0 : 1, p.y - 2, 0.5, 1.4) }
  /** La mano destra con la tazza: dove sta e come è girata, nel sistema del corpo. */
  porta(tu, su, k) {
    const H = (this.presa ??= { p: new THREE.Vector3(), q: new THREE.Quaternion(), polo: new THREE.Vector3(0.8, -0.75, 0.1), k: 0, presa: PRESA.tazza }), C = LAB; if (!tu.dita.pronte) return { k: 0 }
    const T = tu.dita.posto(1, PRESA.tazza), piega = su * (0.35 + 0.85 * (1 - this.sorsi.livello)); T.decompose(P1, Q1, P2); const gira = this.gira = 0.35 + 0.6 * su; Q2.setFromEuler(EU.set(piega, gira, 0)) /* il manico sta a destra: la mano arriva di fianco e il polso non sbatte nel collo */ // la tazza
    orloDi(gira).applyQuaternion(Q2); H.q.copy(Q2).multiply(Q1.invert()); P1.applyQuaternion(H.q); H.p.set(C.x + 0.13 * (1 - su), C.y - 0.32 * (1 - su), C.z - 0.012 - 0.2 * (1 - su)); if (su > 0.3) this.orlo = (this.orloV ??= new THREE.Vector3()).copy(H.p); H.p.sub(P2).sub(P1); if (this.scarto) H.p.addScaledVector(this.scarto, su); H.k = k; return H
  }
  rompi(q, d) { this.pezzi = Array.from({ length: 26 }, (_, k) => ({ t: 0, k: k < 12 ? 0.6 + Math.random() * 0.9 : 0.15 + Math.random() * 0.35, w: 4 + Math.random() * 10, f: Math.random() * 6, x: q.x + (Math.random() - 0.5), y: q.y + 0.7 + Math.random(), z: q.z + (Math.random() - 0.5), vx: Math.sin(d.rotta) * d.v * (0.4 + Math.random() * 0.8) + (Math.random() - 0.5) * 6, vy: 1.2 + Math.random() * 4, vz: -Math.cos(d.rotta) * d.v * (0.4 + Math.random() * 0.8) + (Math.random() - 0.5) * 6 })); this.sbuffo(q.x, q.y + 1, q.z, 0.8, Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v) }
  /** I pupazzi di neve saltano per aria. */
  sfascia(x, z, r, vx, vz, out, G) { let si = false; for (const p of this.sorprese?.pupazzi ?? []) if (!p.rotto && Math.hypot(p.x - x, p.z - z) < r) { p.rotto = 0.001; p.spinta = vx || vz ? [vx, vz] : [(p.x - x) * 0.6, (p.z - z) * 0.6]; this.sbuffo(p.x, this.altezza(p.x, p.z) + 1, p.z, 1.2, vx, vz); G.splat(); out.push({ tipo: 'colpito', come: 'pupazzo' }); si = true } return si }
}
