// Eseguire dalla radice. I cataloghi grafici possono creare tele, texture e worker
// all'importazione. Leggiamo solo i nomi dall'albero sintattico dei moduli.
import { parseSync } from 'rolldown/utils'
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { FORME, ADDOSSO } from '../src/persone-cose.js'
import { CASE_VERE } from '../src/case-vere.js'
import { SEGNI, TOLTE } from '../src/case-segni.js'
import { ARMADIO } from '../src/progressi.js'
import { CAPI } from '../src/trama.js'

const leggi = file => readFileSync(file, 'utf8')
const dati = file => JSON.parse(leggi(file))
const moduli = new Map()
function dichiarazione(file, nome) {
  if (!moduli.has(file)) {
    const { program, errors } = parseSync(file, leggi(file))
    assert.equal(errors.length, 0, file)
    const dichiarazioni = program.body.flatMap(d => (d.declaration ?? d).declarations ?? [])
    moduli.set(file, new Map(dichiarazioni.map(d => [d.id.name, d.init])))
  }
  const v = moduli.get(file).get(nome)
  assert(v, file + ' / ' + nome)
  return v
}
const campo = (p, k) => p?.properties?.find(n => (n.key?.name ?? n.key?.value) === k)?.value?.value
function catalogo(file, nome) {
  const v = dichiarazione(file, nome)
  const valori = v.properties?.map(p => p.key?.name ?? p.key?.value) ??
    v.elements?.map(p => p.value ?? campo(p, 'id') ?? campo(p, 'nome') ??
      (campo(p, 'tipo') && campo(p, 'tipo') + '-' + campo(p, 'seme')))
  assert(valori?.length && valori.every(k => typeof k === 'string' && !k.includes('undefined')), file + ' / ' + nome)
  return valori
}

const mappa = dati('public/racines/mappa.json')
const righe = new Map()
let sezione
function gruppo(nome) { sezione = nome }
function aggiungi(fonte, tipo, chiave, nome = chiave) {
  assert(existsSync(fonte), fonte)
  const id = tipo + '/' + chiave
  assert(!righe.has(id), 'Doppione ' + id)
  righe.set(id, { sezione, tipo, nome, fonte })
}
function elenco(file, tipo, voci) {
  const fonte = 'src/' + file + '.js'
  for (const k of Array.isArray(voci) ? voci : catalogo(fonte, voci)) aggiungi(fonte, tipo, k)
}
function pezzi(file, nomi) { elenco(file, file, nomi.split(' ')) }

gruppo('Atleti, persone e abiti')
pezzi('frontino', 'ricamo impuntura spicchi')
for (const k of ['tu', 'maestro', 'tuta']) aggiungi('public/atleti/' + k + '.bin', 'atleta', k)
for (const k of ['gente/persone', 'mani/mani']) {
  const file = 'public/' + k + '.json'
  for (const nome of Object.keys(dati(file).pezzi)) aggiungi(file, k.split('/')[0], nome)
}
elenco('personaggi', 'storia', 'PERSONE')
elenco('personaggi', 'passante', 'PASSANTI')
elenco('sfide-gente', 'rivale', 'RIVALI')
elenco('oste', 'oste', 'CHI')
elenco('persone-guardaroba', 'figurante', 'TIPI')
elenco('persone-guardaroba', 'lana', 'LANE')
elenco('persone-cose', 'in mano', Object.keys(FORME))
aggiungi('src/tessili.js', 'in mano', 'giacca1L')
elenco('persone-cose', 'indossato', Object.keys(ADDOSSO).filter(k => !righe.has('lana/' + k)))
elenco('capelli', 'taglio', 'TAGLI')
elenco('capelli', 'barba', 'BARBE')
pezzi('volti', 'viso iridi palpebre denti bocca orecchie')
pezzi('mani-materia', 'pelle unghie guanto')
pezzi('divisa', 'uniforme dotazione')
pezzi('fantasma', 'fantasma')
pezzi('sciatore', 'bambino maestro')
gruppo('Guardaroba e attrezzatura')
pezzi('gambe-tavola', 'gambaleAllacciato')
for (const [tipo, capi] of Object.entries(ARMADIO)) {
  const premio = new Set(CAPI[tipo]?.map(q => q.id))
  for (const q of capi) aggiungi(premio.has(q.id) ? 'src/trama.js' : 'src/progressi.js', tipo, q.id, q.nome + ' (' + q.id + ')')
  for (const id of premio) assert(righe.has(tipo + '/' + id), id)
}
elenco('attrezzi-forme', 'sciancratura sci', 'FORME_SCI')
elenco('attrezzi-forme', 'profilo tavola', 'FORME_TAVOLA')
elenco('attacchi', 'bastone', 'BASTONI')
pezzi('attacchi', 'puntale talloniera attaccoTavola')
elenco('caschi', 'casco', 'CASCHI')
elenco('caschi', 'montatura', 'OCCHIALI')
elenco('berretti', 'berretto', 'CAPPELLI')
elenco('copricapi', 'copricapo', 'COPRICAPI')
elenco('zaini', 'zaino', 'ZAINI')
pezzi('sci-fermi', 'sci tavola')

gruppo('Rifugi, tavoli e bar')
const veri = catalogo('src/rifugi-veri.js', 'VERI')
for (const {n} of mappa.rifugi) assert(veri.includes(n), n)
elenco('rifugi-veri', 'rifugio', veri)
elenco('terrazza', 'terrazza', 'TEMI')
elenco('chiosco', 'chiosco', 'STILI')
elenco('chiosco', 'banco', 'COSE')
elenco('cibi', 'servizio', 'FATTI')
pezzi('oste', 'sughero getto coltello speck')
pezzi('consolle-festa', 'consolle bancoMixer piatto diffusore')
pezzi('terrazza', 'chitarraSci rastrelliera')
elenco('pedana-festa','terrazza',['pavimento'])
pezzi('pedana-festa','asse bullone staffa chiodo ritiro neve fiancata')
elenco('banco-apres','terrazza',['banco','bottiglia'])
elenco('braciere','terrazza',['braciere'])
elenco('tinozza','terrazza',['tinozza'])
pezzi('banco-apres', 'neve etichetta mensola piano')
pezzi('spina-doppia', 'spinaDoppia ferramenta')
pezzi('braciere', 'catino supporto carboni ceppo')
pezzi('tinozza', 'botte gradini stufa')
elenco('pelli-panca', 'terrazza', ['pelle'])
elenco('sdraio', 'terrazza', ['sdraio'])
pezzi('sdraio', 'telaio telo')
pezzi('regia-piatti', 'regiaPiatti')
pezzi('edile', 'cornice ghiaccioli coltre nevaio tetto tettoia camino balcone parapetto terrazza tavolo ombrellone sciPiantati rastrelliera bandiera legnaia alberello lavagna slitta fungo pelle panca piatto boccale pancone cavalletto portacarte')
pezzi('palco', 'palco')
pezzi('lanterne', 'lanterna')
gruppo('Paese e architettura')
pezzi('chiesa', 'chiesa')
pezzi('biglietteria', 'biglietteria')
pezzi('facciate', 'cornicione cantonali marcapiano meridiana ingresso contatore parabola zoccolatura')
pezzi('strade', 'carreggiata')
pezzi('paese', 'parcheggio')
for (const [x, z, , , , , tipo] of CASE_VERE) {
  if (TOLTE.some(([a,b]) => Math.hypot(a-x, b-z) < 3)) continue
  const nome = SEGNI.find(s => Math.hypot(s.p[0]-x, s.p[1]-z) < 4)?.nome ?? tipo
  aggiungi('src/case-vere.js', 'impronta', [x,z], nome + ' (' + x + ', ' + z + ')')
}
gruppo('Cabine, seggiole e meccanica')
pezzi('cancelli-nastro', 'cancelliNastro')
pezzi('vano-scale', 'anello maniglia fianco pettine vanoScale')
for (const {nome, tipo, posti} of mappa.impianti) {
  for (const capo of ['valle','monte']) aggiungi('src/stazioni.js', 'stazione ' + capo, nome)
  aggiungi('src/veicoli.js', tipo ?? 'seggiovia', nome, nome + ' · ' + posti + ' posti')
}
elenco('stazioni', 'annesso', 'ANNESSI')
pezzi('veicoli', 'morsa morsaFissa barra cupola ante')
aggiungi('src/stazioni.js', 'impianti', "stazioni dall'alto")
aggiungi('src/caduta-tetti.js', 'impianti', 'mucchi sotto le gronde')
aggiungi('src/neve-tetti.js', 'impianti', 'neve sui tetti')
pezzi('impianti', 'pilone testaGiu testa materasso')
pezzi('funi', 'fune')
pezzi('meccanica', 'puleggia armadio salaMacchine rotaia rulli motoreABasso')
gruppo('Pista, gare e parco')
elenco('cartelli', 'avviso', 'AVVISI')
pezzi('cartelli', 'bollo cartellone paloBivio insegna striscione')
pezzi('arredo', 'rete corda pontiNeve palo portale tornelli cartelliPiloni')
pezzi('archi', 'arcoGonfiabile traliccio bandiera fiamma bandierine cancelletto bacchetta fotocellula capanno materassi transenne pannelloGara podio tabellone')
pezzi('porte-gara', 'porta')
pezzi('parco-neve', 'astina trampolino boxParco portaParco')
pezzi('monete', 'moneta')
pezzi('premi', 'stella pupazzo')
pezzi('pedane', 'pedana')
pezzi('cubi', 'cubo')
pezzi('ghiaccio', 'ghiaccio scheggia pacco')
elenco('cubi', 'contenuto', 'OGGETTI')
pezzi('macchine', 'ventola lancia gattoNevi motoslitta akja slittino sci rastrelliera cestino panchina webcam')
gruppo('Mezzi e azione')
for (const {nome} of dati('public/auto/macchine.json')) aggiungi('public/auto/macchine.json', 'auto', nome)
for (const tipo of ['armi','mezzi']) {
  for (const file of readdirSync('public/' + tipo).sort().filter(f => f.endsWith('.bin'))) {
    aggiungi('public/' + tipo + '/' + file, tipo, file.slice(0,-4))
  }
}
elenco('armi-fatte', 'lancio', 'FATTE')
pezzi('armi-modelli', 'bossolo vampa')
gruppo('Natura, animali e incontri')
pezzi('minuzie', 'aghi scorza scheggia sasso')
pezzi('sassolini', 'Sassolini')
elenco('animali-specie', 'animale', 'SPECIE')
elenco('alberi', 'bosco', 'FORME_BOSCO')
pezzi('massi', 'masso')
pezzi('neve-rami', 'neve')
pezzi('paramassi', 'barriera guardrail')
pezzi('acqua', 'ruscello lago')
aggiungi('src/acqua.js', 'acqua', 'paliArgine', 'Pali della recinzione sul lago')
aggiungi('src/acqua.js', 'acqua', 'filiArgine', 'Fili della recinzione sul lago')

pezzi('cielo', 'volta')
aggiungi('src/nuvole.js', 'cielo', 'nuvole')
aggiungi('src/cielo.js', 'cielo', 'nuvole-alte')
aggiungi('src/paesaggio.js', 'montagne', 'versanti')
aggiungi('src/alberi-lontani.js', 'bosco', 'lontano')
aggiungi('src/mughi.js', 'natura', 'arbusti fuoripista')
aggiungi('src/torre-scoiattoli.js', 'natura', 'torre di legno')
aggiungi('src/neve-sopra.js', 'natura', 'neve posata')
aggiungi('src/rocce.js', 'natura', 'rocce fuoripista')
aggiungi('src/pietra.js', 'massi', 'pietra')
aggiungi('src/finitura.js', 'luce', 'raggi')
aggiungi('src/luce.js', 'luce', 'riflessi')
aggiungi('src/aperto.js', 'bosco', 'sottobosco')
aggiungi('src/alberi.js', 'bosco', 'sfumature')
aggiungi('src/nevicata.js', 'neve', 'nevicata')
aggiungi('src/neve-addosso.js', 'neve', 'vestiti')
pezzi('orizzonte', 'montagne')
pezzi('suolo', 'neve')
aggiungi('src/onda.js', 'onda', 'Onda', 'Neve fresca spinta dagli sci')
pezzi('scenografia', 'camoscio')
pezzi('creature', 'volpe spiritelli balena')
pezzi('yeti-corpo', 'yeti')
pezzi('grotta', 'grotta')
pezzi('galleria', 'tunnel cascata')
pezzi('strane-forme', 'mammut gigante occhioGigante mano menhir porta battente soglia telefono cornetta sciatoreSotto gambaSotto disco lanterna tazza ceppo canna tana cometa')


// Più file (dati, descrizione, generatore e resa da vicino) possono concorrere
// allo stesso oggetto. L'identità rimane quella usata dalle prove e dai voti.
function collega(id, ...fonti) {
  const r = righe.get(id)
  assert(r, id)
  for (const f of fonti) {
    assert(existsSync(f), f)
    r.altre ??= new Set()
    r.altre.add(f)
  }
}
function serie(file, nome, tipo, descrivi) {
  const fonte = 'src/' + file + '.js'
  const v = dichiarazione(fonte, nome)
  const lista = v.callee?.property?.name === 'map' ? v.callee.object.elements : v.elements
  assert(lista?.length, nome)
  for (const [i, oggetto] of lista.entries()) {
    const [chiave, testo] = descrivi(oggetto, i)
    assert(chiave != null && testo && !testo.includes('undefined'), nome + ' ' + i)
    aggiungi(fonte, tipo, chiave, testo)
  }
}

gruppo('Folla in pista, in paese e alle feste')
pezzi('pantaloni-sagome','pantalone')

serie('folla', 'CORPI', 'corporatura in pista', (q, i) => [i, [
  'N. ' + i, campo(q, 'tavola') ? 'tavola' : 'sci',
  campo(q, 'casco') ? 'casco ' + campo(q, 'casco') : 'berretto ' + campo(q, 'berretto'),
  campo(q, 'occhiali') && 'occhiali ' + campo(q, 'occhiali'), campo(q, 'zaino') && 'zaino ' + campo(q, 'zaino')
].filter(Boolean).join(' · ')])
for (const [serieFolla, tipo] of [['CAMMINATORI','a piedi'], ['FESTAIOLI','alla festa']]) {
  serie('folla', serieFolla, tipo, q => {
    const chi = campo(q, 'chi')
    const tiene = campo(q, 'sci') ? ' · sci in spalla' : campo(q, 'birra') ? ' · boccale' : ''
    return [chi, 'Vestito ' + chi + ' · corpo ' + campo(q, 'corpo') + tiene]
  })
}
serie('auto', 'GUIDA', 'in auto', q => {
  const [posa, vestito] = q.elements.map(v => v.value)
  return [vestito, 'Vestito ' + vestito + ' · posto ' + posa]
})
elenco('carabinieri', 'carabiniere', 'CORPI')
pezzi('divisa', 'cinturone fondina portamanette radio microfono cavo')
pezzi('corpi-pista', 'colletto')
elenco('folla', 'componente della folla', 'PARTE')
serie('abito-oste', 'ABITI', 'abito al bancone', q => [campo(q,'seme'), [
  'Completo ' + campo(q, 'seme'), campo(q, 'collo'), campo(q, 'bretelle') && 'bretelle', campo(q, 'camicia') && 'camicia'
].filter(Boolean).join(' · ')])
pezzi('abito-oste', 'grembiule')
pezzi('volti', 'occhiali mandibola lingua')
pezzi('mani-oste', 'lana tela')
pezzi('mani-addosso', 'polsino laccio appeso')
pezzi('mani', 'cinghia fibbia passante')
pezzi('attori', 'boccale telecamera thermos quaderno cartina palla')
elenco('scenografia', 'scenografia', 'FORME')
pezzi('scenografia', 'faro')
pezzi('panico', 'telefono bastone')
pezzi('cappelli-festa', 'tirolese colbacco corna')

gruppo('Attrezzatura, mani e zaino aperto')
pezzi('attacchi', 'freni daSalita laccio cuscinetto')
pezzi('zaini', 'spallacci maniglia cintura cerniera tascaAlta tascaDavanti tascheLaterali rete patta rotolo schienale fondo radio fibbia fischietto')
pezzi('marche', 'targa')
pezzi('attrezzi-gente', 'attacco attaccoMorbido')
pezzi('attrezzi-forme', 'lamina')
pezzi('scarponi', 'suola gancio ghetta lacci manica')
pezzi('fibbie-scarponi', 'fibbia occhiello')
collega('scarponi/gancio','src/fibbie-scarponi.js')
collega('scarponi/lacci','src/fibbie-scarponi.js')
collega('attrezzi-gente/attacco', 'src/agganci-sagome.js','src/registro-gente.js')
collega('attrezzi-gente/attaccoMorbido', 'src/agganci-sagome.js')
pezzi('caschi', 'orecchio sottogola attacco visierina mentoniera visieraIntera lente elastico stanghette')
pezzi('berretti', 'ciuffo etichetta peluria')
pezzi('sacca', 'schienale fianco cerniera cursore taschini')
for (const [modulo, tabella, tipo] of [
  ['scarponi','DA_SCI','scarponi'], ['scarponi','DA_TAVOLA','morbidi'],
  ['attrezzi-grafiche','SCI','sci'], ['attrezzi-grafiche','TAVOLE','tavola']
]) {
  for (const chiave of catalogo('src/' + modulo + '.js', tabella)) {
    collega(tipo + '/' + chiave, 'src/' + modulo + '.js')
    if (modulo === 'scarponi') collega(tipo + '/' + chiave, 'src/sagome-scarponi.js', 'src/fibbie-scarponi.js', 'src/attrezzi-materia.js')
  }
}
for (const tipo of ['puntale','talloniera','attaccoTavola','daSalita']) collega('attacchi/'+tipo,'src/attacchi-finiture.js')
for (const nome of ['coltello','forchetta','cucchiaio']) collega('in mano/' + nome, 'src/posate-vicine.js')
collega('in mano/telefono', 'src/telefono-vicino.js')
collega('in mano/palla','src/neve-npc.js','src/palle-neve.js')
for (const n of ['piatto','boccone']) collega('in mano/'+n,'src/boccone-tavola.js')
for (const nome of ['sci','cuffie','slitta']) collega('in mano/'+nome,'src/accessori-vicini.js')
for (const nome of Object.keys(FORME)) {
  if (/^guanti[0-2]$/.test(nome)) collega('in mano/'+nome,'src/guanti-posati.js','src/mani.js')
  if (/^(scio|snow|sci[0-7]|tavola[0-3]|bastoncini[0-2])$/.test(nome)) {
    collega('in mano/'+nome,'src/rastrelliera-vicina.js','src/sci-fermi.js','src/appoggio-rastrelliera.js')
  }
}
collega('natura/rocce fuoripista', 'src/massi.js', 'public/rocce/rocce.bin', 'public/rocce/rocce.json')
collega('in mano/scarpone', 'src/scarponi-posati.js', 'public/attrezzi/scarponi-posati.bin')

gruppo('Arredi del banco, servizio e festa')
const bottiglie = ['Bordolese', 'Borgognotta', 'Renana alta', 'Amaro', 'Grappa sottile',
  'Panciuta', 'Stretta in vita', 'Farmacia', 'A cono', 'Spumante', 'Rosolio bassa']
serie('profili-bar', 'FORME', 'bottiglia sullo scaffale', (_, i) => [i, bottiglie[i]])
pezzi('terrazza', 'acquaCalda')
pezzi('chiosco', 'scandole finestra catasta bicchieri tazze paiolo lavagna sedili lanterne')
pezzi('bancone', 'insegna segnale')
pezzi('oste', 'bottiglia bricco straccio pallotta')
pezzi('mani-banco', 'gettone')
pezzi('lavoretto', 'pila')
pezzi('cibi', 'cucchiaio panna')
pezzi('festa', 'scrittaGrande festoni bandiere lampadine palo fisarmonica pupazzo')
pezzi('follie', 'passerella tavoloCheCrolla griglia')
pezzi('edile', 'apertura rami cuscino fiamma lanterna botte menuMuro festone steccato lucine')

gruppo('Particolari di case, chiesa e terreno')
pezzi('casa', 'soglia croci catasta capanno orto')
pezzi('paese', 'abbaino')
pezzi('strade', 'parapetto muretto scarpata palina steccato')
pezzi('disegni', 'insegne fumo')
pezzi('chiesa', 'navata abside campanile guglia camposanto')
pezzi('appoggio', 'cumuli mucchi scarpate vialetti')
pezzi('scala-mobile', 'gradiniMobili montaScale')
pezzi('varchi-skipass', 'lettore antenna varchiSeggiovia varchiOvovia finisciCassa')
pezzi('scale-rifugi', 'scalaRifugio tuboPiegato')
pezzi('stazioni', 'carena lama imbarco lettore totem sbarco porta panchina cestino casotto casetta tavolato baracca padiglione salone binari')
pezzi('veicoli', 'braccio molla sedile targaCabina sciCabina vetrata')
pezzi('funi', 'cavoAlto')
pezzi('meccanica', 'cinghia sottoPiano')
pezzi('impianti', 'ruota scarpata')

gruppo('Discese guidate e mondo aperto')
for (const [file, nome] of [['racines','RACINES'], ['piste','INVENTATE']]) {
  serie(file, nome, 'pista guidata', q => [campo(q,'id'), campo(q,'nome')])
}
// Nel mondo aperto la superficie segue tratti distinti del rilievo, anche se
// hanno lo stesso nome. Le ripetizioni di una palina non aggiungono modelli.
for (const [i, { n, r, c, p }] of mappa.piste.entries()) {
  const nome = [r, n || 'Tratto senza nome', c, 'inizio ' + p[0].join(', ')].filter(Boolean).join(' · ')
  aggiungi('public/racines/mappa.json', 'tratto del comprensorio', i, nome)
}
pezzi('mondo', 'volta manto pali dischi portaGigante gettoni bandiera segnali arco striscia')
pezzi('oggetti', 'vela festoni arco gatto')
pezzi('sfide-disegno', 'riga palla')
pezzi('segnali', 'alone')
pezzi('arredo', 'cartina')
pezzi('bordi', 'palina')
pezzi('recinti', 'recinto cordone')
pezzi('parco-neve', 'tubo zolla righeIngresso righeAtterraggio')
pezzi('archi', 'riga pennellata')
pezzi('gare-aperte', 'faro')
pezzi('sorprese', 'fascio')
pezzi('pietra', 'roccione arcoRoccia')
pezzi('sassi', 'gigante')
collega('pietra/arcoRoccia', 'src/sassi.js')
pezzi('filari', 'chiome')
pezzi('rilievo', 'terreno')
pezzi('paesaggio', 'versanti')
collega('rilievo/terreno', 'public/racines/rilievo.dat', 'src/aperto.js')
collega('paesaggio/versanti', 'src/lontano.js')
collega('paesaggio/versanti', 'public/racines/paesaggio.json', 'public/racines/paesaggio.dat')
collega('orizzonte/montagne', 'public/racines/orizzonte.dat')
collega('filari/chiome', 'public/racines/bosco.dat')

gruppo('Percorsi segreti e relativi oggetti')
serie('percorsi-segreti', 'VIE', 'percorso', q => [campo(q,'id'), campo(q,'nome')])
pezzi('percorsi-porte', 'tronco cumulo lanterna telaio portale medaglione uscita baule traccia')
aggiungi('src/percorsi-porte.js', 'percorsi-porte', 'tesoro', 'Monete ferme nel baule')
aggiungi('src/percorsi-porte.js', 'percorsi-porte', 'Zampillo', 'Premio in volo dal baule')
pezzi('bosco-segreto', 'gnomo casetta civetta dosso troncoCaduto arco')
pezzi('vie-nascoste', 'fungo lucciola alberiPiegati aurora skilift fune ancora slalom steccato baracca cronometro sci')
pezzi('grotta', 'cristallo ghiacciolo fascio')
pezzi('galleria', 'linguaDiGhiaccio gemma nicchia ghiacciolo')
pezzi('slavina', 'fronte crepa coltre blocco')
pezzi('yeti', 'palla orma zampata')
pezzi('stranezze', 'occhialiPupazzo scintille')
pezzi('strane-forme', 'fascio')
pezzi('animali', 'boccone')
pezzi('animali-disegno', 'pelo ciuffi')

gruppo('Mezzi, rotture, tracce ed effetti nello spazio')
elenco('sfuse','sfuse',['Chiazze'])
elenco('mobili','mobili',['parti staccabili'])
elenco('urti','urti',['sci sganciato'])
pezzi('mezzi', 'disco discoT fascio')
pezzi('armi', 'scia')
pezzi('granate', 'cratere anello onda')
pezzi('armi-fatte', 'leva spoletta anello fibbia pulsante miccia')
elenco('schegge', 'frammento', 'FORME')
elenco('animali-tracce', 'impronta sulla neve', 'IMPRONTA')
elenco('animali-musi', 'muso articolato', 'MUSI')
pezzi('fumo', 'fumo fuoco scintilla')
pezzi('impronta', 'corpo')
pezzi('finale', 'macchia')
pezzi('tracce', 'scia')
pezzi('solchi', 'solco')
pezzi('zolle', 'zolla')
pezzi('spruzzi', 'granello')
pezzi('sangue', 'goccia')
pezzi('festa', 'coriandoli')
pezzi('notte', 'stelle cupola')
pezzi('notturna', 'pozza fiocchi')
pezzi('meteo', 'precipitazioni')
pezzi('vento', 'folata')
pezzi('palle-neve', 'pallaPigiata PallaInMano Rotolone schianto buco Fronte')
collega('paramassi/guardrail','src/lama-stradale.js','src/bordi.js')
collega('edile/slitta','src/slitta-legno.js','src/rifugi-veri.js')
collega('archi/podio','src/podio-gara.js')
for (const n of ['akja','slittino']) collega('macchine/' + n,'src/slitte-pista.js')
collega('bosco-segreto/casetta','src/casette-gnomi.js')
for (const n of ['paliArgine', 'filiArgine']) collega('acqua/' + n,'src/argine.js')
for (const n of ['baule','tesoro','Zampillo']) collega('percorsi-porte/' + n,'src/baule.js','src/monete.js')
collega('mondo/gettoni','src/gettone-scuola.js')
collega('componente della folla/imbottito','src/imbottiti.js','src/fila-imbottita.js','src/imbarco-npc.js')
collega('componente della folla/viso','src/lineamenti-imbarco.js')
collega('componente della folla/guanto','src/imbottiti.js','src/presa-portasci.js')
gruppo('Mezzi di pista, soccorso e tracce sulla neve')
for(const tipo of catalogo('src/gatti.js','TINTE')){
  aggiungi('src/gatti.js','gatto delle nevi',tipo)
  collega('gatto delle nevi/'+tipo,'src/mezzi-visti.js','src/autisti.js')
}
for(const {key,value} of dichiarazione('src/slitte.js','LIVREE').properties){
  const nome=key.name ?? key.value
  for(const [i] of value.elements.entries()){
    const k=nome+' '+(i+1)
    aggiungi('src/slitte.js','motoslitta',k)
    collega('motoslitta/'+k,'src/mezzi-visti.js','src/autisti.js')
  }
}
pezzi('gatti','pistone costola ruota vetri interno')
pezzi('slitte','molla')
pezzi('cannoni','galaverna ghiaccioli piede')
for(const n of ['ventola','lancia']) collega('macchine/'+n,'src/cannoni.js','src/cannone-guida.js')
elenco('getto','neve programmata',['pennacchio'])
elenco('incendio','incendio',['lingua di fiamma','sbuffo di fumo','segno di bruciatura'])
elenco('neve-lama','gatto delle nevi',['accumulo sulla lama'])
elenco('neve-mossa','neve spostata',['rilievo deformabile'])
elenco('orme-mezzi','impronta sulla neve','TIPI')
elenco('peso','ghiaccio del lago',['lastra','apertura','crepe','orlo'])
elenco('sci-lasciati','sci lasciati',['asta','bandierina','segnale luminoso','sci e bastoni posati','tavola posata'])
elenco('soccorsi-pista','soccorso in pista',['sci a croce'])
collega('macchine/akja','src/soccorsi-pista.js')
collega('edile/tavolo','src/pieghevoli.js')
pezzi('pieghevoli','snodo telaio')
collega('banco/spina','src/spina-chiosco.js')
pezzi('spina-chiosco','leva')
collega('mezzi/motoslitta','src/meccanica-motoslitta.js','src/snodi-mezzi.js')
collega('mezzi/elicottero','src/ricerca-elicottero.js')
collega('volti/denti','src/arcate.js')
collega('volti/bocca','src/labbra.js')
collega('gente/calzoni','src/taglio-gambe.js','src/pieghe.js','src/luce-stoffa.js')
collega('pantaloni-sagome/pantalone','src/toppe-pista.js','src/folla.js')
collega('volti/viso','src/pettine.js','src/capelli.js')
collega('massi/masso','src/natura-massi.js')
for (const albero of ['abete','larice','cembro','alberello']) collega('bosco/'+albero,'src/natura-rami.js','src/alberi-lontani.js')

collega('stazione monte/Rinneralm','src/garitta-rinneralm.js')
collega('veicoli/sciCabina','src/sci-portasci.js','src/portasci-npc.js','src/presa-portasci.js')
collega('cubi/cubo','src/ghiaccio.js','src/colata.js')
for (const n of ['panchina','cestino']) collega('macchine/' + n,'src/arredo-piazzole.js')
for (const n of ['tubo','boxParco']) collega('parco-neve/' + n,'src/guide-parco.js')
const fontiRifugio = {
  Kalcheralm: ['malghe-intagli'],
  Saxnerhütte: ['malghe-veranda'],
  Waldhütte: ['wald-testata','malghe-intagli'],
  'Midls Kostn': ['malghe-portico'],
  'Wasserfaller Alm': ['malghe-intagli'],
  Edelweisshütte: ['malghe-belvedere','insegna-edelweiss'],
  'Panorama-Hütte': ['panorama-passo'],
  Enzianhütte: ['costa-enzian','malghe-intagli'],
  'Bergrestaurant Rinneralm': ['rinneralm-facciata','summit-insegna','segno-racines'],
  'Pizzeria zum Sepp': ['malghe-ospiti'],
  'Tenne Lodges': ['tenne-logge']
}
for (const [nome, moduli] of Object.entries(fontiRifugio))
  collega('rifugio/' + nome, ...moduli.map(m => 'src/' + m + '.js'))
collega('stazione valle/Racines-Giovo','src/ponte-valle.js','src/biglietteria.js')
collega('stazione monte/Racines-Giovo','src/segno-racines.js')
for (const n of ['Malga Calice','Rinneralm','Enzian']) collega('stazione valle/' + n,'src/facciate-impianti.js')

// Una risorsa pubblica ha una riga di riferimento anche quando vive in un
// contenitore condiviso. I blocchi per materiale e i livelli interni allo stesso
// modello non sono personaggi o versioni ulteriori.
for (const id of righe.keys()) {
  const [tipo, nome] = id.split('/')
  if (tipo === 'bastone') collega(id,'src/bastoni-forme.js')
  if (tipo === 'meccanica') collega(id,'src/cerchi-stazione.js','src/cinghie.js','src/freni-puleggia.js')
  if (tipo === 'gente' && ['mani','guanti'].includes(nome)) collega(id,'src/mani-gente.js')
  if (id === 'gente/scarponi') collega(id,'src/leve-gente.js','src/gusci-materia.js')
  if (tipo === 'gente' && ['pedule','scarponi'].includes(nome)) collega(id,'src/scarpe-gente.js')
  if (tipo === 'archi' && ['cancelletto','fotocellula','bacchetta'].includes(nome)) collega(id,'src/cronometro-gara.js')
  if (tipo === 'avviso' || id === 'cartelli/bollo' || id === 'cartelli/cartellone') collega(id,'src/protezioni-cartelli.js')
  if (tipo === 'lana' && /^(corna|colbacco|tirolese)/.test(nome)) collega(id,'src/cappelli-festa.js')
  if (tipo === 'in mano') {
    if (['boccale','grappino','vino','bombardino','magnum','vassoio'].includes(nome)) collega(id,'src/calici-vicini.js')
    if (['sigaretta','posacenere'].includes(nome)) collega(id,'src/braci.js')
    if (/^giacca[012]$/.test(nome)) collega(id,'src/tessili.js')
    if (nome === 'coperta') collega(id,'src/tessili.js','src/gesto-coperta.js')
  }
  if (tipo === 'zaino' || tipo === 'zaini') collega(id,'src/zaini-finiture.js')
  if (tipo === 'casco' || tipo === 'montatura') collega(id, 'src/caschi-inserti.js')
  if (tipo === 'atleta' || tipo === 'gente') {
    const cartella = tipo === 'atleta' ? 'atleti' : 'gente'
    collega(id, 'public/' + cartella + '/paramenti.bin', 'src/sartoria.js', 'src/tute-dettagli.js', 'src/tute-tessuto.js')
  }
  if (tipo === 'atleta') collega(id, 'src/atleta.js', 'public/atleti/' + nome + (nome === 'tuta' ? '.json' : '.gltf'))
  if ((tipo === 'armi' || tipo === 'mezzi') && righe.get(id).fonte.endsWith('.bin')) collega(id, 'public/' + id + '.json')
  if (tipo === 'auto') collega(id, 'public/auto/macchine.bin')
  if (tipo === 'gente') collega(id, 'public/gente/persone.bin')
  if (tipo === 'mani') collega(id, 'public/mani/mani.bin')
  if (tipo === 'animale') {
    collega(id, 'public/animali/' + nome + '.dat')
    if (['aquila','gracchio'].includes(nome)) collega(id, 'src/animali-piume.js')
    else collega(id, 'src/animali-dettagli.js','src/animali-profili.js')
  }
}
gruppo('Trasporti')
aggiungi('src/fermata.js', 'paese', 'fermata del bus')
aggiungi('src/paese.js', 'paese', 'parcheggi')
gruppo('Après-ski e terrazze')
elenco('arredi-fini', 'après', ['botte','catasta di legna','tavolo tondo e sedie','palco','lavagna','lanterna',
  'candela e tovaglia','griglia','festone','lucine','stufa a fungo','alberello in vaso'])
aggiungi('src/tinozza.js','après','acqua della tinozza')
aggiungi('src/crolli.js','après','tavolo che crolla')
aggiungi('src/piatto-vicino.js','après','piatto servito')
aggiungi('src/cassa-chiosco.js','après','cassa del chiosco')
aggiungi('src/caffe-chiosco.js','après','macchina del caffè')
gruppo('Persone in pista e nella storia')
aggiungi('src/volti.js','gente','visi-capelli-donna')
aggiungi('src/capelli.js','gente','barbe-vento')
aggiungi('src/bevute.js','gente','boccale-borraccia')
aggiungi('src/corpo-nudo.js','gente','corpi-in-costume')
aggiungi('src/scarpe-gente.js','scarponi','gente vicina')
aggiungi('src/gusci-pista.js','scarponi','gente media')
aggiungi('src/sagome-scarponi.js','scarponi','sagome lontane')
aggiungi('src/luce-stoffa.js','gente','stoffe in pista')
aggiungi('src/pantaloni-sagome.js','gente','gambe in pista')
aggiungi('src/corpo-attore.js','gente','vestiti della storia')
aggiungi('src/cose-attori.js','gente','cose in mano nella storia')
aggiungi('src/attori.js','gente','maschera sul berretto')
aggiungi('src/colpi.js','neve','colpi')
aggiungi('src/bufera.js','neve','bufera')
aggiungi('src/orme-legno.js','neve','orme sul legno')
gruppo('Corpo in costume')
for (const nome of ['braccio','gamba','lembo','torace','ventre']) {
  aggiungi('public/carne/' + nome + '.bin', 'carne', nome)
  collega('carne/' + nome, 'src/carne.js')
}
gruppo('Esterni dei rifugi e paese')
aggiungi('src/case-segni.js', 'paese', 'insegne degli alberghi')
aggiungi('src/edelweiss.js', 'rifugi', 'massi Edelweiss')
aggiungi('src/strade.js', 'strade', 'piazzale del passo')
collega('strade/piazzale del passo', 'src/ciglio.js')
elenco('rifugi-veri', 'rifugi', ['Flecknerhütte fuori', 'Jaufenalm fuori'])
aggiungi('src/edelweiss.js', 'rifugi', 'Edelweisshütte fuori')
aggiungi('src/auto.js', 'paese', 'macchine')
aggiungi('src/strade.js', 'paese', 'strada')
aggiungi('src/paese.js', 'paese', 'vialetti')
aggiungi('src/ciglio.js', 'paese', 'bordo-strada')
aggiungi('src/alberi-paese.js', 'paese', 'alberi')
aggiungi('src/caduta-tetti.js', 'paese', 'neve sotto i tetti')
aggiungi('src/marciapiedi.js', 'paese', 'strade di notte')
aggiungi('src/casa.js', 'paese', 'muri')
aggiungi('src/case-segni.js', 'paese', 'scritte degli alberghi')
// Chiave storica senza prefisso nel registro comune.
aggiungi('src/abitacolo.js', 'gente', 'interni macchine e parcheggi')
collega('gente/interni macchine e parcheggi', 'public/auto/abitacoli.json', 'public/auto/abitacoli.bin')
gruppo('Persone nella scena')
aggiungi('src/capelli.js','gente','trecce')
aggiungi('src/cappuccio-giacca.js','gente','cappuccio-abbassato')
elenco('persone-corpo','gente',['vestiti-donna','fianchi'])
aggiungi('src/telo-capelli.js','gente','persone-capelli-lontani')
aggiungi('src/regia.js','gente','riprese-vicine')
aggiungi('src/passi-neve.js','gente','impronte-scarponi')
aggiungi('src/orme-gente.js','gente','impronte-tutti')
gruppo('Stazione e tracciati nel bosco')
aggiungi('src/stazioni.js', 'stazioni di sera', 'luci')
collega('stazioni di sera/luci', 'src/luce.js', 'src/arredo.js')
aggiungi('src/cartelli.js', 'stazioni di sera', 'tabellone e cartina')
collega('stazioni di sera/tabellone e cartina', 'src/sostanze.js', 'src/stazioni.js')
aggiungi('src/stazioni.js','stazione','finestre-nastro')
aggiungi('public/racines/alberi.dat','bosco','posizioni')
aggiungi('public/racines/mappa.json','piste','tracciati')
for (const id of ['bosco/posizioni','piste/tracciati']) collega(id,'src/aperto.js')
gruppo('Esterni, luci e paesaggio')
aggiungi('src/lettere.js','esterni','insegne dei rifugi')
aggiungi('src/sostanze.js','esterni','stanze dietro i vetri')
aggiungi('src/striscione.js','esterni','striscione e bandierine')
aggiungi('src/facciata-valle.js','esterni','facciata a valle')
aggiungi('src/stazioni.js','esterni','vele a monte')
aggiungi('src/alberi.js','bosco','specie')
aggiungi('public/racines/mappa.json','piste','prati-alti')
aggiungi('src/steccati-paese.js','esterni','steccati e ringhiere')
aggiungi('src/stazioni.js','esterni','transenne e casotti')
aggiungi('src/percorsi-porte.js','percorsi','portali')
aggiungi('src/arredi-fini.js','rifugi','braciere Rinneralm')
aggiungi('src/bandiere.js','esterni','bandiere')
aggiungi('src/festa.js','festa','lampadine e pali')
aggiungi('src/lumi.js','rifugi','finestre di notte')
aggiungi('src/focolare.js','rifugi','fuochi, lanterne e stufe')
collega('rifugi/fuochi, lanterne e stufe','src/lanterne.js','src/fiamme.js')
gruppo('Geometrie e varianti fuori catalogo')
aggiungi('src/breccia.js', 'breccia', 'sezioni degli edifici danneggiati')
aggiungi('src/cabine-deposito.js', 'cabine-deposito', 'cabine in rimessa')
aggiungi('src/chiosco-rotto.js', 'chiosco-rotto', 'cedimento del chiosco')
aggiungi('src/depositi-veri.js', 'depositi-veri', 'deposito Calice e terrapieno')
aggiungi('src/enzian-bastione.js', 'enzian-bastione', 'piazzale e fioriera Enzian')
aggiungi('src/finiture.js', 'finiture', 'guscio, gronde e officina di stazione')
aggiungi('src/kalcher-fronte.js', 'kalcher-fronte', 'portico e capriata Kalcher')
aggiungi('src/legno-tondo.js', 'legno-tondo', 'stanghe e pali di legno')
aggiungi('src/pezzi-pilone.js', 'pezzi-pilone', 'rulliere e passerelle')
aggiungi('src/pezzi-seggiola.js', 'pezzi-seggiola', 'giogo e poggiapiedi')
aggiungi('src/porta-viva.js', 'porta-viva', 'battenti mobili dei rifugi')
aggiungi('src/quadri-biglietteria.js', 'quadri-biglietteria', 'cartina e tabellone allo sportello')
aggiungi('src/rinforzi.js', 'rinforzi', 'contrassegni dei mezzi')
aggiungi('src/stubn-padiglione.js', 'stubn-padiglione', 'padiglione vetrato')
aggiungi('src/telone.js', 'telone', 'copertura del cassone')
aggiungi('src/tettoia-valle.js', 'tettoia-valle', 'tettoia e vano scala')
aggiungi('src/briciole-mucchi.js', 'briciole-mucchi', 'granuli dei mucchi di neve')
aggiungi('src/colletti.js', 'colletti', 'neve ai piedi dei pali')
aggiungi('src/memoria-neve.js', 'memoria-neve', 'persistenza dei solchi')
aggiungi('src/rametti.js', 'rametti', 'aghi e legno dei rametti')
aggiungi('src/scorza.js', 'scorza', 'superficie di tronchi, tavole e sassi')
aggiungi('src/frantumi.js', 'frantumi', 'frammenti in volo')
aggiungi('src/spaccato.js', 'spaccato', 'sezioni dei materiali')
aggiungi('src/spari.js', 'spari', 'particelle e lampi')
aggiungi('src/sangue-muri.js', 'sangue-muri', 'tracce sulle superfici')
aggiungi('src/sci-sganciati.js', 'sci-sganciati', 'sci dopo il distacco')
aggiungi('src/manette.js', 'manette', 'bracciali ai polsi')
aggiungi('src/mirino.js', 'mirino', 'tacche in movimento')
aggiungi('src/arti.js', 'arti', 'arti articolati e distacco')
aggiungi('src/arti-fini.js', 'arti-fini', 'raccordo dei capi dopo il distacco')
aggiungi('src/mozzato.js', 'mozzato', 'sezioni degli arti')
aggiungi('src/pistola-servizio.js', 'pistola-servizio', 'luce di servizio')
aggiungi('src/refurtiva.js', 'refurtiva', 'attrezzatura recuperata')
aggiungi('src/rotti.js', 'rotti', 'oggetti danneggiati e lenti')
aggiungi('src/scorte-forme.js', 'scorte-forme', 'baule e supporti')
aggiungi('src/testa-nuda.js', 'testa-nuda', 'casco e mascherina sganciati')
aggiungi('src/in-mano.js', 'in-mano', 'oggetti dei passanti sulla pista')
collega('rametti/aghi e legno dei rametti', 'src/natura-rami.js', 'src/alberi.js')
collega('sci-sganciati/sci dopo il distacco', 'src/lotta.js')
const fonti = new Set([...righe.values()].flatMap(r => [r.fonte, ...(r.altre ?? [])]))
const pubbliche = readdirSync('public', { recursive: true }).map(f => 'public/' + f.replaceAll('\\', '/'))
  .filter(f => /\.(bin|gltf|glb|obj|ply|fbx|stl|dat|dae|usdz)$/.test(f) ||
    /^public\/(armi|atleti|attrezzi|auto|gente|mani|mezzi|racines|rocce)\/.*\.json$/.test(f))
for (const f of pubbliche) assert(fonti.has(f), 'Risorsa 3D senza voce ' + f)

// Secondo passaggio indipendente dai cataloghi. Evidenzia anche moduli nuovi
// che costruiscono geometrie in linea, privi di una tabella di modelli.
const montaggio = new Set([
  // Maglie già censite, montate su scheletri, attrezzature o gruppi.
  'attrezzatura', 'corpo-attore', 'corpo-vero', 'figuranti', 'gente-pista',
  'persone', 'persone-corpo', 'scorta', 'scritte-mezzi', 'tavola-3d', 'vetrina',
  // Primitive condivise, passaggi di disegno, ombre o preparazione delle risorse.
  'anticipo', 'coperti', 'nitidezza',
  'attrezzi', 'banco', 'contatti', 'fabbrica', 'finitura', 'grana', 'materia',
  'officina', 'ombre', 'ombre-lontane', 'scolpito', 'scultura'
])
const costruttore = /new (?:THREE\.)?(?:Mesh|SkinnedMesh|InstancedMesh|Points|LineSegments|Line|\w*Geometry)\(|\b(?:B|C|G)\.(?:scatola|tondo|sfera|tubo|asta|smussa)\(/
const modelli = readdirSync('src').filter(f => f.endsWith('.js') && costruttore.test(leggi('src/' + f)))
const mancanti = modelli.filter(f => !fonti.has('src/' + f) && !montaggio.has(f.slice(0,-3)))
if (mancanti.length) console.warn('Verificare le geometrie in', mancanti.join(', '))

// Alcune schede delle persone hanno un identificativo breve e un percorso
// dalla radice. Il registro comune resta leggibile anche dalle altre chat.
const voti = {}
for (const [chiave, voce] of Object.entries(dati('diario/voti-3d.json'))) {
  const id = chiave.includes('/') ? chiave : 'gente/' + chiave
  assert(!voti[id], 'Doppione nei voti ' + id)
  voti[id] = { ...voce, foglio: voce.foglio.replace(/^prove\/fogli\//, '') }
}
// Mantieni le valutazioni più recenti quando il registro comune viene aggiornato.
for (const [id, nuova] of Object.entries(dati('diario/voti-giro26.json'))) {
  // Prima valutazione nel diario di questo giro. Se nel frattempo è
  // arrivata una scheda comune, mantieni quella.
  if (nuova.precedente === undefined) { voti[id] ??= nuova; continue }
  assert(voti[id], id)
  if (voti[id].foglio === nuova.precedente) Object.assign(voti[id], nuova)
}
for (const [id, {prima, dopo, foglio, nota}] of Object.entries(voti)) {
  assert(righe.has(id), 'Voto senza modello ' + id)
  // Zero iniziale indica un oggetto assente nella versione precedente.
  for (const n of prima === 0 ? [dopo] : [prima, dopo ?? prima]) assert(Number.isFinite(n) && Number.isInteger(2 * n) && n >= 1 && n <= 10, id)
  assert(nota && existsSync('prove/fogli/' + foglio), id)
}
const valutati = Object.values(voti).filter(v => !v.archivio).length
const linee = [
  '# Spigolo · Diario dei modelli',
  '',
  'Indice generato con `node strumenti/censimento-3d.mjs`. Valutazioni in `diario/voti-3d.json` e `diario/voti-giro26.json`.',
  '',
  '**' + valutati + ' di ' + righe.size + ' modelli, parti e varianti esaminati.** Il trattino indica una verifica ancora da fare. Si contano anche componenti, varianti e impronte del paese. Un edificio può essere riposizionato o escluso dal gioco per lasciare libera la pista.',
  '',
  'Sono collegati ' + pubbliche.length + ' file pubblici di geometria e dati. Il gioco costruisce anche oggetti da codice. Le fonti accanto a ogni voce riuniscono descrizione, geometria e versioni da vicino. Una variante con geometria propria ha una voce distinta. Repliche, tinte e suddivisioni per materiale restano nella stessa voce.',
  '',
  'Per i gettoni, confrontare separatamente la medaglia del mondo aperto (`monete/moneta`), l’anello con cristallo delle piste guidate (`mondo/gettoni`) e il pagamento sul banco (`mani-banco/gettone`).',
  '',
  'Voti da 1 a 10. Controllare prima il profilo e il contatto col terreno, poi finiture, luce e leggibilità alle tre distanze. Sotto 9 si riapre il modello. Verificare anche la resa in movimento prima della consegna.',
  '',
  'Per le foto di studio la base è `2a2b8a8`. Gli oggetti della pista sono stati ripresi in partita su `b1155d9` a 2, 8 e 40 metri. Le immagini di archivio restano consultabili ma non fanno voto. Per i luoghi vedi anche [il confronto con le foto reali](codex-riferimenti.md). Per le nuove foto conservare inquadratura e luce. Le immagini del mondo di `prove/oggetti.mjs` usano 2, 8 e 40 m salvo i soggetti di grandi dimensioni.',
]
let ultimo
for (const [id, {sezione, tipo, nome, fonte, altre = []}] of righe) {
  if (sezione !== ultimo) {
    linee.push('', '## ' + sezione, '', '| Tipo | Modello | Fonte | Prima | Dopo | Verifica |', '|---|---|---|---:|---:|---|')
    ultimo = sezione
  }
  const v = voti[id]
  const nota = v?.archivio ? '[Archivio ' + v.archivio + ' · da rifotografare](../prove/fogli/' + v.foglio + ')' : v ? '[' + v.nota + '](../prove/fogli/' + v.foglio + ')' : '—'
  const link = [fonte, ...altre].map(f => '[' + f.split('/').at(-1) + '](../' + f + ')').join(' · ')
  linee.push('| ' + [tipo, nome, link, v?.archivio ? '—' : v?.prima ?? '—', v?.dopo ?? '—', nota].join(' | ') + ' |')
}
const indice = 'diario/codex-3d.md'
const testo = linee.join('\n') + '\n'
if (process.argv.includes('--check')) assert(leggi(indice) === testo, 'Rigenerare ' + indice)
else writeFileSync(indice, testo)
console.log(righe.size, 'modelli e parti,', valutati, 'esaminati,', pubbliche.length, 'risorse pubbliche,', modelli.length, 'moduli con costruttori')
