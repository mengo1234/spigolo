const PI3=Math.PI/3
// Attacchi leggeri per la folla e gli attrezzi sulle rastrelliere.
// Ogni stazione contiene profondità, mezza larghezza, quota alla spalla
// e alla sommità. Stessa topologia tra attrezzi portati e calzati.
function carena(di, piano, stazioni, tinta) {
  const anelli=stazioni.map(([z,w,h,c])=>[
    [w,piano,z],[w,h,z],[.62*w,c,z],
    [-.62*w,c,z],[-w,h,z],[-w,piano,z]
  ])
  const facce=[]
  for(let i=1;i<anelli.length;i++){
    const a=anelli[i-1], b=anelli[i]
    for(let j=0;j<5;j++)facce.push([a[j],a[j+1],b[j+1],b[j]])
  }
  for(const [a,verso] of [[anelli[0],-1],[anelli.at(-1),1]]){
    for(const f of [[a[0],a[1],a[4],a[5]],[a[1],a[2],a[3],a[4]]])
      facce.push(verso<0?f.reverse():f)
  }
  di(facce,tinta)
}
export function ganasce(di,blocco,F,fine,alto,calzato) {
  const y=F.alto,w=F.larghi[1]/2
  // Le sagome hanno il centro dell'attacco 30 mm davanti alla caviglia.
  const punta=calzato?.163:.15, tacco=calzato?-.164:-.15
  const p=alto
  const naso=[[punta,w*.91,p+.013,p+.021],[.255,w*.43,y+.004,y+.012]]
  const tallone=[[-.264,w*.46,y+.008,y+.015],[tacco,w*.87,p+.021,p+.034]]
  if(!fine){
    naso.splice(1,0,[.185,w*.86,p+.019,p+.028],[.229,w*.61,p-.002,p+.006])
    tallone.splice(1,0,[-.213,w*.72,p+.008,p+.024],[-.182,w*.84,p+.036,p+.046])
  }
  carena(di,y,naso,1)
  carena(di,y,tallone,1)
  // Le due testate della piastra restano dentro ai carter.
  di(blocco(tacco,punta,w*.76,w*.72,y,alto,alto,.94).slice(0,3),1)
  if(fine)return
  // Ali laterali, indicatore sul puntale e leva dietro il tallone.
  for(const s of [-1,1]){
    const bordo=(a,b)=>a.map(f=>f.map(([x,h,z])=>[x+s*b,h,z]))
    di(bordo(blocco(punta-.017,punta+.023,.009,.012,p+.009,p+.023,p+.029,.72),w*.69),2)
    di(bordo(blocco(-.213,-.104,.004,.006,y-.002,y+.016,y+.007),w+.006),2)
  }
  // Finestrella incassata sul tratto inclinato del puntale.
  const spia=(s,t)=>[s*w*(.26-.09*t),p+.0286-.022*t,.185+.044*t]
  di([[spia(1,.08),spia(-1,.08),spia(-1,.72),spia(1,.72)]],2)
  // Pedale di sgancio a gomito. Il primo tratto entra nel corpo
  // della talloniera e la presa si allarga per la punta del bastone.
  const leva=(z,b,h,r)=>[[b,h,z],[-b,h,z],[-b,h-r,z],[b,h-r,z]]
  const sezioni=[leva(-.284,w*.53,p+.034,.009),leva(-.25,w*.42,p+.026,.011),
    leva(-.19,w*.34,p+.041,.016)]
  for(let i=1;i<3;i++){
    const a=sezioni[i-1],b=sezioni[i]
    for(let k=0;k<4;k++){
      const l=(k+1)%4
      di([[a[k],a[l],b[l],b[k]]],k===0?2:1)
    }
  }
  di([[...sezioni[0]].reverse()],2)
  for(const s of [-1,1]){
    const asse=t=>{
      const dz=.009*Math.cos(t)
      const larghezza=.84+dz*(dz<0?.12/.031:.03/(tacco+.182))
      return [s*(w*larghezza+.0006),p+.019+.009*Math.sin(t),-.182+dz]
    }
    for(let i=0;i<6;i+=3){
      const f=[0,1,2,3].map(k=>asse((i+k)*PI3))
      di([s>0?f.reverse():f],2)
    }
  }
}

// La fascia avvolge il collo del piede. Il dorso e i due
// bordi hanno normali distinte e restano leggibili di profilo.
function cinghia(di,z,larghezza,base,sommo,raggio,piastra,lontano=false,cavigliera=false) {
  const media=piastra!==undefined, n=8, giro=[], bordi=[]
  for(let i=0;i<=n;i++){
    if(media && (i===3 || i===n-3))continue // tratto diretto dalla leva al colmo
    const a=Math.PI*(i/n-.5),f=Math.cos(a)
    // La fibbia media è nel profilo del nastro, alle stesse quote della leva vicina.
    const distanza=Math.abs(i-n/2)
    const leva=media ? (distanza===2 ? .013 : distanza===3 ? .004 : 0) : 0
    let x=Math.sin(a)*raggio+Math.sign(a)*leva*.86,y=base+(sommo-base)*f+leva*.55
    const l=larghezza*(.60+.40*f), d=z+.019*f
    // La leva entra nel profilo della cavigliera sotto la presa del guanto.
    if(lontano && cavigliera && distanza===2){
      x=Math.sign(x)*.052
      y=sommo-.003
    }
    // Da lontano la prima campata comprende anche il tratto verticale.
    if(lontano && (i===0 || i===n)){
      x=Math.sign(x)*.057
      y=piastra
    }
    const b=[[x,y-.006,d-l],[x,y,d-l],[x,y,d+l],[x,y-.006,d+l]]
    // A media distanza il nastro scende direttamente fino alla piastra.
    if(media && !lontano && (i===0 || i===n)){
      const bordo=[Math.sign(x)*.057,piastra,d-l], punta=[bordo[0],piastra,d+l]
      const lato=[bordo,punta,b[2],b[1]]
      di([i?lato.reverse():lato],1)
    }
    if(i){
      const precedente=giro.at(-1)
      for(let j=0;j<3;j++){
        const f=[precedente[j],precedente[j+1],b[j+1],b[j]]
        if(j===1)di([f],i===n/2||i===n/2+(media?2:1)?2:1)
        else if(!media)bordi.push(f)
      }
    }
    giro.push(b)
  }
  if(media)return
  di(bordi,1)
  // Una leva segue il tratto inclinato, con la linguetta sopra il cricchetto.
  // La fascia resta visibile fra le due guide.
  for(const lato of [-1,1]){
    const a=giro[n/2+2*lato], b=giro[n/2+3*lato]
    function presa(k,t,h){
      const x=k[1][0],y=k[1][1],z=k[1][2]+t*(k[2][2]-k[1][2])
      return [x+lato*h*.86,y+h*.55,z]
    }
    const p=(u,v,r,s)=> {
      const q=[presa(a,u,r),presa(a,v,r),presa(b,v,s),presa(b,u,s)]
      di([lato>0?q:q.reverse()],2)
    }
    p(.06,.19,.001,.005)
    p(.81,.94,.001,.005)
    // Guancette, risalto e labbro del cricchetto. Il vuoto fra
    // le guide rimane visibile anche con una tinta molto chiara.
    p(.23,.77,.013,.004)
    for(const t of [.23,.77]){
      const f=[presa(a,t,.013),presa(b,t,.004),presa(b,t,0),presa(a,t,0)]
      di([(t>.5)===(lato>0)?f:f.reverse()],1)
    }
    const labbro=[presa(a,.23,.013),presa(a,.77,.013),presa(a,.77,.001),presa(a,.23,.001)]
    di([lato>0?labbro.reverse():labbro],1)
  }
}
export function fasce(di,blocco,F,fine,p,chiuso) {
  const y=F.alto
  di(blocco(-.132,.132,.065,.060,y,p,p,.96),1)
  // Schienale concavo con ali laterali. Da trasporto ruota in avanti.
  const lontano=fine===2, n=lontano?2:fine?4:7
  let a
  for(let i=0;i<=n;i++){
    const t=i/n*2-1, x=.065*t, d=-.15+.046*t*t
    const h=.208-.055*t*t, punto=(k,sp)=>chiuso?
      [x*(1-.18*k),p+.074-.02*k-(d+.15)*.4+sp,d+k*h]:
      [x*(1-.18*k),p-.006+k*h,d+.024*k-sp]
    const b=[punto(0,0),punto(1,0),punto(1,.009),punto(0,.009)]
    if(lontano){
      // Due ali sottili fino al colmo dello schienale, anche da ripiegato.
      if(!chiuso)b[3][0]*=.88 // piede dell'ala dentro la piastra
      if(a)di([[a[2],b[2],b[3],a[3]]],1)
    }else if(a){
      for(let j=0;j<3;j++)di([[a[j],b[j],b[j+1],a[j+1]]],j===1?2:1)
    }else di([[b[0],b[1],b[2],b[3]]],2)
    a=b
  }
  if(!lontano)di([[a[3],a[2],a[1],a[0]]],2)
  if(fine){
    cinghia(di,.001,.025,p+.034,p+.126,.065,p,lontano,true)
    cinghia(di,.088,.017,p+.015,p+.073,.061,p,lontano)
    return
  }
  for(const l of [1,-1]){
    // Sponda sagomata attorno al perno con profilo ribassato verso la punta.
    const sotto=[[ -.135,.023],[-.103,.026],[.012,.004],[.116,.007]]
    const sopra=[[-.124,.068],[-.095,.079],[.017,.032],[.111,.020]]
    let ultimo
    for(let i=0;i<sotto.length;i++){
      const [z,h]=sotto[i], [u,v]=sopra[i]
      const b=[[l*.067,y,z],[l*.067,p+h,z],[l*.066,p+v,u],[l*.059,p+v,u]]
      if(ultimo)for(let k=0;k<3;k++){
        const f=[ultimo[k],ultimo[k+1],b[k+1],b[k]]
        di([l>0?f:f.reverse()],k===1?2:1)
      }
      ultimo=b
    }
    const vite=(t,r)=>[l*.069,p+.049+r*Math.sin(t),-.095+r*Math.cos(t)]
    for(let i=0;i<6;i+=2){
      const p1=[vite(0,0),vite(i*Math.PI/3,.012),vite((i+1)*Math.PI/3,.012),vite((i+2)*Math.PI/3,.012)]
      di([l<0?p1:p1.reverse()],1)
    }
  }
  cinghia(di,.001,.025,p+.034,p+.126,.065)
  cinghia(di,.088,.017,p+.015,p+.073,.061)
}
