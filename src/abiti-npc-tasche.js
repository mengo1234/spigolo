// Atlante gamba 256², 252 px utili. Il dietro è a x=128, il fianco
// esterno a 65 su entrambe le gambe. Nessun colore oltre al chiaroscuro.
export function tascheLeggere(x) {
  x.save()
  x.lineCap = 'round'
  x.lineJoin = 'round'
  const ombra = a => `rgba(0,0,0,${a})`
  const luce = a => `rgba(255,255,255,${a})`
  function filo(p, colore, spessore, punti = false) {
    if (punti) x.setLineDash([2.35,1.85])
    x.lineWidth = spessore
    x.strokeStyle = colore
    x.stroke(p)
    if (punti) x.setLineDash([])
  }
  function fondo(p, colore) {
    x.fillStyle = colore
    x.fill(p)
  }
  function rilievo(p) {
    filo(p,ombra(.12),3.4)
    filo(p,ombra(.28),1.45)
    filo(p,luce(.72),.75,true)
  }
  // Il bacino centrale campiona solo x=32..58 a y=19.64.
  // Lascia lì il fondo liscio e non attraversare la rotula.
  const saia = new Path2D()
  for (const [a,b,y,h] of [[70,181,4,91],[70,181,169,200],[7,249,216,243]]) {
    for (let j=y;j<h-3;j+=4) {
      for (let i=a+j%3;i<b-3;i+=6) {
        saia.moveTo(i,j+2)
        saia.lineTo(i+2.6,j)
      }
    }
  }
  filo(saia,ombra(.064),.8)
  // La cintura di folla.js (y=10.24 ± 2.5) chiude già la tasca.
  // Una patta corta, con punta decentrata e due travette ai lati.
  const patta = new Path2D('M75 4 L139 4 L137 14 Q137 17 134 18 L117 24 L80 17 Q77 16 77 13 Z')
  const tinta = x.createLinearGradient(0,4,0,24)
  tinta.addColorStop(0,ombra(.055))
  tinta.addColorStop(.45,ombra(.015))
  tinta.addColorStop(1,ombra(.105))
  fondo(patta,tinta)
  filo(new Path2D('M78 6 L136 6'),luce(.48),.85,true)
  filo(new Path2D('M80 14 Q80 15 83 15 L117 21 L134 15'),luce(.72),1,true)
  filo(new Path2D('M77 13 L78 16'),ombra(.32),1.6)
  filo(new Path2D('M137 13 L136 16'),ombra(.32),1.6)
  // Piccole pieghe di trazione ai fianchi, senza un secondo sprone
  // orizzontale in ombra. Lasciano libera la zona centrale del sedile.
  fondo(new Path2D('M73 20 Q81 32 99 40 Q79 35 73 20 Z'),ombra(.085))
  fondo(new Path2D('M132 23 Q145 21 155 17 Q148 22 132 23 Z'),ombra(.065))
  // Le due estremità del giro si incontrano alla rotula. La cucitura
  // torna alla stessa quota e con tangente orizzontale al margine.
  const bordo = 'M2 215 Q35 215 65 207 Q85 203 112 211 Q144 220 166 211 Q207 215 254 215'
  fondo(new Path2D(bordo + ' L254 222 Q205 222 166 218 Q144 227 112 218 Q85 210 65 214 Q35 222 2 222 Z'),ombra(.14))
  rilievo(new Path2D(bordo))
  filo(new Path2D('M2 219 Q35 219 65 211 Q85 207 112 215 Q144 224 166 215 Q207 219 254 219'),ombra(.22),1,true)
  // Soffietto posteriore sopra il bordo elastico. Il rinforzo interno
  // e le pieghe preesistenti vengono sovrapposti da toppePista.
  fondo(new Path2D('M84 215 L96 242 L144 242 L153 218 Q121 227 84 215 Z'),ombra(.105))
  rilievo(new Path2D('M84 215 L96 242 M153 218 L144 242'))
  filo(new Path2D('M99 235 Q122 226 142 230'),luce(.22),1.4)
  const costa = new Path2D()
  for (let i=4;i<254;i+=4) { costa.moveTo(i,243); costa.lineTo(i,251) }
  filo(costa,ombra(.17),1.5)
  x.restore()
}
