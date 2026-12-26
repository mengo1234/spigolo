// Piazzole dei rifugi e belvedere. Le stesse stampe e lo stesso Banco
// delle altre serie di arredo-pista, un'unica maglia per distanza.
import { targa } from './banco.js'

const PI = Math.PI, DUE = PI * 2
const legno = ['#95633c', '#845638', '#966842', '#a16e45']
const doghe = ['#76543d', '#885f3b', '#795236', '#926640', '#78553a', '#805839', '#946b45']
const acciaio = '#7d888d', ferro = '#3d4344', verde = '#305f4c'

// Testa esagonale bombata sopra la rondella. Il gambo entra nel listone.
function ribattino(B, p, giro, r, tinta = '#bbc1c3') {
  if (B.grado < 2) return
  B.qui(p, giro, () => {
    const base = B.n
    B.con(ferro, 'zinco')
    for (const [q,z] of [[1.24,-.002],[1.24,.002],[.82,.002]]) {
      for (let i = 0; i < 6; i++) {
        const a = i * PI / 3, x = Math.cos(a), y = Math.sin(a)
        B.v(x * r * q, y * r * q, z, x, y, z > 0 ? 1 : 0)
      }
    }
    B.con(tinta,'alluminio')
    const centro = B.v(0,0,r*.58,0,0,1)
    for (let i = 0; i < 6; i++) {
      const a = base + i, b = base + (i+1) % 6
      B.quad(a,b,b+6,a+6)
      B.quad(a+6,b+6,b+12,a+12)
      B.tri(a+12,b+12,centro)
    }
  })
}

// Inarcatura della tavola superiore. Il cordone di neve rimane aderente
// anche alla testa dei montanti laterali.
const dorso = x => .059 * (1 - (x / .86) ** 2)
function schienale(B, stampa) {
  B.qui([0, .805, -.276], [-.16], () => {
    for (const k of [-1, 0]) B.con(legno[k + 2], 'legno', .46)
      .scatola([1.72, .12, .039], [0, k * .147, 0], null, B.grado === 2 ? .009 : 0)
    B.con(legno[3], 'legno', .52)
    if (B.grado) {
      const bordo = [[-.839,.087],[.839,.087],[.86,.11],[.86,.18],[.835,.208]]
      for (let k = 1, n = B.grado === 2 ? 10 : 4; k <= n; k++) {
        const x = .835 * (1 - 2 * k / n)
        bordo.push([x, .205 + dorso(x)])
      }
      bordo.push([-.86,.18],[-.86,.11])
      B.lastra(bordo, .045, { r: B.grado === 2 ? .006 : 0 })
    } else B.scatola([1.72, .15, .043], [0, .162, 0], null, 0)

    // Una sola placca di legno inciso. Il perimetro di metallo si appoggia
    // sul listone, lasciando lo spazio delle due teste di fissaggio.
    if (B.grado) B.qui([0,0,.025], [], () => B.con('#514434','zinco')
      .lastra(targa(.686, .109, .021, 2), .016, { r: .002, orlo: [ferro, 'zinco'] }))
    B.con('#ffffff', 'legno', .1, { segni: 8 })
      .scatola([.60, .085, .005], [0, 0, B.grado ? .034 : .021], null, 0, { davanti: stampa })
    for (const l of [-1, 1]) ribattino(B, [l * .319, 0, .032], [], .007, '#d3ab6f')

    for (const x of [-.66, .66]) {
      for (const y of [-.147, 0, .15]) ribattino(B, [x, y, y > 0 ? .022 : .019], [], .011)
    }
    // La neve accompagna la curva della spalliera anche sulle estremità.
    const n = [8, 16, 38][B.grado]
    B.con('#eef2f9','neve').griglia(n, B.grado === 2 ? 6 : 3, (u,v) => {
      const x = (u - .5) * 1.665, a = PI * v
      const k = Math.min(1, Math.sin(u * PI) * 9)
      const g = .031 + .008 * Math.cos(13*x) + .005 * Math.sin(22*x + 1.8) + .004*Math.sin(53*x)
      return [x, (B.grado ? .205+dorso(x) : .237) - .01 + k * g * Math.sin(a)**.72,
        (.018 + .006 * k) * Math.cos(a)]
    }, { metri: [1.66,.08] })
  })
}

function bracciolo(B, l) {
  const x = l * .713
  // Il supporto s'inclina verso lo schienale. Il riccio anteriore e
  // la gola sottostante sono ricavati nello spessore dell'asse.
  B.con(legno[1], 'legno', .28).scatola([.066,.196,.083], [x,.591,.128], [.13], B.grado === 2 ? .008 : 0)
  B.con(legno[2], 'legno', .51)
  B.qui([x, .67, 0], [0, -PI / 2], () => {
    const contorno = [[-.277, -.027],[-.115,-.024],[.125,-.027],[.187,-.044],[.222,-.041],
      [.249,-.023],[.261,0],[.252,.027],[.226,.043],[.054,.049],[-.204,.038],[-.277,.027]]
    if (B.grado === 2) {
      const vecchio = B.convessa
      B.convessa = false
      B.lastra(contorno, .097, { r: .007 })
      B.convessa = vecchio
    } else B.scatola([.538,.07,.095], [-.008,0,0], null, 0)
  })
  if (B.grado === 2) {
    B.con('#e9eef8','neve').griglia(6, 9, (u,v) => {
      const a = PI * u, z = v * .45 - .231, h = Math.sin(v * PI)
      return [x - .046 * Math.cos(a) * (.69 + .35 * h), .699 + .027 * h * Math.sin(a) + .018*z + .010 * Math.sin(a) + .004*Math.cos(21*z+l), z]
    }, { rovescia: true, metri: [.104,.45] })
    // Morsetto esterno fra montante posteriore e bracciolo.
    B.con(ferro, 'zinco').scatola([.014,.055,.126], [l * .761,.669,-.181], null, .004)
    ribattino(B, [l * .767,.669,-.196], [0,l * PI / 2], .011)
    ribattino(B, [l * .761,.669,.139], [0,l * PI / 2], .011)
  }
}

export function* pancaLarice(B, stampa) {
  const r = B.grado === 2 ? .012 : 0
  for (const l of [-1, 1]) {
    const x = l * .66
    B.con('#775036', 'legno', .3).scatola([.1,.62,.12], [x,.16,.16], null, r)
      .scatola([.1,1.12,.1], [x,.42,-.26], [-.16], r)
      .scatola([.083,.09,.56], [x,.42,-.02], null, r)
    if (B.grado) {
      B.con(legno[1], 'legno', .26).scatola([.066,.326,.065], [l * .554,.321,.157], [0,0,-l * .76], B.grado === 2 ? .006 : 0)
      if (B.grado === 2) B.con(ferro, 'zinco').scatola([.009,.065,.51], [l * .709,.419,-.027], null, .004)
      for (const z of [-.24, .16]) ribattino(B, [l * .714,.42,z], [0,l * PI / 2], .015)
    }
    const fitto = B.grado === 2 ? 2 / 3 : .85
    B.cumulo(x,.16,.26,.08,.06,undefined,0,fitto).cumulo(x,-.205,.24,.07,.05,undefined,0,fitto)
  }
  B.con(legno[1], 'legno', .3).scatola([1.34,.079,.075], [0,.205,.157], null, r)
  // Il traverso irrigidisce le due gambe. Seduta in quattro listoni.
  for (let k = 0; k < 4; k++) B.con(legno[k], 'legno', .55)
    .scatola([1.72,.045,.115], [0,.488,-.17+k*.128], null, r)
  yield
  schienale(B, stampa)
  for (const l of [-1, 1]) bracciolo(B, l)
  B.cappello([1.32,.34], [0,.51,-.015], null, .084, 3)
}

// Una sola pelle ripiegata sopra le doghe. Le grinze si allungano lungo
// la parete interna e si infittiscono dove il sacco si rivolta sul bordo.
function sacco(B) {
  const alto = B.grado === 2
  const profilo = alto
    ? [[.265,.775],[.265,.821],[.265,.839],[.257,.852],[.225,.853],[.215,.836],[.206,.57],[.186,.234]]
    : [[.269,.787],[.269,.848],[.221,.85],[.204,.234]]
  B.con('#24282b', 'pvc', .035).griglia(alto ? 40 : B.grado ? 19 : 14, profilo.length - 1, (u,v) => {
    const [r,y] = profilo[Math.round(v * (profilo.length - 1))], a = u * DUE
    const piega = .0026 * Math.sin(17 * a + v * 3) + .0021 * Math.sin(8 * a - v * 2.4)
    const bordo = .017 * Math.cos(5 * a + .2) + .007 * Math.sin(11 * a)
    const R = r + piega * (v > .74 ? 1.4 : 1)
    return [R * Math.sin(a), y + (v === 1 ? 0 : v ? .14 : 1) * bordo, R * Math.cos(a)]
  }, { giro:true, metri:[1.6,.7] })
  B.con('#171b1e','pvc').disco(.216, [0,.237,0], [-PI/2], null, 24)
}

function coperchio(B) {
  const lati = B.grado === 2 ? 26 : 20
  B.con(verde, 'vernice', .76).tornio(B.grado === 2
    ? [[.249,1.059],[.305,1.047],[.318,1.054],[.316,1.075],[.293,1.097],[.205,1.15],[.071,1.18]]
    : [[.249,1.06],[.32,1.054],[.297,1.097],[.102,1.18]], lati)
  B.con('#254335','vernice').disco(.267,[0,1.06,0],[PI/2],null,lati)
  if (B.grado === 2) B.con('#7e9186','zinco').tornio([[.317,1.054],[.32,1.058],[.319,1.064]], lati)
  // La calotta è più bassa sul lato battuto dal vento e sborda a valle.
  const neve = [[.291,1.092],[.302,1.13],[.274,1.182],[.211,1.225],[.100,1.26],[.008,1.268]]
  const passi = B.grado === 2 ? 30 : 23
  B.con('#eef2f9','neve').griglia(B.tondo(passi), B.grado ? 5 : 3, (u,v) => {
    const [r,y] = neve[Math.round(5 * v)], a = DUE * u, p = (1-v) ** 2
    const irregolare = .018 * Math.sin(a) + .009 * Math.cos(4*a) + .004 * Math.cos(9*a + v*3)
    const R = r + irregolare * p
    return [R * Math.sin(a), y - irregolare * p * .88, R * Math.cos(a)]
  }, { giro: true, metri: [1.32,.4] })
  B.disco(.008,[0,1.268,0],[-PI/2],null,passi)
}

export function* cestinoDoghe(B, stampa) {
  // Doghe a cuneo, tutte entro il raggio dei cerchi di acciaio.
  // Le testate entrano nel fondello e sotto il risvolto del sacco.
  const n = B.grado ? 18 : 10, profilo = B.grado === 2
    ? [[-1,.232],[-1,.249],[-.91,.255],[.91,.255],[1,.249],[1,.232]]
    : [[-1,.253],[0,.255],[1,.253]]
  for (let k = 0; k < n; k++) {
    B.con(doghe[k % doghe.length], 'legno', .28)
    const da = B.n
    for (const [f,r] of profilo) {
      const a = k / n * DUE + f * (PI / n - .012)
      const u = a + (r === .232 ? f * PI / 2 : r === .249 ? .74 * f : 0)
      for (const y of [.178,.823]) B.v(Math.sin(a)*r,y,Math.cos(a)*r,Math.sin(u),0,Math.cos(u),k*.132+f*.044,y)
      const m = B.n - 4
      if (m >= da) B.quad(m,m+2,m+3,m+1)
    }
  }
  // Fondo chiuso, con la lamiera che risale sopra il taglio delle doghe.
  B.con(ferro, 'zinco').tornio([[.215,.159],[.268,.167],[.268,.202],[.252,.205]], 30)
  B.disco(.219,[0,.16,0],[PI/2],null,30)
  B.con(acciaio,'zinco',.24)
  for (const y of [.28,.72]) B.tornio(B.grado === 2 ? [[.253,y-.019],[.265,y-.015],[.265,y+.015],[.253,y+.019]] : [[.267,y-.018],[.267,y+.018]], 30)
  sacco(B)
  yield
  // Due attacchi portano il peso del tamburo sul montante.
  // Il perno del coperchio resta dal lato opposto al passaggio.
  B.con(acciaio,'zinco',.3).palo(-.33,0,-.3,1.16,.024)
  for (const y of [.28,.72]) {
    B.con(acciaio,'zinco').scatola([.091,.039,.049],[-.288,y,0],null,B.grado === 2 ? .004 : 0)
    if (B.grado === 2) B.tornio([[.029,y-.034],[.031,y+.034]], 10, [-.33,0,0])
    ribattino(B,[-.33,y,.03],[],.01)
  }
  if (B.grado === 2) {
    B.con(ferro,'zinco').scatola([.086,.072,.089],[-.316,1.047,0],null,.007)
    B.con(acciaio,'zinco').tubo([[-.327,1.087,-.071],[-.327,1.087,.071]],.016,10)
  }
  for (const a of [.8,2.4,4.4]) {
    const s = Math.sin(a), c = Math.cos(a)
    B.con(acciaio,'zinco').tubo([[s*.26,.717,c*.26],[s*.283,.75,c*.283],[s*.281,1.056,c*.281]],.0095,7)
    if (B.grado === 2) B.scatola([.037,.048,.013],[s*.268,.723,c*.268],[0,a,0],.003)
    ribattino(B,[s*.273,.722,c*.273],[0,a,0],.009)
  }
  coperchio(B)
  if (B.grado) {
    // Bordo ripiegato dell'apertura e maniglia sul lato opposto al perno.
    B.con(ferro,'zinco').tubo([[.26,1.081,-.052],[.343,1.069,-.052],
      [.359,1.027,-.052],[.359,1.027,.052],[.343,1.069,.052],[.26,1.081,.052]],.009,7)
    B.con('#1f2925','gomma').tubo([[.359,1.027,-.046],[.359,1.027,.046]],.014,8)
    B.con(ferro, 'vernice').palo(-.33,0,1.145,1.171,.028)
  }
  yield
  // Targhetta curva, fissata alle doghe sul davanti.
  B.con(verde,'vernice').griglia(B.tondo(12),1,(u,v)=>{
    const a = (u - .5) * 1.10
    return [.268*Math.sin(a),.404+v*.192,.268*Math.cos(a)]
  },{metri:[.30,.19]})
  B.con('#ffffff', 'vernice').etichetta(stampa,.272,-.42,.42,.42,.58,14)
  for (const l of [-1,1]) {
    const a = l * .487
    if (B.grado) B.con(ferro, 'zinco').tubo([[.234*Math.sin(a),.5,.234*Math.cos(a)],[.268*Math.sin(a),.5,.268*Math.cos(a)]],.013,6,{tappi:false})
    ribattino(B,[.268*Math.sin(a),.5,.268*Math.cos(a)],[0,a,0],.008)
  }
  B.cumulo(0,0,.5,.1,.24)
}
