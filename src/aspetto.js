// L'aspetto comune (luce, ombre, cielo, aria, attacco a terra, finitura): un numero solo per ogni costo, così i livelli di
// qualità li spostano senza toccare altro. Si cambiano con regolaAspetto(scena, { ombraLontana: 0, … }) anche mentre si scia.
export const ASPETTO = {
  ombraVicina: 2048,   // punti di lato dell'ombra attorno a chi scia (96 m); 1024 sui telefoni deboli
  ombraLontana: 1024,  // punti di lato dell'ombra di alberi ed edifici fino a `raggioOmbra` (0 = spenta). Si rifà solo ogni tanto
  raggioOmbra: 300,    // metri
  ombraMonti: 1,       // 0–1: le montagne fanno ombra a tutto (una lettura di trama)
  ombraNubi: 1,        // 0–1: le ombre delle nuvole che passano (una lettura di trama)
  nubi: 2,             // 0 niente nuvole · 1 nuvole piatte · 2 nuvole con la luce dentro
  rilievo: 2048,       // punti di lato della carta dei versanti (8 km): si disegna una volta sola all'apertura; 1024 sui telefoni deboli, 0 = versanti lisci
  rilievoLargo: 2048,  // lo stesso fino all'orizzonte (30 km): 4096 su PC, 1024 sui telefoni deboli. Si disegna una volta
  scartoMonti: 0.0008, // quanto può sbagliare la sagoma dei monti, in metri per metro di distanza (0,0004 su PC, 0,0016 sui telefoni deboli); vale all'apertura
  suolo: 256,          // punti di lato della carta della neve attorno a chi scia: serve all'attacco a terra (0 = spento)
  fiocchi: 420,        // cristalli e fiocchi nell'aria
  grana: 0.6,          // 0–1: grana della pellicola (toglie anche le fasce nel cielo; non costa)
  vignetta: 0.55,      // 0–1: bordi un poco più scuri (non costa)
  finezza: 1,          // 0 telefoni deboli: un disegno solo per volta · 1 telefoni forti · 2 PC: disegni sovrapposti ovunque
  trame: 2,            // nitidezza delle trame di neve, roccia e rumore viste di striscio (filtro anisotropo): 1 deboli, 2 telefoni, 8 PC. È il numero che pesa di più
  passate: 0,          // 1 = si disegna in alta gamma e poi si rifinisce: serve a bagliore e sfocato (solo schede forti)
  bagliore: 0.5,       // 0–1: quanto sbava la luce forte (solo con passate)
  sfocato: 0,          // 0–1: sfondo sfocato, solo nelle pose ferme (solo con passate)
}
/** I numeri per livello, in una tabella sola: lo stesso aspetto, più o meno fine. Li sceglie `src/qualita.js`: regolaAspetto(scena, LIVELLI.alta).
 *  leggera = telefoni deboli (l'unica che toglie cose) · media = telefoni normali · alta = telefoni forti, 60 al secondo · ultra = PC. */
export const LIVELLI = {
  leggera: { ombraVicina: 1024, ombraLontana: 0, raggioOmbra: 200, ombraNubi: 0, nubi: 1, rilievo: 1024, rilievoLargo: 1024, scartoMonti: 0.0016, suolo: 128, fiocchi: 160, finezza: 0, trame: 1, passate: 0, sfocato: 0 },
  media: { ombraVicina: 1536, ombraLontana: 1024, raggioOmbra: 240, ombraNubi: 1, nubi: 2, rilievo: 2048, rilievoLargo: 1024, scartoMonti: 0.0012, suolo: 256, fiocchi: 300, finezza: 0, trame: 2, passate: 0, sfocato: 0 },
  alta: { ombraVicina: 2048, ombraLontana: 1024, raggioOmbra: 300, ombraNubi: 1, nubi: 2, rilievo: 2048, rilievoLargo: 2048, scartoMonti: 0.0008, suolo: 256, fiocchi: 420, finezza: 1, trame: 2, passate: 0, sfocato: 0 },
  ultra: { ombraVicina: 4096, ombraLontana: 2048, raggioOmbra: 420, ombraNubi: 1, nubi: 2, rilievo: 4096, rilievoLargo: 4096, scartoMonti: 0.0004, suolo: 512, fiocchi: 900, finezza: 2, trame: 8, passate: 1, sfocato: 1 },
}
const ascolta = new Set()
export const seCambia = (f) => { ascolta.add(f); return () => ascolta.delete(f) }
const nitide = new Set()
/** Una trama del paesaggio: la sua nitidezza di striscio la decide `trame`, a ogni livello. */
export function nitida(t) { t.anisotropy = ASPETTO.trame; nitide.add(t); return t }
seCambia(() => { for (const t of nitide) if (t.anisotropy !== ASPETTO.trame) { t.anisotropy = ASPETTO.trame; t.needsUpdate = true } })
export function regolaAspetto(scena, valori = {}) { Object.assign(ASPETTO, valori); for (const f of ascolta) f(ASPETTO); return ASPETTO }
