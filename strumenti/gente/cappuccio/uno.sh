# uno.sh forma modo nome: una simulazione, coda pulita
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; timeout ${T:-560} "$B" -b --factory-startup -P strumenti/gente/cappuccio/cade.py -- $1 $2 prove/uscite/capp/$3 > prove/uscite/capp/$3.log 2>&1; grep "^pronto\|^quadro\|^simulato\|^tirati\|^taglio\|^taglio\|^fatto\|Error\|line " prove/uscite/capp/$3.log | tail -${C:-12}
