// Chi lavora sui mezzi: soccorritori sulle motoslitte rosse e gattisti in cabina. Se glielo porti via scendono, protestano, e lo dicono ai carabinieri.
// Il corpo è quello vero di persone.js: seduti la posa è in gente-ferma.js (mani su manopole e volante), a terra sono le mosse di tutti (movimenti.js).
import * as THREE from 'three'
import { MESTIERI } from './abiti-lavoro.js'
import { suMezzo } from './gente-ferma.js'
import { dice } from './gente-pista.js'
import { GuidaAuto, libera, nelGruppo } from './guida-auto.js'
import { guanti } from './mani-comandi.js'
import { AZIONI, B } from './movimenti.js'
import { vivo } from './vivo.js'

const uno = (l) => l[Math.random() * l.length | 0], lim = (v, a, b) => Math.min(b, Math.max(a, v)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), A = new THREE.Vector3(), M1 = new THREE.Matrix4(), UNO = new THREE.Matrix4()
export const FRASI = {
  slitta: ['Ehi! Quella è del soccorso!', 'Fermo! Mi serve per i feriti!', 'Halt! Das ist mein Schlitten!', 'Riportala subito!'],
  gatto: ['Oh! Il mio gatto!', 'Ma sei matto? Pesa nove tonnellate!', 'He! Die Pistenraupe!', 'E adesso chi la batte la pista?'],
}
const SALTO = 0.7

export class Autisti {
  constructor(G) { this.G = G; this.lista = []; this.auto = new GuidaAuto(G) } // chi guida le auto, e chi gliele ruba
  get forze() { const C = this.G.S?.R?.extra?.azione?.carabinieri; return C }
  nuovo(q) {
    const P = this.G.M.persone; if (!P?.gruppo || !q.visto?.telaio || this.lista.length >= 4) return null
    const di = q.T.di, seme = q.id * 7 + (di === 'gatto' ? 2 : 11), palco = new THREE.Group(), g = new THREE.Group(), n = { g, palco, q, di, fase: 'siede', t: 0, parla: 0, x: q.x, z: q.z, guarda: null, ts: 0 }; palco.name = 'autista-' + di; q.visto.telaio.add(palco); this.G.M.scena.add(g) // g porta il fumetto, il palco la persona
    n.gruppo = P.gruppo({ G: palco, nome: 'autista', seme, suolo: (x, z) => { if (n.fase === 'siede') return 0; A.set(x, 0, z).applyMatrix4(palco.matrixWorld); return this.G.M.altezza(A.x, A.z) - palco.position.y }, scene: { nasce: (G) => { const p = n.p = G.gente[0]; p.corpo.posa.guanti = guanti(p.spec); p.rif.aBordo = p.rif.alVolante = true; p.corpo.quadro = (h, riga) => { if (riga >= 0) p.corpo.posa.scrivi(riga) } }, muore: () => { n.p = null } },
      gente: [{ tipo: 'sciatore', mestiere: MESTIERI[di === 'gatto' ? 'gattista' : 'soccorso'], seme, pedule: true, ...(di === 'gatto' ? {} : { cappello: 1, casco: true, cose: [['T', 'casco3']] }), x: 0, z: 0, y: 0, giro: 0, fa: 'sta', sul: true, energia: 0.5, recita: (p, dt) => (n.fase === 'siede' ? this.seduto(n, p, dt) : this.aTerra(n, p, dt)) }] }); n.gruppo.fasce = di === 'gatto' ? [5, 12, 18] : [7, 15, 26]; this.lista.push(n); return n
  }
  via(n) { const P = this.G.M.persone, i = P?.gruppi.indexOf(n.gruppo) ?? -1; if (n.gruppo.pronto) n.gruppo.spegni(); else n.gruppo.via = true; if (i >= 0) P.gruppi.splice(i, 1); n.palco.removeFromParent(); n.g.removeFromParent(); if (n.q.chi === n) n.q.chi = null }
  passo(dt, S, A) {
    const d = S.d; this.G.S = S; this.auto.passo(dt, S, A); for (const q of this.G.lista) if (this.lista.length < 4 && q.guidato && !q.chi && !q.preso && Math.hypot(d.x - q.x, d.z - q.z) < 110) { this.forze?.prepara?.(); this.G.sveglia(q); const n = this.nuovo(q); if (n) q.chi = n }
    for (let i = this.lista.length - 1; i >= 0; i--) { const n = this.lista[i], l = Math.hypot(d.x - n.x, d.z - n.z); if (l > (n.fase === 'siede' ? 170 : 130)) { this.via(n); this.lista.splice(i, 1); continue } this.muovi(n, dt, d, l, S, A) }
  }
  muovi(n, dt, d, l, S, A) {
    const q = n.q, G = n.di === 'gatto', M = this.G.M, p = n.p; n.t += dt; n.d = d; n.l = l; if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false
    if (n.fase === 'siede') {
      n.x = q.f?.x ?? q.x; n.z = q.f?.z ?? q.z; n.g.position.set(n.x, q.f?.y ?? M.altezza(n.x, n.z), n.z); if (p) { p.allarme = null; p.rientra = 0; p.rif.stato = 'festa' }
      if (l < 7 && !n.saluto) { n.saluto = true; n.ciao = n.t; dice(n, G ? 'Attento alla lama!' : 'Tutto bene?', 2.2, G ? 2.9 : 2.1) } return
    }
    const u = lim(n.t / SALTO, 0, 1), v = u * u * (3 - 2 * u); n.x = n.da[0] + (n.a[0] - n.da[0]) * v; n.z = n.da[1] + (n.a[1] - n.da[1]) * v; n.y = n.da[2] + (M.altezza(n.x, n.z) - n.da[2]) * v + (u < 1 ? 0.35 * Math.sin(Math.PI * u) : 0); n.g.position.set(n.x, n.y, n.z)
    if (n.t > 0.8 && !n.grida) { n.grida = true; dice(n, uno(FRASI[n.di]), 3.2, 2.35); A.suono?.botta?.() } if (n.t > 6 && !n.chiama) { n.chiama = true; dice(n, 'Pronto, carabinieri?', 2.6, 2.35); this.forze?.chiamata?.([this.G.q?.f.x ?? d.x, this.G.q?.f.z ?? d.z]) }
    if (!p || p.rif.stato === 'festa') { const verso = Math.atan2(d.x - n.x, d.z - n.z); n.yaw += giro(verso - n.yaw) * Math.min(1, dt * 4) }
  }
  /** In sella o in cabina, nelle coordinate del telaio: guarda dove va, dietro la fresa, e chi si avvicina. */
  seduto(n, p, dt) {
    const q = n.q, V = q.visto, c = p.corpo, G = n.di === 'gatto', f = q.f; if (!f) return; n.ts -= dt; const d = n.d
    if (d) { A.set(d.x, (d.y ?? this.G.M.altezza(d.x, d.z)) + 1.5, d.z).applyMatrix4(M1.copy(n.palco.matrixWorld).invert()) } const vicino = d && Math.hypot(A.x, A.z) < 14 && A.z > -1.5
    if (n.ts <= 0) { const r = Math.random(); n.che = n.che !== 'strada' ? 'strada' : vicino && r < 0.7 ? 'tu' : r < 0.5 ? 'strada' : r < 0.75 ? 'sin' : 'des'; n.ts = n.che === 'strada' ? 2 + 3 * Math.random() : 0.9 + Math.random() }
    const st = f.sterzo ?? 0, meta = n.che === 'tu' && vicino ? [A.x, A.y, A.z] : n.che === 'sin' ? [4, G ? 0.9 : 1, 4] : n.che === 'des' ? [-4, G ? 0.9 : 1, 4] : [-st * 5, G ? 1.2 : 1, 10], o = n.occhio ??= [...meta], k = 1 - Math.exp(-dt * 5); for (let i = 0; i < 3; i++) o[i] += (meta[i] - o[i]) * k
    n.batte = (n.batte ?? 2) - dt; if (n.batte < -0.13) n.batte = 2 + 3 * Math.random(); const v = Math.min(1, Math.abs(f.v ?? 0) / 8), trema = Math.sin(n.t * 41) * v * 0.25
    suMezzo(c.posa, n.di, { gira: G ? lim(-st * 0.8, -0.8, 0.8) : V.manubrio?.rotation.y ?? 0, lean: Math.sin(n.t * 1.5) * 0.5 + trema, fianco: G ? 0 : lim(-st * 9 * v, -8, 8), guarda: o, viso: { occhi: n.batte < 0 ? Math.sin(Math.PI * lim(-n.batte / 0.13, 0, 1)) : 0, sorriso: n.che === 'tu' ? 0.35 : 0 }, sciolta: G && Math.abs(st) < 0.15 ? 1 : 0 }); nelGruppo(c.posa, UNO); const P = c.posa; c.x = P.x; c.y = P.y; c.z = P.z; c.giro = P.giro; c.vx = c.vz = 0
  }
  /** A terra: atterra dal salto, urla e gesticola, poi telefona. Chi l'ha buttato giù lo guarda finché resta lì. */
  aTerra(n, p, dt) {
    const c = p.corpo, T = c.T; if (p.rif.stato !== 'festa') return; const a = Math.atan2(n.palco.matrixWorld.elements[8], n.palco.matrixWorld.elements[10]); A.set(n.x, n.y ?? 0, n.z).applyMatrix4(M1.copy(n.palco.matrixWorld).invert()); c.x = p.d.x = A.x; c.z = p.d.z = A.z; c.y = p.d.y = A.y; c.giro = p.d.giro = giro(n.yaw - a); c.vx = c.vz = 0
    AZIONI.sta(c, p.t, p.m); if (n.t < SALTO) { const u = n.t / SALTO; T[B.ginocchia] += 0.25 * Math.sin(Math.PI * u) + 0.2 * Math.max(0, u - 0.75) * 4 * (1 - u) * 4; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * 0.52, 1.10, 0.28); c.dita(i, 0.15) } T[B.stupore] = 0.8; return }
    if (n.d && n.l < 25) { const e = p.gruppo.eroe; c.guarda(e.x, e.y + 1.5, e.z, 0.9) }
    if (n.t < 6) { const b = Math.sin(p.t * 7.5), w = Math.sin(p.t * 1.3 + p.seme); c.mano(1, -0.30, 1.50 + 0.10 * b, 0.36); c.palmo(1, 0.1, 0.9, 0.35, 0.2, 0, 1); c.dita(1, w > 0 ? 0.85 : 0.1, 0.4); if (w < 0.3) { c.mano(0, 0.34, 1.26 + 0.06 * b, 0.34); c.palmo(0, 0.2, 0.5, 0.8, 0, 1, 0.2); c.dita(0, 0.1) } T[B.bocca] = 0.3 + 0.3 * b; T[B.broncio] = 0.9; T[B.sorriso] = 0; T[B.sx] += 5 } else if (n.t < 12) { c.mano(1, -0.11, 1.60, 0.07); c.palmo(1, 0.05, 0.9, 0.35, 0.95, 0, -0.1); c.dita(1, 0.55, 0.4); T[B.bocca] = Math.max(0, 0.3 * Math.sin(p.t * 9)); T[B.broncio] = 0.5 }
  }
  /** Giù di lì: un salto di lato, dalla parte opposta a chi arriva. */
  scaccia(q, lato) {
    const n = q.chi, f = q.f; if (!n) return; const c = Math.cos(f.rotta), s = Math.sin(f.rotta), L = q.T.di === 'gatto' ? 3.6 : 1.9; n.fase = 'giu'; n.t = 0; n.da = [f.x, f.z, f.y + (q.T.di === 'gatto' ? 1.2 : 0.2)]; n.a = [f.x - c * lato * L, f.z - s * lato * L]; n.yaw = Math.PI - f.rotta; q.chi = null; q.guidato = false; vivo.manda('sfrattato-mezzo', { x: f.x, z: f.z })
    if (n.palco) { const T = this.G.M.scena, p = n.p; n.palco.updateWorldMatrix(true, false); A.setFromMatrixPosition(n.palco.matrixWorld); const e = n.palco.matrixWorld.elements, a = Math.atan2(e[8], e[10]); T.add(n.palco); n.palco.position.copy(A); n.palco.rotation.set(0, a, 0); n.palco.updateMatrixWorld(true); if (p) { const k = p.corpo; p.rif.aBordo = p.rif.alVolante = false; delete k.quadro; libera(k, 0.45) } } // il suo posto resta fermo lì: da adesso vive a terra
  }
}
