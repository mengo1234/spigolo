// Accessori per la forma di scarpe-gente, nello stesso sistema di anelli
// dello scafo. Quote, spessori e larghezze in mm. Gli angoli vanno dal lato
// interno al lato esterno dello scarpone. Vale anche per il piede specchiato.
const LEVE = [[74,16,-1.05,1.02,3],[95,17,-1.15,1.07,2],[165,20,-1.55,1.20,0],[210,21,-1.55,1.20,0]]

// V vale uno a scafo libero. Il bordo scuro sotto la chiusura resta
// attaccato al gambale anche quando la caviglia flette.
export function ombraLeve(y,f) {
  let k=0
  for (const [h,w,a,b,i] of LEVE) {
    const d=Math.abs(y-h-i*(f-a)/(b-a))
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
    const su=f=>appoggio(h+inclina*(f-a)/(b-a),f)
    const w=largh/2
    if(livello) {
      // La luce fra i due bracci della leva, il ritorno della staffa
      // e il dente restano distinti anche sulla figura media.
      const base=[[-w,-2],[-w+2,4.4],[w-2,4.4],[w,-2]]
      if(h>140){
        striscia(su,a,b,base,2,4)
        rilievo(su(.62),0,0,-1.5,31,13,9,4)
      } else {
        striscia(su,a,-.12,base,2,2,true)
        striscia(su,.22,b+.03,base,2,2,true)
        for(const v of [-4.6,4.6])
          striscia(su,-.36,.41,[[v-1.6,7.5],[v+1.6,7.5]],4,3)
        rilievo(su(-.36),0,0,3.8,4,14,4.5,4)
        striscia(su,.36,.91,[[-7,3.4],[-6,10],[-2.8,11]],4,2)
        striscia(su,.36,.91,[[2.8,11],[6,10],[7,3.4]],4,2)
        rilievo(su(.39),0,0,3.8,10,14,7.5,4)
        rilievo(su(.92),0,0,3.8,14,16,9,4)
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

    // Due basi distinte. Sul tratto centrale la staffa passa in aria
    // sopra il lembo dello scafo, fra i denti e il fulcro della leva.
    for(const [da,fine] of [[-1.08,-.13],[.23,b+.04]])
      striscia(su,da,fine,[[-w,-2],[-w+1,3],[-w+3,4.6],[w-3,4.6],[w-1,3],[w,-2]],2,6,true)
    striscia(su,-.88,-.15,[[-6,3],[-5,5.3],[5,5.3],[6,3]],3,4,true)
    for (let k=0;k<4;k++) rilievo(su(-.79+.16*k),0,0,4.7,3.2,11,2.9,4)
    for (const v of [-4.6,4.6])
      striscia(su,-.36,.435,[[v-1.1,5.75],[v-1.1,7.9],[v+1.1,7.9],[v+1.1,5.75],[v-1.1,5.75]],4,5)
    rilievo(su(-.36),0,0,5.1,3,11.8,3.1,4)
    rilievo(su(.39),0,0,3.9,14,15,4.5,3)

    // Leva a forcella con luce passante e labbro da sollevare col guanto.
    // Due longheroni che si allargano e risalgono verso la presa.
    for(const s of [-1,1]) {
      const bordo=f=>{
        const t=(f-.36)/.56, p=su(f)
        return (u,v,z)=>p(u,v+s*(4.2+1.4*t),z+2.6*t*t-2.2*t)
      }
      striscia(bordo,.36,.92,[[-2,6],[-1.85,10],[-1.2,11.4],[1.2,11.4],[2,9.5],[2,6]],4,4,true)
    }
    striscia(su,.315,.46,[[-7,6],[-6.3,11],[6.3,11],[7,6]],4,2,true)
    striscia(su,.84,b,[[-8,6],[-7,11.5],[-5.5,12.7],[5.5,12.7],[7,11.5],[8,6]],4,2,true)
    for(const t of [.86,.91,.96]) rilievo(su(t),0,0,12,2,11,1.6,3)
    disco(su(.393),3.8,3,10,12.4,3,8)
    disco(su(.393),2.1,1.7,12,12.7,4,6)
  }
  if(livello) {
    striscia(f=>appoggio(236,f),-2.2,2.2,[[-13,-2],[0,5],[13,-2]],3,6)
    // Profilo a V della nervatura con l'occhiello sul fulcro.
    for(const s of [-1,1]) {
      if(s>0) {
        costa(s,[[.61,35,45,-1],[.96,32,49,5.4],[1.22,34,52,5.4],
          [1.45,47,83,5.4],[1.71,63,110,5],[1.97,52,83,5],
          [2.28,38,64,5],[2.60,38,49,-1]],1)
        striscia(f=>appoggio(43,f),1.46,2.14,[[-9,-2],[2,4.6],[10,-2]],3,3)
      } else {
        costa(s,[[.73,34,47,6],[1.28,33,64,6],[1.71,64,112,6],
          [2.1,42,76,6],[2.58,37,48,6]],1,-1.8,true)
      }
      const p=appoggio(87,s*1.704)
      disco(p,11,8.5,1,7.8,4,s>0?8:6)
      if(s>0)rilievo(p,0,0,7,8,8,2,3)
    }
    striscia(f=>appoggio(41,f),-.71,.71,[[-5,-2],[0,3.8],[5,-1]],3,4)
    let prima
    for(const h of [51,65,79,94,108]) {
      const r=[[-.29,-1.8],[-.04,5],[.21,-1.8]].map(([f,z])=>vertice(appoggio(h,f)(0,0,z),1))
      if(prima)for(let i=0;i<2;i++) {
        faccia(prima[i],prima[i+1],r[i])
        faccia(prima[i+1],r[i+1],r[i])
      }
      prima=r
    }
    return
  }
  striscia(f=>appoggio(236,f),-2.2,2.2,[[-13,-1],[-12,3.5],[12,3.5],[13,-1]],3,12,true)

  // Risvolto di gomma sul puntale e contrafforte dietro al tallone.
  striscia(f=>appoggio(41,f),-.71,.71,[[-5,-2],[-4,1.4],[2,2.2],[5,-1]],3,10,true)
  striscia(f=>appoggio(44,f),2.45,3.83,[[-8,-2],[-5,2.4],[4,2.4],[7,-2]],3,10,true)

  // Patta continua fra le due staffe. Il bordo libero è più spesso
  // della radice e gira verso l’esterno risalendo sul collo del piede.
  let lembo
  for (const [h,a,b,d] of [
    [50,-.22,.04,-1.5],[57,-.27,.09,2.1],[66,-.3,.12,3.8],[75,-.29,.15,4.2],
    [81,-.23,.19,4.5],[88,-.2,.22,4.6],[95,-.2,.24,4.1],[102,-.25,.25,3],
    [108,-.27,.24,1.9],[110,-.25,.21,-2]
  ]) {
    const r=[[a,-1.8],[a+.09,d*.75],[b-.11,d],[b-.045,d+.3],[b,-1.4]].map(
      ([f,z])=>vertice(appoggio(h,f)(0,0,z),1))
    if (lembo) for(let j=1;j<r.length;j++) {
      faccia(lembo[j-1],lembo[j],r[j-1])
      faccia(lembo[j],r[j],r[j-1])
    }
    lembo=r
  }

  // Spoiler avvolgente, rastremato verso i due fulcri. Il taglio
  // superiore si alza dietro, al centro del polpaccio.
  costa(1,[
    [1.73,145,151,-1],[1.95,147,163,2.8],[2.25,154,184,3.2],[2.6,163,206,3.6],
    [2.91,167,220,4.1],[Math.PI,167,224,4.2],[3.38,167,220,4.1],
    [3.69,163,206,3.6],[4.03,154,184,3.2],[4.33,147,163,2.8],[4.55,145,151,-1]
  ],2)
  striscia(f=>appoggio(183,f),2.65,3.63,[[-5,1.4],[-3,5.4],[3,5.4],[5,1.4]],3,5,true)

  for(const s of [-1,1]) {
    costa(s,[
      [.53,37,44,-.7],[.66,35,43,2.4],[.88,33,45,3.8],[1.08,33,47,4],
      [1.24,36,53,4],[1.36,42,63,4.2],[1.48,51,78,4.5],[1.57,59,94,5],
      [1.65,66,103,5],[1.76,69,104,4.9],[1.85,65,99,4],[1.98,57,79,4],
      [2.13,48,67,4],[2.28,41,58,4],[2.45,39,54,3.4],[2.57,40,52,-1]
    ],1)
    costa(s,[
      [1.11,31,37,-.7],[1.34,32,41,2],[1.51,33,49,3],[1.7,36,54,3.2],
      [1.89,36,52,3.1],[2.1,34,44,2.8],[2.33,33,38,-1]
    ],3)
    const asse=appoggio(87,s*1.704)
    disco(asse,13,10.8,1,7.1,3,10)
    disco(asse,9.3,7.5,6.6,9,4,10)
    disco(asse,4.4,3.5,8.6,9.4,3,6)
    if(s>0) {
      costa(s,[[.83,37,42,2],[1.04,37,42,5],[1.22,40,46,5.3],[1.37,47,54,5.3],[1.47,56,63,2]],2,1.8)
      for (const f of [1.59,1.69,1.79]) rilievo(appoggio(44,f),0,0,2.8,5.6,9,1.9,4)
    }
    // Tacche della gomma vicino alla neve, libere le superfici di
    // serraggio a punta e tacco.
    for(const f of s>0?[.84,1,1.15,1.3,1.45,2.18,2.34,2.50]:[1,1.3,2.18,2.5])
      rilievo(appoggio(16,s*f),0,-5,-.4,12,16,2.4,3)

    costa(s,[[1.54,107,117,-2],[1.63,94,136,3],[1.77,94,138,3],[1.9,113,124,-2]],1)
    const p=appoggio(134,s*1.72)
    disco(p,12.5,10,-3,3.8,3,10)
    disco(p,8.7,7.3,3,5.6,4,10)
    disco(p,4.4,3.8,5.4,6,3,6)
  }
}
