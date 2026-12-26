// Lunghezze in metri condivise dalla maglia leggera, da quella vicina e dal posizionamento.
export function lunghezzaAsse(tipo) {
  if (tipo === 'scio') return 1.68
  if (tipo === 'snow' || tipo.startsWith('tavola')) return 1.54
  return 1.58 + .05 * (Number(tipo.at(-1)) * 3 % 5)
}

// La coda affonda pochi millimetri nella neve. La soletta sfiora il tronco di diametro 13 cm.
// Il piede segue la pendenza del posto, il tronco rimane orizzontale in tutta la rastrelliera.
export function appoggiaAsse(tipo, x, z, suolo, traversa, rollio, scarto = 0) {
  const su = -Math.PI / 2 + .37 + scarto
  const p = -Math.sin(su), n = Math.cos(su), mezza = lunghezzaAsse(tipo) / 2
  let y, centro = z + .185
  for (let i = 0; i < 3; i++) {
    y = suolo(x, centro + n * mezza) + mezza * p - (tipo.startsWith('tavola') ? .015 : .004)
    centro = z + (.083 + (traversa - y) * n) / p
  }
  return { tipo, x, y, z: centro, giro: Math.PI, su, rollio }
}
