// Il rifugio, disegnato a occhio sulle foto pubbliche dei rifugi di Racines (tipo Saxnerhütte):
// lungo e basso, legno scuro, tetto largo carico di neve, terrazza con tavoli, veranda a vetri,
// casetta accanto e gente fuori. Forme nostre: nessuna foto è copiata dentro l'app.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function creaRifugio() {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o })
  const assi = (base, scura) => { // tavole orizzontali
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d')
    for (let i = 0; i < 16; i++) { x.fillStyle = base; x.fillRect(0, i * 16, 64, 16); x.fillStyle = `rgba(0,0,0,${0.06 + ((i * 7) % 5) * 0.035})`; x.fillRect(0, i * 16, 64, 16); x.fillStyle = scura; x.fillRect(0, i * 16, 64, 2) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t
  }
  const legno = std(0xffffff, { map: assi('#8a5428', '#3d2210') }), scuro = std(0x3c2415), neve = std(0xeef2f8, { roughness: 0.92 })
  const pietra = std(0x77716a), telaio = std(0xd8d2c4), vetro = std(0x1b2733, { roughness: 0.12, metalness: 0.5, emissive: 0xffa54a, emissiveIntensity: 0.22 })
  const R = new THREE.Group(), perMat = new Map()
  const metti = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    if (!perMat.has(m)) perMat.set(m, []); perMat.get(m).push(g)
  }
  const scatola = (w, h, d, m, x, y, z, rx, ry, rz) => metti(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz)
  const finestra = (x, y, z, w = 1, h = 1) => { scatola(w + 0.18, h + 0.18, 0.08, telaio, x, y, z); scatola(w, h, 0.1, vetro, x, y, z + 0.02); scatola(0.06, h, 0.12, telaio, x, y, z + 0.02) }
  // Tetto a due falde con la trave di colmo lungo x, con lo spessore della neve sopra.
  const tetto = (lungo, mezzo, alzata, y, x, z, giro) => {
    const a = Math.atan2(alzata, mezzo), falda = Math.hypot(alzata, mezzo) + 0.15
    for (const l of [-1, 1]) {
      const cz = l * mezzo / 2, cy = y + alzata / 2
      for (const [m, spess, su, extra] of [[scuro, 0.2, 0, 0], [neve, 0.42, 0.3, -0.12]]) {
        const g = new THREE.BoxGeometry(lungo + extra, spess, falda + extra); g.rotateX(l * a); g.translate(0, cy + su, cz); g.rotateY(giro); metti(g, m, x, 0, z)
      }
    }
    const t = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-mezzo + 0.6, 0), new THREE.Vector2(mezzo - 0.6, 0), new THREE.Vector2(0, alzata - 0.2)]), { depth: lungo - 1.2, bevelEnabled: false })
    t.translate(0, y, -(lungo - 1.2) / 2); t.rotateY(Math.PI / 2 + giro); metti(t, legno, x, 0, z)
  }
  // Corpo lungo e zoccolo di pietra (scende sotto, così in pendio non resta sospeso)
  scatola(13, 4, 7.4, pietra, 0, -1.4, -0.3)
  scatola(12.8, 3, 7.2, legno, 0, 2.1, -0.3)
  tetto(14.6, 4.8, 1.8, 3.6, 0, -0.3, 0)
  // Ala di sinistra con il frontone verso la pista
  scatola(4.6, 3.6, 3, legno, -5.2, 2.4, 3.4); scatola(4.7, 4, 3.1, pietra, -5.2, -1.4, 3.4)
  tetto(4.6, 2.9, 1.5, 4.15, -5.2, 3.0, Math.PI / 2)
  for (const x of [-6.4, -4]) finestra(x, 2.2, 4.93, 1.1, 1.1)
  finestra(-5.2, 3.75, 4.93, 0.8, 0.5)
  for (let i = 0; i < 4; i++) finestra(-1.6 + i * 1.9, 2.2, 3.34, 1.15, 1.15)
  scatola(1.1, 2.1, 0.1, scuro, -2.6, 1.55, 3.34)
  scatola(8.6, 0.14, 1.5, scuro, 1.6, 3.35, 3.9, 0.22) // pensilina
  scatola(8.5, 0.16, 1.4, neve, 1.6, 3.52, 3.86, 0.22)
  // Veranda a vetri a destra
  scatola(3.8, 0.8, 5.6, legno, 8.3, 0.9, 0.6); scatola(3.9, 4, 5.7, pietra, 8.3, -1.6, 0.6)
  scatola(3.6, 1.7, 5.4, vetro, 8.3, 2.1, 0.6); for (let i = 0; i <= 4; i++) scatola(3.7, 1.75, 0.1, telaio, 8.3, 2.1, -2.1 + i * 1.35)
  scatola(4.2, 0.12, 6, telaio, 8.4, 3.2, 0.6, 0, 0, -0.16); scatola(4, 0.14, 5.8, neve, 8.4, 3.34, 0.6, 0, 0, -0.16)
  // Camino
  scatola(0.8, 1.6, 0.8, pietra, 3.2, 5.4, -1.2); scatola(1, 0.22, 1, neve, 3.2, 6.3, -1.2)
  // Terrazza con parapetto, tavoli e panche
  scatola(13, 0.3, 4.4, scuro, 0.5, 0.45, 5.6); scatola(13, 2.2, 0.3, scuro, 0.5, -0.6, 7.7)
  for (let x = -5.9; x <= 6.9; x += 0.8) scatola(0.1, 0.95, 0.1, legno, x, 1.05, 7.75)
  scatola(13, 0.12, 0.14, legno, 0.5, 1.55, 7.75)
  for (const x of [-1, 2.4, 5.6]) { scatola(1.7, 0.08, 0.8, legno, x, 1.3, 5.6); scatola(0.12, 0.7, 0.5, scuro, x, 0.95, 5.6); for (const d of [-0.72, 0.72]) { scatola(1.7, 0.07, 0.3, legno, x, 0.95, 5.6 + d); scatola(0.1, 0.35, 0.2, scuro, x, 0.77, 5.6 + d) } }
  // Casetta accanto
  scatola(2.6, 2.1, 2.2, std(0x6d5640), 3.6, 0.7, 10.6); scatola(2.6, 2.2, 2.2, pietra, 3.6, -1.45, 10.6); scatola(3, 0.34, 2.6, neve, 3.6, 1.95, 10.6); finestra(3.1, 0.9, 11.72, 0.6, 0.5); finestra(4.1, 0.9, 11.72, 0.6, 0.5)
  // Rastrelliera con gli sci
  scatola(3.6, 0.08, 0.08, scuro, -4.6, 1.0, 8.9)
  const sci = [0xd9201c, 0x1657b8, 0xf2b705, 0x10161e, 0x17a3a8].map((c) => std(c, { roughness: 0.4 }))
  for (let i = 0; i < 10; i++) scatola(0.09, 1.75, 0.04, sci[i % 5], -6.1 + i * 0.32 + (i % 2) * 0.05, 0.85, 8.92, -0.12, 0, (i % 3 - 1) * 0.04)
  // Gente: seduta in terrazza e in piedi fuori
  const giacche = [0xc4161c, 0x1657b8, 0x17a3a8, 0xf2601d, 0x151a22].map((c) => std(c, { roughness: 0.65 })), pelle = std(0xc8906a), pantaloni = std(0x1a1f29), casco = std(0xe9edf2, { roughness: 0.35 })
  const persona = (x, y, z, i, seduta) => {
    const su = seduta ? 0.45 : 0.9
    for (const l of [-1, 1]) { if (seduta) scatola(0.14, 0.14, 0.45, pantaloni, x + l * 0.11, y + 0.5, z + 0.18); else scatola(0.15, 0.86, 0.17, pantaloni, x + l * 0.11, y + 0.43, z) }
    metti(new THREE.CapsuleGeometry(0.22, 0.34, 4, 10), giacche[i % 5], x, y + su + 0.36, z)
    for (const l of [-1, 1]) metti(new THREE.CapsuleGeometry(0.07, 0.42, 3, 6), giacche[i % 5], x + l * 0.29, y + su + 0.34, z, 0, 0, l * 0.18)
    metti(new THREE.SphereGeometry(0.14, 10, 8), pelle, x, y + su + 0.85, z)
    metti(new THREE.SphereGeometry(0.155, 10, 6, 0, 7, 0, 1.75), i % 2 ? casco : giacche[(i + 2) % 5], x, y + su + 0.88, z)
  }
  ;[[-1.4, 4.9], [-0.6, 4.9], [2.1, 6.3], [2.8, 4.9], [5.9, 6.3]].forEach(([x, z], i) => persona(x, 0.45, z, i, true))
  ;[[-3.6, 6.4], [-3, 6.9], [4.2, 6.8], [-5.2, 9.7], [0.6, 8.9]].forEach(([x, z], i) => persona(x, z > 7.8 ? -0.1 : 0.6, z, i + 2, false))

  for (const [m, g] of perMat) { for (const q of g) if (!q.attributes.uv) q.setAttribute('uv', new THREE.Float32BufferAttribute(q.attributes.position.count * 2, 2)); const o = new THREE.Mesh(mergeGeometries(g), m); o.castShadow = o.receiveShadow = true; R.add(o) }
  return R
}
