B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; O=prove/uscite/sarto/pose
for p in $1; do RIVEDI=1 GOMITO=.6 timeout 900 "$B" -b --factory-startup -P strumenti/gente/giacca/capo.py -- $p $O/$p > $O/$p.log 2>&1; grep -h "^orlo\|^spinta\|Error\|^fatto" $O/$p.log | sed "s/^/$p /"; done
