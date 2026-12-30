// La nube della fumogena dipinta sul foglio piccolo (src/cortina.js) si unisce all'immagine nell'ultima passata di finitura.js, che gira già e conosce la distanza di ogni punto:
// niente veli a tutto schermo nella scena (sulla Radeon 890M costavano 1 ms l'uno) e bordi morbidi contro persone e neve. Senza passate restano i veli. Senza fumo è un confronto solo.
import * as THREE from 'three'
import { LUCE } from './luce.js'
const vuoto = new THREE.DataTexture(new Uint8Array(4), 1, 1); vuoto.needsUpdate = true
/** chi: vero mentre si disegna la foto che finirà nell'ultima passata. u: i numeri per l'ultima passata; uFumo.x = quante fette (0 = niente fumo), y = quanto è larga una fetta (in logaritmo della distanza). */
export const SOPRA = { chi: false, permesso: true, u: { tFumo: { value: vuoto }, uFumo: { value: new THREE.Vector2() }, uFumoO: { value: new THREE.Vector4() }, uFumoS: { value: new THREE.Vector3() } } }
/** La nube è pronta: rt il foglio, passo la fetta. I colori sono quelli dei veli: ombra e sole, spenti con la neve di notte. */
export function mandaSopra(rt, passo) {
  const { tFumo, uFumo, uFumoO, uFumoS } = SOPRA.u, lineare = LUCE.uLineare.value > 0.5, N = LUCE.uNeveLuce.value, k = LUCE.uInsieme.value, G = [0.82, 0.8364, 0.8774], aria = (c, n) => { c *= 1 + (Math.min(1, n) - 1) * k; return lineare ? Math.max(c, 0) ** 2.2 / Math.max(0.05, LUCE.uEspo.value) : c }, tre = (a) => a.map((v, i) => aria(v * G[i], N.getComponent(i)))
  tFumo.value = rt.texture; uFumo.value.set(3, passo); uFumoO.value.set(...tre([0.64, 0.72, 0.86]), lineare ? 2.2 : 1); uFumoS.value.set(...tre([1.12, 1.09, 1.04]))
}
/** Mirino, bollini e fumetti stanno davanti alla nube: quando c'è, nella foto si saltano e si disegnano dopo l'ultima passata (`disegnaDopo`). Senza fumo non cambia niente. */
const dopo = [], TELA = new THREE.Scene(); TELA.matrixWorldAutoUpdate = false
export const FONDO = { tFondoQui: { value: vuoto }, uFondoQui: { value: new THREE.Vector3() } } // chi si nasconde dietro le cose guarda la distanza della foto: dopo l'ultima passata sullo schermo non c'è più
export function davanti(o) {
  const prima = o.onBeforeRender, poi = o.onAfterRender; let salta = false, da = 0, quanti = Infinity
  o.onBeforeRender = function (r, s, c, g, m, k) { prima.call(this, r, s, c, g, m, k); if (!SOPRA.chi || !(SOPRA.u.uFumo.value.x > 0)) return; if (!dopo.includes(this)) dopo.push(this); salta = true; da = g.drawRange.start; quanti = g.drawRange.count; g.setDrawRange(0, 0) }
  o.onAfterRender = function (r, s, c, g, m, k) { if (salta) { g.setDrawRange(da, quanti); salta = false } poi.call(this, r, s, c, g, m, k) }
  return o
}
/** Solo per chi si nasconde dietro le cose (i fumetti): lo stesso programma sempre, il confronto si accende soltanto dopo l'ultima passata. */
export function dietroLeCose(M) {
  M.onBeforeCompile = (s) => { Object.assign(s.uniforms, FONDO); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform highp sampler2D tFondoQui; uniform vec3 uFondoQui;\nvoid main() {\n if(uFondoQui.z>.5 && gl_FragCoord.z>textureLod(tFondoQui,gl_FragCoord.xy/uFondoQui.xy,0.).r) discard;') }
  M.customProgramCacheKey = () => 'dietro'; return M
}
/** Bollini e mirini scritti coi colori dello schermo: in alta gamma passavano comunque dallo sviluppo dell'ultima passata. Disegnati dopo, se lo fanno da soli: stesso rosso con e senza fumo. */
export function comeNellaFoto(M) {
  M.onBeforeCompile = (s) => { s.uniforms.uFondoQui = FONDO.uFondoQui; s.fragmentShader = s.fragmentShader.replace('void main() {', '#ifndef TONE_MAPPING\n#include <tonemapping_pars_fragment>\n#endif\nuniform vec3 uFondoQui;\nvoid main() {').replace('#include <tonemapping_fragment>', 'if(uFondoQui.z>1.5) gl_FragColor.rgb=CustomToneMapping(gl_FragColor.rgb);') }
  M.customProgramCacheKey = () => 'nella foto'; return M
}
let luci = null
/** foto: quella appena finita; dove: lo schermo o il quadro. Le luci della scena vengono con sé: stesso numero di luci, stessi programmi, niente scatti. */
export function disegnaDopo(r, scena, c, foto, dove, alta = false) {
  if (!dopo.length) return; if (luci?.di !== scena) { luci = []; luci.di = scena; scena.traverse((o) => { if (o.isLight) luci.push(o) }) }
  const auto = r.autoClear, fondo = FONDO.tFondoQui.value; TELA.fog = scena.fog; TELA.environment = scena.environment; TELA.children = [...luci.filter((l) => { for (let o = l; o; o = o.parent) if (!o.visible) return false; return true }), ...dopo]; FONDO.tFondoQui.value = foto.depthTexture; FONDO.uFondoQui.value.set(foto.width, foto.height, alta ? 2 : 1)
  try { r.autoClear = false; r.setRenderTarget(dove); r.render(TELA, c) } finally { r.autoClear = auto; TELA.children = []; dopo.length = 0; FONDO.tFondoQui.value = fondo; FONDO.uFondoQui.value.z = 0 }
}
export const spegniSopra = () => { dopo.length = 0; SOPRA.u.uFumo.value.x = 0; SOPRA.u.tFumo.value = vuoto }
/** Questo testo va messo solo dentro `passata()` di finitura.js: è lì che texture2D diventa textureLod. Altrove tornerebbero le derivate nei rami, e su Direct3D si pagano anche spenti.
 *  c: il colore del punto già con le sue ombre; d: a quanti metri sta. Ogni fetta copre quello che le sta dietro, con un passaggio morbido largo quanto la fetta: chi ha davanti metà del fumo ne vede passare la radice, non la metà (in linea retta i corpi dentro la nube si vedevano troppo). */
export const GLSL_SOPRA = /* glsl */`uniform sampler2D tFumo; uniform vec2 uFumo; uniform vec4 uFumoO; uniform vec3 uFumoS;
  float fettaFumo(vec2 p,float lo){ vec4 t=texture2D(tFumo,p); return t.a<.004 ? 1. : pow(1.-min(t.a,.998),smoothstep(-.5,.5,(lo-log(max(t.g/t.a,.05)))/uFumo.y)); }
  vec3 fumoSopra(vec3 c,float d){ vec2 z=1./vec2(textureSize(tFumo,0)), p=clamp(v*.5,z,.5-z); vec4 l=texture2D(tFumo,p+.5); if(l.a<.004) return c;
    float lo=log(max(d,.05)), T=fettaFumo(p,lo)*fettaFumo(p+vec2(.5,0.),lo)*fettaFumo(p+vec2(0.,.5),lo); return mix(mix(uFumoO.rgb,uFumoS,l.r/l.a)*(1.+uFumoO.a*(l.b/l.a/.82-1.)),c,T); }`
