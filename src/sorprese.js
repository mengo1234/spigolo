// Quello che si trova uscendo dalla pista: trampolini di neve, stelle alpine nascoste, lo yeti, i pupazzi.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { VENTO, grumo, metti, solido, tinto, tubo } from './oggetti.js'
import { bandiera, dipinto, pennellata, stampaVela } from './archi.js'
import { formaPupazzo, formaStella, stellaVera } from './premi.js'
import { sostanza } from './sostanze.js'
import { recinto } from './recinti.js'
import { scorta } from './scorta.js'
import { GIU, LARGO, LUNGO, MEZZO_BOX, PIANO, SU, boxParco, portaParco, profiloBox, profiloSalto, righeAtterraggio, righeIngresso, trampolino } from './parco-neve.js'

/** Numeri sempre uguali: le sorprese stanno sempre negli stessi posti. */
const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }

export class Sorprese {
  constructor({ scena, altezza, piste, vicina, coperto, rifugi, libero = () => true, centro = [0, 0], salvate = [], evita = [] }) {
    Object.assign(this, { scena, altezza, vicina, coperto })
    this.prese = new Set(salvate); this.t = 0
    const liberi = this.bordi(piste, rifugi)
    this.box = []
    // i trampolini guardano a valle (non lungo la pista, o il pendio ti porta di lato) e stanno abbastanza fuori da non farti riprendere dalla pista
    this.rampe = liberi.map((q) => this.aValle(q)).filter(Boolean).filter((_, i) => i % 2 === 0).slice(0, 26).map((q) => this.rampa(q))
    this.evita = evita
    this.parco = this.creaParco(piste, centro, libero)
    if (this.parco.length) { this.rampe.unshift(...this.parco.map((q, i) => this.rampa(q, i + 1))); this.insegna(this.parco[0]); this.arredaParco(libero) }
    const altri = liberi.filter((q) => !this.rampe.some((r) => Math.hypot(r.x - q.x, r.z - q.z) < 25)).sort((a, b) => caso(a.k, 5) - caso(b.k, 5))
    this.stelle = altri.slice(0, 12).map((q, i) => this.stella(q, i))
    this.pupazzi = altri.slice(12, 22).map((q) => this.pupazzo(q))
    this.yeti = altri[22] ? this.creaYeti(altri[22]) : null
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
    recinto(fila, { alto: 1.1, altezza: this.altezza, colore: '#c8501e', scena: this.scena })
    R.forEach((r, i) => {
      if (!(i % 2)) return
      const [x, z] = fuori(r, bordo(r) - 0.7, -6), { suolo, y, giro } = this.posto(x, z, r.tx, r.tz)
      scorta(this.scena).unico({ x, z, y, giro, r: 1, tipo: 'pezzi', suolo, fa: function* (B) { bandiera(B, [0, 0], { alto: 5.2, largo: 1, zona: i === 1 ? stampaVela('BRINA', '#d9a21c', '#17233a') : stampaVela('SNOWPARK', '#4a2f8f', '#c8501e') }) }, piedi: [[0, 0, 0.4]] })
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
          const lato = caso(k, 1) < 0.5 ? -1 : 1, fuori = p.w / 2 + 7 + caso(k, 2) * 9
          const x = ax + (bx - ax) * t / L + (bz - az) / L * lato * fuori, z = az + (bz - az) * t / L - (bx - ax) / L * lato * fuori
          const m = this.vicina(x, z).margine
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

  creaYeti(q) {
    const g = new THREE.Group(), Y = formaYeti()
    const pezzo = (forma, x, y, z, dove = g) => { const m = new THREE.Mesh(forma, solido()); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; dove.add(m); return m }
    pezzo(Y.corpo, 0, 0, 0); pezzo(Y.testa, 0, 2.32, 0.08)
    const braccia = [-1, 1].map((l, i) => { const b = new THREE.Group(); b.position.set(l * 0.6, 1.9, 0); pezzo(Y.braccia[i], 0, 0, 0, b); g.add(b); return b })
    g.position.set(q.x, this.altezza(q.x, q.z), q.z); this.scena.add(g)
    return { ...q, o: g, braccia, visto: 0, x0: q.x, z0: q.z }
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
    const y = this.yeti
    if (y) {
      const l = Math.hypot(d.x - y.o.position.x, d.z - y.o.position.z)
      if (!y.visto && l < 34) { y.visto = 0.001; out.push({ tipo: 'yeti' }) }
      if (y.visto) {
        y.visto += dt
        if (y.visto < 2.8) { y.o.rotation.y = Math.atan2(d.x - y.o.position.x, d.z - y.o.position.z); y.braccia[1].rotation.z = 2.5 + 0.5 * Math.sin(this.t * 11) } // saluta
        else if (y.visto < 10) { // e scappa
          const dx = y.o.position.x - d.x, dz = y.o.position.z - d.z, L = Math.hypot(dx, dz) || 1, x = y.o.position.x + dx / L * 7 * dt, z = y.o.position.z + dz / L * 7 * dt
          y.o.position.set(x, this.altezza(x, z) + Math.abs(Math.sin(this.t * 9)) * 0.25, z); y.o.rotation.y = Math.atan2(dx, dz)
          y.braccia.forEach((b, i) => { b.rotation.z = 0; b.rotation.x = Math.sin(this.t * 9 + i * Math.PI) * 1.2 })
        } else y.o.visible = false
        if (y.visto > 60 && Math.hypot(d.x - y.x0, d.z - y.z0) > 150) { y.visto = 0; y.o.visible = true; y.o.position.set(y.x0, this.altezza(y.x0, y.z0), y.z0); for (const b of y.braccia) b.rotation.set(0, 0, 0) }
      }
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

/** Lo yeti: pelo a ciuffi, muso grigio-azzurro, occhi vivi, zanne, manone e piedoni. */
function formaYeti() {
  const su = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), n = new THREE.Vector3(), M = new THREE.Matrix4(), uno = new THREE.Vector3(1, 1, 1)
  const pelo = (g, y0, y1) => tinto(g, (x, y) => (y < y0 ? '#b7c8e4' : y < y1 ? '#d7e1f1' : '#eef2f9'))
  /** Ciuffi sparsi sulla superficie di un ovale, con le punte in giù. */
  const ciuffi = (quanti, [cx, cy, cz], [rx, ry, rz], lungo, salta = () => false) => Array.from({ length: quanti }, (_, i) => {
    const y = 1 - 2 * (i + 0.5) / quanti, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = r * Math.cos(a), z = r * Math.sin(a)
    if (salta(x, y, z)) return null
    n.set(x / rx, y / ry - 2.6 * (1 - y * y * 0.6) / ry, z / rz).normalize()
    const L = lungo * (0.7 + 0.7 * caso(i, quanti)), g = new THREE.ConeGeometry(L * 0.26, L, 5, 1, true)
    g.applyMatrix4(M.compose(new THREE.Vector3(cx + x * rx * 0.97 + n.x * L * 0.3, cy + y * ry * 0.97 + n.y * L * 0.22, cz + z * rz * 0.97 + n.z * L * 0.3), q.setFromUnitVectors(su, n), uno))
    const quota = cy + y * ry
    return tinto(g, quota < 0.5 ? '#bccce6' : quota < 1.2 ? '#d5dfef' : i % 5 ? '#eef2f9' : '#dbe5f4')
  }).filter(Boolean)
  const ovale = (r, s, dove, y0, y1, seme) => pelo(metti(grumo(r, 0.1, seme, 24), dove, [0, 0, 0], s), y0, y1)
  const palla = (r, dove, colore, s = null, k = 14) => tinto(metti(new THREE.SphereGeometry(r, k, Math.round(k * 0.7)), dove, [0, 0, 0], s), colore)
  const zanna = (dove, giu, r, h, colore) => tinto(metti(new THREE.ConeGeometry(r, h, 6), dove, [giu, 0, 0]), colore)

  const corpo = [ovale(0.66, [1, 1.15, 0.86], [0, 1.45, 0], 1.0, 1.65, 1), ...ciuffi(400, [0, 1.45, 0], [0.66, 0.76, 0.57], 0.145, (x, y, z) => z > 0.75 && Math.abs(x) < 0.45 && y < 0.45 && y > -0.6),
    palla(0.4, [0, 1.32, 0.33], '#c3d2ea', [0.92, 1.12, 0.66], 20)]
  for (const l of [-1, 1]) {
    corpo.push(ovale(0.27, [1, 1.7, 1], [l * 0.31, 0.55, 0], 0.35, 0.75, 4), ...ciuffi(90, [l * 0.31, 0.55, 0], [0.27, 0.46, 0.27], 0.13), palla(0.22, [l * 0.34, 0.11, 0.14], '#7c92b2', [1.05, 0.55, 1.5]))
    for (const k of [-1, 0, 1]) corpo.push(zanna([l * 0.34 + k * 0.11, 0.07, 0.47 - Math.abs(k) * 0.03], Math.PI / 2, 0.035, 0.13, '#2b3344'))
  }
  const testa = [ovale(0.4, [1.04, 1, 0.95], [0, 0.04, -0.02], -0.25, 0.1, 2), ...ciuffi(190, [0, 0.04, -0.02], [0.41, 0.4, 0.38], 0.105, (x, y, z) => z > 0.45 && y < 0.55),
    palla(0.29, [0, -0.02, 0.2], '#8ba3c4', [1, 0.95, 0.72], 22), palla(0.075, [0, -0.02, 0.43], '#46597a', [1.35, 0.9, 1]),
    palla(0.125, [0, -0.16, 0.355], '#1c2232', [1.15, 0.62, 0.6]), palla(0.06, [0, -0.2, 0.41], '#e0606e', [1.2, 0.5, 0.6])]
  for (const l of [-1, 1]) testa.push(palla(0.067, [l * 0.115, 0.085, 0.37], '#ffffff'), palla(0.038, [l * 0.11, 0.083, 0.428], '#10131a'), palla(0.013, [l * 0.097, 0.1, 0.463], '#ffffff', null, 8),
    tubo([l * 0.035, 0.155, 0.43], [l * 0.21, 0.2, 0.36], 0.042, '#eef2f9'), zanna([l * 0.065, -0.135, 0.43], Math.PI, 0.023, 0.08, '#ffffff'), palla(0.085, [l * 0.39, 0.04, 0.02], '#8ba3c4', [0.6, 1, 0.8]))
  for (let k = -2; k <= 2; k++) testa.push(tinto(metti(new THREE.ConeGeometry(0.055, 0.24, 5), [k * 0.07, 0.45 - Math.abs(k) * 0.02, 0.05 - Math.abs(k) * 0.02], [0.35, 0, -k * 0.32]), '#eef2f9'))
  const braccia = [-1, 1].map((l) => {
    const B = [ovale(0.21, [1, 2.3, 1], [l * 0.09, -0.4, 0], -0.55, -0.2, 3 + l), ...ciuffi(120, [l * 0.09, -0.4, 0], [0.21, 0.48, 0.21], 0.13), palla(0.17, [l * 0.14, -0.92, 0.03], '#7c92b2', [1, 1.15, 0.9])]
    for (const k of [-1, 0, 1]) B.push(zanna([l * 0.14 + k * 0.085, -1.11, 0.07], Math.PI, 0.03, 0.14, '#2b3344'))
    B.push(tubo([l * 0.14 - l * 0.11, -0.9, 0.06], [l * 0.14 - l * 0.2, -1.0, 0.14], 0.045, '#7c92b2'))
    return mergeGeometries(B)
  })
  return { corpo: mergeGeometries(corpo), testa: mergeGeometries(testa), braccia }
}
