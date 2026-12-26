// Cappuccio aperto e abbassato sulle spalle. Si taglia una volta e si
// cuce come il vecchio pezzo del guardaroba, inclusi il vento e la molla
// della cella 217. Coordinate di riposo della gente, +z verso il petto.
import { Vector3 } from 'three'
import { Nastri } from './capelli.js'

const S = (a,b,x) => {
  const t = Math.max(0, Math.min(1, (x-a)/(b-a)))
  return t*t*(3-2*t)
}
const campana = x => Math.exp(-x*x)

// Sezione di stoffa al centro del dorso, raggio e altezza in mm.
// La fodera scende nel cavo, poi risale intorno al cordone. I due
// risvolti più bassi raccolgono la stoffa sopra la punta della sacca.
const sezione = [
  [91,1494], [94,1520], [101,1529], [110,1523],
  [126,1483], [136,1488], [146,1529], [151,1540],
  [159,1547], [168,1548], [175,1543], [178,1535],
  [178,1525], [175,1521], [172,1519], [173,1516],
  [177,1514], [176,1511], [172,1509], [174,1504],
  [179,1493], [177,1473], [167,1456], [159,1451],
  [171,1446], [176,1433], [173,1415], [162,1398],
  [146,1366], [134,1353], [118,1352], [107,1363],
  [103,1399], [96,1452]
]
const colonne = [0,.013,.043,.09,.15,.207,.235,.256,.276,.317,.37,.45,.54,.63,.72,.81,.9,.97]
const media = [0,2,4,6,8,10,12,14,19,20,22,23,25,27,29,30,32]

// u percorre la scollatura. La sacca si assottiglia ai lati finché
// entra nella cucitura della giacca, appena oltre le clavicole.
function sagoma(u,k,piuma) {
  const a = Math.abs(u), fianco = S(.13,.74,a), punta = S(.69,1,a)
  const [r,h] = sezione[k], sotto = S(1510,1350,h)
  const schiena = 1-S(.18,.67,a)
  const t = 2.36*u + schiena*.025*Math.sin(k*.42+.6)
  const volume = 1 - .27*fianco - .47*punta
  const collo = 130 + 8*fianco - 35*punta
  let rho = collo + (r-130)*volume
  let y = 1494 + (h-1494)*((1 - .28*fianco)*(1 - .77*punta))
  y += 14*fianco - 39*punta + 47*sotto*S(.04,.44,a)*(1-punta)
  // Il piumino ha più aria nel canalino e fra le
  // due pareti e una trapunta che stringe la sacca, non la fodera.
  if (piuma) {
    const alto = S(1480,1540,h)
    rho += (13 + .19*(r-130) + 4*alto - 3*campana((k-23)/.8))*(1-punta)
    y += (5 + 6*alto - 11*sotto)*(1-punta)
  }
  // Il bordo cede al centro, il taglio dei due fianchi non è speculare.
  const onda = Math.sin(9*u+.58) + .4*Math.sin(16*u-.4)
  const libero = (1-punta) * S(105,165,r)
  y += libero*(5*onda - 9*campana((u-.04)/.21) + 3*Math.sin(19*u+.08*k))
  const faccia = S(1510,1470,h)*S(1350,1410,h)*S(108,150,r)*(1-punta)
  const obliqua = u + .002*(k-22)
  rho += libero*(3.3*onda + faccia*(5*schiena - 6*campana((Math.abs(obliqua)-.26)/.044) + 3*Math.sin(24*u+.38*k)))
  y += faccia*(7*Math.sin(8*u-.4) - 5*Math.cos(4*u+.28*k))
  // Impuntura centrale e pieghe oblique sui due teli.
  const panneau = S(8,13,k)*(1-S(29,32,k))*schiena
  rho -= panneau*(3.1*campana(u/.009) + 4.5*campana((a-.256)/.017))
  rho += faccia*(4*campana((obliqua+.143)/.067)-4.5*campana((obliqua-.10)/.051)) * Math.cos(k*.63)
  y += (1-punta)*libero*((1.7+3.4*faccia)*Math.sin(14*u+.2) + (0.5+3*faccia)*Math.sin(27*u+1.6)) + sotto*schiena*5*Math.cos(u*14)
  // Alle estremità il risvolto inferiore rientra sotto la spalla.
  rho -= 13*S(.51,.81,a)*S(17,25,k)*(1-S(30,34,k))
  // Alla nuca la cucitura entra nella giacca anche in controtorsione.
  rho -= 22 * schiena * (k<=2 ? 1-S(0,2,k) : S(30,33,k))
  y -= 18*(1-S(2,5,k))*(1-punta)
  return [rho*Math.sin(t), y, -22 - rho*Math.cos(t)]
}

function taglia(I, livello, piuma) {
  const n = livello ? 18 : 34, anello = livello ? media : sezione.map((_,k)=>k)
  const m = anello.length, g = new Nastri()
  function punto(p,u,k) {
    const [x,y,z] = p.map(v=>v*.001)
    g.P.push(x,y,z)
    g.N.push(0,0,0)
    // La fodera e la bordatura riprendono la seconda tinta del capo.
    g.T.push(k <= 6 || (k >= 15 && k <= 16) ? 1 : 0)
    g.U.push(.25+.196*u,.036+.17*(y-1.315)/.27)
    // La base resta alla schiena. La scollatura accompagna il collo,
    // ma alzare una spalla deve muovere solo la tela cucita su quel lato.
    const lato = S(.058,.162,Math.abs(x)) * S(1.40,1.505,y) * (1-S(.078,.178,-z))
    const spalla = Math.round(255*.43*lato)
    const collo = Math.round(255*.30*S(1.426,1.546,y)*(1-.68*lato))
    g.O.push(I.Spine2,I.Neck,x>0?I.L_Clavicle:I.R_Clavicle,0)
    g.W.push(255-collo-spalla,collo,spalla,0)
  }
  for (let i=0; i<=n; i++) {
    const u = livello ? 1.94*(i/n-.5) : Math.sign(i-n/2)*colonne[Math.abs(i-n/2)]
    for (const k of anello) punto(sagoma(u,k,piuma),u,k)
  }
  for (let i=0; i<n; i++) for (let k=0; k<m; k++) {
    const a=i*m+k, b=i*m+(k+1)%m
    g.I.push(a,a+m,b,b,a+m,b+m)
  }
  // Chiudi le due estremità sotto il giromanica, senza bordi aperti.
  for (const s of [-1,1]) {
    const j = g.P.length/3, base = s<0 ? 0 : n*m
    punto([s*69,1468,51],s,0)
    for (let k=0;k<m;k++) {
      const a=base+k, b=base+(k+1)%m
      if (s<0) g.I.push(j,a,b)
      else g.I.push(j,b,a)
    }
  }
  const a=new Vector3(), b=new Vector3(), c=new Vector3()
  for (let i=0; i<g.I.length; i+=3) {
    a.fromArray(g.P,3*g.I[i])
    b.fromArray(g.P,3*g.I[i+1]).sub(a)
    c.fromArray(g.P,3*g.I[i+2]).sub(a)
    b.cross(c).normalize()
    for (let j=i; j<i+3; j++) {
      const k=3*g.I[j]
      g.N[k]+=b.x
      g.N[k+1]+=b.y
      g.N[k+2]+=b.z
    }
  }
  for (let k=0; k<g.N.length; k+=3) a.fromArray(g.N,k).normalize().toArray(g.N,k)
  return g.pezzo(7)
}

export function cappucciGiacca(indice) {
  return [0,1].map(l => {
    const guscio = taglia(indice,l,false)
    guscio.trapunta = taglia(indice,l,true)
    return guscio
  })
}
