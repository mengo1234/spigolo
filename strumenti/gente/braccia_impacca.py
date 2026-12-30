# braccia.json -> public/gente/braccia.bin
import json,sys,struct,numpy as np
d=json.load(open(sys.argv[1]));sc=d['scala']/32767;L=d['livelli'];o=struct.pack('<4I',*[x for l in L for x in (len(l['p']),len(l['t']))])
for l in L:
    n=len(l['p']);r=np.zeros(n,dtype=[('p','<i2',3),('n','i1',3),('t','u1'),('uv','<u2',2),('o','u1',4),('w','u1',4)]);r['p']=np.round(np.array(l['p'])/sc);r['n']=np.round(np.array(l['n'])*127);r['uv']=np.round(np.array(l['uv'])*65535);r['o']=l['o'];r['w']=l['w'];assert r.itemsize==22
    o+=r.tobytes()+np.array(l['t'],'<u2').tobytes();o+=b'\0'*(-len(o)%4)
open(sys.argv[2],'wb').write(o);print(len(o))
