// Recinto della Rinneralm. Le quote sono quelle dell'argine già scavato.
// X corre lungo il recinto, Z guarda il lago. I due occhielli sono sul lato del lago.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { corpo, vesti } from './materia.js'
import { qualita } from './qualita.js'

const OCCHIO = .106, RAGGIO = .006, ALTEZZE = [.55, 1.05]
const TAU = Math.PI * 2
const { sin, cos } = Math

function montante() {
  const parti = []
  function parte(g, classe, tinta) {
    const p = g.attributes.position, colori = new Float32Array(p.count * 3)
    const colore = new T.Color(tinta)
    for (let i = 0; i < p.count; i++) colore.toArray(colori, i * 3)
    g.deleteAttribute('uv')
    g.setAttribute('color', new T.BufferAttribute(colori, 3))
    parti.push(vesti(g, classe))
    return g
  }
  // Larice scortecciato. Il taglio obliquo e il labbro di neve seguono
  // lo stesso ovale; la testa resta visibile sul lato battuto dal vento.
  function tornio(profilo, colore, neve = false) {
    // Due fenditure rastremate nelle fibre, sui due lati del tronco.
    const angoli = [0]
    for (let k = 1; k <= 16; k++) {
      if (!neve && (k === 1 || k === 10)) angoli.push(k - .085, k, k + .085)
      else angoli.push(k)
    }
    const lati = angoli.length - 1
    const g = parte(new T.LatheGeometry(profilo.map(([r, y]) => new T.Vector2(r, y)), lati), neve ? 'opacoD' : 'asse', colore)
    const { position: p, color: c } = g.attributes
    for (let i = 0; i < p.count; i++) {
      const k = angoli[Math.floor(i / profilo.length)]
      const [r, y, luce] = profilo[i % profilo.length]
      const fessura = neve ? 0 : k === 1 ? T.MathUtils.smoothstep(y, .59, 1) : k === 10 ? T.MathUtils.smoothstep(.6-y, 0, .48) : 0
      const t = k * TAU / 16 + fessura * .009 * sin(22*y)
      const curvo = r * (1 + .044 * sin(3*t) + .024 * cos(7*t) - .055 * fessura)
      const x = curvo * sin(t), z = curvo * cos(t)
      const taglio = (.19*x + .046*z + .042*r*cos(5*t)) * T.MathUtils.smoothstep(y, 1.07, 1.11)
      p.setXYZ(i, x + (neve ? -.012 : 0), y + taglio, z)
      const grana = luce * (1 - .8*fessura) * (neve ? 1 : 1 + .13*cos(3*t + .4) + .19*sin(7*t - y * .2))
      c.setXYZ(i, c.getX(i) * grana, c.getY(i) * grana, c.getZ(i) * grana)
    }
    // Riunisci i vertici in asse: nessun triangolo nullo alle estremità.
    const indici = [], fine = profilo.length
    const centro = i => profilo[i % fine][0] === 0 ? i % fine : i
    for (let i = 0; i < g.index.count; i += 3) {
      const a = centro(g.index.getX(i)), b = centro(g.index.getX(i + 1)), d = centro(g.index.getX(i + 2))
      if (a !== b && b !== d && a !== d) indici.push(a, b, d)
    }
    g.setIndex(indici)
    g.computeVertexNormals()
    // La cucitura della rivoluzione ha vertici doppi, ma un'unica normale.
    const n = g.attributes.normal
    for (let i = 0; i < profilo.length; i++) {
      const j = i + lati * profilo.length
      const a = new T.Vector3().fromBufferAttribute(n, i).add(new T.Vector3().fromBufferAttribute(n, j)).normalize()
      n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(j, a.x, a.y, a.z)
    }
  }
  tornio([[.085, -.24, .33], [.084, .032, .56], [.081, .14, .96], [.077, .50, .98],
    [.077, .55, .50], [.076, .59, .93], [.071, 1, 1], [.071, 1.05, .58], [.07, 1.10, .97],
    [.069, 1.118, .97], [.063, 1.125, 1.4], [0, 1.125, 1.18]], 0x806149)
  tornio([[0, 1.111, .49], [.071, 1.111, .56], [.082, 1.124, .78], [.077, 1.147, .96],
    [.058, 1.162, 1], [.033, 1.169, .99], [0, 1.172, 1]], 0xe7f0ff, true)
  for (const y of ALTEZZE) {
    const r = y < 1 ? .083 : .077
    const profilo = [[r-.015,-.018],[r-.003,-.018],[r,-.015],[r,.015],[r-.003,.018],[r-.015,.018]]
    parte(new T.LatheGeometry(profilo.map(([x, h]) => new T.Vector2(x, y+h)), 14), 'metalloD', 0x808689)
    // Occhiello da 40 mm di luce. La fune poggia sul bordo interno inferiore.
    const h = y + .020 - RAGGIO
    parte(new T.CylinderGeometry(.009, .013, .025, 8).rotateX(Math.PI / 2).translate(0, h, .071), 'metalloD', 0x545e65)
    parte(new T.TorusGeometry(.025, .005, 6, 12).rotateY(Math.PI / 2).translate(0, h, OCCHIO), 'metalloD', 0xb9c2c9)
    // Rondella e dado del tirante passante, dalla parte opposta.
    parte(new T.CylinderGeometry(.016, .016, .005, 10).rotateX(Math.PI / 2).translate(0, h, -r), 'metalloD', 0x4d565d)
    parte(new T.CylinderGeometry(.011, .011, .011, 6).rotateX(Math.PI / 2).translate(0, h, -r-.006), 'metalloD', 0x99a3aa)
    parte(new T.CylinderGeometry(.006, .005, .006, 8).rotateX(Math.PI / 2).translate(0, h, -r-.013), 'metalloD', 0x626e74)
  }
  return mergeGeometries(parti)
}

// Conserva il vecchio pentagono a 20 triangoli. La faccia superiore
// sale al centro e porta la tinta della neve anche alla distanza del lago.
function lontano() {
  const g = new T.CylinderGeometry(.07, .085, 1.25, 5).translate(0, .5, 0)
  const { position: p, normal: n } = g.attributes
  const c = new T.Float32BufferAttribute(new Float32Array(p.count * 3), 3)
  const neve = new T.Color(0xe7f0ff), legno = new T.Color(0x5d4533)
  for (let i = 0; i < p.count; i++) {
    const tinta = n.getY(i) > .9 ? neve : legno
    c.setXYZ(i, tinta.r, tinta.g, tinta.b)
    if (tinta === neve && !p.getX(i) && !p.getZ(i)) p.setY(i, 1.172)
  }
  g.setAttribute('color', c)
  return g
}

// Tre dossi della neve arrivano quasi al filo basso. Il sostegno sul dosso
// spezza la campata senza spostare i pali originari o richiudere i varchi.
function sostegni(ap, posti) {
  const traccia = [], n = posti.length
  for (let i = 0; i < n; i++) {
    const a = posti[i], b = posti[(i + 1) % n]
    traccia.push(a)
    if (!a || !b) continue
    let dosso, sporgenza = .40
    for (let j = 1; j < 8; j++) {
      const p = a.clone().lerp(b, j / 8), y = ap.altezza(p.x, p.z)
      if (y - p.y > sporgenza) { sporgenza = y - p.y; dosso = p.setY(y) }
    }
    if (dosso && ap.piste.vicina(dosso.x, dosso.z).margine < -2) traccia.push(dosso)
  }
  return traccia
}

function posizioni(traccia) {
  const n = traccia.length
  return traccia.map((p, i) => {
    if (!p) return null
    const prima = traccia[(i + n - 1) % n] || p, dopo = traccia[(i + 1) % n] || p
    const giro = Math.atan2(prima.z - dopo.z, dopo.x - prima.x)
    const matrice = new T.Matrix4().makeRotationY(giro).setPosition(p)
    // Sezioni diverse lungo il recinto; gli occhielli restano sullo stesso asse.
    matrice.scale(new T.Vector3(1 + .085 * sin(3.41*i), 1, 1))
    const anello = new T.Vector3(0, 0, OCCHIO).applyMatrix4(matrice)
    return { p, matrice, anello, verso: new T.Vector3(sin(giro), 0, cos(giro)), vicino: false }
  })
}

function fili(pali) {
  const pos = [], nor = [], tinte = [], sagoma = [], linee = [], tratti = []
  const lati = 6, colore = new T.Color()
  const tondo = new T.Vector3(), asse = new T.Vector3(), centro = new T.Vector3()
  for (let i = 0; i < pali.length; i++) {
    const a = pali[i], b = pali[(i + 1) % pali.length]
    if (!a || !b) continue
    const lungo = b.anello.clone().sub(a.anello)
    const d = Math.hypot(lungo.x, lungo.z)
    const freccia = Math.min(.12, d*d * (.00188 + .00028*sin(i*7)))
    const lato = new T.Vector3(-lungo.z / d, 0, lungo.x / d), su = new T.Vector3()
    const inizio = pos.length / 3, da = linee.length / 3
    for (const h of ALTEZZE) {
      function punto(t) {
        centro.copy(a.anello).addScaledVector(lungo, t)
        centro.y += h - 4 * freccia * t * (1 - t)
        return centro
      }
      // Da lontano restano le linee di prima, ripiegate in quattro tratti.
      for (let j = 0; j < 4; j++) {
        punto(j / 4).toArray(linee, linee.length)
        punto((j + 1) / 4).toArray(linee, linee.length)
      }
      // Tubo continuo con due manicotti crimpati, ciascuno a 5 cm dall'occhio.
      const inizioFilo = pos.length / 3
      function sezione(t, r, tinta) {
        punto(t)
        // Alle due estremità la sezione appartiene all'occhiello:
        // coincidono i sei vertici fra due campate anche in curva e sui dossi.
        const radiale = t === 0 ? a.verso : t === 1 ? b.verso : lato
        if (radiale === lato) {
          asse.copy(lungo); asse.y += 4 * freccia * (2*t - 1)
          su.crossVectors(lato, asse).normalize()
        } else su.set(0, 1, 0)
        colore.setHex(tinta)
        const base = pos.length / 3
        for (let k = 0; k < lati; k++) {
          const g = TAU * k / lati
          tondo.copy(su).multiplyScalar(cos(g)).addScaledVector(radiale, sin(g))
          nor.push(tondo.x, tondo.y, tondo.z)
          pos.push(centro.x + r*tondo.x, centro.y + r*tondo.y, centro.z + r*tondo.z)
          tinte.push(colore.r, colore.g, colore.b)
          if (inizio || base === inizioFilo) continue
          const v = base + k, w = base + (k + 1) % lati
          sagoma.push(v-lati, w-lati, v, v, w-lati, w)
        }
      }
      const cavo = 0x514f4a
      sezione(0, RAGGIO, cavo)
      const manicotto = [[.039, .006, cavo], [.042, .010, 0x90989d], [.048, .010, 0x5c6468],
        [.052, .009, 0x7d848a], [.084, .010, 0xb0b8bd], [.087, .006, cavo]]
      for (const [s,r,c] of manicotto) sezione(s/d, r, c)
      for (let j = 1; j < 8; j++) sezione(j / 8, RAGGIO, cavo)
      for (let j = manicotto.length - 1; j >= 0; j--) {
        const [s,r,c] = manicotto[j]
        sezione(1 - s/d, r, c)
      }
      sezione(1, RAGGIO, cavo)
    }
    tratti.push({ a, b, inizio, da, aLinea: linee.length / 3 })
  }
  const tubi = new T.BufferGeometry(), segni = new T.BufferGeometry()
  tubi.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  tubi.setAttribute('normal', new T.BufferAttribute(Int16Array.from(nor, x => Math.round(x * 32767)), 3, true))
  tubi.setAttribute('color', new T.BufferAttribute(Uint8Array.from(tinte, c => Math.round(c * 255)), 3, true))
  tubi.setIndex(new T.BufferAttribute(new Uint16Array(sagoma.length * tratti.length), 1))
  segni.setAttribute('position', new T.Float32BufferAttribute(linee, 3))
  segni.setIndex(Array.from({ length: linee.length / 3 }, (_, i) => i))
  // Le liste cambiano solo alle transizioni di livello, senza ricucire i tubi.
  const modello = new Uint16Array(sagoma)
  for (const g of [tubi, segni]) {
    g.index.setUsage(T.DynamicDrawUsage)
    g.computeBoundingSphere()
  }
  function disegna(g, n) {
    g.setDrawRange(0, n)
    g.index.clearUpdateRanges()
    if (n) { g.index.addUpdateRange(0, n); g.index.needsUpdate = true }
  }
  function seleziona() {
    let v = 0, l = 0
    for (const t of tratti) {
      if (t.a.vicino || t.b.vicino) {
        for (let i = 0; i < modello.length; i++) tubi.index.array[v++] = t.inizio + modello[i]
      } else {
        for (let i = t.da; i < t.aLinea; i++) segni.index.array[l++] = i
      }
    }
    disegna(tubi, v); disegna(segni, l)
  }
  return { tubi, segni, seleziona }
}

// Quattro disegni al massimo. Un solo LOD per il recinto: ripartisce le
// istanze e le due liste di indici solo quando un palo cambia fascia.
export function recinto(ap, posti) {
  const traccia = posizioni(sostegni(ap, posti)), pali = traccia.filter(Boolean)
  const { tubi, segni, seleziona } = fili(traccia)
  const rete = new T.LOD(), n = pali.length, qui = new T.Vector3()
  const base = new T.InstancedMesh(lontano(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), n)
  const fino = new T.InstancedMesh(montante(), corpo(), n)
  const fune = new T.Mesh(tubi, new T.MeshStandardMaterial({ vertexColors: true, metalness: .48, roughness: .42 }))
  const filo = new T.LineSegments(segni, new T.LineBasicMaterial({ color: 0x3a2c22 }))
  base.castShadow = fino.castShadow = fino.receiveShadow = fune.receiveShadow = true
  rete.name = 'Recinto Rinneralm'
  rete.add(base, fino, fune, filo)
  const sfera = new T.Sphere().setFromPoints(pali.map(o => o.p))
  sfera.radius += 1.4
  base.boundingSphere = fino.boundingSphere = sfera
  let vicini = -1
  function scegli(distanza) {
    const entro = distanza * distanza
    let cambia = vicini < 0
    for (const a of pali) {
      const d = qui.distanceToSquared(a.p)
      const v = d < entro * (a.vicino ? 1.16 : 1)
      if (v !== a.vicino) { cambia = true; a.vicino = v }
    }
    if (!cambia) return
    base.count = fino.count = 0
    for (const a of pali) {
      const maglia = a.vicino ? fino : base
      maglia.setMatrixAt(maglia.count++, a.matrice)
    }
    vicini = fino.count
    base.instanceMatrix.needsUpdate = fino.instanceMatrix.needsUpdate = true
    base.visible = base.count > 0
    fino.visible = vicini > 0
    seleziona()
    fune.visible = tubi.drawRange.count > 0
    filo.visible = segni.drawRange.count > 0
  }
  scegli(0)
  rete.update = camera => {
    qui.setFromMatrixPosition(camera.matrixWorld)
    const d = (10 + 3 * qualita.ora.dettaglio) * camera.zoom
    if (!vicini && qui.distanceToSquared(sfera.center) > (sfera.radius + d) ** 2) return
    scegli(d)
  }
  return rete
}
