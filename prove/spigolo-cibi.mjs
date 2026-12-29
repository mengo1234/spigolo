// Il tema «cibi» sui Mac: ogni piatto e ogni gazebo da solo nello studio, poi i quattordici gazebi in partita. Si guarda solo il dopo: il prima è il primo foglio.
import { spawnSync } from 'node:child_process'
if (process.argv[2] === 'prima') { console.log('prima: niente da guardare'); process.exit(0) }
let male = 0; for (const [f, ...chi] of [['gazebi-partita', 'Flecknerhütte', 'Kalcheralm', 'Wasserfaller Alm', 'Jaufenalm', 'Panorama-Hütte', 'Saxnerhütte', 'Pizzeria zum Sepp', 'Waldhütte', 'Tenne Lodges']]) male = (spawnSync(process.execPath, [`prove/${f}.mjs`, ...chi], { stdio: 'inherit' }).status ?? 1) || male
process.exit(male)
