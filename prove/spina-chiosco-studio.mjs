// PORTA=5420 CHROME=… node prove/spina-chiosco-studio.mjs cartella [oste cliente ...]
// CPU=1 node prove/spina-chiosco-studio.mjs cartella [oste cliente ...]
// La variante CPU inquadra casa, arredi interni e leva, senza vetri o ombre.
// CHIOSCO=/percorso/vecchia-copia/src/chiosco.js per confrontare due copie.
import {mkdirSync,writeFileSync,unlinkSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import * as T from 'three'
import puppeteer from 'puppeteer-core'

const viste={
  oste:[[.61,1.52,-.64],[.93,1.349,-.084],40,-.25],
  cliente:[[1.28,1.575,.61],[.948,1.333,-.05],38,-.25],
  snodo:[[.681,1.412,-.251],[.843,1.386,-.104],30,-.87],
  foro:[[.781,1.183,-.286],[.849,1.318,-.147],27,-.25],
  scolo:[[1.011,1.311,-.397],[.93,1.056,-.173],39,-.25],
  insieme:[[.37,1.532,1.31],[.606,1.319,-.05],43,-.25],
}
const [dir='prove/uscite/spina',...elenco]=process.argv.slice(2)
const nomi=elenco.length?elenco:Object.keys(viste)
if(dir==='--elenca'){console.log(nomi.join(' '));process.exit(0)}
for(const n of nomi) if(!viste[n]) throw Error('Vista sconosciuta '+n)
const e=process.env, w=+(e.L||960), h=+(e.A||640), stile=+(e.STILE||0)
const fine=({leggera:.40,media:.52,alta:.70,ultra:.70})[e.LIVELLO||'ultra']
if(![0,3,4].includes(stile)||!fine) throw Error('STILE=0,3,4 e LIVELLO=leggera,media,alta,ultra')
mkdirSync(dir,{recursive:true})

// La geometria e gli angoli della leva sono quelli usati da bancone e oste.
function prepara(T,chiosco,stile,fine) {
  const {costruisci,SPINA,leva}=chiosco,U={}
  for(const _ of costruisci(stile,U,fine)){}
  const manico=new T.Mesh(leva())
  manico.position.set(SPINA.x-.085,SPINA.y+.335,SPINA.z-.062)
  return {U,manico}
}

if(e.CPU) {
  const chiosco=await import(e.CHIOSCO?pathToFileURL(resolve(e.CHIOSCO)):'../src/chiosco.js')
  const {U,manico}=prepara(T,chiosco,stile,fine)
  for(const n of nomi) {
    const [da,a,f,angolo]=viste[n]
    manico.rotation.x=angolo
    manico.updateMatrixWorld()
    const c=new T.PerspectiveCamera(f,w/h,.008,9)
    c.position.set(...da);c.lookAt(...a);c.updateMatrixWorld()
    const g=manico.geometry.clone().applyMatrix4(manico.matrixWorld)
    const rgb=proiezione([U.casa,U.dentro,g],c)
    const ppm=join(dir,n+'-'+process.pid+'.ppm')
    writeFileSync(ppm,Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),rgb]))
    try {execFileSync('magick',[ppm,join(dir,n+'.png')],{stdio:'inherit'})} finally {unlinkSync(ppm)}
    console.log(n,w,h)
  }
} else {
  const b=await puppeteer.launch({executablePath:e.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
    protocolTimeout:600000,args:['--no-sandbox','--use-angle='+(e.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  try {
    const p=await b.newPage(),errori=[]
    p.on('pageerror',m=>errori.push(m.message))
    p.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS|TypeError/i.test(m.text())) errori.push(m.text())})
    await p.setViewport({width:w,height:h})
    await p.goto('http://127.0.0.1:'+(e.PORTA||5420)+'/prove/marche.html?atlante')
    await p.waitForFunction('window.pronto',{timeout:180000})
    await p.evaluate(async()=>{
      window.chiosco=await import('/src/chiosco.js')
      window.scultura=await import('/src/scultura.js')
    })
    await p.evaluate((stile,fine)=>{window.densita=fine;window.stile=stile},stile,fine)
    await p.evaluate(preparaBrowser)
    for(const n of nomi) {
      const [tri,jpeg]=await p.evaluate(v=>window.scatta(v),viste[n])
      if(errori.length) throw Error(errori.join('\n'))
      writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
      console.log(n,tri)
    }
  } finally {await b.close()}
}

function preparaBrowser() {
  const T=window.THREE, {leva,SPINA,costruisci,LAMPADE,vetroTinto}=window.chiosco
  const U={},s=new T.Scene(),c=new T.PerspectiveCamera(42,innerWidth/innerHeight,.008,9)
  for(const _ of costruisci(window.stile,U,window.densita)){}
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  r.setSize(innerWidth,innerHeight)
  r.toneMapping=T.ACESFilmicToneMapping
  r.shadowMap.enabled=true
  // Panorama sintetico di studio per i riflessi, indipendente dal meteo.
  const dati=new Uint8Array(256*128*4)
  for(let y=0;y<128;y++) for(let x=0;x<256;x++) {
    const t=y/128,luce=(x>35&&x<50||x>141&&x<175)&&y>48&&y<111
    dati.set(luce?[240,245,251,255]:t>.57?[125,155,190,255]:[75,57,42,255],4*(256*y+x))
  }
  const cielo=new T.DataTexture(dati,256,128)
  cielo.mapping=T.EquirectangularReflectionMapping;cielo.needsUpdate=true
  s.environment=cielo;s.background=new T.Color(0x9ebcdf)
  const sole=new T.DirectionalLight(0xffefd9,3.8)
  sole.position.set(-1.5,2.4,-3.6);sole.castShadow=true;sole.target.position.set(.93,1.3,-.05)
  sole.shadow.mapSize.set(2048,2048)
  Object.assign(sole.shadow.camera,{left:-.62,right:.62,top:.62,bottom:-.62,near:.1,far:8})
  sole.shadow.camera.updateProjectionMatrix();sole.shadow.normalBias=.00045
  s.add(sole,sole.target,new T.HemisphereLight(0xe4f0ff,0xdbe6ff,1.3))
  const m=window.scultura.ricco({lampade:[...LAMPADE.map(l=>[...l,.13]),[0,2.1,-.55,.16]]})
  const manico=new T.Mesh(leva(),m)
  manico.position.set(SPINA.x-.085,SPINA.y+.335,SPINA.z-.062)
  for(const o of [new T.Mesh(U.casa,m),new T.Mesh(U.dentro,m),manico]) {
    o.castShadow=o.receiveShadow=true;s.add(o)
  }
  s.add(new T.Mesh(U.vetri,vetroTinto()))
  window.scatta=([da,a,f,angolo])=>{
    c.fov=f;c.position.set(...da);c.lookAt(...a);c.updateProjectionMatrix()
    manico.rotation.x=angolo
    r.render(s,c);r.render(s,c)
    const gl=r.getContext()
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Errore WebGL')
    return [r.info.render.triangles,r.domElement.toDataURL('image/jpeg',.965).split(',')[1]]
  }
}

// Proiezione in prospettiva, z-buffer e illuminazione identica sui due modelli.
// Colori lineari e normali delle maglie vere. Il riflesso è solo indicativo.
function proiezione(maglie,c) {
  const b=Buffer.alloc(w*h*3,181),z=new Float32Array(w*h).fill(2)
  const luce=new T.Vector3(-.6,.72,-.82).normalize()
  const occhio=c.getWorldDirection(new T.Vector3()).negate()
  const meta=luce.clone().add(occhio).normalize()
  const F=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  const p=new T.Vector3(),N=new T.Vector3()
  for(const g of maglie) {
    const {position:P,normal:M,color:C,grana:G}=g.attributes, I=g.index.array
    const a=new Float32Array(P.count*3)
    for(let i=0;i<P.count;i++) {
      p.fromBufferAttribute(P,i).applyMatrix4(F)
      a[i*3]=(p.x+1)*w/2;a[i*3+1]=(1-p.y)*h/2;a[i*3+2]=p.z
    }
    for(let j=0;j<I.length;j+=3) {
      const A=I[j]*3,B=I[j+1]*3,D=I[j+2]*3
      if(a[A+2]>1||a[B+2]>1||a[D+2]>1||a[A+2]<-1||a[B+2]<-1||a[D+2]<-1)continue
      const x=a[A],y=a[A+1],u=a[B]-x,v=a[B+1]-y,r=a[D]-x,s=a[D+1]-y,t=u*s-v*r
      if(t>=-1e-8)continue
      const x0=Math.max(0,Math.ceil(Math.min(x,a[B],a[D]))),x1=Math.min(w-1,Math.floor(Math.max(x,a[B],a[D])))
      const y0=Math.max(0,Math.ceil(Math.min(y,a[B+1],a[D+1]))),y1=Math.min(h-1,Math.floor(Math.max(y,a[B+1],a[D+1])))
      const materiale=G.getW(I[j]), met=materiale>=1, rug=materiale%1
      for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++) {
        const d=((px-x)*s-(py-y)*r)/t,e=((py-y)*u-(px-x)*v)/t,f=1-d-e
        if(d<0||e<0||f<0)continue
        const l=py*w+px, depth=f*a[A+2]+d*a[B+2]+e*a[D+2]
        if(depth>=z[l])continue
        z[l]=depth
        const miscela=(q,k)=>q[A+k]*f+q[B+k]*d+q[D+k]*e
        N.set(miscela(M.array,0),miscela(M.array,1),miscela(M.array,2)).normalize()
        const diff=.33+.18*N.y+.54*Math.max(0,N.dot(luce))
        const spec=Math.pow(Math.max(0,N.dot(meta)),5+24/(rug+.03))*(met?.86:.22)
        const rifl=met ? .06+.15*Math.pow(1-Math.abs(N.dot(occhio)),2)+.32*Math.max(0,Math.sin(7*N.x+2*N.z))**6 : 0
        for(let k=0;k<3;k++) {
          const col=miscela(C.array,k)
          b[3*l+k]=255*Math.min(1,Math.pow(Math.max(0,col*(diff+rifl)+spec),.455))
        }
      }
    }
  }
  return b
}
