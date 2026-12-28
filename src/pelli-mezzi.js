// La pelle dei mezzi dei carabinieri, disegnata una volta: blu con la fascia rossa e il filo bianco, pannelli, rivetti, portelli, sale e neve in basso.
// Nessuno stemma e nessuna scritta. Le misure (z, y in metri) sono quelle di strumenti/mezzi.py.
const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); f(x, w, h); return c }
const BLU = '#14285a', BLU2 = '#0f1f49', ROSSO = '#b8141f', BIANCO = '#e9edf0'
const livrea=[BLU2,ROSSO,BIANCO]
/** Prepara un disegno in metri su due tele: il colore e il rilievo (grigio = piano). */
function pelle(W, H, [z0, z1, y0, y1], colore, rilievo) {
  const px = (w, h) => (z, y) => [(z - z0) / (z1 - z0) * w, (1 - (y - y0) / (y1 - y0)) * h]
  const arnesi = (x, w, h) => {
    const p = px(w, h), m = h / (y1 - y0), via = (L, chiudi) => { x.beginPath(); L.forEach(([z, y], i) => x[i ? 'lineTo' : 'moveTo'](...p(z, y))); if (chiudi) x.closePath() }
    /** Curva morbida per i punti. */
    const onda = (L) => { x.beginPath(); const Q = L.map(([z, y]) => p(z, y)); x.moveTo(...Q[0]); for (let i = 1; i < Q.length - 1; i++) x.quadraticCurveTo(...Q[i], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); x.lineTo(...Q.at(-1)) }
    return { x, w, h, p, m, via, onda, linea: (L, s, c, curva) => { (curva ? onda : via)(L); x.lineWidth = Math.max(1, s * m); x.strokeStyle = c; x.stroke() }, campo: (L, c) => { via(L, true); x.fillStyle = c; x.fill() }, rivetti: (a, b, passo, r, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / passo); x.fillStyle = c; for (let i = 0; i <= n; i++) { const [u, v] = p(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); x.beginPath(); x.arc(u, v, Math.max(0.9, r * m), 0, 7); x.fill() } } }
  }
  return { colore: tela(W, H, (x) => { x.fillStyle = BLU; x.fillRect(0, 0, W, H); colore(arnesi(x, W, H)) }), rilievo: tela(W / 2, H / 2, (x) => { x.fillStyle = '#808080'; x.fillRect(0, 0, W / 2, H / 2); rilievo(arnesi(x, W / 2, H / 2)) }) }
}
/** Sale secco e neve spruzzata, sempre più fitti verso il basso. */
function sporco({ x, w, h, p }, alto, n, forza) {
  const y = p(0, alto)[1], g = x.createLinearGradient(0, y, 0, h); g.addColorStop(0, 'rgba(196,206,218,0)'); g.addColorStop(1, `rgba(196,206,218,${forza})`); x.fillStyle = g; x.fillRect(0, y, w, h - y)
  for (let i = 0; i < n; i++) { const t = Math.sqrt(caso(i + 7)), v = y + (h - y) * t; x.fillStyle = `rgba(222,230,240,${0.06 + 0.3 * caso(i + 3) * t})`; x.beginPath(); x.ellipse(caso(i) * w, v, 0.6 + 2.4 * caso(i + 5) * t, 0.5 + 1.2 * caso(i + 9), 0, 0, 7); x.fill() }
}

// Disegno opaco della pattuglia alpina. Lo stesso riferimento UV conserva
// giunti, targhette, sfoghi e depositi di sale della carrozzeria originale.
function alpina({x,w,h}) {
  x.fillStyle='#596348';x.fillRect(0,0,w,h)
  for(let i=0;i<32;i++) {
    x.fillStyle=['#485340','#666c53','#414a3b','#70745a'][i%4]
    const a=caso(i+35)*w,b=caso(i+64)*h
    x.beginPath()
    for(let j=0;j<12;j++){
      const r=.55+.5*caso(i*25+j), u=r*Math.cos(j*Math.PI/6),v=r*Math.sin(j*Math.PI/6)
      x.lineTo(a+w*(u+.55*v)*.105,b+h*v*.135)
    }
    x.closePath();x.fill()
  }
}
export function pelleMotoslitta(militare=false) {
  return pelle(2048, 512, [-1.2, 1.6, 0.25, 0.95], (a) => {
    const { x, campo, linea } = a
    const [BLU2,ROSSO,BIANCO]=militare?['#374035','#30392e','#a6a688']:livrea
    if(militare)alpina(a)
    campo([[-1.2, 0.95], [1.6, 0.95], [1.6, 0.80], [-0.2, 0.80], [-1.2, 0.56]], BLU2) // più scuro sopra, contro i riflessi
    campo([[-1.2, 0.462], [-0.95, 0.468], [-0.62, 0.482], [-0.32, 0.545], [0.09, 0.60], [0.09, 0.545], [-0.3, 0.488], [-0.6, 0.44], [-0.95, 0.432], [-1.2, 0.432]], ROSSO); linea([[-1.2, 0.426], [-0.95, 0.425], [-0.6, 0.432], [-0.3, 0.479], [0.09, 0.536]], 0.005, BIANCO, true)
    campo([[1.2, 0.665], [1.6, 0.665], [1.6, 0.615], [1.2, 0.615]], ROSSO); linea([[1.2, 0.607], [1.6, 0.607]], 0.005, BIANCO)
    x.fillStyle = '#d8b21c'; const [u, v] = a.p(-0.13, 0.47); x.fillRect(u, v, 22, 14); x.fillStyle = '#15171b'; x.fillRect(u + 2, v + 8, 18, 2); x.fillRect(u + 2, v + 4, 12, 2) // etichetta d'avviso, illeggibile
    sporco(a, 0.5, 2600, 0.34)
  }, ({ linea, rivetti }) => { linea([[-0.36, 0.42], [-0.05, 0.43]], 0.004, '#303030'); rivetti([-0.95, 0.405], [-0.1, 0.385], 0.17, 0.007, '#d8d8d8'); rivetti([-0.32, 0.44], [-0.30, 0.6], 0.075, 0.006, '#d8d8d8') })
}

export function pelleElicottero(militare=false) {
  const pannelli = [[[-0.64, 0.80], [-0.64, 2.14]], [[-1.66, 0.86], [-1.62, 1.36]], [[0.27, 0.78], [0.27, 2.2]], [[-1.66, 2.14], [0.27, 2.17]], [[1.15, 0.95], [1.15, 2.3]], [[1.75, 1.3], [1.75, 2.25]], [[2.35, 1.6], [2.35, 2.2]], [[3.4, 1.8], [3.4, 2.25]], [[4.55, 1.9], [4.55, 2.3]], [[-2.1, 0.93], [1.15, 0.90]]], sportelli = [[0.52, 1.08, 0.46, 0.3], [1.28, 1.72, 0.3, 0.22], [0.86, 1.66, 0.2, 0.2], [2.6, 1.98, 0.26, 0.09]]
  return pelle(2048, 1024, [-2.5, 5.7, 0.55, 3.25], (a) => {
    const { x, campo, linea, p } = a
    const [BLU2,ROSSO,BIANCO]=militare?['#374035','#30392e','#a6a688']:livrea
    if(militare)alpina(a)
    // la fascia rossa nasce sottile sul muso, corre sotto le porte e sale fino alla deriva
    const su = [[-2.5, 1.235], [-1.7, 1.235], [-0.6, 1.245], [0.4, 1.30], [1.2, 1.56], [1.9, 1.86], [2.6, 2.015], [3.6, 2.085], [4.7, 2.15]], giu = [[4.7, 2.10], [3.6, 2.02], [2.6, 1.93], [1.9, 1.72], [1.2, 1.36], [0.4, 1.09], [-0.6, 1.055], [-1.7, 1.10], [-2.5, 1.18]]
    x.beginPath(); const Q = [...su, ...giu].map(([z, y]) => p(z, y)); x.moveTo(...Q[0]); for (let i = 1; i < Q.length; i++) { const b = Q[Math.min(i + 1, Q.length - 1)]; x.quadraticCurveTo(...Q[i], (Q[i][0] + b[0]) / 2, (Q[i][1] + b[1]) / 2) } x.closePath(); x.fillStyle = ROSSO; x.fill()
    linea(su.map(([z, y]) => [z, y + 0.03]), 0.016, BIANCO, true)
    campo([[4.9, 2.72], [5.7, 2.98], [5.7, 3.25], [4.9, 3.25]], ROSSO); linea([[4.9, 2.69], [5.7, 2.95]], 0.016, BIANCO) // la punta della deriva
    campo([[-2.5, 0.55], [2, 0.55], [2, 0.80], [-2.5, 0.80]], BLU2)
    // fuliggine dietro gli scarichi
    for (let i = 0; i < 260; i++) { const t = caso(i), [u, v] = p(1.62 + 1.5 * t, 2.40 - 0.10 * t + (caso(i + 4) - 0.5) * (0.12 + 0.12 * t)), r = 14 + 26 * caso(i + 8), g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, `rgba(10,10,12,${0.05 * (1 - t)})`); g.addColorStop(1, 'rgba(10,10,12,0)'); x.fillStyle = g; x.fillRect(u - r, v - r, 2 * r, 2 * r) }
    for (const L of pannelli) linea(L, 0.006, 'rgba(4,8,20,.75)'); for (const [z, y, l, h] of sportelli) { linea([[z, y], [z + l, y], [z + l, y + h], [z, y + h], [z, y]], 0.006, 'rgba(4,8,20,.7)') }
    for (const [z, y] of [[0.62, 1.03], [1.36, 1.67], [2.7, 1.95], [-0.5, 1.0]]) { const [i, j] = p(z, y); x.fillStyle = '#e4e7ea'; x.fillRect(i, j, 13, 3); x.fillRect(i, j + 5, 9, 2) } // targhette
    sporco(a, 1.0, 1200, 0.22)
  }, ({ linea, rivetti }) => {
    for (const L of pannelli) { linea(L, 0.012, '#2c2c2c'); for (const d of [-0.035, 0.035]) rivetti([L[0][0] + (L[0][0] === L[1][0] ? d : 0), L[0][1] + (L[0][0] === L[1][0] ? 0 : d)], [L[1][0] + (L[0][0] === L[1][0] ? d : 0), L[1][1] + (L[0][0] === L[1][0] ? 0 : d)], 0.05, 0.0055, '#b4b4b4') }
    for (const [z, y, l, h] of sportelli) { linea([[z, y], [z + l, y], [z + l, y + h], [z, y + h], [z, y]], 0.012, '#2c2c2c'); for (const [i, j] of [[0.03, 0.03], [l - 0.03, 0.03], [0.03, h - 0.03], [l - 0.03, h - 0.03]]) rivetti([z + i, y + j], [z + i, y + j + 0.001], 1, 0.011, '#dcdcdc') }
    for (let z = 2.5; z < 4.5; z += 0.3) rivetti([z, 1.8], [z, 2.3], 0.05, 0.005, '#acacac')
  })
}

/** Il manometro del cannone: tacche e zona rossa. */
export const manometro = () => tela(256, 256, (x) => { x.fillStyle = '#f4f1e4'; x.fillRect(0, 0, 256, 256); x.lineWidth = 20; x.strokeStyle = '#d4202a'; x.beginPath(); x.arc(128, 128, 96, -0.35, 0.785); x.stroke(); for (let i = 0; i <= 30; i++) { const a = 2.356 + i / 30 * 4.712, k = i % 5 ? 92 : 78; x.strokeStyle = '#17191c'; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(128 + Math.cos(a) * k, 128 + Math.sin(a) * k); x.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); x.stroke() } })
/** Strumenti accesi: quadranti, schermo, spie. */
export const cruscotto = () => tela(512, 256, (x, W, H) => {
  x.fillStyle = '#0a0c10'; x.fillRect(0, 0, W, H)
  const tondo = (u, v, r, q, col) => { x.fillStyle = '#05070a'; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); x.strokeStyle = '#5b6470'; x.lineWidth = 4; x.stroke(); for (let i = 0; i <= 20; i++) { const a = 2.36 + i / 20 * 4.71, k = i % 5 ? 0.86 : 0.76; x.strokeStyle = i > 16 ? '#ff4433' : '#e8eef4'; x.lineWidth = i % 5 ? 2 : 4; x.beginPath(); x.moveTo(u + Math.cos(a) * r * k, v + Math.sin(a) * r * k); x.lineTo(u + Math.cos(a) * r * 0.94, v + Math.sin(a) * r * 0.94); x.stroke() } const a = 2.36 + q * 4.71; x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * r * 0.8, v + Math.sin(a) * r * 0.8); x.stroke(); x.fillStyle = '#20252c'; x.beginPath(); x.arc(u, v, r * 0.14, 0, 7); x.fill() }
  tondo(100, 128, 84, 0.42, '#ff5a2a'); tondo(412, 128, 84, 0.3, '#ff5a2a'); x.fillStyle = '#0d3140'; x.fillRect(204, 52, 104, 112); x.fillStyle = '#8fe3ff'; x.fillRect(220, 74, 46, 9); x.fillRect(220, 94, 70, 9); for (let i = 0; i < 7; i++) x.fillRect(220 + i * 11, 146 - i * 5, 7, 6 + i * 5)
  for (let i = 0; i < 4; i++) { x.fillStyle = ['#2bd46a', '#ffb020', '#3a86ff', '#ff3b30'][i]; x.beginPath(); x.arc(215 + i * 27, 198, 7, 0, 7); x.fill() }
})
/** Similpelle della sella: grana fitta e trapunta nella parte bassa. */
export const similpelle = () => tela(512, 512, (x, W, H) => { x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); for (let i = 0; i < 15000; i++) { const g = 128 + (caso(i) - 0.5) * 80; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.arc(caso(i + 1) * W, caso(i + 2) * H, 1 + 1.6 * caso(i + 3), 0, 7); x.fill() } x.strokeStyle = '#2b2b2b'; x.lineWidth = 5; for (let j = 1; j < 6; j++) { x.beginPath(); x.moveTo(70, j * 38); x.lineTo(442, j * 38); x.stroke() } })
