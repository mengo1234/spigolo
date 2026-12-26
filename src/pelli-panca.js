// Sagoma, vello e rovescio della pelle seguono il bordo della seduta.
// Il lato con lo schienale è quello del mobile registrato da edile.js.
import { Vector3 } from 'three'
import { caso, materiali } from './edile.js'

function appoggio(C,p) {
  const e = C.M4.elements
  let distanza = Infinity, dietro = -1, birra = p<.32
  for (const o of C.mobili??[]) {
    if (o.tipo!=='panca') continue
    const x = o.e[12]-e[12], z = o.e[14]-e[14], d = Math.hypot(x,z)
    if (d>=distanza) continue
    distanza = d
    birra = !!o.birra
    // Le panche strette hanno due bordi liberi. Sulle altre il punto
    // di rotazione del mobile è 6 cm più indietro del centro del sedile.
    dietro = birra ? 1 : Math.sign(x*e[8]+z*e[10])||-1
  }
  return {fronte:-dietro,birra}
}

export function pelle(C,m,x,y,z,giro=0,l=.95,p=.42,seme=1) {
  C.entro(x,y,z,giro,()=>{
    const {fronte,birra} = appoggio(C,p)
    const bordo = birra ? .125 : .18, quota = (birra ? .466 : .4725)-y
    const M = materiali(), n = 15
    const tinta = q=>({...m,base:M.B.tessuto,c:m.c.clone().multiplyScalar(q),mosso:.035})
    const toni = [.68,.82,.95,1.08,1.18].map(tinta)
    const pelle = tinta(.55)
    // Dal poggiaschiena all'orlo. L'ultima parte cade oltre la tavola.
    const righe = [-.91,-.76,-.55,-.33,-.1,.15,.37,.59,.79,.96,1.10,1.15]
    const N = righe.length-1, punti = [], fondo = []
    for (let i=0;i<=n;i++) {
      const u = i/n*2-1, a = Math.abs(u), b = .5*l
      const onda = Math.sin(9*u+seme)*.45+.36*Math.cos(21*u+seme)
      punti[i] = []; fondo[i] = []
      for (let j=0;j<=N;j++) {
        const v = righe[j], piega = Math.max(0,v-.94)/.21
        const orlo = Math.max(a**5,Math.abs(v/1.15)**6)
        const r = caso(i*3.1+j*8.15+seme)
        const X = u*b*(1-.09*v*v+.034*orlo*(r-.5))
        const V = v*bordo+onda*(v<0 ? .016 : .009)*v*v
        const Z = fronte*V, caduta = piega*piega*(.75+.28*onda)
        const h = quota-.001-caduta*(birra ? .048 : .075)
        const spessore = .021+.01*Math.abs(u)+.006*(r-.5)-orlo*.011
        // Parte centrale della lana schiacciata. Dietro rimane un
        // bordo basso e irregolare, davanti il lembo mostra anche la pelle.
        fondo[i][j] = [X,h,Z]
        punti[i][j] = [X,h+spessore*(1-.61*piega),Z+fronte*.009*piega]
      }
    }
    const quad = (m,q)=>C.quad(m,...(fronte>0?[q[0],q[3],q[2],q[1]]:q))
    const norma = new Vector3(), lato = new Vector3(), orig = new Vector3()
    const fiocco = (a,b,c,tinta)=>{
      orig.fromArray(a)
      const N = norma.fromArray(b).sub(orig).cross(lato.fromArray(c).sub(orig)).normalize().toArray()
      C.tri(C.foglio(tinta),C.tinta(tinta),a,b,c,N,N,N,[0,0],[.018,0],[.008,.022])
    }
    for (let i=0;i<n;i++) for (let j=0;j<N;j++) {
      const a = punti[i][j], b = punti[i+1][j], c = punti[i+1][j+1], d = punti[i][j+1]
      const e = fondo[i][j], f = fondo[i+1][j], g = fondo[i+1][j+1], h = fondo[i][j+1]
      quad(toni[2],[a,b,c,d])
      quad(pelle,[h,g,f,e])
      if (j===0) quad(toni[1],[a,e,f,b])
      if (j===N-1) quad(toni[0],[c,g,h,d])
      if (i===0) quad(toni[1],[d,h,e,a])
      if (i===n-1) quad(toni[1],[b,f,g,c])
      C.in(1,()=>{
        const s = 71*i+j*4.26+seme*93
        const r = caso(s), r2 = caso(s+2), r3 = caso(s+3)
        const lungo = j>=N-2
        // Fiocchi piegati, più lunghi sul lembo. Il piede è sulla
        // diagonale reale di una delle due facce della pelle.
        const u = .28+.44*r
        // Tre facce anziché sei. La radice segue le due facce della
        // superficie, anche dove il tessuto gira attorno allo spigolo.
        const radice = (x,z)=>a.map((v,k)=>v+(c[k]-v)*Math.min(x,z)+((x>z?b:d)[k]-v)*Math.abs(x-z))
        const p = radice(u,u)
        const punta = [p[0]+(r3-.42)*.031,p[1]+(lungo?-.011:.005)+.009*r2,p[2]+fronte*(.008+.015*r)*(lungo?1:.5)]
        const dx = .165+.093*r2
        const base = [radice(u-dx,u-.2),radice(u+dx,u-.17),radice(u,u+.24)]
        if (fronte>0) base.reverse()
        fiocco(base[0],base[1],punta,toni[1+Math.floor(r*3)])
        fiocco(base[1],base[2],punta,toni[2+Math.floor(r3*3)])
        fiocco(base[2],base[0],punta,toni[1+Math.floor(r2*3)])
      })
    }
  })
}
