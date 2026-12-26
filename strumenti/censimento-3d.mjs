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
function catalogo(file, nome) {
  if (!moduli.has(file)) {
    const { program, errors } = parseSync(file, leggi(file))
    assert.equal(errors.length, 0, file)
    const dichiarazioni = program.body.flatMap(d => (d.declaration ?? d).declarations ?? [])
    moduli.set(file, new Map(dichiarazioni.map(d => [d.id.name, d.init])))
  }
  const v = moduli.get(file).get(nome)
  assert(v, file + ' / ' + nome)
  const campo = (p, k) => p?.properties?.find(n => n.key?.name === k)?.value?.value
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
elenco('persone-cose', 'indossato', Object.keys(ADDOSSO).filter(k => !righe.has('lana/' + k)))
elenco('capelli', 'taglio', 'TAGLI')
elenco('capelli', 'barba', 'BARBE')
pezzi('volti', 'viso iridi palpebre denti bocca orecchie')
pezzi('mani-materia', 'pelle unghie guanto')
pezzi('divisa', 'uniforme dotazione')
pezzi('fantasma', 'fantasma')
pezzi('sciatore', 'bambino maestro')
gruppo('Guardaroba e attrezzatura')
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
pezzi('terrazza', 'pelle bottiglia sdraio cassa braciere tinozza banco chitarraSci pavimento rastrelliera')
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
for (const {nome, tipo, posti} of mappa.impianti) {
  for (const capo of ['valle','monte']) aggiungi('src/stazioni.js', 'stazione ' + capo, nome)
  aggiungi('src/veicoli.js', tipo ?? 'seggiovia', nome, nome + ' · ' + posti + ' posti')
}
elenco('stazioni', 'annesso', 'ANNESSI')
pezzi('veicoli', 'morsa morsaFissa barra cupola ante')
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
elenco('animali-specie', 'animale', 'SPECIE')
elenco('alberi', 'bosco', 'FORME_BOSCO')
pezzi('massi', 'masso')
pezzi('neve-rami', 'neve')
pezzi('paramassi', 'barriera guardrail')
pezzi('acqua', 'ruscello lago')

pezzi('cielo', 'volta')
pezzi('orizzonte', 'montagne')
pezzi('suolo', 'neve')
pezzi('scenografia', 'camoscio')
pezzi('creature', 'volpe spiritelli balena')
pezzi('yeti-corpo', 'yeti')
pezzi('grotta', 'grotta')
pezzi('galleria', 'tunnel cascata')
pezzi('strane-forme', 'mammut gigante occhioGigante mano menhir porta battente soglia telefono cornetta sciatoreSotto gambaSotto disco lanterna tazza ceppo canna tana cometa')

const voti = dati('diario/voti-3d.json')
for (const [id, {prima, dopo, foglio, nota}] of Object.entries(voti)) {
  assert(righe.has(id), 'Voto senza modello ' + id)
  for (const n of [prima, dopo ?? prima]) assert(Number.isInteger(n) && n >= 1 && n <= 10, id)
  assert(nota && existsSync('prove/fogli/' + foglio), id)
}
const valutati = Object.values(voti).filter(v => !v.archivio).length
const linee = [
  '# Spigolo · Diario dei modelli',
  '',
  'Indice generato con `node strumenti/censimento-3d.mjs`. Aggiornare le valutazioni in `diario/voti-3d.json`.',
  '',
  '**' + valutati + ' di ' + righe.size + ' voci esaminate.** Il trattino indica una verifica ancora da fare. Si contano anche componenti, varianti e impronte del paese. Un edificio può essere riposizionato o escluso dal gioco per lasciare libera la pista.',
  '',
  'Voti da 1 a 10. Controllare prima il profilo e il contatto col terreno, poi finiture, luce e leggibilità alle tre distanze. Sotto 9 si riapre il modello. Verificare anche la resa in movimento prima della consegna.',
  '',
  'Per le foto di studio la base è `2a2b8a8`. Per gli oggetti di pista la colonna “dopo” della tavola di Claude è di `b60fae4`. Le immagini di archivio restano consultabili ma non fanno voto. Per i luoghi vedi anche [il confronto con le foto reali](codex-riferimenti.md). Per le nuove foto conservare inquadratura e luce. Le immagini del mondo di `prove/oggetti.mjs` usano 2, 8 e 40 m salvo i soggetti di grandi dimensioni.',
]
let ultimo
for (const [id, {sezione, tipo, nome, fonte}] of righe) {
  if (sezione !== ultimo) {
    linee.push('', '## ' + sezione, '', '| Tipo | Modello | Fonte | Prima | Dopo | Verifica |', '|---|---|---|---:|---:|---|')
    ultimo = sezione
  }
  const v = voti[id]
  const nota = v?.archivio ? '[Archivio ' + v.archivio + ' · da rifotografare](../prove/fogli/' + v.foglio + ')' : v ? '[' + v.nota + '](../prove/fogli/' + v.foglio + ')' : '—'
  linee.push('| ' + [tipo, nome, '[' + fonte.split('/').at(-1) + '](../' + fonte + ')', v?.archivio ? '—' : v?.prima ?? '—', v?.dopo ?? '—', nota].join(' | ') + ' |')
}
const indice = 'diario/codex-3d.md'
const testo = linee.join('\n') + '\n'
if (process.argv.includes('--check')) assert(leggi(indice) === testo, 'Rigenerare ' + indice)
else writeFileSync(indice, testo)
console.log(righe.size, 'voci,', valutati, 'esaminate')
