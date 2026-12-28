// Le marche del gioco: tutte inventate, in tono di parodia. Nomi, segni e motti sono nostri: nessun logo vero, nessuna copia quasi uguale.
// Un posto solo per tutti. Come si usa:
//   MARCHE.bortolo                                  → { id, nome, motto, cosa, colori: { fondo, segno, filo }, carattere, … }
//   marcaPer('sci', n)                              → una marca adatta (sci, tavola, scarponi, attacchi, bastoni, casco, occhiali, guanti, giacca, piumino, lana, zaino, bevanda, sciolina, camera, servizi), sempre la stessa per lo stesso n
//   logo(x, 'bortolo', cx, cy, largo, { come, colore, filo, giro })   disegna su una tela 2D. come: 'segno', 'scritta', 'riga' (segno e nome), 'pila' (segno sopra), 'toppa' (targhetta col fondo)
//   segno(x, id, cx, cy, raggio, colore, filo)      solo il simbolo
//   foglio(id, { come, materia, largo, usura })     → { colore, rilievo, alto } due tele già pronte. materia: 'stampa', 'ricamo', 'gomma', 'incisa' (metallo o plastica), 'adesivo'
//   materiale(id, opz)                              → MeshStandardMaterial trasparente con colore e rilievo (in comune fra chi chiede la stessa cosa)
//   targa(id, larghezza in metri, opz)              → Mesh sottile da appoggiare su un oggetto; piega: raggio in metri se la superficie è tonda (asse y)
//   await caratteri()                               → prima di disegnare scritte appena parte il gioco (dopo non serve)
//   atlante()                                       → una tela di 16 fasce con tutte le scritte, per chi disegna nel pixel (gente in pista e ai rifugi)
import * as THREE from 'three'

const T = Math.PI * 2, caso = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const tela = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const P = (x, c, d) => { x.fillStyle = c; x.fill(new Path2D(d)) }, L = (x, c, s, d) => { x.strokeStyle = c; x.lineWidth = s; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)) }, O = (x, c, a, b, r, r2 = r, g = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, r2, g, 0, T); x.fill() }, C = (x, c, s, a, b, r, da = 0, fin = T) => { x.strokeStyle = c; x.lineWidth = s; x.lineCap = 'butt'; x.beginPath(); x.arc(a, b, r, da, fin); x.stroke() }

/** I caratteri delle scritte: chi disegna una marca appena il gioco parte aspetta questa promessa, se no esce il carattere di ripiego. */
let caratteriP = null
export const caratteri = () => (caratteriP ??= typeof document === 'undefined' ? Promise.resolve() : Promise.all([import('@fontsource/barlow-condensed/latin-800.css'), import('@fontsource/barlow-condensed/latin-800-italic.css'), import('@fontsource/barlow-condensed/latin-700.css')]).then(() => Promise.all(['700 40px', '800 40px', 'italic 800 40px'].map((f) => document.fonts.load(f + ' "Barlow Condensed"')))).catch(() => {}))

// ───────── I segni: ognuno in un quadrato da −50 a 50, con due colori: s il segno, f il filo (o il vuoto)
const SEGNI = {
  // il castoro che rosica la punta dello sci
  rosicone(x, s, f) { P(x, s, 'M-44 -30 Q-20 -48 0 -34 Q20 -48 44 -30 L36 8 Q18 -6 0 -6 Q-18 -6 -36 8 Z'); P(x, s, 'M-17 0 L-1.5 0 L-1.5 42 Q-17 44 -18 30 Z M1.5 0 L17 0 L18 30 Q17 44 1.5 42 Z'); P(x, f, 'M-30 -22 L-10 -14 L-28 -8 Z M30 -22 L10 -14 L28 -8 Z') },
  // la fetta di soppressa
  soppressa(x, s, f) { O(x, s, 0, 0, 46, 42); C(x, f, 4, 0, 0, 35); for (const [a, b, r] of [[-14, -14, 7], [10, -18, 5], [18, 4, 7.5], [-4, 6, 5], [-20, 10, 4.5], [4, 22, 6.5], [-2, -28, 3.5]]) O(x, f, a, b, r, r * 0.72, a) },
  // l'osso con le lamine
  anatomica(x, s, f) { x.save(); x.rotate(-0.72); P(x, s, 'M-30 -9 L30 -9 Q28 -24 40 -23 Q52 -20 45 -6 Q50 0 45 6 Q52 20 40 23 Q28 24 30 9 L-30 9 Q-28 24 -40 23 Q-52 20 -45 6 Q-50 0 -45 -6 Q-52 -20 -40 -23 Q-28 -24 -30 -9 Z'); L(x, f, 3.5, 'M-24 0 L24 0'); x.restore() },
  // l'ariete a testa bassa, col cerotto
  testadura(x, s, f) { P(x, s, 'M0 -34 Q26 -36 30 -10 Q30 20 0 46 Q-30 20 -30 -10 Q-26 -36 0 -34 Z'); L(x, s, 12, 'M-16 -30 Q-46 -40 -44 -10 Q-42 10 -30 6 M16 -30 Q46 -40 44 -10 Q42 10 30 6'); O(x, f, -12, 6, 4); O(x, f, 12, 6, 4); x.save(); x.translate(6, -16); x.rotate(0.6); x.fillStyle = f; x.beginPath(); x.roundRect(-13, -4, 26, 8, 3); x.roundRect(-4, -13, 8, 26, 3); x.fill(); x.restore() },
  // il pesce che ha abboccato a una curva
  pescatore(x, s, f) { P(x, s, 'M-46 -4 Q-20 -34 16 -14 L40 -32 Q34 -4 42 24 L16 6 Q-20 26 -46 -4 Z'); O(x, f, -24, -8, 4.5); L(x, f, 3.5, 'M-8 -17 Q0 -4 -8 10'); L(x, s, 5, 'M-46 -4 Q-52 30 -24 38 Q-8 40 -8 28 M-8 28 L-16 32') },
  // la bussola storta
  nordovest(x, s, f) { C(x, s, 7, 0, 0, 42); x.save(); x.rotate(-0.78); P(x, s, 'M0 -40 L11 0 L0 7 L-11 0 Z'); L(x, s, 4, 'M0 7 L-11 0 L0 34 L11 0 Z'); x.restore(); for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * T / 4); x.fillStyle = f; x.fillRect(-2.5, -45, 5, 7); x.restore() } },
  // l'occhio stanco con due borse sotto
  occhiaia(x, s, f) { P(x, s, 'M-48 -8 Q0 -50 48 -8 Q0 26 -48 -8 Z'); O(x, f, 0, -10, 15); O(x, s, 0, -10, 7); L(x, f, 4, 'M-34 -14 Q0 -34 34 -14'); L(x, s, 6, 'M-34 14 Q0 38 34 14 M-22 30 Q0 46 22 30') },
  // il daino con i palchi che fanno la stradina
  dainone(x, s, f) { P(x, s, 'M-13 2 Q0 -8 13 2 L9 34 Q0 48 -9 34 Z M-15 2 L-34 -6 L-18 12 Z M15 2 L34 -6 L18 12 Z'); L(x, s, 6, 'M-7 -2 Q-12 -24 -34 -30 M-15 -18 Q-20 -34 -14 -44 M-26 -27 Q-38 -34 -36 -46 M7 -2 Q12 -24 34 -30 M15 -18 Q20 -34 14 -44 M26 -27 Q38 -34 36 -46'); O(x, f, -5, 14, 2.6); O(x, f, 5, 14, 2.6); O(x, f, 0, 34, 4.5, 3.4) },
  // il boccale colmo
  colmo(x, s, f) { P(x, s, 'M-28 -12 L20 -12 L16 44 L-24 44 Z'); L(x, s, 8, 'M19 -2 Q42 -4 40 14 Q38 32 17 30'); for (const [a, b, r] of [[-26, -20, 12], [-10, -30, 14], [8, -27, 13], [21, -17, 9]]) O(x, s, a, b, r); L(x, f, 5, 'M-32 -9 Q-20 -1 -12 -9 Q0 0 8 -9 Q16 -3 24 -9'); for (const a of [-14, -4, 6]) L(x, f, 4, `M${a} 6 L${a * 0.95} 34`) },
  // chi ha preso la botta: stelline in tondo
  kappao(x, s, f) { const st = (a, b, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, u = i / 10 * T; x[i ? 'lineTo' : 'moveTo'](a + Math.sin(u) * q, b - Math.cos(u) * q) } x.closePath(); x.fill() }; x.fillStyle = s; st(-34, -20, 13); st(0, -36, 13); st(34, -20, 13); O(x, s, 0, 16, 30, 28); L(x, f, 5, 'M-18 4 L-6 16 M-6 4 L-18 16 M6 4 L18 16 M18 4 L6 16'); L(x, f, 5, 'M-10 30 Q0 22 10 30') },
  // i baffi del nonno
  bortolo(x, s, f) { P(x, s, 'M0 -8 Q14 -24 28 -10 Q38 2 50 -10 Q48 20 24 20 Q8 20 0 6 Q-8 20 -24 20 Q-48 20 -50 -10 Q-38 2 -28 -10 Q-14 -24 0 -8 Z'); O(x, s, 0, -26, 9, 8); L(x, f, 3, 'M8 2 Q22 -6 36 6 M-8 2 Q-22 -6 -36 6') },
  // il lecca-lecca con la rotella del bastoncino
  leccalecca(x, s, f) { O(x, s, 0, -14, 31); x.strokeStyle = f; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60 * T * 2.3, r = 2 + i / 60 * 24; x[i ? 'lineTo' : 'moveTo'](Math.cos(u) * r, -14 + Math.sin(u) * r) } x.stroke(); L(x, s, 7, 'M0 18 L0 48'); L(x, s, 4, 'M-12 41 L12 35 M-12 35 L12 41') },
  // il toro che si è messo comodo
  toroseduto(x, s, f) { P(x, s, 'M-20 -14 Q0 -30 20 -14 Q34 10 30 40 L-30 40 Q-34 10 -20 -14 Z'); P(x, s, 'M-44 30 L-20 20 L-16 44 L-46 44 Z M44 30 L20 20 L16 44 L46 44 Z'); L(x, s, 8, 'M-17 -18 Q-36 -22 -34 -42 M17 -18 Q36 -22 34 -42'); O(x, f, -8, -8, 3); O(x, f, 8, -8, 3); C(x, f, 3.5, 0, 6, 6, 0.3, 2.85); L(x, f, 3, 'M-16 26 Q0 34 16 26') },
  // la lumaca a tutta velocità
  lumacone(x, s, f) { O(x, s, 6, -8, 27); C(x, f, 5, 6, -8, 17, -2.6, 2.2); C(x, f, 5, 8, -7, 8, -2.6, 1.8); P(x, s, 'M-48 22 Q-20 14 0 18 L34 18 Q46 14 46 -4 L50 -22 L42 -10 L36 -24 L36 -2 Q30 28 48 30 L-48 30 Z'); L(x, s, 5, 'M-46 -20 L-28 -20 M-50 -6 L-26 -6 M-46 8 L-28 8') },
  // il calibro che misura il niente
  tecnicamente(x, s, f) { P(x, s, 'M-46 -30 L46 -30 L46 -16 L-20 -16 L-20 34 L-30 22 L-30 -4 L-46 -16 Z'); P(x, s, 'M2 -12 L22 -12 L22 34 L12 24 L12 0 L2 -4 Z'); for (let i = 0; i < 9; i++) { x.fillStyle = f; x.fillRect(-38 + i * 9.5, -30, 2.6, i % 2 ? 5 : 8) } },
  // il vortice col cappello che vola
  bufera(x, s, f) { L(x, s, 9, 'M-44 -14 Q-10 -40 26 -22 Q44 -8 26 2 Q8 8 6 -6'); L(x, s, 9, 'M-36 10 Q0 -2 32 16 Q46 28 30 38 Q14 44 12 30'); L(x, s, 9, 'M-46 30 Q-26 22 -8 28'); O(x, f, 34, -34, 7); O(x, s, 34, -34, 5) },
  // la rotonda senza uscita
  girello(x, s, f) { for (let i = 0; i < 3; i++) { x.save(); x.rotate(i * T / 3); C(x, s, 13, 0, 0, 31, -2.35, -0.7); P(x, s, 'M36 -34 L31 -4 L8 -22 Z'); x.restore() } O(x, s, 0, 0, 9) },
  // l'oca che dorme nella sua piuma
  piumone(x, s, f) { P(x, s, 'M-46 20 Q-48 -8 -12 -10 Q10 -10 14 -30 Q20 -46 34 -38 L49 -32 L36 -26 Q36 -4 40 8 Q42 34 0 36 Q-38 38 -46 20 Z'); L(x, f, 3.5, 'M24 -31 Q28 -28 32 -31'); for (const [a, b] of [[-30, 8], [-12, 4], [6, 8], [-20, 20], [-2, 20]]) L(x, f, 3.5, `M${a} ${b} Q${a + 8} ${b + 9} ${a + 16} ${b}`) },
  // la buccia di banana
  scivolino(x, s, f) { P(x, s, 'M-4 -44 L8 -44 Q8 -30 14 -18 Q40 -6 46 28 Q28 18 14 4 Q14 26 0 42 Q-14 26 -14 4 Q-28 18 -46 28 Q-40 -6 -14 -18 Q-8 -30 -4 -44 Z'); L(x, f, 3.5, 'M0 -26 L0 24 M10 -8 Q26 0 34 14 M-10 -8 Q-26 0 -34 14') },
  // la nonna che fa il pieno
  nonnafuel(x, s, f) { O(x, s, 0, -34, 12); O(x, s, 0, -4, 28, 27); O(x, f, -11, -6, 8.5); O(x, f, 11, -6, 8.5); O(x, s, -11, -6, 5); O(x, s, 11, -6, 5); L(x, f, 3.5, 'M-3 -6 L3 -6 M-9 10 Q0 18 9 10'); P(x, s, 'M-34 48 Q-30 22 0 24 Q30 22 34 48 Z'); L(x, f, 4, 'M-16 36 L-4 36 L0 30 L6 42 L10 36 L18 36') },
  // la mano di ghiacciolo
  gelomio(x, s, f) { for (const [a, h] of [[-24, 30], [-8, 40], [8, 42], [24, 34]]) { x.fillStyle = s; x.beginPath(); x.roundRect(a - 7, -h - 4, 14, h + 14, 7); x.fill() } P(x, s, 'M-31 0 L31 0 L28 22 Q14 30 8 22 L4 44 L-3 24 Q-14 30 -20 22 L-24 38 L-31 14 Z'); P(x, s, 'M28 2 Q44 -8 48 -16 Q52 0 30 18 Z'); L(x, f, 3.5, 'M-24 -20 L-24 -8 M-8 -30 L-8 -10') },
  // la volpe che fa finta di niente
  volpina(x, s, f) { P(x, s, 'M-42 -40 L-16 -22 Q0 -28 16 -22 L42 -40 Q44 -4 28 14 L0 44 L-28 14 Q-44 -4 -42 -40 Z'); P(x, f, 'M-27 10 Q-12 6 -4 30 L0 36 L4 30 Q12 6 27 10 L0 40 Z'); L(x, f, 4, 'M-24 -4 Q-16 -10 -9 -3 M24 -4 Q16 -10 9 -3') },
  // la tartaruga con la camera in testa
  vadopiano(x, s, f) { P(x, s, 'M-40 20 Q-38 -20 -4 -20 Q28 -20 32 20 Z'); P(x, s, 'M28 4 Q34 -14 46 -8 Q54 0 46 12 L30 20 Z M-32 20 L-14 20 L-18 36 L-32 36 Z M10 20 L28 20 L30 36 L14 36 Z'); L(x, f, 3.5, 'M-24 16 L-14 -4 L6 -4 L16 16 M-14 -4 L-20 -14 M6 -4 L12 -14'); x.fillStyle = s; x.beginPath(); x.roundRect(28, -34, 22, 17, 4); x.fill(); O(x, f, 39, -25.5, 5) },
}

// ───────── Il campionario. carattere: { peso, corsivo, passo (spazio fra le lettere, in corpi), stretto, serif, taglio } — taglio: una riga che attraversa la scritta
const M = (nome, motto, cosa, fondo, segno, filo, carattere = {}) => ({ nome, motto, cosa, colori: { fondo, segno, filo }, carattere })
export const MARCHE = {
  rosicone: M('ROSICONE', 'Ho perso, ma la pista era storta', ['sci', 'bastoni', 'giacca'], '#c8102e', '#ffffff', '#141418', { peso: 800, corsivo: true, taglio: 0.52 }),
  soppressa: M('SOPPRESSA', 'Salumi tecnici dal 1974', ['scarponi', 'zaino', 'sci'], '#7a1622', '#f6d9c8', '#e8472f', { peso: 800, passo: 0.02 }),
  anatomica: M('ANATOMICA', 'Senti ogni osso', ['sci', 'attacchi', 'scarponi'], '#0e5f63', '#e9f7f2', '#ff7a2f', { peso: 700, corsivo: true, passo: 0.05 }),
  testadura: M('TESTADURA', 'Provaci tu, col palo', ['casco', 'sci', 'occhiali'], '#1b1d22', '#ffd021', '#1b1d22', { peso: 800, stretto: 0.92 }),
  pescatore: M('PESCATORE', 'Prima o poi abbocchi', ['sci', 'tavola', 'attacchi'], '#0b3f8a', '#ffffff', '#ffb000', { peso: 700, passo: 0.08 }),
  nordovest: M('NORDOVEST', 'La parete sbagliata', ['giacca', 'zaino', 'piumino', 'guanti'], '#16191d', '#ff9d1e', '#ffffff', { peso: 700, passo: 0.14 }),
  occhiaia: M('OCCHIAIA', 'Dormirai a maggio', ['occhiali', 'casco'], '#2b1a4d', '#d7ff3f', '#2b1a4d', { peso: 800, corsivo: true, stretto: 1.12, taglio: 0.3 }),
  dainone: M('DAINONE', 'Cadere con dignità', ['guanti', 'giacca', 'casco'], '#8c1c13', '#fff3df', '#1a1210', { peso: 800, passo: 0.03 }),
  colmo: M('COLMO', 'Fino all’orlo', ['giacca', 'piumino', 'lana'], '#f2b01e', '#4a2208', '#fff7df', { peso: 800, corsivo: true, passo: 0.04 }),
  kappao: M('KAPPAÒ', 'Ti rialzi domani', ['tavola', 'casco', 'sci'], '#ff4e1f', '#111214', '#ffffff', { peso: 800, corsivo: true, stretto: 1.05 }),
  bortolo: M('BORTOLO', 'Tavole piallate a mano, forse', ['tavola', 'lana', 'attacchi'], '#2e4a2b', '#f0e3c0', '#c98a2b', { peso: 700, serif: true, passo: 0.05 }),
  leccalecca: M('LECCALECCA', 'Il bastoncino, quello buono', ['bastoni', 'guanti'], '#ff3f8e', '#ffffff', '#ffd9ea', { peso: 700, corsivo: false, passo: 0.01 }),
  toroseduto: M('TORO SEDUTO', 'Ti mette a sedere', ['bevanda', 'servizi', 'casco'], '#1746a0', '#e6e9ee', '#e8232a', { peso: 800, stretto: 0.95 }),
  lumacone: M('LUMACONE', 'Energia, ma con calma', ['bevanda', 'casco', 'tavola'], '#101510', '#9be22d', '#101510', { peso: 800, corsivo: true, taglio: 0.6 }),
  tecnicamente: M('TECNICAMENTE', 'Tecnicamente fermi', ['scarponi', 'attacchi', 'bastoni'], '#e5e7ea', '#1f2933', '#ff5a1f', { peso: 700, passo: 0.02 }),
  bufera: M('BUFERA', 'Chi ha chiuso il rifugio?', ['sci', 'giacca', 'occhiali'], '#12324f', '#8fe3ff', '#ffffff', { peso: 800, corsivo: true, passo: 0.1 }),
  girello: M('GIRELLO', 'Alla terza uscita', ['casco', 'occhiali'], '#f4f4f1', '#0f7a4c', '#f2552c', { peso: 800, stretto: 1.08 }),
  piumone: M('PIUMONE', 'Cinque minuti ancora', ['piumino', 'lana', 'guanti'], '#23314a', '#f7f2e6', '#e8b23c', { peso: 700, serif: true, corsivo: true, passo: 0.02 }),
  scivolino: M('SCIVOLINO', 'Sciolina e buccia di banana', ['sciolina', 'servizi', 'sci'], '#ffe02e', '#1b1b1b', '#e4572e', { peso: 800, corsivo: true }),
  nonnafuel: M('NONNA FUEL', 'Hai mangiato?', ['bevanda', 'servizi', 'zaino'], '#e23b2e', '#fff1d6', '#7a140d', { peso: 800, passo: 0.02 }),
  gelomio: M('GELOMIO', 'Le dita sono un’opinione', ['guanti', 'lana'], '#d9f3ff', '#0c5fa8', '#ff4d6d', { peso: 800, corsivo: true, passo: 0.02 }),
  volpina: M('VOLPINA', 'Io non c’ero', ['sci', 'zaino', 'giacca'], '#d9591c', '#fff6ea', '#23140c', { peso: 700, passo: 0.06 }),
  vadopiano: M('VADOPIANO', 'Quattro ore di video, sempre l’ovovia', ['camera', 'occhiali', 'zaino'], '#1f2b33', '#35d0ba', '#1f2b33', { peso: 700, corsivo: true }),
}
for (const id in MARCHE) MARCHE[id].id = id
export const ELENCO = Object.keys(MARCHE)
const PER = {}; for (const id of ELENCO) for (const c of MARCHE[id].cosa) (PER[c] ??= []).push(id)
/** Una marca adatta a quella cosa: lo stesso numero dà sempre la stessa. */
export const marcaPer = (cosa, n = 0) => { const l = PER[cosa] ?? ELENCO; return l[Math.floor(caso(n * 3 + cosa.length * 7) * l.length) % l.length] }
export const marchePer = (cosa) => PER[cosa] ?? []

// ───────── Disegnare
const carta = (m, px) => { const k = m.carattere; return `${k.corsivo ? 'italic ' : ''}${k.peso ?? 800} ${px}px ${k.serif ? 'Georgia, "Noto Serif", "Times New Roman", serif' : '"Barlow Condensed", "Arial Narrow", sans-serif'}` }
/** Il simbolo da solo, dentro un cerchio di raggio r. */
export function segno(x, id, cx, cy, r, colore = MARCHE[id].colori.segno, filo = MARCHE[id].colori.filo) { x.save(); x.translate(cx, cy); x.scale(r / 50, r / 50); SEGNI[id](x, colore, filo); x.restore() }
const larga = (x, m, px) => { x.font = carta(m, px); x.letterSpacing = `${(m.carattere.passo ?? 0) * px}px`; return x.measureText(m.nome).width * (m.carattere.stretto ?? 1) }
function scritta(x, m, cx, cy, largo, colore, vuoto) {
  x.save(); const w1 = larga(x, m, 100), px = 100 * largo / w1; larga(x, m, px); x.translate(cx, cy); x.scale(m.carattere.stretto ?? 1, 1); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = colore; x.fillText(m.nome, (m.carattere.passo ?? 0) * px / 2, px * 0.35)
  if (m.carattere.taglio && vuoto !== null) { const y = px * (0.35 - 0.7 * m.carattere.taglio), h = Math.max(1, px * 0.045), W = largo / (m.carattere.stretto ?? 1); if (vuoto) { x.fillStyle = vuoto; x.fillRect(-W * 0.52, y, W * 1.04, h) } else x.clearRect(-W * 0.52, y, W * 1.04, h) } x.restore(); return px
}
/** Quanto è alto un logo largo 1. */
export function proporzione(id, come = 'riga') { const m = MARCHE[id], x = (proporzione.x ??= tela(8, 8).getContext('2d')), a = 100 / larga(x, m, 100); return come === 'segno' ? 1 : come === 'scritta' ? a * 0.78 : come === 'riga' ? 1 / (1.22 + 1 / (a * 0.86)) * 1.06 : come === 'pila' ? a * 0.8 + 0.56 : 1 / (1.22 + 1 / (a * 0.86)) * 1.06 / 0.86 + 0.06 }
/** Il logo centrato in (cx, cy), largo quanto si vuole. Restituisce l'altezza usata. */
export function logo(x, id, cx, cy, largo, { come = 'riga', colore, filo, fondo, giro = 0, taglio } = {}) {
  const m = MARCHE[id], c = colore ?? m.colori.segno, f = filo ?? m.colori.filo, v = taglio === undefined ? null : taglio, h = largo * proporzione(id, come); x.save(); x.translate(cx, cy); if (giro) x.rotate(giro)
  if (come === 'segno') segno(x, id, 0, 0, largo / 2, c, f)
  else if (come === 'scritta') scritta(x, m, 0, 0, largo, c, v)
  else if (come === 'riga') { const s = h / 1.06; segno(x, id, -largo / 2 + s / 2, 0, s / 2, c, f); scritta(x, m, s * 0.61, 0, largo - s * 1.22, c, v) }
  else if (come === 'pila') { segno(x, id, 0, -h / 2 + largo * 0.26, largo * 0.26, c, f); scritta(x, m, 0, h / 2 - largo * (h / largo - 0.56) * 0.46, largo, c, v) }
  else { x.fillStyle = fondo ?? m.colori.fondo; x.beginPath(); x.roundRect(-largo / 2, -h / 2, largo, h, h * 0.18); x.fill(); logo(x, id, 0, 0, largo * 0.86, { come: 'riga', colore: c, filo: f, taglio }) }
  x.restore(); return h
}
const FOGLI = new Map()
/** Due tele: colore (trasparente attorno) e rilievo in grigio. */
export function foglio(id, { come = 'riga', materia = 'stampa', largo = 512, usura = 0.15, colore, filo, fondo, scritto = null } = {}) {
  const k = [id, come, materia, largo, usura, colore, filo, fondo].join(); if (!scritto && FOGLI.has(k)) return FOGLI.get(k)
  const h = Math.max(8, Math.ceil(largo * proporzione(id, come))), bordo = Math.ceil(largo * 0.03), W = largo, H = h + bordo * 2, a = tela(W, H), b = tela(W, H), x = a.getContext('2d', { willReadFrequently: true }), y = b.getContext('2d', { willReadFrequently: true })
  if (scritto) scritto(x, W, H); else logo(x, id, W / 2, H / 2, W - bordo * 2, { come: materia === 'adesivo' ? 'toppa' : come, colore, filo, fondo, taglio: materia === 'adesivo' ? undefined : '' })
  const A = x.getImageData(0, 0, W, H), D = A.data, R = y.createImageData(W, H), r = R.data, alfa = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : D[(j * W + i) * 4 + 3] / 255), g = Math.max(2, Math.round(largo / 170))
  const pien = Float32Array.from({ length: W * H }, (_, i) => D[i * 4 + 3] / 255)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 4, v = pien[j * W + i]; let q = 0.5
    if (materia === 'ricamo') { // fili a satin: pendono di lato, colore contro colore, e il bordo è tondo
      const tono = (D[o] * 3 + D[o + 1] * 6 + D[o + 2]) / 2550, verso = tono > 0.5 ? 1 : -1, filo2 = Math.abs(((i * 0.55 + verso * j) / g % 1 + 1) % 1 - 0.5) * 2, dentro = Math.min(alfa(i - g, j), alfa(i + g, j), alfa(i, j - g), alfa(i, j + g)); q = 0.5 + v * (0.12 + 0.22 * dentro + 0.16 * (1 - filo2)); const l = 0.72 + 0.36 * (1 - filo2) - 0.12 * (1 - dentro); for (let c = 0; c < 3; c++) D[o + c] = Math.min(255, D[o + c] * l) }
    else if (materia === 'gomma') { const dentro = Math.min(alfa(i - g, j), alfa(i + g, j), alfa(i, j - g), alfa(i, j + g)); q = 0.5 + v * (0.2 + 0.3 * dentro) }
    else if (materia === 'incisa') { const dentro = Math.min(alfa(i - g, j), alfa(i + g, j), alfa(i, j - g), alfa(i, j + g)); q = 0.5 - v * (0.15 + 0.3 * dentro); for (let c = 0; c < 3; c++) D[o + c] *= 0.72 + 0.28 * alfa(i, j - g) }
    else if (materia === 'adesivo') q = 0.5 + v * 0.1; else q = 0.5 + v * 0.06
    if (usura) { const n = caso(Math.floor(i / g / 2) + Math.floor(j / g / 2) * 131) * 0.5 + caso(Math.floor(i / g / 7) * 3 + Math.floor(j / g / 6) * 57) * 0.5, m = materia === 'ricamo' ? 0.35 : 1; if (n > 1 - usura * 0.62) D[o + 3] *= 1 - m * 0.85; else if (n > 1 - usura) D[o + 3] *= 1 - m * 0.35 }
    r[o] = r[o + 1] = r[o + 2] = q * 255; r[o + 3] = 255
  }
  x.putImageData(A, 0, 0); y.putImageData(R, 0, 0); const F = { colore: a, rilievo: b, alto: H / W }; if (!scritto) FOGLI.set(k, F); return F
}
const MATERIE = new Map(), ASPETTO = { stampa: [0.55, 0, 0.4], ricamo: [0.7, 0, 2.2], gomma: [0.42, 0, 2.4], incisa: [0.4, 0.25, 2.2], adesivo: [0.3, 0, 0.6] }
export function materiale(id, opz = {}) {
  const k = id + JSON.stringify(opz); let m = MATERIE.get(k); if (m) return m; const F = foglio(id, opz), [ru, me, ri] = ASPETTO[opz.materia ?? 'stampa'], t = (c, s) => { const q = new THREE.CanvasTexture(c); q.anisotropy = 4; if (s) q.colorSpace = THREE.SRGBColorSpace; return q }
  m = new THREE.MeshStandardMaterial({ map: t(F.colore, true), bumpMap: t(F.rilievo), bumpScale: ri, roughness: ru, metalness: me, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.userData.condivisa = true; m.userData.alto = F.alto; MATERIE.set(k, m); return m
}
/** Un'etichetta larga `largo` metri che guarda verso +z. piega: raggio (m) della superficie tonda su cui sta, attorno all'asse y. */
export function targa(id, largo, { piega = 0, ...opz } = {}) {
  const m = materiale(id, opz), g = new THREE.PlaneGeometry(largo, largo * m.userData.alto, piega ? 12 : 1, 1); if (piega) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / piega; p.setXYZ(i, Math.sin(a) * piega, p.getY(i), (Math.cos(a) - 1) * piega) } g.computeVertexNormals() }
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.userData.condivisa = true; return o
}

// ───────── L'atlante per chi disegna nel pixel: 2 colonne × 16 righe, ogni casella 8:1 per la scritta; il canale rosso è la scritta, il verde il filo.
export const POSTI_ATLANTE = [...ELENCO, 'carabinieri', 'fiamma', 'maestro', 'soccorso', 'esercito']
/** La fiamma del nostro carabiniere: una granata tonda con cinque lingue, disegnata da noi. Non è lo stemma dell'Arma. */
export function fiamma(x, cx, cy, r, colore = '#e9e4d2', filo = '#b8141f') {
  x.save(); x.translate(cx, cy); x.scale(r / 50, r / 50); P(x, colore, 'M-16 12 Q-36 -2 -30 -24 Q-22 -14 -18 -12 Q-24 -30 -10 -46 Q-8 -30 0 -22 Q4 -36 16 -44 Q12 -26 20 -12 Q26 -18 28 -28 Q38 -4 16 12 Z'); P(x, filo, 'M-8 10 Q-18 0 -12 -14 Q-6 -8 -4 -4 Q0 -14 8 -20 Q6 -8 11 -2 Q12 6 8 10 Z'); O(x, colore, 0, 28, 19); C(x, filo, 3.5, 0, 28, 13); L(x, colore, 5, 'M-18 10 L18 10'); x.restore()
}
let ATL = null
export function atlante(lato = 1024) {
  if (ATL) return ATL; const c = tela(lato, lato), x = c.getContext('2d'), w = lato / 2, h = lato / 16; x.fillStyle = '#000'; x.fillRect(0, 0, lato, lato); const R = '#ff0000', G = '#00ff00'
  POSTI_ATLANTE.forEach((id, i) => { const cx = (i % 2 + 0.5) * w, cy = (Math.floor(i / 2) + 0.5) * h; x.save(); x.beginPath(); x.rect(cx - w / 2, cy - h / 2, w, h); x.clip()
    if (MARCHE[id]) { const s = h * 0.86; const W = Math.min(w - h * 1.4, larga(x, MARCHE[id], h * 0.98)), x0 = cx - (s * 1.25 + W) / 2; segno(x, id, x0 + s / 2, cy, s / 2, R, G); scritta(x, MARCHE[id], x0 + s * 1.25 + W / 2, cy, W, R, '#000') }
    else if (id === 'fiamma') fiamma(x, cx, cy, h * 0.46, R, G)
    else { x.font = `800 ${h * 0.98}px "Barlow Condensed", "Arial Narrow", sans-serif`; x.letterSpacing = `${h * 0.06}px`; x.fillStyle = R; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText({ carabinieri: 'CARABINIERI', esercito: 'ESERCITO', maestro: 'MAESTRO', soccorso: 'SOCCORSO' }[id], cx, cy + h * 0.35, w * 0.97) }
    x.restore() }); return ATL = c
}
