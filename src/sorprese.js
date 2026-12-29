// Quello che si trova uscendo dalla pista: trampolini di neve, stelle alpine nascoste, i pupazzi. Lo yeti sta in yeti.js.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { VENTO, grumo, metti, solido, tinto, tubo } from './oggetti.js'
import { bandiera, dipinto, pennellata, stampaVela } from './archi.js'
import { velaMarca } from './stampe-marche.js'
import { formaPupazzo, formaStella, stellaVera } from './premi.js'
import { sostanza } from './sostanze.js'
import { recinto } from './recinti.js'
import { scorta } from './scorta.js'
import { GIU, LARGO, LUNGO, MEZZO_BOX, PIANO, SU, boxParco, portaParco, profiloBox, profiloSalto, righeAtterraggio, righeIngresso, trampolino } from './parco-neve.js'

/** Numeri sempre uguali: le sorprese stanno sempre negli stessi posti. */
const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }

export class Sorprese {
  constructor({ scena, altezza, piste, vicina, coperto, rifugi, libero = () => true, centro = [0, 0], salvate = [], evita = [], alberi = () => [] }) {
    Object.assign(this, { scena, altezza, vicina, coperto, alberi, libero })
    this.prese = new Set(salvate); this.t = 0
    const liberi = this.bordi(piste, rifugi)
    this.box = []
    // i trampolini guardano a valle (non lungo la pista, o il pendio ti porta di lato) e stanno abbastanza fuori da non farti riprendere dalla pista
    this.rampe = liberi.map((q) => this.aValle(q)).filter(Boolean).filter((_, i) => i % 2 === 0).filter((q) => !this.alberato(q)).slice(0, 26).map((q) => this.rampa(q))
    this.evita = evita
    this.parco = this.creaParco(piste, centro, libero)
    if (this.parco.length) { this.rampe.unshift(...this.parco.map((q, i) => this.rampa(q, i + 1))); this.insegna(this.parco[0]); this.arredaParco(libero) }
    const altri = liberi.filter((q) => !this.rampe.some((r) => Math.hypot(r.x - q.x, r.z - q.z) < 25)).sort((a, b) => caso(a.k, 5) - caso(b.k, 5))
    this.stelle = altri.slice(0, 12).map((q, i) => this.stella(q, i))
    this.pupazzi = altri.slice(12, 22).map((q) => this.pupazzo(q))
  }

  /** Lo snowpark: cinque trampolini in fila a lato di una pista, sul tratto adatto più vicino a dove si parte. */
  creaParco(piste, [cx, cz], libero) {
    let meglio = null
    for (const p of piste) {
      const P = [] // la pista ricampionata ogni 10 metri, da monte a valle
      for (let i = 0, t = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); for (; t < L; t += 10) P.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t -= L }
      if (P.length < 36) continue
      if (this.altezza(...P.at(-1)) > this.altezza(...P[0])) P.reverse()
      const verso = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m, m] }
      for (let i = 0; i + 35 < P.length; i += 3) {
        const [tx, tz, L] = verso(P[i], P[i + 35]), dist = Math.hypot(P[i][0] - cx, P[i][1] - cz)
        if (L < 300 || (meglio && dist >= meglio.dist)) continue
        // il tratto dev'essere abbastanza dritto e né piatto né un muro
        let va = true
        for (let k = 0; k < 35 && va; k += 7) { const [ux, uz, m] = verso(P[i + k], P[i + k + 7]), pend = (this.altezza(...P[i + k]) - this.altezza(...P[i + k + 7])) / m; va = pend > 0.1 && pend < 0.45 && ux * tx + uz * tz > 0.85 }
        if (!va) continue
        const scarto = Math.max(3, p.w / 4)
        const rampe = [5, 12, 19, 26, 33].map((k) => { const [ux, uz] = verso(P[i + k - 1], P[i + k + 1]); return { x: P[i + k][0] - uz * scarto, z: P[i + k][1] + ux * scarto, tx: ux, tz: uz, scarto, largo: p.w } })
        // lontano dalle partenze delle gare: due archi in fila confondono, e entrando nel parco partiva il cronometro
        const porta = { x: rampe[0].x - rampe[0].tx * 16, z: rampe[0].z - rampe[0].tz * 16 }
        if (this.evita.some(([a, b]) => [porta, ...rampe].some((q) => Math.hypot(q.x - a, q.z - b) < 50))) continue
        if (rampe.every((r) => libero(r.x, r.z))) meglio = { dist, rampe }
      }
    }
    return meglio?.rampe ?? []
  }

  insegna(r) {
    const x = r.x - r.tx * 16, z = r.z - r.tz * 16, m = 4.8, { suolo, y, giro } = this.posto(x, z, r.tx, r.tz), S = scorta(this.scena)
    S.unico({ x, z, y, giro, r: 10, tipo: 'archi', suolo, fa: (B) => portaParco(B, { mezzo: m }), piedi: [[-m, 0, 0.75], [m, 0, 0.75], [-m - 2.9, -0.4, 0.4], [m + 2.9, -0.4, 0.4], [-m - 1.2, -9, 0.35], [m + 1.2, -9, 0.35]] })
    this.sullaNeve(righeIngresso(suolo, m), x, y, z, giro)
  }
  /** Il posto di un oggetto che guarda a valle (tx, tz): giro, quota, e la neve nelle sue coordinate. */
  posto(x, z, tx, tz) { const y = this.altezza(x, z); return { y, giro: Math.atan2(tx, tz), suolo: (a, b) => this.altezza(x + a * tz + b * tx, z - a * tx + b * tz) - y } }
  sullaNeve(o, x, y, z, giro) { o.position.set(x, y, z); o.rotation.y = giro; this.scena.add(o) }

  /** Box e tubi nella corsia accanto ai salti, le reti sul bordo e le bandiere alte che si vedono da lontano. */
  arredaParco(libero) {
    const R = this.parco, fuori = (r, d, a = 0) => [r.x - r.tz * d + r.tx * a, r.z + r.tx * d + r.tz * a]
    const COLORI = ['#c4521c', '#23569c', '#a81f5a']
    for (let i = 0; i < 3; i++) {
      // dall'altra parte della pista rispetto ai salti (il margine è positivo dentro la pista)
      const r = R[i], posto = [-2, -1.7, -1.4].map((k) => fuori(r, k * r.scarto, 32)).find(([x, z]) => libero(x, z) && this.vicina(x, z).margine > 1.5)
      if (!posto) continue
      // allineato alla pista in quel punto, così ci si arriva sopra dritti
      const [x, z] = posto, P = this.vicina(x, z), verso = P.tx * r.tx + P.tz * r.tz < 0 ? -1 : 1
      this.creaBox({ x, z, tx: P.tx * verso, tz: P.tz * verso, tubo: i === 1 }, COLORI[i], i)
    }
    const bordo = (r) => Math.max(4.4, r.largo / 2 - r.scarto + 0.8)
    const fila = [fuori(R[0], bordo(R[0]), -10), ...R.map((r) => fuori(r, bordo(r))), fuori(R.at(-1), bordo(R.at(-1)), 20)]
    // la rete si apre dove passa la rincorsa di un trampolino fuori dal parco
    let tratto = []; const altri = this.rampe.filter((r) => !R.includes(r)), chiudi = () => { if (tratto.length > 1) recinto(tratto, { alto: 1.1, altezza: this.altezza, colore: '#c8501e', scena: this.scena }); tratto = [] }
    for (let i = 0; i + 1 < fila.length; i++) {
      const [ax, az] = fila[i], [bx, bz] = fila[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2)
      for (let k = i ? 1 : 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (this.corridoio(x, z, 4, altri)) chiudi(); else tratto.push([x, z]) }
    }
    chiudi()
    R.forEach((r, i) => {
      if (!(i % 2)) return
      const [x, z] = fuori(r, bordo(r) - 0.7, -6), { suolo, y, giro } = this.posto(x, z, r.tx, r.tz)
      scorta(this.scena).unico({ x, z, y, giro, r: 1, tipo: 'pezzi', suolo, fa: function* (B) { bandiera(B, [0, 0], { alto: 5.2, largo: 1, zona: i === 1 ? velaMarca('bufera') : stampaVela('SNOWPARK', '#4a2f8f', '#c8501e') }) }, piedi: [[0, 0, 0.4]] })
    })
  }

  creaBox(b, colore, indice = 0) {
    const { suolo, y, giro } = this.posto(b.x, b.z, b.tx, b.tz)
    scorta(this.scena).unico({ x: b.x, z: b.z, y, giro, r: 4, tipo: 'archi', suolo, fa: (B) => boxParco(B, { tubo: b.tubo, colore, indice }) }); this.box.push(b)
  }

  /** Punti fuori pista ma vicino al bordo, con la direzione di discesa. */
  bordi(piste, rifugi) {
    const out = []; let k = 0
    for (const p of piste) {
      let resto = 60
      for (let i = 0; i + 1 < p.p.length; i++) {
        const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); let t = resto
        for (; t < L; t += 150) {
          k++
          const lato = caso(k, 1) < 0.5 ? -1 : 1, largo = p.l ? p.l[i] + (p.l[i + 1] - p.l[i]) * t / L : p.w, oltre = 7 + caso(k, 2) * 9
          // dal bordo vero in fuori: dove due piste si toccano si va avanti finché la neve non è più battuta; se di qua non c'è posto, dall'altra parte
          let x, z, m = 9
          for (const v of [lato, -lato]) for (let f = largo / 2 + oltre; m > -oltre && f < largo / 2 + oltre + 25; f += 4) { x = ax + (bx - ax) * t / L + (bz - az) / L * v * f; z = az + (bz - az) * t / L - (bx - ax) / L * v * f; m = this.vicina(x, z).margine }
          if (m > -4.5 || this.coperto(x, z) > 0.25 || rifugi.some((r) => Math.hypot(r.p[0] - x, r.p[1] - z) < 30) || out.some((q) => Math.hypot(q.x - x, q.z - z) < 40)) continue
          let tx = (bx - ax) / L, tz = (bz - az) / L
          if (this.altezza(x + tx * 6, z + tz * 6) > this.altezza(x - tx * 6, z - tz * 6)) { tx = -tx; tz = -tz }
          out.push({ x, z, tx, tz, k })
        }
        resto = t - L
      }
    }
    return out
  }

  aValle(q) {
    const gx = (this.altezza(q.x + 5, q.z) - this.altezza(q.x - 5, q.z)) / 10, gz = (this.altezza(q.x, q.z + 5) - this.altezza(q.x, q.z - 5)) / 10, G = Math.hypot(gx, gz)
    if (G < 0.12 || G > 0.5 || this.vicina(q.x, q.z).margine > -8.5) return null
    return { ...q, tx: -gx / G, tz: -gz / G }
  }

  /** Un albero vero, un pilone, una stazione o un rifugio nella rincorsa o nell'atterraggio: il trampolino va altrove. */
  alberato(q) { for (const [x, z] of this.alberi(q.x - 40, q.z - 40, 80)) if (this.corridoio(x, z, 3.5, [q])) return true; for (let u = -34; u < 18; u++) for (const v of [-1.5, 0, 1.5]) if (!this.libero(q.x + q.tx * u + q.tz * v, q.z + q.tz * u - q.tx * v)) return true; return false }

  /** Il corridoio di ogni trampolino, dalla rincorsa all'atterraggio: qui niente reti, alberi, arbusti e rocce. */
  corridoio(x, z, largo = 3, rampe = this.rampe) {
    return rampe.some((r) => { const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) return false; const u = dx * r.tx + dz * r.tz; return u > -34 && u < 20 && Math.abs(dx * r.tz - dz * r.tx) < largo })
  }

  /** Quanto il trampolino (o il box) alza la neve in (x, z): la fisica lo somma al terreno, e dal ciglio si vola. */
  quota(x, z) {
    for (const r of this.rampe) {
      const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 7 || Math.abs(dz) > 7) continue
      const u = dx * r.tx + dz * r.tz + LUNGO / 2, v = dx * r.tz - dz * r.tx
      if (u < 0 || u > LUNGO || Math.abs(v) > LARGO / 2) continue
      return profiloSalto(u, v)
    }
    for (const b of this.box) {
      const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue
      const u = dx * b.tx + dz * b.tz + PIANO / 2, v = dx * b.tz - dz * b.tx, lato = (MEZZO_BOX + 0.3 - Math.abs(v)) / 0.3
      if (lato > 0) return profiloBox(u) * Math.min(1, lato)
    }
    return 0
  }

  /** La rotta che porta in centro al trampolino che hai davanti, se stai già andando lì: basta stare in posizione. */
  mira(x, z, rotta) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta)
    for (const r of this.rampe) {
      const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 50 || Math.abs(dz) > 50) continue
      const u = dx * r.tx + dz * r.tz, v = dx * r.tz - dz * r.tx
      if (u < -45 || u > LUNGO / 2 || Math.abs(v) > 5 || fx * r.tx + fz * r.tz < 0.75) continue
      const a = u + 7 // un punto sull'asse del trampolino, qualche metro più avanti
      return Math.atan2(r.x + r.tx * a - x, z - r.z - r.tz * a)
    }
    return null
  }

  /** Metri al ciglio del trampolino che stai puntando, altrimenti null. */
  davanti(x, z, rotta) {
    const fx = Math.sin(rotta), fz = -Math.cos(rotta); let meglio = null
    for (const r of this.rampe) {
      const dx = r.x + r.tx * LUNGO / 2 - x, dz = r.z + r.tz * LUNGO / 2 - z, avanti = dx * fx + dz * fz
      if (avanti > -6 && avanti < 45 && Math.abs(dx * fz - dz * fx) < 5 && fx * r.tx + fz * r.tz > 0.5 && (meglio === null || avanti < meglio)) meglio = avanti
    }
    return meglio
  }

  /** La neve modellata (vedi parco-neve.js); nello snowpark anche il numero e le righe d'atterraggio. */
  rampa(q, numero = 0) {
    const { suolo, y, giro } = this.posto(q.x, q.z, q.tx, q.tz), colore = numero ? (numero % 2 ? '#1c5fb8' : '#c8285a') : '#c4521c'
    scorta(this.scena).unico({ x: q.x, z: q.z, y, giro, r: 3, tipo: numero ? 'archi' : 'pezzi', suolo, fa: (B) => trampolino(B, { colore, numero, seme: q.x * 0.37 + q.z * 0.11 }), piedi: numero ? [[-LARGO / 2 - 1.05, -LUNGO / 2 - 1.2, 0.3]] : [] })
    if (numero) this.sullaNeve(righeAtterraggio(suolo, colore), q.x, y, q.z, giro)
    return q
  }

  stella(q, i) {
    const F = (this.forme ??= {})
    F.fiore ??= formaStella(); F.oro ??= sostanza({ forte: 1.8 })
    F.fascio ??= fascio(); F.fusto ??= new THREE.CylinderGeometry(0.16, 0.6, 18, 10, 1, true).translate(0, 9, 0)
    const g = stellaVera(new THREE.Mesh(F.fiore, F.oro)); g.castShadow = true; g.userData.inAria = true
    const tutto = new THREE.Group(), y = this.altezza(q.x, q.z), suolo = (x, z) => this.altezza(q.x + x, q.z + z) - y
    const giro = (r) => Array.from({ length: 25 }, (_, k) => [r * Math.cos(k / 24 * Math.PI * 2), r * Math.sin(k / 24 * Math.PI * 2)])
    tutto.add(g, new THREE.Mesh(F.fusto, F.fascio), dipinto([pennellata(suolo, giro(1.12), giro(1.48), '#ffb01a', 1, 0.08), pennellata(suolo, giro(1.72), giro(1.9), '#ffc838', 0.9, 0.08)]))
    g.position.y = 1.15; g.rotation.x = 0.55; tutto.position.set(q.x, y, q.z); tutto.visible = !this.prese.has(i); this.scena.add(tutto)
    return { ...q, i, o: tutto, fiore: g }
  }

  pupazzo(q) {
    const F = (this.forme ??= {}); F.pupazzo ??= formaPupazzo()
    const g = new THREE.Group()
    const pezzi = F.pupazzo.map(([forma, dove]) => { const m = new THREE.Mesh(forma, sostanza()); m.position.set(...dove); m.castShadow = true; m.receiveShadow = true; m.userData.senzaPiede = true; g.add(m); return m })
    g.position.set(q.x, this.altezza(q.x, q.z), q.z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.scena.add(g)
    return { ...q, o: g, pezzi: pezzi.map((m) => ({ m, p: m.position.clone(), r: m.rotation.clone() })), rotto: 0 }
  }

  /** d: la discesa libera. Restituisce gli eventi di questo istante. */
  passo(dt, d) {
    this.t += dt; const out = []
    for (const s of this.stelle) {
      if (this.prese.has(s.i)) continue
      s.fiore.rotation.y = this.t * 2; s.fiore.position.y = 1 + 0.12 * Math.sin(this.t * 3 + s.i)
      if (Math.hypot(d.x - s.x, d.z - s.z) < 2.6) { this.prese.add(s.i); s.o.visible = false; out.push({ tipo: 'stella', n: this.prese.size, tot: this.stelle.length }) }
    }
    for (const p of this.pupazzi) {
      if (!p.rotto) {
        if (Math.hypot(d.x - p.x, d.z - p.z) < 1.2 && d.v > 3) { p.rotto = 0.001; p.spinta = [Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v]; out.push({ tipo: 'pupazzo' }) }
        continue
      }
      p.rotto += dt
      if (p.rotto < 1.6) p.pezzi.forEach((q, i) => { const T = p.rotto, ix = p.spinta[0] * 0.35 + (caso(i, p.k) - 0.5) * 3, iz = p.spinta[1] * 0.35 + (caso(p.k, i) - 0.5) * 3
        // i pezzi volano nel verso in cui andavi (nelle coordinate del pupazzo, che è girato)
        const a = p.o.rotation.y, lx = ix * Math.cos(a) - iz * Math.sin(a), lz = ix * Math.sin(a) + iz * Math.cos(a)
        q.m.position.set(q.p.x + lx * T, Math.max(0.1, q.p.y + (2 + caso(i, 9) * 2) * T - 4.9 * T * T), q.p.z + lz * T); q.m.rotation.x = q.r.x + T * (i + 1) * 2 })
      if (p.rotto > 45 && Math.hypot(d.x - p.x, d.z - p.z) > 80) { p.rotto = 0; for (const q of p.pezzi) { q.m.position.copy(q.p); q.m.rotation.copy(q.r) } }
    }
    return out
  }
}

// ───────── Le forme delle sorprese, costruite una volta sola

function fascio() { // un chiarore, non un tubo: sfuma ai lati, in alto e quando ci sei accanto
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: VENTO },
    vertexShader: 'varying vec3 vN,vV; varying float vY,vA; uniform float uT; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*vec3(normal.x,0.,normal.z); vV=-p.xyz; vY=position.y/18.; vA=atan(position.z,position.x); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vN,vV; varying float vY,vA; uniform float uT; void main(){ vec3 v=normalize(vec3(vV.x,0.,vV.z)); float f=abs(dot(normalize(vN),v)), l=length(vV); float a=pow(f,2.4)*pow(1.-vY,1.4)*smoothstep(3.,14.,l)*(.62+.10*sin(vA*5.+uT*.9)*sin(vY*9.-uT*1.3))*smoothstep(0.,.05,vY+.02); gl_FragColor=vec4(mix(vec3(1.,.62,.02),vec3(1.,.82,.25),vY),a); }' })
}

