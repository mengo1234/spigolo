// Regia 3D: mondo, sciatori, camera, qualità adattiva.
import { corica, posaCaduta } from './caduta.js'
import { giraTrick, posaTrick } from './trick.js'
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { Finitura } from './finitura.js'
import { ASPETTO } from './aspetto.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { Mondo, centro, SOLE } from './mondo.js'
import { Effetti } from './effetti.js'
import { Tracce } from './tracce.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { Meteo, velo } from './meteo.js'
import { Sciatore, posaIdeale } from './sciatore.js'
import { preparazione } from './ombre.js'
import { limita } from './corpo.js'
import { equilibra } from './vita.js'
import { gira, guarda, lascia, raccorda } from './salita.js'
import { Anima } from './anima.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

import { casaTavola, inTavola, sciaTavola, togliTavola, vetrina } from './tavola-scena.js'
export class Scena {
  constructor(tela) {
    this.r = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' })
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap
    this.r.toneMapping = THREE.CustomToneMapping; this.r.toneMappingExposure = 0.76
    this.s = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(52, 1, 0.2, 6000)
    this.mondo = new Mondo(this.s, this.r)
    this.tu = new Sciatore('tu'); this.maestro = new Sciatore('maestro'); this.s.add(this.tu.gruppo, this.maestro.gruppo)
    this.fx = new Effetti(this.s, this.mondo, SOLE); this.meteo = new Meteo(this.s, SOLE, this.fx.sp, this.mondo, 220); this.trMa = new Tracce(this.s, this.mondo, SOLE, 420); this.velo = velo(); this.giu = 0; this.giuV = 0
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

  /** Racines aperta: un'altra scena, con il suo cielo; lo sciatore ci si trasferisce. */
  libero(mondo, giro) {
    this.modo = 'libero'; this.salta = true; this.ap = mondo; this.giro = giro; this.d = giro.d; this.anima.gioco = true; this.maestro.gruppo.visible = false
    if (this.scenaAp !== mondo.scena) {
      this.scenaAp = mondo.scena; const sole = mondo.volta.material.uniforms?.uSole?.value ?? V(-0.56, 0.47, 0.68).normalize()
      this.fxAp = new Effetti(mondo.scena, mondo, sole); mondo.spruzzi = this.fxAp.sp; this.trAp = this.fxAp.tr // main.js alza la matita da qui
      this.meteoAp = new Meteo(mondo.scena, sole, this.fxAp.sp, mondo)
    }
    mondo.scena.add(this.tu.gruppo); this.fxAp.salto(); this.c.near = 0.4; this.c.far = 70000; this.c.updateProjectionMatrix()
    mondo.prepara(giro.d.x, giro.d.z); this.r.compile(mondo.scena, this.c); preparazione.compila = (o) => this.r.compileAsync(o, this.c, mondo.scena) // shader pronti prima di partire: niente scatti al primo rifugio
  }
  lascia() {
    togliTavola(this)
    if (this.tu.gruppo.parent === this.s) return
    this.s.add(this.tu.gruppo); this.c.near = 0.2; this.c.far = 6000; this.c.updateProjectionMatrix()
  }

  /** Prepara una pista. */
  pista(lezione, discesa) {
    this.lascia(); this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = lezione
    this.mondo.passoPorte = lezione.pista?.l
    this.anima.gioco = false; this.mondo.rifugiVeri = null; this.mondo.zona('alpi')
    this.mondo.prepara({ pendenza: lezione.pendenza, gobbe: lezione.molla ? 0.55 : 0, linea: lezione.pista?.a ? (s) => discesa.linea(s) : null, porte: lezione.porte })
    this.pulisci(); this.faseM = 0; this.spM = 0
    this.maestro.gruppo.visible = !!lezione.pista
  }
  /** Una pista del gioco: pendenze vere, rampe, porte, gettoni, arrivo. */
  gara(pista, discesa, profilo) {
    this.lascia(); this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = { pista: null }
    this.mondo.prepara({ profilo, salti: pista.salti, oggetti: pista.oggetti, fine: pista.lunga, impianti: pista.impianti })
    this.mondo.rifugiVeri = pista.zona ? pista.rifugi : null; this.mondo.zona(pista.zona ?? 'alpi'); this.anima.gioco = true; this.mondo.rotta = pista.rotta ?? null
    this.pulisci(); this.maestro.gruppo.visible = false
  }
  vaiCasa() { this.lascia(); this.modo = 'casa'; this.salta = true; this.mondo.rifugiVeri = null; this.mondo.zona('racines'); this.mondo.prepara({ pendenza: 13 }); this.pulisci(); this.maestro.gruppo.visible = false }
  vaiProfilo() { this.lascia(); this.modo = 'profilo'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.pulisci(); this.maestro.gruppo.visible = true }
  vaiConfronto(tua, spigolo, solo = false) { this.solo = solo; this.lascia(); this.modo = 'confronto'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.pulisci(); this.tua = tua; this.spC = spigolo; this.maestro.gruppo.visible = !solo }

  /** Neve intatta e aria pulita: comincia un'altra pista. */
  pulisci() { this.fx.salto(); this.fx.tr.svuota(); this.trMa.svuota(); this.giu = this.giuV = 0 }

  evidenzia(parte, bene) { this.evid = { parte, bene, f: 1 } }

  /** posa: quella dello sciatore; v: velocità ecc. dalla fisica */
  passo(dt, posa) {
    this.t += dt; dt = Math.min(dt, 0.05)
    this.evid.f = Math.max(0, this.evid.f - dt / 2.6)
    this.tu.evidenzia(this.evid.parte, this.evid.f > 0 ? this.evid.f * (0.55 + 0.35 * Math.sin(this.t * 9)) : 0, this.evid.bene)
    if (this.modo === 'libero') {
      this.scorri(dt, posa); this.fxAp.sp.eroe.copy(this.tu.gruppo.position).y += 0.9; this.fxAp.sp.aggiorna(dt, this.c.position); this.meteoAp.aggiorna(dt, this.c, this.t)
      this.velo(this.giro.salita ? 0.2 : 0.3 + 0.7 * liscio(7, 23, this.d.v))
      this.ap.aggiorna(this.c, this.tu.gruppo.position, this.t)
      return this.disegna(dt)
    }
    if (this.modo === 'sci') this.scia(dt, posa); else this.fermo(dt, posa)
    this.fx.sp.eroe.copy(this.tu.gruppo.position).y += 0.9; this.fx.sp.aggiorna(dt, this.c.position); this.meteo.aggiorna(dt, this.c, this.t); this.velo(this.modo === 'sci' ? 0.3 + 0.7 * liscio(7, 23, this.d.v) : 0)
    this.mondo.aggiorna(this.c, this.sVista, this.t)
    this.disegna(dt)
  }

  /** Sci libero: camera dietro le spalle che segue la rotta; in seggiovia guarda la salita. */
  scorri(dt, posa) {
    const d = this.d, M = this.ap, S = this.giro.salita, Z = this.tu.zaino; if (!S) Z.sulleGinocchia?.(false) // sulla seggiola lo zaino si toglie dalle spalle e si tiene sulle ginocchia
    if (S && !S.sciando) {
      guarda(this, S, dt, posaIdeale); Z.sulleGinocchia?.(!S.via && S.imp.tipo !== 'cabinovia' && (S.t ?? 9) > 0.8, this.tu.gruppo, this.tu.atleta?.gambe); this.trAp.ult = null; this.saliva = true // la salita, la camera e il dondolio: src/salita.js
      this.libera?.applica(this.c, S.quadro === 'sedile' ? null : this.tu.gruppo.position.clone().setY(this.tu.gruppo.position.y + 0.8), (a, b) => M.altezza(a, b))
      return
    }
    if (this.saliva) lascia(M.impianti, this.tu, this); this.saliva = false; this.tu.gruppo.rotation.order = 'XYZ'
    const rot = d.rotta, x = d.x, z = d.z, suolo = M.altezza(x, z), quota = d.y ?? suolo
    const p = raccorda(this, S, { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: 0, spazza: d.spazza ?? 0 }, dt); equilibra(this, d, p, posa, dt) // src/vita.js
    const T = inTavola(this, d, p, posa, dt); if (!T) this.tu.applica(posaCaduta(posaTrick(p, posa, d.trick), d.caduta)) // src/tavola-scena.js
    this.tu.colloca(x, z, M, rot, quota - (d.affondo ?? 0)); if (!T) corica(this.tu.gruppo, d.caduta); giraTrick(this.tu.gruppo, d.trick) // nella neve fresca sci e scarponi spariscono sotto
    const piedi = this.tu.piedi.map((f) => f.getWorldPosition(V())), dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (!T) this.sbuffi(p, this.fxAp.sp, dt)
    if (this.salta) this.fxAp.salto(); else this.colpo(T ? sciaTavola(this.fxAp, dt, d, this.tu.gruppo.localToWorld(V()), dir, p.uovo) : this.fxAp.scia(dt, d, piedi, dir, p.uovo))
    if (this.salta) this.yaw = rot
    const vai = d.corsa ?? rot // frenando la camera guarda dove scivoli, e vedi gli sci di traverso
    this.yaw += Math.atan2(Math.sin(vai - this.yaw), Math.cos(vai - this.yaw)) * (1 - Math.exp(-dt * 3.4))
    const fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw), die = (this.verticale ? 5.6 : 4.9) - 0.6 * p.uovo - 0.45 * liscio(8, 23, d.v), alt = (this.verticale ? 2.3 : 1.9) - 0.22 * p.uovo - 0.28 * liscio(8, 23, d.v) /* a uovo e in velocità la camera si abbassa con te */
    const avanti = (M.altezza(x + fx * 14, z + fz * 14) - suolo) / 14
    this.pendio = this.salta || this.pendio === undefined ? avanti : this.pendio + (avanti - this.pendio) * (1 - Math.exp(-dt * 2.2))
    this.allarga(dt, d.v + (d.turbo ?? 0) * 12) // la spinta delle pedane allarga il mondo
    const giu = this.molleggia(dt)
    const px = x - fx * die, pz = z - fz * die, m = limita(this.pendio, -0.6, 0.35)
    const pos = V(px, Math.max(quota - die * m * 0.62 + alt, M.altezza(px, pz) + 1.2), pz), mira = V(x + fx * 5, quota + 5 * m + (this.verticale ? 0.75 : 1.05), z + fz * 5)
    gira(this, dt, pos, mira, x, z) // appena scesi dalla seggiovia
    d.regia?.(pos, mira) // valanga e botti spostano la camera (giochi.js)
    this.inquadra(pos, mira, dt, 9, d.spigolo * -0.0016 - (d.derapata ?? 0) * 0.018); this.scuoti(d, giu); this.libera?.applica(this.c, V(x, quota + 1.1, z), (a, b) => M.altezza(a, b)) // camera-libera.js
  }

  scia(dt, posa) {
    const d = this.d, x = centro(d.s) + d.x, z = -d.s, dc = (centro(d.s + 1) - centro(d.s - 1)) / 2, rot = d.rotta + Math.atan(dc)
    this.sVista = d.s
    const p = { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: d.rotta / Math.PI * 180, spazza: d.spazza ?? 0 }
    this.tu.applica(posaCaduta(posaTrick(p, posa, d.trick), d.caduta)); const suolo = this.mondo.altezza(x, z), quota = d.aria ? d.y : suolo; this.tu.colloca(x, z, this.mondo, rot, quota); corica(this.tu.gruppo, d.caduta); giraTrick(this.tu.gruppo, d.trick)
    this.sbuffi(p, this.fx.sp, dt)
    const piedi = this.tu.piedi.map((f) => f.getWorldPosition(V())), dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (this.salta) this.fx.salto(); else this.colpo(this.fx.scia(dt, d, piedi, dir, p.uovo))
    if (this.maestro.gruppo.visible) {
      const sm = d.s + 9.5 + d.v * 0.22, L = (s) => centro(s) + d.linea(s), k = 1.2
      const xm = L(sm), rm = Math.atan2(L(sm + k) - L(sm - k), 2 * k), curvat = (Math.atan2(L(sm + 2 * k) - L(sm), 2 * k) - Math.atan2(L(sm) - L(sm - 2 * k), 2 * k)) / (2 * k)
      const voluto = this.lez.pista?.a ? limita(Math.atan(d.v * d.v * curvat / 9.81) * 57.3 * 1.25, -56, 56) : 0
      this.spM += (voluto - this.spM) * (1 - Math.exp(-dt * 7))
      const fase = this.lez.molla ? 16 * Math.cos(sm * 0.2992) * -1 : -8 * Math.exp(-((this.spM / 12) ** 2))
      this.maestro.applica({ ...posaIdeale(this.spM, fase), rotta: (rm - Math.atan(dc)) * 57.3 }); this.maestro.colloca(xm, -sm, this.mondo, rm)
      const pm = this.maestro.piedi.map((f) => f.getWorldPosition(V())), dm = V(Math.sin(rm), 0, -Math.cos(rm)); this.trMa.aggiungi(pm, dm, { largo: 0, fresca: 0, spigolo: this.spM / 55, botta: 0 })
      const w = Math.abs(this.spM) / 60 * d.v / 13, lm = Math.sign(this.spM)
      for (let i = 0; i < 60 * dt * 5 * w + Math.random() - 0.5; i++) { const f = pm[this.spM > 0 ? 0 : 1], grosso = Math.random() < 0.2; this.fx.sp.lancia(f.x, f.y + 0.05, f.z, dm.x * d.v * 0.45 + dm.z * lm * 2.5 * Math.random(), 0.6 + Math.random() * 1.6, dm.z * d.v * 0.45 - dm.x * lm * 2.5 * Math.random(), grosso ? 0.13 : 0.035, grosso ? NUVOLA : GRANELLO, f.y - 0.05) }
    }
    // Camera: dietro e sopra, guarda dove vai.
    this.gradi += (d.gradi - this.gradi) * (1 - Math.exp(-dt * 3))
    const tan = Math.tan(this.gradi * Math.PI / 180), die = (this.verticale ? 5.4 : 4.7) - 0.6 * p.uovo, alt = (this.verticale ? 2.35 : 1.95) - 0.22 * p.uovo, r = rot * 0.45, y = quota
    // Più vai forte, più il mondo si allarga: la velocità si sente.
    this.allarga(dt, d.v)
    const giu = this.molleggia(dt)
    const px = x - Math.sin(r) * die, pz = z + Math.cos(r) * die
    const pos = V(px, Math.max(y + die * tan * 0.62 + alt, this.mondo.altezza(px, pz) + 1), pz), mira = V(x + Math.sin(r) * 5, y - 5 * tan + (this.verticale ? 0.75 : 1.05), z - Math.cos(r) * 5)
    this.inquadra(pos, mira, dt, 7, d.spigolo * -0.0016 - (d.derapata ?? 0) * 0.018); this.scuoti(d, giu)
  }

  /** Più vai forte, più il mondo si allarga: la velocità si sente. */
  allarga(dt, v) {
    const fov = (this.verticale ? 60 : 46) + Math.max(0, v - 7) * 0.85
    if (Math.abs(fov - this.c.fov) > 0.05) { this.c.fov += (fov - this.c.fov) * (1 - Math.exp(-dt * 3)); this.c.updateProjectionMatrix() }
  }
  /** All'atterraggio la camera cede sulle ginocchia insieme a te. */
  colpo(forza) { if (forza) this.giuV -= 1.9 * forza }
  molleggia(dt) { this.giuV += (-140 * this.giu - 15 * this.giuV) * dt; return (this.giu += this.giuV * dt) }
  /** Il fondo che passa sotto gli sci arriva alla camera: poco sul battuto, di più se raschi o sei nella fresca. */
  scuoti(d, giu) {
    const q = d.aria || d.caduta ? 0 : liscio(8, 24, d.v) * (0.011 + 0.022 * (d.sbando ?? 0) + 0.02 * Math.abs(d.derapata ?? 0) + 0.012 * (d.fresca ?? 0)), t = this.t, p = this.c.position
    p.y += giu + q * (0.6 * Math.sin(t * 71) + 0.4 * Math.sin(t * 43 + 1.7)); p.x += q * 0.6 * Math.sin(t * 57 + 0.6); p.z += q * 0.6 * Math.sin(t * 49 + 2.2)
  }

  /** Il puntale che entra nella neve ne alza uno sbuffo. */
  sbuffi(p, polvere, dt) {
    for (const i of [0, 1]) {
      const forza = Math.max(p.spinge ?? 0, p.punta?.[i] ?? 0), q = this.tu.punti.punte?.[i]
      if (forza < 0.3 || !q || q.y > 0.09 || this.d.aria) continue
      const w = this.tu.gruppo.localToWorld(q.clone())
      for (let n = 0; n < 45 * dt * forza + Math.random() - 0.5; n++) polvere.lancia(w.x, w.y + 0.08, w.z, (Math.random() - 0.5) * 1.3, 0.5 + Math.random() * 1.1, (Math.random() - 0.5) * 1.3, 0.028, GRANELLO, w.y - 0.05)
    }
  }

  fermo(dt, posa) {
    const s = this.casa, x = centro(s), z = -s; this.sVista = s
    const lato = this.verticale
    if (this.modo === 'casa') {
      const r = { ...posaIdeale(26 * Math.sin(this.t * 0.55)), rotta: 0 }; r.piega += 3 * Math.sin(this.t * 1.3)
      if (!casaTavola(this, r)) this.tu.applica(r); this.tu.colloca(x, z, this.mondo, 0)
      if (document.body.dataset.schermo === 'scelta') return vetrina(this, x, z, dt)
      const a = -0.62 + 0.13 * Math.sin(this.t * 0.11), libera = !document.body.classList.contains('aScuola'), D = lato ? (libera ? 4.1 : 4.6) : 4.3, y = this.mondo.altezza(x, z) // libera: la copertina, con l'omino fra il logo e il pulsante
      this.inquadra(V(x + Math.sin(a) * D, y + (lato ? 1.45 : 1.55), z + Math.cos(a) * D), lato ? V(x + 0.1, y + (libera ? 1.02 : -0.55), z) : V(x - 1.5, y + 0.62, z - 0.6), dt, 3, 0)
    } else if (this.modo === 'profilo') {
      this.tu.applica({ ...posa, spigolo: 0, rotta: 0 }); this.tu.colloca(x, z, this.mondo, 0)
      this.maestro.applica(posaIdeale(0)); this.maestro.colloca(x, z - 2.1, this.mondo, 0)
      const y = this.mondo.altezza(x, z), D = lato ? 6.6 : 5
      this.inquadra(V(x - D, y + 1.0, z - 1.05), V(x, y + (lato ? 0.4 : 1.15), z - 1.05), dt, 3, 0)
    } else {
      this.tu.applica({ ...this.tua, spigolo: this.spC, rotta: 0 }); this.tu.colloca(x + (this.solo ? 0 : 0.95), z, this.mondo, 0)
      this.maestro.applica(posaIdeale(this.spC)); this.maestro.colloca(x - 0.95, z, this.mondo, 0)
      const a = Math.PI + 0.5 * Math.sin(this.t * 0.35), D = (lato ? 8.2 : 5.6) * (this.solo ? 0.62 : 1), y = this.mondo.altezza(x, z)
      this.inquadra(V(x + Math.sin(a) * D, y + 0.9 , z + Math.cos(a) * D), V(x, y + (lato ? (this.solo ? -0.75 : -1.6) : 0.6), z), dt, 3, 0)
      if (!lato) this.c.setViewOffset(innerWidth, innerHeight, innerWidth * 0.17, 0, innerWidth, innerHeight)
    }
  }

  inquadra(pos, mira, dt, k, rollio) {
    if (this.modo !== 'confronto' && this.c.view?.enabled) this.c.clearViewOffset()
    const f = this.salta ? 1 : 1 - Math.exp(-dt * k)
    if (this.modo === 'libero' && !this.salta) { this.pos.lerp(pos, Math.min(1, f * 1.6)); this.mira.lerp(mira, Math.min(1, f * 2.2)) } else if (this.salta || this.modo !== 'sci') { this.pos.lerp(pos, f); this.mira.lerp(mira, f) } else { // in discesa il ritardo vale solo di lato, non lungo la pista
      this.pos.set(this.pos.x + (pos.x - this.pos.x) * f, this.pos.y + (pos.y - this.pos.y) * Math.min(1, f * 1.8), pos.z); this.mira.set(this.mira.x + (mira.x - this.mira.x) * Math.min(1, f * 1.5), this.mira.y + (mira.y - this.mira.y) * Math.min(1, f * 1.8), mira.z)
    }
    this.salta = false; this.c.position.copy(this.pos); this.c.up.set(Math.sin(-rollio), Math.cos(rollio), 0); this.c.lookAt(this.mira)
  }

  /** Una foto: il mondo aperto con la luce comune (src/luce.js), la Scuola con la sua di sempre. */
  ritrae() {
    const fuori = this.modo === 'libero', r = this.r, L = LUCE; L.uInsieme.value = L.uPresa.value.x = fuori ? 1 : 0
    if (fuori) { r.toneMappingExposure = this.ap.cielo.esposizione; r.getDrawingBufferSize(L.uSchermo.value); L.uPixel.value = Math.min(1.6, Math.max(0.25, 1400 / (this.c.projectionMatrix.elements[5] * L.uSchermo.value.y))) } else r.toneMappingExposure = 0.76
    if (fuori && ASPETTO.passate) { const F = (this.finitura ??= new Finitura(r)), su = this.giro?.salita && this.tu.gruppo.visible; F.fuoco = su ? Math.max(2, this.c.position.distanceTo(this.tu.gruppo.position)) : 0; F.ritrae(this.ap.scena, this.c) } // sfondo sfocato solo in seggiovia
    else if (this.bagliore && !fuori) this.comp.render(); else r.render(fuori ? this.ap.scena : this.s, this.c)
  }

  disegna(dt) {
    this.ritrae()
    this.dopo?.() // la dissolvenza della salita copia il fotogramma appena disegnato
    // Qualità adattiva: la fluidità viene prima, perché il corpo deve comandare senza ritardo.
    this.media = this.media * 0.96 + dt * 1000 * 0.04
    if (this.bloccaQualita) return
    if (this.media > 21) { if (++this.lenti > 70) { this.lenti = -60; if (this.bagliore && this.scala <= 1.5) this.bagliore = false; else if (this.scala > 0.8) { this.scala = Math.max(0.8, this.scala * 0.85); const f = this.c.fov; this.dimensiona(); this.salta = false; this.c.fov = f; this.c.updateProjectionMatrix(); this.r.render(this.modo === 'libero' ? this.ap.scena : this.s, this.c) /* cambiando misura il quadro si svuota: senza ridisegnare lampeggia */ } } } else this.lenti = Math.max(-60, this.lenti - 1)
  }
}
