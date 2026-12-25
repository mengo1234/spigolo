// Regia 3D: mondo, sciatori, camera, qualità adattiva.
import { corica, posaCaduta } from './caduta.js'
import { giraTrick, posaTrick } from './trick.js'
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

// Un filo di contrasto in più, ombre fredde e luci calde: meno "plastica".
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
  vec3 c=NeutralToneMapping(color); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(l),c,1.07)); c=mix(c,c*c*(3.-2.*c),.24);
  return c*mix(vec3(.965,.99,1.045),vec3(1.045,1.,.945),smoothstep(.12,.75,l)); }`)

export class Scena {
  constructor(tela) {
    this.r = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' })
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap
    this.r.toneMapping = THREE.CustomToneMapping; this.r.toneMappingExposure = 0.72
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

  /** Racines aperta: un'altra scena, con il suo cielo; lo sciatore ci si trasferisce. */
  libero(mondo, giro) {
    this.modo = 'libero'; this.salta = true; this.ap = mondo; this.giro = giro; this.d = giro.d; this.anima.gioco = true; this.maestro.gruppo.visible = false
    if (this.polvereAp?.scena !== mondo.scena) {
      this.polvereAp = new Polvere(mondo.scena); this.polvereAp.scena = mondo.scena; this.trAp = new Tracce(mondo.scena, mondo)
      this.farina = new Polvere(mondo.scena, 260, { durata: 1, peso: 2.8, attrito: 2.6, grande: 180, opaco: 0.78 }) // gli sbuffi grossi della neve fresca
    }
    mondo.scena.add(this.tu.gruppo); this.trAp.azzera(); this.c.near = 0.4; this.c.far = 32000; this.c.updateProjectionMatrix()
    mondo.prepara(giro.d.x, giro.d.z); this.r.compile(mondo.scena, this.c) // shader pronti prima di partire: niente scatti al primo rifugio
  }
  lascia() {
    if (this.tu.gruppo.parent === this.s) return
    this.s.add(this.tu.gruppo); this.c.near = 0.2; this.c.far = 6000; this.c.updateProjectionMatrix()
  }

  /** Prepara una pista. */
  pista(lezione, discesa) {
    this.lascia(); this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = lezione
    this.mondo.passoPorte = lezione.pista?.l
    this.anima.gioco = false; this.mondo.rifugiVeri = null; this.mondo.zona('alpi')
    this.mondo.prepara({ pendenza: lezione.pendenza, gobbe: lezione.molla ? 0.55 : 0, linea: lezione.pista?.a ? (s) => discesa.linea(s) : null, porte: lezione.porte })
    this.trTu.azzera(); this.trMa.azzera(); this.faseM = 0; this.spM = 0
    this.maestro.gruppo.visible = !!lezione.pista
  }
  /** Una pista del gioco: pendenze vere, rampe, porte, gettoni, arrivo. */
  gara(pista, discesa, profilo) {
    this.lascia(); this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = { pista: null }
    this.mondo.prepara({ profilo, salti: pista.salti, oggetti: pista.oggetti, fine: pista.lunga, impianti: pista.impianti })
    this.mondo.rifugiVeri = pista.zona ? pista.rifugi : null; this.mondo.zona(pista.zona ?? 'alpi'); this.anima.gioco = true; this.mondo.rotta = pista.rotta ?? null
    this.trTu.azzera(); this.trMa.azzera(); this.maestro.gruppo.visible = false
  }
  vaiCasa() { this.lascia(); this.modo = 'casa'; this.salta = true; this.mondo.rifugiVeri = null; this.mondo.zona('racines'); this.mondo.prepara({ pendenza: 13 }); this.trTu.azzera(); this.trMa.azzera(); this.maestro.gruppo.visible = false }
  vaiProfilo() { this.lascia(); this.modo = 'profilo'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.trTu.azzera(); this.trMa.azzera(); this.maestro.gruppo.visible = true }
  vaiConfronto(tua, spigolo) { this.lascia(); this.modo = 'confronto'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.trTu.azzera(); this.trMa.azzera(); this.tua = tua; this.spC = spigolo; this.maestro.gruppo.visible = true }

  evidenzia(parte, bene) { this.evid = { parte, bene, f: 1 } }

  /** posa: quella dello sciatore; v: velocità ecc. dalla fisica */
  passo(dt, posa) {
    this.t += dt; dt = Math.min(dt, 0.05)
    this.evid.f = Math.max(0, this.evid.f - dt / 2.6)
    this.tu.evidenzia(this.evid.parte, this.evid.f > 0 ? this.evid.f * (0.55 + 0.35 * Math.sin(this.t * 9)) : 0, this.evid.bene)
    if (this.modo === 'libero') {
      this.scorri(dt, posa); for (const p of [this.polvereAp, this.farina]) p.aggiorna(dt, innerHeight * this.scala, this.c.fov)
      this.ap.aggiorna(this.c, this.tu.gruppo.position, this.t)
      return this.disegna(dt)
    }
    if (this.modo === 'sci') this.scia(dt, posa); else this.fermo(dt, posa)
    this.polvere.aggiorna(dt, innerHeight * this.scala, this.c.fov)
    this.mondo.aggiorna(this.c, this.sVista, this.t)
    this.disegna(dt)
  }

  /** Sci libero: camera dietro le spalle che segue la rotta; in seggiovia guarda la salita. */
  scorri(dt, posa) {
    const d = this.d, M = this.ap, S = this.giro.salita
    if (S) {
      const i = S.imp, lx = i.uz, lz = -i.ux, [px, pz] = M.puntoFune(i, S.s), y = M.quotaFune(i, S.s), x = px + lx * 2.5 + lx * 0.28, z = pz + lz * 2.5 + lz * 0.28
      const seduto = { ...posaIdeale(0), piega: 98, bustoAvanti: 8, rotta: 0, spigolo: 0 }
      this.tu.applica(seduto); this.tu.gruppo.position.set(x, y - 3.42, z); this.tu.gruppo.rotation.set(0, Math.atan2(-i.ux, -i.uz), 0); this.tu.gruppo.updateMatrixWorld()
      // da davanti e di lato: ti vedi seduto, con la valle che si apre dietro
      this.inquadra(V(x + i.ux * 6.2 + lx * 4.6, y - 1.1, z + i.uz * 6.2 + lz * 4.6), V(x - i.ux * 1.5, y - 2.6, z - i.uz * 1.5), dt, 60, 0)
      this.yaw = Math.atan2(i.ux, -i.uz); this.trAp.ult = null
      return
    }
    const rot = d.rotta, x = d.x, z = d.z, suolo = M.altezza(x, z), quota = d.y ?? suolo
    const p = { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: 0, spazza: d.spazza ?? 0 }
    this.tu.applica(posaCaduta(posaTrick(p, posa, d.trick), d.caduta)); this.tu.colloca(x, z, M, rot, quota - (d.affondo ?? 0)); corica(this.tu.gruppo, d.caduta); giraTrick(this.tu.gruppo, d.trick) // nella neve fresca sci e scarponi spariscono sotto
    const piedi = this.tu.piedi.map((f) => f.getWorldPosition(V())), dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (!d.aria && !this.salta) this.trAp.aggiungi(piedi, dir, d.sbando, d.fresca)
    this.sbuffi(p, this.polvereAp, dt); if (!d.aria && d.fresca > 0.05) this.pesta(d, piedi, dir, dt, 1 - 0.55 * p.uovo)
    const q = d.aria ? 0 : (Math.abs(d.spigolo) / 60 * 0.35 + d.sbando + 0.04) * d.v / 12 + Math.abs(d.derapata ?? 0) * d.v / 8 * (1 - 0.7 * d.fresca), lato = -Math.sign(d.derapata || d.spigolo)
    for (let i = 0; i < 60 * dt * 11 * q + Math.random() - 0.5; i++) { const f = piedi[Math.random() < 0.7 ? (d.spigolo > 0 ? 0 : 1) : (d.spigolo > 0 ? 1 : 0)], a = (Math.random() - 0.75) * 0.9; this.polvereAp.lancia(f.x + dir.x * a, f.y + 0.05, f.z + dir.z * a, dir.x * d.v * 0.5 - dir.z * lato * (1.5 + 3.4 * Math.random()) + (Math.random() - 0.5), 0.8 + Math.random() * 2.2, dir.z * d.v * 0.5 + dir.x * lato * (1.5 + 3 * Math.random()), 0.12 + 0.13 * q) }
    if (this.salta) this.yaw = rot
    const vai = d.corsa ?? rot // frenando la camera guarda dove scivoli, e vedi gli sci di traverso
    this.yaw += Math.atan2(Math.sin(vai - this.yaw), Math.cos(vai - this.yaw)) * (1 - Math.exp(-dt * 3.4))
    const fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw), die = (this.verticale ? 5.6 : 4.9) - 0.6 * p.uovo, alt = (this.verticale ? 2.3 : 1.9) - 0.22 * p.uovo /* a uovo la camera si abbassa con te */
    const avanti = (M.altezza(x + fx * 14, z + fz * 14) - suolo) / 14
    this.pendio = this.salta || this.pendio === undefined ? avanti : this.pendio + (avanti - this.pendio) * (1 - Math.exp(-dt * 2.2))
    const fov = (this.verticale ? 60 : 46) + Math.max(0, d.v - 8) * 0.8 + (d.turbo ?? 0) * 12 // la pedana allarga il mondo
    if (Math.abs(fov - this.c.fov) > 0.05) { this.c.fov += (fov - this.c.fov) * (1 - Math.exp(-dt * 3)); this.c.updateProjectionMatrix() }
    const px = x - fx * die, pz = z - fz * die, m = limita(this.pendio, -0.6, 0.35)
    const pos = V(px, Math.max(quota - die * m * 0.62 + alt, M.altezza(px, pz) + 1.2), pz), mira = V(x + fx * 5, quota + 5 * m + (this.verticale ? 0.75 : 1.05), z + fz * 5)
    d.regia?.(pos, mira) // valanga e botti spostano la camera (giochi.js)
    this.inquadra(pos, mira, dt, 9, d.spigolo * -0.0016)
  }

  scia(dt, posa) {
    const d = this.d, x = centro(d.s) + d.x, z = -d.s, dc = (centro(d.s + 1) - centro(d.s - 1)) / 2, rot = d.rotta + Math.atan(dc)
    this.sVista = d.s
    const p = { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: d.rotta / Math.PI * 180, spazza: d.spazza ?? 0 }
    this.tu.applica(posaCaduta(posaTrick(p, posa, d.trick), d.caduta)); const suolo = this.mondo.altezza(x, z), quota = d.aria ? d.y : suolo; this.tu.colloca(x, z, this.mondo, rot, quota); corica(this.tu.gruppo, d.caduta); giraTrick(this.tu.gruppo, d.trick)
    this.sbuffi(p, this.polvere, dt)
    const piedi = this.tu.piedi.map((f) => f.getWorldPosition(V())), dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (!d.aria) this.trTu.aggiungi(piedi, dir, d.sbando)
    // Neve dagli spigoli: più sbandi, più ne alzi.
    const q = d.aria ? 0 : (Math.abs(d.spigolo) / 60 * 0.35 + d.sbando + 0.04) * d.v / 12 + Math.abs(d.derapata ?? 0) * d.v / 8, lato = -Math.sign(d.derapata || d.spigolo)
    for (let i = 0; i < 60 * dt * 11 * q + Math.random() - 0.5; i++) { const f = piedi[Math.random() < 0.7 ? (d.spigolo > 0 ? 0 : 1) : (d.spigolo > 0 ? 1 : 0)], a = (Math.random() - 0.75) * 0.9; this.polvere.lancia(f.x + dir.x * a, f.y + 0.05, f.z + dir.z * a, dir.x * d.v * 0.5 - dir.z * lato * (1.5 + 3.4 * Math.random()) + (Math.random() - 0.5), 0.8 + Math.random() * 2.2, dir.z * d.v * 0.5 + dir.x * lato * (1.5 + 3 * Math.random()), 0.12 + 0.13 * q) }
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
    const tan = Math.tan(this.gradi * Math.PI / 180), die = (this.verticale ? 5.4 : 4.7) - 0.6 * p.uovo, alt = (this.verticale ? 2.35 : 1.95) - 0.22 * p.uovo, r = rot * 0.45, y = quota
    // Più vai forte, più il mondo si allarga: la velocità si sente.
    const fov = (this.verticale ? 60 : 46) + Math.max(0, d.v - 8) * 0.8
    if (Math.abs(fov - this.c.fov) > 0.05) { this.c.fov += (fov - this.c.fov) * (1 - Math.exp(-dt * 3)); this.c.updateProjectionMatrix() }
    const px = x - Math.sin(r) * die, pz = z + Math.cos(r) * die
    const pos = V(px, Math.max(y + die * tan * 0.62 + alt, this.mondo.altezza(px, pz) + 1), pz), mira = V(x + Math.sin(r) * 5, y - 5 * tan + (this.verticale ? 0.75 : 1.05), z - Math.cos(r) * 5)
    this.inquadra(pos, mira, dt, 7, d.spigolo * -0.0016)
  }

  /** Il puntale che entra nella neve ne alza uno sbuffo. */
  sbuffi(p, polvere, dt) {
    for (const i of [0, 1]) {
      const forza = Math.max(p.spinge ?? 0, p.punta?.[i] ?? 0), q = this.tu.punti.punte?.[i]
      if (forza < 0.3 || !q || q.y > 0.09 || this.d.aria) continue
      const w = this.tu.gruppo.localToWorld(q.clone())
      for (let n = 0; n < 35 * dt * forza + Math.random() - 0.5; n++) polvere.lancia(w.x, w.y + 0.08, w.z, (Math.random() - 0.5) * 1.3, 0.5 + Math.random() * 1.1, (Math.random() - 0.5) * 1.3, 0.075)
    }
  }

  /** Neve fresca: gli scarponi la spaccano, si alza una nuvola pesante che resta dietro; in curva va fuori a muro. */
  pesta(d, piedi, dir, dt, alta) {
    const sp = Math.abs(d.spigolo) / 60, forza = d.fresca * limita((d.v - 1.5) / 8, 0, 1), fuori = Math.sign(d.spigolo)
    for (let i = 0; i < 85 * dt * forza * (1 + 1.6 * sp) * (0.4 + 0.6 * alta) + Math.random() - 0.5; i++) {
      const f = piedi[Math.random() < 0.5 ? 0 : 1], a = 0.15 + Math.random() * 1.1, x = f.x - dir.x * a, z = f.z - dir.z * a
      const lato = (Math.random() - 0.5) * 2.6 - fuori * sp * 4.5 * Math.random(), avanti = d.v * (0.45 + 0.3 * Math.random())
      this.farina.lancia(x, this.ap.altezza(x, z) + 0.06, z, dir.x * avanti - dir.z * lato, (0.25 + Math.random() * (0.9 + 2.4 * sp)) * alta, dir.z * avanti + dir.x * lato, 0.16 + 0.17 * forza + 0.15 * sp)
    }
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
    if (this.modo === 'libero' && !this.salta) { this.pos.lerp(pos, Math.min(1, f * 1.6)); this.mira.lerp(mira, Math.min(1, f * 2.2)) } else if (this.salta || this.modo !== 'sci') { this.pos.lerp(pos, f); this.mira.lerp(mira, f) } else { // in discesa il ritardo vale solo di lato, non lungo la pista
      this.pos.set(this.pos.x + (pos.x - this.pos.x) * f, this.pos.y + (pos.y - this.pos.y) * Math.min(1, f * 1.8), pos.z); this.mira.set(this.mira.x + (mira.x - this.mira.x) * Math.min(1, f * 1.5), this.mira.y + (mira.y - this.mira.y) * Math.min(1, f * 1.8), mira.z)
    }
    this.salta = false; this.c.position.copy(this.pos); this.c.up.set(Math.sin(-rollio), Math.cos(rollio), 0); this.c.lookAt(this.mira)
  }

  disegna(dt) {
    if (this.bagliore && this.modo !== 'libero') this.comp.render(); else this.r.render(this.modo === 'libero' ? this.ap.scena : this.s, this.c)
    // Qualità adattiva: la fluidità viene prima, perché il corpo deve comandare senza ritardo.
    this.media = this.media * 0.96 + dt * 1000 * 0.04
    if (this.bloccaQualita) return
    if (this.media > 21) { if (++this.lenti > 70) { this.lenti = -60; if (this.bagliore && this.scala <= 1.5) this.bagliore = false; else if (this.scala > 0.8) { this.scala = Math.max(0.8, this.scala * 0.85); this.dimensiona(); this.salta = false } } } else this.lenti = Math.max(-60, this.lenti - 1)
  }
}
