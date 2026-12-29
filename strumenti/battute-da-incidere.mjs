// Le battute della storia che non hanno ancora una voce registrata: node strumenti/battute-da-incidere.mjs (scrive diario/battute-da-incidere.json)
import { readFileSync, writeFileSync } from 'node:fs'
const r='..',I=JSON.parse(readFileSync('src/battute-incise.json','utf8')).frasi
const {MISSIONI,FINALI}=await import(r+'/src/trama.js'),{EPILOGHI,DOPO}=await import(r+'/src/trama-firma.js'),{PRESENZE,CHIAMATA}=await import(r+'/src/trama-valquieta.js')
const L=new Map(), u=(chi,testo,dove,o={})=>{ if(typeof testo!=='string')return; const suona=o.de??testo; if(I[suona]||I[chi+'/'+suona])return; const k=chi+'/'+suona; if(!L.has(k))L.set(k,{chi,testo:suona,lingua:o.de?'de':'it',...(o.de?{sottotitolo:testo}:{}),umore:o.u??null,dove}) }
const scena=(c,d)=>c.forEach(b=>Array.isArray(b)&&u(b[0],b[1],d,b[2]))
u(CHIAMATA[0],CHIAMATA[1],'chiamata')
for(const M of MISSIONI){scena(M.proposta,M.id);for(const t of M.tappe){if(t.scena)scena(t.scena,M.id);for(const q of t.radio??[])u(q[1],q[2],M.id+' in pista');for(const q of [t.ultimo,t.trovata])if(q)u(q[0],q[1],M.id+' in pista');for(const l of t.lamenti??[])u(t.chi,l,M.id+' in pista');for(const [c,x] of Object.entries(t.frasi??{}))u(c,x,M.id+' in pista')}}
for(const [k,f] of Object.entries({...FINALI,...EPILOGHI}))scena(f.scena,'finale '+k); for(const q of [...PRESENZE,...DOPO])scena(q.dice,'dopo la storia')
const v=[...L.values()]; writeFileSync('diario/battute-da-incidere.json','[\n'+v.map(x=>'  '+JSON.stringify(x)).join(',\n')+'\n]\n'); const n={}; v.forEach(x=>n[x.chi]=(n[x.chi]??0)+1); console.log(v.length,JSON.stringify(n))
