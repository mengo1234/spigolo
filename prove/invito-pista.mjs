import assert from 'node:assert/strict'
import {PerspectiveCamera, Vector3} from 'three'
import {pulsanteInvito} from '../src/invito-pista.js'
import {Incontri} from '../src/incontri.js'
import {Copione} from '../src/copione.js'

let b,aperti=0,g=null
globalThis.document={body:{dataset:{leva:'tasti'}},createElement:()=>({style:{}}),getElementById:()=>({append:x=>b=x})}
const C={x:0,z:-5,fai(){},siGira(){}},d={x:0,z:0,v:0}
const H={attivo:true,S:{fase:'scia'},d,t:0,quota:()=>0,storia:{no:new Map(),datori:[]},vicino:()=>g,proponi(){aperti++;return true}}
const I=H.incontri={H,C,q:{T:{},tipo:'sfida',min:99,t:0},parla(){aperti++;return true}}
const P={H},camera=new PerspectiveCamera(65,1,.1,100),v=new Vector3()
camera.position.y=1.6;camera.updateMatrixWorld()
const passo=()=>pulsanteInvito(P,camera,v)
const e={detail:1,stopPropagation(){}}
for(let i=0;i<600;i++){Incontri.prototype.passo.call(I,1/60);passo()}
assert.equal(aperti,0)
assert.match(b.textContent,/Parla di gara/)
b.onpointerdown(e);g={C:{...C},x:0,z:-5}
passo();b.onclick(e);assert.equal(aperti,0)
for(let i=0;i<600;i++)Copione.prototype.cerca.call(H)
assert.equal(aperti,0)
b.onpointerdown(e);b.onclick(e);assert.equal(aperti,1)
g=null
H.sfide={fase:'invita',C:{...C},vicinoC:()=>true,comando(che){assert.equal(che,'parla');aperti++;return true}}
passo();assert.match(b.textContent,/Accetta sfida/);assert.equal(aperti,1)
b.onpointerdown(e);b.onclick(e);assert.equal(aperti,2)
H.sfide.C.z=6;passo();assert.ok(b.hidden)
H.sfide.C.z=-6;d.aria=1;passo();assert.ok(b.hidden)
d.aria=0;H.dialogo={};passo();assert.ok(b.hidden)
console.log('Passaggio, sosta, persona cambiata, tocco, gara, fuori campo, salto e scena OK')
