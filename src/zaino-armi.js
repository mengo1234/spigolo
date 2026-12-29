import {Box3,Group,Vector3} from 'three'

// Ogni esemplare conserva i suoi colpi e la canna corrente.
// La granata occupa una sola posizione dopo l'ultima arma.
export function prossima(A,lancio) {
  const oggetti=A.zaino??[]
  if(!oggetti.length)return null
  if(A.uso==='lancio' && lancio)return oggetti[0]
  return oggetti[oggetti.indexOf(A.arma)+1] ?? (lancio||oggetti[0])
}

export function elencoArmi(A){
  return (A?.zaino??[]).map((arma,i)=>({id:'arma'+i,arma}))
}

export function mostraArma(S,v,nomi){
  if(S.anteprima)S.anteprima.visible=false
  if(!v?.arma)return false
  const a=v.arma, A=S.S.R.extra.azione.armi
  S.box.querySelector('.che b').textContent=nomi[a.id].nome
  S.box.querySelector('.che .r').textContent=(A.zaino.indexOf(a)+1)+' / '+A.zaino.length+' · '+a.colpi+(a.colpi===1?' colpo':' colpi')
  S.bSi.firstElementChild.textContent='Equipaggia'
  const m=A.modello(a.id)
  const g=S.anteprima??=new Group()
  if(!g.parent) S.G.add(g)
  g.clear();g.visible=true
  const riempi=()=>{
    if(S.voci[S.i]!==v || !g.visible)return
    const o=new Group()
    for(const p of m.children)if(p.name!=='munizione'&&(p.isMesh||m.userData.pezzi?.[p.name]===p)){const c=p.clone(true);c.visible=true;o.add(c)}
    const b=new Box3().setFromObject(o)
    if(b.isEmpty())return
    const dim=b.getSize(new Vector3())
    o.position.copy(b.getCenter(new Vector3())).negate()
    g.add(o);g.position.set(0,.12,.19)
    g.scale.setScalar(Math.min(1.35,.405/Math.max(dim.x,dim.y,dim.z)))
    g.rotation.set(0,-Math.PI/2,.27,'ZXY')
  }
  if(m.children.length)riempi()
  else m.userData.pronto?.then(riempi,()=>{})
  return true
}
