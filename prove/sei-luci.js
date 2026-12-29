// Le sei luci con cui si guarda un viso, più il buio: stessa esposizione, accanto una palla grigia opaca. Chi ha una luce sua non segue la palla.
import * as THREE from 'three'
import { SOLE } from '/prove/luce-studio.js'
export const LUCI = ['sole', 'dietro', 'ombra', 'tramonto', 'notte', 'interno', 'spente']
/** A: { sole, scena } di luceStudio; y: altezza del viso. Torna metti(nome), palla e viaTutto. */
export function seiLuci(A, y) {
  const s = A.scena, so = A.sole, cielo = s.children.find((o) => o.isHemisphereLight), volta = s.children.filter((o) => o.material?.side === THREE.BackSide), prima = { i: so.intensity, c: so.color.clone(), h: cielo.intensity, hc: cielo.color.clone(), hg: cielo.groundColor.clone(), e: s.environmentIntensity, p: so.position.clone() }
  const palla = new THREE.Mesh(new THREE.SphereGeometry(.045, 48, 32), new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 1 })); palla.castShadow = palla.receiveShadow = true; palla.position.set(.17, y - .02, .06)
  const tetto = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); tetto.castShadow = true
  const lume = new THREE.PointLight(0xffb060, 0, 0, 2); s.add(palla, tetto, lume)
  const dir = (x, h, z) => { const d = new THREE.Vector3(x, h, z).normalize(); so.position.copy(so.target.position).addScaledVector(d, 80); tetto.position.copy(so.target.position).addScaledVector(d, 6); tetto.lookAt(so.position) }
  const metti = (nome) => {
    so.intensity = prima.i; so.color.copy(prima.c); cielo.intensity = prima.h; cielo.color.copy(prima.hc); cielo.groundColor.copy(prima.hg); s.environmentIntensity = prima.e; tetto.visible = false; lume.intensity = 0; s.background = null; for (const v of volta) v.visible = true; dir(SOLE.x, SOLE.y, SOLE.z)
    if (nome === 'dietro') dir(.35, .45, -.8)
    if (nome === 'ombra') tetto.visible = true
    if (nome === 'tramonto') { dir(-.8, .10, .45); so.color.setRGB(1, .45, .18); so.intensity = 2.2; cielo.intensity = .4; cielo.color.setRGB(.55, .45, .75); s.environmentIntensity = .15 }
    if (nome === 'notte' || nome === 'interno' || nome === 'spente') { so.intensity = 0; for (const v of volta) v.visible = false; s.background = new THREE.Color(nome === 'interno' ? 0x1a120c : 0x000000) }
    if (nome === 'notte') { cielo.intensity = .03; s.environmentIntensity = .006; lume.position.set(-1.6, y + 1.1, .5); lume.intensity = 5 }
    if (nome === 'interno') { cielo.intensity = .22; cielo.color.setRGB(1, .72, .45); cielo.groundColor.setRGB(.45, .28, .16); s.environmentIntensity = .02; lume.position.set(.5, y + 1.0, 1.1); lume.intensity = 2.6 }
    if (nome === 'spente') { cielo.intensity = 0; s.environmentIntensity = 0 }
  }
  return { metti, palla, volta, via: () => { metti('sole'); so.position.copy(prima.p); s.remove(palla, tetto, lume); s.background = null } }
}
/** Media lineare dei punti accesi (alfa) di quello che è in scena, fondo trasparente e senza cielo. */
export function media(r, s, c, volta) {
  const era = volta.map((v) => v.visible), b = s.background; for (const v of volta) v.visible = false; s.background = null; const t = new THREE.WebGLRenderTarget(256, 256, { type: THREE.FloatType }), a = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(t); r.clear(); r.render(s, c); const p = new Float32Array(256 * 256 * 4); r.readRenderTargetPixels(t, 0, 0, 256, 256, p); r.setRenderTarget(null); r.setClearColor(0, a); t.dispose(); volta.forEach((v, i) => { v.visible = era[i] }); s.background = b
  let n = 0, l = 0, max = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > .5) { const v = p[i] * .2126 + p[i + 1] * .7152 + p[i + 2] * .0722; n++; l += v; max = Math.max(max, v) } return { luce: n ? l / n : 0, max, punti: n }
}
