// Verifica dei comandi del vero atlante senza rasterizzare né aprire finestre.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lungoGamba, toppePista } from '../src/toppe-pista.js'
import { tascheLeggere } from '../src/abiti-npc-tasche.js'
const folla=readFileSync(new URL('../src/folla.js',import.meta.url),'utf8')
assert(folla.includes('gamba: [256, 512, 256, 256]'))
assert(folla.includes('lungoGamba(i,j,lati), 1 - tagli[k]'))
assert(folla.includes('.12 + .10 * Math.abs(Math.sin(j)), .93'))
for(const n of [6,8,12])for(let j=0;j<=n;j++)
  assert.equal(lungoGamba(0,j,n),lungoGamba(1,n-j,n))
class Traccia {
  constructor(d=''){ this.p=(d.match(/-?\d+(?:\.\d+)?/g)??[]).map(Number) }
  moveTo(...p){this.p.push(...p)}
  lineTo(...p){this.p.push(...p)}
  quadraticCurveTo(...p){this.p.push(...p)}
}
function registra(fn){
  const operazioni=[],stati=[]
  let tratto=[]
  const x={
    save(){stati.push(tratto)},restore(){assert(stati.length);tratto=stati.pop()},
    setLineDash(d){tratto=d},translate(){},
    createLinearGradient(){return {stop:[],addColorStop(t,c){this.stop.push([t,c])}}},
    stroke(p){operazioni.push([p.p,this.strokeStyle,this.lineWidth,tratto])},
    fill(p){operazioni.push([p.p,this.fillStyle,0,[]])}
  }
  fn(x)
  assert.equal(stati.length,0)
  assert.deepEqual(tratto,[])
  return JSON.parse(JSON.stringify(operazioni))
}
const originale=globalThis.Path2D
try{
  globalThis.Path2D=Traccia
  const nuovi=registra(tascheLeggere),tutti=registra(toppePista)
  assert.deepEqual(tutti.slice(0,nuovi.length),nuovi)
  assert(tutti.length>nuovi.length && nuovi.length<35)
  let patta=0,ghetta=0
  for(const [p,c,w,d] of nuovi){
    for(const colore of typeof c==='string'?[c]:c.stop.map(s=>s[1])){
      const [r,g,b]=colore.slice(5,-1).split(',')
      assert(r===g&&g===b)
    }
    assert(p.length && !(p.length%2))
    for(let i=0;i<p.length;i+=2){
      const x=p[i],y=p[i+1]
      assert(x>=w/2&&x<=256-w/2&&y>=w/2&&y<=256-w/2)
      assert(y<98||y>166)
      assert(x>62||y>28)
    }
    if(d.length&&p[1]<40)patta++
    if(d.length&&p[1]>200)ghetta++
  }
  assert(patta>=2&&ghetta>=2)
  console.log(nuovi.length,'operazioni aggiunte, specchio e margini verificati su tre livelli')
}finally{
  if(originale)globalThis.Path2D=originale
  else delete globalThis.Path2D
}
