// Tenne Lodges. L'asse della loggia è x = 0, il filo delle scandole z = 0.
// La foto invernale del catalogo di Racines mostra la carpenteria fino al
// colmo, la balaustra corta della mansarda e le due più lunghe sotto.
import { ExtrudeGeometry, Shape } from 'three'
import { caso, cuscino, faccia, parapetto, rami } from './edile.js'

export function loggiaTenne(C, M, { x, w, h, L, P, livelli, S, pal }) {
  const b = w / 2, a = b - .95, fondo = -1.35
  const base = L + .35, gronda = L + h, passo = (gronda - base) / 2
  const colmo = gronda + b * P, luce = colmo - .64
  const falda = u => luce - P * Math.abs(u)
  const chiaro = M.T('legno', 0xe2b681, { neve: 0 })
  const scuro = M.T('legno', 0x7d5034, { neve: 0 })
  // Restano il vano profondo, i telai, i vetri con le camere dietro e il
  // rivestimento a scaglie fatto da pezzi.js fino al bordo dell'apertura.
  faccia(C, M, { w, y0: L, cima: [[-b, gronda], [b, gronda]], fasce: [{ m: S }], angoli: true,
    ap: [{ x: 0, y: base, w: 2 * a, h: 2 * passo, tipo: 'vetrata',
      croce: [Math.round(2 * a / 1.2), 2], telaio: M.telaioLegno,
      p: -fondo, spalla: S, luce: caso(x) > .5 }] })
  C.quad(S, [-b - .07, L - .25, .07], [b + .07, L - .25, .07], [b + .07, L + .02, .07], [-b - .07, L + .02, .07])
  C.quad(S, [-b - .07, L + .02, .07], [b + .07, L + .02, .07], [b + .07, L + .02, -.02], [-b - .07, L + .02, -.02])
  C.senza(() => {
    C.quad(scuro, [-b - .07, L - .25, -1.32], [b + .07, L - .25, -1.32], [b + .07, L - .25, .07], [-b - .07, L - .25, .07])
    C.scatola(2 * a + .5, .2, .22, S, 0, base - .12, .08)
  })

  for (const l of [-1, 1]) {
    const ordina = punti => l > 0 ? punti : punti.reverse()
    const bordo = [l * a, falda(a), 0], apice = [0, luce, 0]
    const dietro = p => [p[0], p[1], fondo]
    C.quad(S, ...ordina([bordo, [l * b, gronda, 0], [0, colmo, 0], apice]))
    const N = [0, 0, 1], t = ordina([[l * a, gronda, 0], [l * b, gronda, 0], bordo])
    C.tri(C.foglio(S), C.tinta(S), ...t, N, N, N, ...t.map(v => [v[0] / S.base.userData.metri, v[1] / S.base.userData.metri]))
    // Intradosso delle falde e spalle. Anche di sbieco si vede un vano
    // chiuso in profondità, senza intercapedine fra vetro e scandole.
    C.senza(() => {
      C.quad(scuro, ...ordina([apice, dietro(apice), dietro(bordo), bordo]))
      C.quad(scuro, ...ordina([[l * a, gronda, fondo], [l * a, gronda, 0], bordo, dietro(bordo)]))
      C.quad(scuro, ...ordina([[0, gronda, fondo], [l * a, gronda, fondo], dietro(bordo), dietro(apice)]))
      C.lista([0, luce, -.05], [l * a, falda(a), -.05], .12, .22, scuro)
      C.lista([l * (a + .02), base, .012], [l * (a + .02), falda(a), .012], .16, .14, scuro)
    })
  }
  // Il vetro della mansarda occupa la parte rettangolare più alta.
  // Usiamo il medesimo atlante delle camere del piano di sotto.
  const mezzo = a * .29, yVetro = falda(mezzo) - .08
  C.entro(0, 0, fondo + .16, 0, () => faccia(C, M, {
    w: mezzo * 2, y0: gronda, cima: [[-mezzo, yVetro], [mezzo, yVetro]], fasce: [{ m: scuro }],
    ap: [{ x: 0, y: gronda, w: mezzo * 2, h: yVetro - gronda, tipo: 'vetrata',
      croce: [2, 1], telaio: M.telaioScuro, p: .15, luce: caso(x) > .5 }]
  }))

  // Montanti appena irregolari come quelli delle vecchie logge. Le basi
  // entrano nel corrente, le teste incontrano la falda alla loro ascissa.
  for (const l of [-1, 1]) for (const q of [.29, .61, .93]) {
    const u = l * a * q, v = u + (caso(3 * u + x) - .5) * .139
    const r = q === .29 ? .092 : .067
    C.tondo([u, base - .03, -.145], [v, falda(v), -.145], r, pal, 6, r * .88, false)
  }
  for (let k = 0; k < 2; k++) {
    const y = base + k * passo
    if (k) {
      C.asta([-a, y - .1, -.1], [a, y - .1, -.1], .17, .2, pal)
      C.quad(M.vecchioP, [-a, y, -.1], [a, y, -.1], [a, y, -1.3], [-a, y, -1.3])
      C.quad(M.vecchio, [-a, y - .18, -1.3], [a, y - .18, -1.3], [a, y - .18, -.1], [-a, y - .18, -.1])
    }
    C.entro(0, 0, -.30, 0, () => {
      parapetto(C, M, [[-a, 0], [a, 0]], y, { m: chiaro, legno: pal, alto: .95, taglio: 'barocco', neve: false })
      if (k) rami(C, M, -.60 * a, .60 * a, y + 1.02, .02)
    })
    C.senza(() => {
      const z = -.022, alta = y + passo - .45
      C.asta([-a, alta, z], [a, alta, z], .105, .11, pal)
      C.in(1, () => {
        for (const l of [-1, 1]) {
          const u = l * a * .46
          C.tondo([u, y - .02, -.09], [u + .10 * (caso(x + k + l) - .5), y + passo - .07, -.09], .046, pal, 5, .041, false)
        }
        C.lista([-a, y + passo - .245, -.25], [a, y + passo - .245, -.25], .088, .10, scuro)
      })
    })
  }
  C.senza(() => {
    C.quad(scuro, [-a, gronda, 0], [a, gronda, 0], [a, gronda, fondo], [-a, gronda, fondo])
    C.lista([-a, gronda - .03, .014], [a, gronda - .03, .014], .142, .145, pal)
    // Le traverse laterali si fermano ai lati del parapetto.
    for (const l of [-1, 1]) for (const delta of [.48, .94]) {
      const y = gronda + delta, u = (luce - y) / P
      C.asta([l * mezzo, y, -.15], [l * u, y, -.15], .08, .08, scuro)
    }
    const y = yVetro - .13, u = (luce - y) / P
    C.asta([0, y, -.145], [0, luce, -.145], .09, .11, pal)
    C.tondo([-u, y, -.145], [u, y, -.145], .056, pal, 6, .049, false)
  })
  // L'ultimo piano ha il parapetto corto tra i due pali centrali.
  parapetto(C, M, [[-mezzo, -.27], [mezzo, -.27]], gronda,
    { m: chiaro, legno: pal, alto: livelli === 3 ? .95 : .85, taglio: 'barocco', neve: false })
}

// Il volume piano della corte è più stretto del varco tra i fienili.
// I due giunti tornano indietro di 72 cm, prima delle finestre laterali.
// La fascia chiude la vista del cielo senza toccare il piano del portico.
export function raccordiTenne(C, M, S, B) {
  const basso = B - .445, alto = B + 5.66, z = -.82
  for (const [a, b] of [[-1.30, -.60], [5.80, 6.10]]) {
    const x = (a + b) / 2, largo = b - a
    C.senza(() => C.scatola(largo + .04, alto - basso, .35, M.vecchio, x, (alto + basso) / 2, z - .179))
    C.quad(S, [a, basso, z], [b, basso, z], [b, alto, z], [a, alto, z])
    cuscino(C, M, largo + .04, .18, .41, x, alto, z - .179)
  }
}

// Piedritti di pietra a scarpa con posa irregolare sul fronte del portico.
// La sporgenza cresce verso terra, le aperture fra le spalle sono libere.
export function pilastroTenne(C, M, x, w, h) {
  const pietra = M.T('pietra', 0xa39a8b, { mosso: .09 })
  C.entro(x, 0, -.6, 0, () => {
    const giu = -2, su = h - .225
    for (let i = 0; i < 4; i++) C.entro(0, 0, 0, i * Math.PI / 2, () => {
      const a = i % 2 ? .65 : w / 2, z = i % 2 ? w / 2 : .65
      C.quad(pietra, [-a - .27, giu, z + .27], [a + .27, giu, z + .27],
        [a - .045, su, z - .045], [-a + .045, su, z - .045], null, undefined,
        { alto: 1.25, sx: 1, dx: 1, par: i % 2 })
    })
    C.senza(() => C.scatola(w + .13, .25, 1.5, M.pietraGrigia, 0, su + .107, 0))
  })
}

// Insegna dell'hotel adattata al pannello stradale. Corpi in rilievo,
// caratteri disegnati dall'atlante del gioco e nessuna immagine esterna.
export function targaTenne(C, M) {
  C.scatola(3.4, 1.5, .12, M.antracite, 0, .95, 0)
  C.scatola(3.7, .5, .5, M.pietraGrigia, 0, .1, 0)
  cuscino(C, M, 3.4, .12, .2, 0, 1.7, 0)
  const smalto = M.T('tinta', 0xfff8ea, { neve: 0, mosso: 0 })
  const scudo = new Shape()
  scudo.moveTo(0, .449)
  scudo.quadraticCurveTo(-.15, .355, -.347, .354)
  scudo.bezierCurveTo(-.33, -.148, -.208, -.32, 0, -.454)
  scudo.bezierCurveTo(.208, -.32, .33, -.148, .347, .354)
  scudo.quadraticCurveTo(.15, .355, 0, .449)
  // Il negativo della t attraversa lo smalto lasciando visibile il fondo.
  const t = new Shape()
  t.moveTo(.01, .38)
  t.lineTo(.01, .221); t.lineTo(.131, .221); t.lineTo(.131, .192)
  t.lineTo(.01, .192); t.lineTo(.01, -.14)
  t.quadraticCurveTo(.019, -.275, .132, -.192)
  t.lineTo(.146, -.207); t.bezierCurveTo(.08, -.314, -.068, -.292, -.074, -.14)
  t.lineTo(-.074, .192); t.lineTo(-.18, .192); t.lineTo(-.18, .216)
  t.quadraticCurveTo(-.052, .225, -.008, .38); t.closePath()
  scudo.holes.push(t)
  const rilievo = (s, x, y, depth, bevel) => C.metti(new ExtrudeGeometry(s,
    { depth, bevelEnabled: !!bevel, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 5 }), smalto, x, y, .059)
  rilievo(scudo, -1.034, 1.01, .028, .003)
  const stella = new Shape()
  for (let k = 0; k < 10; k++) {
    const a = k * Math.PI / 5, r = k % 2 ? .029 : .061
    const x = r * Math.sin(a), y = r * Math.cos(a)
    if (k) stella.lineTo(x, y)
    else stella.moveTo(x, y)
  }
  stella.closePath()
  for (let k = -2; k <= 2; k++) rilievo(stella, .415 + k * .217, .606, .015, 0)
  C.scritta('tenne', 2.12, .415, 1.24, .074, { colore: '#fff8ea', alto: .30, serif: true, stile: 'rilievo' })
  C.scritta('LODGES & CHALETS', 1.93, .415, .842, .074, { colore: '#fff8ea', alto: .105 })
  C.in(1, () => {
    const bordo = M.T('metallo', 0x777675, { neve: .23 })
    for (const l of [-1, 1]) {
      C.smussa([-1.66, 1.01 + l * .615, .059], [1.66, 1.01 + l * .615, .059], .021, .016, bordo, .004)
      C.smussa([l * 1.65, .401, .059], [l * 1.65, 1.62, .059], .016, .021, bordo, .004)
      for (const y of [.467, 1.551]) {
        C.tondo([l * 1.569, y, .058], [l * 1.569, y, .07], .024, M.ferroA, 10)
        C.tondo([l * 1.569, y, .069], [l * 1.569, y, .078], .016, M.zinco, 6)
      }
    }
  })
}
