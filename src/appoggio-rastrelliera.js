// Lunghezze in metri condivise dalla maglia leggera, da quella vicina e dal posizionamento.
export function lunghezzaAsse(tipo) {
  if (tipo === 'scio') return 1.68
  if (tipo === 'snow' || tipo.startsWith('tavola')) return 1.54
  return 1.58 + .05 * (Number(tipo.at(-1)) * 3 % 5)
}

export const QUOTA_TRAVERSA = .98
export const RAGGIO_TRAVERSA = .065

// La coda affonda pochi millimetri nella neve. La soletta sfiora il tronco di diametro 13 cm.
// Il piede segue la pendenza del posto, il tronco rimane orizzontale in tutta la rastrelliera.
export function appoggiaAsse(tipo, x, z, suolo, traversa, rollio, scarto = 0, lato = 1) {
  const su = -Math.PI / 2 + .37 + scarto
  const p = -Math.sin(su), n = Math.cos(su), mezza = lunghezzaAsse(tipo) / 2
  const tavola = tipo.startsWith('tavola') || tipo==='snow'
  const dorso = lato<0 ? .022 : .018
  let y, centro = z + lato * .185
  for (let i = 0; i < 3; i++) {
    y = suolo(x, centro + lato * n * mezza) + mezza * p - (tavola ? .015 : .004)
    centro = z + lato * (RAGGIO_TRAVERSA + dorso + (traversa - y) * n) / p
  }
  return { tipo, x, y, z: centro, giro: lato > 0 ? Math.PI : 0, su, rollio }
}

// Il laccio e la manopola formano un unico paio con le due aste in rastrelliera-vicina.
// La punta tocca il terreno davanti alla traversa, anche nei due versi del pendio.
export function appoggiaBastoncini(tipo, x, z, suolo, traversa, rollio) {
  const su = .27
  let y, piede = z + .38
  for (let i=0;i<3;i++) {
    y = suolo(x,piede) - .007
    piede = z + RAGGIO_TRAVERSA + .044 + (traversa-y) * Math.tan(su)
  }
  return {tipo,x,y,z:piede,giro:Math.PI,su,rollio}
}
