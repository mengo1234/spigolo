// Si arriva sciando da una pista o da un impianto, e dopo si torna in pista? Cammini in discesa sul rilievo vero, a maglie di 20 m: al massimo il 3% in salita, niente bosco fitto né pareti.
const { hypot, abs, max, min, round } = Math
/** strade(M).arriva([x, z]) e .torna([x, z]): { metri, dove } o null. */
export function strade(M) {
const P=20,x0=M.min[0],z0=M.min[1],w=Math.floor((M.max[0]-x0)/P),h=Math.floor((M.max[1]-z0)/P)
const Q=new Float32Array(w*h),F=new Float32Array(w*h),C=new Uint8Array(w*h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i,x=x0+i*P,z=z0+j*P;Q[k]=M.grezza(x,z);F[k]=M.coperto(x,z);C[k]=M.piste.vicina(x,z,{}).margine>0?1:0}
for(const im of M.impianti)for(const q of [im.valle,im.monte]){const i=round((q[0]-x0)/P),j=round((q[1]-z0)/P);if(i>=0&&j>=0&&i<w&&j<h)C[j*w+i]=2}
const V=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if((a||b)&&(abs(a)==2||abs(b)==2||hypot(a,b)<1.5)&&!(a%2==0&&b%2==0))V.push([a,b,hypot(a,b)*P])
const passa=(a,b,L)=>{const p=(Q[a]-Q[b])/L;return p>-0.03&&p<0.85&&F[b]<.75&&F[a]<.75}
// giu: da k scendendo; su: chi arriva a k scendendo. contropendenza massima totale 12 m
function giro(k0,su,buono){const D=new Float32Array(w*h).fill(1e9),da=new Int32Array(w*h).fill(-1),c=[k0];D[k0]=0;let t=0;while(c.length){let m=0;for(let q=1;q<c.length;q++)if(D[c[q]]<D[c[m]])m=q;const k=c[m];c[m]=c[c.length-1];c.pop();if(k!==k0&&buono(k))return{k,D:D[k],da};const i=k%w,j=(k-i)/w;for(const[a,b,L]of V){const u=i+a,v=j+b;if(u<0||v<0||u>=w||v>=h)continue;const n=v*w+u;if(!(su?passa(n,k,L):passa(k,n,L)))continue;const e=D[k]+L+max(0,su?Q[k]-Q[n]:Q[n]-Q[k])*30;if(e<D[n]){if(D[n]>1e8)c.push(n);D[n]=e;da[n]=k}}if(++t>60000)break}return{D:null,t}}
const idx=(x,z)=>round((z-z0)/P)*w+round((x-x0)/P), nome=(k)=>{const x=x0+(k%w)*P,z=z0+Math.floor(k/w)*P,q=M.piste.vicina(x,z,{});return `${x|0},${z|0} ${C[k]==2?'impianto':'pista '+(q.pista?.nome??q.nome??q.p?.nome??'')}`}
const vai=(p,su)=>{const r=giro(idx(...p),su,k=>C[k]>0);return r.D?{metri:round(r.D),dove:nome(r.k).trim()}:null}
return { arriva: (p) => vai(p, true), torna: (p) => vai(p, false) }
}
