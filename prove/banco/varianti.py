"""Toglie il corpo a funzioni di un programma HLSL tradotto: varianti.py file.hlsl uscita.hlsl togli=a,b | tieni=a,b [piatti] [derivate]"""
import re,sys
def funzioni(L):
    out=[];i=0
    while i<len(L):
        m=re.match(r'^(\w+) (f_\w+)\((.*)\)\s*\{?$',L[i])
        if m and (L[i].endswith('{') or L[i+1].strip()=='{'):
            d=0;j=i
            while True:
                d+=L[j].count('{')-L[j].count('}'); j+=1
                if d==0 and j>i+1: break
            out.append((m[2],m[1],m[3],i,j)); i=j
        else: i+=1
    return out
GRANDI=lambda F:[f[0] for f in F if f[4]-f[3]>12]
def varia(s,togli=None,tieni=None):
    L=s.split('\n');F=funzioni(L);via=set(togli or [])
    if tieni is not None: via=set(GRANDI(F))-set(tieni)
    for n,t,a,i,j in reversed(F):
        if n in via:
            z=''.join(f'{q.split()[-1]} = 0; ' for q in a.split(',') if q.strip().startswith('out ') )
            L[i:j]=[f'{t} {n}({a}) {{ {z}'+('' if t=='void' else f'return ({t})0;')+' }']
    return '\n'.join(L)
if __name__=='__main__':
    s=open(sys.argv[1],encoding='utf8').read();o=dict(q.split('=',1) if '=' in q else (q,'1') for q in sys.argv[3:])
    s=varia(s,[q for q in o.get('togli','').split(',') if q],o['tieni'].split(',') if 'tieni' in o else None)
    if 'piatti' in o: s='#define ANGLE_ENABLE_LOOP_FLATTEN\n'+s
    open(sys.argv[2],'w',encoding='utf8',newline='\n').write(s)
