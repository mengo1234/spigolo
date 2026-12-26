import assert from 'node:assert/strict'
import { misuraDetta } from '../src/misure-voci.js'
import { PASSANTI } from '../src/personaggi.js'
import dati from '../src/battute-incise.json' with {type:'json'}
for (const {id} of PASSANTI) {
  for (let i=0;i<25;i++)
    assert.deepEqual(misuraDetta(id+'/Inclini di '+i+' gradi. Con dieci in più gli sci girano da soli.',dati.frasi),[id+'/gradi'+i,id+'/aumenta'])
  for (let i=52;i<=97;i++)
    assert.deepEqual(misuraDetta(id+'/Andavi ai '+i+' all’ora. Qui c’è gente che impara.',dati.frasi),[id+'/veloce'+i,id+'/piano'])
}
console.log('OK · numeri e commenti nel timbro di ciascun passante')
