// Плотный поток машин: включён по умолчанию, ?cars=1 возвращает прежние 7; дальние машины не рисуются; телефон реже
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const t=readFileSync(new URL('../src/traffic/traffic.js',import.meta.url),'utf8'),l=readFileSync(new URL('../src/perf/lod.js',import.meta.url),'utf8');
assert.match(t,/GAPC=[^;]*\(mobile\?110:45\)/,'на телефоне машины в потоке реже');
assert.match(t,/if\(!\/\[\?&\]cars=1\\b\/\.test\(location\.search\)\)for\(const L of lanes\)/,'плотный поток по всем полосам, ?cars=1 — по-старому');
assert.match(t,/mobile\?70:320/,'стоянок на телефоне меньше');
assert.match(l,/CAR_HIDE=mobile\?280:600/);assert.match(l,/v=d>CAR_HIDE\?0:/,'дальше CAR_HIDE машина не рисуется');
console.log('PASS: dense traffic on every lane, fewer on phones, far cars hidden');
