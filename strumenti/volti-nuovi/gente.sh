# bash gente.sh uscita nome nome … : piccole foto di prova, due angoli l'una, due programmi per volta
B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"; cd "$(dirname "$0")"; W=$(cygpath -m "$PWD"); U=$1; shift
printf '%s\n' "$@" | xargs -P 3 -I{} timeout 100 "$B" -b --factory-startup -P $W/vedi.py -- {} g_{}.jpg ${ANG:-8,55} ${PX:-300} >/tmp/vedi.log 2>&1; grep -i "error" /tmp/vedi.log | head -3
python - "$U" "$@" <<'P'
import sys; from PIL import Image
I=[Image.open(f'g_{n}.jpg') for n in sys.argv[2:]]; c=min(int(__import__("os").environ.get("COL","3")),len(I)); w,h=I[0].size; o=Image.new('RGB',(w*c,h*-(-len(I)//c))); [o.paste(i,(k%c*w,k//c*h)) for k,i in enumerate(I)]; o.save(sys.argv[1]); print(o.size)
P
