// Accessori per la forma di scarpe-gente, nello stesso sistema di anelli
// dello scafo. Quote, spessori e larghezze in mm. Gli angoli vanno dal lato
// interno al lato esterno dello scarpone. Vale anche per il piede specchiato.
// L'ultima misura è la discesa: di fianco la chiusura cala verso la suola, così
// sta di traverso al piede come una fascia vera e non lo cinge come un anello.
const LEVE = [[74,15,-1.14,1.10,18],[97,16,-1.18,1.12,26],[165,20,-1.55,1.20,0],[210,21,-1.55,1.20,0]]

// V vale uno a scafo libero. Il bordo scuro sotto la chiusura resta
// attaccato al gambale anche quando la caviglia flette.
export function ombraLeve(y,f) {
  let k=0
  for (const [h,w,a,b,i] of LEVE) {
    const d=Math.abs(y-h+i*f*f)
    k=Math.max(k,Math.min(1,(w*.5+7-d)/8, (b+.12-f)*7, (f-a+.12)*7))
  }
  const snodo=Math.hypot((Math.abs(f)-1.72)*85,y-134)
  return 1-Math.max(k, Math.min(1,(21-snodo)/11))
}

export function leveGente(livello, appoggio, vertice, faccia) {
  function striscia(sezione, a, b, profilo, tinta, passi, chiudi = false) {
    let prima
    for (let i=0; i<=passi; i++) {
      const t=i/passi, f=a+(b-a)*t, punto=sezione(f)
      const riga=profilo.map(([v,h])=>vertice(punto(0,v,h),tinta))
      if (prima) for (let k=1; k<riga.length; k++) {
        faccia(prima[k-1],riga[k-1],prima[k])
        faccia(prima[k],riga[k-1],riga[k])
      }
      if (chiudi && (!i || i===passi)) {
        // Il bordo di taglio non deve arrotondare la faccia superiore.
        const q=profilo.map(([v,h])=>vertice(punto(0,v,h),tinta))
        for (let j=2; j<q.length; j++) {
          if (!i) faccia(q[0],q[j-1],q[j])
          else faccia(q[0],q[j],q[j-1])
        }
      }
      prima=riga
    }
  }

  // I denti della cremagliera e la cerniera sono rigidi. Quattro facce
  // raccordate sul dorso, piede annegato nella fascia.
  function rilievo(p, u, v, h, larghezza, altezza, spessore, tinta) {
    let prima
    for (const [k,d] of [[1,-.4],[.88,spessore]]) {
      const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>
        vertice(p(u+x*larghezza*k*.5,v+y*altezza*k*.5,h+d),tinta))
      if (prima) {
        for (let i=0;i<4;i++) {
          const j=(i+1)%4
          faccia(prima[i],prima[j],q[i])
          faccia(q[i],prima[j],q[j])
        }
        faccia(q[0],q[1],q[2])
        faccia(q[0],q[2],q[3])
      }
      prima=q
    }
  }

  // Testa del perno e sede conica. Il poligono centrale dell’impronta
  // resta distinto dall’anello metallico.
  function disco(p,r,R,h,H,col,k=10) {
    const a=[],b=[]
    for(let i=0;i<k;i++){
      const f=i*2*Math.PI/k, x=Math.cos(f), y=Math.sin(f)
      a.push(vertice(p(r*x,r*y,h),col))
      b.push(vertice(p(R*x,R*y,H),col))
    }
    for(let i=0;i<k;i++){
      const j=(i+1)%k
      faccia(a[i],a[j],b[i])
      faccia(b[i],a[j],b[j])
      if (i>0 && j) faccia(b[0],b[i],b[j])
    }
  }

  // Nervature fuse sul guscio. Le due coste riprendono lo sforzo dello
  // snodo sulla zona larga della pianta e sul tallone, lasciando a vista
  // il colore della scocca nell’arco. Ogni sezione segue la doppia curva
  // del piede e rientra nel guscio su entrambi i lati.
  function costa(segno, campioni, tinta, base=-1.4, triangolare=false) {
    let prima
    for (const [f,y,Y,h] of campioni) {
      const bordo=Math.min(2.5,(Y-y)*.3)
      const profilo=triangolare ? [[y,base],[(y+Y)*.5,h],[Y,base]]
        : [[y,base],[y+bordo,h],[Y-bordo,h+.45],[Y,base]]
      const r=profilo.map(
        ([quota,z])=>vertice(appoggio(quota,segno*f)(0,0,z),tinta))
      if (prima) {
        const [a,b]=segno>0?[prima,r]:[r,prima]
        for(let i=0;i<r.length-1;i++) {
          faccia(a[i],b[i],a[i+1])
          faccia(a[i+1],b[i],b[i+1])
        }
      }
      prima=r
    }
  }

  // Su punta e collo del piede le due leve si aprono verso l'esterno.
  // Il filo piegato a U va dal perno al terzo dente. Le altre due chiusure,
  // quasi sempre sotto alla ghetta, hanno lo stesso profilo con meno parti.
  for (const [h,largh,a,b,inclina] of LEVE) {
    const su=f=>appoggio(h-inclina*f*f,f,-2*inclina*f)
    const w=largh/2
    if(livello) {
      // La luce fra i due bracci della leva, il ritorno della staffa
      // e il dente restano distinti anche sulla figura media.
      const base=[[-w,-2],[-w+2,4.4],[w-2,4.4],[w,-2]]
      if(h>140){
        striscia(su,a,b,base,2,4)
        rilievo(su(.62),0,0,-1.5,31,13,9,4)
      } else {
        striscia(su,.44,b+.03,base,3,2,true)
        for(const v of [-4.6,4.6])
          striscia(su,-.6,.52,[[v-1.6,7.5],[v+1.6,7.5]],4,3)
        rilievo(su(-.72),0,0,3.8,9,12,3.6,4)
        striscia(su,.48,1.0,[[-7,3.4],[-6,10],[-2.8,11]],4,2)
        striscia(su,.48,1.0,[[2.8,11],[6,10],[7,3.4]],4,2)
        rilievo(su(.51),0,0,3.8,10,14,7.5,4)
        rilievo(su(1.03),0,0,3.8,13,15,9,2)
      }
      continue
    }
    if(h>140) {
      striscia(su,a,b,[[-w,-1.5],[-w+2,4.2],[w-2,4.2],[w,-1.5]],2,8,true)
      striscia(su,.31,.89,[[-6,3],[-5,7],[5,7],[6,3]],4,3,true)
      for (const v of [-4,4]) striscia(su,-.36,.4,[[v-1,2],[v,6.6],[v+1,2]],4,4)
      for(const f of [-.56,-.39]) rilievo(su(f),0,0,4,3.8,14,2,4)
      rilievo(su(.62),0,0,6,18,5,2,3)
      continue
    }

    // Due basi distinte, fuse nello scafo. Sul tratto centrale la staffa passa
    // in aria sopra la linguetta, fra i denti e il fulcro della leva.
    striscia(su,a,-.52,[[-w,-2],[-w+1.4,2.2],[w-1.4,2.2],[w,-2]],0,5,true)
    striscia(su,.42,b+.04,[[-w,-2],[-w+1.4,2.4],[w-1.4,2.4],[w,-2]],3,6,true)
    striscia(su,-1.06,-.57,[[-5.6,1.8],[-5,3.6],[5,3.6],[5.6,1.8]],4,4,true)
    for (let k=0;k<4;k++) rilievo(su(-1.0+.125*k),0,0,3.4,2.4,9.4,2.6,4)
    for (const v of [-4.6,4.6])
      striscia(su,-.63,.55,[[v-.9,5.4],[v-.9,7.2],[v+.9,7.2],[v+.9,5.4],[v-.9,5.4]],4,7)
    rilievo(su(-.63),0,0,4.6,2.6,11,2.8,4)
    rilievo(su(.51),0,0,2.2,12,14,5.4,3)

    // Leva a forcella con luce passante e labbro da sollevare col guanto.
    // Due longheroni che si allargano e risalgono verso la presa.
    for(const s of [-1,1]) {
      const bordo=f=>{
        const t=(f-.48)/.56, p=su(f)
        return (u,v,z)=>p(u,v+s*(4.2+1.2*t),z+2.6*t*t-3*t)
      }
      striscia(bordo,.48,1.04,[[-1.8,5],[-1.7,8.6],[-1.1,10],[1.1,10],[1.8,8.4],[1.8,5]],4,5,true)
    }
    striscia(su,.435,.58,[[-6.6,5],[-6,9.6],[6,9.6],[6.6,5]],4,2,true)
    striscia(su,.95,b,[[-7.4,4],[-6.6,9],[-5.2,10.2],[5.2,10.2],[6.6,9],[7.4,4]],4,2,true)
    // Il cuscinetto colorato sulla presa: è l'accento dello scarpone.
    rilievo(su(1.035),0,0,9.4,8,9,1.8,2)
    disco(su(.51),3.8,3,8.6,11,3,8)
    disco(su(.51),2.1,1.7,10.6,11.3,4,6)
  }
  // Una campitura sola, a filo dello scafo, nel colore del gambale. n righe
  // la tengono sulla curva: dal bordo della suola sale alla caviglia.
  function campo(segno, campioni, tinta, n, alto=1.1) {
    let prima
    for (const [f,y,Y,fine] of campioni) {
      const r=Array.from({length:n+1},(_,i)=>{
        const z=fine || i===0 || i===n ? -1.6 : alto
        // Le due righe ai bordi stanno strette: lo spigolo resta netto.
        const t=i===0 ? 0 : i===n ? 1 : n<3 ? .5 : .035+.93*(i-1)/(n-2)
        return vertice(appoggio(y+(Y-y)*t,segno*f)(0,0,z),tinta)
      })
      if (prima) {
        const [a,b]=segno>0?[prima,r]:[r,prima]
        for(let i=0;i<n;i++) {
          faccia(a[i],b[i],a[i+1])
          faccia(a[i+1],b[i],b[i+1])
        }
      }
      prima=r
    }
  }
  const FIANCO=[[.50,30,33,1],[.52,30,33.5],[.72,29,40],[.92,29,49],[1.12,28,58],[1.32,28,68],[1.5,28,77],[1.66,29,86],[1.80,31,86],[1.96,35,74],[2.12,38,60],[2.28,40,50],[2.42,41,45],[2.44,41,45,1]]
  // Il ponte fra i due appoggi di gomma è dello stesso getto dello scafo.
  const PONTE=[[1.02,2.5,20.4,1],[1.03,2.5,20.4],[1.3,3,20.4],[1.6,3,20.4],[1.9,3,20.4],[2.2,2.5,20.4],[2.21,2.5,20.4,1]]
  // Linguetta sovrapposta: larga sul collo del piede, si perde sulle dita.
  const LINGUA=[[64.5,.20,-1.6],[66,.24,1.7],[70,.30,2.3],[75,.34,2.6],[84,.38,2.7],[95,.41,2.6],[105,.43,2.3],[112,.43,1.9]]
  {
    const medio=livello>0, uso=(q,k)=>medio?q.filter((_,i)=>k.includes(i)):q
    for(const s of [-1,1]) {
      campo(s,uso(FIANCO,[0,2,4,6,7,9,12]),1,medio?4:7,medio?2.6:1.1)
      campo(s,uso(PONTE,[1,3,5]),0,medio?2:3,medio?2.2:1.3)
    }
    let prima
    for(const [h,a,d] of uso(LINGUA,[0,2,4,5,7])) {
      const p=medio ? [[-a,-1.6],[-a+.05,d],[0,d+.7],[a-.05,d],[a,-1.6]] : [[-a,-1.6],[-a+.025,d*.8],[-a*.72,d],[-a*.3,d+.7],[a*.3,d+.7],[a*.72,d],[a-.025,d*.8],[a,-1.6]]
      const r=p.map(([f,z])=>vertice(appoggio(h,f)(0,0,z),1))
      if(prima) for(let j=1;j<r.length;j++) {
        faccia(prima[j-1],prima[j],r[j-1])
        faccia(prima[j],r[j],r[j-1])
      }
      prima=r
    }
  }
  if(livello) {
    striscia(f=>appoggio(236,f),-2.2,2.2,[[-13,-2],[0,5],[13,-2]],3,6)
    return
  }
  striscia(f=>appoggio(236,f),-2.2,2.2,[[-13,-1],[-12,3.5],[12,3.5],[13,-1]],3,12,true)

  // Contrafforte del calcagno: uno spessore dello stesso scafo.
  striscia(f=>appoggio(47,f),2.62,3.66,[[-9,-2],[-6.5,1.6],[6,1.6],[9,-2]],0,10,true)

  // Spoiler avvolgente, rastremato verso i due fulcri. Il taglio
  // superiore si alza dietro, al centro del polpaccio.
  costa(1,[
    [1.73,145,151,-1],[1.95,147,163,2.8],[2.25,154,184,3.2],[2.6,163,206,3.6],
    [2.91,167,220,4.1],[Math.PI,167,224,4.2],[3.38,167,220,4.1],
    [3.69,163,206,3.6],[4.03,154,184,3.2],[4.33,147,163,2.8],[4.55,145,151,-1]
  ],2)
  striscia(f=>appoggio(183,f),2.65,3.63,[[-5,1.4],[-3,5.4],[3,5.4],[5,1.4]],3,5,true)

  for(const s of [-1,1]) {
    costa(s,[[1.54,128,133,-2],[1.63,126,142,2.4],[1.8,126,143,2.4],[1.9,128,134,-2]],1)
    const p=appoggio(134,s*1.72)
    disco(p,12.5,10,-3,3.8,3,10)
    disco(p,8.7,7.3,3,5.6,4,10)
    disco(p,4.4,3.8,5.4,6,3,6)
  }
}
