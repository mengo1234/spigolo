import {elencoArmi,mostraArma} from './zaino-armi.js'
import {ARMI} from './armi.js'
// Lo zaino aperto: da fermi ci si guarda dentro. Le merende sono i modelli veri, infilate nei loro taschini; quella scelta viene avanti,
// grande, e gira piano. Si comanda come il banco: piegati a destra prendi, a sinistra passi alla prossima.
// Con le merende c'è la roba presa in giro (refurtiva.js): caschi e mascherine nella tasca grande, sci e tavole ritti dietro.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { vivo } from './vivo.js'
import { CIBI, POSTI } from './dispensa.js'
import { modello, riflessi } from './cibi.js'
import { velo, filo } from './scultura.js'
import { DISEGNI, fulmini } from './locanda.js'
import { modelloRoba, fila } from './refurtiva.js'
import { tacche } from './carattere.js'
import { SELVAGGINA, stato } from './selvaggina.js'

const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`
const sfuma = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, L = 0.46, H = 0.4, PASSO = 0.104, ALTO = 0.095
const STILE = `#sacca3{position:fixed;inset:0;z-index:6;pointer-events:none;visibility:hidden;opacity:0;transition:opacity .22s,visibility 0s .22s;color:#fff;font-family:var(--t);container-type:size}#sacca3.su{opacity:1;visibility:visible;transition:opacity .3s .12s}
#sacca3 .che{position:absolute;left:0;right:0;bottom:calc(122px + var(--giu));display:grid;justify-items:center;gap:10px;text-align:center}#sacca3 .che b{font-size:clamp(34px,11cqmin,58px);line-height:.95;text-wrap:balance;padding:0 14px;text-shadow:0 3px 0 rgba(12, 17, 25,.7),0 0 22px rgba(12, 17, 25,.8)}#sacca3 .r{display:flex;gap:10px;font-weight:700;font-size:clamp(28px,8.6cqmin,42px);line-height:1}#sacca3 .r>span{display:flex;align-items:center;padding:5px 16px 7px;border-radius:24px;background:#3b2413}
#sacca3 .r .t{gap:8px;padding:5px 14px;font-size:.72em}#sacca3 .r .t .ico{width:1.05em;height:1.05em}#sacca3 .che .r{flex-wrap:wrap;justify-content:center}#sacca3 .giu{pointer-events:auto;display:flex;align-items:center;gap:9px;min-height:46px;padding:4px 18px 6px;border:0;border-radius:23px;background:rgba(12,17,25,.72);color:#fff;font:700 clamp(19px,5cqmin,25px)/1 var(--t)}#sacca3 .giu[hidden]{display:none}#sacca3 .giu kbd{font-size:.8em}
body.nelloZaino #sci>:is(.peso,.piega,#nomePista,#minimappa,#menu,.chiudi,.punteggio,#compito,#trickOra),body.nelloZaino :is(.dati,#specchio,#piegaOra){visibility:hidden!important}body.nelloZaino .pillole :is(.p-tempo,.p-pendio,.sacca){display:none!important}body.nelloZaino.libero .pillole{position:absolute;left:calc(12px + var(--sx));top:calc(12px + var(--su))}body.nelloZaino #leve{display:none}
@media (orientation:landscape){#sacca3 .che{right:auto;left:calc(14px + var(--sx));width:calc(42% - 14px);bottom:calc(112px + var(--giu))}#sacca3 .che b{font-size:clamp(28px,5cqw,62px)}#sacca3 .r{font-size:clamp(24px,3.6cqw,44px)}}`

/** Nylon a quadretti: la trama antistrappo, in rilievo. */
function trama() {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const quadro = i % 32 < 3 || j % 32 < 3 ? 70 : 0, filo = ((i >> 1) + (j >> 1)) % 2 ? 26 : 0, v = 110 + quadro + filo + 16 * Math.random(), k = (j * n + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255 }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

/** Il dentro dello zaino: schienale imbottito, quattro taschini con l'elastico, la cerniera tutt'attorno. */
function interno() {
  const G = new THREE.Group(), T = trama(), stoffa = (col, u, v, altro = {}) => { const t = T.clone(); t.repeat.set(u, v); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: col, roughness: 0.74, bumpMap: t, bumpScale: 1.4, roughnessMap: null, side: THREE.DoubleSide, ...altro }) }
  const metti = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o }, blu = 0x2c4a78, arancio = 0xf08a12
  // il bordo: un rettangolo molto stondato
  const giro = (a, w = L / 2, h = H / 2, n = 4.2) => { const c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [c * k * w, s * k * h] }
  // lo schienale, trapuntato
  metti(velo((u, v) => { const [x, y] = giro(u * Math.PI * 2), q = Math.min(1, v * 1.02), X = x * q, Y = y * q, punto = Math.abs(Math.sin((X + Y) * 34)) * Math.abs(Math.sin((X - Y) * 34)); return [X, Y, -0.105 + 0.014 * punto ** 0.5 * (1 - q ** 6) + 0.1 * q ** 14] }, 180, 90), stoffa(blu, 16, 8))
  // il fianco che risale fino alla cerniera, con le pieghe della stoffa
  metti(velo((u, v) => { const a = u * Math.PI * 2, [x, y] = giro(a), piega = 0.0045 * Math.sin(a * 13 + 2 * Math.sin(a * 5)) * Math.sin(v * Math.PI), k = 1 + 0.07 * Math.sin(v * Math.PI * 0.62) + piega * 3; return [x * k, y * k, -0.03 + v * 0.075] }, 220, 16), stoffa(0x2a4874, 26, 2))
  { const p = Array.from({ length: 72 }, (_, i) => { const [x, y] = giro(i / 72 * Math.PI * 2); return new THREE.Vector3(x * 1.066, y * 1.066, 0.047) }), c = new THREE.CatmullRomCurve3(p, true); metti(new THREE.TubeGeometry(c, 260, 0.0085, 14, true), new THREE.MeshStandardMaterial({ color: arancio, roughness: 0.55 })) // il cordolo
    const n = 236, dente = new THREE.InstancedMesh(new RoundedBoxGeometry(0.0036, 0.0085, 0.004, 2, 0.001), new THREE.MeshStandardMaterial({ color: 0xc9cfd6, metalness: 1, roughness: 0.28 }), n), M = new THREE.Matrix4(), Z = new THREE.Vector3(0, 0, 1); for (let i = 0; i < n; i++) { const q = c.getPointAt(i / n), t = c.getTangentAt(i / n), s = new THREE.Vector3().crossVectors(Z, t); M.makeBasis(t, s, Z); M.setPosition(q.addScaledVector(s, 0.0105).setZ(0.05)); dente.setMatrixAt(i, M) } dente.receiveShadow = true; G.add(dente)
    const cursore = metti(new RoundedBoxGeometry(0.02, 0.03, 0.012, 4, 0.004), new THREE.MeshStandardMaterial({ color: 0xaab2bb, metalness: 1, roughness: 0.22 })); cursore.position.set(L / 2 * 1.02, 0.1, 0.056); metti(filo([[L / 2 * 1.02, 0.09, 0.062], [L / 2 * 1.05, 0.06, 0.072], [L / 2 * 1.02, 0.03, 0.066]], 0.0036, 10, 24), new THREE.MeshStandardMaterial({ color: arancio, roughness: 0.6 })) }
  // i taschini: la stoffa tira sull'elastico e si gonfia sotto
  for (let i = 0; i < POSTI; i++) {
    const cx = (i - (POSTI - 1) / 2) * PASSO, w = PASSO * 0.47, y0 = -0.172, alto = ALTO
    const f = (u, v) => { const a = u * Math.PI, gonfio = 0.082 * (1 + 0.2 * Math.sin(Math.PI * Math.min(1, v * 1.15))) * (1 - 0.55 * Math.max(0, 0.12 - v) / 0.12), grinza = 0.0022 * Math.sin(a * 17 + i) * sfuma(0.55, 0.95, v); return [cx - Math.cos(a) * w * (1 + 0.02 * Math.sin(v * 3)), y0 + v * alto + 0.006 * Math.sin(a), -0.094 + Math.sin(a) ** 0.72 * (gonfio + grinza)] }
    metti(velo(f, 90, 40, false), stoffa(0x44699c, 4, 5)); const orlo = Array.from({ length: 30 }, (_, k) => f(k / 29, 1)); metti(filo(orlo, 0.0062, 12, 120), new THREE.MeshStandardMaterial({ color: arancio, roughness: 0.62 }))
  }
  return G
}

export class Sacca {
  constructor({ fiato, scelta, A, r, scena, mangia, roba, segno }) {
    Object.assign(this, { fiato, scelta, A, r, scena, mangia, roba, segno, attiva: false, k: 0, t: 0, i: 0, voci: [] }); document.head.append(Object.assign(document.createElement('style'), { textContent: STILE }))
    const B = (this.box = Object.assign(document.createElement('div'), { id: 'sacca3' })); B.innerHTML = `<button class="via" aria-label="Chiudi lo zaino">${DISEGNI.esci}</button><div class="che"><b></b><div class="r"></div><button class="giu" hidden></button></div><div class="fai"><button class="no">${DISEGNI.piega}<span>Altro</span></button><button class="si"><span></span>${DISEGNI.piega}</button></div>`; document.body.append(B)
    const tocco = (che) => (e) => { e.stopPropagation(); vivo.manda('comando', { che, giu: true, dx: 0, dy: 0, da: 'dito' }); vivo.manda('comando', { che, giu: false, dx: 0, dy: 0, da: 'dito' }) }
    this.bSi = B.querySelector('.si'); this.bNo = B.querySelector('.no'); this.bSi.onclick = tocco('si'); this.bNo.onclick = tocco('no'); this.bGiu = B.querySelector('.giu'); this.bGiu.onclick = tocco('cambia'); B.querySelector('.via').onclick = tocco('usa'); vivo.su('comando', (c) => this.comando(c)); vivo.su('sfrattato', ({ nome }) => { if (nome === 'zaino') this.chiudi(true) })
    vivo.su('acquisto', ({ id }) => { if (CIBI[id]?.tipo === 'zaino' && !this.s) setTimeout(() => { this.monta(); r.compile(this.s, this.c) }, 900) }) // la prima volta che ci si mette qualcosa si prepara, così poi si apre senza scatti
  }
  monta() {
    if (this.s) return; const s = (this.s = new THREE.Scene()); this.c = new THREE.PerspectiveCamera(30, 1, 0.05, 8); s.environment = riflessi(this.r); s.environmentIntensity = 0.5
    const sole = new THREE.DirectionalLight(0xffeacb, 2.6); sole.position.set(-0.7, 1.1, 1.3); sole.castShadow = true; sole.shadow.mapSize.set(1024, 1024); Object.assign(sole.shadow.camera, { left: -0.45, right: 0.45, top: 0.45, bottom: -0.45, near: 0.2, far: 3.4 }); sole.shadow.radius = 5; sole.shadow.bias = -0.0004; sole.shadow.normalBias = 0.002
    const freddo = new THREE.DirectionalLight(0x9dc4ff, 1.5); freddo.position.set(1.4, 0.4, -0.5); s.add(sole, freddo)
    // il buio dietro: il gioco resta lì, ma lontano
    this.buio = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor /* fra gli opachi, così passa per primo e non scurisce lo zaino */, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ gl_FragColor=vec4(.012,.03,.075,k*(.66+.24*min(1.,dot(v,v)*.6))); }' })); this.buio.frustumCulled = false; this.buio.renderOrder = -10; s.add(this.buio)
    this.cose = new Map(); this.G = new THREE.Group(); this.G.add(interno()); s.add(this.G); this.pezzi = Array.from({ length: POSTI }, () => ({ G: new THREE.Group(), id: null, k: 0 })); for (const p of this.pezzi) this.G.add(p.G)
  }
  /** Ogni posto dello zaino col suo modello, ritto nel taschino. */
  riempi() {
    const lista = Object.entries(this.fiato.v.zaino).flatMap(([id, n]) => Array(n).fill(id)).slice(0, POSTI), carne = (this.fiato.v.carne ?? []).slice(0, POSTI - lista.length), merende = lista.length; for (const _ of carne) lista.push('pacco')
    this.pezzi.forEach((p, i) => {
      const id = lista[i] ?? null; p.k = 0; if (p.id === id) return; p.id = id; p.G.clear(); if (!id) return
      const m = modello(id), B = new THREE.Box3().setFromObject(m), q = B.getSize(new THREE.Vector3()), c = B.getCenter(new THREE.Vector3()), asse = q.x > q.y && q.x > q.z ? 'x' : q.z > q.y ? 'z' : 'y', D = new THREE.Group(); m.position.sub(c); D.add(m)
      if (asse === 'x') D.rotation.z = Math.PI / 2; else if (asse === 'z') D.rotation.set(Math.PI / 2, 0, 0) // in piedi: il lato lungo verso l'alto, il bello davanti
      const lungo = Math.max(q.x, q.y, q.z), largo = [q.x, q.y, q.z].sort((a, b) => b - a)[1]; p.lungo = lungo; p.sta = Math.min(1.15, PASSO * 0.72 / largo, 0.27 / lungo); p.mostra = 0.29 / Math.max(lungo, largo * 1.5); p.G.add(D)
    })
    const V = carne.map((p, i) => ({ id: 'pacco', carne: p, n: 1, da: merende + i, nome: `Carne ${SELVAGGINA[p.s].di}` })); for (const id of new Set(lista.slice(0, merende))) V.push({ id, n: lista.filter((q) => q === id).length, da: lista.indexOf(id) }); return [...V, ...this.stiva(), ...elencoArmi(this.S?.R?.extra?.azione?.armi), { id: 'esci' }]
  }

  /** La roba: ogni cosa al suo posto. Le mascherine davanti, i caschi sopra, sci e tavole in piedi dietro lo schienale. */
  stiva() {
    const R = this.roba?.()?.voci() ?? [], N = { piedi: [], testa: [], occhi: [] }; for (const q of R) N[fila(q)].push(q); for (const [k, p] of this.cose) if (!R.some((q) => q.id === k && p.di === (q.modello ?? q.c))) { p.G.removeFromParent(); this.cose.delete(k) }
    for (const f in N) N[f].forEach((q, i) => {
      const n = N[f].length, x = (i - (n - 1) / 2), lungo = f === 'piedi'; let p = this.cose.get(q.id); if (!p) { const M = modelloRoba(q), G = new THREE.Group(); G.add(M.parent ? M.clone() : M); this.cose.set(q.id, (p = { G, di: q.modello ?? q.c, k: 0, lungo: M.userData.lungo })); this.G.add(G) }
      p.k = 0; p.sta = lungo ? 0.6 / p.lungo : (f === 'testa' ? 0.118 : 0.094) / p.lungo * Math.min(1, 3.6 / Math.max(n, 1)); p.mostra = lungo ? 0.56 / p.lungo : 0.25 / p.lungo; p.lunga = lungo; p.i = i
      p.posto = lungo ? [x * Math.min(0.1, 0.4 / n), 0.09, -0.15] : f === 'testa' ? [x * Math.min(0.13, 0.36 / n), 0.1, -0.03] : [x * Math.min(0.11, 0.36 / n), -0.01, -0.005]
    }); return R
  }

  apri(S) {
    if (this.attiva || !vivo.occupa('zaino', 1)) return false
    this.monta(); this.S = S; this.voci = this.riempi(); this.i = 0; this.attiva = true; this.t = 0; this.quieto = 0; this.scelta.azzera(); this.versoL = 0; document.body.classList.add('nelloZaino'); this.box.classList.add('su'); this.scena.sopra = (r, dt) => this.disegna(r, dt); this.scrivi(); return true
  }
  /** subito: senza dissolvenza, quando si esce dal gioco o un'altra scena prende il posto. */
  chiudi(subito = false) {
    if (this.attiva) { this.attiva = false; this.scelta.azzera(); this.box.classList.remove('su'); document.body.classList.remove('nelloZaino'); vivo.lascia('zaino') }
    if (subito) { this.k = 0; if (this.scena.sopra) this.scena.sopra = null }
  }
  scrivi() {
    if (mostraArma(this, this.voci[this.i], ARMI)) { this.bGiu.hidden = true; return }
    const v = this.voci[this.i], C = CIBI[v.id]; this.bGiu.hidden = !v.o && !v.carne; if (v.o || v.carne) this.bGiu.innerHTML = `<span>Lascia</span>${this.segno?.('cambia') ?? ''}`; this.box.querySelector('.che b').textContent = C?.nome ?? v.nome ?? 'Si riparte'; this.box.querySelector('.che .r').innerHTML = v.carne ? `<span class="t">${String(v.carne.kg).replace('.', ',')} kg</span><span class="t">${stato(v.carne)}</span>` : v.modello ? Object.entries(tacche(v.modello)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `<span class="t">${ico('q-' + k)}${n}</span>`).join('') : C ? `${v.n > 1 ? `<span>×${v.n}</span>` : ''}<span class="f">${fulmini(C.forza)}</span>` : ''
    this.bSi.firstElementChild.textContent = v.roba ? 'Metto' : v.carne ? 'Tengo' : !C ? 'Vado' : v.id === 'thermos' ? 'Bevo' : 'Mangio'
  }
  gira(v) { this.i = (this.i + v + this.voci.length) % this.voci.length; this.quieto = 0; this.scrivi(); this.A.suono.nota(620, 0.06, 0.07) }
  comando({ che, giu }) {
    if (!this.attiva || !giu || this.t < 0.3) return; const ora = performance.now(); if (che === this.ultimo && ora - this.quando < 160) return; this.ultimo = che; this.quando = ora
    if (che === 'no') this.gira(1); else if (che === 'usa' || che === 'zaino') this.chiudi(); else if (che === 'cambia') { const v = this.voci[this.i]; if (!v.o && !v.carne) return; if (v.carne) { const L = this.fiato.v.carne, k = L.indexOf(v.carne); if (k >= 0) L.splice(k, 1); this.fiato.salva() } else this.roba().butta(v.o); this.voci = this.riempi(); this.i = Math.min(this.i, this.voci.length - 1); this.scrivi() } else if (che === 'si') { const v = this.voci[this.i]; this.chiudi(); if (v.arma) { const a = this.S.R.extra.azione; a.posaArmi(); a.armi.equipaggia(v.arma) } else if (v.roba) this.roba().chiedi(v); else if (CIBI[v.id]) this.mangia(v.id) }
  }
  passo(dt, m) {
    this.t += dt; if ((this.quieto += dt) > 25) return this.chiudi() // dimenticato aperto
    if (m?.leva) { const x = m.sterzo ?? 0, v = Math.abs(x) > 0.55 ? Math.sign(x) : 0; if (v !== this.versoL) { this.versoL = v; this.ripeti = 0.42; if (v) this.gira(v) } else if (v && (this.ripeti -= dt) < 0) { this.ripeti = 0.24; this.gira(v) } }
    const q = this.scelta.passo(m, dt); this.bSi.style.setProperty('--k', q.verso > 0 ? q.k.toFixed(2) : 0); this.bNo.style.setProperty('--k', q.verso < 0 ? q.k.toFixed(2) : 0); if (q.verso) this.quieto = 0
  }

  /** Sopra il fotogramma appena fatto, con la stessa scheda grafica: una tela in più non serve. */
  disegna(r, dt) {
    dt = Math.min(dt || 0.016, 0.05); this.k += ((this.attiva ? 1 : 0) - this.k) * (1 - Math.exp(-dt * (this.attiva ? 9 : 14))); if (!this.attiva && this.k < 0.02) { this.k = 0; this.scena.sopra = null; return }
    const { c, G } = this, w = innerWidth, h = innerHeight, alto = h > w, k = this.k, T = (this.orologio = (this.orologio ?? 0) + dt), v = this.voci[this.i]
    c.aspect = w / h; c.updateProjectionMatrix(); const t = Math.tan(15 * Math.PI / 180), D = alto ? (L * 0.6) / (t * c.aspect) : 0.33 / t
    // in piedi lo zaino sta sotto la merenda scelta, sopra i bottoni; sdraiato sta a destra
    const cx = alto ? 0 : -0.24 * t * D * c.aspect * 2, cy = alto ? -0.06 : 0.045; c.position.set(cx, cy + 0.2, D); c.lookAt(cx, cy, 0); this.buio.material.uniforms.k.value = k
    G.position.set(0, (1 - k) * -0.5 + (alto ? 0.02 : -0.02), (1 - k) * -0.2); G.rotation.set(-0.16 + 0.5 * (1 - k), 0.05 * Math.sin(T * 0.5), 0.012 * Math.sin(T * 0.7))
    this.pezzi.forEach((p, i) => {
      if (!p.id) return; const su = v?.da === i ? 1 : 0; p.k += (su - p.k) * (1 - Math.exp(-dt * 8)); const q = p.k, x = (i - (POSTI - 1) / 2) * PASSO, s = p.sta + (p.mostra - p.sta) * q, arco = Math.sin(Math.PI * q)
      p.G.position.set(x * (1 - q), Math.max(-0.153 + p.lungo * p.sta / 2, -0.172 + ALTO + 0.075 - p.lungo * p.sta / 2) * (1 - q) + 0.105 * q + 0.05 * arco, -0.054 * (1 - q) + 0.17 * q); p.G.scale.setScalar(s); p.G.rotation.set(0.12 * q, (i % 2 ? 0.2 : -0.16) * (1 - q) + q * 0.62 * Math.sin(T * 0.9), (0.03 * (i - 1.5)) * (1 - q) + 0.34 * q)
    })
    for (const [id, p] of this.cose) {
      p.k += ((v?.id === id ? 1 : 0) - p.k) * (1 - Math.exp(-dt * 8)); const q = p.k, [x, y, z] = p.posto, s = p.sta + (p.mostra - p.sta) * q, via = p.lunga ? Math.sin(Math.PI * q) * 0.12 : 0 // gli sci passano sopra il bordo, non attraverso la stoffa
      p.G.position.set(x * (1 - q), y * (1 - q) + 0.09 * q + via, z * (1 - q) + (p.lunga ? 0.2 : 0.21) * q); p.G.scale.setScalar(s); p.G.rotation.set(0.1 * q, (p.i % 2 ? 0.25 : -0.2) * (1 - q) * (p.lunga ? 0.3 : 1) + q * (p.lunga ? 0.9 : 0.75) * Math.sin(T * 0.9), p.lunga ? (p.i - 1.5) * -0.045 * (1 - q) - 0.3 * q : 0)
    }
    if(this.anteprima?.visible)this.anteprima.rotation.y=-Math.PI/2+.36*Math.sin(T*.94)
    if (this.scena.liscia) { r.shadowMap.needsUpdate = true; return this.scena.finitura.dritto(this.s, c, true) } // sul computer: con i suoi campioni, poi sopra il fotogramma
    const auto = r.autoClear; r.autoClear = false; r.clearDepth(); r.shadowMap.needsUpdate = true; r.render(this.s, c); r.autoClear = auto
  }
}
