// Esegue il normale ripopolamento di gente-scende sul rilievo di Racines.
// Il banco sostituisce le mesh con triangoli, ma preserva taglie e ruoli.
import assert from 'node:assert/strict'
import { banco, prova } from './gente-scende.mjs'
const { CorpiPista } = await banco.usa('corpi-pista.js')
const { protetto } = await banco.usa('armi.js')
const { carattereDi } = await banco.usa('cervello.js')
const A = banco.AltriSciatori.prototype
const crea = globalThis.FOLLA, cuci = CorpiPista.prototype.cuci, passo = A.passo
const viste = new Set(), lezioni = new Set(), incontri = new Set()
const misure = new Map(), vicine = new Set(), genitori = new Set()
let bambini = 0, spazza = 0
try {
  globalThis.FOLLA = async () => {
    const f = await crea(), corpo = f.corporatura
    f.corporatura = (i, k = f.corpoPista(i)) => ({...corpo(i,k), donna: [2,5,7].includes(k)})
    return f
  }
  CorpiPista.prototype.cuci = async () => {}
  A.passo = function (dt,d) {
    const r = passo.call(this,dt,d)
    for (const n of this.lista) {
      if (!n.vivo || n.stato !== 'scia' || n.giu) continue
      assert.ok(Number.isFinite(n.x+n.z+n.yaw+n.vc))
      const g = n.gruppo
      if (n.bimbo || n.classe) assert.ok(protetto(n))
      if (g?.tipo === 'famiglia') {
        viste.add(g)
        if (n.bimbo) { bambini++; if (n.plow > .5) spazza++ }
        if (g.lezione?.attiva) {
          lezioni.add(g)
          genitori.add(g.membri.filter(o => !o.bimbo).map(o => o.donna ? 'madre' : 'padre').sort().join('+'))
          if (Math.hypot(n.x-d.x,n.z-d.z) < 70) vicine.add(g)
        }
        if (Math.hypot(n.x-d.x,n.z-d.z) < 70) incontri.add(g)
      } else if (n.ruolo === 'scia' && !n.bimbo && !g && !n.azione) {
        const tipo = carattereDi(n)
        if (!misure.has(tipo)) misure.set(tipo,{ passi:0, v:0, plow:0, vicini:0 })
        const q=misure.get(tipo)
        q.passi++; q.v+=n.vc; q.plow+=n.plow||0
        if (Math.hypot(n.x-d.x,n.z-d.z)<70) q.vicini++
      }
    }
    return r
  }
  process.env.FPS ??= '12'
  const esito=await prova(1.5, +(process.env.SEME ?? 11))
  console.log({genitori, vicine:vicine.size, famiglie:viste.size,lezioni:lezioni.size,incontri:incontri.size,bambini,spazza,rotti:esito.rotti,feriti:esito.terra.bimbi,passaggio:esito.passaggio,muro:esito.muro,fuori:esito.fuori,blocchi:esito.blocchi})
  for(const [tipo,q] of misure) console.log(tipo, q.passi, q.vicini, (q.v/q.passi).toFixed(2), (q.plow/q.passi).toFixed(2))
  assert.equal(esito.rotti + esito.terra.bimbi + esito.muro + esito.blocchi,0)
  assert.ok(vicine.size && spazza && esito.passaggio > 2)
  for (const tipo of ['madre','padre','madre+padre']) assert.ok(genitori.has(tipo),tipo)
  for (const tipo of ['imbranato','velocista','esperto','prudente']) assert.ok(misure.get(tipo)?.vicini,tipo)
} finally {
  globalThis.FOLLA=crea; CorpiPista.prototype.cuci=cuci; A.passo=passo
}
