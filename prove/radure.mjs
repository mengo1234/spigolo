import {montagna} from './montagna.mjs'
import {Animali} from '../src/animali.js'
import {Aperto} from '../src/aperto.js'
import {visibile} from '../src/radure.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {mondo:M}=montagna()
M.selva=gunzipSync(readFileSync(new URL('../public/racines/bosco.dat',import.meta.url)))
M.coperto=Aperto.prototype.coperto
M.case=M.M.rifugi;M.impianti=M.M.impianti
M.paesaggio={centro:[1e9,0],roccia:()=>0}
const A=Object.assign(Object.create(Animali.prototype),{mondo:M,libero:()=>true,occupa:()=>false,gruppi:[],feste:[]})
A.semina()
const nuovi=A.gruppi.filter(g=>g.radure)
console.log('Nuovi gruppi',nuovi.length,nuovi.map(g=>g.s).join(' '))
for(const g of nuovi){
  assert.ok(A.margine(g.x,g.z)<=-14 && A.habitat(g.s,g.x,g.z)>=.32)
  assert.ok(nuovi.every(q=>q===g||Math.hypot(g.x-q.x,g.z-q.z)>=165))
}
let prima=0,dopo=0,n=0
for(const p of M.M.piste)for(const [x,z] of p.p){
  const vicini=A.gruppi.filter(g=>!g.casa&&g.s!=='aquila'&&Math.hypot(g.x-x,g.z-z)<75&&visibile(M,x,z,g.x,g.z))
  n++;if(vicini.some(g=>!g.radure))prima++;if(vicini.length)dopo++
}
console.log('Campioni di pista con visuale entro 75 m, prima e dopo',prima,dopo,'su',n)
assert.ok(nuovi.length>=15 && dopo>prima*1.35)
process.exit(0)
