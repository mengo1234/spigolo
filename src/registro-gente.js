// Taratura per la scarpa di scarpe-gente, prima di voltare lo sci verso +z.
// Si lavora una volta sola sullo stampo calzato, in metri. Si riusano le
// parti mobili di attacchi.js prima di togliere le forme per le istanze.
import { COSA } from './attrezzi-forme.js'

const chiusura = .131, c = Math.cos(chiusura), s = Math.sin(chiusura)

export function registraGente(g, tipo) {
  const { position: p, normal: n, strato } = g.attributes
  const apri = g.morphAttributes.position[2], salita = tipo === 'alpinismo'
  for (let i=0; i<p.count; i++) {
    // Solo i pezzi dell'attacco marcati per il materiale tecnico. Le
    // lamine e la ferramenta della spatola mantengono le proprie quote.
    if (strato.getY(i)<7) continue
    const z=p.getZ(i), y=p.getY(i)
    if (salita) {
      // La torre avanza rispetto al risalto del tacco. Il puntale
      // scorre sullo sci lasciando il tampone sotto l'avampiede.
      const materiale=strato.getX(i)
      if (z>0) {
        p.setZ(i,z-.021)
        if (materiale===COSA.metallo && apri.getZ(i)>.009 && y>.06) p.setY(i,y-.003)
      } else if (materiale!==COSA.gomma || z<-.145) {
        p.setZ(i,z+.042)
        // Il piolo conico scorre nella bussola. La suola si stringe
        // sul lato esterno e il piede opposto è speculare.
        const x=p.getX(i)
        if (materiale===COSA.metallo && Math.abs(z+.168)<.004 && y>.06 && Math.abs(x)<.036)
          p.setX(i,Math.sign(x)*.017)
      }
    } else if (z<-.116) {
      // Punta della suola a 153–163 mm. Il labbro inizia a 149,5 mm,
      // la carcassa a 163,5. Si sposta anche la slitta sottostante.
      p.setZ(i,z+.027)
      // Il gradino anteriore è alto 21 mm. Si alza il labbro di 0,7.
      if (strato.getX(i)===COSA.plastica && y>.075 && z>-.220) p.setY(i,y+.0007)
    } else if (y>.06 && (apri.getY(i)!==0 || apri.getZ(i)!==0)) {
      // Il gradino dietro è alto circa 21 mm. Il morso chiude altri
      // sette gradi attorno al perno della torre. Il freno resta su.
      const dy=y-.098, dz=z-.226, ny=n.getY(i), nz=n.getZ(i)
      p.setY(i,.098+dy*c+dz*s)
      p.setZ(i,.226+dz*c-dy*s)
      n.setY(i,ny*c+nz*s)
      n.setZ(i,nz*c-ny*s)
    }
  }
}
