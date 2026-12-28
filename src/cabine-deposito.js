// Solo per il salone. Le ante ferme consentono di disegnare tutte le lastre
// assieme, anche se la cabina davanti è intera e quella dietro è leggera.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { colorati, griglia, sfoltisci } from './veicoli.js'

const LIMITE = 24, VETRO_LONTANO = new THREE.Color(0x1a2530)
const sagome = new WeakMap()

// Le sei sezioni dei vetri veri, con la loro bombatura. Usiamo il
// centro delle facce e l'inizio dello spigolo curvo per seguire anche
// il restringimento della cornice in alto e in basso.
function guarnizioni(parti, vetro) {
  const pos = vetro.attributes.position, anelli = []
  for (let i=0; i<pos.count; i++) {
    const y = pos.getY(i), x = Math.abs(pos.getX(i)), z = Math.abs(pos.getZ(i))
    if (anelli.at(-1)?.y !== y) anelli.push({ y, x:0, z:0 })
    const a = anelli.at(-1)
    a.x = Math.max(a.x,x)
    a.z = Math.max(a.z,z)
  }
  const fine = anelli.length - 1
  const gomma = g => parti.push([g,0x12151a])
  for (const anta of [true,false]) for (const lato of [-1,1]) {
    const punto = (i, u, dy=0) => {
      const a = anelli[i], r = anta ? a.x : a.z
      // Nel vetro di veicoli.js la freccia trasversale è 45 mm. Lo
      // spigolo inizia altri 94 mm prima del centro, la gomma emerge
      // di 19 mm dal vetro. I bordi seguono le due ante chiuse.
      const d = lato*(r + .019 - .045*u*u)
      const t = u*((anta ? a.z : a.x) - .139)
      return anta ? [d,a.y+dy,t] : [t,a.y+dy,d]
    }
    for (const segno of [-1,1]) {
      gomma(griglia(fine,1,(i,j) => {
        const raccordo = (!i || i===fine) && !j ? .052 : 0
        return punto(i,segno*(.873 + .045*j - raccordo))
      }))
      gomma(griglia(1,4,(i,j) => punto(segno<0 ? 0 : fine, (j-2)*.46, -segno*(i*.046 - .017))))
    }
    if (anta) gomma(griglia(fine,1,(i,j) => punto(i,(j*2-1)*(lato>0 ? .05 : .029))))
  }
}

// Il lato delle porte nella sagoma opaca ha le due barrette chiare
// del lato fisso. Davanti alle ante trasparenti torna la sola battuta
// nera centrale. Restano braccio, morsa, montanti d'angolo e portasci.
function conSedili(F) {
  const scocca = F.lontano.clone(), { color, position } = scocca.attributes
  const indici = [], tinta = new THREE.Color()
  const barra = i => position.getX(i)>.85 && Math.abs(position.getZ(i))<.5 &&
    position.getY(i)>=-3.061 && position.getY(i)<=-1.799
  for (let i = 0; i < color.count; i += 3) {
    tinta.fromBufferAttribute(color,i)
    if (tinta.getHex()===0x1a2530 || (barra(i) && barra(i+1) && barra(i+2))) continue
    indici.push(i, i + 1, i + 2)
  }
  scocca.setIndex(indici)
  const parti = [[scocca, null]]
  guarnizioni(parti,F.vetro)
  const asse = (w, h, d, colore, x, y, z) => parti.push([new THREE.BoxGeometry(w, h, d), colore, x, y, z])
  // Otto sedute alla stessa quota e negli stessi colori della poltrona
  // intera. Un profilo continuo per cuscino, lombare e bordo alto.
  const profilo = [[.50,-3.205], [.45,-3.12], [.58,-3.088], [.83,-3.092], [.90,-2.59], [.94,-2.54]]
  for (const lato of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const sedile = griglia(3, 5, (i, j) => {
        const [d, y] = profilo[j], u = (1.5 - i) / 1.5, bordo = Math.abs(u) === 1
        return [-.6 + k*.4 + lato*u*.196, y - (bordo ? .023 : 0), lato*(d + (bordo && j < 5 ? .021 : 0)),
          bordo || j < 2 || j === 5 ? 0x1b2430 : 0x2b5290]
      })
      parti.push([sedile, null])
    }
    asse(1.64,.04,.44,0x59626a,0,-3.215,lato*.7)
    asse(1.50,.035,.075,0xaab1b7,0,-2.535,lato*.955)
    asse(1.48,.03,.03,0xa7b0b8,0,-2.475,lato*.905)
    for (const y of [-2.16,-1.93]) asse(1.55,.026,.026,0xc5cbd0,0,y,lato*(y < -2 ? .952 : .914))
    for (const x of [-.55,.55]) asse(.028,.06,.028,0x12151a,x,-2.51,lato*.905)
  }
  asse(1.54,.02,1.54,0x4d545b,0,-3.55,0)
  return colorati(parti)
}

// Su un InstancedMesh trasparente DoubleSide, Three invierebbe prima
// TUTTI i dorsi, poi TUTTI i davanti. La sequenza corretta è invece
// dorso, davanti della stessa cabina, poi la successiva, dalla più
// distante. Con ante chiuse basta un'unica chiamata a facce semplici.
function lastre(F) {
  const fronte = mergeGeometries([F.vetro, ...F.vetriAnte])
  fronte.deleteAttribute('uv')
  const retro = fronte.clone(), normali = retro.attributes.normal.array, indici = retro.index.array
  for (let i = 0; i < normali.length; i++) normali[i] = -normali[i]
  for (let i = 0; i < indici.length; i += 3) {
    const t = indici[i]; indici[i] = indici[i+1]; indici[i+1] = t
  }
  return mergeGeometries([retro, fronte])
}

function vetratura(m) {
  const v = m.vetro.clone()
  v.side = THREE.FrontSide
  v.onBeforeCompile = (s, r) => {
    m.vetro.onBeforeCompile(s, r)
    // La brina e i riflessi restano quelli della cabina in linea. Fra 18
    // e 24 m il vetro si chiude sulla tinta della sagoma più distante.
    s.uniforms.uFondo = { value: VETRO_LONTANO }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDeposito;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec3 centro = (modelViewMatrix * vec4(instanceMatrix[3].xyz + vec3(0.,-2.6,0.), 1.)).xyz;
        vDeposito = smoothstep(324., ${LIMITE * LIMITE}., dot(centro,centro));`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeposito; uniform vec3 uFondo;')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        diffuseColor = mix(diffuseColor, vec4(uFondo,1.), vDeposito);
        roughnessFactor = mix(roughnessFactor, ${m.scocca.roughness.toFixed(3)}, vDeposito);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, ${m.scocca.metalness.toFixed(3)}, vDeposito);`)
  }
  v.customProgramCacheKey = () => m.vetro.customProgramCacheKey() + '-deposito-1'
  return v
}

// La lista è riutilizzata. Girando la testa si riordinano solo i vetri,
// senza reinviare le matrici delle parti opache che non hanno cambiato posto.
function disponi(maglie, lista) {
  for (const o of maglie) {
    const prima = o.userData.posti
    let cambia = false
    for (let j = 0; j < lista.length; j++) {
      const q = lista[j]
      if (prima[j] === q.i) continue
      prima[j] = q.i
      o.setMatrixAt(j, q.m)
      cambia = true
    }
    o.count = lista.length
    o.visible = o.count > 0
    if (cambia) o.instanceMatrix.needsUpdate = true
  }
}

const perDistanza = (a,b) => a.d - b.d || a.i - b.i
const perProfondita = (a,b) => b.z - a.z || a.i - b.i

export function parcheggio(G, posti, F, m, soglia = 8, massimo = 4, pianta = null) {
  let forme = sagome.get(F)
  if (!forme) {
    forme = { media: conSedili(F), vetro: lastre(F) }
    sagome.set(F, forme)
  }
  // update() dei LOD gira mentre Three raccoglie gli oggetti da disegnare.
  // onBeforeRender sarebbe già tardi per mostrare un gruppo prima nascosto.
  const L = new THREE.LOD(), gruppo = new THREE.Group()
  L.addLevel(gruppo,0)
  G.add(L)
  function ist(nome, g, mat, n = posti.length) {
    const o = new THREE.InstancedMesh(g, mat, n)
    o.name = nome
    o.receiveShadow = true
    o.frustumCulled = false
    o.userData.posti = new Int32Array(n).fill(-1)
    o.count = 0
    o.visible = false
    gruppo.add(o)
    return o
  }
  const vicino = [[F.ferro,m.ferro], [F.morsa,m.morsa], [F.guscio,m.scocca], [F.nero,m.sedile], ...F.ante.map(g => [g,m.scocca])]
    .map(([g,mat]) => {
      const o = sfoltisci(ist('Cabina completa',g,mat,massimo))
      o.userData.fino = 3
      return o
    })
  const medio = [ist('Cabina con panche',forme.media,m.lontano)]
  const oltre = [ist('Cabina lontana',F.lontano,m.scocca)]
  const trasparenti = [ist('Vetri delle cabine',forme.vetro,vetratura(m))]
  const tutti = posti.map(([x,y,z],i) => ({ i, m: new THREE.Matrix4().makeTranslation(x,y,z), d:0, z:0, vicino:false }))
  // Anche prima della prima visita (misure e ingombri della stazione).
  disponi(oltre,tutti)
  const p = new THREE.Vector3(), asse = new THREE.Vector3(), inversa = new THREE.Matrix4()
  const intere = [], leggere = [], lontane = [], vetri = []
  L.update = cam => {
    inversa.copy(L.matrixWorld).invert()
    p.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inversa)
    asse.setFromMatrixColumn(cam.matrixWorld,2).negate().transformDirection(inversa)
    intere.length = leggere.length = lontane.length = vetri.length = 0
    for (const q of tutti) {
      const posto = posti[q.i], x = posto[0]-p.x, y = posto[1]-2.6-p.y, z = posto[2]-p.z
      q.d = x*x+y*y+z*z
      q.z = x*asse.x+y*asse.y+z*asse.z
      q.vicino = false
      if (q.d >= LIMITE*LIMITE) { lontane.push(q); continue }
      vetri.push(q)
      if (q.d < soglia*soglia && q.z >= -1.5) intere.push(q)
    }
    intere.sort(perDistanza)
    if (intere.length > massimo) intere.length = massimo
    for (const q of intere) q.vicino = true
    for (const q of vetri) if (!q.vicino) leggere.push(q)
    vetri.sort(perProfondita)
    const d = intere.length ? Math.max(0, Math.sqrt(intere[0].d)-1.6) : Infinity
    for (const o of vicino) o.userData.vicino = d
    const dentro = pianta && Math.abs(p.x-pianta.x) < pianta.w/2 && Math.abs(p.z-pianta.z) < pianta.d/2
    trasparenti[0].renderOrder = dentro ? 1 : -1
    disponi(vicino,intere)
    disponi(medio,leggere)
    disponi(oltre,lontane)
    disponi(trasparenti,vetri)
  }
  return L
}
