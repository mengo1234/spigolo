// Misure delle braccia e delle mani di adesso, per strumenti/gente/braccia.py: node strumenti/gente/braccia-da.mjs <da.json>, dalla radice. Va lanciato senza public/gente/braccia.bin, se no legge le braccia già rifatte.
import { registerHooks } from 'node:module'
import { readFile, writeFile } from 'node:fs/promises'
registerHooks({load(u,c,n){const m=n(u,c);if(u.endsWith('/persone-corpo.js'))m.source=m.source.toString()+'\nexport { VICINI, NUOVI }';return m}})
const K=await import('file:///'+process.cwd().replaceAll('\\','/')+'/src/persone-corpo.js')
globalThis.fetch=async f=>new Response(await readFile('public'+f)); const d=await K.carica(),sc=d.scala/32767
const u={ossa:Object.fromEntries(K.OSSA.map((n,i)=>[n,[i,K.RIPOSO[i]]])),scala:d.scala}
const j=JSON.parse(await readFile('public/gente/persone.json')),b=await readFile('public/gente/persone.bin'),a=new Uint8Array(b).buffer,L=j.vertici*22,F={i16:new Int16Array(a,0,L/2),i8:new Int8Array(a,0,L),u8:new Uint8Array(a,0,L),i:new Uint16Array(a.slice(L))}
const scrivi=(z)=>{const u16=new Uint16Array(z.i16.buffer,z.i16.byteOffset,z.i16.length),V=[];for(let k=0;k<z.n;k++){const o=(z.v0+k)*22,h=o>>1;V.push([z.i16[h]*sc,z.i16[h+1]*sc,z.i16[h+2]*sc,z.i8[o+6]/127,z.i8[o+7]/127,z.i8[o+8]/127,z.u8[o+9],u16[h+5]/65535,u16[h+6]/65535,...z.u8.subarray(o+14,o+22)])}return{V,I:[...z.i.subarray(z.i0,z.i0+z.m)],strato:z.strato}}
for(const n of ['braccia','mani']){u[n+'_vicino']=scrivi(K.VICINI[n]);j.pezzi[n].liv.forEach(([v0,N,i0,m],l)=>{u[n+l]=scrivi({...F,v0,n:N,i0,m,strato:j.pezzi[n].strato})})}
await writeFile(process.argv[2],JSON.stringify(u))
