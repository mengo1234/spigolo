// Le chiavi sono quelle di costruzione di Spigolo. Niente posizione, istante,
// numero della battuta o riferimento alla mesh, che cambia con il livello.
function chiave(nome, n = 0) {
  let s = 5381
  for (let i=0; i<nome.length; i++) s = Math.imul(s,33) ^ nome.charCodeAt(i)
  // L'ultima cifra sceglie una delle due voci di serie già assegnate al ruolo.
  return 6 + 2 * (s >>> 0) + (n & 1)
}

export function registro(p) {
  if (p.profiloVoce !== undefined) return p.profiloVoce
  if (p.rif && Number.isInteger(p.seme)) {
    const posto = p.gruppo?.gente?.indexOf(p) ?? -1
    return chiave('ospite/' + p.rif.rifugio + '/' + p.seme + '/' + posto, p.seme)
  }
  if (Number.isInteger(p.i)) return chiave((p.servizio?'servizio/':'pista/') + p.i, p.i)
  if (p.id != null) return chiave('ospite/' + p.id, p.id)
  // Alcune pagine di studio passano solo la posizione nella coppia.
  return Math.abs(p.rango ?? 0) % 6
}

const nomi = new Set(['toni','volpe','milo','rudi','greta','sepp','cardamone','fumagalli',
  'luca','marta','samuel','otto','nives','jonas','ilse','tobia','herta','bruno','mirta','zeno'])

// Nei tre pacchetti misti si passa da un interprete al successivo all'inizio
// di questi tagli. La prova verifica ogni presa contro il copione di studio.
const cambi = {
  soccorritori:[[0,'toni'],[11.06,'volpe'],[13.985,'fumagalli'],[19.24263,'greta']],
  imprevisti:[[0,'luca'],[4.7,'milo'],[9.05246,'volpe'],[13.55246,'allievo'],[16.53787,'samuel']],
  riprese:[[0,'toni'],[2.69,'fumagalli'],[5.90892,'sepp'],[8.60892,'cardamone'],[12.78892,'greta'],[16.76892,'milo']],
}
export function interprete(pacco, da = 0, posto) {
  // I sei passanti hanno un timbro solo loro, lo stesso della storia: niente registro né cadenza sopra.
  if (/^(incontri|misure|inviti|incarichi)-(luca|marta|samuel|otto|nives|jonas)\b/.test(pacco)) return
  if (/^(dialoghi26-)?banco-/.test(pacco)) return chiave('banco/' + (posto ?? pacco))
  if (Object.hasOwn(cambi,pacco)) return chiave(cambi[pacco].findLast(([t])=>da>=t)[1])
  if (pacco === 'rivali-pista' && posto != null) return chiave('rivale/' + posto)
  const nome = pacco.split('-').find(n=>nomi.has(n))
  if (nome) return chiave(nome)
  // Le correzioni, gli annunci e la voce del giocatore mantengono le prese originali.
}

// La stessa persona ha un'altezza di riposo, un passo, una proiezione delle
// vocali e una forma dell'accento. Sono dimensioni indipendenti. Un timbro
// grave può parlare in fretta e una voce chiara può prendersela con calma.
export function profilo(parte) {
  let s = (parte/2) >>> 0
  if (parte < 6) s += 101 + parte * 317
  function fra(min,max) {
    s = (s + 0x9e3779b9) >>> 0
    let x = Math.imul(s ^ (s >>> 16), 0x21f0aaad)
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97)
    return min + (((x ^ (x >>> 15)) >>> 0) / 4294967296) * (max-min)
  }
  return {
    tono:fra(-129,119), passo:fra(.948,1.055), enfasi:fra(.78,1.38), ampiezza:fra(.084,.162),
    corpo:fra(185,425), calore:fra(-3.2,3.5), centro:fra(1530,3450), presenza:fra(-2.8,2.7),
    aria:fra(-2.35,1.45), larghezza:fra(.68,1.17),
  }
}

export function timbro(zona, lato, parte) {
  const secondo = parte%2
  if (zona === 'pista') return lato==='M' ? (secondo?'M4':'M2') : (secondo?'F1':'F3')
  return lato==='M' ? (secondo?'M4':'M5') : (secondo?'F1':'F4')
}

// Ogni lato di ciascuno scambio ha due interpreti. Se parla già la persona
// desiderata riusiamo il file originale. Gli altri sono caricati su richiesta.
export function presaScena(frasi, zona, indice, lato, parte, originale) {
  const attore = timbro(zona,lato,parte)
  return frasi['insieme-'+zona+'-'+attore+'/'+indice]?.[0] ?? originale
}
