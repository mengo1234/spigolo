// L'aereo, il pacco e chi va a prenderlo, visti: legge aereo-evento.js e non decide niente. Quello che sta lontano o non c'è non si disegna e non si calcola.
import * as THREE from 'three'
import * as F from './aereo-forme.js'
import { maglia, scegli } from './aereo-materia.js'
import { senzaPiede } from './luce.js'
import { AZIONI, B } from './movimenti.js'
import { liscio } from './aereo-volo.js'
import { orlo } from './montagna-neve.js'
const { PI, sin, cos, min, max, hypot, exp } = Math, LONTANO = 2300, SU = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion()

export class ScenaAereo {
  constructor({ scena, M, quota, polvere, neve = null }) { Object.assign(this, { scena, M, quota, polvere, neve, t: 0 }) }
  maglia(g, ombra) { return maglia(g, ombra) }

  // ───────── L'aereo
  crea() {
    const n = this.nave = new THREE.Group(); n.name = 'aereo-montagna'; n.rotation.order = 'YXZ'; n.userData.inAria = true; const corpo = this.fusto = this.maglia(F.aereo(1)); corpo.castShadow = false; const vetro = new THREE.Mesh(F.vetri(), new THREE.MeshStandardMaterial({ color: '#31505c', roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); senzaPiede(vetro); this.elica = F.elica(); this.pale = this.maglia(F.pale(), false); this.elica.add(this.pale); this.ali = [-1, 1].map((l) => { const m = this.maglia(F.alettone(), false); m.position.set(l * 4.35, 1.315, -0.40); m.rotation.z = l * 0.035; return m })
    this.coda = this.maglia(F.equilibratore(), false); this.coda.position.set(0, 0.515, -5.16); this.timone = this.maglia(F.timone(), false); this.timone.position.set(0, 1.12, -5.20); this.mosso = [0, 0, 0]; n.add(corpo, ...this.ali, this.coda, this.timone, vetro, this.elica)
    const tondo = F.alone(); this.luci = [['#ff3020', -6.2], ['#30ff70', 6.2]].map(([c, x]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tondo, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(-x, 1.42, 0.55); s.scale.setScalar(0.6); n.add(s); return s })
    this.ombra = new F.Steso(16, 8, F.sagoma, { opaco: 0.4 }); this.scena.add(n, this.ombra.m)
  }
  volo(E, camera) {
    if (!E.vola) { if (this.nave) this.nave.visible = this.ombra.m.visible = false; return } if (!this.nave) this.crea()
    const a = E.volo, n = this.nave, D = hypot(a.x - camera.position.x, a.z - camera.position.z); n.visible = D < LONTANO; if (!n.visible) { this.ombra.m.visible = false; return }
    scegli(this.fusto, F.aereo, hypot(D, a.y - camera.position.y), [55, 190]); const t = this.t; const su = this.aria = a.terra === undefined ? 1 : (this.aria ?? 1) + ((a.terra ? 0 : 1) - (this.aria ?? 1)) * 0.08, trema = (1 - su) * 0.006 * (a.gas ?? 0), basso = a.terra === undefined ? 1 : liscio(0, 25, a.y - this.M.grezza(a.x, a.z)); n.position.set(a.x, a.y + basso * (0.18 * sin(t * 0.9) + 0.07 * sin(t * 2.7)) + trema * sin(t * 61), a.z); n.rotation.set(-a.becco - 0.035 * basso + 0.008 * sin(t * 1.7) * su, a.muso + 0.01 * sin(t * 0.7) * su, a.rollio + su * (0.022 * sin(t * 1.13) + 0.012 * sin(t * 2.9)) + trema * sin(t * 53)); this.elica.rotation.z = (this.elica.rotation.z + (this.t - (this.te ?? this.t)) * (this.va = (this.va ?? 47) + (14 + 33 * (a.gas ?? 1) - (this.va ?? 47)) * 0.05)) % (2 * PI); this.te = this.t; scegli(this.pale, F.pale, 0, []); this.pale.visible = this.va < 34; this.elica.userData.disco.material.opacity = 0.25 + 0.75 * liscio(16, 36, this.va) // l'aria mossa: mai fermo del tutto
    // chi pilota lavora di comandi: alettoni contro il rollio, equilibratore sul becco, timone in virata, e tutto trema un po'
    const C = this.mosso, dr = (a.rollio - (this.rollio0 ?? a.rollio)) * 24, dm = Math.atan2(sin(a.muso - (this.muso0 ?? a.muso)), cos(a.muso - (this.muso0 ?? a.muso))) * 30, q = [dr + 0.06 * sin(t * 2.9 + 1), a.becco * 1.2 + 0.05 * sin(t * 1.7), dm + 0.04 * sin(t * 1.3)]; this.rollio0 = a.rollio; this.muso0 = a.muso; for (let i = 0; i < 3; i++) C[i] += (max(-0.42, min(0.42, q[i])) - C[i]) * 0.12
    this.ali[0].rotation.x = C[0]; this.ali[1].rotation.x = -C[0]; this.coda.rotation.x = C[1]; this.timone.rotation.y = C[2]
    const lampo = t * 0.9 % 1 < 0.1; for (const l of this.luci) l.material.opacity = lampo ? 1 : 0.25
    // da lontano è un po' più grande del vero, come il telo: a duecento metri un'ala di dodici sarebbe un puntino. Accanto e a terra è giusta
    n.scale.setScalar(1 + 0.6 * liscio(110, 260, hypot(D, a.y - camera.position.y)) * basso); const faro = this.faro ??= (() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.luci[0].material.map, color: '#fff4d8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(0, 0.9, 3.2); n.add(s); return s })(), verso = ((camera.position.x - a.x) * sin(a.muso) + (camera.position.z - a.z) * cos(a.muso)) / (D || 1); faro.material.opacity = 0.9 * liscio(0.45, 0.95, verso) * liscio(60, 160, D); faro.visible = faro.material.opacity > 0.01; faro.scale.setScalar(1.6 + D / 130)
    this.suNeve(a, camera)
  }
  /** Basso e dentro la carta delle ombre vicine l'ombra è quella vera, con ali, eliche e sci; fuori resta la sagoma stesa. In volo alto non serve pagarla. */
  ombraVera(a) {
    const L = this.M.sole, c = L?.shadow?.camera, q = L?.target?.position; let si = false
    if (c && L.castShadow && a.terra !== undefined) { const h = a.y - this.M.grezza(a.x, a.z), S = this.M.cielo?.sole, giu = S ? h * hypot(S.x, S.z) / max(0.15, S.y) : 0; si = h < 12 && hypot(a.x - q.x, a.z - q.z) + giu < c.right - (this.vera ? 7 : 9) }
    if (si !== !!this.vera) { this.vera = si; for (const m of [this.fusto, this.pale, ...this.ali, this.coda, this.timone]) m.castShadow = si } return si
  }
  /** L'ombra corre sulla neve dove la mette il sole vero; col cielo coperto non c'è. */
  suNeve(a, camera) {
    const vera = this.ombraVera(a), o = this.ombra, C = this.M.cielo, S = C?.sole, forza = S ? (1 - (C.T?.grigio ?? 0)) * liscio(0.10, 0.28, S.y) * (1 - (C.notte ?? 0)) : 0; let x = a.x, z = a.z; if (vera || forza < 0.03) { o.m.visible = false; return }
    for (let i = 0; i < 4; i++) { const h = min(420, max(0, (a.y - this.M.grezza(x, z)) / S.y)); x = a.x - S.x * h; z = a.z - S.z * h } const D = hypot(x - camera.position.x, z - camera.position.z); o.m.visible = D < 620; this.ombraDove = [x, z]; if (!o.m.visible) return
    o.mat.opacity = (a.terra === undefined ? 0.42 : 0.62) * forza * (1 - liscio(420, 620, D)); o.metti(x, z, a.muso, D < 160 ? this.quota : (u, v) => this.M.grezza(u, v), D < 160 ? 0.06 : 0.35)
  }

  // ───────── Il pacco
  apparecchia(E) {
    const g = this.g = new THREE.Group(); g.name = 'pacco-aereo'; this.telo = new F.Telo(); this.appeso = new THREE.Group(); this.appeso.add(this.telo.m, this.telo.funi); this.corpo = new THREE.Group(); this.corpo.add((this.legni = this.maglia(F.cassa(1)))); this.tappo = this.maglia(F.coperchio()); this.tappo.position.y = 1.02; this.corpo.add(this.tappo); g.add(this.appeso, this.corpo); this.scena.add(g); this.di = E.id; this.cose = null; this.posato = this.floscio = false; this.zolle = null; this.alza = 0
  }
  viaMira() { this.mira?.togli(); this.mira = null; for (const m of this.paletti ?? []) m.removeFromParent(); this.paletti = null }
  sparecchia() { this.telo?.togli(); this.g?.removeFromParent(); this.viaMira(); this.scatole?.forEach((s) => s.geometry.dispose()); this.g = this.telo = this.cose = this.scatole = null; this.di = null }
  pacco(E, camera, dt) {
    const p = E.pacco, T = E.traccia, q = p ?? T; if (!q) { if (this.g) this.sparecchia(); return } const chiave = p ? E.id : `t${Math.round(T.x)}`; if (this.g && this.di !== chiave && !(E.nuovaTraccia && !p)) this.sparecchia()
    const D = hypot(q.x - camera.position.x, q.z - camera.position.z); if (D > 900) { if (this.g) this.g.visible = false; return } if (!this.g) this.apparecchia(E); scegli(this.legni, F.cassa, D, [35]); this.di = chiave; E.nuovaTraccia = false; const g = this.g; g.visible = true
    const y = p ? p.y : this.quota(q.x, q.z), affonda = 0.10 * (p ? liscio(0, 0.2, p.terra) : 1), aperto = !p || E.stato === 'aperto', steso = p ? p.steso : 1, giro = p?.giro ?? T.giro ?? 0; g.position.set(q.x, y - affonda, q.z); g.scale.setScalar(p && !p.terra ? 1 + 0.45 * liscio(110, 240, D) * liscio(3, 26, p.h) : 1)
    // appeso: tutto pende dalla stessa fune; a terra la cassa segue il pendio
    const ax = p?.ax ?? 0, az = p?.az ?? 0; this.appeso.rotation.set(-az, 0, ax); const pende = p ? liscio(0, 0.35, p.terra) : 1; if (pende > 0) { const e = 0.6; V.set(this.quota(q.x - e, q.z) - this.quota(q.x + e, q.z), 2 * e, this.quota(q.x, q.z - e) - this.quota(q.x, q.z + e)).normalize(); Q2.setFromUnitVectors(SU, V) } else Q2.identity()
    this.corpo.quaternion.setFromEuler((this.eu ??= new THREE.Euler()).set(-az * 1.3, giro, ax * 1.3, 'XZY')).premultiply(Q.identity().slerp(Q2, pende))
    if (D < 420 || !this.telo.fermo) { const suolo = (a, b) => this.quota(q.x + a, q.z + b) - y + affonda, w = (p ?? T).aria ?? [0.8, -0.6]; this.telo.aggiorna(p ? p.telo : 1, steso, w[0], w[1], suolo, this.t, giro, D) }
    this.telo.funi.visible = D < 160
    if (p?.terra && !this.posato) { this.posato = true; const v = min(1.3, 0.4 + p.colpo / 6); if (p.terra < 1) this.neve?.tonfo(q.x, y, q.z, 0.75, v, p.vx, p.vz); for (let i = 0; i < 9; i++) this.M.nevicata?.pesta?.(q.x + (i % 3 - 1), q.z + Math.floor(i / 3) - 1, 0.4) }
    // la neve spinta via dall'urto resta attorno alla cassa, a zolle
    if (p ? p.terra : true) { if (!this.zolle) { this.zolle = this.maglia(orlo(F.CASSA[0] + 0.1, F.CASSA[2] + 0.1, 0.24, 2)); this.corpo.add(this.zolle) } const k = p ? liscio(0, 0.25, p.terra) : 1; this.zolle.scale.set(0.8 + 0.2 * k, k, 0.8 + 0.2 * k); this.zolle.position.y = affonda }
    // il telo che si affloscia spinge fuori l'aria: uno sbuffo lungo l'orlo, dove tocca
    if (p?.terra && this.neve && steso > 0.18 && steso < 0.97) { const w = p.aria ?? [1, 0], l = hypot(w[0], w[1]) || 1, wx = w[0] / l, wz = w[1] / l, k = sin(PI * steso); for (const s of [-1, 1]) { const m = 5.6 + 4.2 * Math.random(), a = q.x + wx * m + wz * s * 2.7, b = q.z + wz * m - wx * s * 2.7; this.neve.striscio(a, this.quota(a, b), b, wz * s * 1.8, -wx * s * 1.8, 3, 42 * k * dt) } if (!this.floscio && steso > 0.45) { this.floscio = true; const a = q.x + wx * 8, b = q.z + wz * 8; this.neve.tonfo(a, this.quota(a, b), b, 1.8, 0.7, wx * 2, wz * 2) } }
    const u = this.alza = aperto ? min(1, (this.alza ?? 0) + (p ? dt * 1.4 : 1)) : 0; this.tappo.position.set(0.95 * liscio(0.2, 1, u), 1.02 + 0.55 * sin(PI * u) - 0.94 * u * u, 0.15 * u); this.tappo.rotation.z = -1.25 * liscio(0, 0.6, u) + 1.05 * liscio(0.6, 1, u)
    if (aperto) this.dentro(E, p, T, q)
  }
  dentro(E, p, T, q) {
    const c = p ? E.contenuto : T.contenuto, via = p ? E.chi !== 'tu' && (!E.npc || E.npc.fa === 'torna') : true, g = E.gioco
    if (!this.cose) { const o = this.cose = new THREE.Group(); this.corpo.add(o); if (c === 'festa') o.add(this.maglia(F.dentroFesta())); else if (c === 'precisione') o.add(this.maglia(F.dentroPrecisione())); else if (c === 'indizio') { const m = this.maglia(F.dentroIndizio()); this.g.add(m); m.position.set(-1.05, this.quota(q.x - 1.05, q.z + 0.35) - this.g.position.y, 0.35); m.rotation.y = 0.5; this.cartello = m } else if (c === 'comica') { this.scatole = [0, 1, 2, 3, 4].map((i) => { const m = this.maglia(F.scatolina(i)); m.visible = false; this.g.add(m); return m }); this.campana = this.maglia(F.campanaccio()); this.campana.visible = false; this.g.add(this.campana) } }
    if (c === 'festa') this.cose.visible = !via
    if (c === 'comica') { const n = p ? g?.scatole ?? 5 : 5; this.scatole.forEach((m, i) => { m.visible = i < n; m.k = i < n ? min(1, (m.k ?? 0) + (p ? 0.035 : 1)) : 0; const w = q.aria ?? [0.8, -0.6], a = Math.atan2(-w[0], -w[1]) + [0, 0.95, -0.85, 1.65, -1.5][i], r = 1.55 + 0.12 * (i % 3), x = r * sin(a) * m.k, z = r * cos(a) * m.k; m.position.set(x, max(0.9 * (1 - m.k), this.quota(q.x + x, q.z + z) - this.g.position.y) + 1.3 * sin(PI * m.k) * (1 - 0.3 * m.k), z); m.rotation.set(0, a, 0) }); this.campana.visible = n >= 5 && !(p ? g?.fatto || E.chi === 'tu' && g?.t > 14 : true); if (this.campana.visible) { this.campana.position.set(0, 1.12 + 0.04 * sin(this.t * 2), 0); this.campana.rotation.z = 0.35 * sin(this.t * 6) * exp(-(this.t % 3)) } }
    if (c === 'precisione' && g) { if (!this.mira) { this.mira = new F.Steso(9, 14, F.bersaglio); this.mira.metti(g.x, g.z, 0, this.quota, 0.05); this.scena.add(this.mira.m); this.paletti = [0, 1, 2, 3, 4, 5].map((i) => { const a = i * PI / 3, x = g.x + 4.9 * sin(a), z = g.z + 4.9 * cos(a), m = this.maglia(F.paletto()); m.position.set(x, this.quota(x, z), z); m.rotation.y = i * 1.3; this.scena.add(m); return m }) } } else if (this.mira && !g) { this.viaMira() }
  }

  // ───────── Chi va a prenderlo: due adulti di persone.js, mossi da qui e guidati dai numeri dell'evento
  gente(E) {
    const n = E.npc, N = this.M.persone; if (!n || n.fa === 'attesa' || !N?.gruppo) { if (this.squadra && !n) this.congeda(); return }
    if (this.squadra) { if (this.squadra.pronto && this.squadra.gente.some((p) => p.rif.stato === 'giu' || p.rif.stato === 'fugge')) E.perso(); return }
    const G = new THREE.Object3D(), [ox, oz] = [E.pacco?.x ?? n.x, E.pacco?.z ?? n.z], oy = this.quota(ox, oz); G.position.set(ox, oy, oz); this.scena.add(G); const suolo = (a, b) => this.quota(a + ox, b + oz) - oy
    const uno = (tipo, k) => ({ tipo, fa: 'sta', x: n.x - ox + k, z: n.z - oz, y: suolo(n.x - ox + k, n.z - oz), sul: true, pedule: true, recita: (p, dt) => this.recita(p, dt, E, k, ox, oz) })
    this.squadra = N.gruppo({ G, nome: 'pacco', seme: 211 + E.id * 7, suolo, gente: [uno('montanaro', 0), ...(n.due ? [uno('sciatrice', 1)] : [])] })
  }
  recita(p, dt, E, k, ox, oz) {
    const n = E.npc, c = p.corpo, m = p.m; if (!n || p.rif.stato !== 'festa') return; const f = n.giro, lato = k ? 1.15 : 0, x = n.x - ox + cos(f) * lato - sin(f) * lato * 0.7, z = n.z - oz - sin(f) * lato - cos(f) * lato * 0.7, vx = (x - c.x), vz = (z - c.z), l = hypot(vx, vz), va = min(l, 2.1 * dt); if (l > 6) { c.x = x; c.z = z; c.nuovo = true } else if (l > 1e-4) { c.x += vx / l * va; c.z += vz / l * va } c.vx = l > 0.02 ? vx / l * va / dt : 0; c.vz = l > 0.02 ? vz / l * va / dt : 0; c.y = c.suolo(c.x, c.z)
    const verso = l > 0.03 && n.v > 0.1 ? Math.atan2(vx, vz) : f; c.giro += Math.atan2(sin(verso - c.giro), cos(verso - c.giro)) * min(1, dt * 6)
    if (n.v > 0.1 || l > 0.12) { AZIONI.cammina(c, p.t, m); if (n.porta && !k) for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * 0.20, 1.02, 0.36, 1); c.palmo(i, -s, 0.1, 0.1, 0, 1, 0); c.dita(i, 0.4, 0.3) } }
    else if (n.fa === 'apre' && !k) { AZIONI.sta(c, p.t, m); const T = c.T, s0 = 0.5 + 0.5 * sin(p.t * 2.6); T[B.sx] = 24; T[B.by] -= 0.10; T[B.ginocchia] = 0.12; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (0.20 + 0.10 * s0), 0.88 + 0.05 * sin(p.t * 5 + i * 2), 0.52, 1); c.palmo(i, 0, -0.5, 0.9, -s * 0.4, -1, 0); c.dita(i, 0.6, 0.5) } } // chino sul coperchio, scioglie le cinghie
    else if (n.fa === 'guarda' && k) AZIONI.parla(c, p.t, m); else AZIONI.sta(c, p.t, m)
    this.M.nevicata?.pesta?.(c.x + ox, c.z + oz, 0.02)
  }
  congeda() { const g = this.squadra, N = this.M.persone; this.squadra = null; if (!g) return; g.via = true; if (g.pronto) g.spegni(); const i = N?.gruppi?.indexOf(g) ?? -1; if (i >= 0) N.gruppi.splice(i, 1); g.G.removeFromParent() }

  passo(dt, E, camera) { this.t += dt; this.volo(E, camera); this.pacco(E, camera, dt); this.gente(E) }
  azzera() { this.congeda(); this.sparecchia(); if (this.nave) this.nave.visible = this.ombra.m.visible = false }
}
