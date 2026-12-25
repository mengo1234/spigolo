// La pista si deve capire da lontano: i due bordi segnati del suo colore (più larghi e pieni quanto più sono lontani), le paline,
// le frecce che indicano la discesa, i cartelli con il nome all'inizio e i bolli numerati lungo il bordo destro.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TINTA } from './aperto.js'
import { doppio, fondi, scatola, stampa, tinto, tubo, zona } from './oggetti.js'

export function segnaPiste({ scena, altezza, piste, vicina, sgombro = () => true }) {
  const nastro = new Map(), dentro = new Map(), frecce = new Map(), pali = []
  const nel = (m, c) => m.get(c) ?? m.set(c, []).get(c)
  const punto = (v, x, z, su) => v.push(x, altezza(x, z) + su, z)
  // dentro un'altra pista (agli incroci) il bordo non si disegna, se no sembra un muro in mezzo
  const libero = (x, z) => vicina(x, z).margine < 1.6
  for (const p of piste) {
    const P = []
    for (let i = 0, t = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); for (; t < L; t += 5) P.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t -= L }
    if (P.length < 4) continue
    if (altezza(...P.at(-1)) > altezza(...P[0])) P.reverse()
    const dir = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m] })
    const mezza = p.w / 2
    for (const l of [-1, 1]) {
      const lato = (i, d) => [P[i][0] - dir[i][1] * l * d, P[i][1] + dir[i][0] * l * d]
      for (let i = 0; i + 1 < P.length; i++) {
        const a = lato(i, mezza), b = lato(i + 1, mezza), c = lato(i, mezza - 0.7), e = lato(i + 1, mezza - 0.7)
        if (!libero(...a) || !libero(...b)) continue
        const v = nel(nastro, p.c)
        for (const q of [a, b, c, b, e, c]) punto(v, q[0], q[1], 0.14)
        // i vertici interni sanno da che parte allargarsi quando sono lontani
        const w = nel(dentro, p.c), D = (j) => [dir[j][1] * l, -dir[j][0] * l]
        for (const q of [null, null, D(i), null, D(i + 1), D(i)]) w.push(q ? q[0] : 0, 0, q ? q[1] : 0)
        if (i % 5 === 0) pali.push({ x: a[0], z: a[1], c: p.c })
      }
    }
    for (let i = 8; i + 2 < P.length; i += 12) { // una freccia ogni 60 metri, a terra, con la punta a valle
      const [tx, tz] = dir[i], v = nel(frecce, p.c), q = (a, l) => [P[i][0] + tx * a - tz * l, P[i][1] + tz * a + tx * l]
      for (const t of [[q(1.5, 0), q(-0.4, -1.3), q(0.35, 0)], [q(1.5, 0), q(0.35, 0), q(-0.4, 1.3)]]) for (const s of t) punto(v, s[0], s[1], 0.13)
    }
  }
  const stendi = (mappa, opacita, largo) => {
    for (const [c, v] of mappa) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: TINTA[c] ?? 0xd3231f, transparent: true, opacity: opacita, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
      if (largo) { g.setAttribute('dentro', new THREE.Float32BufferAttribute(largo.get(c), 3)); allarga(m.material) }
      m.renderOrder = 1; scena.add(m)
    }
  }
  stendi(nastro, 0.55, dentro); stendi(frecce, 0.38)
  cartelli(scena, altezza, piste, sgombro)
  const asta = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 5, 1, true).translate(0, 0.85, 0), new THREE.MeshBasicMaterial(), pali.length)
  // poche facce: ce ne sono più di mille, sempre disegnate
  const punta = mergeGeometries([tinto(new THREE.ConeGeometry(0.13, 0.42, 5, 1, true).translate(0, 1.9, 0), '#ff7a1a'), tinto(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 5, 1, true).translate(0, 1.58, 0), '#ffffff')])
  const cima = new THREE.InstancedMesh(punta, new THREE.MeshBasicMaterial({ vertexColors: true }), pali.length)
  const o = new THREE.Object3D(), colore = new THREE.Color()
  pali.forEach((q, i) => { o.position.set(q.x, altezza(q.x, q.z), q.z); o.updateMatrix(); asta.setMatrixAt(i, o.matrix); cima.setMatrixAt(i, o.matrix); asta.setColorAt(i, colore.setHex(TINTA[q.c] ?? 0xd3231f)) })
  asta.frustumCulled = cima.frustumCulled = false; scena.add(asta, cima)
  return pali.length
}

/** Da lontano il bordo si allarga verso il centro e diventa pieno: la pista si legge anche quando è tutto bianco. */
function allarga(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dentro; varying float vLontano;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLontano=smoothstep(45.,320.,distance(transformed,cameraPosition)); transformed+=dentro*vLontano*2.3; transformed.y+=vLontano*.5;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLontano;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a=mix(diffuseColor.a,.93,vLontano);')
  }
  m.customProgramCacheKey = () => 'allarga'
}

/** All'inizio di ogni pista un cartellone col nome, e lungo il bordo destro i bolli col numero, come in montagna. */
function cartelli(scena, altezza, piste, libero) {
  const solidi = [], teli = [], fatti = [], esa = (c) => '#' + (TINTA[c] ?? 0xd3231f).toString(16).padStart(6, '0')
  const sigla = (p) => String(p.r || (p.n || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 2)).slice(0, 3)
  const bollo = (p) => zona(`b${sigla(p)}${p.c}`, 96, 96, (x) => {
    x.fillStyle = '#fff'; x.beginPath(); x.arc(48, 48, 46, 0, 7); x.fill(); x.fillStyle = esa(p.c); x.beginPath(); x.arc(48, 48, 39, 0, 7); x.fill()
    x.fillStyle = '#fff'; x.font = `800 ${sigla(p).length > 2 ? 40 : 52}px "Barlow Condensed", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sigla(p), 48, 51)
  })
  for (const p of piste) {
    if (p.p.length < 2) continue
    let P = p.p
    if (altezza(...P.at(-1)) > altezza(...P[0])) P = [...P].reverse()
    // il verso della discesa e il punto a `q` metri dall'inizio, sul bordo destro
    const lungo = (q) => {
      let i = 0, L = 0
      for (; i + 1 < P.length; i++) { L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (q <= L) break; q -= L }
      if (i + 1 >= P.length) return null
      const [ax, az] = P[i], [bx, bz] = P[i + 1], tx = (bx - ax) / (L || 1), tz = (bz - az) / (L || 1), d = p.w / 2 + 1.1
      return { x: ax + tx * q - tz * d, z: az + tz * q + tx * d, tx, tz }
    }
    const palo = (s, alto, spesso, colore) => solidi.push(tubo([s.x, altezza(s.x, s.z) - 0.3, s.z], [s.x, altezza(s.x, s.z) + alto, s.z], spesso, colore, 6))
    const faccia = (r, w, h, [x, y, z], s) => { const giro = Math.atan2(-s.tx, -s.tz), c = Math.cos(giro), q = Math.sin(giro); for (const g of doppio(r, w, h, [0, 0, 0], 0.03)) { g.applyMatrix4(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z)); teli.push(g) } return [c, q] }
    for (let q = 90, s; (s = lungo(q)); q += 140) {
      if (!libero(s.x, s.z)) continue // non fra le code degli impianti e contro i rifugi
      palo(s, 2.5, 0.06, '#ff7a1a')
      faccia(bollo(p), 1.05, 1.05, [s.x, altezza(s.x, s.z) + 3.0, s.z], s)
    }
    // il cartellone va al primo posto sgombro dall'inizio (non dentro le code di un impianto)
    const s = [10, 28, 46, 66, 90].map(lungo).find((s) => s && [-1.6, 1.6, 4].every((d) => libero(s.x - s.tz * d, s.z + s.tx * d))), [x0, z0] = P[0]
    if (!s || !p.n || p.w < 26 || fatti.some(([n, a, b]) => n === p.n && Math.hypot(a - x0, b - z0) < 250)) continue
    fatti.push([p.n, x0, z0])
    const testo = p.n, r = zona(`p${testo}${p.r}${p.c}`, 384, 96, (x) => {
      x.scale(0.75, 0.75)
      x.fillStyle = esa(p.c); x.fillRect(0, 0, 512, 128); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 116)
      x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 42, 0, 7); x.fill(); x.fillStyle = esa(p.c); x.font = '800 50px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sigla(p), 64, 67)
      x.fillStyle = '#fff'; x.font = '800 66px "Barlow Condensed", sans-serif'; x.fillText(testo, 312, 67, 370)
    })
    const giro = Math.atan2(-s.tx, -s.tz), lx = Math.cos(giro), lz = -Math.sin(giro), largo = 5.2
    // il cartellone sporge verso fuori, i due pali ai lati
    const cx = s.x - s.tz * 1.6, cz = s.z + s.tx * 1.6, y = Math.max(altezza(cx - lx * largo / 2, cz - lz * largo / 2), altezza(cx + lx * largo / 2, cz + lz * largo / 2))
    for (const l of [-1, 1]) { const px = cx + lx * l * (largo / 2 - 0.25), pz = cz + lz * l * (largo / 2 - 0.25); solidi.push(tubo([px, altezza(px, pz) - 0.3, pz], [px, y + 3.5, pz], 0.09, '#2a2f3a', 8)) }
    faccia(r, largo, 1.3, [cx, y + 3.0, cz], s)
    solidi.push(scatola(largo + 0.2, 0.16, 0.22, '#eef3fb', [cx, y + 3.74, cz], [0, giro, 0]))
  }
  if (!solidi.length) return
  const m = fondi(solidi, undefined, false); scena.add(m, new THREE.Mesh(mergeGeometries(teli), stampa()))
}
