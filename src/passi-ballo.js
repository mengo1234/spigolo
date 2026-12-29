// Le gambe seguono la cassa del rifugio. I gesti, il bicchiere e il salto restano quelli di balla() in movimenti.js.
import { levaSuola } from './scarpe-passo.js'
import { BPM } from './schlager.js'

const battito = 60 / BPM
const caso = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const casa = { x: 0, z: 0, g: 0 }

export function passiBallo(c, B, b, e, sul, hey) {
  // Persone riapre il bilanciamento ogni quadro. Qui anche il tempo fra due passi fa parte della figura.
  c.fermi = true
  c.gambeBallo = !!c.calzata
  if (c.nuovo && c.gambeBallo) c.quotaBallo = 1
  const rigido = c.calzata?.rigida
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
  // Lo scafo rigido non consente di flettere tanto la tibia. Per dare lo
  // stesso accento al passo il bacino arretra e il busto compensa.
  if (rigido) {
    const piega = T[B.ginocchia]
    T[B.ginocchia] = .045 + .49 * (piega - .045)
    T[B.bz] -= .026 + .35 * piega
    T[B.sx] += 14 * piega
  }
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
      const giro = verso * (rigido ? Math.PI / 6 : Math.PI / 4)
      c.giroVoluto = c.giro + giro
      h.g += giro
      T[B.ty] += verso * 16
    }
    su = .08
  }
  // I figuranti lontani si muovono anche a soli 5 Hz. Il dt di Corpo.quadro è limitato a 120 ms.
  const tempo = (volo - fase) * battito + intervallo
  const durata = tempo * Math.min(1, .12 / intervallo)
  // Chi ha appena salutato può riprendere a metà del passo. A parità
  // di accelerazione il ginocchio si alza meno e la cassa resta la stessa.
  const residuo = Math.min(1, tempo / (volo * battito))
  su *= residuo * residuo
  // Sulle figure a gambe larghe conserva abbastanza corsa per il ginocchio della gamba portante.
  const apertura = (.105 + c.X[B.largo]) * c.k
  dx = lato * (Math.min((sul ? .18 : .25) * c.k, apertura + lato * dx) - apertura)
  if (rigido) su *= .86
  c.inBallo = i
  c.passo(i, h.x + co * dx + si * dz, h.z - si * dx + co * dz, h.g, durata, su)
}

// Nel saluto alla persona che si avvicina la guida del ginocchio passa
// al riposo lungo mezzo battito. Il piede resta dov'è finché non fa un passo.
export function raccordaBallo(c,dt) {
  const danza = c.gambeBallo && c.fermi
  c.gambeBallo = false
  if (c.seduta || c.siede || c.cade || c.crollo) { c.quotaBallo = 0; return 0 }
  const u = c.quotaBallo = Math.max(0, Math.min(1, (c.quotaBallo || 0) + (danza ? 2 : -2)*dt/battito))
  const peso = u*u*(3-2*u)
  if (c.va || !peso) return peso
  // La punta si stacca dopo il tallone, che torna giù per primo. La leva
  // viene dal modello di scarpa e tiene conto della piega del cuoio.
  for (const f of c.piedi) {
    if (f.t >= 1 || !f.punta) continue
    const a = f.punta * (c.calzata.rigida ? .35 : 1)
    const spazio = Math.max(0, f.y - Math.max(f.y0, f.y1))
    const leva = Math.abs(levaSuola(c, a)) * c.k
    const corsa = leva * a * Math.PI / 180
    f.punta += (a * spazio / Math.sqrt(spazio*spazio + corsa*corsa) - f.punta) * peso
  }
  return peso
}

// Guida del ginocchio per Posa.piede. Il piede resta inchiodato anche quando
// il bacino gira. Si apre il femore attorno alla congiungente anca-caviglia,
// portando il ginocchio sul secondo dito senza cambiare la lunghezza della gamba.
export function ginocchioBallo(c, f, coscia, x, y, z, a, b, peso) {
  const P = c.posa, j = 3*coscia, h = P.L.caviglia, r = b*Math.PI/180
  const dx = x + h*Math.sin(r)*Math.sin(a) - P.P[j]
  const dy = y + h*Math.cos(r) - P.P[j+1]
  const dz = z + h*Math.sin(r)*Math.cos(a) - P.P[j+2]
  if (dy >= -.12) { f.gx = .08*f.s; f.gz = 1; return }
  const d2 = dx*dx + dy*dy + dz*dz
  const l = P.L.coscia, t = P.L.stinco
  const u = .5 + (l*l-t*t)/(2*d2)
  const altezza = Math.sqrt(Math.max(.005,l*l - u*u*d2))
  // L'asse della suola in scarpe-gente è aperto di .25 radianti, a
  // fronte di .28 nel piede del rig. La proiezione vale per entrambi i lati.
  const g = a - .03*f.s, si = Math.sin(g), co = Math.cos(g)
  const lato = dx*co - dz*si, avanti = dx*si + dz*co
  const piano = Math.sqrt(dy*dy + avanti*avanti)
  // Vicino all'estensione completa, lascia un margine alla rotazione dell'anca.
  const scala = Math.sqrt(d2)/piano
  const quota = (1-u)*lato*scala
  const s = Math.max(-.62,Math.min(.62,quota*altezza/(altezza*altezza+.003)))
  const fronte = Math.sqrt(1-s*s)/piano, fuori = s*scala
  // Posa.piede introduce da sé .15 in alto e .8*sin(a) in direzione
  // del piede. Ricava una guida equivalente nello stesso piano di flessione.
  const k = (.15-avanti*fronte)/dy
  f.gx = (1-peso)*.08*f.s + peso*(-dy*fronte*si + co*fuori + k*dx - .8*Math.sin(a))
  f.gz = (1-peso) + peso*(-dy*fronte*co - si*fuori + k*dz)
}
