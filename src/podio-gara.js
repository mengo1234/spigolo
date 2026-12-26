// Tre casse di larice sul pendio. Nel riferimento del podio si guarda verso
// le premiazioni da −z. Il telo ha due facce con la stessa piega al vento.
const { PI, sin, cos, abs } = Math
const POSTI = [['1', 0, .78], ['2', .92, .54], ['3', -.92, .38]]
const LEGNO = ['#805d46', '#8e6d51', '#79563f', '#85634d', '#916f55']
const FERRO = '#64717b', ZINCO = '#a8afb4', GOMMA = '#252b32'
const LATO = [-1, 1]
const targa = h => Math.min(.42, h - .06)

// La maglia dell'arrivo ha già il suo giro. La seconda rotazione è quella
// del solo podio. Il banco vuole le coordinate della prima per leggere la neve.
function appoggio(B, x, z, giro) {
  const c = cos(giro), s = sin(giro)
  const neve = (a, b) => B.suolo(x + a*c + b*s, z - a*s + b*c)
  const centro = neve(0, 0)
  let y = centro - .04
  for (const [, a, h] of POSTI) {
    // Conserva l'incasso sui piani. In traverso, quando la neve coprirebbe
    // un numero, compensa dal basso e lascia i tre ripiani orizzontali.
    for (const l of LATO) {
      const terra = neve(a + l*.22, -.42)
      const margine = Math.max(-.01, Math.min(.038, terra - centro - .01))
      y = Math.max(y, terra + margine - (h - targa(h)) / 2)
      for (const f of LATO) y = Math.max(y, neve(a + l*.46, f*.41) - h + .065)
    }
  }
  return { y, quota: (a, b) => neve(a, b) - y }
}

function scatola(B, a, h, fondo) {
  B.con('#806049', 'legno', .1).scatola([.9, h - fondo, .8], [a, (h + fondo) / 2, 0], null, .012)
}

function cassa(B, a, h, quota, n) {
  const piedi = []
  for (const l of LATO) for (const f of LATO) {
    const x = a + l*.382, z = f*.332
    piedi.push([x, quota(x,z), z])
  }
  const fondo = Math.min(-.20, ...piedi.map(p => p[1] - .12))
  if (B.grado < 2) { scatola(B, a, h, fondo); return }

  // Zoccolo rivestito sul lato a valle. Le gambe scendono nella neve
  // ciascuna alla propria profondità. Il telaio superiore resta in bolla.
  B.con('#443125', 'legno').scatola([.836, .018 - fondo, .73], [a, (.018 + fondo)/2, 0], null, .007)
  for (const [x, q, z] of piedi) {
    if (q > .045) continue
    const base = q - .095
    B.con('#5e442f', 'legno').scatola([.104, .012 - base, .104], [x, (.012 + base)/2, z], null, .006)
  }
  for (const f of LATO) {
    const q0 = quota(a - .31, f*.37), q1 = quota(a + .31, f*.37)
    if (Math.min(q0,q1) > -.17) continue
    const l = q0 < q1 ? -1 : 1, bas = Math.min(q0,q1)
    const ang = Math.atan2(-.04 - bas, .68)
    B.con('#705136', 'legno').scatola([Math.hypot(.68, -.04 - bas) + .045, .081, .033],
      [a, (bas - .04)/2, f*.376], [0, 0, -l*ang], .004)
  }
  B.con('#4a3428', 'legno').scatola([.9, .063, .798], [a, .011, 0], null, .006)
  B.con('#3f2a22', 'legno').scatola([.85, h - .07, .752], [a, h/2, 0], null, .005)
  const ranghi = Math.round((h - .08) / .123), passo = (h - .08) / ranghi
  for (let k = 0; k < ranghi; k++) {
    const y = .041 + (k + .5)*passo
    for (const l of LATO) {
      B.con(LEGNO[(k + n*2 + l) % LEGNO.length], 'legno', .08)
      B.scatola([.897, passo - .003, .032], [a, y, l*.384], null, .004)
      B.scatola([.035, passo - .003, .735], [a + l*.4325, y, 0], null, .004)
    }
  }
  // Piano di appoggio e cantonali piegati, bloccati dalle viti originali.
  B.con('#a18161', 'legno', .13).scatola([.91, .043, .809], [a, h - .0215, 0], null, .005)
  for (const l of LATO) {
    B.con(FERRO, 'zinco', .08)
    B.scatola([.092, h - .09, .005], [a + l*.405, h/2, -.401], null, .002)
    B.scatola([.005, h - .09, .068], [a + l*.45, h/2, -.367], null, .002)
    for (const y of [h - .08, .12]) B.bullone(a + l*.38, y, -.4035, .012, [0, PI, 0])
  }
}

function tappeto(B, a, h, n) {
  B.con('#8e1f1b', 'tessuto', .35).scatola([.92, .02, .82], [a, h + .008, 0], null, .008)
  if (B.grado < 2) return
  // Bordatura cucita e tracce di neve solo verso il fondale, fuori dai piedi.
  const bordo = [[-.44,-.398],[.44,-.398],[.449,-.39],[.449,.39],[.44,.398],[-.44,.398],[-.449,.39],[-.449,-.39],[-.44,-.398]]
  B.con('#c1533b', 'tessuto', .23).tubo(bordo.map(([x,z]) => [a+x, h+.017, z]), .004, 5, { tappi: false })
  for (const l of LATO) {
    B.con('#edf3f9', 'neve').griglia(10, 4, (u, v) => {
      const k = .64 + .28*sin(n + l*6*u) + .09*cos(23*u + n)
      const x = a + .253*l + .325*(u-.5), z = .374 + (v-.5)*.069*k
      return [x, h + .015 + .022*k*sin(v*PI)*sin(u*PI), z]
    }, { rovescia: true, metri: [.325,.07] })
  }
}

function numero(B, a, h, zona, tinta) {
  const H = targa(h)
  if (B.grado > 0) B.con('#44382f', 'vernice').scatola([.443,H+.022,.014],[a,h/2,-.405], null, .005)
  B.con('#ffffff', 'legno', .1).scatola([.42,H,.02], [a,h/2,-.408], [0,PI,0], .004, { davanti: zona })
  if (B.grado < 2) return
  for (const lato of LATO) {
    B.con(tinta, 'alluminio').scatola([.006,H-.007,.008],[a+lato*.212,h/2,-.413], null, .002)
    for (const s of LATO) {
      const x = a + lato*.19, y = h/2 + s*(H/2 - .019)
      B.con('#626367', 'zinco').tornio([[.008,0],[.007,.003],[0,.004]], 6, [x,y,-.418], [-PI/2])
    }
  }
}

function* gradini(B, quota, stampa) {
  for (const [n, a, h] of POSTI) {
    cassa(B, a, h, quota, +n)
    tappeto(B, a, h, +n)
    const tinta = { 1: '#d9a21c', 2: '#aab1b6', 3: '#a8693a' }[n]
    numero(B, a, h, stampa(n, tinta), tinta)
    yield
  }
}

// La piastra segue la neve, il montante resta verticale. Il perno sporge
// dalle due orecchie e il puntone arriva al suo asse, anche sul pendio.
function piede(B, quota, x, z, obliquo) {
  const y = quota(x,z)
  if (!B.grado) return y
  const dx = (quota(x+.09,z) - quota(x-.09,z)) / .18
  const dz = (quota(x,z+.09) - quota(x,z-.09)) / .18
  const angoli = [-Math.atan(dz), 0, Math.atan2(dx, Math.hypot(1,dz))]
  B.con(FERRO, 'zinco', .28).scatola([.21,.044,.23], [x,y,z], angoli, .006)
  if (B.grado === 2) {
    for (const l of LATO) {
      const a = x + l*.067, b = z - .063
      B.con(ZINCO, 'zinco').tubo([[a,y-.11,b],[a,quota(a,b)+.041,b]], .009, 6)
    }
    if (obliquo) {
      for (const l of LATO) B.con(FERRO, 'zinco').scatola([.012,.108,.07],[x+l*.025,y+.039,z],null,.004)
      B.con(ZINCO, 'alluminio').tubo([[x-.043,y+.062,z],[x+.043,y+.062,z]], .012, 8)
    } else {
      B.con(ZINCO, 'zinco').tornio([[.056,-.004],[.056,.03],[.033,.048],[.032,.13],[.019,.13]], 10, [x,y,z])
    }
  }
  return y
}

function* telaio(B, quota) {
  for (const i of [-1, 0, 1]) {
    const a = i * 1.75, y = piede(B,quota,a,.85,false), b = piede(B,quota,a,1.75,true)
    B.con('#b4babf', 'alluminio', .3)
    B.tubo([[a, y - .125, .85], [a, 2.5, .85]], .022, 8)
    B.tubo([[a, 1.7, .86], [a, b + (B.grado === 2 ? .062 : -.026), 1.75]], .018, 7)
    if (B.grado === 2) {
      for (const h of [1.7, 2.48]) {
        B.con(FERRO, 'zinco').tornio([[.021,-.035],[.031,-.032],[.031,.031],[.021,.034]], 10, [a,h,.85])
      }
      B.con(GOMMA, 'gomma').tubo([[a,2.50,.85],[a,2.53,.85]], .028, 10)
      B.con(ZINCO, 'zinco').tubo([[a-.04,1.69,.874],[a+.04,1.69,.874]], .009, 7)
    }
    yield
  }
  B.con('#b4babf', 'alluminio', .3).tubo([[-1.78,2.48,.85],[1.78,2.48,.85]], .022, 8)
}

const Z = .762
function* tela(B, zona) {
  const G = B.grado
  const bordo = (x,y) => Math.min(1, Math.max(0, (1.72-abs(x)) * 5), Math.max(0, Math.min(y-.34, 2.42-y)*5))
  const vento = (x,y) => [0, 0, .02*cos(x*.8)*bordo(x,y), x*.1]
  // La piega è la stessa per i due lati. La tela rimane davanti al tubo
  // centrale anche alla massima escursione e si ferma dove è legata.
  for (const f of LATO) {
    B.con(f < 0 ? '#ffffff' : '#d5d3cb', 'pvc', .1, { vento })
    B.griglia(G > 1 ? 24 : 5, G > 1 ? 14 : 3, (u,v) => {
      const x = (.5-u) * 3.44, y = .34 + v*2.08, s = 1-u
      const k = sin(v*PI) * bordo(x,y)
      const pancia = .02 * k * sin(s*13) * (.3 + (2*u-1)**2)
      const piega = G > 1 ? .008*k*sin(s*45+v*5)*(.5+abs(u-.5)) : 0
      return [x, y, Z + f*.004 + pancia + piega]
    }, { zona: f < 0 ? zona : null, metri: [3.44,2.08], rovescia: f > 0 })
    yield
  }
  if (!G) return
  // Bordatura termossaldata e fettucce al telaio. Le estremità dei lacci
  // attraversano gli occhielli e si chiudono dietro i tubi da 44 mm.
  for (const l of LATO) {
    B.con('#c9c7bc','pvc',.12)
    B.scatola([.024,2.122,.016],[l*1.729,1.38,Z],null,.003)
    B.scatola([3.44,.024,.016],[0,1.38+l*1.049,Z],null,.003)
  }
  if (G < 2) return
  const laccio = (x, y, dx, dy) => {
    B.con('#474d53','zinco').disco(.010,[x,y,Z-.009],[0,PI,0],null,8)
    B.con(ZINCO,'zinco').anello(.009,.0028,[x,y,Z-.009],null,8,4)
    const l = Math.sign(dx), r = .0285, svolta = []
    for (let k = 0; k <= 6; k++) {
      const t = -PI/8 + k*PI*1.25/6
      svolta.push([x + dx + l*r*cos(t), y + dy + (dy ? r*cos(t) : 0), .85 + r*sin(t)])
    }
    const capo = [x, y, Z + .016]
    B.con('#465562','corda').tubo([capo,[x,y,Z-.015],[x+dx+l*r,y+dy+(dy ? r : 0),Z-.017],
      ...svolta,capo], .004, 4, { tappi: false })
  }
  for (const l of LATO) {
    for (let k = 0; k < 5; k++) laccio(l*1.729, .373 + k*.502, l*.021, 0)
    yield
  }
  for (const l of LATO) for (let k = 0; k < 3; k++) laccio(l*(.27 + .535*k), 2.429, 0, .051)
  yield
}

export function* podioLegno(B, x, z, giro, stampa, fondale) {
  const { y, quota } = appoggio(B, x, z, giro)
  yield* B.dentro([x,y,z], [0,giro,0], function* () {
    yield* gradini(B, quota, stampa)
    // Se il bordo a monte arriverebbe sotto la neve, fai scorrere solo
    // il fondale sui montanti. L'intera stampa conserva le proporzioni.
    const extra = Math.max(0, ...[-1.75, 0, 1.75].map(a => quota(a, Z) - .30))
    yield* B.dentro([0,extra,0], [], function* () {
      yield* telaio(B, (a,b) => quota(a,b) - extra)
      yield* tela(B, fondale())
    })
  })
  const c = cos(giro), s = sin(giro)
  for (const [a,b] of [[-1.4,-.3],[1.4,-.3],[0,-.5],[-1.75,.85],[1.75,.85]]) {
    B.cumulo(x + a*c + b*s, z - a*s + b*c, .5, .1, 0)
  }
}
