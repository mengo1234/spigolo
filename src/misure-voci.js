// Le stesse frasi passano dalla regia e dalla pagina di confronto.
// L'unità si registra nella stessa presa del numero.
const misure = [
  ['gradi', 'aumenta', 'Inclini di ', ' gradi. Con dieci in più gli sci curvano da soli.', 0, 24],
  ['gradi', 'imparato', '', ' gradi di lamina! Dove hai imparato?', 32, 64],
  ['veloce', 'piano', 'Ehi! Facevi i ', '! Qui c’è gente che impara!', 52, 97],
  ['cadute', 'raccolta', 'Sono ', ', oggi. Fai la collezione?', 3, 20],
]

// I copioni aggiornati mantengono le stesse unità e gli stessi commenti
// incisi. Le versioni precedenti restano valide per le partite già aperte.
const aggiornate = [
  ['gradi', 'aumenta', 'Inclini di ', ' gradi. Con dieci in più gli sci girano da soli.', 0, 24],
  ['veloce', 'piano', 'Andavi ai ', ' all’ora. Qui c’è gente che impara.', 52, 97],
]
const riconosciute = [...misure, ...aggiornate]

export function misuraDetta(chiave, indice) {
  const pos = chiave.indexOf('/')
  if (pos < 1) return []
  const chi = chiave.slice(0,pos+1), testo = chiave.slice(pos+1)
  for (const [tipo, seguito, prima, dopo, min, max] of riconosciute) {
    if (!testo.startsWith(prima) || !testo.endsWith(dopo)) continue
    const cifre = testo.slice(prima.length,-dopo.length)
    if (!/^(0|[1-9][0-9]*)$/.test(cifre) || +cifre < min) return []
    return abbina(chi,tipo,seguito,+cifre,max,indice)
  }
  return []
}

export function esempiMisure(id, indice) {
  const opzioni = []
  for (const [tipo,, prima, dopo, min, max] of misure) {
    for (let n=min; n<=max+(tipo==='cadute'?1:0); n++) {
      const t = id+'/'+prima+n+dopo
      if (misuraDetta(t,indice).length) opzioni.push(t)
    }
  }
  return opzioni
}

function abbina(chi,tipo,seguito,n,max,indice) {
  const tante = tipo==='cadute' && n > max
  if (n > max && !tante) return []
  const parti = [chi+(tante?'tante':tipo+n),chi+seguito]
  return parti.every(k=>Object.hasOwn(indice,k)) ? parti : []
}

export function aperturaMisurata(chi,tipo,tu,indice) {
  if (!tu) return []
  const i = tipo==='complimento' ? 1 : tipo==='veloce' ? 2 : tipo==='sfotto' && tu.cadute > 2 ? 3 : 0
  if (!i) return []
  const [unita,seguito,,,min,max] = misure[i]
  const n = Math.round(i===1 ? tu.spigolo : i===2 ? tu.kmh : tu.cadute)
  return n>=min ? abbina(chi,unita,seguito,n,max,indice) : []
}
