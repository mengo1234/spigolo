// Perché continuare: livelli con cinque traguardi l'uno, stelle per ogni pista, gara, percorso e trick, la sfida del giorno
// e le monete da spendere nell'armadio. Tutto resta nel telefono, dentro il salvataggio di sempre (`io.pro`): i vecchi record contano.
import { CAPI } from './trama.js'

export const GRADI = ['Spazzaneve', 'Curva base', 'Parallelo', 'Conduzione', 'Spigolo vivo', 'Maestro di Racines']
export const MEDAGLIE = ['', 'Bronzo', 'Argento', 'Oro']
export const TRE_TRICK = [1, 5, 15] // quante volte per una, due, tre stelle

/** `quanto` legge i progressi e dice a che punto sei; `dove` è il tipo di posto a cui la guida ti porta. */
const conta = (o, f = () => true) => Object.values(o ?? {}).filter(f).length
export const TRAGUARDI = [
  { id: 'pista1', g: 0, nome: 'Scendi una pista', figura: 'sci', fino: 1, quanto: (p) => conta(p.piste), dove: 'pista' },
  { id: 'sali1', g: 0, nome: 'Prendi un impianto', figura: 'impianto', fino: 1, quanto: (p) => p.tot.risalite, dove: 'impianto' },
  { id: 'monete1', g: 0, nome: 'Prendi 20 monete', figura: 'moneta', fino: 20, quanto: (p) => p.tot.monete, dove: 'gara' },
  { id: 'gara1', g: 0, nome: 'Finisci una gara', figura: 'gara', fino: 1, quanto: (p) => conta(p.gare), dove: 'gara' },
  { id: 'scuola1', g: 0, nome: 'Fai una lezione', figura: 'sci', fino: 1, quanto: (p, io) => conta(io.voti, (v) => v > 0), dove: null },
  { id: 'piste3', g: 1, nome: 'Tre piste diverse', figura: 'sci', fino: 3, quanto: (p) => conta(p.piste), dove: 'pista' },
  { id: 'trick1', g: 1, nome: 'Un trick riuscito', figura: 'salto', fino: 1, quanto: (p) => conta(p.trick), dove: 'salto' },
  { id: 'via1', g: 1, nome: 'Un percorso segreto', figura: 'stella', fino: 1, quanto: (p) => conta(p.vie), dove: 'via' },
  { id: 'argento1', g: 1, nome: 'Un argento', figura: 'coppa', fino: 1, quanto: (p) => conta(p.gare, (m) => m >= 2), dove: 'gara' },
  { id: 'curve30', g: 1, nome: '30 curve pulite', figura: 'sci', fino: 30, quanto: (p) => p.tot.curve, dove: 'pista' },
  { id: 'argento3', g: 2, nome: 'Argento in tre gare', figura: 'coppa', fino: 3, quanto: (p) => conta(p.gare, (m) => m >= 2), dove: 'gara' },
  { id: 'trick3', g: 2, nome: 'Tre trick diversi', figura: 'salto', fino: 3, quanto: (p) => conta(p.trick), dove: 'salto' },
  { id: 'vie3', g: 2, nome: 'Tre percorsi segreti', figura: 'stella', fino: 3, quanto: (p) => conta(p.vie), dove: 'via' },
  { id: 'fiori5', g: 2, nome: 'Cinque stelle alpine', figura: 'stella', fino: 5, quanto: (p, io) => io.stelle?.length ?? 0, dove: 'fiore' },
  { id: 'scuola3', g: 2, nome: 'Tre lezioni a due stelle', figura: 'sci', fino: 3, quanto: (p, io) => conta(io.voti, (v) => v >= 75), dove: null },
  { id: 'oro1', g: 3, nome: 'Un oro', figura: 'coppa', fino: 1, quanto: (p) => conta(p.gare, (m) => m >= 3), dove: 'gara' },
  { id: 'piste7', g: 3, nome: 'Sette piste diverse', figura: 'sci', fino: 7, quanto: (p) => conta(p.piste), dove: 'pista' },
  { id: 'pulita3', g: 3, nome: 'Tre piste senza cadere', figura: 'sci', fino: 3, quanto: (p) => conta(p.piste, (s) => s >= 2), dove: 'pista' },
  { id: 'trick5', g: 3, nome: 'Tutti e cinque i trick', figura: 'salto', fino: 5, quanto: (p) => conta(p.trick), dove: 'salto' },
  { id: 'curve150', g: 3, nome: '150 curve pulite', figura: 'sci', fino: 150, quanto: (p) => p.tot.curve, dove: 'pista' },
  { id: 'oro4', g: 4, nome: 'Oro in quattro gare', figura: 'coppa', fino: 4, quanto: (p) => conta(p.gare, (m) => m >= 3), dove: 'gara' },
  { id: 'vie6', g: 4, nome: 'Sei percorsi segreti', figura: 'stella', fino: 6, quanto: (p) => conta(p.vie), dove: 'via' },
  { id: 'fiori12', g: 4, nome: 'Tutte le stelle alpine', figura: 'stella', fino: 12, quanto: (p, io) => io.stelle?.length ?? 0, dove: 'fiore' },
  { id: 'piste12', g: 4, nome: 'Dodici piste diverse', figura: 'sci', fino: 12, quanto: (p) => conta(p.piste), dove: 'pista' },
  { id: 'scuola6', g: 4, nome: 'Sei lezioni a tre stelle', figura: 'sci', fino: 6, quanto: (p, io) => conta(io.voti, (v) => v >= 90), dove: null },
]
const PER_SALIRE = 4 // quattro su cinque bastano: nessuno resta bloccato per una cosa che non gli riesce

/** La sfida del giorno: uguale per tutto il giorno, decisa dalla data, senza rete. `n` cresce col grado. */
export const SFIDE = [
  { id: 'monete', nome: (n) => `Prendi ${n} monete`, figura: 'moneta', n: (g) => 30 + 10 * g, dove: 'gara' },
  { id: 'trick', nome: (n) => (n > 1 ? `Fai ${n} trick` : 'Fai un trick'), figura: 'salto', n: (g) => 1 + g, dove: 'salto' },
  { id: 'gara', nome: (n) => (n > 1 ? `Finisci ${n} gare` : 'Finisci una gara'), figura: 'gara', n: (g) => 1 + (g > 1), dove: 'gara' },
  { id: 'via', nome: (n) => (n > 1 ? `Fai ${n} percorsi segreti` : 'Fai un percorso segreto'), figura: 'stella', n: (g) => 1 + (g > 2), dove: 'via' },
  { id: 'curve', nome: (n) => `Fai ${n} curve pulite`, figura: 'sci', n: (g) => 12 + 6 * g, dove: 'pista' },
  { id: 'km', nome: (n) => `Scia ${n} chilometri`, figura: 'velocita', n: (g) => 3 + g, dove: 'pista' },
  { id: 'pista', nome: (n) => (n > 1 ? `Scendi ${n} piste` : 'Scendi una pista'), figura: 'sci', n: (g) => 1 + (g > 0) + (g > 2), dove: 'pista' },
  { id: 'cubo', nome: (n) => `Rompi ${n} cubi di ghiaccio`, figura: 'salto', n: (g) => 3 + g, dove: 'pista' },
]
export const giornoDi = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const giorni = (s) => { const [a, m, g] = s.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, g) / 864e5) }
const mescola = (n) => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0 }
/** Un giro completo di tutte le sfide in ordine mescolato, poi un altro: mai la stessa due giorni di fila. */
export function sfidaDel(giorno) {
  const n = giorni(giorno), N = SFIDE.length, giro = (k) => { const l = SFIDE.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = mescola(k * 31 + i) % (i + 1);[l[i], l[j]] = [l[j], l[i]] } return l }
  const k = Math.floor(n / N), l = giro(k), prima = giro(k - 1)
  if (l[0] === prima[N - 1]) [l[0], l[1]] = [l[1], l[0]]
  return SFIDE[l[n - k * N]]
}

/** L'armadio. `da`: il grado da cui si può comprare. Il primo di ogni fila è tuo da subito. */
export const ARMADIO = {
  tuta: [
    { id: 'spigolo', nome: 'Spigolo', costa: 0, da: 0, c: { giacca: 0xf08a12, spalle: 0x17222f, pantaloni: 0x2b3b52, filo: 0xeef1f5 } },
    { id: 'ghiaccio', nome: 'Ghiaccio', costa: 60, da: 0, c: { giacca: 0x2f9fe0, spalle: 0xf2f6fb, pantaloni: 0x1b2f4d, filo: 0xffffff } },
    { id: 'abete', nome: 'Abete', costa: 90, da: 0, c: { giacca: 0x1f8a55, spalle: 0x12291f, pantaloni: 0x3a3d3f, filo: 0xffd24a } },
    { id: 'lampone', nome: 'Lampone', costa: 140, da: 1, c: { giacca: 0xe0286e, spalle: 0x3a1030, pantaloni: 0xe9edf3, filo: 0xffe3ee } },
    { id: 'notte', nome: 'Notte', costa: 220, da: 2, c: { giacca: 0x20264a, spalle: 0x0d1022, pantaloni: 0x0d1022, filo: 0x5fe0ff } },
    { id: 'neve', nome: 'Neve', costa: 320, da: 3, c: { giacca: 0xf1f4f8, spalle: 0xc9d3e0, pantaloni: 0xe4e9f0, filo: 0xe8321f } },
    { id: 'oro', nome: 'Oro', costa: 600, da: 4, c: { giacca: 0xe0a100, spalle: 0x1a1509, pantaloni: 0x1a1509, filo: 0xfff1b8 } },
  ],
  // disegni e misure degli attrezzi: attrezzi-grafiche.js e scarponi.js
  sci: [
    { id: 'cresta', nome: 'Cresta', costa: 0, da: 0 }, { id: 'laguna', nome: 'Laguna', costa: 70, da: 0 }, { id: 'folletto', nome: 'Folletto', costa: 90, da: 0 }, { id: 'brace', nome: 'Brace', costa: 120, da: 1 }, { id: 'larice', nome: 'Larice', costa: 160, da: 1 },
    { id: 'viola', nome: 'Viola', costa: 200, da: 2 }, { id: 'fuorivia', nome: 'Fuorivia', costa: 260, da: 2 }, { id: 'cristallo', nome: 'Cristallo', costa: 360, da: 3 }, { id: 'nuvola', nome: 'Nuvola', costa: 420, da: 3 }, { id: 'nerofumo', nome: 'Nerofumo', costa: 560, da: 4 },
  ],
  // i bastoncini: il primo segue sempre lo sci che hai ai piedi; gli altri stanno in bastoncini.js
  racchette: [
    { id: 'r-serie', nome: 'Di serie', costa: 0, da: 0 }, { id: 'r-larice', nome: 'Larice', costa: 40, da: 0 }, { id: 'r-laguna', nome: 'Laguna', costa: 50, da: 0 }, { id: 'r-lampone', nome: 'Lampone', costa: 70, da: 1 }, { id: 'r-fuorivia', nome: 'Fuorivia', costa: 120, da: 2 }, { id: 'r-gara', nome: 'Slalom', costa: 160, da: 2 }, { id: 'r-carbonio', nome: 'Carbonio', costa: 280, da: 3 },
  ],
  tavola: [
    { id: 't-cresta', nome: 'Cresta', costa: 0, da: 0 }, { id: 't-marmotta', nome: 'Marmotta', costa: 80, da: 0 }, { id: 't-gomma', nome: 'Gomma', costa: 130, da: 1 }, { id: 't-larice', nome: 'Larice', costa: 180, da: 1 },
    { id: 't-lampo', nome: 'Lampo', costa: 240, da: 2 }, { id: 't-fiocco', nome: 'Fiocco', costa: 380, da: 3 }, { id: 't-notturna', nome: 'Notturna', costa: 540, da: 4 },
  ],
  scarponi: [
    { id: 's-cresta', nome: 'Cresta', costa: 0, da: 0 }, { id: 's-folletto', nome: 'Folletto', costa: 60, da: 0 }, { id: 's-laguna', nome: 'Laguna', costa: 110, da: 1 }, { id: 's-brace', nome: 'Brace', costa: 190, da: 2 }, { id: 's-fuorivia', nome: 'Fuorivia', costa: 280, da: 3 },
  ],
  morbidi: [
    { id: 'm-duna', nome: 'Duna', costa: 0, da: 0 }, { id: 'm-ghiaccio', nome: 'Ghiaccio', costa: 60, da: 0 }, { id: 'm-larice', nome: 'Larice', costa: 110, da: 1 }, { id: 'm-gomma', nome: 'Gomma', costa: 190, da: 2 }, { id: 'm-notte', nome: 'Notte', costa: 280, da: 3 },
  ],
  // casco: il tipo di src/caschi.js con i suoi colori; chi non ce l'ha (pompon, punte…) si infila sopra il casco di casa
  testa: [
    { id: 'casco', nome: 'Casco', costa: 0, da: 0, casco: { tipo: 'monte', colori: { base: '#eef1f4', riga: '#f08a12', terzo: '#3b5573', finitura: 'lucida', adesivi: 1 } } },
    { id: 'parco', nome: 'Larice', costa: 70, da: 0, casco: { tipo: 'parco', colori: { base: '#1b7f86', riga: '#f4f6f8', terzo: '#ffb52e', adesivi: 2 } } },
    { id: 'pompon', nome: 'Pompon', costa: 80, da: 0 },
    { id: 'gara', nome: 'Saletta', costa: 110, da: 0, casco: { tipo: 'gara', colori: { base: '#c1121f', riga: '#f4f6f8', terzo: '#5e0a10' } } },
    { id: 'jet', nome: 'Stube', costa: 120, da: 0, casco: { tipo: 'jet', colori: { base: '#eef0f2', riga: '#c8232a' } } },
    { id: 'punte', nome: 'Punte', costa: 130, da: 1 },
    { id: 'bosco', nome: 'Bora', costa: 170, da: 1, casco: { tipo: 'bosco', colori: { base: '#2f3a34', riga: '#ff8a1f', terzo: '#7c8b6a' } } },
    { id: 'visiera', nome: 'Visiera', costa: 210, da: 2, casco: { tipo: 'visiera', colori: { base: '#f2f3f5', riga: '#1c4f9c', terzo: '#2aa7c9' } } },
    { id: 'stambecco', nome: 'Stambecco', costa: 240, da: 2 },
    { id: 'cuoio', nome: 'Bisnonno', costa: 280, da: 2, casco: { tipo: 'cuoio', colori: { base: '#7a4a26', riga: '#e6cd98' } } },
    { id: 'carbonio', nome: 'Carbonio', costa: 380, da: 3, casco: { tipo: 'gara', colori: { base: '#15181c', riga: '#ffc62b', terzo: '#7a5a10', finitura: 'carbonio', grafica: 'fascia' } } },
    { id: 'corona', nome: 'Corona', costa: 500, da: 4 },
    { id: 'ghiandaia', nome: 'Ghiandaia', costa: 0, da: 0, storia: true, casco: { tipo: 'bosco', colori: { base: '#a87c62', riga: '#3f9be6', terzo: '#17233c' } } }, // si vince al bivio
  ],
  occhiali: [
    { id: 'o-sfera', nome: 'Belvedere', costa: 0, da: 0, occhiali: { tipo: 'sfera', colori: { fascia: '#17222f', filo: '#f08a12' } } },
    { id: 'o-cilindro', nome: 'Bora', costa: 50, da: 0, occhiali: { tipo: 'cilindro', colori: { fascia: '#f1f3f5', scritta: '#16191e', filo: '#e8321f', telaio: '#f1f3f5' } } },
    { id: 'o-sportivi', nome: 'Terrazza', costa: 70, da: 0, occhiali: { tipo: 'sportivi', colori: { telaio: '#f4f6f8' } } },
    { id: 'o-classici', nome: 'Prosit', costa: 60, da: 0, occhiali: { tipo: 'classici', colori: { telaio: '#15171a' } } },
    { id: 'o-arancio', nome: 'Arancio', costa: 80, da: 0, occhiali: { tipo: 'cilindro', colori: { telaio: '#c8232a', filo: '#c8232a', lente: { colori: ['#e0701e', '#f39a34', '#ffc266'], velo: 0.8, specchio: 0.24, fondo: '#a8480f' } } } },
    { id: 'o-calamita', nome: 'Clac', costa: 100, da: 0, occhiali: { tipo: 'calamita', colori: { fascia: '#12291f', filo: '#8be04a' } } },
    { id: 'o-gara', nome: 'Slalom', costa: 130, da: 1, occhiali: { tipo: 'gara', colori: { fascia: '#c1121f', filo: '#ffffff' } } },
    { id: 'o-sopra', nome: 'Nebbia', costa: 150, da: 1, occhiali: { tipo: 'sopra', colori: { fascia: '#2b3b52', filo: '#ffb765' } } },
    { id: 'o-ghiacciaio', nome: 'Ghiacciaio', costa: 190, da: 2, occhiali: { tipo: 'ghiacciaio', colori: {} } },
    { id: 'o-aviatore', nome: 'Bisnonna', costa: 230, da: 2, occhiali: { tipo: 'aviatore', colori: {} } },
    { id: 'o-aperta', nome: 'Orizzonte', costa: 320, da: 3, occhiali: { tipo: 'aperta', colori: { fascia: '#0d1022', filo: '#5fe0ff' } } },
  ],
}
for (const k in CAPI) for (const q of CAPI[k]) ARMADIO[k].push({ costa: 0, da: 0, storia: true, ...q }) // vinti nella storia: compaiono quando sono tuoi

const PRIMI = () => Object.values(ARMADIO).map((l) => l[0].id)
const VUOTO = () => ({ v: 1, tot: { risalite: 0, monete: 0, curve: 0, km: 0, cadute: 0, cubi: 0 }, piste: {}, gare: {}, vie: {}, trick: {}, fatti: [], grado: 0, miei: PRIMI(), addosso: Object.fromEntries(Object.entries(ARMADIO).map(([k, l]) => [k, l[0].id])), sfida: null, fila: { n: 0, ultimo: null }, tesori: [] })
const unisci = (base, v) => { for (const k in base) if (v[k] === undefined || v[k] === null && base[k] !== null) v[k] = base[k]; else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) { if (typeof v[k] !== 'object') v[k] = base[k]; else unisci(base[k], v[k]) } return v }

/** Premi che si vincono giocando, non comprando: [capo, com'è andata]. Si guarda il record, quindi valgono anche riaprendo il gioco, e una volta sola. */
export const VINTI = [{ id: 'ghiandaia', nome: 'Casco della Ghiandaia', vinto: (io) => io.record?.['gioco:bivio'] >= 3 }]
let ultimi = null
/** Le cose che si trovano una volta nella vita. Prima si scrive nel salvataggio, poi si paga: riaprendo non si riprendono. */
export const TESORI = {
  preso: (id) => !!ultimi?.p.tesori.includes(id),
  prendi: (id) => { if (!ultimi || ultimi.p.tesori.includes(id)) return false; ultimi.p.tesori.push(id); ultimi.salva(); return true },
}

export class Progressi {
  /** io: il salvataggio del gioco. salva(): lo scrive. oggi(): la data, cambiabile nelle prove. */
  constructor(io, salva = () => {}, oggi = () => giornoDi()) {
    this.io = io; this.salva = salva; this.oggi = oggi; this.novita = []; ultimi = this
    const p = this.p = io.pro = unisci(VUOTO(), io.pro && typeof io.pro === 'object' ? io.pro : {})
    // Chi giocava già non riparte da zero: un record vecchio vale almeno il bronzo, o la prima stella.
    for (const k in io.record ?? {}) { const [tipo, ...n] = k.split(':'), nome = n.join(':'); if (tipo === 'aperta') p.gare[nome] ??= 1; else if (tipo === 'segreto') p.vie[nome] ??= 1 }
    if (!Array.isArray(p.tesori)) p.tesori = []
    p.miei = [...new Set([...p.miei, ...PRIMI()])] // anche le file arrivate dopo hanno il loro primo capo
    for (const k in ARMADIO) if (!p.miei.includes(p.addosso[k])) p.addosso[k] = ARMADIO[k][0].id
    this.controlla(true)
  }

  get grado() { return this.p.grado }
  get nomeGrado() { return GRADI[Math.min(GRADI.length - 1, this.p.grado)] }
  stato(t) { const n = Math.min(t.fino, Math.floor(t.quanto(this.p, this.io))); return { ...t, n, fatto: this.p.fatti.includes(t.id) } }
  /** I cinque traguardi del grado in cui sei. */
  traguardi(g = this.p.grado) { return TRAGUARDI.filter((t) => t.g === Math.min(g, 4)).map((t) => this.stato(t)) }
  /** Quello più vicino a riuscire fra quelli ancora da fare. */
  prossimi() { return this.traguardi().filter((t) => !t.fatto).sort((a, b) => b.n / b.fino - a.n / a.fino) }
  stelle() { const s = (o) => Object.values(o).reduce((a, v) => a + v, 0), p = this.p; return s(p.gare) + s(p.vie) + s(p.piste) + Object.keys(p.trick).reduce((a, k) => a + this.stelleTrick(k), 0) }
  stelleTrick(id) { const n = this.p.trick[id] ?? 0; return TRE_TRICK.filter((q) => n >= q).length }

  sfida() {
    const g = this.oggi(), p = this.p
    if (p.sfida?.giorno !== g) { const S = sfidaDel(g); p.sfida = { giorno: g, id: S.id, n: 0, fino: S.n(Math.min(4, p.grado)), fatta: false } }
    const S = SFIDE.find((q) => q.id === p.sfida.id) ?? SFIDE[0], n = Math.min(p.sfida.fino, p.sfida.n)
    return { ...p.sfida, n: S.id === 'km' ? Math.floor(n * 10) / 10 : n, nome: S.nome(p.sfida.fino), figura: S.figura, dove: S.dove, premio: 30 + 5 * Math.min(6, this.fila()) }
  }
  /** Giorni di fila con la sfida fatta (0 se ieri è saltata). */
  fila() { const F = this.p.fila; return F.ultimo && giorni(this.oggi()) - giorni(F.ultimo) <= 1 ? F.n : 0 }

  /** È successo qualcosa. Restituisce le novità da festeggiare: traguardi, sfida, grado. */
  segna(tipo, q = 1) {
    const p = this.p, T = p.tot; let nome = tipo, quanto = 1
    if (tipo === 'moneta') { T.monete += q; nome = 'monete'; quanto = q }
    else if (tipo === 'km') { T.km += q; quanto = q }
    else if (tipo === 'curva') { T.curve += q; nome = 'curve'; quanto = q }
    else if (tipo === 'risalita') T.risalite++
    else if (tipo === 'caduta') T.cadute++
    else if (tipo === 'cubo') T.cubi++
    else if (tipo === 'trick') p.trick[q] = (p.trick[q] ?? 0) + 1
    else if (tipo === 'gara') p.gare[q.nome] = Math.max(p.gare[q.nome] ?? 0, q.medaglia)
    else if (tipo === 'via') p.vie[q.id] = Math.max(p.vie[q.id] ?? 0, q.stelle)
    else if (tipo === 'pista') p.piste[q.nome] = Math.max(p.piste[q.nome] ?? 0, q.stelle)
    const S = this.sfida(), out = []
    if (!S.fatta && S.id === nome) {
      p.sfida.n += quanto
      if (p.sfida.n >= p.sfida.fino) { const fila = this.fila() + 1; this.paga(S.premio); p.sfida.fatta = true; p.fila = { n: fila, ultimo: S.giorno }; out.push({ tipo: 'sfida', nome: S.nome, premio: S.premio, fila }) }
    }
    out.push(...this.controlla())
    if (out.length || tipo !== 'km') this.salva()
    return out
  }
  paga(n) { this.io.monete = (this.io.monete ?? 0) + n }

  /** Traguardi raggiunti e passaggi di grado. */
  controlla(zitto = false) {
    const p = this.p, out = []
    for (const q of VINTI) if (!p.miei.includes(q.id) && q.vinto(this.io)) { p.miei.push(q.id); if (!zitto) out.push({ tipo: 'traguardo', nome: q.nome, figura: 'coppa', stelle: 3, premio: 0 }) }
    for (let giro = 0; giro < 6; giro++) {
      for (const t of this.traguardi()) if (!t.fatto && t.n >= t.fino) { p.fatti.push(t.id); if (!zitto) { this.paga(20); out.push({ tipo: 'traguardo', nome: t.nome, figura: t.figura, premio: 20 }) } }
      if (p.grado > 4 || this.traguardi().filter((t) => t.fatto).length < PER_SALIRE) break
      p.grado++; if (!zitto) { this.paga(50); out.push({ tipo: 'grado', nome: this.nomeGrado, premio: 50 }) }
    }
    return out
  }

  // ───────── Armadio
  capi(fila) { const p = this.p; return ARMADIO[fila].filter((q) => !q.storia || p.miei.includes(q.id)).map((q) => ({ ...q, mio: p.miei.includes(q.id), addosso: p.addosso[fila] === q.id, chiuso: q.da > p.grado, caro: q.costa > (this.io.monete ?? 0) })) }
  /** Lo compra se serve e lo indossa. Restituisce 'addosso', 'comprato', 'chiuso' o 'caro'. */
  prendi(fila, id) {
    const q = this.capi(fila).find((c) => c.id === id); if (!q) return 'chiuso'
    if (!q.mio) { if (q.chiuso) return 'chiuso'; if (q.caro) return 'caro'; this.io.monete -= q.costa; this.p.miei.push(id) }
    this.p.addosso[fila] = id; this.salva(); return q.mio ? 'addosso' : 'comprato'
  }
  capo(fila) { return ARMADIO[fila].find((q) => q.id === this.p.addosso[fila]) ?? ARMADIO[fila][0] }

  // ───────── Il punto di oggi
  /** gravita: { difetto: 0..1 } dell'ultima discesa. Il punto resta lo stesso per tutto il giorno, finché non è risolto. */
  punto(gravita = null, conta = () => 1) {
    const io = this.io, g = this.oggi(), D = (io.difetti ??= {})
    if (gravita) for (const k in gravita) D[k] = +((D[k] ?? gravita[k]) * 0.6 + gravita[k] * 0.4).toFixed(3)
    const P = io.punto
    if (P?.giorno === g && (D[P.id] ?? 0) > 0.1) return P.id
    const [id, v] = Object.entries(D).map(([k, q]) => [k, q * conta(k)]).sort((a, b) => b[1] - a[1])[0] ?? []
    if (!id || v < 0.12) { io.punto = null; return null }
    io.punto = { giorno: g, id }; return id
  }
}
