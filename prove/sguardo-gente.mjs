// node prove/sguardo-gente.mjs
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import * as K from '../src/persone-corpo.js'
import {Posa} from '../src/persone-ossa.js'
import {vesti} from '../src/persone-guardaroba.js'
import {CHI} from '../src/oste.js'
const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
} finally{globalThis.fetch=rete}

// Colonne Y e Z di Head e PalpebraS/D, come nella funzione battito.
// L'angolo è indipendente da taglia, orientamento e posizione in scena.
assert.deepEqual(['Head','PalpebraS','PalpebraD','SopraS','SopraD','AngoloS','AngoloD'].map(n=>K.INDICE[n]),[13,55,56,58,59,60,61])
function battito(D,n){
  let s=0,scala=0
  for(let k=0;k<12;k+=4){
    const avanti=D[13*12+2+k]
    s+=avanti*D[n*12+1+k]
    scala+=avanti*avanti
  }
  const u=Math.max(0, Math.min(1, (s/scala-.19)/.36))
  return u*u*(3-2*u)
}
const {m,d}=K.materiale()
for(const mat of [m,d]){
  const shader={vertexShader:'#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>',
    fragmentShader:'#include <common>\n#include <map_fragment>\n#include <aomap_fragment>',uniforms:{}}
  mat.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/battito\(a,b,c\);/)
  assert.match(shader.vertexShader,/avanti \* \.0016/)
  assert.match(shader.vertexShader,/\.0024 \* pal/)
  if(mat===m){
    assert.match(shader.fragmentShader,/col = irideGente/)
    assert.match(shader.fragmentShader,/arcoGente\(vUvp/)
    assert.match(shader.fragmentShader,/reflectedLight.indirectSpecular \+= k \* luce/)
    assert.match(shader.vertexShader,/vCav = gMimica/)
  }
}
function prova(q,lato){
  const spec=vesti(q.tipo,q.seme,q)
  const capi=spec.capi.filter(c=>c.n.startsWith('testa_'))
  const p=new Posa(spec.forma)
  const g=K.cuci([{...spec,capi,riga:0}],0)
  const {position:P,uvp:U,ossa4:J,pesi4:W}=g.attributes
  const x=new Float32Array(P.count),y=x.slice(),z=x.slice()
  const occhio=new Uint8Array(P.count)
  const h=K.INDICE['Occhio'+lato]*3
  const passo=4000,l=168,d=80
  const occhi=new Float32Array(l*d),pelle=occhi.slice()
  for(let i=0;i<P.count;i++){
    const f=U.getX(i)>.2&&U.getY(i)>.87
    occhio[i]=f?1:0
    if(f)assert(['OcchioS','OcchioD'].includes(K.OSSA[J.getX(i)]))
  }
  // Raster ortografico visto dal davanti a un quarto di millimetro.
  // Pesi e rotazioni sono quelli scritti nella texture delle ossa.
  const ind=g.index.array,D=K.datiOssa
  function esposto(v){
    p.azzera()
    p.viso(v)
    p.avanti()
    p.scrivi(0)
    occhi.fill(0);pelle.fill(0)
    const chiudi=battito(D,K.INDICE['Palpebra'+lato])
    for(let i=0;i<P.count;i++){
      const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i)
      x[i]=y[i]=z[i]=0
      for(let k=0;k<4;k++){
        const w=W.getComponent(i,k)
        if(w<=.003)continue
        const j=12*J.getComponent(i,k)
        x[i]+=w*(D[j]*X+D[j+1]*Y+D[j+2]*Z+D[j+3])
        y[i]+=w*(D[j+4]*X+D[j+5]*Y+D[j+6]*Z+D[j+7])
        z[i]+=w*(D[j+8]*X+D[j+9]*Y+D[j+10]*Z+D[j+11])
      }
      if(Z>.040&&Y>1.63){
        if(occhio[i])z[i]-=.0016*chiudi
        else for(let j=0;j<4;j++) if([55,56].includes(J.getComponent(i,j))) y[i]-=.0024*chiudi*W.getComponent(i,j)
      }
      x[i]=(x[i]-p.r[h])*passo+l/2
      y[i]=(y[i]-p.r[h+1])*passo+d/2
    }
    for(let i=0;i<ind.length;i+=3){
      const a=ind[i],b=ind[i+1],c=ind[i+2]
      const x0=Math.max(0,Math.ceil(Math.min(x[a],x[b],x[c]))),x1=Math.min(l-1,Math.floor(Math.max(x[a],x[b],x[c])))
      if(x0>x1) continue
      const y0=Math.max(0,Math.ceil(Math.min(y[a],y[b],y[c]))),y1=Math.min(d-1,Math.floor(Math.max(y[a],y[b],y[c])))
      if(y0>y1)continue
      const buf=occhio[a]?occhi:pelle
      const u=x[b]-x[a],v=y[b]-y[a],w=x[c]-x[a],t=y[c]-y[a],det=u*t-v*w
      if(Math.abs(det)<1e-8)continue
      for(let j=y0;j<=y1;j++)for(let k=x0;k<=x1;k++){
        const dx=k-x[a],dy=j-y[a],r=(dx*t-dy*w)/det,s=(dy*u-dx*v)/det
        if(r>=0&&s>=0&&r+s<=1){
          const m=j*l+k
          buf[m]=Math.max(buf[m],z[a]*(1-r-s)+z[b]*r+z[c]*s)
        }
      }
    }
    let area=0
    for(let i=0;i<occhi.length;i++) if(occhi[i]>pelle[i])area+=1/16
    return area
  }
  const f=Array.from({length:11},(_,i)=>esposto({occhi:i/10}))
  const sx=esposto({occhi:1,sx:-22}),dx=esposto({occhi:1,sx:22})
  console.log(q.tipo,q.seme,capi[0].n,lato,f.map(x=>x.toFixed(1)).join(' '),'laterali',sx,dx)
  assert(f[0]>120 && f[0]<300)
  for(let i=1;i<f.length;i++)assert(f[i]<=f[i-1])
  assert.equal(f.at(-1),0)
  assert.equal(sx+dx,0)
  g.dispose()
}
for(const q of [...CHI,{tipo:'sciatore',seme:2},{tipo:'sciatrice',seme:26},{tipo:'nonno',seme:10},{tipo:'bambina',seme:1}])for(const lato of ['S','D'])prova(q,lato)
for(const testa of ['tu','maestro'])for(const seme of [0,1]){
  const capi=[{n:'sopracciglia',posto:K.POSTO.capelli,disegno:K.DISEGNO.ciocche,testa,seme}]
  const g=K.cuci([{forma:{},riga:0,capi}],0)
  assert.equal(K.triangoli(capi,1),0)
  assert.equal(g.index.count/3,(testa==='tu'?[2184,1440]:[2216,1776])[seme])
  const {chi,position:p,ossa4:j,pesi4:w}=g.attributes
  const misura=(i,k)=>p.getComponent(i,k)
  let radici=0
  // I peli delle sopracciglia hanno tre punti (sei vertici). Le ciglia, solo nei semi dispari, ne hanno quattro e qui non si misurano.
  const ix=g.index.array,peli=[]
  for(let k=0,a=0;k<ix.length;k+=6) if(ix[k+6]!==ix[k]+2){ if(ix[k]+4-a===6) peli.push(a); a=ix[k]+4 }
  assert(peli.length>150)
  const nPeli=peli.length*6; if(seme%2) assert(p.count>nPeli,'mancano le ciglia')
  for(let i=nPeli;i<p.count;i++){ let q=0; for(let k=0;k<4;k++)if([55,56].includes(j.getComponent(i,k)))q+=w.getComponent(i,k); assert(q>.3,'ciglia legate alla palpebra') }
  for(const i of peli){
    assert.equal(chi.getX(i),K.POSTO.capelli+4)
    for(let k=0;k<4;k++){
      const n=j.getComponent(i,k)
      if((n===58||n===59)&&w.getComponent(i,k)>.1)radici++
    }
    const a=coord=>[0,1,2].map(k=>(misura(i+coord,k)+misura(i+coord+1,k))*.5)
    const base=a(0),mezzo=a(2),punta=a(4)
    const spesso=t=>Math.hypot(...base.map((_,k)=>misura(i+t,k)-misura(i+t+1,k)))
    assert(spesso(0)<.00094 && spesso(4)<.00022)
    const curvatura=Math.hypot(...base.map((x,k)=>mezzo[k]-.5*(x+punta[k])))
    assert(curvatura>.00006&&curvatura<.00060)
  }
  assert(radici>peli.length*.5)
  console.log(testa,seme,g.index.count/3,'triangoli',radici,'radici animate')
  g.dispose()
}
