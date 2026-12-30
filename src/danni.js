// Ammaccature, rotture e fuoco. I mezzi hanno una `vita` da 1 a 0: la lamiera si piega dove prende il colpo (i vertici si spostano davvero), sotto metà esce fumo,
// in fondo prende fuoco e dopo un po' scoppia. Il fuoco passa a quello che brucia (legno, stoffa, gomma) e lo spengono la neve e l'acqua.
import { primaDelCoperchio } from './solchi.js'
import * as THREE from 'three'
import { limita } from './corpo.js'
import { SCHEDE } from './urti-conti.js'
import { SCINTILLA } from './fumo.js'
import { Incendio, materiaBruciata } from './incendio.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

export const FUOCHI = { quanti: 7, fiamme: 26, scoppia: 9, passa: 2.6, dopo: 3.5, brucia: { legno: 14, stoffa: 5, gomma: 11, plastica: 7 } }
perLivello(FUOCHI, { leggera: { quanti: 3, fiamme: 13 }, media: { quanti: 5, fiamme: 19 }, ultra: { quanti: 10, fiamme: 36 } })
const caso = (a, b) => a + Math.random() * (b - a), V = new THREE.Vector3(), W = new THREE.Vector3(), I = new THREE.Matrix4()

/** Sposta i vertici di una maglia attorno a un punto (coordinate sue): dentro `r` metri, di `prof` verso `dir`. La maglia diventa sua la prima volta. */
export function ammacca(o, p, dir, prof, r) {
  if (!o.userData.sua) { o.geometry = o.geometry.clone(); o.userData.sua = true; for (const n of ['position', 'normal']) o.geometry.attributes[n].setUsage(THREE.DynamicDrawUsage) }
  const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; let mossi = 0
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) - p.x, y = P.getY(i) - p.y, z = P.getZ(i) - p.z, d2 = x * x + y * y + z * z; if (d2 > r * r) continue; const d = Math.sqrt(d2) / r, a = P.getX(i) * 19 + P.getY(i) * 7, b = P.getZ(i) * 17 - P.getY(i) * 11, grinza = 0.72 + 0.28 * Math.sin(a) * Math.cos(b), k = (1 - d * d) ** 2 * prof * grinza; P.setXYZ(i, P.getX(i) + dir.x * k, P.getY(i) + dir.y * k - k * 0.12, P.getZ(i) + dir.z * k); mossi++
    const t = 0.9 * prof / r * (1 - d); V.set(N.getX(i) + x / r * t * 2 + 0.25 * t * Math.cos(a), N.getY(i) + y / r * t * 2 + 0.25 * t * Math.sin(b), N.getZ(i) + z / r * t * 2 + 0.25 * t * Math.sin(a)).normalize(); N.setXYZ(i, V.x, V.y, V.z)
  }
  if (mossi) P.needsUpdate = N.needsUpdate = true; return mossi
}

export class Danni {
  constructor(G) { this.G = G; this.fuochi = []; vivo.su('botto', (e) => this.scoppiata(e.x, e.z, e.r ?? 8)) }
  /* crea() accende tutta l'azione: senza, lampo e onda dello scoppio restano fermi a mezz'aria */ get fumo() { const az = this.G.S?.R?.extra?.azione; if (az?.scena && !az.fatto) az.crea(); const g = az?.granate; if (g && !g.pronto) g.crea(this.G.M.scena); return g?.fumo ?? null }
  /** Fiamme, fumo e braci (src/incendio.js): nascono la prima volta che servono. */
  get inc() { return this.inc_ ??= new Incendio(this.G.M.scena, this.G.M) }
  /** I materiali del mezzo diventano quelli che bruciano: la chiazza parte dal motore. */
  arde(q) { if (q.arde) return; primaDelCoperchio(q.visto.g); const G = q.T.di === 'gatto', u = q.arde = { uBr: { value: 0 }, uBrace: { value: 0 }, uDa: { value: G ? new THREE.Vector3(0, 1.3, -1.2) : new THREE.Vector3(0, 0.55, 0.55) }, uLargo: { value: G ? 3.4 : 1.6 } }, fatti = new Map(); q.visto.telaio.traverse((o) => { if (!o.isMesh || !o.material?.isMeshStandardMaterial) return; if (o.material.transparent) { o.userData.vetro = true; return } let m = fatti.get(o.material); if (!m) fatti.set(o.material, m = materiaBruciata(o.material, u)); o.material = m }) }
  /** Una botta: quanto toglie, e dove (punto e verso nel mondo) se si deve vedere. */
  botta(q, quanto, dove) {
    if (quanto <= 0) return; const prima = q.vita; q.vita = Math.max(0, q.vita - quanto)
    if (dove && q.visto?.telaio && q.visto.telaio.children[0]?.isObject3D) {
      const t = q.visto.telaio, G = q.T.di === 'gatto'; t.updateWorldMatrix(true, false); I.copy(t.matrixWorld).invert(); const p = V.set(dove.x, dove.y, dove.z).applyMatrix4(I).clone(), dir = W.set(dove.dx, 0, dove.dz).transformDirection(I).clone(), L = G ? [2.0, 2.4, 3.0] : [0.55, 1.2, 1.5]; p.set(limita(p.x, -L[0], L[0]), limita(p.y, 0.25, L[1]), limita(p.z, -L[2], L[2])); const prof = limita((dove.vn - 2.5) * 0.028, 0.03, G ? 0.24 : 0.2), r = G ? 0.85 : 0.5
      const qui = p.clone().applyMatrix4(t.matrixWorld); t.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.condivisa && o.geometry?.attributes.position && !o.geometry.attributes.position.isInterleavedBufferAttribute) ammacca(o, W.copy(qui).applyMatrix4(I.copy(o.matrixWorld).invert()), dir, prof, r) })
      q.storto = limita((q.storto ?? 0) + (p.x > 0 ? -1 : 1) * prof * (G ? 0.05 : 0.3), -0.22, 0.22) // lo sterzo tira dalla parte del colpo
    }
    if (prima > 0.5 && q.vita <= 0.5) this.G.A?.avviso?.('Il motore fuma', 'occhio', 1500); if (q.vita <= 0.14 && !q.brucia && !q.bruciato) this.accendi(q)
  }
  /** Sotto il gatto: la motoslitta si appiattisce. */
  schiaccia(q) { q.vita = Math.min(q.vita, 0.1); q.visto.telaio.scale.set(1.06, 0.42, 1.03); this.G.urti.colpo(q, 7, q.f.x, q.f.z, 0, 0, 'metallo'); if (Math.random() < 0.5) this.accendi(q) }

  // ───────── Il fuoco
  /** Quanto è bruciata la carrozzeria e quanto brillano le braci, poi si disegna tutto. */
  vedi(dt, S) {
    const sc = this.G.sc ?? S.R?.extra?.azione?.scena // chi non è mai salito su un mezzo ha solo quella delle azioni: senza, l'incendiaria bruciava senza fiamme
    if (!this.inc_?.caldo && sc?.guardia && (S.R?.extra?.azione?.granate?.ho || this.G.lista.some((q) => q.f && Math.hypot(q.f.x - S.d.x, q.f.z - S.d.z) < 70))) this.inc.scalda(sc) // vicino a un mezzo il fuoco si tiene pronto
    for (const q of this.G.lista) if (q.arde) { const u = q.arde; if (q.brucia) { u.uBr.value = Math.min(0.78, u.uBr.value + dt * 0.085); u.uBrace.value += (1 - u.uBrace.value) * dt * 2 } else if (q.bruciato) { u.uBr.value = Math.min(1, u.uBr.value + dt * 0.05); u.uBrace.value += (0 - u.uBrace.value) * dt * 0.055 } else u.uBrace.value *= Math.exp(-dt * 1.5) }
    if (this.inc_) { const o = sc?.c?.position ?? S.d; this.inc_.passo(dt, o) }
  }
  accendi(q) { if (q.brucia || q.bruciato || q.f?.bagnato) return; q.brucia = true; this.arde(q); this.G.A?.avviso?.(q === this.G.q ? 'Va a fuoco! Scendi!' : 'Va a fuoco!', 'occhio', 1900); this.fuochi.push({ q, t: 0, dura: FUOCHI.scoppia, forza: 0.2, r: q.T.di === 'gatto' ? 1.3 : 0.65, x: q.f.x, y: q.f.y, z: q.f.z }); vivo.manda('fuoco', { x: q.f.x, z: q.f.z }) }
  /** Un oggetto della scorta (cartello, panchina, striscione…). */
  incendia(e) { const K = SCHEDE[e.s.nome], dura = K && FUOCHI.brucia[K.materia]; if (!dura || e.brucia || !e.acceso || this.fuochi.length >= FUOCHI.quanti) return; e.brucia = true; this.fuochi.push({ e, t: 0, dura, forza: 0.1, r: 0.35, x: e.x, y: e.y, z: e.z, tinta: [...(e.rgb ?? [1, 1, 1])] }) }
  spegni(q) { const i = this.fuochi.findIndex((f) => f.q === q); if (i >= 0) { this.fuochi.splice(i, 1); this.vapore(q.f) } q.brucia = false }
  spegneNeve(x, z, r) { for (let i = this.fuochi.length - 1; i >= 0; i--) { const f = this.fuochi[i]; if (Math.hypot(f.x - x, f.z - z) > r + f.r) continue; this.vapore(f); if (f.q) { f.q.brucia = false; f.q.vita = Math.max(f.q.vita, 0.16) } if (f.e) f.e.brucia = false; this.fuochi.splice(i, 1); this.G.A?.avviso?.('Fuoco spento!', 'bene', 1500) } }
  faville(x, y, z, n) { const F = this.fumo; if (F) for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = caso(0.5, 6); F.lancia(SCINTILLA, x, y, z, Math.cos(a) * r, caso(0.5, 6), Math.sin(a) * r, caso(0.02, 0.05), caso(0.4, 1.3), 1, 0.6, 0.2) } }
  vapore(f) { for (let i = 0; i < 14; i++) this.inc.sbuffo(f.x + caso(-0.5, 0.5), f.y + 0.4, f.z + caso(-0.5, 0.5), caso(-0.5, 0.5), caso(1, 2.4), caso(-0.5, 0.5), 0.4, caso(1.1, 2), caso(1.4, 2.8), caso(0.38, 0.5), 0.6) }
  /** Uno scoppio qui vicino: ammacca i mezzi, dà fuoco a quello che può bruciare. */
  scoppiata(x, z, raggio) {
    const S = this.G.S; for (const q of this.G.lista) { const X = q.f?.x ?? q.x, Z = q.f?.z ?? q.z, l = Math.hypot(X - x, Z - z); if (q.perso || l > raggio) continue; this.G.sveglia(q); const k = 1 - l / raggio, ux = (X - x) / (l || 1), uz = (Z - z) / (l || 1), leggero = q.T.di === 'slitta'; if (leggero && !q.f.giu) { q.f.vx += ux * 7 * k; q.f.vz += uz * 7 * k; q.f.vy += 5 * k; q.scosso = true; q.quieto = 0; if (k > 0.45 && q !== this.G.q) { q.f.ribalta(Math.random() < 0.5 ? 1 : -1); q.f.rollio = 0.4 } } this.botta(q, k * (leggero ? 0.9 : 0.3), { x: X - ux * 1.2, y: q.f.y + 0.6, z: Z - uz * 1.2, dx: ux, dz: uz, vn: 4 + 7 * k }) }
    const U = this.G.M.urti; if (U && S) for (const o of [...U.S.vicini(x, z)]) if (o.e && Math.hypot(o.x - x, o.z - z) < raggio * 0.6 && Math.random() < 0.6) this.incendia(o.e)
  }
  scoppia(f) {
    const q = f.q, az = this.G.S?.R?.extra?.azione, sc = this.G.sc ?? az?.scena, x = f.x, y = f.y + 0.4, z = f.z; if (this.G.q === q) this.G.scendi({ v: 6, dx: caso(-1, 1), dz: caso(-1, 1) }); q.brucia = false; q.bruciato = true; q.vita = 0; q.motore = false
    if (az && sc?.fxAp && this.fumo) { az.granate.senzaSegno = true; az.granate.scoppia(this.G.S, sc, this.G.A, x, y, z, 'granata'); az.granate.senzaSegno = false } else this.G.M.urti?.scoppio(x, z, 7, 9)
    this.arde(q); q.arde.uBr.value = Math.max(q.arde.uBr.value, 0.8); this.inc.scoppio(x, y, z, q.T.di === 'gatto' ? 1.7 : 1); this.aPezzi(q, x, y, z); if (q.T.di === 'slitta' && !q.f.giu) { q.f.vy = 4; q.scosso = true; q.quieto = 0; q.f.ribalta(1); q.f.rollio = 0.3 } this.fuochi.push({ resti: q, t: 0, dura: 34, forza: 0.8, r: f.r * 0.8, x, y: f.y, z, macchia: f.macchia, largo: Math.max(0.6, f.largo ?? 0) })
  }
  /** Quello che lo scoppio strappa via: vetri, un pattino, il manubrio, la fresa, lamiere bruciate. */
  aPezzi(q, x, y, z) {
    const v = q.visto, G = q.T.di === 'gatto', U = this.G.M.urti, via = (o, m) => { const a = Math.random() * 6.283, k = caso(1.5, 4); this.inc.stacca(o, Math.cos(a) * k, caso(3.5, 6), Math.sin(a) * k, m, this.G.T.h) }
    v.telaio.traverse((o) => { if (o.userData.vetro) o.visible = false }); if (G) via(v.pennello?.children[0], 420); else { via(v.manubrio?.children[0], 9); via(v.pattini?.[Math.random() * 2 | 0]?.children[0], 14) }
    if (U) for (let i = 0; i < (G ? 30 : 20); i++) { const a = Math.random() * 6.283, k = caso(1.2, 7); U.schegge.lancia(i % 3 === 2 ? 'coccio' : i % 5 === 1 ? 'tubo' : 'lamiera', x + Math.cos(a) * 0.4, y + 0.3, z + Math.sin(a) * 0.4, Math.cos(a) * k, caso(2.5, 7), Math.sin(a) * k, { colore: ['#1b1817', '#2a2421', '#3a2418', '#151312'][i % 4], scala: [caso(0.6, 1.3), 1, caso(0.6, 1.3)] }) }
  }
  passo(dt, S, A) {
    this.vedi(dt, S)
    // il fumo è in comune con le granate, che lo fanno avanzare solo ad armi accese: se nessuno l'ha mosso dall'ultima volta, lo muove il mezzo
    const c = S.R?.extra?.azione?.granate?.fumo; if (c) { if (c.passi === this.passi) c.passo(dt); this.passi = c.passi }
    const F = this.fuochi.length || this.G.lista.some((q) => q.f && q.vita < 0.5 && !q.perso) ? this.fumo : null; if (!F) return; const d = S.d
    for (const q of this.G.lista) if (q.f && !q.brucia && !q.perso && q.vita < 0.5 && (q.motore || q.vita < 0.25) && Math.hypot(q.f.x - d.x, q.f.z - d.z) < 90 && Math.random() < dt * (4 + 14 * (0.5 - q.vita))) { const s = Math.sin(q.f.rotta), c = Math.cos(q.f.rotta), a = q.T.di === 'gatto' ? 1.4 : 0.7, g = q.vita < 0.25 ? 0.12 : 0.42; this.inc.sbuffo(q.f.x + s * a, q.f.y + (q.T.di === 'gatto' ? 1.5 : 0.8), q.f.z - c * a, q.f.vx * 0.4 + caso(-0.3, 0.3), caso(0.8, 1.6), q.f.vz * 0.4 + caso(-0.3, 0.3), 0.16, caso(0.8, 1.4), caso(1.6, 2.8), g * 0.8, 0.5) }
    for (let i = this.fuochi.length - 1; i >= 0; i--) {
      const f = this.fuochi[i]; f.t += dt; if (f.casa) this.G.M.brecce?.rogo.avanza(f, dt, this.G.ora ?? 0); if (f.s) { if (f.s.via) { this.fuochi.splice(i, 1); continue } [f.x, f.y, f.z] = f.s.c.p } if (f.resti?.f) { f.x = f.resti.f.x; f.y = f.resti.f.y; f.z = f.resti.f.z } if (f.q) { f.x = f.q.f.x; f.y = f.q.f.y; f.z = f.q.f.z; if (f.q.f.bagnato) { this.spegni(f.q); continue } } const u = f.t / f.dura; f.forza = f.resti ? 0.7 * (1 - u) : Math.min(1, f.forza + dt * (f.q ? 0.16 : 0.3)) * ((f.e || f.s) && u > 0.75 ? (1 - u) * 4 : 1)
      const l = Math.hypot(f.x - d.x, f.z - d.z); if (l < 160) { const n = FUOCHI.fiamme * 0.09 * f.forza * dt * (l > 60 ? 0.4 : 1), alto = f.alto ?? (f.e) ? f.alto ?? (this.G.M.urti?.misure(f.e.s).alto ?? 1) : f.q?.T.di === 'gatto' ? 1.7 : 0.6; this.resto = (this.resto ?? 0) + n; while (this.resto > 1) { this.resto--; const x = f.x + caso(-f.r, f.r), z = f.z + caso(-f.r, f.r), y = f.y + caso(0.1, alto); F.lancia(SCINTILLA, x, y, z, caso(-1, 1), caso(2, 5), caso(-1, 1), 0.028, caso(0.6, 1.5), 1, 0.6, 0.2) }
        { const q = f.q ?? (f.resti?.f ? f.resti : null); this.inc.fiamma(f, alto, l, dt, q ? q.f.rotta : f.giro ?? 0, q ? f.r * (q.T.di === 'gatto' ? 1.7 : 1.5) : f.lungo ?? f.r); if (!f.s && !(f.casa && f.y - this.G.M.altezza(f.x, f.z) > 0.9) && (f.stende = (f.stende ?? 0) - dt) < 0) { f.stende = 0.45; f.largo = Math.min(1, (f.largo ?? 0.12) + (f.q || f.resti ? 0.035 : 0.02)); const G = (f.q ?? f.resti)?.T.di === 'gatto', piano = !q || Math.hypot(q.f.vx, q.f.vz) < 0.8; if (piano) { this.inc.sporca(f, f.largo, 1.2 + f.r * 2.6, q ? 0.5 : 0.4, 0.014 + 0.03 * f.forza); if (q) { q.quieto = 0; q.scosso = true } /* la neve cala sotto di lui: si riassesta */
            const a = Math.random() * 6.283, R = (1.2 + f.r * 2.6) * (0.3 + 0.3 * f.largo); this.inc.sbuffo(f.x + Math.cos(a) * R, f.y + 0.15, f.z + Math.sin(a) * R, caso(-0.3, 0.3), caso(0.6, 1.3), caso(-0.3, 0.3), 0.2, caso(0.7, 1.3), caso(1.2, 2.2), 0.5, 0.2) } // l'acqua che va in vapore sul ciglio
          if (q && l < 60 && Math.random() < 0.1) { const a = Math.random() * 6.283; this.G.M.urti?.schegge.lancia('coccio', f.x + Math.cos(a) * f.r, f.y + caso(0.4, alto), f.z + Math.sin(a) * f.r, Math.cos(a) * 1.2, 0.8, Math.sin(a) * 1.2, { colore: '#171412', scala: [caso(0.4, 1), 1, caso(0.4, 1)] }) } } }
        if (!(this.crepita > this.G.ora)) { this.crepita = this.G.ora + caso(0.07, 0.2); const s = A.suono; s?.soffio?.(s.grani, 'bandpass', caso(700, 2600), 0.05 * limita(1 - l / 50, 0, 1), 0.09) } }
      if (f.e) { const e = f.e, k = 1 - 0.88 * Math.min(1, u * 1.4); if (e.rgb) for (let j = 0; j < 3; j++) e.rgb[j] = f.tinta[j] * k; this.G.M.urti?.S.tocca(e.s, e) }
      if ((f.passa = (f.passa ?? FUOCHI.dopo) - dt) < 0) { f.passa = FUOCHI.dopo; if (f.forza > 0.4) { if (!f.casa && !f.s) this.G.M.brecce?.rogo.contagia(f); for (const o of [...(this.G.M.urti?.S.vicini(f.x, f.z) ?? [])]) if (o.e && o.e !== f.e && Math.hypot(o.x - f.x, o.z - f.z) < FUOCHI.passa + f.r) this.incendia(o.e); for (const q of this.G.lista) if (q.f && q !== f.q && !q.perso && Math.hypot(q.f.x - f.x, q.f.z - f.z) < FUOCHI.passa + f.r + 0.6) this.botta(q, 0.3, null) } }
      if (u >= 1) { this.fuochi.splice(i, 1); if (f.q) this.scoppia(f); else if (f.e) { const e = f.e, K = SCHEDE[e.s.nome]; if (e.acceso && this.G.M.urti) this.G.M.urti.parte(e, { ux: caso(-0.5, 0.5), uz: caso(-0.5, 0.5), via: 0.8, rotto: K.materia === 'legno' }) } }
    }
  }
}
