// node prove/mondo-rinforzo.mjs · RINFORZO_PRIMA=1 per misurare la base 0eae5bc4.
import assert from 'node:assert/strict'
import { rinforziSagoma } from '../src/giacche-pista.js'

// Un canale sRGB della pezza su fondo #f4f4f4, prima di pieghe e luce.
// Copertura frazionaria dei rettangoli. Le travette sono contate a parte.
const tela=new Float64Array(256*256).fill(244)
let livello=0, travette=0, punti=0, rettangoli=0
const ctx={
  save(){livello++}, restore(){assert(livello-->0)},
  translate(){}, scale(){}, rotate(){},
  createRadialGradient(){travette++;return {addColorStop(){}}},
  fillRect(x,y,w,h){
    if(typeof this.fillStyle!=='string')return
    const [c,g,b,a]=this.fillStyle.slice(5,-1).split(',').map(Number)
    assert(c===g && c===b && a>0 && a<=1)
    assert(x>=0 && y>=0 && w>0 && h>0 && x+w<=256 && y+h<=256)
    if(c===48 && y>100)punti++
    rettangoli++
    for(let j=Math.floor(y);j<y+h;j++)for(let i=Math.floor(x);i<x+w;i++){
      const dx=Math.min(x+w,i+1)-Math.max(x,i), dy=Math.min(y+h,j+1)-Math.max(y,j)
      const k=j*256+i
      tela[k]+=(c-tela[k])*a*dx*dy
    }
  }
}
rinforziSagoma(ctx,true)
assert.equal(livello,0)
assert.equal(travette,2)
assert.equal(punti,128)
assert(rettangoli<5000)
const pixel=(x,y)=>tela[256*y+x]
for(let y=0;y<256;y++)for(const x of [0,1,2,3])
  assert(Math.abs(pixel(x,y)-pixel(x+252,y))<1e-8,'cucitura UV')
function media(x,y,w,h){
  let s=0
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)s+=pixel(2+(x+i)%252,y+j)
  return s/(w*h)
}
// Area interamente nel rinforzo, dal gomito più basso fino al polso.
// Il tratto da 24 px include periodi interi di entrambe le versioni.
// Controlla anche finestre che attraversano i fili in fasi diverse.
let residuo=0
for(let x=0;x<252;x++)for(let y=178;y<=181;y++)for(let h=17;h<=29;h++)
  residuo=Math.max(residuo,Math.abs(media(x,y,1,h)-media((x+1)%252,y,1,h)))
const campo=media(0,180,252,24)
let colonna=0, riga=0, energia=0, bordo=0
for(let x=0;x<252;x++){
  colonna=Math.max(colonna,Math.abs(media(x,180,1,24)-campo))
  for(let y=180;y<204;y++)energia+=(pixel(2+x,y)-campo)**2
  const taglio=2+252*(.565+.108*Math.cos(4*Math.PI*(x+.5)/252))
  bordo+=244-media(x,Math.floor(taglio)-2,1,5)
}
bordo/=252
for(let y=180;y<204;y++)riga=Math.max(riga,Math.abs(media(0,y,252,1)-campo))
const trama=Math.sqrt(energia/(252*24))
console.log({campo,colonna,residuo,riga,trama,bordo,punti,travette,rettangoli})
const prima=process.env.RINFORZO_PRIMA==='1'
if(!prima){
  assert(colonna<.1 && riga<.1 && residuo<.8)
  assert(trama>2 && trama<5 && campo>200 && campo<218)
  assert(bordo>30 && bordo<52)
}
// Medie mobili su tutte le fasi. A 16 m e 32° su 1080 px un pixel copre
// circa 6×4 texel al centro del tubo. Verifica anche lo scorcio laterale.
// Stima spaziale senza simulare la scelta del mipmap della GPU.
for(const [w,h] of [[1,1],[5,3],[6,4],[7,5],[8,4],[16,8]]){
  let minimo=255,massimo=0,salto=0
  for(let x=0;x<252;x++)for(let y=180;y<188;y++){
    const c=media(x,y,w,h)
    minimo=Math.min(minimo,c)
    massimo=Math.max(massimo,c)
    for(const [dx,dy] of [[1,0],[0,1],[1,1]])
      salto=Math.max(salto,Math.abs(c-media(x+dx,y+dy,w,h)))
  }
  console.log({w,h,minimo,massimo,salto})
  if(!prima && w>1)assert(massimo-minimo<3 && salto<1.6 && massimo<220)
}
