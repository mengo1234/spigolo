// Il passo di persone vere. Le curve vengono da riprese fatte con gente in carne e ossa: 41 cicli di una persona, 20 di un'altra, 10 di una terza, 9 di corsa.
// Di ogni ciclo si tiene la media, ridotta a poche onde (Fourier): bacino, schiena, testa, mani, gomiti e caviglie. Il ciclo comincia quando il tallone sinistro tocca.
// I piedi li mette ancora movimenti.js (devono stare fermi sulla neve): qui c'è tutto quello che il resto del corpo fa intanto.
//
// Fonti (vedi public/gente/LICENZA.md):
//   lento: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, creato con fondi NSF EIA-0196217. Uso libero, anche dentro un prodotto.
//   calmo, spedito, corsa: Open Motion Project, ACCAD, The Ohio State University, CC BY 3.0.
//   Presi dalla versione ripulita di Nara Motion (github.com/Mateus-Az/nara-motion). Cambiamenti: cicli tagliati, mediati, ridotti a onde e portati sulle misure dei nostri corpi.
//
// c: per ogni canale media, coseno 1, seno 1, coseno 2, seno 2… in millimetri (posizioni e direzioni) o decimi di grado (angoli).
// Canali: bacino x y z, bacino gradi x y z, schiena x y z, testa x y z, mano sinistra x y z, destra x y z, gomito sinistro x y z, destro x y z, caviglia sinistra, destra.
const PASSI = {
  calmo: { v: 0.99, T: 1.20, giu: 0.52, h: 4, c: [
    0,1,5,0,0,0,1,0,0, -12,-2,7,-9,-2,-1,1,-1,0, 0,0,-1,0,3,0,0,1,0, 0,1,0,6,-4,0,1,0,2, 0,-43,9,-3,2,1,-1,-1,0, 0,16,31,2,-2,-1,12,0,1, 22,4,8,-2,8,0,3,-1,0, 0,66,-22,3,-5,2,5,1,-1, 0,-27,-72,-2,5,0,-15,-1,0, 6,-9,-15,-5,-10,-2,-7,1,-6, 0,-4,11,1,1,-6,-4,0,1, 0,4,3,-3,-1,5,2,0,-1, 270,11,19,-5,6,-1,2,1,1, 898,-19,17,5,-16,1,4,-1,-1, 28,-133,96,-2,-12,2,6,-1,-1, -282,-9,25,3,1,0,4,0,0, 898,12,-11,2,-10,-2,-2,-1,0, -16,101,-59,-8,-15,-2,-2,-2,-2, 812,78,-50,-31,58,-3,11,-10,-7, -216,72,-92,-19,36,-2,-12,3,5, -466,78,-34,-46,77,-5,27,-19,-13, -515,20,-31,-20,-16,5,0,0,-1, -110,-104,108,2,31,8,9,1,4, -833,2,1,13,-1,-7,-2,-1,0, 49,-229,-46,7,123,29,1,4,5, 77,248,80,0,134,-25,-4,7,7] },
  lento: { v: 0.80, T: 1.23, giu: 0.62, h: 4, c: [
    0,-11,9,0,1,-1,-1,0,0, -12,0,-1,-10,-1,-1,-1,0,-2, 0,-2,-3,-9,1,0,-2,-1,-2, 0,6,10,12,12,1,5,1,1, 0,-27,-6,0,-3,0,-1,0,-1, 0,-41,25,1,2,-2,-5,-1,1, 56,-2,8,3,1,-1,3,2,3, 0,61,7,2,1,-3,0,0,0, 0,34,-26,-2,0,4,7,1,0, 20,2,2,-6,0,0,-1,-3,2, 0,-15,-7,-3,-5,4,-3,0,-3, 0,2,0,-1,-1,-3,1,0,-1, 264,-4,11,5,4,0,3,0,3, 914,-23,5,10,-2,-2,1,1,1, 88,-70,6,19,-9,-2,-2,2,2, -263,-10,2,1,5,0,1,1,1, 907,17,4,6,-2,2,-1,1,0, 77,54,6,16,-11,1,-1,2,0, -131,-161,-25,6,-26,2,2,14,-4, -237,110,3,-19,18,4,8,2,1, -945,-2,11,14,6,-5,4,-3,2, 264,-142,-21,-30,24,-2,3,-11,4, -220,-96,14,-11,29,-1,12,1,5, -924,-14,-9,1,2,3,-6,-4,-3, 120,-98,-222,-150,47,5,50,-4,-13, 125,90,230,-157,51,-8,-56,-1,-10] },
  spedito: { v: 1.46, T: 1.03, giu: 0.56, h: 4, c: [
    0,0,8,0,0,0,1,0,0, -12,3,4,-21,-7,-1,0,-1,-1, 0,-1,-2,2,7,0,0,0,1, 0,8,12,4,-10,0,3,0,2, 0,-66,2,-2,1,-1,2,-1,-1, 0,3,30,0,-5,0,12,0,0, 53,-1,2,0,4,0,0,0,0, 0,105,-5,0,0,3,4,1,1, 0,-12,-44,0,6,-1,-16,0,0, -17,-6,-6,-6,3,0,-2,1,0, 0,-12,9,4,0,-2,-6,0,1, 0,5,8,1,1,2,5,0,0, 315,-18,9,3,1,-1,2,0,1, 931,-37,12,21,-11,-1,3,0,-1, 6,-162,38,1,-7,1,4,0,0, -275,24,-5,-7,-6,0,3,-1,-1, 929,39,-14,20,-18,0,-6,0,-2, 26,159,-43,1,-17,1,-2,-1,-3, 395,-98,19,-11,-5,-2,2,-6,-3, -10,242,-49,-5,11,1,-7,0,1, -891,-46,12,18,-13,0,3,-2,-3, -465,-74,-12,2,-9,5,-2,-2,-4, -48,-256,103,-7,32,-1,12,1,6, -848,60,-5,24,-16,-2,-6,1,-1, 86,-282,-103,-9,181,38,-3,1,15, 103,296,123,-9,186,-36,8,0,20] },
  corsa: { v: 3.44, T: 0.69, giu: 0.23, h: 5, c: [
    0,3,-4,1,-1,1,2,0,0,0,0, -55,6,-12,-9,-26,-2,0,-1,0,-1,-1, 0,-1,-10,-2,-12,0,-4,0,-3,-1,-2, 56,4,24,-12,7,1,10,2,7,2,6, 0,-36,57,-7,1,1,-2,-2,1,1,0, 0,42,26,-4,2,-2,10,0,0,0,0, 157,-2,36,21,28,1,10,2,9,3,6, 0,81,-99,-1,1,-2,6,0,0,-1,1, 0,-57,-65,8,3,5,-10,0,2,1,1, -136,-2,-31,-11,-35,-2,-12,-4,-9,-3,-7, 0,-41,27,9,2,2,-5,1,-1,0,-1, 0,7,21,-6,-7,1,-1,0,-3,-1,-2, 312,14,-17,15,3,-1,0,2,-2,0,-1, 1041,-37,94,-26,-35,-4,0,-3,-4,-2,-2, 50,-75,214,1,28,-6,11,0,6,1,4, -271,24,-3,-7,-2,2,2,0,0,1,0, 1021,30,-51,-9,-11,3,5,0,3,1,2, 9,75,-146,12,38,4,5,3,6,2,4, 349,-73,69,-10,-11,20,18,8,4,6,6, 92,174,-387,60,22,11,0,5,12,4,7, -819,2,22,-53,-24,17,-2,3,3,3,4, -300,-87,123,11,4,-8,0,0,-3,-1,-3, 149,-180,403,18,-13,-8,6,-1,3,0,2, -842,4,40,-32,-38,6,7,-1,2,0,3, -1,-364,84,81,78,28,6,-10,8,9,-2, -30,389,-60,40,24,-32,-6,-7,1,-5,1] },
}
const CAM = [PASSI.calmo, PASSI.spedito, PASSI.lento], NC = 26, U = new Float64Array(NC), W = new Float64Array(NC), MM = (i) => i < 3 || i > 11 && i < 24 ? .001 : .1
function onda(P, f, o) {
  const H = P.h, n = 1 + 2 * H, c1 = Math.cos(f * 2 * Math.PI), s1 = Math.sin(f * 2 * Math.PI); o.fill(0); let c = 1, s = 0
  for (let h = 0; h <= H; h++) { for (let i = 0; i < NC; i++) { const k = i * n; o[i] += h ? P.c[k + 2 * h - 1] * c + P.c[k + 2 * h] * s : P.c[k] } const t = c * c1 - s * s1; s = s * c1 + c * s1; c = t }
  for (let i = 0; i < NC; i++) o[i] *= MM(i)
}
// lo stesso passo allo specchio: metà della gente ha l'altra gamba e l'altro braccio più pigri
const SPECCHIO = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15, 16, 17, 12, 13, 14, 21, 22, 23, 18, 19, 20, 25, 24], SEGNO = [-1, 1, 1, 1, -1, -1, 1, -1, -1, 1, -1, -1, -1, 1, 1, -1, 1, 1, -1, 1, 1, -1, 1, 1, 1, 1]
/** I 26 canali del passo, in metri e gradi. seme sceglie di chi è il passo, v la velocità (m/s), f la fase (0 = tocca il tallone sinistro). */
export function passo(seme, v, f) {
  const k = Math.floor(seme * 7.31) % 6, q = k > 2, A = CAM[k % 3], co = Math.min(1, Math.max(0, (v - 1.9) / 1.1)), r = Math.min(1.25, Math.max(.35, .35 + .65 * v / A.v)), g = q ? f + .5 : f; onda(A, g, U)
  for (let i = 0; i < NC; i++) { const m = A.c[i * (1 + 2 * A.h)] * MM(i); U[i] = m + (U[i] - m) * r }
  if (co > 0) { onda(PASSI.corsa, g, W); const e = co * co * (3 - 2 * co), a = Math.min(1.15, .55 + .45 * v / PASSI.corsa.v); for (let i = 0; i < NC; i++) { const m = PASSI.corsa.c[i * (1 + 2 * PASSI.corsa.h)] * MM(i); U[i] += (m + (W[i] - m) * a - U[i]) * e } }
  if (q) { W.set(U); for (let i = 0; i < NC; i++) U[i] = W[SPECCHIO[i]] * SEGNO[i] }
  return U
}
/** Quanta parte del ciclo un piede sta a terra. */
export const appoggio = (v) => v > 2.4 ? .30 : .58
