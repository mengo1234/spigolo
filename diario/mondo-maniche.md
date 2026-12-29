# Maniche degli NPC · codex/mondo-maniche

Base aggiornata d31fb27d. Nella foto la sciatrice turchese a destra mostra uno scalino tra carré e manica. Il vecchio asse partiva già in direzione del gomito. Ora la calotta parte sotto la giacca, segue la clavicola e scende sull'omero. La sezione ruota con il braccio. Ho scartato il primo raccordo quadratico perché ribaltava triangoli nella piega. Un arco tangente limita la stoffa interna e conserva il volume sulla punta del gomito. Il polsino termina 44 mm prima del centro mano sullo stesso asse del manicotto.

Per l'aggancio in braccio() conservare l, banda, zona, UV e guanti. Importare manicaSagoma da ./maniche-sagome.js e usare `const sagoma = manicaSagoma(J,C,i,lod,tab), {tagli} = sagoma` poi `tubo(B,{...sagoma,zona,uv})` con le callback esistenti. Assi e raggi sono definiti sulle quote di tagli. Nessuna modifica a folla.js in questo ramo. Triangoli per manica da 252/108/32 a 252/120/64.

## Misure

Con CORPI[2], prima posa di mosse(false,false), lato destro, ho tagliato gli spigoli dei triangoli a 180 mm dal petto lungo −J.sx. La quota superiore rispetto al petto lungo J.su passa da 18 a 44 mm da vicino, da 19 a 43 a distanza media e da −6 a 33 da lontano. È un campione geometrico, la posa della foto non è identificata.

Node 24.19.0, dieci corpi, 108 pose per corpo, due braccia, 2160 maniche per livello. Minimi in mm prima della scala globale.

| Livello | Radice nel busto | Radice con dorso NPC 0cf2d1ef | Spalla | Gomito | Margine nel guanto |
|---|---:|---:|---:|---:|---:|
| 0 | 69,67 | 74,87 | 5,42 | 35,41 | 9,99 |
| 1 | 46,66 | 51,70 | 4,74 | 24,02 | 7,48 |
| 2 | 31,52 | 36,01 | 1,39 | 5,03 | 1,51 |

Per ogni vertice iniziale misuro l'uscita laterale fino al primo triangolo del busto. Per ogni vertice finale controllo la sezione inscritta nel manicotto alla sua quota. Per i giunti uso la distanza dalla faccia più vicina nella regione, col segno dato dalla normale. Nessun giunto dal lato esterno secondo questo criterio, nessun bordo esposto e nessuna normale di faccia rivolta verso l'asse su 941760 triangoli. La seconda misura del busto usa folla e moduli sagome letti in memoria dal ramo NPC.

Il controllo locale su superfici aperte non esclude tutte le autointersezioni. Usa giunti prima delle correzioni speciali di trasporto sci e seduta bambini. Restano da verificare in gioco dopo l'aggancio la vista posteriore della sciatrice, il cambio di livello, le braccia alzate e i polsini in movimento. Nessuna ripresa o misura di prestazioni locale.

## Ripetizione dalla radice della copia

Il comando usa il busto della copia corrente ed espone le funzioni interne soltanto nel processo Node. Se cambia il catalogo aggiornare il conteggio atteso.

```sh
node -e "process.stdout.write(require('fs').readFileSync('diario/mondo-maniche.md','utf8').split('~'.repeat(3))[1].slice(2))" | node --input-type=module
```

~~~js
import { registerHooks } from 'node:module'
import { Vector3 as V, Ray, Triangle } from 'three'
import { manicaSagoma } from './src/maniche-sagome.js'
import assert from 'node:assert/strict'
registerHooks({load(url,o,next){
  const r=next(url,o)
  if (url.endsWith('/src/folla.js')) r.source=r.source.toString()+'\nexport {tab,tubo,nuovoBanco,busto,POSE,POSE_FESTA,mossePasso,tagliBusto}'
  return r
}})
const {officina,sarto,tab,tubo,nuovoBanco,busto,POSE,POSE_FESTA,mossePasso,tagliBusto} = await import('./src/folla.js')
const v = new V(), hit = new V(), ray = new Ray(), tri = new Triangle()
function triangoli(B,n=B.I.length) {
  const P=B.P.map((_,j)=>j%3 ? null : new V().fromArray(B.P,j)).filter(Boolean)
  const T=[]
  for(let k=0;k<n;k+=3)T.push([P[B.I[k]],P[B.I[k+1]],P[B.I[k+2]]])
  return T
}
const stati = [...Object.values(POSE).flat(),...POSE_FESTA,...mossePasso(true),...mossePasso(false)]
for(const lod of [0,1,2]){
  const fail={};let fuoriS=0,fuoriG=0,peggio=0;let maniche=0, profondita=Infinity, esposte=0, margine=Infinity, risvolti=0, invertiti=0, facce=0, spalla=Infinity, gomito=Infinity, minR=Infinity
  for (const [k,C] of officina.CORPI.entries()) {
    const pose=[...sarto.mosse(C.tavola,false),...sarto.mosse(C.tavola,true),...stati]
    for (const [n,posa] of pose.entries()){
      const J=sarto.giunti(posa), B=nuovoBanco()
      busto(B,J,C,lod)
      const corpo=triangoli(B,(tagliBusto(lod).length-1)*[18,10,6][lod]*6)
      for (const i of [0,1]){
        const m=manicaSagoma(J,C,i,lod,tab), A=nuovoBanco()
        tubo(A,{...m,zona:0,uv:(u,t)=>[u,t]})
        assert(A.P.every(Number.isFinite)&&A.N.every(Number.isFinite))
        maniche++
        const w=J.mani[i], avanti=w.clone().sub(J.gomiti[i]).normalize()
        const lato=J.sx.clone().multiplyScalar(i?-1:1)
        for(let j=0;j<A.U.length;j+=2){
          const t=A.U[j+1]
          if(t!==0 && t!==1)continue
          v.fromArray(A.P,j/2*3)
          if(t===0){
            ray.set(v,lato)
            let d=Infinity
            for(const q of corpo)if(ray.intersectTriangle(...q,false,hit))d=Math.min(d,v.distanceTo(hit))
            if(!Number.isFinite(d)) esposte++
            else profondita=Math.min(profondita,d)
          }else{
            v.sub(w)
            const z=-v.dot(avanti)
            assert(z>.001 && z<.085)
            const t=(.085-z)/(.105*.45)
            const r=(.056-.006*t)*Math.cos(Math.PI/[8,6,4][lod])
            const spazio=r-v.addScaledVector(avanti,z).length()
            margine=Math.min(margine,spazio)
            if(spazio<=0)risvolti++
          }
        }
        const T=triangoli(A);let dist=Infinity,dir=0,distG=Infinity,dirG=0
        for(let j=0;j<T.length;j++){
          const [a,b,c]=T[j]
          const t=A.U[2*A.I[j*3]+1]
          tri.set(a,b,c)
          const r=v.subVectors(a,m.centro(t))
          minR=Math.min(minR,r.length())
          if(tri.getNormal(hit).dot(r)<=0){invertiti++;fail[t]=(fail[t]||0)+1}
          facce++
          if(t<.35){const h=tri.closestPointToPoint(J.spalle[i],hit).sub(J.spalle[i]);if(h.length()<dist){dist=h.length();dir=tri.getNormal(v).dot(h)}}
          if(t>.31&&t<.75){const h=tri.closestPointToPoint(J.gomiti[i],hit).sub(J.gomiti[i]);if(h.length()<distG){distG=h.length();dirG=tri.getNormal(v).dot(h)}}
        }
        if(dir<0){fuoriS++;if(dist>peggio){peggio=dist;fail.S=[k,n,i]}}
        if(dirG<0)fuoriG++
        spalla=Math.min(spalla,dir<0?-dist:dist)
        gomito=Math.min(gomito,dirG<0?-distG:distG)
      }
    }
  }
  console.log({fail,fuoriS,fuoriG,lod,maniche,esposte,profondita,risvolti,margine,invertiti,facce,spalla,gomito,minR})
  assert.equal(maniche,2160)
  assert.equal(esposte+risvolti+invertiti+fuoriS+fuoriG,0)
  assert(Math.min(profondita,margine,spalla,gomito)>0)
}
~~~
