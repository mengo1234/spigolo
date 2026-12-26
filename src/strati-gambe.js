// Il cavallo delle tute da festa è rialzato rispetto alla stoffa di partenza.
// Sul pannello interno la stessa traslazione deve valere per il ginocchio.
// Si lavora una volta sola alla cucitura, nelle coordinate del cartamodello.
function sale(a,b,y) {
  const t=Math.max(0,Math.min(1,(y-a)/(b-a)))
  return t*t*(3-2*t)
}

export function raccordaCalzone(x,y,id,w,j) {
  if(y>=.838) {
    // Nelle maglie lontane la decimazione porta qualche peso di tibia
    // fin sulla cintura. Riassegnalo al femore dello stesso lato.
    for(let i=j;i<j+4;i++) {
      if(id[i]>=3&&id[i]<=5) id[i]=2
      if(id[i]>=7&&id[i]<=9) id[i]=6
    }
    return
  }
  const anca=x<0?6:2, opposta=8-anca
  const a=Math.abs(x)
  if(y<.30) {
    // Piede e tibia del gambo corrispondente. Fascia morbida sopra il
    // malleolo, poi la ghetta segue il gambetto senza tirare sulla suola.
    const tibia=Math.round(255*sale(.092,.20,y))
    id[j]=anca+1
    id[j+1]=anca+2
    w[j]=tibia
    w[j+1]=255-tibia
    w[j+2]=w[j+3]=0
    return
  }
  let tibia=0, altra=0, bacino=0, schiena=0
  for(let i=j;i<j+4;i++) {
    if(id[i]===anca+1) tibia+=w[i]
    else if(id[i]===opposta) altra+=w[i]
    else if(id[i]===0) bacino+=w[i]
    else if(id[i]===1) schiena+=w[i]
  }
  // Sulla rotula esterna conserviamo anche il profilo originale.
  // Sul lato rialzato conta la quota finale di ogni punto, zip comprese.
  const g=255*(1-sale(.322,.666,y))
  const originale=sale(.026,.093,a)*sale(.325,.423,y)*(1-sale(.525,.647,y))
  tibia=Math.round(g+(tibia-g)*originale)
  const alto=sale(.775,.838,y)
  schiena=Math.round(schiena*sale(.67,.77,y))
  // L'anca inizia a raccogliere il lembo superiore della coscia. Un
  // raccordo progressivo evita pieghe a dente di sega da seduti.
  const fascia=102*sale(.665,.878,y)
  const ereditato=.08*sale(.655,.763,y)+.92*alto
  bacino=Math.round(fascia+(bacino-fascia)*ereditato)
  // Tra gli assi dei due femori la stoffa si tende in modo graduale.
  // Il peso si distribuisce fra le due cosce fino al centro della cucitura.
  const ponte=.5*(1-sale(0,.092,a))*sale(.60,.722,y)
  altra=Math.round(altra*alto+(1-alto)*ponte*(255-bacino-schiena-tibia))
  id[j]=anca
  id[j+1]=tibia?anca+1:1
  id[j+2]=opposta
  id[j+3]=0
  w[j+1]=tibia+schiena
  w[j+2]=Math.min(altra,255-w[j+1]-bacino)
  w[j+3]=bacino
  w[j]=255-w[j+1]-w[j+2]-bacino
}
