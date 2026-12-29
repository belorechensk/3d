// Общие ряды деревьев расставляются раньше части блоков по фото: убираем те, что встали вплотную
// к посадкам этих блоков (floraSpots), чтобы два дерева не росли из одного места.
import {trees} from './tree-places.js';

const spots=globalThis.floraSpots||[];
for(let i=trees.length-1;i>=0;i--){const[x,z]=trees[i];
 if(spots.some(s=>Math.hypot(s[1]-x,s[2]-z)<3.5))trees.splice(i,1)}
