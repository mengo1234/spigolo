// Rialzarsi da terra come fa una persona vera: chi è finito a pancia in giù si spinge su con le mani e passa dal ginocchio, chi è sulla schiena si tira a sedere e gira su un fianco.
// Fonte: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (creato con fondi NSF EIA-0196217), riprese 140_01 e 140_09, uso libero anche dentro un prodotto;
// presa dalla versione ripulita di Nara Motion (github.com/Mateus-Az/nara-motion). Cambiamenti: tagliata, 8 chiavi al secondo, portata sulle misure dei nostri corpi.
//
// Ogni chiave ha 59 numeri in millesimi, nello spazio di chi alla fine sta in piedi nell'origine e guarda verso +z:
// bacino (posizione, poi rotazione), petto, testa (rotazioni); poi per sinistra e destra: braccio, avambraccio, dita, palmo, coscia, stinco (direzioni) e piede (rotazione).
import { Quaternion, Vector3 } from 'three'
import { INDICE as I } from './persone-corpo.js'
const PRESE = {
  prono: { T: 3.70, n: 31, k: [
    -174,185,908,685,57,112,718,683,51,100,722,601,348,321,644,894,-236,-381,281,-355,891,287,-472,833,-498,-817,-291,828,-374,-418,-185,93,-978,-707,-406,-442,-374,-956,-284,-76,-206,-249,946,-280,-711,646,491,-684,-540,23,103,-994,52,186,-981,537,-103,-225,806,
    -178,189,910,685,55,102,719,680,35,83,727,588,337,296,673,903,-85,-416,246,-493,832,252,-546,798,-493,-782,-380,817,-396,-420,-188,88,-978,-727,-408,-421,-358,-938,-199,-267,-194,-342,919,-263,-712,650,470,-684,-558,9,123,-992,51,200,-978,554,-114,-232,792,
    -180,193,912,684,49,91,722,674,24,81,734,553,320,238,731,832,96,-541,209,-651,728,133,-596,791,-506,-726,-464,803,-402,-440,-259,134,-956,-764,-394,-397,-320,-799,-51,-588,-230,-471,850,-163,-684,710,528,-667,-523,2,126,-992,40,209,-977,580,-118,-245,768,
    -181,192,911,680,42,89,726,670,10,69,739,493,284,164,805,590,278,-748,229,-810,531,50,-719,687,-602,-571,-551,800,-407,-441,-278,150,-949,-799,-382,-346,-308,-519,188,-824,-367,-669,634,-116,-729,671,658,-564,-496,28,91,-995,43,243,-969,596,-113,-246,756,
    -181,192,907,672,41,91,734,668,-10,43,743,428,217,99,871,273,452,-847,295,-929,206,-64,-934,332,-666,-206,-708,802,-407,-437,-345,172,-922,-814,-371,-305,-326,-216,405,-885,-473,-849,201,-123,-927,334,810,-292,-497,57,59,-997,56,256,-965,573,-112,-251,772,
    -181,197,900,665,36,90,740,657,-21,32,753,410,130,73,900,281,465,-839,236,-969,60,-137,-979,144,-624,-27,-781,801,-417,-430,-370,178,-912,-813,-365,-298,-342,-120,434,-893,-338,-940,-1,30,-981,187,922,-44,-382,69,48,-996,65,261,-963,574,-120,-259,767,
    -184,209,894,659,32,81,747,634,-8,41,772,383,73,69,918,431,391,-812,88,-994,59,-366,-921,101,-585,145,-796,792,-449,-414,-374,167,-912,-815,-357,-285,-358,-220,399,-889,-206,-977,32,92,-970,226,930,2,-368,70,58,-996,64,288,-955,625,-119,-229,736,
    -191,230,884,637,28,67,768,608,-2,35,793,355,55,51,932,540,227,-808,-24,-993,110,-474,-871,130,-558,182,-810,776,-505,-377,-379,117,-918,-802,-369,-260,-391,-339,277,-897,-97,-990,98,158,-944,287,917,33,-397,67,39,-997,66,328,-942,659,-99,-177,724,
    -195,260,874,584,27,60,809,593,3,35,804,338,51,42,939,624,-14,-778,-92,-981,171,-476,-857,196,-564,126,-816,768,-552,-325,-367,65,-928,-753,-421,-224,-453,-408,74,-908,-16,-980,194,199,-901,384,908,22,-419,63,-52,-996,72,336,-939,671,-88,-154,720,
    -199,292,852,543,24,56,838,592,8,37,805,337,50,43,939,688,-234,-684,-158,-963,217,-466,-852,239,-568,81,-819,760,-592,-268,-329,86,-940,-712,-428,-216,-512,-455,-155,-875,44,-956,289,216,-849,481,900,-19,-436,67,-192,-978,82,328,-941,660,-76,-138,735,
    -203,318,814,534,8,44,844,600,0,29,799,347,41,36,936,730,-349,-586,-254,-923,286,-471,-846,250,-557,66,-828,739,-640,-208,-317,122,-940,-680,-395,-215,-578,-484,-320,-814,72,-916,392,204,-809,551,894,-76,-442,61,-381,-921,96,344,-934,647,-82,-140,746,
    -204,340,769,529,-7,33,848,614,-6,18,789,363,33,25,931,752,-426,-502,-329,-878,347,-458,-836,302,-563,11,-826,719,-681,-136,-308,150,-939,-646,-358,-206,-642,-509,-417,-752,97,-861,499,195,-789,583,885,-114,-451,42,-563,-824,104,365,-925,650,-89,-133,743,
    -196,367,719,510,-15,30,859,624,-4,10,781,376,30,14,926,740,-536,-403,-373,-829,416,-425,-813,398,-584,-89,-806,709,-703,-47,-314,137,-939,-614,-335,-181,-691,-533,-546,-643,109,-811,575,182,-788,588,871,-148,-468,2,-712,-700,104,379,-920,660,-87,-122,736,
    -179,408,659,484,-18,29,875,627,-14,-10,779,381,14,-7,925,644,-707,-284,-372,-767,521,-403,-773,489,-594,-185,-783,702,-709,65,-338,70,-938,-580,-313,-139,-738,-506,-731,-454,22,-785,618,74,-801,592,853,-256,-454,-64,-830,-552,122,385,-915,669,-95,-117,728,
    -163,442,592,475,10,35,879,630,-24,-41,775,384,-6,-36,922,472,-866,-147,-339,-681,648,-419,-731,539,-578,-243,-779,727,-664,174,-389,-47,-919,-533,-298,-97,-786,-473,-750,-456,43,-859,502,30,-860,500,883,-213,-409,-134,-905,-401,145,395,-907,676,-103,-107,722,
    -157,465,518,481,37,40,875,624,-39,-88,775,378,-17,-80,922,318,-944,44,-230,-620,747,-365,-698,614,-582,-343,-736,740,-605,292,-417,-160,-894,-474,-288,-74,-829,-354,-656,-664,259,-925,264,195,-967,-3,958,184,-179,-194,-954,-222,175,398,-900,680,-115,-95,718,
    -157,468,433,467,45,38,882,614,-68,-106,779,368,-33,-88,925,200,-942,261,63,-586,804,-115,-726,669,-539,-518,-662,722,-541,428,-413,-234,-880,-395,-278,-67,-872,-132,-807,-568,375,-920,109,331,-933,-131,929,346,-129,-268,-961,-23,268,383,-883,673,-162,-88,716,
    -149,452,372,419,70,50,904,599,-64,-77,794,348,-38,-70,934,248,-862,440,155,-677,718,56,-805,590,-405,-559,-723,734,-403,542,-350,-358,-863,-321,-289,-53,-900,10,-916,-396,365,-923,122,299,-954,12,933,289,-211,-401,-909,105,391,336,-856,666,-226,-71,707,
    -133,443,333,346,117,70,928,575,-28,-31,817,319,-21,-44,946,318,-840,437,76,-733,675,-32,-820,572,-281,-541,-790,785,-233,573,-257,-540,-800,-250,-325,-66,-909,73,-963,-256,305,-935,180,229,-971,67,951,209,-226,-489,-861,140,478,297,-826,657,-268,-39,703,
    -120,446,282,287,154,78,942,555,10,-5,831,295,-3,-36,955,440,-797,413,-35,-731,681,-115,-806,580,-213,-550,-807,814,-157,560,-234,-632,-739,-208,-340,-106,-911,81,-989,-113,213,-948,234,138,-984,106,962,108,-248,-466,-870,164,467,329,-821,662,-240,13,709,
    -105,462,205,249,161,71,952,550,51,20,833,286,25,-29,957,534,-749,392,-32,-739,673,-142,-755,639,-291,-585,-756,744,-137,652,-176,-698,-693,-176,-291,-82,-936,82,-990,100,110,-963,246,64,-988,142,963,24,-268,-467,-857,218,470,277,-837,624,-227,56,745,
    -79,505,109,234,135,59,961,552,107,65,824,284,63,1,957,617,-710,339,56,-774,630,-105,-757,644,-278,-599,-751,628,-172,757,-93,-772,-628,-114,-201,-72,-970,61,-965,251,28,-938,344,38,-983,178,956,-16,-294,-486,-812,319,490,109,-863,532,-231,80,810,
    -56,544,25,237,104,48,965,546,151,96,818,279,80,20,957,725,-660,182,101,-822,559,-58,-827,558,-250,-529,-810,507,-220,833,-7,-833,-552,-57,-142,-75,-985,2,-957,290,-55,-927,372,96,-959,264,946,6,-323,-508,-708,488,451,-152,-875,412,-247,41,875,
    -46,593,-18,230,84,32,969,540,149,91,823,312,80,16,947,764,-640,-52,201,-886,413,92,-925,354,-328,-368,-868,413,-296,861,65,-871,-486,-48,-133,-83,-986,-37,-986,148,-81,-946,315,105,-976,186,909,20,-415,-508,-649,566,375,-382,-843,301,-281,-60,909,
    -52,666,-32,204,51,20,977,531,105,78,837,339,79,11,937,707,-650,-273,291,-932,205,237,-966,73,-535,-197,-817,381,-430,817,110,-902,-416,-54,-131,-88,-986,-89,-990,-92,-108,-970,213,81,-994,-13,863,78,-499,-361,-750,551,248,-489,-835,236,-248,-104,934,
    -56,722,-58,212,21,13,977,510,57,70,855,339,68,9,938,624,-623,-467,270,-961,-4,212,-962,-161,-742,-54,-665,329,-533,779,165,-929,-330,-51,-133,-98,-985,-144,-955,-258,-123,-989,76,57,-969,-234,829,177,-530,-280,-805,523,179,-602,-777,165,-231,-112,952,
    -72,759,-87,231,6,10,973,473,35,58,879,321,61,-5,945,516,-573,-635,209,-964,-158,105,-939,-324,-832,94,-544,274,-615,739,206,-939,-276,-45,-138,-118,-982,-171,-917,-360,-100,-995,-5,62,-938,-340,809,247,-533,-232,-838,493,174,-691,-701,106,-238,-107,959,
    -98,784,-88,188,16,13,982,417,30,47,907,281,66,-14,957,367,-554,-745,167,-961,-219,2,-918,-396,-909,163,-380,292,-668,685,239,-946,-218,-45,-118,-132,-983,-210,-896,-391,-53,-998,6,85,-932,-353,766,287,-575,-128,-885,448,128,-721,-681,76,-213,-121,966,
    -101,795,-70,150,14,14,988,358,43,42,931,223,78,-23,971,219,-573,-789,134,-963,-235,-85,-914,-396,-955,187,-226,253,-707,661,268,-950,-161,32,-62,-142,-987,-240,-902,-359,-65,-996,51,48,-953,-299,775,224,-590,-92,-912,399,98,-723,-684,71,-192,-132,970,
    -90,803,-37,128,-9,-1,992,315,40,31,948,154,65,-40,985,169,-599,-782,107,-968,-228,-185,-866,-463,-902,336,-268,190,-723,665,268,-947,-178,70,-32,-132,-988,-240,-927,-288,-128,-986,107,-8,-973,-228,831,121,-542,-120,-937,328,108,-726,-679,71,-216,-133,965,
    -74,804,-10,123,-18,-21,992,295,28,12,955,107,43,-47,992,189,-631,-752,95,-979,-181,-199,-861,-468,-864,380,-331,164,-725,669,256,-937,-239,44,-25,-121,-991,-265,-928,-262,-138,-972,190,-14,-994,-107,878,40,-476,-131,-953,272,85,-721,-687,73,-215,-143,963] },
  supino: { T: 4.03, n: 34, k: [
    -161,134,-775,773,-245,38,-584,665,-131,69,-732,602,-311,346,-649,989,-31,-143,898,347,-268,994,-49,-97,82,-255,963,803,98,588,150,-165,975,454,-450,350,-686,-640,-187,745,-399,434,807,-347,-130,928,406,-913,24,511,638,576,-474,-795,376,-11,-16,277,-961,
    -166,134,-772,772,-234,23,-590,643,-115,57,-755,511,-300,285,-752,990,69,-109,866,453,-208,995,60,-74,90,-318,944,795,116,596,160,-181,970,453,-444,326,-701,-586,-111,802,-260,499,825,-236,-77,968,323,-946,5,488,681,545,-369,-797,475,54,-62,243,-966,
    -171,132,-765,769,-220,7,-600,618,-103,47,-778,394,-278,224,-846,977,206,5,803,588,-67,973,217,42,57,-419,905,792,144,593,169,-208,964,450,-442,305,-713,-491,-48,869,-113,523,844,-108,-63,992,241,-969,-35,454,696,556,-255,-754,603,160,-102,205,-960,
    -178,129,-754,760,-205,-11,-617,587,-107,39,-801,314,-268,174,-894,937,303,164,698,695,152,899,353,247,-1,-565,823,788,172,591,180,-236,955,447,-448,290,-717,-359,-14,932,1,486,873,-8,-103,994,164,-981,-100,413,665,621,-165,-674,718,266,-106,165,-943,
    -187,127,-746,749,-184,-29,-636,532,-122,38,-837,254,-276,119,-919,872,341,345,582,705,399,794,365,481,-52,-747,658,782,209,587,195,-276,941,440,-461,272,-721,-211,-38,976,88,376,921,56,-193,979,97,-975,-198,369,587,720,-78,-583,808,354,-104,122,-921,
    -199,126,-738,733,-157,-43,-660,455,-140,36,-878,173,-285,63,-940,788,313,527,479,636,601,686,260,676,-78,-898,428,783,254,568,192,-322,927,433,-451,239,-743,-84,-111,990,140,235,961,89,-294,951,39,-953,-298,327,510,795,6,-506,862,411,-102,78,-902,
    -205,124,-725,707,-135,-39,-693,370,-140,16,-918,84,-276,14,-957,708,238,664,360,547,753,550,171,816,-92,-959,264,768,312,559,206,-366,907,423,-404,186,-789,-30,-188,982,161,140,977,115,-359,926,38,-930,-365,299,475,828,52,-475,879,430,-92,45,-897,
    -211,124,-710,700,-107,-7,-706,300,-140,2,-944,12,-253,-21,-967,667,137,732,229,447,863,405,93,908,-69,-988,134,749,372,547,228,-413,882,415,-359,125,-826,-61,-264,962,160,75,984,107,-410,906,32,-909,-415,302,452,840,85,-488,868,430,-92,22,-898,
    -217,124,-692,686,-73,22,-723,257,-140,-3,-956,-33,-229,-38,-972,696,16,717,98,344,933,256,19,966,-48,-998,32,733,432,525,244,-466,850,392,-327,80,-856,-150,-364,918,151,33,988,103,-444,890,65,-890,-451,292,466,835,139,-546,826,382,-85,-17,-920,
    -216,124,-678,637,-82,19,-766,203,-135,3,-970,-90,-207,-49,-973,757,-142,634,58,244,968,183,-50,982,-148,-986,-23,698,470,540,265,-493,828,377,-299,46,-875,-269,-490,827,135,-35,990,95,-496,863,146,-850,-504,251,504,827,175,-583,793,346,-75,-46,-934,
    -203,123,-668,559,-121,-12,-820,143,-124,8,-982,-151,-182,-55,-970,785,-410,452,124,122,983,226,-119,965,-547,-821,36,655,487,578,275,-503,819,355,-287,38,-889,-391,-657,638,123,-132,983,95,-540,836,342,-768,-536,176,541,822,193,-605,772,326,-65,-63,-941,
    -191,123,-654,484,-144,-37,-862,70,-111,17,-991,-222,-152,-51,-962,757,-631,126,138,-233,954,244,-529,795,-863,-487,-52,633,498,593,276,-514,812,322,-285,46,-902,-495,-804,308,154,-263,951,134,-596,791,654,-535,-513,112,571,813,200,-622,757,311,-59,-70,-946,
    -190,124,-635,426,-139,-32,-893,-10,-99,33,-994,-274,-131,-39,-952,649,-715,-239,22,-578,812,52,-857,504,-975,-145,-136,646,511,567,267,-531,804,296,-291,63,-907,-526,-836,-108,192,-432,879,199,-732,646,929,-44,-317,85,589,803,215,-638,739,293,-56,-81,-951,
    -188,125,-619,367,-136,-33,-919,-87,-93,52,-990,-290,-116,-19,-950,520,-708,-476,-62,-702,709,-81,-925,371,-992,101,39,678,517,522,244,-545,802,293,-300,84,-904,-483,-775,-404,189,-627,753,278,-877,384,947,307,31,53,611,790,238,-656,716,288,-66,-90,-951,
    -181,126,-603,299,-148,-22,-942,-153,-105,63,-980,-292,-106,-1,-950,496,-696,-518,-112,-779,615,-138,-957,251,-979,172,113,699,533,477,223,-554,802,278,-289,94,-911,-441,-761,-475,173,-757,629,228,-940,249,931,284,224,-3,626,779,266,-673,690,275,-49,-117,-953,
    -168,123,-584,223,-168,-14,-960,-189,-116,59,-973,-287,-91,1,-954,479,-689,-544,-151,-869,469,-101,-978,181,-993,111,42,675,569,470,217,-575,788,250,-264,76,-928,-457,-762,-458,175,-854,487,97,-985,133,959,128,246,-86,637,766,295,-681,670,258,19,-168,-951,
    -159,129,-558,215,-161,-21,-963,-190,-121,54,-973,-272,-65,-5,-960,388,-691,-609,-104,-897,428,-66,-985,158,-997,70,22,637,606,477,221,-637,738,220,-248,40,-942,-459,-746,-482,178,-892,416,38,-998,32,982,43,183,-193,640,743,333,-707,623,276,53,-188,-941,
    -152,166,-517,246,-143,-31,-958,-166,-121,45,-978,-256,-45,-20,-965,270,-775,-568,1,-939,336,-33,-989,145,-999,36,19,600,618,508,213,-743,633,143,-226,-1,-963,-398,-806,-436,141,-939,308,-2,-997,-74,992,-11,122,-294,644,706,339,-803,486,270,98,-183,-940,
    -151,250,-468,282,-106,-60,-951,-144,-120,31,-982,-249,-27,-50,-967,180,-930,-310,132,-984,-36,26,-995,80,-999,-26,-6,580,517,627,180,-864,466,100,-220,-55,-969,-182,-948,-245,-34,-994,-13,-36,-984,-172,997,-47,61,-416,536,731,403,-882,225,204,155,-213,-942,
    -158,348,-411,292,-61,-96,-950,-133,-76,-2,-988,-247,-13,-88,-965,197,-953,-230,205,-970,-126,35,-943,-303,-992,6,-114,585,345,732,166,-955,237,93,-207,-100,-969,-43,-975,-216,-38,-993,-115,-40,-974,-224,998,-51,46,-542,288,786,502,-859,-75,114,208,-249,-939,
    -173,414,-351,289,-25,-114,-950,-135,-4,-56,-989,-230,-16,-93,-969,370,-919,-104,353,-932,-1,229,-893,-364,-917,-88,-366,630,205,748,146,-987,56,98,-214,-114,-965,45,-972,-228,-21,-988,-149,-10,-978,-209,994,-32,105,-566,126,814,558,-818,-137,103,220,-287,-926,
    -175,451,-287,286,21,-147,-946,-147,52,-131,-979,-228,-30,-65,-971,579,-801,126,526,-818,216,591,-791,7,-664,-503,-531,670,99,736,105,-988,-98,87,-228,-112,-963,88,-966,-245,-15,-975,-221,18,-969,-245,967,-46,248,-577,47,815,581,-793,-181,100,236,-287,-923,
    -155,468,-209,259,70,-172,-948,-177,117,-208,-954,-248,-35,-46,-967,683,-655,318,615,-681,395,755,-568,318,-299,-736,-599,646,17,763,13,-967,-249,43,-219,-80,-971,72,-957,-281,-33,-961,-273,43,-934,-352,949,-72,304,-691,-18,720,620,-759,-195,100,292,-266,-913,
    -125,477,-118,239,106,-169,-950,-202,169,-256,-930,-259,-17,-90,-962,663,-581,471,583,-612,533,692,-484,531,-48,-770,-635,570,-58,819,-159,-906,-387,-6,-180,38,-982,-20,-948,-317,-126,-942,-311,-198,-864,-449,288,-329,645,-791,-21,611,676,-732,-78,186,291,-326,-879,
    -94,472,-42,226,112,-143,-957,-230,170,-257,-923,-259,-21,-89,-962,565,-571,594,475,-606,637,502,-519,689,82,-767,-635,504,-77,860,-278,-846,-455,-3,-150,163,-975,-98,-934,-343,-202,-922,-329,-438,-776,-453,-885,304,336,-800,56,597,638,-769,-26,252,267,-338,-867,
    -61,474,-6,181,109,-123,-969,-265,148,-240,-922,-247,-50,-67,-965,488,-556,673,393,-596,700,336,-578,742,165,-741,-651,493,-97,865,-301,-814,-496,-25,-154,202,-966,-132,-944,-301,-235,-930,-280,-476,-751,-457,-874,348,336,-784,61,617,594,-801,-72,237,261,-306,-884,
    -33,499,-5,114,106,-98,-983,-303,111,-197,-926,-222,-77,-15,-972,483,-503,715,304,-568,762,125,-585,798,156,-783,-600,523,-169,835,-328,-747,-578,-127,-181,206,-953,-173,-962,-210,-273,-945,-179,-428,-736,-520,-177,-274,619,-774,-72,628,555,-791,-250,99,295,-221,-921,
    -15,527,-22,40,88,-73,-992,-337,70,-140,-928,-195,-105,20,-975,701,-374,602,-5,-578,813,-50,-577,813,79,-813,-574,574,-228,786,-312,-732,-606,-157,-201,130,-958,-252,-958,-127,-316,-946,-48,-259,-870,-403,934,-202,-217,-738,-162,653,445,-759,-469,-76,322,-58,-941,
    1,562,-38,-21,57,-51,-997,-357,36,-86,-929,-174,-135,44,-974,829,-403,380,-139,-672,726,-87,-778,616,-27,-616,-780,570,-309,759,-221,-735,-640,-134,-181,8,-974,-312,-949,-23,-314,-939,128,-220,-970,3,896,-204,-393,-584,-265,765,241,-753,-610,-105,265,48,-957,
    18,619,-44,-60,29,-33,-997,-359,6,-38,-932,-154,-157,65,-973,829,-539,112,-133,-789,598,-20,-919,385,-267,-368,-884,452,-449,770,-133,-743,-656,-99,-126,-24,-987,-345,-933,-97,-246,-892,376,-142,-966,212,879,-222,-421,-448,-420,787,73,-758,-646,-81,225,115,-964,
    38,687,-45,-91,5,-6,-996,-355,-18,-1,-935,-136,-161,83,-974,661,-709,-212,-108,-863,493,-33,-988,139,-536,-99,-832,358,-582,729,-80,-779,-622,-55,-103,-32,-992,-373,-911,-175,-154,-881,447,-68,-967,243,857,-182,-481,-352,-585,729,-73,-784,-615,-47,187,152,-969,
    57,747,-50,-129,-1,15,-991,-361,-35,34,-931,-134,-142,89,-977,323,-797,-497,-61,-886,460,-146,-985,91,-780,62,-612,279,-685,672,-41,-826,-562,-23,-92,-37,-995,-389,-871,-297,-67,-896,438,15,-981,193,807,-102,-581,-319,-689,650,-166,-831,-530,-51,151,159,-974,
    61,786,-54,-160,-4,30,-987,-368,-46,63,-927,-140,-107,93,-980,58,-805,-590,-67,-884,463,-200,-964,170,-935,139,-319,224,-743,630,6,-862,-506,-13,-90,-47,-995,-368,-825,-427,17,-902,430,117,-978,167,755,-21,-654,-298,-757,581,-219,-862,-457,-52,92,168,-980,
    51,804,-55,-172,-9,31,-985,-366,-50,78,-926,-142,-85,100,-981,33,-822,-569,-162,-854,493,-253,-939,232,-941,183,-284,204,-771,604,47,-878,-476,-10,-86,-58,-995,-340,-793,-505,83,-898,432,194,-966,171,726,24,-687,-275,-795,541,-228,-875,-428,-30,70,181,-981] },
}
const W = 59, Z = new Float64Array(W), qa = new Quaternion(), qb = new Quaternion(), qc = new Quaternion(), uno = new Quaternion(), va = new Vector3(), vb = new Vector3(), Y = new Vector3(0, 1, 0)
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
function chiave(p, u) { const x = Math.min(p.n - 1.001, Math.max(0, u * (p.n - 1))), i = Math.floor(x), f = x - i, a = Math.max(0, i - 1) * W, b = i * W, c = (i + 1) * W, d = Math.min(p.n - 1, i + 2) * W, k = p.k; for (let j = 0; j < W; j++) { const A = k[a + j], B = k[b + j], C = k[c + j], D = k[d + j]; Z[j] = (B + .5 * f * (C - A + f * (2 * A - 5 * B + 4 * C - D + f * (3 * (B - C) + D - A)))) * .001 } }
// metà della gente si alza dall'altra parte
const COPPIE = [[15, 37], [18, 40], [21, 43], [24, 46], [27, 49], [30, 52], [33, 55]]
function specchia() { Z[0] *= -1; for (const o of [3, 7, 11, 33, 55]) { Z[o + 1] *= -1; Z[o + 2] *= -1 } for (let s = 15; s < 33; s += 3) { Z[s] *= -1; Z[s + 22] *= -1 } for (const [a, b] of COPPIE) for (let j = 0; j < (a === 33 ? 4 : 3); j++) { const t = Z[a + j]; Z[a + j] = Z[b + j]; Z[b + j] = t } }
const rot = (q, o) => q.set(Z[o], Z[o + 1], Z[o + 2], Z[o + 3]).normalize()
const locale = (P, osso, q, k) => { const i = I[osso] * 4; qc.copy(uno).slerp(q, k); P.q[i] = qc.x; P.q[i + 1] = qc.y; P.q[i + 2] = qc.z; P.q[i + 3] = qc.w }
/** Mette la persona P nella posa della presa al punto u (0 = a terra, 1 = in piedi). */
function posa(P, presa, u, specchio) {
  chiave(presa, u); if (specchio) specchia(); const { q, L } = P, alto = L.bacino / .935
  P.bx = Z[0] - P.r[0]; P.by = Math.max(.125, Z[1] * alto) - L.bacino; P.bz = Z[2] - P.r[2]; rot(qa, 3); q[I.Pelvis * 4] = qa.x; q[I.Pelvis * 4 + 1] = qa.y; q[I.Pelvis * 4 + 2] = qa.z; q[I.Pelvis * 4 + 3] = qa.w
  rot(qb, 7); qa.invert().multiply(qb); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w); for (const o of ['Spine', 'Spine1', 'Spine2']) locale(P, o, qa, 1 / 3)
  qb.invert(); rot(qa, 11); qb.multiply(qa); if (qb.w < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w); locale(P, 'Neck', qb, .4); locale(P, 'Head', qb, .6)
  for (const o of OSSA) { const i = I[o] * 4; q[i] = q[i + 1] = q[i + 2] = 0; q[i + 3] = 1 } P.dita('L', .22, .2); P.dita('R', .22, .2); P.avanti()
  const arto = (a, b, c, o, muro) => { const p = P.P, r = P.r, A = I[a] * 3, l = (x, y) => Math.hypot(r[I[y] * 3] - r[I[x] * 3], r[I[y] * 3 + 1] - r[I[x] * 3 + 1], r[I[y] * 3 + 2] - r[I[x] * 3 + 2]), l1 = l(a, b), l2 = l(b, c); va.set(Z[o], Z[o + 1], Z[o + 2]).normalize(); vb.set(Z[o + 3], Z[o + 4], Z[o + 5]).normalize(); P.due(I[a], I[b], I[c], p[A] + va.x * l1 + vb.x * l2, Math.max(muro, p[A + 1] + va.y * l1 + vb.y * l2), p[A + 2] + va.z * l1 + vb.z * l2, va.x - vb.x * .3, va.y - vb.y * .3, va.z - vb.z * .3) }
  for (const [l, o] of [['L', 15], ['R', 37]]) {
    arto(l + '_UpperArm', l + '_Forearm', l + '_Hand', o, .05); P.palmo(l, Z[o + 6], Z[o + 7], Z[o + 8], Z[o + 9], Z[o + 10], Z[o + 11], .85); arto(l + '_Thigh', l + '_Calf', l + '_Foot', o + 12, .06)
    // il piede: la rotazione nel mondo, riportata sotto lo stinco
    rot(qa, o + 18).multiply(qb.setFromAxisAngle(Y, l === 'L' ? -.28 : .28)); const c = I[l + '_Calf'] * 4, f = I[l + '_Foot'] * 4; qb.set(P.R[c], P.R[c + 1], P.R[c + 2], P.R[c + 3]).invert().multiply(qa); q[f] = qb.x; q[f + 1] = qb.y; q[f + 2] = qb.z; q[f + 3] = qb.w
  }
}
/** La posa a terra di chi ha preso un colpo ma è sveglio: il fianco e le ginocchia sulla neve, il petto tenuto su da due mani che premono.
 *  Sta fra la caduta e l'alzarsi (levata) e può durare quanto serve: rialzati(c, avanti, { attesa: 2 }). `fiato` in radianti: il petto sale e scende. */
const FIANCO = { bacino: [-.16, .125, .80], anche: [16, 50, -12], petto: [40, 24, 6], capo: [58, 8, -6], mani: [[.10, 1.36], [-.36, 1.24]], ginocchia: [[-.50, .85], [-.52, .66]], piedi: [[-.36, .47], [-.17, .30]] } // [alzata, rotolata, sterzata] in gradi; poi x, z a terra: sinistra, destra
const MANI = [[0, 0], [0, 0]], RAD = Math.PI / 180, assi = (q, [su, rolla, svolta]) => q.setFromAxisAngle(va.set(0, 1, 0), svolta * RAD).multiply(qc.setFromAxisAngle(va.set(1, 0, 0), (90 - su) * RAD)).multiply(qc.setFromAxisAngle(va.set(0, 1, 0), rolla * RAD)), gira2 = (q, m) => (m ? q.set(q.x, -q.y, -q.z, q.w) : q)
function sulFianco(P, specchio, fiato = 0) {
  const F = FIANCO, m = specchio ? -1 : 1, { q } = P; P.bx = F.bacino[0] * m - P.r[0]; P.by = F.bacino[1] - P.r[1]; P.bz = F.bacino[2] - P.r[2]
  gira2(assi(qa, F.anche), specchio); q[I.Pelvis * 4] = qa.x; q[I.Pelvis * 4 + 1] = qa.y; q[I.Pelvis * 4 + 2] = qa.z; q[I.Pelvis * 4 + 3] = qa.w
  gira2(assi(qb, [F.petto[0] + fiato, F.petto[1], F.petto[2]]), specchio); qa.invert().multiply(qb); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w); for (const o of ['Spine', 'Spine1', 'Spine2']) locale(P, o, qa, 1 / 3)
  qb.invert(); gira2(assi(qa, F.capo), specchio); qb.multiply(qa); if (qb.w < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w); locale(P, 'Neck', qb, .4); locale(P, 'Head', qb, .6)
  for (const o of OSSA) { const i = I[o] * 4; q[i] = q[i + 1] = q[i + 2] = 0; q[i + 3] = 1 } P.dita('L', .08, .1, .8); P.dita('R', .08, .1, .8); P.avanti()
  for (const [l, i] of [['L', specchio ? 1 : 0], ['R', specchio ? 0 : 1]]) {
    const h = F.mani[i], g = F.ginocchia[i], f = F.piedi[i]; preme(P, l, h[0] * m, .06, h[1], 1); const j = l === 'L' ? 0 : 1; MANI[j][0] = h[0] * m; MANI[j][1] = h[1]
    const a = I[l + '_Thigh'] * 3, fx = f[0] * m, fy = .075 + i * .02, fz = f[1]
    P.due(I[l + '_Thigh'], I[l + '_Calf'], I[l + '_Foot'], fx, fy, fz, g[0] * m - (P.P[a] + fx) / 2, .07 + i * .05 - (P.P[a + 1] + fy) / 2, g[1] - (P.P[a + 2] + fz) / 2); P.gira(l + '_Foot', 34)
  }
}
/** La mano preme: il polso sul punto, il palmo in giù, le dita in avanti e un po' in fuori, il gomito dietro. */
function preme(P, l, x, y, z, quanto, peso = quanto) { const s = l === 'L' ? 1 : -1; const p = P.P, a = I[l + '_UpperArm'] * 3, b = I[l + '_Forearm'] * 3, c = I[l + '_Hand'] * 3, g = (i) => (p[b + i] - (p[a + i] + p[c + i]) / 2) * 6 * (1 - peso) /* il gomito parte da dov'è */; P.mano(l, x, y, z, s * .55 * peso + g(0), .1 * peso + g(1), -.8 * peso + g(2), quanto); P.palmo(l, s * .35, -.02, .92, 0, -1, 0, Math.min(1, peso * 9)) }
// L'IK può raggiungere la mano o lo scarpone col gomito o il ginocchio
// sotto il pendio. Si correggono solo le due ossa, lasciando invariata
// l'inclinazione del palmo o dello scarpone. Sale lungo la verticale del
// mondo anche quando il corpo della persona è inclinato con la pista.
const verticale = new Vector3(), spostamento = new Vector3()
function appoggiaOsso(P, a, b, sale) {
  const { q, R, P: p } = P
  va.fromArray(p, b * 3).sub(vb.fromArray(p, a * 3))
  const lunghezza2 = va.lengthSq(), lunghezza = Math.sqrt(lunghezza2)
  // Riavvicina la seconda estremità al suo punto di presa.
  vb.copy(va).sub(spostamento)
  const h = Math.max(-lunghezza, Math.min(lunghezza, va.dot(verticale) + sale))
  vb.addScaledVector(verticale, -vb.dot(verticale))
  if (vb.lengthSq() < 1e-8) return
  vb.setLength(Math.sqrt(Math.max(0, lunghezza2 - h * h))).addScaledVector(verticale, h)
  spostamento.add(vb).sub(va)
  // Correzione nello spazio dell'osso, annullata sul figlio. P.avanti()
  // a fine quadro ricalcola tutte le matrici, comprese dita e punte.
  qa.setFromUnitVectors(va.normalize(), vb.normalize())
  qb.fromArray(R, a * 4).normalize()
  qa.multiply(qb).premultiply(qb.invert())
  qc.fromArray(q, a * 4).multiply(qa).normalize().toArray(q, a * 4)
  qc.fromArray(q, b * 4).premultiply(qa.invert()).normalize().toArray(q, b * 4)
}
export function appoggiaSnodo(P, a, b, d, sale, cp = 1, sp = 0) {
  if (sale <= 0) return
  verticale.set(0, cp, -sp)
  spostamento.set(0, 0, 0)
  appoggiaOsso(P, a, b, sale)
  appoggiaOsso(P, b, d, -spostamento.dot(verticale))
}

// INDICE viene popolato da caricaCorpi(), anche dopo l'import del modulo.
// Si risolvono le ossa solo alla prima levata, quando esiste la posa.
const ARTI = []
function arti() {
  if (!ARTI.length) for (const l of ['L', 'R']) {
    ARTI.push([I[l + '_UpperArm'], I[l + '_Forearm'], I[l + '_Hand'], .05, .04],
      [I[l + '_Thigh'], I[l + '_Calf'], I[l + '_Foot'], .065, .075])
  }
  return ARTI
}
const OSSA = []; for (const l of ['L', 'R']) for (const o of ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot']) OSSA.push(l + '_' + o)
/** Verso dove punta la testa nella prima chiave, attorno a y e rispetto a dove guarderà in piedi: chi arriva da una caduta vera ci si allinea prima di alzarsi. */
export function versoTesta(c, avanti) { chiave(PRESE[avanti > 0 ? 'prono' : 'supino'], 0); if (caso(c.seme * 5.3) > .5) specchia(); vb.set(0, 1, 0).applyQuaternion(rot(qa, 7)); return Math.atan2(vb.x, vb.z) }
/** Chi è steso comincia ad alzarsi (chi è a pancia in giù prima si raccoglie sul fianco e sulle mani, e ci resta `attesa` secondi): c = Corpo (movimenti.js), avanti = 1 se è caduto a faccia in giù, -1 se è sulla schiena. Da qui ci pensa quadro(); finito, c.leva torna null. */
export function rialzati(c, avanti, { attesa = 0 } = {}) {
  const P = c.posa, p = PRESE[avanti > 0 ? 'prono' : 'supino'], specchio = caso(c.seme * 5.3) > .5, da = new Float32Array(P.q), piega = P.piega, alza = (c.alza || 0)
  // dove finirà in piedi: il bacino di adesso deve combaciare col bacino della prima chiave
  chiave(p, 0); if (specchio) specchia(); qa.setFromAxisAngle(va.set(1, 0, 0), piega); vb.set(P.P[0], P.P[1], P.P[2]).applyQuaternion(qa); const x0 = vb.x, y0 = vb.y + alza, z0 = vb.z, px = Z[0], pz = Z[2], co = Math.cos(c.giro), si = Math.sin(c.giro), dx = (x0 - px) * c.k, dz = (z0 - pz) * c.k
  qb.set(da[0], da[1], da[2], da[3]); qa.multiply(qb)
  const yp = c.y; c.x += dx * co + dz * si; c.z += -dx * si + dz * co; const y = c.suolo ? c.suolo(c.x, c.z) : c.y, z = pz * c.k, yb = c.suolo ? c.suolo(c.x + Math.sin(c.giro) * z, c.z + Math.cos(c.giro) * z) : y; c.y = y
  // il pendio lo mette P.piega (vedi levata): qui si toglie, se no conterebbe due volte
  const pend = Math.max(-.45, Math.min(.45, Math.abs(z) > .05 ? Math.atan((y - yb) / z) : 0)); qb.setFromAxisAngle(va.set(1, 0, 0), -pend); qa.premultiply(qb); da[0] = qa.x; da[1] = qa.y; da[2] = qa.z; da[3] = qa.w; vb.set(px, (y0 * c.k + yp - y) / c.k, pz).applyQuaternion(qb)
  const T = p.T * ((avanti > 0 ? .80 : .98) + .16 * caso(c.seme * 2.9)), prima = avanti > 0 ? RACCOLTA + .25 + attesa : 0
  c.leva = { p, specchio, segni: {}, era: null, t: 0, prima, T: prima + T * (prima ? 1 - DA : 1), da, x: vb.x, y: vb.y, z: vb.z, pend }; c.alza = 0; c.crollo = 0; P.piega = 0; c.nuovo = true
}
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const VELOCE = 13, PASSO = 4.2 /* m/s: il più svelto che va un piede */, STACCA = [.58, .70], VICINO = [[.06, .98], [-.37, .90]] /* dove si ripiantano le mani quando le ginocchia reggono */, RACCOLTA = .85, DA = .37 // secondi per raccogliersi sul fianco; da che punto della presa si riparte (prima c'era un corpo dritto su mani e punte)
let sotto = null, fianco = null
/** Quanto sta sopra la neve un osso, tenendo conto del corpo inclinato e del pendio (serve P.avanti() già fatto). */
function quota(c, i) { const { P: p, piega } = c.posa, cp = Math.cos(piega), sp = Math.sin(piega), cg = Math.cos(c.giro), sg = Math.sin(c.giro), x = p[i * 3], y = p[i * 3 + 1] * cp - p[i * 3 + 2] * sp, z = p[i * 3 + 1] * sp + p[i * 3 + 2] * cp; return y - (c.suolo ? (c.suolo(c.x + (x * cg + z * sg) * c.k, c.z + (-x * sg + z * cg) * c.k) - c.y) / c.k : 0) }
/** Dentro quadro(): sopra la posa normale mette quella di chi si alza, e alla fine la lascia. */
export function levata(c, dt) {
  const P = c.posa, l = c.leva, q = P.q; l.t += dt; const u = l.prima ? DA + (1 - DA) * Math.max(0, l.t - l.prima) / (l.T - l.prima) : l.t / l.T; if (u >= 1) { c.leva = null; P.piega = 0; return }
  sotto ??= new Float32Array(q.length); sotto.set(q); const bx = P.bx, by = P.by, bz = P.bz; posa(P, l.p, u, l.specchio)
  const lato = l.prima ? 1 - liscio(DA, DA + .17, u) : 0, prima = l.prima ? 1 - liscio(0, RACCOLTA, l.t) : 1 - liscio(0, .29, u), dopo = liscio(.80, 1, u), mischia = (a, k, nome) => { /* da che parte girare si sceglie una volta per passaggio: a metà strada un ginocchio non cambia idea */ const S = l.segni[nome] ??= Int8Array.from({ length: q.length / 4 }, (_, j) => { const i = j * 4; return q[i] * a[i] + q[i + 1] * a[i + 1] + q[i + 2] * a[i + 2] + q[i + 3] * a[i + 3] < 0 ? -1 : 1 }); for (let i = 0; i < q.length; i += 4) { const g = S[i / 4] * k; let n = 0; for (let j = 0; j < 4; j++) { q[i + j] = q[i + j] * (1 - k) + a[i + j] * g; n += q[i + j] ** 2 } n = 1 / Math.sqrt(n || 1); for (let j = 0; j < 4; j++) q[i + j] *= n } }
  if (l.prima) { fianco ??= new Float32Array(q.length); const x = P.bx, y = P.by, z = P.bz; fianco.set(q); sulFianco(P, l.specchio, 1.8 * Math.sin(l.t * 5.2)); const k = 1 - lato; if (k > 0) { mischia(fianco, k, 'fianco'); P.bx += (x - P.bx) * k; P.by += (y - P.by) * k; P.bz += (z - P.bz) * k } }
  if (prima > 0) { mischia(l.da, prima, 'da'); P.bx += (l.x - P.r[0] - P.bx) * prima; P.by += (l.y - P.r[1] - P.by) * prima; P.bz += (l.z - P.r[2] - P.bz) * prima }
  // nel passaggio dalla posa di chi è steso, mani, gomiti, ginocchia e piedi restano sopra la neve
  P.piega = l.pend * (1 - liscio(.35, .85, u))
  if (l.prima && prima > 0) { P.avanti(); for (const s of ['L', 'R']) { const f = I[s + '_Foot'] * 3, g = I[s + '_Calf'] * 3, a = I[s + '_Thigh'] * 3, p = P.P, su = p[f + 1] - .15; if (su > 0) P.due(a / 3, g / 3, f / 3, p[f], .15 + su * (1 - .75 * liscio(0, .12, l.t)), p[f + 2], p[g] * 2 - p[a] - p[f], p[g + 1] * 2 - p[a + 1] - p[f + 1], p[g + 2] * 2 - p[a + 2] - p[f + 2]) } } // raccogliendosi i piedi strisciano, non sventolano
  if (u < .80) {
    if (prima > 0) P.avanti()
    const p = P.P, cp = Math.cos(P.piega), sp = Math.sin(P.piega), cg = Math.cos(c.giro), sg = Math.sin(c.giro), f = l.prima ? liscio(0, .15, l.t) : liscio(0, .06, u)
    const manca = (i, m, peso = f) => { const x = p[i * 3], y = p[i * 3 + 1] * cp - p[i * 3 + 2] * sp, z = p[i * 3 + 1] * sp + p[i * 3 + 2] * cp, g = c.suolo ? (c.suolo(c.x + (x * cg + z * sg) * c.k, c.z + (-x * sg + z * cg) * c.k) - c.y) / c.k : 0; return Math.max(0, g + m - y) * peso } // di quanto quel punto è sotto la neve vera
    for (const [a, b, d, m, n] of arti()) {
      if (prima > 0) {
        const A = a * 3, B = b * 3, D = d * 3, e = manca(b, m), h = manca(d, n)
        if (!e && !h) continue
        P.due(a, b, d, p[D], p[D + 1] + h, p[D + 2], p[B] - (p[A] + p[D]) / 2,
          p[B + 1] - (p[A + 1] + p[D + 1]) / 2 + e * 3, p[B + 2] - (p[A + 2] + p[D + 2]) / 2)
      }
      appoggiaSnodo(P, a, b, d, manca(b, .022, 1), cp, sp)
    }
  }
  if (l.prima && u < STACCA[1]) { // le mani restano dove premono finché il peso non è sulle gambe: prima si stacca quella del ginocchio che sale
    P.avanti(); const cp = Math.cos(P.piega), sp = Math.sin(P.piega), cg = Math.cos(c.giro), sg = Math.sin(c.giro)
    const V2 = []; for (const s of ['L', 'R']) {
      const j = s === 'L' ? 0 : 1, prima1 = (j === 0) !== l.specchio, i = l.specchio ? 1 - j : j, m = l.specchio ? -1 : 1, da = prima1 ? DA + .01 : DA + .08, e = liscio(da, da + .09, u), via = STACCA[0] - (prima1 ? .10 : 0), k = liscio(.35, .95, l.t / RACCOLTA) * (1 - liscio(via, via + .12, u)); if (k <= 0) continue
      const x = MANI[j][0] + (VICINO[i][0] * m - MANI[j][0]) * e, z = MANI[j][1] + (VICINO[i][1] - MANI[j][1]) * e, yz = z * cp, g = c.suolo ? (c.suolo(c.x + (x * cg + yz * sg) * c.k, c.z + (-x * sg + yz * cg) * c.k) - c.y) / c.k : 0
      V2.push([s, x, (g + .06 + .09 * Math.sin(Math.PI * e) + z * sp) / cp, z, k]) // un passo di mano alla volta, poi di nuovo giù
    }
    // anche i piedi e le ginocchia cercano la neve vera: di traverso a un pendio una gamba resterebbe sospesa e l'altra sepolta
    const posa1 = lato * liscio(.2, .9, l.t / RACCOLTA); if (posa1 > 0) for (const s of ['L', 'R']) { const p = P.P, a = I[s + '_Thigh'], b = I[s + '_Calf'], d = I[s + '_Foot'], q1 = (i) => quota(c, i)
      const e = (q1(d) - .085) * posa1 / cp, h = (q1(b) - .09) * posa1 / cp, G = [0, 1, 2].map((i) => p[b * 3 + i] - (p[a * 3 + i] + p[d * 3 + i]) / 2); P.due(a, b, d, p[d * 3], p[d * 3 + 1] - e, p[d * 3 + 2], G[0], G[1] - Math.max(h, 0) * .8, G[2]); appoggiaSnodo(P, a, b, d, (.06 - q1(b)) * posa1, cp, sp) }
    // se il braccio non ci arriva è la schiena che si piega verso la mano che regge, non la mano che resta per aria
    const arriva = (P.L.braccio + P.L.avambraccio) * .93; for (let n = 0; n < 2; n++) { let giu = 0, lato = 0; for (const [s, x, y, z, k] of V2) { const a = I[s + '_UpperArm'] * 3, e = Math.min(.6, Math.max(0, Math.hypot(P.P[a] - x, P.P[a + 1] - y, P.P[a + 2] - z) - arriva) / .40) * k; giu += e * .8; lato += s === 'R' ? e : -e } if (giu < .002) break; giu = Math.min(.5, giu); for (const o of ['Spine', 'Spine1', 'Spine2']) P.gira(o, giu / RAD / 3, 0, lato * .45 / RAD / 3); P.gira('Neck', -giu * .6 / RAD); P.avanti() }
    for (const [s, x, y, z, k] of V2) { const i = I[s + '_Hand'] * 3, p = P.P, r = (a, b) => a + (b - a) * k; preme(P, s, r(p[i], x), Math.max(r(p[i + 1], y), y + (l.t > RACCOLTA ? .16 * (1 - k) : 0)), r(p[i + 2], z), 1, k) } // la schiena piegata porterebbe sotto la neve la mano che si sta staccando
  }
  if (!l.prima && u > .10 && u < .66) { // dalla schiena ci si tira su a sedere spingendo con le mani dietro: quella che sta per toccare tocca davvero
    P.avanti(); const cp = Math.cos(P.piega), sp = Math.sin(P.piega), cg = Math.cos(c.giro), sg = Math.sin(c.giro)
    for (const s of ['L', 'R']) { const i = I[s + '_Hand'] * 3, x = P.P[i], y = P.P[i + 1], z = P.P[i + 2], yz = y * sp + z * cp, g = c.suolo ? (c.suolo(c.x + (x * cg + yz * sg) * c.k, c.z + (-x * sg + yz * cg) * c.k) - c.y) / c.k : 0, h = y * cp - z * sp - g, k = liscio(.10, .20, u) * (1 - liscio(.56, .66, u)) * (1 - liscio(.17, .34, h)); if (k <= 0) continue
      const a = I[s + '_Forearm'] * 3, b = I[s + '_UpperArm'] * 3; P.due(b / 3, a / 3, i / 3, x, y + (.06 - h) * k / cp, z, P.P[a] * 2 - P.P[b] - x, P.P[a + 1] * 2 - P.P[b + 1] - y, P.P[a + 2] * 2 - P.P[b + 2] - z); P.palmo(s, (s === 'L' ? 1 : -1) * .5, -.02, -.8, 0, -1, 0, Math.min(1, k * 1.5)) }
  }
  if (dopo > 0) { mischia(sotto, dopo, 'sotto'); P.bx += (bx - P.bx) * dopo; P.by += (by - P.by) * dopo; P.bz += (bz - P.bz) * dopo }
  // nessun arto scatta: ogni osso gira al massimo a VELOCE rad/s rispetto a dov'era, poi la posa vera lo raggiunge
  const era = l.era; if (era) for (const o of OSSA) { const i = I[o] * 4; qa.fromArray(era, i); qb.fromArray(q, i).normalize(); qa.rotateTowards(qb, VELOCE * dt).toArray(q, i) }
  // un piede rimasto indietro nel passaggio non attraversa la neve
  if (l.prima && prima > 0) { P.avanti(); for (const s of ['L', 'R']) { const p = P.P, a = I[s + '_Thigh'], b = I[s + '_Calf'], d = I[s + '_Foot'], h = .05 - quota(c, d); if (h > 0) P.due(a, b, d, p[d * 3], p[d * 3 + 1] + h / Math.cos(P.piega), p[d * 3 + 2], ...[0, 1, 2].map((i) => p[b * 3 + i] * 2 - p[a * 3 + i] - p[d * 3 + i])) } }
  // e un piede che cambia posto fa un passo, non un salto: sul ripido di traverso bacino e gamba si sommano
  { P.avanti(); const F = l.piedi ??= {}; for (const s of ['L', 'R']) { const p = P.P, a = I[s + '_Thigh'], b = I[s + '_Calf'], d = I[s + '_Foot'], o = d * 3, e = F[s]; if (e) { const D = [0, 1, 2].map((i) => p[o + i] - e[i]), n = Math.hypot(...D), k = PASSO * dt / n; if (k < 1) P.due(a, b, d, e[0] + D[0] * k, e[1] + D[1] * k, e[2] + D[2] * k, ...[0, 1, 2].map((i) => (p[b * 3 + i] * k + e[3 + i] * (1 - k)) * 2 - p[a * 3 + i] - e[i] - D[i] * k)); for (let n = 0, h = 1; n < 4; n++) { const g = Math.hypot(p[b * 3] - e[3], p[b * 3 + 1] - e[4], p[b * 3 + 2] - e[5]); if (g < 1.4 * PASSO * dt) break; h = Math.min(h * .6, 1.3 * PASSO * dt / g); P.due(a, b, d, p[o], p[o + 1], p[o + 2], ...[0, 1, 2].map((i) => (p[b * 3 + i] * h + e[3 + i] * (1 - h)) * 2 - p[a * 3 + i] - p[o + i])) } /* il ginocchio non cambia lato di colpo */ } F[s] = [p[o], p[o + 1], p[o + 2], p[b * 3], p[b * 3 + 1], p[b * 3 + 2]] } }
  ;(l.era ??= new Float32Array(q.length)).set(q)
}
