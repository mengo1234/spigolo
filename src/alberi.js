// Il bosco di Racines d'inverno: abete rosso (tre forme), larice spoglio, cirmolo e alberelli.
// Tre livelli di dettaglio che si sfumano uno nell'altro: modelli veri vicino, modelli leggeri a media distanza,
// lontano un cartello per albero (due triangoli) illuminato dalle sue normali.
import * as THREE from 'three'
import { qualita } from './qualita.js'
import { ombraCartelli } from './sole.js'

const TASS = 160, PASSO = 5.7, LIMITE = 2070
// Dove un livello lascia il posto al successivo, metri: chi arriva è pieno (a metà fascia) prima che l'altro cominci a sparire, così nessun albero diventa trasparente.
const VICINO = [26, 34], MEDIO = [86, 102], LONTANO = [1150, 1300], ABBONDA = 1.9, SUBITO = 950 // valori del livello alta: li cambia misura(); oltre SUBITO, al via, si riempie in pochi fotogrammi
const arriva = ([a, b]) => [a, (a + b) / 2], va = ([a, b]) => [(a + b) / 2, b]
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

// ───────── Le forme: alte 1, poi ogni albero le scala alla sua altezza. L'atlante è fatto da strumenti/alberi.py.
const RAMO = [0, 0, 0.375, 1], LARICE = [0.375, 0, 0.25, 1], CIUFFO = [0.627, 0.508, 0.246, 0.484], NEVE = [0.66, 0.08, 0.18, 0.3], SCORZA = [0.879, 0, 0.118, 1]

class Forma {
  constructor(seme) { this.pos = []; this.uv = []; this.nor = []; this.col = []; this.fr = []; this.idx = []; this.n = 0; this.seme = seme }
  r() { return caso(this.seme, ++this.n) }
  /** fronda 1: ha un sopra e un sotto (la neve si vede solo da sopra). */
  v(x, y, z, T, u, v, nx, ny, nz, luce, fronda) {
    const L = Math.hypot(nx, ny, nz) || 1
    this.pos.push(x, y, z); this.uv.push(T[0] + u * T[2], T[1] + v * T[3]); this.nor.push(nx / L, ny / L, nz / L); this.col.push(luce * 1.3, luce * 1.3, luce * 1.3); this.fr.push(fronda)
    return this.pos.length / 3 - 1
  }
  quad(a, b, c, d) { this.idx.push(a, b, c, c, b, d) }
  /** Un ramo dal tronco in fuori: a punti `tappe` lungo la curva, piegato a tetto se `colmo`. */
  ramo(T, a, y, L, larga, curva, tappe, colmo, luce) {
    const c = Math.cos(a), s = Math.sin(a), righe = [], lati = colmo ? [-1, 0, 1] : [-1, 1]
    for (const t of tappe) {
      const r = 0.006 + L * t, yy = y + curva(t) * L, chiaro = luce * (0.6 + 0.4 * t)
      righe.push(lati.map((q) => this.v(c * r - s * q * larga * 0.5, yy + (colmo ? (q ? -0.045 : 0.06) * L : 0), s * r + c * q * larga * 0.5, T, (q + 1) / 2, 0.015 + 0.97 * t,
        c * (0.3 + 0.55 * t) - s * q * 0.4, 0.8, s * (0.3 + 0.55 * t) + c * q * 0.4, chiaro, 1)))
    }
    // il sopra del ramo è la faccia davanti
    for (let i = 0; i + 1 < righe.length; i++) for (let k = 0; k + 1 < lati.length; k++) this.quad(righe[i][k], righe[i][k + 1], righe[i + 1][k], righe[i + 1][k + 1])
  }
  /** Piani in piedi attorno al tronco con la sagoma intera: riempiono la chioma con pochi triangoli. */
  piani(T, quanti, mezza, y0, y1, luce, giro = 0.4) {
    for (let k = 0; k < quanti; k++) {
      const a = giro + (k / quanti) * Math.PI, c = Math.cos(a), s = Math.sin(a)
      const q = [[-1, y0, 0], [1, y0, 0], [-1, y1, 1], [1, y1, 1]].map(([l, y, v]) => this.v(c * l * mezza, y, s * l * mezza, T, (l + 1) / 2, v, c * l, 0.55, s * l, luce * (0.75 + 0.3 * v), 0))
      this.quad(...q)
    }
  }
  tronco(lati, raggio, y1, luce) {
    const q = []
    for (let i = 0; i <= lati; i++) {
      const a = (i / lati) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
      q.push([this.v(c * raggio, -0.04, s * raggio, SCORZA, i / lati, 0, c, 0.1, s, luce * 0.8, 0), this.v(c * raggio * 0.55, y1 * 0.5, s * raggio * 0.55, SCORZA, i / lati, 0.5, c, 0.15, s, luce, 0), this.v(c * 0.003, y1, s * 0.003, SCORZA, i / lati, 1, c, 0.2, s, luce, 0)])
    }
    for (let i = 0; i < lati; i++) for (let k = 0; k < 2; k++) this.quad(q[i][k], q[i][k + 1], q[i + 1][k], q[i + 1][k + 1])
  }
  /** La neve ammucchiata al piede. */
  cumulo(r, alto) {
    const cima = this.v(0, alto, 0, NEVE, 0.5, 0.5, 0, 1, 0, 1, 0), orlo = []
    for (let i = 0; i <= 7; i++) { const a = (i / 7) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = r * (0.75 + 0.5 * caso(this.seme, (i % 7) + 40)); orlo.push(this.v(c * q, -0.018, s * q, NEVE, 0.5 + c * 0.5, 0.5 + s * 0.5, c, 1.5, s, 0.93, 0)) }
    for (let i = 0; i < 7; i++) this.idx.push(cima, orlo[i + 1], orlo[i])
  }
  /** Un ciuffo di cirmolo: sdraiato verso fuori, e uno in piedi che si vede di fianco. */
  ciuffo(a, raggio, y, d, luce, inPiedi = true) {
    const c = Math.cos(a), s = Math.sin(a), x = c * raggio, z = s * raggio, h = d / 2
    const piano = (vx, vy, vz, lu, fronda) => this.quad(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => this.v(x - s * h * i + vx * h * j, y + vy * h * j, z + c * h * i + vz * h * j, CIUFFO, (i + 1) / 2, (j + 1) / 2, c * 0.8 - s * i * 0.3, 0.6 + 0.35 * j, s * 0.8 + c * i * 0.3, lu, fronda)))
    piano(c * 0.92, -0.3, s * 0.92, luce, 1)
    if (inPiedi) piano(c * 0.25, 0.8, s * 0.25, luce * 0.8, 0)
  }
  chiudi() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n)
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('fronda', f(this.fr, 1)); g.setIndex(this.idx)
    return g
  }
}

const CHIOMA = [ // abete alto e pieno, abete stretto e spelacchiato, abete largo fino a terra
  { seme: 3, piede: 0.12, raggio: 0.235, strati: 17, giro: 6, vuoti: 0.04 },
  { seme: 11, piede: 0.19, raggio: 0.17, strati: 18, giro: 5, vuoti: 0.1 },
  { seme: 29, piede: 0.035, raggio: 0.29, strati: 13, giro: 6, vuoti: 0.05 },
]

function abete(k, leggero) {
  const D = CHIOMA[k], F = new Forma(D.seme)
  const strati = leggero ? 7 : D.strati, giro = leggero ? 4 : D.giro
  for (let i = 0; i < strati; i++) {
    const t = i / (strati - 1), R = D.raggio * Math.pow(1 - t, 0.82) + 0.028
    for (let q = 0; q < giro; q++) {
      if (!leggero && F.r() < D.vuoti) continue
      const a = ((q + 0.7 * F.r()) / giro) * 6.283 + i * 2.4, L = R * (0.78 + 0.42 * F.r()), giu = 0.34 + 0.28 * F.r()
      const y = D.piede + (0.93 - D.piede) * Math.pow(t, 0.95) + 0.025 * (F.r() - 0.3)
      F.ramo(RAMO, a, y, L, L * (leggero ? 1.15 : 0.84), (u) => u * 0.16 - giu * u * u + 0.07 * u * u * u, leggero ? [0, 1] : [0, 0.55, 1], !leggero, 0.74 + 0.3 * t)
    }
  }
  F.piani(RAMO, 3, D.raggio * (leggero ? 1.02 : 0.9), D.piede - 0.03, 1.05, leggero ? 0.82 : 0.62)
  F.tronco(leggero ? 4 : 6, 0.021, 0.9, 0.95)
  if (!leggero) F.cumulo(0.11, 0.028)
  return F.chiudi()
}

/** Il larice d'inverno è spoglio: un tronco dritto, rami radi che ricadono e risalgono in punta. */
function larice(leggero) {
  const F = new Forma(47)
  if (!leggero) for (let i = 0; i < 11; i++) {
    const t = i / 10, R = 0.21 * Math.pow(1 - t, 0.75) + 0.035
    for (let q = 0; q < 3; q++) {
      const a = ((q + 0.8 * F.r()) / 3) * 6.283 + i * 2.1, L = R * (0.7 + 0.55 * F.r())
      F.ramo(LARICE, a, 0.19 + 0.74 * t + 0.04 * (F.r() - 0.5), L, L * 0.62, (u) => -0.42 * u + 0.4 * u * u * u, [0, 0.55, 1], true, 1.05)
    }
  }
  F.piani(LARICE, leggero ? 3 : 2, 0.24, 0.14, 1.04, 1)
  F.tronco(leggero ? 4 : 6, 0.022, 0.97, 1.15)
  if (!leggero) F.cumulo(0.09, 0.025)
  return F.chiudi()
}

/** Il cirmolo: tronco grosso, chioma tonda e irregolare fatta di ciuffi scuri. */
function cembro(leggero) {
  const F = new Forma(71), N = leggero ? 20 : 54
  for (let i = 0; i < N; i++) {
    const t = (i + F.r()) / N, pancia = Math.pow(Math.sin(Math.PI * (0.2 + 0.68 * t)), 0.5)
    const a = i * 2.399 + F.r() * 0.6, r = 0.33 * pancia * (0.35 + 0.7 * F.r()), d = (0.23 - 0.06 * t) * (0.8 + 0.45 * F.r()) * (leggero ? 1.45 : 1)
    F.ciuffo(a, r, 0.22 + 0.68 * t + 0.05 * (F.r() - 0.5), d, 0.66 + 0.28 * (r / 0.33) + 0.14 * t, !leggero)
  }
  for (let i = 0; i < 3; i++) F.ciuffo(i * 2.1 + 0.5, 0.09, 0.9 + 0.035 * i, 0.15, 1, true) // due o tre cime, non una punta
  F.piani(CIUFFO, leggero ? 3 : 2, 0.21, 0.24, 0.97, 0.42)
  F.tronco(leggero ? 4 : 6, 0.04, 0.82, 0.85)
  if (!leggero) F.cumulo(0.14, 0.032)
  return F.chiudi()
}

/** Gli alberelli, mezzi sepolti. */
function alberello() {
  const F = new Forma(83)
  for (let i = 0; i < 7; i++) {
    const t = i / 6, R = 0.34 * Math.pow(1 - t, 0.8) + 0.05
    for (let q = 0; q < 5; q++) { const a = ((q + 0.7 * F.r()) / 5) * 6.283 + i * 2.4, L = R * (0.8 + 0.4 * F.r()); F.ramo(RAMO, a, 0.08 + 0.8 * t, L, L * 0.95, (u) => u * 0.15 - 0.42 * u * u, [0, 0.55, 1], false, 0.95 + 0.2 * t) }
  }
  F.piani(RAMO, 3, 0.3, -0.02, 1.06, 0.8)
  return F.chiudi()
}

// ───────── I materiali: uno solo per tutti, con la sfumatura a puntini fra un livello e l'altro
let atlante = null, caricato = null
function texture() {
  if (atlante) return atlante
  caricato = new Promise((r) => { atlante = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}alberi/atlante.webp`, r, undefined, r) })
  atlante.colorSpace = THREE.SRGBColorSpace; atlante.anisotropy = 4
  return atlante
}

const PUNTINI = /* glsl */`
  float pu=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(pu>=vSoglie.x || pu<vSoglie.y) discard;`
// un velo d'aria azzurra cresce con la distanza: il bosco lontano si stacca da quello vicino e non diventa una macchia nera
const VELO = 'outgoingLight=mix(outgoingLight, vec3(.27,.40,.64), vVelo);\n#include <opaque_fragment>'
const ARIA = 'vVelo=.24*smoothstep(50.,950.,lontananza);'
const SOGLIE = 'vSoglie=vec2(smoothstep(uEntra.x,uEntra.y,lontananza), smoothstep(uEsce.x,uEsce.y,lontananza));'

export function materialeBosco(entra = [-2, -1], esce = [1e7, 2e7]) {
  const m = new THREE.MeshLambertMaterial({ map: texture(), vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.34, alphaToCoverage: true })
  const u = { uEntra: { value: new THREE.Vector2(...entra) }, uEsce: { value: new THREE.Vector2(...esce) } }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fronda; varying float vFronda,vVelo; varying vec2 vSoglie; uniform vec2 uEntra,uEsce;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFronda=fronda;
        { float lontananza=distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz, cameraPosition.xz); ${SOGLIE} ${ARIA} }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFronda,vVelo; varying vec2 vSoglie;')
      .replace('#include <opaque_fragment>', VELO)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PUNTINI)
      // da lontano gli aghi e i rametti non si assottigliano fino a sparire
      .replace('#include <alphatest_fragment>', `diffuseColor.a*=1.+.28*max(0.,log2(max(length(dFdx(vMapUv*vec2(2048.,1024.))),length(dFdy(vMapUv*vec2(2048.,1024.))))));
        #include <alphatest_fragment>
        // visto da sotto un ramo non ha neve: è scuro, con appena il riflesso del manto
        if(!gl_FrontFacing && vFronda>.5) diffuseColor.rgb=mix(diffuseColor.rgb*.95, vec3(.05,.07,.072), smoothstep(.12,.45,diffuseColor.g));`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);') // luce morbida anche sul rovescio
  }
  m.customProgramCacheKey = () => 'bosco'; m.userData.soglie = u
  return m
}

/** Le forme per le piste delle lezioni, che hanno il loro bosco semplice. */
export function formeBosco() { return { alto: abete(0, false), stretto: abete(1, false), leggero: abete(2, true), materiale: materialeBosco() } }

// ───────── Il bosco del mondo aperto
const TIPI = 5 // abete alto, abete stretto, abete largo, larice, cirmolo (il sesto, l'alberello, si vede solo da vicino)

export class Bosco {
  constructor(mondo) {
    this.M = mondo; this.scena = mondo.scena
    this.foreste = new Map() // per tassello: x, y, z, altezza, giro (li usa anche l'urto contro i tronchi)
    this.piante = new Map() // per tassello: specie e tinta degli stessi alberi, e gli alberelli
    this.coda = []; this.lontani = new Map()
    this.centro = new THREE.Vector3(1e9, 0, 0); this.taglio = { x: 1e9, z: 0, a: 9 }
    this.vicini = [new Float32Array(0), 0]

    const ombra = (o) => { o.castShadow = true; return o } // l'ombra la danno alla neve; fra i rami c'è già il buio disegnato
    const ist = (g, m, base) => {
      const n = Math.ceil(base * ABBONDA) // posto per il livello più ricco; quanti se ne usano lo dice misura()
      const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0
      o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor.setUsage(THREE.DynamicDrawUsage)
      o.userData.base = base; this.scena.add(o); return o
    }
    this.misura(false)
    const qui = materialeBosco([-2, -1], va(VICINO)), la = materialeBosco(arriva(VICINO), va(MEDIO))
    const alti = [abete(0, false), abete(1, false), abete(2, false), larice(false), cembro(false)]
    const bassi = [abete(0, true), abete(1, true), abete(2, true), larice(true), cembro(true)]
    this.modelli = alti.map((g, t) => ombra(ist(g, qui, t < 3 ? 90 : 60)))
    this.leggeri = bassi.map((g, t) => ist(g, la, t < 3 ? 520 : 300))
    this.piccoli = ombra(ist(alberello(), materialeBosco([-2, -1], [52, 72]), 220))
    this.materiali = [[qui, null, VICINO], [la, VICINO, MEDIO]]
    this.fotografa(alti)
  }

  /** Distanze secondo il livello di qualità: cambiano solo numeri, nessun materiale da rifare. */
  misura(ripianta = true) {
    const a = qualita.ora.alberi, F = qualita.ora.bosco
    VICINO[0] = 26 * a; VICINO[1] = 34 * a; MEDIO[0] = 86 * a; MEDIO[1] = 102 * a; LONTANO[0] = F * 0.88; LONTANO[1] = F
    this.quota = Math.min(ABBONDA, Math.max(0.5, a * a))
    if (!ripianta) return
    for (const [m, e, u] of this.materiali) { if (e) m.userData.soglie.uEntra.value.set(...arriva(e)); m.userData.soglie.uEsce.value.set(...va(u)) }
    const L = this.matLontano.userData.soglie; L.uEntra.value.set(...arriva(MEDIO)); L.uEsce.value.set(...LONTANO)
    if (this.messo) { this.messo.x = 1e9; this.centro.x = 1e9 } // al prossimo fotogramma si rifà la conta
  }

  /** Il cartello di ogni specie si fotografa una volta: un atlante dei colori e uno delle normali. */
  fotografa(forme) {
    const L = 192, H = 288, atl = (srgb) => {
      const t = new THREE.WebGLRenderTarget(L * TIPI, H, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
      if (srgb) t.texture.colorSpace = THREE.SRGBColorSpace
      return t
    }
    this.colori = atl(true); this.normali = atl(false)
    this.matLontano = this.materialeLontano()
    this.pronto = (async () => { // quando l'atlante è arrivato
      await Promise.race([caricato, new Promise((r) => setTimeout(r, 8000))])
      const bake = new THREE.ShaderMaterial({
        side: THREE.DoubleSide, uniforms: { map: { value: texture() }, uCosa: { value: 0 } },
        vertexShader: 'attribute vec3 color; varying vec2 v; varying vec3 c,n; void main(){ v=uv; c=color; n=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform sampler2D map; uniform int uCosa; varying vec2 v; varying vec3 c,n; void main(){ vec4 t=texture2D(map,v); if(t.a<.4) discard; gl_FragColor=vec4(uCosa==0 ? t.rgb*c : normalize(n)*.5+.5, 1.); }',
      })
      const s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-0.36, 0.36, 1.04, -0.06, 0, 4); cam.position.set(0, 0, 2)
      const o = new THREE.Mesh(forme[0], bake); s.add(o)
      const r = this.M.r, prima = r.getClearAlpha(), col = r.getClearColor(new THREE.Color())
      for (const [rt, cosa, fondo] of [[this.colori, 0, new THREE.Color(0.03, 0.05, 0.045)], [this.normali, 1, new THREE.Color(0.5, 0.75, 0.85)]]) {
        bake.uniforms.uCosa.value = cosa; r.setClearColor(fondo, 0); rt.scissorTest = false; rt.viewport.set(0, 0, L * TIPI, H); r.setRenderTarget(rt); r.clear()
        const auto = r.autoClear; r.autoClear = false
        forme.forEach((g, i) => { o.geometry = g; rt.viewport.set(i * L, 0, L, H); r.setRenderTarget(rt); r.render(s, cam) })
        r.autoClear = auto
      }
      r.setRenderTarget(null); r.setClearColor(col, prima); bake.dispose()
    })()
  }

  materialeLontano() {
    const m = new THREE.MeshLambertMaterial({ map: this.colori.texture, alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide })
    const u = { uNorm: { value: this.normali.texture }, uEntra: { value: new THREE.Vector2(...arriva(MEDIO)) }, uEsce: { value: new THREE.Vector2(...LONTANO) } }; m.userData.soglie = u
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
          attribute vec4 albero; attribute vec2 specie; varying vec3 vDestra,vVerso; varying vec2 vSoglie; varying float vTinta,vRado,vVelo; uniform vec2 uEntra,uEsce;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          vMapUv=vec2((specie.x+position.x+.5)/${TIPI}., position.y); vTinta=specie.y; vRado=specie.x>2.5&&specie.x<3.5?1.:0.;`)
        // il cartello gira verso chi guarda e, visto dall'alto, si china un poco per non diventare una riga
        .replace('#include <begin_vertex>', `
          vec3 occhio=cameraPosition-(albero.xyz+vec3(0.,albero.w*.45,0.));
          float lontananza=distance(albero.xz,cameraPosition.xz), piano=max(length(occhio.xz),.001);
          vec2 verso=occhio.xz/piano; float china=clamp(atan(occhio.y,piano)*.6,-.25,.65);
          vDestra=vec3(verso.y,0.,-verso.x); vVerso=vec3(verso.x,0.,verso.y);
          vec3 su=vec3(-verso.x*sin(china),cos(china),-verso.y*sin(china));
          vec3 transformed=albero.xyz+(vDestra*position.x*.72+su*(position.y*1.1-.06))*albero.w;
          ${SOGLIE} ${ARIA}
          if(vSoglie.x<=0. || vSoglie.y>=1.) transformed=vec3(0.,-9999.,0.);`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDestra,vVerso; varying vec2 vSoglie; varying float vTinta,vRado,vVelo; uniform sampler2D uNorm;')
        .replace('#include <opaque_fragment>', VELO)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PUNTINI)
        .replace('#include <alphatest_fragment>', `diffuseColor.rgb*=vTinta;
          diffuseColor.a*=(1.+.7*vRado)*(1.+.22*max(0.,log2(max(length(dFdx(vMapUv*vec2(${192 * TIPI}.,288.))),length(dFdy(vMapUv*vec2(${192 * TIPI}.,288.)))))));
          #include <alphatest_fragment>`)
        .replace('#include <normal_fragment_maps>', `
          { vec3 nb=texture2D(uNorm,vMapUv).xyz*2.-1.; normal=normalize((viewMatrix*vec4(vDestra*nb.x+vec3(0.,nb.y,0.)+vVerso*nb.z,0.)).xyz); }`)
    }
    return m
  }

  /** Gli alberi di un tassello: sempre gli stessi, decisi dalla posizione. */
  foresta(i, j) {
    const k = j * 100 + i; let f = this.foreste.get(k); if (f) return f
    const M = this.M, out = [], tipi = [], giovani = [], x0 = M.min[0] + i * TASS, z0 = M.min[1] + j * TASS, p = {}
    for (let cz = Math.floor(z0 / PASSO); cz * PASSO < z0 + TASS; cz++) for (let cx = Math.floor(x0 / PASSO); cx * PASSO < x0 + TASS; cx++) {
      const x = (cx + caso(cx, cz)) * PASSO, z = (cz + caso(cz + 17, cx)) * PASSO
      if (x < x0 || z < z0 || x >= x0 + TASS || z >= z0 + TASS || x >= M.max[0] || z >= M.max[1]) continue
      M.piste.vicina(x, z, p); const h = M.grezza(x, z), den = M.bosco(x, z, h, p.margine)
      if (den <= 0) continue
      const gruppo = smooth(0.2, 0.72, rumore(x / 17 + 11, z / 17)), fitto = den * (0.5 + 0.72 * gruppo) // macchie fitte e varchi, non una piantagione
      const c = caso(cx + 91, cz + 3), c2 = caso(cx + 37, cz + 53)
      if (c >= fitto + 0.13 * smooth(0.05, 0.4, den)) continue
      if (Math.hypot(M.grezza(x + 3, z) - h, M.grezza(x, z + 3) - h) > 3.6) continue // sulle pareti non cresce
      const quota = h + M.M.h0, y = h + M.cunette(x, z, p.margine) - 0.25, giro = caso(cx + 5, cz + 5) * 6.283
      const tinta = 0.78 + 0.36 * caso(cx + 2, cz + 9)
      if (c >= fitto) { giovani.push(x, y + 0.15, z, 1.1 + 2.6 * c2 * c2, giro, tinta * 1.05); continue } // ai margini e nei varchi i piccoli
      // specie: l'abete rosso domina; salendo arrivano i cirmoli, i larici a gruppi dove c'è luce
      const alto = smooth(1840, 2040, quota + 130 * (rumore(x / 140, z / 140) - 0.5))
      const larici = 0.05 + 0.34 * smooth(0.56, 0.78, rumore(x / 62 + 40, z / 62)) + 0.16 * (1 - smooth(0.2, 0.7, den))
      const s = caso(cx + 13, cz + 71), s2 = caso(cx + 61, cz + 29)
      const tipo = s < alto * 0.55 ? 4 : s < alto * 0.55 + larici * (1 - alto * 0.4) ? 3 : s2 < 0.5 ? 0 : s2 < 0.77 ? 1 : 2
      const cresce = 1 - 0.45 * smooth(LIMITE - 200, LIMITE, quota) // verso il limite del bosco restano bassi e storti
      let alt = (6 + 13.5 * Math.pow(caso(cx, cz + 41), 1.25)) * cresce * (0.78 + 0.3 * smooth(0.25, 0.85, den))
      if (tipo === 4) alt *= 0.66; else if (tipo === 2) alt *= 0.82
      out.push(x, y, z, alt, giro); tipi.push(tipo, tinta * (tipo === 3 ? 1.08 : 1))
    }
    f = new Float32Array(out); this.foreste.set(k, f); this.piante.set(k, { tipi: new Float32Array(tipi), giovani: new Float32Array(giovani) })
    return f
  }

  /** Gli alberi che `servono(…, true)` vorrà subito, un tassello per volta. */
  *semina(x, z) {
    const M = this.M, R = SUBITO + TASS * 1.5
    for (let j = Math.max(0, Math.floor((z - R - M.min[1]) / TASS)); j <= Math.min(M.nz - 1, Math.floor((z + R - M.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - R - M.min[0]) / TASS)); i <= Math.min(M.nx - 1, Math.floor((x + R - M.min[0]) / TASS)); i++) { this.foresta(i, j); yield }
  }

  /** I cartelli lontani di un quadrato di 2×2 tasselli: si costruiscono una volta e restano. */
  cartelli(I, J) {
    const M = this.M, dati = [], specie = []; let y0 = 1e9, y1 = -1e9
    for (let j = J * 2; j < Math.min(M.nz, J * 2 + 2); j++) for (let i = I * 2; i < Math.min(M.nx, I * 2 + 2); i++) {
      const f = this.foreste.get(j * 100 + i), P = this.piante.get(j * 100 + i)
      for (let k = 0, n = 0; k < f.length; k += 5, n += 2) {
        dati.push(f[k], f[k + 1], f[k + 2], f[k + 3]); specie.push(P.tipi[n], P.tipi[n + 1]); y0 = Math.min(y0, f[k + 1]); y1 = Math.max(y1, f[k + 1] + f[k + 3])
      }
    }
    if (!dati.length) return null
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3])
    g.setAttribute('albero', new THREE.InstancedBufferAttribute(new Float32Array(dati), 4)); g.setAttribute('specie', new THREE.InstancedBufferAttribute(new Float32Array(specie), 2)); g.instanceCount = dati.length / 4
    const cx = M.min[0] + (I * 2 + 1) * TASS, cz = M.min[1] + (J * 2 + 1) * TASS
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (y0 + y1) / 2, cz), Math.hypot(TASS * 1.42, (y1 - y0) / 2) + 12)
    const o = new THREE.Mesh(g, this.matLontano); o.matrixAutoUpdate = false; o.customDepthMaterial = this.matOmbra ??= ombraCartelli(this.colori.texture, TIPI, this.M.sole0 ?? new THREE.Vector3(0, 1, 1)); this.scena.add(o)
    return o
  }

  /** Quali quadrati servono attorno a (x, z): quelli che mancano vanno in coda; con `subito` quelli non lontanissimi si fanno adesso. */
  servono(x, z, subito) {
    const M = this.M, R = LONTANO[1]; this.coda.length = 0
    for (let J = Math.max(0, Math.floor((z - R - M.min[1]) / TASS / 2)); J <= Math.min(Math.ceil(M.nz / 2) - 1, Math.floor((z + R - M.min[1]) / TASS / 2)); J++) for (let I = Math.max(0, Math.floor((x - R - M.min[0]) / TASS / 2)); I <= Math.min(Math.ceil(M.nx / 2) - 1, Math.floor((x + R - M.min[0]) / TASS / 2)); I++) {
      const d = Math.hypot(M.min[0] + (I * 2 + 1) * TASS - x, M.min[1] + (J * 2 + 1) * TASS - z), k = J * 100 + I
      let o = this.lontani.get(k)
      if (o === undefined && d < R + 230) {
        if (!subito || d > SUBITO) { this.coda.push([d, I, J]); continue }
        for (let j = J * 2; j < Math.min(M.nz, J * 2 + 2); j++) for (let i = I * 2; i < Math.min(M.nx, I * 2 + 2); i++) this.foresta(i, j)
        o = this.cartelli(I, J); this.lontani.set(k, o)
      }
    }
    for (const o of this.lontani.values()) if (o) o.visible = Math.hypot(o.geometry.boundingSphere.center.x - x, o.geometry.boundingSphere.center.z - z) < R + 230 // quelli rimasti indietro non si disegnano
    this.coda.sort((a, b) => b[0] - a[0])
  }

  /** Un pezzo per volta, i più vicini per primi: così mentre scii non si ferma niente. */
  inCoda() {
    const q = this.coda; if (!q.length) return
    const M = this.M, [, I, J] = q[q.length - 1]
    for (let j = J * 2; j < Math.min(M.nz, J * 2 + 2); j++) for (let i = I * 2; i < Math.min(M.nx, I * 2 + 2); i++) if (!this.foreste.has(j * 100 + i)) { this.foresta(i, j); return }
    q.pop(); this.lontani.set(J * 100 + I, this.cartelli(I, J))
  }

  /** Gli alberi attorno a chi guarda, con posizione e colore già pronti da copiare. */
  raccogli(x, z) {
    const M = this.M, R = MEDIO[1] + 14, m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), su = new THREE.Vector3(0, 1, 0)
    let [buf, n] = this.vicini; n = 0
    const metti = (f, k, tipo, tinta) => {
      const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R) return
      if ((n + 1) * 24 > buf.length) { const nuovo = new Float32Array(Math.max(24 * 2048, buf.length * 2)); nuovo.set(buf); buf = nuovo }
      const h = f[k + 3], largo = h * (0.92 + 0.22 * caso(f[k], f[k + 2]))
      m.compose(v.set(f[k], f[k + 1], f[k + 2]), q.setFromAxisAngle(su, f[k + 4]), s.set(largo, h, largo)); const o = n++ * 24
      buf.set(m.elements, o); buf[o + 16] = tipo; buf[o + 17] = f[k]; buf[o + 18] = f[k + 2]
      buf[o + 19] = tinta * (0.95 + 0.08 * caso(f[k], 3)); buf[o + 20] = tinta; buf[o + 21] = tinta * (0.96 + 0.1 * caso(f[k + 2], 7))
    }
    for (let j = Math.max(0, Math.floor((z - R - M.min[1]) / TASS)); j <= Math.min(M.nz - 1, Math.floor((z + R - M.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - R - M.min[0]) / TASS)); i <= Math.min(M.nx - 1, Math.floor((x + R - M.min[0]) / TASS)); i++) {
      const f = this.foresta(i, j), P = this.piante.get(j * 100 + i)
      for (let k = 0, t = 0; k < f.length; k += 5, t += 2) metti(f, k, P.tipi[t], P.tipi[t + 1])
      for (let k = 0; k < P.giovani.length; k += 6) metti(P.giovani, k, TIPI, P.giovani[k + 5])
    }
    this.vicini = [buf, n]; this.centro.set(x, 0, z); this.taglio.x = 1e9
  }

  /** Mette negli stampi gli alberi che si vedono da qui; quelli vicinissimi tutti, per le ombre. */
  smista(x, z, fx, fz, mezzo) {
    const [buf, n] = this.vicini, stampi = [...this.modelli, ...this.leggeri, this.piccoli], quanti = new Array(stampi.length).fill(0), cos = Math.cos(mezzo)
    const metti = (s, o) => {
      const st = stampi[s], i = quanti[s]; if (i >= st.userData.base * this.quota) return
      st.instanceMatrix.array.set(buf.subarray(o, o + 16), i * 16); st.instanceColor.array.set(buf.subarray(o + 19, o + 22), i * 3); quanti[s]++
    }
    for (let k = 0; k < n; k++) {
      const o = k * 24, tipo = buf[o + 16], dx = buf[o + 17] - x, dz = buf[o + 18] - z, d = Math.hypot(dx, dz)
      const visto = mezzo >= 3 || dx * fx + dz * fz > d * cos - 11
      if (tipo === TIPI) { if (d < 30 || (d < 78 * qualita.ora.alberi && visto)) metti(2 * TIPI, o); continue }
      if (d < VICINO[1] + 5) metti(tipo, o)
      if (d > VICINO[0] - 5 && d < MEDIO[1] + 5 && visto) metti(TIPI + tipo, o)
    }
    stampi.forEach((st, s) => {
      st.count = quanti[s]
      for (const a of [st.instanceMatrix, st.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, quanti[s] * a.itemSize); a.needsUpdate = true }
    })
  }

  /** Tutto quello che si vede da (x, z), subito. */
  prepara(x, z) { this.servono(x, z, true); this.raccogli(x, z); this.smista(x, z, 0, -1, 9); this.messo = new THREE.Vector3(x, 0, z) }

  /** A ogni fotogramma: un pezzo di bosco nuovo se serve, e si rismista quando chi guarda si sposta o si gira. */
  aggiorna(camera) {
    const { x, z } = camera.position
    if (!this.messo || Math.hypot(x - this.messo.x, z - this.messo.z) > 60) { this.servono(x, z); (this.messo ??= new THREE.Vector3()).set(x, 0, z) }
    this.inCoda()
    const nuovo = Math.hypot(x - this.centro.x, z - this.centro.z) > 9
    if (nuovo) this.raccogli(x, z)
    const e = camera.matrixWorld.elements, L = Math.hypot(e[8], e[10]), fx = L ? -e[8] / L : 0, fz = L ? -e[10] / L : -1, angolo = Math.atan2(fz, fx), T = this.taglio
    // mezzo campo visivo in orizzontale, con un buon margine per le curve; guardando in giù si tiene tutto
    const mezzo = Math.abs(e[9]) > 0.6 ? 9 : Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + 0.3
    if (!nuovo && Math.hypot(x - T.x, z - T.z) < 3 && Math.abs(Math.atan2(Math.sin(angolo - T.a), Math.cos(angolo - T.a))) < 0.09 && Math.abs(mezzo - T.m) < 0.05) return
    T.x = x; T.z = z; T.a = angolo; T.m = mezzo
    this.smista(x, z, fx, fz, mezzo)
  }
}
