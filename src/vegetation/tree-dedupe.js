// Общие ряды деревьев расставляются раньше части блоков по фото: убираем те, что встали вплотную
// к посадкам этих блоков (floraSpots), чтобы два дерева не росли из одного места.
import {trees} from './tree-places.js';
import {roadLines} from '../roads/roads.js';
import {distSeg} from '../core/occupancy.js';

const spots=globalThis.floraSpots||[];
for(let i=trees.length-1;i>=0;i--){const[x,z]=trees[i];
 if(spots.some(s=>Math.hypot(s[1]-x,s[2]-z)<3.5))trees.splice(i,1)}
// Стволы не растут из проезжей части и дворовых проездов (глубже 0,3 м от кромки).
const onAsphalt=(x,z)=>roadLines.some(r=>r.k!=='f'&&r.P.slice(1).some((b,i)=>distSeg(x,z,r.P[i],b)<r.w/2-.3));
for(let i=trees.length-1;i>=0;i--)if(onAsphalt(trees[i][0],trees[i][1]))trees.splice(i,1);
for(let i=spots.length-1;i>=0;i--)if(onAsphalt(spots[i][1],spots[i][2]))spots.splice(i,1);
