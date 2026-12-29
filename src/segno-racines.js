import { Shape } from 'three'

// Due montanti e una lamiera piegata. Profilo comune al vetro della
// stazione e al rilievo smaltato sul frontone del ristorante.
export function fasceRacines(traccia) {
  function montante(x, alto) {
    const p = new Shape()
    p.moveTo(x, 0)
    p.lineTo(x + .126, 0)
    p.lineTo(x + .126, alto)
    p.lineTo(x, alto - .12)
    p.closePath()
    traccia(0,p.getPoints())
  }
  montante(0,.52)
  montante(.15,.665)
  const p = new Shape()
  p.moveTo(.286,.67)
  p.lineTo(.37,.765)
  p.lineTo(.62,.532)
  p.quadraticCurveTo(.662,.508,.635,.55)
  p.lineTo(.39,.79)
  p.lineTo(.477,.882)
  p.lineTo(.738,.625)
  p.quadraticCurveTo(.83,.533,.738,.424)
  p.lineTo(1,.17)
  p.lineTo(.915,.083)
  p.lineTo(.655,.331)
  p.quadraticCurveTo(.606,.36,.639,.31)
  p.lineTo(.895,.065)
  p.lineTo(.812,-.025)
  p.lineTo(.444,.316)
  p.quadraticCurveTo(.536,.432,.451,.512)
  p.closePath()
  traccia(1,p.getPoints(6))
}

export function scrittaVetrata(k, nome, sotto) {
  fasceRacines((colore, punti) => {
    k.fillStyle=colore ? '#159bd4' : '#dc322c'
    k.beginPath()
    for (const {x,y} of punti) k.lineTo(42+195*x, 192-195*y)
    k.closePath()
    k.fill()
  })
  k.textAlign='left'
  k.textBaseline='middle'
  k.font='700 103px "Barlow Condensed", sans-serif'
  for(const [testo,y] of [[nome,55],[sotto,146]]) {
    k.fillStyle='#192025'
    k.fillText(testo,292,y+5,702)
    k.fillStyle='#fffdf8'
    k.fillText(testo,288,y,702)
  }
}
