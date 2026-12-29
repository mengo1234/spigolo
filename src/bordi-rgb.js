// Alcuni oggetti opachi usano alphaToCoverage per ammorbidire il bordo. L'alfa
// della foto serve già ai riflessi. Qui RGB = nuovo e A = vecchio, senza la
// mescola di BORDI. Una maschera per tutta la fila di disegni consecutivi.
import { AddEquation, CustomBlending, HalfFloatType, NoBlending, OneFactor, ZeroFactor } from 'three'

export function soloColore(m) {
  return m.alphaToCoverage && !m.transparent && m.colorWrite && m.blending === CustomBlending &&
    m.blendSrc === OneFactor && m.blendDst === ZeroFactor &&
    m.blendSrcAlpha === ZeroFactor && m.blendDstAlpha === OneFactor &&
    m.blendEquation === AddEquation && (m.blendEquationAlpha ?? AddEquation) === AddEquation
}

// Il guadagno è misurato su Chrome con ANGLE Metal. Sugli altri sistemi,
// inclusa la Radeon, la prova può scegliere A o B senza cambiare il gioco.
const installati = new WeakMap(), chiave = 'spigolo.bordiRGB.persi'

export function bordiPC(r, macchina, browser = globalThis.navigator?.userAgent ?? '') {
  if (macchina.telefono || macchina.apple || /Mobile/.test(browser) ||
      !/Chrome\//.test(browser) || !/ANGLE Metal Renderer/.test(macchina.gpu) || installati.has(r)) return
  // Una copia sola dei vertici può imporre il ricaricamento dell'intera pagina.
  // Al riavvio di questa scheda, dopo una perdita, torna al percorso ordinario.
  let scheda
  try {
    scheda = globalThis.sessionStorage
    if (scheda.getItem(chiave) === '1') return
    scheda.setItem(chiave, '0') // verifica anche la scrittura prima di attivarsi
  } catch { return }
  bordiRGB(r, true, scheda)
}

export function fotoRGB(t) {
  // La foto HDR di Finitura. Esclude tela, ombre, miniature e foto della cucina.
  return t?.samples === 4 && !!t.depthTexture && t.texture?.type === HalfFloatType
}

export function bordiRGB(r, si = true, scheda = null) {
  const leva = installati.get(r)
  if (!si) { leva?.(); return }
  if (leva) return leva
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
  function pulizia(colore = true, z, sagoma) {
    if (r.state !== s) togli()
    else if (colore) fine()
    return pulisci.call(r, colore, z, sagoma)
  }
  r.clear = pulizia
  s.setMaterial = function (m, verso) {
    if (bloccata || !soloColore(m) || !fotoRGB(r.getRenderTarget())) return materiale(m, verso)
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
  // Three sostituisce lo stato al ripristino. Sgancia anche clear dal renderer,
  // così nessuna chiusura del vecchio stato resta in uso sul nuovo contesto.
  function togli(evento) {
    if (installati.get(r) !== togli) return
    installati.delete(r)
    r.domElement.removeEventListener('webglcontextlost', togli)
    r.domElement.removeEventListener('webglcontextrestored', togli)
    if (evento && scheda) {
      try { scheda.setItem(chiave, '1') } catch { /* accesso revocato, sgancia comunque */ }
    }
    if (!evento && r.state === s) fine()
    if (r.clear === pulizia) r.clear = pulisci
    s.setMaterial = materiale; c.setMask = maschera; c.setLocked = blocca; c.reset = reset
  }
  installati.set(r, togli)
  r.domElement.addEventListener('webglcontextlost', togli)
  r.domElement.addEventListener('webglcontextrestored', togli)
  return togli
}
