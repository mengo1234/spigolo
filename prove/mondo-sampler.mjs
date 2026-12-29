// Solo banco Mac. Non legge getError e non cambia i valori delle uniformi.
export function sorvegliaSampler() {
  const P=WebGL2RenderingContext.prototype
  const contesti=new WeakMap(), programmi=new WeakMap(), posizioni=new WeakMap(), valoriSalvati=new WeakMap()
  const tipi=['SAMPLER_2D','SAMPLER_CUBE','SAMPLER_3D','SAMPLER_2D_ARRAY',
    'SAMPLER_2D_SHADOW','SAMPLER_CUBE_SHADOW','SAMPLER_2D_ARRAY_SHADOW']
  for(const prefisso of ['INT_','UNSIGNED_INT_'])for(const t of tipi.slice(0,4))tipi.push(prefisso+t)
  function elenco(gl,programma) {
    const n=gl.getProgramParameter(programma,gl.ACTIVE_UNIFORMS)
    const lista=[]
    for(let i=0;i<n;i++){
      const u=gl.getActiveUniform(programma,i)
      if(!u)continue
      const tipo=tipi.find(t=>gl[t]===u.type)
      if(!tipo)continue
      for(let j=0;j<u.size;j++){
        const nome=u.name.replace('[0]','['+j+']')
        const posizione=gl.getUniformLocation(programma,nome)
        if(posizione!==null)lista.push({nome,tipo,posizione})
      }
    }
    return new Set(lista.map(s=>s.tipo)).size>1?lista:[]
  }
  function verifica(gl,metodo) {
    const c=contesti.get(gl)
    if(!c?.programma || !c.cambiato)return
    c.cambiato=false
    const p=c.programma
    if(!programmi.has(p))programmi.set(p,elenco(gl,p))
    const lista=programmi.get(p)
    if(!lista.length)return
    const scritti=valoriSalvati.get(p)
    const visti=new Map()
    let sospetto=false
    for(const {nome,tipo} of lista){
      const posto=scritti?.get(nome)??0
      if(visti.has(posto) && visti.get(posto)!==tipo){sospetto=true;break}
      visti.set(posto,tipo)
    }
    if(!sospetto)return
    const unita=new Map(), conflitti=[], valori=[]
    for(const {nome,tipo,posizione} of lista){
      const posto=gl.getUniform(p,posizione)
      if(!Number.isInteger(posto))continue
      const u={nome,tipo,posto}
      valori.push(u)
      const altro=unita.get(posto)
      if(altro && altro.tipo!==tipo)conflitti.push([altro,u])
      else unita.set(posto,u)
    }
    if(!conflitti.length)return
    const sorgenti=(gl.getAttachedShaders(p)||[]).map(s=>{
      const testo=gl.getShaderSource(s)||''
      return {lunghezza:testo.length,nomi:testo.match(/#define SHADER_(?:NAME|TYPE) .+/g)}
    })
    console.error('SAMPLER_CONFLITTO '+JSON.stringify({metodo,conflitti,valori,sorgenti,
      fase:globalThis.__s?.S?.fase,stack:new Error().stack?.slice(0,1800)}))
    // Una sola segnalazione per programma. Il draw originale viene comunque eseguito.
    programmi.set(p,[])
  }
  const indirizzo=P.getUniformLocation
  P.getUniformLocation=function(p,nome){
    const posizione=indirizzo.call(this,p,nome)
    if(posizione!==null)posizioni.set(posizione,{p,nome})
    return posizione
  }
  const usa=P.useProgram
  P.useProgram=function(programma){
    const esito=usa.call(this,programma)
    contesti.set(this,{programma,cambiato:true})
    return esito
  }
  for(const metodo of ['uniform1i','uniform1iv']){
    const fn=P[metodo]
    P[metodo]=function(...args){
      const c=contesti.get(this)
      const loc=posizioni.get(args[0])
      if(c && loc && c.programma===loc.p){
        c.cambiato=true
        const {p,nome}=loc
        if(!valoriSalvati.has(p))valoriSalvati.set(p,new Map())
        const tab=valoriSalvati.get(p)
        if(metodo==='uniform1i')tab.set(nome,args[1])
        else {
          const [,v,offset=0,n=0]=args
          for(let j=0;j<(n||v.length-offset);j++){
            const chiave=nome.includes('[')?nome.replace(/\[(\d+)\]/,(_,i)=>'['+(Number(i)+j)+']'):nome+'['+j+']'
            tab.set(chiave,v[offset+j])
          }
        }
      }
      return fn.apply(this,args)
    }
  }
  for(const metodo of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']){
    const fn=P[metodo]
    P[metodo]=function(...args){
      verifica(this,metodo)
      return fn.apply(this,args)
    }
  }
}
