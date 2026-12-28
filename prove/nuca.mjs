// Verifica chiamata da node prove/distesi.mjs, dopo aver caricato il guardaroba.
import assert from 'node:assert/strict'
import { cuci, INDICE, datiOssa as D } from '../src/persone-corpo.js'

// Le maglie deformate nel riferimento del busto, col verso positivo
// verso il viso. La distanza delle mani dalla nuca resta così confrontabile
// tra le due inclinazioni dello schienale e durante il respiro.
function modello(spec, l, pred) {
  const g=cuci([{...spec,capi:spec.capi.filter(q=>pred(q.n)),riga:0}],l)
  const {position,ossa4,pesi4}=g.attributes,visibili=new Set(g.index.array),v=new Float32Array(position.count*3)
  return ()=> {
    const o0=INDICE.Spine2*12
    for (const i of visibili) {
      const px=position.getX(i),py=position.getY(i),pz=position.getZ(i)
      let x=0,y=0,z=0
      for(let j=0;j<4;j++) {
        const w=pesi4.getComponent(i,j)
        if (!w) continue
        const o=ossa4.getComponent(i,j)*12
        x+=w*(D[o]*px+D[o+1]*py+D[o+2]*pz+D[o+3])
        y+=w*(D[o+4]*px+D[o+5]*py+D[o+6]*pz+D[o+7])
        z+=w*(D[o+8]*px+D[o+9]*py+D[o+10]*pz+D[o+11])
      }
      x-=D[o0+3];y-=D[o0+7];z-=D[o0+11]
      for(let k=0;k<3;k++){
        const o=o0+k
        v[i*3+k]=(D[o]*x+D[o+4]*y+D[o+8]*z)/(spec.scala**2)
      }
    }
    return {v,idx:g.index.array,position}
  }
}

// Proiezione dei triangoli su una griglia di 2 mm. Dal lato della nuca
// conserviamo il punto più arretrato, dal lato della mano il più avanzato.
function profilo({v,idx,position},s=0) {
  const W=121,H=181,unit=.002
  const p=new Float32Array(W*H).fill(s?-Infinity:Infinity)
  let mm=1
  for(let i=0;i<idx.length;i+=3) {
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
    if(s&&position.getX(idx[i])*s<0)continue
    mm=Math.min(mm,s*v[a],s*v[b],s*v[c])
    const x=v[a]/unit+60,y=v[a+1]/unit-740,z=v[a+2]
    const x1=v[b]/unit+60,y1=v[b+1]/unit-740,x2=v[c]/unit+60,y2=v[c+1]/unit-740
    const a1=x1-x,b1=y1-y,a2=x2-x,b2=y2-y,det=a1*b2-a2*b1
    if (!det)continue
    for(let j=Math.max(0,Math.ceil(Math.min(y,y1,y2)));j<=Math.min(H-1,Math.max(y,y1,y2));j++){
      for(let k=Math.max(0,Math.ceil(Math.min(x,x1,x2)));k<=Math.min(W-1,Math.max(x,x1,x2));k++){
        const u=((k-x)*b2-(j-y)*a2)/det,t=((j-y)*a1-(k-x)*b1)/det
        if(u<0||t<0||u+t>1)continue
        const h=z+(v[b+2]-z)*u+(v[c+2]-z)*t,o=j*W+k
        p[o]=s?Math.max(h,p[o]):Math.min(h,p[o])
      }
    }
  }
  return {p,mezzeria:mm}
}

function distacco(testa, mano) {
  let min = Infinity
  for (let i=0; i<testa.p.length; i++) min = Math.min(min, testa.p[i]-mano.p[i])
  return min
}

// L'asse della mano non deve piegarsi di scatto rispetto all'avambraccio.
function angolo(c, lato) {
  const H = INDICE[lato+'_Hand'], F = INDICE[lato+'_Forearm']
  const d = c.posa.M[lato].d, P = c.posa.P
  let dot=0, len=0
  for (let i=0; i<3; i++) {
    const k=H*12+i*4, a=P[H*3+i]-P[F*3+i]
    dot += a*(D[k]*d[0] + D[k+1]*d[1] + D[k+2]*d[2])/c.k
    len += a*a
  }
  return Math.acos(Math.max(-1,Math.min(1,dot/Math.sqrt(len))))*180/Math.PI
}

export function controlloNuca(spec,liv) {
  const testa = modello(spec,liv,n=>/^(testa_|caschetto|trecce|berretto)/.test(n))
  const cute = modello(spec,liv,n=>/^testa_/.test(n))
  const mani = modello(spec,liv,n=>n==='mani'||n==='guanti')
  return (c,j)=>{
    for (const lato of ['L','R']) assert(angolo(c,lato) < 27, 'polso piegato '+lato)
    if (j%45) return
    const chioma = profilo(testa()), pelle = profilo(cute()), m = mani()
    for (const s of [1,-1]) {
      const mano = profilo(m,s)
      const nome = `${c.seme} L${liv} lato ${s} quadro ${j}`
      assert(mano.mezzeria > .001, nome+' dita incrociate')
      const d = distacco(chioma,mano)*c.k
      assert(Math.abs(d)<(liv ? .013 : .007), nome+' appoggio sulla nuca '+d)
      assert(distacco(pelle,mano)*c.k > -.006, nome+' passa nella testa')
    }
  }
}

// Il bordo posteriore dello scarpone è rigido. Basta portarne i punti
// sul piano della neve con la matrice del piede per ogni fotogramma.
export function controlloTalloni(spec) {
  const capi=spec.capi.filter(q=>q.n==='scarponi')
  const g=cuci([{...spec,capi,riga:0}],0)
  const { position,ossa4,pesi4 }=g.attributes
  const estremi=[[],[]]
  for (const i of new Set(g.index.array)) {
    if (position.getZ(i)>-.105) continue
    const lato=position.getX(i)<0 ? 1 : 0
    if (pesi4.getX(i)!==1 || ossa4.getX(i)!==INDICE[lato?'R_Foot':'L_Foot']) continue
    estremi[lato].push([position.getX(i),position.getY(i),position.getZ(i)])
  }
  return (c,j) => {
    for(let lato=0; lato<2; lato++){
      const o=INDICE[lato?'R_Foot':'L_Foot']*12
      let min=Infinity
      for(const [x,y,z] of estremi[lato]) {
        const X=D[o]*x+D[o+1]*y+D[o+2]*z+D[o+3]
        const Y=D[o+4]*x+D[o+5]*y+D[o+6]*z+D[o+7]
        const Z=D[o+8]*x+D[o+9]*y+D[o+10]*z+D[o+11]
        min=Math.min(min,Y-c.suolo(X,Z))
      }
      assert(Math.abs(min)<(j ? .002 : .010), 'tallone '+lato+' quadro '+j+' scarto '+min)
    }
  }
}
