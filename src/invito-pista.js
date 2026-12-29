// Pulsante e comando Parla usano lo stesso destinatario. Anche se cambia
// mentre il dito è abbassato, la conferma non passa alla persona successiva.
export function destinatario(H) {
  const d=H.d, F=H.sfide, I=H.incontri, S=H.S
  if(!H.attivo || H.dialogo || H.storia.ora || d.aria || d.caduta || d.scena ||
     S?.fase==='pausa' || S?.giro?.salita || S?.giro?.mezzo || S?.R?.extra?.giochi?.percorsi?.attiva) return null
  if(F?.fase==='invita' || F?.fase==='arriva') return F.vicinoC(23) ? F.C : null
  if(F?.fase==='corre'||F?.fase==='chiama')return null
  const U=I.urto
  if(U && U.t>=2.2 && Math.hypot(U.n.x-d.x,U.n.z-d.z)<16)return U.n
  const g=H.vicino(15)
  if(g)return g.C
  const p=H.presente?.(9)
  if(p)return p.C
  if(I.q && Math.hypot(I.C.x-d.x,I.C.z-d.z)<14)return I.C
  return I.sentito ? I.fermoVicino(9) : null
}

export function invita(H,chi) {
  if(!chi || chi!==destinatario(H))return false
  const I=H.incontri
  if(chi===H.sfide?.C)return H.sfide.comando('parla')
  if(chi===I.urto?.n)return I.chiarisci()
  const g=H.vicino(15)
  if(chi===g?.C)return H.proponi(g)
  if(H.presente && chi===H.presente(9)?.C)return H.salutaPresenza()
  if(chi===I.C)return I.parla(I.q.tipo)
  I.chiama(chi)
  return true
}

export function pulsanteInvito(P,camera,v) {
  const H=P.H,C=destinatario(H)
  let b=P.parlaQui
  if(C) {
    v.set(C.x,H.quota(C.x,C.z)+(C.fa==='seduto'?1.5:2.08),C.z).project(camera)
    if(v.z>=-1 && v.z<=1 && Math.abs(v.x)<1.02 && v.y>-.98 && v.y<1.38) {
      if(!b) {
        b=P.parlaQui=document.createElement('button')
        b.type='button'; b.id='parlaQui'
        b.style.cssText='position:fixed;z-index:15;transform:translate(-50%,-100%);pointer-events:auto;touch-action:manipulation;white-space:nowrap;min-height:44px;background:#102239ed;color:white;border:1px solid #ffffff85;border-radius:22px;padding:8px 15px;font:700 15px Barlow,sans-serif;box-shadow:0 3px 14px #0005'
        b.onpointerdown=e=>{e.stopPropagation();b.premuto=b.chi}
        b.onclick=e=>{
          e.stopPropagation()
          if((!e.detail || b.premuto===b.chi) && H.S?.fase==='scia' && invita(H,b.chi)) b.hidden=true
          b.premuto=null
        }
        document.getElementById('sci').append(b)
      }
      const tipo=document.body.dataset.leva
      const tasto=tipo==='xbox'?' · Y':tipo==='ps'?' · △':tipo==='tasti'?' · Q':''
      const testo=(C===H.sfide?.C?'Accetta sfida':C===H.incontri.urto?.n?'Chiarisci':C===H.incontri.C && H.incontri.q?.tipo==='sfida'?'Parla di gara':'Parla')+tasto
      if(b.textContent!==testo)b.textContent=testo
      b.chi=C
      b.style.left='clamp(82px,'+((1+v.x)*50).toFixed(2)+'vw,100vw - 82px)'
      b.style.top='clamp(76px,'+((1-v.y)*50).toFixed(2)+'vh,100vh - 82px)'
      b.hidden=false
      return
    }
  }
  if(b && !b.hidden){b.hidden=true;b.chi=null;b.premuto=null}
}
