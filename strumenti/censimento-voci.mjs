// node strumenti/censimento-voci.mjs > diario/battute.tsv
// I testi si leggono dai sorgenti senza avviare three.js né eseguire le funzioni del gioco.
import { readFileSync, readdirSync } from 'node:fs'
import { parseSync } from 'rolldown/utils'

const righe = new Map(), dati = new Map()
const lettera = n => n?.type === 'Literal' ? n.value : undefined
const campo = (n, k) => n?.properties?.find(p => p.key?.name === k)?.value
const elenco = n => n?.elements ?? []
const nome = n => n?.property?.name ?? n?.name
function visita(n, f, padre) {
  if (!n || typeof n !== 'object') return
  if (Array.isArray(n)) { for (const q of n) visita(q, f, padre); return }
  if (n.type) f(n, padre)
  for (const q of Object.values(n)) visita(q, f, n)
}
function testi(n) {
  if (!n) return []
  if (typeof lettera(n) === 'string') return [n.value]
  switch (n.type) {
    case 'ParenthesizedExpression': return testi(n.expression)
    case 'TemplateLiteral': return [n.quasis.map(q => q.value.cooked).join('{…}')]
    case 'ConditionalExpression': return [...testi(n.consequent), ...testi(n.alternate)]
    case 'LogicalExpression': return [...testi(n.left), ...testi(n.right)]
    case 'MemberExpression': return testi(n.object)
    case 'ArrayExpression': return n.elements.flatMap(testi)
    case 'ObjectExpression': return n.properties.flatMap(p => testi(p.value))
    case 'ArrowFunctionExpression': return testi(n.body)
    case 'CallExpression': return ['una','uno','scegli'].includes(nome(n.callee)) ? testi(n.arguments[0]) : []
  }
  return []
}
const cast = new Set(['p'])
for (const file of ['personaggi.js', ...readdirSync('src').filter(f => f.endsWith('.js') && f !== 'personaggi.js')]) {
  const codice = readFileSync('src/' + file, 'utf8')
  const { program, errors } = parseSync(file, codice)
  if (errors.length) throw Error(file + ' illeggibile')
  const f = file.slice(0, -3)
  function scrivi(n, chi, dove, emozione, frasi, tipo = 'parlato') {
    const varianti = [...new Set(frasi.filter(Boolean))]
    if (!varianti.length) return
    const origine = ['registrato','ambiente'].includes(tipo) ? 'prove/testi-voce.json' : file + ':' + codice.slice(0, n.start).split('\n').length
    const k = [chi, dove, emozione, ...varianti].join('|')
    if (!righe.has(k)) righe.set(k, [chi, emozione, dove, tipo, varianti.join(' / '), origine])
  }
  visita(program, (n, padre) => {
    if (n.type === 'VariableDeclarator') {
      const k = n.id.name, v = n.init
      if (f === 'sfide-gente' && (k === 'RIVALI' || k === 'DETTI')) {
        const registra = (chi, frasi) => {
          for (const q of frasi.properties) scrivi(q,chi,'sfida',q.key.name,testi(q.value))
        }
        if (k === 'RIVALI') for (const r of elenco(v)) registra(lettera(campo(r,'nome')),campo(r,'detti'))
        else registra('sfidante',v)
      }
      if (k === 'PERSONE') for (const p of v.properties) cast.add(p.key.name)
      if (['GRADI','VIE','OGGETTI','ARMI','LANCI','PERCHE','TRICK','TRICK_TAVOLA','INDICA','LODI'].includes(k)) dati.set(k, v)
      if (f === 'frasi' && k === 'FRASI') for (const p of v.properties) for (const q of p.value.properties) { // motivo → chi parla, oppure motivo → grado → chi parla
        const gradi = q.value.type === 'ObjectExpression', chi = (x) => ({ maestro: 'maestro scuola', bimbo: 'allievo' }[x.key.name] ?? 'sciatore, ' + x.key.name)
        for (const x of gradi ? q.value.properties : [q]) scrivi(x, chi(x), p.key.name, gradi ? 'fastidio ' + q.key.value : 'calmo', testi(x.value), 'fumetto')
      }
      if (f === 'frasi' && k === 'NOTIZIE') for (const q of elenco(v)) scrivi(q, 'due sciatori', 'NOTIZIE', 'calmo', testi(q), 'fumetto')
      if (f === 'frasi' && k === 'SCAMBI') for (const p of v.properties) for (const q of elenco(p.value)) scrivi(q, 'due sciatori, ' + p.key.name, 'SCAMBI', 'calmo', testi(q), 'fumetto')
      if (f === 'panico' && ['GRIDA','FILMA','CHIAMA','MALE','RESA','DOLE','SGRIDA','SOCCORSO'].includes(k)) scrivi(n, 'passante', k, 'paura', testi(v), 'fumetto')
      if (k === 'FRASI' && ['voce','festa'].includes(f)) for (const p of v.properties) scrivi(p, f === 'festa' ? 'ospite' : 'maestro', p.key.name ?? p.key.value, f === 'festa' ? 'festa' : 'guida', testi(p.value), f === 'festa' ? 'fumetto' : 'varianti')
    }
    if (n.type === 'AssignmentExpression' && n.left?.object?.name === 'PERCHE') {
      scrivi(n,'maestro','caduta','preoccupato',testi(n.right))
    }
    if (f === 'trama' && n.type === 'Property' && n.key.name === 'titolo' && lettera(n.value)) {
      // Nei lavoretti lo speaker dice sempre «Ben fatto». Per l'ultima
      // discesa viene annunciato il titolo del finale effettivo.
      if (!campo(padre,'fai') && !campo(padre,'tappe')?.elements.some(t=>campo(t,'finale'))) {
        scrivi(n,'speaker','missione','premio',[lettera(n.value)+'. Fatta!'])
      }
    }
    if (n.type === 'ArrayExpression' && padre?.key?.name !== 'chi' && ['trama','incontri','storia'].includes(f)) {
      let [a,b,o] = n.elements
      if (typeof lettera(a) === 'number' && cast.has(lettera(b))) scrivi(n, b.value, 'radio', 'richiamo', testi(o))
      else if (cast.has(lettera(a)) || nome(a) === 'chi') {
        const de = lettera(campo(o,'de')), chi = a.value === 'p' ? 'passante' : a.value ?? 'committente'
        scrivi(n, chi, f, lettera(campo(o,'u')) ?? lettera(campo(o,'g')) ?? 'naturale', de ? [de] : testi(b), de ? 'tedesco' : 'parlato')
      }
    }
    if (n.type === 'Property') {
      const k = n.key.name
      if (f === 'maestro' && ['voce','aiuto','lode'].includes(k) && n.value.type !== 'ArrowFunctionExpression') scrivi(n,'maestro', k, k === 'lode' ? 'contento' : 'attento',testi(n.value).filter(t=>!t.includes('{…}')))
      if (k === 'intro' && ['main','lezioni'].includes(f) || k === 'voce' && ['primi-passi','passi-leva'].includes(f)) scrivi(n,'maestro', f, 'guida', testi(n.value))
      if (f === 'trama' && ['lezione','piano','aspetta','urlo','lamenti','chiede','grazie'].includes(k)) scrivi(n,k === 'lezione' ? 'toni' : 'committente', k,'missione',testi(n.value))
      if (f === 'dispensa' && k === 'detto') scrivi(n,'banco','servizio','cordiale',testi(n.value))
    }
    if (n.type === 'CallExpression') {
      const k = nome(n.callee), a = n.arguments
      if (f === 'azione') return
      if (k === 'di' && nome(n.callee.object) === 'voce' || k === 'dici' || k === 'parla' && f === 'carabinieri' || k === 'radio' && ['imprese','palco'].includes(f)) {
        const arg = a[k === 'di' || f === 'locanda' ? 0 : 1]
        const chi = ({ locanda:'banco', carabinieri:'pattuglia', palco:k === 'radio' ? 'toni' : 'speaker', imprese:'committente', avventura:'speaker' })[f] ?? 'maestro'
        const umore = ({locanda:'cordiale',carabinieri:'ordine',finale:'paura',sopravvivi:'preoccupato',avventura:'entusiasta'})[f] ?? 'guida'
        scrivi(n,chi,f,umore,testi(arg).filter(t=>t!=='{…}' && t!=='{…}{…}{…}' && !['{…}! {…}','{…}. {…}','Nuovo grado: {…}'].includes(t)), f === 'carabinieri' ? 'fumetto' : 'parlato')
      }
    }
  })
  if (f === 'voce') {
    const testi = JSON.parse(readFileSync('prove/testi-voce.json','utf8'))
    const correzioni = new Map()
    for (const q of testi) {
      if (q.chiave) {
        if (!correzioni.has(q.chiave)) correzioni.set(q.chiave,{ chi:q.personaggio ?? 'maestro', umore:q.umore ?? 'guida', frasi:[] })
        correzioni.get(q.chiave).frasi.push(q.testo)
      } else scrivi(program,q.voce,q.id.startsWith('pista')?'pista':'terrazza',q.umore,[q.testo],'ambiente')
    }
    for (const [k,v] of correzioni) scrivi(program,v.chi,k,v.umore,v.frasi,'registrato')
  }
  if (f === 'maestro') {
    const { DIFETTI } = await import('../src/maestro.js')
    for (const d of Object.values(DIFETTI)) for (const lato of [-1,0,1]) {
      const t = d.voce(lato,{manoS:{alta:lato},manoD:{alta:0}})
      scrivi(program,'maestro','voce','attento',[t])
    }
    scrivi(program,'maestro','profilo','contento',['Perfetto, senti questa posizione'])
  }
  if (f === 'main') {
    for (const p of dati.get('INDICA').properties) scrivi(p,'maestro','inquadratura','guida',testi(p.value.elements[0]))
    scrivi(program,'maestro','voto','bilancio',['Posizione solida. Puoi passare alla pista.', 'Hai tenuto la posizione giusta per {secondi} secondi di fila. Il traguardo è venti.', 'Troppo breve per giudicare. Riprova una discesa intera.', 'Da migliorare per prima cosa: {difetto}.', 'Discesa pulita. Nessun difetto da correggere.'])
  }
  if (f === 'sopravvivi') scrivi(program,'maestro','distanza','urgenza',['cerca un rifugio','il rifugio è a {metri} metri','il rifugio è a {km} chilometri'])
  if (f === 'avventura') scrivi(program,'speaker','premio','entusiasta',['{medaglia}', '{medaglia}, hai battuto il rivale', '{medaglia}, nuovo record', 'Alza una mano per rifarla'])
  if (f === 'palco') scrivi(program,'speaker','partenza','deciso',['3','2','1'])
  if (f === 'panico') scrivi(program,'passante','festa','entusiasta',['Che spettacolo!','Uooo!','Bellissimo!'],'fumetto')
  const aggiungi = (dove, frasi) => scrivi(program,'maestro',dove,'guida',frasi)
  if (f === 'caduta') for (const p of dati.get('PERCHE').properties) aggiungi('caduta',testi(p.value))
  if (f === 'maestro') aggiungi('lode',testi(dati.get('LODI')))
  if (f === 'progressi') for (const t of testi(dati.get('GRADI'))) aggiungi('grado',['Nuovo grado: '+t])
  const accoppia = (v,sep,coda) => {const t=lettera(campo(v,'nome')); if(t && coda) aggiungi(f,[t+sep+coda])}
  for (const k of ['TRICK','TRICK_TAVOLA','VIE']) if (dati.has(k) && ({TRICK:'trick',TRICK_TAVOLA:'trick-tavola',VIE:'percorsi-segreti'})[k] === f)
    for (const q of elenco(dati.get(k))) accoppia(q,k==='VIE'?'. ':'! ',lettera(campo(q,k==='VIE'?'invito':'come')))
  for (const [k,file] of [['OGGETTI','cubi'],['LANCI','granate'],['ARMI','armi']]) if(f===file)
    for (const {value:q} of dati.get(k).properties) accoppia(q,'. ',k==='ARMI'?'Braccia avanti per mirare, tira indietro una mano per sparare':k==='LANCI'?'Carica il braccio e tira':lettera(campo(q,'voce')??campo(q,'come')))
}
console.log('Personaggio\tEmozione\tSituazione\tCanale\tTesto e varianti\tFonte')
for (const r of righe.values()) console.log(r.join('\t'))
