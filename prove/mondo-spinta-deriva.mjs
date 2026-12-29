// Confronto della stessa scena di Saxner II con il precedente tentativo.
// Uso: node prove/mondo-spinta-deriva.mjs precedente attuale
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {confrontaAppoggi,verificaAppoggi} from './mondo-appoggio-pista.mjs'

const [precedente,dest]=process.argv.slice(2)
const archivio=dest==='--archivio'
assert(precedente && dest && dest!==precedente,'Indicare due prove distinte oppure cartella --archivio')
const attuale=archivio?precedente:dest
const leggi=(dir,nome)=>JSON.parse(readFileSync(join(dir,nome+'.json'),'utf8'))
function leggiProva(dir){
  const dati=leggi(dir,'dopo-spinta-misure')
  const base=leggi(dir,'prima-spinta-misure')
  const misure=confrontaAppoggi(base,dati)
  assert.deepEqual(misure,leggi(dir,'appoggi'))
  const vista=leggi(dir,'dopo-spinta-gioco-vista')
  assert.deepEqual(vista,leggi(dir,'prima-spinta-gioco-vista'))
  assert(vista.qualita==='ultra' && !vista.su && vista.livello===0)
  const traccia=leggi(dir,'dopo-spinta-gioco-traccia')
  assert.deepEqual(traccia,leggi(dir,'prima-spinta-gioco-traccia'))
  // I due angoli inquadrano lo stesso gesto e non raddoppiano il campione.
  for(const [f,x] of dati['spinta-profilo'].entries()){
    const y=dati['spinta-recupero'][f]
    for(const i of [0,1]){
      const a=x.punte[i],b=y.punte[i]
      assert.equal(a.vertici,75)
      assert.equal(b.vertici,75)
      assert(Math.abs(a.puntaMm-b.puntaMm)<1e-5)
      assert(a.xyz.every((v,k)=>Math.abs(v-b.xyz[k])<1e-8))
    }
  }
  return {dati,base,misure,vista,traccia}
}
const a=leggiProva(precedente)
const b=leggiProva(attuale)
for(const nome of ['base','vista','traccia'])assert.deepEqual(a[nome],b[nome],nome)
const righe=confrontaAppoggi(a.dati,b.dati).filter(x=>x.modo==='spinta-profilo')
assert.equal(righe.length,4)
console.table(righe.map(({f,lato,prima:x,dopo:y})=>({f,lato,distaccoPrima:x.max,distaccoDopo:y.max,
  derivaPrima:x.deriva,derivaDopo:y.deriva})))
if(!archivio){
  writeFileSync(join(attuale,'deriva.json'),JSON.stringify(righe,null,2),{flag:'wx'})
  verificaAppoggi(b.misure)
  for(const {f,lato,prima,dopo} of righe){
    const caso='quadro '+f+' lato '+lato
    assert(dopo.min>=0 && dopo.max<=1,caso+' fuori fascia 0–1 mm')
    assert(dopo.deriva<prima.deriva,caso+' deriva peggiorata')
  }
}else{
  // Autocontrollo locale sui dati archiviati, mai un esito di confronto.
  assert.equal(righe.reduce((s,x)=>s+x.prima.entro5,0),19)
  console.log('Solo controllo archivio, nessuna nuova ripresa')
}
