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

// Curva dolce per i punti di un profilo: le quote di partenza restano tutte.
function liscia(punti, passi) {
  const fuori = []
  for (let i = 0; i < punti.length - 1; i++) {
    const q = [-1, 0, 1, 2].map(k => punti[Math.min(punti.length - 1, Math.max(0, i + k))])
    for (let j = 0; j < passi; j++) {
      const t = j / passi
      fuori.push([0, 1].map(k => {
        const [a, b, c, d] = q.map(x => x[k])
        return b + .5 * t * (c - a + t * (2*a - 5*b + 4*c - d + t * (3*(b - c) + d - a)))
      }))
    }
  }
  return [...fuori, punti.at(-1)]
}

// Un segno steso su un corpo tondo: una spezzata larga w, coi gomiti a quartabuono.
// posa porta il punto (x,y) del disegno su [arco, quota]; colmo alza la mezzeria e fa una costa.
function segno(o, punti, w, { giro = 0, raggio, alto = .13, colmo = 0, posa = (x, y) => [x, y], strato, tinta }) {
  const fitti = []
  for (const [i, p] of punti.entries()) {
    const q = punti[i + 1]
    if (!q) { fitti.push(p); break }
    // Tanti gomiti quanti bastano perché la corda non scenda di più di un decimo sotto il tondo.
    const n = Math.max(1, Math.ceil(Math.abs(posa(...p)[0] - posa(...q)[0]) / Math.sqrt(.8 * raggio(posa(...p)[1]))))
    for (let k = 0; k < n; k++) fitti.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n])
  }
  const P = [], N = [], I = [], righe = colmo ? [-1, 0, 1] : [-1, 1], m = righe.length
  const lungo = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [x / l, y / l] }
  for (const [i, p] of fitti.entries()) {
    const da = lungo(fitti[Math.max(0, i - 1)], fitti[Math.max(1, i)])
    const a = i < fitti.length - 1 ? lungo(p, fitti[i + 1]) : da
    let nx = -da[1] - a[1], ny = da[0] + a[0]
    const l = Math.hypot(nx, ny), piega = Math.min(1.6, 2 / l)
    nx *= piega / l; ny *= piega / l
    for (const s of righe) {
      const [u, y] = posa(p[0] + s * nx * w / 2, p[1] + s * ny * w / 2)
      const R = raggio(y), t = giro + u / R, d = R + (s ? alto : alto + colmo)
      P.push(mm(d * sin(t)), mm(y), mm(d * cos(t)))
      N.push(sin(t), 0, cos(t))
    }
    if (i) for (let k = 0; k < m - 1; k++) {
      const c = i * m + k, b = c - m
      I.push(b, c, b + 1, b + 1, c, c + 1)
    }
  }
  // Il verso delle facce dipende dalla posa: si guarda la prima e, se serve, si gira tutto.
  const v = k => [0, 1, 2].map(j => P[I[k] * 3 + j]), [A, B, D] = [v(0), v(1), v(2)]
  const nx = (B[1]-A[1])*(D[2]-A[2]) - (B[2]-A[2])*(D[1]-A[1]), nz = (B[0]-A[0])*(D[1]-A[1]) - (B[1]-A[1])*(D[0]-A[0])
  if (nx * N[0] + nz * N[2] < 0) for (let k = 0; k < I.length; k += 3) [I[k + 1], I[k + 2]] = [I[k + 2], I[k + 1]]
  if (colmo) { N.fill(0); normali(P, N, I) }
  o.aggiungi(P, N, I, strato, tinta)
}

// Alfabeto a tratti, tagliato agli angoli come sulle aste vere. Altezza 1.
const smusso = .24
const O = [[.31,0],[smusso,0],[0,smusso],[0,1-smusso],[smusso,1],[.62-smusso,1],[.62,1-smusso],[.62,smusso],[.62-smusso,0],[.31,0]]
const lettere = {
  A: [[[0,0],[0,.7],[.24,1],[.38,1],[.62,.7],[.62,0]],[[0,.36],[.62,.36]]],
  B: [[[0,.5],[.42,.5],[.58,.64],[.58,.88],[.44,1],[0,1],[0,0],[.46,0],[.62,.14],[.62,.36],[.46,.5]]],
  C: [[[.62,.76],[.38,1],[.24,1],[0,.76],[0,.24],[.24,0],[.38,0],[.62,.24]]],
  D: [[[0,.5],[0,0],[.38,0],[.62,.24],[.62,.76],[.38,1],[0,1],[0,.5]]],
  E: [[[.56,0],[0,0],[0,1],[.56,1]],[[0,.5],[.48,.5]]],
  F: [[[0,0],[0,1],[.56,1]],[[0,.5],[.48,.5]]],
  G: [[[.62,.78],[.4,1],[.24,1],[0,.76],[0,.24],[.24,0],[.62,0],[.62,.46],[.34,.46]]],
  H: [[[0,0],[0,1]],[[.62,0],[.62,1]],[[0,.5],[.62,.5]]],
  I: [[[0,0],[0,1]]],
  L: [[[0,1],[0,0],[.54,0]]],
  M: [[[0,0],[0,1],[.4,.42],[.8,1],[.8,0]]],
  N: [[[0,0],[0,1],[.62,0],[.62,1]]],
  O: [O],
  P: [[[0,0],[0,1],[.42,1],[.62,.82],[.62,.6],[.42,.42],[0,.42]]],
  R: [[[0,0],[0,1],[.42,1],[.62,.82],[.62,.62],[.42,.45],[0,.45]],[[.34,.45],[.62,0]]],
  S: [[[.6,.84],[.42,1],[.18,1],[0,.84],[0,.66],[.16,.52],[.46,.48],[.62,.34],[.62,.16],[.44,0],[.18,0],[0,.16]]],
  T: [[[0,1],[.62,1]],[[.31,1],[.31,0]]],
  U: [[[0,1],[0,.24],[.24,0],[.38,0],[.62,.24],[.62,1]]],
  V: [[[0,1],[.31,0],[.62,1]]],
  Z: [[[0,1],[.6,1],[0,0],[.6,0]]],
}
/** Una scritta lungo l'asta, si legge scendendo dalla mano. da: quota della prima lettera. */
function scritta(o, testo, { da, corpo, giro, raggio, tinta }) {
  let x = 0
  for (const l of testo) {
    const tratti = lettere[l]
    for (const t of tratti ?? []) {
      segno(o, t.map(([a, b]) => [x + a * corpo, b * corpo]), corpo * .2, { giro, raggio, strato: C.plastica, tinta,
        posa: (a, b) => [b - corpo / 2, da - a - b * .2] })
    }
    x += corpo * (tratti ? Math.max(...tratti.flat().map(q => q[0])) + (l === 'L' ? .27 : .36) : .5)
  }
}
const chiaro = c => ((c >> 16) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11) / 255
/** Il colore dei segni sull'asta: fra quelli dello sci, il più lontano dal fondo. */
const spicca = (fondo, ...scelte) => scelte.sort((a, b) => Math.abs(chiaro(b) - chiaro(fondo)) - Math.abs(chiaro(a) - chiaro(fondo)))[0]

function asta(o, D, B, fondo, r, nome) {
  const n = [16, 8, 6][o.livello]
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
  // Da vicino e a media distanza le fasce sono tagliate di sbieco; da lontano restano dritte.
  const sbieco = new Map(), fasce = o.livello === 2
    ? [[-706, D.asta], [-694, D.c1], [-685, D.asta], [-635, D.c2], [-181, D.asta], [-171, D.c2], [-165, D.asta], [-115, D.c1], [-70, D.asta]]
    : [[-731, D.asta], [-725, D.c2], [-719, D.asta], [-653, D.c1], [-641, D.asta], [-617, D.c2], [-203, D.asta], [-197, D.c2], [-190, D.asta], [-122, D.c1], [-70, D.c2]]
  if (o.livello < 2) for (const [y] of fasce) if (y > -1000 && y < -80) sbieco.set(y, 9)
  let da = -1060
  for (const [a, colore] of fasce) {
    const sezione = [da, ...coste.filter(y => y > da + 10 && y < a - 10), a].map(y => [1, y])
    tornio(o, sezione, n, C.vernice, colore, (_, h, t) => { const y = h + (sbieco.get(h) ?? 0) * sin(t); return [raggio(y), y] })
    da = a
  }
  if (!o.livello && !o.sobrio) {
    const tinta = spicca(D.asta, D.c1, D.c2, 0xf4f6f8, 0x15181c)
    for (const giro of [-PI / 2, PI / 2]) {
      scritta(o, 'SPIGOLO', { da: -232, corpo: B.sottile ? 7.6 : 9.4, giro, raggio, tinta })
      scritta(o, nome.toUpperCase(), { da: -752, corpo: 6.2, giro, raggio, tinta })
    }
    // Un filo lungo tutta l'asta fra le due scritte, davanti e dietro.
    for (const giro of [0, PI]) segno(o, [[0, B.telescopio ? -512 : -606], [0, -214]], 1.1, { giro, raggio, strato: C.plastica, tinta })
  }
  if (!B.telescopio) return
  // Collare a due diametri con guarnizione, leva eccentrica e perno trasversale.
  if (o.livello === 2) {
    tornio(o, [[6,-568],[13,-562],[14,-527],[7,-518]], 6, C.plastica, nero)
    o.corpo([[.012,.006,-.563,-.526],[.019,.005,-.562,-.525]], C.vernice, D.c2, { lati: 8 })
    return
  }
  const m = o.livello ? 8 : 24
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
  const n = [22, 10, 8][o.livello], fine = !o.livello
  const testa = [[21.3,85],[19.6,88],[16,90.2]], curva = liscia([...presa.slice(0,-1), ...testa], o.sobrio ? 2 : 3)
  tornio(o, [[r - .7,-86], ...(fine ? curva : [...presa, [16,90]]), [0,91]], n, C.gomma, B.manico)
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
  // Guance di gomma più chiara, a filo del manico, con le coste a freccia dove stringono le dita.
  const manico = y => { const i = Math.max(1, curva.findIndex(p => p[1] >= y)), [a, b] = [curva[i-1], curva[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) }
  const chiara = B.sottile ? 0x30363d : 0x434c56
  for (const l of [-1, 1]) {
    const quote = curva.map(p => p[1]).filter(y => y > -59 && y < 52)
    quote.splice(1, 0, quote[0] + .6, quote[0] + 2.2, quote[0] + 5); quote.splice(-1, 0, quote.at(-1) - 5, quote.at(-1) - 2.2, quote.at(-1) - .6); quote.sort((a, b) => a - b)
    const P = [], N = [], I = [], righe = quote.length - 1, colonne = [-1,-.93,-.35,.35,.93,1]
    for (let k = 0; k <= righe; k++) {
      const y = quote[k], u = (y - quote[0]) / (quote[righe] - quote[0]), R = manico(y)
      // Una goccia: larga dove poggia il palmo, stretta verso il mignolo, chiusa in tondo.
      const largo = (5.4 + 3 * u) * Math.sqrt(1.02 - Math.abs(2 * u - 1) ** 5)
      for (const [j, c] of colonne.entries()) {
        const t = l * PI / 2 + c * largo / R, d = R + (Math.abs(c) === 1 || !k || k === righe ? -.3 : .45)
        P.push(mm(d * sin(t)), mm(y), mm(d * cos(t))); N.push(0,0,0)
        if (k && j) { const i = P.length / 3 - 1, m = colonne.length; I.push(i-m-1, i-m, i-1, i-m, i, i-1) }
      }
    }
    normali(P,N,I)
    o.aggiungi(P,N,I,C.gomma,chiara)
    if (!o.sobrio) for (let k = 0; k < 9; k++) {
      const y = -47 + k * 10.8, w = 3.3 + 2.2 * k / 8
      segno(o, [[-w, y - 2.4], [0, y + 1.6], [w, y - 2.4]], 2.6, { giro: l * PI / 2, raggio: manico, alto: .42, colmo: .42,
        strato: C.gomma, tinta: k % 4 === 0 ? D.c2 : nero })
    }
  }
  if (o.sobrio) return
  // Il segno delle tre punte sulla fronte del pomo.
  segno(o, [[-9,66.5],[-4.6,72],[-2.6,69.8],[1.4,77],[4.6,71.6],[6,73.4],[9.6,66.5]], 1.15, { giro: PI, raggio: manico, alto: .30, strato: C.vernice, tinta: D.c2 })
}

// La coppetta da gara si allunga dietro per aprire il foro lasciato dal puntale.
// Sulle altre rotelle le razze si allargano dove incontrano l'anello stampato.
const razze = { pista: 4, fresca: 6, carbonio: 3, bimbo: 5 }
function rotella(o, D, B, fondo) {
  const fine = !o.livello, lontano = o.livello === 2, n = [16, 10, 6][o.livello]
  const R = B.rotella * 1000, polvere = B.telescopio, gara = D.bastone === 'gara', piccolo = D.bastone === 'bimbo'
  tornio(o, fine ? [[fondo-.5,-1037],[7.6,-1035.5],[9.4,-1032],[10.4,-1024],[11,-1013],[10.4,-1003],[8.8,-990],[7.4,-980],[6.6,-973.5],[fondo-.6,-972]]
    : [[fondo-.5,-1036],[9.8,-1030],[11.5,-1013],[8.8,-990],[fondo-.35,-972]], n, C.plastica, nero)
  if (fine) {
    // Le tacche per svitarla a mano, tutte attorno al mozzo.
    for (let j = 0; j < 8; j++) o.entro(0, 0, 0, 0, j * PI / 4 + PI / 8, 0, () =>
      o.corpo([[.0062,.0011,-1.0315,-1.022],[.0104,.0011,-1.0305,-1.0225],[.0112,.0007,-1.029,-1.0235]], C.plastica, 0x2a2e34, { lati: 6 }))
    tornio(o, [[6.9,-983.5],[8.5,-982.5],[8.6,-979.5],[6.6,-978]], n, C.vernice, D.c2)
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
    // Coppa incavata col labbro tondo: la gola scura di sopra è quella che si vede correndo.
    tornio(o, [[9,-1026],[12.5,-1022.5],[R-7,-1016.5],[R-2.2,-1010.2],[R-.5,-1008.6]], 32, C.plastica, D.c2, bordo)
    tornio(o, [[R-.5,-1008.6],[R,-1007.4],[R-.3,-1006],[R-1.4,-1005.2]], 32, C.gomma, nero, bordo)
    tornio(o, [[R-1.4,-1005.2],[R-3.4,-1005.8],[R-7.5,-1011]], 32, C.plastica, D.c2, bordo)
    tornio(o, [[R-7.5,-1011],[13,-1015],[9,-1015.5]], 32, C.gomma, nero, bordo)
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
    : fine ? [[dentro,-1013.6],[dentro+1.4,-1015.4],[R+.6,-1015.8],[R+spessore-.4,-1014.4],[R+spessore,-1012.2],[R+spessore-1.2,-1009.6],[R+.4,-1008.6],[dentro+.4,-1010]]
    : [[dentro,-1014],[R,-1016],[R+spessore,-1014],[R+spessore-.6,-1010],[R+.5,-1008.5],[dentro,-1009.5]]
  tornio(o, profilo, k * [[0,0,0,10,9,8,7][k],4,3][o.livello], C.plastica, piccolo ? D.c2 : nero, bordo, true)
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

/** o.sobrio: il bastone di chi ci scia vicino, senza scritte sull'asta né coste sotto le dita, che la mano copre. */
export function modellaBastone(o, D, B, nome = '') {
  const fondo = B.sottile ? 4.2 : 4.9, r = B.r * 1000
  asta(o, D, B, fondo, r, nome)
  impugnatura(o, D, B, r)
  rotella(o, D, B, fondo)
  puntale(o, fondo)
}
