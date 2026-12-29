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

// Raccordo proposto per sartoria.cursore, senza cambiare il numero
// di facce né spostare gli indici dei pannelli precalcolati.
export function cursoreTecnico(E, verso, gr, scatola) {
  if (!E?.fine) return
  const { me:q, lato } = E.fine
  const [x,y,z] = q.n, [a,b,c] = lato
  const asse = [y*c-z*b,z*a-x*c,x*b-y*a]
  const segno = asse[1]*verso>0 ? 1 : -1
  const inv = segno/(Math.hypot(...asse)||1)
  const su = asse.map(v=>v*inv)
  // Il ponte entra nel corpo metallico, la presa copre il ponte.
  // La classe 2 rende opaca la presa, come le linguette dei polsi.
  scatola(q,su,lato,[.009*gr,.013*gr,.004],[0,.003*gr,.0035],1)
  scatola(q,su,lato,[.004*gr,.018*gr,.002],[0,-.010*gr,.0055],1)
  scatola(q,su,lato,[.010*gr,.017*gr,.003],[0,-.024*gr,.0058],2)
}
