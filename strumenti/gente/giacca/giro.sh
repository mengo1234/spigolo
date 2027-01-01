# una posa alla volta, e solo se resta memoria per i browser degli altri
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; O=prove/uscite/sarto/pose; mkdir -p $O
libera(){ powershell.exe -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'; }
posto(){ local n=0; while [ "$(libera)" -lt 6300 ]; do sleep 10; n=$((n+1)); [ $n -gt 360 ] && { echo "memoria mai libera: mi fermo prima di $1"; exit 4; }; done; }
for p in ${1:-giu conserte alzate seduta curva}; do posto $p; GOMITO=.6 timeout 1500 "$B" -b --factory-startup -P strumenti/gente/giacca/capo.py -- $p $O/$p > $O/$p.log 2>&1; grep -h "^manica\|^clavicola\|^simulata\|Error\|^fatto" $O/$p.log | sed "s/^/$p /"
done
