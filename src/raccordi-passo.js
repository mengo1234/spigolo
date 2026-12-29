// Il tallone sale, poi la punta si distende prima di ricevere il peso.
// Le due parti del passo si raccordano senza un salto a metà del volo.
const liscio=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function alzaPunta(u,v) {
  const partenza=16+34*Math.max(0,Math.min(1,v-1.5))
  return Math.sin(Math.PI*u)*(partenza-(partenza+10)*liscio(.28,.76,u))
}

// Cambiando seduta le nuove destinazioni sono subito note. Le suole
// percorrono due archi sfalsati, dalla posizione effettiva di ogni piede.
export function cambiaSeduta(c) {
  const prima=c.piedi.map(f=>({x:f.x,y:f.y,z:f.z,g:f.g}))
  // Completa per primo il passo già in volo. Sulla panca una suola
  // rimane a terra finché l'altra ha trovato posto sotto al tavolo.
  const primo=c.piedi[0].t<1?0:c.piedi[1].t<1?1:c.turno
  const durata=c.suPanca && c.carico?.entra ? c.carico.T*.46 : 0
  c.pianta()
  c.seduta=prima.map((p,i)=>{
    const f=c.piedi[i], d=Math.hypot(p.x-f.x,p.y-f.y,p.z-f.z)
    return {p,t:durata ? (i===primo?0:-durata) : -.036*(i===c.turno?0:1),T:durata || .27+.22*Math.min(1,d),h:Math.min(.049,d*.14),
      angolo:Math.atan2(Math.sin(f.g-p.g),Math.cos(f.g-p.g))}
  })
}

export function raccordaPiedi(c,dt) {
  let finito=true
  for(let i=0;i<2;i++) {
    const f=c.piedi[i], a=c.seduta[i], p=a.p
    a.t+=dt
    const u=liscio(0,a.T,a.t)
    f.t=u
    f.x=p.x+(f.x1-p.x)*u
    f.z=p.z+(f.z1-p.z)*u
    f.g=p.g+u*a.angolo
    f.y=p.y+(f.y1-p.y)*u+a.h*4*u*(1-u)
    if(u<1)finito=false
  }
  if(finito)c.seduta=null
}
