// Le due slitte di arredo-pista. Il terreno passa a quota 20 mm, le lame
// entrano di qualche millimetro nel manto. +z guarda la punta dello slittino.
const { PI, sin, cos, abs } = Math
const lati = [-1, 1]
const fila = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const indice = (a, u) => a[Math.round(u * (a.length - 1))]
const interpola = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const aperto = { tappi: false }

// Lo scafo si stringe e sale alle estremità. Fondo piatto al centro per
// le tre lame, labbro verticale in alto e parete interna a 12 mm.
function scafo(u, z, d = 0) {
  const punta = Math.max(0, (abs(z) - .672) / .378), su = punta ** 2
  const w = .28 - .13 * punta ** 1.6, a = (u - .5) * PI
  return [sin(a) * (w - d), .035 + .225 * su + d + (.26 - .13 * su - d) * (1 - cos(a)) ** 1.55, z]
}

function vasca(B, tinta, scudo) {
  const g = B.grado, n = [6, 10, 14][g]
  // Pochi anelli nel tratto rettilineo, passo fitto sulle curve.
  const estremi = fila([3,5,8][g], t => .672 + .378 * t)
  const zs = [...estremi.map(z => -z).reverse(), ...estremi]
  for (const d of [0, .012]) {
    B.con(d ? '#8f3414' : tinta, 'pvc', d ? .2 : .4)
      .griglia(n, zs.length - 1, (u, v) => scafo(u, indice(zs, v), d),
        { rovescia: !!d, uv: (u, v) => [.88 * u, indice(zs, v)] })
  }
  B.con('#2a2d30', 'gomma', .3)
  for (const u of [0, 1]) {
    B.tubo(zs.map(z => scafo(u, z, .005)), .015, 8)
    B.tubo(fila(n, v => scafo(v, u ? 1.05 : -1.05, .005)), .015, 8)
  }
  // Il segno resta aderente anche quando il numero delle facce cambia.
  for (const l of lati) B.con('#ffffff', 'pvc').griglia(g ? 2 : 1, g ? 4 : 2, (u,v) => {
    const z = .21 + l * (.5 - u) * .13, t = (.5 + l * (.342 + v * .111)) * n
    const i = Math.floor(t)
    const p = interpola(scafo(i / n, z), scafo((i + 1) / n, z), t - i)
    return [p[0] + l * .002, p[1] - .001, z]
  }, { zona: scudo, metri: [.13,.13] })

  // Tre guide a sezione trapezia. La nervatura risale assieme alla carena.
  const sezione = [-.014, -.009, .009, .014]
  const zLame = zs.filter(z => abs(z) <= .96)
  // Interpolazione sulla faccia effettiva del grado in uso. Il profilo
  // continuo passerebbe più in basso nelle sezioni con pochi segmenti.
  function quota(x,z) {
    const u = .5 + Math.asin(x / scafo(1,z)[0]) / PI
    const i = Math.floor(u*n)
    const a = scafo(i/n,z), b = scafo((i+1)/n,z)
    return a[1] + (b[1]-a[1]) * (x-a[0]) / (b[0]-a[0])
  }
  for (const x of [-.108, 0, .108]) {
    const lama = (u, v) => {
      const X = x + indice(sezione, u), z = indice(zLame, v)
      // Alla punta il ferro rientra nella vetroresina, senza superare
      // il fondo interno. Nel tratto piano le tre lame sono complanari.
      const rialzo = Math.max(0, (abs(z) - .78) / (zLame.at(-1) - .78))
      const y = scafo(.5,z)[1] - .021, pelle = quota(X,z)
      return [X, u === 0 || u === 1 ? pelle + .006 : y + (pelle + .003 - y) * rialzo, z]
    }
    B.con('#8b9297', 'alluminio').griglia(3, zLame.length - 1, lama, { uv: (u,v) => [.08 * u, indice(zLame, v)] })
  }
}

const legature = [-.55, 0, .55]
// Il telo si assesta contro il materassino. Tra le cinghie fa pancia,
// vicino alle cuciture le pieghe tirano di sbieco verso i punti di carico.
function coperta(a, z, spessore = 0) {
  const fine = Math.max(0, (abs(z) - .64) / .22) ** 2
  const distanza = Math.min(abs(z), abs(abs(z) - .55))
  const libero = 1 - Math.exp(-((Math.max(0, distanza - .026) / .082) ** 2))
  const x = sin(a), fase = z * 35 + x * 4 + sin(z * 11)
  const costa = .014 * Math.exp(-(((a + .2 + .08 * sin(z * 12)) / .18) ** 2))
  const piega = .011 * sin(fase) + .006 * cos(z * 55 - x * 7) + .006 * sin(a * 12 + z * 17) + costa
  const gonfio = .105 + libero * (.024 + .012 * sin(z * 13 + 1) + piega)
  const w = .242 - .092 * fine + libero * (.011 + x * .004 * sin(fase))
  return [x * (w + spessore), .262 - .018 * fine + cos(a) * (gonfio * (1 - .72 * fine) + spessore), z]
}

function imbottitura(B, n) {
  const g = B.grado
  const tratti = [-.86, -.55, 0, .55, .86], zs = []
  for (let i = 0; i < 4; i++) {
    const a = tratti[i], b = tratti[i+1], fine = i === 0 || i === 3
    if (i) zs.push(a)
    const passo = fine ? [2,4,8][g] : [3,6,12][g]
    for (let j = 0; j <= passo; j++) zs.push(a + (i ? .025 : 0) + (b - a - (fine ? .025 : .05)) * j / passo)
  }
  B.con('#2f5a49', 'tessuto', .55).griglia(n, zs.length - 1,
    (u,v) => coperta((u - .5) * PI, indice(zs, v)),
    { rovescia:true, uv:(u,v) => [.615 * u, indice(zs,v)] })
  // Il bordo dell'imbottitura torna verso il fondo sui quattro lati.
  const ripiega = (p,v) => [p[0] * (1 - .22*v), p[1] - .096*v, p[2]]
  for (const l of lati) {
    B.con('#264536', 'tessuto', .12)
      .griglia(n, 1, (u,v) => ripiega(coperta((u-.5) * PI, l*.86), v), { rovescia:l > 0, metri:[.32,.11] })
      .griglia(1, zs.length - 1, (u,v) => ripiega(coperta(l*PI/2, indice(zs,v)),u), { rovescia:l > 0, metri:[.12,1.72] })
    // Il risvolto della coperta chiude il vano sopra il fondo, dietro
    // il cordone della cucitura. Le due estremità sono arrotondate.
    B.con('#365b47','tessuto', .28).tubo([-.143,-.12,0,.12,.143].map(x => [x,.231,l*.892]),
      t => .059 - .019 * (2*t-1)**6, 10)
    if (g === 2) {
      B.con('#53745c', 'tessuto', .33)
        .tubo(zs.map(z => coperta(l*PI*5/16, z)), .0029, 4)
        .tubo(fila(n, u => coperta((u-.5)*PI, l*.86)), .0035, 5)
    }
  }
}

function legatura(B, n, z) {
  const g = B.grado
  // Stesso passo angolare della coperta per aderire senza attraversarla.
  const bordo = g === 2 ? [[.26,.315],[.278,.315],[.292,.31],[.298,.297],[.298,.271],[.293,.265],[.286,.27],[.286,.283]]
    : [[.274,.317],[.297,.302],[.294,.262]]
  const m = n * 3 / 4
  const nastro = (i, dz) => {
    if (i >= 0 && i <= m) return coperta((i - m/2) * PI/n, z + dz, .0045)
    const [x,y] = bordo[(i < 0 ? -i : i - m) - 1]
    return [i < 0 ? -x : x, y, z + dz]
  }
  B.con('#d8b321', 'tessuto', .2).griglia(m + 2 * bordo.length, 1, (u,v) =>
    nastro(Math.round(u * (m + 2 * bordo.length)) - bordo.length, (v-.5)*.05),
  { metri:[.82,.05], rovescia:true })
  if (!g) return
  // Il bordo ripiegato della fettuccia e la linguetta di sgancio.
  if (g === 2) for (const l of lati) B.con('#a07617', 'tessuto', .16).griglia(m + 2 * bordo.length, 1, (u,v) => {
    const i = Math.round(u * (m + 2 * bordo.length)) - bordo.length
    const p = nastro(i, l*.025)
    return [p[0] * (1 - .01*v), p[1] - .003*v, p[2]]
  }, { rovescia: l > 0, metri:[.82,.003] })
  B.qui(coperta(.18,z,.009), [0,0,-.08], () => {
    B.con('#272a2e','gomma').scatola([.087,.009,.062], [0,0,0], null, .003)
    B.con('#aeb4b8','alluminio').scatola([.058,.01,.071], [0,.007,0], null, .004)
    B.con('#b3261e','pvc').scatola([.026,.008,.036], [.009,.014,0], null, .003)
    if (g === 2) {
      B.con('#dadfdf','alluminio').tubo([[-.02,.013,-.034],[-.02,.013,.034]],.004,7)
      B.con('#d8b321','tessuto').scatola([.055,.004,.046],[-.06,.006,0],[0,0,.12],.001)
      B.con('#493f32','tessuto').scatola([.012,.011,.053],[-.066,.003,0],null,.002)
    }
  })
  for (const l of lati) {
    // Staffa rivettata alla fiancata, anello a D con la traversa
    // dentro l'asola della cinghia, non appeso nel vuoto.
    B.con('#727c82','zinco').scatola([.016,.046,.09],[l*.279,.233,z],[0,0,-l*.1],.004)
    B.con('#bcc3c5','zinco').tubo([[l*.283,.233,z-.032],[l*.292,.26,z-.032],
      [l*.292,.271,z-.027],[l*.292,.271,z+.027],[l*.292,.26,z+.032],[l*.283,.233,z+.032]], .0045, 6, aperto)
    if (g === 2) ribattino(B,l*.287,.23,z,l,.01)
  }
}

function stanga(B, l, e) {
  const g = B.grado, p = (x,y,z) => [l*x,y,e*z]
  B.con('#b9bfc4', 'alluminio', .3).tubo([p(.258,.268,.805),p(.251,.301,.89),
    p(.242,.418,1.15),p(.245,.52,1.43),p(.25,.62,1.75),p(.25,.631,1.805)], .015, 10, aperto)
  // Il manicotto segue il restringimento dello scafo. Due fascette
  // e i perni trasversali rimangono solidali con la stanga smontabile.
  const manicotto = z => p(.275-.12*(z-.66), .232+.25*(z-.66), z)
  B.con('#3a3e43','vernice',.2).tubo([manicotto(.65),manicotto(.826)], .022, 10)
  if (g === 2) {
    for (const z of [.688,.778]) {
      B.con('#808b8e', 'zinco').tubo([manicotto(z-.012),manicotto(z+.012)], .025, 9, aperto)
      const [x,y] = manicotto(z)
      ribattino(B,x+l*.024,y,e*z,l,.01)
    }
    B.con('#a6381a','pvc').tubo([manicotto(.818),manicotto(.838)], .023, 10)
  }
  const impugnatura = z => p(.25,.62+.2*(z-1.75),z)
  const profilo = g === 2 ? [[1.785,.019],[1.793,.025],[1.805,.025],[1.812,.021],
    [1.83,.020],[1.833,.022],[1.837,.020],[1.853,.022],[1.874,.020],[1.877,.022],[1.88,.020],
    [1.90,.022],[1.92,.020],[1.923,.022],[1.926,.020],[1.946,.021],[1.954,.026],[1.963,.026],[1.97,.018]]
    : [[1.785,.022],[1.96,.023],[1.97,.019]]
  B.con('#222528','gomma').tubo(profilo.map(([z]) => impugnatura(z)), u => indice(profilo,u)[1], 9)
  if (g === 2) {
    B.con('#c4481e','pvc').tubo([impugnatura(1.776),impugnatura(1.788)],.0195,10)
  }
}

export function* akjaSoccorso(B, tinta, scudo) {
  vasca(B, tinta, scudo)
  yield
  const n = B.grado === 2 ? 16 : 8
  imbottitura(B, n)
  yield
  for (const z of legature) {
    legatura(B, n, z)
    yield
  }
  for (const e of lati) {
    for (const l of lati) stanga(B, l, e)
    yield
  }
}

// Pattino dello slittino in lamellare. Profilo rettilineo dietro e quarto
// di ellisse davanti. Ferro, legno e filetti seguono la stessa normale.
const LEGNO = '#a87342'
function pattino(B, l) {
  const g = B.grado, n = [3,5,11][g]
  function punto(i, x, h) {
    if (!i) return [l*.2 + x, .046 + h, -.5]
    const t = (i-1)/n * PI/2, q = cos(t), s = sin(t)
    const k = h / Math.hypot(.34*q,.284*s)
    return [l*(.2 - .05*(1-q)**1.6) + x, .33 - .284*q + k*.34*q, .34 + .34*s - k*.284*s]
  }
  function striscia(x,y,X,Y) {
    B.griglia(1, n+1, (u,v) => punto(Math.round(v*(n+1)),u?X:x,u?Y:y), {
      uv: (u,v) => [u * Math.hypot(X-x,Y-y), v ? .84 + (v*(n+1)-1)/n*.49 : 0],
    })
  }
  // Smusso sul dorso e sullo spigolo esterno del ferro.
  const w = .018, r = g === 2 ? .004 : 0
  B.con(LEGNO,'legno',.3)
  striscia(w-r,.022,-w+r,.022)
  for (const d of lati) {
    const x = w*d, su = (h,H) => striscia(x, d > 0 ? h : H, x, d > 0 ? H : h)
    B.con(LEGNO,'legno',.3)
    if (r) {
      if (d > 0) striscia(w,.018,w-r,.022)
      else striscia(-w+r,.022,-w,.018)
      su(-.022,-.011)
      B.con('#724323','legno',.14)
      su(-.011,-.008)
      B.con('#b67c43','legno',.26)
      su(-.008,.018)
    } else su(-.022,.022)
  }
  B.con('#8b9297','alluminio')
  striscia(-w,-.022,-w+r,-.032)
  striscia(-w+r,-.032,w-r,-.032)
  striscia(w-r,-.032,w,-.022)
  // Legno di testa a vista. In coda la lama risvolta sul legno.
  for (const i of [0,n+1]) {
    const tappo = (u,v) => punto(i,(2*u-1)*w, v ? .022-r : -.022)
    B.con('#935a30','legno').griglia(1,1,tappo,{rovescia:!i,metri:[.036,.044]})
    B.con('#8b9297','alluminio').griglia(1,1,(u,v) =>
      punto(i,(2*u-1)*(w-(v?0:r)),v ? -.022 : -.032),{rovescia:!i,metri:[.036,.01]})
    if (r) B.con('#935a30','legno').griglia(1,1,(u,v) =>
      punto(i,(2*u-1)*(w-v*r),v ? .022 : .018),{rovescia:!i,metri:[.036,.004]})
  }
  if (g === 2) {
    B.con('#8b9297', 'alluminio').scatola([.033,.048,.009],[l*.2,.04,-.502], null,.003)
    B.bullone(l*.2,.046,-.506,.005,[0,PI,0])
    B.bullone(l*.15,.327,.712,.006)
  }
}

// Testa a fungo leggermente incassata, con una sola corona al bordo.
function ribattino(B, x,y,z, verso = 0, r = .0072) {
  const p = d => [x + verso*d, y + (verso ? 0 : d), z]
  B.con('#b0b3b0','zinco').tubo([p(-.002), p(.001), p(r*.54)], u => u === 1 ? r*.5 : r, 8)
}

const appoggi = [-.34,.22]
function piede(B, l, z) {
  const g = B.grado, p = h => [l * (.2 - (h-.05) * .05/.22),h,z]
  const livelli = g === 2 ? [.059,.081,.099,.156,.222,.241,.266] : [.059,.266]
  B.con(LEGNO, 'legno', .4).tubo(livelli.map(p), t => .015 + .0045*(2*t-1)**2, 8, aperto)
  if (g) {
    // Piede e spalla con bussola e testa ribattuta.
    B.con('#7f868b','zinco',.2).tubo([p(.059),p(.089)],.021,8)
      .tubo([p(.234),p(.259)],.0205,8)
    if (g === 2) {
      B.con('#636f74','zinco',.18).scatola([.042,.009,.075],[l*.197,.068,z],null,.003)
      for (const h of [.076,.246]) ribattino(B,p(h)[0]+l*.020,h,z,l)
    }
  }
}

function seduta(B) {
  const g = B.grado
  B.con(LEGNO,'legno', .4)
  for (const z of appoggi) B.scatola([.4,.026,.04],[0,.268,z],null, g ? .006 : 0)
  for (let k = -2; k <= 2; k++) {
    // Cinque assi leggermente sfalsate, a filo dei due traversi.
    const x = k*.082, giro = k*.004, centro = -.05+.006*k
    B.qui([x,.2905,centro],[0,giro,0],() => {
      B.con([LEGNO,'#af7848','#a16b3a','#b37e49',LEGNO][k+2],'legno',.4)
        .scatola([.056,.019,1.02 - .03*abs(k)],[],null, g ? .006 : 0)
      if (g === 2) for (const z of appoggi) ribattino(B,0,.0095,(z-centro)/cos(giro))
      // I depositi seguono le assi. Il vento ha lasciato scoperta
      // quasi tutta quella di destra e steso più neve sul lato opposto.
      const [inizio, fine, h] = [
        [-.39,-.07,.017],[-.396,.115,.038],[-.36,.091,.032],[-.34,.04,.021],[-.24,-.097,.013],
      ][k+2]
      B.con('#eef2f9','neve').griglia(g === 2 ? 5 : 2, [2,3,10][g], (u,v) => {
        const p = sin(v*PI), vento = sin(11*v+k*5) + .5*cos(k*8-v*17)
        const bordo = 1 - .86*(1-p)**4, q = (2*u-1)*bordo
        return [(.027+.003*vento)*q, .007 + (sin(u*PI)*p)**.52*h*(1+.29*vento),
          inizio + (fine-inizio)*v + .031*q*(.5+sin(k*4+v*9))]
      }, {rovescia:true, metri:[.056,fine-inizio]})
    })
  }
}

export function* slittinoLarice(B) {
  for (const l of lati) {
    pattino(B,l)
    for (const z of appoggi) piede(B,l,z)
    if (B.grado) {
      // Tirante che impedisce alla punta di aprirsi sotto carico.
      B.con('#797f82','zinco',.15).tubo([[l*.182,.266,.22],[l*.151,.295,.677]], .0065, 6, aperto)
      B.bullone(l*.2,.267,.22,.006,[0,l*PI/2,0])
    }
    yield
  }
  seduta(B)
  yield
  B.con(LEGNO,'legno',.3).tubo([[-.15,.33,.68],[.15,.33,.68]], .016,8,aperto)
  if (B.grado === 2) for (const l of lati) {
    B.con('#b3261e','corda').anello(.019,.0062,[l*.128,.33,.68],[0,PI/2,0],12,5)
      .anello(.019,.0062,[l*.117,.33,.68],[0,PI/2+.15,0],12,5)
  }
  const a = B.grado === 2 ? .315 : .32
  B.con('#b3261e','corda').fune([-.122,a,.693],[.122,a,.693], .006,.24,16)
}
