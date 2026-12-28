// node prove/famiglie61.mjs — controlla la lezione nel ciclo completo di
// AltriSciatori. Sono finti solo il disegno e la tela, come in gente-scende.
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { banco } from './gente-scende.mjs'
const { protetto } = await banco.usa('armi.js')
const sagome = globalThis.FOLLA
globalThis.FOLLA = async () => {
  const F = await sagome(), corpo = F.corporatura
  F.corporatura = (i, c = F.corpoPista(i)) => ({ ...corpo(i, c), donna: [2, 5, 7].includes(c) })
  return F
}
const originale = Math.random
let seme = 713
Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647

async function bancoPista(vera) {
  const A = new banco.AltriSciatori({ scena: new Scene(), quanti: 14,
    percorsi: [vera ?? { p: s => [0, 10 - s], w: 30, lunga: 440 }],
    altezza: vera ? banco.altezza : (x, z) => .16 * z })
  A.corpi.Q.quanti = 0
  A.corpi.cuci = async () => {}
  await new Promise(r => setImmediate(r))
  A.quanta.passo = () => {}
  A.fermiPronti = A.nati = false
  A.posti = []
  A.compagnie.attesa = Infinity
  for (const n of A.lista) A.spegni(n)
  for (const c of [2, 6, 0, 6, 8, 9]) A.aggiungi('gruppo', c)
  return A
}

const A = await bancoPista(), G = A.compagnie
const tipi = new Set()
for (let i = 0; i < 500; ++i) {
  const [tipo, L] = G.scegli()
  assert.equal(tipo, 'famiglia')
  assert.ok(L.every(n => !n.tavola))
  const adulti = L.filter(n => !n.bimbo)
  assert.ok(!L[0].bimbo && L[1].bimbo && L.slice(1, -1).every(n => n.bimbo))
  if (adulti.length === 2) assert.notEqual(adulti[0].donna, adulti[1].donna)
  tipi.add((L[0].donna ? 'madre' : 'padre') + '/' + adulti.length + '/' + (L.length - adulti.length))
}
assert.equal(tipi.size, 8)
const [madre, figlio, padre, secondo] = G.liberi()
for (const n of G.liberi()) n.attivo = n === padre || n === figlio
assert.deepEqual(G.scegli()[1], [padre, figlio])
for (const n of A.lista) n.attivo = true
const semina = A.semina
G.scegli = () => ['famiglia', [madre, figlio, padre]]
A.quanta.punto = () => ({ q: 0, s: 80 })
A.semina = (n, ...args) => n !== figlio && semina.call(A, n, ...args)
assert.equal(G.nasce({ x: 50, z: 0, rotta: 0 }, true), false)
assert.ok(!A.lista.some(n => n.vivo || n.gruppo))
A.semina = semina
assert.ok(protetto(figlio) && protetto(secondo))

async function discesa(A, indici, passi, semeGiro) {
  for (const n of A.lista) A.spegni(n)
  const G = A.compagnie, L = indici.map(i => G.liberi()[i]), [c, f] = L
  seme = semeGiro
  G.lista = []
  G.tic = A.t = A.corpi.giro = 0
  G.scegli = () => ['famiglia', L]
  A.quanta.punto = () => ({ q: 0, s: 80 })
  A.d = null
  const d = { x: 34, z: -70, y: 0, rotta: 0, v: 0, a: true }
  assert.ok(G.nasce(d, true))
  const g = G.lista[0]
  assert.equal(g.membri.length, L.length)
  // Cinque amici occupano il bordo. Il sesto può aprire una seconda fila
  // solo se rimane il margine per una schivata durante la frenata.
  for (const lato of [-1, 1]) for (const [margine, varia] of [[1.6,false],[2.5,false],[1.6,true]]) {
    const P = { q: 0, lato, s: 100, lat: lato * (15 - margine) }
    const lista = Array.from({length: 5}, (_, i) =>
      ({ vivo: true, stato: 'arriva', posto: { ...P, s: P.s - i * 1.95 } }))
    const [s, lat] = g.slot.call({ G: { lista } }, P, { s: 60, vc: 4, q: { mezza: t => varia && t < 100 ? 15.9 : 15 } })
    assert.ok(lat * lato >= 15 - 3.9)
    if (varia) assert.notEqual(s, 100)
    else assert.ok(margine === 2.5 ? s > 101.85 : s === 100)
  }
  for (const n of L) { A.posa(n, n.x, n.z, n.yaw, .03); A.muovi(n, 0); n.g.visible = true }
  const fasi = new Set()
  let scarto = 100, margine = 100, vMin = 10, sguardo = 0, vMax = 0, prova = 0, mostra = 0, lato = 0
  for (let i = 0; A.t < 18; i++) {
    const dt = passi[i % passi.length]
    d.x = c.x + 34; d.z = c.z; d.y = c.y
    G.passo(dt, d, false)
    A.passo(dt, d)
    const fase = g.lezione.fase
    fasi.add(fase)
    for (const [k, n] of L.entries()) {
      assert.ok(n.vivo && n.stato === 'scia' && !n.giu && Number.isFinite(n.s + n.x + n.z + n.yaw + n.vc))
      assert.ok(!n.bimbo || protetto(n))
      vMax = Math.max(vMax, n.vc)
      const lat = A.lat(n, n.s)
      margine = Math.min(margine, n.q.mezza(n.s) - Math.abs(lat))
      if (k) {
        const p = L[k - 1]
        assert.ok(p.s > n.s, 'un familiare ha superato chi lo precede')
        scarto = Math.min(scarto, Math.hypot(p.x - n.x, p.z - n.z))
      }
    }
    const apri = n => { const w = n.maglie[0].morphTargetInfluences; return w[13] + w[19] + w[20] }
    if (fase === 'mostra' && apri(c) > .85 && f.plow < .7) mostra += dt
    if (fase === 'aspetta') {
      sguardo = Math.max(sguardo, Math.abs(c.sguardo))
      vMin = Math.min(vMin, c.vc)
      if (c.vc < 1) lato = Math.max(lato, Math.abs(A.lat(c, c.s)))
    }
    if (fase === 'prova' && apri(f) > .74 && c.plow < .4) prova += dt
  }
  console.log(indici.join(''), passi.length > 1 ? 'misti' : 1 / passi[0], ...[scarto, margine, vMin, vMax, sguardo, mostra, prova, lato].map(v => v.toFixed(2)))
  assert.deepEqual([...fasi], ['mostra', 'aspetta', 'prova', 'insieme'])
  assert.ok(mostra > 3 && prova > 2.5 && sguardo > .95)
  assert.ok(scarto > 2.1 && margine > .9 && vMax < 5.6 && vMin < 2 && (vMin >= 1 || lato > 4))
  assert.equal(g.passo(c, .4), .4)
  f.azione = {}
  g.aggiorna(.25, d)
  assert.ok(!g.lezione.attiva && protetto(f))
  assert.equal(g.lezione.spazzaneve(f, .78), .78)
}

console.log('ordine fps dist.min bordo vAttesa vMax sguardo mostra(s) prova(s) lato')
for (const passi of [[1 / 12], [1 / 60], [1 / 60, 1 / 24, 1 / 12, 1 / 30]]) {
  for (const indici of [[0, 1, 2], [2, 1], [0, 3], [2, 3, 1, 0]]) await discesa(A, indici, passi, 713 + indici[0])
}
const pista = banco.percorsi.find(p => p.c === 'blu' && p.lunga > 320)
assert.ok(pista)
console.log(pista.nome)
await discesa(await bancoPista(pista), [0, 1, 2], [1 / 60, 1 / 24, 1 / 12], 713)
// Qui si lascia al gioco la scelta di tutti i corpi, gruppi e punti di
// comparsa, inclusi i posti per la sosta. Anche dalla pista nera si possono
// incontrare famiglie su una vicina rossa o blu, mai assegnate alla nera.
seme = 713
const { M, libero, vicina, altezza, percorsi } = banco
const B = new banco.AltriSciatori({ scena: new Scene(), percorsi, altezza, quanti: 14, affolla: true,
  impianti: M.impianti.map(i => ({ ...i })), rifugi: M.rifugi, soste: { libero, vicina, evita: [] } })
B.corpi.Q.quanti = 0
B.corpi.cuci = async () => {}
for (let k = 0; k < 40 && !B.fermiPronti; k++) await new Promise(r => setTimeout(r, 5))
await banco.senzaForme(B)
while (B.manca()) {}
const nomi = ['Saxner II', 'Kalcher Alm III', 'Enzian I', 'Blosegg', 'Rinneralm II', 'Rinneralm Profi', 'Collegamento Jaufen-Ratschings']
let lezioni = 0
for (const nome of nomi) {
  const pista = percorsi.find(p => p.nome === nome)
  const [x, z] = pista.p(20), [x1, z1] = pista.p(26)
  const d = { x, z, y: altezza(x, z), rotta: Math.atan2(x1 - x, z - z1), v: 7, a: false }
  for (let k = 0; k < 3; k++) {
    for (const g of B.compagnie.lista) g.lascia()
    for (const n of B.lista) B.spegni(n)
    B.compagnie.lista = []
    B.compagnie.passo(0, d, true)
    assert.ok(B.compagnie.inLezione() > 0, nome + ' senza lezioni')
    for (const g of B.compagnie.lista) if (g.lezione) {
      assert.notEqual(percorsi[g.capo.qi].c, 'nera')
      assert.ok(g.membri.length > 1 && g.membri[1].bimbo)
      assert.ok(g.membri.every(n => !n.tavola && (!n.bimbo || protetto(n))))
    }
    lezioni += B.compagnie.inLezione()
  }
}
console.log(lezioni, 'lezioni in discesa su 21 popolamenti vicino a sette piste')
Math.random = originale
console.log('OK, otto composizioni, dodici discese in palestra e una su rilievo reale.')
