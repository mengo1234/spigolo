# Orlo delle giacche NPC · 28 dicembre 2026

Ramo `codex/mondo-orli` nato da `4f857d66`. Unico prelievo `27c67960` come `0124add4`, poi aggiornamento ordinario da main a `d31fb27d`. Per isolare la modifica usare come prima il genitore del commit degli orli.

Nella foto della sciatrice turchese a destra il fondo della giacca forma una fascia quasi dritta sopra i pantaloni. In `src/bacino-sagome.js` il centro posteriore scende, si avvicina al gluteo e lascia una piega sopra l'elastico. La fascia si assottiglia ai lati e segue l'avanzamento delle ginocchia. Anche da seduti l'orlo sale sopra le cosce. La salita si riduce linearmente verso il petto per conservare l'ordine delle file in flessione. In `src/pantaloni-sagome.js` rientra il tratto alto sotto la giacca ai livelli 1 e 2 per lasciare spazio alle facce meno fitte. Stesse firme e topologia. Dorso e agganci in folla.js al coordinatore.

## Controlli Windows

Superati node --check sui due moduli e le prove Node pantaloni-sagome.mjs, mondo-modelli.mjs e misure-sagome.mjs in prove/. Su 180320 facce dei pantaloni nessuna inversione, 9240 anelli controllati, nessuno fuori.

| Campione | Casi | Con incroci prima → dopo | Coppie di triangoli prima → dopo |
|---|---:|---:|---:|
| Pose singole | 615 | 172 → 64 | 3879 → 1764 |
| Miscele di sciata | 360 | 73 → 0 | 435 → 0 |

Prima misurato su 0124add4. Il test confronta le prime quattro fasce del busto al livello 0 e due agli altri livelli con bacino e gambe. Conta anche gli attraversamenti nascosti, non misura la visibilità né le sovrapposizioni coplanari. Campione di corporature, non censimento completo. Restano incroci nelle cadute (scia 4–9 e 24–27), nella chiusura del busto sulle gambe (fermo 6) e sulla tavola (fermo 1 e 7).

## Ripresa da fare sul Mac

Ultra nativo, stessa posa, focale e luce fra prima e dopo. Usare modella('scia',2,0) come riferimento femminile senza presumere l'identità nella foto. Centrare il bacino da dietro e a 35° sul lato, a 2 m e in dettaglio a 50 cm, luce radente e diffusa. Passare dalla posa 0 alle curve 1 e 2, poi ripetere sul tipo 8 e fermo 6. Verificare anche i cambi di livello, le sedute e i casi residui con dorso e accessori integrati. Nessuna ripresa o misura GPU locale.

## Ripetizione in memoria

Dalla radice passare il blocco a `node --input-type=module` su ingresso standard. Le due righe logiche sono pose singole e miscele. Ogni terna indica casi, casi con incroci e coppie.

```js
import {modella,sarto as F} from './src/folla.js'
import {Vector3,Ray,Box3} from 'three'
const V=()=>new Vector3(), r=new Ray(), w=V(), tmp=V()
function inter(a,b){
  for(let k=0;k<3;k++){
    const x=a[k], d=tmp.subVectors(a[(k+1)%3],x), l=d.length()
    if(l>1e-7 && r.set(x,d.normalize()).intersectTriangle(...b,false,w) && x.distanceTo(w)<l)return true
  }
  return false
}
const trans=[[0,1],[0,2],[0,3],[1,3],[2,3],[1,15],[2,16],[0,14],[1,22],[2,23]]
const tot=[[0,0,0],[0,0,0]]
function misura(serie,n,lod){
  const g=modella(serie,n,lod), Z=g.userData.zone, I=g.index.array
  const P=g.attributes.position,M=g.morphAttributes.position
  const zona=z=>I.filter(i=>(Z[i]>>6)===z)
  const A=zona(F.PARTE.busto).slice(0,6*[72,20,12][lod]), B=zona(F.PARTE.gamba)
  function prova(l,h,t,s){
    const v=[], delta=(m,i)=>m?tmp.fromBufferAttribute(M[m-1],i):tmp.set(0,0,0)
    const vert=i=>v[i]??=V().fromBufferAttribute(P,i).addScaledVector(delta(h,i),t).addScaledVector(delta(l,i),1-t)
    function facce(I){
      const f=[]
      for(let i=0;i<I.length;i+=3){
        const q=[vert(I[i]),vert(I[i+1]),vert(I[i+2])]
        q.box=new Box3().setFromPoints(q)
        f.push(q)
      }
      return f
    }
    const a=facce(A),b=facce(B)
    let k=0
    for(const x of a)for(const y of b)
      if(x.box.intersectsBox(y.box)&&(inter(x,y)||inter(y,x)))k++
    s[0]++
    if(k)s[1]++
    s[2]+=k
  }
  for(let m=0;m<=M.length;m++)prova(0,m,1,tot[0])
  if(serie==='scia')for(const [l,h] of trans)for(const t of [.25,.5,.75])prova(l,h,t,tot[1])
  g.dispose()
}
for(const lod of [0,1,2]){
  for(const n of [2,0,5,8])for(const q of ['scia','fermo'])misura(q,n,lod)
  for(const q of ['festa','passo','imbarco'])misura(q,1,lod)
}
console.log(tot)
```

## Tavola in caduta, ramo codex/mondo-orlo-cadute

Base a12ecf41. Nel campione 8, posa di sciata 25 sulle ginocchia, i femori arretrano rispetto al busto, con componente longitudinale -0,84 e -0,86. Prima la giacca scendeva ancora sul retro. In src/bacino-sagome.js la parte posteriore viene raccolta prima, in base alla direzione della coscia. Il rialzo tiene conto della piega anche dietro. Nessun cambio di topologia o di ossa.

Prove mondo-orli e mondo-abiti-npc-leggeri superate. Sulle 120 pose di caduta 28 → 24 con intersezioni e 805 → 709 coppie. La posa 25 del tipo 8 è libera nei tre livelli, con controllo dedicato in mondo-orli.mjs. Restano 3 pose critiche tavola e un allaccio oltre alle 24 cadute. Le altre 477 pose e 360 transizioni restano libere. Conteggi geometrici, anche sotto la stoffa.

Ripresa aggiunta a prove/mondo-varianti.mjs e prove/mondo-turchese.mjs, controllo Node e sintassi superati. Confrontare orlo-tavola ai tre livelli ingranditi, due angoli per livello sulla stessa figura NPC 3 in posa 25. Dopo il giro 52424513993 programmare il prossimo Mac con questa modifica, senza duplicare i test in corso. Ancora da vedere in gioco, nessun voto né pubblicazione.
