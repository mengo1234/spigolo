// Nella scheda già aperta da giro-fluido. La scena si ferma solo per la
// terna fotografica, o per una serie di letture del cronometro della GPU.
import { bordiRGB, soloColore } from '../src/bordi-rgb.js'
let togli
export function modo(rgb) {
  togli?.()
  togli = rgb ? bordiRGB(__s.scena.r) : null
}
const pausa = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export async function misura(nome, foto, moto = false) {
  const s = __s.scena, r = s.r, gl = r.getContext(), T = r.domElement
  const W = T.width, H = T.height, F = window.__giro
  modo(false)
  if (moto) await F.vai(nome)
  else await F.fermo(nome)
  await pausa(foto ? 5000 : 500)
  const { passo, disegna, conta } = s, reset = r.info.autoReset
  const avvio = performance.now(), era = Object.getOwnPropertyDescriptor(performance, 'now')
  const dati = F.dati(), posizione = s.c.position.toArray(), rotazione = s.c.quaternion.toArray()
  const X = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const quadro = () => {
    s.conta = conta
    r.info.reset()
    s.ritrae()
    r.setRenderTarget(null)
  }
  async function cronometro(rgb) {
    modo(rgb)
    const q = gl.createQuery()
    try {
      gl.beginQuery(X.TIME_ELAPSED_EXT, q)
      try { quadro() } finally { gl.endQuery(X.TIME_ELAPSED_EXT) }
      gl.flush()
      const inizio = performance.now()
      while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
        if (performance.now() - inizio > 10000) throw Error('Cronometro in ritardo')
        await pausa(2)
      }
      if (gl.getParameter(X.GPU_DISJOINT_EXT)) throw Error('Cronometro invalido')
      return { ms: gl.getQueryParameter(q, gl.QUERY_RESULT)/1e6, chiamate: r.info.render.calls, triangoli: r.info.render.triangles }
    } finally { gl.deleteQuery(q) }
  }
  function scatta(rgb, salva) {
    modo(rgb)
    const v = new Uint8Array(W * H * 4)
    let bordi = 0, blocchi = 0, ultimo = false
    const metti = r.state.setMaterial
    r.state.setMaterial = (m, verso) => {
      const bordo = !!soloColore(m) && r.getRenderTarget()?.samples === 4
      if (bordo) { bordi++; if (!ultimo) blocchi++ }
      ultimo = bordo
      metti(m, verso)
      if (bordo && bordi === 1) {
        const [r,g,b,a] = gl.getParameter(gl.COLOR_WRITEMASK)
        if (!r || !g || !b || a === rgb || gl.isEnabled(gl.BLEND) === rgb || !gl.isEnabled(gl.SAMPLE_ALPHA_TO_COVERAGE)) throw Error('Stato del disegno inatteso')
      }
    }
    try { quadro() } finally { r.state.setMaterial = metti }
    gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,v)
    if (!gl.getParameter(gl.COLOR_WRITEMASK).every(Boolean)) throw Error('Maschera non ripristinata')
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR || !v.some((x,i) => !(i % 4) && x !== v[0])) throw Error('Fotogramma perso o vuoto')
    if (!bordi) throw Error('Nessun bordo da verificare')
    const jpg = salva ? T.toDataURL('image/jpeg', 0.96) : null
    return { v, jpg, misure: { bordi, blocchi, chiamate: r.info.render.calls, triangoli: r.info.render.triangles } }
  }
  function differenza(a,b) {
    let punti = 0, massimo = 0, alpha = 0, oltre = 0, somma = 0
    for (let i=0; i<a.length; i+=4) {
      const d = Math.max(Math.abs(a[i]-b[i]), Math.abs(a[i+1]-b[i+1]), Math.abs(a[i+2]-b[i+2]), Math.abs(a[i+3]-b[i+3]))
      if (d) punti++
      if (d>3) oltre++
      if (d>massimo) massimo = d
      if (a[i+3] !== b[i+3]) alpha++
      somma += d
    }
    return { punti, massimo, alpha, oltre, somma }
  }
  try {
    r.info.autoReset = false
    s.passo = s.disegna = () => {}
    if (foto) {
      performance.now = () => avvio
      quadro(); quadro()
      const a = scatta(false,true), b = scatta(true,true), c = scatta(false,false)
      return { dati, posizione, rotazione, prima: a.misure, dopo: b.misure, verifica: c.misure, confronto: differenza(a.v,b.v), ripetizione: differenza(a.v,c.v), jpg: [a.jpg,b.jpg] }
    }
    if (!X) throw Error('Cronometro non disponibile')
    for (const b of [false,true,true,false]) await cronometro(b)
    const letture = []
    for (let i=0; i<25; i++) {
      const primaB = !!(i%2), x = await cronometro(primaB), y = await cronometro(!primaB)
      letture.push(primaB ? [y,x] : [x,y])
    }
    const tempi = letture.map(([a,b]) => b.ms-a.ms).sort((a,b) => a-b)
    return { dati, posizione, rotazione, letture, differenza: [tempi[12],tempi[6],tempi[18]] }
  } finally {
    if (foto) { if (era) Object.defineProperty(performance,'now',era); else delete performance.now }
    modo(false); s.passo = passo; s.disegna = disegna; s.conta = conta; r.info.autoReset = reset
  }
}
