// Sezione radiale esatta delle maglie tagliate da piani orizzontali.
// Per ogni piano percorso in verticale, il bordo più esterno in ogni
// direzione si trova intersecando gli spigoli con il piano, poi il segmento
// risultante con il raggio. Si conservano anche i fori (nessuna intersezione).
const n=96, min=-.02, passo=.004, piani=53, turn=n/(Math.PI*2)
const cos=Array.from({length:n},(_,i)=>Math.cos((i+.33)/turn))
const sin=Array.from({length:n},(_,i)=>Math.sin((i+.33)/turn))
function superficie(g,da=0,a=g.index.count,riposo=null) {
  const b=new Float32Array(piani*n)
  const I=g.index.array,P=g.attributes.position.array
  for(let i=da;i<a;i+=3) {
    let v=3*I[i],w=3*I[i+1],u=3*I[i+2]
    // A piede sollevato la punta passa sul piano del polpaccio anche
    // se è distante 20 cm. Il solo controllo sul collare usa le quote
    // originali per distinguere il gambale dal resto della scarpa.
    if(riposo&&Math.max(riposo[v+1],riposo[w+1],riposo[u+1])<.16)continue
    let t
    if(P[v+1]>P[w+1]){t=v;v=w;w=t}
    if(P[w+1]>P[u+1]){t=u;u=w;w=t}
    if(P[v+1]>P[w+1]){t=v;v=w;w=t}
    const y0=P[v+1],y1=P[w+1],y2=P[u+1]
    if(y2<=min||y0>=min+piani*passo)continue
    for(let k=Math.max(0,Math.ceil((y0-min)/passo));k<piani;k++) {
      const y=min+k*passo
      if(y>=y2) break
      const x=y<y1?v:w, z=y<y1?w:u
      const f=(y-y0)/(y2-y0),h=(y-P[x+1])/(P[z+1]-P[x+1])
      const X=P[v]+f*(P[u]-P[v]),Z=P[v+2]+f*(P[u+2]-P[v+2])
      const U=P[x]+h*(P[z]-P[x]),V=P[x+2]+h*(P[z+2]-P[x+2])
      const d=Math.atan2(Z,X)*turn-.33
      let e=Math.atan2(V,U)*turn-.33
      if(e-d>n/2)e-=n
      else if(d-e>n/2)e+=n
      for(let j=Math.ceil(Math.min(d,e));j<=Math.max(d,e);j++) {
        const s=(j+n)%n, p=k*n+s
        const r=(X*V-U*Z)/(cos[s]*(V-Z)-sin[s]*(U-X))
        if(r>b[p])b[p]=r
      }
    }
  }
  return b
}

export function sezioni(tessuto,scafo,fine,riposo) {
  const t=superficie(tessuto), g=superficie(scafo,fine), s=superficie(scafo,0,fine)
  const collare=superficie(scafo,0,fine,riposo)
  let vuoti=0,ghetta=0,gambale=0,estremo=[]
  for(let i=0;i<t.length;i++) {
    const y=(min+Math.floor(i/n)*passo)*1000
    if(!t[i]&&!s[i]&&!g[i])vuoti++
    // Sul fondo il bordo lascia visibile l'elastico. Più in alto la
    // stoffa deve coprire lo scarpone dove si sovrappongono le due maglie.
    if(!t[i]||y<=40)continue
    const f=1000*(g[i]-t[i]),h=1000*(collare[i]-t[i])
    if(Math.max(f,h)>Math.max(ghetta,gambale)) {
      estremo=[i%n,Math.round(y),Math.round(1000*t[i]),Math.round(1000*g[i]),Math.round(1000*collare[i])]
    }
    ghetta=Math.max(ghetta,f)
    gambale=Math.max(gambale,h)
  }
  return {vuoti,ghetta,gambale,estremo,raggi:t.length}
}
