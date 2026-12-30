import json,numpy as np,sys,os
T={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def apri(f):
    g=json.load(open(f)); b=open(os.path.join(os.path.dirname(f),g['buffers'][0]['uri']),'rb').read()
    def acc(i):
        a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; n=C[a['type']]; t=np.dtype(T[a['componentType']]); o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or t.itemsize*n
        return np.stack([np.frombuffer(b,t,n,o+k*st) for k in range(a['count'])]) if st!=t.itemsize*n else np.frombuffer(b,t,n*a['count'],o).reshape(-1,n)
    return g,acc
if __name__=='__main__':
    from PIL import Image,ImageDraw
    for n,foto in (('tu','m002_head_color.tga'),('maestro','f001_head_color.tga')):
        g,acc=apri(f'public/atleti/{n}.gltf')
        print(n,[(m.get('name'),len(m['primitives'])) for m in g['meshes']],[m.get('name') for m in g['materials']])
        for m in g['meshes']:
            for p in m['primitives']:
                P=acc(p['attributes']['POSITION']);U=acc(p['attributes']['TEXCOORD_0']); print(' ',g['materials'][p['material']].get('name'),P.shape,P.min(0),P.max(0),U.min(0),U.max(0),p.get('targets') and len(p['targets']), m.get('extras'))
                if 'head' in g['materials'][p['material']].get('name','').lower() or p is m['primitives'][-1]:
                    I=acc(p['indices']).reshape(-1,3); im=Image.open(os.path.join(sys.argv[1],'..','scaricati','rb',foto)).convert('RGB').resize((1100,1100)); dr=ImageDraw.Draw(im)
                    for t in I: dr.polygon([tuple(x) for x in (U[t]%1*1099).tolist()],outline=(0,255,0))
                    im.save(sys.argv[1]+f'/uv_{n}.jpg')
