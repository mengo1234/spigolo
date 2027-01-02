import { datiUrto, toccaCerchio } from './urti-conti.js'
// Quello che ferma chi scia: le reti rosse a bordo pista, i paramassi, il guardrail, le staccionate e i basamenti delle stazioni.
// Chi le costruisce lascia scritto nel gruppo dove passano (userData.muri: { p: [[x, z], …], tipo, alto, chiuso }); qui si raccolgono
// una volta sola e si guarda soltanto nella casella dove ti trovi. Rete: si tende e ti frena; se arrivi forte va giù coi suoi pali, fortissimo si strappa. Corda: cede quasi subito. Ferro e legno: se arrivi forte cadi, se no rimbalzi.
import * as THREE from 'three'
import { cadi } from './caduta.js'
import { sogliaUrto } from './aiuto.js'
import { ReteViva } from './rete-viva.js'

const CASELLA = 12, RAGGIO = 0.38, limita = (v, a, b) => Math.min(b, Math.max(a, v)), chiave = (i, j) => i * 8192 + j

export class Barriere {
  /** `libero(x, z)`: dove si deve passare comunque (percorsi segreti). */
  constructor(scena, altezza, libero = () => false) {
    Object.assign(this, { altezza, celle: new Map(), reti: new Map(), presa: null, lista: [], fermo: 0, lascia: 0, tPrima: 0 })
    const v = new THREE.Vector3(); scena.updateMatrixWorld()
    scena.traverse((o) => {
      for (const m of o.userData.muri ?? []) {
        const P = m.p.map(([x, z]) => { v.set(x, 0, z).applyMatrix4(o.matrixWorld); return [v.x, v.z] }), n = P.length, giro = m.chiuso && n === 4 ? { x: P.reduce((a, q) => a + q[0], 0) / 4, z: P.reduce((a, q) => a + q[1], 0) / 4, w: Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / 2, d: Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]) / 2 } : null // uno per cosa, non per lato
        for (let i = 0; i + 1 < n + (m.chiuso ? 1 : 0); i++) {
          const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), pezzi = Math.max(1, Math.ceil(L / CASELLA))
          for (let k = 0; k < pezzi; k++) {
            const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A = q(k / pezzi), B = q((k + 1) / pezzi)
            if (libero(...A) || libero(...B) || libero((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)) continue
            const s = { ax: A[0], az: A[1], bx: B[0], bz: B[1], tipo: m.tipo, alto: m.alto ?? 1.2, maglia: m.maglia, giro, dentro: o, casa: !!o.userData.stazione }; this.aggiungi(s)
          }
        }
      }
    })
  }
  /** Un tratto che ferma: { ax, az, bx, bz, tipo, alto, … }. */
  aggiungi(s) { this.lista.push(s); for (let I = Math.floor((Math.min(s.ax, s.bx) - 1) / CASELLA); I <= Math.floor((Math.max(s.ax, s.bx) + 1) / CASELLA); I++) for (let J = Math.floor((Math.min(s.az, s.bz) - 1) / CASELLA); J <= Math.floor((Math.max(s.az, s.bz) + 1) / CASELLA); J++) { const c = chiave(I, J); (this.celle.get(c) ?? this.celle.set(c, []).get(c)).push(s) } }
  /** C'è già una barriera a meno di r da lì? */
  vicine(x, z, r) { for (const s of this.celle.get(chiave(Math.floor(x / CASELLA), Math.floor(z / CASELLA))) ?? []) { const dx = s.bx - s.ax, dz = s.bz - s.az, k = limita(((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - s.ax - dx * k, z - s.az - dz * k) < r) return true } return false }
  /** Andando da (x0, z0) a (x, z) si tocca qualcosa? `y` è la quota degli sci: saltando si passa sopra. */
  tocca(x0, z0, x, z, y = -1e9) {
    // Passi più corti del margine delle celle. Vale il primo contatto
    // del disco degli scarponi, anche quando si supera la rete in un passo.
    const n = Math.max(1, Math.ceil(Math.hypot(x - x0, z - z0) / .6))
    for (let i = 0; i < n; i++) {
      const vx = (x - x0) / n, vz = (z - z0) / n
      const ax = x0 + i * vx, az = z0 + i * vz
      const V = this.celle.get(chiave(Math.floor((ax + vx) / CASELLA), Math.floor((az + vz) / CASELLA)))
      if (!V) continue
      let meglio = null, min = Infinity
      for (const s of V) {
        if (this.aPiedi && s.casa || s.piano && !(this.corsa > s.piano)) continue // un varco: piano ci si passa in mezzo, di corsa ci si sbatte
        const dx = s.bx - s.ax, dz = s.bz - s.az, L = Math.hypot(dx, dz)
        if (!L) continue
        const tx = dx / L, tz = dz / L
        const q = (ax - s.ax) * tx + (az - s.az) * tz
        const h = (ax - s.ax) * tz - (az - s.az) * tx, lato = Math.sign(h) || 1
        const vn = (vz * tx - vx * tz) * lato, vt = vx * tx + vz * tz
        if (Math.abs(h) - Math.max(0, vn) > RAGGIO) continue
        let t = vn > 0 ? Math.max(0, (Math.abs(h) - RAGGIO) / vn) : Infinity
        let lungo = q + vt * t, nx = tz * lato, nz = -tx * lato
        if (t > 1 || lungo < 0 || lungo > L) {
          // Anche i due estremi sono solidi, ma si può sfiorarli.
          lungo = q < L / 2 ? 0 : L
          const c = toccaCerchio(ax, az, ax + vx, az + vz, s.ax + tx * lungo, s.az + tz * lungo, RAGGIO)
          if (!c?.pieno) continue
          t = c.t; nx = c.nx; nz = c.nz
        }
        if (t >= min) continue
        const px = s.ax + tx * lungo, pz = s.az + tz * lungo
        if (y > this.altezza(px, pz) + s.alto || s.varchi?.some(([a, b]) => Math.hypot(a - px, b - pz) < .95)) continue
        min = t; meglio = { s, px, pz, nx, nz, tempo: (i + t) / n }
      }
      if (meglio) return meglio
    }
    return null
  }
  /** Ferma la discesa `d` che era in (x0, z0). Restituisce true se ha toccato. */
  ferma(d, x0, z0, dt, massima = null) {
    if (this.presa) { if (this.presa.d === d && Math.hypot(d.x - x0, d.z - z0) < 4) return this.tieni(d, x0, z0, dt); this.presa.c.tenuto = false; this.presa = null }
    if (this.lascia > 0) { this.lascia -= dt; return false } // incastrato fra due pezzi: dopo un po' ti lascia andare
    if (Math.hypot(d.x - x0, d.z - z0) > 4) return false // ti hanno appena spostato
    // Se il passo è già stato deviato da un tronco o da una parete, riparti
    // dal contatto. La corda fra partenza e arrivo può tagliare un angolo.
    const tratto = this.urti?.ultimo
    let resto = dt
    if (d.caduta && tratto?.d === d && tratto.fineX === d.x && tratto.fineZ === d.z) {
      x0 = tratto.x; z0 = tratto.z; resto = Math.min(dt, tratto.dt)
      this.urti.ultimo = null
    }
    const daX = x0, daZ = z0; this.corsa = d.v
    let toccata = false, precedente
    for (let giro = 0; giro < 4; giro++) {
      const b = this.tocca(x0, z0, d.x, d.z, d.y ?? undefined); if (!b) break
      toccata = true
      const dove = d.caduta?.direzione ?? d.corsa ?? (d.attrezzo === 'tavola' ? d.moto : undefined) ?? d.rotta
      const vx = Math.sin(dove) * d.v, vz = -Math.cos(dove) * d.v
      const vn = Math.max(0, -(vx * b.nx + vz * b.nz)), tx = -b.nz, tz = b.nx, vt = vx * tx + vz * tz
      const rete = b.s.tipo === 'rete' || b.s.tipo === 'corda'
      d.x = b.px + b.nx * (RAGGIO + .001); d.z = b.pz + b.nz * (RAGGIO + .001)
      if (rete && vn > 1.2 && (b.s.maglia || b.s.tipo === 'corda')) { this.prendi(d, b, vn, vt); return true }
      if (this.urti?.barriera(d, b, vn, vx / (d.v || 1), vz / (d.v || 1))) { const J = this.urti.spesa, dopo = J === undefined ? vn * 0.62 : Math.sqrt(Math.max(0, vn * vn - 2 * J / 85)) * 0.94; d.v *= Math.hypot(vt, dopo) / (Math.hypot(vt, vn) || 1); this.urti.suChi(d, vn - dopo, b.nx, b.nz, 'scontro', true); break } // i joule spesi a rompere
      const forte = vn > (rete ? 1.7 : 1) * sogliaUrto(d); if (vn > 1.5) this.colpo = { v: vn, tipo: b.s.tipo }
      if (d.caduta) {
        // Una strisciata quasi parallela dissipa poco. Un secondo urto
        // contro la faccia adiacente può esaurire anche la tangente.
        const lungo = vt * (1 - (rete ? .65 : .30) * vn / (d.v || 1))
        const chiuso = precedente && (tx * precedente.nx + tz * precedente.nz) * lungo < -1e-6
        d.v = chiuso || Math.abs(lungo) < .02 ? 0 : Math.abs(lungo)
        if (d.v) d.caduta.direzione = Math.atan2(tx * lungo, -tz * lungo)
      } else if (forte && cadi(d, 'urto', undefined, undefined, datiUrto(b.nx, b.nz, vx, vz, vn))) {
        const lungo = vt * (rete ? .48 : .78), rimbalzo = vn * (rete ? .035 : .11)
        d.v = Math.hypot(lungo, rimbalzo)
        d.caduta.direzione = Math.atan2(tx * lungo + b.nx * rimbalzo, -(tz * lungo + b.nz * rimbalzo))
      } else {
        const lungo = Math.abs(vt) > 0.4 ? Math.sign(vt) : massima === null ? 1 : Math.sign(Math.sin(massima) * tx - Math.cos(massima) * tz) || 1
        const via = Math.min(1.2, rete ? 0.12 : vn * 0.4 / Math.max(1.5, Math.abs(vt)))
        const angolo = Math.atan2(tx * lungo + b.nx * via, -(tz * lungo + b.nz * via))
        if (forte) d.eventi?.push({ tipo: 'urto' })
        d.v = Math.max(1.6, rete ? Math.abs(vt) * (1 - Math.min(0.5, vn * 0.06)) : Math.hypot(vt * 0.9, vn * 0.4))
        if (d.attrezzo === 'tavola') d.moto = d.corsa = angolo
        else { d.rotta = angolo; d.corsa = undefined }
      }
      d.derapata = 0
      if (d.caduta) d.corsa = undefined
      if (!d.v || giro === (d.caduta ? 3 : 1)) break
      precedente = b
      x0 = d.x; z0 = d.z; resto *= 1 - b.tempo
      const viaDopo = d.caduta?.direzione ?? d.corsa ?? d.rotta
      d.x += Math.sin(viaDopo) * d.v * resto; d.z -= Math.cos(viaDopo) * d.v * resto
      if (d.caduta && this.urti?.residuo) {
        const q = this.urti.residuo(d, x0, z0)
        if (q) { x0 = q.x; z0 = q.z; resto = Math.min(resto, q.dt) }
      }
    }
    this.corsa = 0; if (d.caduta && this.separa(d, daX, daZ)) toccata = true
    this.fermo = toccata ? this.fermo + dt : Math.max(0, this.fermo - dt * 0.5); if (this.fermo > 3.5) { this.fermo = 0; this.lascia = 1.2 }
    return toccata
  }

  /** Recupera anche una sovrapposizione iniziale, compresi gli estremi
   * e i due lati di un angolo. Nessun impulso se ci si sta già allontanando. */
  separa(d, x0, z0) {
    const V = this.celle.get(chiave(Math.floor(d.x / CASELLA), Math.floor(d.z / CASELLA)))
    if (!V) return false
    let spostato = false, ultimoX = 0, ultimoZ = 0
    for (let giro = 0; giro < 4; giro++) {
      let dentro = false
      for (const s of V) {
        if (this.aPiedi && s.casa || s.piano) continue
        const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz
        if (!l2) continue
        const u = limita(((d.x - s.ax) * dx + (d.z - s.az) * dz) / l2, 0, 1)
        const x = s.ax + u * dx, z = s.az + u * dz, ax = d.x - x, az = d.z - z, r2 = ax * ax + az * az
        if (r2 >= RAGGIO * RAGGIO || d.y > this.altezza(x, z) + s.alto || s.varchi?.some(([a, b]) => Math.hypot(a - x, b - z) < .95)) continue
        const r = Math.sqrt(r2), lato = Math.sign((x0 - x) * dz - (z0 - z) * dx) || 1
        const nx = r > 1e-8 ? ax / r : lato * dz / Math.sqrt(l2), nz = r > 1e-8 ? az / r : -lato * dx / Math.sqrt(l2)
        // Se allontanarsi da un lato ci rispinge nell'altro, avanza
        // sulla tangente al primo fino all'incrocio dei due vincoli.
        const cos = nx * ultimoX + nz * ultimoZ, s2 = 1 - cos * cos
        const manca = RAGGIO + .001 - r
        if (cos < 0 && s2 > 1e-6 && manca * manca < 16 * s2) {
          d.x += (nx - cos * ultimoX) * manca / s2
          d.z += (nz - cos * ultimoZ) * manca / s2
        } else { d.x += nx * manca; d.z += nz * manca }
        ultimoX = nx; ultimoZ = nz; spostato = dentro = true
      }
      if (!dentro) break
    }
    return spostato
  }

  // ───────── La rete che ti prende: si tende, ti frena in un metro, e se è troppo va giù o si strappa (src/rete-viva.js)
  rete(s) { return this.reti.get(s.dentro) ?? this.reti.set(s.dentro, new ReteViva(s.dentro, s.maglia, s.alto, this.altezza)).get(s.dentro) }
  prendi(d, b, vn, vt) {
    const s = b.s, corda = s.tipo === 'corda', R = this.rete(s)
    this.urti?.barriera(d, b, vn, -b.nx, -b.nz); this.colpo = { v: vn, tipo: s.tipo }; const forte = vn > (corda ? 5 : 1.7) * sogliaUrto(d); if (forte && !d.caduta && cadi(d, corda ? 'scontro' : 'urto', undefined, undefined, datiUrto(b.nx, b.nz, -b.nx * vn - b.nz * vt, -b.nz * vn + b.nx * vt, vn))) d.caduta.secco = 0.5
    this.presa = { d, s, R, c: R.colpo(b.px, b.pz, -b.nx, -b.nz), nx: b.nx, nz: b.nz, vn, vt, v0: vn, pen: 0, t: 0, corda, sfilati: false }
    d.derapata = 0; d.corsa = undefined
    if (d.caduta) d.caduta.direzione = Math.atan2(-b.nx * vn - b.nz * vt, b.nz * vn - b.nx * vt)
  }
  /** Un passo dentro la rete. Forze per chilo di sciatore: la maglia tira come una molla e si mangia l'energia, i pali che si sfilano tengono con forza quasi costante. */
  tieni(d, x0, z0, dt) {
    const p = this.presa, { c, corda } = p, n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n, tx = -p.nz, tz = p.nx; p.t += dt; let x = x0, z = z0
    for (let i = 0; i < n; i++) {
      const giu = c.giu, K = corda ? 11 : 58 * (1 - 0.75 * giu), D = corda ? 0.5 : 2.6, f = Math.min(K * Math.max(0, p.pen), corda ? 9 : 48) + (p.vn > 0 ? D * p.vn : p.pen > 0 ? 7 * p.vn : 0)
      p.vn -= f * h; if (p.vn < -0.9) p.vn = -0.9; p.vt *= Math.exp(-h * (corda ? 0.4 : 1.7)); p.pen += p.vn * h; x += (-p.nx * p.vn + tx * p.vt) * h; z += (-p.nz * p.vn + tz * p.vt) * h; c.x += tx * p.vt * h; c.z += tz * p.vt * h
      if (p.vn > 0 && p.pen > (corda ? 0.45 : 0.85)) c.giu = Math.min(1, c.giu + p.vn * h * (corda ? 1.4 : 0.85)) // i pali escono dalla neve
      if (!c.squarcio && p.vn > (corda ? 0.8 : 7.5) && p.pen > (corda ? 0.75 : 1.25)) { this.strappa(p, x, z); p.vn *= corda ? 0.92 : 0.6; break }
    }
    d.x = x; d.z = z; c.a = Math.max(0, p.pen - 0.16); c.w = p.vn; if (c.giu > 0.12 && !p.sfilati) { p.sfilati = true; this.apre(p); this.urti?.suona('legno', 0.35, c.x, c.z); for (const l of [-2.1, 0, 2.1]) { const X = c.x + tx * l, Z = c.z + tz * l; this.urti?.strappo(X, this.altezza(X, Z), Z, -p.nx * 2, -p.nz * 2, corda ? 2 : 5) } }
    d.v = Math.hypot(p.vn, p.vt)
    const uscita = Math.atan2(-p.nx * p.vn + tx * p.vt, -(-p.nz * p.vn + tz * p.vt))
    if (d.caduta && d.v > 1e-6) d.caduta.direzione = uscita
    const via = c.squarcio || (p.vn <= 0 && (p.pen < 0.06 || c.giu > 0.45)) || p.t > 2.6; if (!via) { if (!d.caduta) d.rotta += Math.atan2(Math.sin(this.lungo(d, p) - d.rotta), Math.cos(this.lungo(d, p) - d.rotta)) * (1 - Math.exp(-dt * 5)); return true }
    this.presa = null; if (c.giu > 0.12) { c.giu = Math.max(c.giu, c.giu > 0.5 ? 1 : c.giu) } c.tenuto = false; c.w = 0
    if (c.squarcio) { if (!d.caduta) d.rotta = uscita; return true }
    if (c.giu > 0.45) { this.lascia = 0.4; if (!d.caduta) d.v = Math.max(1.4, d.v); return true } // sdraiato sulla rete: da lì si esce come si vuole
    const fuori = RAGGIO + 0.03 - ((d.x - p.s.ax) * p.nx + (d.z - p.s.az) * p.nz); if (fuori > 0 && fuori < 1.5) { d.x += p.nx * fuori; d.z += p.nz * fuori } if (!d.caduta) { d.rotta = this.lungo(d, p); d.v = Math.max(1.6, Math.abs(p.vt)) } else d.v = Math.min(d.v, 0.6)
    return true
  }
  /** Lungo la rete, dalla parte dove andavi (o in discesa), appena voltato verso la pista. */
  lungo(d, p) { const tx = -p.nz, tz = p.nx, l = Math.abs(p.vt) > 0.4 ? Math.sign(p.vt) : this.altezza(d.x + tx, d.z + tz) < this.altezza(d.x - tx, d.z - tz) ? 1 : -1; return Math.atan2(tx * l + p.nx * 0.15, -(tz * l + p.nz * 0.15)) }
  strappa(p, x, z) {
    const { c, s, R } = p; c.squarcio = 1; R.taglia(c); this.apre(p); p.sfilati = true; const U = this.urti; if (!U) return; U.suona(p.corda ? 'legno' : 'stoffa', 1, x, z, true); U.conti.rotti++
    const y = this.altezza(x, z), vx = -p.nx * p.vn, vz = -p.nz * p.vn; if (!p.corda) for (let i = 0; i < 2; i++) U.schegge.lancia('tubo', x + (i - 0.5) * -p.nz, y + 0.9, z + (i - 0.5) * p.nx, vx * 0.6, 1.2, vz * 0.6, { colore: '#d9a21c', scala: [1, 1, 1], gira: 0.6 }); U.strappo(x, y, z, vx * 0.4, vz * 0.4, 8)
  }
  /** Da qui si passa, finché non la rimettono su. */
  apre(p) {
    if (p.aperta) return; p.aperta = true; const { c, R } = p, V = [-2, -1, 0, 1, 2].map((l) => [c.x - p.nz * l * 0.95, c.z + p.nx * l * 0.95]), S = this.lista.filter((s) => s.dentro === p.s.dentro && Math.min(Math.hypot(s.ax - c.x, s.az - c.z), Math.hypot(s.bx - c.x, s.bz - c.z)) < 14)
    for (const s of S) (s.varchi ??= []).push(...V); this.urti?.storia.push({ x: c.x, z: c.z, t: this.urti.t, spenti: [], copie: [], ost: [], pezzi: [], torna: () => { for (const s of S) { s.varchi = s.varchi?.filter((v) => !V.includes(v)); if (!s.varchi?.length) s.varchi = null } R.rialza(c) } })
  }
  muovi(t) { const dt = Math.min(0.05, t - this.tPrima); this.tPrima = t; if (dt > 0) for (const R of this.reti.values()) if (R.colpi.length) R.passo(dt) }
}
