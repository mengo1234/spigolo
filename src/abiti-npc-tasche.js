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
  // Sprone, fianco rientrante e ripresa sotto la tasca.
  fondo(new Path2D('M69 4 L182 4 L175 39 Q154 57 133 59 Q99 56 70 42 Z'),ombra(.049))
  rilievo(new Path2D('M69 42 Q99 56 133 59 Q154 57 175 39'))
  filo(new Path2D('M76 48 Q109 64 136 62 Q154 60 167 49'),ombra(.14),.9,true)
  fondo(new Path2D('M83 56 Q112 73 153 65 Q114 78 83 56 Z'),ombra(.085))
  // La fascia di cintura a y=10 viene disegnata dopo da folla.js.
  // La patta copre il filetto, con travette e angoli smussati.
  const patta = new Path2D('M77 12 L149 12 L147 30 Q147 33 143 34 L122 39 L83 32 Q80 31 80 28 Z')
  filo(new Path2D('M81 31 L122 40 L146 34'),ombra(.23),4.4)
  const tinta = x.createLinearGradient(0,12,0,39)
  tinta.addColorStop(0,ombra(.18))
  tinta.addColorStop(.38,ombra(.02))
  tinta.addColorStop(1,ombra(.11))
  fondo(patta,tinta)
  rilievo(patta)
  filo(new Path2D('M83 16 L85 28 L122 35 L143 30 L145 16'),ombra(.32),1,true)
  filo(new Path2D('M79 15 L85 15 M141 15 L147 15'),ombra(.45),2)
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
