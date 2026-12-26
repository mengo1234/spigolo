// node prove/animali-ali.mjs [cartella prima]. Quote e ingombri delle
// superfici trasformate dallo scheletro vero del gioco, in millimetri.
import assert from 'node:assert/strict'
import { officina } from './animali-officina.mjs'

const oggi = await officina(), ieri = process.argv[2] ? await officina(process.argv[2]) : null
async function misure(shop, nome) {
  const { F, posa } = await shop.carica(nome), A = F.attributi
  const I = [...new Set(F.indici[0].array)]
  const ali = [], timone = [], becco = [], unghie = [], mandibola = []
  for (const i of I) {
    const b = A.osso.array[4 * i], t = A.pelo.array[4 * i + 1] / 20
    const p = [0, 1, 2].map(j => A.position.getComponent(i, j) * F.scala + F.da[j])
    const pesi = []
    let somma = 0
    for (let j = 0; j < 4; j++) if (A.peso.array[i * 4 + j]) {
      const o = 12 * A.osso.array[i * 4 + j], w = A.peso.array[i * 4 + j] / 255
      pesi.push([o, w * p[0], w * p[1], w * p[2], w])
      somma += w
    }
    assert.ok(Math.abs(somma - 1) < .005)
    if (t === 11) (b < 12 ? timone : ali).push(pesi)
    if (t === 3) (b === 5 ? becco : b === 6 ? mandibola : unghie).push(pesi)
  }
  assert.ok(ali.length && timone.length && becco.length && unghie.length)
  if (shop === oggi) assert.ok(mandibola.length > 40)
  function misura(M, punti, asse) {
    let minimo = Infinity, massimo = -Infinity
    for (const pesi of punti) {
      let x = 0
      for (const [j, X, Y, Z, W] of pesi) {
        const o = j + asse * 4
        x += M[o] * X + M[o + 1] * Y + M[o + 2] * Z + M[o + 3] * W
      }
      massimo = Math.max(massimo, x); minimo = Math.min(minimo, x)
    }
    return { minimo: minimo * 1000, ampiezza: (massimo - minimo) * 1000 }
  }
  const r = { triangoli: F.lod[0] }
  const fermo = { terra: true, aperte: 0, zampe: 1 }
  if (nome === 'gracchio') {
    let contatto = Infinity, z1 = Infinity, z2 = -Infinity, h = Infinity
    for (let j = 0; j <= 112; j++) {
      const { ossa } = posa({ ...fermo, becca: .12 - j / 100 })
      contatto = Math.min(contatto, misura(ossa, becco, 1).minimo)
      h = Math.min(h, misura(ossa, unghie, 1).minimo)
      const z = misura(ossa, unghie, 2).minimo
      z1 = Math.min(z1, z); z2 = Math.max(z2, z)
    }
    Object.assign(r, { beccata: contatto, unghie: h, slittamento: z2 - z1 })
  }
  const { C, ossa } = posa(fermo)
  let largo = 0, scatto = 0
  for (let j = 0; j < 60; j++) {
    C.aperte = j < 24 ? Math.min(1, j / 12) : 0
    C.zampe = 1 - C.aperte
    C.aggiorna(1 / 60)
    C.scrivi(ossa, 0, 0, 0, 0)
    assert.ok(ossa.every(Number.isFinite))
    const misuraAli = misura(ossa, ali, 0).ampiezza
    if (j === 0) r.riposo = misuraAli
    else scatto = Math.max(scatto, Math.abs(misuraAli - largo))
    if (j === 18) r.apertura = misuraAli
    largo = misuraAli
  }
  assert.ok(Math.abs(largo - r.riposo) < 1)
  r.scatto = scatto
  r.discesa = misura(posa({ indietro: .54 }).ossa, timone, 0).ampiezza
  r.frenata = misura(posa({ coda: .5 }).ossa, timone, 0).ampiezza
  for (let j = 0; j < 360; j++) {
    C.aperte = 1; C.zampe = 0; C.rollio = .8 * Math.sin(j * .17)
    C.batte = .5 + .5 * Math.cos(j * .09)
    C.aggiorna(1 / 60); C.scrivi(ossa, 0, 0, 0, 0)
    assert.ok(ossa.every(Number.isFinite))
  }
  return Object.fromEntries(Object.entries(r).map(([k, x]) => [k, +x.toFixed(2)]))
}
for (const n of ['gracchio', 'aquila']) {
  const prima = ieri ? await misure(ieri, n) : null, dopo = await misure(oggi, n)
  console.log(n); console.table(ieri ? { prima, dopo } : { dopo })
  assert.ok(dopo.scatto < dopo.apertura * .3)
  assert.ok(dopo.frenata > 1.28 * dopo.discesa)
  if (n === 'gracchio') {
    assert.ok(Math.abs(dopo.beccata) < 2)
    assert.ok(dopo.slittamento < .1 && dopo.unghie >= -4 && dopo.unghie <= 0)
  }
}
