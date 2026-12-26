// Le gambe seguono la cassa del rifugio. I gesti, il bicchiere e il salto restano quelli di balla() in movimenti.js.
import { BPM } from './schlager.js'

const battito = 60 / BPM
const caso = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const casa = { x: 0, z: 0, g: 0 }

export function passiBallo(c, B, b, e, sul, hey) {
  // Persone riapre il bilanciamento ogni quadro. Qui anche il tempo fra due passi fa parte della figura.
  c.fermi = true
  const T = c.T, salto = hey && !sul && c.energia > .5
  const intervallo = (b - (c.ultimoBallo ?? b)) * battito
  c.ultimoBallo = b
  T[B.largo] = Math.min(sul ? .032 : .1, T[B.largo])
  // L'anca anticipa il piede che parte. Una spalla segue e l'altra si apre. La molla del busto assorbe il cambio di lato.
  const inversione = c.s > 5 ? 1 : 0, volo = .64, colpo = Math.floor(b + volo), fase = b + volo - colpo
  const i = (colpo + inversione) & 1, lato = i ? -1 : 1
  const peso = -lato * Math.cos(Math.PI * (fase - .07)) * Math.min(1.2, e) * (sul ? .55 : 1) * (salto ? .18 : 1)
  T[B.bx] = .42 * T[B.bx] + .105 * peso
  T[B.brz] = .45 * T[B.brz] - 4.1 * peso
  T[B.sz] += 3.2 * peso
  T[B.tz] -= 2.4 * peso
  T[B.spL] += Math.max(0, -peso) * 3.4
  T[B.spR] += Math.max(0, peso) * 3.4
  T[B.ginocchia] = Math.max(.048, T[B.ginocchia] + .009 * Math.abs(peso))
  if (!sul && c.giroVoluto !== undefined) {
    const angolo = c.giroVoluto - c.giro
    T[B.ty] += 25 * Math.atan2(Math.sin(angolo), Math.cos(angolo))
  }

  // Il piede deve toccare al fotogramma più vicino alla cassa. Se la frequenza cala durante il passo,
  // adegua soltanto la durata residua, senza cambiare la destinazione né riavviare il movimento.
  const delta = Math.min(.12, intervallo), libero = c.piedi[i]
  if (c.ub === undefined || c.piedi[i].t < 1 && c.ub !== colpo) { c.ub = colpo; return } // chi arriva camminando finisce prima il suo passo
  if (c.ub === colpo && c.inBallo === i) {
    if (libero.t < 1 && intervallo > 0) {
      const restano = (colpo - b) * battito / intervallo
      libero.T = restano < .5 ? delta / 2 : delta * (1 + restano) / (1 - libero.t)
    }
    return
  }
  c.ub = colpo
  // Un rientro in campo o un cambio di livello di dettaglio non deve far recuperare passi persi.
  if (salto || c.nuovo || intervallo <= 0 || intervallo > .27 || fase >= .49 ||
      c.piedi[0].t < 1 || c.piedi[1].t < 1) return

  // Stesse quattro famiglie di passi, con accenti diversi per ballerino e per frase.
  const tipo = caso(c.qu * 9.1 + c.seme * 2.3), amp = (sul ? .55 : 1) * Math.min(e, 1.24) * c.k
  const h = c.casa(i, casa), co = Math.cos(c.giro), si = Math.sin(c.giro)
  let dx = 0, dz = 0, su = .035
  if (tipo < .45) {
    dx = (colpo & 2 ? 1 : -1) * .10 * amp
    // Il secondo piede richiama senza incrociare gli scarponi.
    if (dx * lato < 0) dx *= .52
    su = .055
  } else if (tipo < .7) {
    dx = (caso(colpo + c.seme) - .5) * .07 * amp
    dz = (.035 + caso(colpo * 2 + c.seme) * .085) * amp * (colpo & 2 ? 1 : -.35)
    su = .15 * amp
  } else if (tipo < .82 && !sul) {
    // Il giro parte dallo sguardo. Il piede libero apre, l'altro raggiunge il nuovo fronte al passo successivo.
    const verso = caso(c.qu) > .5 ? 1 : -1
    if (lato === verso) {
      c.giroVoluto = c.giro + verso * Math.PI / 4
      h.g += verso * Math.PI / 4
      T[B.ty] += verso * 16
    }
    su = .08
  }
  // I figuranti lontani si muovono anche a soli 5 Hz. Il dt di Corpo.quadro è limitato a 120 ms.
  const durata = ((volo - fase) * battito + intervallo) * Math.min(1, .12 / intervallo)
  // Sulle figure a gambe larghe conserva abbastanza corsa per il ginocchio della gamba portante.
  const apertura = (.105 + c.X[B.largo]) * c.k
  dx = lato * (Math.min((sul ? .18 : .25) * c.k, apertura + lato * dx) - apertura)
  c.inBallo = i
  c.passo(i, h.x + co * dx + si * dz, h.z - si * dx + co * dz, h.g, durata, su)
}
