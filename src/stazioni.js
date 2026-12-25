// Le stazioni degli impianti di Racines, una per una: gusci, tetti, imbarchi, casotti e recinti ripresi dalle foto
// pubbliche, dalle panoramiche a 360° e dal satellite (solo guardate: qui è tutto geometria nostra).
// Coordinate di stazione: le funi corrono lungo z, la linea parte verso z negativa, il giro dei veicoli sta a z positiva;
// a valle si sale a x = −2,5, a monte si arriva a x = +2,5.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { folla, gruppoDiGente, materialeGente } from './folla.js'
import { gomiti, asta, griglia } from './veicoli.js'
import { rete, portale, marchio, quadretti } from './arredo.js'
import { occludi, inverno } from './ombre.js'

const PI = Math.PI, DIST = 2.5
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
// gli spigoli tondi si vedono solo sui pezzi grossi: i sottili restano scatole da 12 triangoli
const scatola = (w, h, d, r = 0.03) => (Math.min(w, h, d) < 0.3 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.2, h / 2.2, d / 2.2)))
const cil = (r1, r2, h, k = 10) => new THREE.CylinderGeometry(r1, r2, h, k)
const anello = (R, r, a = 8, b = 32, arco = 2 * PI) => new THREE.TorusGeometry(R, r, a, b, arco)

/** A che punto della stazione i veicoli girano (z del centro del giro): serve anche al movimento. */
const GIRO = { 'Racines-Giovo': 6.4, 'Malga Calice': { valle: -0.6, monte: 2.6 }, Blosegg: -3.4, Saxner: 2.2 }
export const giroDi = (nome, capo) => { const g = GIRO[nome] ?? 2.6; return typeof g === 'number' ? g : g[capo] ?? 2.6 }

// ───────── Materiali: pochi e in comune, il colore sta sui vertici. Una stazione intera sono pochissime maglie
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
const CLASSI = {
  lucido: std({ metalness: 0.15, roughness: 0.34, side: THREE.DoubleSide, shadowSide: THREE.BackSide }), metallo: std({ metalness: 0.6, roughness: 0.42 }), opaco: std({ metalness: 0, roughness: 0.88 }),
  vetro: std({ metalness: 0.85, roughness: 0.08, envMapIntensity: 1.7, side: THREE.DoubleSide }), sasso: std({ metalness: 0, roughness: 1, flatShading: true }),
  luce: std({ emissive: 0xffe2ae, emissiveIntensity: 1.5 }), acqua: std({ metalness: 0.3, roughness: 0.14 }),
  cielo: std({ metalness: 0.8, roughness: 0.08, emissive: 0x243f5c, emissiveIntensity: 0.45 }), stoffa: std({ roughness: 0.75, side: THREE.DoubleSide }),
  cristallo: std({ metalness: 0.4, roughness: 0.05, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
}
/** La neve ammucchiata: stesso bianco e stesse ombre azzurre di quella del terreno, con un po' di grana. */
export function neveSmossa() {
  const m = std({ metalness: 0, roughness: 0.85, envMapIntensity: 0.55 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMondo;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w=instanceMatrix*w;
      #endif
      vMondo=(modelMatrix*w).xyz; }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMondo;
      float hN(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float d=length(vViewPosition), k=1.-smoothstep(10.,45.,d); if(k>.01){ vec2 q=vMondo.xz*2.6; float e=.08, g=gN(q); vec2 r=vec2(gN(q+vec2(e,0.))-g,gN(q+vec2(0.,e))-g)/e*.16; q*=3.1; g=gN(q); r+=vec2(gN(q+vec2(e,0.))-g,gN(q+vec2(0.,e))-g)/e*.1;
        normal=normalize(normal-(viewMatrix*vec4(r.x,0.,r.y,0.)).xyz*k); } }`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(0.,.45,dot(reflectedLight.directDiffuse,vec3(.33))));\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'neve-smossa'; return m
}
CLASSI.neve = neveSmossa()
const T = (k, c) => ({ k, c })
const TINTE = {
  bianco: T('lucido', 0xe9edf1), avorio: T('lucido', 0xd0d5d9), blu: T('lucido', 0x14499c), celeste: T('lucido', 0x2f74c9), turchese: T('lucido', 0x1b8c96), antracite: T('lucido', 0x2d3238), pannello: T('lucido', 0x8b9196), pannello2: T('lucido', 0x7d8388),
  rosso: T('lucido', 0xcf241d), arancio: T('opaco', 0xdb4a1c), giallo: T('lucido', 0xe3b01a), verde: T('lucido', 0x1d4a34), vetro: T('vetro', 0x2c3d4e), specchio: T('vetro', 0x24506e), cristallo: T('cristallo', 0xc4dbe9),
  grigio: T('metallo', 0x9aa3ab), chiaro: T('metallo', 0xc5ccd2), scuro: T('metallo', 0x20262d), nero: T('opaco', 0x15181c), cemento: T('opaco', 0x9a9992), cemento2: T('opaco', 0x85847e), intonaco: T('opaco', 0xe7e5df),
  neve: T('neve', 0xeff4fa), legno: T('opaco', 0x8a5f38), legno2: T('opaco', 0x74502f), vecchio: T('opaco', 0x5b4a3c), larice: T('opaco', 0xb48250), larice2: T('opaco', 0xa27243), larice3: T('opaco', 0xc08f5c), tetto: T('opaco', 0x6b4a38),
  luce: T('luce', 0xfff3d6), sasso: T('sasso', 0x7b786f), acqua: T('acqua', 0x2f6f8c), asfalto: T('opaco', 0x6b6f76),
}

function posa(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const q = geo.index ? geo.toNonIndexed() : geo.clone()
  if (x || y || z || rx || ry || rz) q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
  for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k)
  return q
}
const tinta = (g, c) => { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
function insegna(testo, sotto, { fondo = null, tinta = '#14336b', sotto: tenue = '#3a5f9e', monte = null } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d')
  if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, 1024, 200) }
  x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 ${monte ? 140 : 122}px "Barlow Condensed", sans-serif`
  const T0 = monte ? testo : testo.toUpperCase(), largo = Math.min(780, x.measureText(T0).width); x.fillText(T0, 580, sotto ? 78 : 100, 780)
  const mx = 580 - largo / 2 - 150, my = sotto ? 26 : 48
  if (monte) { // il segno del Jaufen Lift: due cime e il sole
    x.fillStyle = monte; x.beginPath(); x.moveTo(mx - 40, my + 100); x.lineTo(mx + 34, my + 14); x.lineTo(mx + 60, my + 50); x.lineTo(mx + 80, my + 28); x.lineTo(mx + 130, my + 100); x.fill(); x.fillStyle = '#e8a31c'; x.beginPath(); x.arc(mx - 8, my + 4, 17, 0, 7); x.fill()
  } else marchio(x, mx, my, 98)
  if (sotto) { x.font = '600 48px "Barlow Condensed", sans-serif'; x.fillStyle = tenue; x.fillText(sotto, 540, 164, 960) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

// ───────── Il cantiere: si aggiungono pezzi, alla fine si fondono per materiale
export function cantiere(sito = {}) {
  const G = new THREE.Group(), casse = new Map(), appoggi = [], C = {
    G, appoggi, corda: sito.corda ?? (() => 3.7), suolo: sito.suolo ?? (() => 0), ...TINTE,
    /** pezzi = [geometria, x, y, z, rx, ry, rz]; m = una tinta (o un materiale suo). fine: solo da vicino. */
    add(pezzi, m, ombra = true, fine = false) {
      if (!pezzi.length) return
      const suo = m.isMaterial, chiave = (suo ? m.uuid : m.k) + ombra + fine
      let q = casse.get(chiave); if (!q) casse.set(chiave, (q = { m: suo ? m : CLASSI[m.k], ombra, fine, g: [] }))
      for (const [geo, ...p] of pezzi) { const g = posa(geo, ...p); q.g.push(g.attributes.color ? g : tinta(g, suo ? 0xffffff : m.c)) }
    },
    minuto(pezzi, m, ombra = false) { C.add(pezzi, m, ombra, true) },
    /** Fonde tutto: i pezzi grossi prendono l'occlusione, le minuterie spariscono oltre una certa distanza. */
    chiudi(fin = 150) {
      const vicino = new THREE.Group(), neve = new THREE.Group(); G.add(neve) // la neve sta a parte: l'occlusione dei muri la sporcherebbe
      for (const { m, ombra, fine, g } of casse.values()) {
        const o = new THREE.Mesh(mergeGeometries(g), fine ? inverno(m) : m); o.castShadow = ombra && m !== CLASSI.cristallo; o.receiveShadow = true; (m === CLASSI.neve ? neve : fine ? vicino : G).add(o)
      }
      casse.clear()
      if (vicino.children.length) { const L = new THREE.LOD(); L.addLevel(vicino, 0); L.addLevel(new THREE.Group(), fin); G.add(L) }
      if (appoggi.length) G.add(orme(C))
      occludi(G); return G
    },
    scritta(testo, sotto, w, x, y, z, ry, stile) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 200 / 1024), new THREE.MeshStandardMaterial({ map: insegna(testo, sotto, stile), roughness: 0.4, transparent: !stile?.fondo }))
      o.position.set(x, y, z); o.rotation.y = ry; G.add(o)
    },

    // ── cose che stanno a terra: seguono il suolo vero e lasciano il segno nella neve
    piede(x, z, w, d) { appoggi.push([x, z, w / 2, d / 2]) },
    /** Il punto più basso del terreno sotto un'impronta: fin lì devono arrivare gli zoccoli. */
    fondo(x, z, w, d) { let b = 1e9; for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) b = Math.min(b, C.suolo(x + u * w, z + v * d)); return b - 0.35 },
    /** Plinto di cemento: scende sotto la neve, quindi non resta mai sospeso; attorno la neve ci si appoggia. */
    plinto(x, z, w, d, h = 0.35, neve = 0.22) { const s = C.suolo(x, z); C.add([[scatola(w, h + 1.6, d, 0.07), x, s + h / 2 - 0.8, z]], C.cemento); C.cumulo(x, z, w + 1.9, d + 1.9, neve + 0.14); C.piede(x, z, w, d) },
    /** Neve accumulata: un dosso irregolare che muore sul terreno. */
    cumulo(x, z, w, d, h, seme = x * 3.1 + z) {
      const n = Math.max(6, Math.min(16, Math.round(w / 0.45))), m = Math.max(6, Math.min(16, Math.round(d / 0.45)))
      C.add([[griglia(n, m, (i, j) => {
        const u = i / n * 2 - 1, v = j / m * 2 - 1, r = (Math.abs(u) ** 2.6 + Math.abs(v) ** 2.6) ** (1 / 2.6), a = Math.atan2(v, u), k = Math.max(0, 1 - r * (1 + 0.12 * Math.sin(a * 3 + seme) + 0.07 * Math.sin(a * 7 + seme * 2)))
        const px = x - u * w / 2, pz = z + v * d / 2
        return [px, C.suolo(px, pz) - 0.16 + (h + 0.16) * smooth(0, 0.62, k) * (0.85 + 0.15 * Math.sin(px * 3.1 + seme) * Math.cos(pz * 2.7)), pz]
      })]], C.neve, false)
    },
    /** La neve spinta dal gatto lungo un bordo. */
    banco(punti, w = 1.3, h = 0.4) { // un argine solo, irregolare, che muore ai capi e sui fianchi
      const Q = []; punti.forEach(([bx, bz], i) => { if (!i) return Q.push([bx, bz]); const [ax, az] = punti[i - 1], n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 0.55)); for (let k = 1; k <= n; k++) Q.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]) })
      const N = Q.length - 1, seme = punti[0][0] * 1.7 + punti[0][1]
      C.add([[griglia(N, 8, (i, j) => {
        const [ax, az] = Q[Math.max(0, i - 1)], [bx, bz] = Q[Math.min(N, i + 1)], L = Math.hypot(bx - ax, bz - az), v = j / 8 * 2 - 1, onda = 0.72 + 0.2 * Math.sin(i * 0.7 + seme) + 0.16 * Math.sin(i * 1.9 + seme * 2) + 0.08 * Math.sin(i * 3.7 + j)
        const capo = smooth(0, 3, i) * smooth(0, 3, N - i), l = v * w * (0.75 + 0.2 * Math.sin(i * 0.45 + seme * 3)) + 0.12 * Math.sin(i * 1.1), x = Q[i][0] + (bz - az) / L * l, z = Q[i][1] - (bx - ax) / L * l
        return [x, C.suolo(x, z) - 0.14 + (h * onda * capo + 0.14) * smooth(1, 0.15, Math.abs(v)) ** 0.9, z]
      })]], C.neve, false)
    },
    steccato(punti, righe = 3, m = C.legno) {
      const pali = [], assi = []; let n = 0
      for (let i = 0; i + 1 < punti.length; i++) {
        const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(L / 1.9)), P = (t) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, C.suolo(x, z), z] }
        for (let j = i ? 1 : 0; j <= k; j++) { const [x, y, z] = P(j / k), h = 1.22 + 0.06 * caso(++n); pali.push([cil(0.062, 0.075, h + 0.5, 8), x, y + h / 2 - 0.25, z, 0.03 * (caso(n * 3) - 0.5), n, 0.04 * (caso(n * 5) - 0.5)]) }
        for (let j = 0; j < k; j++) { const a = P(j / k), b = P((j + 1) / k); for (let r = 0; r < righe; r++) { const y = 0.38 + r * 0.72 / Math.max(1, righe - 1); assi.push([asta([a[0], a[1] + y + 0.02 * caso(j + r), a[2]], [b[0], b[1] + y - 0.02 * caso(j * 2 + r), b[2]], 0.042, 6)]) } }
        C.piede((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) + 0.1, Math.abs(bz - az) + 0.1)
      }
      C.minuto(pali, m, true); C.minuto(assi, T(m.k, new THREE.Color(m.c).multiplyScalar(1.12).getHex()), true)
    },
    /** Il paravento di tavole orizzontali che si vede in cima (Saxner, Rinneralm). */
    paravento(punti, alto = 2.3) {
      const pali = [], assi = []
      for (let i = 0; i + 1 < punti.length; i++) {
        const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.7)), ang = Math.atan2(bx - ax, bz - az)
        for (let j = i ? 1 : 0; j <= n; j++) { const x = ax + (bx - ax) * j / n, z = az + (bz - az) * j / n; pali.push([scatola(0.16, alto + 0.9, 0.16), x, C.suolo(x, z) + alto / 2 - 0.35, z, 0, ang]) }
        for (let j = 0; j < n; j++) { const x = ax + (bx - ax) * (j + 0.5) / n, z = az + (bz - az) * (j + 0.5) / n, y = C.suolo(x, z); for (let h = 0.25; h < alto; h += 0.23) assi.push([scatola(0.035, 0.17, L / n - 0.06), x, y + h, z, 0, ang, 0.02 * (caso(h * 9 + j) - 0.5)]) }
        C.piede((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) + 0.2, Math.abs(bz - az) + 0.2); C.banco([punti[i], punti[i + 1]], 1.2, 0.35)
      }
      C.add(pali, C.legno2); C.add(assi, C.vecchio)
    },
    transenne(punti, m = C.chiaro) { // quelle di ferro zincato, a sbarre
      const p = []
      for (let i = 0; i + 1 < punti.length; i++) { const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(L / 2.2))
        for (let j = 0; j < k; j++) { const q = (t) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, C.suolo(x, z), z] }, a = q((j + 0.03) / k), b = q((j + 0.97) / k), su = ([x, y, z], h) => [x, y + h, z]
          p.push([gomiti([su(a, 0), su(a, 1.08), su(b, 1.08), su(b, 0)], 0.021, 0.12, 5)], [asta(su(a, 0.2), su(b, 0.2), 0.014, 4)]); for (let s = 1; s < 11; s++) { const t = q((j + 0.03 + 0.94 * s / 11) / k); p.push([asta(su(t, 0.2), su(t, 1.07), 0.008, 3)]) } } }
      C.minuto(p, m, true)
    },
    reti(punti, colore = '#e8581c', alto = 1.2) { G.add(rete(punti, colore, alto, C.suolo)) },
    scala(x, z, da, a, m = C.scuro) { const p = []; for (let y = da; y < a; y += 0.3) p.push([scatola(0.42, 0.03, 0.035), x, y, z]); for (const d of [-0.22, 0.22]) p.push([scatola(0.04, a - da + 0.3, 0.05), x + d, (a + da) / 2, z]); C.minuto(p, m) },
    cartelli(lista) { G.add(quadretti(lista.map(([tipo, x, y, z, ry, lato = 0.6]) => ({ tipo, x, y: y + C.suolo(x, z), z, ry, lato })))) },
    paletto(x, z, h = 2.3, m = C.legno2) { C.minuto([[cil(0.05, 0.055, h + 0.5, 8), x, C.suolo(x, z) + h / 2 - 0.25, z]], m, true); C.piede(x, z, 0.15, 0.15) },
  }
  return C
}

// ───────── La neve calpestata e l'ombra morbida dove le cose toccano terra: un velo steso sul terreno vero
let _orme = null
function materialeOrme() {
  if (_orme) return _orme
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.lineCap = 'round'
  for (let k = 0; k < 74; k++) { // solchi di sci, a coppie
    const a = Math.round((caso(k) - 0.5) * 2.4) * 512 * (k % 3 ? 0 : 1), px = caso(k + 50) * 512, curva = (caso(k + 90) - 0.5) * 160; x.strokeStyle = `rgba(255,255,255,${0.1 + 0.24 * caso(k + 7)})`; x.lineWidth = 3.4 + 2 * caso(k + 3)
    for (const d of [0, 14]) for (const ox of [-512, 0, 512]) { x.beginPath(); x.moveTo(ox + px + d, -20); x.quadraticCurveTo(ox + px + d + curva + a / 2, 256, ox + px + d + a, 532); x.stroke() }
  }
  for (let k = 0; k < 330; k++) { x.fillStyle = `rgba(255,255,255,${0.2 + 0.4 * caso(k * 3)})`; x.beginPath(); x.ellipse(8 + caso(k * 7) * 496, 10 + caso(k * 11) * 492, 3.6, 7.5, (caso(k * 13) - 0.5) * 1.6, 0, 7); x.fill() }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
  _orme = new THREE.MeshBasicMaterial({ color: 0x24385a, map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  _orme.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 orma; varying vec2 vOrma;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrma=orma;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vOrma;').replace('#include <map_fragment>', 'diffuseColor.a=min(.62, vOrma.x + vOrma.y*texture2D(map,vMapUv).a);')
  }
  _orme.customProgramCacheKey = () => 'orme'; return _orme
}
function orme(C) {
  const A = C.appoggi, m = 3.2, Z = C.zona ?? [0, 0, 0, 0] // zona calpestata: [mezza larghezza, da z, a z, forza]
  const x0 = Math.min(-Z[0], ...A.map((a) => a[0] - a[2])) - m, x1 = Math.max(Z[0], ...A.map((a) => a[0] + a[2])) + m, z0 = Math.min(Z[1], ...A.map((a) => a[1] - a[3])) - m, z1 = Math.max(Z[2], ...A.map((a) => a[1] + a[3])) + m
  const passo = Math.max(0.5, Math.sqrt((x1 - x0) * (z1 - z0) / 5200)), ni = Math.ceil((x1 - x0) / passo), nj = Math.ceil((z1 - z0) / passo), pos = [], uv = [], orma = [], idx = []
  for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) {
    const x = x0 + (x1 - x0) * i / ni, z = z0 + (z1 - z0) * j / nj; let buio = 0
    for (const [ax, az, w, d] of A) { const dx = Math.max(0, Math.abs(x - ax) - w), dz = Math.max(0, Math.abs(z - az) - d), q = dx * dx + dz * dz; if (q < 9) buio = 1 - (1 - buio) * (1 - 0.4 * Math.exp(-Math.sqrt(q) / 0.62)) }
    const orlo = Math.min(1, i / 3, j / 3, (ni - i) / 3, (nj - j) / 3), dentro = Z[3] * (1 - smooth(Z[0] * 0.6, Z[0], Math.abs(x))) * smooth(Z[1], Z[1] + 4, z) * (1 - smooth(Z[2] - 5, Z[2], z))
    pos.push(x, C.suolo(x, z) + 0.035, z); uv.push(x / 7, z / 7); orma.push(buio * orlo, dentro * orlo)
  }
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const q = i * (nj + 1) + j, w = q + nj + 1; let v = 0; for (const k of [q, q + 1, w, w + 1]) v += orma[k * 2] + orma[k * 2 + 1]; if (v > 0.02) idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('orma', new THREE.Float32BufferAttribute(orma, 2)); g.setIndex(idx)
  const o = new THREE.Mesh(g, materialeOrme()); o.renderOrder = 1; return o
}

// ───────── La carena: un guscio tirato su una pianta, a righe [rientro, quota]
function contorno(V, passo = 1) {
  const P = [[0, V[0][1], 0], ...V, ...[...V].reverse().map(([x, z, r]) => [-x, z, r])], Q = []
  P.forEach(([x, z, r = 0], k) => {
    if (r < 0.05) return Q.push([x, z])
    const [ax, az] = P[(k + P.length - 1) % P.length], [bx, bz] = P[(k + 1) % P.length], la = Math.hypot(ax - x, az - z), lb = Math.hypot(bx - x, bz - z), ux = (ax - x) / la, uz = (az - z) / la, vx = (bx - x) / lb, vz = (bz - z) / lb
    const ang = Math.acos(Math.max(-1, Math.min(1, ux * vx + uz * vz))), t = Math.min(r / Math.tan(ang / 2), la * 0.499, lb * 0.499), n = Math.max(2, Math.ceil((PI - ang) / 0.22))
    for (let i = 0; i <= n; i++) { const s = i / n, a = (1 - s) ** 2, c = s * s; Q.push([x + ux * t * a + vx * t * c, z + uz * t * a + vz * t * c]) }
  })
  Q.push(Q[0]); const R = [Q[0]]
  for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; const n = Math.ceil(L / passo); for (let k = 1; k <= n; k++) R.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
  return R
}
/** V = mezza pianta [x, z, raggio] dalla bocca (z negativa) al fondo. bocca = [z dove il labbro comincia ad alzarsi, di quanto, fin dove in quota]. */
function carena(C, V, { bocca = [-5.4, 1.15, 5.1], piatto = false } = {}) {
  const P = contorno(V), W = Math.max(...V.map((v) => v[0])), a = V[0][1], b = V.at(-1)[1], zc = (a + b) / 2, H = (b - a) / 2, [zb, su, ym] = bocca, yb = 3.25
  const lungo = [0]; for (let i = 1; i < P.length; i++) lungo.push(lungo[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  const punto = ([x, z], i, y, f = 0) => { // f = quanto sporge
    const q = i - f, k = smooth(zb, zb - 2.6, z) * su / (ym - yb)
    return [x * (W - q) / W, y < ym ? ym - (ym - y) * (1 - k) : y, zc + (z - zc) * (H - q) / H]
  }
  const presso = (d) => { let i = 1; while (i < P.length - 1 && lungo[i] < d) i++; const t = (d - lungo[i - 1]) / (lungo[i] - lungo[i - 1] || 1), A = P[i - 1], B = P[i]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t] }
  const stendi = (g, righe, testo, sotto, stile, n, specchio) => {
    const y = [0], uv = []; for (let j = 1; j < righe.length; j++) y.push(y[j - 1] + Math.hypot(righe[j][0] - righe[j - 1][0], righe[j][1] - righe[j - 1][1]))
    for (let i = 0; i <= n; i++) for (let j = 0; j < righe.length; j++) uv.push(specchio ? 1 - i / n : i / n, y[j] / y.at(-1))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    C.G.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: insegna(testo, sotto, stile), roughness: 0.35, metalness: 0.1, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 })))
  }
  const K = {
    P, W, H, zc, a, b, punto,
    fascia(righe, m, f = 0, ombra = true) { let g = griglia(P.length - 1, righe.length - 1, (i, j) => punto(P[P.length - 1 - i], ...righe[j], f)); if (piatto) { g = g.toNonIndexed(); g.computeVertexNormals() } C.add([[g]], m, ombra); return K },
    tappo(i, y, m) {
      const q = P.map((p) => punto(p, i, y)), z0 = a + i + 0.01, z1 = b - i - 0.01, asse = (z) => Math.max(z0, Math.min(z1, z)), pos = []
      for (let k = 0; k + 1 < q.length; k++) { const A = q[k], B = q[k + 1], za = asse(A[2]), zb2 = asse(B[2]); pos.push(0, A[1], za, ...A, ...B); if (Math.abs(za - zb2) > 1e-3) pos.push(0, A[1], za, ...B, 0, B[1], zb2) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); C.add([[g]], m); return K
    },
    /** Nervature e giunti: tubicini lungo le righe, a passo costante sul giro. */
    costole(righe, ogni, r, m, f = 0.01) { const p = [], L = lungo.at(-1), n = Math.round(L / ogni); for (let k = 0; k < n; k++) { const q = presso((k + 0.5) * L / n); p.push([gomiti(righe.map(([i, y]) => punto(q, i, y, f)), r, 0.02, 4)]) } C.minuto(p, m); return K },
    filo(i, y, r, m, f = 0) { C.minuto([[gomiti(P.map((p) => punto(p, i, y, f)), r, 0.01, 5)]], m); return K },
    /** Una scritta stesa sul fianco del guscio (lato ±1), o sulla testata di fondo (lato 0: da x a x). */
    nome(lato, da, al, righe, testo, sotto, stile) {
      const n = 10
      stendi(griglia(n, righe.length - 1, (i, j) => { const v = da + (al - da) * i / n; return punto(lato ? [lato * W, v] : [v, b], ...righe[j], 0.03) }), righe, testo, sotto, stile, n, lato > 0); return K
    },
  }
  return K
}

// ───────── La meccanica in comune
/** La puleggia grande: gola gommata, razze, mozzo. Gira con la fune. */
function puleggia(C, colore = 0xd8a818, R = DIST) {
  const y = C.corda(-3.4), profilo = [[R - 0.3, -0.13], [R + 0.1, -0.13], [R + 0.1, -0.075], [R - 0.045, -0.03], [R - 0.045, 0.03], [R + 0.1, 0.075], [R + 0.1, 0.13], [R - 0.3, 0.13], [R - 0.3, -0.13]].map(([a, b]) => new THREE.Vector2(a, b))
  const p = [], metti = (g, c, ...q) => p.push(tinta(posa(g, ...q), c))
  metti(new THREE.LatheGeometry(profilo, 44), colore); metti(anello(R - 0.03, 0.05, 5, 44), 0x16191d, 0, 0, 0, PI / 2)
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, u = Math.cos(a) * (R / 2 + 0.05), v = -Math.sin(a) * (R / 2 + 0.05); metti(scatola(R - 0.55, 0.2, 0.05), colore, u, 0, v, 0, a); metti(scatola(R - 0.55, 0.03, 0.2), colore, u, 0.1, v, 0, a); metti(scatola(R - 0.55, 0.03, 0.2), colore, u, -0.1, v, 0, a) }
  metti(cil(0.42, 0.42, 0.5, 20), 0x3a4148); for (const s of [-1, 1]) metti(cil(0.62, 0.62, 0.08, 20), colore, 0, s * 0.12); for (let i = 0; i < 10; i++) metti(cil(0.03, 0.03, 0.34, 5), 0x9aa3ab, Math.cos(i * PI / 5) * 0.52, 0, Math.sin(i * PI / 5) * 0.52)
  const o = new THREE.Mesh(mergeGeometries(p), CLASSI.metallo), gruppo = new THREE.Group(); gruppo.position.set(0, y, -3.4); o.castShadow = o.receiveShadow = true; gruppo.add(o); C.G.add(gruppo)
  o.onBeforeRender = () => { o.rotation.y = -(C.G.userData.corsa?.() ?? 0) / R; o.updateMatrix(); o.matrixWorld.multiplyMatrices(gruppo.matrixWorld, o.matrix) }
}
/** Rotaia di stazione: le gomme che spingono le morse, la guida e il castello. */
function rotaia(C, zT, { da = -8.4, castello = C.grigio } = {}) {
  const y = C.corda(-3.4), gomme = [], dischi = [], guide = [], g = anello(0.125, 0.045, 5, 12)
  for (const l of [-1, 1]) {
    for (let z = da; z < zT; z += 0.47) { const h = Math.max(y, C.corda(z)) + 0.52; gomme.push([g, l * DIST, h, z, 0, PI / 2]); dischi.push([cil(0.1, 0.1, 0.05, 10), l * DIST, h, z, 0, 0, PI / 2]) }
    guide.push([scatola(0.12, 0.2, zT - da), l * (DIST - 0.34), y + 0.55, (zT + da) / 2], [scatola(0.1, 0.05, zT - da), l * (DIST + 0.72), y + 0.16, (zT + da) / 2])
  }
  for (let k = 1; k < 17; k++) { const a = k * PI / 17, x = DIST * Math.cos(a), z = zT + DIST * Math.sin(a); gomme.push([g, x, y + 0.52, z, 0, PI / 2 - a]); dischi.push([cil(0.1, 0.1, 0.05, 10).rotateZ(PI / 2), x, y + 0.52, z, 0, -a]) }
  guide.push([anello(DIST - 0.34, 0.07, 4, 20, PI), 0, y + 0.55, zT, PI / 2], [anello(DIST + 0.72, 0.035, 4, 24, PI), 0, y + 0.16, zT, PI / 2])
  C.minuto(gomme, C.nero); C.minuto(dischi, C.chiaro); C.minuto(guide, castello)
}
/** Il cassone sotto il guscio: tamburo chiaro in mezzo al giro, soffitto scuro, luci, travi sopra la puleggia. */
function interno(C, K, zT, i = 0.78, yS = 4.62) {
  K.fascia([[0.5, 3.25], [i - 0.03, 3.27], [i, 3.35], [i, yS]], C.avorio, 0, false).tappo(i, yS, C.antracite)
  const tondo = []; for (let k = 0; k <= 14; k++) { const a = k * PI / 14; tondo.push([1.72 * Math.cos(a), zT + 1.72 * Math.sin(a)]) }
  const f = new THREE.Shape([[1.72, -0.55], ...tondo, [-1.72, -0.55]].map(([x, z]) => new THREE.Vector2(x, -z)))
  C.add([[new THREE.ExtrudeGeometry(f, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }), 0, 3.48, 0, -PI / 2]], C.avorio)
  C.add([[scatola(0.3, 0.3, 8), 0.95, 4.35, -4.4], [scatola(0.3, 0.3, 8), -0.95, 4.35, -4.4], [scatola(2.2, 0.26, 0.3), 0, 4.32, -3.4]], C.grigio)
  if (zT > 1) C.minuto([[scatola(0.14, 0.05, 2.6), 1.35, 3.41, 1.2], [scatola(0.14, 0.05, 2.6), -1.35, 3.41, 1.2]], C.luce)
}
/** Dove la fune esce: rulliere che la tengono giù, passerella in mezzo, e il palo centrale che regge tutto. */
function uscita(C, { da = -8.2, a = -12.4, tinta = C.grigio, fascia = C.arancio } = {}) {
  const travi = [], ruote = [], dischi = [], ferri = [], R = 0.17, g = anello(R - 0.035, 0.035, 5, 14)
  for (const l of [-1, 1]) {
    for (let z = da; z > a; z -= 0.42) { const y = C.corda(z) + 0.036 + R; ruote.push([g, l * DIST, y, z, 0, PI / 2]); dischi.push([cil(R - 0.05, R - 0.05, 0.05, 12), l * DIST, y, z, 0, 0, PI / 2], [cil(0.03, 0.03, 0.2, 6), l * (DIST - 0.1), y, z, 0, 0, PI / 2]) }
    const n = 4; for (let k = 0; k < n; k++) { const z1 = da + (a - da) * k / n, z2 = da + (a - da) * (k + 1) / n, q = (z, h) => [l * (DIST - 0.2), C.corda(z) + h, z]; travi.push([asta(q(z1 + 0.05, 0.42), q(z2 - 0.05, 0.42), 0.085, 6)], [asta(q(z1 - 0.1, 0.24), q(z2 + 0.1, 0.24), 0.04, 4)]) }
  }
  C.minuto(ruote, C.nero); C.minuto(dischi, C.chiaro); C.add(travi, tinta)
  // il palo: sta in mezzo ai due versi di marcia, dove i veicoli non passano
  const z = a + 1.3, y = C.corda(z) + 0.62, s = C.suolo(0, z)
  C.add([[cil(0.17, 0.25, y - s, 16), 0, (y + s) / 2, z], [scatola(2 * DIST - 0.1, 0.24, 0.26), 0, y, z], [cil(0.33, 0.33, 0.06, 16), 0, s + 0.38, z]], tinta); C.add([[cil(0.29, 0.31, 1.7, 14), 0, s + 1.25, z]], fascia); C.plinto(0, z, 1.3, 1.3)
  for (const l of [-1, 1]) ferri.push([asta([0, y - 0.9, z], [l * 1.5, y - 0.1, z], 0.05, 6)])
  for (let v = da + 0.2; v > a; v -= 0.2) ferri.push([scatola(0.9, 0.03, 0.12), 0, C.corda(v) + 0.72, v]) // la passerella fra le due funi
  for (const l of [-1, 1]) { const q = (v, h) => [l * 0.48, C.corda(v) + h, v]; for (const h of [1.25, 1.75]) ferri.push([gomiti([q(da, h), q((da + a) / 2, h), q(a, h)], 0.02, 0.2, 5)]); for (let v = da; v >= a; v -= 1.05) ferri.push([asta(q(v, 0.7), q(v, 1.75), 0.02, 5)]) }
  C.minuto(ferri, tinta, true)
}
/** I piloni a lama di cemento: sottili, in asse, perché i veicoli passano ai due lati. */
function lama(C, z0, z1, alto = 3.45, testa = 1.5, m = C.cemento) {
  const zc = (z0 + z1) / 2, d = z1 - z0, s = new THREE.Shape([[-0.26, -1.4], [0.26, -1.4], [0.24, 2.7], [testa, alto - 0.12], [testa, alto], [-testa, alto], [-testa, alto - 0.12], [-0.24, 2.7]].map(([x, y]) => new THREE.Vector2(x, y)))
  C.add([[new THREE.ExtrudeGeometry(s, { depth: d - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 }), 0, 0, z0 + 0.06]], m)
  const giunti = []; for (const y of [0.95, 1.95]) for (const l of [-1, 1]) giunti.push([scatola(0.006, 0.02, d), l * 0.302, y, zc]); for (const y of [0.5, 1.45, 2.4]) for (const l of [-1, 1]) for (let z = z0 + 0.4; z < z1; z += 0.8) giunti.push([cil(0.028, 0.028, 0.01, 8), l * 0.3, y, z, 0, 0, PI / 2])
  C.minuto(giunti, C.cemento2); C.cumulo(0, zc, 1.9, d + 1.5, 0.2); C.piede(0, zc, 0.55, d)
}

// ───────── L'imbarco a valle, lo sbarco a monte
/** Cancelletti a tubo curvo, uno per posto, davanti al nastro bianco con le righe rosse. */
function imbarco(C, posti, { zN = 7.4, zC = 9.4, xc = -DIST } = {}) {
  const w = Math.max(2.6, Math.min(4.4, posti * 0.56)), z0 = 0.4, L = zN - z0, z1 = z0 + L / 2
  C.add([[scatola(w + 0.7, 0.24, L + 0.5), xc, -0.02, z1]], C.nero, false); C.add([[scatola(w, 0.03, L), xc, 0.112, z1]], C.bianco, false)
  const righe = [], rulli = []; for (let k = 0; k <= posti; k++) for (let z = z0 + 0.15; z < zN - 0.2; z += 0.52) righe.push([scatola(0.045, 0.006, 0.3), xc - w / 2 + 0.06 + k * (w - 0.12) / posti, 0.13, z])
  righe.push([scatola(w, 0.006, 0.12), xc, 0.131, 1.7], [scatola(w, 0.006, 0.06), xc, 0.131, 1.95]); for (const z of [z0 - 0.12, zN + 0.12]) rulli.push([cil(0.07, 0.07, w + 0.2, 10), xc, 0.07, z, 0, 0, PI / 2])
  C.minuto(righe, C.rosso); C.minuto(rulli, C.grigio); C.piede(xc, z1, w + 0.7, L + 0.5)
  C.add([[scatola(w + 1.2, 0.2, 1.6), xc, -0.04, zN + 1.05]], C.nero, false) // il tappeto di gomma prima del nastro
  const tubi = [], teste = [], spie = [], n = Math.max(3, Math.min(8, posti)), p = (w + 0.8) / n
  for (let k = 0; k <= n; k++) {
    const x = xc - (w + 0.8) / 2 + k * p, y = C.suolo(x, zC)
    tubi.push([gomiti([[x, y - 0.3, zC], [x, y + 1.0, zC], [x, y + 1.0, zC + 1.5], [x, y - 0.3, zC + 1.5]], 0.027, 0.3, 7)], [asta([x, y + 0.5, zC], [x, y + 0.5, zC + 1.5], 0.018, 5)])
    teste.push([scatola(0.16, 0.3, 0.26), x, y + 1.12, zC + 0.15], [scatola(0.1, 0.86, 0.14), x, y + 0.43, zC]); spie.push([scatola(0.06, 0.04, 0.012), x, y + 1.2, zC + 0.285])
    if (k < n) for (const [a, b] of [[0.04, 0.45], [p - 0.04, 0.55]]) tubi.push([gomiti([[x + a, y + 0.9, zC], [x + p * b, y + 0.9, zC - 0.04], [x + p * b, y + 0.42, zC - 0.04], [x + a, y + 0.42, zC]], 0.02, 0.18, 6)])
    C.piede(x, zC + 0.7, 0.1, 1.5)
  }
  C.minuto(tubi, C.chiaro, true); C.minuto(teste, C.antracite, true); C.minuto(spie, T('luce', 0x35e06a))
  const corsie = []; for (const x of [xc - (w + 0.8) / 2, xc, xc + (w + 0.8) / 2]) { const q = (z, h) => [x, C.suolo(x, z) + h, z]; corsie.push([gomiti([q(zC + 2.0, 0.95), q(zC + 4, 0.95), q(zC + 6, 0.95)], 0.024, 0.1, 6)]); for (const z of [zC + 2.0, zC + 4, zC + 6]) { corsie.push([asta(q(z, -0.3), q(z, 0.95), 0.024, 6)]); C.piede(x, z, 0.1, 0.1) } }
  C.minuto(corsie, C.rosso, true)
  C.coda = [[xc - w * 0.32, zC + 1.0], [xc + w * 0.1, zC + 0.9], [xc - w * 0.12, zC + 2.9], [xc + w * 0.33, zC + 2.6], [xc - w * 0.35, zC + 4.6], [xc + w * 0.2, zC + 4.9]]
}
/** A monte: la rampa di neve su cui si scende, i cartelli e lo spazio per andare via. */
function sbarco(C, x = DIST) {
  const s = C.suolo(x, -2); C.cumulo(x, 3.6, 5.4, 9, 0.2, 2); C.add([[scatola(4.2, 0.22, 2.4), x, s, -2.0]], C.nero, false); C.minuto([[scatola(4.2, 0.008, 0.14), x, s + 0.115, -1.6]], C.rosso); C.piede(x, -2, 4.2, 2.4)
  for (const [px, tipo] of [[x + 2.9, 61], [x - 2.45, 62]]) { C.paletto(px, -4.8, 2.4); C.cartelli([[tipo, px, 2.1, -4.88, PI, 0.62], [tipo === 61 ? 60 : 59, px, 1.45, -4.88, PI, 0.5]]) }
}
/** Il casotto del manovratore. stile: pannelli grigi, bianco a doghe col filo blu, legno. */
function casotto(C, x, z, { stile = 'pannelli', w = 2.5, d = 3.4, h = 2.75, fascia = C.blu } = {}) {
  const s = C.suolo(x, z), P = (u, y, v, r = 0) => [x + u, s + y, z + v, 0, r], muro = stile === 'legno' ? C.larice2 : stile === 'bianco' ? C.bianco : C.pannello, l0 = x > 0 ? -1 : 1 // il vetro grande guarda la linea
  const zoc = Math.max(0.6, s + 0.12 - C.fondo(x, z, w + 0.3, d + 0.3)); C.add([[scatola(w + 0.3, zoc, d + 0.3), ...P(0, 0.12 - zoc / 2, 0)]], C.cemento)
  C.add([[scatola(w, 1.0, d), ...P(0, 0.62, 0)], [scatola(w, 0.34, d), ...P(0, h - 0.17, 0)], [scatola(0.1, h - 0.2, d), ...P(-l0 * (w / 2 - 0.05), h / 2 + 0.05, 0)]], muro); C.add([[scatola(w - 0.14, h - 1.3, d - 0.14), ...P(0, h / 2 + 0.36, 0)]], C.vetro)
  const mont = [], giunti = []
  for (let k = 0; k <= 3; k++) mont.push([scatola(0.09, h - 1.3, 0.09), ...P(l0 * (w / 2 - 0.045), h / 2 + 0.36, -d / 2 + 0.045 + k * (d - 0.09) / 3)]); for (const l of [-1, 1]) for (let k = 0; k <= 2; k++) mont.push([scatola(0.08, h - 1.3, 0.08), ...P(-w / 2 + 0.04 + k * (w - 0.08) / 2, h / 2 + 0.36, l * (d / 2 - 0.04))])
  C.add(mont, muro, false)
  if (stile === 'legno') { for (let y = 0.22; y < h; y += 0.17) { if (y < 1.12) for (const l of [-1, 1]) giunti.push([scatola(w, 0.014, 0.012), ...P(0, y, l * (d / 2 + 0.002))]); if (y < 1.12) giunti.push([scatola(0.012, 0.014, d), ...P(l0 * (w / 2 + 0.002), y, 0)]); giunti.push([scatola(0.012, 0.014, d), ...P(-l0 * (w / 2 + 0.002), y, 0)]) } } else { const n = Math.round(d / 0.34); for (let k = 1; k < n; k++) giunti.push([scatola(0.012, 0.98, 0.016), ...P(l0 * (w / 2 + 0.002), 0.62, -d / 2 + k * d / n)], [scatola(0.012, h - 0.3, 0.016), ...P(-l0 * (w / 2 + 0.002), h / 2 + 0.05, -d / 2 + k * d / n)]) }
  giunti.push([scatola(0.9, 2.05, 0.05), ...P(w * 0.1, 1.18, d / 2 + 0.012)]); C.minuto(giunti, C.scuro); C.minuto([[scatola(0.16, 0.04, 0.06), ...P(w * 0.1 + 0.3, 1.15, d / 2 + 0.06)], [cil(0.012, 0.02, 1.5, 5), ...P(-w / 2 + 0.3, h + 0.95, -d / 2 + 0.3)], [scatola(0.9, 0.05, 0.36), ...P(w * 0.1, 0.1, d / 2 + 0.3)]], C.chiaro)
  C.minuto([[scatola(0.4, 0.05, 0.05), ...P(w * 0.1, h - 0.36, d / 2 + 0.04)]], C.luce)
  C.minuto([[scatola(1.5, 0.05, 0.36), x - l0 * (w / 2 + 0.3), s + 0.46, z, 0, PI / 2], ...[-0.6, 0.6].map((q) => [scatola(0.3, 0.44, 0.06), x - l0 * (w / 2 + 0.3), s + 0.22, z + q])], C.legno) // la panca dietro
  C.add([[scatola(w + 0.5, 0.2, d + 0.5), ...P(0, h + 0.1, 0)]], stile === 'legno' ? C.scuro : fascia); C.add([[scatola(w + 0.4, 0.32, d + 0.4, 0.13), ...P(0, h + 0.29, 0)]], C.neve)
  C.cumulo(x, z, w + 1.9, d + 1.9, 0.3); C.piede(x, z, w, d); C.addetto ??= [x + l0 * (w / 2 + 0.8), z + 1.2]
}
/** Una casetta a tetto piano, vetrata su un fianco. parapetto: il tetto ha il bordo rialzato e la neve dentro. */
function casetta(C, x, z, w, d, h, { muro = C.bianco, tetto = C.pannello2, verso = 1, parapetto = false } = {}) {
  const s = C.suolo(x, z) - 0.05
  const zoc = Math.max(0.5, s + 0.1 - C.fondo(x, z, w, d)); C.add([[scatola(w, h, d), x, s + h / 2, z]], muro); C.add([[scatola(w + 0.1, zoc, d + 0.1), x, s + 0.1 - zoc / 2, z]], C.cemento)
  if (parapetto) { for (const l of [-1, 1]) C.add([[scatola(0.24, 0.5, d), x + l * (w / 2 - 0.12), s + h + 0.25, z], [scatola(w, 0.5, 0.24), x, s + h + 0.25, z + l * (d / 2 - 0.12)]], muro); C.add([[scatola(w - 0.5, 0.36, d - 0.5, 0.1), x, s + h + 0.12, z]], C.neve) } else { C.add([[scatola(w + 0.7, 0.24, d + 0.7), x, s + h + 0.12, z]], tetto); C.add([[scatola(w + 0.5, 0.34, d + 0.5, 0.14), x, s + h + 0.36, z]], C.neve) }
  const v = [], t = [], g = [], n = Math.max(2, Math.round(d / 1.25)); for (let k = 0; k < n; k++) v.push([scatola(0.08, h - 1.4, d / n - 0.14), x + verso * (w / 2 + 0.01), s + h / 2 + 0.3, z - d / 2 + (k + 0.5) * d / n]); for (let k = 0; k <= n; k++) t.push([scatola(0.12, h - 1.2, 0.08), x + verso * (w / 2 + 0.02), s + h / 2 + 0.3, z - d / 2 + k * d / n * 0.999])
  for (let k = 1; k < d / 0.4; k++) g.push([scatola(0.014, h, 0.02), x - verso * (w / 2 + 0.003), s + h / 2, z - d / 2 + k * 0.4]); for (let k = 1; k < w / 0.4; k++) g.push([scatola(0.02, h, 0.014), x - w / 2 + k * 0.4, s + h / 2, z - d / 2 - 0.003])
  C.add(v, C.vetro, false); C.minuto(t, C.chiaro); C.minuto(g, C.pannello2); C.add([[scatola(1.0, 2.1, 0.08), x, s + 1.05, z + d / 2 + 0.01]], C.antracite, false); C.cumulo(x, z, w + 2, d + 2, 0.32); C.piede(x, z, w, d)
}

// ───────── I gusci moderni (Enzian, Rinneralm, Calice a monte, cabinovia): fascia bombata, filo colorato, volta di vetro coi montanti
const LABBRO = [[0.5, 3.25], [0.2, 3.32], [0.05, 3.6], [0, 4.05], [0.03, 4.5], [0.14, 4.92], [0.26, 5.1]], LATO = [[0.05, 3.62], [0, 4.05], [0.03, 4.5], [0.12, 4.86]]
const VOLTA = { alta: [[0.36, 5.3], [0.55, 5.72], [0.88, 6.25], [1.35, 6.72], [1.9, 7.02], [2.45, 7.18]], bassa: [[0.36, 5.3], [0.6, 5.62], [0.98, 6.0], [1.42, 6.28], [1.85, 6.42]], lunga: [[0.36, 5.3], [0.48, 5.75], [0.75, 6.4], [1.15, 6.95], [1.6, 7.28], [2.05, 7.42]] }
function guscio(C, V, zT, { fascia = C.bianco, filo = C.blu, volta = VOLTA.alta, neve = 1, giunti = 1.35, costola = C.pannello, bocca = [-5.2, 1.1, 5.1] } = {}) {
  const K = carena(C, V, { bocca })
  K.fascia(LABBRO, fascia).fascia([[0.26, 5.1], [0.23, 5.13], [0.23, 5.27], [0.36, 5.3]], filo).fascia(volta, C.vetro); K.costole(LABBRO, giunti, 0.008, C.pannello2, 0.003).costole(volta, giunti, 0.032, costola, 0.012).filo(volta[2][0], volta[2][1], 0.02, costola, 0.01)
  // in cima il colmo di lamiera grecata, con la neve che ci resta sopra
  const [i, y] = volta.at(-1); K.fascia([[i - 0.1, y - 0.03], [i - 0.12, y + 0.1], [i, y + 0.13]], C.pannello2).tappo(i, y + 0.13, C.pannello2)
  if (neve) K.fascia([[i + 0.12, y + 0.12], [i + 0.16, y + 0.12 + 0.13 * neve], [i + 0.34, y + 0.14 + 0.2 * neve]], C.neve).tappo(i + 0.34, y + 0.14 + 0.2 * neve, C.neve)
  const aste = []; for (const z of [K.zc - 2, K.zc + 2.4]) aste.push([cil(0.02, 0.03, 1.5, 5), 0.3, y + 0.8, z]); C.minuto(aste, C.scuro) // anemometro e parafulmine
  interno(C, K, zT); return K
}
const dritto = [[1.9, -9.5, 0.7], [4.15, -5.6, 2.4], [4.15, 7.6, 2.6]], tondo = [[1.9, -9.5, 0.7], [4.15, -5.6, 2.4], [4.15, 4.8, 1.6], [2.9, 7.7, 1.6]]

const STAZIONI = {
  Enzian: {
    valle(C) {
      const K = guscio(C, dritto, 2.6); for (const l of [-1, 1]) K.nome(l, -3.4, 3.2, LATO, 'Enzian', `Seggiovia 8 posti${C.quote}`)
      puleggia(C, 0xc8ced4); rotaia(C, 2.6); lama(C, -0.4, 2.5); lama(C, -8.6, -7.0, 4.3, 1.3); uscita(C); imbarco(C, 8)
      casotto(C, -7.2, 1.2); C.scala(0, 2.72, 0.4, 3.4); C.steccato([[5.4, -9], [5.4, 2], [5.4, 8.5]]); C.steccato([[-6.2, 4.8], [-6.2, 9]]); C.banco([[6.4, -8], [6.5, 8]], 1.5, 0.45)
    },
    monte(C) {
      const K = guscio(C, tondo, 2.6, { neve: 2 }); for (const l of [-1, 1]) K.nome(l, -3.6, 2.6, LATO, 'Enzian', `Seggiovia 8 posti${C.quote}`)
      puleggia(C, 0xc8ced4); rotaia(C, 2.6); lama(C, -1.2, 2.6, 3.45, 1.7); lama(C, -8.7, -7.4, 4.3, 1.3); uscita(C); sbarco(C)
      casotto(C, 7.1, -3.2, { w: 2.8, d: 4 }); C.scala(0, 2.82, 0.4, 3.4); C.steccato([[-5.2, -9.5], [-5.2, 0], [-5.2, 8], [-1, 9.6]], 4); C.banco([[-6.3, -8], [-6.3, 8]], 1.8, 0.6)
    },
  },
  Rinneralm: {
    valle(C) {
      const K = guscio(C, tondo, 2.6); for (const l of [-1, 1]) K.nome(l, -4.2, 3.6, LATO, 'Rinneralm', `Seggiovia 6 posti${C.quote}`)
      puleggia(C, 0xcf3a22); rotaia(C, 2.6); lama(C, -0.4, 2.5); lama(C, -8.6, -7.0, 4.3, 1.3); uscita(C); imbarco(C, 6)
      casotto(C, -6.7, 0.8, { stile: 'bianco' }); C.scala(0, 2.72, 0.4, 3.4); C.steccato([[-6.2, 4.4], [-6.2, 10]]); C.steccato([[1.4, 9], [1.4, 15]])
    },
    monte(C) { // la panoramica dalla cima: nome sulla testata, casotto bianco a sinistra, paravento di tavole a destra, telai grigi sotto
      const K = guscio(C, tondo, 2.6, { neve: 0.6 }); for (const l of [-1, 1]) K.nome(l, -4, 3.4, LATO, 'Rinneralm', `Seggiovia 6 posti${C.quote}`); K.nome(0, -1.9, 1.9, LATO, 'Rinneralm', '', { tinta: '#1b2430' })
      puleggia(C, 0xcf3a22); rotaia(C, 2.6); lama(C, -2.2, 2.6, 3.45, 1.7); C.add([[cil(0.27, 0.3, 5.6, 18), 0, 1.4, -8]], C.grigio); C.plinto(0, -8, 1.5, 1.5); uscita(C); sbarco(C)
      const arco = []; for (const l of [-1, 1]) { arco.push([scatola(0.22, 4.4, 0.22), l * 4.5, 1.2, 6.2]); C.plinto(l * 4.5, 6.2, 0.7, 0.7, 0.25, 0.12) } arco.push([scatola(9.2, 0.24, 0.22), 0, 3.32, 6.2]); C.add(arco, C.grigio)
      casotto(C, 7.6, 3.4, { stile: 'bianco', w: 2.9, d: 3.2, h: 3 }); C.paravento([[-5.6, -6], [-5.6, 2], [-7.4, 9]], 2.5); C.banco([[-6.8, -7], [-6.8, 1]], 1.8, 0.55)
    },
  },
  Saxner: { valle(C) { sax(C, 'valle') }, monte(C) { sax(C, 'monte') } },
  Wasserfalleralm: { valle(C) { was(C, 'valle') }, monte(C) { was(C, 'monte') } },
  'Malga Calice': {
    // Jaufen Lift: casa di larice chiaro a doghe orizzontali, bordo del tetto in lamiera grigia, vani aperti
    valle(C) {
      const X = 5.5, z0 = -9.4, z1 = 3.4, H = 6.1, L = z1 - z0, zc = (z0 + z1) / 2, doghe = [[], [], []], giunti = []
      const parete = (ax, az, bx, bz, y0, y1) => { const l = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az), n = Math.round((y1 - y0) / 0.21); for (let k = 0; k < n; k++) doghe[Math.floor(caso(k * 3.7 + ax + bz) * 3)].push([scatola(0.13, (y1 - y0) / n - 0.018, l), (ax + bx) / 2, y0 + (k + 0.5) * (y1 - y0) / n, (az + bz) / 2, 0, ang]); giunti.push([scatola(0.08, y1 - y0, l), (ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2, 0, ang]) }
      for (const l of [-1, 1]) { parete(l * X, z0, l * X, z1, -0.3, H); for (const z of [z0, z1]) parete(l * X, z, l * 4.9, z, -0.3, H) }
      parete(-4.9, z0, 4.9, z0, 5.3, H); parete(-4.9, z1, 4.9, z1, 4.25, H)
      doghe.forEach((d, i) => C.add(d, [C.larice, C.larice2, C.larice3][i])); C.add(giunti, C.legno2, false)
      C.add([[scatola(0.5, 1.2, L), X, -0.35, zc], [scatola(0.5, 1.2, L), -X, -0.35, zc]], C.cemento)
      const falda = 0.06 // tetto a una falda appena inclinata, con le aggraffature e la neve sopra
      C.add([[scatola(2 * X + 1.7, 0.42, L + 1.9), 0, H + 0.28, zc, falda]], C.pannello2); C.add([[scatola(2 * X + 1.3, 0.4, L + 1.5, 0.17), 0, H + 0.62, zc, falda]], C.neve); C.add([[scatola(2 * X - 0.3, 0.08, L - 0.3), 0, H - 0.02, zc, falda]], C.larice2, false)
      const cuneo = new THREE.ExtrudeGeometry(new THREE.Shape([[-z1, H - 0.1], [-z0, H - 0.1], [-z0, H + 0.52]].map(([u, v]) => new THREE.Vector2(u, v))), { depth: 0.13, bevelEnabled: false }); C.add([[cuneo, X - 0.065, 0, 0, 0, PI / 2], [cuneo, -X - 0.065, 0, 0, 0, PI / 2], [scatola(2 * X, 0.56, 0.13), 0, H + 0.18, z0]], C.larice2)
      const agg = []; for (let u = -X - 0.6; u <= X + 0.6; u += 0.55) for (const l of [-1, 1]) agg.push([scatola(0.03, 0.44, 0.04), u, H + 0.28 - l * (L / 2 + 0.95) * falda, zc + l * (L / 2 + 0.96)]); C.minuto(agg, C.scuro)
      for (const l of [-1, 1]) { C.add([[scatola(0.16, 1.5, 4.2), l * X, 2.3, -4.6]], C.vetro, false); C.minuto([-6.7, -5.3, -3.9, -2.5].map((z) => [scatola(0.2, 1.6, 0.09), l * X, 2.3, z]), C.antracite) }
      C.add([-7, -3.4, 0.2].map((z) => [scatola(2 * X - 0.3, 0.32, 0.22), 0, 5.55, z]), C.larice2)
      puleggia(C, 0xe0a91a); rotaia(C, -0.6, { da: -8.8 }); C.add([[scatola(0.32, 0.3, 11), 0.9, 4.75, -4], [scatola(0.32, 0.3, 11), -0.9, 4.75, -4], [scatola(1.5, 0.9, 2.2, 0.1), 0, 5.1, -3.4]], C.giallo); lama(C, -7.6, -6.2, 4.5, 1.2); lama(C, -0.4, 0.5, 4.5, 1.2)
      uscita(C, { da: -9.0, a: -12.8 }); imbarco(C, 4, { zN: 5.4, zC: 7.4 })
      const stile = { tinta: '#1b2a3a', monte: '#1b8c96' }; C.scritta('Jaufen Lift', '', 7.4, 0, 5.2, z1 + 0.09, 0, stile); C.scritta('Jaufen Lift', '', 4, 0, 5.72, z0 - 0.09, PI, stile)
      casotto(C, 7.9, 1.6, { stile: 'legno' }); C.steccato([[-6.6, 4], [-6.6, 11]]); C.banco([[-6.7, -9], [-6.7, 2]], 1.8, 0.55); C.piede(X, zc, 0.4, L); C.piede(-X, zc, 0.4, L)
    },
    monte(C) { // fascia antracite, filo azzurro, volta bassa e scura; sotto il casotto di larice e una colonna sola verso la linea
      const K = guscio(C, tondo, 2.6, { fascia: C.antracite, filo: C.celeste, costola: C.scuro, volta: VOLTA.bassa, neve: 0.4 }); for (const l of [-1, 1]) K.nome(l, -3.2, 4.2, LATO, `Jaufen Lift  ${C.cima ?? ''}`.trim(), '', { tinta: '#f3f6f9', monte: '#2a9fd4' })
      puleggia(C, 0xe0a91a); rotaia(C, 2.6); lama(C, -0.6, 2.4, 3.45, 1.7); C.add([[cil(0.29, 0.31, 5.6, 20), 0, 1.4, -8]], C.grigio); C.plinto(0, -8, 1.6, 1.6); C.scala(0, -7.5, 0.4, 4.2); uscita(C); sbarco(C)
      casotto(C, -7.2, 0.4, { stile: 'legno', w: 2.8, d: 4.6 }); C.steccato([[-5.6, 3.6], [-5.6, 9], [-2, 11]]); C.banco([[-6.6, 5], [-6.4, 9], [-2, 12]], 2.2, 0.7); C.reti([[5.4, 3], [7.5, 9], [12, 12]], '#d8261c', 1.5); C.paletto(-7.2, 10.5, 2.2); C.cartelli([[61, -7.2, 1.7, 10.58, 0, 0.8]])
    },
  },
  'Racines-Giovo': {
    valle(C) {
      const K = guscio(C, [[2.3, -13, 0.8], [4.8, -8.4, 2.8], [4.8, 12.6, 2.8]], 6.4, { bocca: [-8.2, 1.15, 5.1], giunti: 1.5, volta: VOLTA.lunga })
      for (const l of [-1, 1]) { K.nome(l, -6, 2, LATO, 'Ratschings-Jaufen', `Cabinovia 8 posti${C.quote}`); K.nome(l, 4.2, 9.2, LATO, 'Racines-Giovo', '') }
      cab(C); C.steccato([[6.1, -11], [6.1, 15]]); C.steccato([[-6.3, -11], [-6.3, 2]]); C.reti([[5.6, -9], [5.6, 14]], '#d8261c', 1.9); casotto(C, -7.4, 5.4, { stile: 'bianco' }); C.scala(0, 7.0, 0.4, 3.4); C.banco([[7.1, -10], [7.1, 14]], 1.6, 0.45)
    },
    monte(C) { // dalla panoramica col drone: fianchi di vetro blu notte, colmo di lamiera, staccionate lungo l'uscita, tetto piano a L
      const K = guscio(C, [[2.3, -13, 0.8], [4.8, -8.4, 2.8], [4.8, 8.8, 1.6], [3.6, 11.6, 1.2]], 6.4, { bocca: [-8.2, 1.15, 5.1], giunti: 1.5, neve: 0.8, volta: VOLTA.lunga })
      for (const l of [-1, 1]) K.nome(l, -6, 2, LATO, 'Ratschings-Jaufen', `Racines-Giovo${C.quote}`)
      cab(C); padiglione(C); C.steccato([[6.0, -24], [6.0, -11], [6.0, 0.5]], 4); C.steccato([[-6.0, -24], [-6.0, -15]], 4)
      const aste = [], teli = [[], [], []]; for (let k = 0; k < 5; k++) { const x = 12.6, z = -6 + k * 4.4, y = C.suolo(x, z); aste.push([gomiti([[x, y - 0.3, z], [x, y + 2.6, z], [x, y + 3.2, z + 0.5]], 0.018, 0.5, 5)]); teli[k % 3].push([griglia(1, 6, (i, j) => { const v = j / 6; return [x + 0.02 * Math.sin(v * 9), y + 0.9 + v * 2.25, z + (i ? 0.06 + 0.72 * Math.sin(Math.min(1, v * 1.15) * PI * 0.86) : 0.02)] })]) } C.minuto(aste, C.scuro, true); [C.giallo, C.rosso, C.celeste].forEach((c, k) => C.minuto(teli[k], c, true)) // le vele colorate sulla pista
    },
  },
  Blosegg: { valle(C) { blo(C, 'valle') }, monte(C) { blo(C, 'monte') } },
}

/** Saxner: cupola scura con due strisce bianche che salgono dalla testata, fascia bianca gonfia, filo turchese. */
function sax(C, capo) {
  const zT = 2.2, monte = capo === 'monte', V = [[1.6, -8.6, 1.2], [4.3, -5.2, 3.2], [4.3, 3.4, 2.4], [2.9, 7.2, 1.8]], K = carena(C, V, { bocca: [-5, 1.1, 5.0] })
  const tubo = [[0.62, 3.25], [0.24, 3.3], [0.03, 3.6], [0, 4.0], [0.06, 4.42], [0.3, 4.78], [0.62, 4.92]], volta = [[0.5, 5.12], [0.68, 5.55], [1.02, 6.2], [1.5, 6.82], [2.05, 7.25], [2.5, 7.4]]
  K.fascia(tubo, C.bianco).fascia([[0.62, 4.92], [0.5, 4.95], [0.46, 5.1], [0.5, 5.12]], C.turchese).fascia(volta, C.vetro); K.costole(tubo, 2.6, 0.012, C.pannello2, 0.004).costole(volta, 1.6, 0.022, C.scuro, 0.01)
  const [i, y] = volta.at(-1); K.fascia([[i - 0.06, y - 0.02], [i - 0.05, y + 0.1], [i + 0.08, y + 0.14]], C.pannello2).tappo(i + 0.08, y + 0.14, monte ? C.neve : C.pannello2)
  for (const x of [-1.25, 1.25]) C.add([[griglia(volta.length, 1, (k, j) => { const [a, b] = volta[Math.min(k, volta.length - 1)], p = K.punto([(x + (j - 0.5) * 0.72) * K.W / (K.W - a), K.b], a, b, 0.05); if (k === volta.length) { p[1] += 0.2; p[2] -= 0.5 } return p })]], C.bianco, false)
  for (const l of [-1, 1]) K.nome(l, monte ? -4.2 : -3.6, monte ? 1.4 : 2, [[0.06, 3.55], [0, 4.0], [0.05, 4.42], [0.18, 4.66]], 'Saxner', `Seggiovia 6 posti${C.quote}`)
  interno(C, K, zT, 0.8, 4.6); puleggia(C, 0xd8dde1); rotaia(C, zT, { da: -7.6 }); uscita(C, { da: -7.8, a: -12.2 })
  C.add([[cil(0.28, 0.28, 4.9, 20), 0, 1.0, 1.4], [cil(1.55, 0.28, 0.7, 24), 0, 3.12, 1.4]], C.bianco); C.add([[cil(0.27, 0.27, 5.6, 20), 0, 1.4, -7.2]], C.scuro); C.plinto(0, 1.4, 1.7, 1.7, 0.3, 0.2); C.plinto(0, -7.2, 1.5, 1.5, 0.3, 0.2)
  if (monte) { sbarco(C); casotto(C, 7.4, 3.8, { stile: 'bianco', w: 2.9, d: 3 }); C.paravento([[-6.2, 0], [-6.8, 9]], 2.4); C.reti([[-5.6, -9], [-5.6, -1]], '#e8581c', 1.2); C.banco([[-6.8, -8], [-6.6, -1]], 1.8, 0.55) } else {
    // il tubo bianco prosegue ad arco fino alla casetta bianca di fianco
    C.add([[gomiti([[4.0, 4.3, 1.5], [7.4, 4.3, 1.5], [7.4, 2.5, 1.5]], 0.62, 1.2, 14)]], C.bianco); casetta(C, 8.1, 1.4, 3.6, 7, 2.9, { verso: -1 }); C.scritta('Saxner SA6', '', 3.2, 6.22, 2.5, 3.0, -PI / 2, { fondo: '#eef1f4' })
    imbarco(C, 6); casotto(C, -6.8, 0.6, { stile: 'bianco', fascia: C.turchese }); C.transenne([[-6, 3.6], [-6, 9.5]]); C.reti([[4.9, 6], [4.9, 13]], '#e8581c', 1.2)
  }
}
/** Wasserfalleralm: guscio bianco a U smussato in fondo e tagliato dritto verso la linea, finestre a nastro, tetto aperto con le macchine in vista. */
function was(C, capo) {
  const zT = 2.6, monte = capo === 'monte', V = [[4.25, -9.8, 0], [4.25, 4.4, 0], [2.0, 7.8, 0]], K = carena(C, V, { bocca: [-6.6, 1.1, 4.9], piatto: true }), yT = 5.2
  K.fascia([[0.55, 3.25], [0, 3.62], [0, 4.62]], C.bianco).fascia([[-0.02, 4.62], [-0.02, 4.82]], C.turchese).fascia([[0, 4.82], [0.12, 5.02]], C.bianco).fascia([[0.12, 5.02], [0.42, 5.62]], C.vetro).fascia([[0.42, 5.62], [0.5, 5.98], [1.02, 6.04], [1.06, yT]], C.bianco)
  K.tappo(1.06, yT, C.pannello2); K.costole([[0.55, 3.25], [0, 3.62], [0, 4.62]], 2.1, 0.014, C.pannello2, 0.004).costole([[0.12, 5.02], [0.42, 5.62]], 2.1, 0.03, C.chiaro, 0.01)
  for (const l of [-1, 1]) K.nome(l, -4.6, 2.4, [[0, 3.64], [0, 4.6]], 'Wasserfalleralm', `Seggiovia 4 posti${C.quote}`)
  interno(C, K, zT, 0.8, 4.6)
  // sul tetto, dentro la vasca: passerella col parapetto, motore, riduttore, quadri e i pezzi blu
  C.add([[scatola(1.2, 0.95, 2.4, 0.12), 0, yT + 0.5, -3.4], [cil(0.42, 0.42, 1.5, 16), 0, yT + 0.6, -5.4, PI / 2], [cil(0.75, 0.75, 0.3, 20), 0, yT + 0.95, -2.4]], C.giallo); C.add([[scatola(1.3, 0.9, 1.5), 0.2, yT + 0.45, 1.6]], C.bianco); C.add([[scatola(0.7, 0.7, 1.2), -1.2, yT + 0.35, 1.4], [cil(0.3, 0.3, 1.4, 14), 1.4, yT + 0.5, 3.4, PI / 2], [cil(0.3, 0.3, 1.4, 14), 0.5, yT + 0.5, 3.4, PI / 2]], C.celeste); C.add([[scatola(1.6, 0.05, 7), 0, yT + 0.03, -5.6]], C.scuro, false)
  C.add([[cil(0.05, 0.05, 1.1, 6), 0.35, yT + 1.1, -4.6], [cil(0.12, 0.12, 0.5, 10), 0.35, yT + 1.6, -4.6]], C.scuro, false)
  const ferri = []; for (const l of [-1, 1]) { for (let z = -9.2; z <= 4.4; z += 1.36) ferri.push([asta([l * 2.1, yT, z], [l * 2.1, yT + 1.35, z], 0.022, 5)]); for (const h of [0.7, 1.35]) ferri.push([asta([l * 2.1, yT + h, -9.2], [l * 2.1, yT + h, 4.4], 0.022, 5)]) } C.minuto(ferri, C.chiaro, true)
  puleggia(C, 0xe0a91a); rotaia(C, zT); uscita(C, { fascia: monte ? C.arancio : C.rosso })
  // un solo pilone di cemento, coi bracci d'acciaio a Y, e le travi gialle sotto
  lama(C, -0.9, 1.7, 2.9, 0.5); const bracci = []; for (const z of [-0.5, 1.3]) for (const l of [-1, 1]) bracci.push([asta([l * 0.3, 2.5, z], [l * 1.6, 3.5, z], 0.11, 8)]); C.add(bracci, C.grigio); C.add([[scatola(0.24, 0.3, 9), 1.15, 3.95, -4.6], [scatola(0.24, 0.3, 9), -1.15, 3.95, -4.6], [scatola(2.5, 0.24, 0.24), 0, 3.95, -7.9]], C.giallo)
  C.add([[cil(0.24, 0.27, 5.4, 16), 0, 1.3, -8.4]], C.grigio); C.plinto(0, -8.4, 1.4, 1.4)
  if (monte) { // la casetta col parapetto da un lato, quella coi pannelli solari e il camino dall'altro
    sbarco(C); casetta(C, 8.0, 4.6, 3.4, 5.6, 2.9, { verso: -1, parapetto: true })
    const x = -8.3, z = 4.8, s = C.suolo(x, z) - 0.05; C.add([[scatola(4.4, 4.6, 6), x, s + 0.85, z]], C.bianco); C.add([[scatola(5, 0.2, 6.6), x, s + 3.3, z, 0, 0, 0.1]], C.pannello2); C.add([[scatola(4.8, 0.26, 6.4, 0.12), x, s + 3.48, z, 0, 0, 0.1]], C.neve)
    const p = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) p.push([scatola(1.0, 0.05, 1.1), x - 1.3 + i * 1.08, s + 3.62 - 0.13 + i * 0.11, z - 1.8 + j * 1.18, 0, 0, 0.1]); C.add(p, C.vetro, false); C.add([[cil(0.2, 0.2, 4.6, 14), x + 2.5, s + 2.2, z - 2.6], [cil(0.3, 0.3, 0.12, 14), x + 2.5, s + 4.6, z - 2.6]], C.chiaro)
    const v = []; for (let k = 0; k < 3; k++) v.push([scatola(0.08, 0.8, 0.8), x + 2.21, s + 1.7, z - 1.4 + k * 1.3]); C.add(v, C.vetro, false); C.cumulo(x, z, 6.4, 8, 0.4); C.piede(x, z, 4.4, 6)
    C.steccato([[-5.4, -11], [-5.4, 0.6]], 3); C.steccato([[5.4, -11], [5.4, -5.6]], 3); C.banco([[-6.5, -10], [-6.5, 0]], 2.2, 0.75)
  } else {
    imbarco(C, 4); casotto(C, -6.6, 1, { stile: 'bianco', fascia: C.turchese }); casetta(C, 8.4, 1.5, 4.4, 7.5, 3, { verso: -1 }); C.add([[scatola(1.4, 0.2, 6), 5.3, -0.05, 1.5]], C.arancio, false)
    C.transenne([[-5.6, 4], [-5.6, 14]]); C.transenne([[0.6, 9], [0.6, 15]]); C.add([[scatola(0.05, 0.85, 4), -5.66, C.suolo(-5.66, 8) + 0.72, 8]], C.blu, false); C.scritta('Wasserfalleralm', 'Ratschings-Jaufen', 3.8, -5.72, C.suolo(-5.66, 8) + 0.75, 8, -PI / 2, { tinta: '#fff', sotto: '#9fd8ff' })
  }
}
/** Blosegg, la vecchia biposto ad ammorsamento fisso: ferro verde scuro, disco tondo sulla puleggia, casotto di legno. */
function blo(C, capo) {
  const y = C.corda(-3.4)
  puleggia(C, 0xb8281f)
  if (capo === 'valle') {
    C.add([[cil(0.42, 0.5, y + 1.0, 20), 0, (y + 0.6) / 2 - 0.4, -3.4], [cil(0.6, 0.6, 0.2, 20), 0, 0.42, -3.4]], C.verde); C.add([[cil(0.505, 0.51, 0.9, 20), 0, 1.6, -3.4]], C.bianco); C.plinto(0, -3.4, 2.2, 2.2, 0.35, 0.25)
    const disco = [[0.3, 0.32], [3.0, 0.3], [3.25, 0.36], [3.32, 0.52], [3.22, 0.72], [2.6, 0.95], [0, 1.15]].map(([a, b]) => new THREE.Vector2(a, b)); C.add([[new THREE.LatheGeometry(disco, 40), 0, y, -3.4]], C.verde); C.add([[cil(1.9, 2.75, 0.2, 32), 0, y + 1.06, -3.4]], C.neve)
    const costole = []; for (let k = 0; k < 12; k++) costole.push([scatola(2.8, 0.12, 0.05), Math.cos(k * PI / 6) * 1.7, y + 0.27, -3.4 - Math.sin(k * PI / 6) * 1.7, 0, k * PI / 6]); C.minuto(costole, C.scuro)
    casotto(C, -6.1, -2, { stile: 'legno', w: 2.4, d: 2.8 }); C.steccato([[-4.8, -9.6], [-4.8, -4]]); C.steccato([[-4.8, 0], [-4.8, 4]]); C.steccato([[4.6, 1.5], [4.6, 8]]); C.add([[scatola(2.0, 0.2, 2.6), -DIST - 0.1, -0.04, -2.2]], C.nero, false); C.coda = [[-2.9, 2.4], [-2.0, 2.7], [-2.8, 4.6]]
    C.paletto(-4.2, -5.2); C.cartelli([[60, -4.2, 2.0, -5.12, 0], [62, -4.2, 1.4, -5.12, 0, 0.5]]); C.paletto(-4.9, 5.5, 3.4, C.verde); C.paletto(-0.9, 5.5, 3.4, C.verde); C.scritta('Blosegg', 'Seggiovia biposto', 4.2, -2.9, C.suolo(-2.9, 5.5) + 2.95, 5.56, 0, { fondo: '#f4f6f4', tinta: '#1d4a34', sotto: '#1d4a34' })
  } else {
    C.add([[cil(0.3, 0.34, y + 1.2, 16), 0, (y + 0.4) / 2 - 0.4, -3.4]], C.verde); C.plinto(0, -3.4, 1.9, 1.9)
    C.add([[scatola(0.22, 0.26, 6.4), 0.7, y + 0.45, -3.8], [scatola(0.22, 0.26, 6.4), -0.7, y + 0.45, -3.8], [scatola(1.7, 0.22, 0.24), 0, y + 0.45, -0.8], [scatola(1.7, 0.22, 0.24), 0, y + 0.45, -6.8]], C.verde); C.add([[cil(0.16, 0.18, y + 1.6, 12), 0, y / 2 - 0.2, -6.8]], C.verde); C.plinto(0, -6.8, 1.0, 1.0, 0.25, 0.15) // slitta del contrappeso
    casotto(C, 6.2, -3, { stile: 'bianco', fascia: C.verde, w: 2.4, d: 2.8 }); C.reti([[-4.8, -9], [-4.8, 0], [-3, 6]], '#e8581c', 1.3); C.reti([[4.8, 0.5], [6.5, 5]], '#e8581c', 1.3); sbarco(C)
  }
  // il portale verde con le ruote che tengono giù la fune
  const z = -10.2, h = C.corda(z), t = [], nere = [], dischi = [], ferro = []
  for (const l of [-1, 1]) { t.push([scatola(0.24, h + 2.4, 0.24), l * 4.1, h / 2 + 0.05, z]); C.plinto(l * 4.1, z, 0.9, 0.9, 0.3, 0.15) } t.push([scatola(8.6, 0.3, 0.28), 0, h + 0.95, z], [cil(0.05, 0.05, 1.5, 6), 0, h + 1.8, z]); C.add(t, C.verde)
  for (const l of [-1, 1]) { for (let k = 0; k < 4; k++) { const q = z - 0.66 + k * 0.44, w = C.corda(q) + 0.21; nere.push([anello(0.135, 0.036, 5, 14), l * DIST, w, q, 0, PI / 2]); dischi.push([cil(0.12, 0.12, 0.05, 12), l * DIST, w, q, 0, 0, PI / 2]) } ferro.push([scatola(0.06, 0.14, 1.7), l * (DIST - 0.12), h + 0.36, z], [scatola(0.14, 0.6, 0.16), l * (DIST - 0.12), h + 0.65, z]) }
  C.minuto(nere, C.nero); C.minuto(dischi, C.chiaro); C.add(ferro, C.verde)
}
/** La parte bassa della cabinovia: colonne tonde d'acciaio a coppie, puleggia, rotaia, uscita e marciapiede d'imbarco. */
function cab(C) {
  puleggia(C, 0xc8ced4); rotaia(C, 6.4, { da: -11.8 }); uscita(C, { da: -11.4, a: -15.6 })
  const col = [], tr = []
  for (const z of [-8.6, -0.2, 6.4]) { col.push([cil(0.3, 0.32, 5.8, 22), 0, 1.5, z], [cil(0.42, 0.42, 0.08, 22), 0, 3.3, z], [cil(0.46, 0.46, 0.07, 22), 0, 0.4, z]); tr.push([scatola(3.4, 0.26, 0.4), 0, 3.42, z]); C.plinto(0, z, 1.4, 1.4, 0.36, 0.1) }
  for (const z of [-5.5, 3, 10.4]) for (const l of [-1, 1]) { col.push([cil(0.17, 0.17, 4.6, 16), l * 4.55, 1.1, z], [cil(0.27, 0.27, 0.06, 16), l * 4.55, 0.36, z]); C.plinto(l * 4.55, z, 0.8, 0.8, 0.3, 0.12) }
  C.add([...col, ...tr], C.grigio)
  C.add([[scatola(2.0, 0.6, 13), 0, -0.1, 0.4], [cil(1.0, 1.0, 0.6, 24), 0, -0.1, 6.9], [scatola(0.9, 0.5, 9), -4.55, -0.1, 1.2], [scatola(0.9, 0.5, 9), 4.55, -0.1, 1.2]], C.cemento2, false)
  C.minuto([[scatola(0.1, 0.02, 13), -0.94, 0.21, 0.4], [scatola(0.1, 0.02, 13), 0.94, 0.21, 0.4], [scatola(0.09, 0.02, 9), -4.16, 0.16, 1.2], [scatola(0.09, 0.02, 9), 4.16, 0.16, 1.2]], C.giallo)
}
/** L'ingresso a monte della cabinovia: vetro e acciaio, tre porte con le serrande, insegna scura, tetto piano innevato a L. */
function padiglione(C) {
  const z0 = 12.8, z1 = 18, W = 11, x0 = 1.2, vetri = [], tel = [], s = Math.min(0, C.suolo(x0, z1), C.suolo(x0 + W / 2, z1), C.suolo(x0 - W / 2, z1)), zc = (z0 + z1) / 2
  C.add([[scatola(W, 0.8 - s, z1 - z0), x0, (s - 0.56) / 2, zc]], C.cemento)
  for (const l of [-1, 1]) { const x = x0 + l * (W / 2 - 0.1); vetri.push([scatola(0.08, 3.4, z1 - z0 - 0.2), x, 1.9, zc]); for (let k = 0; k <= 3; k++) tel.push([scatola(0.14, 3.6, 0.12), x, 1.95, z0 + 0.1 + k * (z1 - z0 - 0.2) / 3]); for (const y of [0.3, 1.4, 2.5, 3.6]) tel.push([scatola(0.14, 0.09, z1 - z0), x, y, zc]) }
  const serrande = []; for (let k = 0; k < 3; k++) { const x = x0 + (k - 1) * 3.5; C.add([[scatola(2.8, 2.5, 0.1), x, 1.45, z1 - 0.35]], C.antracite, false); C.add([[scatola(2.9, 0.5, 0.34), x, 2.95, z1 - 0.2]], C.chiaro); if (k !== 1) for (let y = 0.3; y < 2.7; y += 0.16) serrande.push([scatola(2.8, 0.012, 0.03), x, y, z1 - 0.29]) } C.minuto(serrande, C.pannello2)
  for (let k = 0; k <= 3; k++) { const x = x0 + (k - 1.5) * 3.5; tel.push([scatola(0.3, 3.6, 0.3), x, 1.9, z1 - 0.2]); C.plinto(x, z1 + 0.05, 0.6, 0.6, 0.45, 0.1) }
  C.add(vetri, C.specchio); C.add(tel, C.grigio); C.add([[scatola(W - 0.4, 0.55, 0.1), x0, 3.45, z1 - 0.12]], C.specchio)
  // il tetto a L: davanti all'uscita e lungo il fianco
  C.add([[scatola(W + 1.2, 0.3, z1 - z0 + 1.4), x0, 3.9, zc + 0.3], [scatola(4.6, 0.3, 12.4), 7.7, 3.9, 7.4]], C.pannello2); C.add([[scatola(W + 0.9, 0.38, z1 - z0 + 1.1, 0.15), x0, 4.2, zc + 0.3], [scatola(4.3, 0.38, 12.4, 0.15), 7.7, 4.2, 7.3]], C.neve)
  C.add([[scatola(0.12, 3.6, 11), 9.7, 1.9, 6.9]], C.specchio); const m = []; for (let z = 1.4; z <= 12.5; z += 1.58) m.push([scatola(0.2, 3.7, 0.14), 9.72, 1.9, z]); for (const y of [0.25, 1.5, 2.7]) m.push([scatola(0.2, 0.1, 11), 9.72, y, 6.9]); C.add(m, C.grigio, false); C.add([[scatola(0.5, 1.2, 11.2), 9.7, -0.5, 6.9]], C.cemento); C.cumulo(10.6, 6.9, 2.2, 12, 0.4); C.piede(9.7, 6.9, 0.4, 11)
  C.scritta('Ratschings-Jaufen', 'Racines-Giovo', 5.4, x0, 3.95, z1 + 1.04, 0, { fondo: '#1c2229', tinta: '#fff', sotto: '#cfd8e0' }); C.piede(x0, zc, W, z1 - z0)
}

/** `sito` dice alla stazione com'è fatto il posto: `suolo(x, z)` (neve, rispetto alla base) e `corda(z)` (quota della fune). */
export function stazione(imp, capo, sito = {}) {
  const C = cantiere(sito), fissa = imp.posti <= 2; C.quote = imp.quote ? ` · ${imp.quote[0]} – ${imp.quote[1]} m` : ''; C.cima = imp.quote ? `${imp.quote[1]} m` : ''
  C.zona = capo === 'monte' ? [9, -9, 17, 0.4] : [8.5, -9, 18, 0.46]
  ;(STAZIONI[imp.nome] ?? STAZIONI.Enzian)[capo](C)
  if (capo === 'valle' && imp.tipo !== 'cabinovia' && !fissa && imp.nome !== 'Malga Calice') { const P = portale(imp.nome, `Seggiovia ${imp.posti} posti${C.quote}`), y = Math.min(C.suolo(-6.6, 16.4), C.suolo(1.7, 16.4)); P.position.set(-DIST, y, 16.4); C.G.add(P); C.piede(-6.7, 16.4, 0.2, 0.2); C.piede(1.7, 16.4, 0.2, 0.2) }
  C.chiudi(); vita(C, imp, capo); return C.G
}

/** Chi c'è in stazione: la coda ai cancelletti, l'addetto, e in cima chi si sistema prima di partire. */
function vita(C, imp, capo) {
  const n = imp.nome.length, sci = [], gente = [], y = (x, z) => C.suolo(x, z) + 0.05
  ;(C.coda ?? []).forEach(([x, z], i) => { if ((i + n) % 5) gente.push({ posa: 'riposo', giacca: i * 3 + n, x, y: y(x, z), z, giro: PI + ((i * 7 + n) % 5 - 2) * 0.07, scala: 0.96 + ((i + n) % 3) * 0.03 }) })
  if (capo === 'monte' && imp.tipo !== 'cabinovia') [[3.4, 9.5, 0.5], [4.8, 10.8, -0.6]].forEach(([x, z, giro], i) => gente.push({ posa: 'riposo', giacca: n + i * 5, x, y: y(x, z), z, giro, scala: 0.98 }))
  for (const { x, y, z, giro } of gente) for (const d of [-0.11, 0.11]) { const c = Math.cos(giro), s = Math.sin(giro), P = (u, v) => [x + u * c + v * s, z - u * s + v * c], [ax, az] = P(d, 0.1), [bx, bz] = P(d, 0.95); sci.push(posa(new THREE.BoxGeometry(0.085, 0.022, 1.6), ax, y, az, 0, giro), posa(new THREE.BoxGeometry(0.08, 0.02, 0.14), bx, y + 0.025, bz, 0, giro)) }
  if (sci.length) { const o = new THREE.Mesh(tinta(mergeGeometries(sci), [0xd9201c, 0x1657b8, 0x10161e][n % 3]), CLASSI.lucido); o.castShadow = true; C.G.add(o) }
  const [ax, az] = C.addetto ?? [4.4, -0.4]; gente.push({ posa: 'parla', giacca: 5, x: ax, y: y(ax, az), z: az, giro: ax < 0 ? 1.2 : -1.2 })
  folla().then((F) => { const q = new THREE.Mesh(gruppoDiGente(F, gente), materialeGente); q.castShadow = q.receiveShadow = true; C.G.add(q) }).catch((e) => console.warn('[folla]', e))
}

/* Gli edifici accanto alle stazioni, con lato e misure presi dalle foto dal satellite e da Street View.
 * Le coordinate sono quelle della stazione: z negativa verso la linea. */
export const ANNESSI = {
  Enzian: { valle: { tipo: 'deposito', x: 17, z: 0, w: 20, d: 30, h: 5.2 } },
  'Racines-Giovo': { monte: { tipo: 'vetrata', x: -18.5, z: 1, w: 25, d: 28, h: 5.8 }, valle: { tipo: 'partenza', x: 0, z: 27, w: 84, d: 18, h: 9 } },
  Rinneralm: { valle: { tipo: 'deposito', nome: 'Rinneralm', x: 11.4, z: -1, w: 10, d: 28, h: 4.6 } },
  Saxner: { valle: { tipo: 'deposito', x: -13.5, z: 2, w: 9, d: 38, h: 3.6 } },
}
/** I capannoni: pannelli grigi orizzontali, finestre a nastro, tetto piano con la neve. «vetrata» è il salone a monte della cabinovia. */
export function annesso(D, sito) {
  const C = cantiere(sito); if (D.tipo === 'partenza') return partenza(C, D)
  const { w, d, h, x, z } = D, vetrata = D.tipo === 'vetrata', giunti = [], mont = [], verso = -Math.sign(D.x) || 1
  let basso = 0; for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) basso = Math.min(basso, C.suolo(x + u * w, z + v * d)) // lo zoccolo scende fino al terreno più basso
  C.add([[scatola(w + 0.16, 1.4 - basso, d + 0.16), x, (basso - 0.7) / 2, z]], C.cemento)
  C.add([[scatola(w, h - 0.3, d, 0.05), x, h / 2 + 0.15, z]], C.pannello)
  // il nastro di finestre: vetro appena sporgente, montanti chiari, davanzale
  const y0 = vetrata ? h * 0.3 : h * 0.6, y1 = h * 0.84, hv = y1 - y0
  C.add([[scatola(w + 0.06, hv, d - 1.2), x, (y0 + y1) / 2, z], [scatola(w - 1.2, hv, d + 0.06), x, (y0 + y1) / 2, z]], vetrata ? C.specchio : C.vetro, false)
  const passo = vetrata ? 1.8 : 1.5
  for (const l of [-1, 1]) {
    for (let k = 0, n = Math.round((d - 1.2) / passo); k <= n; k++) mont.push([scatola(0.1, hv + 0.1, 0.08), x + l * (w / 2 + 0.04), (y0 + y1) / 2, z - d / 2 + 0.6 + k * (d - 1.2) / n]); for (let k = 0, n = Math.round((w - 1.2) / passo); k <= n; k++) mont.push([scatola(0.08, hv + 0.1, 0.1), x - w / 2 + 0.6 + k * (w - 1.2) / n, (y0 + y1) / 2, z + l * (d / 2 + 0.04)])
    for (const y of vetrata ? [y0, y0 + hv / 3, y0 + hv * 2 / 3, y1] : [y0, y1]) mont.push([scatola(0.13, 0.08, d - 1.1), x + l * (w / 2 + 0.05), y, z], [scatola(w - 1.1, 0.08, 0.13), x, y, z + l * (d / 2 + 0.05)])
    for (let y = 0.45; y < h - 0.2; y += 0.42) if (y < y0 - 0.1 || y > y1 + 0.1) giunti.push([scatola(0.02, 0.022, d), x + l * (w / 2 + 0.002), y, z], [scatola(w, 0.022, 0.02), x, y, z + l * (d / 2 + 0.002)]) // le fughe dei pannelli
    for (const q of [-1, 1]) C.minuto([[cil(0.05, 0.05, h, 8), x + l * (w / 2 + 0.07), h / 2, z + q * (d / 2 - 0.3)]], C.chiaro)
  }
  C.minuto(mont, C.chiaro); C.minuto(giunti, C.scuro)
  const porte = [], stecche = [], xp = x + verso * (w / 2 + 0.03); for (let k = -1; k <= 1; k++) { porte.push([scatola(0.1, Math.min(3, y0 - 0.1), 3.2), xp, Math.min(3, y0 - 0.1) / 2, z + k * d / 3.4]); for (let y = 0.25; y < Math.min(3, y0 - 0.1); y += 0.3) stecche.push([scatola(0.12, 0.02, 3.2), xp, y, z + k * d / 3.4]) }
  C.add(porte, C.antracite, false); C.minuto(stecche, C.pannello2)
  C.add([[scatola(w + 0.5, 0.42, d + 0.5, 0.05), x, h + 0.2, z]], C.pannello2); C.add([[scatola(w + 0.1, 0.5, d + 0.1, 0.2), x, h + 0.5, z]], C.neve)
  const sfiati = [], n = Math.max(2, Math.round(d / 9)); for (let i = 0; i < n; i++) { const q = z - d / 2 + (i + 0.5) * d / n, u = x + w * 0.3 * (i % 2 ? 1 : -1); sfiati.push([cil(0.28, 0.28, 0.9, 14), u, h + 1.0, q], [cil(0.42, 0.42, 0.1, 14), u, h + 1.5, q]) } if (!vetrata) C.add(sfiati, C.grigio)
  if (D.nome) for (const l of [-1, 1]) C.scritta(D.nome, '', 6.2, x + l * (w / 2 + 0.06), y0 - 0.75, z - d * 0.2 * l, l * PI / 2, { tinta: '#1b2430' })
  C.banco([[x - w / 2 - 0.5, z - d / 2], [x - w / 2 - 0.5, z + d / 2]], 1.7, 0.6); C.banco([[x - w / 2, z - d / 2 - 0.5], [x + w / 2, z - d / 2 - 0.5]], 1.7, 0.6); C.piede(x, z, w, d)
  return C.chiudi()
}

/** La partenza della cabinovia come nelle foto: zoccolo bianco, terrazza col parapetto di vetro, piano tutto vetrato,
 *  grande tetto piatto foderato di legno, bandiere e il chiosco a otto lati. Il davanti (+z) guarda la strada. */
function partenza(C, D) {
  // misure dal satellite: circa 85 m di fronte in tutto; a ovest (+x) l'ala col tetto a falde, il corpo vetrato a est
  const { d, z } = D, ala = 22, w = D.w - ala, x = D.x - ala / 2, davanti = z + d / 2
  const intonaco = T('opaco', 0xe9e7e2), antracite = T('lucido', 0x2a2e33)
  const cielo = T('cielo', 0x6f93b3)
  const larice = [0xa9713f, 0x8f5f35, 0xba8550].map((c) => T('opaco', c))
  // zoccolo: intonaco, portoni scuri, finestre a nastro e le bacheche delle piste
  C.add([[scatola(w, 3.6, d, 0.05), x, 1.8, z], [scatola(w + 1.2, 0.45, d + 3.4, 0.08), x, 3.82, z + 1.6]], intonaco)
  const buio = [], luci = [], manifesti = [[], [], []]
  for (const [u, lu] of [[-26, 4.6], [-18.5, 4.2], [-12.8, 3.4], [15.5, 5.2], [23, 4.4]]) buio.push([scatola(lu, 2.7, 0.14), x + u, 1.35, davanti + 0.03])
  const liste = [], telai = []; for (const [g, bx0] of buio) { const lu = g.parameters.width; for (let y = 0.42; y < 2.6; y += 0.3) liste.push([scatola(lu - 0.1, 0.025, 0.03), bx0, y, davanti + 0.115]); for (let k = 1; k < 4; k++) liste.push([scatola(0.02, 2.6, 0.025), bx0 - lu / 2 + k * lu / 4, 1.35, davanti + 0.112]); for (const l of [-1, 1]) telai.push([scatola(0.12, 2.86, 0.2), bx0 + l * (lu / 2 + 0.05), 1.42, davanti + 0.06]); telai.push([scatola(lu + 0.24, 0.12, 0.2), bx0, 2.78, davanti + 0.06], [scatola(0.5, 0.05, 0.06), bx0, 1.05, davanti + 0.14]) }
  C.minuto(liste, C.pannello2); C.minuto(telai, C.grigio)
  for (let u = -7.4; u <= 8; u += 1.55) luci.push([scatola(1.42, 2.3, 0.1), x + u, 1.45, davanti + 0.04])
  for (let k = 0; k < 3; k++) manifesti[k].push([scatola(2.5, 1.35, 0.06), x - 5 + k * 4.6, 2.75, davanti + 0.14])
  C.add(buio, antracite); C.add(luci, cielo, false)
  ;[0x2a7bc4, 0x3f8f5a, 0xd9e2ea].forEach((c, k) => C.add(manifesti[k], T('lucido', c), false))
  // piano alto, arretrato: tutto vetro con i montanti scuri; a un capo il rivestimento di larice
  const zc = z - 1.1, pd = d - 2.2, pw = w * 0.82, px = x - w * 0.09
  C.add([[scatola(pw, 3.3, pd, 0.03), px, 5.7, zc]], cielo)
  const montanti = []
  for (let u = -pw / 2; u <= pw / 2 + 0.01; u += pw / 24) for (const l of [-1, 1]) montanti.push([scatola(0.11, 3.3, 0.14), px + u, 5.7, zc + l * pd / 2])
  for (const y of [4.1, 6.5, 7.35]) for (const l of [-1, 1]) montanti.push([scatola(pw + 0.15, 0.12, 0.16), px, y, zc + l * pd / 2])
  C.add(montanti, antracite, false)
  const doghe = [[], [], []]
  for (let k = 0, u = x + w * 0.32; u < x + w / 2; u += 0.26, k++) doghe[(k * 7) % 3].push([scatola(0.22, 3.3, pd + 0.1), u + 0.12, 5.7, zc])
  doghe.forEach((q, i) => C.add(q, larice[i]))
  // parapetto della terrazza: lastre di vetro e corrimano d'acciaio
  const zp = davanti + 3.0, lastre = [], ferri = []
  for (let u = -w / 2 - 0.3; u < w / 2 + 0.2; u += 2.3) { lastre.push([new THREE.BoxGeometry(2.2, 0.95, 0.04), x + u + 1.1, 4.6, zp]); ferri.push([scatola(0.06, 1.1, 0.08), x + u, 4.6, zp]) }
  ferri.push([scatola(w + 1.2, 0.09, 0.12), x, 5.14, zp])
  C.add(ferri, C.grigio, false); C.add(lastre, C.cristallo, false)
  // il tetto: lastra che sporge, bordo scuro, sotto le doghe di legno, sopra poca neve; davanti le colonne sottili
  const tw = w * 0.9, tx = x - w * 0.06, zt = z + 0.7
  C.add([[scatola(tw, 0.5, d + 3.6, 0.08), tx, 7.95, zt]], antracite)
  const sotto = [[], [], []]
  for (let k = 0, u = -tw / 2 + 0.2; u < tw / 2 - 0.2; u += 0.42, k++) sotto[(k * 5) % 3].push([scatola(0.36, 0.08, d + 3.3), tx + u, 7.66, zt])
  sotto.forEach((q, i) => C.add(q, larice[i], false))
  C.add([[scatola(tw - 1.4, 0.2, d + 2.2, 0.09), tx, 8.3, zt]], C.neve)
  const colonne = []; for (let u = -tw / 2 + 1; u <= tw / 2 - 1; u += (tw - 2) / 5) colonne.push([cil(0.11, 0.11, 3.7, 12), tx + u, 5.85, zt + (d + 3.6) / 2 - 0.5])
  C.add(colonne, C.grigio)
  // il lucernario tondo sul tetto
  const cupola = new THREE.SphereGeometry(2.3, 24, 10, 0, PI * 2, 0, PI / 2).scale(1, 0.55, 1)
  C.add([[cupola, x + w * 0.16, 8.35, z - 0.5]], C.vetro, false); C.add([[cil(2.42, 2.55, 0.35, 24), x + w * 0.16, 8.45, z - 0.5]], C.grigio)
  // le bandiere in fila sul bordo del tetto
  const aste = [], teli = []
  for (let k = 0; k < 8; k++) { const u = x - w * 0.42 + k * 2.1; aste.push([cil(0.045, 0.055, 3.4, 8), u, 9.9, davanti + 1.4]); teli.push([new THREE.BoxGeometry(0.72, 2.1, 0.03), u + 0.4, 10.4, davanti + 1.4]) }
  C.add(aste, C.grigio)
  ;[0xc9262e, 0x1f62b0, 0xf2f2ee, 0x2e8b4f, 0xf0b21c, 0xc9262e, 0x2a9fc4, 0xf2f2ee].forEach((c, k) => C.add([teli[k]], T('stoffa', c)))
  // il chiosco a otto lati sulla terrazza, con la guglia
  const kx = x - w * 0.38, kz = davanti + 0.6, pali = []
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) * PI / 4; pali.push([cil(0.09, 0.09, 2.7, 8), kx + Math.sin(a) * 2.5, 5.4, kz + Math.cos(a) * 2.5]) }
  C.add(pali, larice[1]); C.add([[cil(2.55, 2.55, 1.05, 8), kx, 4.55, kz]], larice[0]); C.add([[cil(2.3, 2.3, 1.5, 8), kx, 5.8, kz]], C.vetro, false)
  C.add([[cil(0.55, 3.25, 1.7, 8), kx, 7.55, kz]], T('opaco', 0x6b3b28)); C.add([[cil(0.5, 0.62, 0.9, 8), kx, 8.8, kz]], intonaco)
  C.add([[cil(0.02, 0.66, 2.2, 8), kx, 10.35, kz]], T('opaco', 0x6b3b28)); C.add([[cil(0.035, 0.035, 0.9, 6), kx, 11.8, kz]], C.grigio)
  // la scala per la terrazza, a est
  const gradini = []; for (let k = 0; k < 17; k++) gradini.push([scatola(3.4, 0.24, 0.4), x - w / 2 - 2.4, 0.12 + k * 0.235, davanti + 8.4 - k * 0.4])
  C.add(gradini, C.cemento); C.add([[scatola(3.6, 0.3, 3.4, 0.05), x - w / 2 - 2.3, 3.9, davanti + 0.5]], intonaco)
  // l'ala a ovest: la casa col tetto a falde, piano terra chiaro e sopra legno con le finestre
  const ax = x + w / 2 + ala / 2, ad = d + 2
  C.add([[scatola(ala, 3.4, ad, 0.05), ax, 1.7, z]], intonaco); C.add([[scatola(ala - 0.3, 3.6, ad - 0.3, 0.05), ax, 5.2, z]], larice[1])
  const finestre = [], cornici = []
  for (const l of [-1, 1]) for (const y of [1.8, 5.3]) for (let u = -ala / 2 + 2; u <= ala / 2 - 2; u += 3) { finestre.push([scatola(1.3, 1.5, 0.1), ax + u, y, z + l * (ad / 2 + 0.02)]); cornici.push([scatola(1.55, 1.75, 0.07), ax + u, y, z + l * ad / 2]) }
  C.add(cornici, intonaco, false); C.add(finestre, C.vetro, false)
  const pend = 0.36, mezza = ad / 2 + 1.1, falda = mezza / Math.cos(pend), alto = 7.0 + Math.tan(pend) * mezza
  const tetto = T('opaco', 0x6a4a38)
  for (const l of [-1, 1]) C.add([[new THREE.BoxGeometry(ala + 1.6, 0.28, falda), ax, (7.0 + alto) / 2, z + l * mezza / 2, l * pend, 0, 0]], tetto)
  for (const l of [-1, 1]) C.add([[new THREE.BoxGeometry(ala + 1.2, 0.14, falda * 0.62), ax, (7.0 + alto) / 2 + Math.tan(pend) * mezza * 0.19 + 0.22, z + l * mezza * 0.31, l * pend, 0, 0]], C.neve)
  const timpano = new THREE.Shape([new THREE.Vector2(-ad / 2, 0), new THREE.Vector2(ad / 2, 0), new THREE.Vector2(0, Math.tan(pend) * ad / 2)])
  for (const l of [-1, 1]) C.add([[new THREE.ExtrudeGeometry(timpano, { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1), ax + l * (ala / 2 - 0.2), 7.0, z, 0, PI / 2, 0]], larice[0])
  // davanti: il piazzale pulito, il torrente fra i sassi e il ponte con la ringhiera
  const zf = davanti + 11, lungo = D.w - 4, sassi = [[], []] // il torrente finisce dove finisce lo spiazzo, in due bocche di cemento: più lungo restava per aria
  C.add([-1, 1].map((l) => [scatola(0.7, 1.9, 5.4, 0.05), D.x + l * (lungo / 2 + 0.2), -0.2, zf]), C.cemento)
  C.add([[new THREE.BoxGeometry(D.w + 14, 0.6, 7), D.x, 0.1, davanti + 3.8]], C.asfalto, false)
  C.add([[new THREE.BoxGeometry(lungo, 0.6, 4.2), D.x, 0.19, zf]], C.acqua, false)
  for (let u = -lungo / 2, k = 0; u < lungo / 2; u += 0.85, k++) for (const l of [-1, 1]) {
    const r = 0.34 + 0.38 * Math.abs(Math.sin(k * 7.3 + l)), g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), m = 1 + 0.3 * (caso(Math.round(a * 97) + Math.round(b * 89) * 3 + Math.round(c * 83) * 7 + k) - 0.5); p.setXYZ(i, a * m * 1.25, b * m * 0.8, c * m) } g.computeVertexNormals()
    const q = [D.x + u, 0.36 + r * 0.25, zf + l * (2.3 + 0.35 * Math.sin(k * 3.1))]; sassi[0].push([g, ...q, 0, k, 0]); if ((k + l) % 4) sassi[1].push([new THREE.SphereGeometry(r, 9, 5, 0, 2 * PI, 0, PI / 2).scale(1.12, 0.5, 0.92), q[0], q[1] + r * 0.46, q[2], 0, k, 0.1 * Math.sin(k * 5)])
  }
  C.add(sassi[0], C.sasso); C.add(sassi[1], C.neve)
  const bx = x - w * 0.3, ringhiera = []
  C.add([[scatola(4.6, 0.3, 6.4, 0.05), bx, 0.5, zf]], C.cemento)
  for (const l of [-1, 1]) { for (let v = -3; v <= 3; v += 1) ringhiera.push([scatola(0.07, 1.05, 0.07), bx + l * 2.2, 1.15, zf + v]); ringhiera.push([scatola(0.1, 0.09, 6.4), bx + l * 2.2, 1.7, zf]) }
  C.add(ringhiera, C.grigio)
  C.scritta('Ratschings-Jaufen', 'Cabinovia · Scuola sci · Biglietti', 10.5, x + w * 0.22, 3.86, davanti + 3.34, 0)
  C.scritta('Ski School · Ratschings Racines', 'Scuola sci e snowboard', 8, px, 5.6, zc - pd / 2 - 0.12, PI)
  // il totem col nome all'ingresso del piazzale
  const tx0 = bx + 6
  C.add([[scatola(0.5, 6.2, 0.5, 0.05), tx0, 3.1, davanti + 7]], C.grigio); C.add([[scatola(3.6, 2.1, 0.3, 0.12), tx0, 6.4, davanti + 7]], intonaco)
  for (const l of [-1, 1]) C.scritta('Racines-Giovo', 'Ratschings · 1.300 – 2.150 m', 3.4, tx0, 6.4, davanti + 7 + l * 0.17, l > 0 ? 0 : PI)
  C.add([[scatola(D.w + 0.1, 0.6, d + 0.1), D.x, 0.2, z]], C.cemento)
  C.piede(D.x, z, D.w, d); return C.chiudi(260)
}

