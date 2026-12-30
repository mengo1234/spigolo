// Chi guida e chi lavora sui mezzi, sui Mac: prima lo studio, poi la partita vera (ferma-partita.mjs) e il furto d'auto con salita, guida e discesa. QUALI='slitta@1.5 gatto' per una parte sola dello studio (senza: niente studio); PARTITA='auto gatto slitta'; FURTO=1 anche il furto
import { spawnSync } from 'node:child_process'
const E = { ...process.env, SOLO_DOPO: process.env.SOLO_DOPO ?? '1' }, fa = (f, ...a) => spawnSync(process.execPath, ['prove/' + f, ...a], { stdio: 'inherit', env: E }).status // la figura vecchia è già fotografata: SOLO_DOPO= per rifarla
const male = [!E.QUALI ? 0 : fa('ferma-studio.mjs', E.USCITE ?? 'prove/uscite/ferma', ...E.QUALI.split(' ')), fa('ferma-partita.mjs', ...(E.PARTITA ?? 'auto gatto slitta').split(' ')), E.FURTO ? fa('spigolo-furto-auto.mjs', 'dopo', 'strattone', 'aggrappa') : 0]
console.log('studio, partita, furto:', male.join(' ')); process.exit(male.some(Boolean) ? 1 : 0)
