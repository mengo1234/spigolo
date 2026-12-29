// Sezioni indossate, dopo l'appoggio di bacino-sagome. Node 24.
import { Triangle, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { manicaSagoma } from '../src/maniche-sagome.js'
import { fianchi } from '../src/bacino-sagome.js'
let margine=Infinity
const hook = registerHooks({load(url,ctx,next) {
  const m = next(url,ctx)
  if (url.endsWith('/folla.js')) m.source += '\nexport { lineaBusto, tab, tubo, nuovoBanco, POSE }'
  return m
}})
const { sarto,officina,lineaBusto,tab,tubo,nuovoBanco,POSE } = await import('../src/folla.js')
hook.deregister()
const tri = new Triangle(), n = new Vector3(), v = new Vector3()
let facce=0
let dove, scarto=0, casi=0, minimo=Infinity, massimo=0
for (const [id,C] of officina.CORPI.entries()) {
  const pose = [...sarto.mosse(C.tavola,false).slice(0,4), ...sarto.mosse(C.tavola,true).slice(0,2)]
  if(id===2 || id===5 || id===8) {
    pose.push(POSE.seduto[1],POSE.curvo[0],()=>C.tavola ? officina.cadutaTavola(1) : officina.cadutaSci(.55))
  }
  for (const [k,posa] of pose.entries()) {
    const J = sarto.giunti(posa), L = lineaBusto(J,C)
    const F=fianchi(J,C)
    const larghezza = t => L.punto(t,0).distanceTo(L.punto(t,Math.PI))*500
    const raggi = [0,.085,.20,.32,.45,.60].map(larghezza)
    if (id===2 && k<3) console.log('43',k,raggi.map(x=>+x.toFixed(2)))
    if(id===2 && k<3) {
      assert(raggi[1]-raggi[2]<33)
      assert(raggi[4]>178 && raggi[4]<190)
    }
    const rapporto = raggi[4]/raggi[2]
    minimo=Math.min(minimo,rapporto)
    massimo=Math.max(massimo,rapporto)
    for (const t of [0,.085,.2,.32,.45,.6,.84]) {
      assert(L.punto(t,0).distanceTo(L.punto(t,2*Math.PI))<1e-6)
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9
        const v=L.punto(t,a)
        assert(Number.isFinite(v.lengthSq()))
        if (id===2 && k<3 && t<=.32 && Math.sin(a)<=.01) {
          const p=v.clone().sub(F.O)
          margine=Math.min(margine,F.campo(p.dot(F.X),p.dot(F.su),p.dot(F.Z)))
        }
        const d=v.distanceTo(L.punto(t,a,.002))
        if(d>scarto) { scarto=d; dove={id,k,t,j} }
      }
    }
    for (const i of [0,1]) for (const lod of [0,1,2]) {
      const m = manicaSagoma(J,C,i,lod,tab)
      const B=nuovoBanco()
      tubo(B,{...m,zona:()=>0,uv:(u,t)=>[u,1-t]})
      const P=B.Z.map((_,j)=>new Vector3().fromArray(B.P,3*j))
      for(let j=0;j<B.I.length;j+=3){
        const a=B.I[j], t=1-B.U[2*a+1]
        tri.set(P[a],P[B.I[j+1]],P[B.I[j+2]])
        assert(tri.getNormal(n).dot(v.subVectors(P[a],m.centro(t)))>0)
        facce++
      }
      assert(Math.abs(m.centro(1).distanceTo(J.mani[i])-.044)<1e-6)
      for (const t of m.tagli) for(let j=0;j<m.lati;j++) {
        const r=m.raggi(t,j*2*Math.PI/m.lati)
        assert(r.every(x=>x>0 && x<.19))
        if (t===1) assert.deepEqual(r,[.035,.037].map(x=>x*(lod===2?.93:1)))
      }
    }
    casi++
  }
}
console.log({margine,facce,dove,scarto,casi,minimo,massimo})
assert(casi===69 && scarto<.0214)
assert(margine>.011)
