// Gettone delle discese guidate. Mantiene l'anello e la losanga, col metallo
// e lo smalto delle medaglie della valle. Orientato su XY, misure in metri.
import * as T from 'three'
import { GLSL_ATTORNO } from './monete.js'

export function anelloScuola() {
  const pos = [], colori = [], indici = []
  const oro = new T.Color('#ffb925'), luce = new T.Color('#ffdb69')
  const gola = new T.Color('#96501d'), blu = new T.Color('#073778'), azzurro = new T.Color('#1278bc')
  function punto(x,y,z,c) {
    pos.push(x,y,z)
    colori.push(c.r,c.g,c.b)
  }
  // Il tornio lavora dal foro verso il bordo esterno. Le due facce hanno la
  // stessa scanalatura. La cresta più alta resta alla quota del toro originale.
  const profilo = [
    [.335,0,gola],[.336,.027,oro],[.342,.044,oro],[.356,.061,luce],
    [.364,.066,oro],[.368,.065,gola],[.372,.073,oro],[.387,.080,luce],
    [.393,.081,oro],[.399,.076,gola],[.402,.076,blu],[.434,.076,blu],
    [.437,.076,gola],[.441,.084,luce],[.450,.084,oro],[.468,.074,oro],
    [.472,.068,gola],[.476,.067,oro],[.492,.054,luce],[.502,.036,oro],[.505,0,oro]
  ]
  const lati = 80
  for (const s of [1,-1]) {
    const base=pos.length/3, n=profilo.length
    for(let i=0;i<lati;i++){
      const a=i*2*Math.PI/lati, x=Math.cos(a), y=Math.sin(a)
      for (const [r,z,c] of profilo) punto(r*x,r*y,z*s,c)
      for (let j=0;j<n-1;j++){
        const a=base+i*n+j, b=base+(i+1)%lati*n+j
        if(s>0) indici.push(a,a+1,b,b,a+1,b+1)
        else indici.push(a,b,a+1,b,b+1,a+1)
      }
    }
    // Tacche a losanga incastonate nello smalto, più larghe sui quattro assi.
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20, x=Math.cos(a), y=Math.sin(a), k=pos.length/3
      const w=i%10===0?.025:i%5===0?.015:.007
      for(const [r,t,z] of [[.405,0,.075],[.418,-w,.075],[.432,0,.075],[.418,w,.075],[.418,0,.083]])
        punto(r*x-s*t*y,r*y+s*t*x,z*s,z>.08?luce:oro)
      for(let j=0;j<4;j++) indici.push(k+j,k+(j+1)%4,k+4)
    }
    // Taglio sfaccettato in quattro settori con bordatura e doppio filetto.
    // Vertici distinti sugli spigoli per non lisciare il taglio della pietra.
    for(let i=0;i<4;i++){
      const v=[[.17,0],[0,.255],[-.17,0],[0,-.255]]
      const [x,y]=v[i], [u,w]=v[(i+1)%4], b=pos.length/3
      const sezioni=[[1,0,gola],[.976,.021,oro],[.88,.032,luce],[.85,.029,gola],[.81,.032,blu],[.46,.064,i%2?azzurro:blu]]
      for(const [r,z,c] of sezioni) {
        punto(r*x,r*y,s*z,c); punto(r*u,r*w,s*z,c)
      }
      for(let j=0;j<sezioni.length-1;j++){
        const a=b+2*j
        if(s>0) indici.push(a,a+1,a+2,a+2,a+1,a+3)
        else indici.push(a,a+2,a+1,a+2,a+3,a+1)
      }
      const a=pos.length/3
      punto(.46*x,.46*y,.064*s,luce);punto(.46*u,.46*w,.064*s,oro);punto(0,0,.085*s,luce)
      indici.push(a,a+(s>0?1:2),a+(s>0?2:1))
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colori,3))
  g.setIndex(indici)
  g.computeVertexNormals()
  return g
}

export function smaltoScuola() {
  const m = new T.MeshStandardMaterial({vertexColors:true, roughness:.25, metalness:.91})
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAnello;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvAnello=position;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vAnello;
      ${GLSL_ATTORNO}`)
      .replace('#include <lights_physical_fragment>',`
        float vetro=step(diffuseColor.r,diffuseColor.b);
        float a=atan(vAnello.y,vAnello.x);
        float riga=160.*a;
        float zigrino=(1.-smoothstep(.6,2.,fwidth(riga)))*smoothstep(.493,.504,length(vAnello.xy));
        float venatura=rM(vAnello.xy*135.+vAnello.z*48.);
        float incisione=zigrino*pow(.5+.5*cos(riga),4.);
        roughnessFactor=mix(.19,.12,vetro)+.15*venatura+.26*incisione;
        metalnessFactor=mix(.94,.16,vetro);
        diffuseColor.rgb*=1.08-.18*venatura-.34*incisione;
        #include <lights_physical_fragment>`)
      .replace('#include <opaque_fragment>',`
        vec3 v=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        vec3 n=inverseTransformDirection(normal,viewMatrix);
        vec3 luceAnello=attorno(reflect(-v,n),roughnessFactor);
        float bordo=pow(1.-clamp(dot(v,n),0.,1.),5.);
        outgoingLight+=luceAnello*mix(diffuseColor.rgb*.76,vec3(.04),vetro)+diffuseColor.rgb*.21+bordo*.25;
        #include <opaque_fragment>`)
  }
  return m
}
