// Le misure dei disegni degli edifici, senza niente da disegnare: le usano anche i lavoratori che costruiscono fuori dalla pagina.
export const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
export const TAVOLE = 14 // quante assi in una ripetizione della texture del legno
/** Che cos'è ogni pezzo della muratura: il numero sta nell'attributo `strato`. Quelli da 5 a 9 non hanno disegno. */
export const STRATI = { legno: 0, scandole: 1, pietra: 2, intonaco: 3, conci: 4, tinta: 5, metallo: 6, neve: 7, drappo: 8, luce: 9, trave: 10, testa: 11, sasso: 12, tessuto: 13, bevanda: 14, schiuma: 15 }
/** I fogli della pila dei muri (public/muri), nell'ordine in cui stanno nella texture; quanti metri copre ognuno e il suo colore medio (sRGB). */
export const FOGLI = ['legno', 'scandole', 'pietra', 'intonaco', 'conci', 'trave', 'testa', 'sasso']
export const METRI = { legno: 2.3, scandole: 2.0, pietra: 3.0, intonaco: 3.0, conci: 2.6, trave: 2.3, testa: 1, sasso: 1.6, tinta: 1, metallo: 1, neve: 1, drappo: 1, luce: 1, tessuto: 1, bevanda: 1, schiuma: 1 }
export const STAMPA = 1024
/** Le caselle del foglio delle stampe: [x, y, largo, alto]. */
export const CASELLE = {
  cuori: [0, 0, 256, 256], barocco: [256, 0, 256, 256], fessure: [512, 0, 256, 256], rombi: [768, 0, 256, 256],
  ramo: [0, 256, 256, 256], ramo2: [256, 256, 256, 256], cassetta: [512, 256, 512, 256],
  corona: [0, 512, 256, 256], pelle: [256, 512, 256, 256], menu: [512, 512, 192, 256], menu2: [704, 512, 192, 256], zerbino: [896, 512, 128, 80], carta: [896, 592, 128, 176],
  festone: [0, 768, 512, 128], ramaglia: [0, 896, 512, 128], albero: [512, 768, 256, 256], quadretti: [768, 768, 128, 128], erba: [896, 768, 128, 128], legnetti: [768, 896, 256, 128],
}
/** Gli angoli di una casella, da usare come punti del disegno: sotto a sinistra, sotto a destra, sopra a destra, sopra a sinistra. */
export const ritaglio = (nome, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const [x, y, w, h] = CASELLE[nome], e = 1.5, X = (t) => (x + e + (w - 2 * e) * t) / STAMPA, Y = (t) => (y + h - e - (h - 2 * e) * t) / STAMPA; return [[X(u0), Y(v0)], [X(u1), Y(v0)], [X(u1), Y(v1)], [X(u0), Y(v1)]] }
