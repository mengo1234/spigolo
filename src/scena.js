// Regia 3D: mondo, sciatori, camera, qualità adattiva.
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { Mondo, Polvere, Tracce, centro } from './mondo.js'
import { Sciatore, posaIdeale } from './sciatore.js'
import { limita } from './corpo.js'
import { Anima } from './anima.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export class Scena {
  constructor(tela) {
    this.r = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' })
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 0.72
    this.s = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(52, 1, 0.2, 6000)
    this.mondo = new Mondo(this.s, this.r)
    this.tu = new Sciatore('tu'); this.maestro = new Sciatore('maestro'); this.s.add(this.tu.gruppo, this.maestro.gruppo)
    this.polvere = new Polvere(this.s); this.trTu = new Tracce(this.s, this.mondo); this.trMa = new Tracce(this.s, this.mondo)
    this.modo = 'casa'; this.t = 0; this.scala = Math.min(devicePixelRatio, 1.6); this.bagliore = false; // il bagliore rubava la scheda grafica al riconoscimento del corpo
    this.lenti = 0; this.media = 16
    this.pos = V(); this.mira = V(); this.gradi = 13; this.anima = new Anima(); this.salta = true; this.casa = 210; this.evid = { parte: null, f: 0 }
    this.comp = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }))
    this.comp.addPass(new RenderPass(this.s, this.c)); this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.7, 1.0); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass())
    this.dimensiona(); addEventListener('resize', () => this.dimensiona())
  }

  dimensiona() {
    const w = innerWidth, h = innerHeight
    this.r.setPixelRatio(this.scala); this.r.setSize(w, h, false); this.comp.setPixelRatio(this.scala); this.comp.setSize(w, h); this.bloom.setSize(w * this.scala / 3, h * this.scala / 3)
    this.c.aspect = w / h; this.verticale = h > w; this.c.fov = this.verticale ? 62 : 48; this.c.updateProjectionMatrix(); this.salta = true
  }

  /** Prepara una pista. */
  pista(lezione, discesa) {
    this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = lezione
    this.mondo.passoPorte = lezione.pista?.l
    this.anima.gioco = false; this.mondo.rifugiVeri = null; this.mondo.zona('alpi')
    this.mondo.prepara({ pendenza: lezione.pendenza, gobbe: lezione.molla ? 0.55 : 0, linea: lezione.pista?.a ? (s) => discesa.linea(s) : null, porte: lezione.porte })
    this.trTu.azzera(); this.trMa.azzera(); this.faseM = 0; this.spM = 0
    this.maestro.gruppo.visible = !!lezione.pista
  }
  /** Una pista del gioco: pendenze vere, rampe, porte, gettoni, arrivo. */
  gara(pista, discesa, profilo) {
    this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = { pista: null }
    this.mondo.prepara({ profilo, salti: pista.salti, oggetti: pista.oggetti, fine: pista.lunga, impianti: pista.impianti })
    this.mondo.rifugiVeri = pista.zona ? pista.rifugi : null; this.mondo.zona(pista.zona ?? 'alpi'); this.anima.gioco = true; this.mondo.rotta = pista.rotta ?? null
    this.trTu.azzera(); this.trMa.azzera(); this.maestro.gruppo.visible = false
  }
  vaiCasa() { this.modo = 'casa'; this.salta = true; this.mondo.rifugiVeri = null; this.mondo.zona('racines'); this.mondo.prepara({ pendenza: 13 }); this.trTu.azzera(); this.trMa.azzera(); this.maestro.gruppo.visible = false }
  vaiProfilo() { this.modo = 'profilo'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.trTu.azzera(); this.trMa.azzera(); this.maestro.gruppo.visible = true }
  vaiConfronto(tua, spigolo) { this.modo = 'confronto'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.trTu.azzera(); this.trMa.azzera(); this.tua = tua; this.spC = spigolo; this.maestro.gruppo.visible = true }

  evidenzia(parte, bene) { this.evid = { parte, bene, f: 1 } }

  /** posa: quella dello sciatore; v: velocità ecc. dalla fisica */
  passo(dt, posa) {
    this.t += dt; dt = Math.min(dt, 0.05)
    this.evid.f = Math.max(0, this.evid.f - dt / 2.6)
    this.tu.evidenzia(this.evid.parte, this.evid.f > 0 ? this.evid.f * (0.55 + 0.35 * Math.sin(this.t * 9)) : 0, this.evid.bene)
    if (this.modo === 'sci') this.scia(dt, posa); else this.fermo(dt, posa)
    this.polvere.aggiorna(dt, innerHeight * this.scala, this.c.fov)
    this.mondo.aggiorna(this.c, this.sVista, this.t)
    this.disegna(dt)
  }

  scia(dt, posa) {
    const d = this.d, x = centro(d.s) + d.x, z = -d.s, dc = (centro(d.s + 1) - centro(d.s - 1)) / 2, rot = d.rotta + Math.atan(dc)
    this.sVista = d.s
    const p = { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: d.rotta / Math.PI * 180 }
    this.tu.applica(p); const suolo = this.mondo.altezza(x, z), quota = d.aria ? d.y : suolo; this.tu.colloca(x, z, this.mondo, rot, quota)
    const piedi = this.tu.piedi.map((f) => f.getWorldPosition(V())), dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (!d.aria) this.trTu.aggiungi(piedi, dir, d.sbando)
    // Neve dagli spigoli: più sbandi, più ne alzi.
    const q = d.aria ? 0 : (Math.abs(d.spigolo) / 60 * 0.35 + d.sbando + 0.04) * d.v / 12, lato = -Math.sign(d.spigolo)
    for (let i = 0; i < 60 * dt * 7 * q + Math.random() - 0.5; i++) { const f = piedi[Math.random() < 0.7 ? (d.spigolo > 0 ? 0 : 1) : (d.spigolo > 0 ? 1 : 0)], a = (Math.random() - 0.75) * 0.9; this.polvere.lancia(f.x + dir.x * a, f.y + 0.05, f.z + dir.z * a, dir.x * d.v * 0.5 - dir.z * lato * (1.5 + 3.4 * Math.random()) + (Math.random() - 0.5), 0.8 + Math.random() * 2.2, dir.z * d.v * 0.5 + dir.x * lato * (1.5 + 3 * Math.random()), 0.15 + 0.16 * q) }
    if (this.maestro.gruppo.visible) {
      const sm = d.s + 9.5 + d.v * 0.22, L = (s) => centro(s) + d.linea(s), k = 1.2
      const xm = L(sm), rm = Math.atan2(L(sm + k) - L(sm - k), 2 * k), curvat = (Math.atan2(L(sm + 2 * k) - L(sm), 2 * k) - Math.atan2(L(sm) - L(sm - 2 * k), 2 * k)) / (2 * k)
      const voluto = this.lez.pista?.a ? limita(Math.atan(d.v * d.v * curvat / 9.81) * 57.3 * 1.25, -56, 56) : 0
      this.spM += (voluto - this.spM) * (1 - Math.exp(-dt * 7))
      const fase = this.lez.molla ? 16 * Math.cos(sm * 0.2992) * -1 : -8 * Math.exp(-((this.spM / 12) ** 2))
      this.maestro.applica({ ...posaIdeale(this.spM, fase), rotta: (rm - Math.atan(dc)) * 57.3 }); this.maestro.colloca(xm, -sm, this.mondo, rm)
      const pm = this.maestro.piedi.map((f) => f.getWorldPosition(V())), dm = V(Math.sin(rm), 0, -Math.cos(rm)); this.trMa.aggiungi(pm, dm, 0)
      const w = Math.abs(this.spM) / 60 * d.v / 13; for (let i = 0; i < 60 * dt * 3 * w + Math.random() - 0.5; i++) { const f = pm[this.spM > 0 ? 0 : 1]; this.polvere.lancia(f.x, f.y + 0.05, f.z, dm.x * d.v * 0.4 + dm.z * Math.sign(this.spM) * 2 * Math.random(), 0.6 + Math.random() * 1.4, dm.z * d.v * 0.4 - dm.x * Math.sign(this.spM) * 2 * Math.random(), 0.13) }
    }
    // Camera: dietro e sopra, guarda dove vai.
    this.gradi += (d.gradi - this.gradi) * (1 - Math.exp(-dt * 3))
    const tan = Math.tan(this.gradi * Math.PI / 180), die = this.verticale ? 5.4 : 4.7, alt = this.verticale ? 2.35 : 1.95, r = rot * 0.45, y = quota
    // Più vai forte, più il mondo si allarga: la velocità si sente.
    const fov = (this.verticale ? 60 : 46) + Math.max(0, d.v - 8) * 0.8
    if (Math.abs(fov - this.c.fov) > 0.05) { this.c.fov += (fov - this.c.fov) * (1 - Math.exp(-dt * 3)); this.c.updateProjectionMatrix() }
    const px = x - Math.sin(r) * die, pz = z + Math.cos(r) * die
    const pos = V(px, Math.max(y + die * tan * 0.62 + alt, this.mondo.altezza(px, pz) + 1), pz), mira = V(x + Math.sin(r) * 5, y - 5 * tan + (this.verticale ? 0.75 : 1.05), z - Math.cos(r) * 5)
    this.inquadra(pos, mira, dt, 7, d.spigolo * -0.0016)
  }

  fermo(dt, posa) {
    const s = this.casa, x = centro(s), z = -s; this.sVista = s
    const lato = this.verticale
    if (this.modo === 'casa') {
      const r = { ...posaIdeale(26 * Math.sin(this.t * 0.55)), rotta: 0 }; r.piega += 3 * Math.sin(this.t * 1.3)
      this.tu.applica(r); this.tu.colloca(x, z, this.mondo, 0)
      const a = -0.62 + 0.13 * Math.sin(this.t * 0.11), D = lato ? 4.6 : 4.3, y = this.mondo.altezza(x, z)
      this.inquadra(V(x + Math.sin(a) * D, y + (lato ? 1.45 : 1.55), z + Math.cos(a) * D), lato ? V(x + 0.1, y - 0.55, z) : V(x - 1.5, y + 0.62, z - 0.6), dt, 3, 0)
    } else if (this.modo === 'profilo') {
      this.tu.applica({ ...posa, spigolo: 0, rotta: 0 }); this.tu.colloca(x, z, this.mondo, 0)
      this.maestro.applica(posaIdeale(0)); this.maestro.colloca(x, z - 2.1, this.mondo, 0)
      const y = this.mondo.altezza(x, z), D = lato ? 6.6 : 5
      this.inquadra(V(x - D, y + 1.0, z - 1.05), V(x, y + (lato ? 0.4 : 1.15), z - 1.05), dt, 3, 0)
    } else {
      this.tu.applica({ ...this.tua, spigolo: this.spC, rotta: 0 }); this.tu.colloca(x + 0.95, z, this.mondo, 0)
      this.maestro.applica(posaIdeale(this.spC)); this.maestro.colloca(x - 0.95, z, this.mondo, 0)
      const a = Math.PI + 0.5 * Math.sin(this.t * 0.35), D = lato ? 8.2 : 5.6, y = this.mondo.altezza(x, z)
      this.inquadra(V(x + Math.sin(a) * D, y + 0.9 , z + Math.cos(a) * D), V(x, y + (lato ? -1.6 : 0.6), z), dt, 3, 0)
      if (!lato) this.c.setViewOffset(innerWidth, innerHeight, innerWidth * 0.17, 0, innerWidth, innerHeight)
    }
  }

  inquadra(pos, mira, dt, k, rollio) {
    if (this.modo !== 'confronto' && this.c.view?.enabled) this.c.clearViewOffset()
    const f = this.salta ? 1 : 1 - Math.exp(-dt * k)
    if (this.salta || this.modo !== 'sci') { this.pos.lerp(pos, f); this.mira.lerp(mira, f) } else { // in discesa il ritardo vale solo di lato, non lungo la pista
      this.pos.set(this.pos.x + (pos.x - this.pos.x) * f, this.pos.y + (pos.y - this.pos.y) * Math.min(1, f * 1.8), pos.z); this.mira.set(this.mira.x + (mira.x - this.mira.x) * Math.min(1, f * 1.5), this.mira.y + (mira.y - this.mira.y) * Math.min(1, f * 1.8), mira.z)
    }
    this.salta = false; this.c.position.copy(this.pos); this.c.up.set(Math.sin(-rollio), Math.cos(rollio), 0); this.c.lookAt(this.mira)
  }

  disegna(dt) {
    if (this.bagliore) this.comp.render(); else this.r.render(this.s, this.c)
    // Qualità adattiva: la fluidità viene prima, perché il corpo deve comandare senza ritardo.
    this.media = this.media * 0.96 + dt * 1000 * 0.04
    if (this.bloccaQualita) return
    if (this.media > 21) { if (++this.lenti > 70) { this.lenti = -60; if (this.bagliore && this.scala <= 1.5) this.bagliore = false; else if (this.scala > 0.8) { this.scala = Math.max(0.8, this.scala * 0.85); this.dimensiona(); this.salta = false } } } else this.lenti = Math.max(-60, this.lenti - 1)
  }
}
