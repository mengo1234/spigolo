// I corpi del gioco a riposo in OBJ (Blender: x, -z, y)
import { readFile, writeFile } from 'node:fs/promises'; import * as K from '../../../src/persone-corpo.js'; import { vesti } from '../../../src/persone-guardaroba.js'
const r0=globalThis.fetch; globalThis.fetch=async f=>new Response(await readFile('public'+f)); await K.carica(); globalThis.fetch=r0
const salva=async(n,capi,forma={})=>{ const g=K.cuci([{capi,riga:0,forma}],0),P=g.attributes.position,I=g.index.array; let o='',y=[9,-9],r=0; for(let i=0;i<P.count;i++){o+=`v ${P.getX(i).toFixed(5)} ${(-P.getZ(i)).toFixed(5)} ${P.getY(i).toFixed(5)}\n`;y=[Math.min(y[0],P.getY(i)),Math.max(y[1],P.getY(i))]} for(let k=0;k<I.length;k+=3)o+=`f ${I[k]+1} ${I[k+1]+1} ${I[k+2]+1}\n`; await writeFile('prove/uscite/capp/corpi/'+n+'.obj',o); console.log(n,P.count,I.length/3,y.map(e=>e.toFixed(3)).join(' ')) }
const D=K.DISEGNO,P=K.POSTO
await salva('giacca',[{n:'giacca',posto:P.sopra,disegno:D.liscio}]); await salva('piumino',[{n:'piumino',posto:P.sopra,disegno:D.trapunta}]); await salva('maglione',[{n:'maglione',posto:P.sopra,disegno:D.liscio}])
for(const [t,s,n] of [['sciatore',4,'uomo'],['sciatrice',7,'donna']]) { const v=vesti(t,s); console.log(n,v.capi.map(c=>c.n+(c.su?'+'+c.su:'')).join(' '),v.cappello,v.scala,JSON.stringify(v.forma)); await salva('testa-'+n,v.capi.filter(c=>/testa/.test(c.n)),v.forma) }
for(const s of [1,2,3,5,8,9,11,12,14]) { const v=vesti('sciatore',s); if(v.cappello==='berretto'){ const c=v.capi.filter(c=>c.posto===P.cappello); console.log(s,JSON.stringify(c)); await salva('berretto',c); break } }
