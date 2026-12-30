// Sagoma del ricamo di Spigolo. Nella stessa scala del disegno sul foglio.
// La stampa ha un raccordo di 26 px, anche la pezza deve finire sul bordo
// del filo. Un rettangolo negli angoli lascerebbe visibile l'area vuota.
const W=192, H=128, R=26
function pezza(u,v) {
  const x=(u-.5)*W, y=(v-.5)*H
  const dx=Math.abs(x)-(W/2-R), dy=Math.abs(y)-(H/2-R)
  if (dx<=0 || dy<=0) return [u,v]
  const k=Math.max(dx,dy)/Math.hypot(dx,dy)
  return [u-(1-k)*Math.sign(x)*dx/W,v-(1-k)*Math.sign(y)*dy/H]
}

export function ricamo(B,C,d,z,su) {
  const nx=d?12:16, ny=d?8:12
  const punto=(u,v,e)=>{
    const [x,y]=pezza(u,v)
    return su((x-.5)*.58,.62+(y-.5)*.34,e)
  }
  // Il bordo è preso sotto il cordoncino. La pezza si gonfia appena
  // al centro e segue la curvatura dei due pannelli davanti.
  B.con('#ffffff','corda',0,{tre:[C.terzo,C.secondo,C.secondo]})
  B.griglia(nx,ny,(u,v)=>punto(u,v,.0011+.001*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)),{
    zona:z, stampa:(u,v)=>{const [x,y]=pezza(u,v);return [1-x,1-y]},
    metri:[.06,.04]
  })
  // Un vertice del cordoncino per ogni vertice del bordo, anche sui
  // raccordi. Niente tratti che tagliano l'angolo del distintivo.
  const orlo=[]
  for(let i=0;i<nx;i++)orlo.push(punto(i/nx,0,.00078))
  for(let i=0;i<ny;i++)orlo.push(punto(1,i/ny,.00078))
  for(let i=nx;i>0;i--)orlo.push(punto(i/nx,1,.00078))
  for(let i=ny;i>0;i--)orlo.push(punto(0,i/ny,.00078))
  B.con(C.terzo,'corda')
  B.tubo([...orlo,orlo[0]],.00124,5,{tappi:false})
}

// Centro della cucitura sulla superficie dei triangoli di Banco.griglia.
// I due triangoli di una cella condividono la diagonale (0,0)–(1,1).
function campiona(B,base,nx,x,y) {
  const j=Math.floor(y), b=y-j, passo=nx+1
  const i=Math.floor(x), a=x-i
  const o=3*(base+j*passo+i), p=o+3*(passo+1), q=o+3*(b>a?passo:1)
  const punto=[0,0,0]
  for(let k=0;k<3;k++)punto[k]=B.P[o+k]*(1-Math.max(a,b))+B.P[p+k]*Math.min(a,b)+B.P[q+k]*Math.abs(a-b)
  return punto
}
export function impuntura(B, base, nx, ny, v, n) {
  const ago=u=>{
    const punto=campiona(B,base,nx,(.034+.932*u)*nx,v*ny)
    punto[1]+=.00014
    return punto
  }
  // I punti hanno passo costante lungo l'arco, anche dove il tessuto
  // scende verso la tempia e i segmenti della griglia sono più lunghi.
  const m=nx*3, s=[0]
  let a=ago(0)
  for(let i=1;i<=m;i++){
    const p=ago(i/m)
    s.push(s.at(-1)+Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]))
    a=p
  }
  let k=1
  function punto(i) {
    const d=s[m]*i/n
    while(k<m&&s[k]<d)k++
    return ago((k-1+(d-s[k-1])/(s[k]-s[k-1]))/m)
  }
  for(let i=0;i<n;i++)B.tubo([punto(i+.14),punto(i+.82)],.00039,3,{tappi:false})
}

// A media distanza rimane una fila di punti nella parte più larga di
// ciascuno spicchio. Si cuce sulle facce reali accanto al solco.
export function spicchi(B, base, nx, ny) {
  for (let k=0;k<6;k++) {
    const x=(k+.5)*nx/6+.30
    for(let i=ny-7;i<ny-1;i++) {
      const ago=b=>{
        const punto=campiona(B,base,nx,x,i+b)
        const r=Math.hypot(...punto)
        return punto.map(a=>a+.00015*a/r)
      }
      B.tubo([ago(.1),ago(.67)],.00039,3,{tappi:false})
    }
  }
}
