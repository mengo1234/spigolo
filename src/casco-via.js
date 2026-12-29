// Il casco che salta: di rado, e solo con una botta vera. A chi scia (tu) e a chi viene travolto sulle piste. Rotola sulla neve e resta lì;
// quando ci si rialza lo si raccoglie, e torna in testa.
import * as THREE from 'three'
import { misura, persa } from './sfuse.js'

const M = new THREE.Matrix4(), tra = (a, b) => a + (b - a) * Math.random()
/** Quanto spesso, dopo una caduta a v metri al secondo: niente sotto i 45 all'ora, al massimo una volta su sei. */
export const probabile = (v) => Math.min(0.17, Math.max(0, (v - 12.5) * 0.014))

/** Una copia che vola del gruppo `capi` (casco e occhiali), da dov'è adesso. chiusa: la vernice è di una persona sola e va copiata. */
export function vola(sfuse, scena, capi, v, w = null, seRotto = null) {
  const G = new THREE.Group(); capi[0].parent.updateWorldMatrix(true, false); M.copy(capi[0].parent.matrixWorld)
  for (const c of capi) { if (persa(c)) continue; const k = c.clone(); k.visible = true; G.add(k) } G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.userData = { ...o.userData, condivisa: true } } })
  scena.add(G); return sfuse.lancia('casco', M, v, w, { o: G, scatola: misura(G), seRotto })
}

/** La tua lente: una caduta forte la crepa o la fa saltare, più facilmente contro un albero o contro qualcuno. Resta così finché non cambi maschera. */
const NOMI = new WeakMap()
/** Il nome sotto cui si ricorda la tua lente: una maschera diversa è un'altra lente. */
export function lenteDi(tu) { let k = NOMI.get(tu.capo); if (!k) { k = 'tu ' + JSON.stringify([tu.inTesta?.occhiali, tu.inTesta?.casco?.tipo]); NOMI.set(tu.capo, k) } return k }
function lenteVia(tu, d, F) {
  const c = d.caduta, chi = lenteDi(tu); F.porta(tu.capo, chi)
  if (!c || c.lente !== undefined || c.t < (c.batte ?? 0.45)) return; const v0 = c.v0 ?? 0, v = d.v ?? 0; c.lente = Math.max(0, v0 - 7) / 9 * tra(0.3, 1.2) * (/urto|scontro|placcato/.test(c.causa) ? 1.5 : 1)
  F.viso(tu.capo, c.lente, [Math.sin(d.rotta) * v, 0, -Math.cos(d.rotta) * v], chi)
}

/** Il tuo: da chiamare a ogni quadro dopo aver messo in posa la figura. */
export function cascoVia(tu, d, mondo) {
  const c = d.caduta, F = mondo.persone?.sfuse; if (!tu.capo) return; if (F && !tu.cascoSfuso) lenteVia(tu, d, F)
  if (tu.cascoSfuso) { if (c && c === tu.cascoDi) { for (const o of tu.capo) o.visible = false; return } F?.togli(tu.cascoSfuso); tu.cascoSfuso = tu.cascoDi = null; for (const o of tu.capo) o.visible = true; return } // di nuovo in piedi: raccolto
  if (!c || !F || c.casco === false || c.t > 1.4) return
  if (c.casco === undefined) { c.casco = Math.random() < probabile(c.v0 ?? 0); if (!c.casco) return }
  if (c.t < 0.32) return
  const v = Math.max(3, d.v ?? 0), ux = Math.sin(d.rotta), uz = -Math.cos(d.rotta), l = tra(-1.6, 1.6); c.casco = false
  tu.cascoSfuso = vola(F, mondo.scena, tu.capo, [ux * v * 0.85 - uz * l, tra(1.8, 3.2), uz * v * 0.85 + ux * l], [tra(-9, 9), tra(-6, 6), tra(-9, 9)], () => F.rotte.set(lenteDi(tu), 2)); if (tu.cascoSfuso) { tu.cascoDi = c; for (const o of tu.capo) o.visible = false }
}
