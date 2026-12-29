import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Eseguita anche nella pagina. Un invio della maglia condivisa conta per
// questa istanza solo se la matrice logica (soloPiene) e la gerarchia sono validi.
// Il posto logico può essere maggiore del numero di istanze compattate.
export function campione(d){
  return d.oggetti.filter(q=>['forchetta','coltello','vassoio'].includes(q.tipo)).map(q=>{
    const parti=q.parti.filter(p=>p.attesa)
    const stati=parti.map(p=>{
      const ev=p.eventi.filter(e=>e.principale&&!e.miniature)
      const m=p.materiale
      const valida=q.visto && !q.inAttesa && p.finita && Math.abs(p.det)>1e-8 &&
        p.count>0 && p.catena.every(a=>a[1]) && p.inScena &&
        p.livelli && m.visibile && m.opacita>0 && m.colore
      const centro=valida && p.ndc.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)
      const invio=valida && ev.some(e=>e.chiamate>0)
      let motivo='senza-richiesta'
      if(!valida)motivo='istanza'
      else if(invio)motivo='invio'
      else if(ev.some(e=>e.vede===false))motivo='vede'
      else if(ev.some(e=>e.suoTurno===false))motivo='turno'
      else if(ev.length)motivo='zero-chiamate'
      return {id:p.id,mat:m.id,mappa:m.mappa,pronta:m.immaginePronta,centro,invio,motivo,
        fila:ev.some(e=>e.fila>=0),corso:ev.some(e=>e.corso)}
    })
    return {seme:q.seme,tipo:q.tipo,lato:q.lato,banda:q.banda,parti:stati.length,
      inviate:stati.filter(p=>p.invio).length,centro:stati.some(p=>p.centro),stati}
  })
}

const chiave=q=>[q.seme,q.tipo,q.lato].join('/')
const completo=q=>q.parti>0 && q.inviate===q.parti
export const tutti=righe=>righe.length>0&&righe.every(completo)
export function* sequenzaRitardo(B,p,prosegui){
  yield* B.sequenza(p)
  // Soltanto dopo il giro completo e solo se manca ancora qualcosa.
  assert.equal(p.tempi.at(-1),359/30)
  for(let i=360;i<=720&&prosegui();i++)yield {t:i/30,passi:2,foto:false}
}

export function confronto(frames){
  const gruppi=new Map()
  for(const f of frames){
    const chiavi=new Set()
    for(const q of f.righe){
      const k=f.modo+'/'+chiave(q)
      assert(!chiavi.has(k),'Duplicato '+k)
      chiavi.add(k)
      if(!gruppi.has(k))gruppi.set(k,[])
      gruppi.get(k).push({...q,n:f.n})
    }
  }
  return [...gruppi].map(([oggetto,v])=>{
    const modo=oggetto.split('/')[0]
    assert.equal(v.length,frames.filter(f=>f.modo===modo).length,'Serie incompleta '+oggetto)
    const foto=v.find(q=>q.n===120)
    assert(foto,'Manca il passo 120')
    const primo=f=>v.find(f)?.n??null
    const pieno=primo(completo)
    const dopo=primo(q=>q.n>=120&&completo(q))
    return {oggetto,primaParte:primo(q=>q.inviate>0),completo:pieno,
      completoInQuadro:primo(q=>completo(q)&&q.centro),
      al120:foto.inviate+'/'+foto.parti,dal120:dopo,
      ultimoIncompletoPrima:v.filter(q=>q.n>=120&&(dopo===null||q.n<dopo)&&!completo(q)).at(-1)?.n??null,
      ritardoMassimoPassi:dopo===null?null:dopo-120,
      ultimo:v.at(-1).n,ricaduta:pieno===null?null:primo(q=>q.n>pieno&&!completo(q)),
      esito:completo(foto)?'completo al 120':dopo!==null?'recuperato':'incompleto a fine osservazione'}
  })
}
// Verifica l'involucro della misura sulla funzione originale del banco.
// Nessun browser, timer, cattura o chiamata al gioco.
export function provaPasso(B){
  const precedente=globalThis.window
  try{
    for(const copione of [false,true]){
      let scatti=0,passi=0,aperture=0,chiusure=0
      const foto={jpg:'riferimento'}
      const avanza=()=>{passi++;if(window.campiona){scatti++;window.esitoTerrazza=foto}}
      globalThis.window={
        apriOggetti(){aperture++},chiudiOggetti(){chiusure++;return {oggetti:[]}},
        pulisciTerrazza(){window.esitoTerrazza=null},unPasso:avanza,corri(){},
        fotoRifugi(t){avanza();return {passi:t===0?1:2}}
      }
      for(const x of sequenzaRitardo(B,B.piani[0],()=>false)){
        const esito=B.cronometra({...x,copione,completo:x.foto})
        assert.equal(esito.foto,x.foto?foto:undefined)
        assert.equal(window.campiona,false)
      }
      assert.equal(scatti,1)
      assert.equal(passi,384)
      assert.equal(aperture,passi)
      assert.equal(chiusure,passi)
    }
  }finally{
    if(precedente===undefined)delete globalThis.window
    else globalThis.window=precedente
  }
}

export function rapporto(frames,salva){
  const righe=confronto(frames)
  console.table(righe)
  if(!salva)return
  const campi=Object.keys(righe[0])
  salva('comparsa.tsv',[campi,...righe.map(q=>campi.map(k=>q[k]??'ND'))].map(r=>r.join('\t')).join('\n')+'\n')
  salva('ritardo.json',JSON.stringify(frames))
}

// Il TSV originale è sparso. Conferma la corrispondenza con i JSON, senza
// interpolare gli istanti mancanti o dedurre visibilità dei pixel.
export function archivio(dir){
  const tsv=readFileSync(join(dir,'visibilita.tsv'),'utf8').trim().split(/\r?\n/)
  const frames=[]
  for(const modo of ['copione','scena']){
    const prefisso=modo+'-panca-11-'
    const passi=readdirSync(dir).filter(n=>n.startsWith(prefisso)&&/-(\d+)\.json$/.test(n))
      .map(n=>Number(n.slice(prefisso.length,-5))).sort((a,b)=>a-b)
    for(const n of passi){
      const nome=prefisso+n
      const d=JSON.parse(readFileSync(join(dir,nome+'.json'),'utf8'))
      const righe=campione(d)
      const rs=tsv.filter(r=>r.startsWith(nome+'\t')).map(r=>r.split('\t'))
      assert.equal(rs.length,righe.length)
      for(const q of righe){
        const r=rs.find(r=>r.slice(1,4).join('/')===chiave(q))
        assert(r)
        assert.equal(q.parti,Number(r[9]))
        assert.equal(q.inviate,Number(r[11]))
      }
      frames.push({modo,n,righe})
    }
  }
  return frames
}
