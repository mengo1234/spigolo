// Atlante del busto 512 × 256. La dentatura centrale larga 5 px e
// il cursore (x 253..259, y 25.6..41.6) vengono disegnati subito dopo.
// Nessuna scrittura nel canale di maschera delle cuciture.
export function pattinaTecnica(ctx) {
  ctx.save()
  const nastro = 'rgba(24,24,24,.21)', filo = 'rgba(44,44,44,.48)'
  // Nastro termosaldato sul lato stretto, patta ripiegata sull'altro.
  ctx.fillStyle = nastro
  ctx.fillRect(250,3,3.5,235)
  ctx.fillRect(258.5,3,7,235)
  ctx.fillStyle = filo
  ctx.fillRect(264.5,6,1,228)
  for (let y=8; y<232; y+=4) {
    ctx.fillRect(250,y,1,2)
    ctx.fillRect(262,y,1,2)
  }
  // Protezione al mento che si allarga sulla testa del cursore.
  for (let y=3; y<33; y++) {
    const r = 5 + 4*Math.min(1,(y-3)/19) - Math.max(0,y-27)*.62
    ctx.fillStyle = nastro
    ctx.fillRect(256-r,y,r-2.5,1)
    ctx.fillRect(258.5,y,r-2.5,1)
    ctx.fillStyle = filo
    ctx.fillRect(256-r,y,1,1)
    ctx.fillRect(255+r,y,1,1)
  }
  // Occhiello laterale e presa tessile obliqua, non coperta dal binario.
  ctx.translate(254,33)
  ctx.rotate(.36)
  ctx.fillStyle = 'rgba(20,20,20,.78)'
  ctx.fillRect(-1.5,0,3,13)
  ctx.fillRect(-2.5,10,5,10)
  ctx.fillStyle = 'rgba(224,224,224,.66)'
  ctx.fillRect(-1,12,2,1.3)
  ctx.fillRect(-1,15,2,1.3)
  ctx.restore()
}

// Ordito a passo doppio rispetto alla trama orizzontale da 6 px.
// La zona segue il taglio del pannello già specchiato dall'atlante.
export function ripstop(ctx) {
  ctx.fillStyle = 'rgba(32,32,32,.065)'
  for (let x=74; x<=146; x+=12) {
    const alto = x>=89 ? 56 : Math.ceil(157-103*Math.sqrt((x-68)/25))
    const basso = x>=82 ? 231 : Math.floor(157+76*Math.sqrt((x-68)/14))
    ctx.fillRect(x,alto,1,basso-alto)
    ctx.fillRect(x+2,alto,1,basso-alto)
  }
}

// Il collo è già ripiegato. Proseguire sotto il bordo, senza far
// riemergere l'ultima fila scura sul diritto del tessuto.
const collo = [[-.6,-1,-.68,.733],[-1.9,-1.7,-.5,.866],[-3.1,-3,-.84,.543],[-5,-10,-.966,.259]]
export function risvoltoCollo([x,y,z],i) {
  const [r,h,a,b]=collo[i], l=Math.hypot(x,z)
  return {p:[x+x/l*r*.001,y+h*.001,z+z/l*r*.001],n:[a*x/l,b,a*z/l]}
}

const somma=(p,n,d)=>p.map((x,i)=>x+d*n[i])
const delta=(p,q)=>somma(p,q,-1)
const uni=p=>{const d=Math.hypot(...p)||1;return p.map(x=>x/d)}
const croce=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]

// Il binario è già campionato sulla giacca. Misure lungo la sua curva
// in mm a partire dall'arresto superiore, anche sulle tasche oblique.
export function cursoreTecnico(E, gr, agg, lati, imbottita) {
  if (!E?.fine) return
  const q=E.fine.me, r=[]
  for(let i=E.file.length-1;i>=0;i--){
    const fila=E.file[i], p=fila[fila.length>>1].p, prev=r.at(-1)
    const s=prev?prev.s+1000*Math.hypot(...delta(p,prev.p)):0
    if(prev && s-prev.s<.01) continue
    r.push({p,s})
    if(s>55) break
  }
  const punto=d=>{
    let j=1
    while(j<r.length-1 && r[j].s<d) j++
    const a=r[j-1], b=r[j]
    return somma(a.p,delta(b.p,a.p),(d-a.s)/(b.s-a.s))
  }
  const asse=uni(delta(punto(25),punto(0)))
  let lato=uni(croce(asse,q.n))
  if(lato[0]<0) lato=lato.map(x=>-x)
  // Tre sezioni esagonali smussate e due calotte per elemento.
  // Restano venti vertici per pezzo, con i pesi dell'arresto.
  function pezzo(tipo,da,a,larghezza,spessore,quota,strozza) {
    const anelli=[]
    const sezioni=[0,.10,.5,.90,1].map(t=>{
      const d=(da+(a-da)*t)*gr
      const giu=uni(delta(punto(d+9),punto(d-9)))
      const n=uni(croce(giu,lato)), x=uni(croce(n,giu))
      // La linguetta cade sul lato libero della patta della tasca.
      const scarto=gr<1?Math.sign(q.p[0])*Math.max(0,d-8)*.00014:0
      const centro=somma(somma(punto(d),n,quota*.001),x,scarto)
      return {t,centro,giu,n,x}
    })
    // L'offset su una superficie curva cambia la lunghezza della presa.
    // Ripristina la misura nominale lungo l'asse, tenendo fermo il perno.
    if(tipo===2){
      const origine=sezioni[0].centro
      let lunghezza=0
      for(let i=1;i<sezioni.length;i++)
        lunghezza+=Math.hypot(...delta(sezioni[i].centro,sezioni[i-1].centro))
      for(const s of sezioni) s.centro=somma(origine,delta(s.centro,origine),(a-da)*gr*.001/lunghezza)
    }
    for(const {t,centro,giu,n,x} of sezioni){
      const vertice=(p,norm)=>agg(q,p,uni(norm),{t:0,s:13,u:(tipo+.5)/8,v:.1})
      if(t===0 || t===1){
        anelli.push([vertice(centro,giu.map(v=>t?v:-v))])
        continue
      }
      const k=t===.5?1:strozza
      const sezione=[]
      for(const [u,v] of [[1,0],[.68,1],[-.68,1],[-1,0],[-.68,-1],[.68,-1]]){
        // Le ganasce inferiori mordono il nastro rialzato del piumino.
        const presa=da===0 && v<0 ? (imbottita ? 1.85 : gr<1 ? .47 : .18) : 0
        const bordo=da===0 && v<0 ? u*.56 : u
        const p=somma(somma(centro,x,bordo*k*larghezza*gr*.0005),n,(v*spessore*.5-presa)*.001)
        const norm=somma(somma(x.map(w=>w*u),n,v*1.65),giu,(t-.5)*1.5)
        sezione.push(vertice(p,norm))
      }
      anelli.push(sezione)
    }
    for(let i=1;i<anelli.length;i++){
      const a=anelli[i-1], b=anelli[i]
      for(let j=0;j<6;j++){
        const k=(j+1)%6
        if(a.length>1) lati(a[j],a[k],b[j%b.length])
        if(b.length>1) lati(a[k%a.length],b[k],b[j])
      }
    }
  }
  pezzo(1,0,13,9,4.2,3.8,.72)
  pezzo(1,9,24,4,2.4,6,.83)
  pezzo(2,20,37,10,3.2,gr<1?7.4:6,.75)
}

// La normale media originaria della cresta del collo può guardare
// dietro la parete esterna. Limitare la correzione ai vertici in ombra
// per inversione, dopo aver già fissato binari, pesi e pannelli.
export function raccordaCollo(V,T) {
  const facce=new Map()
  for(let i=0;i<T.length;i+=3){
    const a=V[T[i]], b=V[T[i+1]], c=V[T[i+2]]
    if(Math.max(a.p[1],b.p[1],c.p[1])<1.525) continue
    const n=uni(croce(delta(b.p,a.p),delta(c.p,a.p)))
    for(const v of [a,b,c]) if(v.p[1]>=1.525){
      if(!facce.has(v))facce.set(v,[])
      facce.get(v).push(n)
    }
  }
  for(const [v,lista] of facce){
    for(let giro=0;giro<3;giro++) for(const n of lista){
      const d=n[0]*v.n[0]+n[1]*v.n[1]+n[2]*v.n[2]
      if(d<.15) v.n=uni(somma(v.n,n,.18-d))
    }
  }
}
