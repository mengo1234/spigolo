// Le quote di officina sono in millimetri. Origine nel pugno, +z verso il polso.
// Una sola geometria per bastone, con gli stessi strati di attrezzi-materia.js.
import { COSA as C, normali } from './attrezzi-forme.js'

const { PI, cos, sin } = Math
const nero = 0x15181c, ferro = 0xc2c8ce, incavo = 0x080a0c
const mm = v => v * 0.001

// Profilo [raggio, quota] dal basso. Le sezioni chiuse servono per stampare il bordo
// delle rotelle. I poli del tornio sono vertici singoli, senza triangoli schiacciati.
function tornio(o, profilo, n, strato, tinta, sagoma = null, chiuso = false) {
  const P = [], N = [], I = [], file = []
  for (const [r, h] of profilo) {
    const fila = []
    for (let j = 0; j < (r ? n : 1); j++) {
      const a = 2 * PI * j / n, [d, y] = sagoma ? sagoma(r, h, a) : [r, h]
      fila.push(P.length / 3)
      P.push(mm(d * sin(a)), mm(y), mm(d * cos(a)))
      N.push(0, 0, 0)
    }
    file.push(fila)
  }
  for (let k = 1; k < file.length + Number(chiuso); k++) {
    const basso = file[k - 1], alto = file[k % file.length]
    for (let j = 0; j < n; j++) {
      const a = basso[j % basso.length], b = basso[(j + 1) % basso.length]
      const c = alto[j % alto.length], d = alto[(j + 1) % alto.length]
      if (a !== b) I.push(a, b, c)
      if (c !== d) I.push(b, d, c)
    }
  }
  normali(P, N, I)
  o.aggiungi(P, N, I, strato, tinta)
}

function asta(o, D, B, fondo, r) {
  const n = [12, 8, 6][o.livello]
  // La vernice è la superficie del tubo. Le fasce seguono i diametri effettivi,
  // comprese quelle sul tratto conico e sulla parte sfilabile del telescopico.
  const fineCono = B.telescopio ? -543 : -320
  const raggio = y => {
    if (y < -980) return fondo + (y + 1060) * 0.005
    if (y < -700) return fondo + 0.4 + (r * 0.82 - fondo - 0.4) * (y + 980) / 280
    if (y <= fineCono) return r * (0.82 + (B.telescopio ? 0.025 : 0.18) * (y + 700) / (fineCono + 700))
    return r
  }
  const coste = [-980, -700, fineCono]
  if (B.telescopio) coste.push(-539)
  const fasce = [[-706, D.asta], [-694, D.c1], [-685, D.asta], [-635, D.c2]]
  if (o.livello < 2) fasce.push([-195.5, D.asta], [-190.5, D.c2])
  fasce.push([-181, D.asta], [-171, D.c2], [-165, D.asta], [-115, D.c1], [-70, D.asta])
  let da = -1060
  for (const [a, colore] of fasce) {
    const sezione = [da, ...coste.filter(y => y > da && y < a), a].map(y => [raggio(y), y])
    tornio(o, sezione, n, C.vernice, colore)
    da = a
  }
  if (!B.telescopio) return
  // Collare a due diametri con guarnizione, leva eccentrica e perno trasversale.
  if (o.livello === 2) {
    tornio(o, [[6,-568],[13,-562],[14,-527],[7,-518]], 6, C.plastica, nero)
    o.corpo([[.012,.006,-.563,-.526],[.019,.005,-.562,-.525]], C.vernice, D.c2, { lati: 8 })
    return
  }
  const m = o.livello ? 8 : 12
  tornio(o, [[6,-568],[10,-567],[13,-562],[14,-555],[14,-527],[12,-520],[7,-518]], m, C.plastica, nero)
  o.corpo([[.009,.006,-.563,-.526],[.014,.007,-.559,-.524],[.018,.006,-.535,-.524]],
    C.plastica, 0x32353b, { lati: 8 })
  o.entro(0, -.54, .017, Math.PI / 2, 0, 0, () => {
    o.corpo([[-.016,.005,-.004,.003],[-.008,.006,-.005,.005],[.009,.005,-.002,.003],[.023,.006,-.004,.004],[.025,.004,-.003,.002]],
      C.vernice, D.c2, { lati: 8, e: .44 })
  })
  o.tondo([-.0079,-.53,.017],[.0079,-.53,.017],.0029,C.metallo,ferro,8)
  tornio(o, [[10,-567],[11,-566],[12,-564],[11,-563]], m, C.gomma, 0x383c44)
  if (o.livello) return
  // Scala di lunghezza sul lato della leva, tacche ogni 5 mm sul tubo interno.
  for (let k = 0; k < 10; k++) {
    const y = -574 - k * 5, h = k % 5 ? .47 : .95
    const a = k % 5 ? .46 : .88, R = raggio(y) + .25
    const P = [], N = [], I = []
    for (let j = 0; j <= 4; j++) {
      const t = a * (j / 2 - 1)
      for (const b of [y, y + h]) { P.push(mm(R * sin(t)), mm(b), mm(R * cos(t))); N.push(sin(t), 0, cos(t)) }
      if (j) { const i = j * 2; I.push(i-2, i, i-1, i, i+1, i-1) }
    }
    o.aggiungi(P, N, I, C.vernice, k % 5 ? ferro : D.c2)
  }
}

// Il tratto impugnato riprende la sezione di PRESE.bastone. Le nervature seguono
// le gole per le dita e non spostano l'asse. I due lacci sono in mani-addosso e rastrelliera-vicina.
// Lunghezza della paletta, larghezza alla vite e larghezza del nasello.
const fermo = { gara: [17,13,9], carbonio: [10,6.6,5], fresca: [13,10,9], pista: [12,8,7], bimbo: [15,11.5,7] }
const presa = [[16.5,-77],[13.8,-58],[16.2,-42],[14.3,-27],[17,-11],[15.2,4],[17.6,21],
  [16.3,41],[18.6,60],[22.2,74],[21.3,85]]
function impugnatura(o, D, B, r) {
  const n = [16, 10, 8][o.livello], fine = !o.livello
  tornio(o, [[r - .7,-86], ...presa, [16,90],[0,91]], n, C.gomma, B.manico)
  if (o.livello === 2) {
    o.corpo([[.012,.011,.066,.082],[.0305,.008,.072,.087]], C.gomma, B.manico, { lati: 8 })
    o.corpo([[-.012,.005,.089,.092],[-.003,.008,.089,.09425],[.030,.006,.083,.0865]], C.vernice, D.c2, { lati: 8 })
    tornio(o, [[17.1,54],[19.1,58],[18.2,59.5]], n, C.vernice, D.c2)
    return
  }
  // Bordo all'uscita del pugno e battuta del mignolo. Sulla polvere la presa si prolunga.
  const lunga = B.telescopio ? 25 : 0
  tornio(o, [[r-.5,-94-lunga],[r+2,-92-lunga],[11,-88],[16.7,-79],[16.1,-76]], n, C.plastica, nero)
  tornio(o, [[11,-88.5],[13.5,-86],[14.8,-82.5]], n, C.vernice, D.c2)
  tornio(o, [[17.1,54],[18.9,55.5],[19.1,58],[18.2,59.5]], n, C.vernice, D.c2)
  // La bocca del fermo guarda il polso. Il nastro esce fra le due guance dell'innesto.
  const [inizio, spalla, naso] = fermo[D.bastone] ?? fermo.pista
  o.corpo([[.012,.011,.066,.082], [.021,.0105,.069,.089], [.027,.0095,.072,.087]], C.gomma, B.manico, { lati: 8 })
  if (fine) {
    // Bordo inferiore e due spalle. Il fondo arretrato di 3 mm lascia un vano per il nastro da 12,5 mm.
    o.corpo([[.024,.009,.071,.076], [.0305,.0085,.073,.076]], C.gomma, B.manico, { lati: 6 })
    for (const l of [-1,1]) {
      o.corpo([[.023,.0019,.074,.086,l*.008], [.0305,.0013,.074,.086,l*.0079]], C.gomma, B.manico, { lati: 6 })
    }
  }
  o.corpo([[.024,.0078,.075,.086], [fine ? .0275 : .0305,.0068,.075,.0845]], C.gomma, incavo, { lati: 6, e: .33 })
  o.corpo([[-mm(inizio),.005,.087,.092], [-.003,mm(spalla),.087,.09425], [.015,mm(naso),.086,.094],
    [.026,.009,.083,.09], [.0305,.008,.083,.0865]], C.vernice, D.c2, { lati: 8, e: .5 })
  if (!fine) return
  // La vite affonda nel fermo, circondata dalla sua sede scura.
  o.entro(0, 0, .005, 0, 0, 0, () => {
    tornio(o, [[5.2,93],[5.15,94.2],[4.4,94.25],[0,94.25]], 12, C.gomma, incavo)
    tornio(o, [[3.5,94],[3.6,94.3],[2.8,94.7],[0,94.7]], 10, C.metallo, ferro)
    o.entro(0, .09467, 0, 0, -.5, 0, () => {
      o.corpo([[-.0025,.00042,-.0002,.00014], [.0025,.00042,-.0002,.00014]], C.gomma, incavo, { lati: 6, e: .3 })
    })
  })
  // Inserti bicolore aderenti alla gomma del manico.
  for (const l of [-1, 1]) {
    const P = [], N = [], I = [], righe = presa.slice(1,9)
    for (const [k,[w,h]] of righe.entries()) {
      const a = PI / 8
      for (const t of [-a, 0, a]) {
        const d = w + (t || !k || k === righe.length - 1 ? -.09 : .72), q = t + l * PI / 2
        P.push(mm(d * sin(q)),mm(h),mm(d * cos(q)))
        N.push(0,0,0)
        if (k && t !== -a) { const i = P.length / 3 - 1; I.push(i-4, i-3, i-1, i-3, i, i-1) }
      }
    }
    normali(P,N,I)
    o.aggiungi(P,N,I,C.gomma,B.sottile ? 0x262b30 : 0x38414a)
    for (const [w,h] of righe.slice(1,-1)) {
      // Il rilievo si abbassa al margine e rientra nel manico.
      const punti = [], norm = [], indici = []
      for (let j=0; j<5; j++) {
        const t = (j - 2) * PI / 16, q = t + l * PI / 2
        for (const [dh,dr] of [[-1.6,-.6],[0,1.05],[1.6,-.6]]) {
          const d = w + dr - 1.25 * (t / .39) ** 2
          punti.push(mm(d*sin(q)),mm(h+dh+t*4*l),mm(d*cos(q)))
          norm.push(0,0,0)
          if (j && dh > -1) { const i = punti.length/3-1; indici.push(i-4,i-1,i-3,i-3,i-1,i) }
        }
      }
      normali(punti,norm,indici)
      o.aggiungi(punti,norm,indici,C.gomma,nero)
    }
  }
}

// La coppetta da gara si allunga dietro per aprire il foro lasciato dal puntale.
// Sulle altre rotelle le razze si allargano dove incontrano l'anello stampato.
const razze = { pista: 4, fresca: 6, carbonio: 3, bimbo: 5 }
function rotella(o, D, B, fondo) {
  const fine = !o.livello, lontano = o.livello === 2, n = [14, 10, 6][o.livello]
  const R = B.rotella * 1000, polvere = B.telescopio, gara = D.bastone === 'gara', piccolo = D.bastone === 'bimbo'
  tornio(o, [[fondo-.5,-1036],[9.8,-1030],[11.5,-1013],[8.8,-990],[fondo-.35,-972]], n, C.plastica, nero)
  if (fine) {
    tornio(o, [[6.5,-984],[8.1,-983],[8.4,-979],[5,-977]], n, C.vernice, D.c2)
    tornio(o, [[8.9,-997],[10.3,-995],[10,-993],[8.9,-992]], n, C.gomma, 0x383c43)
  }
  if (gara) {
    const bordo = (r, y, a) => {
      const t = (r - 9) / (R - 9)
      return [r - t * (2.1 * (1 - cos(a)) + 1.4 * (1 - cos(3*a))), y + 2.5 * t * cos(a)]
    }
    if (!fine) {
      tornio(o, [[9,-1024],[R,-1008],[R*.92,-1005],[9,-1010]], lontano ? 8 : 16, C.plastica, D.c2, bordo)
      return
    }
    tornio(o, [[9,-1024],[13,-1022],[R,-1009]], 24, C.plastica, D.c2, bordo)
    tornio(o, [[R,-1009],[R,-1007]], 24, C.gomma, nero, bordo)
    tornio(o, [[R,-1007],[R-1,-1005],[R-5,-1006],[9,-1011]], 24, C.plastica, D.c2, bordo)
    for (const a of [0,2*PI/3,4*PI/3]) {
      o.entro(0, -1.012, 0, 0, a, 0, () => {
        o.corpo([[.009,.003,0,.005],[.013,.002,.001,.006],[.019,.001,.002,.0035]],
          C.plastica, nero, { lati: 6, tappi: false })
      })
    }
    return
  }
  const k = razze[D.bastone] ?? razze.pista, ampiezza = polvere ? 7 : piccolo ? 5 : B.sottile ? 2 : 3
  const bordo = (r, y, a) => {
    const t = (1 - cos(k*a)) / 2
    return [r - ampiezza * t, y + t * (polvere ? 3.2 : 1.4)]
  }
  const spessore = polvere ? 3.6 : 3, dentro = R - (polvere ? 6.2 : 4.7)
  const profilo = lontano ? [[dentro,-1015],[R+spessore,-1014],[R+spessore,-1010],[dentro,-1009]]
    : [[dentro,-1014],[R,-1016],[R+spessore,-1014],[R+spessore-.6,-1010],[R+.5,-1008.5],[dentro,-1009.5]]
  tornio(o, profilo, k * [6,4,3][o.livello], C.plastica, piccolo ? D.c2 : nero, bordo, true)
  for (let j = 0; j < k; j++) {
    const a = j * 2 * PI / k, w = polvere ? .0077 : piccolo ? .0045 : .0053, d = mm(R)
    const s = B.sottile ? .0048 : polvere ? .003 : .0012
    const profilo = [[.007, w, -.004, .005], [d*.59, w*.62, -.003, .0028, s], [d-.001, w, -.0031, .0029]]
    o.entro(0, -1.012, 0, 0, a, 0, () => {
      o.corpo(profilo, C.plastica, piccolo ? B.manico : j % 2 || B.sottile ? D.c2 : 0x30353b,
        { e: .44, lati: 8, tappi: false })
      if (fine) {
        // La nervatura superiore segue la razza, fino al raccordo col mozzo.
        o.corpo([[.009,.0023,.001,.0058],[d*.59,.0016,.001,.0046,s],[d-.0035,.001,.001,.0035]],
          C.plastica, piccolo || j % 2 === 0 && !B.sottile ? D.c2 : nero, { lati: 6, tappi: false })
      }
    })
  }
}

// La ghiera chiude sul tubo da entrambi i lati. Il dente di metallo duro
// ha la stessa coordinata usata dal gioco quando si punta l'asta nella neve.
function puntale(o, fondo) {
  const n = [10, 8, 6][o.livello]
  const estremita = o.livello ? [[0,-1113],[1.6,-1111.5],[2.1,-1100],[4.6,-1082],[5.8,-1062],[fondo-.7,-1050]]
    : [[0,-1113],[1.6,-1111.5],[2.1,-1100],[2.2,-1095],[3.6,-1094],[4.6,-1082],[5.8,-1062],[5.6,-1053],[fondo-.7,-1050]]
  tornio(o, estremita, n, C.metallo, 0xd2d6da)
  if (!o.livello) {
    tornio(o, [[3.3,-1094],[4.3,-1093],[4.5,-1087],[4,-1086]], 6, C.metallo, 0x838991)
    tornio(o, [[5,-1065],[6,-1063],[6.3,-1057],[5,-1056]], 12, C.gomma, nero)
  }
}

export function modellaBastone(o, D, B) {
  const fondo = B.sottile ? 4.2 : 4.9, r = B.r * 1000
  asta(o, D, B, fondo, r)
  impugnatura(o, D, B, r)
  rotella(o, D, B, fondo)
  puntale(o, fondo)
}
