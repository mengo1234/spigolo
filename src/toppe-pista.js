import { tascheLeggere } from './abiti-npc-tasche.js'
// Sviluppo della gamba nell'atlante a 256 px. La griglia parte dalla
// rotula e torna lì. Dai 2 ai 254 px ci sono esattamente 360 gradi.
// Specchiando il secondo pantalone la zip sta sempre sul fianco esterno.
export const lungoGamba = (i,j,lati) => i ? (lati-j)/lati : j/lati

export function toppePista(x) {
  tascheLeggere(x)
  const traccia = (p,c,w) => {
    x.strokeStyle = c
    x.lineWidth = w
    x.stroke(p)
  }
  const bordo = (p,righe=false) => {
    traccia(p,'rgba(39,39,39,.2)',3.2)
    traccia(p,'rgba(50,50,50,.48)',1.55)
    if (righe) x.setLineDash([2.6,1.8])
    traccia(p,'rgba(255,255,255,.77)',.7)
    if (righe) x.setLineDash([])
  }
  const vela = (p,c) => { x.fillStyle=c; x.fill(p) }
  x.save()
  x.lineJoin = 'round'
  x.lineCap = 'round'
  // Una sola apertura, leggermente inclinata. Coprizip e garage in alto.
  const tasca = new Path2D('M59 34 Q50 60 51 98 L36 108 Q29 74 40 33 Z')
  vela(tasca,'rgba(0,0,0,.043)')
  bordo(tasca,true)
  const guida = new Path2D('M47 42 Q40 64 42 94')
  traccia(guida,'#c7c7c7',6)
  traccia(guida,'#777',3.3)
  x.setLineDash([1.3,1.45])
  traccia(guida,'#bbb',1.8)
  x.setLineDash([])
  vela(new Path2D('M42 37 L53 39 L50 49 L41 47 Z'),'#999')
  traccia(new Path2D('M46 47 L45 52 L40 60'),'#555',2.4)
  // Tagli laterali piegati attorno al ginocchio e rinforzo salvagamba
  // solo all'interno, dove la lamina dell'altro sci segna il tessuto.
  bordo(new Path2D('M66 4 Q57 52 63 94 L51 132 Q49 144 62 165 Q72 202 63 252'))
  bordo(new Path2D('M190 4 Q199 75 186 102 Q202 128 199 148 Q183 186 191 251'))
  const battuta = new Path2D('M156 256 L157 211 Q158 205 163 204 L208 191 Q218 189 219 197 L227 256')
  vela(battuta,'rgba(30,30,30,.19)')
  bordo(battuta,true)
  // Una sola fascia curva, replicata a cavallo dei margini del riquadro.
  const pannello = new Path2D('M-42 122 Q-35 111 -11 114 Q19 117 36 110 L46 136 L34 158 Q20 165 -37 161 L-45 140 Z')
  const pince = new Path2D('M-41 127 Q-25 130 -15 135 M40 144 Q30 143 24 147')
  for (const centro of [2,254]) {
    x.save()
    x.translate(centro,0)
    vela(pannello,'rgba(0,0,0,.053)')
    bordo(pannello,true)
    bordo(pince)
    x.restore()
  }
  // Pieghe a ventaglio nella cavità dietro il ginocchio e sopra il gambetto.
  for (const [a,b,c,d,e,f] of [
    [67,107,91,122,128,121],[159,110,138,121,125,124],
    [79,131,117,127,164,143],[70,147,98,148,133,139],
    [184,147,158,142,121,158],[85,157,99,167,119,164],
    [29,219,57,211,85,216],[102,238,131,222,156,228]
  ]) {
    const p = new Path2D()
    p.moveTo(a,b); p.quadraticCurveTo(c,d,e,f)
    p.quadraticCurveTo(c,d+8,a,b)
    vela(p,'rgba(0,0,0,.104)')
  }
  bordo(new Path2D('M1 246 L255 246'),true)
  x.restore()
}
