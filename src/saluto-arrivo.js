// L'attenzione è legata all'arrivo. Il saluto della gara di ballo può invece
// cominciare mentre la persona sta ancora ringraziando un altro ospite.
import { AZIONI, B, liscio, tieni } from './movimenti.js'
import { saluto } from './saluto-rifugio.js'

const riposo = {}
const gradi = 180 / Math.PI
const limita = (a, max) => Math.min(max, Math.max(-max, a))
const angolo = a => Math.atan2(Math.sin(a), Math.cos(a))

function inMano(p) {
  let mani = 0
  for (const q of p.cose) if (!q.via && !q.persa && !q.sfusa) {
    if (q.lato === 'L') mani |= 1
    if (q.lato === 'R') mani |= 2
  }
  return mani
}

export function invita(p, ora) {
  const g = p.gruppo
  // Gli altri si accorgono del nuovo arrivato dopo il primo cenno.
  if (p.saluta > 0 || ora - (g.ultimoSaluto ?? -99) < .16) return
  p.saluta = 3.2 + (p.seme % 5) * .5
  p.riposoSaluto = 26 + p.seme % 13
  g.accolti++
  g.ultimoSaluto = ora
  p.m.saluto = p.m.bicchiere >= 0 && !p.senzaVetro ? 'offre' :
    g.musica && p.seme % 5 === 0 && !inMano(p) ? 'acclama' : 'saluta'
}

// Il bacino segue lo sguardo. Limiti in radianti/s e radianti/s², anche
// al rientro. Sul retro non si cambia verso per un centimetro di scarto.
function volta(c, q, errore, dt) {
  const velocita = limita(errore * 3.9, 2.45 + .32 * c.energia)
  q.w += limita(velocita - q.w, 10.5 * dt)
  c.giro += q.w * dt
}

export function tornaAlPosto(p, dt) {
  const { corpo: c, d, benvenuto: q } = p
  if (d.via || d.sul) return
  const balla = d.fa === 'balla', meta = balla ? c.giroVoluto : p.m.meta ? p.m.meta.giro : (d.giro ?? 0) + (p.mente?.giraPosto ?? 0)
  if (meta === undefined) { if (q) p.benvenuto = null; return }
  const errore = angolo(meta - c.giro)
  if (q) {
    volta(c, q, errore, dt)
    if (Math.abs(errore) < .02 && Math.abs(q.w) < .1) p.benvenuto = null
  } else c.giro += errore * Math.min(1, dt * (balla ? 5 : 2.5))
}

function inizio(p) {
  const { corpo: c, m } = p, mani = inMano(p)
  const sinistra = mani === 2 || (!mani && p.seme % 7 < 2)
  const bicchiere = !p.senzaVetro && m.bicchiere >= 0 && (mani & 1 << m.bicchiere)
  const fa = bicchiere ? 'offre' : mani === 3 ? 'annuisce' : mani ? 'saluta' :
    m.saluto === 'acclama' ? 'acclama' : 'saluta'
  // Una nuova festa non riprende a metà l'ultima oscillazione.
  if (c.cenno) c.cenno.ultimo = -Infinity
  return p.benvenuto = {
    fa, bicchiere: m.bicchiere, mano: sinistra ? 0 : 1, richiesta: m.saluto,
    tempo: 0, gesto: null, resta: p.saluta, w: p.benvenuto?.w ?? 0,
    sguardo: 0, lato: 0, attesa: .045 + .017 * c.s
  }
}

// Spalla, gomito e mano sono nello spazio locale del gruppo.
function spazio(p, eroe, mano) {
  const c = p.corpo, g = p.gruppo, s = Math.sin(c.giro), a = Math.cos(c.giro)
  const lato = (mano ? -1 : 1) * .43 * c.k
  const x = c.x + a*lato + s*.28*c.k, z = c.z - s*lato + a*.28*c.k
  if (Math.hypot(eroe.x-x, eroe.z-z) < .44) return false
  for (const altro of g.gente ?? []) {
    const b = altro.corpo
    if (altro !== p && !altro.d.assente && Math.abs(c.y-b.y) < 1 && Math.hypot(b.x-x, b.z-z) < .48) return false
  }
  const m = g.G?.matrixWorld?.elements, mondo = g.mondo_
  if (m && mondo) {
    const X = m[0]*x + m[8]*z + m[12], Z = m[2]*x + m[10]*z + m[14]
    if (mondo.urto?.(X,Z) || mondo.paese?.muro?.(X,Z)) return false
  }
  return true
}

function scegliMano(p, q, eroe) {
  const mani = inMano(p)
  if (q.fa === 'offre') {
    if (!spazio(p, eroe, q.bicchiere)) q.fa = 'annuisce'
    return
  }
  const sx = !(mani & 1) && spazio(p, eroe, 0)
  const dx = !(mani & 2) && spazio(p, eroe, 1)
  if (sx && dx) return
  q.fa = sx || dx ? 'saluta' : 'annuisce'
  q.mano = sx ? 0 : 1
}

function braccia(p, q, u, distanza) {
  const c = p.corpo, T = c.T
  if (q.fa === 'offre' && !p.senzaVetro && p.m.bicchiere === q.bicchiere) {
    AZIONI.accoglie(c, p.t, q)
    const b = q.bicchiere, o = b ? B.R : B.L, s = b ? -1 : 1
    const alza = liscio(0, .66, u) * liscio(0, .58, p.saluta)
    // Se il giocatore si avvicina al bicchiere, lo si ritira verso il petto.
    const tende = alza * liscio(.42, 1.14, distanza)
    tieni(c, b, s * (.237 - .13 * tende), 1.13 + alza * (T[o+1] - 1.13),
      .245 + tende * (T[o+2] - .245), 4 * alza * Math.sin(p.t * 1.7))
    T[B.sx] = 8 * tende
  } else if (q.fa === 'acclama') {
    AZIONI.accoglie(c, p.t + c.s, q)
    const alza = liscio(0, .66, u) * liscio(0, .74, p.saluta)
    for (let i = 0; i < 2; i++) {
      const o = i ? B.R : B.L, s = i ? -1 : 1
      const k = i === q.mano ? alza : alza * liscio(.08, .68, u)
      const arco = k * (1 - k)
      c.mano(i, s * .262 * (1-k) + T[o] * k + s * .35 * arco,
        .905 + (T[o+1] - .905) * k, .06 + (T[o+2] - .06) * k + .84 * arco)
      c.gomito(i, s * (.35 + .65*k), -.25 + .35*k, -1 + .8*k)
      c.palmo(i, s * (.04 + .11*k), 2*k-1, .22 - .1*k + 2.4*arco, -s * (1-.8*k), .1*k, 1.15*k-.15)
      T[i ? B.spR : B.spL] *= k
      T[i ? B.ditaR : B.ditaL] *= k
    }
  } else {
    if (p.d.fa === 'fuma') AZIONI.fuma(c, p.t, p.m)
    else AZIONI.sta(c, p.t, riposo)
    if (q.fa === 'saluta' && q.gesto !== null) saluto(c, u, B, q.mano, q.finestra)
  }
}

export function accogli(p, dt, eroe) {
  const c = p.corpo, T = c.T
  let q = p.benvenuto
  if (!q || q.richiesta !== p.m.saluto || p.saluta > q.resta + .05 || c.nuovo) q = inizio(p)
  else q.tempo += dt
  q.resta = p.saluta
  const dx = eroe.x - c.x, dz = eroe.z - c.z, d = Math.hypot(dx, dz)
  let a = d < .14 ? 0 : angolo(Math.atan2(dx, dz) - c.giro)
  if (Math.abs(a) > 2.92 && q.lato && Math.sign(a) !== q.lato) a += 2 * Math.PI * q.lato
  if (Math.abs(a) > .3) q.lato = Math.sign(a)
  const t = q.tempo - q.attesa
  const segue = liscio(0, .12, t) * liscio(0, .42, p.saluta)
  volta(c, q, a * liscio(.12, .45, t) * liscio(.18, .56, d), dt)
  if (q.gesto === null && t >= .13 && Math.abs(a) < 1.23 && p.saluta >= 1.8) {
    scegliMano(p, q, eroe)
    q.gesto = q.tempo
    q.finestra = p.saluta
  }
  const u = q.gesto === null ? 0 : q.tempo - q.gesto
  // Se qualcuno passa davanti, chiude il gesto dalla posizione corrente.
  // Non cambia braccio a metà saluto.
  if (q.gesto !== null && q.fa !== 'annuisce' && !q.ritiro) {
    const mano = q.fa === 'offre' ? q.bicchiere : q.mano
    if (d > 6.5 || Math.abs(a) > 1.85 || !spazio(p, eroe, mano) ||
        (q.fa === 'acclama' && !spazio(p, eroe, 1-mano))) q.ritiro = c.X.slice()
  }
  if (q.ritiro) {
    q.rientro = Math.min(1, (q.rientro ?? 0) + dt / .62)
    const k = liscio(0, 1, q.rientro)
    if (q.fa === 'offre') braccia(p, q, 0, d)
    else if (p.d.fa === 'fuma') AZIONI.fuma(c, p.t, p.m)
    else AZIONI.sta(c, p.t, riposo)
    for (let i = B.L; i <= B.spR; i++) T[i] += (q.ritiro[i] - T[i]) * (1-k)
  } else braccia(p, q, u, d)

  // Lo sguardo anticipa il mento. Un bersaglio virtuale limitato al campo
  // visivo evita il salto quando il giocatore oltrepassa i 115 gradi.
  q.sguardo += limita(limita(a, 1.52) - q.sguardo, dt * 5.2)
  const testa = liscio(.055, .38, t) * liscio(0, .48, p.saluta)
  const yaw = q.sguardo + c.giro, r = Math.max(.45, d)
  T[B.sy] += 8 * q.sguardo * testa
  c.guarda(c.x + r * Math.sin(yaw), eroe.y, c.z + r * Math.cos(yaw), testa)
  T[B.gx] = limita(q.sguardo * gradi - T[B.ty] - T[B.sy], 24) * segue
  const cenno = liscio(.02, .25, u) * liscio(.63, .25, u)
  T[B.tx] += (4.8 + .35 * c.s) * cenno * testa
  T[B.tz] += (q.mano ? -1 : 1) * 3.9 * cenno
  T[B.sorriso] = .15 + segue * (.46 + .31 * c.energia)
  T[B.stupore] = segue * (.13 + .46 * cenno)
  T[B.bocca] = segue * (.04 + (.24 + .15 * Math.sin(u * 11)) * liscio(1.14, .54, u))
}
