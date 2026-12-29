import { pathToFileURL } from "node:url"
// PORTA=5420 CHROME=… node prove/rifugi-studio.mjs cartella [est-stretta corte rinneralm …]
import puppeteer from "puppeteer-core"
import {mkdirSync,writeFileSync} from "node:fs"
const pptr=puppeteer
const scene={
 'vere-kalcher': ['Kalcheralm',[4,2.2,25],[2.5,2.6,0],62],
 'vere-wasser': ['Wasserfaller Alm',[1.5,2.6,33],[-4,3,0],58],
 'vere-saxner': ['Saxnerhütte',[2,5,31],[-1,2,0],58],
 'vere-midls': ['Midls Kostn',[-5,3.2,31],[-1,4.5,0],58],
 'vere-enzian': ['Enzianhütte',[-22,2.6,5.5],[-7.5,2.9,-1.5],52], 'vere-enzian-muro': ['Enzianhütte',[-19,-4.5,24],[-5.5,1.2,6],50], 'vere-enzian-alto': ['Enzianhütte',[-4,34,22],[-5,0,0],50], 'vere-enzian-nord': ['Enzianhütte',[-24,5,-22],[-5,3,-2],45], 'vere-summit': ['Bergrestaurant Rinneralm',[-22,3,24],[-7,3.4,6],55],
 'vere-wald': ['Waldhütte',[-13,3,26],[-2,2.4,0],55],
 'panorama-foto': ['Panorama-Hütte',[-6.65, 1.55, 14.06],[-1.03, 2.4, 2.88],39],
 'panorama-scritta': ['Panorama-Hütte',[-3.33, 1.92, 6.93],[-1.42, 2.98, 2.98],31],
 'panorama-portico': ['Panorama-Hütte',[-10.86, 1.9, 6.28],[-2.43, 2.25, 2.5],37],
 'panorama-profilo': ['Panorama-Hütte',[4.06, 1.64, 10.54],[0.41, 2.14, 3.32],43],
 'panorama-mappa': ['Panorama-Hütte',[1.58, 1.92, 7.05],[1.92, 2.06, 3.99],43],
 'panorama-passo': ['Panorama-Hütte',[-5.5, 1.84, 11.1],[-7.6, 2.32, 6.2],33],
 'sepp-case': ['Pizzeria zum Sepp',[22.9,1.98,30.7],[3.3,5.63,2],40],
 'sepp-camere': ['Pizzeria zum Sepp',[6.5,2.01,17.2],[12.32,4.35,2.3],41],
 'sepp-insegna': ['Pizzeria zum Sepp',[11.7,2.06,10.5],[10.78,7.23,2.9],30],
 'sepp-arcate': ['Pizzeria zum Sepp',[4.41,1.91,13.3],[1.68,3.98,7.5],40],
 'tenne-strada': ['Tenne Lodges',[34,5.3,48],[-2,7.40,-1.2],45],
 'tenne-aerea': ['Tenne Lodges',[42,34,92],[-2,7,-6],38],
 'tenne-lato': ['Tenne Lodges',[24,2.2,22],[-4,6.5,0],60],
 'tenne-corte': ['Tenne Lodges',[-1.95,2.1,25],[1.4,6.65,0],44],
 'tenne-balcone': ['Tenne Lodges',[3.65,7.9,11.8],[11.3,8.48,1.35],42],
 'tenne-targa': ['Tenne Lodges',[.17,1.7,13.8],[1.6,.956,9.6],32],
 'tenne-ingresso': ['Tenne Lodges',[7.35,1.8,9.5],[11.12,2.77,.5],41],
 'enzian-strada': ['Enzianhütte',[8.9,1.2,25],[-2,4.14,-3],32],
 'enzian-fiore': ['Enzianhütte',[.3,1.93,8.35],[1.21,4.05,1.4],32],
 'kalcher-cartello': ['Kalcheralm',[-16.35,1.95,-5.27],[-12.28,2.38,-6.2],36],
 'fleckner-cartello': ['Flecknerhütte',[-3.05,2.4,17],[-1.2,5.86,6.1],24],
 'vere-jaufen': ['Jaufenalm',[-12,3.4,22],[0,3,5],46],
 'vere-jaufen-lev': ['Jaufenalm',[19,5,13],[3,3,2],46],
 'vere-jaufen-nord': ['Jaufenalm',[-15,5,-13],[0,3,0],46],
 'vere-jaufen-porta': ['Jaufenalm',[1.2,2.1,11],[0.8,2.4,5.3],64],
 'vere-fleckner': ['Flecknerhütte',[-17,3.4,17],[-4.5,2.6,6],50],
 'vere-fleckner-porta': ['Flecknerhütte',[-10.4,1.95,8.9],[-5.6,1.95,8.9],62],
 'vere-fleckner-lev': ['Flecknerhütte',[17,5,14],[0,3,3],48],
 'vere-fleckner-nord': ['Flecknerhütte',[-14,4,-13],[-3,3,0],48],
 'saxner-chiosco': ['Saxnerhütte',[11.65,2.1,10.6],[10.98,2.06,7.18],44],
 'saxner-spilla': ['Saxnerhütte',[10.17,1.98,8.52],[10.73,1.68,7.3],39],
 'midls-distanza': ['Midls Kostn',[-13.2,2.1,46.1],[.5,4.35,7.5],21],
 'edel-portale': ['Edelweisshütte',[-19.6,1.9,8],[-19.7,2.8,-.3],48],
 'edel-trave': ['Edelweisshütte',[-19.2,2.2,3.6],[-19.7,3.9,-.2],45],
 'edel-alto': ['Edelweisshütte',[2,24,22],[-3,1,-3],46],
 'edel-valle': ['Edelweisshütte',[-1,3.4,15],[-2.6,3,-2],58],
 'edel-vetrata': ['Edelweisshütte',[-1.2,2,2.4],[-4.4,2.5,-1.1],58],
 'edel-punta': ['Edelweisshütte',[19,2.5,4],[8,2.6,-6],52],
 'edel-ponte': ['Edelweisshütte',[-1.5,6.3,-7],[-10,4.9,-.5],58],
 'saxner-archi': ['Saxnerhütte',[13,2.1,3.55],[9.8,2,-1.7],40],
 'saxner-fianco': ['Saxnerhütte',[14.4,1.92,-.1],[11.68,2.25,-2.2],43],
 'saxner-vetro': ['Saxnerhütte',[19.2,8.75,4.7],[8.95,2.8,-3.6],32],
 'midls-porta': ['Midls Kostn',[2.45,2.3,12],[3.38,2.61,9.95],56],
 'midls-baita': ['Midls Kostn',[-1.9,1.98,20.8],[.53,2.85,8.5],36],
 'midls-legno': ['Midls Kostn',[1.9,2.22,10.64],[.08,2.26,8.5],48],
 'est-vista': ['Waldhütte',[48,3,-4],[24.3,2.9,-6.7],30],
 'est-stretta': ['Waldhütte',[32.8,4.0,-6.5],[24.4,3.4,-7.4],43],
 'est-oculo': ['Waldhütte',[27.2,3.8,-7.5],[24.5,4.05,-7.4],47],
 'est-viso': ['Waldhütte',[31.7,2.1,-8.14],[25.9,3.04,-7.55],55],
 'corte': ['Wasserfaller Alm',[-1.7,2.1,39],[-4.8,3.8,9],38],
 'testata': ['Wasserfaller Alm',[-3.3,4.52,25.9],[-3.5,4.45,8.2],32],
 'wasser-tavola': ['Wasserfaller Alm',[-2,2.22,15.38],[-3.51,3.82,9.54],32],
 'croce': ['Wasserfaller Alm',[1.3,4.1,14.4],[1.5,4.4,8.65],33],
 'alta': ['Wasserfaller Alm',[10,31,81],[-2.5,4.5,7],32],
 'rinneralm': ['Bergrestaurant Rinneralm',[26,10,35],[0,4,0],40],
 'rinneralm-vetro': ['Bergrestaurant Rinneralm',[6.8,5.5,15],[4.1,7.3,1.8],47],
 'summit-insegna': ['Bergrestaurant Rinneralm',[6.5,8.1,16],[4.3,7.5,1.9],32],
 'summit-porta': ['Bergrestaurant Rinneralm',[-4,1.9,14],[-1.4,4.35,2.1],32],
 'summit-foto': ['Bergrestaurant Rinneralm',[34,9.3,34],[1,5.5,2],29],
 'kalcher-fronte': ['Kalcheralm',[-22,2.1,-2],[-9,2.25,-6.4],41],
 'kalcher-palo': ['Kalcheralm',[-15,1,-1.7],[-10,1.1,-4.8],38],
 'bar': ["Ratschingser Stub'n",[22.5,1.9,9.5],[18.9,4.6,-4.9],62],
 'stubn-pista': ["Ratschingser Stub'n",[-9,2.4,17],[2.4,3.2,-1],50],
 'stubn-est': ["Ratschingser Stub'n",[14,3,10],[9,3.4,-5],62],
 'stubn-alto': ["Ratschingser Stub'n",[-3,24,42],[2,2,-4],42],
 'stubn-pad3': ["Ratschingser Stub'n",[15.4,1.9,3.4],[19,2.6,-4.9],58],
 'stubn-aerea': ["Ratschingser Stub'n",[-3,46,92],[11,1,-2],22],
 'stubn-3m': ["Ratschingser Stub'n",[3.2,2.0,6.6],[4.2,2.5,1.7],58],
 'stubn-porta': ["Ratschingser Stub'n",[-6.2,2.0,1.6],[-4.4,2.6,-3.1],58],
 'stubn': ["Ratschingser Stub'n",[-.6,2.1,13],[-2.2,2.35,1.7],41],
 'kalcher': ['Kalcheralm',[10.6,2.8,10.6],[4,2.65,3.2],45],
 'portico': ['Kalcheralm',[-18,1.64,-3],[-10,1.75,-6.2],46]
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await riprendi(scene)

/** `prima(pagina)`: per aggiungere qualcosa al rifugio, con window.arreda(nome, gruppo). */
export async function riprendi(scene, prima) {
const [out='prove/uscite/studio-rifugi',...v]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const b=await pptr.launch({executablePath:process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:300000,args:['--no-sandbox','--use-angle='+(process.env.ANGOLO||'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
  const p=await b.newPage()
  await p.setViewport({width:840,height:560})
  const errori=[]
  p.on('pageerror',e=>errori.push(e))
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('[fabbrica]'))console.error(m.text().slice(0,320))})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA||5420)+'/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  await p.evaluate(async()=>{
    const base=document.createElement('base');base.href=location.origin+'/';document.head.prepend(base)
    document.body.replaceChildren()
    const {creaRifugio}=await import('/src/rifugio.js')
    const {finito}=await import('/src/fabbrica.js')
    const T=window.THREE
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight)
    r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true
    document.body.append(r.domElement)
    const s=new T.Scene(),l=new T.DirectionalLight(0xffefd9,3.5),k=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,145)
    const suolo=new T.Mesh(new T.PlaneGeometry(125,125),new T.MeshStandardMaterial({color:0xd9e4f0}))
    suolo.rotation.x=-Math.PI*.5;suolo.position.y=.095; suolo.receiveShadow=true
    l.position.set(13,17,18);l.castShadow=true;l.shadow.mapSize.set(2048,2048)
    Object.assign(l.shadow.camera,{left:-24,right:24,top:24,bottom:-24,far:65});l.shadow.camera.updateProjectionMatrix();l.shadow.normalBias=.018
    s.add(suolo,new T.HemisphereLight(0xebf3ff,0xdbe6ff,1.56),l);s.background=new T.Color(0x9ebcdf)
    const case_=new Map()
    window.vedi=async([nome,da,a,f,quota=.095,inizio=-62.5])=>{
      suolo.position.set(0,quota,inizio+62.5)
      for(const q of case_.values())q.visible=false
      if(!case_.has(nome)){
        const q=creaRifugio(nome);case_.set(nome,q);s.add(q)
        if(window.arreda) await window.arreda(nome,q)
        await finito()
      }
      const q=case_.get(nome);q.visible=true;q.userData.quota=(x,z)=>z < inizio ? .095 : quota
      const livelli=()=>q.userData.distanza(Math.hypot(...da),da[0],da[2])
      livelli();await finito();livelli()
      k.fov=f;k.position.set(...da);k.lookAt(...a);k.updateProjectionMatrix();r.render(s,k)
      await finito();await document.fonts.ready;r.render(s,k)
      console.log('tri',r.info.render.triangles)
      return r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
    }
  })
  await prima?.(p)
  for(const n of v.length?v:Object.keys(scene)){
    const b64=await p.evaluate(q=>window.vedi(q),scene[n])
    writeFileSync(out+'/'+n+'.jpg',Buffer.from(b64,'base64'))
    if(errori.length) throw errori[0]
    console.log(n)
  }
} finally {await b.close()}
}
