// node --max-old-space-size=256 prove/mondo-manica-soccorso.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {Vector3} from 'three'

// Stessa griglia e stessi giunti. Il riferimento diretto non riceve
// alcuna correzione di posa dal candidato.
const versioni = {base:'31238c81', trazione:'8c3e85d3', calotta:'32532a51'}
const hook = registerHooks({load(url,c,next) {
  const r = next(url,c)
  if (url.endsWith('/folla.js')) r.source += '\nexport {tab,tubo,nuovoBanco,mossePasso}'
  const ref = versioni[url.split('/maniche-sagome.js?')[1]]
  if (ref) r.source = execFileSync('git',['show',ref+':src/maniche-sagome.js'],{encoding:'utf8'})
  return r
}})
const {tab,tubo,nuovoBanco,mossePasso,sarto,officina} = await import('../src/folla.js')
const {SERIE} = await import('../src/figure-azione.js')
const versioniManica = []
for (const suffisso of ['?base','?trazione','?calotta','']) {
  const m = await import('../src/maniche-sagome.js'+suffisso)
  versioniManica.push(m.manicaSagoma)
}
hook.deregister()

function forma(J,C,i,lod) {
  const griglie = versioniManica.map(fn=>{
    const A = nuovoBanco()
    tubo(A,{...fn(J,C,i,lod,tab),zona:k=>k,uv:(u,t)=>[u,t]})
    assert(A.P.every(Number.isFinite))
    return A
  })
  const {I,U} = griglie[0]
  for (const g of griglie.slice(1)) {
    assert.deepEqual(g.I,I)
    assert.deepEqual(g.U,U)
  }
  return {I,U,P:griglie.map(g=>g.Z.map((_,k)=>new Vector3().fromArray(g.P,3*k)))}
}

// Quote oltre 4 mm e stesso criterio di inversione di mondo-abiti-moto.
// Includi anche la diagonale fra due anelli. Le statistiche distinguono
// l'effetto cumulativo da quello aggiunto rispetto alla sola trazione.
function misura(a,b,passi,stat,nome) {
  const {I,U} = a
  const v = a.P.map(()=>new Vector3()), w = v.map(()=>new Vector3())
  const n = v.map(()=>new Vector3()), d = [0,0,0,0]
  stat.casi += passi+1
  for (let j=0;j<I.length;j+=3) {
    const ids = I.slice(j,j+3)
    if (U[2*ids[0]+1]>=.76) continue
    if (ids.every(i=>[a,b].every(g=>g.P[0][i].equals(g.P[3][i]) &&
      g.P[1][i].equals(g.P[3][i]) && g.P[2][i].equals(g.P[3][i])))) continue
    for (let h=0;h<=passi;h++) {
      const t = passi ? h/passi : 0
      for (let e=0;e<3;e++) {
        const x=ids[e], y=ids[(e+1)%3]
        for (let k=0;k<4;k++) {
          const A=a.P[k], B=b.P[k]
          const u=v[k].subVectors(A[x],A[y])
          u.x += t*(B[x].x-B[y].x-u.x)
          u.y += t*(B[x].y-B[y].y-u.y)
          u.z += t*(B[x].z-B[y].z-u.z)
          d[k]=u.lengthSq()
          if (!e) w[k].copy(u)
          if (e===1) n[k].crossVectors(w[k],u)
        }
        for (let k=0;k<2;k++) if (d[k]>.004**2) {
          for (let m=2;m<4;m++) {
            const z=stat.max[2*k+m-2], r=d[m]/d[k]
            if (r>z.r) {
              z.r=r
              z.luogo=[nome,h, U[2*x+1],U[2*y+1]].join('/')
            }
          }
        }
      }
      for (let k=0;k<2;k++) if(n[k].lengthSq()>1e-14 && n[k].dot(n[3])<=0)
        throw Error('Inversione '+[nome,h,j/3,k])
    }
  }
}
// Ingresso nel segnale con il filtro di soccorsi-pista.js a 60 Hz.
// Tre valori costanti del termine di variazione, da piedi e in ginocchio.
function segnala(g,stat,nome) {
  const a=g(6), b=g(7)
  const mix={I:a.I,U:a.U,P:a.P.map(p=>p.map(()=>new Vector3()))}
  for (const k of [0,4,5]) for (const fase of [-.7,0,.7]) {
    const base=g(k)
    let u=0, v=0
    for (let f=1;f<=55;f++) {
      const m=.5+.5*Math.sin(f*4.2/60+fase)
      u+=(m-u)*.075
      v+=(1-m-v)*.075
      for (let j=0;j<4;j++) for(let i=0;i<mix.P[j].length;i++)
        mix.P[j][i].copy(base.P[j][i]).multiplyScalar(1-u-v)
          .addScaledVector(a.P[j][i],u).addScaledVector(b.P[j][i],v)
      misura(mix,mix,0,stat,nome+'/segnala'+k+'/'+fase+'/'+f)
    }
  }
}

for (const lod of [0,1,2]) {
  const stat={casi:0,max:Array.from({length:4},()=>({r:1}))}
  for (const [id,C] of officina.CORPI.entries()) {
    const serie=[
      ['fianco',SERIE.spavento(C),[[21,22],[22,23]]],
      ['passo',mossePasso(true),[[3,4],[4,5]]]
    ]
    if (![6,7].includes(id)) serie.push(['soccorso',SERIE.soccorso(C),
      [[0,6],[0,7],[4,6],[4,7],[5,6],[5,7],[6,7],[7,8],[4,5],[1,2],[10,11]]])
    for (const i of [0,1]) {
      const nome=lod+'/'+id+(i?'D':'S')
      // Quattro pose della spalla in pista invariate, anche sulla tavola.
      for (const p of sarto.mosse(C.tavola,false).slice(0,4)) {
        const {P}=forma(sarto.giunti(p),C,i,lod)
        assert.deepEqual(P[3],P[2],nome)
      }
      for (const [tipo,pose,coppie] of serie) {
        const cache=new Map()
        function g(k) {
          if (!cache.has(k)) cache.set(k,forma(sarto.giunti(pose[k]),C,i,lod))
          return cache.get(k)
        }
        if (tipo==='soccorso') segnala(g,stat,nome)
        for (const [p,q] of coppie) misura(g(p),g(q),100,stat,nome+'/'+tipo+p+'-'+q)
      }
    }
  }
  console.log(lod,stat.casi,'base vs prima/dopo, trazione vs prima/dopo',
    stat.max.map(z=>[Math.sqrt(z.r).toFixed(6),z.luogo]))
  assert.equal(stat.casi,33776)
  // Assicurati che i riferimenti riproducano entrambi i superamenti iniziali.
  if (!lod) {
    assert(stat.max[0].r>1.10**2)
    assert(stat.max[2].r>1.12**2)
  }
  assert(stat.max[1].r<=1.10**2)
  assert(stat.max[3].r<1.06**2)
}
