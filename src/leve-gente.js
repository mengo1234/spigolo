// Accessori per la forma di scarpe-gente, nello stesso sistema di anelli
// dello scafo. Quote, spessori e larghezze in mm. Gli angoli vanno dal lato
// interno al lato esterno dello scarpone. Vale anche per il piede specchiato.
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

  // Su punta e collo del piede le due leve si aprono verso l'esterno.
  // Il filo piegato a U va dal perno al terzo dente. Le altre due chiusure,
  // quasi sempre sotto alla ghetta, hanno lo stesso profilo con meno parti.
  for (const [h,largh,a,b,inclina] of [[74,16,-1.05,1.02,3],[95,17,-1.15,1.07,2],[165,20,-1.55,1.20,0],[210,21,-1.55,1.20,0]]) {
    const su=f=>appoggio(h+inclina*(f-a)/(b-a),f)
    const w=largh/2, basso=h<140
    striscia(su,a,b,livello
      ? [[-w,-1.5],[-w+2,4.2],[w-2,4.2],[w,-1.5]]
      : [[-w,-1.8],[-w+.7,3],[-w+2,4.2],[w-2,4.2],[w-.7,3],[w,-1.8]],2,livello?5:14,true)
    if (livello) {
      striscia(su,.31,.89,[[-6,3],[-5,7],[5,7],[6,3]],4,2,true)
      continue
    }
    striscia(su,-.75,-.09,[[-6,3],[-5,5],[5,5],[6,3]],3,5,true)
    for (let k=0;k<4;k++) rilievo(su(-.675+.16*k),0,0,4.7,2.7,10,1.8,4)
    for (const v of [-4.6,4.6])
      striscia(su,-.305,.37,[[v-1,4],[v-.85,7],[v+.85,7],[v+1,4]],4,basso?6:4)
    rilievo(su(-.30),0,0,5.1,2.5,11,2.5,4)
    rilievo(su(.375),0,0,3.8,9,14,4.2,3)
    striscia(su,.32,b-.075,[[-6,3.7],[-5.6,8],[-4.5,9.3],[4.5,9.3],[5.6,8],[6,3.7]],4,basso?6:4,true)
    if (basso) {
      striscia(su,.49,b-.15,[[-3,8.5],[-2,10.2],[2,10.2],[3,8.5]],3,4,true)
      rilievo(su(.38),0,0,9,3.4,8,1.1,2)
    }
  }
  striscia(f=>appoggio(236,f),-2.2,2.2,[[-13,-1],[-12,3.5],[12,3.5],[13,-1]],3,livello?8:24,true)
  if (livello) return

  // Risvolto di gomma sul puntale e contrafforte dietro al tallone.
  striscia(f=>appoggio(41,f),-.71,.71,[[-5,-2],[-4,1.4],[2,2.2],[5,-1]],3,12,true)
  striscia(f=>appoggio(44,f),2.45,3.83,[[-8,-2],[-5,2.4],[4,2.4],[7,-2]],3,12,true)

  // Snodo sul fianco. Due rondelle concentriche e impronta incassata.
  for (const s of [-1,1]) {
    const p=appoggio(134,s*1.72)
    function disco(r,R,h,H,col,k) {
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
    disco(12.5,10,-3,3.8,3,14)
    disco(8.7,7.3,3,5.6,4,14)
    disco(4.4,3.8,5.4,6,3,6)
  }
}
