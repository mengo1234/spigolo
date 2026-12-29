// Il piano panoramico sopra la terrazza. Nella foto invernale di Racines la
// vetrata prosegue ai lati del timpano. Le due V sostengono lo sporto davanti.
import { faccia } from './edile.js'
import { insegnaSummit } from './summit-insegna.js'

export function fronteRinneralm(C, M, W, z, alto, rosso) {
  const fascia = 0.94, vetri = 5.2, colmo = 4, sbalzo = z + 0.11
  const scuro = M.T('tinta', 0x3e1c1c, { neve: 0 })
  const lamiera = M.T('metallo', 0x9e3026, { neve: 0.13 })
  const bordo = M.T('metallo', 0xbe4734, { neve: 0.12 })
  const vetroAlto = M.T('vetro', 0x9ba5ac, { neve: 0 })
  const sotto = x => alto(x) - fascia

  // Le stesse cinque sale di prima, ripartite sulle 22 campate. Il traverso
  // si abbassa alle estremità perché il serramento non spunti dalle falde.
  const tagli = [0, 4, 9, 13, 18, 22], passo = (2 * W - 1.2) / tagli.at(-1)
  const sale = [[4, 0, 1, true], [2, 0, 1, false], [5, 0, 1, true], [3, 1, 0, true], [2, 1, 0, false]]
  for (let k = 0; k < tagli.at(-1); k++) {
    const s = tagli.findIndex((a, i) => k >= a && k < tagli[i + 1])
    const [quale, da, a, viva] = sale[s]
    const f = i => da + (a - da) * (i - tagli[s]) / (tagli[s + 1] - tagli[s])
    const sala = [quale, f(k), f(k + 1), viva]
    const x0 = -W + 0.6 + k * passo, x1 = x0 + passo
    const y = Math.min(7.4, sotto(x0) - 0.14, sotto(x1) - 0.14)
    C.entro((x0 + x1) / 2, 0, vetri, 0, () => faccia(C, M, {
      w: passo, y0: 4.1, cima: [[-passo / 2, y], [passo / 2, y]],
      fasce: [{ m: M.telaioScuro }],
      ap: [{ x: 0, y: 4.2, w: passo - 0.1, h: y - 4.3, tipo: 'vetrata', croce: [1, 1], telaio: M.telaioScuro, p: 0.05, sala }],
    }))
    // Sopraluce trapezoidale nel medesimo atlante. Si vede solo l'ultimo
    // tratto del soffitto della sala, senza raddoppiare le finestre.
    const u = i => (quale % 2) * 0.5 + 0.004 + 0.492 * f(i)
    const v = 1 - (2 + 2 * (quale >> 1) + Number(viva)) * 0.125 - 0.002
    const h = x => sotto(x) + 0.08, zv = vetri - 0.04
    C.quad(vetroAlto, [x0, y, zv], [x1, y, zv], [x1, h(x1), zv], [x0, h(x0), zv],
      [[u(k), v - 0.015], [u(k + 1), v - 0.015], [u(k + 1), v], [u(k), v]])
    C.asta([x0, y, vetri], [x0, h(x0), vetri], 0.105, 0.1, M.ferroA)
    C.in(1, () => C.asta([x0, y - 0.05, vetri], [x1, y - 0.05, vetri], 0.13, 0.094, M.ferroA))
  }
  for (const l of [-1, 1]) {
    const x = l * (W - 0.3)
    C.scatola(0.61, sotto(x) - 4, 0.3, M.ferroA, x, (sotto(x) + 4.1) / 2, vetri)
  }

  // Gronda continua a due falde, intradosso scuro e cinque corsi orizzontali
  // di lamiera. I giunti arretrano di pochi millimetri rispetto al bordo.
  for (const [a, b] of [[-W - 0.2, colmo], [colmo, W + 0.2]]) {
    const punto = (x, y) => [x, sotto(x) + y, sbalzo]
    C.quad(scuro, [a, sotto(a), vetri - 0.2], [b, sotto(b), vetri - 0.2], punto(b, 0), punto(a, 0))
    C.quad(rosso, punto(a, 0), punto(b, 0), punto(b, fascia), punto(a, fascia))
    C.asta(punto(a, fascia), punto(b, fascia), 0.19, 0.12, lamiera)
    C.asta(punto(a, 0), punto(b, 0), 0.09, 0.075, scuro)
    C.in(1, () => {
      for (let k = 1; k < 5; k++) {
        const y = fascia * k / 5
        C.asta(punto(a, y), punto(b, y), 0.034, 0.018, scuro)
      }
    })
  }
  // Il pannello centrale è dietro le saette. La punta della V destra
  // arriva al pavimento, lasciando libero il passaggio fra le due campate.
  const zp = z - 0.64, piedi = 4.15, base = 6.86
  const taglio = (x, p, y) => p + (x - p) * (y - piedi) / (sotto(x) - piedi)
  const sx = taglio(-3.8, -1.3, base), dx = taglio(12.1, 9.7, base)
  const punta = taglio(4.95, 9.7, base)
  const pannello = (x, y) => [x, y, zp]
  const tetto = x => pannello(x, sotto(x) + 0.04)
  C.quad(rosso, pannello(sx, base), pannello(colmo, base), tetto(colmo), tetto(-3.8))
  C.quad(rosso, pannello(colmo, base), pannello(dx, base), tetto(12.1), tetto(colmo))
  C.quad(rosso, pannello(9.65, piedi), pannello(9.75, piedi), pannello(dx, base), pannello(punta, base))
  C.asta(pannello(sx, base), pannello(punta, base), 0.2, 0.08, scuro)
  // Due luci verticali separate da spalle rosse sotto la scritta, poi il
  // varco vetrato. La faccia inferiore è arretrata rispetto ai puntoni.
  for (const [x,w] of [[-1.10,.79],[.45,.84],[2.0,.62]]) {
    C.scatola(w, base-piedi, .32, rosso, x, (piedi+base)/2, zp-.16)
    C.in(1,()=>{for(const lato of [-1,1]) C.scatola(.056, base-piedi,.17,scuro,x+lato*w*.5,(piedi+base)/2,zp-.09)})
  }
  insegnaSummit(C,M,zp,sotto)
  balconata(C,M,W)

  // Lesene e puntoni a sezione scatolata. I piedi cadono negli intervalli
  // tra i tavolini e restano dietro il parapetto della terrazza.
  for (const [p, ...teste] of [[-16.5, -17.9], [-11.8, -13.1, -10.3], [-7.3, -9.1], [-1.3, -3.8], [9.7, 4.95, 12.1], [17.5, 14.8]]) {
    const t = z - 0.43
    C.scatola(0.56, 0.1, 0.62, M.ferroA, p, piedi + 0.05, t)
    for (const x of teste) {
      C.smussa([p, piedi + 0.06, t], [x, sotto(x) + 0.08, t], 0.34, 0.54, lamiera, 0.025, [0, 0, 1])
      C.in(1, () => C.asta([p, piedi + 0.06, t + 0.27], [x, sotto(x) + 0.08, t + 0.27], 0.19, 0.032, bordo, [0, 0, 1]))
    }
  }
}

// Sulla fascia bianca si legge l'ingresso già dal piazzale. Il corrimano
// sottile e la fila di montanti restano davanti alla sala, sopra le lastre.
function balconata(C,M,W) {
  const lato = W + .5, z=8.13, cima=5.38
  C.scatola(3.08,.72,.07,M.intonaco,-1.4,4.59,8.255)
  C.scritta('Entrance',2.62,-1.4,4.59,8.303,{colore:'#17191f',alto:.23,stile:'rilievo'})
  C.asta([-lato,cima,z],[lato,cima,z],.05,.056,M.ferroA)
  C.in(1,()=>{
    for(let i=0;i<=48;i++) {
      const x=-lato+2*lato*i/48
      C.asta([x,5.02,z],[x,cima,z],.032,.04,M.zinco)
      C.scatola(.092,.044,.114,M.ferroA,x,5.1,z)
    }
    for(const x of [-lato,lato]) C.asta([x,cima,z],[x,cima,.05],.05,.056,M.ferroA)
  })
}
