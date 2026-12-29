// Verifica i dati sul lato CPU subito prima del disegno, anche per gli
// ospiti sullo sfondo. Le foto servono ancora per verificare le superfici.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const [dir='prove/uscite/mondo', fase='dopo',opzione]=process.argv.slice(2)
assert(['prima','dopo'].includes(fase))
const problemi=[]
for(const tema of ['panca','soccorre']) {
  let riferimento
  for(const modo of ['scena','copione']) {
    const nome=[fase,'terrazza',tema,modo,120].join('-')
    const d=JSON.parse(readFileSync(join(dir,nome+'.json'),'utf8'))
    assert(d.ospiti.length>0)
    assert.equal(d.conflitti.length,0,nome)
    assert(d.camera.length===32 && d.camera.every(Number.isFinite))
    if(riferimento) {
      assert.deepEqual(d.ospiti.map(o=>o.seme),riferimento.ospiti.map(o=>o.seme))
      assert(d.camera.every((x,i)=>Math.abs(x-riferimento.camera[i])<1e-7))
    } else riferimento=d
    const presenti=new Set(),guasti=new Map()
    for(const m of d.maglie) if(m.inviata) for(const [r,a] of Object.entries(m.righe)){
      presenti.add(+r)
      if(a.guasti.length || a.nulle.length || a.nonFiniti.length || !Number.isFinite(a.via))
        guasti.set(+r,{ossa:a.guasti,nulle:a.nulle,prima:a.nonFiniti[0],via:a.via})
    }
    const attesi=d.ospiti.filter(o=>o.davanti && o.liv<3)
    assert(attesi.length>0)
    for(const o of attesi)assert(presenti.has(o.riga),nome+' mancante '+o.seme)
    const perRiga=new Map(d.ospiti.map(o=>[o.riga,o.seme]))
    console.log(nome,'ospiti',d.ospiti.length,'righe inviate',presenti.size,'compromesse',guasti.size)
    for(const [riga,errore] of guasti)
      problemi.push({nome,riga,seme:perRiga.get(riga),...errore})
  }
}
if(problemi.length)console.log('Primo errore',problemi[0])
if(opzione!=='--misura')assert.equal(problemi.length,0,'Matrici o dati di posa non validi in terrazza')
