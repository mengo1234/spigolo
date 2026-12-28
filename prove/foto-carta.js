// Nella pagina di giro-fluido. Letture RGBA prima della compressione delle foto.
// Si blocca solo il tempo della terna A/B/A. In moto avanzano pilota, persone,
// vento, sole e telecamera fra una terna e la successiva, mai dentro la terna.
import { provaMateria, misuraMateria } from '../src/materia.js'
import { CARTE } from '../src/ombre-lontane.js'

function differenza(a, b) {
  let punti = 0, massimo = 0
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i+1] - b[i+1]), Math.abs(a[i+2] - b[i+2]), Math.abs(a[i+3] - b[i+3]))
    if (d) punti++
    if (d > massimo) massimo = d
  }
  return { punti, massimo }
}

export async function fotoCarta(nome, moto, attesa) {
  const s = __s.scena, R = s.r, gl = R.getContext(), T = R.domElement, F = window.__giro
  const luce = s.ap.sole.shadow, W = T.width, H = T.height
  if (moto) await F.vai(nome)
  else await F.fermo(nome)
  await new Promise(resolve => setTimeout(resolve, attesa))
  // Lascia passare anche sul disegnatore software almeno due passi veri.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const materia = window.__materia, origine = misuraMateria(), intera = CARTE.intera, reset = R.info.autoReset, vero = R.renderBufferDirect
  const adesso = performance.now(), era = Object.getOwnPropertyDescriptor(performance, 'now')
  const dati = F.dati(), posizione = s.c.position.toArray(), rotazione = s.c.quaternion.toArray()
  let ombre
  function fotografia(tutta, salva) {
    if (materia) provaMateria(tutta)
    else CARTE.intera = tutta
    // Non lasciare sul bordo i risultati validi della foto appena fatta.
    const carta = luce.map, prima = R.getRenderTarget()
    if (carta) {
      carta.scissorTest = false
      R.setRenderTarget(carta)
      R.clearDepth()
      R.setRenderTarget(prima)
    }
    ombre = { disegni: 0, triangoli: 0, materiali: 0 }
    R.info.reset(); s.ritrae()
    R.setRenderTarget(null)
    if (!ombre.disegni || (materia ? luce.map.scissorTest || misuraMateria().prima !== tutta : luce.map.scissorTest === tutta)) throw Error('Confronto fra carte non attivo')
    const v = new Uint8Array(W * H * 4)
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, v)
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR || !v.some((x,i) => !(i % 4) && x !== v[0])) throw Error('Fotogramma perso o vuoto')
    const foto = salva ? T.toDataURL('image/jpeg', 0.96) : null
    return { v, foto, ombre: { ...ombre, area: luce.map.scissor.toArray() } }
  }
  try {
    performance.now = () => adesso
    R.info.autoReset = false
    R.renderBufferDirect = function (camera, ...arg) {
      const t = R.info.render.triangles
      vero.call(this, camera, ...arg)
      if (camera === s.c && arg[2]?.customProgramCacheKey?.().startsWith('corpo')) ombre.materiali++
      if (camera === luce.camera) { ombre.disegni++; ombre.triangoli += R.info.render.triangles - t }
    }
    const a = fotografia(true, true), b = fotografia(false, true), c = fotografia(true, false)
    return { dati, posizione, rotazione, prima: a.ombre, dopo: b.ombre, confronto: differenza(a.v, b.v), ripetizione: differenza(a.v, c.v), foto: [a.foto, b.foto] }
  } finally {
    provaMateria(origine.prima); CARTE.intera = intera; R.renderBufferDirect = vero; R.info.autoReset = reset
    if (era) Object.defineProperty(performance, 'now', era)
    else delete performance.now
  }
}
