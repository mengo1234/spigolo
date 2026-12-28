// Il riferimento resta sulla pista lasciata, anche se in valle ne passa un'altra.
export class Rientro {
  constructor() { this.tempo = 0 }
  osserva(d, dt, occupato) {
    const p = d.dove
    if (!occupato && !d.caduta && !d.aria && p?.i >= 0 && p.margine >= 0) {
      // Un metro di neve battuta per ripartire, già rivolti lungo la pista.
      if (p.margine >= 1 || !this.uscita || this.i !== p.i) {
        this.i = p.i
        const a = Math.atan2(p.tx, -p.tz)
        const q = this.uscita ??= []
        q[0] = d.x; q[1] = d.z; q[2] = a
      }
    }
    if (occupato || d.caduta || d.aria || !this.uscita || !(p?.margine < -1)) {
      this.tempo = 0
      return false
    }
    if (!this.tempo || Math.hypot(d.x - this.x, d.z - this.z) > 2.5) {
      this.x = d.x; this.z = d.z; this.tempo = 0
    }
    this.lento = Math.abs(d.v) <= 1.15 ? (this.lento || 0) + dt : 0
    this.tempo += dt
    // Una spinta contro una roccia può far leggere velocità senza avanzamento.
    return this.tempo >= 6 && (this.lento >= 6 || (this.tempo >= 9 && Math.hypot(d.x - this.x, d.z - this.z) < .8))
  }
}

let pulsante
export function tornaPista(S, dt, pad, scena) {
  const d = S?.d, X = S?.R?.extra
  const attivo = S?.fase === 'scia' && S.giro && !S.demo && !S.giro.salita && !S.giro.mezzo && !d.piedi
  if (attivo) {
    const r = S.rientro ??= new Rientro()
    const occupato = S.fermati || S.passi || S.ancora || S.giro.stacco || X.gare.attiva || X.gare.griglia ||
      X.giochi.percorsi.attiva || X.azione?.occupato || d.scena || d.trattieni || pad.combo?.vive
    if (r.osserva(d, dt, occupato)) {
      if (pad.torna && r.chiesto) {
        const [x,z,a] = r.uscita, M = d.mondo
        const dx = Math.sin(a), dz = -Math.cos(a)
        const salita = M.altezza(x+dx,z+dz) > M.altezza(x-dx,z-dz)
        S.giro.vai(x,z,salita ? a+Math.PI : a)
        d.immune = 2
        scena.salta = true
        scena.trAp.azzera()
        scena.ap.prepara(d.x, d.z)
        r.tempo = 0
      } else {
        if (!pulsante) {
          pulsante = document.createElement('button')
          pulsante.id = 'tornaPista'
          pulsante.type = 'button'
          pulsante.style.cssText = 'position:absolute;left:50%;bottom:26%;transform:translateX(-50%);z-index:16;pointer-events:auto;touch-action:manipulation;white-space:nowrap;background:#102239ed;color:white;border:1px solid #ffffff65;border-radius:24px;padding:12px 19px;font:700 16px Barlow,sans-serif;box-shadow:0 3px 14px #0004'
          pulsante.onpointerdown = e => e.stopPropagation()
          pulsante.onclick = () => pad.torna?.()
          document.getElementById('sci').append(pulsante)
        }
        const t = !S.leva ? '' : pad.tipo === 'tasti' ? '  ·  R' : ['xbox','ps'].includes(pad.tipo) ? '  ·  →' : ''
        if (pulsante.textContent !== 'Torna in pista'+t) pulsante.textContent = 'Torna in pista'+t
        if (!pad.torna) { pad.torna = () => { r.chiesto = true }; pulsante.hidden = false }
        return
      }
    }
    r.chiesto = false
  } else if (S?.rientro) {
    S.rientro.tempo = 0
    S.rientro.chiesto = false
    if (S.giro?.salita || S.giro?.mezzo) S.rientro = null
  }
  if (pad.torna) { pad.torna = null; pulsante.hidden = true }
}
