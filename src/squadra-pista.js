// Un solo aggiornamento di squadra per tutti, cinque volte al secondo.
// La visibilità è quella di Inseguimento. Dopo la perdita di contatto
// si usa soltanto il punto dell'ultima segnalazione.
export function squadra(C) {
  if (C.stato===C.ordine && C.t<C.prossimoOrdine) return
  const cambio=C.stato!==C.ordine
  C.ordine=C.stato;C.prossimoOrdine=C.t+.2
  const liberi=C.unita.filter(u=>!u.via&&!u.terra&&!u.finito&&!u.varco)
  const aria=liberi.find(u=>u.tipo==='eli')
  const terra=liberi.filter(u=>u.tipo!=='eli')
  const visto=!!aria?.vede
  if (aria) aria.ruolo=visto?'osserva':'sorvola'
  for(const u of C.unita) if(!liberi.includes(u)) {
    u.ruolo=u.varco?'sgombera':null
    u.carica=0;u.mira=0;u.radioFino=0
  }
  if (!terra.length) return
  const q=C.ultimo
  const costo=u=>Math.hypot(u.x-q.x,u.z-q.z)+(u.vede?0:8)+(u.tipo==='moto'?6:0)-(u===C.primo?6:0)
  let primo=terra.find(u=>u.carica>0)
  if(!primo) primo=terra.reduce((a,b)=>costo(a)<=costo(b)?a:b)
  if(cambio || (C.primo!==primo && C.t>(C.prossimaRadio??0))){
    const voce=terra.find(u=>u!==primo && u.tipo==='sci' && u.v<6 && !u.mira)
    if(voce){ voce.radioFino=C.t+.87; C.prossimaRadio=C.t+4 }
  }
  C.primo=primo
  let fianco=0
  for(const [i,u] of terra.entries()) {
    if(cambio || u.numero!==terra.length){u.meta=null;u.numero=terra.length}
    u.settore=i*2*Math.PI/terra.length
    if(C.stato!=='insegue'){u.ruolo='cerca';u.carica=0;continue}
    if(u===primo){u.ruolo='segue';u.scarto=0;continue}
    // La moto resta sul margine, chi è sugli sci sfila a lato.
    u.ruolo=u.tipo==='moto'?'staffetta':u.taglia?'anticipa':'fianco'
    const k=fianco++
    u.scarto=(k%2?1:-1)*(3.6+Math.floor(k/2)*2.8+(u.tipo==='moto'?2:0))
    u.anticipo=visto && !u.vede ? 1.15 : 0
  }
}

export function passaggioLibero(C,u,d) {
  const x=d.x-u.x,z=d.z-u.z,l=x*x+z*z
  if(!l)return false
  for(const q of C.unita) {
    if(q===u || q.tipo==='eli' || q.finito)continue
    const a=q.x-u.x,b=q.z-u.z,t=(a*x+b*z)/l
    if(t>0 && t<1 && (a-x*t)**2+(b-z*t)**2<(q.tipo==='moto'?2.25:.81))return false
  }
  return true
}
