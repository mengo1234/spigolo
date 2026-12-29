// Che cosa dice il maestro quando hai la tavola ai piedi, nel mondo aperto. Stesse regole di maestro.js: una cosa alla volta, e solo se si ripete.
// Fonti: progressione dei maestri di snowboard (posizione base, lamina a monte, spalle in linea con la tavola, mani tranquille).
const piega = (m) => (m.piegaS + m.piegaD) / 2
/** +1 sulle punte, −1 sui talloni. */
const punte = (m, s) => s * (m.davanti === 'D' ? -1 : 1)
export const DIFETTI_TAVOLA = {
  t_rigido: {
    abilita: 'gambe', parte: 'gambe', quando: 'sempre', conta: 1.2, valore: (m, s, k, a = 45) => ((Math.abs(a) < 14 ? 16 : 24) * k - piega(m)) / 13,
    voce: () => 'Piega le gambe, resta morbido', aiuto: 'Abbassa il bacino fra i due piedi', lode: 'Ecco, gambe morbide', titolo: 'Gambe rigide',
    perche: 'A gambe tese ogni gobba ti sbilancia e la lamina salta via.', come: 'Piega caviglie, ginocchia e anche insieme, con il bacino in mezzo ai due piedi.', esercizio: 'Di fianco, piedi larghi: scendi e risali piano, 15 volte.', neve: 'In diagonale, su e giù con le gambe senza cambiare lamina.',
  },
  t_vita: {
    abilita: 'spigolo', parte: 'busto', quando: 'curva', conta: 1.15, valore: (m, s, k) => (punte(m, s) > 0 ? (m.chino - 34 / k) / 22 : 0),
    voce: () => 'Sulle punte: bacino avanti, busto dritto', aiuto: 'Spingi le ginocchia verso la neve, non la testa', lode: 'Sì, il bacino spinge', titolo: 'Piegato in vita sulle punte',
    perche: 'Se ti pieghi in vita il peso esce dalla lamina e la tavola scivola.', come: 'Spingi ginocchia e bacino verso le punte dei piedi, con il petto alto.', esercizio: 'In punta di piedi con le ginocchia piegate: 3 volte 20 secondi.', neve: 'Diagonali sulle punte guardando avanti, non la neve.',
  },
  t_seduto: {
    abilita: 'spigolo', parte: 'busto', quando: 'curva', conta: 1.05, valore: (m, s, k) => (punte(m, s) < 0 ? (m.chino - 42 / k) / 22 : 0),
    voce: () => 'Sui talloni: siediti, petto alto', aiuto: 'Come su una sedia, guardando lontano', lode: 'Bravo, petto alto', titolo: 'Busto in avanti sui talloni',
    perche: 'Se il petto cade in avanti la lamina dei talloni molla e ti siedi sulla neve.', come: 'Piega le ginocchia come per sederti e alza le punte dei piedi, con la schiena dritta.', esercizio: 'Seduto contro il muro, punte alzate: 3 volte 20 secondi.', neve: 'Diagonali sui talloni con le mani sopra la tavola.',
  },
  t_spalle: {
    abilita: 'busto', parte: 'busto', quando: 'sempre', conta: 1, valore: (m, s, k) => (m.traverso > 0.6 ? 0 : (Math.abs(m.torsione) - 13 / k) / 12),
    voce: () => 'Spalla davanti verso valle', aiuto: 'Spalle in linea con la tavola', lode: 'Bene, spalle in linea', titolo: 'Spalle fuori linea',
    perche: 'Se le spalle si aprono la tavola va di traverso anche quando non vuoi.', come: 'Tieni le spalle sopra la tavola e guarda dove vuoi andare: gira la testa, non il petto.', esercizio: 'Di fianco allo specchio, mani sopra punta e coda: piegati senza girare le spalle.', neve: 'Curve con la mano davanti che indica dove vai.',
  },
  t_mani: {
    abilita: 'mani', parte: 'mani', quando: 'sempre', conta: 0.7, valore: (m) => (Math.min(m.manoS.alta, m.manoD.alta) - 0.85) / 0.4,
    voce: () => 'Mani basse e tranquille', aiuto: 'Mani all’altezza della cintura', lode: 'Sì, mani tranquille', titolo: 'Mani troppo alte',
    perche: 'Le mani in alto alzano il peso e ti fanno oscillare.', come: 'Una mano sopra la punta e una sopra la coda, all’altezza della cintura.', esercizio: 'Piedi larghi, piegati e risali con le mani ferme sopra i piedi.', neve: 'Tre curve con le mani ferme all’altezza delle tasche.',
  },
}
