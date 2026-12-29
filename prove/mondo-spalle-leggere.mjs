// Node 24, dalla radice. Sezioni in millimetri nel riferimento del busto.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {Vector3,Triangle} from 'three'
import {manicaSagoma} from '../src/maniche-sagome.js'
const hook=registerHooks({load(url,c,next){
  const r=next(url,c)
  if(url.endsWith('/folla.js'))r.source+='\nexport {tab,tubo,nuovoBanco,busto}'
  if(url.endsWith('/maniche-sagome.js?base'))r.source=execFileSync('git',['show','8c3e85d3:src/maniche-sagome.js'],{encoding:'utf8'})
  return r
}})
const {sarto,officina,tab,tubo,nuovoBanco,busto}=await import('../src/folla.js')
const {manicaSagoma:base}=await import('../src/maniche-sagome.js?base')
hook.deregister()
function punti(B,J,i){
  return Array.from({length:B.P.length/3},(_,k)=>{
    const v=new Vector3().fromArray(B.P,k*3).sub(J.petto).multiplyScalar(1000)
    return [v.dot(J.sx)*(i?-1:1),v.dot(J.su)]
  })
}
function profilo(B,P,x) {
  let h=-Infinity
  for(let k=0;k<B.I.length;k++){
    const [a,u]=P[B.I[k]], [b,v]=P[B.I[k%3===2?k-2:k+1]]
    if((a-x)*(b-x)<=0 && a!==b)h=Math.max(h,u+(v-u)*(x-a)/(b-a))
  }
  return h
}

// Quanto risale il bordo dopo essere sceso dal collo, prima del deltoide.
function scalino(D,Q,A,P){
  let minimo=Infinity, salita=0
  for(let x=95;x<=170;x+=2){
    const y=Math.max(profilo(D,Q,x),profilo(A,P,x))
    minimo=Math.min(minimo,y)
    salita=Math.max(salita,y-minimo)
  }
  return salita
}
function sezione(fun,J,C,i,lod){
  const A=nuovoBanco()
  tubo(A,{...fun(J,C,i,lod,tab),zona:k=>k,uv:(u,t)=>[u,t]})
  return A
}
const normale=new Triangle(), nx=new Vector3(),ny=new Vector3()
for(const lod of [0,1,2]){
  let pose=0,intermedi=0,facce=0,max=0,stira=1,prima=0,dopo=0,n=0,inv=0
  for(const [id,C] of officina.CORPI.entries())for(const i of [0,1]){
    const mosse=sarto.mosse(C.tavola,false)
    const serie=mosse.map((m,f)=>{
      const J=sarto.giunti(m), A=sezione(base,J,C,i,lod), B=sezione(manicaSagoma,J,C,i,lod)
      for(const k of ['I','Z','U'])assert.deepEqual(B[k],A[k])
      if(id===sarto.vestito(43).corpo && f<4){
        const D=nuovoBanco()
        busto(D,J,C,lod)
        const Q=punti(D,J,i)
        const x=scalino(D,Q,A,punti(A,J,i)),y=scalino(D,Q,B,punti(B,J,i))
        assert(y<=x)
        if(f<3)assert(y<=[.001,.65,17.3][lod])
        prima+=x
        dopo+=y
        n++
      }
      const vert=M=>M.Z.map((_,k)=>new Vector3().fromArray(M.P,3*k))
      const a=vert(A),b=vert(B)
      for(const [k,v] of a.entries()){
        const d=v.distanceTo(b[k]), t=A.U[2*k+1]
        if(t===0||t>=.24)assert.equal(d,0)
        if(d){
          const spostamento=b[k].clone().sub(v)
          assert(Math.abs(spostamento.dot(J.su)+d)<1e-10)
        }
        assert(d<=.011001)
        max=Math.max(max,d*1000)
      }
      return {a,b,I:A.I}
    })
    function esamina(u,v,t){
      if(u===v)pose++;else intermedi++
      const {I}=u
      const interp=k=>u[k].map((p,j)=>p.clone().lerp(v[k][j],t))
      const a=interp('a'),b=interp('b')
      for(let j=0;j<I.length;j+=3){
        const l=I[j],m=I[j+1],r=I[j+2]
        if(a[l].equals(b[l])&&a[m].equals(b[m])&&a[r].equals(b[r]))continue
        normale.set(a[l],a[m],a[r]).getNormal(nx)
        normale.set(b[l],b[m],b[r]).getNormal(ny)
        if(nx.dot(ny)<=0)inv++
        for(const [x,y] of [[l,m],[m,r],[r,l]]){
          const d=a[x].distanceTo(a[y])
          if(d>.004)stira=Math.max(stira,b[x].distanceTo(b[y])/d)
        }
        facce++
      }
    }
    for(const s of serie)esamina(s,s,0)
    for(const [u,v] of [[1,0],[0,2],[2,3],[0,3],[4,5],[5,6],[6,7],[7,8],[24,25],[25,26],[26,27],[27,28]]){
      if(!serie[v]||!serie[u])continue
      for(let k=1;k<10;k++)esamina(serie[u],serie[v],k/10)
    }
  }
  assert(n===8 && pose===580 && intermedi===2160 && facce>20000)
  assert(inv===0 && stira<1.06 && max>8)
  assert(dopo<prima*.85)
  console.log({lod,pose,intermedi,facce,max,stira,inv,prima:prima/n,dopo:dopo/n})
}
