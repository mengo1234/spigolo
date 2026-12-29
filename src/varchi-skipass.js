// Accessi di valle. Asse +z verso la coda, −z verso il tappeto.
// I ferri statici vengono fusi dal cantiere con quelli della stazione.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { asta, gomiti, largoPosto } from './veicoli.js'
import { qualita } from './qualita.js'

const PI = Math.PI
const lastra = (w,h,d,r=0) => r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d)
const perno = (r,h,n=8) => new THREE.CylinderGeometry(r,r,h,n)
const fine = () => qualita.nome==='alta' || qualita.nome==='ultra'
const tinta = (k,c) => ({ k,c })
const azzurro = tinta('lucidoD',0x399be3), conferma = tinta('lucidoD',0x45e997)
const schermo = tinta('lucidoD',0x0d2937), gomma = tinta('opacoD',0x19202a)
const azzurroScuro = tinta('lucidoD',0x1f62b0)
const ottone = tinta('lucidoD',0xf3b91a), inox = tinta('metalloD',0xb7c1ca)

// Display nella propria cornice con un vetro incassato e parasole.
// La testa mantiene l'angolo del lettore originale delle seggiovie.
function lettore(C,x,y,z,cabina) {
  const inclinazione = cabina ? .10 : .38, co = Math.cos(inclinazione), si = Math.sin(inclinazione)
  const p = (g,u,v,d) => [g,x+u,y+co*v+si*d,z-si*v+co*d,-inclinazione]
  const w = cabina ? .184 : .146, h = cabina ? .37 : .27, a = w-.037
  const ferro = [], bordo = [], scuro = [], blu = []
  C.minuto([p(lastra(w,h,.245,.031),0,0,0)],cabina ? C.dentro(C.pannello2) : C.antracite,true)
  const centro = cabina ? .071 : 0, alto = cabina ? .168 : .19
  bordo.push(p(lastra(a+.021,alto+.025,.018,.008),0,centro,.124))
  scuro.push(p(lastra(a,alto,.005),0,centro,.134))
  ferro.push(p(lastra(w+.006,.009,.056),0,centro+alto/2+.011,.133))
  const verde = [p(lastra(a-.018,.014,.004),0,centro+alto/2-.022,.138)]
  const bianco = []
  if (cabina) {
    // Bocchetta gialla e talloncino sul frontale, come nell'imbarco coperto.
    C.minuto([p(lastra(.147,.073,.028,.012),0,-.106,.13)],ottone)
    bordo.push(p(lastra(.118,.019,.005),0,-.104,.146))
    ferro.push(p(lastra(.118,.006,.02),0,-.117,.151))
    for (let k=0;k<3;k++) blu.push(p(lastra(.099-.017*k,.005,.003),-.007,.096-.014*k,.138))
    bianco.push(p(lastra(.061,.026,.004),-.026,.037,.138))
  } else {
    // Anello di lettura, tessera e tracce del passaggio radio.
    blu.push(p(new THREE.TorusGeometry(.036,.004,4,fine()?20:12),0,-.025,.14))
    bianco.push(p(lastra(.043,.029,.004),0,-.025,.138))
    scuro.push(p(lastra(.041,.005,.002),0,-.019,.141))
  }
  if (fine()) {
    for (const l of [-1,1]) {
      ferro.push(p(perno(.0038,.006,6).rotateX(PI/2),l*(a/2+.005),centro-alto/2-.005,.134))
      for (let i=0;i<3;i++) bordo.push(p(lastra(.003,.005,.051),l*w/2,-.032-i*.012,-.018))
    }
    for (let i=0;i<3;i++) scuro.push(p(lastra(.006,.009,.0015),a/2-.022-i*.016,centro+alto/2-.022,.1405))
  }
  C.minuto(ferro,inox)
  C.minuto(bordo,gomma)
  C.minuto(scuro,schermo)
  C.minuto(blu,azzurro)
  C.minuto(verde,conferma)
  C.minuto(bianco,C.dentro(C.bianco))
}

// Il pannello del varco come quelli veri: profilo d'alluminio a spigoli tondi tutt'attorno, le due facce incassate, la fascia bassa di
// gomma che prende i colpi degli sci e, in rilievo, il segno della tessera che parla col lettore. (u lungo z, v in alto)
const tondo = (b,h,r,s,n=3) => {
  if (!fine()) return new THREE.BoxGeometry(s,h,b)
  const q = new THREE.Shape(), a = b/2, c = h/2
  q.moveTo(-a+r,-c); for (const [x,y,g] of [[a-r,-c+r,-PI/2],[a-r,c-r,0],[-a+r,c-r,PI/2],[-a+r,-c+r,PI]]) q.absarc(x,y,r,g,g+PI/2,false)
  return new THREE.ExtrudeGeometry(q,{depth:s,bevelEnabled:false,curveSegments:n}).translate(0,0,-s/2).rotateY(PI/2)
}
function pannelloVarco(C,x,y,z,sp,h,l,cabina) {
  const anello = [], ra = .055, c = h/2, a = l/2, n = fine()?3:2
  for (const [u,v,g] of [[a-ra,-c+ra,-PI/2],[a-ra,c-ra,0],[-a+ra,c-ra,PI/2],[-a+ra,-c+ra,PI]]) for (let k=0;k<=n;k++) anello.push([u+ra*Math.cos(g+k*PI/2/n),v+ra*Math.sin(g+k*PI/2/n)])
  // il profilo: una C arrotondata che gira attorno alla lastra
  const sez = fine() ? [[-.018,-.5],[.002,-.5],[.009,-.36],[.009,.36],[.002,.5],[-.018,.5]] : [[-.018,-.5],[.009,-.5],[.009,.5],[-.018,.5]], pos = [], ind = [], N = anello.length, m = sez.length
  anello.forEach(([u,v],i) => { const [p,q] = anello[(i+N-1)%N], [r,s] = anello[(i+1)%N], L = Math.hypot(r-p,s-q), nu = (s-q)/L, nv = -(r-p)/L; for (const [f,e] of sez) pos.push(e*(sp+.012),v+nv*f,-(u+nu*f)) })
  for (let i=0;i<N;i++) for (let j=0;j<m-1;j++) { const A = i*m+j, B = ((i+1)%N)*m+j; ind.push(A,B,A+1,B,B+1,A+1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(ind)
  const profilo = g.toNonIndexed(); profilo.computeVertexNormals(); profilo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(profilo.attributes.position.count*2),2))
  C.minuto([[profilo,x,y,z]],inox,true)
  C.minuto([[tondo(l-.02,h-.02,ra-.01,sp-.006),x,y,z]],cabina?C.dentro(C.pannello2):C.dentro(C.bianco),true)
  const nero = [], blu = [], chiaro = [], viti = [], f = sp/2
  nero.push([tondo(l-.07,h*.24,.02,sp+.008),x,y-c+.035+h*.12,z])
  blu.push([new THREE.BoxGeometry(sp+.006,.022,l-.12),x,y+c-.075,z])
  if (fine()) for (let k=0;k<4;k++) nero.push([lastra(sp+.017,.008,l-.11),x,y-c+.075+k*h*.05,z]) // costole salvacolpi
  const k = cabina?1.15:1, yc = y+c*.30
  for (const s of [-1,1]) {
    const q = x+s*(f+.0015)
    // tessera, linee e onde del lettore, in un tondo blu
    blu.push([new THREE.CircleGeometry(.125*k,fine()?22:14),q+s*.0005,yc,z,0,s*PI/2])
    chiaro.push([tondo(.115*k,.072*k,.01,.003,2),q+s*.002,yc-.035*k,z+.012])
    nero.push([new THREE.BoxGeometry(.003,.012*k,.108*k),q+s*.0035,yc-.022*k,z+.012])
    for (const [i,R] of (fine()?[.030,.054,.078]:[.040,.074]).entries()) chiaro.push([new THREE.RingGeometry(R*k-.0055,R*k+.0055,fine()?7:4,1,PI*.25,PI*.5),q+s*.002,yc+.002*k+i*.002,z+.012,0,s*PI/2])
    if (fine()) for (const u of [-1,1]) for (const v of [-1,1]) viti.push([new THREE.CircleGeometry(.009,6),q+s*.0012,y+v*(c-.04),z+u*(a-.045),0,s*PI/2])
  }
  C.minuto(nero,tinta('opacoD',0x2a3038)); C.minuto(blu,azzurroScuro); C.minuto(chiaro,C.dentro(C.bianco)); C.minuto(viti,inox)
}
// L'antenna è sospesa fra i due tubi. I quattro morsetti arrivano
// davvero fino all'involucro, anche nella versione a minor dettaglio.
function antenna(C,x,y,z,cabina) {
  const s = cabina ? .11 : .16, e = cabina ? 1.08 : 1.28
  const c = (s+e)/2, r = cabina ? .031 : .021, h = cabina ? 1.42 : 1.02
  const a = cabina ? .058 : .041, b = cabina ? 1.11 : .74, d = e-s-.14
  const t = cabina ? .816 : .57, ferri = [], giunti = [], bulloni = []
  const P = (g,v,f,...rot) => [g,x,y+v,z+f,...rot]
  ferri.push([gomiti([[x,y,z+s],[x,y+h,z+s],[x,y+h,z+e],[x,y,z+e]],r,.108,fine()?9:6)])
  pannelloVarco(C,x,y+t,z+c,a,b,d,cabina)
  for (const l of [-1,1]) {
    const f = l<0 ? s : e
    ferri.push(P(perno(r+.011,.071),.055,f))
    for (const v of [t-b*.32,t+b*.32]) {
      ferri.push(P(lastra(a+.006,.042,.093),v,f-.043*l))
      if (fine()) {
        giunti.push(P(perno(r+.005,.049),v,f))
        bulloni.push(P(perno(.008,a+.018,6),v,f-.06*l,0,0,PI/2))
      }
    }
  }
  C.minuto(ferri,cabina ? inox : C.chiaro,true)
  C.minuto(giunti,gomma)
  C.minuto(bulloni,C.dentro(C.grigio))
}

// I divisori sono centrati sui posti veri della seggiola. Una fila di
// otto sciatori ha 515 mm fra i centri, contro i 650 del vecchio varco.
export const interasse = n => largoPosto(n)*1.03
const SPALLA = .064
export function varchiSeggiovia(C,xc,z,n) {
  const p = interasse(n), a = xc-n*p/2, appoggi = []
  const gommini = [], piastre = [], dadi = [], ferri = [], steli = []
  for (let i=0;i<=n;i++) {
    const x = a+i*p, y = C.suolo(x,z)
    appoggi.push([x,y])
    piastre.push([lastra(.17,.36,1.5),x,y-.14,z+.62])
    ferri.push([lastra(.162,.012,1.48),x,y+.045,z+.62])
    for (const f of [-.04,1.28]) for (const lato of [-1,1])
      dadi.push([perno(.011,.013,6),x+lato*.064,y+.057,z+f])
    steli.push([lastra(.115,1.12,.2,.031),x,y+.6,z])
    ferri.push([lastra(.125,.051,.21,.012),x,y+.085,z])
    if (fine()) ferri.push([lastra(.121,.026,.192),x,y+1.064,z])
    antenna(C,x,y,z,false)
    lettore(C,x,y+1.2,z+.07,false)
    for (const l of [-1,1]) {
      if ((i===0 && l<0)||(i===n && l>0)) continue
      const u = x+l*SPALLA
      gommini.push([perno(.024,.64,10),u,y+.66,z])
      for (const v of [.4,.92]) {
        ferri.push([perno(.027,.054),u,y+v,z])
        if (fine()) dadi.push([perno(.028,.009),u,y+v+.026,z])
      }
    }
    if (i<n) {
      // La targhetta e il relativo stelo rimangono sulla prima colonna del varco.
      C.cartelli([[i,x,1.47,z+.012,0,.17]])
      steli.push([lastra(.165,.135,.014),x,y+1.47,z],[perno(.012,.14,6),x,y+1.36,z-.01])
    }
    C.piede(x,z+.62,.2,1.5)
  }
  C.minuto(piastre,C.scuro)
  C.minuto(dadi,C.dentro(C.scuro))
  C.minuto(steli,C.antracite,true)
  C.minuto(ferri,C.chiaro,true)
  C.minuto(gommini,C.rosso)
  C.battenti = { appoggi, z, spalla: SPALLA }
}

// Cabina. I due accessi usati dalla fila con gli sci in spalla hanno
// le aste ribaltate sul fianco. Nel primo si vede il tripode disteso.
export function varchiOvovia(C,xc,z) {
  const piedi = [], viti = [], ferri = [], sedi = [], mozzi = []
  for (let i=0;i<4;i++) {
    const x = xc+(i-1.5)*1.14
    piedi.push([lastra(.232,.035,1.38),x,.16,z+.45])
    for (const f of [-.16,1.065]) for (const l of [-1,1])
      viti.push([perno(.013,.015,6),x+l*.085,.184,z+f])
    antenna(C,x,.17,z,true)
    sedi.push([lastra(.156,1.21,.246,.044),x,.779,z-.072])
    ferri.push([lastra(.169,.071,.261,.018),x,.209,z-.072])
    // Testa affiancata al montante. Lo schermo guarda nella corsia, libero dai tubi.
    lettore(C,x+.124,1.404,z-.045,true)
    if (i===3) continue
    const u = x+.112, y = .984, v = z+.29
    mozzi.push([perno(.094,.118,12),x+.078,y,v,0,0,PI/2])
    ferri.push([perno(.073,.028,12),x+.142,y,v,0,0,PI/2])
    const bracci = i===0 ? [[.79,0,0],[.19,-.55,-.26],[.19,-.55,.26]] : [[.07,-.60,-.11],[.07,-.61,0],[.07,-.60,.11]]
    for (const [dx,dy,dz] of bracci) {
      const a = [u,y,v], b = [u+dx,y+dy,v+dz]
      ferri.push([asta(a,b,.017,fine()?10:7)])
      viti.push([asta([b[0]-dx*.028,b[1]-dy*.028,b[2]-dz*.028],b,.018,7)])
    }
  }
  C.minuto(piedi,C.dentro(C.grigio))
  C.minuto(viti,C.dentro(C.scuro))
  C.minuto(sedi,C.dentro(C.pannello2),true)
  C.minuto(mozzi,gomma)
  C.minuto(ferri,inox)
}

// La cassa già presente a lato dei varchi. Mantiene la scritta, il
// pulsante e i dodici tasti. Sagomiamo la bocchetta e l'incasso del vetro.
export function finisciCassa(C,x,y,z) {
  const guida = [], nero = [], fondi = [], luce = []
  const p = (g,u,v,d,...r) => [g,x+u,y+v,z+d,...r]
  for (const l of [-1,1]) {
    guida.push(p(lastra(.017,.47,.026),l*.238,1.34,.134))
    guida.push(p(lastra(.076,.03,.18),l*.175,.086,0))
    nero.push(p(lastra(.008,.446,.009),l*.229,1.34,.133))
    for (const lato of [-1,1]) {
      guida.push(p(perno(.019,.026,10),l*.218,.096,lato*.075))
      nero.push(p(perno(.009,.014,6),l*.218,.115,lato*.075))
    }
    if (fine()) for (let k=0;k<8;k++) nero.push(p(lastra(.034,.009,.108),l*.274,.29+.022*k,0))
  }
  guida.push(p(lastra(.494,.024,.094),0,1.585,.165,.135),p(lastra(.49,.019,.036),0,1.11,.132))
  nero.push(p(lastra(.16,.018,.02),.12,.86,.14))
  fondi.push(p(lastra(.173,.009,.039),.12,.875,.149),p(lastra(.173,.011,.036),.12,.844,.149))
  guida.push(p(perno(.03,.017,16),.16,.76,.128,PI/2))
  // La tessera e l'angolo da inserire. L'icona evita altre scritte.
  guida.push(p(lastra(.078,.046,.006,.003),.121,.963,.123))
  nero.push(p(lastra(.076,.009,.003),.121,.974,.127))
  fondi.push(p(lastra(.014,.011,.003),.098,.954,.127))
  // Una pista di punti e una freccia sullo schermo mostrano il prossimo passo.
  for (let k=0;k<3;k++) {
    const u = -.16+.12*k
    luce.push(p(perno(.016,.004,12),u,1.244,.134,PI/2))
    if (k<2) luce.push(p(lastra(.07,.003,.003),u+.06,1.244,.134))
  }
  for (const l of [-1,1]) luce.push(p(lastra(.048,.011,.004),.164,1.244+l*.015,.134,0,0,-l*.74))
  C.minuto(guida,inox)
  C.minuto(nero,gomma)
  C.minuto(fondi,ottone)
  C.minuto(luce,C.dentro(C.bianco))
}
