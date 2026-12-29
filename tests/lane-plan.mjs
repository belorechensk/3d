// Полосы на Гоголя и Мира: ширины, положение осевой и то, что поток едет внутри проезжей части
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GOG3,GOG4,MIRA,gogolPlan} from '../src/data/lane-plan.js';
assert.equal(gogolPlan([[229.2,133],[62.8,239.2]]),GOG3,'квартал Мира — Ленина');
assert.equal(gogolPlan([[62.8,239.2],[-3,283.6]]),GOG4,'западнее Ленина');
assert.equal(GOG3.w/GOG3.lanes,3.5);assert.equal(GOG4.w/GOG4.lanes,3);
const g=s=>[229.2+GOG3.dir[0]*s,133+GOG3.dir[1]*s];
assert.equal(GOG3.axis(...g(20)),1.75,'у Мира две полосы к Мира');
assert.equal(GOG3.axis(...g(180)),-1.75,'у Ленина две полосы к Ленина');
for(const plan of[GOG3,GOG4])for(const fwd of[true,false])assert.ok(plan.drive(0,0,fwd)+1<=plan.w/2,'машина не выходит за кромку');
for(let z=20;z<200;z+=5){const x=200.7+(z-75.7)*.4764;for(const fwd of[true,false])assert.ok(Math.abs(MIRA.drive(x,z,fwd))+1<=6.5)}
assert.equal(MIRA.k(195,60),1*((60-45)/25));assert.equal(MIRA.k(215,100),1);assert.equal(MIRA.k(250,170),0,'за перекрёстком снова две полосы');
assert.match(readFileSync(new URL('../src/roads/street-plan.js',import.meta.url),'utf8'),/\[-136\.7,-35\.6\]/,'переход через Чапаева у Ленина');
console.log('PASS: lanes on Gogolya and Mira, traffic stays on asphalt, Chapaeva crossing');
