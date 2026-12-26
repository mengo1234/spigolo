// La spina a tre vie dei chioschi. Il riferimento è il centro del piede,
// −Z verso l'oste. Le quote dei pezzi torniti sono in millimetri.
import { BoxGeometry } from 'three'
import { materia, pezzo, poni, tornio } from './scultura.js'

export const SPINA = { x: .93, y: 1.052, z: -.05 }
const ACCIAIO = '#c9ced4', BRONZO = '#94703e', OTTONE = '#c79a45', GOMMA = '#242328'
const smalto = ['#7c1a1c','#23365a','#2c4a34']
const su=[0,0,0], versoOste=[-Math.PI/2,0,0], versoBanco=[Math.PI/2,0,0], destra=[0,0,-Math.PI/2]
const fit=(fine,n,min)=>Math.max(min,Math.round(n*fine))
const metallo=ruvido=>({metallo:1,ruvido})
const opaco={ruvido:.62}

// Profilo, bande, asse e centro di presa di Claude. La leva azionata resta a
// 24 × 32 come in bancone.js. Le altre due seguono la densità del chiosco.
export function leva(l=-1,fine=1) {
  const g=tornio([[.004,0],[.0055,.01],[.0055,.03],[.012,.04],[.0155,.07],[.0145,.105],[.008,.122],[.001,.125]],
    {lati:fit(fine,24,12),giri:fit(fine,32,20)})
  return materia(g,(u,v)=>v>.036
    ? v>.062&&v<.09 ? smalto[l+1] : [.82,.8,.74]
    : [.55,.42,.18],{ruvido:.235})
}

export function spinaChiosco(D,S,fine) {
  const {x,y,z}=SPINA
  const nero=S.nome==='abete', corpo=nero ? '#2a2d31' : OTTONE
  const finitura=nero ? {ruvido:.46} : metallo(.32)
  const lucido=metallo(.245), satinato=metallo(.39)
  const grande=fit(fine,44,18), medio=fit(fine,30,12), piccolo=fit(fine,21,10)
  const qui=(a,b,c)=>[x+a*.001,y+b*.001,z+c*.001]
  function gira(a,b,c,rot,n,profilo,col,m) {
    const punti=profilo.map(([r,h])=>[r*.001,h*.001])
    let g=tornio(punti,{lati:n,duro:true})
    // Sui dadi le facce piane devono prendere la luce separatamente.
    if(n===6) {
      g=g.toNonIndexed()
      g.computeVertexNormals()
    }
    D.push(poni(materia(g,col,m),qui(a,b,c),rot))
  }
  // Piede svasato, giunto scuro a contatto del piano e doppio collarino.
  gira(0,0,0,su,grande,[[.5,-1],[62,-1],[65,0],[65,2]],GOMMA,opaco)
  gira(0,0,0,su,grande,[[64,1],[66,3],[66,6],[64,8],[55,10],[51,17],[40,28],[36,35],[35,43],
    [35,52],[34,55],[34,273],[35,276],[35,291],[41,301],[46,314],[46,324],[43,335],[35,347],[22,355],[10,359],[.4,360]],corpo,finitura)
  for(const h of [45,278]) gira(0,h,0,su,grande,[[35,0],[37,1],[37,5],[35,6]],nero ? OTTONE : BRONZO,lucido)
  // Traverso con tappi di ispezione e battute lavorate al tornio.
  gira(0,315,0,destra,medio,[[25,-130],[26,-127],[26,127],[25,130]],corpo,finitura)
  for(const l of [-1,1]) {
    const rot=[0,0,-l*Math.PI/2]
    gira(130*l,315,0,rot,medio,[[26,-8],[29,-7],[29,-4],[28,-3],[28,3],[26,6],[22,8],[19,8],[18,10],[11,13],[.4,14]],corpo,finitura)
    gira(130*l,315,0,rot,medio,[[28,-3],[28.5,-2],[28.5,0],[28,1]],ACCIAIO,satinato)
  }
  for(const l of [-1,0,1]) {
    const a=85*l
    // Lato cliente. Rosetta di ottone con il colore della ceramica.
    const distanza=l===0 ? 44 : 24
    gira(a,315,distanza,versoBanco,medio,[[14,-4],[16,0],[16,4],[14,6],[12,6],[11,4]],OTTONE,lucido)
    gira(a,315,distanza,versoBanco,medio,[[12,3],[12,4],[10,5],[.4,6]],smalto[l+1],{ruvido:.31})
    // Valvola passante, dado, sede della leva e cappellotto frontale.
    gira(a,315,0,versoOste,medio,[[12,19],[15,26],[15,48],[18,51],[18,73],[16,78],[16,94],
      [15,103],[13,109],[9,112],[.5,112]],ACCIAIO,satinato)
    gira(a,315,0,versoOste,6,[[14,31],[21,33],[21,43],[15,45]],nero ? ACCIAIO : OTTONE,satinato)
    gira(a,315,0,versoOste,piccolo,[[15,44],[16,45],[16,48],[15,49]],GOMMA,opaco)
    gira(a,315,0,versoOste,medio,[[16,85],[17,86],[17,92],[16,93]],BRONZO,lucido)
    gira(a,315,0,versoOste,6,[[7,111],[7,114],[6,115],[.3,115]],BRONZO,satinato)
    D.push(poni(materia(new BoxGeometry(.008,.0014,.0005),GOMMA,opaco),qui(a,315,-115),[0,0,.37+.95*l]))
    gira(a,315,-62,su,piccolo,[[12,10],[13,14],[13,17],[11,19],[9,19],[8,17]],OTTONE,satinato)
    gira(a,315,-62,su,piccolo,[[9,16],[9,19],[7,21],[4,21],[3,18]],GOMMA,opaco)
    // L'uscita è in asse con il getto dell'oste. Il labbro è tornito anche
    // all'interno fino al fondo scuro della valvola.
    gira(a,0,-102,su,piccolo,[[6,270],[6,253],[6.5,252],[8,252],[8.5,253],[8.5,273],[9,278],[11,283],
      [11,287],[10,290],[10,296],[14,303],[14,310],[12,315],[.5,315]],ACCIAIO,lucido)
    gira(a,0,-102,su,piccolo,[[.3,270],[6.1,270],[6.1,272]],'#171415',opaco)
    if(l!==-1) D.push(poni(leva(l,fine),qui(a,335,-62),[-.25,0,0]))
  }
  // Vaschetta sul listone posteriore, 0,5 mm sotto il bordo del banco.
  // Fra le barre si vede il fondo del raccogligocce. Un'apertura è centrata
  // sotto ogni rubinetto e il bordo anteriore lascia libero il piede.
  const vasca=(a,b,c,w,h,d,r,col=ACCIAIO,m=satinato)=>{
    const g=r ? pezzo(w*.001,h*.001,d*.001,r*.001) : new BoxGeometry(w*.001,h*.001,d*.001)
    D.push(poni(materia(g,col,m),qui(a,b,c)))
  }
  vasca(0,2,-124,300,5,114,2.1)
  vasca(0,4.7,-124,293,.7,107,0,'#26262a',opaco)
  for(const s of [-1,1]) {
    vasca(0,9,-124+s*55,300,11,4,1.3)
    vasca(148*s,9,-124,4,11,107,1.3)
    vasca(0,8,-124+s*34,294,6,4,0,'#625f5c')
  }
  for(let i=0;i<18;i++) vasca((i-8.5)*17,13,-124,9.5,4,106,0)
}
