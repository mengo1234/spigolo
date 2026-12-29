// Il cartello alla partenza di un impianto quando tira troppo: palo fra due tavole, una per faccia, e lampeggiante giallo. Avverte prima, poi dice chiuso. Con l'impianto aperto non c'è.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const TESTI = { avviso: ['#e7a017', '#1b1d20', 'VENTO FORTE', 'CHIUDE FRA POCO', 'WIND · SCHLIESST BALD'], chiuso: ['#b3202a', '#fff6ea', 'CHIUSO', 'VENTO IN QUOTA', 'GESCHLOSSEN · WIND'] }
let forme = null
function tavola(stato) {
  const [fondo, scritta, a, b, c] = TESTI[stato], t = document.createElement('canvas'); t.width = 512; t.height = 320; const x = t.getContext('2d')
  x.fillStyle = scritta; x.fillRect(0, 0, 512, 320); x.fillStyle = fondo; x.fillRect(12, 12, 488, 296); x.fillStyle = scritta; x.textAlign = 'center'; x.textBaseline = 'middle'
  const scrivi = (s, y, h) => { x.font = `800 ${h}px system-ui, sans-serif`; const l = x.measureText(s).width; if (l > 450) x.font = `800 ${Math.floor(h * 450 / l)}px system-ui, sans-serif`; x.fillText(s, 256, y) }
  scrivi(a, 92, 96); scrivi(b, 188, 52); scrivi(c, 256, 34); const m = new THREE.CanvasTexture(t); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: m, roughness: 0.6, metalness: 0 })
}
function costruisci() {
  const ferro = new THREE.MeshStandardMaterial({ color: 0x5b6168, roughness: 0.55, metalness: 0.6 }), luce = new THREE.MeshStandardMaterial({ color: 0x7a4a05, emissive: 0xffa21a, emissiveIntensity: 0, roughness: 0.3 })
  return { ferro, luce, facce: { avviso: tavola('avviso'), chiuso: tavola('chiuso') }, palo: new THREE.CylinderGeometry(0.035, 0.035, 2.75, 10).translate(0, 1.075, 0), tavola: mergeGeometries([-1, 1].map((v) => new THREE.BoxGeometry(1.5, 0.94, 0.022).translate(0, 1.85, v * 0.052))), lampada: new THREE.SphereGeometry(0.085, 14, 10).translate(0, 2.52, 0), piede: new THREE.CylinderGeometry(0.28, 0.34, 0.16, 14).translate(0, 0.02, 0) }
}
export class CartelloVento {
  constructor(M, imp) {
    forme ??= costruisci(); const F = forme, G = this.G = new THREE.Group(), ombra = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o }
    ombra(F.palo, F.ferro); ombra(F.piede, F.ferro); this.faccia = ombra(F.tavola, F.facce.avviso); this.lampada = ombra(F.lampada, F.luce)
    // dove si arriva: davanti alla corsia di chi sale, dal lato libero; il primo posto senza niente attorno
    let P = null; for (const [lato, dietro] of [[5.2, 9], [5.2, 13], [-7.5, 9], [7.5, 11], [-7.5, 14], [0.8, 16]]) { const x = imp.valle[0] - imp.ux * dietro + imp.uz * lato, z = imp.valle[1] - imp.uz * dietro - imp.ux * lato; P ??= [x, z]; if (!M.urto?.(x, z) && !(M.coperto?.(x, z) > 0.2)) { P = [x, z]; break } }
    G.position.set(P[0], M.altezza(P[0], P[1]) - 0.05, P[1]); G.rotation.y = Math.atan2(imp.ux, imp.uz) + 0.35; G.visible = false; M.scena.add(G); this.x = P[0]; this.z = P[1]
  }
  passo(stato, t, x, z) { const si = stato !== 'aperto' && Math.hypot(x - this.x, z - this.z) < 260; this.G.visible = si; if (!si) return; this.faccia.material = forme.facce[stato]; forme.luce.emissiveIntensity = Math.sin(t * (stato === 'chiuso' ? 6 : 3.6)) > 0.2 ? 4 : 0.05 }
}
