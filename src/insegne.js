// Le chiavi della mappa servono anche a percorsi e salvataggi. Gli alias
// delle vecchie edizioni restano leggibili quando si rientra da una partita.
const NOMI = {
  Flecknerhütte: 'Fuchsbauhütte', "Ratschingser Stub'n": "Zottel-Stub'n", Jaufenalm: 'Wolkenalm', Enzianhütte: 'Blaublumhütte', Kalcheralm: 'Kieselalm', 'Kalcher-Alm': 'Kieselalm',
  'Wasserfaller Alm': 'Tröpferlalm', Edelweisshütte: 'Silbersternhütte', 'Panorama-Hütte': 'Guckinsland-Hütte', Saxnerhütte: 'Brummelhütte', 'Bergrestaurant Rinneralm': 'Rote Falte',
  'Midls Kostn': 'Omas Kostn', 'Pizzeria zum Sepp': 'Pizzeria Zipfel', Waldhütte: 'Zapfenhütte', 'Tenne Lodges': 'Heuboden Lodges',
}

const correnti = new Map()
for (const [chiave,alias] of Object.entries(NOMI)) {
  const nome = chiave === 'Bergrestaurant Rinneralm' ? 'Summit Mountain Club'
    : chiave === 'Wasserfaller Alm' ? 'Wasserfalleralm' : chiave
  for (const t of [chiave,alias]) {
    if (!correnti.has(t)) correnti.set(t,nome)
    correnti.set(t.toUpperCase(),correnti.get(t).toUpperCase())
  }
}

/** Il nome del locale sul posto. Piste e impianti mantengono i loro toponimi. */
export const nomeRifugio = t => correnti.get(t) ?? t
// Compatibilità con gli strumenti esterni delle altre copie.
export const nomeFinto = nomeRifugio
