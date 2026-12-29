export const sequenze = {
  spinta: t=>({racchette:{rema:t}, v:4, gradi:5}),
  uovo: t=>({raccolto:t*.65, v:31}),
  curve: t=>({spigolo:48*Math.sin(t*7), v:21}),
  pattino: t=>({v:2,gradi:0}),
  salto: t=>({aria:t, vy:4.9-t*9.8, y:4.9*t*(1-t),terreno:()=>0}),
  disteso:t=>({corpo:{sopraS:[-.18,-1,0],sopraD:[.18,-1,0],sottoS:[-.18,-1,.4-t*.8],sottoD:[.18,-1,.4-t*.8]}})
}
export function azione(Anima, posaIdeale, nome, n=60) {
  const a = new Anima()
  a.gioco = true
  return Array.from({length:n+1},(_,i)=>{
    const d = {v:12,spigolo:0,gradi:16,vy:0,...sequenze[nome](i/n)}
    const p = posaIdeale(d.spigolo)
    if(d.corpo) return {...p, braccia:d.corpo}
    const q = a.passo(p,d,1/60)
    return {...q,dondolo:q.dondolo.map(v=>({...v}))}
  })
}
