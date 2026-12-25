// I nomi dei rifugi del gioco sono inventati: posti e forme sono quelli della montagna vera, chi ci lavora no. Le chiavi vere restano solo
// dentro il codice (mappa.json, rifugi-veri.js…); tutto quello che si legge o si sente passa di qui.
const NOMI = {
  Flecknerhütte: 'Fuchsbauhütte', "Ratschingser Stub'n": "Zottel-Stub'n", Jaufenalm: 'Wolkenalm', Enzianhütte: 'Blaublumhütte', Kalcheralm: 'Kieselalm', 'Kalcher-Alm': 'Kieselalm',
  'Wasserfaller Alm': 'Tröpferlalm', Edelweisshütte: 'Silbersternhütte', 'Panorama-Hütte': 'Guckinsland-Hütte', Saxnerhütte: 'Brummelhütte', 'Bergrestaurant Rinneralm': 'Rote Falte',
  'Midls Kostn': 'Omas Kostn', 'Pizzeria zum Sepp': 'Pizzeria Zipfel', Waldhütte: 'Zapfenhütte', 'Tenne Lodges': 'Heuboden Lodges',
}
const TUTTI = new Map(Object.entries(NOMI).flatMap(([a, b]) => [[a, b], [a.toUpperCase(), b.toUpperCase()]]))
/** Il nome da mostrare: un rifugio diventa quello inventato, tutto il resto resta com'è. */
export const nomeFinto = (t) => TUTTI.get(t) ?? t
