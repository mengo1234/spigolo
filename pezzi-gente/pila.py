import sys,os,struct,threading,importlib.util
sys.stdout.reconfigure(encoding='utf8')
def pe(p):
    b=open(p,'rb').read(4096); o=struct.unpack_from('<I',b,60)[0]; return struct.unpack_from('<Q',b,o+24+72)[0]
print('pila di python', pe(sys.executable)/1048576, 'MB; di chrome', pe(r'C:\Program Files\Google\Chrome\Application\chrome.exe')/1048576,'MB',flush=True)
sp=importlib.util.spec_from_file_location('c',sys.argv[1]); c=importlib.util.module_from_spec(sp); sp.loader.exec_module(c)
f,mb=sys.argv[2],float(sys.argv[3]); threading.stack_size(int(mb*1048576)); r=[]
def giro():
    try: r.append(c.compila(f))
    except OSError as e: r.append('CADE: '+str(e))
t=threading.Thread(target=giro); t.start(); t.join(); print(os.path.basename(f),mb,'MB:',r,flush=True)
