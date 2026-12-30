// Il bosco che si legge da dentro. Dove gli alberi stanno stretti i rami bassi muoiono per mancanza di luce: restano i fusti, e fra i fusti si
// vede dove si va. Ai margini e nei varchi le chiome arrivano fino alla neve, come sempre: da fuori e dalle piste il bosco è quello di prima.
// Quanto è spoglio un albero sta scritto insieme alla pendenza (`pendio.x`) e al giro del cartello: niente dati in più da mandare alla scheda.

export const BOSCHETTO = { alto: 6.6, quota: 0.45, lato: 8.5 } // metri di fusto nudo al massimo, parte dell'albero, fin dove i vicini fanno ombra
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

const COS = Array.from({ length: 8 }, (_, k) => Math.cos(k * Math.PI / 4))
/** I vicini di ogni albero: L è una lista di [x, z, altezza]. Torna (x, z, h) → metri di fusto senza rami, 0 all'aperto. */
export function sfronda(L) {
  const D = BOSCHETTO.lato, celle = new Map(); for (const a of L) { const k = Math.floor(a[0] / D) * 8192 + Math.floor(a[1] / D), q = celle.get(k); q ? q.push(a) : celle.set(k, [a]) }
  return (x, z, h) => {
    if (h < 6) return 0; const q = [0, 0, 0, 0, 0, 0, 0, 0], I = Math.floor(x / D), J = Math.floor(z / D); let tutti = 0
    for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (const [u, v, alto] of celle.get(i * 8192 + j) ?? []) {
      const dx = u - x, dz = v - z, d = Math.hypot(dx, dz); if (d < 0.3 || d > D) continue; const w = Math.min(1.2, alto / Math.min(h, 13)) * (1 - d / (D * 1.15)) * 1.7
      for (let k = 0; k < 8; k++) { const c = (dx * COS[k] + dz * COS[(k + 6) % 8]) / d; if (c > 0.5) q[k] += w * Math.min(1, (c - 0.5) * 3) }
    }
    for (let k = 0; k < 8; k++) tutti += q[k] = Math.min(1, q[k]); q.sort((a, b) => a - b) // da un lato aperto la luce entra: lì i rami restano
    return smooth(0.30, 0.68, 0.45 * tutti / 8 + 0.55 * (q[0] + q[1] + q[2]) / 3) * (0.2 + 0.8 * smooth(0, 0.22, q[0])) * Math.min(BOSCHETTO.alto, BOSCHETTO.quota * h)
  }
}
/** Quarti di metro di fusto nudo, accanto a un numero piccolo (pendenza o angolo, fra −4 e 12). */
export const unisci = (v, nudo, passo = 8) => v + Math.round(nudo * 4) * passo
export const nudo = (pendio) => Math.floor((pendio + 4) / 8) / 4
/** Il ramo che parte ad `alto` metri, girato di `a`, c'è ancora? Lo stesso conto dello shader. */
export const potato = (alto, a, n) => n > 0.1 && alto < n * (0.82 + 0.34 * (Math.sin(a * 9 + alto * 3) * 0.5 + 0.5))

/** Prima riga del vertice: quanto è nudo quest'albero, in altezze d'albero, e la pendenza da sola. */
export const NUDO = `float nudo_=floor((pendio.x+4.)*.125)*.25; vec2 pend_=vec2(pendio.x-nudo_*32.,pendio.y-floor((pendio.y+4.)*.125)*8.); bool potato_=false;
        if(nudo_>.1){ float g_=length(instanceMatrix[1].xyz), al_=(perno.y>=1. && ramo>=0. ? perno.x : position.y)*g_, an_=perno.y>=1. ? fract(perno.y)*6.2831853 : atan(position.z,position.x);
          potato_=al_<nudo_*(.82+.34*(sin(an_*9.+al_*3.)*.5+.5)) && (ramo<0. || (fronda>=.5 && (perno.y>=1. || ramo==0.) && !(fronda>3.4 && fronda<3.6))); nudo_/=g_;
          if(potato_ && ramo<0.) vColor.rgb=min(vColor.rgb,vec3(1.1,1.08,1.05)); }` // un ramo morto da anni lascia un moncone grigio, non legno fresco
