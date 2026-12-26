// Accessori del casco. Stesso Banco, atlante e materiale del resto dell'oggetto.
import * as THREE from 'three'
const PI = Math.PI
const miscela = (p, q, k) => p.map((a,i) => a + (q[i]-a)*k)
const V = (p) => new THREE.Vector3(...p)
const fuori = ([x,y,z], d) => {const k=1+d/Math.hypot(x,z); return [x*k,y,z*k]}

// La normale del vetro segue la bombatura continua. La media pesata dalle
// facce della triangolazione a raggiera segnava una piega fino al nasello.
export function lucidaLente(g, nt, nr, p) {
  const N = g.attributes.normal, eps = .0005, n = new THREE.Vector3(), verticale = new THREE.Vector3()
  const direzione = (i,a,b,c,d) => {
    verticale.set(d[0]-c[0],d[1]-c[1],d[2]-c[2])
    n.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(verticale).normalize()
    if (n.z > 0) n.negate()
    N.setXYZ(i,n.x,n.y,n.z)
  }
  direzione(0,p(.5,eps),p(0,eps),p(.75,eps),p(.25,eps))
  for (let j=1; j<=nr; j++) for(let i=0; i<nt; i++) {
    const q=(j/nr)**.75, t=i/nt
    direzione(1 + (j-1)*nt+i, p(t-eps,q),p(t+eps,q),p(t,q-eps),p(t,q+eps))
  }
}

// La linea di ventilazione attraversa il fianco della cornice. Si alternano
// traversini pieni e asole aperte con parete rastremata e filtro in fondo.
export function asole(B, P, K, C, r, sotto, nt) {
  const lato = (u,v,incasso=0) => {
    const t = u / nt, [a,s] = K(t,r-incasso)
    const [b,h] = K(t,r*.96-incasso)
    return miscela(P(a,s,1,sotto-.0028),P(b,h,.62),v)
  }
  const inizio = new Set()
  for (let i=-3;i<=3;i++) {
    inizio.add(nt/4-1+3*i)
    if (Math.abs(i)>1) inizio.add(nt*3/4-1+3*i)
  }
  const tratto = (i,n,da,a,d=0) => {
    B.griglia(n,1,(u,v)=>lato(i+n*u,da+(a-da)*v,d),{metri:[n*.005,.008],rovescia:true})
  }
  for (let i=0; i<nt;) {
    if (!inizio.has(i)) {
      let j=i+1
      while(j<nt && !inizio.has(j)) j++
      B.con(C.telaio,'pvc')
      tratto(i,j-i,0,1)
      i=j
      continue
    }
    B.con(C.telaio,'pvc')
    tratto(i,2,0,.19)
    tratto(i,2,.81,1)
    // Bordo superiore, inferiore e fianchi della presa.
    B.con('#363b41','pvc')
    for(const dir of [-1,1]) {
      B.griglia(2,1,(u,v)=>lato(i+1+(2*u-1)*(1-.13*v), .5+dir*(.31-.042*v),.00165*v),{metri:[.01,.002],rovescia:dir>0})
      B.griglia(1,1,(u,v)=>lato(i+1+dir*(1-.13*v), .5+(2*u-1)*(.31-.042*v),.00165*v),{metri:[.005,.002],rovescia:dir<0})
    }
    B.con('#080a0b','tessuto')
    B.griglia(2,1,(u,v)=>lato(i+.13+1.74*u,.232+.536*v,.00165),{metri:[.06,.04],rovescia:true})
    i+=2
  }
}

// Spessore lungo il fianco del vetro, battuta e profilo della guarnizione.
// L'ultima fascia si incastra nella sede della lente anziché coprirla.
export function guarnizione(B, giro, O, C) {
  if (!B.grado || (B.grado===1 && (O.tonde || O.stanghette))) return
  const scuro = O.cuoio ? '#533721' : '#101820'
  if (O.telaio) {
    if (O.stanghette && !O.mezza) return
    const profilo = O.mezza ? [[.0006,1,0],[.0006,1,-.00165]] :
      [[-.0021,1,.00002],[-.002,1,.00072],[-.00158,1,.0014],[-.00128,1,.00115]]
    giro(B.grado===2 ? profilo : [profilo[0],profilo[2]], O.mezza ? '#46506c' : scuro, 'gomma', [.4,.003])
  } else {
    const smusso = [[.0062,1,.0036],[.00665,1,.00324],[.00672,1,.00165],[.0061,1,.0011]]
    giro(B.grado===2 ? smusso : [smusso[0],smusso[2]], '#536276', 'vetro', [.42,.004])
    if (B.grado===2) giro([[.0059,1,.0013],[.0053,1,.0005],[.0042,1,.00025]], C.filo, 'pvc', [.4,.002])
  }
  if (O.stanghette || O.tonde || B.grado<2) return
  // Secondo labbro della schiuma a contatto col viso.
  const w = O.telaio || .006
  giro([[.9*w,.25,0],[1.055*w,.205,0],[1.045*w,.11,0],[.84*w,.07,0]], '#353a40','tessuto',[.48,.018])
}

// Un passante ad asole con la fettuccia ripiegata sopra l'asse centrale.
// Segue la pendenza della fascia, sia sugli occhi che sopra il casco.
export function cursore(B, via, O, C, h) {
  if (B.grado<2) return
  const A=.642, D=.688, q=via(A,0), m=via(D,0)
  const su=V(via(A,1)).sub(V(via(A,-1))).normalize()
  const z=V(m).sub(V(q)).cross(su).normalize()
  if(z.dot(V(m))<0) z.negate()
  const x = su.clone().cross(z).normalize()
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,su,z),'YXZ')
  const W = V(q).distanceTo(V(m)), d = W*.5
  const base=O.cuoio ? '#996937' : '#202630'
  const mat=O.cuoio ? 'zinco' : 'pvc'
  B.qui(fuori(miscela(q,m,.5),.0014),[e.x,e.y,e.z],()=>{
    B.con(base,mat)
    for (const s of [-1,1]) {
      B.scatola([W+.004,.0038,.0054],[0,s*(h+.0023),0],null,.00125)
      B.scatola([.0035,2*h+.005,.005],[s*d,0,0],null,.00115)
    }
    B.scatola([.0026,2*h+.001,.004],[0,0,.0001],null,.0009)
    B.con(C.fascia,'tessuto')
    B.griglia(6,1,(u,v)=>[(2*u-1)*(d-.0013),(2*v-1)*(h-.00045),.0004+.0029*Math.sin(Math.PI*u)],{metri:[.022,2*h]})
    B.con(O.cuoio ? '#d2ab67' : C.filo,'pvc')
    for(const s of [-1,1]) B.scatola([W*.42,.0012,.00138],[0,s*(h+.0023),.0025],null,.0006)
  })
}

// Le due ali della fibbia, il pulsante centrale e il ponticello zigrinato.
export function fermo(B, cuoio) {
  if (B.grado<2) return
  for(const s of [-1,1]) {
    B.con(cuoio ? '#52341e' : '#12171b',cuoio ? 'tessuto' : 'gomma')
    B.scatola([.006,.016,.006],[s*.014,0,-.0002],null,.0012)
    B.con(cuoio ? '#d4a557' : '#454d55',cuoio ? 'zinco' : 'pvc')
    B.scatola([.0025,.018,.0025],[s*.015,0,.0029],null,.0008)
  }
  B.con('#1a1e22','gomma')
  for(let i=-1;i<=1;i++) B.scatola([.0037,.00086,.00072],[.003,i*.0025,.00365],null,0)
}

// Due risvolti cuciti e il lato interno scuro della fascia. I bordi
// condividono la stessa curva del nastro anche dietro la nuca.
export function risvolto(B, via, n, h, cuoio) {
  B.con(cuoio ? '#452311' : '#101215','tessuto')
  const spessore = .0021
  const profilo = [[0,0],[.00085,.00038],[.00085,-.00165],[0,-spessore]]
  for (const w of [-1,1]) {
    const m=B.grado===2 ? 3 : 2
    B.griglia(n,m,(u,v)=>{
      const [dy,e]=profilo[Math.round(v*3)]
      const q=fuori(via(u,w),e)
      q[1]+=w*dy
      return q
    },{metri:[.34,.005],rovescia:w<0})
  }
  B.griglia(n,B.grado===2 ? 3 : 2,(u,v)=>fuori(via(u,1-2*v),-spessore),{metri:[.34,h*2]})
}

// La griglia acustica e le cuciture hanno per appoggio la superficie
// imbottita del paraorecchie, non il raggio esterno del guscio.
export function padiglione(B, giro, l, cuoio) {
  if (!B.grado) return
  const punto = (u,v,d) => fuori(giro(u,v),d)
  const n=B.grado===2 ? 30 : 14
  const filo = cuoio ? '#cc9d60' : '#59616b'
  const anello=(u,v,e)=>{
    const a=2*PI*u
    return punto(.49+.115*v*Math.cos(a),.219+.094*v*Math.sin(a),e)
  }
  B.con(cuoio ? '#391d0c':'#12161a',cuoio ? 'tessuto':'gomma')
  B.griglia(n,3,(u,v)=>{
    const [r,e]=[[.01,.0012],[.76,.00145],[.91,.0036],[1.05,-.00015]][Math.round(v*3)]
    return anello(u,r,e)
  },{giro:true,metri:[.09,.015],rovescia:l>0})
  if (B.grado<2) return
  B.con(cuoio ? '#88532c' : '#383e48','pvc')
  B.griglia(n,2,(u,v)=>anello(u,.8+v*.154,.0024+.00145*Math.sin(v*PI)),{giro:true,metri:[.1,.003],rovescia:l>0})
  for (let k=-2;k<=2;k++) {
    B.con(cuoio ? '#643914' : '#464d55','gomma')
    const m=Math.sqrt(1-(k/3)**2)
    B.griglia(4,2,(u,v)=>punto(.49+.087*m*(2*u-1),.219+k*.021+(v-.5)*.011,.00165+.00046*Math.sin(PI*v)),{metri:[.019,.001]})
  }
  B.con(filo,'corda')
  const cucitura=t=>punto(.50-.387*Math.cos(t*PI),.17+.265*Math.sin(t*PI),.00036)
  for(let i=1;i<37;i++) B.tubo([cucitura(i/38),cucitura((i+.61)/38)],.00052,4,{tappi:false})
  B.con(cuoio ? '#321807' : '#15191f','gomma')
  B.griglia(33,2,(u,v)=>punto(.5-.435*Math.cos(PI*u),.154+.351*Math.sin(PI*u)+(v-.5)*.028,.0001+.00135*Math.sin(PI*v)),{metri:[.22,.004],rovescia:l<0})
}

// Nella calotta la fodera è cucita in settori, con fasce libere fra
// tempie, nuca e guanciali per far circolare l'aria.
export function imbottitura(B,F,C) {
  if(B.grado<2) return
  for (let k=0;k<8;k++) {
    const a=k*PI/4, largo=k%2 ? .348 : .383
    B.con(k%2===0 ? C.fodera : '#161a21','tessuto')
    B.griglia(8,6,(u,v)=>{
      const t=a+(u-.5)*2*largo
      const g=Math.atan2(Math.sin(t),Math.cos(t))
      const morbido=Math.sin(PI*u)**.5*Math.sin(PI*v)**.5
      const s=.26+(F.fondo(g)-.35)*v
      return F.punto(g,s,-.0121-.0078*morbido-F.T.onda(g,s))
    },{metri:[.11,.22],rovescia:true})
  }
}

export function molletta(B,L,C,cuoio) {
  if(B.grado<2) return
  // Due appoggi in gomma, un'unghia per sollevare la linguetta e un rivetto.
  B.con(cuoio ? '#3d2012':'#171c24',cuoio?'tessuto':'gomma')
  for(const s of [-1,1]) {
    const p=L(.002,.0062)
    B.qui(p,[],()=>{
      B.scatola([.0064,.044,.0042],[s*.0085,.002,-.0001],[.01,s*.129,s*.077],.0019)
    })
  }
  const p=L(-.029,.007)
  B.qui(p,[],()=>{
    B.con(cuoio ? '#482613':'#141a20','pvc')
    B.scatola([.017,.014,.0054],[0,-.006,-.002],[-.26,0,0],.0023)
    B.con(cuoio ? '#c59852':C.riga,cuoio?'zinco':'pvc')
    B.scatola([.012,.003,.0032],[0,-.011,.0006],[-.26,0,0],.0011)
    B.con('#858d94','zinco')
    B.tornio([[0,.0044],[.0024,.0042],[.0032,.0027]],12,[],[PI/2,0,0])
  })
}

// Le lamelle rimangono nel condotto, 3–7 mm sotto la vernice. La presa
// vera arriva alla calotta interna tra una lamella e la successiva.
export function deflettori(B,F,p,n) {
  if (B.grado<2) return
  const [,,lungo] = F.T.prese[n%F.T.prese.length]
  if (lungo<.015) return
  const via = (t,e) => F.punto(...p(t,.98), e)
  B.con('#32383d','pvc')
  for (const t of lungo>.022 ? [.169,.25,.331] : [.19,.31]) {
    const bordo=(u,a,d)=>miscela(via(a,d),via(1-a,d),u)
    B.griglia(2,2,(u,v)=>{
      if(v===0) return bordo(u,t-.005,-.0032)
      if(v===.5) return bordo(u,t+.004,-.0034)
      return bordo(u,t+.026,-.008)
    },{metri:[.016,.005]})
  }
}

// Comando della ventilazione. Il guscio resta continuo sotto alla guida.
// L'incavo, il cursore e le tre coste seguono la curvatura della sommità.
export function ventilazione(B,F,C) {
  if (!B.grado || !['monte','bosco','visiera','soccorso'].includes(F.tipo)) return
  const altezza=F.tipo==='bosco' ? .0038 : .0031
  const punto=(x,y,d)=>F.punto(...F.vicino(0,.35,x,y),d)
  const sagoma=(u,v)=>{
    const a=2*PI*u, schiaccia=q=>Math.sign(q)*Math.abs(q)**.55
    const [r,d]=[[1,-.0009],[.97,.0012],[.86,.0016],[.76,.0007],[.02,.00065]][Math.round(v*4)]
    return punto(.023*r*schiaccia(Math.cos(a)),.0135*r*schiaccia(Math.sin(a)),d)
  }
  B.con('#171b21','gomma')
  B.griglia(B.tondo(20),4,sagoma,{giro:true,metri:[.12,.018]})
  B.con('#424b53','pvc')
  B.griglia(B.grado===2 ? 7 : 5,B.grado===2 ? 4 : 2,(u,v)=>{
    const w=2*v-1, d=altezza*(.38+.62*Math.sin(Math.PI*u)**.45)*(1-.59*w*w)
    return punto(.025*(u-.5)+.004,.0105*w,d)
  },{metri:[.025,.022]})
  if (B.grado===2) for(const i of [-1,0,1]) {
    B.con(i===1 ? C.riga : '#222931','pvc')
    B.griglia(5,2,(u,v)=>{
      const w=2*u-1
      return punto(.003+i*.005+.0009*(v*2-1),.008*w,altezza*(.87-.42*w*w)+.00155*Math.sin(PI*v))
    },{metri:[.016,.002]})
  }
}

// Sede della cerniera sulla montatura. La fascetta attraversa la boccola.
// La parte colorata resta visibile anche quando la lente è sul casco.
export function cerniera(B,C,O,h,l) {
  if(B.grado<2 || O.cuoio) return
  B.con(C.telaio,'pvc')
  B.scatola([.0084,h*1.67,.008],[l*.009,0,.0013],null,.0022)
  B.con('#141920','gomma')
  B.scatola([.0056,h*1.40,.0023],[l*.009,0,.0056],null,.0011)
  B.con(C.filo,'pvc')
  B.scatola([.0032,h*.75,.0022],[l*.009,0,.0063],null,.001)
}

export function bordoVisiera(B,f,n) {
  if(B.grado<2) return
  B.con('#25303d','gomma')
  for(const lato of [0,1]) {
    const s=lato===0 ? 1 : -1
    B.griglia(n,2,(u,v)=>f(u,lato+s*.027*v,-.002+.0032*Math.sin(Math.PI*v)),{metri:[.38,.004],rovescia:!!lato})
  }
  for(const l of [-1,1]) {
    const p=f(l<0 ? .03 : .97,.45,.002)
    B.qui(p,[0,l*(PI/2-.15),0],()=>{
      B.con('#17191d','gomma')
      B.tornio([[0,-.001],[.0165,-.001],[.017,-.003],[.014,-.011]],16,[],[PI/2,0,0])
      B.con('#8c959e','zinco')
      B.tornio([[0,.0088],[.0042,.0088],[.0053,.0075],[.0053,.006]],12,[],[PI/2,0,0])
      B.con('#141820','gomma')
      B.scatola([.0064,.00145,.00059],[0,0,.00893],[0,0,.68],0)
    })
  }
}
