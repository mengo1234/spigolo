// Alcuni oggetti opachi usano alphaToCoverage per ammorbidire il bordo. L'alfa
// della foto serve già ai riflessi. Qui RGB = nuovo e A = vecchio, senza la
// mescola di BORDI. Una maschera per tutta la fila di disegni consecutivi.
import { AddEquation, CustomBlending, NoBlending, OneFactor, ZeroFactor } from 'three'

export function soloColore(m) {
  return m.alphaToCoverage && !m.transparent && m.colorWrite && m.blending === CustomBlending &&
    m.blendSrc === OneFactor && m.blendDst === ZeroFactor &&
    m.blendSrcAlpha === ZeroFactor && m.blendDstAlpha === OneFactor &&
    m.blendEquation === AddEquation && (m.blendEquationAlpha ?? AddEquation) === AddEquation
}

export function bordiRGB(r) {
  const s = r.state, c = s.buffers.color, gl = r.getContext()
  const materiale = s.setMaterial, maschera = c.setMask, blocca = c.setLocked, reset = c.reset, pulisci = r.clear
  const stati = new WeakMap()
  let solo = false, inCorso = false, bloccata = false
  function fine() {
    if (solo) { gl.colorMask(true, true, true, true); solo = false }
  }
  // Three salva solo un booleano per tutti e quattro i canali. Quando la sua
  // maschera è già true va rimesso anche A. Per false ci pensa Three stesso.
  c.setMask = function (scrive) {
    if (solo && !inCorso) { if (scrive) fine(); else solo = false }
    maschera(scrive)
  }
  c.setLocked = function (si) { fine(); bloccata = si; blocca(si) }
  c.reset = function () { fine(); bloccata = false; reset.call(c) }
  r.clear = function (colore = true, z, sagoma) { if (colore && r.state === s) fine(); return pulisci.call(r, colore, z, sagoma) }
  s.setMaterial = function (m, verso) {
    if (bloccata || !soloColore(m) || r.getRenderTarget()?.samples !== 4) return materiale(m, verso)
    // Solo durante la configurazione dello stato. Non cambia né il programma,
    // né la sua chiave, né il valore dell'alfa in ingresso ai quattro campioni.
    let vista = stati.get(m)
    if (!vista) { vista = Object.create(m, { blending: { value: NoBlending } }); stati.set(m, vista) }
    inCorso = true
    try { materiale(vista, verso) }
    catch (e) { fine(); throw e }
    finally { inCorso = false }
    if (!solo) { gl.colorMask(true, true, true, false); solo = true }
  }
  return () => {
    if (r.state === s) fine()
    s.setMaterial = materiale; c.setMask = maschera; c.setLocked = blocca; c.reset = reset; r.clear = pulisci
  }
}
