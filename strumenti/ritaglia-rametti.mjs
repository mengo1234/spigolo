// Ritaglia i cartoncini dei rametti (src/rametti.js) attorno agli aghi e scrive src/rametti-stretti.js: sei punti invece di quattro, nessun ago tagliato.
//   node strumenti/ritaglia-rametti.mjs
import { writeFileSync } from 'node:fs'
import { rametto, TAGLIE, RIGHE } from '../src/rametti.js'
const M=+(process.env.M??.03), out={}
// lato: punti [y, serve]; torna le larghezze minime alle altezze date, che contengono tutti i punti
const interp=(ys,w,y)=>{let i=0;while(i<ys.length-2&&y>ys[i+1])i++;return w[i]+(w[i+1]-w[i])*(y-ys[i])/(ys[i+1]-ys[i])}
function lato(P,y0,ym,y1,m){ // a due tratti; ym null = uno solo
  let best=null; if(ym==null){for(let w0=-m;w0<=m+1e-9;w0+=m/40){let w1=-m,ok=true;for(const[y,s]of P){const t=(y-y0)/(y1-y0); if(t<1e-9){if(s>w0+1e-9)ok=false}else w1=Math.max(w1,(s-w0*(1-t))/t)} if(!ok||w1>m+1e-9)continue;const A=(w0+w1)/2*(y1-y0);if(!best||A<best.A)best={A,w:[w0,w1]}}return best}
  for(let wm=-m;wm<=m+1e-9;wm+=m/40){let w0=-m,w1=-m,ok=true;for(const[y,s]of P){if(Math.abs(y-ym)<1e-9){if(s>wm+1e-9)ok=false}else if(y<ym){const t=(ym-y)/(ym-y0);w0=Math.max(w0,(s-wm*(1-t))/t)}else{const t=(y-ym)/(y1-ym);w1=Math.max(w1,(s-wm*(1-t))/t)}}if(!ok||w0>m+1e-9||w1>m+1e-9)continue;const A=(w0+wm)/2*(ym-y0)+(wm+w1)/2*(y1-ym);if(!best||A<best.A)best={A,w:[w0,wm,w1]}}return best}
for(const sp of RIGHE)for(const q of[0,1])for(let k=0;k<3;k++){const g=rametto(sp,q),p=g.attributes.position.array,a=k*Math.PI/3,T=TAGLIE[sp],m=T.mezza[k];let y0=9,y1=-9;const S=[]
  const seg=(i,j)=>{for(let t=0;t<1;t+=.25){const f=n=>p[i*3+n]*(1-t)+p[j*3+n]*t,x=-f(1)*Math.sin(a)+f(2)*Math.cos(a),y=f(0);S.push([y,x])}};const I=g.index.array;for(let i=0;i<I.length;i+=3){seg(I[i],I[i+1]);seg(I[i+1],I[i+2]);seg(I[i+2],I[i])}
  const c=(v,a,b)=>Math.max(a,Math.min(b,v)),DS=[];const bin=new Map();for(const[y,x]of S)for(const dy of[-M,M]){const Y=c(y+dy,T.da,T.a),b=Math.round(Y*400)/400,z=bin.get(b)??[1e9,-1e9];z[0]=Math.min(z[0],c(x-M,-m,m));z[1]=Math.max(z[1],c(x+M,-m,m));bin.set(b,z)}
  const ys=[...bin.keys()];y0=Math.min(...ys);y1=Math.max(...ys);const SX=ys.map(y=>[y,-bin.get(y)[0]]),DX=ys.map(y=>[y,bin.get(y)[1]]),pieno=2*m*(T.a-T.da)
  const s=lato(SX,y0,null,y1,m),d=lato(DX,y0,null,y1,m);let sei=null;for(let f=.1;f<.95;f+=.05){const ym=y0+(y1-y0)*f,s=lato(SX,y0,ym,y1,m),d=lato(DX,y0,ym,y1,m);if(s&&d&&(!sei||s.A+d.A<sei.A))sei={A:s.A+d.A,f,s:s.w,d:d.w}}
  const n=v=>+v.toFixed(4); out[sp+q+k]=[n(y0),n(y0+(y1-y0)*sei.f),n(y1),...sei.s.map(v=>n(-v)),...sei.d.map(n)]
  console.log(sp,q,k,'resta',(sei.A/pieno*100).toFixed(0)+'% del cartoncino')}
writeFileSync(new URL('../src/rametti-stretti.js',import.meta.url),'// Scritto da strumenti/ritaglia-rametti.mjs. Per specie, rametto e vista: tre altezze lungo il rametto, poi il bordo sinistro e quello destro a ognuna. Fuori di qui la foto è vuota.\nexport const STRETTI = {\n'+Object.entries(out).map(([k,v])=>`  ${k}: [${v.join(', ')}],`).join('\n')+'\n}\n')
