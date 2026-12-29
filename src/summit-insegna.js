import { ShapeGeometry, Shape } from 'three'
import { fasceRacines } from './segno-racines.js'

// Facciata invernale del Summit Mountain Club. Quote locali stimate sulla
// campata della V e sul filo di gronda, con il centro della terrazza in x=0.
// I listelli dell'emblema sono solidi con coste scure e faccia smaltata.
export function insegnaSummit(C,M,z,sotto) {
  const bianco=M.T('tinta',0xfbf9ed,{neve:0}), costa=M.T('metallo',0xadaca6,{neve:0})
  const ombra=M.T('tinta',0x461c1a,{neve:0}), giunto=M.T('tinta',0x6f221c,{neve:0})
  const lettere={colore:'#fffaf3',stile:'rilievo'}
  C.scritta('SUMMIT',3.65,1.05,8.17,z+.06,{...lettere,alto:.29})
  C.scritta('MOUNTAIN CLUB',2.45,1.05,7.53,z+.061,{...lettere,alto:.14})
  // Faccia continua anche alla piega centrale, senza nastri sovrapposti.
  fasceRacines((_,punti)=>{
    const contorno = punti.map(p => p.multiplyScalar(1.54))
    const fronte = new ShapeGeometry(new Shape(contorno))
    C.metti(fronte,bianco,8.24,6.96,z+.1)
    C.in(1,()=>{
      C.metti(fronte,ombra,8.275,6.913,z+.012)
      const su = ({x,y},h)=>[8.24+x,6.96+y,z+h]
      for(let i=1;i<contorno.length;i++) {
        const a=contorno[i-1], b=contorno[i]
        C.quad(costa,su(a,.1),su(b,.1),su(b,0),su(a,0))
      }
    })
  })
  C.in(1,()=>{
    // Giunti sottili fra i corsi della lamiera. Arresto al profilo delle falde.
    for(let k=1;k<14;k++) {
      const y=6.86+k*.184
      const x0=Math.max(-2.45,4-(sotto(4)-y)*22.6/3.6)
      const x1=Math.min(11.25,4+(sotto(4)-y)*14.6/2.9)
      if(x1>x0) C.scatola(x1-x0,.009,.006,giunto,(x0+x1)/2,y,z+.001)
    }
  })
}
