// Quattro giorni di allenamento prima della neve. `pista`: ampiezza e lunghezza delle curve da seguire, in metri.
export const LEZIONI = [
  { id: 'posizione', giorno: 1, n: 1, colore: 'blu', nome: 'La posizione base', sotto: 'Di profilo: piedi, tibie, busto, mani', tipo: 'profilo', durata: 75,
    intro: 'Mettiti di profilo rispetto allo schermo. Correggo la posizione da cui parte tutto.', guarda: ['Peso al centro del piede', 'Tibie in avanti', 'Busto parallelo alle tibie'] },
  { id: 'molla', giorno: 1, n: 2, colore: 'blu', nome: 'Le gambe come molle', sotto: 'Dritto sulla pista, piega e distendi', tipo: 'pista', durata: 70, pendenza: 9, pista: { a: 0, l: 60 }, molla: true,
    intro: 'Scendi dritto. Piegati quando la pista si alza sotto di te, distenditi dopo la gobba.', guarda: ['Scendi con le ginocchia, non con la schiena', 'Mani ferme davanti'], fuoco: ['gambe_dritte', 'busto_piegato', 'mani_basse', 'ginocchia_strette'] },
  { id: 'peso', giorno: 2, n: 3, colore: 'blu', nome: 'Il piede esterno', sotto: 'Curve larghe, peso fuori', tipo: 'pista', durata: 90, pendenza: 11, pista: { a: 7, l: 74 },
    intro: 'Curve larghe. Bacino dentro la curva, ma il peso resta sul piede esterno.', guarda: ['Destra: peso sul sinistro', 'Sinistra: peso sul destro'], fuoco: ['peso_interno', 'spalla_dentro', 'piedi_stretti', 'gambe_dritte'] },
  { id: 'spalle', giorno: 2, n: 4, colore: 'rossa', nome: 'Spalle ferme', sotto: 'Il petto guarda a valle', tipo: 'pista', durata: 90, pendenza: 13, pista: { a: 7, l: 62 },
    intro: 'Girano le gambe, non le spalle. Il petto guarda sempre lo schermo.', guarda: ['Spalle parallele alla neve', 'Mani sempre visibili'], fuoco: ['busto_ruotato', 'spalla_dentro', 'mani_basse', 'busto_piegato'] },
  { id: 'spigolo', giorno: 3, n: 5, colore: 'rossa', nome: 'Sullo spigolo', sotto: 'Angolazione e gamba interna', tipo: 'pista', durata: 100, pendenza: 15, pista: { a: 8, l: 60 },
    intro: 'Adesso conduciamo. Bacino dentro, spalle fuori, e la gamba interna si piega.', guarda: ['Forma una C con il corpo', 'Piega la gamba interna'], fuoco: ['poca_angolazione', 'interna_dritta', 'peso_interno', 'spalla_dentro'] },
  { id: 'ritmo', giorno: 3, n: 6, colore: 'rossa', nome: 'Curve corte', sotto: 'Ritmo e cambi veloci', tipo: 'pista', durata: 80, pendenza: 15, pista: { a: 4, l: 38 },
    intro: 'Curve corte e continue. Le gambe lavorano, il busto resta calmo.', guarda: ['Cambia senza fermarti', 'Busto calmo'], fuoco: ['busto_ruotato', 'gambe_dritte', 'peso_interno', 'mani_basse'] },
  { id: 'gigante', giorno: 4, n: 7, colore: 'nera', nome: 'Le porte', sotto: 'Slalom gigante, tutto insieme', tipo: 'pista', durata: 100, pendenza: 17, pista: { a: 7.5, l: 70 }, porte: true,
    intro: 'Ora le porte. Guarda sempre quella dopo.', guarda: ['Anticipa la curva', 'Peso fuori, spalle ferme'] },
  { id: 'libera', giorno: 4, n: 8, colore: 'nera', nome: 'Discesa libera', sotto: 'Vai dove vuoi, guardo tutto', tipo: 'pista', durata: 150, pendenza: 15, pista: null,
    intro: 'Pista tua. Scia come sai, io guardo tutto e ti correggo.', guarda: ['Curve complete', 'Stesso lavoro a destra e a sinistra'] },
]
