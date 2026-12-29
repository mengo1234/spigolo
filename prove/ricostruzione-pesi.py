import sys,torch,json
z=torch.load('C:/Progetti/Spigolo-dati/ricostruzione/rete/'+sys.argv[1]+'.pt'); f=lambda t:'['+','.join(('%.4g'%x) for x in t.flatten().tolist())+']'
s="// I pesi della rete di rete-nitidezza.js. Li scrive prove/ricostruzione-scuola.py: non si toccano a mano.\nexport const PESI = {\n"+',\n'.join(f"  {k}: {{ p: {f(z[k+'.weight'])}, b: {f(z[k+'.bias'])} }}" for k in 'abc' if k+'.weight' in z)+"\n}\n"
open(sys.argv[2],'w',encoding='utf8',newline='\n').write(s); print(len(s))
