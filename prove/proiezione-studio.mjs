import * as T from 'three'

// Proiezione in prospettiva, z-buffer e illuminazione identica sui due modelli.
// Colori lineari e normali delle maglie vere. Il riflesso è solo indicativo.
export function proiezione(maglie,c,w,h) {
  const b=Buffer.alloc(w*h*3,181),z=new Float32Array(w*h).fill(2)
  const luce=new T.Vector3(-.6,.72,-.82).normalize()
  const occhio=c.getWorldDirection(new T.Vector3()).negate()
  const meta=luce.clone().add(occhio).normalize()
  const F=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  const p=new T.Vector3(),N=new T.Vector3()
  for(const g of maglie) {
    const {position:P,normal:M,color:C,grana:G}=g.attributes, I=g.index.array
    const a=new Float32Array(P.count*3)
    for(let i=0;i<P.count;i++) {
      p.fromBufferAttribute(P,i).applyMatrix4(F)
      a[i*3]=(p.x+1)*w/2;a[i*3+1]=(1-p.y)*h/2;a[i*3+2]=p.z
    }
    for(let j=0;j<I.length;j+=3) {
      const A=I[j]*3,B=I[j+1]*3,D=I[j+2]*3
      if(a[A+2]>1||a[B+2]>1||a[D+2]>1||a[A+2]<-1||a[B+2]<-1||a[D+2]<-1)continue
      const x=a[A],y=a[A+1],u=a[B]-x,v=a[B+1]-y,r=a[D]-x,s=a[D+1]-y,t=u*s-v*r
      if(G ? t>=-1e-8 : Math.abs(t)<1e-8)continue
      const x0=Math.max(0,Math.ceil(Math.min(x,a[B],a[D]))),x1=Math.min(w-1,Math.floor(Math.max(x,a[B],a[D])))
      const y0=Math.max(0,Math.ceil(Math.min(y,a[B+1],a[D+1]))),y1=Math.min(h-1,Math.floor(Math.max(y,a[B+1],a[D+1])))
      // Gli attrezzi portano il materiale in strato.x. Le stampe trasparenti
      // richiedono l’atlante del gioco e nella vista CPU si omettono.
      const id=g.attributes.strato?.getX(I[j])
      if(id===12)continue
      const materiale=G ? G.getW(I[j]) : id===7 ? 1.33 : id===10 ? .31 : id===5 ? .47 : .74
      const met=materiale>=1, rug=materiale%1
      for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++) {
        const d=((px-x)*s-(py-y)*r)/t,e=((py-y)*u-(px-x)*v)/t,f=1-d-e
        if(d<0||e<0||f<0)continue
        const l=py*w+px, depth=f*a[A+2]+d*a[B+2]+e*a[D+2]
        if(depth>=z[l])continue
        z[l]=depth
        const miscela=(q,k)=>q[A+k]*f+q[B+k]*d+q[D+k]*e
        N.set(miscela(M.array,0),miscela(M.array,1),miscela(M.array,2)).normalize()
        const diff=.33+.18*N.y+.54*Math.max(0,N.dot(luce))
        const spec=Math.pow(Math.max(0,N.dot(meta)),5+24/(rug+.03))*(met?.86:.22)
        const rifl=met ? .06+.15*Math.pow(1-Math.abs(N.dot(occhio)),2)+.32*Math.max(0,Math.sin(7*N.x+2*N.z))**6 : 0
        for(let k=0;k<3;k++) {
          const col=miscela(C.array,k)
          b[3*l+k]=255*Math.min(1,Math.pow(Math.max(0,col*(diff+rifl)+spec),.455))
        }
      }
    }
  }
  return b
}
