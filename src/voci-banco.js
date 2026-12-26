// L'oste viene scelto dal banco. Durante la migrazione il banco precedente
// usa sempre il modello della cameriera, indipendentemente dal rifugio.
export function numeroBanco(banco, posto) {
  if (!posto || !banco) return null
  const i = banco.posti.indexOf(posto)
  if (i < 0) return null
  return banco.oste?.parla ? i % 5 : 2 * (i % 3)
}

const arrivo = new Set(['Griaß di! Cosa ti do?', 'Ciao! Il solito?', 'Servus! Hai fame?'])
const uscita = new Set(['Buona discesa!', 'Torna presto!', 'Occhio alle curve!'])
export function chiaveBanco(testo, locanda, frasi) {
  if (!locanda?.attiva) return null
  const n = numeroBanco(locanda.banco, locanda.posto)
  if (n === null) return null
  const k = arrivo.has(testo) ? 'benvenuto' : uscita.has(testo) ? 'saluto' : testo
  const chiave = 'banco-' + n + '/' + k
  return Object.hasOwn(frasi, chiave) ? chiave : null
}

// Non decodificare gli altri quattro personaggi mentre si passa davanti a un rifugio.
export function preparaBanco(locanda, d, banca, frasi) {
  const b = locanda?.banco, p = b?.qui
  if (!p || Math.hypot(p.tu[0]-d.x, p.tu[1]-d.z) > 24) return
  const n = numeroBanco(b, p)
  const nome = frasi['banco-' + n + '/benvenuto']?.[0][0]
  if (!nome || banca.pronte.has(nome) || banca.inCorso.has(nome)) return
  banca.carica(nome)
}
